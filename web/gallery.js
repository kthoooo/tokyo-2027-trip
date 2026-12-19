import {$,element as el,btn,link,p} from './ui.js';
import {PHOTO_KINDS} from './state.js';

const kindLabel = k => PHOTO_KINDS.find(x=>x[0]===k)?.[1] || '기타';

export function recommendedPhotoKinds(detailKind){
  if(detailKind==='food') return ['menu','food','interior','exterior','other'];
  if(detailKind==='transport') return ['station','platform','map','other'];
  if(detailKind==='hotel') return ['exterior','interior','spot','other'];
  return ['attraction','spot','exterior','interior','other'];
}

function blobToBase64(blob){
  return new Promise((resolve,reject)=>{
    const r=new FileReader();
    r.onload=()=>resolve(String(r.result||'').split(',')[1]||'');
    r.onerror=()=>reject(new Error('이미지를 읽지 못했습니다.'));
    r.readAsDataURL(blob);
  });
}

function loadBitmap(file){
  if(typeof createImageBitmap==='function'){
    return createImageBitmap(file).catch(()=>loadHtmlImage(file));
  }
  return loadHtmlImage(file);
}

function loadHtmlImage(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('이미지 파일을 열 수 없습니다.'))};
    img.src=url;
  });
}

function canvasToBlob(canvas,mime,quality){
  return new Promise(resolve=>canvas.toBlob(b=>resolve(b),mime,quality));
}

export async function compressImageFile(file){
  if(!file||!file.type.startsWith('image/'))throw new Error('이미지 파일만 업로드할 수 있습니다.');
  const bmp=await loadBitmap(file);
  const srcW=bmp.width||bmp.naturalWidth,srcH=bmp.height||bmp.naturalHeight;
  if(!srcW||!srcH)throw new Error('유효한 이미지가 아닙니다.');
  let maxSide=1280,blob=null,mime='image/webp',w=srcW,h=srcH;
  const attempts=[
    [1280,'image/webp',0.82],[1280,'image/webp',0.7],[960,'image/webp',0.66],
    [1280,'image/jpeg',0.82],[1024,'image/jpeg',0.72],[800,'image/jpeg',0.66]
  ];
  try{
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    for(const [limit,targetMime,q] of attempts){
      maxSide=limit;
      const scale=Math.min(1,maxSide/Math.max(srcW,srcH));
      w=Math.max(1,Math.round(srcW*scale));
      h=Math.max(1,Math.round(srcH*scale));
      canvas.width=w;canvas.height=h;
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(bmp,0,0,w,h);
      const out=await canvasToBlob(canvas,targetMime,q);
      if(!out||out.type!==targetMime)continue;
      blob=out;mime=out.type;
      if(out.size<=480*1024)break;
    }
  }finally{
    if(typeof bmp.close==='function')bmp.close();
  }
  if(!blob)throw new Error('이미지 압축에 실패했습니다.');
  if(blob.size>650*1024)throw new Error('압축 후에도 650KB를 초과합니다. 더 작은 이미지를 선택하세요.');
  const data=await blobToBase64(blob);
  return {mime,data,size:blob.size,originalSize:file.size,width:w,height:h};
}

export async function uploadMedia(file){
  const compressed=await compressImageFile(file);
  const r=await fetch('/api/media',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({mime:compressed.mime,data:compressed.data}),
    signal:AbortSignal.timeout(25000)
  });
  if(r.status===401){
    const err=new Error('사진 업로드에는 관리자 로그인이 필요합니다.');
    err.code='AUTH';
    throw err;
  }
  if(r.status===413)throw new Error('이미지 크기가 너무 큽니다. 더 작은 사진을 선택하세요.');
  if(!r.ok)throw new Error('사진 업로드 실패 ('+r.status+')');
  const res=await r.json();
  return {...res,originalSize:compressed.originalSize,width:compressed.width,height:compressed.height};
}

export async function deleteMedia(url){
  if(!/^\/api\/media\/[a-f0-9-]{36}$/.test(url||''))return;
  try{await fetch(url,{method:'DELETE',signal:AbortSignal.timeout(8000)})}catch{}
}

