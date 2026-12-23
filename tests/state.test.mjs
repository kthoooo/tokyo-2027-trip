import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BASE} from '../web/itinerary.js';
import {empty,normalize,current,update,remove} from '../web/state.js';
test('base itinerary is complete and IDs unique', ()=>{
  assert.equal(BASE.length,57); assert.equal(new Set(BASE.map(e=>e.id)).size,57);
  assert.equal(current(empty()).filter(e=>e.day===1).length,15);
  assert.equal(current(empty()).filter(e=>e.day===2).length,18);
  assert.equal(current(empty()).filter(e=>e.day===3).length,11);
  assert.equal(current(empty()).filter(e=>e.day===4).length,13);
  assert.equal(current(empty()).find(e=>e.id==='d2-14').status,'예약 전');
});
test('edit stores only changed fields and survives round trip',()=>{
 const s=empty();const e=current(s).find(e=>e.id==='d2-14');
 update(s,e.id,{...e,time:'17:20–18:20',status:'예약 완료'});
 assert.deepEqual(s.patches[e.id],{time:'17:20–18:20',status:'예약 완료'});
 const imported=normalize(JSON.parse(JSON.stringify(s)));
 assert.equal(current(imported).find(x=>x.id===e.id).time,'17:20–18:20');
 assert.equal(current(imported).find(x=>x.id===e.id).title,e.title);
});
test('added items sorted and deletions persist',()=>{
 const s=empty();const e=current(s)[0];update(s,null,{...e,time:'03:30',title:'추가 일정'});
 assert.equal(current(s)[0].title,'추가 일정');
 remove(s,e.id);assert.equal(current(normalize(s)).find(x=>x.id===e.id),undefined);
 const custom=current(s)[0];remove(s,custom.id);assert.equal(current(s).length,56);
});
test('invalid data rejected',()=>{
 const s=empty();const e=current(s)[0];
 assert.throws(()=>update(s,e.id,{...e,link:'javascript:alert(1)'}));
 assert.throws(()=>update(s,e.id,{...e,time:'99:99'}));
});
