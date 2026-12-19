import {$,element as el,btn,action,link,paths,mapUrl,copy,p,say} from './ui.js';
import {TRIP,CATEGORIES} from './itinerary.js';
import {PHOTO_KINDS,DETAIL_FIELDS,detailKindFor,mergeDetail,isSafeMediaUrl,isHttpUrl} from './state.js';
import {BASE_DETAILS} from './details-data.js';
import {renderGallery,recommendedPhotoKinds,uploadMedia} from './gallery.js';

export const DETAIL_SCHEMAS = {
  food: [
    ['summary','매장 소개','textarea','예) 신바시역 인근 돈코츠 소유 라멘 전문점'],
    ['signature','대표 메뉴','textarea','예) 라멘, 아지타마 라멘, 츠케멘'],
    ['recommended','추천 메뉴','textarea','예) 기본 라멘(면 300g)'],
    ['price','예상 가격','input','예) 1,000~1,500엔대'],
    ['hours','영업시간','input','예) 11:00–23:00 (연중무휴)'],
    ['orderMethod','주문 방법','textarea','예) 입구 식권 자판기 구매(현금 권장)'],
    ['caution','주의사항','textarea','예) 피크 시간대 대기 주의']
  ],
  attraction: [
    ['summary','장소 소개','textarea','장소에 대한 간단한 소개'],
    ['highlights','주요 즐길 거리','textarea','핵심 볼거리·어트랙션·포토스팟'],
    ['routeOrder','추천 관람 순서','textarea','효율적인 동선 순서'],
    ['duration','소요시간','input','예) 약 1.5~2시간'],
    ['price','입장료','input','예) 성인 3,400엔 / 무료'],
    ['caution','이용 팁','textarea','복장·반입 제한·예약 팁 등']
  ],
  transport: [
    ['fromStation','탑승역','input','예) 공항 제2빌딩역'],
    ['toStation','하차역','input','예) 닛포리역'],
    ['line','노선','input','예) 게이세이 스카이라이너'],
    ['transfer','환승 방법','textarea','예) 직통 또는 ○○역 환승'],
    ['price','요금','input','예) IC 209엔 / 승차권 210엔'],
    ['caution','이용 참고','textarea','출구·막차·로커 등 참고 사항']
  ],
  hotel: [
    ['summary','숙소 소개','textarea','위치·객실 유형 소개'],
    ['checkIn','체크인','input','예) 15:00부터 (비대면 스마트 체크인)'],
    ['checkOut','체크아웃','input','예) 10:00까지'],
    ['facilities','시설','textarea','예) 주방, 세탁기, 와이파이 등'],
    ['caution','이용 안내','textarea','출입 코드, 교통 접근성, 주의사항']
  ]
};

const KIND_LABELS = {food:'식당 · 디저트',attraction:'관광 · 쇼핑',transport:'교통 · 이동',hotel:'숙소'};

export function getBaseDetail(id){
  return BASE_DETAILS[id] || {};
}

export function getDetail(state,item){
  return mergeDetail(getBaseDetail(item.id), state?.details?.[item.id], item.category);
}

export function detailSummary(state,item){
  const d=getDetail(state,item);
  const schema=DETAIL_SCHEMAS[d.kind]||DETAIL_SCHEMAS.attraction;
  const hasInfo=schema.some(([k])=>!!d[k]);
  const photos=d.photos||[];
  const coverPhoto=photos.find(x=>x.cover)||photos[0]||null;
  return {hasInfo,photoCount:photos.length,coverPhoto,kind:d.kind};
}

export function collectMediaUrls(detailsObj){
  const urls=new Set();
  if(!detailsObj)return urls;
  for(const d of Object.values(detailsObj)){
    if(!Array.isArray(d?.photos))continue;
    for(const ph of d.photos)if(typeof ph?.url==='string'&&/^\/api\/media\/[a-f0-9-]{36}$/.test(ph.url))urls.add(ph.url);
  }
  return urls;
}

