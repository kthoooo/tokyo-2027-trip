// TOKYO 2027 V3.0 — CINEMATIC EXPERIENCE Engine
// Intro choreography, 4-band Tokyo time photography, scroll-driven hero morph,
// dynamic day themes, floating pill nav auto-hide, scroll reveal, circular theme reveal & Journey Ending view.
import {TRIP} from './itinerary.js';
import {BASE_DETAILS} from './details-data.js';
import {DISNEY_ATTRACTIONS} from './disney-data.js';
import {JOYPOLIS_ATTRACTIONS} from './joypolis-data.js';
import {SHOPPING_ITEMS} from './shopping-data.js';
import {ledger} from './state.js';
import {$,element as el,btn,panel,p} from './ui.js';
import {resolveHeroCover} from './v5.js';

export const V3_CHAPTERS = [
  {
    day: 1, num: '01',
    tagline: '여행의 시작',
    photo: './media/ch-day1-v47-1920.webp',
    srcset: './media/ch-day1-v47-1080.webp 1080w, ./media/ch-day1-v47-1920.webp 1920w',
    photoPos: '50% 48%',
    accent: '#D88054',
    accentText: '#A85428',
    accentDark: '#F09A6E'
  },
  {
    day: 2, num: '02',
    tagline: '도쿄의 한가운데',
    photo: './media/ch-day2-v47-1920.webp',
    srcset: './media/ch-day2-v47-1080.webp 1080w, ./media/ch-day2-v47-1920.webp 1920w',
    photoPos: '50% 50%',
    accent: '#C73E37',
    accentText: '#A82E28',
    accentDark: '#E85D54'
  },
  {
    day: 3, num: '03',
    tagline: '현실을 벗어나는 하루',
    photo: './media/ch-day3-v47-1920.webp',
    srcset: './media/ch-day3-v47-1080.webp 1080w, ./media/ch-day3-v47-1920.webp 1920w',
    photoPos: '50% 46%',
    accent: '#3177B8',
    accentText: '#24609A',
    accentDark: '#5BA3E6'
  },
  {
    day: 4, num: '04',
    tagline: '다시, 일상으로',
    photo: './media/ch-day4-v47-1920.webp',
    srcset: './media/ch-day4-v47-1080.webp 1080w, ./media/ch-day4-v47-1920.webp 1920w',
    photoPos: '50% 44%',
    accent: '#6876AF',
    accentText: '#515E96',
    accentDark: '#8F9ED6'
  }
];

// V3 4-band Tokyo time photography (Asia/Tokyo, start inclusive, end exclusive)
// 05:00-08:00 dawn | 08:00-16:00 day | 16:00-18:30 sunset | 18:30-05:00 night
export function v3Daypart(minute){
  const m=((Math.floor(minute)%1440)+1440)%1440;
  if(m>=5*60&&m<8*60)return 'sunrise';
  if(m>=8*60&&m<16*60)return 'day';
  if(m>=16*60&&m<18*60+30)return 'sunset';
  return 'night';
}

export const V3_COVERS = {
  sunrise:{
    label:'새벽의 도쿄',
    src:'./media/cover-sunrise.webp',
    posDesktop:'62% 48%',
    posMobile:'60% 46%',
    credit:'Dawn · Wikimedia Commons (CC BY-SA 3.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Dawn_(134990251).jpeg'
  },
  day:{
    label:'낮의 도쿄',
    src:'./tokyo-cover.jpg',
    posDesktop:'62% 50%',
    posMobile:'62% 48%',
    credit:'Cover Photo ANA',
    creditUrl:'https://www.ana.co.jp/ja/ca/japan-travel-planner/recommendation/itinerary7/'
  },
  sunset:{
    label:'겨울 저녁의 도쿄',
    src:'./media/cover-night-hd.webp',
    posDesktop:'66% 48%',
    posMobile:'66% 48%',
    credit:'David Kernan · Wikimedia Commons (CC BY 4.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Minato_City,_Tokyo,_Japan_(Night).jpg'
  },
  night:{
    label:'밤의 도쿄',
    src:'./media/cover-night-hd.webp',
    posDesktop:'66% 48%',
    posMobile:'66% 48%',
    credit:'David Kernan · Wikimedia Commons (CC BY 4.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Minato_City,_Tokyo,_Japan_(Night).jpg'
  }
};

