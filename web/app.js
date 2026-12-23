import {TRIP,CATEGORIES,STATUSES,BASE} from './itinerary.js';
import {KEY,empty,normalize,current,effectiveItems,update,remove,setDetail,startMinutes,range,clashes,booked,pending,locked,local,daysTo,live,classifyTransitPass,checkDelayConflicts,fmt} from './state.js';
import {$,element as el,btn,action,link,paths,mapUrl,copy,panel,closeAppView,setAppSwitchHandler,download,read,write,say,p,thumbUrl,attachSkeleton} from './ui.js';
import {viewer,cachedView,sharing} from './sync.js';
import {mapPanel,stops} from './maps.js';
import {money,adjust,saveOffline,forecast,showWeather} from './extras.js';
import {openDetailSheet,detailSummary,getDetail,getBaseDetail,createDetailEditor,collectMediaUrls} from './detail.js';
import {deleteMedia,openLightbox} from './gallery.js';
import {openVaultPanel} from './vault.js';
import {openDisneyDashboard,openJoypolisDashboard,openPassPanel} from './features.js';
import {openShoppingPanel} from './shopping.js';
import {SHOPPING_ITEMS} from './shopping-data.js';
import {readPrefs,writePrefs,readSession,writeSession,resolveDark,tokyoDaypart,DAYPART_META,contextPrimaryAction,dDayDisplay,searchAll} from './v2.js';
import {V3_CHAPTERS,playCinematicIntro,updateHeroCover,applyDayTheme,initCinematicScroll,observeReveals,runThemeTransition,openJourneyEnding} from './v3.js';
import {EXPANDED_TRANSIT_IDS,computeNextDestination,transitElapsedMinutes,nextDepartureCountdown,googlePlaceSearchUrl,transitEndpoints} from './v5.js';
import {openPushSettings} from './push-ui.js';

const today=()=>local().slice(0,10),tripDay=()=>TRIP.days.find(d=>d.date===today())?.id;
const items=()=>effectiveItems(state).filter(e=>e.day===state.tab);
let prefs=readPrefs();
let state=empty(),history=[],edit=false,filter='all',active=null,showPast=false,showDone=false,sim=null,simDelay=0,stamp='',sync=()=>{},saved=true,detailEditor=null,activeNav=0,lastFocusEl=null,manualScrolled=false,cmdTriggerEl=null;
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function withTransition(fn){
  if(typeof document.startViewTransition==='function'&&!reduceMotion()){
    try{document.startViewTransition(fn);return}catch{}
  }
  fn();
}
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
 const opts=typeof remember==='object'&&remember!==null?remember:{remember:!!remember};
 const doRemember=opts.remember!==false;
 const skipFullSync=!!opts.skipFullSync;
 if(viewer&&!skipFullSync)return;
 if(!viewer&&doRemember){history.push(state);if(history.length>25)history.shift()}
 state=next;store(!skipFullSync);if($('scrollExploreBtn'))$('scrollExploreBtn').onclick=()=>go('journeySummary');
 render();
 playCinematicIntro({isTraveling:!!tripDay()});
 initCinematicScroll();
}
function undo(){
 if(history.length){save(history.pop(),false);say('이전 상태로 되돌렸습니다.')}
}
function go(id){$(id)?.scrollIntoView({block:'start',behavior:'smooth'})}
function jump(e){state.tab=e.day;filter='all';showPast=true;render(true);go('event-'+e.id)}
function setDay(id,scrollToPlan=false){
 const changed=state.tab!==id;
 if(changed){
  // F39: Save current day scroll anchor before switching
  const curRow=[...document.querySelectorAll('#timeline .timeline-row')].find(r=>r.getBoundingClientRect().top>=60);
  if(curRow){
   const anchors=readSession().anchors||{};
   anchors[state.tab]={id:curRow.id,offset:Math.round(curRow.getBoundingClientRect().top)};
   writeSession({anchors});
  }
 }
 state.tab=id;filter='all';showPast=false;store(false);render(changed);
 if(scrollToPlan)go('plan');
 else if(changed){
  const savedAnchor=readSession().anchors?.[id];
  if(savedAnchor?.id){
   requestAnimationFrame(()=>{
    const target=$(savedAnchor.id);
    if(target)window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-(savedAnchor.offset||120)),behavior:'auto'});
   });
  }
 }
}

