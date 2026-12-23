import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import vm from 'node:vm';
import fs from 'node:fs';
import worker from '../dist/server/index.js';
import {BASE} from '../web/itinerary.js';
import {BASE_DETAILS} from '../web/details-data.js';
import {empty,normalize,cleanDetail,mergeDetail,setDetail,effectiveItem,isPrepaid,mixedSegmentBreakdown,parseYenEstimate,passWindow,classifyTransitPass,checkDelayConflicts,range,delay,live,ledger,local,daysTo,current,update,pending,clashes,locked} from '../web/state.js';
import {DISNEY_PORTS,DISNEY_ATTRACTIONS,DISNEY_LEGACY_MAP} from '../web/disney-data.js';
import {JOYPOLIS_FLOORS,JOYPOLIS_ATTRACTIONS} from '../web/joypolis-data.js';
import {SHOPPING_CATEGORIES,SHOPPING_ITEMS} from '../web/shopping-data.js';
import {resolveShoppingList,shoppingTotals,syncShoppingExpense} from '../web/shopping.js';
import {menuPron} from '../web/phrases.js';
import {stops} from '../web/maps.js';
test('all schedules parse, old backups retain edits',()=>{
 for(const x of BASE)range(x.time);
 for(const invalid of ['17:00–99:75','17:00–16:00','25:00','10:70','08:20–09:00x'])assert.throws(()=>range(invalid));
 const sample={format:1,added:[{...BASE[0],id:'user-123'}],patches:{'d1-01':{time:'03:35'}},done:{'d2-03':true}};
 delete sample.added[0].lock;delete sample.added[0].open;delete sample.added[0].coord;
 const s=normalize(sample);assert.equal(current(s)[0].time,'03:35');assert.equal(s.added[0].lock,false);assert.ok(s.done['d2-03']);
});
test('date switch JST and current/next',()=>{
 assert.equal(local(Date.parse('2027-01-25T15:00:00Z')),'2027-01-26T00:00');assert.equal(daysTo('2027-01-11','2026-12-19'),23);
 const items=BASE.filter(x=>x.day===2);
 const {now,next}=live(items,14*60+55);assert.equal(now.e.id,'d2-11');assert.equal(now.end,915);assert.equal(next.id,'d2-12');
 assert.equal(live(items,915).now.e.id,'d2-12');assert.equal(live(items,290).now,undefined);
 assert.equal(live(items,1420).now.e.id,'d2-18')
});
test('booking state and delayed times',()=>{
 const state=empty(),x=BASE.find(e=>e.id==='d2-14');assert.equal(BASE.filter(pending).length,4);
 update(state,x.id,{...x,status:'예약 완료'});
 const target=current(state).find(e=>e.id===x.id);assert.ok(locked(target));assert.ok(!target.note.includes('예약 예정'));
 const {out,conflicts}=delay(state,2,'d2-01',30);assert.ok(conflicts.length);assert.equal(current(out).find(e=>e.id===x.id).time,x.time);
 assert.throws(()=>delay(empty(),3,'d3-11',20));assert.equal(current(delay(empty(),3,'d3-11',-10).out).find(e=>e.id==='d3-11').time,'22:50–23:50');
 assert.equal(current(out).filter(pending).length,3);assert.equal(clashes(BASE).length,0)
});
test('route dynamically updates after map changes',()=>{
 const s=empty(),e=BASE.find(x=>x.id==='d2-06');update(s,e.id,{...e,title:'새 장소',map:'new place',coord:'35.7,139.78'});
 assert.ok(stops(current(s)).some(p=>p.name==='새 장소'&&p.lat===35.7));
 for(let d=1;d<=4;d++)assert.ok(stops(BASE.filter(x=>x.day===d)).every(x=>x.lat&&x.lon))
});
test('two-person accounting',()=>{
 const xs=[{title:'joint',day:1,yen:1201,payer:0,for:'both'},{title:'a paid for b',day:2,yen:300,payer:0,for:'b'},{title:'b paid for a',day:4,yen:500,payer:1,for:'a'}];
 assert.deepEqual(ledger(xs),{days:[1201,300,0,500],total:2001,paid:1501,net:400});assert.equal(ledger([{...xs[0],payer:1}]).net,-601);
 assert.deepEqual(normalize({...empty(),expenses:xs}).expenses,xs)
});
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('drizzle/0000_trips.sql','utf8'));
db.exec(fs.readFileSync('drizzle/0001_media.sql','utf8'));
const testKey='89ab'.repeat(16),env={OWNER_KEY:testKey,DB:{prepare:query=>({bind:(...args)=>({first:()=>db.prepare(query).get(...args)})})}};
const base='https://example.org';
const call=(cookie,body,share,origin=base,extra={})=>worker.fetch(new Request(base+'/api/trip',{method:body?'POST':'GET',headers:{...(cookie?{cookie}:{}),...(share?{'X-Trip-View':share}:{}),origin,'content-type':'application/json',...extra},body:body?JSON.stringify(body):undefined}),env);
const login=(key,origin=base,op)=>worker.fetch(new Request(base+'/owner-login',{method:'POST',headers:{origin,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(op?{op}:{key})}),env);
async function loginCookie(){
 const r=await login(testKey);assert.equal(r.status,303);assert.equal(r.headers.get('location'),'/');
 const set=r.headers.get('set-cookie');assert.ok(set.includes('Secure'));assert.ok(set.includes('HttpOnly'));assert.ok(set.includes('SameSite=Strict'));
 return set.split(';')[0];
}
test('owner authentication rejects anonymous, forged identity and invalid credentials',async()=>{
 assert.equal((await call(null)).status,401);
 assert.equal((await call(null,null,null,base,{'oai-authenticated-user-id':'a'})).status,401);
 assert.equal((await login('0'.repeat(64))).status,401);
 assert.equal((await login(testKey,'https://other.example')).status,403);
 assert.equal((await login(testKey,'null')).status,403);
 assert.equal((await worker.fetch(new Request(base+'/owner-login',{method:'POST',headers:{origin:'null','sec-fetch-site':'cross-site','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({key:testKey})}),env)).status,403);
 assert.equal((await worker.fetch(new Request(base+'/owner-login',{method:'POST',headers:{origin:'null','sec-fetch-site':'same-origin','content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({key:testKey})}),env)).status,303);
 const cookie=await loginCookie();
 assert.equal((await call(cookie)).status,200);
 const tampered=cookie.slice(0,-1)+(cookie.endsWith('0')?'1':'0');
 assert.equal((await call(tampered)).status,401);
 const loggedOut=await login('',base,'logout');assert.equal(loggedOut.status,303);assert.ok(loggedOut.headers.get('set-cookie').includes('Max-Age=0'));
 const page=await worker.fetch(new Request(base+'/owner-login'),env);
 assert.equal(page.status,200);assert.ok(!(await page.text()).includes(testKey));
 assert.equal((await worker.fetch(new Request(base+'/owner-login'),{...env,OWNER_KEY:undefined})).status,503);
 assert.equal((await worker.fetch(new Request(base+'/api/trip',{headers:{cookie}}),{...env,OWNER_KEY:'12'.repeat(32)})).status,401)
});
test('sync lifecycle, read-only access, revision conflict, revocation',async()=>{
 const cookie=await loginCookie(),data=empty();data.prep.passport=true;const start={op:'start',revision:0,data};
 assert.equal((await call(null,start)).status,401);assert.equal((await call(cookie,start,null,'https://other.example')).status,403);
 const {share,revision}=await (await call(cookie,start)).json();assert.equal(revision,1);assert.equal(share.length,36);
 assert.equal((await call(cookie,start)).status,409);
 const received=await (await call(null,null,share)).json();assert.equal(received.revision,1);assert.equal(received.data.prep,undefined);
 data.done['d2-04']=true;const save={op:'save',data,revision,share};
 assert.equal((await call(null,save)).status,401);assert.equal((await call(cookie,save,share)).status,403);
 assert.equal((await call(cookie,save)).status,200);assert.equal((await call(cookie,save)).status,409);
 assert.equal((await (await call(null,null,share)).json()).data.done['d2-04'],true);
 assert.equal((await call(cookie,{op:'stop',share,revision:2})).status,200);assert.equal((await call(null,null,share)).status,404);
});
const assetsEnv={...env,ASSETS:{async fetch(req){const p='dist/public'+new URL(req.url).pathname;return fs.existsSync(p)?new Response(fs.readFileSync(p),{status:200,headers:{'Content-Type':'image/webp'}}):new Response('Not found',{status:404})}}};
test('worker assets available including offline shell',async()=>{
 for(const f of ['',...fs.readdirSync('web').filter(x=>!fs.statSync('web/'+x).isDirectory()),...fs.readdirSync('web/disney').map(x=>'disney/'+x),...fs.readdirSync('web/media').map(x=>'media/'+x)]){
  const res=await worker.fetch(new Request(base+'/'+f),assetsEnv);
  assert.equal(res.status,200,'missing asset: '+f);assert.ok((await res.arrayBuffer()).byteLength>0)
 }
 assert.equal((await worker.fetch(new Request(base+'/server.js'),assetsEnv)).status,404);
 const sw=fs.readFileSync('web/sw.js','utf8');
 for(const f of fs.readdirSync('web').filter(x=>!fs.statSync('web/'+x).isDirectory()))if(f!=='sw.js')assert.ok(sw.includes('./'+f),'missing in sw.js: '+f);
});
test('verified base details, photo schema, menu translations, and backward compatibility',()=>{
 const baseIds=new Set(BASE.map(x=>x.id));
 assert.equal(Object.keys(BASE_DETAILS).length,BASE.length,'every base schedule item should have verified details');
 for(const [id,d] of Object.entries(BASE_DETAILS)){
  assert.ok(baseIds.has(id),'unknown BASE_DETAILS id: '+id);
  const cleaned=cleanDetail(d);
  assert.ok(cleaned.sourceLabel&&cleaned.sourceUrl,'missing sourceLabel/sourceUrl for '+id);
  assert.ok(['2026-12-19','2026-12-23'].includes(cleaned.verifiedAt),'missing verifiedAt for '+id);
  for(const ph of cleaned.photos||[]){
   assert.ok(ph.source&&ph.sourceUrl,'missing attribution for photo '+ph.id);
  }
  for(const a of cleaned.attractions||[]){
   if(a.photoUrl)assert.ok(a.photoSource&&a.photoSourceUrl,'missing attribution for attraction photo in '+id);
  }
 }
 // All 11 food/cafe items have structured menu tables with jp, ko, price, rec
 for(const item of BASE.filter(e=>['food','cafe'].includes(e.category))){
  const d=BASE_DETAILS[item.id];
  assert.ok(d?.menus?.length>=4,'expected menu table for '+item.id);
  assert.ok(d.menus.every(m=>m.jp&&m.ko&&m.price),'incomplete menu row in '+item.id);
  assert.ok(d.menus.some(m=>m.rec),'expected recommended menu flag in '+item.id);
 }
 // All transport items have exitInfo, boardingSpot, transfer, passInfo
 for(const item of BASE.filter(e=>e.category==='transport')){
  const d=BASE_DETAILS[item.id];
  assert.ok(d?.exitInfo&&d?.boardingSpot&&d?.transfer&&d?.passInfo,'incomplete transport details for '+item.id);
 }
 // Major attractions have structured attractions list + routeOrder
 for(const id of ['d1-09','d2-04','d2-07','d2-08','d2-09','d2-13','d2-16','d2-17','d3-06','d3-10','d4-04','d4-09']){
  const d=BASE_DETAILS[id];
  assert.ok(d?.attractions?.length>=1&&d?.routeOrder,'missing attractions/routeOrder for '+id);
 }
 // Old backup without details still normalizes cleanly
 const oldBackup={format:1,patches:{},added:[],deleted:[],done:{'d1-07':true},expenses:[],rate:830};
 const norm=normalize(oldBackup);
 assert.deepEqual(norm.details,{});
 assert.equal(norm.done['d1-07'],true);
 // Detail overrides, single-cover enforcement, menu table overrides, clearing base field
 const s=empty();
 setDetail(s,'d1-07',{
  kind:'food',
  hours:'11:00–22:00',
  caution:'',
  verifiedAt:'2026-12-19',
  menus:[{jp:'特製らーめん',ko:'특제 라멘',price:'¥1,300',rec:true}],
  photos:[
   {id:'m1',kind:'menu',url:'/api/media/11111111-1111-4111-8111-111111111111',caption:'메뉴판',source:'직접 촬영',cover:true,menuItems:[{jp:'らーめん',ko:'기본 라멘',price:'¥1,000'}]},
   {id:'m2',kind:'food',url:'https://example.org/ramen.jpg',caption:'라멘',source:'직접 촬영',cover:true}
  ]
 },BASE_DETAILS['d1-07']);
 const merged=mergeDetail(BASE_DETAILS['d1-07'],s.details['d1-07'],'food');
 assert.equal(merged.hours,'11:00–22:00');
 assert.equal(merged.caution,'');
 assert.equal(merged.menus.length,1);
 assert.equal(merged.menus[0].ko,'특제 라멘');
 assert.equal(merged.photos.filter(x=>x.cover).length,1);
 assert.equal(merged.photos[0].menuItems[0].ko,'기본 라멘');
 // Unsafe photo URL rejected
 assert.throws(()=>cleanDetail({photos:[{url:'javascript:alert(1)'}]}));
 assert.throws(()=>cleanDetail({photos:[{url:'data:image/svg+xml;base64,PHN2Zz4='}]}));
 assert.throws(()=>cleanDetail({attractions:[{name:'x',photoUrl:'javascript:alert(1)'}]}));
});
test('media upload/read/delete enforces owner auth, blocks viewer mutations, validates image bytes, supports R2 and D1, syncs details',async()=>{
 const cookie=await loginCookie();
 // /api/auth checks owner vs anonymous vs read-only viewer
 assert.equal((await (await worker.fetch(new Request(base+'/api/auth'),env)).json()).owner,false);
 assert.equal((await (await worker.fetch(new Request(base+'/api/auth',{headers:{cookie}}),env)).json()).owner,true);
 assert.equal((await (await worker.fetch(new Request(base+'/api/auth',{headers:{cookie,referer:base+'/?view=1234'}}),env)).json()).owner,false);
 const pngBytes=Uint8Array.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,13,0x49,0x48,0x44,0x52]);
 const pngB64=Buffer.from(pngBytes).toString('base64');
 const fakeB64=Buffer.from('not a real png file at all').toString('base64');
 const upload=(ck,body,origin=base,targetEnv=env,extra={})=>worker.fetch(new Request(base+'/api/media',{method:'POST',headers:{...(ck?{cookie:ck}:{}),origin,'content-type':'application/json',...extra},body:JSON.stringify(body)}),targetEnv);
 // Auth, origin, viewer-lock, signature checks
 assert.equal((await upload(null,{mime:'image/png',data:pngB64})).status,401);
 assert.equal((await upload(cookie,{mime:'image/png',data:pngB64},'https://evil.example')).status,403);
 assert.equal((await upload(cookie,{mime:'image/png',data:pngB64},base,env,{'x-trip-view':'00000000-0000-0000-0000-000000000000'})).status,403);
 assert.equal((await upload(cookie,{mime:'image/png',data:pngB64},base,env,{referer:base+'/?view=00000000-0000-0000-0000-000000000000'})).status,403);
 assert.equal((await upload(cookie,{mime:'image/png',data:fakeB64})).status,400);
 // Valid upload to D1 fallback
 const res=await upload(cookie,{mime:'image/png',data:pngB64});
 assert.equal(res.status,201);
 const uploaded=await res.json();
 assert.equal(uploaded.storage,'d1');
 assert.match(uploaded.url,/^\/api\/media\/[a-f0-9-]{36}$/);
 // Public GET works without cookie (so companions can view images)
 const fetched=await worker.fetch(new Request(base+uploaded.url),env);
 assert.equal(fetched.status,200);
 assert.equal(fetched.headers.get('content-type'),'image/png');
 assert.ok(fetched.headers.get('cache-control').includes('immutable'));
 assert.deepEqual(new Uint8Array(await fetched.arrayBuffer()),pngBytes);
 // Sync trip with details & photo URL to companion
 const tripData=empty();
 setDetail(tripData,'d1-07',{kind:'food',photos:[{id:'u1',kind:'menu',url:uploaded.url,caption:'실제 메뉴판',source:'직접 촬영',cover:true,menuItems:[{jp:'味玉らーめん',ko:'아지타마 라멘',price:'¥1,150'}]}]},BASE_DETAILS['d1-07']);
 const cur=await (await call(cookie)).json();
 const startedRes=await call(cookie,{op:'start',revision:cur.revision,data:tripData});
 assert.equal(startedRes.status,200);
 const started=await startedRes.json();
 const shared=await (await call(null,null,started.share)).json();
 assert.equal(shared.data.details['d1-07'].photos[0].url,uploaded.url);
 assert.equal(shared.data.details['d1-07'].photos[0].menuItems[0].ko,'아지타마 라멘');
 // Delete requires owner auth and blocks viewer referer
 assert.equal((await worker.fetch(new Request(base+uploaded.url,{method:'DELETE',headers:{origin:base}}),env)).status,401);
 assert.equal((await worker.fetch(new Request(base+uploaded.url,{method:'DELETE',headers:{cookie,origin:base,referer:base+'/?view='+started.share}}),env)).status,403);
 assert.equal((await worker.fetch(new Request(base+'/api/trip',{method:'POST',headers:{cookie,origin:base,referer:base+'/?view='+started.share,'content-type':'application/json'},body:JSON.stringify({op:'save',revision:started.revision,share:started.share,data:tripData})}),env)).status,403);
 assert.equal((await worker.fetch(new Request(base+uploaded.url,{method:'DELETE',headers:{cookie,origin:base}}),env)).status,200);
 assert.equal((await worker.fetch(new Request(base+uploaded.url),env)).status,404);
 // R2 binding path
 const store=new Map();
 const r2Env={...env,MEDIA:{
  async put(k,v,opts){store.set(k,{body:v,httpMetadata:opts?.httpMetadata})},
  async get(k){return store.get(k)||null},
  async delete(k){store.delete(k)}
 }};
 const r2Up=await upload(cookie,{mime:'image/png',data:pngB64},base,r2Env);
 assert.equal(r2Up.status,201);
 const r2Json=await r2Up.json();
 assert.equal(r2Json.storage,'r2');
 assert.equal((await worker.fetch(new Request(base+r2Json.url),r2Env)).status,200);
 assert.equal((await worker.fetch(new Request(base+r2Json.url,{method:'DELETE',headers:{cookie,origin:base}}),r2Env)).status,200);
 assert.equal((await worker.fetch(new Request(base+r2Json.url),r2Env)).status,404);
});
test('service worker precaches shell and serves app + uploaded media while offline',async()=>{
 const cookie=await loginCookie();
 const pngBytes=Uint8Array.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,13,0x49,0x48,0x44,0x52]);
 const upRes=await worker.fetch(new Request(base+'/api/media',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify({mime:'image/png',data:Buffer.from(pngBytes).toString('base64')})}),env);
 const {url:mediaUrl}=await upRes.json();
 const swCode=await (await worker.fetch(new Request(base+'/sw.js'),env)).text();
 let online=true;
 const listeners={};
 const stores=new Map();
 const keyOf=r=>typeof r==='string'?new URL(r,base).href:r.url;
 const cachesMock={
  async open(name){
   if(!stores.has(name))stores.set(name,new Map());
   const m=stores.get(name);
   return {
    async put(req,res){m.set(keyOf(req),res.clone())},
    async match(req){const hit=m.get(keyOf(req));return hit?hit.clone():undefined},
    async keys(){return [...m.keys()].map(u=>new Request(u))},
    async delete(req){return m.delete(keyOf(req))}
   };
  },
  async keys(){return [...stores.keys()]},
  async delete(name){return stores.delete(name)}
 };
 const swFetch=async(input)=>{
  if(!online)throw new TypeError('Failed to fetch (offline)');
  const req=input instanceof Request?input:new Request(new URL(input,base).href);
  return worker.fetch(req,assetsEnv);
 };
 const ctx={
  self:{addEventListener:(t,fn)=>{listeners[t]=fn},skipWaiting:async()=>{},clients:{claim:async()=>{}}},
  caches:cachesMock,fetch:swFetch,URL,Request,Response,location:new URL(base+'/')
 };
 vm.runInNewContext(swCode,ctx);
 let installPromise;
 listeners.install({waitUntil:p=>{installPromise=p}});
 await installPromise;
 const dispatchFetch=async(path,mode='same-origin',dest='')=>{
  let respPromise;
  const req=new Request(base+path);
  Object.defineProperty(req,'mode',{value:mode});
  Object.defineProperty(req,'destination',{value:dest});
  listeners.fetch({request:req,respondWith:p=>{respPromise=p}});
  assert.ok(respPromise,'expected SW to handle '+path);
  return respPromise;
 };
 // Warm media cache while online
 assert.equal((await dispatchFetch(mediaUrl,'no-cors','image')).status,200);
 // Go completely offline and verify shell + modules + media still load 200 from SW cache
 online=false;
 assert.equal((await dispatchFetch('/','navigate','document')).status,200);
 assert.equal((await dispatchFetch('/details-data.js')).status,200);
 assert.equal((await dispatchFetch('/detail.js')).status,200);
 assert.equal((await dispatchFetch('/gallery.js')).status,200);
 assert.equal((await dispatchFetch(mediaUrl,'no-cors','image')).status,200);
});
test('plan B, transit pass validity, delay conflict checker, and DisneySea tracker normalize cleanly',()=>{
 const oldBackup={format:1,patches:{},added:[],deleted:[],done:{},expenses:[],rate:830};
 const normOld=normalize(oldBackup);
 assert.deepEqual(normOld.planB,{});
 assert.equal(normOld.passes.length,2);
 assert.deepEqual(normOld.disney,{});

 // Plan B applies cleanly to timeline/route and restores when activeId cleared
 const s=empty();
 s.planB['d1-07']={
  options:[{id:'pb-1',title:'대체 라멘 테스트',category:'food',note:'대기 시',map:'Shinbashi Ramen',coord:'35.666,139.758',link:'',price:'1,200엔',hours:'11:00–22:00',travelTime:'도보 4분',yenCost:1200,photoUrl:'',photoSource:'',photoSourceUrl:''}],
  activeId:'pb-1'
 };
 const norm=normalize(s);
 const orig=BASE.find(e=>e.id==='d1-07');
 const eff=effectiveItem(orig,norm.planB);
 assert.equal(eff.title,'대체 라멘 테스트');
 assert.equal(eff.coord,'35.666,139.758');
 assert.equal(eff._original.id,'d1-07');
 norm.planB['d1-07'].activeId=null;
 assert.equal(effectiveItem(orig,norm.planB).title,orig.title);

 // Transit pass window math & accurate coverage classification
 const startMs=Date.parse('2027-01-26T07:20:00+09:00');
 const p={id:'sub24-1',name:'24h #1',kind:'subway24',hours:24,startedAt:'2027-01-26T07:20',note:''};
 assert.equal(passWindow(p,startMs+10*3600000).status,'active');
 assert.equal(passWindow(p,startMs+23*3600000).status,'expiring');
 assert.equal(passWindow(p,startMs+25*3600000).status,'expired');
 assert.equal(classifyTransitPass(BASE_DETAILS['d2-01']).type,'subway24');
 assert.equal(classifyTransitPass(BASE_DETAILS['d3-03']).type,'separate');
 assert.equal(classifyTransitPass(BASE_DETAILS['d3-04']).type,'separate');
 assert.equal(classifyTransitPass(BASE_DETAILS['d1-08']).type,'separate');
 assert.equal(classifyTransitPass(BASE_DETAILS['d3-07']).type,'partial');

 // Delay conflict checker catches collision with confirmed booking
 const day1=BASE.filter(e=>e.day===1);
 const conflicts=checkDelayConflicts(day1,day1.findIndex(e=>e.id==='d1-10'),30);
 assert.ok(conflicts.some(c=>c.booked.id==='d1-12'));
 assert.ok(!conflicts.some(c=>c.booked.id==='d1-11'));
 const day3=BASE.filter(e=>e.day===3);
 const d3Conflicts=checkDelayConflicts(day3,day3.findIndex(e=>e.id==='d3-07'),30);
 assert.ok(d3Conflicts.some(c=>c.booked.id==='d3-08'));

 // DisneySea tracker sanitizes and persists (including custom add/remove/target)
 const dState=normalize({...empty(),disney:{
  'ds-0':{priority:1,done:true,closed:false,waitMin:75,passType:'dpa',passTime:'10:30–11:30',target:true,removed:false},
  'dsc-1':{custom:true,name:'토이 스토리 마니아!',jp:'トイ・ストーリー・マニア！',note:'아메리칸 워터프론트',priority:2,done:false,closed:false,waitMin:null,passType:'',passTime:'',target:false,removed:false}
 }});
 assert.equal(dState.disney['ds-0'].waitMin,75);
 assert.equal(dState.disney['ds-0'].done,true);
 assert.equal(dState.disney['ds-0'].passType,'dpa');
 assert.equal(dState.disney['dsc-1'].custom,true);
 assert.equal(dState.disney['dsc-1'].target,false);

 // Prepaid vs on-site transport separation & total fare extraction
 assert.equal(isPrepaid(empty(),'d1-05'),true);
 assert.equal(isPrepaid(empty(),'d4-11'),true);
 assert.equal(isPrepaid(empty(),'d3-04'),false);
 assert.equal(parseYenEstimate(BASE_DETAILS['d3-07'].price),677);

 // Exact mixed-segment Tokyo Metro deduction (never deducts Resort Line / JR / Yurikamome)
 const b307Off=mixedSegmentBreakdown('d3-07',false);
 const b307On=mixedSegmentBreakdown('d3-07',true);
 assert.equal(b307Off.payableYen,677);
 assert.equal(b307On.deducted,178);
 assert.equal(b307On.payableYen,499);
 const b311Off=mixedSegmentBreakdown('d3-11',false);
 const b311On=mixedSegmentBreakdown('d3-11',true);
 assert.equal(b311Off.payableYen,398);
 assert.equal(b311On.deducted,209);
 assert.equal(b311On.payableYen,189);

 // Complete official Tokyo DisneySea 29-attraction catalog across 8 themed ports (Aquatopia closed 2026-09-14)
 assert.equal(DISNEY_PORTS.length,8);
 assert.equal(DISNEY_ATTRACTIONS.length,29);
 assert.ok(!DISNEY_ATTRACTIONS.some(a=>a.id==='aquatopia'));
 const portSet=new Set(DISNEY_PORTS.map(p=>p[0]));
 for(const a of DISNEY_ATTRACTIONS){
  assert.ok(portSet.has(a.port),'invalid port: '+a.id);
  assert.ok(a.name&&a.jp&&a.type&&a.officialUrl,'incomplete attraction: '+a.id);
  assert.equal(a.pp,false,'40th PP ended 2026-08-31');
 }
 assert.equal(DISNEY_ATTRACTIONS.filter(a=>a.closed).length,4);
 for(const id of Object.values(DISNEY_LEGACY_MAP))assert.ok(DISNEY_ATTRACTIONS.some(a=>a.id===id));

 // Return flight clarity
 const ret=BASE.find(e=>e.id==='d4-13');
 assert.ok(ret.title.includes('20:00')&&ret.title.includes('22:30'));
 assert.ok(ret.note.includes('19:10'));

 // Every verified restaurant menu item has a non-empty Hangul pronunciation
 for(const [id,d] of Object.entries(BASE_DETAILS)){
  if(d.kind!=='food')continue;
  for(const m of d.menus||[]){
   assert.ok(menuPron(m.jp),'missing Korean pronunciation for '+id+' '+m.jp);
  }
 }
});
test('server sync preserves planB, passes, disney, and prepaid flags',async()=>{
 const cookie=await loginCookie();
 const cur=await (await call(cookie)).json();
 const data=empty();
 data.planB['d1-07']={options:[{id:'pb-s',title:'동기화 테스트',category:'food',note:'',map:'Shimbashi',coord:'35.666,139.758',link:'',price:'¥1,000',hours:'',travelTime:'도보 3분',yenCost:1000,photoUrl:'',photoSource:'',photoSourceUrl:''}],activeId:'pb-s'};
 data.passes[0].startedAt='2027-01-26T07:20';
 data.disney['dsc-s']={custom:true,name:'레이징 스피리츠',jp:'レイジングスピリッツ',note:'',priority:3,done:false,closed:false,waitMin:40,passType:'pp',passTime:'13:00–14:00',target:true,removed:false};
 data.prepaid['d1-05']=false;
 const res=await call(cookie,{op:'start',revision:cur.revision,data});
 assert.equal(res.status,200);
 const {share}=await res.json();
 const got=await (await call(null,null,share)).json();
 assert.equal(got.data.planB['d1-07'].activeId,'pb-s');
 assert.equal(got.data.passes[0].startedAt,'2027-01-26T07:20');
 assert.equal(got.data.disney['dsc-s'].name,'레이징 스피리츠');
 assert.equal(got.data.prepaid['d1-05'],false);
});
test('Joypolis board catalog and state normalize cleanly',()=>{
 assert.equal(JOYPOLIS_FLOORS.length,3);
 assert.equal(JOYPOLIS_ATTRACTIONS.length,17);
 for(const a of JOYPOLIS_ATTRACTIONS){
  assert.ok(['1F','2F','3F'].includes(a.floor));
  assert.ok(a.name&&a.jp&&a.type&&a.photoUrl&&a.officialUrl);
 }
 assert.equal(JOYPOLIS_ATTRACTIONS.find(a=>a.id==='jp-zerolatency').passport,false);
 const norm=normalize({...empty(),joypolis:{'jp-halfpipe':{priority:1,done:true,closed:false,waitMin:35,passType:'',passTime:'',target:true,removed:false}}});
 assert.equal(norm.joypolis['jp-halfpipe'].done,true);
 assert.equal(norm.joypolis['jp-halfpipe'].waitMin,35);
});

test('fixed Skyliner times survive bulk delay',()=>{
 const s=empty();
 for(const [day,id] of [[1,'d1-05'],[4,'d4-11']]){
  const before=current(s).find(e=>e.id===id);
  assert.ok(locked(before));
  assert.equal(current(delay(s,day,id,-5).out).find(e=>e.id===id).time,before.time);
 }
});

test('shopping catalog, totals, edits, duplicate-free expense sync, and server sync',async()=>{
 assert.deepEqual(SHOPPING_CATEGORIES,['전체','말차','킷캣','포키','초콜릿','젤리','라멘']);
 assert.equal(SHOPPING_ITEMS.length,24);
 assert.equal(new Set(SHOPPING_ITEMS.map(x=>x.id)).size,24);
 for(const it of SHOPPING_ITEMS){
  assert.ok(it.name&&it.jp&&it.estPrice>0&&SHOPPING_CATEGORIES.includes(it.cat),'invalid item: '+it.id);
  if(it.photoUrl){
   assert.ok(fs.existsSync('web/'+it.photoUrl.replace(/^\.\//,'')),'missing shopping photo file: '+it.photoUrl);
   assert.ok(it.photoSource&&it.photoSourceUrl,'missing shopping photo source: '+it.id);
  }
  if(it.limited.includes('지역 한정')){
   assert.ok(it.stockNote.includes('재고 미확인'),'regional item missing stock uncertainty note: '+it.id);
  }
 }
 // Old backups without shopping normalize cleanly
 const normOld=normalize({format:1,patches:{},added:[],deleted:[],done:{},expenses:[],rate:830});
 assert.deepEqual(normOld.shopping,{});

 // Initial total calculation (24 items, qty 1 each)
 const baseState=empty();
 const initList=resolveShoppingList(baseState);
 assert.equal(initList.length,24);
 const initTotals=shoppingTotals(initList);
 assert.equal(initTotals.totalCount,24);
 assert.equal(initTotals.boughtCount,0);
 assert.equal(initTotals.boughtActualTotal,0);
 assert.equal(initTotals.estTotal,11780);

 // Toggle bought, qty change, actual price, custom add, base edit, delete
 baseState.shopping={
  entries:{
   'shop-05':{bought:true,qty:2,estPrice:450,actualPrice:420},
   'shop-23':{bought:true,qty:1,estPrice:200,actualPrice:null}
  },
  edits:{
   'shop-01':{name:'피스타치오 말차 수정',jp:'明治 ピスタチオ抹茶',cat:'말차',estPrice:700,desc:'수정 설명',limited:'상시',stockNote:''}
  },
  deleted:['shop-02'],
  custom:[{id:'shop-c-1',name:'추가 간식',jp:'テスト菓子',cat:'젤리',estPrice:300,desc:'직접 추가',limited:'직접 추가',stockNote:''}]
 };
 const norm=normalize(baseState);
 const resolved=resolveShoppingList(norm);
 assert.equal(resolved.length,24);
 assert.ok(!resolved.some(x=>x.id==='shop-02'));
 assert.equal(resolved.find(x=>x.id==='shop-01').name,'피스타치오 말차 수정');
 assert.equal(resolved.find(x=>x.id==='shop-01').estPrice,700);
 assert.equal(resolved.find(x=>x.id==='shop-c-1').isCustom,true);
 const tot=shoppingTotals(resolved);
 assert.equal(tot.boughtCount,2);
 assert.equal(tot.boughtActualTotal,420*2+200);
 assert.equal(tot.boughtEstTotal,450*2+200);

 // Duplicate-proof expense sync: add -> update in place -> remove
 const r1=syncShoppingExpense(norm);
 assert.equal(r1.action,'added');
 assert.equal(r1.next.expenses.filter(x=>x.ref==='shopping').length,1);
 assert.equal(r1.next.expenses.find(x=>x.ref==='shopping').yen,1040);
 assert.equal(r1.next.expenses.find(x=>x.ref==='shopping').day,2);

 const updatedState={...r1.next,shopping:{...r1.next.shopping,entries:{...r1.next.shopping.entries,'shop-05':{bought:true,qty:3,estPrice:450,actualPrice:400}}}};
 const r2=syncShoppingExpense(updatedState);
 assert.equal(r2.action,'updated');
 assert.equal(r2.next.expenses.filter(x=>x.ref==='shopping').length,1);
 assert.equal(r2.next.expenses.find(x=>x.ref==='shopping').yen,1400);

 const clearedState={...r2.next,shopping:{...r2.next.shopping,entries:{}}};
 const r3=syncShoppingExpense(clearedState);
 assert.equal(r3.action,'removed');
 assert.equal(r3.next.expenses.filter(x=>x.ref==='shopping').length,0);

 // Server sync preserves shopping state and expense.ref
 const cookie=await loginCookie();
 const cur=await (await call(cookie)).json();
 const syncData=r2.next;
 const startRes=await call(cookie,{op:'start',revision:cur.revision,data:syncData});
 assert.equal(startRes.status,200);
 const {share}=await startRes.json();
 const shared=await (await call(null,null,share)).json();
 assert.equal(shared.data.shopping.entries['shop-05'].qty,3);
 assert.equal(shared.data.shopping.custom[0].name,'추가 간식');
 assert.equal(shared.data.shopping.deleted[0],'shop-02');
 assert.equal(shared.data.expenses.find(x=>x.ref==='shopping').yen,1400);
});

test('Day 1 updated schedule removes Isshin, adds Torikizoku, updates Joypolis/transit/locker, and keeps legacy backups clean',()=>{
 assert.ok(!BASE.some(e=>e.id==='d1-11'||/잇신|一芯/.test(e.title+e.note+e.map)));
 assert.ok(!Object.hasOwn(BASE_DETAILS,'d1-11'));
 assert.equal(BASE.find(e=>e.id==='d1-09').time,'14:40–18:30');
 const d10=BASE.find(e=>e.id==='d1-10');
 assert.equal(d10.time,'18:30–19:20');
 assert.equal(parseYenEstimate(BASE_DETAILS['d1-10'].price),534);
 assert.equal(classifyTransitPass(BASE_DETAILS['d1-10']).badge,'유리카모메·JR 별도');
 const uotami=BASE.find(e=>e.id==='d1-13');
 assert.equal(uotami.time,'19:30–21:00');
 assert.equal(uotami.status,'예약 전');
 assert.ok(uotami.note.includes('1차'));
 assert.equal(BASE.find(e=>e.id==='d1-15').time,'21:00–21:05');
 const tori=BASE.find(e=>e.id==='d1-16');
 assert.equal(tori.time,'21:05–22:10');
 assert.equal(tori.status,'현장 주문');
 assert.equal(tori.link,'https://map.torikizoku.co.jp/detail/310/');
 assert.ok(BASE_DETAILS['d1-16'].menus.length>=4);
 assert.ok(fs.existsSync('web/media/torikizoku-ref.webp'));
 assert.equal(BASE.find(e=>e.id==='d1-12').time,'22:10–22:45');
 assert.equal(BASE.find(e=>e.id==='d1-14').time,'22:45~');
 assert.equal(clashes(BASE.filter(e=>e.day===1)).length,0);
 // Map stops for Day 1 contain Nippori/Torikizoku and no Isshin
 const d1Stops=stops(BASE.filter(e=>e.day===1));
 assert.ok(d1Stops.every(s=>s.lat&&s.lon));
 assert.ok(!d1Stops.some(s=>s.list.some(x=>x.id==='d1-11')));
 // Legacy backup containing stale d1-11 drops it cleanly while preserving other Day 1 edits
 const legacy={format:1,patches:{'d1-11':{time:'19:30–21:00'}},added:[],deleted:[],done:{'d1-07':true,'d1-11':true,'d1-13':true},prepaid:{'d1-11':true},details:{'d1-11':{hours:'13:00–24:00'}},planB:{'d1-11':{options:[],activeId:null}},expenses:[],rate:830};
 const norm=normalize(legacy);
 assert.equal(norm.patches['d1-11'],undefined);
 assert.equal(norm.done['d1-11'],undefined);
 assert.equal(norm.prepaid['d1-11'],undefined);
 assert.equal(norm.details['d1-11'],undefined);
 assert.equal(norm.planB['d1-11'],undefined);
 assert.equal(norm.done['d1-07'],true);
 assert.equal(norm.done['d1-13'],true);
});
