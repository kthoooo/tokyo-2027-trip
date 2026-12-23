// TOKYO 2027 V5.0 — Shared Pure Time, Next-Destination, Transit-Policy & Push Schedule Module
// Zero DOM side effects on import: imported by BOTH browser UI and Cloudflare Worker build.
import {TRIP} from './itinerary.js';
import {BASE_DETAILS} from './details-data.js';
import {range,startMinutes} from './state.js';

export const TRIP_START_DATE = '2027-01-25';
export const TRIP_END_DATE   = '2027-01-28';

// 1. V5.0 4-band Tokyo time photography (Asia/Tokyo, start inclusive, end exclusive)
// 05:00-09:00 morning | 09:00-16:00 day | 16:00-18:00 sunset | 18:00-05:00 night
export function v5Daypart(minute){
  const m=((Math.floor(minute)%1440)+1440)%1440;
  if(m>=5*60&&m<9*60)return 'morning';
  if(m>=9*60&&m<16*60)return 'day';
  if(m>=16*60&&m<18*60)return 'sunset';
  return 'night';
}

export const V5_COVERS = {
  morning:{
    key:'morning',
    label:'아침의 도쿄',
    desktop:'./media/cover-sunrise.webp',
    mobile:'./media/cover-sunrise.webp',
    fallback:'./tokyo-cover.jpg',
    isDark:false,
    posDesktop:'62% 48%',
    posMobile:'60% 46%',
    credit:'Dawn · Wikimedia Commons (CC BY-SA 3.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Dawn_(134990251).jpeg'
  },
  day:{
    key:'day',
    label:'맑은 도쿄',
    desktop:'./media/hero-day-v46-2560.webp',
    desktopSrcset:'./media/hero-day-v46-1920.webp 1920w, ./media/hero-day-v46-2560.webp 2560w, ./media/hero-day-v46-3840.webp 3840w, ./media/hero-day-v46-5120.webp 5120w',
    mobile:'./media/hero-day-v46-mob-1080.webp',
    mobileSrcset:'./media/hero-day-v46-mob-1080.webp 1080w, ./media/hero-day-v46-mob-1440.webp 1440w',
    fallback:'./tokyo-cover.jpg',
    isDark:false,
    posDesktop:'50% 34%',
    posMobile:'50% 24%',
    credit:'Daniel L. Lu (dllu) · Tokyo Tower (CC BY-SA 4.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_Tower_as_seen_from_Mori_Tower.jpg'
  },
  sunset:{
    key:'sunset',
    label:'노을의 도쿄',
    desktop:'./media/cover-sunset.webp',
    mobile:'./media/cover-sunset.webp',
    fallback:'./tokyo-cover.jpg',
    isDark:true,
    posDesktop:'58% 48%',
    posMobile:'56% 46%',
    credit:'David Kernan · Wikimedia Commons (CC BY 4.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Minato_City,_Tokyo,_Japan.jpg'
  },
  night:{
    key:'night',
    label:'밤의 도쿄',
    desktop:'./media/hero-night-v46-2560.webp',
    desktopSrcset:'./media/hero-night-v46-1920.webp 1920w, ./media/hero-night-v46-2560.webp 2560w, ./media/hero-night-v46-3840.webp 3840w, ./media/hero-night-v46-5120.webp 5120w',
    mobile:'./media/hero-night-v46-mob-1080.webp',
    mobileSrcset:'./media/hero-night-v46-mob-1080.webp 1080w, ./media/hero-night-v46-mob-1440.webp 1440w',
    fallback:'./media/cover-night-hd.webp',
    isDark:true,
    posDesktop:'50% 44%',
    posMobile:'50% 24%',
    credit:'David Kernan · Tokyo Tower Night (CC BY 4.0)',
    creditUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_Tower,_Minato_City.jpg'
  }
};

export function resolveHeroCover(themeMode,minute){
  if(themeMode==='light')return V5_COVERS.day;
  if(themeMode==='dark')return V5_COVERS.night;
  const band=v5Daypart(minute);
  return V5_COVERS[band]||V5_COVERS.day;
}