function clocks(all){
 const realDay=tripDay(),activeDay=sim?sim.day:realDay;
 const dd=dDayDisplay(TRIP.days[0].date,TRIP.days.at(-1).date,today());
 const time=sim?fmt(sim.minute):local().slice(-5),minute=sim?sim.minute:startMinutes(time);
 $('clock').textContent=local().slice(-5);
 $('daysLeft').textContent=dd.value;
 $('daysLabel').textContent=dd.label;
 // V5.0: 4-band Tokyo time photography in auto ('system') mode; manual light/dark override
 updateHeroCover(minute,{isSim:!!sim,themeMode:prefs.themeMode});

 // V5.0: Home Hero single Liquid Glass Next Destination card (during trip / sim only)
 const heroNextEl=$('heroNextCard'),cueBtn=$('scrollExploreBtn'),cueLbl=$('scrollExploreLabel');
 const activeDate=sim?TRIP.days[sim.day-1].date:today();
 const nextDest=computeNextDestination(all,activeDate,minute);
 if(heroNextEl&&cueBtn){
  if(nextDest.phase==='during'){
   cueBtn.hidden=true;
   heroNextEl.hidden=false;
   heroNextEl.replaceChildren();
   const leftBox=el('div','v5-hn-copy');
   if(nextDest.dayEnded){
    leftBox.append(
     el('span','v5-hn-kicker','오늘 일정 종료'),
     el('strong','v5-hn-title',nextDest.isLastDay?'도쿄 여행을 마쳤습니다':'다음 날 일정을 확인하세요')
    );
    const actBtn=btn(nextDest.isLastDay?'여정 보기':'다음 날 일정 보기','v5-hn-cta',ev=>{
     ev.stopPropagation();
     if(nextDest.isLastDay)openJourneyEnding(state,all);
     else setDay(nextDest.nextDay,true);
    });
    heroNextEl.append(leftBox,actBtn);
    heroNextEl.onclick=()=>nextDest.isLastDay?openJourneyEnding(state,all):setDay(nextDest.nextDay,true);
   }else if(nextDest.target){
    leftBox.append(
     el('span','v5-hn-kicker','다음 목적지'),
     el('strong','v5-hn-title',nextDest.target.title)
    );
    if(nextDest.travelText)leftBox.append(el('span','v5-hn-sub',nextDest.travelText));
    const q=nextDest.mapQuery||nextDest.target.map||nextDest.target.title;
    const goMap=el('a','v5-hn-cta','길찾기');
    goMap.href=googlePlaceSearchUrl(q);goMap.target='_blank';goMap.rel='noopener noreferrer';
    goMap.onclick=ev=>ev.stopPropagation();
    heroNextEl.append(leftBox,goMap);
    heroNextEl.onclick=ev=>{if(ev.target.closest('a,button'))return;openDetail(nextDest.target)};
   }
  }else{
   heroNextEl.hidden=true;
   cueBtn.hidden=false;
   if(cueLbl)cueLbl.textContent=nextDest.phase==='after'?'여정 보기':'여정 살펴보기';
   cueBtn.onclick=()=>nextDest.phase==='after'?openJourneyEnding(state,all):go('journeySummary');
  }
 }
 const heroRect=$('cineHero')?.getBoundingClientRect();
 const heroCardVisible=!!heroNextEl&&!heroNextEl.hidden&&!!heroRect&&heroRect.bottom>window.innerHeight*0.45;
 document.documentElement.classList.toggle('v5-hero-card-on-screen',heroCardVisible);
 const pill=$('topTripPill');
 if(pill)pill.textContent=`${dd.value} · DAY ${state.tab} ${TRIP.days[state.tab-1].label}`;
 const majorAll=all.filter(e=>e.category!=='transport');
 const doneAll=all.filter(e=>state.done[e.id]);
 const bookedAll=all.filter(booked);
 if($('journeyPlacesCount'))$('journeyPlacesCount').textContent=majorAll.length+'곳';
 if($('journeyDoneSub'))$('journeyDoneSub').textContent=doneAll.length?`${doneAll.length}/${all.length} 일정 완료`:'4일간 방문 예정';
 if($('journeyBookedSub'))$('journeyBookedSub').textContent=`예약·구매 완료 ${bookedAll.length}건`;
 if($('journeyHeading')){
  if(dd.phase==='during')$('journeyHeading').textContent=`DAY ${dd.day},\n도쿄 여행 중.`;
  else if(dd.phase==='after')$('journeyHeading').textContent='도쿄,\n우리의 겨울이 지나간 자리.';
  else $('journeyHeading').textContent='도쿄에서의\n네 번의 하루.';
 }
 const pendCount=all.filter(pending).length;
 $('heroProgress').textContent=pendCount?pendCount+'건 필요':'완료';
 document.body.classList.toggle('travel',!!activeDay);
 const holder=$('now');holder.hidden=!activeDay||!available;holder.replaceChildren();
 if(!activeDay)return {};

 const dayList=all.filter(e=>e.day===activeDay);
 const {now,next}=live(dayList,minute);
 const focus=now?.e||next;
 const doneCnt=dayList.filter(e=>state.done[e.id]).length;
 const pct=dayList.length?Math.round(doneCnt/dayList.length*100):0;

 // Header kicker + Simulation badge
 const topRow=el('div','live-top-row');
 topRow.append(el('div','live-kicker',(sim?'시뮬레이션 · ':'')+'DAY '+activeDay+' · 도쿄 '+time+' · '+(now?'진행 중':next?'다음 일정':'일정 종료')));
 if(sim)topRow.append(btn('체험 종료','mini-link',()=>{sim=null;simDelay=0;showDone=false;render();window.scrollTo({top:0,behavior:'smooth'})}));
 holder.append(topRow);

 if(sim){
  const simBar=el('div','sim-controls');
  TRIP.days.forEach(d=>{
   simBar.append(btn('D'+d.id,'filter'+(sim.day===d.id?' active':''),()=>{sim.day=d.id;state.tab=d.id;simDelay=0;render()}));
  });
  const tIn=el('input');tIn.type='time';tIn.value=time;tIn.setAttribute('aria-label','시뮬레이션 시각');
  tIn.onchange=()=>{const [hh,mm]=tIn.value.split(':').map(Number);if(Number.isFinite(hh)&&Number.isFinite(mm)){sim.minute=hh*60+mm;simDelay=0;render()}};
  simBar.append(tIn);
  for(const [lbl,m] of [['07:30',450],['12:15',735],['17:05',1025],['18:50',1130]]){
   simBar.append(btn(lbl,'mini-link',()=>{sim.minute=m;simDelay=0;render()}));
  }
  holder.append(simBar);

  // F30: Draggable 24-hour time scrubber + prev/next item jump
  const scrub=el('div','v2-scrubber');
  const sHead=el('div','v2-scrubber-head');
  const sVal=el('span','v2-scrubber-time',`체험 시각 ${time}`);
  sHead.append(el('span','','하루 시간 스크러버 (체험 전용 · 저장/공유 미반영)'),sVal);
  const sRange=el('input','v2-scrubber-range');
  sRange.type='range';sRange.min='0';sRange.max='1435';sRange.step='5';sRange.value=String(Math.min(1435,sim.minute));
  sRange.setAttribute('aria-label','체험 시각 24시간 조절');
  sRange.oninput=()=>{
   const v=Number(sRange.value);
   if(Number.isFinite(v)){sim.minute=v;sVal.textContent=`체험 시각 ${fmt(v)}`;}
  };
  sRange.onchange=()=>{sim.minute=Number(sRange.value);simDelay=0;render()};
  const ticks=el('div','v2-scrubber-ticks');
  for(const tk of ['00:00','06:00','12:00','18:00','24:00'])ticks.append(el('span','',tk));
  const sNav=el('div','v2-scrubber-nav');
  const curIdx=focus?dayList.findIndex(e=>e.id===focus.id):-1;
  sNav.append(
   btn('← 이전 일정','mini-link',()=>{
    const prevItem=dayList[Math.max(0,curIdx-1)];
    if(prevItem){sim.minute=startMinutes(prevItem.time);simDelay=0;render()}
   }),
   btn('다음 일정 →','mini-link',()=>{
    const nextItem=dayList[Math.min(dayList.length-1,curIdx+1)];
    if(nextItem){sim.minute=startMinutes(nextItem.time);simDelay=0;render()}
   })
  );
  scrub.append(sHead,sRange,ticks,sNav);
  holder.append(scrub);
 }

 // Day progress bar
 const progWrap=el('div','live-progress');
 progWrap.append(el('span','',`당일 진행률 ${doneCnt} / ${dayList.length} (${pct}%)`));
 const track=el('div','progress-track'),fill=el('div','progress-fill');fill.style.width=pct+'%';track.append(fill);
 progWrap.append(track);
 holder.append(progWrap);

 // Main ongoing/next headline
 if(focus){
  const min=now?now.end-minute:startMinutes(next.time)-minute;
  holder.append(el('h2','',focus.title),el('div','live-meta',focus.time+' · '+min+'분 '+(now?'남음':'후 시작')));
  if(now&&next)holder.append(el('p','','다음 목적지 · '+next.time+' '+next.title));
 }else{
  holder.append(el('h2','','오늘 일정이 모두 끝났습니다.'));
 }

 // Next confirmed booking countdown
 const nextBooked=dayList.find(e=>booked(e)&&startMinutes(e.time)>minute);
 if(nextBooked){
  const bMin=startMinutes(nextBooked.time)-minute;
  const bh=Math.floor(bMin/60),bm=bMin%60;
  holder.append(el('div','live-booking-countdown',`다음 확정 예약 · ${nextBooked.time.split('–')[0]} ${nextBooked.title} (${bh?bh+'시간 ':''}${bm}분 남음)`));
 }

 // Day 3 DisneySea 17:00 exit / 18:30 dinner warning
 if(activeDay===3&&minute>=16*60+45&&minute<18*60+30){
  holder.append(el('div','warn compact',minute>=17*60+20
   ?'⚠ 18:30 후카가와 이치반테이 예약 지연 위험! 지금 즉시 디즈니씨 출구로 이동하세요.'
   :'⏰ 17:00 디즈니씨 퇴장 준비 시간입니다. (18:30 도요스 이치반테이 예약)'));
 }

 // Day 4 Return Flight Check-in (19:10 deadline) & Skyliner 67 warning
 if(activeDay===4&&minute>=15*60+50&&minute<20*60){
  let msg='';
  if(minute>=18*60+45)msg='⚠ 긴급! 귀국편 에어부산(20:00) 체크인·수하물 위탁 마감(19:10) 임박! 즉시 카운터로 이동하세요.';
  else if(minute>=18*60)msg='⚠ 나리타 T1 체크인·수하물 위탁 마감은 19:10(출발 50분 전)입니다. 아직 공항 전이라면 지연 위험!';
  else if(minute>=15*60+50&&minute<16*60+25)msg='⏰ 16:25 스카이라이너 67호 탑승 준비 · 닛포리 코인로커 짐 회수를 마치고 게이세이 개찰구로 이동하세요.';
  if(msg)holder.append(el('div','warn compact',msg));
 }

 // Delay conflict checker (read-only preview against locked confirmed bookings)
 const focusIdx=focus?dayList.findIndex(e=>e.id===focus.id):0;
 const delayBar=el('div','live-delay-bar');
 delayBar.append(el('span','','지연 시 예약 충돌 확인'));
 for(const dMin of [0,10,20,30,60]){
  delayBar.append(btn(dMin===0?'정시':'+'+dMin+'분','mini-link'+(simDelay===dMin?' active-delay':''),()=>{simDelay=dMin;render()}));
 }
 holder.append(delayBar);
 if(simDelay>0){
  const conflicts=checkDelayConflicts(dayList,Math.max(0,focusIdx),simDelay);
  const flightWarn=[];
  if(activeDay===4){
   const sky=dayList.find(e=>e.id==='d4-11');
   if(sky){
    const [skyStart,skyEnd]=range(sky.time);
    const approach=dayList.find(e=>e.id==='d4-10');
    if(approach&&focusIdx<=dayList.indexOf(approach)&&range(approach.time)[1]+simDelay>=skyStart)flightWarn.push('스카이라이너 67호 고정 출발 시각을 놓칠 위험이 있습니다. 다음 열차와 공항 도착시간을 다시 확인하세요.');
    const arrival=(skyEnd??17*60+4)+simDelay;
    if(arrival>19*60+10)flightWarn.push(`나리타 도착(${fmt(arrival)})이 체크인·위탁수하물 마감(19:10)을 초과합니다!`);
    else if(arrival>18*60)flightWarn.push(`나리타 도착(${fmt(arrival)})이 권장 도착(18:00)보다 늦어집니다. (마감 19:10)`);
   }
  }
  if(conflicts.length||flightWarn.length){
   const cBox=el('div','warn compact');
   if(conflicts.length)cBox.append(el('strong','',`⚠ +${simDelay}분 지연 시 확정 예약·고정 열차 ${conflicts.length}건과 충돌`),...conflicts.slice(0,3).map(c=>el('div','',`${c.moving.title}(→${c.delayedTime}) ↔ ${c.booked.title}(${c.bookedTime})${c.isFixedTrain?' [고정 열차 탑승 불가 위험]':''}`)));
   for(const fw of flightWarn)cBox.append(el('div','',`✈ ${fw}`));
   holder.append(cBox);
  }else{
   holder.append(el('div','live-safe-msg',`✓ +${simDelay}분 지연해도 확정 예약 충돌 없음`));
  }
 }

 const actions=el('div','live-actions');
 // F31: Contextual single prominent primary action CTA
 const ctxAct=focus?contextPrimaryAction(focus,getDetail(state,focus._original||focus),minute):null;
 const runCtx=()=>{
  if(!ctxAct||!focus)return;
  if(ctxAct.key==='joypolis')openJoypolisDashboard(state,save,{viewer,sim});
  else if(ctxAct.key==='disney')openDisneyDashboard(state,save,{viewer,sim});
  else if(ctxAct.key==='next-route'&&next?.map)paths(next);
  else if(ctxAct.key==='route'&&focus.map)paths(focus);
  else if(ctxAct.key==='ticket'||ctxAct.key==='skyliner')openVaultPanel(effectiveItems(state),{filterItemId:focus.id});
  else if(ctxAct.key==='locker')openDetail(dayList.find(x=>x.id==='d1-06')||focus);
  else openDetail(focus);
 };
 if(ctxAct)actions.append(btn(ctxAct.label,'button button-primary live-primary-cta',runCtx));
 if(focus)actions.append(action('상세 가이드',()=>openDetail(focus)));
 const navTarget=now&&next?.map?next:(focus?.map?focus:next?.map?next:null);
 if(navTarget)actions.append(action('다음 길찾기',()=>paths(navTarget)));
 if(focus)actions.append(action('타임라인',()=>jump(focus)));
 if(activeDay===3&&ctxAct?.key!=='disney')actions.append(action('디즈니씨 보드',()=>openDisneyDashboard(state,save,{viewer,sim})));
 if(activeDay===1&&ctxAct?.key!=='joypolis')actions.append(action('조이폴리스 보드',()=>openJoypolisDashboard(state,save,{viewer,sim})));
 actions.append(action('교통패스',()=>openPassPanel(state,save,{viewer,simMs:sim?Date.parse(TRIP.days[sim.day-1].date+'T'+time+':00+09:00'):null})));
 if(!viewer)actions.append(action('시간 일괄 조정',()=>adjust(state,dayList,save)));
 if(now&&!viewer)actions.append(action(state.done[focus.id]?'완료 취소':'완료 표시',()=>toggle(focus)));
 holder.append(actions);
 return {now,next,minute};
}

