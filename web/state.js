import {BASE, CATEGORIES, STATUSES} from './itinerary.js';
export const KEY = 'tokyo-trip-2027-edits-v1';
const catSet = new Set(CATEGORIES.map(x=>x[0]));
const statusSet = new Set(STATUSES);
const fields = ['day','time','category','title','note','status','map','link','open','lock','coord'];
export const isHttpUrl = val => {if(!val)return true;try{return ['http:','https:'].includes(new URL(val).protocol)}catch{return false}};
export const PHOTO_KINDS = [
  ['food','음식'], ['menu','메뉴판'], ['interior','매장 내부'], ['exterior','매장 외부'],
  ['spot','포토스팟'], ['attraction','어트랙션/볼거리'], ['station','역 출입구'],
  ['platform','탑승 위치'], ['map','노선도'], ['other','기타']
];
export const DETAIL_FIELDS = ['summary','signature','recommended','price','hours','orderMethod','caution','highlights','routeOrder','duration','fromStation','toStation','exitInfo','boardingSpot','line','transfer','passInfo','checkIn','checkOut','facilities','sourceLabel','sourceUrl','verifiedAt'];
const photoKindSet = new Set(PHOTO_KINDS.map(x=>x[0]));
const detailTextLimits = {summary:600,signature:500,recommended:500,price:250,hours:250,orderMethod:400,caution:600,highlights:600,routeOrder:600,duration:150,fromStation:160,toStation:160,exitInfo:260,boardingSpot:260,line:220,transfer:450,passInfo:260,checkIn:140,checkOut:140,facilities:500,sourceLabel:200,sourceUrl:1000,verifiedAt:20};
export const detailKindFor = category => ['food','cafe'].includes(category)?'food':category==='transport'?'transport':category==='hotel'?'hotel':'attraction';
export const isSafeMediaUrl = val => {
  if(!val||typeof val!=='string')return false;
  if(/^\/api\/media\/[a-f0-9-]{36}$/.test(val))return true;
  try{return ['http:','https:'].includes(new URL(val).protocol)}catch{return false}
};
export function cleanPhoto(p){
  if(!p||typeof p!=='object'||Array.isArray(p))throw new Error('사진 형식이 올바르지 않습니다.');
  if(!isSafeMediaUrl(p.url)||p.url.length>1200)throw new Error('사진 주소는 http/https 또는 업로드 이미지여야 합니다.');
  const id=typeof p.id==='string'&&/^[\w-]{1,80}$/.test(p.id)?p.id:'ph-'+Math.random().toString(36).slice(2,10);
  const kind=photoKindSet.has(p.kind)?p.kind:'other';
  const caption=typeof p.caption==='string'?p.caption.slice(0,300):'';
  const source=typeof p.source==='string'?p.source.slice(0,250):'';
  const sourceUrl=typeof p.sourceUrl==='string'&&isHttpUrl(p.sourceUrl)?p.sourceUrl.slice(0,1000):'';
  const cover=!!p.cover;
  const menuItems=[];
  if(Array.isArray(p.menuItems)){
    for(const m of p.menuItems.slice(0,40)){
      if(!m||typeof m!=='object')continue;
      const jp=typeof m.jp==='string'?m.jp.trim().slice(0,120):'';
      const ko=typeof m.ko==='string'?m.ko.trim().slice(0,120):'';
      const price=typeof m.price==='string'?m.price.trim().slice(0,60):'';
      if(jp||ko||price)menuItems.push({jp,ko,price});
    }
  }
  const out={id,url:p.url,kind,caption,source,sourceUrl,cover};
  if(menuItems.length)out.menuItems=menuItems;
  return out;
}
export function cleanMenuRow(m){
  if(!m||typeof m!=='object'||Array.isArray(m))throw new Error('메뉴 형식이 올바르지 않습니다.');
  const jp=typeof m.jp==='string'?m.jp.trim().slice(0,120):'';
  const ko=typeof m.ko==='string'?m.ko.trim().slice(0,160):'';
  const price=typeof m.price==='string'?m.price.trim().slice(0,80):'';
  const rec=!!m.rec;
  if(!jp&&!ko)return null;
  return {jp,ko,price,rec};
}
export function cleanAttractionItem(a){
  if(!a||typeof a!=='object'||Array.isArray(a))throw new Error('어트랙션 정보 형식이 올바르지 않습니다.');
  const name=typeof a.name==='string'?a.name.trim().slice(0,120):'';
  const jp=typeof a.jp==='string'?a.jp.trim().slice(0,120):'';
  const order=typeof a.order==='string'?a.order.trim().slice(0,40):'';
  const feature=typeof a.feature==='string'?a.feature.trim().slice(0,400):'';
  if(!name&&!feature)return null;
  if(!name)throw new Error('어트랙션·스팟 이름을 입력하세요.');
  const photoUrl=typeof a.photoUrl==='string'&&a.photoUrl.trim()?a.photoUrl.trim():'';
  if(photoUrl&&(!isSafeMediaUrl(photoUrl)||photoUrl.length>1200))throw new Error('어트랙션 사진 주소가 올바르지 않습니다.');
  const photoSource=typeof a.photoSource==='string'?a.photoSource.trim().slice(0,250):'';
  const photoSourceUrl=typeof a.photoSourceUrl==='string'?a.photoSourceUrl.trim().slice(0,1000):'';
  if(photoSourceUrl&&!isHttpUrl(photoSourceUrl))throw new Error('어트랙션 사진 출처 링크는 http 또는 https 주소여야 합니다.');
  const out={name,jp,order,feature};
  if(photoUrl){out.photoUrl=photoUrl;if(photoSource)out.photoSource=photoSource;if(photoSourceUrl)out.photoSourceUrl=photoSourceUrl;}
  return out;
}
export function cleanDetail(src){
  if(!src||typeof src!=='object'||Array.isArray(src))throw new Error('상세 정보 형식이 올바르지 않습니다.');
  const out={};
  if(['food','attraction','transport','hotel'].includes(src.kind))out.kind=src.kind;
  for(const f of DETAIL_FIELDS){
    if(!Object.hasOwn(src,f)||src[f]===undefined||src[f]===null)continue;
    if(typeof src[f]!=='string'||src[f].length>detailTextLimits[f])throw new Error('상세 정보 글자 수 또는 형식 오류');
    const v=src[f].trim();
    if(f==='sourceUrl'&&!isHttpUrl(v))throw new Error('출처 링크는 http 또는 https 주소여야 합니다.');
    if(f==='verifiedAt'&&v&&!validDate(v))throw new Error('확인 날짜는 YYYY-MM-DD 형식이어야 합니다.');
    out[f]=v;
  }
  if(Object.hasOwn(src,'photos')&&src.photos!==undefined){
    if(!Array.isArray(src.photos))throw new Error('사진 목록 형식이 올바르지 않습니다.');
    let hasCover=false;
    out.photos=src.photos.slice(0,20).map(x=>{
      const ph=cleanPhoto(x);
      if(ph.cover){if(hasCover)ph.cover=false;else hasCover=true;}
      return ph;
    });
    if(out.photos.length&&!hasCover)out.photos[0].cover=true;
  }
  if(Object.hasOwn(src,'menus')&&src.menus!==undefined){
    if(!Array.isArray(src.menus))throw new Error('메뉴 목록 형식이 올바르지 않습니다.');
    out.menus=src.menus.slice(0,40).map(cleanMenuRow).filter(Boolean);
  }
  if(Object.hasOwn(src,'attractions')&&src.attractions!==undefined){
    if(!Array.isArray(src.attractions))throw new Error('어트랙션 목록 형식이 올바르지 않습니다.');
    out.attractions=src.attractions.slice(0,20).map(cleanAttractionItem).filter(Boolean);
  }
  return out;
}
export function mergeDetail(base,override,category){
  const kind=override?.kind||base?.kind||detailKindFor(category);
  const out={kind,photos:[],menus:[],attractions:[]};
  for(const f of DETAIL_FIELDS){
    if(override&&Object.hasOwn(override,f))out[f]=override[f];
    else if(base&&Object.hasOwn(base,f))out[f]=base[f];
    else out[f]='';
  }
  const photos=override&&Object.hasOwn(override,'photos')?override.photos:(base?.photos||[]);
  out.photos=photos.map(p=>({...p,menuItems:p.menuItems?p.menuItems.map(m=>({...m})):undefined}));
  const menus=override&&Object.hasOwn(override,'menus')?override.menus:(base?.menus||[]);
  out.menus=menus.map(m=>({...m}));
  const attractions=override&&Object.hasOwn(override,'attractions')?override.attractions:(base?.attractions||[]);
  out.attractions=attractions.map(a=>({...a}));
  return out;
}
export function setDetail(s,id,next,base={}){
  if(!s.details)s.details={};
  const cleaned=cleanDetail(next);
  const diff={};
  if(cleaned.kind&&cleaned.kind!==base.kind)diff.kind=cleaned.kind;
  for(const f of DETAIL_FIELDS){
    if(!Object.hasOwn(cleaned,f))continue;
    const bv=(base[f]||'').trim();
    if(cleaned[f]!==bv)diff[f]=cleaned[f];
  }
  if(Object.hasOwn(cleaned,'photos')){
    const basePhotos=(base.photos||[]).map(cleanPhoto);
    if(JSON.stringify(cleaned.photos)!==JSON.stringify(basePhotos))diff.photos=cleaned.photos;
  }
  if(Object.hasOwn(cleaned,'menus')){
    const baseMenus=(base.menus||[]).map(cleanMenuRow).filter(Boolean);
    if(JSON.stringify(cleaned.menus)!==JSON.stringify(baseMenus))diff.menus=cleaned.menus;
  }
  if(Object.hasOwn(cleaned,'attractions')){
    const baseAttrs=(base.attractions||[]).map(cleanAttractionItem).filter(Boolean);
    if(JSON.stringify(cleaned.attractions)!==JSON.stringify(baseAttrs))diff.attractions=cleaned.attractions;
  }
  if(Object.keys(diff).length)s.details[id]=diff;
  else delete s.details[id];
}
export const empty = () => ({format:1, patches:{}, added:[], deleted:[], done:{}, prep:{}, tab:1, expenses:[], rate:830, details:{}});
const known = new Set(BASE.map(e=>e.id));
const textFields = {time:40,title:120,note:1300,map:250,link:1200,open:10,coord:48};
export const startMinutes = time => {const m=String(time).match(/^(\d{1,2}):(\d{2})/);return m&&+m[1]<24&&+m[2]<60?+m[1]*60 + +m[2]:Infinity};
function cleanFields(src,partial=false){
  if(!src||typeof src!=='object'||Array.isArray(src))throw new Error('일정 형식이 올바르지 않습니다.');
  const out={};
  for(const field of fields){
    if(!Object.hasOwn(src,field)){if(partial)continue;if(['open','lock','coord'].includes(field)){out[field]=field==='lock'?false:'';continue;}throw new Error('필수 일정 정보가 빠져 있습니다.')}
    const val=src[field];
    if(field==='lock'){if(typeof val!=='boolean')throw new Error('잠금 상태 오류')}
    else if(field==='day'){if(![1,2,3,4].includes(val))throw new Error('일차 값 오류');}
    else if(field==='category'){if(!catSet.has(val))throw new Error('일정 종류 오류')}
    else if(field==='status'){if(!statusSet.has(val))throw new Error('예약 상태 오류')}
    else if(typeof val!=='string'||val.length>textFields[field])throw new Error('일정 글자 수 또는 형식 오류');
    if(field==='time')range(val);
    if(field==='open'&&val&&!validDate(val))throw new Error('예약 오픈일을 확인하세요.');
    if(field==='coord'&&val&&!coordinates(val))throw new Error('위도, 경도 순으로 입력하세요.');
    if(field==='title'&&!val.trim())throw new Error('일정 제목이 비어 있습니다.');
    if(field==='link'&&!isHttpUrl(val))throw new Error('링크에는 http 또는 https 주소만 사용할 수 있습니다.');
    out[field]=val;
  }
  return out;
}
function boolRecords(x){const out={};if(x&&typeof x==='object'&&!Array.isArray(x))for(const [k,v] of Object.entries(x).slice(0,2000))if(/^[\w-]{1,100}$/.test(k)&&k!=='__proto__'&&typeof v==='boolean')out[k]=v;return out;}
export function normalize(s){
  if(!s||s.format!==1||typeof s!=='object')throw new Error('지원하지 않는 백업 형식입니다.');
  const a=empty();
  if(s.patches&&typeof s.patches==='object')for(const [id,patch] of Object.entries(s.patches))if(known.has(id))a.patches[id]=cleanFields(patch,true);
  if(Array.isArray(s.added)){const ids=new Set(known);for(const e of s.added.slice(0,2000)){if(!e||typeof e.id!=='string'||!/^user-[\w-]{1,80}$/.test(e.id)||ids.has(e.id))throw new Error('추가 일정 ID 오류');ids.add(e.id);a.added.push({id:e.id,...cleanFields(e)})}}
  if(Array.isArray(s.deleted))a.deleted=[...new Set(s.deleted.filter(id=>known.has(id)))];
  if(s.expenses!==undefined){
    if(!Array.isArray(s.expenses)||s.expenses.length>1000)throw new Error('경비 목록 오류');
    a.expenses=s.expenses.map(expense);
  }
  if(typeof s.rate==='number'&&s.rate>0&&s.rate<=100000)a.rate=s.rate;
  if(s.details&&typeof s.details==='object'&&!Array.isArray(s.details)){
    for(const [id,d] of Object.entries(s.details).slice(0,200)){
      if(id==='__proto__'||(!known.has(id)&&!/^user-[\w-]{1,80}$/.test(id)))continue;
      if(d&&typeof d==='object')a.details[id]=cleanDetail(d);
    }
  }
  a.done=boolRecords(s.done);a.prep=boolRecords(s.prep);a.tab=[1,2,3,4].includes(s.tab)?s.tab:1;
  return a;
}
export function current(s){return [...BASE.filter(e=>!s.deleted.includes(e.id)).map(e=>({...e,...s.patches[e.id]})),...s.added].sort((a,b)=>a.day-b.day||startMinutes(a.time)-startMinutes(b.time))}
export function update(s,id,data){
  const p=cleanFields(data);
  const old=BASE.find(e=>e.id===id);
  if(old){const patch={};for(const f of fields)if(old[f]!==p[f])patch[f]=p[f];if(Object.keys(patch).length)s.patches[id]=patch;else delete s.patches[id];}
  else if(id){const i=s.added.findIndex(e=>e.id===id);if(i<0)throw new Error('일정을 찾지 못했습니다.');s.added[i]={id,...p}}
  else{const uid='user-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);s.added.push({id:uid,...p})}
}
export function remove(s,id){if(known.has(id)){s.deleted.push(id);delete s.patches[id]}else s.added=s.added.filter(e=>e.id!==id);delete s.done[id];if(s.details)delete s.details[id]}
export const booked=e=>['예약 완료','구매 완료'].includes(e.status);
export const pending=e=>['예약 전','예매 전','예약 미확인'].includes(e.status);
export const locked=e=>booked(e)||e.lock;
export const fmt=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export const local=(ms=Date.now())=>new Date(ms+32400000).toISOString().slice(0,16);
export const daysTo=(day,today=local().slice(0,10))=>Math.round((Date.parse(day)-Date.parse(today))/86400000);
export const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function coordinates(s){
 const parts=s.split(',').map(x=>x.trim());
 if(parts.length!==2||!parts.every(x=>/^-?\d+(\.\d+)?$/.test(x)))return null;
 const [lat,lon]=parts.map(Number);return Math.abs(lat)<=85&&Math.abs(lon)<=180?[lat,lon]:null;
}
export function range(t){
 const m=t.match(/^([01]?\d|2[0-3]):([0-5]\d)\s*(경|전후|쯤)?(?:\s*[-–—~〜～]\s*(?:([01]?\d|2[0-3]):([0-5]\d)\s*(경|전후|쯤)?)?)?$/);
 if(!m)throw Error('시간은 09:30 또는 09:30–10:30 형식으로 입력하세요.');
 const a=+m[1]*60 + +m[2], b=m[4]===undefined?null:((+m[4]*60 + +m[5])||1440);
 if(b!==null&&b<=a)throw Error('종료 시각은 시작 시각보다 늦어야 합니다. 자정은 00:00으로 입력하세요.');
 return [a,b];
}
export function clashes(items){
 const pairs=[];
 items.forEach((e,i)=>{
  const [a,b]=range(e.time);
  for(const f of items.slice(i+1)){
   if(e.day!==f.day)continue;
   const [c,d]=range(f.time);
   if(a===c&&((b===null)!==(d===null)))continue;
   if(a<(d??c+1)&&c<(b??a+1))pairs.push([e,f]);
  }
 });return pairs;
}
export function delay(s,day,id,n){
 if(!Number.isInteger(n)||!n||Math.abs(n)>720)throw Error('1~720분 범위 안에서 조정하세요.');
 const out=structuredClone(s),items=current(s).filter(e=>e.day===day),index=items.findIndex(e=>e.id===id);
 if(index<0)throw Error('시작 일정을 선택하세요.');
 const changes=[];
 for(const e of items.slice(index)){
  if(locked(e))continue;
  const [a,b]=range(e.time);
  if(a+n<0||a+n>=1440||(b&&b+n>1440))throw Error(e.title+' 일정이 날짜를 벗어납니다. 개별 수정하세요.');
  const time=e.time.replace(/\d{1,2}:\d{2}/g,x=>fmt((startMinutes(x)===0&&b===1440&&a!==0?1440:startMinutes(x))+n));
  update(out,e.id,{...e,time});changes.push([e,time]);
 }
 const conflicts=clashes(current(out).filter(e=>e.day===day)).filter(pair=>pair.some(x=>changes.some(([e])=>e.id===x.id)));
 return {out,changes,conflicts};
}
export function expense(x){
 if(!x||typeof x.title!=='string'||!x.title.trim()||x.title.length>100||![1,2,3,4].includes(x.day)||![0,1].includes(x.payer)||!['both','a','b'].includes(x.for)||!Number.isSafeInteger(x.yen)||x.yen<1||x.yen>99999999)throw Error('경비의 항목과 금액을 확인하세요.');
 return {title:x.title,day:x.day,payer:x.payer,for:x.for,yen:x.yen};
}
export function ledger(xs){
 let total=0,paid=0,share=0;const days=[0,0,0,0];
 for(const x of xs){days[x.day-1]+=x.yen;total+=x.yen;if(!x.payer)paid+=x.yen;share+=x.for==='a'?x.yen:x.for==='b'?0:x.yen/2}
 return {total,days,paid,net:paid-Math.ceil(share)};
}
export function live(items,minute){
 let now,next;
 for(let i=0;i<items.length;i++){
  const e=items[i],[a,b]=range(e.time);
  if(a>minute){next=e;break}
  const end=b??(items[i+1]?startMinutes(items[i+1].time):1440);
  if(minute<end)now={e,end};
 }
 return {now,next};
}