// 2. Separation of concerns: ALWAYS-EXPANDED transit cards vs WEB PUSH targets
// Airport moves, Skyliner ticketing, Nippori locker drop/pickup, DisneySea exit/Toyosu transfer
export const EXPANDED_TRANSIT_IDS = new Set([
  'd1-02','d1-03','d1-04','d1-05','d1-06','d1-10',
  'd3-07','d3-11',
  'd4-02','d4-10','d4-11','d4-12','d4-13'
]);

// STRICTLY explicit Web Push targets (15 min before scheduled departure, NO duplicates!)
// - d1-01: Airport departure from home (04:00 -> 03:45 JST; d1-02 bus excluded to prevent double push)
// - d1-05: Skyliner 22 departure (12:02 -> 11:47 JST)
// - d3-07: DisneySea exit -> Toyosu transfer (17:30 -> 17:15 JST / 08:15 UTC; distinct from 17:00 prep!)
// - d4-11: Return Skyliner 67 departure (16:25 -> 16:10 JST)
export const PUSH_TRANSIT_IDS = new Set(['d1-01','d1-05','d3-07','d4-11']);

export const PUSH_LEAD_MINUTES = 15;
export const PUSH_LATE_WINDOW_MS = 5 * 60 * 1000;

export function parseJstDateTimeMs(dateStr,minuteOfDay){
  if(!dateStr||!/^\d{4}-\d{2}-\d{2}$/.test(dateStr))return null;
  const hh=String(Math.floor(minuteOfDay/60)%24).padStart(2,'0');
  const mm=String(Math.floor(minuteOfDay)%60).padStart(2,'0');
  const extraDays=Math.floor(minuteOfDay/1440);
  const baseMs=Date.parse(`${dateStr}T${hh}:${mm}:00+09:00`);
  return Number.isFinite(baseMs)?baseMs+extraDays*86400000:null;
}

export function buildPushSchedule(items){
  const out=[];
  for(const e of items||[]){
    if(!PUSH_TRANSIT_IDS.has(e.id))continue;
    const dayInfo=TRIP.days[e.day-1];
    if(!dayInfo)continue;
    let startMin;
    try{startMin=range(e.time)[0];}catch{startMin=startMinutes(e.time);}
    if(!Number.isFinite(startMin))continue;
    const depMs=parseJstDateTimeMs(dayInfo.date,startMin);
    if(depMs===null)continue;
    const sendAtMs=depMs-PUSH_LEAD_MINUTES*60000;
    const detail=BASE_DETAILS[e.id]||{};
    out.push({
      itemId:e.id,
      day:e.day,
      date:dayInfo.date,
      title:e.title,
      time:e.time,
      depMs,
      sendAtMs,
      sendAtIsoUtc:new Date(sendAtMs).toISOString(),
      body:`${dayInfo.label} ${e.time.split(/[–~-]/)[0]} 출발 예정 (${PUSH_LEAD_MINUTES}분 전)${detail.line?' · '+detail.line:''}`,
      url:`./?day=${e.day}&event=${encodeURIComponent(e.id)}#plan`
    });
  }
  return out.sort((a,b)=>a.sendAtMs-b.sendAtMs);
}

export function duePushTargets(schedule,nowMs,{lateWindowMs=PUSH_LATE_WINDOW_MS}={}){
  return (schedule||[]).filter(t=>nowMs>=t.sendAtMs&&nowMs<t.sendAtMs+lateWindowMs);
}

// 3. Shared trip phase helper (Asia/Tokyo YYYY-MM-DD)
export function tripPhase(dateStr){
  if(!dateStr||dateStr<TRIP_START_DATE)return 'before';
  if(dateStr>TRIP_END_DATE)return 'after';
  return 'during';
}

export function tripDayForDate(dateStr){
  const idx=TRIP.days.findIndex(d=>d.date===dateStr);
  return idx>=0?TRIP.days[idx].id:null;
}