function statusDot(e){
 if(!e.status||e.status==='계획')return null;
 const cls=booked(e)?'confirmed':pending(e)?'pending':e.status==='방문 확정'?'visit':'neutral';
 return el('span','status-inline '+cls,e.status);
}

function toggle(e){save({...state,done:{...state.done,[e.id]:!state.done[e.id]}})}

function openDetail(e){
 lastFocusEl=document.activeElement;
 const baseItem=e._original||e;
 // F24: push single history entry so browser Back closes detail sheet cleanly
 if(!history.state?.tokyoOverlay&&window.history?.pushState){
  try{window.history.pushState({tokyoOverlay:'detail'},'')}catch{}
 }
 openDetailSheet(e,()=>state,{
  viewer,
  canEdit:edit&&!viewer,
  onEdit:(item,tab)=>form(item,tab),
  onToggleDone:item=>toggle(item),
  onSave:next=>save(next),
  onOpenVault:itemId=>openVaultPanel(effectiveItems(state),{filterItemId:itemId}),
  onOpenDisney:()=>openDisneyDashboard(state,save,{viewer,sim}),
  onOpenJoypolis:()=>openJoypolisDashboard(state,save,{viewer,sim}),
  onOpenShopping:()=>openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync}),
  onOpenPasses:()=>openPassPanel(state,save,{viewer,simMs:sim?Date.parse(TRIP.days[sim.day-1].date+'T'+fmt(sim.minute)+':00+09:00'):null})
 });
}

function openMapForDay(dayId=state.tab){
 if(dayId!==state.tab){state.tab=dayId;store(false);render()}
 mapPanel(effectiveItems(state).filter(e=>e.day===dayId),dayId,picked=>openMapForDay(picked));
}

function shortTransitPoint(s){
 return String(s||'').replace(/\s*\([^)]*\)/g,'').trim();
}

function cleanFareText(rawPrice,passCls,e,passes){
 const p=String(rawPrice||'').trim();
 if(passCls.type==='subway24'){
  const m=p.match(/IC\s*[0-9,]+엔(?:\s*\/\s*승차권\s*[0-9,]+엔)?/);
  return '사전 패스 · 24시간권 적용'+(m?' (개별 '+m[0]+')':'');
 }
 if((e.id==='d1-05'||e.id==='d4-11')&&passes?.skyliner){
  return '사전 구매 · 스카이라이너 왕복권 적용';
 }
 if(e.status==='구매 완료'||/항공권 구매 완료|항공권 포함/.test(p)){
  return '사전 결제 완료 (항공권 포함)';
 }
 if(p==='무료'||p==='도보 무료')return '무료 (도보)';
 const noLocker=p.replace(/\s*\([^)]*로커[^)]*\)/g,'').replace(/,\s*로커[^)]*$/,'').trim();
 if(!noLocker)return '현장 결제';
 if(/IC|원|엔/.test(noLocker))return '현장 결제 · '+noLocker;
 return noLocker;
}

function extractTransitTransfer(dInfo){
 const t=String(dInfo.transfer||'').trim();
 if(!t)return '';
 const first=t.split(/(?<=[.!?다요])\s+/)[0].trim();
 if(first.length<=54)return first;
 const m=first.match(/^([^.]+?\([^)]+\))/);
 return m?m[1]:first.slice(0,54).trim();
}

function transitFactsFor(e,dInfo,passCls,passes){
 const rows=[];
 const from=shortTransitPoint(dInfo.fromStation);
 const to=shortTransitPoint(dInfo.toStation);
 const odLabel=(from&&to)?(from+' → '+to):'';
 const tr=extractTransitTransfer(dInfo);
 if(tr)rows.push(['소요·환승',tr,'']);
 const fare=cleanFareText(dInfo.price,passCls,e,passes);
 const isPrepaid=passCls.type==='subway24'||((e.id==='d1-05'||e.id==='d4-11')&&passes?.skyliner)||e.status==='구매 완료';
 rows.push(['교통비',fare,isPrepaid?'is-prepaid':'is-onsite']);
 const fullSrc=[dInfo.price||'',dInfo.caution||'',e.note||''].join(' ');
 if(/코인로커/.test(fullSrc)){
  const hasL=fullSrc.match(/L\s*(?:사이즈)?\s*\(?[^)]*?([0-9,]+엔)/i);
  const hasLW=fullSrc.match(/LW\s*(?:사이즈)?\s*\(?[^)]*?([0-9,]+엔)/i);
  if(hasL)rows.push(['코인로커 L','¥800 (현장 · 86×34×65cm)','is-onsite']);
  if(hasLW)rows.push(['코인로커 LW','¥1,200 (현장 · 86×56×65cm)','is-onsite']);
  if(!hasL&&!hasLW){
   const rng=dInfo.price?.match(/약\s*[0-9~]+엔/);
   if(rng)rows.push(['대형 코인로커',rng[0]+' (현장)','is-onsite']);
  }
 }
 const extraNote=(e.id==='d4-12'||e.id==='d4-13'||e.id==='d1-04')?String(e.note||'').trim():'';
 return {line:dInfo.line||'',odLabel,rows,extraNote};
}

