export const $=id=>document.getElementById(id);
export const element=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
export const btn=(text,cls,fn)=>{const n=element('button',cls,text);n.type='button';n.addEventListener('click',fn);return n};
export function link(text,href,cls='mini-link'){const a=element('a',cls,text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
export const action=(label,fn,primary=false)=>btn(label,primary?'button button-primary':'button button-quiet',fn);
export const p=t=>element('p','dialog-desc',t);

// Optimize Wikimedia Commons thumbnails by requested display width (250 / 500 / 960 / 1280)
export function thumbUrl(url,width=250){
 if(!url||typeof url!=='string')return '';
 if(url.includes('wikimedia.org/wikipedia/commons/thumb/')&&/\/\d+px-/.test(url)){
  return url.replace(/\/\d+px-/,`/${width}px-`);
 }
 return url;
}

export function attachSkeleton(img,fallbackUrl=''){
 img.classList.add('img-loading');
 const done=()=>img.classList.remove('img-loading');
 img.addEventListener('load',done,{once:true});
 img.addEventListener('error',()=>{
  if(fallbackUrl&&img.src!==fallbackUrl){
   img.src=fallbackUrl;
   img.addEventListener('load',done,{once:true});
   img.addEventListener('error',done,{once:true});
   return;
  }
  done();
 },{once:true});
 if(img.complete&&img.naturalWidth>0)done();
 return img;
}

function getToast(){
 let toast=$('toast');
 if(!toast){toast=element('div','toast');toast.id='toast';toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast)}
 return toast;
}
export function panel(t,html=''){
 const toast=$('toast');if(toast&&$('panel').contains(toast))document.body.append(toast);
 $('panel').classList.remove('is-map-split','is-workspace-sheet');
 $('panelTitle').textContent=t;const box=$('panelBody');box.innerHTML=html;
 if(!$('panel').open)$('panel').showModal();
 $('panel').scrollTop=0;return box;
}
const APP_VIEWS=[['disney','디즈니씨'],['joypolis','조이폴리스'],['expenses','경비'],['shopping','쇼핑'],['vault','티켓 보관함']];
let activeApp=null,savedAppReturnY=0,appSwitchCb=null;
export function setAppSwitchHandler(fn){appSwitchCb=fn;}
export function currentAppView(){return activeApp;}
export function closeAppView({fromPop=false,restoreScroll=true,goToPlan=false}={}){
 const view=$('appView');
 if(!view||view.hidden)return;
 const toast=$('toast');if(toast&&view.contains(toast))document.body.append(toast);
 view.hidden=true;
 activeApp=null;
 document.documentElement.classList.remove('v44-in-app');
 if(goToPlan){
  history.replaceState(null,'','#plan');
  requestAnimationFrame(()=>{
   const plan=$('plan');
   if(plan)plan.scrollIntoView({block:'start',behavior:'auto'});
   else window.scrollTo({top:0,behavior:'auto'});
  });
  return;
 }
 if(!fromPop&&APP_VIEWS.some(([k])=>location.hash==='#'+k)){
  history.replaceState(null,'','#plan');
 }
 if(restoreScroll){
  requestAnimationFrame(()=>window.scrollTo({top:savedAppReturnY||0,behavior:'auto'}));
 }
}
export function appHost(viewKey,title,html=''){
 const view=$('appView'),body=$('appViewBody'),ttl=$('appViewTitle'),tabs=$('appViewTabs');
 if(!view||!body)return panel(title,html);
 const toast=$('toast');if(toast&&($('panel')?.contains(toast)||view.contains(toast)))document.body.append(toast);
 if($('panel')?.open)$('panel').close();
 if($('detailDialog')?.open)$('detailDialog').close();
 const wasInApp=activeApp!==null;
 if(!wasInApp)savedAppReturnY=window.scrollY;
 const changed=activeApp!==viewKey;
 activeApp=viewKey;
 view.dataset.app=viewKey;
 if(ttl)ttl.textContent=title;
 if(tabs){
  tabs.replaceChildren(...APP_VIEWS.map(([k,lbl])=>{
   const b=btn(lbl,'v44-app-tab'+(k===viewKey?' active':''),()=>{if(appSwitchCb&&k!==viewKey)appSwitchCb(k)});
   b.setAttribute('aria-current',k===viewKey?'page':'false');
   return b;
  }));
 }
 const back=$('appBackBtn');
 if(back)back.onclick=()=>closeAppView({goToPlan:true});
 body.className='v44-app-body';
 body.innerHTML=html;
 view.hidden=false;
 document.documentElement.classList.add('v44-in-app');
 if(location.hash!=='#'+viewKey){
  if(wasInApp){
   history.replaceState({v44App:viewKey},'','#'+viewKey);
  }else{
   history.pushState({v44App:viewKey},'','#'+viewKey);
  }
 }
 if(changed)window.scrollTo({top:0,behavior:'auto'});
 return body;
}
let timer;
export function say(t){
 const toast=getToast();(document.querySelector('dialog[open]')||document.body).append(toast);toast.textContent=t;toast.hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3000);
}
export async function copy(t){
 try{await navigator.clipboard.writeText(t);say('복사했습니다.')}catch{prompt('길게 눌러 복사하세요.',t)}
}
export function download(name,body,type){
 const url=URL.createObjectURL(new Blob([body],{type})),a=element('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function read(k,f=null){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
export function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
export const mapUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
export const directions=(q,mode='transit',origin='')=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+'&travelmode='+mode+(origin?'&origin='+encodeURIComponent(origin):'');
export function paths(e){
 const b=panel('길찾기');b.append(element('h3','panel-place-title',e.title),p(e.map));
 const g=element('div','toolgrid');g.append(link('대중교통 길찾기',directions(e.map),'button button-primary'),link('도보 길찾기',directions(e.map,'walking'),'button button-quiet'),link('Google 지도 열기',mapUrl(e.map),'button button-quiet'),action('주소·상호 복사',()=>copy(e.map)));b.append(g,p('Google 지도에서 현재 위치를 출발지로 연결합니다.'));
}