export function openDetailSheet(item,stateOrGetter,{viewer=false,onEdit=null,onToggleDone=null}={}){
  const dlg=$('detailDialog');
  if(!dlg)return;
  const getState=typeof stateOrGetter==='function'?stateOrGetter:()=>stateOrGetter;
  const state=getState();
  const d=getDetail(state,item);
  const schema=DETAIL_SCHEMAS[d.kind]||DETAIL_SCHEMAS.attraction;
  const dayInfo=TRIP.days[item.day-1];
  const catLabel=CATEGORIES.find(c=>c[0]===item.category)?.[1]||item.category;

  dlg.replaceChildren();
  const sheet=el('div','detail-sheet');

  // Mobile drag handle for swipe-down to close
  const handle=el('div','sheet-handle');
  handle.setAttribute('aria-hidden','true');
  handle.append(el('span','sheet-grip'));
  sheet.append(handle);

  // Header
  const head=el('div','detail-head');
  const headInfo=el('div','detail-head-info');
  const meta=el('div','event-meta');
  meta.append(
    el('span','category',catLabel),
    el('span','detail-kind-pill',KIND_LABELS[d.kind]||'상세')
  );
  if(item.status&&item.status!=='계획'){
    const cls=['예약 완료','구매 완료'].includes(item.status)?'confirmed':['예약 전','예매 전','예약 미확인'].includes(item.status)?'pending':item.status==='방문 확정'?'visit':'';
    meta.append(el('span','status '+cls,item.status));
  }
  headInfo.append(meta,el('h2','detail-title',item.title),el('div','detail-sub',(dayInfo?dayInfo.label+' · ':'')+item.time));
  const closeBtn=btn('×','close-button',()=>dlg.close());
  closeBtn.setAttribute('aria-label','상세 패널 닫기');
  head.append(headInfo,closeBtn);
  sheet.append(head);

  // Quick action row
  const actRow=el('div','detail-actions');
  if(item.map){
    actRow.append(
      btn('길찾기','mini-link',()=>paths(item)),
      link('지도',mapUrl(item.map)),
      btn('주소 복사','mini-link',()=>copy(item.map))
    );
  }
  if(item.link){
    actRow.append(link(['예약 전','예매 전','예약 미확인'].includes(item.status)?'예약 사이트':'공식 정보',item.link));
  }
  if(!viewer&&onToggleDone){
    const done=!!state.done?.[item.id];
    actRow.append(btn(done?'✓ 완료됨':'완료 체크','mini-link'+(done?' active-check':''),()=>{
      onToggleDone(item);
      openDetailSheet(item,getState,{viewer,onEdit,onToggleDone});
    }));
  }
  if(!viewer&&onEdit){
    actRow.append(
      btn('상세 수정','edit-item primary',()=>{dlg.close();onEdit(item,'detail')}),
      btn('사진 관리','edit-item',()=>{dlg.close();onEdit(item,'photos')})
    );
  }
  sheet.append(actRow);

  // Scrollable body
  const body=el('div','detail-body');

  // Photo gallery section
  const gallerySec=el('section','detail-section detail-gallery-sec');
  const galleryHost=el('div','gallery-root');
  renderGallery(galleryHost,d.photos,{
    viewer,
    onEditPhotos:onEdit?()=>{dlg.close();onEdit(item,'photos')}:null
  });
  gallerySec.append(galleryHost);
  body.append(gallerySec);

  // Memo from base schedule if present
  if(item.note){
    const memoBox=el('div','detail-memo');
    memoBox.append(el('span','detail-label','일정 메모'),el('p','',item.note));
    body.append(memoBox);
  }

  // Structured type-specific fields
  const filled=schema.filter(([k])=>!!d[k]);
  const infoSec=el('section','detail-section detail-info-sec');
  if(filled.length){
    const grid=el('dl','detail-grid');
    for(const [key,label] of filled){
      const row=el('div','detail-row'+(key==='caution'?' caution':key==='fromStation'||key==='toStation'||key==='checkIn'||key==='checkOut'||key==='price'||key==='hours'||key==='duration'?' compact':''));
      row.append(el('dt','',label),el('dd','',d[key]));
      grid.append(row);
    }
    infoSec.append(grid);
  }else{
    const emptyNote=el('div','detail-empty');
    emptyNote.append(p('등록된 상세 정보가 아직 없습니다.'));
    if(!viewer&&onEdit)emptyNote.append(action('상세 정보 입력하기',()=>{dlg.close();onEdit(item,'detail')},true));
    infoSec.append(emptyNote);
  }
  body.append(infoSec);

  // Source attribution
  if(d.sourceLabel||d.sourceUrl){
    const srcSec=el('div','detail-source');
    srcSec.append(el('span','','정보 출처 · '));
    if(d.sourceUrl)srcSec.append(link(d.sourceLabel||d.sourceUrl,d.sourceUrl,'source-link'));
    else srcSec.append(el('span','',d.sourceLabel));
    body.append(srcSec);
  }

  sheet.append(body);
  dlg.append(sheet);

  // Backdrop click closes modal/sheet
  dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()};

  // Mobile swipe-down on handle / header closes bottom sheet
  let dragY=null;
  const startDrag=ev=>{
    if(window.innerWidth>700||ev.target.closest('button,a'))return;
    dragY=ev.touches[0].clientY;
    sheet.style.transition='none';
  };
  const moveDrag=ev=>{
    if(dragY===null)return;
    const dy=Math.max(0,ev.touches[0].clientY-dragY);
    sheet.style.transform=`translateY(${dy}px)`;
  };
  const endDrag=ev=>{
    if(dragY===null)return;
    const dy=ev.changedTouches[0].clientY-dragY;
    dragY=null;
    sheet.style.transition='';
    if(dy>90){sheet.style.transform='';dlg.close()}
    else sheet.style.transform='';
  };
  handle.ontouchstart=head.ontouchstart=startDrag;
  handle.ontouchmove=head.ontouchmove=moveDrag;
  handle.ontouchend=head.ontouchend=endDrag;

  if(!dlg.open)dlg.showModal();
  body.scrollTop=0;
}