function cardPhotoFraming(e){
 const is16_9=e.category==='food'||e.category==='cafe'||e.category==='hotel'||e.id==='d2-09'||e.id==='d3-10';
 const cropClass=is16_9?'is-crop-16-9':'is-crop-21-9';
 const posMap={
  'd1-12':'50% 54%',
  'd1-13':'50% 34%',
  'd1-16':'50% 50%',
  'd2-02':'50% 48%',
  'd2-07':'50% 42%',
  'd2-09':'50% 22%',
  'd2-16':'50% 58%',
  'd4-07':'50% 45%'
 };
 return {cropClass,objectPosition:posMap[e.id]||'50% 48%'};
}

function eventCard(e,focus,overlap){
 const isMajor=e.category!=='transport';
 const done=!!state.done[e.id];
 const info=detailSummary(state,e);
 const catLabel=CATEGORIES.find(c=>c[0]===e.category)[1];
 const customPhotos=state.details?.[e.id]?.photos?.length>0;

 // Slim Editorial Transit Row (unless in edit mode or custom photo added)
 if(!isMajor&&!customPhotos){
  // V4.7: Signature transit pass styling for flights & Skyliner
  const isSigTransit=e.id==='d1-04'||e.id==='d1-05'||e.id==='d4-11'||e.id==='d4-13';
  const isExpanded=EXPANDED_TRANSIT_IDS.has(e.id)||(prefs.density==='detail')||edit;
  const activeDate=sim?TRIP.days[sim.day-1].date:today();
  const activeMin=sim?sim.minute:startMinutes(local().slice(-5));
  const elapsedInfo=transitElapsedMinutes(e,activeDate,activeMin);
  const row=el('article','timeline-row transit-item'+(isSigTransit?' is-signature-transit':'')+(isExpanded?' is-v5-expanded':' is-v5-compact')+(done?' completed':'')+(focus?' current':''));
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
  titleLine.append(el('span','mob-card-time',startT));
  titleLine.append(el('span','transit-title',e.title));
  if(e._planB)titleLine.append(el('span','planb-badge','플랜 B'));
  const passCls=classifyTransitPass(getDetail(state,e._original||e));
  if(isExpanded){
   if(passCls.type==='subway24')titleLine.append(el('span','pass-inline ok','24시간권'));
   else if(passCls.type==='separate')titleLine.append(el('span','pass-inline sep','별도 결제'));
   else if(passCls.type==='partial')titleLine.append(el('span','pass-inline warn','일부 패스'));
   if(booked(e)||pending(e))titleLine.append(statusDot(e));
  }
  if(elapsedInfo&&!done&&elapsedInfo.elapsedMin>0)titleLine.append(el('span','v5-elapsed-chip',elapsedInfo.label));
  if(overlap)titleLine.append(el('span','status-inline pending','시간 겹침'));
  textWrap.append(titleLine);
  const dTr=getDetail(state,e._original||e);
  if(isExpanded){
   const facts=transitFactsFor(e,dTr,passCls,state.passes);
   if(facts.line)textWrap.append(el('div','transit-line-name',facts.line));
   if(facts.odLabel)textWrap.append(el('div','transit-route-od',facts.odLabel));
   if(facts.rows.length){
    const kvList=el('dl','transit-meta-rows');
    for(const [k,v,tone] of facts.rows){
     const rowEl=el('div','transit-meta-row'+(tone?' '+tone:''));
     rowEl.append(el('dt','',k),el('dd','',v));
     kvList.append(rowEl);
    }
    textWrap.append(kvList);
   }
   if(e.id==='d3-07'&&dTr.transfer)textWrap.append(el('p','v5-full-transfer',dTr.transfer));
   if(facts.extraNote)textWrap.append(el('span','transit-sub',facts.extraNote));
  }else{
   // V5.0 Basic mode regular transit: ONLY departure station, arrival station, duration
   const ep=transitEndpoints(e,dTr);
   const parts=[];
   if(ep.from&&ep.to)parts.push(`${ep.from} → ${ep.to}`);
   else if(e.title)parts.push(e.title);
   if(ep.duration)parts.push(ep.duration);
   textWrap.append(el('div','v5-transit-minimal',parts.join(' · ')));
  }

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
 const activeDayForPast=sim?sim.day:tripDay();
 const activeMinForPast=sim?sim.minute:startMinutes(local().slice(-5));
 const isPastItem=(activeDayForPast===e.day)&&((()=>{const [,b]=range(e.time);return (b??startMinutes(e.time)+1)<=activeMinForPast})());
 const isBasic=(prefs.density||'normal')==='normal'&&!edit;
 const row=el('article','timeline-row major'+(isBasic?' is-v5-basic':'')+(isPastItem?' is-past':'')+(done?' completed':'')+(focus?' current':''));
 row.id='event-'+e.id;

 const [startT,endT]=e.time.split(/[–~-]/);
 const when=el('div','time');
 when.append(el('strong','',startT+(e.time.endsWith('~')?'~':'')));
 if(endT)when.append(el('span','end',endT));

 const card=el('div','event clickable '+e.category);
 card.tabIndex=0;
 card.setAttribute('role','button');
 card.setAttribute('aria-label',e.title+' 상세 가이드 보기');
 card.addEventListener('click',ev=>{if(ev.target.closest('button,a,input,summary,.card-thumb'))return;openDetail(e)});
 card.addEventListener('keydown',ev=>{if(ev.target!==card)return;if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDetail(e)}});

 const meta=el('div','event-meta');
 meta.append(el('span','mob-card-time',e.time));
 if(!isBasic){
  meta.append(el('span','category',catLabel));
  if(e._planB)meta.append(el('span','planb-badge','플랜 B'));
  if(focus)meta.append(el('span','status-inline current-tag','진행 중'));
  const st=statusDot(e);
  if(st)meta.append(st);
  if(overlap)meta.append(el('span','status-inline pending','시간 겹침'));
 }

 const body=el('div','event-copy');
 body.append(meta,el('h3','',e.title));
 // V5.0 Basic mode: strictly 4 elements (time, place name, small photo, Google Maps '길찾기')
 const dInfo=getDetail(state,e._original||e);
 if(!isBasic){
  const rawNote=(e.note||'').trim();
  const isStubNote=rawNote.length>0&&rawNote.length<=12&&rawNote.endsWith('.');
  const displayNote=isStubNote&&dInfo.summary?dInfo.summary.split(/[.。]/)[0].trim():rawNote;
  if(displayNote)body.append(el('p','',displayNote));
  if(e.id==='d3-06'&&!edit){
   const quick=el('div','event-edit-actions');
   quick.append(btn('디즈니씨 보드 열기','edit-pill',ev=>{ev.stopPropagation();openDisneyDashboard(state,save,{viewer,sim})}));
   body.append(quick);
  }
  if(e.id==='d1-09'&&!edit){
   const quick=el('div','event-edit-actions');
   quick.append(btn('조이폴리스 보드 열기','edit-pill',ev=>{ev.stopPropagation();openJoypolisDashboard(state,save,{viewer,sim})}));
   body.append(quick);
  }
  if(e.id==='d2-17'&&!edit){
   const quick=el('div','event-edit-actions');
   quick.append(btn('쇼핑 리스트 보기','edit-pill',ev=>{ev.stopPropagation();openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync})}));
   body.append(quick);
  }
  if(edit&&!viewer){
   const editBar=el('div','event-edit-actions');
   const orig=e._original||e;
   editBar.append(
    btn('기본 편집','edit-pill',ev=>{ev.stopPropagation();form(orig,'basic')}),
    btn('상세 · 메뉴','edit-pill',ev=>{ev.stopPropagation();form(orig,'detail')}),
    btn('사진 ('+info.photoCount+')','edit-pill',ev=>{ev.stopPropagation();form(orig,'photos')})
   );
   body.append(editBar);
  }
  const extraBits=[dInfo.price,dInfo.hours,dInfo.passInfo].filter(Boolean);
  if(extraBits.length){
   body.append(el('div','event-detail-extra',extraBits.join(' · ')));
  }
 }else if(e.map||e.title){
  const mapBtn=el('a','v5-card-dir-btn','길찾기');
  mapBtn.href=googlePlaceSearchUrl(e.map||e.title);
  mapBtn.target='_blank';mapBtn.rel='noopener noreferrer';
  mapBtn.setAttribute('aria-label',e.title+' Google 지도 열기');
  mapBtn.addEventListener('click',ev=>ev.stopPropagation());
  body.append(mapBtn);
 }

 const rightSide=el('div','event-aside');
 const thumbPhoto=e._planB?.photoUrl?{url:e._planB.photoUrl}:info.coverPhoto;
 if(thumbPhoto){
  const framing=cardPhotoFraming(e);
  const thumb=el('img','card-thumb '+framing.cropClass);
  thumb.src=thumbUrl(thumbPhoto.url,640);
  thumb.alt=e.title;thumb.loading='lazy';thumb.decoding='async';
  thumb.style.objectPosition=framing.objectPosition;
  thumb.style.cursor='zoom-in';
  thumb.addEventListener('click',ev=>{
   ev.stopPropagation();
   openLightbox([{url:thumbPhoto.url,caption:e.title,source:thumbPhoto.source||'',sourceUrl:thumbPhoto.sourceUrl||''}],0);
  });
  attachSkeleton(thumb,thumbPhoto.url);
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
  const ch=V3_CHAPTERS[d.id-1];
  const dayItems=all.filter(e=>e.day===d.id);
  const doneCnt=dayItems.filter(e=>state.done[e.id]).length;
  const pct=dayItems.length?Math.round(doneCnt/dayItems.length*100):0;
  const b=btn('','v3-chapter'+(d.id===state.tab?' active is-active':''),()=>setDay(d.id,true));
  b.style.setProperty('--ch-accent',ch.accent);
  const img=el('img');
  img.src=ch.photo;
  if(ch.srcset)img.srcset=ch.srcset;
  img.sizes='(max-width: 760px) 84vw, (min-width: 1024px) 55vw, 48vw';
  img.alt=`DAY ${ch.num} ${d.title}`;img.loading='lazy';img.decoding='async';
  img.style.objectPosition=ch.photoPos;
  const body=el('div','v3-chapter-content');
  body.append(
   el('span','v3-chapter-num',`DAY ${ch.num} · ${d.label}`),
   el('strong','v3-chapter-tagline',ch.tagline),
   el('span','v3-chapter-route',d.title)
  );
  if(pct>0){
   const bar=el('div','v3-chapter-bar'),barFill=el('i');
   barFill.style.width=pct+'%';bar.append(barFill);
   body.append(bar);
  }
  body.append(el('span','v3-chapter-meta',doneCnt?`${doneCnt}/${dayItems.length} 완료 (${pct}%)`:`${dayItems.filter(e=>e.category!=='transport').length}개 주요 장소`));
  b.append(img,body);
  return b;
 }));
}

