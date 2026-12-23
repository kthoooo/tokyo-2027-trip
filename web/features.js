// Features #2 (Plan B), #4 (DisneySea Dashboard), #6 (Transit Pass Manager)
import {$,element as el,btn,action,link,mapUrl,panel,p,say,thumbUrl,attachSkeleton} from './ui.js';
import {CATEGORIES,TRIP} from './itinerary.js';
import {BASE_DETAILS} from './details-data.js';
import {
  DEFAULT_PASSES,isPrepaid,mixedSegmentBreakdown,cleanPlanBOption,cleanPass,passWindow,classifyTransitPass,
  current,effectiveItems,startMinutes,range,locked,booked,local,parseYenEstimate
} from './state.js';
import {openLightbox} from './gallery.js';
import {DISNEY_PORTS,DISNEY_TYPES,DISNEY_ATTRACTIONS,DISNEY_LEGACY_MAP} from './disney-data.js';
import {JOYPOLIS_FLOORS,JOYPOLIS_TYPES,JOYPOLIS_ATTRACTIONS,JOYPOLIS_OFFICIAL_CALENDAR} from './joypolis-data.js';
import {evaluateAttractionFit} from './v2.js';

const PRIORITY_LABELS={1:'최우선',2:'2순위',3:'3순위',4:'4순위',5:'여유'};
const DISNEY_CLOSURES=[
  '센터 오브 디 어스 (2027.01.08–03.08 정기 점검)',
  '디즈니씨 일렉트릭 레일웨이 (2027.01.08–02.10)',
  '아리엘 플레이그라운드 (2027.01.05–02.15)',
  '빌리브! 씨 오브 드림스 (2027.01.06–02.04)'
];

/* --------------------------------------------------------------------------
   FEATURE #2: PLAN B (ALTERNATIVE SCHEDULE OPTIONS)
   -------------------------------------------------------------------------- */
export function renderPlanBSection(item,detail,state,save,{viewer=false,onReopen=null}={}){
  const entry=state.planB?.[item.id];
  const options=entry?.options||[];
  const activeId=entry?.activeId||null;
  const activeOpt=activeId?options.find(x=>x.id===activeId):null;

  const sec=el('section','guide-section planb-section');
  const head=el('div','section-bar');
  head.append(el('h3','guide-sec-title','플랜 B · 대체 일정'+(options.length?` (${options.length})`:'')));
  if(!viewer){
    head.append(btn('＋ 대체 장소 등록','mini-link',()=>openPlanBEditor(item,state,save,null,onReopen)));
  }
  sec.append(head);

  if(activeOpt){
    const banner=el('div','planb-active-banner');
    banner.append(
      el('div','',`현재 플랜 B 적용 중: ${activeOpt.title}`),
      el('small','',`원래 일정: ${item._original?.title||item.title} · 동선 지도 및 예상 경비에 반영됨`)
    );
    if(!viewer){
      banner.append(btn('기존 일정 복원','button button-quiet',()=>{
        const next=structuredClone(state);
        if(next.planB?.[item.id])next.planB[item.id].activeId=null;
        save(next);say('기존 일정으로 복원했습니다.');
        if(onReopen)onReopen();
      }));
    }
    sec.append(banner);
  }

  if(!options.length){
    sec.append(p('대기·휴무·예약 실패·날씨 악화에 대비할 대체 장소를 직접 등록할 수 있습니다. (검증되지 않은 정보는 자동 생성하지 않습니다.)'));
    return sec;
  }

  const origYen=parseYenEstimate(detail?.price||'');
  const list=el('div','planb-list');
  for(const opt of options){
    const isActive=opt.id===activeId;
    const card=el('article','planb-card'+(isActive?' is-active':''));
    const top=el('div','planb-top');
    if(opt.photoUrl){
      const img=el('img','planb-thumb');
      img.src=thumbUrl(opt.photoUrl,250);img.alt=opt.title;img.loading='lazy';img.decoding='async';
      attachSkeleton(img,opt.photoUrl);
      top.append(img);
    }
    const copy=el('div','planb-copy');
    const titleRow=el('div','planb-titlerow');
    titleRow.append(el('strong','',opt.title));
    if(isActive)titleRow.append(el('span','rec-seal','적용 중'));
    copy.append(titleRow);
    const meta=[opt.price,opt.hours,opt.travelTime?'이동 '+opt.travelTime:''].filter(Boolean).join(' · ');
    if(meta)copy.append(el('div','planb-meta',meta));
    if(opt.note)copy.append(el('p','planb-note',opt.note));
    top.append(copy);
    card.append(top);

    // Side-by-side comparison vs primary schedule
    const diffYen=opt.yenCost&&origYen?opt.yenCost-origYen:null;
    const cmp=el('div','planb-compare');
    cmp.append(
      el('span','',`기존: ${origYen?'약 ¥'+origYen.toLocaleString('ko-KR'):(detail?.price||'미입력')}`),
      el('span','',`대체: ${opt.yenCost?'약 ¥'+opt.yenCost.toLocaleString('ko-KR'):(opt.price||'미입력')}`),
      diffYen!==null?el('strong',diffYen>0?'diff-up':'diff-down',(diffYen>0?'+':'')+'¥'+diffYen.toLocaleString('ko-KR')):el('span','','비용 차이 직접 확인')
    );
    card.append(cmp);

    const acts=el('div','planb-actions');
    if(opt.map)acts.append(link('지도 ↗',mapUrl(opt.map),'mini-link'));
    if(!viewer){
      if(!isActive){
        acts.append(btn('이 플랜 B 선택','button button-primary',()=>{
          const origItem=item._original||item;
          const dayItems=current(state).filter(x=>x.day===origItem.day);
          const idx=dayItems.findIndex(x=>x.id===origItem.id);
          const nextBooked=dayItems.slice(idx+1).find(booked);
          const warnings=[];
          if(booked(origItem))warnings.push(`현재 일정(${origItem.title})은 확정 예약/구매 상태입니다.`);
          if(nextBooked)warnings.push(`이후 확정 예약: ${nextBooked.time} ${nextBooked.title} — 대체 장소의 대기·이동시간(${opt.travelTime||'미입력'})이 늦어지지 않도록 확인하세요.`);
          if(warnings.length&&!confirm('⚠️ 예약 영향 확인\n\n'+warnings.join('\n')+'\n\n그래도 플랜 B로 전환할까요?'))return;
          const next=structuredClone(state);
          next.planB[origItem.id].activeId=opt.id;
          save(next);say(`플랜 B(${opt.title})를 동선과 일정에 반영했습니다.`);
          if(onReopen)onReopen();
        }));
      }
      acts.append(btn('수정','mini-link',()=>openPlanBEditor(item,state,save,opt,onReopen)));
      acts.append(btn('삭제','mini-link danger',()=>{
        if(!confirm('이 대체 일정을 삭제할까요?'))return;
        const next=structuredClone(state);
        const origId=(item._original||item).id;
        const entry=next.planB?.[origId];
        if(entry){
          entry.options=entry.options.filter(x=>x.id!==opt.id);
          if(entry.activeId===opt.id)entry.activeId=null;
          if(!entry.options.length)delete next.planB[origId];
        }
        save(next);
        if(onReopen)onReopen();
      }));
    }
    card.append(acts);
    list.append(card);
  }
  sec.append(list);
  return sec;
}

