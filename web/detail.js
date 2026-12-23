import {$,element as el,btn,action,link,paths,mapUrl,copy,p,say,thumbUrl,attachSkeleton} from './ui.js';
import {TRIP,CATEGORIES} from './itinerary.js';
import {PHOTO_KINDS,DETAIL_FIELDS,detailKindFor,mergeDetail,isSafeMediaUrl,isHttpUrl,local,classifyTransitPass,effectiveItem} from './state.js';
import {BASE_DETAILS} from './details-data.js';
import {renderGallery,openLightbox,recommendedPhotoKinds,uploadMedia} from './gallery.js';
import {sampleImageAccent,CATEGORY_ACCENTS,parseMenuUnitYen,isMultiPersonSet,calcMenuOrder} from './v2.js';
import {renderPhrasesSection} from './phrases.js';
import {renderPlanBSection} from './features.js';

export const DETAIL_SCHEMAS = {
  food: [
    ['summary','매장 소개','textarea','예) 신바시역 인근 돈코츠 소유 라멘 전문점'],
    ['signature','대표 메뉴','textarea','예) 라멘, 아지타마 라멘, 츠케멘'],
    ['recommended','추천 조합','textarea','예) 기본 라멘(면 300g)'],
    ['price','예상 가격','input','예) 1,000~1,500엔대'],
    ['hours','영업시간','input','예) 11:00–23:00 (연중무휴)'],
    ['orderMethod','주문 방법','textarea','예) 입구 식권 자판기 구매(현금 권장)'],
    ['caution','주의사항','textarea','예) 피크 시간대 대기 주의']
  ],
  attraction: [
    ['summary','장소 소개','textarea','장소에 대한 간단한 소개'],
    ['highlights','주요 즐길 거리','textarea','핵심 볼거리·어트랙션·포토스팟'],
    ['routeOrder','추천 이용 순서','textarea','효율적인 동선 순서'],
    ['duration','소요시간','input','예) 약 1.5~2시간'],
    ['price','입장료','input','예) 성인 3,400엔 / 무료'],
    ['caution','이용 팁','textarea','복장·반입 제한·휴장 정보 등']
  ],
  transport: [
    ['fromStation','탑승역','input','예) 도쿄메트로 이리야역 (H19)'],
    ['toStation','하차역','input','예) 도쿄메트로 츠키지역 (H11)'],
    ['exitInfo','역 출구 번호 · 이동 방향','input','예) 승차 3·4번 출구 / 하차 1·2번 출구'],
    ['boardingSpot','탑승 위치 · 승강장','input','예) 1번 홈 나카메구로 방면 7호차 부근'],
    ['line','노선','input','예) 도쿄메트로 히비야선'],
    ['passInfo','교통패스 적용 여부','input','예) 지하철 24시간권 적용 가능'],
    ['transfer','환승 경로','textarea','예) 직통 또는 가스미가세키역 개찰구 내 환승'],
    ['price','요금','input','예) IC 209엔 / 승차권 210엔'],
    ['caution','이용 참고','textarea','출구·막차·로커 등 참고 사항']
  ],
  hotel: [
    ['summary','숙소 소개','textarea','위치·객실 유형 소개'],
    ['checkIn','체크인','input','예) 15:00부터 (비대면 스마트 체크인)'],
    ['checkOut','체크아웃','input','예) 10:00까지'],
    ['facilities','시설','textarea','예) 주방, 세탁기, 무료 Wi-Fi 등'],
    ['caution','이용 안내','textarea','최단 출구, 출입 코드, 주의사항']
  ]
};

const KIND_LABELS = {food:'식당 · 디저트',attraction:'관광 · 쇼핑',transport:'교통 · 이동',hotel:'숙소'};

export function getBaseDetail(id){
  return BASE_DETAILS[id] || {};
}

export function getDetail(state,item){
  return mergeDetail(getBaseDetail(item.id), state?.details?.[item.id], item.category);
}

export function detailSummary(state,item){
  const d=getDetail(state,item);
  const schema=DETAIL_SCHEMAS[d.kind]||DETAIL_SCHEMAS.attraction;
  const hasInfo=schema.some(([k])=>!!d[k])||(d.menus?.length>0)||(d.attractions?.length>0);
  const photos=d.photos||[];
  const attrPhoto=d.attractions?.find(a=>a.photoUrl);
  const coverPhoto=photos.find(x=>x.cover)||photos[0]||(attrPhoto?{url:attrPhoto.photoUrl}:null);
  return {
    hasInfo,
    photoCount:photos.length,
    coverPhoto,
    kind:d.kind,
    subline:d.kind==='transport'?[d.line,d.price].filter(Boolean).join(' · '):d.price||d.duration||''
  };
}

export function collectMediaUrls(detailsObj){
  const urls=new Set();
  if(!detailsObj)return urls;
  for(const d of Object.values(detailsObj)){
    if(Array.isArray(d?.photos)){
      for(const ph of d.photos)if(typeof ph?.url==='string'&&/^\/api\/media\/[a-f0-9-]{36}$/.test(ph.url))urls.add(ph.url);
    }
    if(Array.isArray(d?.attractions)){
      for(const a of d.attractions)if(typeof a?.photoUrl==='string'&&/^\/api\/media\/[a-f0-9-]{36}$/.test(a.photoUrl))urls.add(a.photoUrl);
    }
  }
  return urls;
}

