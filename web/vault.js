// Feature #3: Local-Only Reservation & Ticket Vault (IndexedDB — NEVER sent to server)
import {$,element as el,btn,action,panel,copy,p,say} from './ui.js';
import {TRIP} from './itinerary.js';
import {openLightbox} from './gallery.js';

const DB_NAME='tokyo-2027-vault-v1';
const STORE='vouchers';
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

function openDb(){
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==='undefined'){reject(new Error('이 브라우저는 기기 내 보관함을 지원하지 않습니다.'));return}
    const req=indexedDB.open(DB_NAME,1);
    req.onupgradeneeded=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'});
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error||new Error('보관함을 열지 못했습니다.'));
  });
}

async function listVouchers(){
  const db=await openDb();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly');
      const req=tx.objectStore(STORE).getAll();
      req.onsuccess=()=>resolve((req.result||[]).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)));
      req.onerror=()=>reject(req.error);
      tx.onabort=()=>reject(tx.error||new Error('보관함을 읽지 못했습니다.'));
    });
  }finally{db.close()}
}

async function putVoucher(rec){
  const db=await openDb();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).put(rec);
      tx.oncomplete=()=>resolve(rec);
      tx.onerror=()=>reject(tx.error||new Error('저장 공간이 부족하거나 저장에 실패했습니다.'));
      tx.onabort=()=>reject(tx.error||new Error('저장이 취소되었습니다.'));
    });
  }finally{db.close()}
}

async function deleteVoucher(id){
  const db=await openDb();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete=()=>resolve();
      tx.onerror=()=>reject(tx.error||new Error('삭제에 실패했습니다.'));
      tx.onabort=()=>reject(tx.error||new Error('삭제가 취소되었습니다.'));
    });
  }finally{db.close()}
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

export async function openVaultPanel(items,{filterItemId=null,filterCategory='all',onChanged=null}={}){
  const body=panel('예약 · 티켓 보관함');
  const privacy=el('div','vault-privacy');
  privacy.append(el('strong','','이 기기 전용 보관'),el('span','','예약번호·QR코드·PDF는 서버나 동행 공유에 절대 전송되지 않으며 오프라인에서도 바로 열립니다.'));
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
    body.append(el('div','empty',linkedItem?'이 일정에 연결된 티켓·증빙이 아직 없습니다. 위 버튼으로 이미지 또는 PDF를 보관하세요.':'보관된 예약 증빙이 없습니다. 항공권·숙소·디즈니씨·조이폴리스·식당 예약 확인서를 이 기기에 안전하게 저장하세요.'));
  }

  const list=el('div','vault-list');
  for(const v of shown){
    const card=el('article','vault-card');
    const top=el('div','vault-card-top');
    const info=el('div','vault-card-info');
    info.append(el('span','phrase-label',catLabel(v.category)),el('strong','vault-title',v.title));
    const linkIt=items.find(x=>x.id===v.itemId);
    if(linkIt)info.append(el('small','vault-linked',`DAY ${linkIt.day} · ${linkIt.time} · ${linkIt.title}`));
    top.append(info);
    const editBtns=el('div','vault-card-actions');
    editBtns.append(btn('수정','mini-link',()=>openEditor(v,null)));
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

    const acts=el('div','dialog-actions');
    if(existing){
      acts.append(btn('삭제','button button-danger',async()=>{
        if(!confirm('이 예약 증빙을 기기에서 삭제할까요?'))return;
        await deleteVoucher(existing.id);
        say('보관함에서 삭제했습니다.');
        if(onChanged)onChanged();
        openVaultPanel(items,{filterItemId,filterCategory,onChanged});
      }));
    }
    const right=el('div','actions-right');
    right.append(btn('취소','button button-quiet',()=>openVaultPanel(items,{filterItemId,filterCategory,onChanged})));
    const saveBtn=el('button','button button-primary','기기 내 저장');saveBtn.type='submit';
    right.append(saveBtn);
    acts.append(right);

    f.append(grid,fileBox,acts);
    f.onsubmit=async ev=>{
      ev.preventDefault();
      if(!titleIn.value.trim()){say('제목을 입력하세요.');return}
      await putVoucher({
        id:rec.id,
        category:catSel.value,
        itemId:itemSel.value,
        title:titleIn.value.trim(),
        refCode:refIn.value.trim(),
        note:noteIn.value.trim(),
        attachments:rec.attachments,
        updatedAt:Date.now()
      });
      say('이 기기 보관함에 저장했습니다.');
      if(onChanged)onChanged();
      openVaultPanel(items,{filterItemId,filterCategory,onChanged});
    };
    formBody.append(f);
  }
}
