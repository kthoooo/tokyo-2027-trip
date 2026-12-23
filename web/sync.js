import {$,panel,action,p,element,read,write,say,copy,link} from './ui.js';
import {normalize,local} from './state.js';
import {buildShareAudit} from './v2.js';
export const viewer=new URLSearchParams(location.search).get('view')||'';
const key='tokyo-sync2',vk='tokyo-view-'+viewer;
export const cachedView=()=>read(vk)?.data;
export function sharing(get,apply){
 let meta=read(key,{}),busy=false,conflict=false,fail='',other=null,timer;
 const msg=$('notice');
 const record=()=>write(key,meta);
 const stamp=t=>local(t).replace('T',' ');
 function label(){
  $('sync').textContent=viewer?'공유 일정':conflict?'충돌 확인':meta.id?(meta.dirty?'저장 대기':'공유 중'):'동행 공유';
  const desc=viewer?'동행자용 · 읽기 전용'+(other?' · '+stamp(other.at):''):conflict?'다른 기기에서도 일정이 변경됐습니다. 동행 공유에서 선택하세요.':'';
  msg.textContent=[desc,fail].filter(Boolean).join(' · ');msg.hidden=!msg.textContent;
 }
 async function send(data){
  const r=await fetch('/api/trip',{method:data?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(10000),headers:viewer?{'X-Trip-View':viewer}:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
  if(!r.ok)throw Error(String(r.status));return r.json()
 }
 function payload(){
  const {patches,added,deleted,done,expenses,rate,details,planB,passes,disney,joypolis,shopping,prepaid}=get();
  const base={format:1,patches,added,deleted,done,expenses,rate};
  if(details&&Object.keys(details).length)base.details=details;
  if(planB&&Object.keys(planB).length)base.planB=planB;
  if(Array.isArray(passes)&&passes.length)base.passes=passes;
  if(disney&&Object.keys(disney).length)base.disney=disney;
  if(joypolis&&Object.keys(joypolis).length)base.joypolis=joypolis;
  if(shopping&&Object.keys(shopping).length)base.shopping=shopping;
  if(prepaid&&Object.keys(prepaid).length)base.prepaid=prepaid;
  return base;
 }
 function receive(r){
  if(!r.data)return;
  const s=normalize(r.data);
  apply(s);
  if(!viewer){meta={id:r.share,rev:r.revision,at:r.at};record()}
  else write(vk,r);
  conflict=false;
 }
 async function tick(op='auto'){
  if(busy||(!viewer&&!meta.id&&op==='auto')||conflict&&op==='auto')return;
  busy=true;
  try{
   if(viewer){
    const r=await send();if(other?.revision!==r.revision)receive(r);other=r;
   }else if(op==='check'||op==='auto'&&!meta.dirty){
    const r=await send();other=r;
    if(meta.id&&r.share!==meta.id){conflict=true}
    else if(meta.id&&r.revision!==meta.rev){
     if(meta.dirty||document.querySelector('dialog[open]:not(#panel)')||op!=='check'&&$('panel').open){if(meta.dirty)conflict=true}
     else receive(r);
    }
   }else{
    const data=payload(),r=await send({op:op==='auto'?'save':op,revision:op==='start'?other?.revision??0:meta.rev,share:meta.id,data});
    meta={rev:r.revision,id:r.share,at:r.at,dirty:!!r.share&&JSON.stringify(data)!==JSON.stringify(payload())};record();conflict=false;
   }
   fail='';
  }catch(e){
   if(e.message==='409'){conflict=true}
   fail=e.message==='401'?'동행 공유에는 관리자 로그인이 필요합니다.':e.message==='404'&&viewer?'이 링크는 만료되었거나 중지됐습니다.':e.message==='409'?'최신본을 다시 확인하세요.':viewer?'연결 대기 중 · 저장된 일정만 표시합니다.':'동기화 대기 중 · 이 기기에 저장됩니다.';
   if(viewer&&e.message==='404'){write(vk,null);apply(null);other=null}
  }finally{busy=false;label()}
 }
 async function open(){
  let b=panel('동행 공유');b.append(p('연결 상태 확인 중…'));
  if(busy){b.replaceChildren(p('동기화 중입니다.'),action('다시 확인',open));return}await tick(viewer?'auto':'check');
  if(!$('panel').open||$('panelTitle').textContent!=='동행 공유')return;
  b.replaceChildren();
  if(viewer){b.append(p('이 링크에서는 일정, 예약, 완료 표시, 경비를 볼 수 있습니다. 약 20초마다 새로고침합니다.'),action('지금 새로고침',open),link('내 일정으로 돌아가기','/'));if(fail)b.append(p(fail));return}
  const controls=element('div','toolgrid');
  b.append(p('공유를 켜면 아래 허용 항목만 관리자 계정에 저장됩니다. 전용 링크 수신자는 읽기만 할 수 있습니다.'),controls);
  // F49: Privacy separation preview (shared vs private-only)
  const audit=buildShareAudit(get());
  const auditGrid=element('div','share-audit-grid');
  const pubBox=element('div','share-audit-box');
  pubBox.append(element('strong','','공유할 내용'));
  const pubUl=element('ul');
  for(const line of audit.shared)pubUl.append(element('li','',line));
  pubBox.append(pubUl);
  const privBox=element('div','share-audit-box private');
  privBox.append(element('strong','','나만 보는 내용 (제외됨)'));
  const privUl=element('ul');
  for(const line of audit.privateOnly)privUl.append(element('li','',line));
  privBox.append(privUl);
  auditGrid.append(pubBox,privBox);
  b.append(auditGrid);
  if(fail||busy){
   b.append(p(fail||'저장 중입니다. 잠시 후 확인하세요.'));
   if(fail.includes('로그인'))controls.append(link('관리자 로그인','/owner-login'));
   controls.append(action('다시 확인',open));return
  }
  const doOp=async op=>{if(busy)return;await tick(op);if(!fail&&op==='stop')say('링크 공유를 중지했습니다.');if(fail){b.append(p(fail));return}await open()};
  if(other?.share&&(!meta.id||conflict)){
   b.append(p(stamp(other.at)+'에 저장된 일정이 있습니다. 불러오면 이 기기의 일정과 경비가 바뀝니다. 더보기에서 먼저 백업할 수 있습니다.'));
   controls.append(action('계정 일정 불러오기',()=>{if(confirm('계정에 저장된 일정과 경비를 불러올까요?')){receive(other);label();open()}},true))
  }
  if(!meta.id||conflict){
   controls.append(action(other?.share?'내 일정으로 새 링크 발급':'동행 공유 시작',()=>{if(!other?.revision||confirm('이 기기의 내용으로 계정 일정을 교체하고 기존 링크를 중지할까요?'))doOp('start')},!other?.share));
   if(conflict)controls.append(action('이 기기 연결 해제',()=>{meta={};record();conflict=false;label();open()}));
  }else{
   const url=location.origin+'/?view='+meta.id;
   controls.append(action('동행자 링크 복사',()=>copy(url),true),action('공유 중지',()=>{if(confirm('기존 링크를 비활성화할까요? 이미 저장한 파일은 회수되지 않습니다.'))doOp('stop')}));
   b.append(p('마지막 동기화 '+stamp(meta.at)+' · 다른 기기에서 관리자 로그인 후 이 메뉴에서 불러올 수 있습니다.'));controls.append(link('관리자 로그인 관리','/owner-login'));
   if(meta.dirty)controls.append(action('지금 동기화',()=>doOp('auto')));
  }
 }
 $('sync').onclick=open;label();
 const refresh=()=>{if(!document.hidden)tick()};
 setInterval(refresh,20000);addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);refresh();
 const markDirty=()=>{if(!viewer&&meta.id){meta.dirty=true;record();label();clearTimeout(timer);timer=setTimeout(()=>tick(),400)}};
 markDirty.isLinked=()=>!!(viewer||meta.id);
 markDirty.getShareId=()=>viewer||meta.id||'';
 markDirty.headers=()=>viewer?{'X-Trip-View':viewer}:{};
 return markDirty;
}
