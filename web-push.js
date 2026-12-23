// Standards-compliant Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID ES256)
// Pure Web Crypto API — zero external npm dependencies, runs identically in Cloudflare Workers & Node 24+.

const wpEnc = new TextEncoder();

function wpB64uEncode(bytes){
  const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  let bin='';
  for(let i=0;i<u8.length;i++)bin+=String.fromCharCode(u8[i]);
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

function wpB64uDecode(str){
  const s=String(str||'').replace(/-/g,'+').replace(/_/g,'/');
  const pad=s.length%4?'='.repeat(4-s.length%4):'';
  const bin=atob(s+pad);
  const out=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}

function wpConcat(...arrays){
  const total=arrays.reduce((n,a)=>n+a.byteLength,0);
  const out=new Uint8Array(total);
  let off=0;
  for(const a of arrays){out.set(a,off);off+=a.byteLength;}
  return out;
}

async function wpHkdf(salt,ikm,info,length){
  const saltKey=await crypto.subtle.importKey('raw',salt.byteLength?salt:new Uint8Array(32),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const prk=new Uint8Array(await crypto.subtle.sign('HMAC',saltKey,ikm));
  const prkKey=await crypto.subtle.importKey('raw',prk,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const info1=wpConcat(info,new Uint8Array([1]));
  const okm=new Uint8Array(await crypto.subtle.sign('HMAC',prkKey,info1));
  return okm.slice(0,length);
}

// Convert raw uncompressed P-256 public key (65 bytes: 0x04 || x || y) + private d (32 bytes) to JWK
function vapidJwkFromRaw(pubB64u,privB64u){
  const pub=wpB64uDecode(pubB64u);
  if(pub.byteLength!==65||pub[0]!==4)throw new Error('invalid_vapid_pub');
  const dBytes=wpB64uDecode(privB64u);
  if(dBytes.byteLength!==32)throw new Error('invalid_vapid_priv');
  return {
    kty:'EC',
    crv:'P-256',
    x:wpB64uEncode(pub.slice(1,33)),
    y:wpB64uEncode(pub.slice(33,65)),
    d:wpB64uEncode(dBytes)
  };
}

// Build RFC 8292 VAPID Authorization header (ES256 JWT)
async function buildVapidHeader(endpoint,subject,pubB64u,privB64u,nowSec=Math.floor(Date.now()/1000)){
  const origin=new URL(endpoint).origin;
  const hdr=wpB64uEncode(wpEnc.encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
  const pay=wpB64uEncode(wpEnc.encode(JSON.stringify({aud:origin,exp:nowSec+12*3600,sub:subject||'mailto:admin@example.com'})));
  const unsigned=`${hdr}.${pay}`;
  const key=await crypto.subtle.importKey('jwk',vapidJwkFromRaw(pubB64u,privB64u),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const rawSig=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,wpEnc.encode(unsigned)));
  // WebCrypto returns IEEE P1363 (64 bytes r||s) for ES256, matching JWT format directly.
  const jwt=`${unsigned}.${wpB64uEncode(rawSig)}`;
  return `vapid t=${jwt}, k=${pubB64u}`;
}

// Encrypt plaintext using RFC 8291 (aes128gcm)
async function encryptWebPushPayload(plaintext,p256dhB64u,authB64u){
  const uaPubBytes=wpB64uDecode(p256dhB64u);
  const authSecret=wpB64uDecode(authB64u);
  if(uaPubBytes.byteLength!==65||authSecret.byteLength<16)throw new Error('invalid_subscription_keys');

  const uaPubKey=await crypto.subtle.importKey('raw',uaPubBytes,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const asPair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const asPubBytes=new Uint8Array(await crypto.subtle.exportKey('raw',asPair.publicKey));
  const sharedSecret=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaPubKey},asPair.privateKey,256));

  const keyInfo=wpConcat(wpEnc.encode('WebPush: info\0'),uaPubBytes,asPubBytes);
  const ikm=await wpHkdf(authSecret,sharedSecret,keyInfo,32);

  const salt=crypto.getRandomValues(new Uint8Array(16));
  const cek=await wpHkdf(salt,ikm,wpEnc.encode('Content-Encoding: aes128gcm\0'),16);
  const nonce=await wpHkdf(salt,ikm,wpEnc.encode('Content-Encoding: nonce\0'),12);

  const contentKey=await crypto.subtle.importKey('raw',cek,{name:'AES-GCM'},false,['encrypt']);
  const payloadBytes=wpEnc.encode(typeof plaintext==='string'?plaintext:JSON.stringify(plaintext));
  const padded=wpConcat(payloadBytes,new Uint8Array([0x02]));
  const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},contentKey,padded));

  // RFC 8188 aes128gcm header: salt(16) || rs(4, 4096) || idlen(1, 65) || keyid(65)
  const rs=new Uint8Array([0x00,0x00,0x10,0x00]);
  const idlen=new Uint8Array([asPubBytes.byteLength]);
  return wpConcat(salt,rs,idlen,asPubBytes,ciphertext);
}

async function sendWebPush(sub,payloadObj,env,fetchImpl=fetch){
  const pub=env?.VAPID_PUBLIC_KEY,priv=env?.VAPID_PRIVATE_KEY,subj=env?.VAPID_SUBJECT||'mailto:taehokim2513@gmail.com';
  if(!pub||!priv)return {ok:false,status:0,reason:'missing_vapid_keys'};
  const body=await encryptWebPushPayload(payloadObj,sub.p256dh,sub.auth);
  const authHdr=await buildVapidHeader(sub.endpoint,subj,pub,priv);
  const res=await fetchImpl(sub.endpoint,{
    method:'POST',
    headers:{
      'Authorization':authHdr,
      'Content-Encoding':'aes128gcm',
      'Content-Type':'application/octet-stream',
      'TTL':'600',
      'Urgency':'high'
    },
    body
  });
  return {ok:res.ok,status:res.status,gone:res.status===404||res.status===410};
}

function isValidPushEndpoint(endpoint){
  if(typeof endpoint!=='string'||endpoint.length<20||endpoint.length>2048)return false;
  try{
    const u=new URL(endpoint);
    if(u.protocol!=='https:')return false;
    const h=u.hostname.toLowerCase();
    if(h==='localhost'||h.endsWith('.local')||h==='[::1]'||/^127\./.test(h)||/^10\./.test(h)||/^192\.168\./.test(h)||/^169\.254\./.test(h)||/^172\.(1[6-9]|2\d|3[01])\./.test(h))return false;
    return true;
  }catch{return false}
}
