export const $=id=>document.getElementById(id);
export const element=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
export const btn=(text,cls,fn)=>{const n=element('button',cls,text);n.type='button';n.addEventListener('click',fn);return n};
export function link(text,href,cls='mini-link'){const a=element('a',cls,text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
export const action=(label,fn,primary=false)=>btn(label,primary?'button button-primary':'button button-quiet',fn);
export const p=t=>element('p','dialog-desc',t);
export function panel(t,html=''){
 $('panelTitle').textContent=t;const box=$('panelBody');box.innerHTML=html;
 if(!$('panel').open)$('panel').showModal();
 $('panel').scrollTop=0;return box;
}
let timer;
export function say(t){
 const toast=$('toast');(document.querySelector('dialog[open]')||document.body).append(toast);toast.textContent=t;toast.hidden=false;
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
 const b=panel('길찾기');b.append(element('h3','',e.title),p(e.map));
 const g=element('div','toolgrid');g.append(link('대중교통',directions(e.map)),link('도보',directions(e.map,'walking')),link('장소 지도',mapUrl(e.map)),action('주소·상호 복사',()=>copy(e.map)));b.append(g,p('Google 지도에서 현재 위치를 출발지로 사용합니다.'));
}
