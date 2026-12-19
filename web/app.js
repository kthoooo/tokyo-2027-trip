import {TRIP,CATEGORIES,STATUSES,BASE} from './itinerary.js';
import {KEY,empty,normalize,current,update,remove,setDetail,startMinutes,range,clashes,booked,pending,locked,local,daysTo,live} from './state.js';
import {$,element as el,btn,action,link,paths,mapUrl,copy,panel,download,read,write,say,p,thumbUrl,attachSkeleton} from './ui.js';
import {viewer,cachedView,sharing} from './sync.js';
import {mapPanel,stops} from './maps.js';
import {money,adjust,saveOffline,forecast,showWeather} from './extras.js';
import {openDetailSheet,detailSummary,getDetail,getBaseDetail,createDetailEditor,collectMediaUrls} from './detail.js';
import {deleteMedia} from './gallery.js';

const today=()=>local().slice(0,10),tripDay=()=>TRIP.days.find(d=>d.date===today())?.id;
const items=()=>current(state).filter(e=>e.day===state.tab);
let state=empty(),history=[],edit=false,filter='all',active=null,showPast=false,stamp='',sync=()=>{},saved=true,detailEditor=null,activeNav=0;
let available=!viewer||!!cachedView();
const original=viewer?cachedView():read(KEY);
try{if(original)state=normalize(original)}catch{
 if(!viewer)write(KEY+'-old',original);
 say('기존 저장본 형식이 다릅니다. 더보기에서 원본을 내려받으세요.')
}
if(viewer)state.prep=read('view-prep',{});
state.tab=tripDay()||state.tab;

const coverEl=$('coverImg');
if(coverEl)attachSkeleton(coverEl);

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
function jump(e){state.tab=e.day;filter='all';showPast=true;render(true);go('event-'+e.id)}
function setDay(id,scrollToPlan=false){
 const changed=state.tab!==id;
 state.tab=id;filter='all';showPast=false;store(false);render(changed);
 if(scrollToPlan)go('plan');
}

function clocks(all){
 const day=tripDay(),delta=daysTo(TRIP.days[0].date),time=local().slice(-5),minute=startMinutes(time);
 $('clock').textContent=time;
 $('daysLeft').textContent=day?'DAY '+day:delta>0?'D-'+delta:'3박 4일';
 $('daysLabel').textContent=day?'여행 중':delta>0?'출발까지':'여정 기록';
 const pendCount=all.filter(pending).length;
 $('heroProgress').textContent=pendCount?pendCount+'건 필요':'완료';
 document.body.classList.toggle('travel',!!day);
 const holder=$('now');holder.hidden=!day||!available;holder.replaceChildren();
 if(!day)return {};
 const {now,next}=live(all.filter(e=>e.day===day),minute);
 const focus=now?.e||next;
 holder.append(el('div','live-kicker','DAY '+day+' · 도쿄 '+time+' · '+(now?'현재 진행 중':next?'다음 일정':'오늘 일정 종료')));
 if(focus){
  const min=now?now.end-minute:startMinutes(next.time)-minute;
  holder.append(el('h2','',focus.title),el('div','live-meta',focus.time+' · '+min+'분 '+(now?'남음':'후 시작')));
  if(now&&next)holder.append(el('p','','다음 · '+next.time+' '+next.title));
  const actions=el('div','live-actions');actions.append(action('상세 가이드',()=>openDetail(focus),true),action('타임라인 이동',()=>jump(focus)));
  if(!focus.map&&next?.map&&now)actions.append(action('다음 길찾기',()=>paths(next)));
  if(focus.map)actions.append(action('길찾기',()=>paths(focus)));
  const hotel=all.find(x=>x.id==='d1-12');
  if(hotel?.map)actions.append(action('숙소',()=>paths(hotel)));
  if(now&&!viewer)actions.append(action(state.done[focus.id]?'완료 취소':'완료 표시',()=>toggle(focus)));
  holder.append(actions)
 }else holder.append(action('오늘 일정 보기',()=>{setDay(day);showPast=true;render();go('plan')}));
 return {now,next,minute}
}