export function openPlanBEditor(item,state,save,existing=null,onDone=null){
  const origItem=item._original||item;
  const body=panel(existing?'플랜 B 수정':'플랜 B 대체 장소 등록');
  body.append(p(`대상 일정: DAY ${origItem.day} · ${origItem.time} · ${origItem.title}. 직접 확인한 실제 장소 정보만 입력하세요.`));
  const form=el('form');
  const grid=el('div','form-grid');
  const catSel=el('select');
  for(const [k,l] of CATEGORIES)catSel.add(new Option(l,k));
  catSel.value=existing?.category||origItem.category;

  const mk=(ph,val='',max=200,type='text')=>{const i=el('input');i.type=type;i.placeholder=ph;i.value=val;i.maxLength=max;return i};
  const titleIn=mk('대체 장소 이름 (필수)',existing?.title||'',120);titleIn.required=true;
  const priceIn=mk('예상 가격 (예: 1,200엔대)',existing?.price||'',120);
  const yenIn=mk('비교용 예상 엔화 (숫자, 선택)',existing?.yenCost?String(existing.yenCost):'',8,'number');yenIn.min='0';yenIn.inputMode='numeric';
  const hoursIn=mk('영업시간 (예: 11:00–22:00)',existing?.hours||'',160);
  const travelIn=mk('이동시간 (예: 도보 6분)',existing?.travelTime||'',80);
  const mapIn=mk('일본어 상호명 또는 주소',existing?.map||'',250);
  const coordIn=mk('위도, 경도 (동선 지도 반영, 선택)',existing?.coord||'',48);
  const linkIn=mk('공식 페이지 URL (선택)',existing?.link||'',1200,'url');
  const photoIn=mk('사진 URL (권한 확인된 경우만)',existing?.photoUrl||'',1200,'url');
  const noteIn=el('textarea');noteIn.rows=2;noteIn.maxLength=600;noteIn.placeholder='선정 이유 (예: 대기 줄 길 때 / 우천 시 실내 대체)';noteIn.value=existing?.note||'';

  const w=(lbl,c,wide=false)=>{const l=el('label',wide?'wide':'');l.append(lbl,c);return l};
  grid.append(
    w('대체 장소명',titleIn,true),
    w('구분',catSel),w('이동시간',travelIn),
    w('가격 표시',priceIn),w('예상 금액 (엔)',yenIn),
    w('영업시간',hoursIn,true),
    w('지도 검색어 / 일본어 상호',mapIn,true),
    w('좌표 (선택)',coordIn,true),
    w('공식 링크 (선택)',linkIn,true),
    w('사진 URL (선택)',photoIn,true),
    w('메모 · 사용 조건',noteIn,true)
  );
  const err=el('p','form-error');
  const acts=el('div','dialog-actions');
  acts.append(btn('취소','button button-quiet',()=>$('panel').close()));
  const sub=el('button','button button-primary','저장');sub.type='submit';
  acts.append(sub);
  form.append(grid,err,acts);

  form.onsubmit=ev=>{
    ev.preventDefault();
    try{
      const opt=cleanPlanBOption({
        id:existing?.id||'pb-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),
        title:titleIn.value,
        category:catSel.value,
        note:noteIn.value,
        map:mapIn.value,
        coord:coordIn.value,
        link:linkIn.value,
        price:priceIn.value,
        hours:hoursIn.value,
        travelTime:travelIn.value,
        yenCost:yenIn.value?Math.round(Number(yenIn.value)):0,
        photoUrl:photoIn.value
      });
      const next=structuredClone(state);
      if(!next.planB)next.planB={};
      if(!next.planB[origItem.id])next.planB[origItem.id]={options:[],activeId:null};
      const arr=next.planB[origItem.id].options;
      const i=arr.findIndex(x=>x.id===opt.id);
      if(i>=0)arr[i]=opt;else arr.push(opt);
      save(next);
      $('panel').close();
      say('플랜 B를 저장했습니다.');
      if(onDone)onDone();
    }catch(e){err.textContent=e.message}
  };
  body.append(form);
}

/* --------------------------------------------------------------------------
   FEATURE #4: DISNEYSEA DEDICATED DASHBOARD (DAY 3 · FULL OFFICIAL CATALOG)
   -------------------------------------------------------------------------- */
const PORT_NAME = Object.fromEntries(DISNEY_PORTS);
let dsUi={tab:'all',port:'all',type:'all',q:''};

function readDisneyEntry(tracker,attr){
  if(tracker[attr.id])return tracker[attr.id];
  const legacyKey=Object.keys(DISNEY_LEGACY_MAP).find(k=>DISNEY_LEGACY_MAP[k]===attr.id);
  if(legacyKey&&tracker[legacyKey])return tracker[legacyKey];
  return {
    priority:attr.defaultPriority??3,
    done:false,
    closed:!!attr.closed,
    waitMin:null,
    passType:'',
    passTime:'',
    target:!!attr.defaultTarget&&!attr.closed,
    removed:false
  };
}