export function createDetailEditor({tabsEl,detailEl,photosEl,categorySelect,initialTab='basic',initialDetail,initialCategory}){
  let activeTab=initialTab;
  let draft=structuredClone(initialDetail||{kind:detailKindFor(initialCategory),photos:[]});
  if(!Array.isArray(draft.photos))draft.photos=[];
  let uploading=false;

  const basicPane=$('itemBasicPane');
  const panels={basic:basicPane,detail:detailEl,photos:photosEl};

  function setTab(name){
    activeTab=name;
    for(const [k,node] of Object.entries(panels))if(node)node.hidden=k!==name;
    for(const b of tabsEl.querySelectorAll('button'))b.classList.toggle('active',b.dataset.tab===name);
  }

  function renderTabs(){
    tabsEl.replaceChildren();
    const defs=[['basic','기본 정보'],['detail','상세 정보'],['photos','사진 갤러리 ('+draft.photos.length+')']];
    for(const [k,label] of defs){
      const b=btn(label,'filter'+(activeTab===k?' active':''),()=>setTab(k));
      b.dataset.tab=k;
      tabsEl.append(b);
    }
  }

  function renderDetailFields(){
    const kind=detailKindFor(categorySelect.value);
    draft.kind=kind;
    const schema=DETAIL_SCHEMAS[kind]||DETAIL_SCHEMAS.attraction;
    detailEl.replaceChildren();
    detailEl.append(p(KIND_LABELS[kind]+' 유형의 상세 정보입니다. 확인된 정보만 입력해 두세요.'));
    const grid=el('div','form-grid');
    for(const [field,label,tag,placeholder] of schema){
      const wrap=el('label',tag==='textarea'?'wide':'');
      wrap.append(label);
      const ctrl=el(tag);
      if(tag==='textarea')ctrl.rows=2;
      ctrl.placeholder=placeholder;
      ctrl.value=draft[field]||'';
      ctrl.oninput=()=>{draft[field]=ctrl.value};
      wrap.append(ctrl);
      grid.append(wrap);
    }
    const srcLbl=el('label','');
    srcLbl.append('정보 출처');
    const srcInput=el('input');srcInput.placeholder='예) 공식 홈페이지';srcInput.maxLength=200;srcInput.value=draft.sourceLabel||'';
    srcInput.oninput=()=>{draft.sourceLabel=srcInput.value};
    srcLbl.append(srcInput);

    const srcUrlLbl=el('label','');
    srcUrlLbl.append('출처 링크 (선택)');
    const srcUrlInput=el('input');srcUrlInput.type='url';srcUrlInput.placeholder='https://...';srcUrlInput.maxLength=1000;srcUrlInput.value=draft.sourceUrl||'';
    srcUrlInput.oninput=()=>{draft.sourceUrl=srcUrlInput.value};
    srcUrlLbl.append(srcUrlInput);

    grid.append(srcLbl,srcUrlLbl);
    detailEl.append(grid);
  }

  function setCover(idx){
    draft.photos.forEach((ph,i)=>{ph.cover=i===idx});
    renderPhotosEditor();
  }

  function movePhoto(idx,delta){
    const next=idx+delta;
    if(next<0||next>=draft.photos.length)return;
    const [moved]=draft.photos.splice(idx,1);
    draft.photos.splice(next,0,moved);
    renderPhotosEditor();
  }

  function removePhoto(idx){
    const wasCover=draft.photos[idx]?.cover;
    draft.photos.splice(idx,1);
    if(wasCover&&draft.photos.length)draft.photos[0].cover=true;
    renderTabs();
    renderPhotosEditor();
  }

  function buildKindOptions(sel,currentKind){
    const rec=recommendedPhotoKinds(detailKindFor(categorySelect.value));
    const ordered=[...rec,...PHOTO_KINDS.map(x=>x[0]).filter(k=>!rec.includes(k))];
    for(const k of ordered){
      const label=PHOTO_KINDS.find(x=>x[0]===k)?.[1]||k;
      const opt=el('option','',label);opt.value=k;sel.append(opt);
    }
    sel.value=currentKind||rec[0]||'other';
  }

  function renderPhotosEditor(){
    photosEl.replaceChildren();
    const recKinds=recommendedPhotoKinds(detailKindFor(categorySelect.value));

    // Upload box
    const uploadBox=el('div','photo-add-box');
    uploadBox.append(el('strong','','사진 직접 업로드 (자동 압축 · 영구 저장)'));
    uploadBox.append(p('모바일 데이터 절약을 위해 1280px 이하 WebP/JPEG로 자동 압축해 Cloudflare에 저장합니다. 관리자 로그인 상태에서 업로드할 수 있습니다.'));
    const upRow=el('div','photo-upload-row');
    const upKind=el('select');buildKindOptions(upKind,recKinds[0]);
    const fileInput=el('input');fileInput.type='file';fileInput.accept='image/*';fileInput.multiple=true;fileInput.hidden=true;
    const upBtn=btn(uploading?'업로드 중…':'＋ 기기에서 사진 업로드','button button-primary',()=>fileInput.click());
    upBtn.disabled=uploading||draft.photos.length>=20;
    const upStatus=el('div','photo-upload-status');

    fileInput.onchange=async()=>{
      const files=[...(fileInput.files||[])];
      fileInput.value='';
      if(!files.length)return;
      uploading=true;upBtn.disabled=true;upBtn.textContent='압축·업로드 중…';
      upStatus.replaceChildren();
      let added=0;
      for(const f of files){
        if(draft.photos.length>=20){upStatus.append(el('p','form-error','사진은 일정당 최대 20장까지 등록할 수 있습니다.'));break}
        try{
          const res=await uploadMedia(f);
          const kb=Math.max(1,Math.round(res.size/1024));
          const origKb=Math.max(1,Math.round(res.originalSize/1024));
          draft.photos.push({
            id:'ph-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),
            url:res.url,
            kind:upKind.value,
            caption:'',
            source:'직접 촬영·업로드',
            sourceUrl:'',
            cover:draft.photos.length===0,
            menuItems:upKind.value==='menu'?[]:undefined
          });
          added++;
          say(`사진 업로드 완료 (${origKb}KB → ${kb}KB 압축)`);
        }catch(err){
          upStatus.append(el('p','form-error',err.message));
          if(err.code==='AUTH')upStatus.append(link('관리자 로그인하러 가기','/owner-login','mini-link'));
        }
      }
      uploading=false;
      if(added){renderTabs();renderPhotosEditor()}
      else{upBtn.disabled=false;upBtn.textContent='＋ 기기에서 사진 업로드'}
    };
    upRow.append(upKind,upBtn,fileInput);
    uploadBox.append(upRow,upStatus);

    // URL add box
    const urlBox=el('div','photo-add-box');
    urlBox.append(el('strong','','이미지 URL 등록 (권한이 확인된 사진)'));
    const urlGrid=el('div','form-grid');
    const urlIn=el('input');urlIn.type='url';urlIn.placeholder='https://... (이미지 주소)';
    const urlKind=el('select');buildKindOptions(urlKind,recKinds[0]);
    const capIn=el('input');capIn.placeholder='사진 설명 (예: 메뉴판, 대표 음식, 출입구)';capIn.maxLength=300;
    const srcIn=el('input');srcIn.placeholder='출처 (예: Wikimedia Commons · 저자 · CC BY-SA)';srcIn.maxLength=250;
    const srcUrlIn=el('input');srcUrlIn.type='url';srcUrlIn.placeholder='출처 페이지 링크 (선택)';srcUrlIn.maxLength=1000;
    const urlErr=el('p','form-error');

    const wrapField=(lbl,input,wide=false)=>{const l=el('label',wide?'wide':'');l.append(lbl,input);return l};
    urlGrid.append(
      wrapField('이미지 주소',urlIn,true),
      wrapField('사진 분류',urlKind),
      wrapField('사진 설명',capIn),
      wrapField('출처 표시',srcIn),
      wrapField('출처 링크',srcUrlIn)
    );
    const addUrlBtn=btn('＋ URL 사진 추가','button button-quiet',()=>{
      urlErr.textContent='';
      const u=urlIn.value.trim(),su=srcUrlIn.value.trim();
      if(draft.photos.length>=20){urlErr.textContent='사진은 최대 20장까지 등록할 수 있습니다.';return}
      if(!isSafeMediaUrl(u)){urlErr.textContent='유효한 http 또는 https 이미지 주소를 입력하세요.';return}
      if(su&&!isHttpUrl(su)){urlErr.textContent='출처 링크는 http 또는 https 주소여야 합니다.';return}
      draft.photos.push({
        id:'ph-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),
        url:u,
        kind:urlKind.value,
        caption:capIn.value.trim(),
        source:srcIn.value.trim(),
        sourceUrl:su,
        cover:draft.photos.length===0,
        menuItems:urlKind.value==='menu'?[]:undefined
      });
      renderTabs();
      renderPhotosEditor();
    });
    urlBox.append(urlGrid,urlErr,addUrlBtn);

    // Existing photo items list
    const listWrap=el('div','photo-edit-list');
    if(!draft.photos.length){
      listWrap.append(p('등록된 사진이 없습니다. 위에서 사진을 업로드하거나 URL을 추가하세요.'));
    }else{
      draft.photos.forEach((ph,i)=>{
        const card=el('div','photo-edit-card'+(ph.cover?' is-cover':''));
        const top=el('div','photo-edit-top');
        const img=el('img','photo-edit-thumb');
        img.src=ph.url;img.alt='';img.loading='lazy';img.decoding='async';
        const ctrls=el('div','photo-edit-ctrls');
        const kindSel=el('select');buildKindOptions(kindSel,ph.kind);
        kindSel.onchange=()=>{
          ph.kind=kindSel.value;
          if(ph.kind==='menu'&&!Array.isArray(ph.menuItems))ph.menuItems=[];
          renderPhotosEditor();
        };
        const btnBar=el('div','photo-edit-btns');
        const covBtn=btn(ph.cover?'★ 대표 사진':'대표 지정','mini-link'+(ph.cover?' active-cover':''),()=>setCover(i));
        const upOrder=btn('↑','mini-link',()=>movePhoto(i,-1));upOrder.disabled=i===0;upOrder.setAttribute('aria-label','위로 이동');
        const dnOrder=btn('↓','mini-link',()=>movePhoto(i,1));dnOrder.disabled=i===draft.photos.length-1;dnOrder.setAttribute('aria-label','아래로 이동');
        const delBtn=btn('삭제','mini-link danger',()=>removePhoto(i));
        btnBar.append(covBtn,upOrder,dnOrder,delBtn);
        ctrls.append(kindSel,btnBar);
        top.append(img,ctrls);
        card.append(top);

        const metaGrid=el('div','photo-edit-meta');
        const cap=el('input');cap.placeholder='사진 설명';cap.maxLength=300;cap.value=ph.caption||'';
        cap.oninput=()=>{ph.caption=cap.value};
        const src=el('input');src.placeholder='출처 (예: 직접 촬영 / Wikimedia Commons)';src.maxLength=250;src.value=ph.source||'';
        src.oninput=()=>{ph.source=src.value};
        const sUrl=el('input');sUrl.type='url';sUrl.placeholder='출처 URL (선택)';sUrl.maxLength=1000;sUrl.value=ph.sourceUrl||'';
        sUrl.oninput=()=>{ph.sourceUrl=sUrl.value};
        metaGrid.append(cap,src,sUrl);
        card.append(metaGrid);

        // Japanese menu translation editor (for menu photos or whenever items exist)
        const showMenu=ph.kind==='menu'||(ph.menuItems&&ph.menuItems.length>0);
        if(showMenu){
          if(!Array.isArray(ph.menuItems))ph.menuItems=[];
          const mBox=el('div','menu-edit-box');
          mBox.append(el('strong','','일본어 메뉴판 · 한국어 메뉴명 및 가격 설명'));
          ph.menuItems.forEach((m,mi)=>{
            const mRow=el('div','menu-edit-row');
            const jp=el('input');jp.placeholder='일본어 메뉴명';jp.maxLength=120;jp.value=m.jp||'';jp.oninput=()=>{m.jp=jp.value};
            const ko=el('input');ko.placeholder='한국어 설명';ko.maxLength=120;ko.value=m.ko||'';ko.oninput=()=>{m.ko=ko.value};
            const pr=el('input');pr.placeholder='가격 (예: ¥950)';pr.maxLength=60;pr.value=m.price||'';pr.oninput=()=>{m.price=pr.value};
            const rm=btn('×','mini-link danger',()=>{ph.menuItems.splice(mi,1);renderPhotosEditor()});
            rm.setAttribute('aria-label','메뉴 행 삭제');
            mRow.append(jp,ko,pr,rm);
            mBox.append(mRow);
          });
          mBox.append(btn('＋ 메뉴 번역 추가','mini-link',()=>{ph.menuItems.push({jp:'',ko:'',price:''});renderPhotosEditor()}));
          card.append(mBox);
        }
        listWrap.append(card);
      });
    }

    photosEl.append(uploadBox,urlBox,listWrap);
  }

  const onCatChange=()=>{renderDetailFields();renderPhotosEditor()};
  categorySelect.addEventListener('change',onCatChange);

  renderTabs();
  renderDetailFields();
  renderPhotosEditor();
  setTab(initialTab);

  return {
    getDraft(){
      const out={kind:detailKindFor(categorySelect.value),photos:draft.photos};
      for(const f of DETAIL_FIELDS)out[f]=draft[f]||'';
      return out;
    },
    isUploading(){return uploading},
    destroy(){categorySelect.removeEventListener('change',onCatChange)}
  };
}