function statusDot(e){
 if(!e.status||e.status==='계획')return null;
 const cls=booked(e)?'confirmed':pending(e)?'pending':e.status==='방문 확정'?'visit':'neutral';
 return el('span','status-inline '+cls,e.status);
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

function openMapForDay(dayId=state.tab){
 if(dayId!==state.tab){state.tab=dayId;store(false);render()}
 mapPanel(current(state).filter(e=>e.day===dayId),dayId,picked=>openMapForDay(picked));
}

function eventCard(e,focus,overlap){
 const isMajor=e.category!=='transport';
 const done=!!state.done[e.id];
 const info=detailSummary(state,e);
 const catLabel=CATEGORIES.find(c=>c[0]===e.category)[1];
 const customPhotos=state.details?.[e.id]?.photos?.length>0;

 // Slim Editorial Transit Row (unless in edit mode or custom photo added)
 if(!isMajor&&!customPhotos){
  const row=el('article','timeline-row transit-item'+(done?' completed':'')+(focus?' current':''));
  row.id='event-'+e.id;
  const startT=e.time.split(/[–~-]/)[0];
  const when=el('div','time transit-time',startT);
  const rail=el('div','marker transit-marker');
  const bar=el('div','transit-bar');
  bar.tabIndex=0;
  bar.setAttribute('role','button');
  bar.setAttribute('aria-label',e.title+' 이동 가이드 보기');
  bar.addEventListener('click',ev=>{if(ev.target.closest('button,a'))return;openDetail(e)});
  bar.addEventListener('keydown',ev=>{if(ev.target!==bar)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDetail(e)}});

  const textWrap=el('div','transit-text');
  const titleLine=el('div','transit-titleline');
  titleLine.append(el('span','transit-title',e.title));
  if(booked(e)||pending(e))titleLine.append(statusDot(e));
  if(overlap)titleLine.append(el('span','status-inline pending','시간 겹침'));
  textWrap.append(titleLine);
  const sub=info.subline||e.note||'';
  if(sub)textWrap.append(el('span','transit-sub',sub));

  const right=el('div','transit-right');
  if(edit&&!viewer){
   right.append(btn('편집','edit-pill',ev=>{ev.stopPropagation();form(e)}));
  }
  if(!viewer){
   const check=btn(done?'✓':'','done-toggle small',ev=>{ev.stopPropagation();toggle(e)});
   check.setAttribute('aria-label',e.title+' 완료 상태');
   check.setAttribute('aria-pressed',done);
   right.append(check);
  }else if(done){
   right.append(el('span','status-inline confirmed','완료'));
  }
  right.append(el('span','chevron','›'));
  bar.append(textWrap,right);
  row.append(when,rail,bar);
  return row;
 }

 // Major Stop Editorial Entry (Food, Cafe, Activity, Shopping, Hotel, Rest)
 const row=el('article','timeline-row major'+(done?' completed':'')+(focus?' current':''));
 row.id='event-'+e.id;

 const [startT,endT]=e.time.split(/[–~-]/);
 const when=el('div','time');
 when.append(el('strong','',startT+(e.time.endsWith('~')?'~':'')));
 if(endT)when.append(el('span','end',endT));

 const card=el('div','event clickable '+e.category);
 card.tabIndex=0;
 card.setAttribute('role','button');
 card.setAttribute('aria-label',e.title+' 상세 가이드 보기');
 card.addEventListener('click',ev=>{if(ev.target.closest('button,a,input,summary'))return;openDetail(e)});
 card.addEventListener('keydown',ev=>{if(ev.target!==card)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDetail(e)}});

 const meta=el('div','event-meta');
 meta.append(el('span','category',catLabel));
 if(focus)meta.append(el('span','status-inline current-tag','진행 중'));
 const st=statusDot(e);
 if(st)meta.append(st);
 if(overlap)meta.append(el('span','status-inline pending','시간 겹침'));

 const body=el('div','event-copy');
 body.append(meta,el('h3','',e.title));
 if(e.note)body.append(el('p','',e.note));
 if(edit&&!viewer){
  const editBar=el('div','event-edit-actions');
  editBar.append(
   btn('기본 편집','edit-pill',ev=>{ev.stopPropagation();form(e,'basic')}),
   btn('상세 · 메뉴','edit-pill',ev=>{ev.stopPropagation();form(e,'detail')}),
   btn('사진 ('+info.photoCount+')','edit-pill',ev=>{ev.stopPropagation();form(e,'photos')})
  );
  body.append(editBar);
 }

 const rightSide=el('div','event-aside');
 if(info.coverPhoto){
  const thumb=el('img','card-thumb');
  thumb.src=thumbUrl(info.coverPhoto.url,250);
  thumb.alt='';thumb.loading='lazy';thumb.decoding='async';
  attachSkeleton(thumb,info.coverPhoto.url);
  rightSide.append(thumb);
 }
 if(!viewer){
  const check=btn(done?'✓':'','done-toggle',ev=>{ev.stopPropagation();toggle(e)});
  check.setAttribute('aria-label',e.title+' 완료 상태');
  check.setAttribute('aria-pressed',done);
  rightSide.append(check);
 }else if(done){
  rightSide.append(el('span','status-inline confirmed','완료'));
 }

 card.append(body,rightSide);
 row.append(when,el('div','marker'),card);
 return row;
}