export function openDisneyDashboard(state,save,{viewer=false,sim=null}={}){
  const body=panel('도쿄 디즈니씨 보드');
  $('panel').classList.add('is-workspace-sheet');
  const tracker=state.disney||{};

  const nowStr=local();
  const isDay3Now=(sim&&sim.day===3)||(nowStr.slice(0,10)==='2027-01-27');
  const minute=sim&&sim.day===3?sim.minute:startMinutes(nowStr.slice(-5));

  // Build official 30-attraction view merged with user's saved tracking state
  const officialRows=DISNEY_ATTRACTIONS.map(a=>{
    const saved=readDisneyEntry(tracker,a);
    const closed=!!a.closed;
    return {
      key:a.id,isCustom:false,a,
      data:{
        priority:saved.priority??(a.defaultPriority??3),
        done:!!saved.done,
        closed,
        waitMin:saved.waitMin??null,
        passType:saved.passType||'',
        passTime:saved.passTime||'',
        target:closed?false:(saved.removed?false:!!saved.target),
        removed:false
      }
    };
  });
  const customRows=Object.entries(tracker)
    .filter(([,v])=>v?.custom&&!v.removed&&v.name)
    .map(([key,v])=>({
      key,isCustom:true,
      a:{id:key,port:'custom',name:v.name,jp:v.jp||'',type:'직접 메모',thrill:'',audience:'',duration:'',dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',desc:v.note||'',photoUrl:'',officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction.html'},
      data:{priority:v.priority||3,done:!!v.done,closed:false,waitMin:v.waitMin??null,passType:v.passType||'',passTime:v.passTime||'',target:v.target===undefined?true:!!v.target,removed:false,custom:true,name:v.name,jp:v.jp||'',note:v.note||''}
    }));

  const allRows=[...officialRows,...customRows];
  const targetRows=allRows.filter(r=>!r.data.closed&&r.data.target);
  const doneRows=allRows.filter(r=>r.data.done);
  const closedRows=allRows.filter(r=>r.data.closed);
  const doneGoals=targetRows.filter(r=>r.data.done).length;
  const pct=targetRows.length?Math.round(doneGoals/targetRows.length*100):0;

  // V3: Ocean editorial header for DisneySea
  const hero=el('div','v3-board-hero');
  const hImg=el('img');hImg.src='./disney/soaring.webp';hImg.alt='도쿄 디즈니씨';hImg.loading='lazy';
  const hBody=el('div','v3-board-hero-body');
  hBody.append(el('span','','DAY 03 · TOKYO DISNEYSEA'),el('strong','','바다와 모험의 하루'),el('p','',`목표 달성 ${doneGoals}/${targetRows.length} · 17:00 퇴장 준비 → 18:30 이치반테이`));
  hero.append(hImg,hBody);
  body.append(hero);

  // Exit & Dinner Reservation Alert Banner (17:00 exit prep / 18:30 Ichibantei)
  const alertBox=el('div','disney-alert'+(isDay3Now&&minute>=17*60?' is-urgent':''));
  if(isDay3Now&&minute>=17*60+20){
    alertBox.append(el('strong','','⚠ 지금 즉시 출구로 이동하세요'),el('p','','18:30 후카가와 이치반테이 예약 지연 위험! 판타지 스프링스→입구 도보 15~20분 + 리조트라인·게이요선 이동 여유 확보.'));
  }else if(isDay3Now&&minute>=16*60+45){
    alertBox.append(el('strong','','17:00 퇴장 준비 알림'),el('p','','18:30 도요스(후카가와 이치반테이) 예약을 위해 곧 출구 방향으로 이동을 시작하세요.'));
  }else{
    const minsToExit=isDay3Now?Math.max(0,17*60-minute):null;
    alertBox.append(
      el('strong','','퇴장 · 저녁 예약 체크포인트'),
      el('p','',minsToExit!==null
        ?`17:00 출구 이동까지 약 ${Math.floor(minsToExit/60)}시간 ${minsToExit%60}분 · 18:30 후카가와 이치반테이 예약`
        :'17:00 출구 이동 시작 → 17:30 퇴장 → 18:30 도요스 후카가와 이치반테이 예약')
    );
  }
  body.append(alertBox);

  // Goal progress + Official app link + PP end note
  const summary=el('div','disney-summary');
  const progHead=el('div','disney-prog-head');
  progHead.append(el('strong','',`나의 목표 달성 ${doneGoals} / ${targetRows.length} (${pct}%)`),link('공식 앱 ↗','https://www.tokyodisneyresort.jp/tdr/app.html','button button-primary'));
  const bar=el('div','progress-track');
  const fill=el('div','progress-fill');fill.style.width=pct+'%';bar.append(fill);
  summary.append(progHead,bar,el('small','dialog-desc','40주년 프라이어리티 패스(PP)는 2026.08.31 공식 종료되었습니다. 대기시간·DPA 시간은 공식 앱을 보고 직접 기록하세요.'));
  body.append(summary);

  const rerender=()=>openDisneyDashboard(state,save,{viewer,sim});
  const mutate=(key,patch)=>{
    if(viewer)return;
    const next=structuredClone(state);
    if(!next.disney)next.disney={};
    const row=allRows.find(r=>r.key===key);
    const prev=row?.data||{priority:3,done:false,closed:false,waitMin:null,passType:'',passTime:'',target:true,removed:false};
    if(patch===null)delete next.disney[key];
    else next.disney[key]={...prev,...patch};
    save(next);
    openDisneyDashboard(next,save,{viewer,sim});
  };

  // Tabs: 전체 / 나의 탑승 목표 / 탑승 완료 / 운휴
  const tabBar=el('div','ds-tabs');
  for(const [k,lbl] of [
    ['all',`전체 ${allRows.length}`],
    ['target',`목표 ${targetRows.length}`],
    ['done',`완료 ${doneRows.length}`],
    ['closed',`운휴 ${closedRows.length}`]
  ]){
    tabBar.append(btn(lbl,'filter'+(dsUi.tab===k?' active':''),()=>{dsUi.tab=k;rerender()}));
  }
  body.append(tabBar);

  // Search + 8-Port & Type filters
  const filterWrap=el('div','ds-filters');
  const qIn=el('input','ds-search');
  qIn.type='search';qIn.placeholder='한국어 · 일본어 어트랙션 검색';qIn.value=dsUi.q;
  qIn.setAttribute('aria-label','어트랙션 검색');
  qIn.oninput=()=>{dsUi.q=qIn.value;renderList()};

  const selRow=el('div','ds-select-row');
  const portSel=el('select');
  portSel.add(new Option('전체 구역 (8개 테마 포트)','all'));
  for(const [pk,pl] of DISNEY_PORTS)portSel.add(new Option(pl,pk));
  portSel.value=dsUi.port;
  portSel.onchange=()=>{dsUi.port=portSel.value;renderList()};

  const typeSel=el('select');
  typeSel.add(new Option('전체 유형','all'));
  for(const t of DISNEY_TYPES)typeSel.add(new Option(t,t));
  typeSel.value=dsUi.type;
  typeSel.onchange=()=>{dsUi.type=typeSel.value;renderList()};

  selRow.append(portSel,typeSel);
  filterWrap.append(qIn,selRow);
  body.append(filterWrap);

  // List host (so typing in search never loses input focus!)
  const listHost=el('div','disney-list');
  body.append(listHost);

  function renderList(){
    listHost.replaceChildren();
    const q=dsUi.q.trim().toLowerCase();
    let shown=dsUi.tab==='target'?targetRows:dsUi.tab==='done'?doneRows:dsUi.tab==='closed'?closedRows:allRows;
    if(dsUi.port!=='all')shown=shown.filter(r=>r.a.port===dsUi.port);
    if(dsUi.type!=='all')shown=shown.filter(r=>r.a.type===dsUi.type);
    if(q)shown=shown.filter(r=>(r.a.name+' '+(r.a.jp||'')+' '+(PORT_NAME[r.a.port]||'')).toLowerCase().includes(q));

    // Sort: active target first in 'all', priority order in 'target'
    shown=[...shown].sort((x,y)=>{
      if(dsUi.tab==='target')return x.data.priority-y.data.priority;
      return (Number(x.data.closed)-Number(y.data.closed))||(Number(y.data.target)-Number(x.data.target))||(x.data.priority-y.data.priority);
    });

    if(!shown.length){
      listHost.append(el('div','empty',dsUi.tab==='target'?'아직 선택한 탑승 목표가 없습니다. 전체 탭에서 카드의 ＋ 목표 추가 버튼을 눌러 보세요.':'조건에 맞는 어트랙션이 없습니다.'));
      return;
    }

    for(const {key,isCustom,a,data} of shown){
      const card=el('article','disney-card'+(data.done?' is-done':'')+(data.closed?' is-closed':'')+(data.target&&!data.closed?' is-targeted':''));
      const top=el('div','disney-card-top');
      if(a.photoUrl){
        const img=el('img','disney-thumb');
        img.src=thumbUrl(a.photoUrl,250);img.alt=a.name;img.loading='lazy';img.decoding='async';
        attachSkeleton(img,a.photoUrl);
        img.tabIndex=0;img.setAttribute('role','button');
        const zoom=()=>openLightbox([{url:a.photoUrl,caption:a.name,source:a.photoSource,sourceUrl:a.photoSourceUrl,kind:'food'}]);
        img.onclick=zoom;img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom()}};
        top.append(img);
      }else{
        const ph=el('div','disney-thumb-ph');
        ph.append(el('span','','사진 미등록'),link('사진 검색 ↗','https://www.google.com/search?tbm=isch&q='+encodeURIComponent('東京ディズニーシー '+a.jp),'mini-link'));
        top.append(ph);
      }

      const info=el('div','disney-info');
      const titleRow=el('div','disney-titlerow');
      if(data.closed)titleRow.append(el('span','status-inline pending','운휴'));
      else if(data.target)titleRow.append(el('span','attr-order',PRIORITY_LABELS[data.priority]||'여유'));
      titleRow.append(el('strong','',a.name));
      info.append(titleRow);
      if(a.jp)info.append(el('div','attr-jp',a.jp));
      if(a.desc)info.append(el('p','attr-desc',a.desc));

      const chips=el('div','ds-chips');
      if(PORT_NAME[a.port])chips.append(el('span','ds-chip',PORT_NAME[a.port]));
      if(a.type)chips.append(el('span','ds-chip',a.type));
      if(a.thrill&&a.thrill!=='없음')chips.append(el('span','ds-chip','스릴 '+a.thrill));
      if(a.duration&&a.duration!=='—')chips.append(el('span','ds-chip',a.duration));
      if(a.audience)chips.append(el('span','ds-chip',a.audience));
      if(a.dpa)chips.append(el('span','ds-chip accent','DPA'));
      if(a.singleRider)chips.append(el('span','ds-chip ok','싱글라이더'));
      info.append(chips);
      if(data.closed&&a.closedPeriod)info.append(el('div','ds-closed-msg','휴장 기간: '+a.closedPeriod));
      top.append(info);
      card.append(top);

      // Action bar: Goal toggle (never removes from catalog!) + Official link + delete for custom only
      const actBar=el('div','ds-card-actions');
      if(data.closed){
        const dis=btn('운휴 중 · 목표 선택 불가','button button-quiet',()=>{});dis.disabled=true;
        actBar.append(dis);
      }else if(!viewer){
        const tBtn=btn(data.target?'✓ 목표 등록됨':'＋ 목표 추가','button '+(data.target?'button-done':'button-primary'),()=>{
          if(isCustom)mutate(key,{target:!data.target});
          else mutate(key,{target:!data.target});
        });
        actBar.append(tBtn);
      }
      if(a.photoSourceUrl)actBar.append(link('사진 출처 ↗',a.photoSourceUrl,'mini-link'));
      if(a.officialUrl)actBar.append(link('공식 ↗',a.officialUrl,'mini-link'));
      if(isCustom&&!viewer){
        actBar.append(btn('삭제','mini-link danger',()=>{
          if(!confirm(`"${a.name}" 메모를 삭제할까요?`))return;
          mutate(key,null);
        }));
      }
      card.append(actBar);

      // Detailed tracking controls only when targeted or completed (keeps catalog crisp!)
      if(!data.closed&&(data.target||data.done)){
        const ctrls=el('div','disney-ctrls');
        const checks=el('div','disney-checks');
        const doneLbl=el('label','rec-check');
        const doneCb=el('input');doneCb.type='checkbox';doneCb.checked=data.done;doneCb.disabled=!!viewer;
        doneCb.onchange=()=>mutate(key,{done:doneCb.checked});
        doneLbl.append(doneCb,'탑승 완료');
        checks.append(doneLbl);

        const priSel=el('select');priSel.disabled=!!viewer;
        for(const [v,lbl] of Object.entries(PRIORITY_LABELS))priSel.add(new Option('우선순위: '+lbl,v));
        priSel.value=String(data.priority);
        priSel.onchange=()=>mutate(key,{priority:Number(priSel.value)});

        const waitIn=el('input');waitIn.type='number';waitIn.min='0';waitIn.max='400';waitIn.inputMode='numeric';
        waitIn.placeholder='대기(분)';waitIn.disabled=!!viewer;
        waitIn.value=data.waitMin??'';
        waitIn.onchange=()=>mutate(key,{waitMin:waitIn.value===''?null:Math.max(0,Math.min(400,Math.round(Number(waitIn.value))))});

        const passSel=el('select');passSel.disabled=!!viewer;
        passSel.add(new Option('패스 없음',''));
        passSel.add(new Option('DPA(유료)','dpa'));
        passSel.add(new Option('기타 패스','pp'));
        passSel.value=data.passType||'';
        passSel.onchange=()=>mutate(key,{passType:passSel.value});

        const timeIn=el('input');timeIn.type='text';timeIn.maxLength=40;timeIn.placeholder='예) 11:20–12:20';timeIn.disabled=!!viewer;
        timeIn.value=data.passTime||'';
        timeIn.onchange=()=>mutate(key,{passTime:timeIn.value.trim()});

        ctrls.append(checks,priSel,waitIn,passSel,timeIn);
        card.append(ctrls);
      }
      listHost.append(card);
    }
  }
  renderList();

  // Verified closures summary + secondary manual custom memo
  const closureBox=el('details','disney-closures');
  closureBox.append(el('summary','',`2027.01.27 공식 운휴 안내 (어트랙션 ${closedRows.length}건 + 야간 쇼 1건)`));
  const ul=el('ul');
  for(const c of [...closedRows.map(r=>`${r.a.name} (${r.a.closedPeriod})`),'빌리브! 씨 오브 드림스 (2027.01.06–02.04)'])ul.append(el('li','',c));
  closureBox.append(ul);
  body.append(closureBox);

  if(!viewer){
    const addDet=el('details','disney-closures');
    addDet.append(el('summary','','＋ 목록 외 항목 직접 메모 (보조 기능)'));
    const addForm=el('form','disney-add-form');
    const nmIn=el('input');nmIn.required=true;nmIn.maxLength=80;nmIn.placeholder='항목 이름 (예: 그리팅 · 팝콘 스팟)';
    const jpIn=el('input');jpIn.maxLength=80;jpIn.placeholder='일본어명 (선택)';
    const noteIn=el('input');noteIn.maxLength=200;noteIn.placeholder='메모 (선택)';
    const priNew=el('select');
    for(const [v,lbl] of Object.entries(PRIORITY_LABELS))priNew.add(new Option('우선순위: '+lbl,v));
    priNew.value='3';
    const addBtn=el('button','button button-quiet','메모 추가');addBtn.type='submit';
    addForm.append(nmIn,jpIn,noteIn,priNew,addBtn);
    addForm.onsubmit=ev=>{
      ev.preventDefault();
      if(!nmIn.value.trim()){say('이름을 입력하세요.');return}
      const key='dsc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,5);
      dsUi.tab='target';
      mutate(key,{custom:true,name:nmIn.value.trim(),jp:jpIn.value.trim(),note:noteIn.value.trim(),priority:Number(priNew.value)||3,done:false,closed:false,waitMin:null,passType:'',passTime:'',target:true,removed:false});
      say('목록 외 메모를 추가했습니다.');
    };
    addDet.append(addForm);
    body.append(addDet);
  }

  const srcFooter=el('div','detail-source');
  srcFooter.append(
    link('공식 어트랙션 목록 ↗','https://www.tokyodisneyresort.jp/tds/attraction.html','source-link'),
    link('공식 운휴 정보 ↗','https://www.tokyodisneyresort.jp/tds/monthly/stop.html','source-link')
  );
  body.append(srcFooter);
}