// F35: Editorial menu list + display-only order calculator (never coerces unknown prices to 0!)
function renderEditorialMenus(menus,rate=830){
  const sec=el('section','guide-section');
  const head=el('div','menu-calc-head');
  head.append(el('h3','guide-sec-title','대표 메뉴 · 가격'));
  const calcNote=el('small','menu-calc-note',`표시용 계산기 · 외부 주문 실행 안 됨 (100엔=${rate}원)`);
  sec.append(head,calcNote);

  const qtys=menus.map(()=>0);
  const sumBar=el('div','v2-menu-sum');
  const refreshSum=()=>{
    const res=calcMenuOrder(menus,qtys,rate);
    if(!res.itemCount){sumBar.hidden=true;return;}
    sumBar.hidden=false;
    const krwTxt=res.krwTotal!==null?` (약 ${res.krwTotal.toLocaleString('ko-KR')}원)`:'';
    const unkTxt=res.unknownCount?` · 가격 확인 필요 ${res.unknownCount}건`:'';
    sumBar.replaceChildren(
      el('strong','',`표시용 합계 ${res.knownCount?`¥${res.yenTotal.toLocaleString('ko-KR')}`:'확인 필요'}${res.knownCount?krwTxt:''}`),
      el('small','',`선택 ${res.itemCount}건${unkTxt}`),
      btn('초기화','mini-link',()=>{qtys.fill(0);rowBtns.forEach(u=>u());refreshSum()})
    );
  };
  sumBar.hidden=true;
  const rowBtns=[];
  const list=el('div','editorial-menu-list');
  menus.forEach((m,i)=>{
    const row=el('div','editorial-menu-item'+(m.rec?' is-rec':''));
    const main=el('div','editorial-menu-main');
    const titleLine=el('div','editorial-menu-titleline');
    titleLine.append(el('strong','editorial-menu-ko',m.ko||m.jp||'메뉴'));
    if(m.rec)titleLine.append(el('span','rec-seal','추천'));
    if(isMultiPersonSet(m))titleLine.append(el('span','rec-seal','2인 기준'));
    main.append(titleLine);
    if(m.jp&&m.ko)main.append(el('div','editorial-menu-jp',m.jp));
    const unit=parseMenuUnitYen(m.price);
    if(unit!==null&&rate>0){
      main.append(el('div','menu-krw-sub',`약 ${Math.round(unit*rate/100).toLocaleString('ko-KR')}원`));
    }
    row.append(main);
    const right=el('div','v2-menu-right');
    if(m.price)right.append(el('div','editorial-menu-price',m.price));
    const qtyBox=el('div','v2-menu-qty');
    const valEl=el('span','v2-menu-qval','0');
    const syncRow=()=>{valEl.textContent=String(qtys[i]);row.classList.toggle('is-picked',qtys[i]>0)};
    rowBtns.push(syncRow);
    const minus=btn('−','mini-qty',()=>{if(qtys[i]>0){qtys[i]--;syncRow();refreshSum()}});
    minus.setAttribute('aria-label',`${m.ko||m.jp} 수량 줄이기`);
    const plus=btn('+','mini-qty',()=>{if(qtys[i]<20){qtys[i]++;syncRow();refreshSum()}});
    plus.setAttribute('aria-label',`${m.ko||m.jp} 수량 늘리기`);
    qtyBox.append(minus,valEl,plus);
    right.append(qtyBox);
    row.append(right);
    list.append(row);
  });
  sec.append(list,sumBar);
  return sec;
}

function parseRouteSteps(text){
  if(!text)return [];
  const numbered=text.split(/\s*(?:→|\n)\s*/).map(s=>s.replace(/^\d+\)\s*/,'').trim()).filter(Boolean);
  return numbered.length>1?numbered:[text];
}

function renderRouteOrder(routeOrder){
  const steps=parseRouteSteps(routeOrder);
  if(!steps.length)return null;
  const sec=el('section','guide-section');
  sec.append(el('h3','guide-sec-title','추천 관람 동선'));
  if(steps.length===1){
    sec.append(el('p','guide-prose',steps[0]));
    return sec;
  }
  const ol=el('ol','route-steps');
  steps.forEach((step,i)=>{
    const li=el('li','route-step');
    li.append(el('span','route-step-num',String(i+1).padStart(2,'0')),el('span','route-step-text',step));
    ol.append(li);
  });
  sec.append(ol);
  return sec;
}

function renderAttractionsSection(attractions){
  const sec=el('section','guide-section');
  sec.append(el('h3','guide-sec-title','주요 볼거리 · 이용 포인트'));
  const list=el('div','attr-list');
  const lightboxPhotos=attractions.filter(a=>a.photoUrl).map((a,i)=>({
    id:'att-'+i,
    url:a.photoUrl,
    kind:'attraction',
    caption:(a.order?`[${a.order}] `:'')+a.name+(a.jp?' ('+a.jp+')':''),
    source:a.photoSource||'',
    sourceUrl:a.photoSourceUrl||'',
    cover:false
  }));
  for(const a of attractions){
    const card=el('article','attr-card'+(a.photoUrl?' has-photo':''));
    if(a.photoUrl){
      const pIdx=lightboxPhotos.findIndex(p=>p.url===a.photoUrl);
      const thumbBtn=btn('','attr-photo-btn',()=>openLightbox(lightboxPhotos,Math.max(0,pIdx)));
      thumbBtn.setAttribute('aria-label',a.name+' 사진 확대');
      const img=el('img','attr-photo');
      img.src=thumbUrl(a.photoUrl,500);img.alt=a.name;img.loading='lazy';img.decoding='async';
      attachSkeleton(img,a.photoUrl);
      thumbBtn.append(img);
      card.append(thumbBtn);
    }
    const content=el('div','attr-content');
    const head=el('div','attr-head');
    if(a.order)head.append(el('span','attr-order',a.order));
    head.append(el('strong','attr-name',a.name));
    content.append(head);
    if(a.jp)content.append(el('div','attr-jp',a.jp));
    if(a.feature)content.append(el('p','attr-desc',a.feature));
    if(a.photoUrl&&(a.photoSource||a.photoSourceUrl)){
      const src=el('div','photo-source');
      src.append(el('span','','사진 출처 · '));
      if(a.photoSourceUrl)src.append(link(a.photoSource||a.photoSourceUrl,a.photoSourceUrl,'source-link'));
      else src.append(el('span','',a.photoSource));
      content.append(src);
    }
    card.append(content);
    list.append(card);
  }
  sec.append(list);
  return sec;
}