function calendar(e){
 const escape=s=>s.replace(/[\\,;]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
 const date=e.open.replaceAll('-','');
 download('booking-'+date+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tokyo2027//Trip//KO','BEGIN:VEVENT','UID:'+e.id+'-'+date+'@tokyo-trip','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:'+escape(e.title+' 예약 확인'),'DESCRIPTION:'+escape(e.link),'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8')
}

function booking(e){
 const card=el('div','booking'),top=el('div','booking-top'),h=el('div','booking-info');
 h.append(btn(e.title,'booking-title',()=>openDetail(e)),el('div','booking-time',TRIP.days[e.day-1].label+' · '+e.time));
 const st=statusDot(e);
 top.append(h);if(st)top.append(st);card.append(top);
 const actions=el('div','booking-actions');
 if(pending(e)){
  const left=daysTo(e.open);
  card.append(el('div','opening'+(left<=0?' due':''),e.open?'예약 오픈 '+e.open.slice(5).replace('-','.')+' · '+(left>0?'D-'+left:left===0?'오늘 오픈':'오픈일 지남'):'예약 일정 확인 필요'));
  if(e.open)actions.append(btn('캘린더 등록','text-link',()=>calendar(e)))
 }
 if(e.link)actions.append(link(pending(e)?'예약 페이지 ↗':'공식 안내 ↗',e.link,'text-link'));
 actions.append(btn('타임라인 위치','text-link',()=>jump(e)));
 if(edit&&!viewer)actions.append(btn('상태 수정','text-link',()=>form(e)));
 if(actions.children.length)card.append(actions);
 return card;
}

function renderHomeChapters(all){
 const wrap=$('homeDays');
 if(!wrap)return;
 wrap.replaceChildren(...TRIP.days.map(d=>{
  const dayItems=all.filter(e=>e.day===d.id);
  const doneCnt=dayItems.filter(e=>state.done[e.id]).length;
  const b=btn('','chapter-card'+(d.id===state.tab?' active':''),()=>setDay(d.id,true));
  b.append(
   el('span','chapter-day','DAY '+d.id+' · '+d.label),
   el('strong','chapter-title',d.title),
   el('small','chapter-meta',doneCnt?doneCnt+'/'+dayItems.length+' 완료':dayItems.filter(e=>e.category!=='transport').length+'개 주요 장소')
  );
  return b;
 }));
}

function render(animateTimeline=false){
 stamp=local();const all=current(state),day=TRIP.days[state.tab-1],xs=items(),{now,minute}=clocks(all);
 document.querySelector('.workspace').hidden=!available;
 document.querySelector('.hero').hidden=!available;
 $('expenses').disabled=!available;
 $('adminEditRow').hidden=!!viewer;
 $('editButton').textContent=edit?'편집 종료':'편집 켜기';
 $('editButton').setAttribute('aria-pressed',edit);
 $('editButton').className=edit?'button button-primary':'button button-quiet';
 $('editBanner').hidden=!edit||!!viewer;
 $('editBannerText').textContent=saved?'편집 모드 · 항목을 선택해 수정하거나 새 일정을 추가하세요.':'기기 저장 불가 · 백업을 내려받으세요.';

 // Sync flights & hotel in Concierge Ledger
 const fOut=all.find(x=>x.id==='d1-04'),fIn=all.find(x=>x.id==='d4-13');
 $('flightOutCard').hidden=!fOut;
 if(fOut){
  const [t,end]=fOut.time.split(/[–~-]/);
  $('flightOutMain').textContent=TRIP.days[fOut.day-1].label.slice(0,5)+' 인천 '+t;
  $('flightOutSub').textContent='→ 나리타 '+(end||'')+' · '+fOut.title.split('·')[0].trim();
  $('flightOutCard').onclick=()=>openDetail(fOut);
 }
 $('flightInCard').hidden=!fIn;
 if(fIn){
  const [t,end]=fIn.time.split(/[–~-]/);
  $('flightInMain').textContent=TRIP.days[fIn.day-1].label.slice(0,5)+' 나리타 '+t;
  $('flightInSub').textContent='→ 인천 '+(end||'')+' · '+fIn.title.split('·')[0].trim();
  $('flightInCard').onclick=()=>openDetail(fIn);
 }
 const hotel=all.find(x=>x.id==='d1-12');
 const hotelStrip=document.querySelector('.hotel-strip');
 hotelStrip.hidden=!hotel?.map;
 if(hotel?.map){
  $('hotelMapLink').href=mapUrl(hotel.map);
  $('hotelName').textContent=hotel.map!==BASE.find(x=>x.id==='d1-12').map?hotel.map:'란도르 레지던스 도쿄 그랜드';
  $('hotelOpenBtn').onclick=()=>openDetail(hotel);
  $('hotelOpenBtn').onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDetail(hotel)}};
 }

 renderHomeChapters(all);

 // Day Tabs
 $('dayTabs').replaceChildren(...TRIP.days.map(d=>{
  const b=btn('','day-tab',()=>setDay(d.id));
  b.setAttribute('aria-current',d.id===state.tab);
  b.append(el('strong','','DAY '+d.id),el('span','',d.label));
  return b;
 }));

 // Route breadcrumbs & Day Summary
 const route=el('div','route');let prev='';
 for(const x of stops(xs)){
  if(x.name===prev)continue;
  if(prev)route.append(el('span','route-sep','—'));
  route.append(el('span','route-stop',x.name));
  prev=x.name;
 }
 const summary=$('daySummary'),anchors=xs.filter(booked).map(x=>x.time.split('–')[0]+' '+x.title);
 const changed=xs.some(e=>{const old=BASE.find(x=>x.id===e.id);return !old||['map','day','title','time'].some(k=>e[k]!==old[k])})||xs.length!==BASE.filter(e=>e.day===day.id).length;
 summary.replaceChildren(el('div','day-kicker','DAY '+day.id+' · '+day.label),el('h2','',changed?day.label+' 일정':day.title),route);
 if(anchors.length)summary.append(el('p','day-anchors','확정 예약 · '+anchors.join('  /  ')));

 const pendingDay=xs.filter(pending);
 $('pendingFilter').textContent=pendingDay.length?'미확정 '+pendingDay.length:'미확정';
 for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']]){
  $(id).classList.toggle('active',filter===v);$(id).setAttribute('aria-pressed',filter===v)
 }
 $('dayProgress').textContent=xs.filter(e=>state.done[e.id]).length+' / '+xs.length+' 완료';

 const list=filter==='main'?xs.filter(e=>e.category!=='transport'):filter==='pending'?pendingDay:xs;
 const past=tripDay()===day.id&&filter==='all'&&!edit?list.filter(e=>{const [,b]=range(e.time);return (b??(list[list.indexOf(e)+1]?startMinutes(list[list.indexOf(e)+1].time):1440))<=minute}):[];
 const timeline=$('timeline'),bad=new Set(clashes(xs).flat().map(e=>e.id));
 timeline.replaceChildren();
 if(animateTimeline){
  timeline.classList.remove('day-swap');
  void timeline.offsetWidth;
  timeline.classList.add('day-swap');
 }
 if(past.length)timeline.append(btn('지난 일정 '+past.length+'개 '+(showPast?'접기':'펼치기'),'past-toggle',()=>{showPast=!showPast;render()}));
 for(const e of list)if(showPast||!past.includes(e))timeline.append(eventCard(e,now?.e.id===e.id,bad.has(e.id)));
 if(!list.length)timeline.append(el('div','empty',filter==='pending'?'이 날짜에는 확인이 필요한 미확정 예약이 없습니다.':'표시할 일정이 없습니다.'));

 const waiting=all.filter(pending).sort((a,b)=>(a.open||'9').localeCompare(b.open||'9')),confirmed=all.filter(booked);
 $('pendingCount').textContent=waiting.length?waiting.length+'건 확인 필요':'모두 확정';
 $('reservationList').replaceChildren(...(waiting.length?waiting.map(booking):[el('p','dialog-desc','모든 예약이 확정되었습니다.')]));
 $('confirmedCount').textContent=confirmed.length+'건';
 $('confirmedList').replaceChildren(...confirmed.map(booking));
 renderPrep();
}