/* --------------------------------------------------------------------------
   DAY 1: TOKYO JOYPOLIS DEDICATED BOARD (reuses DisneySea board components)
   -------------------------------------------------------------------------- */
const JP_FLOOR_NAME = Object.fromEntries(JOYPOLIS_FLOORS);
let jpUi={tab:'all',floor:'all',type:'all',q:''};

function readJoypolisEntry(tracker,attr){
  if(tracker[attr.id])return tracker[attr.id];
  return {
    priority:attr.defaultPriority??3,
    done:false,
    closed:!!attr.closed,
    waitMin:null,
    passType:'',
    passTime:'',
    target:!!attr.defaultTarget&&!attr.closed,
    removed:false
  };
}

export function openJoypolisDashboard(state,save,{viewer=false,sim=null}={}){
  const body=panel('도쿄 조이폴리스 보드');
  $('panel').classList.add('is-workspace-sheet');
  const tracker=state.joypolis||{};

  const nowStr=local();
  const isDay1Now=(sim&&sim.day===1)||(nowStr.slice(0,10)==='2027-01-25');
  const minute=sim&&sim.day===1?sim.minute:startMinutes(nowStr.slice(-5));

  const allRows=JOYPOLIS_ATTRACTIONS.map(a=>{
    const saved=readJoypolisEntry(tracker,a);
    return {
      key:a.id,a,
      data:{
        priority:saved.priority??(a.defaultPriority??3),
        done:!!saved.done,
        closed:!!a.closed,
        waitMin:saved.waitMin??null,
        passType:saved.passType||'',
        passTime:saved.passTime||'',
        target:a.closed?false:!!saved.target
      }
    };
  });

  const targetRows=allRows.filter(r=>!r.data.closed&&r.data.target);
  const doneRows=allRows.filter(r=>r.data.done);
  const closedRows=allRows.filter(r=>r.data.closed);
  const doneGoals=targetRows.filter(r=>r.data.done).length;
  const pct=targetRows.length?Math.round(doneGoals/targetRows.length*100):0;

  // V3: Deep Arcade Navy header for Joypolis
  const jpHero=el('div','v3-board-hero is-joypolis');
  const jpImg=el('img');jpImg.src='./media/bfee8f5e5f8c.webp';jpImg.alt='도쿄 조이폴리스';jpImg.loading='lazy';
  const jpBody=el('div','v3-board-hero-body');
  jpBody.append(el('span','','DAY 01 · ODAIBA INDOOR ARCADE'),el('strong','','도쿄 조이폴리스'),el('p','','14:40–18:30 (3시간 50분) · 패스포트 자유이용 · 1F/2F/3F 17개 어트랙션'));
  jpHero.append(jpImg,jpBody);
  body.append(jpHero);

  // Exit checkpoint for 18:30 departure -> 19:30 Uotami Nippori (1st round)
  const alertBox=el('div','disney-alert'+(isDay1Now&&minute>=18*60+20?' is-urgent':''));
  if(isDay1Now&&minute>=18*60+30){
    alertBox.append(el('strong','','⚠ 지금 즉시 닛포리로 이동하세요'),el('p','','19:30 우오타미 닛포리점(1차) 입점 여유를 위해 오다이바카이힌코엔역 유리카모메를 바로 탑승하세요.'));
  }else if(isDay1Now&&minute>=18*60+10){
    alertBox.append(el('strong','','18:30 퇴장 준비 알림'),el('p','','19:30 우오타미 닛포리점(1차) 이동(약 50분, IC 534엔)을 위해 소지품을 정리하고 퇴장하세요.'));
  }else{
    alertBox.append(
      el('strong','','퇴장 · 저녁 이동 체크포인트'),
      el('p','','14:40 입장 → 18:25 퇴장 준비 → 18:30 출발(IC 534엔, 약 50분) → 19:30 우오타미 닛포리점(1차)')
    );
  }
  body.append(alertBox);

  const summary=el('div','disney-summary');
  const progHead=el('div','disney-prog-head');
  progHead.append(el('strong','',`나의 목표 달성 ${doneGoals} / ${targetRows.length} (${pct}%)`),link('공식 캘린더 ↗',JOYPOLIS_OFFICIAL_CALENDAR,'button button-primary'));
  const bar=el('div','progress-track');
  const fill=el('div','progress-fill');fill.style.width=pct+'%';bar.append(fill);
  summary.append(progHead,bar,el('small','dialog-desc','2027.01.25 기준 장기 운휴 공지 없음(당일 점검 가능). 예상 대기시간은 현장에서 직접 기록하세요.'));
  body.append(summary);

  const rerender=()=>openJoypolisDashboard(state,save,{viewer,sim});
  const mutate=(key,patch)=>{
    if(viewer)return;
    const next=structuredClone(state);
    if(!next.joypolis)next.joypolis={};
    const row=allRows.find(r=>r.key===key);
    const prev=row?.data||{priority:3,done:false,closed:false,waitMin:null,passType:'',passTime:'',target:true};
    next.joypolis[key]={...prev,...patch};
    save(next);
    openJoypolisDashboard(next,save,{viewer,sim});
  };

  // Tabs
  const tabBar=el('div','ds-tabs');
  for(const [k,lbl] of [
    ['all',`전체 ${allRows.length}`],
    ['target',`목표 ${targetRows.length}`],
    ['done',`완료 ${doneRows.length}`],
    ['closed',`운휴 ${closedRows.length}`]
  ]){
    tabBar.append(btn(lbl,'filter'+(jpUi.tab===k?' active':''),()=>{jpUi.tab=k;rerender()}));
  }
  body.append(tabBar);

  // Search + Floor (1F/2F/3F) & Type filter
  const filterWrap=el('div','ds-filters');
  const qIn=el('input','ds-search');
  qIn.type='search';qIn.placeholder='한국어 · 일본어 어트랙션 검색';qIn.value=jpUi.q;
  qIn.setAttribute('aria-label','조이폴리스 어트랙션 검색');
  qIn.oninput=()=>{jpUi.q=qIn.value;renderList()};

  const selRow=el('div','ds-select-row');
  const floorSel=el('select');
  floorSel.add(new Option('전체 층 (1F·2F·3F)','all'));
  for(const [fk,fl] of JOYPOLIS_FLOORS)floorSel.add(new Option(fl,fk));
  floorSel.value=jpUi.floor;
  floorSel.onchange=()=>{jpUi.floor=floorSel.value;renderList()};

  const typeSel=el('select');
  typeSel.add(new Option('전체 유형','all'));
  for(const t of JOYPOLIS_TYPES)typeSel.add(new Option(t,t));
  typeSel.value=jpUi.type;
  typeSel.onchange=()=>{jpUi.type=typeSel.value;renderList()};

  selRow.append(floorSel,typeSel);
  filterWrap.append(qIn,selRow);
  body.append(filterWrap);

  const listHost=el('div','disney-list');
  body.append(listHost);

  function renderList(){
    listHost.replaceChildren();
    const q=jpUi.q.trim().toLowerCase();
    let shown=jpUi.tab==='target'?targetRows:jpUi.tab==='done'?doneRows:jpUi.tab==='closed'?closedRows:allRows;
    if(jpUi.floor!=='all')shown=shown.filter(r=>r.a.floor===jpUi.floor);
    if(jpUi.type!=='all')shown=shown.filter(r=>r.a.type===jpUi.type);
    if(q)shown=shown.filter(r=>(r.a.name+' '+r.a.jp+' '+r.a.floor).toLowerCase().includes(q));

    shown=[...shown].sort((x,y)=>{
      if(jpUi.tab==='target')return x.data.priority-y.data.priority;
      return (Number(y.data.target)-Number(x.data.target))||(x.data.priority-y.data.priority);
    });

    if(!shown.length){
      listHost.append(el('div','empty',jpUi.tab==='closed'?'현재 확인된 장기 운휴 어트랙션이 없습니다.':jpUi.tab==='target'?'아직 선택한 탑승 목표가 없습니다.':'조건에 맞는 어트랙션이 없습니다.'));
      return;
    }

    for(const {key,a,data} of shown){
      const card=el('article','disney-card'+(data.done?' is-done':'')+(data.target?' is-targeted':''));
      const top=el('div','disney-card-top');
      if(a.photoUrl){
        const img=el('img','disney-thumb');
        img.src=thumbUrl(a.photoUrl,250);img.alt=a.name;img.loading='lazy';img.decoding='async';
        attachSkeleton(img,a.photoUrl);
        img.tabIndex=0;img.setAttribute('role','button');
        const zoom=()=>openLightbox([{url:a.photoUrl,caption:`${a.name} (${a.floor})`,source:a.photoSource,sourceUrl:a.photoSourceUrl,kind:'attraction'}]);
        img.onclick=zoom;img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom()}};
        top.append(img);
      }

      const info=el('div','disney-info');
      const titleRow=el('div','disney-titlerow');
      if(data.target)titleRow.append(el('span','attr-order',PRIORITY_LABELS[data.priority]||'여유'));
      titleRow.append(el('strong','',a.name));
      info.append(titleRow);
      if(a.jp)info.append(el('div','attr-jp',a.jp));
      if(a.desc)info.append(el('p','attr-desc',a.desc));

      const chips=el('div','ds-chips');
      chips.append(el('span','ds-chip',JP_FLOOR_NAME[a.floor]||a.floor));
      chips.append(el('span','ds-chip',a.type));
      chips.append(el('span','ds-chip','스릴 '+a.thrill));
      if(a.duration)chips.append(el('span','ds-chip',a.duration));
      if(a.height)chips.append(el('span','ds-chip',a.height));
      chips.append(el('span','ds-chip '+(a.passport?'ok':'accent'),a.passport?'패스포트 가능':'별도 유료'));
      info.append(chips);
      if(a.caution)info.append(el('div','ds-closed-msg',a.caution));
      top.append(info);
      card.append(top);

      const actBar=el('div','ds-card-actions');
      if(!viewer){
        actBar.append(btn(data.target?'✓ 목표 등록됨':'＋ 목표 추가','button '+(data.target?'button-done':'button-primary'),()=>mutate(key,{target:!data.target})));
      }
      actBar.append(link('공식 ↗',a.officialUrl,'mini-link'));
      card.append(actBar);

      if(data.target||data.done){
        const ctrls=el('div','disney-ctrls');
        const checks=el('div','disney-checks');
        const doneLbl=el('label','rec-check');
        const doneCb=el('input');doneCb.type='checkbox';doneCb.checked=data.done;doneCb.disabled=!!viewer;
        doneCb.onchange=()=>mutate(key,{done:doneCb.checked});
        doneLbl.append(doneCb,'탑승 완료');
        checks.append(doneLbl);

        const priSel=el('select');priSel.disabled=!!viewer;
        for(const [v,lbl] of Object.entries(PRIORITY_LABELS))priSel.add(new Option('우선순위: '+lbl,v));
        priSel.value=String(data.priority);
        priSel.onchange=()=>mutate(key,{priority:Number(priSel.value)});

        const waitIn=el('input');waitIn.type='number';waitIn.min='0';waitIn.max='300';waitIn.inputMode='numeric';
        waitIn.placeholder='대기(분)';waitIn.disabled=!!viewer;
        waitIn.value=data.waitMin??'';
        waitIn.onchange=()=>mutate(key,{waitMin:waitIn.value===''?null:Math.max(0,Math.min(300,Math.round(Number(waitIn.value))))});

        ctrls.append(checks,priSel,waitIn);
        card.append(ctrls);
        // F36: Time-fit evaluation vs 18:30 Joypolis departure (missing wait NEVER coerced to 0!)
        const rideMatch=String(a.duration||'').match(/(\d+)/);
        const rideMin=rideMatch?Number(rideMatch[1]):null;
        const remainMin=isDay1Now?(18*60+30-minute):null;
        const fit=evaluateAttractionFit(remainMin,{walkMin:5,waitMin:data.waitMin,rideMin,bufferMin:10});
        const fitLabel=isDay1Now?fit.label:(data.waitMin===null?'대기 입력 시 시간 판단 (기준: 18:30 퇴장)':'체험·당일 시각 기준 판단');
        card.append(el('span','v2-fit-badge '+(isDay1Now?fit.status:'missing'),fitLabel));
      }
      listHost.append(card);
    }
  }
  renderList();

  const srcFooter=el('div','detail-source');
  srcFooter.append(
    link('공식 어트랙션 안내 ↗','https://tokyo-joypolis.com/attraction/','source-link'),
    link('공식 캘린더 · 운휴 안내 ↗',JOYPOLIS_OFFICIAL_CALENDAR,'source-link')
  );
  body.append(srcFooter);
}

