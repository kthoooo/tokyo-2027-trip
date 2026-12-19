import {TRIP,CATEGORIES,STATUSES,BASE} from './itinerary.js';
import {KEY,empty,normalize,current,update,remove,setDetail,startMinutes,range,clashes,booked,pending,locked,local,daysTo,live} from './state.js';
import {$,element as el,btn,action,link,paths,mapUrl,copy,panel,download,read,write,say,p} from './ui.js';
import {viewer,cachedView,sharing} from './sync.js';
import {mapPanel,stops} from './maps.js';
import {money,adjust,saveOffline,forecast,showWeather} from './extras.js';
import {openDetailSheet,detailSummary,getDetail,getBaseDetail,createDetailEditor,collectMediaUrls} from './detail.js';
import {deleteMedia} from './gallery.js';
const today=()=>local().slice(0,10),tripDay=()=>TRIP.days.find(d=>d.date===today())?.id;
const items=()=>current(state).filter(e=>e.day===state.tab);
let state=empty(),history=[],edit=false,filter='all',active=null,showPast=false,stamp='',sync=()=>{},saved=true,detailEditor=null;
let available=!viewer||!!cachedView();
const original=viewer?cachedView():read(KEY);
try{if(original)state=normalize(original)}catch{
 if(!viewer)write(KEY+'-old',original);
 say('기존 저장본 형식이 다릅니다. 더보기에서 원본을 내려받으세요.')
}
if(viewer)state.prep=read('view-prep',{});
state.tab=tripDay()||state.tab;
function store(shared=true){
 if(viewer){write('view-prep',state.prep);return}
 saved=write(KEY,state);if(saved)write('savedAt',Date.now());else say('기기 저장 실패 · 백업을 내려받으세요.');
 if(shared)sync()
}
function save(next,remember=true){
 if(viewer)return;
 if(remember){history.push(state);if(history.length>25)history.shift()}
 state=next;store();render();
}
function undo(){
 if(history.length){save(history.pop(),false);say('이전 상태로 되돌렸습니다.')}
}
function go(id){$(id)?.scrollIntoView({block:'start',behavior:'smooth'})}
function jump(e){state.tab=e.day;filter='all';showPast=true;render();go('event-'+e.id)}
function setDay(id){state.tab=id;filter='all';showPast=false;store(false);render()}
function clocks(all){
 const day=tripDay(),delta=daysTo(TRIP.days[0].date),time=local().slice(-5),minute=startMinutes(time);
 $('clock').textContent=time;$('daysLeft').textContent=day?'DAY '+day:delta>0?'D-'+delta:'4일';
 $('daysLabel').textContent=day?'여행 중':delta>0?'출발까지':'여행 완료';
 $('heroProgress').textContent=all.filter(pending).length+'건';
 document.body.classList.toggle('travel',!!day);
 const holder=$('now');holder.hidden=!day||!available;holder.replaceChildren();
 if(!day)return {};
 const {now,next}=live(all.filter(e=>e.day===day),minute);
 const focus=now?.e||next;
 holder.append(el('div','kicker','DAY '+day+'  /  도쿄 '+time+'  ·  '+(now?'현재 일정':next?'다음 일정':'오늘 일정 종료')));
 if(focus){
  const min=now?now.end-minute:startMinutes(next.time)-minute;
  holder.append(el('h2','',focus.title),el('div','',focus.time+' · '+min+'분 '+(now?'남음':'후 시작')));
  if(now&&next)holder.append(el('p','','다음  '+next.time+'  '+next.title));
  const actions=el('div','event-actions');actions.append(action('일정 보기',()=>jump(focus)));
  if(!focus.map&&next?.map&&now)actions.append(action('다음 길찾기',()=>paths(next)));if(focus.map)actions.append(action('길찾기',()=>paths(focus)));
  const hotel=all.find(x=>x.id==='d1-12');
  if(hotel?.map)actions.append(action('숙소',()=>paths(hotel)));
  if(now&&!viewer)actions.append(action(state.done[focus.id]?'완료 취소':'완료',()=>toggle(focus),true));
  holder.append(actions)
 }else holder.append(action('오늘 일정 보기',()=>{setDay(day);showPast=true;render();go('plan')}));
 return {now,next,minute}
}
function byStatus(e){
 return el('span','status '+(booked(e)?'confirmed':pending(e)?'pending':e.status==='방문 확정'?'visit':''),e.status)
}
function toggle(e){save({...state,done:{...state.done,[e.id]:!state.done[e.id]}})}
function openDetail(e){
 openDetailSheet(e,()=>state,{
  viewer,
  canEdit:edit&&!viewer,
  onEdit:(item,tab)=>form(item,tab),
  onToggleDone:item=>toggle(item)
 });
}
function eventCard(e,focus,overlap){
 const isMajor=e.category!=='transport';
 const row=el('article','timeline-row'+(isMajor?' major':'')+(state.done[e.id]?' completed':'')+(focus?' current':''));
 row.id='event-'+e.id;
 const info=detailSummary(state,e);
 const card=el('div','event clickable '+e.category),top=el('div','event-top'),body=el('div'),meta=el('div','event-meta');
 card.tabIndex=0;
 card.setAttribute('aria-label',e.title+' 상세 정보 보기');
 card.addEventListener('click',ev=>{if(ev.target.closest('button,a,input,summary'))return;openDetail(e)});
 card.addEventListener('keydown',ev=>{if(ev.target!==card)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDetail(e)}});
 meta.append(el('span','category',CATEGORIES.find(c=>c[0]===e.category)[1]));
 if(focus)meta.append(el('span','status confirmed','현재'));
 if(e.status!=='계획')meta.append(byStatus(e));
 if(locked(e))meta.append(el('span','category','잠금'));
 if(overlap)meta.append(el('span','status pending','시간 겹침'));
 if(info.photoCount)meta.append(el('span','photo-count-tag','사진 '+info.photoCount));
 body.append(meta,el('h3','',e.title));if(e.note)body.append(el('p','',e.note));
 const showThumb=info.coverPhoto&&(isMajor||state.details?.[e.id]?.photos?.length);
 if(showThumb){
  const thumb=el('img','card-thumb');
  thumb.src=info.coverPhoto.url;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';
  const bodyWrap=el('div','event-body-with-thumb');
  bodyWrap.append(body,thumb);
  top.append(bodyWrap);
 }else top.append(body);
 if(!viewer){const check=btn(state.done[e.id]?'✓':'','done-toggle',()=>toggle(e));check.setAttribute('aria-label',e.title+' 완료 상태');check.setAttribute('aria-pressed',!!state.done[e.id]);top.append(check)}
 else if(state.done[e.id])top.append(el('span','status confirmed','완료'));
 card.append(top);
 const links=el('div','event-actions');
 if(edit)links.append(btn('수정','edit-item primary',()=>form(e)));
 links.append(btn(info.hasInfo||info.photoCount?'상세 보기':'상세','mini-link detail-btn',()=>openDetail(e)));
 if(e.map)links.append(link('지도',mapUrl(e.map)),btn('길찾기','mini-link',()=>paths(e)),btn('복사','mini-link',()=>copy(e.map)));
 if(e.link)links.append(link(pending(e)?'예약 사이트':'공식 정보',e.link));
 if(links.children.length)card.append(links);
 const when=el('div','time');when.append(e.time.split(/[–~-]/)[0]);if(e.time.endsWith('~'))when.append('~');if(/[–~-].+/.test(e.time))when.append(el('span','end','–'+e.time.split(/[–~-]/)[1]));
 row.append(when,el('div','marker'),card);return row
}
function calendar(e){
 const escape=s=>s.replace(/[\\,;]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
 const date=e.open.replaceAll('-','');
 download('booking-'+date+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tokyo2027//Trip//KO','BEGIN:VEVENT','UID:'+e.id+'-'+date+'@tokyo-trip','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:'+escape(e.title+' 예약 확인'),'DESCRIPTION:'+escape(e.link),'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8')
}
function booking(e){
 const card=el('div','booking'),top=el('div','booking-top'),h=el('div');
 h.append(btn(e.title,'booking-title',()=>jump(e)),el('div','booking-time',TRIP.days[e.day-1].label+' · '+e.time));top.append(h,byStatus(e));card.append(top);
 const actions=el('div','booking-actions');
 if(pending(e)){
  const left=daysTo(e.open);
  card.append(el('div','opening'+(left<=0?' due':''),e.open?'오픈 '+e.open.slice(5).replace('-','.')+' · '+(left>0?'D-'+left:left===0?'오늘 확인':'오픈일 지남 · 확인 필요'):'오픈일 미입력'));
  if(e.open)actions.append(btn('캘린더','mini-link',()=>calendar(e)))
 }
 if(e.link)actions.append(link(pending(e)?'예약 사이트':'공식 정보',e.link));
 if(!viewer)actions.append(btn('상태 수정','edit-item',()=>form(e)));card.append(actions);return card
}
function render(){
 stamp=local();const all=current(state),day=TRIP.days[state.tab-1],xs=items(),{now,minute}=clocks(all);
 document.querySelector('.workspace').hidden=!available;document.querySelector('.trip-strip').hidden=!available;document.querySelector('.hero').hidden=!available;
 $('expenses').disabled=!available;$('shiftBtn').hidden=$('editButton').hidden=!!viewer;
 $('editButton').textContent=edit?'수정 완료':'일정 수정';$('editButton').setAttribute('aria-pressed',edit);
 $('editBanner').hidden=!edit;$('editBanner').firstElementChild.textContent=saved?'항목의 수정 버튼을 누르세요.':'기기 저장 불가 · 백업 필요';
 $('dayTabs').replaceChildren(...TRIP.days.map(d=>{const b=btn('','day-tab',()=>setDay(d.id));b.setAttribute('aria-current',d.id===state.tab);b.append(el('strong','','DAY '+d.id),el('span','',d.label));return b}));
 const route=el('div','route');let prev='';
 for(const x of stops(xs)){if(x.name===prev)continue;if(prev)route.append(el('span','route-sep','→'));route.append(el('span','route-chip',x.name));prev=x.name}
 const hotel=all.find(x=>x.id==='d1-12');
 const hotelStrip=document.querySelector('.hotel-strip');
 hotelStrip.hidden=!hotel?.map;
 if(hotel?.map){
  hotelStrip.querySelector('a').href=mapUrl(hotel.map);
  if(hotel.map!==BASE.find(x=>x.id==='d1-12').map)hotelStrip.querySelector('strong').textContent=hotel.map;
  else hotelStrip.querySelector('strong').textContent='란도르 레지던스 도쿄 그랜드'
 }
 const flights=[['d1-04',1],['d4-13',4]];
 document.querySelectorAll('.trip-strip>div:not(.trip-division):not(.hotel-strip)').forEach((node,i)=>{
   const e=all.find(x=>x.id===flights[i][0]);node.hidden=!e;
   if(e){const [t,end]=e.time.split(/[–~-]/);node.querySelector('strong').textContent=TRIP.days[e.day-1].label.slice(0,5)+' '+(i?'나리타 ':'인천 ')+t;node.querySelector('small').textContent=(i?'→ 인천 ':'→ 나리타 ')+(end||'')}
 });
 const summary=$('daySummary'),anchors=xs.filter(booked).map(x=>x.time.split('–')[0]+' '+x.title);
 const changed=xs.some(e=>{const old=BASE.find(x=>x.id===e.id);return !old||['map','day','title','time'].some(k=>e[k]!==old[k])})||xs.length!==BASE.filter(e=>e.day===day.id).length;
 summary.replaceChildren(el('h3','',changed?day.label+' 일정':day.title),route);
 if(anchors.length)summary.append(el('p','','예약·구매  '+anchors.join('  /  ')));
 const pendingDay=xs.filter(pending);
 $('pendingFilter').textContent='미확정 '+pendingDay.length;
 for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']]){
  $(id).classList.toggle('active',filter===v);$(id).setAttribute('aria-pressed',filter===v)
 }
 $('dayProgress').textContent=xs.filter(e=>state.done[e.id]).length+' / '+xs.length+' 완료';
 const list=filter==='main'?xs.filter(e=>e.category!=='transport'):filter==='pending'?pendingDay:xs;
 const past=tripDay()===day.id&&filter==='all'&&!edit?list.filter(e=>{const [a,b]=range(e.time);return (b??(list[list.indexOf(e)+1]?startMinutes(list[list.indexOf(e)+1].time):1440))<=minute}):[];
 const timeline=$('timeline'),bad=new Set(clashes(xs).flat().map(e=>e.id));timeline.replaceChildren();
 if(past.length)timeline.append(btn('지난 일정 '+past.length+'개 '+(showPast?'접기':'펼치기'),'filter past',()=>{showPast=!showPast;render()}));
 for(const e of list)if(showPast||!past.includes(e))timeline.append(eventCard(e,now?.e.id===e.id,bad.has(e.id)));
 if(!list.length)timeline.append(el('div','empty',filter==='pending'?'이 날짜에 미확정 예약이 없습니다.':'표시할 일정이 없습니다.'));
 const waiting=all.filter(pending).sort((a,b)=>(a.open||'9').localeCompare(b.open||'9')),confirmed=all.filter(booked);
 $('pendingCount').textContent='미확정 '+waiting.length+'건';
 $('reservationList').replaceChildren(...waiting.map(booking));$('confirmedCount').textContent=confirmed.length+'건';$('confirmedList').replaceChildren(...confirmed.map(booking));
 renderPrep()
}
const PREP=[
  ['passport','여권 · 항공권 확인'],
  ['hotel','숙소 예약 확인'],
  ['esim','eSIM 준비'],
  ['skyline','스카이라이너 왕복권 / 좌석 확인'],
  ['metro','지하철 24시간권 2장 · 스이카'],
  ['tickets','조이폴리스 · 팀랩 · 디즈니씨 · 만요클럽 티켓'],
  ['card','결제수단 · 현금 준비'],
  ['charger','휴대전화 · 보조배터리']
];
function renderPrep(){
  $('prepList').replaceChildren(...PREP.map(([id,title])=>{
    const li=el('li'),label=el('label'),input=el('input');input.type='checkbox';input.checked=!!state.prep[id];
    input.addEventListener('change',()=>{state={...state,prep:{...state.prep,[id]:input.checked}};store(false)});label.append(input,el('span','',title));li.append(label);return li;
  }));
}
function opts(id,values){$(id).replaceChildren(...values.map(([value,label])=>{const o=el('option','',label);o.value=value;return o}))}
opts('fDay',TRIP.days.map(d=>[d.id,'DAY '+d.id+' · '+d.label]));
opts('fCategory',CATEGORIES);opts('fStatus',STATUSES.map(v=>[v,v]));
const fields=['day','time','title','category','status','note','map','link','open','lock','coord'];
const ctrl=k=>$('f'+k[0].toUpperCase()+k.slice(1));
function form(e,initialTab='basic'){
 if(viewer)return;
 active=e?.id||null;
 const data=e||{day:state.tab,time:'',title:'',category:'activity',status:'계획',note:'',map:'',link:'',open:'',lock:false,coord:''};
 $('formTitle').textContent=e?'일정 · 상세 수정':'일정 추가';$('deleteButton').hidden=!e;$('formError').textContent='';
 for(const key of fields)ctrl(key).value=key==='lock'?Number(data.lock):data[key];
 function lock(){
  const fixed=booked({status:$('fStatus').value});$('fLock').disabled=fixed;$('fLock').value=fixed?'1':String(+data.lock);
  $('fOpen').parentElement.hidden=fixed
 }
 $('fStatus').onchange=lock;lock();
 if(detailEditor){detailEditor.destroy();detailEditor=null}
 detailEditor=createDetailEditor({
  tabsEl:$('itemFormTabs'),
  detailEl:$('itemDetailPane'),
  photosEl:$('itemPhotosPane'),
  categorySelect:$('fCategory'),
  initialTab,
  initialDetail:e?getDetail(state,e):null,
  initialCategory:data.category
 });
 $('itemDialog').showModal();$('itemDialog').scrollTop=0
}
$('itemForm').onsubmit=ev=>{
 ev.preventDefault();
 if(detailEditor?.isUploading()){$('formError').textContent='사진 업로드가 끝난 뒤 저장하세요.';return}
 try{
  const d=Object.fromEntries(fields.map(k=>[k,ctrl(k).value.trim()]));d.day=+d.day;d.lock=$('fLock').disabled?!!current(state).find(x=>x.id===active)?.lock:d.lock==='1';
  const prevMedia=collectMediaUrls(state.details);
  const next=structuredClone(state);update(next,active,d);next.tab=d.day;
  const id=active||next.added.at(-1).id;
  if(detailEditor)setDetail(next,id,detailEditor.getDraft(),getBaseDetail(id));
  const problems=clashes(current(next)).filter(pair=>pair.some(x=>x.id===id));
  if(problems.length&&!confirm('시간이 겹칩니다.\n'+problems.map(pair=>pair.map(x=>x.title).join(' / ')).join('\n')+'\n그대로 저장할까요?'))return;
  filter='all';save(next);
  const nextMedia=collectMediaUrls(next.details);
  for(const url of prevMedia)if(!nextMedia.has(url))deleteMedia(url);
  $('itemDialog').close();say(saved?'일정과 상세 정보를 저장했습니다.':'기기 저장 실패 · 백업을 내려받으세요.')
 }catch(e){$('formError').textContent=e.message}
};
$('deleteButton').onclick=()=>{if(!active||!confirm('이 일정을 삭제할까요?'))return;const out=structuredClone(state);remove(out,active);save(out);$('itemDialog').close();say('삭제했습니다. 더보기에서 되돌릴 수 있습니다.')};
$('addButton').onclick=()=>form(null);
$('editButton').onclick=()=>{edit=!edit;filter='all';render();if(edit)go('plan')};
$('shiftBtn').onclick=()=>adjust(state,items(),save);
$('mapBtn').onclick=()=>mapPanel(items(),state.tab);
for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']])$(id).onclick=()=>{filter=v;render()};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{if(d.contains($('toast')))document.body.append($('toast'));if(d.id==='itemDialog'&&detailEditor){detailEditor.destroy();detailEditor=null}}));
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);$('theme').textContent=dark?'☀':'☾';$('theme').setAttribute('aria-pressed',dark);document.querySelector('meta[name=theme-color]').content=dark?'#102124':'#f6f6f1';
}
theme(read('dark',matchMedia('(prefers-color-scheme: dark)').matches));
$('theme').onclick=()=>{const d=!document.documentElement.classList.contains('dark');write('dark',d);theme(d)};
$('forecast').onclick=showWeather;
$('expenses').onclick=()=>money(state,save,viewer);
function tools(){
 const menu=$('toolsDialog'),controls=$('toolActions');
 function add(t,fn){controls.append(action(t,()=>{menu.close();fn()}))}
 controls.replaceChildren();add('동행 공유',()=>$('sync').click());add('준비물',()=>go('kit'));add('화면 모드 전환',()=>$('theme').click());add('도쿄 날씨',showWeather);
 if(available){add('오프라인 파일 저장',()=>saveOffline(current(state),false));add('4일 인쇄 · PDF',()=>saveOffline(current(state),true))}
 if(!viewer&&history.length)add('실행 취소',undo);
 if(!viewer&&read(KEY+'-old'))add('이전 원본 백업',()=>download('tokyo-original.json',JSON.stringify(read(KEY+'-old')),'application/json'));
 const at=read('savedAt');$('lastSaved').textContent=(at&&!viewer?'최근 기기 저장 '+local(at).replace('T',' ')+' · ':'')+'아이폰은 Safari 공유 메뉴에서 홈 화면에 추가할 수 있습니다. 지도와 실시간 정보는 인터넷 연결이 필요합니다.';
 $('settingsMessage').textContent='';for(const x of document.querySelectorAll('.settings-row'))x.hidden=!!viewer;
 menu.showModal()
}
$('toolsButton').onclick=tools;
$('exportButton').onclick=()=>download('Tokyo-2027-'+today()+'.json',JSON.stringify(state,null,2),'application/json');
$('importButton').onclick=()=>$('importFile').click();
$('importFile').onchange=async()=>{
 try{const file=$('importFile').files[0];if(!file)return;if(file.size>2000000)throw Error('파일이 너무 큽니다.');
 const data=JSON.parse(await file.text());if(!data.patches||!Array.isArray(data.added)||!Array.isArray(data.deleted))throw Error('백업에 일정 정보가 없습니다.');
 const next=normalize(data);if(confirm('일정, 경비와 체크를 백업 내용으로 교체할까요? 공유 중이면 동행자에게도 반영됩니다.')){save(next);$('toolsDialog').close()}
 }catch(e){$('settingsMessage').textContent=e.message}finally{$('importFile').value=''}
};
$('resetButton').onclick=()=>{if(confirm('일정과 체크 상태를 초기화할까요? 공유 중이면 동행자에게도 반영됩니다.')){filter='all';save({...empty(),expenses:state.expenses,rate:state.rate});$('toolsDialog').close()}};
const nav=document.querySelector('.mobile-nav');
const icons=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M4 5H20V21H4Z M4 10H20 M8 3V7 M16 3V7 M8 14H10 M14 14H16 M8 17H10','M5 4H19V21L15 18 12 21 9 18 5 21Z M8 10L11 13 16 8','M3 7H21V20H3Z M4 7V5L17 3V7 M20 12H15V15H20','M4 12h1M11 12h1M18 12h1'];
['홈','일정','예약','경비','더보기'].forEach((t,i)=>{
 const b=btn('',i===0?'selected':'',()=>{
 if(i<3){go(['home','plan','reservations'][i]);[...nav.children].forEach((n,j)=>n.classList.toggle('selected',j===i))}
 else if(i===3)$('expenses').click();else tools()
 });
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';b.append(t);nav.append(b)
});
render();
sync=sharing(()=>state,data=>{
 if(data){state={...data,tab:state.tab,prep:state.prep};available=true;history=[];store(false)}
 else{available=false;state=empty()}
 render()
});
function refresh(){
 if(stamp.slice(0,10)!==today()){state.tab=tripDay()||state.tab;showPast=false}
 if(stamp!==local())render();
}
setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);
forecast();setInterval(()=>{if(!document.hidden)forecast()},1800000);
let ready=false;
function connectivity(){$('offline').textContent=!navigator.onLine?'오프라인':ready?'오프라인 준비됨':'오프라인 파일 저장';}
$('offline').onclick=tools;connectivity();addEventListener('online',()=>{connectivity();forecast()});addEventListener('offline',connectivity);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;connectivity()}).catch(connectivity);