function render(animateTimeline=false){
 stamp=local();applyDayTheme(state.tab);const all=effectiveItems(state),day=TRIP.days[state.tab-1],xs=items(),{now,minute}=clocks(all);
 document.querySelector('.workspace').hidden=!available;
 const hideHero=!available||!!(sim||tripDay());
 document.querySelector('.hero').hidden=hideHero;
 if($('cineHero'))$('cineHero').hidden=hideHero;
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
  $('flightOutMain').textContent=TRIP.days[fOut.day-1].label.slice(0,5)+' '+t;
  $('flightOutSub').textContent=(end||'10:50')+' (2시간 25분)';
  if($('flightOutAirline'))$('flightOutAirline').textContent=fOut.title.split('·')[0].trim();
  $('flightOutCard').onclick=()=>openDetail(fOut);
 }
 $('flightInCard').hidden=!fIn;
 if(fIn){
  const [t,end]=fIn.time.split(/[–~-]/);
  $('flightInMain').textContent=TRIP.days[fIn.day-1].label.slice(0,5)+' '+t;
  $('flightInSub').textContent=(end||'22:30')+' (2시간 30분)';
  if($('flightInAirline'))$('flightInAirline').textContent=fIn.title.split('·')[0].replace('귀국편','').trim()||'에어부산';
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
 const summary=$('daySummary'),anchors=xs.filter(booked).map(x=>(x.id==='d1-04'?'08:25 인천 출발 → 10:50 나리타 도착 · 제주항공':(x.time.includes('–')&&x.title.includes('도착')?x.time:x.time.split('–')[0])+' '+x.title));
 const changed=xs.some(e=>{const old=BASE.find(x=>x.id===e.id);return !old||['map','day','title','time'].some(k=>e[k]!==old[k])})||xs.length!==BASE.filter(e=>e.day===day.id).length;
 const chMeta=V3_CHAPTERS[day.id-1];
 const majorCnt=xs.filter(e=>e.category!=='transport').length;
 const doneCnt=xs.filter(e=>state.done[e.id]).length;
 const pctDay=xs.length?Math.round(doneCnt/xs.length*100):0;
 const firstStart=xs[0]?.time?.split(/[–~-]/)[0]||'';
 const lastParts=xs.at(-1)?.time?.split(/[–~-]/);
 const lastEnd=(lastParts?.[1]||lastParts?.[0]||'').trim();
 const headWrap=el('div','v43-day-banner');
 const headText=el('div','v43-day-text');
 headText.append(
  el('div','day-kicker','DAY 0'+day.id+' · '+day.label),
  el('h2','',changed?day.label+' 일정':day.title),
  el('div','v43-day-stats',`${firstStart&&lastEnd?firstStart+' — '+lastEnd+' · ':''}주요 장소 ${majorCnt}곳 · 완료 ${doneCnt}/${xs.length} (${pctDay}%)`)
 );
 headWrap.append(headText);
 const pBar=el('div','v43-day-bar');
 const pFill=el('div','v43-day-bar-fill');pFill.style.width=pctDay+'%';
 pBar.append(pFill);
 summary.replaceChildren(headWrap,pBar,route);
 const depCd=nextDepartureCountdown(xs,sim?TRIP.days[sim.day-1].date:today(),minute);
 if(depCd){
  summary.append(el('div','v5-next-dep-pill',`${depCd.label} · ${depCd.item.title}`));
 }
 if(anchors.length)summary.append(el('p','day-anchors','확정 예약 · '+anchors.join('  /  ')));

 const pendingDay=xs.filter(pending);
 $('pendingFilter').textContent=pendingDay.length?'미확정 '+pendingDay.length:'미확정';
 for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']]){
  $(id).classList.toggle('active',filter===v);$(id).setAttribute('aria-pressed',filter===v)
 }
 $('dayProgress').textContent=xs.filter(e=>state.done[e.id]).length+' / '+xs.length+' 완료';

 const list=filter==='main'?xs.filter(e=>e.category!=='transport'):filter==='pending'?pendingDay:xs;
 const liveMode=!!(sim||tripDay()===day.id);
 const autoDone=liveMode&&filter==='all'&&!edit?list.filter(e=>state.done[e.id]):[];
 const past=tripDay()===day.id&&!sim&&filter==='all'&&!edit?list.filter(e=>{if(state.done[e.id])return false;const [,b]=range(e.time);return (b??(list[list.indexOf(e)+1]?startMinutes(list[list.indexOf(e)+1].time):1440))<=minute}):[];
 const timeline=$('timeline'),bad=new Set(clashes(xs).flat().map(e=>e.id));
 timeline.className='timeline density-'+(prefs.density||'normal');
 document.querySelectorAll('.density-btn').forEach(b=>b.classList.toggle('active',b.dataset.density===(prefs.density||'normal')));
 timeline.replaceChildren();
 if(animateTimeline){
  timeline.classList.remove('day-swap');
  void timeline.offsetWidth;
  timeline.classList.add('day-swap');
 }
 if(autoDone.length)timeline.append(btn('완료된 일정 '+autoDone.length+'개 '+(showDone?'접기':'펼치기'),'past-toggle',()=>{showDone=!showDone;render()}));
 if(past.length)timeline.append(btn('지난 일정 '+past.length+'개 '+(showPast?'접기':'펼치기'),'past-toggle',()=>{showPast=!showPast;render()}));
 let nowMarkerPlaced=false;
 for(const e of list){
  if(!showDone&&autoDone.includes(e))continue;
  if(!showPast&&past.includes(e))continue;
  // F28: Thin vermilion '현재' time marker inside current JST/simulation interval
  if(liveMode&&now?.e.id===e.id&&!nowMarkerPlaced){
   nowMarkerPlaced=true;
   timeline.append(el('div','v2-now-line',`현재 ${sim?fmt(sim.minute):local().slice(-5)}`));
  }
  timeline.append(eventCard(e,now?.e.id===e.id,bad.has(e.id)));
 }
 const jBtn=$('jumpNowBtn');
 const onHeroCard=document.documentElement.classList.contains('v5-hero-card-on-screen');
 if(jBtn)jBtn.hidden=!(liveMode&&nowMarkerPlaced&&manualScrolled&&!onHeroCard);
 if(!list.length)timeline.append(el('div','empty',filter==='pending'?'이 날짜에는 확인이 필요한 미확정 예약이 없습니다.':'표시할 일정이 없습니다.'));

 const waitingAll=all.filter(pending).sort((a,b)=>(a.open||'9').localeCompare(b.open||'9')),confirmed=all.filter(booked);
 const waitingToday=waitingAll.filter(e=>e.day===day.id);
 const waitingOther=waitingAll.filter(e=>e.day!==day.id);
 $('pendingCount').textContent=waitingAll.length?(waitingToday.length?`DAY ${day.id} ${waitingToday.length}건 · 전체 ${waitingAll.length}건`:`전체 ${waitingAll.length}건 확인 필요`):'모두 확정';
 const resNodes=[];
 if(waitingToday.length){
  resNodes.push(el('div','v43-res-subhead',`DAY ${day.id} 확인 필요 (${waitingToday.length})`));
  resNodes.push(...waitingToday.map(booking));
 }
 if(waitingOther.length){
  const det=el('details','confirmed-block v43-other-res');
  det.open=!waitingToday.length;
  det.append(el('summary','',`다른 일정 예약 확인 (${waitingOther.length}건)`));
  const box=el('div','booking-list');box.append(...waitingOther.map(booking));det.append(box);
  resNodes.push(det);
 }
 $('reservationList').replaceChildren(...(resNodes.length?resNodes:[el('p','dialog-desc','모든 예약이 확정되었습니다.')]));
 $('confirmedCount').textContent=confirmed.length+'건';
 $('confirmedList').replaceChildren(...confirmed.map(booking));
 renderPrep();
 observeReveals();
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
 if($('scrollExploreBtn'))$('scrollExploreBtn').onclick=()=>go('journeySummary');