const PREP=[
 ['passport','여권 · 항공권 확인'],
 ['hotel','숙소 예약 · 출입 코드 확인'],
 ['esim','eSIM 준비'],
 ['skyline','스카이라이너 왕복권 / 좌석 확인'],
 ['metro','지하철 24시간권 2장 · 스이카'],
 ['tickets','조이폴리스 · 팀랩 · 디즈니씨 · 만요클럽 티켓'],
 ['card','결제수단 · 현금(100엔·1,000엔권) 준비'],
 ['charger','휴대전화 · 보조배터리']
];
function renderPrep(){
 $('prepList').replaceChildren(...PREP.map(([id,title])=>{
  const li=el('li'),label=el('label'),input=el('input');input.type='checkbox';input.checked=!!state.prep[id];
  input.addEventListener('change',()=>{state={...state,prep:{...state.prep,[id]:input.checked}};store(false)});
  label.append(input,el('span','',title));li.append(label);return li;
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
 $('formTitle').textContent=e?'일정 · 상세 편집':'일정 추가';$('deleteButton').hidden=!e;$('formError').textContent='';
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
  $('itemDialog').close();say(saved?'저장했습니다.':'기기 저장 실패 · 백업을 내려받으세요.')
 }catch(e){$('formError').textContent=e.message}
};

$('deleteButton').onclick=()=>{if(!active||!confirm('이 일정을 삭제할까요?'))return;const out=structuredClone(state);remove(out,active);save(out);$('itemDialog').close();say('삭제했습니다. 더보기에서 실행 취소할 수 있습니다.')};
$('addButton').onclick=()=>form(null);
const toggleEditMode=()=>{
 edit=!edit;filter='all';
 if($('toolsDialog').open)$('toolsDialog').close();
 render();
 if(edit){go('plan');say('일정 편집 모드가 켜졌습니다.')}
};
$('editButton').onclick=toggleEditMode;
$('doneEditBtn').onclick=()=>{edit=false;render()};
$('shiftBtn').onclick=()=>adjust(state,items(),save);
$('mapBtn').onclick=()=>openMapForDay(state.tab);
$('desktopMapNav').onclick=()=>openMapForDay(state.tab);

for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']])$(id).onclick=()=>{filter=v;render(true)};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();

// Backdrop click closes utility dialogs cleanly
for(const id of ['panel','toolsDialog']){
 const dlg=$(id);
 if(dlg)dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close()});
}

const sunSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
const moonSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z"/></svg>';
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('theme').innerHTML=dark?sunSvg:moonSvg;
 $('theme').setAttribute('aria-pressed',dark);
 document.querySelector('meta[name=theme-color]').content=dark?'#0F1012':'#FAF8F4';
}
theme(read('dark',matchMedia('(prefers-color-scheme: dark)').matches));
$('theme').onclick=()=>{const d=!document.documentElement.classList.contains('dark');write('dark',d);theme(d)};
$('forecast').onclick=showWeather;
$('expenses').onclick=()=>money(state,save,viewer);

function tools(){
 const menu=$('toolsDialog'),controls=$('toolActions');
 function add(t,fn){controls.append(action(t,()=>{menu.close();fn()}))}
 controls.replaceChildren();
 add('예약 확인 현황',()=>go('reservations'));
 add('여행 준비물 체크',()=>go('kit'));
 add('동행 공유 관리',()=>$('sync').click());
 add('도쿄 날씨 예보',showWeather);
 add('화면 테마 전환',()=>$('theme').click());
 if(!viewer)add('시간 일괄 조정',()=>adjust(state,items(),save));
 if(available){
  add('오프라인 HTML 저장',()=>saveOffline(current(state),false));
  add('4일 일정 인쇄 · PDF',()=>saveOffline(current(state),true));
 }
 if(!viewer&&history.length)add('방금 수정 되돌리기',undo);
 if(!viewer&&read(KEY+'-old'))add('이전 원본 백업',()=>download('tokyo-original.json',JSON.stringify(read(KEY+'-old')),'application/json'));
 const at=read('savedAt');
 $('lastSaved').textContent=(at&&!viewer?'최근 기기 저장 '+local(at).replace('T',' ')+' · ':'')+'iPhone Safari 공유 메뉴에서 홈 화면에 추가해 네이티브 앱처럼 사용할 수 있습니다.';
 $('settingsMessage').textContent='';
 for(const x of document.querySelectorAll('.settings-row'))x.hidden=!!viewer;
 setMobileNav(4);
 menu.showModal();
}
$('toolsButton').onclick=tools;
$('exportButton').onclick=()=>download('Tokyo-2027-'+today()+'.json',JSON.stringify(state,null,2),'application/json');
$('importButton').onclick=()=>$('importFile').click();
$('importFile').onchange=async()=>{
 try{
  const file=$('importFile').files[0];if(!file)return;if(file.size>2000000)throw Error('파일이 너무 큽니다.');
  const data=JSON.parse(await file.text());if(!data.patches||!Array.isArray(data.added)||!Array.isArray(data.deleted))throw Error('백업에 일정 정보가 없습니다.');
  const next=normalize(data);if(confirm('일정, 경비와 체크를 백업 내용으로 교체할까요? 공유 중이면 동행자에게도 반영됩니다.')){save(next);$('toolsDialog').close()}
 }catch(e){$('settingsMessage').textContent=e.message}finally{$('importFile').value=''}
};
$('resetButton').onclick=()=>{if(confirm('일정과 체크 상태를 초기화할까요? 공유 중이면 동행자에게도 반영됩니다.')){filter='all';save({...empty(),expenses:state.expenses,rate:state.rate});$('toolsDialog').close()}};

