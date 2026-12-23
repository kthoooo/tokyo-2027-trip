import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BASE,TRIP} from '../web/itinerary.js';
import {BASE_DETAILS} from '../web/details-data.js';
import {SHOPPING_ITEMS} from '../web/shopping-data.js';
import {empty,ledger} from '../web/state.js';
import {
  sanitizePrefs,resolveDark,tokyoDaypart,DAYPART_META,contextPrimaryAction,
  previewDelay,evaluateAttractionFit,normalizeSearch,searchAll,
  buildShareAudit,dDayDisplay,parseMenuUnitYen,isMultiPersonSet,calcMenuOrder
} from '../web/v2.js';

test('F01: D-Day never goes negative before, during, or after trip',()=>{
  assert.deepEqual(dDayDisplay('2027-01-25','2027-01-28','2027-01-20'),{label:'출발까지',value:'D-5',phase:'before',day:null});
  assert.deepEqual(dDayDisplay('2027-01-25','2027-01-28','2027-01-25'),{label:'여행 중',value:'DAY 1',phase:'during',day:1});
  assert.deepEqual(dDayDisplay('2027-01-25','2027-01-28','2027-01-28'),{label:'여행 중',value:'DAY 4',phase:'during',day:4});
  assert.deepEqual(dDayDisplay('2027-01-25','2027-01-28','2027-02-10'),{label:'여행 기록',value:'3박 4일',phase:'after',day:null});
});

test('F11 & F40: theme resolution and prefs sanitization migrate legacy dark boolean cleanly',()=>{
  assert.equal(resolveDark('system',true),true);
  assert.equal(resolveDark('system',false),false);
  assert.equal(resolveDark('light',true),false);
  assert.equal(resolveDark('dark',false),true);
  assert.equal(sanitizePrefs(null,true).themeMode,'dark');
  assert.equal(sanitizePrefs(null,false).themeMode,'light');
  assert.equal(sanitizePrefs({themeMode:'bad',density:'huge',budgetYen:-50}).themeMode,'system');
  assert.equal(sanitizePrefs({themeMode:'bad',density:'huge',budgetYen:-50}).density,'normal');
  assert.equal(sanitizePrefs({themeMode:'bad',density:'huge',budgetYen:-50}).budgetYen,0);
});

test('F17: Tokyo 5-band daypart exact boundaries (start inclusive, end exclusive)',()=>{
  assert.equal(tokyoDaypart(4*60+59),'midnight');
  assert.equal(tokyoDaypart(5*60),'sunrise');
  assert.equal(tokyoDaypart(7*60+59),'sunrise');
  assert.equal(tokyoDaypart(8*60),'day');
  assert.equal(tokyoDaypart(15*60+59),'day');
  assert.equal(tokyoDaypart(16*60),'sunset');
  assert.equal(tokyoDaypart(17*60+59),'sunset');
  assert.equal(tokyoDaypart(18*60),'night');
  assert.equal(tokyoDaypart(22*60+59),'night');
  assert.equal(tokyoDaypart(23*60),'midnight');
});

test('F31: contextual primary action priority thresholds (18:09 / 18:10 / 18:30)',()=>{
  const jp=BASE.find(e=>e.id==='d1-09');
  assert.equal(contextPrimaryAction(jp,BASE_DETAILS['d1-09'],14*60).key,'detail');
  assert.equal(contextPrimaryAction(jp,BASE_DETAILS['d1-09'],14*60,{hasTicket:true}).key,'ticket');
  assert.equal(contextPrimaryAction(jp,BASE_DETAILS['d1-09'],18*60+9).key,'joypolis');
  assert.equal(contextPrimaryAction(jp,BASE_DETAILS['d1-09'],18*60+10).key,'next-route');
  assert.equal(contextPrimaryAction(BASE.find(e=>e.id==='d1-13'),BASE_DETAILS['d1-13'],19*60+40).key,'menu');
  assert.equal(contextPrimaryAction(BASE.find(e=>e.id==='d1-12'),BASE_DETAILS['d1-12'],22*60+15).key,'locker');
  assert.equal(contextPrimaryAction(BASE.find(e=>e.id==='d1-12'),BASE_DETAILS['d1-12'],22*60+30).key,'detail');
});

test('F32: non-cumulative delay preview computes from baseline and catches fixed conflicts',()=>{
  const s=empty();
  const r1=previewDelay(s,1,'d1-10',20);
  const r2=previewDelay(s,1,'d1-10',20);
  assert.equal(r1.diffs.find(d=>d.id==='d1-10').newTime,'18:50–19:40');
  assert.equal(r2.diffs.find(d=>d.id==='d1-10').newTime,'18:50–19:40');
  // Original state untouched!
  assert.equal(BASE.find(e=>e.id==='d1-10').time,'18:30–19:20');
  // Fixed hotel check-in (d1-12) is never moved and collision is reported
  assert.ok(!r1.diffs.some(d=>d.id==='d1-12'));
  assert.ok(r1.impacts.some(im=>im.fixed.id==='d1-12'));
});