render();
playCinematicIntro({isTraveling:!!tripDay()});
initCinematicScroll();
 if(edit){go('plan');say('일정 편집 모드가 켜졌습니다.')}
};
$('editButton').onclick=toggleEditMode;
$('doneEditBtn').onclick=()=>{edit=false;render()};
$('shiftBtn').onclick=()=>adjust(state,items(),save);
function startSimulation(day=3,minute=17*60+5){
 sim={day,minute};state.tab=day;simDelay=0;showDone=false;if($('scrollExploreBtn'))$('scrollExploreBtn').onclick=()=>go('journeySummary');
render();
playCinematicIntro({isTraveling:!!tripDay()});
initCinematicScroll();window.scrollTo({top:0,behavior:'smooth'});
}
$('mapBtn').onclick=()=>openMapForDay(state.tab);
$('desktopMapNav').onclick=()=>openMapForDay(state.tab);
$('simOpenBtn').onclick=()=>startSimulation(state.tab,12*60+15);
$('openVaultBtn').onclick=()=>openVaultPanel(effectiveItems(state));
$('openPassBtn').onclick=()=>openPassPanel(state,save,{viewer,simMs:sim?Date.parse(TRIP.days[sim.day-1].date+'T'+fmt(sim.minute)+':00+09:00'):null});

for(const [id,v] of [['allFilter','all'],['mainFilter','main'],['pendingFilter','pending']])$(id).onclick=()=>{filter=v;render(true)};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();

// Backdrop click closes utility dialogs cleanly
for(const id of ['panel','toolsDialog']){
 const dlg=$(id);
 if(dlg)dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close()});
}

const sunSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
const moonSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z"/></svg>';
function applyThemeMode(mode){
 prefs=writePrefs({themeMode:mode});
 const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
 const dark=resolveDark(prefs.themeMode,sysDark);
 document.documentElement.classList.toggle('dark',dark);
 $('theme').innerHTML=dark?sunSvg:moonSvg;
 $('theme').setAttribute('aria-pressed',dark);
 $('theme').setAttribute('aria-label',`화면 테마 전환 (현재: ${mode==='system'?'시스템':mode==='dark'?'다크':'라이트'})`);
 document.querySelector('meta[name=theme-color]').content=dark?'#0B1320':'#FAF9F6';
 updateHeroCover(sim?sim.minute:startMinutes(local().slice(-5)),{isSim:!!sim,themeMode:prefs.themeMode});
 document.querySelectorAll('.theme-mode-btn').forEach(b=>{
  b.classList.toggle('active',b.dataset.themeMode===prefs.themeMode);
  b.setAttribute('aria-pressed',String(b.dataset.themeMode===prefs.themeMode));
 });
}
applyThemeMode(prefs.themeMode);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{
 if(prefs.themeMode==='system')applyThemeMode('system');
});
document.querySelectorAll('.theme-mode-btn').forEach(b=>{
 b.onclick=()=>runThemeTransition(b,()=>applyThemeMode(b.dataset.themeMode));
});
$('theme').onclick=()=>{
 const order=['system','light','dark'];
 const next=order[(order.indexOf(prefs.themeMode)+1)%3];
 runThemeTransition($('theme'),()=>applyThemeMode(next));
 say(`테마: ${next==='system'?'시스템 설정':next==='dark'?'다크 모드':'라이트 모드'}`);
};
// F27: Density bar preserving anchor item vertical position
document.querySelectorAll('.density-btn').forEach(b=>{
 b.onclick=()=>{
  const anchor=[...document.querySelectorAll('#timeline .timeline-row')].find(r=>r.getBoundingClientRect().top>=60);
  const oldTop=anchor?.getBoundingClientRect().top??null;
  prefs=writePrefs({density:b.dataset.density});
  if($('scrollExploreBtn'))$('scrollExploreBtn').onclick=()=>go('journeySummary');
render();
playCinematicIntro({isTraveling:!!tripDay()});
initCinematicScroll();
  if(anchor&&oldTop!==null){
   const refreshed=$(anchor.id);
   if(refreshed)window.scrollTo({top:window.scrollY+refreshed.getBoundingClientRect().top-oldTop,behavior:'auto'});
  }
 };
});
$('forecast').onclick=showWeather;
$('expenses').onclick=()=>money(state,save,viewer);
if($('shoppingNav'))$('shoppingNav').onclick=()=>openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync});

