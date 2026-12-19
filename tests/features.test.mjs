import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from '../dist/server/index.js';
import {BASE} from '../web/itinerary.js';
import {empty,normalize,range,delay,live,ledger,local,daysTo,current,update,pending,clashes,locked} from '../web/state.js';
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
 const state=empty(),x=BASE.find(e=>e.id==='d2-14');assert.equal(BASE.filter(pending).length,3);
 update(state,x.id,{...x,status:'예약 완료'});
 const target=current(state).find(e=>e.id===x.id);assert.ok(locked(target));assert.ok(!target.note.includes('예약 예정'));
 const {out,conflicts}=delay(state,2,'d2-01',30);assert.ok(conflicts.length);assert.equal(current(out).find(e=>e.id===x.id).time,x.time);
 assert.throws(()=>delay(empty(),3,'d3-11',20));assert.equal(current(delay(empty(),3,'d3-11',-10).out).find(e=>e.id==='d3-11').time,'22:50–23:50');
 assert.equal(current(out).filter(pending).length,2);assert.equal(clashes(BASE).length,0)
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
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_trips.sql','utf8'));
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
test('worker assets available including offline shell',async()=>{
 for(const f of ['',...fs.readdirSync('web')]){
  const res=await worker.fetch(new Request(base+'/'+f),env);
  assert.equal(res.status,200);assert.ok((await res.arrayBuffer()).byteLength>0)
 }
 assert.equal((await worker.fetch(new Request(base+'/server.js'),env)).status,404)
});