// 5-Tab Fixed Mobile Navigation: 홈 / 일정 / 지도 / 경비 / 더보기
const nav=document.querySelector('.mobile-nav');
const navIcons=[
 'M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4Z',
 'M4 5.5h16v14.5H4Z M4 10h16 M8 3.5v4 M16 3.5v4 M8.5 14h2 M13.5 14h2',
 'M9 4L3.5 6.5v13L9 17l6 2.5 5.5-2.5v-13L15 6.5 9 4Z M9 4v13 M15 6.5v13',
 'M3.5 7h17v12.5h-17Z M3.5 10.5h17 M15.5 14.5h2.5',
 'M5 12h.01 M12 12h.01 M19 12h.01'
];
function setMobileNav(idx){
 activeNav=idx;
 [...nav.children].forEach((n,j)=>{
  n.classList.toggle('selected',j===idx);
  n.setAttribute('aria-current',j===idx?'page':'false');
 });
}
['홈','일정','지도','경비','더보기'].forEach((t,i)=>{
 const b=btn('',i===0?'selected':'',()=>{
  if(i===0){setMobileNav(0);window.scrollTo({top:0,behavior:'smooth'})}
  else if(i===1){setMobileNav(1);go('plan')}
  else if(i===2){setMobileNav(2);openMapForDay(state.tab)}
  else if(i===3){setMobileNav(3);$('expenses').click()}
  else tools();
 });
 if(i===0)b.setAttribute('aria-current','page');
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+navIcons[i]+'"/></svg><span>'+t+'</span>';
 nav.append(b);
});

// Update Home vs Plan active state on scroll when no modal is open
let scrollTick=false;
window.addEventListener('scroll',()=>{
 if(scrollTick||document.querySelector('dialog[open]'))return;
 scrollTick=true;
 requestAnimationFrame(()=>{
  scrollTick=false;
  const planTop=$('plan')?.getBoundingClientRect().top??999;
  if(activeNav<2)setMobileNav(planTop<=180?1:0);
 });
},{passive:true});

document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{
 if(d.contains($('toast')))document.body.append($('toast'));
 if(d.id==='itemDialog'&&detailEditor){detailEditor.destroy();detailEditor=null}
 if(d.id==='panel'||d.id==='toolsDialog'){
  const planTop=$('plan')?.getBoundingClientRect().top??999;
  setMobileNav(planTop<=180?1:0);
 }
}));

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
function connectivity(){$('offline').textContent=!navigator.onLine?'오프라인 모드':ready?'오프라인 준비됨':'오프라인 저장';}
$('offline').onclick=tools;connectivity();addEventListener('online',()=>{connectivity();forecast()});addEventListener('offline',connectivity);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;connectivity()}).catch(connectivity);