/* --------------------------------------------------------------------------
   FEATURE #6: TRANSIT PASS VALIDITY & EXTRA FARE MANAGER
   -------------------------------------------------------------------------- */
function fmtRemaining(min){
  if(min===null)return '미사용';
  if(min<=0)return '만료됨';
  const h=Math.floor(min/60),m=min%60;
  return `${h}시간 ${m}분 남음`;
}

function fmtJstDateTime(ms){
  const s=local(ms);
  return s.slice(5,10).replace('-','.')+' '+s.slice(11,16);
}

export function openPassPanel(state,save,{viewer=false,simMs=null}={}){
  const body=panel('교통패스 유효시간 관리');
  const nowMs=simMs??Date.now();
  const passes=Array.isArray(state.passes)&&state.passes.length?state.passes:DEFAULT_PASSES();

  body.append(p('도쿄 지하철 24시간권(Tokyo Subway Ticket)은 첫 개찰구 투입 시각부터 정확히 24시간 유효합니다. 도쿄메트로·도에이 지하철만 적용되며 JR·유리카모메·디즈니 리조트라인·스카이라이너는 별도 결제입니다.'));

  const updatePasses=fn=>{
    if(viewer)return;
    const next=structuredClone(state);
    next.passes=Array.isArray(next.passes)&&next.passes.length?next.passes:DEFAULT_PASSES();
    fn(next.passes);
    save(next);
    openPassPanel(next,save,{viewer,simMs});
  };

  const passWrap=el('div','pass-list');
  passes.forEach((ps,idx)=>{
    const w=passWindow(ps,nowMs);
    const card=el('article','pass-card status-'+w.status);
    const top=el('div','pass-top');
    top.append(el('strong','',ps.name),el('span','pass-pill '+w.status,w.status==='expiring'?'만료 임박 · '+fmtRemaining(w.remainingMin):fmtRemaining(w.remainingMin)));
    card.append(top);
    if(ps.note)card.append(el('small','pass-note',ps.note));
    if(w.endMs){
      card.append(el('div','pass-times',`개시 ${fmtJstDateTime(w.startMs)} → 만료 ${fmtJstDateTime(w.endMs)} (JST 기준)`));
    }
    if(w.status==='expiring'){
      card.append(el('div','warn compact','⚠ 만료가 2시간 이내입니다. 이후 지하철 탑승 시 개별 IC 요금 또는 두 번째 24시간권 개시 여부를 확인하세요.'));
    }
    if(!viewer){
      const row=el('div','pass-input-row');
      const dt=el('input');dt.type='datetime-local';dt.value=ps.startedAt||'';
      dt.setAttribute('aria-label',ps.name+' 사용 시작 시각');
      dt.onchange=()=>updatePasses(arr=>{arr[idx].startedAt=dt.value.slice(0,16)});
      row.append(dt,btn('지금 개시','mini-link',()=>updatePasses(arr=>{arr[idx].startedAt=local(nowMs)})));
      if(ps.startedAt)row.append(btn('초기화','mini-link',()=>updatePasses(arr=>{arr[idx].startedAt=''})));
      if(idx>=2)row.append(btn('삭제','mini-link danger',()=>updatePasses(arr=>{arr.splice(idx,1)})));
      card.append(row);
    }
    passWrap.append(card);
  });
  body.append(passWrap);

  if(!viewer){
    const addRow=el('div','pass-add-row');
    const nameIn=el('input');nameIn.placeholder='기타 패스 이름 (예: 스카이라이너 왕복권)';nameIn.maxLength=80;
    const hrIn=el('input');hrIn.type='number';hrIn.min='1';hrIn.max='720';hrIn.value='24';hrIn.placeholder='시간';
    addRow.append(nameIn,hrIn,btn('＋ 추가','button button-quiet',()=>{
      if(!nameIn.value.trim()){say('패스 이름을 입력하세요.');return}
      updatePasses(arr=>arr.push(cleanPass({id:'pass-'+Date.now().toString(36),name:nameIn.value,kind:'other',hours:Number(hrIn.value)||24,startedAt:'',note:'별도 관리 패스'})));
    }));
    body.append(addRow);
  }

  // Coverage Audit across all transit items (strictly separates prepaid tickets vs on-site spend)
  const allItems=effectiveItems(state).filter(e=>e.category==='transport'||e.id==='d2-18');
  const activeSubways=passes.filter(p=>p.kind==='subway24'&&p.startedAt).map(p=>passWindow(p,nowMs));
  let extraSubwayYen=0,onSiteSeparateYen=0,prepaidYen=0;

  const togglePrepaid=id=>{
    if(viewer)return;
    const next=structuredClone(state);
    if(!next.prepaid)next.prepaid={};
    next.prepaid[id]=!isPrepaid(state,id);
    save(next);
    openPassPanel(next,save,{viewer,simMs});
  };

  const audit=el('section','guide-section pass-audit');
  audit.append(el('h3','guide-sec-title','이동 구간별 패스 적용 · 현장 추가 교통비'));
  const table=el('div','pass-audit-list');

  for(const e of allItems){
    const d=BASE_DETAILS[e.id]||{};
    const info=classifyTransitPass(d);
    if(info.type==='none')continue;
    const dayDate=TRIP.days[e.day-1].date;
    const startMin=startMinutes(e.time);
    const rideMs=Date.parse(dayDate+'T'+String(Math.floor(startMin/60)).padStart(2,'0')+':'+String(startMin%60).padStart(2,'0')+':00+09:00');
    let stateLabel='',stateCls='',canTogglePrepaid=false,segDetail='';
    const paidBefore=isPrepaid(state,e.id);
    const coveredByPass=activeSubways.some(w=>w.startMs<=rideMs&&rideMs<w.endMs);
    if(info.type==='subway24'){
      if(activeSubways.length===0){stateLabel='패스 개시 전 · 미확정';stateCls='neutral'}
      else if(coveredByPass){stateLabel='패스 적용 ✅';stateCls='ok'}
      else{stateLabel=`만료·미포함 (추가 약 ¥${info.fallbackYen||200})`;stateCls='warn';extraSubwayYen+=(info.fallbackYen||200)}
    }else if(info.type==='partial'){
      const br=mixedSegmentBreakdown(e.id,coveredByPass);
      if(br){
        segDetail=br.segs.map(s=>`${s.label} ¥${s.yen}${s.subway24?(coveredByPass?' (패스 차감)':' (미차감)'):' (별도)'}`).join(' · ');
        if(coveredByPass){
          onSiteSeparateYen+=br.nonSubwayYen;
          stateLabel=`메트로 ¥${br.deducted} 차감 · 현장 ¥${br.payableYen}`;
          stateCls='ok';
        }else{
          onSiteSeparateYen+=br.nonSubwayYen;
          extraSubwayYen+=br.subwayYen;
          stateLabel=`혼합 현장 ¥${br.payableYen} (패스 미적용)`;
          stateCls='warn';
        }
      }else{
        onSiteSeparateYen+=info.fallbackYen;
        stateLabel=`일부 별도 약 ¥${info.fallbackYen.toLocaleString('ko-KR')}`;
        stateCls='warn';
      }
    }else{
      canTogglePrepaid=true;
      if(paidBefore){
        prepaidYen+=info.fallbackYen;
        stateLabel=info.fallbackYen?`사전 구매 (현장 제외 · 약 ¥${info.fallbackYen.toLocaleString('ko-KR')})`:'사전 구매 (현장 제외)';
        stateCls='ok';
      }else{
        onSiteSeparateYen+=info.fallbackYen;
        const noteSuffix=e.id==='d1-06'?' · 로커 별도':'';
        stateLabel='현장 결제 '+(info.fallbackYen?`약 ¥${info.fallbackYen.toLocaleString('ko-KR')}`:'')+noteSuffix;
        stateCls='sep';
      }
    }
    const r=el('div','pass-audit-row');
    r.append(
      el('div','pass-audit-main',`DAY ${e.day} · ${e.time.split('–')[0]} ${e.title}`),
      el('small','pass-audit-sub',segDetail||(d.line||info.reason))
    );
    const rightCol=el('div','pass-audit-right');
    rightCol.append(el('span','pass-pill '+stateCls,stateLabel));
    if(canTogglePrepaid&&!viewer){
      rightCol.append(btn(paidBefore?'현장 결제로 변경':'사전 구매로 표시','pass-toggle-btn',()=>togglePrepaid(e.id)));
    }
    r.append(rightCol);
    table.append(r);
  }
  const onSiteTotal=extraSubwayYen+onSiteSeparateYen;
  const summaryBar=el('div','total compact-total');
  summaryBar.append(
    el('small','','현장 추가 교통비 예상 (1인 기준 · 미개시 패스 구간 및 사전 구매권 제외)'),
    el('h2','',`¥${onSiteTotal.toLocaleString('ko-KR')}`),
    el('p','',`현장 별도 노선(JR·유리카모메·리조트라인 등) 약 ¥${onSiteSeparateYen.toLocaleString('ko-KR')} / 지하철 패스 만료분 약 ¥${extraSubwayYen.toLocaleString('ko-KR')} · 사전 구매 제외분(스카이라이너 등) 약 ¥${prepaidYen.toLocaleString('ko-KR')}`)
  );
  audit.append(summaryBar,table);
  body.append(audit);
}

export function planBExpenseSummary(state){
  const rows=[];
  let delta=0;
  for(const e of current(state)){
    const entry=state.planB?.[e.id];
    if(!entry?.activeId)continue;
    const opt=entry.options?.find(x=>x.id===entry.activeId);
    if(!opt)continue;
    const origYen=parseYenEstimate(BASE_DETAILS[e.id]?.price||'');
    const altYen=opt.yenCost||0;
    const diff=altYen&&origYen?altYen-origYen:null;
    if(diff!==null)delta+=diff;
    rows.push({origTitle:e.title,altTitle:opt.title,origYen,altYen,diff,priceText:opt.price});
  }
  return {rows,delta};
}