function renderFactsLedger(pairs){
  const valid=pairs.filter(([,v])=>!!v);
  if(!valid.length)return null;
  const dl=el('dl','facts-ledger');
  for(const [label,val] of valid){
    const row=el('div','facts-row');
    row.append(el('dt','',label),el('dd','',val));
    dl.append(row);
  }
  return dl;
}

function renderTransitDiagram(d){
  const sec=el('section','guide-section');
  if(d.passInfo||d.price){
    const passOk=d.passInfo&&d.passInfo.includes('적용 가능');
    const bar=el('div','transit-pass-bar'+(passOk?' is-ok':''));
    bar.append(el('span','transit-pass-text',d.passInfo||'일반 운임 구간'));
    if(d.price)bar.append(el('strong','transit-fare',d.price));
    sec.append(bar);
  }
  const rail=el('div','transit-diagram');
  if(d.fromStation||d.boardingSpot){
    const stop1=el('div','transit-node start');
    stop1.append(el('span','transit-dot'),el('div','transit-kicker','탑승'+(d.line?' · '+d.line:'')));
    if(d.fromStation)stop1.append(el('strong','transit-station',d.fromStation));
    if(d.boardingSpot)stop1.append(el('p','transit-meta',d.boardingSpot));
    rail.append(stop1);
  }
  if(d.transfer){
    const mid=el('div','transit-leg');
    mid.append(el('p','',d.transfer));
    rail.append(mid);
  }
  if(d.toStation||d.exitInfo){
    const stop2=el('div','transit-node end');
    stop2.append(el('span','transit-dot accent'),el('div','transit-kicker','하차 · 출구 안내'));
    if(d.toStation)stop2.append(el('strong','transit-station',d.toStation));
    if(d.exitInfo)stop2.append(el('p','transit-exit',d.exitInfo));
    rail.append(stop2);
  }
  sec.append(rail);
  return sec;
}

let savedScrollY = null;

