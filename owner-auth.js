// Standalone Cloudflare owner authentication. Secrets are supplied by the Worker runtime.
const ownerCookie='__Host-tokyo_owner';
const ownerLifetime=14*24*60*60;
const ownerEncoder=new TextEncoder();
const ownerSecret=env=>typeof env.OWNER_KEY==='string'&&/^[0-9a-f]{64}$/i.test(env.OWNER_KEY)?env.OWNER_KEY:null;
const ownerHex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const ownerKey=secret=>crypto.subtle.importKey('raw',ownerEncoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function equalOwnerKey(a,b){
 const [left,right]=await Promise.all([a,b].map(s=>crypto.subtle.digest('SHA-256',ownerEncoder.encode(s))));
 const x=new Uint8Array(left),y=new Uint8Array(right);let different=0;
 for(let i=0;i<x.length;i++)different|=x[i]^y[i];
 return different===0;
}
async function signOwner(secret,expiration){
 const message='tokyo-owner-v1:'+expiration;
 const sig=await crypto.subtle.sign('HMAC',await ownerKey(secret),ownerEncoder.encode(message));
 return expiration+'.'+ownerHex(sig);
}
async function verifyOwner(req,env){
 const secret=ownerSecret(env);
 if(!secret)return false;
 const cookie=(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(ownerCookie+'='));
 const token=cookie?.slice(ownerCookie.length+1)||'';
 const match=token.match(/^([0-9]{10})\.([0-9a-f]{64})$/);
 if(!match)return false;
 const now=Math.floor(Date.now()/1000),expiration=Number(match[1]);
 if(expiration<=now||expiration>now+ownerLifetime)return false;
 const sig=Uint8Array.from(match[2].match(/../g),s=>parseInt(s,16));
 return crypto.subtle.verify('HMAC',await ownerKey(secret),sig,ownerEncoder.encode('tokyo-owner-v1:'+match[1]));
}
function ownerPage(body,status=200,extra={}){
 return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TOKYO 2027 · 관리자 로그인</title><style>body{margin:0;background:#f3f6f3;color:#183b38;font:16px/1.6 system-ui,sans-serif}main{max-width:420px;margin:12vh auto;padding:24px;background:white;border:1px solid #d8e3df;border-radius:20px}h1{font-size:23px}label,input,button{display:block;width:100%;box-sizing:border-box}input,button{font:inherit;border-radius:9px;padding:12px;margin:8px 0;border:1px solid #b8cbc5}button{background:#214943;color:white;font-weight:bold}a{color:#214943}</style><main><h1>TOKYO 2027 · 관리자</h1>'+body+'<p><a href="/">여행 플래너로 돌아가기</a></p></main></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",...extra}});
}
function ownerForm(message='',status=200){
 return ownerPage((message?'<p>'+message+'</p>':'')+'<p>동행 공유를 관리하려면 배포 시 설정한 개인 관리자 키를 입력하세요.</p><form method="post" action="/owner-login"><label>관리자 키<input autofocus required type="password" name="key" minlength="64" maxlength="64" pattern="[0-9a-fA-F]{64}" autocomplete="current-password"></label><button>로그인</button></form>',status);
}
const cookieHeader=(value,maxAge)=>ownerCookie+'='+value+'; Path=/; Max-Age='+maxAge+'; Secure; HttpOnly; SameSite=Strict';
const ownerRedirect=(cookie)=>new Response(null,{status:303,headers:{Location:'/', 'Cache-Control':'no-store, private','Set-Cookie':cookie}});
function sameOriginRequest(req,u){
 const origin=req.headers.get('origin'),fetchSite=req.headers.get('sec-fetch-site');
 return origin===u.origin||((!origin||origin==='null')&&fetchSite==='same-origin');
}
async function ownerLogin(req,env,u){
 const secret=ownerSecret(env);
 if(!secret)return ownerPage('<p>서버에 관리자 키가 설정되지 않았습니다. Cloudflare Worker의 OWNER_KEY 비밀 값을 설정해 주세요.</p>',503);
 if(req.method==='GET'){
  if(await verifyOwner(req,env))return ownerPage('<p>관리자로 로그인되어 있습니다.</p><form method="post" action="/owner-login"><input type="hidden" name="op" value="logout"><button>로그아웃</button></form>');
  return ownerForm();
 }
 if(req.method!=='POST'||!sameOriginRequest(req,u))return ownerPage('<p>허용되지 않는 요청입니다.</p>',403);
 if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||Number(req.headers.get('content-length')||0)>1024)return ownerForm('요청 형식을 확인하세요.',400);
 const raw=await req.text();
 if(raw.length>1024)return ownerForm('요청이 너무 깁니다.',400);
 const form=new URLSearchParams(raw);
 if(form.get('op')==='logout')return ownerRedirect(cookieHeader('',0));
 const supplied=form.get('key')||'';
 if(!/^[0-9a-f]{64}$/i.test(supplied)||!await equalOwnerKey(secret,supplied))return ownerForm('관리자 키가 올바르지 않습니다.',401);
 const exp=Math.floor(Date.now()/1000)+ownerLifetime;
 return ownerRedirect(cookieHeader(await signOwner(secret,exp),ownerLifetime));
}
