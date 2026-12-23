// Feature #3: Local-Only Reservation & Ticket Vault (IndexedDB — NEVER sent to server)
import {$,element as el,btn,action,link,panel,appHost,copy,p,say} from './ui.js';
import {TRIP} from './itinerary.js';
import {openLightbox} from './gallery.js';

const DB_NAME='tokyo-2027-vault-v1';
const DB_VERSION=1;
const STORE='vouchers';
const LS_FALLBACK='tokyo-2027-vault-text-v1';
const MAX_FILE_BYTES=8*1024*1024;

export const VAULT_CATEGORIES=[
  ['flight','항공권'],
  ['hotel','숙소 예약 확인서'],
  ['skyliner','스카이라이너 승차권'],
  ['disney','디즈니씨 입장권'],
  ['joypolis','조이폴리스 이용권'],
  ['restaurant','식당 예약 확인서'],
  ['other','기타 예약 증빙 자료']
];

const catLabel=k=>VAULT_CATEGORIES.find(x=>x[0]===k)?.[1]||'기타';

function readFallback(){
  try{const raw=localStorage.getItem(LS_FALLBACK);const arr=raw?JSON.parse(raw):[];return Array.isArray(arr)?arr:[]}catch{return []}
}
function writeFallback(arr){
  try{localStorage.setItem(LS_FALLBACK,JSON.stringify(arr));return true}catch{return false}
}
function openDb(){
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==='undefined'){reject(new Error('이 브라우저는 기기 내 IndexedDB를 지원하지 않습니다.'));return}
    let settled=false;
    const done=(fn,val)=>{if(!settled){settled=true;fn(val)}};
    let req;
    try{req=indexedDB.open(DB_NAME,DB_VERSION)}catch(err){done(reject,err||new Error('보관함 초기화 오류'));return}
    req.onupgradeneeded=()=>{
      try{
        const db=req.result;
        if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'});
      }catch(err){done(reject,err)}
    };
    req.onblocked=()=>done(reject,new Error('다른 탭이 보관함을 사용 중입니다. 다른 탭을 닫고 다시 시도하세요.'));
    req.onsuccess=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains(STORE)){
        db.close();
        done(reject,new Error('보관함 저장소 구조 오류'));
        return;
      }
      done(resolve,db);
    };
    req.onerror=()=>done(reject,req.error||new Error('보관함을 열지 못했습니다. (시크릿 모드/저장 권한 확인)'));
  });
}

async function listVouchers(){
  const textOnly=readFallback();
  let idbRows=[];
  try{
    const db=await openDb();
    try{
      idbRows=await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readonly');
        const req=tx.objectStore(STORE).getAll();
        req.onsuccess=()=>resolve(req.result||[]);
        req.onerror=()=>reject(req.error);
        tx.onabort=()=>reject(tx.error||new Error('보관함을 읽지 못했습니다.'));
      });
    }finally{db.close()}
  }catch(err){
    if(!textOnly.length&&typeof indexedDB==='undefined')throw err;
  }
  const map=new Map();
  for(const r of textOnly)if(r?.id)map.set(r.id,r);
  for(const r of idbRows)if(r?.id)map.set(r.id,r);
  return [...map.values()].sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
}

async function putVoucher(rec){
  const clean={
    id:String(rec.id),
    category:String(rec.category||'other'),
    itemId:String(rec.itemId||''),
    title:String(rec.title||'').trim(),
    refCode:String(rec.refCode||'').trim(),
    note:String(rec.note||'').trim(),
    attachments:Array.isArray(rec.attachments)?rec.attachments:[],
    updatedAt:Number(rec.updatedAt)||Date.now()
  };
  let idbErr=null;
  try{
    const db=await openDb();
    try{
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readwrite');
        const putReq=tx.objectStore(STORE).put(clean);
        putReq.onerror=()=>reject(putReq.error||new Error('레코드 저장 실패'));
        tx.oncomplete=()=>resolve();
        tx.onerror=()=>reject(tx.error||new Error('저장 공간이 부족하거나 저장에 실패했습니다.'));
        tx.onabort=()=>reject(tx.error||new Error('저장이 취소되었습니다.'));
      });
      // Remove any older localStorage fallback copy for the same ID once stored in IndexedDB
      const fb=readFallback();
      if(fb.some(x=>x.id===clean.id))writeFallback(fb.filter(x=>x.id!==clean.id));
      return {rec:clean,storage:'idb'};
    }finally{db.close()}
  }catch(err){
    idbErr=err;
  }
  // Fallback for text-only records (title + refCode without attachments) when IndexedDB is blocked/fails
  if(!clean.attachments.length){
    const fb=readFallback().filter(x=>x.id!==clean.id);
    fb.push({...clean,attachments:[]});
    if(writeFallback(fb))return {rec:clean,storage:'local'};
  }
  const msg=idbErr?.name==='QuotaExceededError'
    ?'기기 저장 공간이 부족합니다. 파일 크기를 줄이거나 오래된 증빙을 삭제하세요.'
    :'보관함에 저장하지 못했습니다: '+(idbErr?.message||'브라우저 저장 권한을 확인하세요.');
  throw new Error(msg);
}