export function openDetailSheet(item,stateOrGetter,{viewer=false,canEdit=false,onEdit=null,onToggleDone=null,onSave=null,onOpenVault=null,onOpenDisney=null,onOpenJoypolis=null,onOpenShopping=null,onOpenPasses=null}={}){
  const dlg=$('detailDialog');
  if(!dlg)return;
  if(!dlg.open)savedScrollY=window.scrollY;
  const getState=typeof stateOrGetter==='function'?stateOrGetter:()=>stateOrGetter;
  const state=getState();
  const baseItem=item._original||item;
  const d=getDetail(state,baseItem);
  const dayInfo=TRIP.days[item.day-1];
  const catLabel=CATEGORIES.find(c=>c[0]===item.category)?.[1]||item.category;

  const toast=$('toast');if(toast&&dlg.contains(toast))document.body.append(toast);
  dlg.replaceChildren();
  const sheet=el('div','detail-sheet');

  const handle=el('div','sheet-handle');
  handle.setAttribute('aria-hidden','true');
  handle.append(el('span','sheet-grip'));
  sheet.append(handle);

  // F23: 3-Snap Bottom Sheet controls (mobile)
  let currentSnap='full';
  const applySnap=s=>{
    currentSnap=s;
    dlg.classList.remove('snap-peek','snap-half','snap-full');
    dlg.classList.add('snap-'+s);
    snapBar.querySelectorAll('.sheet-snap-btn').forEach(b=>b.classList.toggle('active',b.dataset.snap===s));
  };
  const snapBar=el('div','sheet-snap-bar');
  snapBar.setAttribute('role','group');
  snapBar.setAttribute('aria-label','시트 높이 조절');
  for(const [k,lbl] of [['peek','요약'],['half','중간'],['full','전체']]){
    const sb=btn(lbl,'sheet-snap-btn'+(k==='full'?' active':''),()=>applySnap(k));
    sb.dataset.snap=k;
    snapBar.append(sb);
  }
  sheet.append(snapBar);
  dlg.classList.remove('snap-peek','snap-half','snap-full');
  dlg.classList.add('snap-full');

  // Top bar with subtle context + circular 44px close button
  const topBar=el('div','guide-topbar');
  const eyebrow=el('div','guide-eyebrow');
  eyebrow.append(el('span','guide-day','DAY '+item.day+' · '+(dayInfo?dayInfo.label:'')));
  eyebrow.append(el('span','guide-sep','·'),el('span','guide-time',item.time),el('span','guide-sep','·'),el('span','',catLabel));
  const closeBtn=btn('✕','close-button',()=>dlg.close());
  closeBtn.setAttribute('aria-label','상세 가이드 닫기');
  topBar.append(eyebrow,closeBtn);
  sheet.append(topBar);

  const body=el('div','detail-body');

  // 1. Hero photo gallery at top of guide (for non-transport or if photos exist)
  const hasPhotos=d.photos&&d.photos.length>0;
  if((hasPhotos&&d.kind!=='transport')||canEdit){
    const galleryHost=el('div','gallery-root guide-hero-gallery');
    renderGallery(galleryHost,d.photos,{
      canEdit,
      onEditPhotos:canEdit&&onEdit?()=>{dlg.close();onEdit(item,'photos')}:null
    });
    if(galleryHost.children.length)body.append(galleryHost);
  }

  // 2. Editorial Place Header (F19 subtle dominant color accent)
  const mast=el('header','guide-masthead');
  mast.style.setProperty('--place-accent',CATEGORY_ACCENTS[item.category]||'#6B6A65');
  const heroImg=body.querySelector('.guide-hero-gallery img');
  if(heroImg){
    const applyAccent=()=>{
      const col=sampleImageAccent(heroImg.currentSrc||heroImg.src,heroImg,item.category);
      if(col)mast.style.setProperty('--place-accent',col);
    };
    if(heroImg.complete&&heroImg.naturalWidth)applyAccent();
    else heroImg.addEventListener('load',applyAccent,{once:true});
  }
  if(item.status&&item.status!=='계획'){
    const cls=['예약 완료','구매 완료'].includes(item.status)?'confirmed':['예약 전','예매 전','예약 미확인'].includes(item.status)?'pending':'visit';
    mast.append(el('div','guide-status '+cls,item.status));
  }
  mast.append(el('h2','detail-title',item.title));
  if(item.map&&item.map!==item.title){
    mast.append(el('div','guide-jp-sub',item.map));
  }
  if(d.summary){
    mast.append(el('p','guide-lead',d.summary));
  }

  // Primary Action Row (44px+ comfortable touch targets, no clutter)
  const actRow=el('div','guide-actions');
  if(item.map){
    actRow.append(
      btn('길찾기','button button-primary',()=>paths(item)),
      link('지도 ↗',mapUrl(item.map),'button button-quiet'),
      btn('주소 복사','button button-quiet',()=>copy(item.map))
    );
  }
  if(item.link){
    actRow.append(link(['예약 전','예매 전','예약 미확인'].includes(item.status)?'예약 사이트 ↗':'공식 정보 ↗',item.link,'button button-quiet'));
  }
  if(!viewer&&onToggleDone){
    const done=!!state.done?.[baseItem.id];
    actRow.append(btn(done?'✓ 완료됨':'완료 표시','button '+(done?'button-done':'button-quiet'),()=>{
      onToggleDone(baseItem);
      openDetailSheet(item,getState,{viewer,canEdit,onEdit,onToggleDone,onSave,onOpenVault,onOpenDisney,onOpenJoypolis,onOpenShopping,onOpenPasses});
    }));
  }
  if(onOpenVault){
    actRow.append(btn('티켓 · 증빙','button button-quiet',()=>{dlg.close();onOpenVault(baseItem.id)}));
  }
  if(baseItem.id==='d3-06'&&onOpenDisney){
    actRow.append(btn('디즈니씨 보드','button button-primary',()=>{dlg.close();onOpenDisney()}));
  }
  if(baseItem.id==='d1-09'&&onOpenJoypolis){
    actRow.append(btn('조이폴리스 보드','button button-primary',()=>{dlg.close();onOpenJoypolis()}));
  }
  if(baseItem.id==='d2-17'&&onOpenShopping){
    actRow.append(btn('쇼핑 리스트 보기','button button-primary',()=>{dlg.close();onOpenShopping()}));
  }
  if(baseItem.id==='d1-06'){
    actRow.append(
      link('로커 위치(JP) ↗','https://multiecube.com/location/725/','button button-quiet'),
      link('로커 위치(EN) ↗','https://multiecube.com/en/location/1015/','button button-quiet')
    );
  }
  if(d.kind==='transport'&&onOpenPasses){
    actRow.append(btn('교통패스 관리','button button-quiet',()=>{dlg.close();onOpenPasses()}));
  }
  if(canEdit&&onEdit){
    actRow.append(
      btn('상세 수정','button button-quiet edit-accent',()=>{dlg.close();onEdit(baseItem,'detail')}),
      btn('사진 관리','button button-quiet edit-accent',()=>{dlg.close();onEdit(baseItem,'photos')})
    );
  }
  mast.append(actRow);
  body.append(mast);

  // Personal schedule memo (shown only if distinct from summary/caution so zero duplication)
  if(item.note&&(!d.summary||!d.summary.includes(item.note.trim()))){
    const memo=el('div','guide-memo');
    memo.append(el('span','guide-memo-label','여행 메모'),el('p','',item.note));
    body.append(memo);
  }

  // 3. Type-Specific Editorial Content
  if(d.kind==='food'){
    const ledger=renderFactsLedger([
      ['영업시간',d.hours],
      ['예상 가격',d.price],
      ['추천 조합',d.recommended],
      ['대표 구성',!d.menus?.length?d.signature:''],
      ['주문 방법',d.orderMethod]
    ]);
    if(ledger)body.append(ledger);
    if(d.menus?.length)body.append(renderEditorialMenus(d.menus,state?.rate||830));
    if(d.caution){
      const warn=el('div','guide-callout');
      warn.append(el('strong','','이용 참고 · 주의사항'),el('p','',d.caution));
      body.append(warn);
    }
  }else if(d.kind==='attraction'){
    const ledger=renderFactsLedger([
      ['소요시간',d.duration],
      ['입장료',d.price],
      ['핵심 포인트',!d.attractions?.length?d.highlights:'']
    ]);
    if(ledger)body.append(ledger);
    const routeSec=renderRouteOrder(d.routeOrder);
    if(routeSec)body.append(routeSec);
    if(d.attractions?.length)body.append(renderAttractionsSection(d.attractions));
    if(d.caution){
      const warn=el('div','guide-callout');
      warn.append(el('strong','','방문 전 꼭 확인하세요'),el('p','',d.caution));
      body.append(warn);
    }
  }else if(d.kind==='transport'){
    body.append(renderTransitDiagram(d));
    if(hasPhotos){
      const stSec=el('section','guide-section');
      stSec.append(el('h3','guide-sec-title','역 출입구 · 승강장 사진'));
      const galleryHost=el('div','gallery-root');
      renderGallery(galleryHost,d.photos,{canEdit});
      stSec.append(galleryHost);
      body.append(stSec);
    }
    if(d.caution){
      const warn=el('div','guide-callout');
      warn.append(el('strong','','승차 · 환승 팁'),el('p','',d.caution));
      body.append(warn);
    }
  }else if(d.kind==='hotel'){
    if(d.checkIn||d.checkOut){
      const checkGrid=el('div','hotel-check-grid');
      if(d.checkIn){
        const c1=el('div','hotel-check-box');
        c1.append(el('span','','체크인'),el('strong','',d.checkIn));
        checkGrid.append(c1);
      }
      if(d.checkOut){
        const c2=el('div','hotel-check-box');
        c2.append(el('span','','체크아웃'),el('strong','',d.checkOut));
        checkGrid.append(c2);
      }
      body.append(checkGrid);
    }
    const ledger=renderFactsLedger([['구비 시설',d.facilities]]);
    if(ledger)body.append(ledger);
    if(d.caution){
      const warn=el('div','guide-callout');
      warn.append(el('strong','','출입 및 최단 역 안내'),el('p','',d.caution));
      body.append(warn);
    }
  }

  // V4.1: Separate station/access reference photos from hotel room & food galleries
  if(d.accessPhotos?.length){
    const accSec=el('section','guide-section access-photos-sec');
    accSec.append(el('h3','guide-sec-title','주변 역 · 교통 접근 안내'));
    const grid=el('div','access-photo-grid');
    d.accessPhotos.forEach((ap,idx)=>{
      const card=el('figure','access-photo-card');
      const imgBtn=el('button','access-photo-btn');
      imgBtn.type='button';
      imgBtn.setAttribute('aria-label',ap.caption||'접근 안내 사진 확대');
      const img=el('img');
      img.src=thumbUrl(ap.url);
      img.alt=ap.caption||'주변 역 접근 안내';
      img.loading='lazy';
      img.decoding='async';
      imgBtn.append(img);
      imgBtn.onclick=()=>openLightbox(d.accessPhotos,idx);
      const cap=el('figcaption','access-photo-cap');
      cap.append(el('span','',ap.caption||'주변 역 출입구'));
      if(ap.sourceUrl||ap.source){
        const meta=el('small','access-photo-src');
        if(ap.sourceUrl)meta.append(link(ap.source||'출처',ap.sourceUrl,'source-link'));
        else meta.append(ap.source);
        cap.append(meta);
      }
      card.append(imgBtn,cap);
      grid.append(card);
    });
    accSec.append(grid);
    body.append(accSec);
  }

  // Empty fallback for brand-new user-added items with zero details yet
  const schema=DETAIL_SCHEMAS[d.kind]||DETAIL_SCHEMAS.attraction;
  if(!schema.some(([k])=>!!d[k])&&!d.menus?.length&&!d.attractions?.length&&!item.note){
    const emptyNote=el('div','detail-empty');
    emptyNote.append(p('아직 작성된 상세 가이드가 없습니다.'));
    if(canEdit&&onEdit)emptyNote.append(action('상세 정보 작성',()=>{dlg.close();onEdit(item,'detail')},true));
    body.append(emptyNote);
  }

  // 3b. Plan B (Alternative Schedule Options)
  if(onSave){
    const reopen=()=>openDetailSheet(effectiveItem(baseItem,getState().planB),getState,{viewer,canEdit,onEdit,onToggleDone,onSave,onOpenVault,onOpenDisney,onOpenJoypolis,onOpenShopping,onOpenPasses});
    body.append(renderPlanBSection(item,d,state,onSave,{viewer,onReopen:reopen}));
  }

  // 3c. Situational Japanese Phrasebook (with real menu order sentences for restaurants)
  const phraseSec=renderPhrasesSection(item,d);
  if(phraseSec)body.append(phraseSec);

  // 4. Exact Source URL & Verified Date Footer
  if(d.sourceLabel||d.sourceUrl||d.verifiedAt){
    const srcSec=el('footer','detail-source');
    if(d.sourceLabel||d.sourceUrl){
      const left=el('span','detail-source-item');
      left.append('출처 · ');
      if(d.sourceUrl)left.append(link(d.sourceLabel||d.sourceUrl,d.sourceUrl,'source-link'));
      else left.append(d.sourceLabel);
      srcSec.append(left);
    }
    if(d.verifiedAt){
      srcSec.append(el('span','detail-verified','최종 확인 '+d.verifiedAt.replaceAll('-','.')));
    }
    body.append(srcSec);
  }

  sheet.append(body);
  dlg.append(sheet);

  dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()};
  dlg.onclose=()=>{
    if(savedScrollY!==null){
      const y=savedScrollY;savedScrollY=null;
      requestAnimationFrame(()=>window.scrollTo({top:y,behavior:'instant'}));
    }
  };

  // F24: Safe pull-down-to-close only when body scrolled to top & lightbox closed
  let dragY=null;
  const startDrag=ev=>{
    if(window.innerWidth>768||ev.target.closest('button,a')||$('lightboxDialog')?.open||body.scrollTop>2)return;
    dragY=ev.touches[0].clientY;
    sheet.style.transition='none';
  };
  const moveDrag=ev=>{
    if(dragY===null)return;
    const dy=ev.touches[0].clientY-dragY;
    if(dy<0)return;
    sheet.style.transform=`translateY(${dy}px)`;
  };
  const endDrag=ev=>{
    if(dragY===null)return;
    const dy=ev.changedTouches[0].clientY-dragY;
    dragY=null;
    sheet.style.transition='';
    if(dy>90){sheet.style.transform='';dlg.close()}
    else if(dy>40&&currentSnap==='full'){sheet.style.transform='';applySnap('half')}
    else if(dy>40&&currentSnap==='half'){sheet.style.transform='';applySnap('peek')}
    else sheet.style.transform='';
  };
  handle.ontouchstart=topBar.ontouchstart=startDrag;
  handle.ontouchmove=topBar.ontouchmove=moveDrag;
  handle.ontouchend=topBar.ontouchend=endDrag;

  if(!dlg.open)dlg.showModal();
  body.scrollTop=0;
}

