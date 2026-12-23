// TOKYO 2027 V2.0 — Shared Design, Time, Preview, Search, Privacy & UI State Helpers
// Pure logic module (zero DOM side effects on import so Node unit tests can import directly).
import {TRIP,BASE} from './itinerary.js';
import {BASE_DETAILS} from './details-data.js';
import {range,startMinutes,fmt,locked,booked,clashes,effectiveItems,current} from './state.js';

export const UI_PREFS_KEY = 'tokyo-v2-ui-v1';
export const UI_SESSION_KEY = 'tokyo-v2-session-v1';
const UI_SCHEMA_VERSION = 1;

export const DEFAULT_PREFS = () => ({
  v: UI_SCHEMA_VERSION,
  themeMode: 'system', // 'system' | 'light' | 'dark'
  density: 'normal',   // 'compact' | 'normal' | 'detail'
  storeMode: false,
  budgetYen: 0         // 0 = unset
});

export function sanitizePrefs(raw,legacyDark=null){
  const out=DEFAULT_PREFS();
  if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
    if(['system','light','dark'].includes(raw.themeMode))out.themeMode=raw.themeMode;
    if(['compact','normal','detail'].includes(raw.density))out.density=raw.density;
    if(typeof raw.storeMode==='boolean')out.storeMode=raw.storeMode;
    if(Number.isFinite(+raw.budgetYen)&&+raw.budgetYen>=0&&+raw.budgetYen<=99999999)out.budgetYen=Math.round(+raw.budgetYen);
  }else if(typeof legacyDark==='boolean'){
    out.themeMode=legacyDark?'dark':'light';
  }
  return out;
}

export function readPrefs(){
  try{
    const raw=JSON.parse(localStorage.getItem(UI_PREFS_KEY)||'null');
    const legacyRaw=localStorage.getItem('dark');
    const legacyDark=legacyRaw==='true'?true:legacyRaw==='false'?false:null;
    return sanitizePrefs(raw,legacyDark);
  }catch{
    return DEFAULT_PREFS();
  }
}

export function writePrefs(patch){
  const next=sanitizePrefs({...readPrefs(),...patch});
  try{localStorage.setItem(UI_PREFS_KEY,JSON.stringify(next));}catch{}
  return next;
}

export function readSession(){
  try{
    const raw=JSON.parse(sessionStorage.getItem(UI_SESSION_KEY)||'null');
    return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  }catch{
    return {};
  }
}

export function writeSession(patch){
  const next={...readSession(),...patch};
  try{sessionStorage.setItem(UI_SESSION_KEY,JSON.stringify(next));}catch{}
  return next;
}

export function resolveDark(themeMode,systemPrefersDark){
  if(themeMode==='dark')return true;
  if(themeMode==='light')return false;
  return !!systemPrefersDark;
}

// F50: Prevent accidental double-tap / duplicate async execution
export function guardOnce(fn){
  let running=false;
  return async function(...args){
    if(running)return;
    running=true;
    try{return await fn.apply(this,args);}
    finally{setTimeout(()=>{running=false;},180);}
  };
}

// F17: Tokyo (Asia/Tokyo) 5-band daypart mapping (start inclusive, end exclusive)
// 05:00-08:00 sunrise | 08:00-16:00 day | 16:00-18:00 sunset | 18:00-23:00 night | 23:00-05:00 midnight
export function tokyoDaypart(minute){
  const m=((Math.floor(minute)%1440)+1440)%1440;
  if(m>=5*60&&m<8*60)return 'sunrise';
  if(m>=8*60&&m<16*60)return 'day';
  if(m>=16*60&&m<18*60)return 'sunset';
  if(m>=18*60&&m<23*60)return 'night';
  return 'midnight';
}