async function deleteVoucher(id){
  let removed=false;
  const fb=readFallback();
  if(fb.some(x=>x.id===id)){writeFallback(fb.filter(x=>x.id!==id));removed=true}
  try{
    const db=await openDb();
    try{
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete=()=>resolve();
        tx.onerror=()=>reject(tx.error||new Error('삭제에 실패했습니다.'));
        tx.onabort=()=>reject(tx.error||new Error('삭제가 취소되었습니다.'));
      });
      removed=true;
    }finally{db.close()}
  }catch(err){
    if(!removed)throw new Error('삭제하지 못했습니다: '+(err?.message||'다시 시도해 주세요.'));
  }
}

export async function getVouchersForItem(itemId){
  try{
    const all=await listVouchers();
    return all.filter(v=>v.itemId===itemId);
  }catch{return []}
}

export async function getVaultCount(){
  try{return (await listVouchers()).length}catch{return 0}
}

function guessCategory(item){
  if(!item)return 'other';
  if(item.id==='d1-04'||item.id==='d4-13')return 'flight';
  if(item.id==='d1-12'||item.category==='hotel')return 'hotel';
  if(item.id==='d1-05'||item.id==='d4-11')return 'skyliner';
  if(item.id==='d3-06')return 'disney';
  if(item.id==='d1-09')return 'joypolis';
  if(item.category==='food'||item.category==='cafe')return 'restaurant';
  return 'other';
}

function previewAttachment(att,allImages){
  if(att.mime==='application/pdf'){
    const url=URL.createObjectURL(att.blob);
    const dlg=$('phraseDialog');
    if(!dlg){window.open(url,'_blank','noopener');return}
    dlg.replaceChildren();
    const wrap=el('div','phrase-full-card pdf-viewer-card');
    const top=el('div','phrase-full-top');
    top.append(el('span','phrase-label',att.name||'PDF 증빙'));
    const closePdf=()=>{dlg.close();dlg.replaceChildren();setTimeout(()=>URL.revokeObjectURL(url),5000)};
    const close=btn('✕','close-button',closePdf);
    close.setAttribute('aria-label','PDF 닫기');
    top.append(close);
    const frame=el('iframe','pdf-frame');
    frame.src=url;frame.title=att.name||'PDF 증빙';
    const act=el('div','phrase-full-actions');
    const dl=el('a','button button-primary','파일 저장 / 새 창 열기');
    dl.href=url;dl.download=att.name||'ticket.pdf';dl.target='_blank';dl.rel='noopener';
    act.append(dl,btn('닫기','button button-quiet',closePdf));
    wrap.append(top,frame,act);
    dlg.append(wrap);
    dlg.addEventListener('close',()=>{dlg.replaceChildren();setTimeout(()=>URL.revokeObjectURL(url),5000)},{once:true});
    dlg.onclick=ev=>{if(ev.target===dlg)closePdf()};
    if(!dlg.open)dlg.showModal();
    return;
  }
  // Image attachments open in fullscreen zoomable lightbox
  const urls=allImages.map(x=>({
    id:x.id,
    url:URL.createObjectURL(x.blob),
    kind:'other',
    caption:x.name||'예약 증빙 이미지',
    source:'이 기기 전용 보관함 (오프라인 열람)',
    sourceUrl:'',
    cover:false
  }));
  const startIdx=Math.max(0,allImages.findIndex(x=>x.id===att.id));
  openLightbox(urls,startIdx);
  const lb=$('lightboxDialog');
  if(lb)lb.addEventListener('close',()=>{urls.forEach(u=>URL.revokeObjectURL(u.url))},{once:true});
}