// Extract concise verifiable travel mode + duration (NEVER fabricate total duration from gaps!)
export function verifiedTravelSummary(transitItem,detail){
  if(!transitItem&&!detail)return '';
  const line=(detail?.line||'').trim();
  const transfer=(detail?.transfer||'').trim();
  const note=(transitItem?.note||'').trim();
  const isWalk=/^도보/.test(line)||/도보\s*이동/.test(transitItem?.title||'');
  const durRe=/(?:총\s*)?약\s*\d+(?:\s*~\s*\d+)?\s*(?:시간(?:\s*\d+\s*분)?|분)/;
  const durMatch=note.match(durRe)||transfer.match(durRe)||line.match(durRe);
  if(isWalk){
    return durMatch?`도보 ${durMatch[0].replace(/^총\s*/,'')}`:'도보 이동';
  }
  if(line&&durMatch){
    const shortLine=line.split(/\s*\(/)[0].trim();
    return `${shortLine} · ${durMatch[0].replace(/^총\s*/,'')}`;
  }
  if(line)return line.split(/\s*\(/)[0].trim();
  if(durMatch)return durMatch[0].replace(/^총\s*/,'');
  return '이동 정보 상세 확인';
}

export function transitEndpoints(transitItem,detail){
  const clean=s=>String(s||'').replace(/\s*\([^)]*\)/g,'').trim();
  const from=clean(detail?.fromStation);
  const to=clean(detail?.toStation);
  const durRe=/(?:총\s*)?약\s*\d+(?:\s*~\s*\d+)?\s*(?:시간(?:\s*\d+\s*분)?|분)/;
  const durMatch=String(transitItem?.note||'').match(durRe)||String(detail?.transfer||'').match(durRe);
  return {
    from:from||'',
    to:to||'',
    duration:durMatch?durMatch[0].replace(/^총\s*/,'').trim():''
  };
}

// 4. Unified Next Destination & Transit Countdown Calculator (used by BOTH Home Hero AND Itinerary!)
// - Never uses GPS to guess visited status.
// - Never marks items complete or mutates completion rate.
// - Keeps transit's final destination while moving; skips intermediate transfer steps as destinations.
export function computeNextDestination(allItems,dateStr,minute){
  const phase=tripPhase(dateStr);
  if(phase==='before')return {phase:'before',day:null,target:null,transit:null,travelText:'',departInMin:null,dayEnded:false,isLastDay:false};
  if(phase==='after')return {phase:'after',day:null,target:null,transit:null,travelText:'',departInMin:null,dayEnded:true,isLastDay:true};

  const day=tripDayForDate(dateStr);
  const dayItems=(allItems||[]).filter(e=>e.day===day);
  if(!dayItems.length)return {phase:'during',day,target:null,transit:null,travelText:'',departInMin:null,dayEnded:true,isLastDay:day===4};

  const parsed=dayItems.map((e,idx)=>{
    let a=Infinity,b=null;
    try{[a,b]=range(e.time);}catch{a=startMinutes(e.time);}
    const nextStart=dayItems[idx+1]?startMinutes(dayItems[idx+1].time):1440;
    const end=Number.isFinite(b)?b:(Number.isFinite(nextStart)&&nextStart>=a?nextStart:1440);
    return {e,a,b,end,idx};
  });

  // Check if currently inside an active event
  const active=parsed.find(x=>Number.isFinite(x.a)&&minute>=x.a&&minute<x.end)||null;

  // Next upcoming item strictly after current minute
  const nextRow=parsed.find(x=>Number.isFinite(x.a)&&x.a>minute)||null;

  // Pick destination target:
  // If currently in transit -> keep THAT transit's destination (next non-transport item, or the transit itself)
  // Else -> pick next non-transport item (and remember the transit leading to it, if any)
  let targetRow=null;
  let transitRow=null;

  if(active&&active.e.category==='transport'){
    transitRow=active;
    targetRow=parsed.slice(active.idx+1).find(x=>x.e.category!=='transport')||active;
  }else if(nextRow){
    if(nextRow.e.category==='transport'){
      transitRow=nextRow;
      targetRow=parsed.slice(nextRow.idx+1).find(x=>x.e.category!=='transport')||nextRow;
    }else{
      targetRow=nextRow;
    }
  }else if(active){
    // Last item of the day is currently active: open-ended rest/sleep counts as day ended
    const lastIsOver=active.e.category==='rest';
    return {
      phase:'during',
      day,
      active:active.e,
      target:lastIsOver?null:active.e,
      transit:null,
      travelText:'',
      departInMin:null,
      dayEnded:lastIsOver,
      isLastDay:day===4,
      nextDay:day<4?day+1:null
    };
  }else{
    // Past the end of the last scheduled item of this day
    return {
      phase:'during',
      day,
      active:null,
      target:null,
      transit:null,
      travelText:'',
      departInMin:null,
      dayEnded:true,
      isLastDay:day===4,
      nextDay:day<4?day+1:null
    };
  }

  const targetItem=targetRow.e;
  const transitItem=transitRow?.e||null;
  const detailForTravel=transitItem?(BASE_DETAILS[transitItem.id]||null):(BASE_DETAILS[targetItem.id]||null);
  const travelText=transitItem?verifiedTravelSummary(transitItem,detailForTravel):'';
  // Minutes until the NEXT scheduled departure (strictly separated from walk/ride duration!)
  const depRef=transitRow&&transitRow.a>minute?transitRow:(nextRow&&nextRow.a>minute?nextRow:null);
  const departInMin=depRef?Math.max(0,depRef.a-minute):null;

  return {
    phase:'during',
    day,
    active:active?.e||null,
    target:targetItem,
    transit:transitItem,
    travelText,
    departInMin,
    dayEnded:false,
    isLastDay:day===4,
    nextDay:day<4?day+1:null,
    mapQuery:targetItem.map||targetItem.title
  };
}

// Compute elapsed minutes past a transit's scheduled departure ONLY (no false completion/delay claim)
export function transitElapsedMinutes(e,dateStr,minute){
  if(!e||e.category!=='transport')return null;
  const day=tripDayForDate(dateStr);
  if(day!==e.day)return null;
  let a=Infinity,b=null;
  try{[a,b]=range(e.time);}catch{a=startMinutes(e.time);}
  if(!Number.isFinite(a)||minute<=a)return null;
  const end=b??a+1;
  // Show elapsed past scheduled departure during/just after window
  return {elapsedMin:Math.floor(minute-a),label:`예정 시각 ${Math.floor(minute-a)}분 경과`,withinWindow:minute<end};
}

// Format countdown minutes cleanly in Korean
export function formatCountdownKo(mins){
  if(!Number.isFinite(mins)||mins<0)return '';
  if(mins===0)return '곧 출발';
  if(mins<60)return `${mins}분`;
  const h=Math.floor(mins/60),m=mins%60;
  return m?`${h}시간 ${m}분`:`${h}시간`;
}

// Next upcoming transit departure countdown for a given day (used in Itinerary tab header)
export function nextDepartureCountdown(dayItems,dateStr,minute){
  if(tripDayForDate(dateStr)!==(dayItems?.[0]?.day??-1))return null;
  for(const e of dayItems||[]){
    if(e.category!=='transport')continue;
    let a=Infinity;
    try{a=range(e.time)[0];}catch{a=startMinutes(e.time);}
    if(Number.isFinite(a)&&a>minute){
      return {item:e,minutesLeft:a-minute,label:`다음 출발까지 ${formatCountdownKo(a-minute)}`};
    }
  }
  return null;
}

// Google Maps place search URL (no forced /dir/ routing!)
export function googlePlaceSearchUrl(query){
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(String(query||'').trim());
}

// Safe per-item shopping check convergence helper
export function mergeShoppingChecks(localEntries,serverChecks){
  const out={...(localEntries||{})};
  if(!serverChecks||typeof serverChecks!=='object')return out;
  for(const [itemId,rec] of Object.entries(serverChecks)){
    if(!/^[\w-]{1,40}$/.test(itemId)||!rec||typeof rec!=='object')continue;
    const prev=out[itemId]||{qty:1};
    out[itemId]={...prev,bought:!!rec.bought};
  }
  return out;
}

// Official V5.0 board URLs (avoid duplicates)
export const JOYPOLIS_FLOOR_URL = 'https://tokyo-joypolis.com/floor/';
export const DISNEY_APP_KR_URL  = 'https://www.tokyodisneyresort.jp/kr/tdr/app/';