const INTRO_SESSION_KEY = 'tokyo-v3-intro-seen';
let introTimer = null;
let currentCoverKey = '';

function safeSessionGet(k){try{return sessionStorage.getItem(k)}catch{return null}}
function safeSessionSet(k,v){try{sessionStorage.setItem(k,v)}catch{}}

export function shouldSkipIntro({isTraveling=false}={}){
  if(typeof window==='undefined')return true;
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return true;
  if(location.hash&&location.hash!=='#home')return true;
  if(location.search&&location.search.includes('event='))return true;
  if(window.scrollY>8)return true;
  if(isTraveling)return true;
  if(safeSessionGet(INTRO_SESSION_KEY)==='1')return true;
  return false;
}

export function finishIntroNow(){
  if(introTimer){clearTimeout(introTimer);introTimer=null;}
  document.documentElement.classList.remove('v3-intro-playing');
  document.documentElement.classList.add('v3-intro-done');
  safeSessionSet(INTRO_SESSION_KEY,'1');
}

export function playCinematicIntro({force=false,isTraveling=false}={}){
  if(typeof document==='undefined')return;
  if(!force&&shouldSkipIntro({isTraveling})){
    finishIntroNow();
    return;
  }
  if(introTimer){clearTimeout(introTimer);introTimer=null;}
  document.documentElement.classList.remove('v3-intro-done');
  // Force reflow when replaying from settings
  void document.documentElement.offsetWidth;
  document.documentElement.classList.add('v3-intro-playing');
  if(force)window.scrollTo({top:0,behavior:'auto'});
  // Auto-settle after 1.35s crisp choreography (never blocks scroll!)
  introTimer=setTimeout(finishIntroNow,1350);
}

// V5.0: Time-band Tokyo cover in 'system' (auto) mode; forced Day/Night on manual light/dark.
// Loads only the active cover image needed for the current screen, falling back to ./tokyo-cover.jpg.
export function updateHeroCover(minute,{isSim=false,themeMode='system'}={}){
  const isPortrait=typeof window!=='undefined'&&window.innerWidth<=760&&window.innerHeight>window.innerWidth;
  const cover=resolveHeroCover(themeMode,minute);
  const imgDay=$('coverImgDay'),imgNight=$('coverImgNight');
  const lbl=$('coverDaypartLabel'),cred=$('coverCreditLink');
  const activeIsDark=typeof document!=='undefined'&&document.documentElement.classList.contains('dark');
  const useDarkLayer=themeMode==='system'?cover.isDark:activeIsDark;

  const applySrc=(img,c)=>{
    if(!img||!c)return;
    const pic=img.closest('picture');
    const srcEl=pic?.querySelector('source');
    const wanted=isPortrait?c.mobile:c.desktop;
    if(srcEl){
      const nextSet=isPortrait?(c.mobileSrcset||c.mobile):(c.desktopSrcset||'');
      if(nextSet){if(srcEl.srcset!==nextSet)srcEl.srcset=nextSet;}
      else{srcEl.srcset=c.mobile;}
    }
    if(c.desktopSrcset){
      if(img.dataset.v5Key!==c.key){
        img.srcset=c.desktopSrcset;
        img.src=wanted;
        img.dataset.v5Key=c.key;
      }
    }else if(img.dataset.v5Key!==c.key){
      img.removeAttribute('srcset');
      img.src=wanted;
      img.dataset.v5Key=c.key;
    }
    img.onerror=()=>{
      img.onerror=null;
      img.removeAttribute('srcset');
      if(srcEl)srcEl.srcset=c.fallback||'./tokyo-cover.jpg';
      img.src=c.fallback||'./tokyo-cover.jpg';
    };
    img.style.objectPosition=isPortrait?c.posMobile:c.posDesktop;
  };

  if(useDarkLayer)applySrc(imgNight,cover);
  else applySrc(imgDay,cover);

  // Sync visual crossfade strictly to active V5.0 cover polarity in auto mode
  if(typeof document!=='undefined')document.documentElement.dataset.v5Cover=useDarkLayer?'night':'day';
  const picDay=imgDay?.closest('picture'),picNight=imgNight?.closest('picture');
  if(picDay&&picNight){
    picDay.style.opacity=useDarkLayer?'0':'1';
    picDay.style.zIndex=useDarkLayer?'1':'2';
    picNight.style.opacity=useDarkLayer?'1':'0';
    picNight.style.zIndex=useDarkLayer?'2':'1';
  }
  if(lbl){
    lbl.hidden=!isSim;
    lbl.textContent=isSim?`실시간 체험 · ${cover.label}`:cover.label;
  }
  if(cred){
    cred.textContent=cover.credit;
    cred.href=cover.creditUrl;
  }
  return cover;
}