export function createDetailEditor({tabsEl,detailEl,photosEl,categorySelect,initialTab='basic',initialDetail,initialCategory}){
  let activeTab=initialTab;
  let draft=structuredClone(initialDetail||{kind:detailKindFor(initialCategory),photos:[],menus:[],attractions:[]});
  if(!Array.isArray(draft.photos))draft.photos=[];
  if(!Array.isArray(draft.menus))draft.menus=[];
  if(!Array.isArray(draft.attractions))draft.attractions=[];
  let uploading=false;
  let authState=null;

  const basicPane=$('itemBasicPane');
  const panels={basic:basicPane,detail:detailEl,photos:photosEl};

  function checkServerAuth(){
    if(authState!==null)return;
    authState='checking';
    fetch('/api/auth',{cache:'no-store'}).then(r=>r.ok?r.json():{owner:false}).then(res=>{
      authState=res.owner?'ok':'none';
      if(activeTab==='photos')renderPhotosEditor();
    }).catch(()=>{authState='offline'});
  }

  function setTab(name){
    activeTab=name;
    for(const [k,node] of Object.entries(panels))if(node)node.hidden=k!==name;
    for(const b of tabsEl.querySelectorAll('button'))b.classList.toggle('active',b.dataset.tab===name);
    if(name==='photos')checkServerAuth();
  }

  function renderTabs(){
    tabsEl.replaceChildren();
    const defs=[['basic','기본 정보'],['detail','상세 정보'],['photos','사진 갤러리 ('+draft.photos.length+')']];
    for(const [k,label] of defs){
      const b=btn(label,'filter'+(activeTab===k?' active':''),()=>setTab(k));
      b.dataset.tab=k;
      tabsEl.append(b);
    }
  }

  function renderMenusEditor(host){
    const box=el('div','sub-editor-box');
    box.append(el('strong','','메뉴 · 가격 목록 편집'));
    draft.menus.forEach((m,i)=>{
      const row=el('div','menu-table-edit-row');
      const jp=el('input');jp.placeholder='일본어 명칭';jp.maxLength=120;jp.value=m.jp||'';jp.oninput=()=>{m.jp=jp.value};
      const ko=el('input');ko.placeholder='한국어 메뉴명';jp.maxLength=120;ko.maxLength=160;ko.value=m.ko||'';ko.oninput=()=>{m.ko=ko.value};
      const pr=el('input');pr.placeholder='가격 (예: ¥950)';pr.maxLength=80;pr.value=m.price||'';pr.oninput=()=>{m.price=pr.value};
      const recLbl=el('label','rec-check');
      const recIn=el('input');recIn.type='checkbox';recIn.checked=!!m.rec;recIn.onchange=()=>{m.rec=recIn.checked};
      recLbl.append(recIn,'추천');
      const rm=btn('×','mini-link danger',()=>{draft.menus.splice(i,1);renderDetailFields()});
      rm.setAttribute('aria-label','메뉴 삭제');
      row.append(jp,ko,pr,recLbl,rm);
      box.append(row);
    });
    box.append(btn('＋ 메뉴 추가','mini-link',()=>{draft.menus.push({jp:'',ko:'',price:'',rec:false});renderDetailFields()}));
    host.append(box);
  }

  function renderAttractionsEditor(host){
    const box=el('div','sub-editor-box');
    box.append(el('strong','','주요 볼거리 · 어트랙션 편집'));
    draft.attractions.forEach((a,i)=>{
      const card=el('div','attr-edit-card');
      const topRow=el('div','attr-edit-top');
      const ord=el('input');ord.placeholder='순서 (예: 1순위)';ord.maxLength=40;ord.value=a.order||'';ord.oninput=()=>{a.order=ord.value};
      const nm=el('input');nm.placeholder='이름';nm.maxLength=120;nm.value=a.name||'';nm.oninput=()=>{a.name=nm.value};
      const jp=el('input');jp.placeholder='일본어/영문명 (선택)';jp.maxLength=120;jp.value=a.jp||'';jp.oninput=()=>{a.jp=jp.value};
      const rm=btn('삭제','mini-link danger',()=>{draft.attractions.splice(i,1);renderDetailFields()});
      topRow.append(ord,nm,jp,rm);
      const feat=el('textarea');feat.rows=2;feat.placeholder='특징 · 이용 팁';feat.maxLength=400;feat.value=a.feature||'';feat.oninput=()=>{a.feature=feat.value};
      const pRow=el('div','attr-edit-photo');
      const pUrl=el('input');pUrl.type='url';pUrl.placeholder='권한 확인된 사진 URL (선택)';pUrl.value=a.photoUrl||'';pUrl.oninput=()=>{a.photoUrl=pUrl.value};
      const pSrc=el('input');pSrc.placeholder='사진 출처·저작자 (선택)';pSrc.value=a.photoSource||'';pSrc.oninput=()=>{a.photoSource=pSrc.value};
      pRow.append(pUrl,pSrc);
      card.append(topRow,feat,pRow);
      box.append(card);
    });
    box.append(btn('＋ 볼거리 추가','mini-link',()=>{draft.attractions.push({order:'',name:'',jp:'',feature:''});renderDetailFields()}));
    host.append(box);
  }

  function renderDetailFields(){
    const kind=detailKindFor(categorySelect.value);
    draft.kind=kind;
    const schema=DETAIL_SCHEMAS[kind]||DETAIL_SCHEMAS.attraction;
    detailEl.replaceChildren();
    detailEl.append(p(KIND_LABELS[kind]+' 유형의 상세 가이드입니다. 확인된 정보와 정확한 출처 페이지를 기록해 두세요.'));
    const grid=el('div','form-grid');
    for(const [field,label,tag,placeholder] of schema){
      const wrap=el('label',tag==='textarea'||['exitInfo','boardingSpot','passInfo'].includes(field)?'wide':'');
      wrap.append(label);
      const ctrl=el(tag);
      if(tag==='textarea')ctrl.rows=2;
      ctrl.placeholder=placeholder;
      ctrl.value=draft[field]||'';
      ctrl.oninput=()=>{draft[field]=ctrl.value};
      wrap.append(ctrl);
      grid.append(wrap);
    }
    const srcLbl=el('label','');
    srcLbl.append('정보 출처명');
    const srcInput=el('input');srcInput.placeholder='예) 공식 홈페이지';srcInput.maxLength=200;srcInput.value=draft.sourceLabel||'';
    srcInput.oninput=()=>{draft.sourceLabel=srcInput.value};
    srcLbl.append(srcInput);

    const verLbl=el('label','');
    verLbl.append('최종 확인 날짜');
    const verInput=el('input');verInput.type='date';verInput.value=draft.verifiedAt||local().slice(0,10);
    draft.verifiedAt=verInput.value;
    verInput.oninput=()=>{draft.verifiedAt=verInput.value};
    verLbl.append(verInput);

    const srcUrlLbl=el('label','wide');
    srcUrlLbl.append('정확한 출처 페이지 URL');
    const srcUrlInput=el('input');srcUrlInput.type='url';srcUrlInput.placeholder='https://...';srcUrlInput.maxLength=1000;srcUrlInput.value=draft.sourceUrl||'';
    srcUrlInput.oninput=()=>{draft.sourceUrl=srcUrlInput.value};
    srcUrlLbl.append(srcUrlInput);

    grid.append(srcLbl,verLbl,srcUrlLbl);
    detailEl.append(grid);

    if(kind==='food')renderMenusEditor(detailEl);
    else if(kind==='attraction')renderAttractionsEditor(detailEl);
  }

  function setCover(idx){
    draft.photos.forEach((ph,i)=>{ph.cover=i===idx});
    renderPhotosEditor();
  }

  function movePhoto(idx,delta){
    const next=idx+delta;
    if(next<0||next>=draft.photos.length)return;
    const [moved]=draft.photos.splice(idx,1);
    draft.photos.splice(next,0,moved);
    renderPhotosEditor();
  }

  function removePhoto(idx){
    const wasCover=draft.photos[idx]?.cover;
    draft.photos.splice(idx,1);
    if(wasCover&&draft.photos.length)draft.photos[0].cover=true;
    renderTabs();
    renderPhotosEditor();
  }

  function buildKindOptions(sel,currentKind){
    const rec=recommendedPhotoKinds(detailKindFor(categorySelect.value));
    const ordered=[...rec,...PHOTO_KINDS.map(x=>x[0]).filter(k=>!rec.includes(k))];
    for(const k of ordered){
      const label=PHOTO_KINDS.find(x=>x[0]===k)?.[1]||k;
      const opt=el('option','',label);opt.value=k;sel.append(opt);
    }
    sel.value=currentKind||rec[0]||'other';
  }

  function renderPhotosEditor(){
    photosEl.replaceChildren();
    const recKinds=recommendedPhotoKinds(detailKindFor(categorySelect.value));

    const uploadBox=el('div','photo-add-box');
    const authBadge=authState==='ok'?' · 관리자 인증됨':authState==='none'?' · 업로드 시 관리자 로그인 필요':'';
    uploadBox.append(el('strong','','사진 직접 업로드 (자동 압축 · 영구 저장'+authBadge+')'));
    uploadBox.append(p('1280px 이하 WebP/JPEG로 자동 압축해 Cloudflare에 저장합니다. 서버에서 관리자 권한을 검증합니다.'));
    if(authState==='none'){
      uploadBox.append(link('관리자 로그인 페이지 열기','/owner-login','mini-link'));
    }
    const upRow=el('div','photo-upload-row');
    const upKind=el('select');buildKindOptions(upKind,recKinds[0]);
    const fileInput=el('input');fileInput.type='file';fileInput.accept='image/*';fileInput.multiple=true;fileInput.hidden=true;
    const upBtn=btn(uploading?'업로드 중…':'＋ 기기에서 사진 업로드','button button-primary',()=>fileInput.click());
    upBtn.disabled=uploading||draft.photos.length>=20;
    const upStatus=el('div','photo-upload-status');

    fileInput.onchange=async()=>{
      const files=[...(fileInput.files||[])];
      fileInput.value='';
      if(!files.length)return;
      uploading=true;upBtn.disabled=true;upBtn.textContent='압축·업로드 중…';
      upStatus.replaceChildren();
      let added=0;
      for(const f of files){
        if(draft.photos.length>=20){upStatus.append(el('p','form-error','사진은 일정당 최대 20장까지 등록할 수 있습니다.'));break}
        try{
          const res=await uploadMedia(f);
          authState='ok';
          const kb=Math.max(1,Math.round(res.size/1024));
          const origKb=Math.max(1,Math.round(res.originalSize/1024));
          draft.photos.push({
            id:'ph-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),
            url:res.url,
            kind:upKind.value,
            caption:'',
            source:'직접 촬영·업로드',
            sourceUrl:'',
            cover:draft.photos.length===0,
            menuItems:upKind.value==='menu'?[]:undefined
          });
          added++;
          say(`사진 업로드 완료 (${origKb}KB → ${kb}KB 압축)`);
        }catch(err){
          if(err.code==='AUTH')authState='none';
          upStatus.append(el('p','form-error',err.message));
          if(err.code==='AUTH')upStatus.append(link('관리자 로그인하러 가기','/owner-login','mini-link'));
        }
      }
      uploading=false;
      if(added){renderTabs();renderPhotosEditor()}
      else{upBtn.disabled=false;upBtn.textContent='＋ 기기에서 사진 업로드'}
    };
    upRow.append(upKind,upBtn,fileInput);
    uploadBox.append(upRow,upStatus);

    const urlBox=el('div','photo-add-box');
    urlBox.append(el('strong','','이미지 URL 등록 (사용 권한이 확인된 사진만)'));
    const urlGrid=el('div','form-grid');
    const urlIn=el('input');urlIn.type='url';urlIn.placeholder='https://... (이미지 주소)';
    const urlKind=el('select');buildKindOptions(urlKind,recKinds[0]);
    const capIn=el('input');capIn.placeholder='사진 설명';capIn.maxLength=300;
    const srcIn=el('input');srcIn.placeholder='출처 (예: Wikimedia Commons · 저자 · CC BY-SA)';srcIn.maxLength=250;
    const srcUrlIn=el('input');srcUrlIn.type='url';srcUrlIn.placeholder='출처 페이지 링크';srcUrlIn.maxLength=1000;
    const urlErr=el('p','form-error');

    const wrapField=(lbl,input,wide=false)=>{const l=el('label',wide?'wide':'');l.append(lbl,input);return l};
    urlGrid.append(
      wrapField('이미지 주소',urlIn,true),
      wrapField('사진 분류',urlKind),
      wrapField('사진 설명',capIn),
      wrapField('출처 표시',srcIn),
      wrapField('출처 링크',srcUrlIn)
    );
    const addUrlBtn=btn('＋ URL 사진 추가','button button-quiet',()=>{
      urlErr.textContent='';
      const u=urlIn.value.trim(),su=srcUrlIn.value.trim();
      if(draft.photos.length>=20){urlErr.textContent='사진은 최대 20장까지 등록할 수 있습니다.';return}
      if(!isSafeMediaUrl(u)){urlErr.textContent='유효한 http 또는 https 이미지 주소를 입력하세요.';return}
      if(su&&!isHttpUrl(su)){urlErr.textContent='출처 링크는 http 또는 https 주소여야 합니다.';return}
      draft.photos.push({
        id:'ph-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),
        url:u,
        kind:urlKind.value,
        caption:capIn.value.trim(),
        source:srcIn.value.trim(),
        sourceUrl:su,
        cover:draft.photos.length===0,
        menuItems:urlKind.value==='menu'?[]:undefined
      });
      renderTabs();
      renderPhotosEditor();
    });
    urlBox.append(urlGrid,urlErr,addUrlBtn);

    const listWrap=el('div','photo-edit-list');
    if(!draft.photos.length){
      listWrap.append(p('등록된 사진이 없습니다.'));
    }else{
      draft.photos.forEach((ph,i)=>{
        const card=el('div','photo-edit-card'+(ph.cover?' is-cover':''));
        const top=el('div','photo-edit-top');
        const img=el('img','photo-edit-thumb');
        img.src=thumbUrl(ph.url,250);img.alt='';img.loading='lazy';img.decoding='async';
        attachSkeleton(img,ph.url);
        const ctrls=el('div','photo-edit-ctrls');
        const kindSel=el('select');buildKindOptions(kindSel,ph.kind);
        kindSel.onchange=()=>{
          ph.kind=kindSel.value;
          if(ph.kind==='menu'&&!Array.isArray(ph.menuItems))ph.menuItems=[];
          renderPhotosEditor();
        };
        const btnBar=el('div','photo-edit-btns');
        const covBtn=btn(ph.cover?'★ 대표 사진':'대표 지정','mini-link'+(ph.cover?' active-cover':''),()=>setCover(i));
        const upOrder=btn('↑','mini-link',()=>movePhoto(i,-1));upOrder.disabled=i===0;upOrder.setAttribute('aria-label','위로 이동');
        const dnOrder=btn('↓','mini-link',()=>movePhoto(i,1));dnOrder.disabled=i===draft.photos.length-1;dnOrder.setAttribute('aria-label','아래로 이동');
        const delBtn=btn('삭제','mini-link danger',()=>removePhoto(i));
        btnBar.append(covBtn,upOrder,dnOrder,delBtn);
        ctrls.append(kindSel,btnBar);
        top.append(img,ctrls);
        card.append(top);

        const metaGrid=el('div','photo-edit-meta');
        const cap=el('input');cap.placeholder='사진 설명';cap.maxLength=300;cap.value=ph.caption||'';
        cap.oninput=()=>{ph.caption=cap.value};
        const src=el('input');src.placeholder='출처 (예: 직접 촬영 / Wikimedia Commons)';src.maxLength=250;src.value=ph.source||'';
        src.oninput=()=>{ph.source=src.value};
        const sUrl=el('input');sUrl.type='url';sUrl.placeholder='출처 URL (선택)';sUrl.maxLength=1000;sUrl.value=ph.sourceUrl||'';
        sUrl.oninput=()=>{ph.sourceUrl=sUrl.value};
        metaGrid.append(cap,src,sUrl);
        card.append(metaGrid);

        const showMenu=ph.kind==='menu'||(ph.menuItems&&ph.menuItems.length>0);
        if(showMenu){
          if(!Array.isArray(ph.menuItems))ph.menuItems=[];
          const mBox=el('div','menu-edit-box');
          mBox.append(el('strong','','일본어 메뉴판 이미지 · 한국어 메뉴명 및 가격 설명'));
          ph.menuItems.forEach((m,mi)=>{
            const mRow=el('div','menu-edit-row');
            const jp=el('input');jp.placeholder='일본어 메뉴명';jp.maxLength=120;jp.value=m.jp||'';jp.oninput=()=>{m.jp=jp.value};
            const ko=el('input');ko.placeholder='한국어 설명';ko.maxLength=120;ko.value=m.ko||'';ko.oninput=()=>{m.ko=ko.value};
            const pr=el('input');pr.placeholder='가격 (예: ¥950)';pr.maxLength=60;pr.value=m.price||'';pr.oninput=()=>{m.price=pr.value};
            const rm=btn('×','mini-link danger',()=>{ph.menuItems.splice(mi,1);renderPhotosEditor()});
            rm.setAttribute('aria-label','메뉴 행 삭제');
            mRow.append(jp,ko,pr,rm);
            mBox.append(mRow);
          });
          mBox.append(btn('＋ 메뉴 번역 추가','mini-link',()=>{ph.menuItems.push({jp:'',ko:'',price:''});renderPhotosEditor()}));
          card.append(mBox);
        }
        listWrap.append(card);
      });
    }

    photosEl.append(uploadBox,urlBox,listWrap);
  }

  const onCatChange=()=>{renderDetailFields();renderPhotosEditor()};
  categorySelect.addEventListener('change',onCatChange);

  renderTabs();
  renderDetailFields();
  renderPhotosEditor();
  setTab(initialTab);

  return {
    getDraft(){
      const kind=detailKindFor(categorySelect.value);
      const out={kind,photos:draft.photos};
      if(kind==='food')out.menus=draft.menus;
      if(kind==='attraction')out.attractions=draft.attractions;
      for(const f of DETAIL_FIELDS)out[f]=draft[f]||'';
      return out;
    },
    isUploading(){return uploading},
    destroy(){categorySelect.removeEventListener('change',onCatChange)}
  };
}