function tools(){
 const menu=$('toolsDialog'),controls=$('toolActions');
 function add(t,fn){controls.append(action(t,()=>{menu.close();fn()}))}
 controls.replaceChildren();
 add('쇼핑 리스트 (동행 체크)',()=>openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync}));
 add('경비 및 정산',()=>money(state,save,viewer));
 add('중요 이동 알림 (푸시)',()=>openPushSettings(effectiveItems(state)));
 add('통합 검색 (Ctrl+K)',openCommandPalette);
 add('인트로 다시 감상',()=>playCinematicIntro({force:true}));
 add('여행 엔딩 기록 보기',()=>openJourneyEnding(state,effectiveItems(state)));
 add('예약 · 티켓 보관함',()=>openVaultPanel(effectiveItems(state)));
 add('디즈니씨 전용 보드',()=>openDisneyDashboard(state,save,{viewer,sim}));
 add('조이폴리스 전용 보드',()=>openJoypolisDashboard(state,save,{viewer,sim}));
 add('교통패스 유효시간',()=>openPassPanel(state,save,{viewer,simMs:sim?Date.parse(TRIP.days[sim.day-1].date+'T'+fmt(sim.minute)+':00+09:00'):null}));
 add(sim?'실시간 체험 종료':'실시간 모드 체험',()=>{if(sim){sim=null;simDelay=0;render()}else startSimulation(state.tab,12*60+15)});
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
 updateOfflineDiagnostics();
 for(const x of document.querySelectorAll('.settings-row:not(#offlineStatusRow)'))x.hidden=!!viewer;
 setMobileNav(4);
 menu.showModal();
}
async function updateOfflineDiagnostics(){
 const tEl=$('offlineStatusTitle'),dEl=$('offlineStatusDesc');
 if(!tEl||!dEl)return;
 if(!navigator.onLine){tEl.textContent='오프라인 모드';dEl.textContent='저장된 앱 껍데기와 캐시된 가이드만 열람됩니다.';return}
 if(swFail){tEl.textContent='오프라인 준비 실패';dEl.textContent='서비스 워커 등록에 실패했습니다. 다시 준비를 눌러주세요.';return}
 if(!('caches' in window)){tEl.textContent='오프라인 캐시 미지원';dEl.textContent='이 브라우저에서는 오프라인 저장 상태를 확인할 수 없습니다.';return}
 try{
  const keys=(await caches.keys()).filter(k=>k.startsWith('tokyo-v2-')||k.startsWith('tokyo-v4-')||k.startsWith('tokyo-v5-'));
  let count=0;
  for(const k of keys){const c=await caches.open(k);count+=(await c.keys()).length}
  const at=read('offlineReadyAt');
  if(ready&&count>0){
   tEl.textContent='오프라인 준비됨';
   dEl.textContent=`캐시 ${count}개 저장됨${at?' · 갱신 '+local(at).replace('T',' '):''} (비공개 API·보관함 제외)`;
  }else{
   tEl.textContent='오프라인 저장 대기';
   dEl.textContent=`현재 캐시 ${count}개 · 다시 준비로 핵심 파일을 저장하세요.`;
  }
 }catch{
  tEl.textContent='오프라인 상태 확인 불가';
  dEl.textContent='저장 공간 권한을 확인하세요.';
 }
}
if($('offlineRetryBtn'))$('offlineRetryBtn').onclick=async()=>{
 if(!('serviceWorker' in navigator)){say('서비스 워커 미지원 브라우저입니다.');return}
 $('offlineRetryBtn').disabled=true;
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  await reg.update();
  await navigator.serviceWorker.ready;
  ready=true;swFail=false;write('offlineReadyAt',Date.now());
  connectivity();await updateOfflineDiagnostics();
  say('오프라인 캐시를 갱신했습니다.');
 }catch{
  swFail=true;connectivity();await updateOfflineDiagnostics();
  say('오프라인 캐시 준비에 실패했습니다.');
 }finally{$('offlineRetryBtn').disabled=false}
};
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
$('resetButton').onclick=()=>{if(confirm('일정과 체크 상태를 초기화할까요? 공유 중이면 동행자에게도 반영됩니다.')){filter='all';save({...empty(),expenses:state.expenses,rate:state.rate,shopping:state.shopping||{}});$('toolsDialog').close()}};

// V5.0: 5-Tab Fixed Mobile Navigation: 홈 / 일정 / 지도 / 티켓 / 더보기
const nav=document.querySelector('.mobile-nav');
const navIcons=[
 'M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4Z',
 'M4 5.5h16v14.5H4Z M4 10h16 M8 3.5v4 M16 3.5v4 M8.5 14h2 M13.5 14h2',
 'M9 4L3.5 6.5v13L9 17l6 2.5 5.5-2.5v-13L15 6.5 9 4Z M9 4v13 M15 6.5v13',
 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z M15 6v12',
 'M5 12h.01 M12 12h.01 M19 12h.01'
];
function setMobileNav(idx){
 activeNav=idx;
 [...nav.children].forEach((n,j)=>{
  n.classList.toggle('selected',j===idx);
  n.setAttribute('aria-current',j===idx?'page':'false');
 });
}
['홈','일정','지도','티켓','더보기'].forEach((t,i)=>{
 const b=btn('',i===0?'selected':'',()=>{
  if(i===0){setMobileNav(0);history.replaceState?.(null,'','#home');window.scrollTo({top:0,behavior:'smooth'})}
  else if(i===1){setMobileNav(1);history.replaceState?.(null,'','#plan');go('plan')}
  else if(i===2){setMobileNav(2);openMapForDay(state.tab)}
  else if(i===3){setMobileNav(3);openVaultPanel(effectiveItems(state))}
  else tools();
 });
 if(i===0)b.setAttribute('aria-current','page');
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+navIcons[i]+'"/></svg><span>'+t+'</span>';
 nav.append(b);
});

// F41 & F42: Unified Search & Keyboard Command Palette (IME safe!)
function openCommandPalette(){
 const dlg=$('cmdDialog');
 if(!dlg)return;
 cmdTriggerEl=document.activeElement;
 dlg.replaceChildren();
 const head=el('div','cmd-head');
 const input=el('input','cmd-input');
 input.type='search';
 input.placeholder='장소, 일본어, 메뉴, 교통, 상품 검색 또는 명령…';
 input.setAttribute('aria-label','통합 검색');
 const closeBtn=btn('✕','close-button',()=>dlg.close());
 closeBtn.setAttribute('aria-label','검색 닫기');
 head.append(input,closeBtn);
 const listEl=el('div','cmd-list');
 const foot=el('div','cmd-foot');
 foot.append(el('span','','↑↓ 이동 · Enter 실행 · Esc 닫기'),el('span','','Ctrl/Cmd+K'));
 dlg.append(head,listEl,foot);

 const quickCmds=[
  ...TRIP.days.map(d=>({type:'cmd',title:`DAY ${d.id} · ${d.label} (${d.title})`,meta:'일차 이동',run:()=>setDay(d.id,true)})),
  {type:'cmd',title:'동선 지도 열기',meta:'지도',run:()=>openMapForDay(state.tab)},
  {type:'cmd',title:'쇼핑 리스트 (돈키호테)',meta:'쇼핑',run:()=>openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync})},
  {type:'cmd',title:'경비 및 예산',meta:'경비',run:()=>money(state,save,viewer)},
  {type:'cmd',title:'예약 · 티켓 보관함',meta:'보관함',run:()=>openVaultPanel(effectiveItems(state))},
  {type:'cmd',title:'교통패스 유효시간',meta:'교통',run:()=>openPassPanel(state,save,{viewer})},
  {type:'cmd',title:'디즈니씨 보드',meta:'DAY 3',run:()=>openDisneyDashboard(state,save,{viewer,sim})},
  {type:'cmd',title:'조이폴리스 보드',meta:'DAY 1',run:()=>openJoypolisDashboard(state,save,{viewer,sim})},
  {type:'cmd',title:'화면 테마 전환 (시스템/라이트/다크)',meta:'테마',run:()=>$('theme').click()}
 ];

 let shown=[],activeIdx=0;
 const RECENT_KEY='tokyo-v3-recent';
 const getRecent=()=>{try{const r=JSON.parse(sessionStorage.getItem(RECENT_KEY)||'[]');return Array.isArray(r)?r.slice(0,4):[]}catch{return []}};
 const pushRecent=q=>{if(!q)return;try{const next=[q,...getRecent().filter(x=>x!==q)].slice(0,4);sessionStorage.setItem(RECENT_KEY,JSON.stringify(next))}catch{}};
 const runItem=it=>{
  if(input.value.trim())pushRecent(input.value.trim());
  dlg.close();
  if(it.type==='recent'){openCommandPalette();const inp=$('cmdDialog')?.querySelector('.cmd-input');if(inp){inp.value=it.q;inp.dispatchEvent(new Event('input'));}return}
  if(it.type==='cmd'){it.run();return}
  if(it.type==='item'){
   const prevFilter=filter;
   state.tab=it.day;filter='all';showPast=true;render(true);
   go('event-'+it.id);
   openDetail(it.item);
   if(prevFilter!=='all')say('검색 결과를 보여주기 위해 필터를 잠시 해제했습니다.');
  }else if(it.type==='shopping'){
   openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync});
  }
 };
 const drawList=()=>{
  const q=input.value.trim();
  const raw=q?searchAll(q,{items:effectiveItems(state),details:state.details,shoppingItems:SHOPPING_ITEMS}):[...getRecent().map(rq=>({type:'recent',q:rq,title:rq,meta:'최근 검색어'})),...quickCmds];
  shown=[];
  activeIdx=0;
  listEl.replaceChildren();
  if(!raw.length){
   listEl.append(el('div','empty','일치하는 일정·메뉴·상품이 없습니다.'));
   return;
  }
  const groupTitle={recent:'최근 검색어',item:'일정 · 장소 · 메뉴',shopping:'쇼핑 상품',cmd:'빠른 명령'};
  let lastType='';
  for(const it of raw){
   if(it.type!==lastType){
    lastType=it.type;
    listEl.append(el('div','cmd-sec-label',groupTitle[it.type]||'결과'));
   }
   const idx=shown.length;
   shown.push(it);
   const b=el('button','cmd-item'+(idx===0?' is-active':''));
   b.type='button';
   b.dataset.idx=String(idx);
   b.append(el('strong','',it.title),el('small','',it.meta));
   b.onclick=()=>runItem(it);
   listEl.append(b);
  }
 };
 input.oninput=drawList;
 input.onkeydown=ev=>{
  if(ev.isComposing||ev.keyCode===229)return; // IME safe!
  const btns=[...listEl.querySelectorAll('.cmd-item')];
  if(ev.key==='ArrowDown'){ev.preventDefault();activeIdx=Math.min(shown.length-1,activeIdx+1);btns.forEach((n,i)=>n.classList.toggle('is-active',i===activeIdx));btns[activeIdx]?.scrollIntoView({block:'nearest'})}
  else if(ev.key==='ArrowUp'){ev.preventDefault();activeIdx=Math.max(0,activeIdx-1);btns.forEach((n,i)=>n.classList.toggle('is-active',i===activeIdx));btns[activeIdx]?.scrollIntoView({block:'nearest'})}
  else if(ev.key==='Enter'&&shown[activeIdx]){ev.preventDefault();runItem(shown[activeIdx])}
 };
 dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()};
 dlg.onclose=()=>{if(cmdTriggerEl&&typeof cmdTriggerEl.focus==='function')cmdTriggerEl.focus()};
 drawList();
 dlg.showModal();
 input.focus();
}
if($('cmdOpenBtn'))$('cmdOpenBtn').onclick=openCommandPalette;
window.addEventListener('keydown',ev=>{
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'&&!ev.isComposing){
  ev.preventDefault();
  if($('cmdDialog')?.open)$('cmdDialog').close();
  else openCommandPalette();
 }
});
if($('jumpNowBtn'))$('jumpNowBtn').onclick=()=>{
 manualScrolled=false;
 $('jumpNowBtn').hidden=true;
 const nl=document.querySelector('.v2-now-line');
 if(nl)nl.scrollIntoView({block:'center',behavior:'smooth'});
};