// Dynamic Day Accent Theme (DAY 1..4)
export function applyDayTheme(dayId){
  if(typeof document==='undefined')return;
  const ch=V3_CHAPTERS.find(c=>c.day===dayId)||V3_CHAPTERS[0];
  const root=document.documentElement;
  root.dataset.day=String(ch.day);
  root.style.setProperty('--day-accent',ch.accent);
  root.style.setProperty('--day-accent-text',ch.accentText);
  root.style.setProperty('--day-accent-dark',ch.accentDark);
}

// Scroll-driven Hero Transition (0..1 progress) + Transparent Topbar + Floating Pill Nav Auto-Hide
let cinematicScrollBound = false;
export function initCinematicScroll(){
  if(typeof window==='undefined')return;
  if(cinematicScrollBound)return;
  cinematicScrollBound=true;
  let ticking=false,lastY=window.scrollY;
  const mobileNav=document.querySelector('.mobile-nav');
  const topbar=document.querySelector('.topbar');

  const update=()=>{
    ticking=false;
    const y=window.scrollY;
    // Interrupt intro gracefully on first user scroll
    if(y>6&&document.documentElement.classList.contains('v3-intro-playing')){
      finishIntroNow();
    }
    const hero=$('cineHero');
    const heroVisible=hero&&!hero.hidden&&hero.offsetHeight>120;
    const h=heroVisible?hero.offsetHeight:1;
    const p=heroVisible?Math.max(0,Math.min(1,y/h)):1;
    document.documentElement.style.setProperty('--hero-p',p.toFixed(4));

    const overHero=heroVisible&&p<0.86;
    if(topbar){
      topbar.classList.toggle('is-over-hero',overHero);
      topbar.classList.toggle('is-scrolled',!overHero&&y>40);
    }
    if(mobileNav){
      // Show floating capsule nav once user enters body (or when hero hidden in travel mode)
      const inBody=!heroVisible||p>=0.48;
      mobileNav.classList.toggle('is-visible',inBody);
      const dy=y-lastY;
      if(inBody&&!document.querySelector('dialog[open]')){
        if(dy>14&&y>h+160)mobileNav.classList.add('is-minimized');
        else if(dy<-6||y<h+80)mobileNav.classList.remove('is-minimized');
      }else{
        mobileNav.classList.remove('is-minimized');
      }
    }
    lastY=y;
  };

  window.addEventListener('scroll',()=>{
    if(!ticking){ticking=true;requestAnimationFrame(update);}
  },{passive:true});
  const onResize=()=>{
    updateHeroCover(0);
    update();
  };
  window.addEventListener('resize',onResize,{passive:true});
  update();
  return update;
}

// Once-only IntersectionObserver scroll reveal (never hides content if unsupported or reduced-motion)
let revealObs=null;
export function observeReveals(root=document){
  if(typeof window==='undefined')return;
  const nodes=root.querySelectorAll('[data-reveal]:not(.is-revealed)');
  if(!nodes.length)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reduced||typeof IntersectionObserver==='undefined'){
    nodes.forEach(n=>n.classList.add('is-revealed'));
    return;
  }
  if(!revealObs){
    revealObs=new IntersectionObserver(entries=>{
      for(const ent of entries){
        if(ent.isIntersecting){
          ent.target.classList.add('is-revealed');
          revealObs.unobserve(ent.target);
        }
      }
    },{rootMargin:'0px 0px -6% 0px',threshold:0.06});
  }
  nodes.forEach((n,i)=>{
    n.style.setProperty('--reveal-delay',Math.min(i,5)*55+'ms');
    revealObs.observe(n);
  });
}