const TICKET_GUIDES=[
  {id:'d1-04',cat:'flight',title:'출국 항공권 · 제주항공',status:'구매 완료',guide:'인천 T1 출국장 수속 · 여권과 모바일/종이 탑승권 지참 (보조배터리 기내 휴대)',purchaseUrl:''},
  {id:'d4-13',cat:'flight',title:'귀국 항공권 · 에어부산',status:'구매 완료',guide:'나리타 T1 출발(20:00) · 위탁 수하물 체크인 마감 19:10 · 인천 T2 도착(22:30)',purchaseUrl:''},
  {id:'d1-05',cat:'skyliner',title:'클룩 스카이라이너',status:'사전 구매 완료',guide:'실제 바우처 조건에 따라 공항 제2빌딩역(T2 B1F) 또는 닛포리역 카운터·전용 발매기에서 발권합니다. 예정 열차(22호/67호)는 확정 좌석과 다를 수 있으며, 교환·좌석 조건은 바우처 원문을 우선 확인하세요.',purchaseUrl:'https://www.keisei.co.jp/keisei/tetudou/skyliner/jp/traffic/skyliner_timetable.php',purchaseLabel:'게이세이 공식 안내 ↗'},
  {id:'d1-12',cat:'hotel',title:'란도르 레지던스 도쿄 그랜드',status:'예약 완료',guide:'비대면 체크인(15:00~) · 사전 이메일로 발송된 현관·객실 보안코드를 확인하세요.',purchaseUrl:'https://www.randor.asia/tokyo-grand',purchaseLabel:'숙소 공식 ↗'},
  {id:'d2-04',cat:'other',title:'팀랩 보더리스 (아자부다이힐스)',status:'예약 완료',guide:'01.26 09:30 · 가든 플라자 B B1F 입구에서 QR 티켓 스캔 입장 (원본 구매 앱/메일 우선 확인)',purchaseUrl:'https://www.teamlab.art/jp/e/tokyo/',purchaseLabel:'팀랩 공식 ↗'},
  {id:'d3-06',cat:'disney',title:'도쿄 디즈니씨 1일권',status:'구매 완료',guide:'도쿄 디즈니 리조트 공식 앱에 티켓을 등록해 입장·DPA 확인에 사용하세요.',purchaseUrl:'https://www.tokyodisneyresort.jp/kr/tdr/app/',purchaseLabel:'공식 앱 안내 ↗'},
  {id:'d1-09',cat:'joypolis',title:'도쿄 조이폴리스 패스포트',status:'구매 완료',guide:'덱스 도쿄 비치 3층 게이트에서 바우처 확인 후 패스포트 교환·입장.',purchaseUrl:'https://tokyo-joypolis.com/floor/',purchaseLabel:'공식 대기시간·지도 ↗'}
];