export const DAYPART_META={
  sunrise:{label:'일출',src:'./media/cover-sunrise.webp',filter:'brightness(0.96) saturate(1.04)',tint:'rgba(218, 128, 72, 0.16)',pos:'50% 45%',credit:'Dawn · Wikimedia Commons (CC BY-SA 3.0)',creditUrl:'https://commons.wikimedia.org/wiki/File:Dawn_(134990251).jpeg'},
  day:{label:'낮',src:'./tokyo-cover.jpg',filter:'brightness(1.0) saturate(1.02)',tint:'rgba(24, 24, 26, 0.14)',pos:'50% 50%',credit:'Cover Photo ANA',creditUrl:'https://www.ana.co.jp/ja/ca/japan-travel-planner/recommendation/itinerary7/'},
  sunset:{label:'석양',src:'./media/cover-sunset.webp',filter:'brightness(0.96) saturate(1.06)',tint:'rgba(183, 70, 64, 0.18)',pos:'50% 52%',credit:'David Kernan · Wikimedia Commons (CC BY 4.0)',creditUrl:'https://commons.wikimedia.org/wiki/File:Minato_City,_Tokyo,_Japan.jpg'},
  night:{label:'야경',src:'./media/cover-night.webp',filter:'brightness(0.94) saturate(1.06)',tint:'rgba(18, 22, 34, 0.22)',pos:'50% 55%',credit:'David Kernan · Wikimedia Commons (CC BY 4.0)',creditUrl:'https://commons.wikimedia.org/wiki/File:Minato_City,_Tokyo,_Japan_(Night).jpg'},
  midnight:{label:'심야',src:'./media/cover-midnight.webp',filter:'brightness(0.84) saturate(0.98)',tint:'rgba(10, 12, 20, 0.28)',pos:'50% 55%',credit:'Kakidai · Wikimedia Commons (CC BY-SA 4.0)',creditUrl:'https://commons.wikimedia.org/wiki/File:Night_in_Tokyo_2014.JPG'}
};

// F35: Parse unambiguous single yen price (returns null for ranges like "소 ¥1,100 / 중 ¥1,200" or "현장 확인")
export function parseMenuUnitYen(priceText){
  const s=String(priceText||'').trim();
  if(!s||/확인|별도|미정|변동/.test(s))return null;
  if(/[\/~–-]/.test(s))return null; // range / multi-size -> require explicit confirmation
  const m=s.replaceAll(',','').match(/¥\s*(\d{2,6})|(\d{2,6})\s*엔/);
  return m?Number(m[1]||m[2]):null;
}

export function isMultiPersonSet(menu){
  const txt=`${menu?.ko||''} ${menu?.jp||''}`;
  return /2인\s*세트|2인\s*기준|2名分|ペア/.test(txt);
}

// F35: Display-only menu order calculator (NEVER coerces unknown prices to 0 yen!)
export function calcMenuOrder(menus,qtys,rate=830){
  let yenTotal=0,knownCount=0,unknownCount=0,itemCount=0;
  for(let i=0;i<menus.length;i++){
    const q=Math.max(0,Math.floor(Number(qtys?.[i])||0));
    if(!q)continue;
    itemCount+=q;
    const unit=parseMenuUnitYen(menus[i]?.price);
    if(unit===null){unknownCount+=q;continue;}
    yenTotal+=unit*q;
    knownCount+=q;
  }
  const krwTotal=rate>0?Math.round(yenTotal*rate/100):null;
  return {yenTotal,krwTotal,knownCount,unknownCount,itemCount};
}

// F19: Cached subtle photo accent extraction with clean fallback tokens
const accentCache=new Map();
export const CATEGORY_ACCENTS={
  food:'#B74640',
  cafe:'#7A5C44',
  activity:'#3F6282',
  shopping:'#8A5A12',
  hotel:'#4B6658',
  transport:'#6B6A65',
  rest:'#527C65'
};

export function sampleImageAccent(url,imgEl,fallbackCat='transport'){
  const fallback=CATEGORY_ACCENTS[fallbackCat]||'#6B6A65';
  if(!url||typeof document==='undefined')return fallback;
  if(accentCache.has(url))return accentCache.get(url);
  if(!imgEl||!imgEl.complete||!imgEl.naturalWidth)return fallback;
  try{
    const c=document.createElement('canvas');
    c.width=12;c.height=12;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    if(!ctx)return fallback;
    ctx.drawImage(imgEl,0,0,12,12);
    const {data}=ctx.getImageData(0,0,12,12);
    let r=0,g=0,b=0,n=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<128)continue;
      const lum=(data[i]+data[i+1]+data[i+2])/3;
      if(lum<28||lum>232)continue;
      r+=data[i];g+=data[i+1];b+=data[i+2];n++;
    }
    if(!n){accentCache.set(url,fallback);return fallback;}
    const hex='#'+[r/n,g/n,b/n].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
    accentCache.set(url,hex);
    return hex;
  }catch{
    accentCache.set(url,fallback);
    return fallback;
  }
}