// F24: Browser Back closes only topmost overlay (lightbox -> detail -> panel -> cmd)
window.addEventListener('popstate',()=>{
 for(const id of ['lightboxDialog','phraseDialog','cmdDialog','detailDialog','itemDialog','panel','toolsDialog']){
  const d=$(id);
  if(d?.open){d.close();return}
 }
});

// F03: Direct hash links (#home, #plan, #reservations)
const openAppByKey=k=>{
 if(k==='disney')openDisneyDashboard(state,save,{viewer,sim});
 else if(k==='joypolis')openJoypolisDashboard(state,save,{viewer,sim});
 else if(k==='expenses')money(state,save,viewer);
 else if(k==='shopping')openShoppingPanel(()=>state,save,{viewer,onOpenExpenses:()=>money(state,save,viewer),getSyncInfo:()=>sync});
 else if(k==='vault')openVaultPanel(effectiveItems(state));
};
setAppSwitchHandler(openAppByKey);
const applyHash=()=>{
 const h=location.hash;
 if(h==='#disney'||h==='#joypolis'||h==='#expenses'||h==='#shopping'||h==='#vault'){
  openAppByKey(h.slice(1));
  return;
 }
 const isSection=h==='#plan'||h==='#reservations'||h==='#home';
 closeAppView({fromPop:true,restoreScroll:!isSection});
 if(h==='#plan'){setMobileNav(1);go('plan')}
 else if(h==='#reservations'){go('reservations')}
 else if(h==='#home'){setMobileNav(0);window.scrollTo({top:0,behavior:'smooth'})}
};
window.addEventListener('hashchange',applyHash);
window.addEventListener('popstate',applyHash);

// Update Home vs Plan active state & V5.0 scroll-hide topbar (Day tabs remain sticky!)
let scrollTick=false,lastScrollY=window.scrollY;
window.addEventListener('scroll',()=>{
 if(scrollTick||document.querySelector('dialog[open]'))return;
 scrollTick=true;
 requestAnimationFrame(()=>{
  scrollTick=false;
  const y=window.scrollY;
  const dy=y-lastScrollY;
  const topbar=document.querySelector('.topbar');
  if(topbar){
   topbar.classList.toggle('is-scrolled',y>120);
   if(y>140&&dy>8)topbar.classList.add('v5-topbar-hidden');
   else if(dy<-6||y<80)topbar.classList.remove('v5-topbar-hidden');
  }
  lastScrollY=y;
  const planTop=$('plan')?.getBoundingClientRect().top??999;
  if(activeNav<2)setMobileNav(planTop<=180?1:0);
  const heroRect=$('cineHero')?.getBoundingClientRect();
  const hNext=$('heroNextCard');
  const onHeroCard=!!hNext&&!hNext.hidden&&!!heroRect&&heroRect.bottom>window.innerHeight*0.45;
  document.documentElement.classList.toggle('v5-hero-card-on-screen',onHeroCard);
  // F28: Track manual scroll away from '현재' marker
  const nl=document.querySelector('.v2-now-line');
  if(nl){
   const r=nl.getBoundingClientRect();
   manualScrolled=!onHeroCard&&(r.top<-80||r.bottom>window.innerHeight+80);
   const jb=$('jumpNowBtn');
   if(jb)jb.hidden=!manualScrolled;
  }
 });
},{passive:true});

document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{
 if(d.contains($('toast')))document.body.append($('toast'));
 if(d.id==='itemDialog'&&detailEditor){detailEditor.destroy();detailEditor=null}
 if(d.id==='detailDialog'&&lastFocusEl&&typeof lastFocusEl.focus==='function'){
  try{lastFocusEl.focus({preventScroll:true})}catch{}
  lastFocusEl=null;
 }
 if(d.id==='panel'||d.id==='toolsDialog'){
  const planTop=$('plan')?.getBoundingClientRect().top??999;
  setMobileNav(planTop<=180?1:0);
 }
}));

if($('scrollExploreBtn'))$('scrollExploreBtn').onclick=()=>go('journeySummary');
render();
playCinematicIntro({isTraveling:!!tripDay()});
initCinematicScroll();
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
let ready=false,swFail=false;
function connectivity(){
 if(!navigator.onLine){$('offline').textContent='오프라인 모드';return}
 if(swFail){$('offline').textContent='오프라인 준비 실패';return}
 $('offline').textContent=ready?'오프라인 준비됨':'오프라인 저장 확인 중';
}
$('offline').onclick=tools;connectivity();addEventListener('online',()=>{connectivity();forecast()});addEventListener('offline',connectivity);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;swFail=false;write('offlineReadyAt',Date.now());connectivity()}).catch(()=>{swFail=true;connectivity()});
// V5.0: Handle notification click & deep-link query (?day=X&event=Y#plan) without jumping unexpectedly
const bootParams=new URLSearchParams(location.search);
const bootEventId=bootParams.get('event');
const bootDay=Number(bootParams.get('day'));
if(bootEventId){
 setTimeout(()=>{
  if([1,2,3,4].includes(bootDay)){state.tab=bootDay;filter='all';showPast=true;render(false);}
  const target=effectiveItems(state).find(x=>x.id===bootEventId);
  if(target){go('event-'+target.id);openDetail(target);}
 },120);
}else if(location.hash)setTimeout(applyHash,80);
