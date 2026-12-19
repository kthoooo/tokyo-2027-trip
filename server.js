// The publishing build embeds local assets and the same validators used by the browser.
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
async function api(req,env,u){
 const db=env.DB;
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
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin||req.headers.get('content-type')!=='application/json')return reply({},403);
 if(+req.headers.get('content-length')>500000)return reply({},413);
 const raw=await req.text();if(raw.length>400000)return reply({},413);
 let x,payload;
 try{
  x=JSON.parse(raw);
  if(!Number.isSafeInteger(x.revision)||x.revision<0)throw Error();
  if(!['stop','start','save'].includes(x.op))throw Error();
  if(x.op!=='stop'){
   const {patches,added,deleted,done,expenses,rate}=normalize(x.data);
   payload=JSON.stringify({format:1,patches,added,deleted,done,expenses,rate});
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
  if(!Object.hasOwn(assets,name))return new Response('Not found',{status:404});
  const [type,body]=assets[name];
  return new Response(type.startsWith('image/')?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
 }
};
