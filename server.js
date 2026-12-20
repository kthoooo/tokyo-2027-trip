// The publishing build embeds local assets and the same validators used by the browser.
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
const mediaTypes=new Set(['image/webp','image/jpeg','image/png']);
const maxMediaBytes=650*1024;
const b64ToBytes=s=>{const bin=atob(s),out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out};
function validImageBytes(mime,b){
 if(b.byteLength<12)return false;
 if(mime==='image/jpeg')return b[0]===0xff&&b[1]===0xd8&&b[2]===0xff;
 if(mime==='image/png')return b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47&&b[4]===0x0d&&b[5]===0x0a&&b[6]===0x1a&&b[7]===0x0a;
 if(mime==='image/webp')return b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46&&b[8]===0x57&&b[9]===0x45&&b[10]===0x42&&b[11]===0x50;
 return false;
}
function isViewerRequest(req){
 if(req.headers.get('x-trip-view'))return true;
 const ref=req.headers.get('referer');
 if(!ref)return false;
 try{return new URL(ref).searchParams.has('view')}catch{return false}
}
async function requireOwnerWrite(req,env,u){
 if(isViewerRequest(req))return reply({error:'readonly_viewer'},403);
 if(!await verifyOwner(req,env))return reply({error:'unauthorized'},401);
 if(!sameOriginRequest(req,u))return reply({error:'forbidden_origin'},403);
 return null;
}
async function mediaApi(req,env,u){
 const owner='site-owner';
 const parts=u.pathname.split('/');
 if(u.pathname==='/api/media'&&req.method==='POST'){
  const denied=await requireOwnerWrite(req,env,u);if(denied)return denied;
  if(req.headers.get('content-type')!=='application/json')return reply({},403);
  if(+req.headers.get('content-length')>1000000)return reply({},413);
  const raw=await req.text();if(raw.length>1000000)return reply({},413);
  let x,bytes;
  try{
   x=JSON.parse(raw);
   if(!mediaTypes.has(x?.mime)||typeof x?.data!=='string'||!/^[A-Za-z0-9+/]+=*$/.test(x.data))throw Error('bad');
   bytes=b64ToBytes(x.data);
   if(bytes.byteLength<12||bytes.byteLength>maxMediaBytes)return reply({error:'too_large'},413);
   if(!validImageBytes(x.mime,bytes))throw Error('sig');
  }catch{return reply({},400)}
  const id=crypto.randomUUID(),at=Date.now();
  if(env.MEDIA&&typeof env.MEDIA.put==='function'){
   await env.MEDIA.put(id,bytes,{httpMetadata:{contentType:x.mime,cacheControl:'public, max-age=31536000, immutable'}});
  }else{
   await env.DB.prepare('INSERT INTO media(id,owner_id,mime,data,size,created_at) VALUES(?,?,?,?,?,?)').bind(id,owner,x.mime,x.data,bytes.byteLength,at).first();
  }
  return reply({id,url:'/api/media/'+id,mime:x.mime,size:bytes.byteLength,storage:env.MEDIA?'r2':'d1'},201);
 }
 if(parts.length===4&&parts[2]==='media'){
  const id=parts[3];
  if(!/^[a-f0-9-]{36}$/.test(id))return reply({},404);
  const mediaHeaders=ct=>({'Content-Type':ct,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});
  if(req.method==='GET'){
   if(env.MEDIA&&typeof env.MEDIA.get==='function'){
    const obj=await env.MEDIA.get(id);
    if(obj)return new Response(obj.body,{headers:mediaHeaders(obj.httpMetadata?.contentType||'application/octet-stream')});
   }
   const row=await env.DB.prepare('SELECT mime,data FROM media WHERE id = ?').bind(id).first();
   if(!row)return new Response('Not found',{status:404});
   return new Response(b64ToBytes(row.data),{headers:mediaHeaders(row.mime)});
  }
  if(req.method==='DELETE'){
   const denied=await requireOwnerWrite(req,env,u);if(denied)return denied;
   if(env.MEDIA&&typeof env.MEDIA.delete==='function')await env.MEDIA.delete(id);
   await env.DB.prepare('DELETE FROM media WHERE id = ? AND owner_id = ?').bind(id,owner).first();
   return reply({ok:true});
  }
  return reply({},405);
 }
 return reply({},404);
}
async function api(req,env,u){
 const db=env.DB;
 if(u.pathname==='/api/auth'&&req.method==='GET'){
  return reply({owner:!isViewerRequest(req)&&await verifyOwner(req,env)});
 }
 if(u.pathname==='/api/media'||u.pathname.startsWith('/api/media/'))return mediaApi(req,env,u);
 if(u.pathname==='/api/weather'&&req.method==='GET'){
  const r=await fetch(weatherEndpoint,{cf:{cacheTtl:900,cacheEverything:true}});
  return r.ok?Response.json(await r.json(),{headers:{'Cache-Control':'public, max-age=900'}}):reply({},503);
 }
 if(u.pathname!=='/api/trip')return reply({},404);
 const share=req.headers.get('x-trip-view');
 if(share){
  if(req.method!=='GET'||!/^[a-f0-9-]{36}$/.test(share))return reply({},403);
  const row=await db.prepare('SELECT revision,snapshot,changed_at FROM trips WHERE share_id = ?').bind(share).first();
  return row?reply({revision:row.revision,data:JSON.parse(row.snapshot),at:row.changed_at}):reply({},404);
 }
 if(!await verifyOwner(req,env))return reply({},401);
 const owner='site-owner';
 if(req.method==='GET'){
  const row=await db.prepare('SELECT * FROM trips WHERE owner_id = ?').bind(owner).first();
  return row?reply({revision:row.revision,data:JSON.parse(row.snapshot),at:row.changed_at,share:row.share_id}):reply({revision:0});
 }
 if(req.method!=='POST')return reply({},405);
 const denied=await requireOwnerWrite(req,env,u);if(denied)return denied;
 if(req.headers.get('content-type')!=='application/json')return reply({},403);
 if(+req.headers.get('content-length')>500000)return reply({},413);
 const raw=await req.text();if(raw.length>400000)return reply({},413);
 let x,payload;
 try{
  x=JSON.parse(raw);
  if(!Number.isSafeInteger(x.revision)||x.revision<0)throw Error();
  if(!['stop','start','save'].includes(x.op))throw Error();
   if(x.op!=='stop'){
    const n=normalize(x.data);
    const out={format:1,patches:n.patches,added:n.added,deleted:n.deleted,done:n.done,expenses:n.expenses,rate:n.rate};
    if(n.details&&Object.keys(n.details).length)out.details=n.details;
    if(n.planB&&Object.keys(n.planB).length)out.planB=n.planB;
    if(Array.isArray(x.data?.passes)&&x.data.passes.length)out.passes=n.passes;
    if(n.disney&&Object.keys(n.disney).length)out.disney=n.disney;
    if(n.joypolis&&Object.keys(n.joypolis).length)out.joypolis=n.joypolis;
    if(n.shopping&&Object.keys(n.shopping).length)out.shopping=n.shopping;
    if(n.prepaid&&Object.keys(n.prepaid).length)out.prepaid=n.prepaid;
    payload=JSON.stringify(out);
   }
 }catch{return reply({},400)}
 const at=Date.now();
 let row;
 if(x.op==='stop'){
  row=await db.prepare('UPDATE trips SET revision=revision+1,share_id=NULL,changed_at=? WHERE owner_id=? AND revision=? AND share_id=? RETURNING revision,share_id').bind(at,owner,x.revision,x.share||'').first();
 }else if(x.revision===0&&x.op==='start'){
  row=await db.prepare('INSERT INTO trips(owner_id,share_id,revision,snapshot,changed_at) VALUES(?,?,1,?,?) ON CONFLICT(owner_id) DO NOTHING RETURNING revision,share_id').bind(owner,crypto.randomUUID(),payload,at).first();
 }else if(x.op==='start'){
  row=await db.prepare('UPDATE trips SET revision=revision+1, snapshot=?, changed_at=?, share_id=? WHERE owner_id=? AND revision=? RETURNING revision,share_id').bind(payload,at,crypto.randomUUID(),owner,x.revision).first();
 }else{
  row=await db.prepare('UPDATE trips SET revision=revision+1,snapshot=?,changed_at=? WHERE owner_id=? AND revision=? AND share_id=? RETURNING revision,share_id').bind(payload,at,owner,x.revision,x.share||'').first();
 }
 return row?reply({revision:row.revision,at,share:row.share_id}):reply({},409);
}
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(u.pathname==='/owner-login'){try{return await ownerLogin(req,env,u)}catch{return ownerPage('<p>일시적인 오류가 발생했습니다.</p>',503)}}
  if(u.pathname.startsWith('/api/')){try{return await api(req,env,u)}catch{return reply({},503)}}
  const name=u.pathname==='/'?'index.html':u.pathname.slice(1);
  if(!Object.hasOwn(assets,name)){
   if(env.ASSETS&&typeof env.ASSETS.fetch==='function'&&(name.startsWith('media/')||name.startsWith('disney/'))){
    return env.ASSETS.fetch(req);
   }
   return new Response('Not found',{status:404});
  }
  const [type,body]=assets[name];
  return new Response(type.startsWith('image/')?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
 }
};