// F31: Contextual single primary action (priority table, honest fallback when info missing)
export function contextPrimaryAction(item,detail,minute,ctx={}){
  if(!item)return null;
  const {hasTicket=false,hasLockerNote=false}=ctx;
  if(item.id==='d1-04'||item.id==='d1-05')return {key:'skyliner',label:hasTicket?'스카이라이너 티켓 열기':'스카이라이너 교환 안내',fallback:'등록된 교환처 정보 확인'};
  if(item.id==='d1-06')return {key:'locker',label:hasLockerNote?'보관 위치 메모 보기':'로커 위치 보기',fallback:'보관 위치 메모 남기기'};
  if(item.id==='d1-09'){
    const [a,b]=range(item.time);
    if(minute<a)return {key:hasTicket?'ticket':'detail',label:hasTicket?'티켓 열기':'구매처·등록 안내'};
    if(b!==null&&minute>=b-20&&minute<b)return {key:'next-route',label:'닛포리 이동 경로'};
    return {key:'joypolis',label:'어트랙션 보드'};
  }
  if(item.id==='d1-13'||item.id==='d1-16')return {key:'menu',label:detail?.photos?.some(p=>p.kind==='menu')?'해당 지점 메뉴판':'지점 상세·메뉴'};
  if(item.id==='d1-12'){
    if(minute<22*60+25)return {key:'locker',label:'캐리어 보관 위치'};
    return {key:'detail',label:'숙소 체크인 안내'};
  }
  if(item.id==='d3-06'){
    const [,b]=range(item.time);
    if(b!==null&&minute>=b-30&&minute<b)return {key:'next-route',label:'도요스 이동 경로'};
    return {key:'disney',label:'디즈니씨 보드'};
  }
  if(item.category==='transport')return {key:'route',label:'이동 경로 보기'};
  if(detail?.kind==='food')return {key:'menu',label:detail?.photos?.some(p=>p.kind==='menu')?'메뉴판 보기':'지점 상세·메뉴'};
  return {key:'detail',label:'상세 가이드'};
}

// F32: Non-cumulative delay preview computed ALWAYS from original baseline state
export function previewDelay(state,day,fromId,deltaMin){
  const n=Math.round(Number(deltaMin));
  if(!Number.isInteger(n)||!n||Math.abs(n)>720)throw new Error('1~720분 범위 안에서 조정하세요.');
  const baseItems=current(state).filter(e=>e.day===day);
  const startIdx=baseItems.findIndex(e=>e.id===fromId);
  if(startIdx<0)throw new Error('시작 일정을 선택하세요.');
  const out=structuredClone(state);
  const diffs=[];
  const impacts=[];
  const moved=new Map();

  for(const e of baseItems.slice(startIdx)){
    const [a,b]=range(e.time);
    if(locked(e)){moved.set(e.id,[a,b??a+1,false]);continue;}
    const na=a+n,nb=b===null?null:b+n;
    if(na<0||na>=1440||(nb!==null&&(nb<=na||nb>1440)))throw new Error(`'${e.title}' 시간이 하루 범위를 벗어납니다.`);
    const newTime=fmt(na)+(nb!==null?'–'+fmt(nb):'');
    moved.set(e.id,[na,nb??na+1,true]);
    if(BASE.some(x=>x.id===e.id))out.patches[e.id]={...out.patches[e.id],time:newTime};
    else{
      const idx=out.added.findIndex(x=>x.id===e.id);
      if(idx>=0)out.added[idx]={...out.added[idx],time:newTime};
    }
    diffs.push({id:e.id,title:e.title,oldTime:e.time,newTime,deltaMin:n,locked:false});
  }

  // Detect collisions with locked/fixed appointments & other items
  for(let i=0;i<baseItems.length;i++){
    const e=baseItems[i],[a,b]=moved.get(e.id)||(()=>{const [x,y]=range(e.time);return [x,y??x+1];})();
    for(let j=i+1;j<baseItems.length;j++){
      const f=baseItems[j],[c,d]=moved.get(f.id)||(()=>{const [x,y]=range(f.time);return [x,y??x+1];})();
      if(a<d&&c<b){
        const overlapMin=Math.min(b,d)-Math.max(a,c);
        const fFixed=locked(f),eFixed=locked(e);
        if(fFixed||eFixed){
          impacts.push({moving:eFixed?f:e,fixed:eFixed?e:f,shortByMin:overlapMin,reason:fFixed||eFixed?'고정 일정 충돌':'시간 겹침'});
        }else{
          impacts.push({moving:e,fixed:f,shortByMin:overlapMin,reason:'유동 일정 겹침'});
        }
      }
    }
  }

  return {out,diffs,impacts,clashesAfter:clashes(current(out).filter(e=>e.day===day))};
}

