import {BASE,TRIP} from './itinerary.js';
import {coordinates} from './state.js';
import {$,element as el,btn,link,directions,panel,p,mapUrl,copy} from './ui.js';
// Approximate area centroids, not navigation points.
const places={
 P:['서울',37.52,127.13],F:['인천',37.45,126.45],N:['나리타',35.772,140.39],D:['닛포리',35.728,139.771],S:['신바시',35.666,139.758],O:['오다이바',35.629,139.776],H:['숙소',35.728,139.784],I:['이리야',35.721,139.785],
 T:['츠키지',35.665,139.771],A:['아자부다이',35.661,139.741],J:['신주쿠',35.694,139.702],R:['하라주쿠',35.671,139.703],B:['시부야',35.659,139.701],C:['핫초보리',35.675,139.777],M:['마이하마',35.636,139.883],L:['디즈니씨',35.626,139.886],Y:['도요스',35.655,139.796],W:['만요클럽',35.646,139.785],K:['아키하바라',35.699,139.774],G:['간다',35.694,139.772],E:['오카치마치',35.706,139.774],U:['도쿄역',35.681,139.767]
};
const ID_AREA={
 'd1-02':'P','d1-03':'F','d1-04':'N','d1-05':'N','d1-06':'D','d1-07':'S','d1-08':'O','d1-09':'O','d1-10':'D','d1-13':'D','d1-15':'D','d1-16':'D','d1-12':'H',
 'd2-01':'I','d2-02':'T','d2-03':'A','d2-04':'A','d2-05':'J','d2-06':'J','d2-07':'J','d2-08':'J','d2-09':'J','d2-10':'R','d2-11':'R','d2-12':'B','d2-13':'B','d2-14':'B','d2-15':'B','d2-16':'B','d2-17':'B','d2-18':'H',
 'd3-01':'I','d3-02':'C','d3-03':'M','d3-04':'L','d3-06':'L','d3-07':'Y','d3-08':'Y','d3-09':'W','d3-10':'W','d3-11':'H',
 'd4-01':'H','d4-02':'D','d4-03':'D','d4-04':'K','d4-05':'G','d4-06':'E','d4-07':'E','d4-08':'U','d4-09':'U','d4-10':'D','d4-11':'N','d4-12':'N','d4-13':'F'
};
const known=new Map(BASE.map(e=>[e.map,places[ID_AREA[e.id]]]).filter(([q,a])=>q&&a));
export function stops(items){
 const out=[];
 for(const e of items){
  const coord=coordinates(e.coord||'')||coordinates(e.map||'');
  const place=coord?[e.title,...coord]:known.get(e.map);
  if(!e.map&&!place)continue;
  const [name,lat,lon]=place||[e.title];
  const last=out.at(-1);
  if(last&&last.name===name&&last.lat===lat&&last.lon===lon)last.list.push(e);
  else out.push({name,lat,lon,list:[e]});
 }return out;
}
// F14 & F38: Split map layout on desktop (42% list / 58% map) + hover/focus highlight + recursion-safe selection
export function mapPanel(items,day,onPickDay=null){
 const pts=stops(items);
 const b=panel('DAY '+day+' 동선 지도','<div id="mapdaybar" class="map-daybar"></div><div class="v2-map-split"><div class="v2-map-side" id="mapSide"></div><div class="v2-map-main"><div id="mapcanvas"></div><div id="maptools"></div></div></div>');
 $('panel').classList.add('is-map-split');
 if(onPickDay){
  const bar=$('mapdaybar');
  TRIP.days.forEach(d=>{
   const db=btn('DAY '+d.id+' · '+d.label.slice(0,5),'filter'+(d.id===day?' active':''),()=>onPickDay(d.id));
   bar.append(db);
  });
 }else $('mapdaybar').hidden=true;
 const map=$('mapcanvas'),tools=$('maptools'),side=$('mapSide');
 const leg=el('div');leg.id='leg';
 const geo=pts.filter(x=>x.lat!=null);
 const list=el('div','stoplist');
 side.append(list,leg);
 const xlon=x=>(x.lon+180)/360,ylat=x=>(1-Math.asinh(Math.tan(x.lat*Math.PI/180))/Math.PI)/2;
 let zoom=11,cx=.89,cy=.39,selected=0,hoverIdx=-1,syncing=false,userPos=null,locStatus='';
 function fit(region=false){
  if(!geo.length)return;
  const group=region?geo.filter(x=>x.lon>138&&x.lon<140):geo;if(!group.length)return;const xs=group.map(xlon),ys=group.map(ylat);
  cx=(Math.max(...xs)+Math.min(...xs))/2;cy=(Math.max(...ys)+Math.min(...ys))/2;
  zoom=Math.max(1,Math.min(14,Math.floor(Math.log2(Math.min((map.clientWidth-68)/(Math.max(...xs)-Math.min(...xs)),(map.clientHeight-70)/(Math.max(...ys)-Math.min(...ys)))/256))));
 }
 function draw(){
  map.replaceChildren();if(!geo.length){map.append(p('좌표가 없습니다. 아래에서 장소별 지도를 열어보세요.'));return}
  const size=256*2**zoom,ox=cx*size-map.clientWidth/2,oy=cy*size-map.clientHeight/2;
  if(navigator.onLine)for(let i=Math.floor(ox/256);i<=(ox+map.clientWidth)/256;i++)for(let j=Math.floor(oy/256);j<=(oy+map.clientHeight)/256;j++){
   if(i<0||j<0||i>=2**zoom||j>=2**zoom)continue;
   const tile=el('img','tile');tile.alt='';tile.src='https://tile.openstreetmap.org/'+zoom+'/'+i+'/'+j+'.png';tile.draggable=false;tile.onerror=()=>tile.hidden=true;
   Object.assign(tile.style,{left:i*256-ox+'px',top:j*256-oy+'px'});map.append(tile)
  }
  const pos=x=>[xlon(x)*size-ox,ylat(x)*size-oy];
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const line=document.createElementNS(svg.namespaceURI,'polyline');
  line.setAttribute('points',geo.map(x=>pos(x).join(',')).join(' '));line.setAttribute('stroke','#B74640');line.setAttribute('stroke-width','3');line.setAttribute('stroke-dasharray','6 4');line.setAttribute('fill','none');svg.append(line);map.append(svg);
  const drawn=[];
  geo.forEach(x=>{
   const i=pts.indexOf(x),[a,d]=pos(x),mark=btn(i+1,'pin'+(i===selected?' picked':'')+(i===hoverIdx?' hovered':''),()=>select(i,true));
   let px=a,py=d;
   if(a>=0&&d>=0&&a<=map.clientWidth&&d<=map.clientHeight){
    for(let k=0;k<100&&drawn.some(([x,y])=>Math.hypot(px-x,py-y)<31);k++){
     const rad=32*(1+Math.floor(k/10));
     px=Math.min(map.clientWidth-16,Math.max(16,a+Math.cos(k*2.4)*rad));py=Math.min(map.clientHeight-25,Math.max(16,d+Math.sin(k*2.4)*rad));
    }
    if(px!==a||py!==d){
     const stem=document.createElementNS(svg.namespaceURI,'line');
     for(const [k,v] of Object.entries({x1:a,x2:px,y1:d,y2:py,stroke:'#214f49','stroke-width':1.5}))stem.setAttribute(k,v);svg.append(stem)
    }
    drawn.push([px,py]);
   }
   mark.style.left=px+'px';mark.style.top=py+'px';mark.title=x.name;mark.setAttribute('aria-label',(i+1)+' '+x.name);map.append(mark);
  });
  // Local-only live user GPS dot (NEVER uploaded or shared with companions!)
  if(userPos){
   const [ux,uy]=pos(userPos);
   if(ux>=-16&&uy>=-16&&ux<=map.clientWidth+16&&uy<=map.clientHeight+16){
    const me=el('div','v5-user-gps-dot');
    me.setAttribute('aria-label','내 현재 위치 (이 기기에서만 표시)');
    me.title='내 위치 (공유 안 됨)';
    me.style.left=ux+'px';me.style.top=uy+'px';
    map.append(me);
   }
  }
  map.append(link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright','attrib'));
 }
 function select(i,focus){
  if(syncing)return;syncing=true;
  try{
   selected=i;const pt=pts[i];if(!pt)return;
   if(focus&&pt.lat!=null){cx=xlon(pt);cy=ylat(pt);zoom=Math.max(zoom,12)}
   leg.replaceChildren(el('strong','',(i+1)+' · '+pt.name));
   for(const e of pt.list){
    const row=el('div','maprow');row.append(el('span','',e.time+' '+e.title));
    if(e.map)row.append(link('지도',mapUrl(e.map)),btn('복사','mini-link',()=>copy(e.map)));
    leg.append(row);
   }
   const from=pt.list.at(-1).map,to=pts[i+1]?.list[0].map;
   if(from&&to&&!(pt.lon&&pts[i+1]?.lon&&Math.abs(pt.lon-pts[i+1]?.lon)>5))leg.append(link('다음 구간 대중교통',directions(to,'transit',from)),link('도보',directions(to,'walking',from)));
   [...list.children].forEach((n,j)=>n.classList.toggle('active',i===j));draw();
  }finally{syncing=false}
 }
 pts.forEach((x,i)=>{
  const sb=btn((i+1)+' '+x.name,'filter',()=>select(i,true));
  sb.onmouseenter=sb.onfocus=()=>{hoverIdx=i;map.querySelectorAll('.pin').forEach(pin=>{if(pin.textContent===String(i+1))pin.classList.add('hovered')})};
  sb.onmouseleave=sb.onblur=()=>{hoverIdx=-1;map.querySelectorAll('.pin.hovered').forEach(pin=>pin.classList.remove('hovered'))};
  list.append(sb);
 });
 const locNote=el('p','dialog-desc v5-gps-note','내 위치는 허용 시 이 기기 지도에만 표시되며 동행과 공유되지 않습니다.');
 const requestMyLocation=()=>{
  if(!navigator.geolocation){locNote.textContent='이 브라우저는 위치 확인을 지원하지 않습니다. 동선과 장소 목록은 계속 이용할 수 있습니다.';return}
  locNote.textContent='현재 위치를 확인하는 중…';
  navigator.geolocation.getCurrentPosition(posObj=>{
   userPos={lat:posObj.coords.latitude,lon:posObj.coords.longitude};
   locStatus='ok';
   cx=xlon(userPos);cy=ylat(userPos);zoom=Math.max(zoom,13);
   locNote.textContent='현재 위치가 파란 점으로 표시됩니다 (이 기기 전용 · 공유 안 됨).';
   draw();
  },()=>{
   locStatus='denied';
   locNote.textContent='위치 접근이 거부되었거나 지연되었습니다. 동선과 장소 목록은 그대로 이용할 수 있습니다.';
  },{enableHighAccuracy:false,timeout:7000,maximumAge:30000});
 };
 tools.append(btn('내 위치','mini-link',requestMyLocation),btn('도쿄 중심','mini-link',()=>{fit(true);draw()}),btn('전체 보기','mini-link',()=>{fit();draw()}),...['−','+'].map((s,i)=>btn(s,'mini-link',()=>{zoom=Math.min(17,Math.max(1,zoom+(i?1:-1)));draw()})));
 let drag;
 map.onpointerdown=e=>{if(!e.target.closest('button,a')){drag=[e.clientX,e.clientY];map.setPointerCapture(e.pointerId)}};
 map.onpointerup=e=>{if(drag){cx-=(e.clientX-drag[0])/(256*2**zoom);cy-=(e.clientY-drag[1])/(256*2**zoom);drag=null;draw()}};
 map.onpointercancel=()=>drag=null;
 b.append(locNote,p('번호는 방문 순서입니다. 점선은 권역의 개략적 직선 연결이며 실제 도보·대중교통 경로는 구간별 길찾기에서 확인하세요. 좌표가 없는 장소는 목록에만 표시됩니다.'));
 if(!pts.length)leg.append(p('지도 검색어나 좌표를 입력한 일정이 없습니다.'));
 fit();fit(true);select(Math.max(0,pts.indexOf(geo.find(x=>x.lon>138&&x.lon<140)||geo[0])),false)
}