function renderMenuTable(menuItems){
  const box=el('div','menu-guide');
  box.append(el('div','menu-guide-head','일본어 메뉴판 · 한국어 메뉴 및 가격 안내'));
  const list=el('div','menu-guide-list');
  for(const m of menuItems){
    const row=el('div','menu-guide-row');
    const left=el('div','menu-guide-names');
    if(m.ko)left.append(el('strong','',m.ko));
    if(m.jp)left.append(el('span','menu-jp',m.jp));
    row.append(left);
    if(m.price)row.append(el('b','menu-price',m.price));
    list.append(row);
  }
  box.append(list);
  return box;
}

function renderSource(photo){
  if(!photo.source&&!photo.sourceUrl)return null;
  const bar=el('div','photo-source');
  bar.append(el('span','','출처: '));
  if(photo.sourceUrl){
    bar.append(link(photo.source||photo.sourceUrl,photo.sourceUrl,'source-link'));
  }else{
    bar.append(el('span','',photo.source));
  }
  return bar;
}

export function openLightbox(photos,startIndex=0){
  const dlg=$('lightboxDialog');
  if(!dlg||!photos?.length)return;
  let index=Math.max(0,Math.min(photos.length-1,startIndex));
  let scale=1,tx=0,ty=0,menuOpen=false;
  let pointers=new Map(),pinchStartDist=0,pinchStartScale=1;
  let dragStart=null,swipeStart=null,lastTap=0;

  dlg.replaceChildren();
  const top=el('div','lb-top');
  const counter=el('span','lb-counter');
  const zoomBox=el('div','lb-zoom-controls');
  const zoomLabel=btn('100%','lb-btn',()=>setZoom(1));
  const menuToggle=btn('메뉴 번역','lb-btn',()=>{menuOpen=!menuOpen;drawMeta()});
  const closeBtn=btn('×','lb-btn lb-close',()=>dlg.close());
  closeBtn.setAttribute('aria-label','전체 화면 닫기');
  zoomBox.append(
    btn('−','lb-btn',()=>setZoom(scale-0.5)),
    zoomLabel,
    btn('+','lb-btn',()=>setZoom(scale+0.5)),
    menuToggle,
    closeBtn
  );
  top.append(counter,zoomBox);

  const stage=el('div','lb-stage');
  const img=el('img','lb-img');
  img.draggable=false;img.decoding='async';
  const prevBtn=btn('‹','lb-nav lb-prev',()=>step(-1));
  prevBtn.setAttribute('aria-label','이전 사진');
  const nextBtn=btn('›','lb-nav lb-next',()=>step(1));
  nextBtn.setAttribute('aria-label','다음 사진');
  stage.append(img,prevBtn,nextBtn);

  const meta=el('div','lb-meta');
  dlg.append(top,stage,meta);

  function clampPan(){
    if(scale<=1){tx=0;ty=0;return}
    const maxX=Math.max(80,(stage.clientWidth*(scale-1))/2+60);
    const maxY=Math.max(80,(stage.clientHeight*(scale-1))/2+60);
    tx=Math.max(-maxX,Math.min(maxX,tx));
    ty=Math.max(-maxY,Math.min(maxY,ty));
  }
  function applyTransform(){
    clampPan();
    img.style.transform=`translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    zoomLabel.textContent=Math.round(scale*100)+'%';
    stage.classList.toggle('zoomed',scale>1);
  }
  function setZoom(next){
    scale=Math.max(1,Math.min(4,Math.round(next*20)/20));
    if(scale===1){tx=0;ty=0}
    applyTransform();
  }
  function drawMeta(){
    const ph=photos[index];
    meta.replaceChildren();
    const head=el('div','lb-caption-row');
    head.append(el('span','photo-badge',kindLabel(ph.kind)));
    if(ph.cover)head.append(el('span','photo-badge cover','대표'));
    if(ph.caption)head.append(el('span','lb-caption',ph.caption));
    meta.append(head);
    const src=renderSource(ph);
    if(src)meta.append(src);
    const hasMenu=ph.menuItems&&ph.menuItems.length>0;
    menuToggle.hidden=!hasMenu;
    menuToggle.classList.toggle('active',menuOpen);
    if(hasMenu&&menuOpen)meta.append(renderMenuTable(ph.menuItems));
  }
  function show(i){
    index=(i+photos.length)%photos.length;
    const ph=photos[index];
    scale=1;tx=0;ty=0;menuOpen=ph.kind==='menu'&&!!ph.menuItems?.length;
    img.src=ph.url;img.alt=ph.caption||kindLabel(ph.kind);
    counter.textContent=(index+1)+' / '+photos.length;
    prevBtn.hidden=nextBtn.hidden=photos.length<2;
    applyTransform();
    drawMeta();
  }
  function step(delta){if(photos.length>1)show(index+delta)}

  stage.onpointerdown=ev=>{
    if(ev.target.closest('button'))return;
    stage.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pointers.size===2){
      const [a,b]=[...pointers.values()];
      pinchStartDist=Math.hypot(a.x-b.x,a.y-b.y)||1;
      pinchStartScale=scale;
      dragStart=null;swipeStart=null;
    }else if(pointers.size===1){
      const now=Date.now();
      if(now-lastTap<280){
        setZoom(scale>1.2?1:2.4);
        lastTap=0;dragStart=null;swipeStart=null;return;
      }
      lastTap=now;
      if(scale>1)dragStart={x:ev.clientX-tx,y:ev.clientY-ty};
      else swipeStart={x:ev.clientX,y:ev.clientY};
    }
  };
  stage.onpointermove=ev=>{
    if(!pointers.has(ev.pointerId))return;
    pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pointers.size===2){
      const [a,b]=[...pointers.values()];
      const dist=Math.hypot(a.x-b.x,a.y-b.y)||1;
      setZoom(pinchStartScale*(dist/pinchStartDist));
    }else if(dragStart&&scale>1){
      tx=ev.clientX-dragStart.x;ty=ev.clientY-dragStart.y;applyTransform();
    }
  };
  const endPointer=ev=>{
    pointers.delete(ev.pointerId);
    if(swipeStart&&scale===1&&pointers.size===0){
      const dx=ev.clientX-swipeStart.x,dy=ev.clientY-swipeStart.y;
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.2)step(dx<0?1:-1);
    }
    if(pointers.size<2)pinchStartDist=0;
    if(pointers.size===0){dragStart=null;swipeStart=null}
  };
  stage.onpointerup=endPointer;
  stage.onpointercancel=endPointer;
  stage.onwheel=ev=>{
    ev.preventDefault();
    setZoom(scale+(ev.deltaY<0?0.3:-0.3));
  };
  const onKey=ev=>{
    if(!dlg.open)return;
    if(ev.key==='ArrowLeft'){ev.preventDefault();step(-1)}
    else if(ev.key==='ArrowRight'){ev.preventDefault();step(1)}
    else if(ev.key==='+'||ev.key==='='){ev.preventDefault();setZoom(scale+0.5)}
    else if(ev.key==='-'){ev.preventDefault();setZoom(scale-0.5)}
    else if(ev.key==='0'){ev.preventDefault();setZoom(1)}
  };
  window.addEventListener('keydown',onKey);
  dlg.addEventListener('close',()=>window.removeEventListener('keydown',onKey),{once:true});

  show(index);
  if(!dlg.open)dlg.showModal();
}

export function renderGallery(container,photos,{canEdit=false,compactEmpty=false,onEditPhotos=null}={}){
  container.replaceChildren();
  if(!photos||!photos.length){
    const emptyBox=el('div','gallery-empty'+(compactEmpty&&!canEdit?' compact':''));
    emptyBox.append(p(canEdit?'등록된 사진이 없습니다. 직접 촬영한 사진이나 사용 권한이 확인된 이미지 URL을 추가하세요.':'사용 권한이 확인된 무료 라이선스 사진만 표시합니다. (일정 수정 모드에서 실제 사진을 직접 추가할 수 있습니다.)'));
    if(canEdit&&onEditPhotos)emptyBox.append(btn('＋ 사진 추가','button button-quiet',onEditPhotos));
    container.append(emptyBox);
    return;
  }

  let activeKind='all';
  const distinctKinds=[...new Set(photos.map(x=>x.kind))];
  let filtered=photos;
  let idx=Math.max(0,photos.findIndex(x=>x.cover));

  const filterBar=el('div','gallery-filters');
  const stageWrap=el('div','gallery-stage');
  const thumbs=el('div','gallery-thumbs');
  const infoBox=el('div','gallery-info');
  container.append(filterBar,stageWrap,thumbs,infoBox);

  function drawFilters(){
    filterBar.replaceChildren();
    filterBar.hidden=distinctKinds.length<2;
    if(filterBar.hidden)return;
    const make=(val,label)=>{
      const b=btn(label,'filter'+(activeKind===val?' active':''),()=>{
        activeKind=val;
        filtered=val==='all'?photos:photos.filter(x=>x.kind===val);
        idx=Math.max(0,filtered.findIndex(x=>x.cover));
        drawFilters();drawSlide();
      });
      filterBar.append(b);
    };
    make('all','전체 '+photos.length);
    for(const k of distinctKinds)make(k,kindLabel(k)+' '+photos.filter(x=>x.kind===k).length);
  }

  function drawSlide(){
    const ph=filtered[idx]||filtered[0];
    if(!ph)return;
    stageWrap.replaceChildren();

    const frame=el('div','gallery-frame');
    const img=el('img','gallery-main-img'+(ph.kind==='menu'||ph.kind==='map'?' fit-contain':''));
    img.src=ph.url;img.alt=ph.caption||kindLabel(ph.kind);
    img.loading='lazy';img.decoding='async';
    img.onclick=()=>openLightbox(filtered,idx);
    img.onerror=()=>{
      frame.classList.add('broken');
      img.alt='이미지를 불러올 수 없습니다.';
    };

    const badgeRow=el('div','gallery-badges');
    badgeRow.append(el('span','photo-badge',kindLabel(ph.kind)));
    if(ph.cover)badgeRow.append(el('span','photo-badge cover','대표'));
    const countPill=el('span','gallery-count',(idx+1)+' / '+filtered.length);
    const expandBtn=btn('확대','gallery-expand',ev=>{ev.stopPropagation();openLightbox(filtered,idx)});
    expandBtn.setAttribute('aria-label','사진 전체 화면 확대');

    frame.append(img,badgeRow,countPill,expandBtn);
    if(filtered.length>1){
      const prev=btn('‹','gallery-nav prev',ev=>{ev.stopPropagation();idx=(idx-1+filtered.length)%filtered.length;drawSlide()});
      const next=btn('›','gallery-nav next',ev=>{ev.stopPropagation();idx=(idx+1)%filtered.length;drawSlide()});
      prev.setAttribute('aria-label','이전 사진');
      next.setAttribute('aria-label','다음 사진');
      frame.append(prev,next);
    }

    let touchX=null,touchY=null;
    frame.ontouchstart=ev=>{if(ev.target.closest('button'))return;if(ev.touches.length===1){touchX=ev.touches[0].clientX;touchY=ev.touches[0].clientY}};
    frame.ontouchend=ev=>{
      if(touchX===null||filtered.length<2)return;
      const dx=ev.changedTouches[0].clientX-touchX,dy=ev.changedTouches[0].clientY-touchY;
      touchX=null;touchY=null;
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2){
        idx=(idx+(dx<0?1:-1)+filtered.length)%filtered.length;
        drawSlide();
      }
    };
    stageWrap.append(frame);

    thumbs.replaceChildren();
    thumbs.hidden=filtered.length<2;
    if(!thumbs.hidden){
      filtered.forEach((item,i)=>{
        const t=btn('','gallery-thumb'+(i===idx?' active':''),()=>{idx=i;drawSlide()});
        t.setAttribute('aria-label',(i+1)+'번 사진 '+kindLabel(item.kind));
        const ti=el('img');ti.src=item.url;ti.alt='';ti.loading='lazy';ti.decoding='async';
        t.append(ti);
        if(item.cover)t.append(el('span','thumb-star','★'));
        thumbs.append(t);
      });
    }

    infoBox.replaceChildren();
    if(ph.caption)infoBox.append(el('p','gallery-caption',ph.caption));
    const src=renderSource(ph);
    if(src)infoBox.append(src);
    if(ph.menuItems&&ph.menuItems.length){
      infoBox.append(renderMenuTable(ph.menuItems));
    }else if(ph.kind==='menu'&&canEdit){
      infoBox.append(el('p','gallery-hint','수정 모드에서 이 일본어 메뉴판의 한국어 메뉴명과 가격 설명을 추가할 수 있습니다.'));
    }
  }

  drawFilters();
  drawSlide();
}