export async function openVaultPanel(items,{filterItemId=null,filterCategory='all',onChanged=null}={}){
  const body=appHost('vault','예약 · 티켓 보관함');
  const privacy=el('div','vault-privacy');
  privacy.append(el('strong','','이 기기 전용 보관'),el('span','','개인 바우처·예약번호·QR·PDF는 이 기기 브라우저 저장소(IndexedDB)에만 보관되며 서버·공유·캐시에 전송되지 않습니다. 브라우저 데이터 삭제 시 유실될 수 있으니 원본 앱/구매처 링크를 함께 확인하세요.'));
  body.append(privacy);

  let vouchers=[];
  try{vouchers=await listVouchers()}catch(err){
    body.append(p(err.message||'보관함에 접근할 수 없습니다.'));
    return;
  }

  const headRow=el('div','vault-toolbar');
  const linkedItem=filterItemId?items.find(x=>x.id===filterItemId):null;
  if(linkedItem){
    headRow.append(btn('전체 보기','filter',()=>openVaultPanel(items,{onChanged})));
  }
  headRow.append(action('＋ 티켓 · 증빙 추가',()=>openEditor(null,linkedItem),true));
  body.append(headRow);

  if(!linkedItem){
    const catBar=el('div','vault-cats');
    const makeCat=(val,label)=>{
      const cnt=val==='all'?vouchers.length:vouchers.filter(v=>v.category===val).length;
      if(val!=='all'&&!cnt)return;
      catBar.append(btn(label+(cnt?' '+cnt:''),'filter'+(filterCategory===val?' active':''),()=>openVaultPanel(items,{filterCategory:val,onChanged})));
    };
    makeCat('all','전체');
    for(const [k,lbl] of VAULT_CATEGORIES)makeCat(k,lbl);
    body.append(catBar);
  }

  const shown=linkedItem
    ?vouchers.filter(v=>v.itemId===linkedItem.id)
    :(filterCategory==='all'?vouchers:vouchers.filter(v=>v.category===filterCategory));

  if(!shown.length){
    if(linkedItem){
      body.append(el('div','empty','이 일정에 연결된 티켓·증빙이 아직 없습니다. 위 버튼으로 이미지 또는 PDF를 보관하세요.'));
    }else if(!vouchers.length&&filterCategory==='all'){
      const guideWrap=el('section','v47-vault-guide');
      guideWrap.append(
        el('div','v47-vault-guide-head','주요 예약 증빙 슬롯'),
        el('p','dialog-desc','항목을 누르면 해당 일정이 자동 연결된 등록 창이 열립니다. 모든 파일은 이 기기(IndexedDB)에만 보관됩니다.')
      );
      const slotGrid=el('div','v47-vault-slots');
      for(const tg of TICKET_GUIDES){
        const linked=items.find(x=>x.id===tg.id)||null;
        const card=el('article','v47-vault-slot v5-ticket-guide-card');
        card.append(
          el('span','v47-slot-cat',`${catLabel(tg.cat)} · ${tg.status}`),
          el('strong','v47-slot-title',tg.title),
          el('small','v47-slot-sub',tg.guide)
        );
        const foot=el('div','v5-ticket-guide-acts');
        foot.append(btn('＋ 바우처 등록','button button-primary',()=>openEditor(null,linked||{id:tg.id,title:tg.title,category:tg.cat})));
        if(tg.purchaseUrl)foot.append(link(tg.purchaseLabel||'공식 확인 ↗',tg.purchaseUrl,'mini-link'));
        card.append(foot);
        slotGrid.append(card);
      }
      guideWrap.append(slotGrid);
      body.append(guideWrap);
    }else{
      body.append(el('div','empty','선택한 분류에 보관된 예약 증빙이 없습니다.'));
    }
  }

  // F34: Wallet stacked / list view toggle + clear voucher vs confirmed seat distinction
  let walletView='list';
  const vToggle=el('div','vault-view-toggle');
  const list=el('div','vault-list');
  const bList=btn('전체 목록','filter active',()=>{walletView='list';list.classList.remove('is-stacked');bList.classList.add('active');bStack.classList.remove('active')});
  const bStack=btn('지갑 카드','filter',()=>{walletView='stack';list.classList.add('is-stacked');bStack.classList.add('active');bList.classList.remove('active')});
  vToggle.append(bList,bStack);
  if(shown.length>1)body.append(vToggle);
  body.append(el('small','dialog-desc','기기 내 전용 보관 · 교환권/구매 내역은 지정석·탑승권 확정이 아니므로 공식 앱/교환처를 함께 확인하세요.'));
  for(const v of shown){
    const card=el('article','vault-card');
    const top=el('div','vault-card-top');
    const info=el('div','vault-card-info');
    info.append(el('span','phrase-label',catLabel(v.category)),el('strong','vault-title',v.title));
    const linkIt=items.find(x=>x.id===v.itemId);
    if(linkIt)info.append(el('small','vault-linked',`DAY ${linkIt.day} · ${linkIt.time} · ${linkIt.title}`));
    top.append(info);
    const editBtns=el('div','vault-card-actions');
    const tg=TICKET_GUIDES.find(x=>x.id===v.itemId);
    if(tg?.purchaseUrl)editBtns.append(link('구매처 ↗',tg.purchaseUrl,'mini-link'));
    editBtns.append(btn('수정·교체','mini-link',()=>openEditor(v,null)));
    top.append(editBtns);
    card.append(top);

    if(v.refCode){
      const refRow=el('div','vault-ref');
      const masked='•'.repeat(Math.min(10,Math.max(4,v.refCode.length)));
      const codeEl=el('code','',masked);
      let revealed=false;
      const revealBtn=btn('보기','mini-link',()=>{revealed=!revealed;codeEl.textContent=revealed?v.refCode:masked;revealBtn.textContent=revealed?'숨김':'보기'});
      refRow.append(el('span','','예약번호'),codeEl,revealBtn,btn('복사','mini-link',()=>copy(v.refCode)));
      card.append(refRow);
    }
    if(v.note)card.append(el('p','vault-note',v.note));

    const atts=Array.isArray(v.attachments)?v.attachments:[];
    if(atts.length){
      const imgs=atts.filter(a=>a.mime&&a.mime.startsWith('image/'));
      const grid=el('div','vault-atts');
      for(const att of atts){
        if(att.mime==='application/pdf'){
          const pdfBtn=btn('PDF 열기 · '+(att.name||'확인서.pdf'),'vault-pdf-btn',()=>previewAttachment(att,imgs));
          grid.append(pdfBtn);
        }else{
          const url=URL.createObjectURL(att.blob);
          const tb=btn('','vault-thumb-btn',()=>previewAttachment(att,imgs));
          tb.setAttribute('aria-label',(att.name||'증빙 이미지')+' 확대 보기');
          const im=el('img');im.src=url;im.alt=att.name||'증빙';
          im.onload=()=>setTimeout(()=>URL.revokeObjectURL(url),4000);
          tb.append(im);
          grid.append(tb);
        }
      }
      card.append(grid);
    }
    list.append(card);
  }
  body.append(list);

  function openEditor(existing,defaultItem){
    const rec=existing
      ?{...existing,attachments:[...(existing.attachments||[])]}
      :{id:'vt-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),category:guessCategory(defaultItem),title:defaultItem?defaultItem.title+' 증빙':'',itemId:defaultItem?.id||'',refCode:'',note:'',attachments:[]};

    const formBody=panel(existing?'티켓 · 증빙 수정':'티켓 · 증빙 추가');
    formBody.append(el('div','vault-privacy compact','이 내용은 현재 기기(IndexedDB)에만 저장되며 서버로 업로드되지 않습니다.'));
    const f=el('form','vault-form');
    const grid=el('div','form-grid');

    const catSel=el('select');
    for(const [k,lbl] of VAULT_CATEGORIES)catSel.add(new Option(lbl,k));
    catSel.value=rec.category;

    const itemSel=el('select');
    itemSel.add(new Option('연결 안 함',''));
    for(const it of items)itemSel.add(new Option(`DAY ${it.day} · ${it.time.split('–')[0]} ${it.title}`,it.id));
    itemSel.value=rec.itemId||'';

    const titleIn=el('input');titleIn.required=true;titleIn.maxLength=100;titleIn.placeholder='예) 디즈니씨 1일권 QR';titleIn.value=rec.title;
    const refIn=el('input');refIn.maxLength=80;refIn.placeholder='예약번호·확인 코드 (기기 내 보관)';refIn.value=rec.refCode||'';refIn.autocomplete='off';
    const noteIn=el('textarea');noteIn.rows=2;noteIn.maxLength=400;noteIn.placeholder='탑승 터미널·교환 장소·주의사항';noteIn.value=rec.note||'';

    const wrap=(lbl,ctrl,wide=false)=>{const l=el('label',wide?'wide':'');l.append(lbl,ctrl);return l};
    grid.append(
      wrap('분류',catSel),
      wrap('관련 일정 연결',itemSel),
      wrap('제목',titleIn,true),
      wrap('예약번호 / 확인 코드 (선택)',refIn,true),
      wrap('메모 (선택)',noteIn,true)
    );

    const fileBox=el('div','photo-add-box');
    fileBox.append(el('strong','','이미지 / PDF 첨부 (최대 8MB / 오프라인 열람)'));
    const fileIn=el('input');fileIn.type='file';fileIn.accept='image/*,application/pdf';fileIn.multiple=true;
    const attList=el('div','vault-edit-atts');
    const drawAtts=()=>{
      attList.replaceChildren();
      if(!rec.attachments.length){attList.append(el('small','dialog-desc','첨부된 파일이 없습니다.'));return}
      rec.attachments.forEach((a,i)=>{
        const r=el('div','vault-edit-att-row');
        r.append(el('span','',`${a.mime==='application/pdf'?'PDF':'이미지'} · ${a.name} (${Math.max(1,Math.round((a.blob?.size||0)/1024))}KB)`));
        r.append(btn('교체','mini-link',()=>{
          const rep=el('input');rep.type='file';rep.accept='image/*,application/pdf';
          rep.onchange=()=>{
            const f=rep.files?.[0];if(!f)return;
            if(f.size>MAX_FILE_BYTES){say('8MB 이하 파일만 보관할 수 있습니다.');return}
            if(!f.type.startsWith('image/')&&f.type!=='application/pdf'){say('이미지 또는 PDF만 첨부 가능합니다.');return}
            rec.attachments[i]={id:'at-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),name:f.name,mime:f.type,blob:f};
            drawAtts();
          };
          rep.click();
        }));
        r.append(btn('삭제','mini-link danger',()=>{rec.attachments.splice(i,1);drawAtts()}));
        attList.append(r);
      });
    };
    fileIn.onchange=()=>{
      for(const file of [...(fileIn.files||[])]){
        if(file.size>MAX_FILE_BYTES){say('8MB 이하 파일만 보관할 수 있습니다.');continue}
        if(!file.type.startsWith('image/')&&file.type!=='application/pdf'){say('이미지 또는 PDF만 첨부 가능합니다.');continue}
        rec.attachments.push({id:'at-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),name:file.name,mime:file.type,blob:file});
      }
      fileIn.value='';drawAtts();
    };
    fileBox.append(fileIn,attList);
    drawAtts();

    const errBox=el('p','form-error');
    errBox.setAttribute('role','alert');
    const acts=el('div','dialog-actions');
    if(existing){
      const delBtn=btn('삭제','button button-danger',async()=>{
        if(!confirm('이 예약 증빙을 기기에서 삭제할까요?'))return;
        delBtn.disabled=true;errBox.textContent='';
        try{
          await deleteVoucher(existing.id);
          say('보관함에서 삭제했습니다.');
          if(onChanged)onChanged();
          await openVaultPanel(items,{filterItemId,filterCategory,onChanged});
        }catch(err){
          delBtn.disabled=false;
          errBox.textContent=err?.message||'삭제 중 오류가 발생했습니다.';
          say(errBox.textContent);
        }
      });
      acts.append(delBtn);
    }
    const right=el('div','actions-right');
    right.append(btn('취소','button button-quiet',()=>openVaultPanel(items,{filterItemId,filterCategory,onChanged})));
    const saveBtn=el('button','button button-primary','기기 내 저장');saveBtn.type='submit';
    right.append(saveBtn);
    acts.append(right);

    f.append(grid,fileBox,errBox,acts);
    f.onsubmit=async ev=>{
      ev.preventDefault();
      errBox.textContent='';
      if(!titleIn.value.trim()){errBox.textContent='제목을 입력하세요.';titleIn.focus();return}
      saveBtn.disabled=true;saveBtn.textContent='저장 중…';
      try{
        const res=await putVoucher({
          id:rec.id,
          category:catSel.value,
          itemId:itemSel.value,
          title:titleIn.value.trim(),
          refCode:refIn.value.trim(),
          note:noteIn.value.trim(),
          attachments:rec.attachments,
          updatedAt:Date.now()
        });
        say(res.storage==='local'?'이 기기(로컬 저장소)에 저장했습니다.':'이 기기 보관함에 저장했습니다.');
        if(onChanged)onChanged();
        await openVaultPanel(items,{filterItemId,filterCategory,onChanged});
      }catch(err){
        saveBtn.disabled=false;saveBtn.textContent='기기 내 저장';
        errBox.textContent=err?.message||'저장 중 오류가 발생했습니다. 다시 시도해 주세요.';
        say(errBox.textContent);
      }
    };
    formBody.append(f);
  }
}