// Circular radial View Transition for Theme Toggle (falls back cleanly!)
export function runThemeTransition(triggerEl,applyFn){
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(reduced||typeof document.startViewTransition!=='function'){
    applyFn();
    return;
  }
  try{
    const rect=triggerEl?.getBoundingClientRect?.();
    const x=rect?rect.left+rect.width/2:window.innerWidth-32;
    const y=rect?rect.top+rect.height/2:32;
    const endR=Math.hypot(Math.max(x,window.innerWidth-x),Math.max(y,window.innerHeight-y));
    const vt=document.startViewTransition(applyFn);
    vt.ready.then(()=>{
      document.documentElement.animate(
        {clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${endR}px at ${x}px ${y}px)`]},
        {duration:420,easing:'cubic-bezier(0.22, 1, 0.36, 1)',pseudoElement:'::view-transition-new(root)'}
      );
    }).catch(()=>{});
  }catch{
    applyFn();
  }
}

// Section 27: Journey Ending Screen (Real user data only — zero fake stats!)
export function openJourneyEnding(state,allItems){
  const doneIds=Object.entries(state.done||{}).filter(([,v])=>v).map(([k])=>k);
  const doneItems=allItems.filter(e=>state.done?.[e.id]);
  const visitedPlaces=doneItems.filter(e=>e.category!=='transport');
  const {total,days:dayTotals}=ledger(state.expenses||[]);
  const rate=state.rate||830;
  const krw=Math.round(total*rate/100);
  const dsDone=Object.values(state.disney||{}).filter(x=>x?.done).length;
  const jpDone=Object.values(state.joypolis||{}).filter(x=>x?.done).length;
  const shopBought=Object.values(state.shopping?.entries||{}).filter(x=>x?.bought).length;

  const b=panel('여행의 기록 · TOKYO 2027');
  const hero=el('div','v3-ending-hero');
  hero.append(
    el('span','v3-eyebrow','2027.01.25 — 01.28 · 3박 4일'),
    el('h3','v3-ending-title','도쿄,\n우리의 겨울이 지나간 자리.'),
    el('p','v3-ending-sub',doneIds.length?'실제 완료 체크와 경비 기록을 바탕으로 정리한 여행 요약입니다.':'아직 완료 체크된 일정이 없습니다. 여행 중 체크한 기록이 이곳에 차곡차곡 쌓입니다.')
  );
  b.append(hero);

  const stats=el('div','v3-ending-stats');
  const mk=(k,v,sub)=>{
    const c=el('div','v3-ending-stat');
    c.append(el('span','',k),el('strong','',v),el('small','',sub));
    return c;
  };
  stats.append(
    mk('완료한 일정',`${doneItems.length} / ${allItems.length}`,'전체 4일 기준'),
    mk('방문 완료 장소',`${visitedPlaces.length}곳`,'식사·관광·숙소'),
    mk('실제 사용 금액',`¥${total.toLocaleString('ko-KR')}`,total?`약 ${krw.toLocaleString('ko-KR')}원`:'기록된 지출 없음'),
    mk('어트랙션 · 쇼핑',`${dsDone+jpDone}기종 · ${shopBought}종`,`디즈니 ${dsDone}/${DISNEY_ATTRACTIONS.length} · 조이폴리스 ${jpDone}/${JOYPOLIS_ATTRACTIONS.length} · 쇼핑 ${shopBought}/${SHOPPING_ITEMS.length}`)
  );
  b.append(stats);

  // Per-day recap
  const recap=el('div','v3-ending-days');
  for(const d of TRIP.days){
    const dAll=allItems.filter(e=>e.day===d.id);
    const dDone=dAll.filter(e=>state.done?.[e.id]);
    const ch=V3_CHAPTERS[d.id-1];
    const row=el('div','v3-ending-day');
    row.append(
      el('div','v3-ending-day-head',`DAY ${ch.num} · ${d.label} — ${ch.tagline}`),
      el('small','',`완료 ${dDone.length}/${dAll.length}건 · 지출 ¥${(dayTotals[d.id-1]||0).toLocaleString('ko-KR')}`)
    );
    recap.append(row);
  }
  b.append(recap);

  // Real photo gallery mosaic from registered chapter/place photos
  const gal=el('div','v3-ending-gallery');
  for(const ch of V3_CHAPTERS){
    const im=el('img');im.src=ch.photo;im.alt=`DAY ${ch.num} ${ch.tagline}`;im.loading='lazy';im.decoding='async';
    gal.append(im);
  }
  b.append(gal,p('여행 종료 후에도 기존 일정, 지도, 경비, 티켓 보관함을 그대로 열람할 수 있습니다.'));
}