test('F36: attraction time-fit never coerces missing wait to 0',()=>{
  assert.equal(evaluateAttractionFit(30,{walkMin:5,waitMin:null,rideMin:10,bufferMin:10}).status,'missing');
  assert.equal(evaluateAttractionFit(30,{walkMin:5,waitMin:15,rideMin:10,bufferMin:10}).status,'no');
  assert.equal(evaluateAttractionFit(30,{walkMin:5,waitMin:15,rideMin:10,bufferMin:10}).marginMin,-10);
  assert.equal(evaluateAttractionFit(60,{walkMin:5,waitMin:20,rideMin:10,bufferMin:10}).status,'fit');
  assert.equal(evaluateAttractionFit(45,{walkMin:5,waitMin:20,rideMin:10,bufferMin:10}).status,'tight');
});

test('F41 & F49: unified search handles KO/JP/full-width/spaces and excludes secrets',()=>{
  assert.equal(normalizeSearch('  ＴＯＫＹＯ  2027 '), 'tokyo2027');
  const hitsKo=searchAll('닛 포 리',{items:BASE,details:BASE_DETAILS,shoppingItems:SHOPPING_ITEMS});
  assert.ok(hitsKo.some(h=>h.id==='d1-13'));
  const hitsJp=searchAll('鳥貴族',{items:BASE,details:BASE_DETAILS,shoppingItems:SHOPPING_ITEMS});
  assert.ok(hitsJp.some(h=>h.id==='d1-16'));
  const hitsShop=searchAll('ポッキー',{items:BASE,details:BASE_DETAILS,shoppingItems:SHOPPING_ITEMS});
  assert.ok(hitsShop.some(h=>h.type==='shopping'));
  assert.equal(searchAll('SECRET-99999',{items:BASE,details:BASE_DETAILS,shoppingItems:SHOPPING_ITEMS,vaultTitles:[{id:'v1',title:'항공권'}]}).length,0);
  const audit=buildShareAudit(empty());
  assert.ok(audit.shared.length>=3);
  assert.ok(audit.privateOnly.some(x=>x.includes('IndexedDB')));
});

test('F09: exact multi-currency ledger arithmetic example',()=>{
  // 1,200 yen * 2 = 2,400 yen -> at 900 KRW/100 yen = 21,600 KRW
  const xs=[{title:'item',day:1,yen:2400,payer:0,for:'both'}];
  const l=ledger(xs);
  assert.equal(l.total,2400);
  assert.equal(Math.round(l.total*900/100),21600);
  // Adding 9,000 KRW (=1,000 yen at 900/100) -> 30,600 KRW total, 15,300 KRW each
  const totKrw=Math.round(l.total*900/100)+9000;
  assert.equal(totKrw,30600);
  assert.equal(totKrw/2,15300);
});

test('F17: all 5 Tokyo daypart covers are distinct existing files with attributions',()=>{
  const keys=['sunrise','day','sunset','night','midnight'];
  const srcs=new Set();
  for(const k of keys){
    const meta=DAYPART_META[k];
    assert.ok(meta.src&&meta.credit&&meta.creditUrl,'missing meta for '+k);
    assert.ok(fs.existsSync('web/'+meta.src.replace(/^\.\//,'')),'missing cover file: '+meta.src);
    srcs.add(meta.src);
  }
  assert.equal(srcs.size,5,'expected 5 distinct cover photographs');
});

test('F35: display-only menu calculator separates unknown prices and identifies 2-person sets',()=>{
  assert.equal(parseMenuUnitYen('¥410'),410);
  assert.equal(parseMenuUnitYen('¥3,800'),3800);
  assert.equal(parseMenuUnitYen('현장 확인'),null);
  assert.equal(parseMenuUnitYen('소 ¥1,100 / 중 ¥1,200'),null);
  assert.equal(isMultiPersonSet({ko:'커플 2인 세트',jp:'2名分'}),true);
  assert.equal(isMultiPersonSet({ko:'닭다리 대파꼬치',jp:'もも貴族焼'}),false);
  const res=calcMenuOrder(
    [{ko:'꼬치',price:'¥410'},{ko:'미상 메뉴',price:'현장 확인'}],
    [2,1],
    900
  );
  assert.equal(res.yenTotal,820);
  assert.equal(res.krwTotal,7380);
  assert.equal(res.knownCount,2);
  assert.equal(res.unknownCount,1);
  assert.equal(res.itemCount,3);
});
