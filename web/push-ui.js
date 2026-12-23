// TOKYO 2027 V5.0 — Web Push Permission, Subscription & Target Overview UI
import {element as el,btn,panel,p,say} from './ui.js';
import {buildPushSchedule} from './v5.js';

function b64uToUint8(b64u){
  const s=String(b64u||'').replace(/-/g,'+').replace(/_/g,'/');
  const pad=s.length%4?'='.repeat(4-s.length%4):'';
  const bin=atob(s+pad);
  const out=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}

function isIosBrowser(){
  if(typeof navigator==='undefined')return false;
  return /iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}

function isStandalone(){
  if(typeof window==='undefined')return false;
  return window.matchMedia?.('(display-mode: standalone)').matches||window.navigator?.standalone===true;
}

export async function openPushSettings(allItems){
  const b=panel('중요 이동 알림');
  b.append(p('공항 출발·스카이라이너·디즈니씨 퇴장처럼 놓치면 안 되는 이동만 출발 15분 전에 한 번 알려 드립니다. 일반 식사·관광·중간 환승은 보내지 않습니다.'));

  const schedule=buildPushSchedule(allItems);
  const listBox=el('div','v5-push-list');
  for(const t of schedule){
    const d=new Date(t.sendAtMs+32400000).toISOString();
    const mmdd=d.slice(5,10).replace('-','.');
    const hhmm=d.slice(11,16);
    const utc=t.sendAtIsoUtc.slice(11,16)+' UTC';
    const row=el('div','v5-push-row');
    const left=el('div','v5-push-row-info');
    left.append(el('strong','',t.title),el('small','',`DAY ${t.day} · 예정 ${t.time.split(/[–~-]/)[0]} 출발`));
    const right=el('span','v5-push-time',`${mmdd} ${hhmm} JST`);
    right.title=`서버 UTC 기준 ${utc}`;
    row.append(left,right);
    listBox.append(row);
  }
  b.append(listBox);

  const statusBox=el('div','v5-push-status');
  const statusTitle=el('strong','','상태 확인 중…');
  const statusDesc=el('small','');
  statusBox.append(statusTitle,statusDesc);
  b.append(statusBox);

  const iosBox=el('div','v5-ios-guide');
  const needsHomeScreen=isIosBrowser()&&!isStandalone();
  iosBox.append(
    el('strong','',needsHomeScreen?'iPhone 홈 화면 추가 안내 (필수)':'iPhone / iPad 웹 푸시 안내'),
    el('p','','iOS Safari에서는 공유 버튼 → "홈 화면에 추가"로 설치한 웹앱에서만 백그라운드 푸시 알림을 받을 수 있습니다. 설치 전에도 일정 화면의 출발 카운트다운은 정상 표시됩니다.')
  );
  b.append(iosBox);

  const actions=el('div','toolgrid');
  b.append(actions);

  const supported=('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
  let cfg={configured:false,publicKey:''};
  try{
    const r=await fetch('/api/push/config',{cache:'no-store'});
    if(r.ok)cfg=await r.json();
  }catch{}

  const renderState=async()=>{
    actions.replaceChildren();
    if(!supported){
      statusTitle.textContent='이 브라우저는 웹 푸시를 지원하지 않습니다';
      statusDesc.textContent='일정 화면의 출발 카운트다운은 계속 이용할 수 있습니다.';
      return;
    }
    if(Notification.permission==='denied'){
      statusTitle.textContent='알림 권한이 차단됨';
      statusDesc.textContent='기기 설정에서 알림을 허용해 주세요. 일정 화면 카운트다운은 계속 표시됩니다.';
      return;
    }
    if(!cfg.configured){
      statusTitle.textContent='서버 푸시 키 설정 대기 중';
      statusDesc.textContent='Cloudflare Worker에 VAPID 비밀 키 설정 후 수신을 켤 수 있습니다. 일정 화면 카운트다운은 지금도 작동합니다.';
      return;
    }
    let reg=null,sub=null,serverSub=false;
    try{
      reg=await navigator.serviceWorker.ready;
      sub=await reg.pushManager.getSubscription();
      if(sub){
        const st=await fetch('/api/push/status',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({endpoint:sub.endpoint})
        });
        if(st.ok)serverSub=!!(await st.json()).subscribed;
      }
    }catch{}

    if(sub&&serverSub){
      statusTitle.textContent='중요 이동 알림 켜짐';
      statusDesc.textContent='사이트를 닫아도 예정 출발 15분 전에 이 기기로 한 번 발송됩니다.';
      actions.append(btn('알림 해제','button button-danger',async()=>{
        try{
          await fetch('/api/push/unsubscribe',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({endpoint:sub.endpoint})
          });
          await sub.unsubscribe();
          say('중요 이동 알림을 해제했습니다.');
          await renderState();
        }catch{
          say('해제 중 오류가 발생했습니다. 다시 시도해 주세요.');
        }
      }));
    }else{
      statusTitle.textContent='알림 꺼짐';
      statusDesc.textContent='아래 버튼을 눌러 직접 허용하면 이 기기에만 알림이 등록됩니다.';
      actions.append(btn('중요 이동 알림 허용','button button-primary',async()=>{
        try{
          const perm=await Notification.requestPermission();
          if(perm!=='granted'){
            say('알림 권한이 거부되었습니다. 일정 카운트다운은 계속 표시됩니다.');
            await renderState();
            return;
          }
          const swReg=await navigator.serviceWorker.ready;
          const nextSub=await swReg.pushManager.subscribe({
            userVisibleOnly:true,
            applicationServerKey:b64uToUint8(cfg.publicKey)
          });
          const res=await fetch('/api/push/subscribe',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify(nextSub.toJSON())
          });
          if(!res.ok)throw new Error('subscribe_failed');
          say('중요 이동 알림이 설정되었습니다.');
          await renderState();
        }catch{
          say('알림 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.');
        }
      }));
    }
  };
  await renderState();
}