// F36: Honest attraction time-fit evaluation (missing wait/ride NEVER coerced to 0!)
export function evaluateAttractionFit(remainMin,{walkMin=null,waitMin=null,rideMin=null,bufferMin=10}={}){
  if(!Number.isFinite(remainMin))return {status:'missing',needMin:null,marginMin:null,label:'판단 정보 부족'};
  if(waitMin===null||waitMin===undefined||waitMin===''||rideMin===null||rideMin===undefined||rideMin===''){
    return {status:'missing',needMin:null,marginMin:null,label:'판단 정보 부족 (대기·탑승 시간 입력 필요)'};
  }
  const w=Number(walkMin??0),wait=Number(waitMin),r=Number(rideMin),buf=Number(bufferMin??0);
  if(![w,wait,r,buf].every(Number.isFinite)||w<0||wait<0||r<0||buf<0){
    return {status:'missing',needMin:null,marginMin:null,label:'판단 정보 부족'};
  }
  const needMin=w+wait+r+buf;
  const marginMin=remainMin-needMin;
  if(marginMin<0)return {status:'no',needMin,marginMin,label:`시간 부족 (${Math.abs(marginMin)}분 초과)`};
  if(marginMin<=10)return {status:'tight',needMin,marginMin,label:`여유 적음 (${marginMin}분 남음)`};
  return {status:'fit',needMin,marginMin,label:`이용 가능 (여유 ${marginMin}분)`};
}

// F41: Normalized search key (case-insensitive, NFKC full/half-width, strips whitespace)
export function normalizeSearch(s){
  return String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
}

// F41: Unified search across schedule, JP names, menus, transport, shopping (NO secrets/refCodes!)
export function searchAll(rawQuery,{items=[],details={},shoppingItems=[],vaultTitles=[]}={}){
  const q=normalizeSearch(rawQuery);
  if(!q)return [];
  const hits=[];
  for(const e of items){
    const d=details[e.id]||BASE_DETAILS[e.id]||{};
    const menuText=(d.menus||[]).map(m=>`${m.jp||''} ${m.ko||''}`).join(' ');
    const hay=[e.title,e.map,e.note,d.summary,d.line,d.fromStation,d.toStation,d.signature,menuText].join(' ');
    if(normalizeSearch(hay).includes(q)){
      hits.push({
        type:'item',
        id:e.id,
        day:e.day,
        title:e.title,
        meta:`DAY ${e.day} · ${e.time} · ${e.status||'계획'}`,
        item:e
      });
    }
  }
  for(const s of shoppingItems){
    const hay=[s.name,s.jp,s.cat,s.desc,s.limited].join(' ');
    if(normalizeSearch(hay).includes(q)){
      hits.push({
        type:'shopping',
        id:s.id,
        day:2,
        title:s.name,
        meta:`쇼핑 · ${s.cat} · ¥${(s.estPrice||0).toLocaleString('ko-KR')}`,
        shopping:s
      });
    }
  }
  // Only non-sensitive titles from vault (never refCode, note, attachments)
  for(const vt of vaultTitles){
    if(normalizeSearch(vt.title||'').includes(q)){
      hits.push({
        type:'vault',
        id:vt.id,
        day:null,
        title:vt.title,
        meta:'티켓 보관함 (세부 번호 비공개)',
        vaultId:vt.id
      });
    }
  }
  return hits.slice(0,40);
}

// F49: Privacy-audited share object & preview summary (explicit allowlist)
export function buildShareAudit(state){
  const s=state||{};
  const publicItems=effectiveItems(s);
  const customPhotos=Object.values(s.details||{}).reduce((sum,d)=>sum+(Array.isArray(d?.photos)?d.photos.length:0),0);
  const shared=[
    `일정 항목 ${publicItems.length}건 (시간·장소·상태·플랜 B 포함)`,
    `완료 체크 ${Object.values(s.done||{}).filter(Boolean).length}건`,
    `경비 기록 ${(s.expenses||[]).length}건 (환율 ${s.rate||830}원)`,
    `쇼핑 체크 ${(Object.keys(s.shopping?.entries||{}).length)}건`
  ];
  const privateOnly=[
    '예약번호 · 바우처 원본 · PDF/QR (기기 내 IndexedDB 보관함)',
    `여행 준비물 체크리스트 (${Object.values(s.prep||{}).filter(Boolean).length}건 완료 · 비공개)`,
    '관리자 인증 쿠키 · 로커 비밀번호 · 시뮬레이션 시각',
    ...(customPhotos?[`사용자 등록 상세 사진 메타데이터 ${customPhotos}장 (링크·권한 확인 권장)`]:[])
  ];
  return {shared,privateOnly};
}

// F01: Safe D-Day helper (never negative!)
export function dDayDisplay(tripStartDate,tripEndDate,todayStr){
  if(todayStr>=tripStartDate&&todayStr<=tripEndDate){
    const idx=TRIP.days.find(d=>d.date===todayStr)?.id||1;
    return {label:'여행 중',value:`DAY ${idx}`,phase:'during',day:idx};
  }
  const diff=Math.round((Date.parse(tripStartDate)-Date.parse(todayStr))/86400000);
  if(diff>0)return {label:'출발까지',value:`D-${diff}`,phase:'before',day:null};
  return {label:'여행 기록',value:'3박 4일',phase:'after',day:null};
}
