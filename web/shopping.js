import {$,panel,appHost,element as el,btn,link,action,say,attachSkeleton} from './ui.js';
import {SHOPPING_CATEGORIES,SHOPPING_ITEMS} from './shopping-data.js';
import {cleanShopping,expense} from './state.js';
import {openLightbox} from './gallery.js';
import {readPrefs,writePrefs} from './v2.js';
import {mergeShoppingChecks} from './v5.js';

const yen=n=>'¥'+Math.round(n).toLocaleString('ko-KR');
const krw=(n,rate)=>rate>0?'약 '+Math.round(n*rate/100).toLocaleString('ko-KR')+'원':'';

export function resolveShoppingList(state){
  const s=state?.shopping||{};
  const deleted=new Set(Array.isArray(s.deleted)?s.deleted:[]);
  const edits=s.edits||{};
  const entries=s.entries||{};
  const custom=Array.isArray(s.custom)?s.custom:[];
  const base=SHOPPING_ITEMS.filter(it=>!deleted.has(it.id)).map(it=>{
    const ed=edits[it.id];
    const e=entries[it.id]||{};
    return {
      ...it,
      ...(ed?{name:ed.name,jp:ed.jp,cat:ed.cat,estPrice:ed.estPrice,desc:ed.desc,limited:ed.limited,stockNote:ed.stockNote}:{}),
      isCustom:false,
      bought:!!e.bought,
      qty:Number.isInteger(e.qty)&&e.qty>=1?e.qty:1,
      estPrice:e.estPrice!==undefined?e.estPrice:(ed?.estPrice??it.estPrice),
      actualPrice:e.actualPrice!==undefined?e.actualPrice:null
    };
  });
  const extras=custom.filter(it=>!deleted.has(it.id)).map(it=>{
    const e=entries[it.id]||{};
    return {
      ...it,
      tags:[it.cat],
      photoUrl:'',
      photoSource:'',
      photoSourceUrl:'',
      officialUrl:'',
      isCustom:true,
      bought:!!e.bought,
      qty:Number.isInteger(e.qty)&&e.qty>=1?e.qty:1,
      estPrice:e.estPrice!==undefined?e.estPrice:it.estPrice,
      actualPrice:e.actualPrice!==undefined?e.actualPrice:null
    };
  });
  return [...base,...extras];
}

export function shoppingTotals(items){
  let totalCount=items.length;
  let boughtCount=0;
  let estTotal=0;
  let boughtActualTotal=0;
  let boughtEstTotal=0;
  for(const it of items){
    const qty=it.qty||1;
    estTotal+=(it.estPrice||0)*qty;
    if(it.bought){
      boughtCount++;
      const unitActual=it.actualPrice!==null&&it.actualPrice!==undefined?it.actualPrice:(it.estPrice||0);
      boughtActualTotal+=unitActual*qty;
      boughtEstTotal+=(it.estPrice||0)*qty;
    }
  }
  const pct=totalCount?Math.round((boughtCount/totalCount)*100):0;
  return {totalCount,boughtCount,pct,estTotal,boughtActualTotal,boughtEstTotal};
}

export function syncShoppingExpense(state){
  const items=resolveShoppingList(state);
  const bought=items.filter(it=>it.bought);
  const {boughtActualTotal}=shoppingTotals(items);
  const existingIdx=(state.expenses||[]).findIndex(x=>x.ref==='shopping');
  if(!bought.length||boughtActualTotal<1){
    if(existingIdx>=0){
      const nextExp=state.expenses.filter((_,i)=>i!==existingIdx);
      return {next:{...state,expenses:nextExp},action:'removed',prevYen:state.expenses[existingIdx].yen,yen:0,count:0};
    }
    return {next:state,action:'empty',prevYen:0,yen:0,count:0};
  }
  const title=`쇼핑 리스트 구매 (${bought.length}종)`;
  const record=expense({
    day:2,
    title:title.slice(0,100),
    yen:Math.round(boughtActualTotal),
    payer:existingIdx>=0?state.expenses[existingIdx].payer:0,
    for:existingIdx>=0?state.expenses[existingIdx].for:'both',
    ref:'shopping'
  });
  const nextExp=(state.expenses||[]).slice();
  if(existingIdx>=0){
    const prevYen=nextExp[existingIdx].yen;
    nextExp[existingIdx]=record;
    return {next:{...state,expenses:nextExp},action:'updated',prevYen,yen:record.yen,count:bought.length};
  }
  nextExp.push(record);
  return {next:{...state,expenses:nextExp},action:'added',prevYen:0,yen:record.yen,count:bought.length};
}

export function openShoppingPanel(stateOrGetter,save,{viewer=false,onOpenExpenses=null,getSyncInfo=null}={}){
  const getState=typeof stateOrGetter==='function'?stateOrGetter:()=>stateOrGetter;
  let activeCat='전체';
  let query='';
  let unboughtOnly=false;
  let viewMode=readPrefs().storeMode?'grid':'list';
  let storeMode=!!readPrefs().storeMode;
  let syncStatus=''; // '' | 'syncing' | 'synced' | 'error'
  let failedCheck=null; // { itemId, bought }
  let pollTimer=null;

  const isLinked=()=>!!getSyncInfo?.()?.isLinked?.();
  const viewHdr=()=>getSyncInfo?.()?.headers?.()||{};

  async function pullChecks({silent=true}={}){
    if(!isLinked())return;
    try{
      const r=await fetch('/api/shopping-checks',{cache:'no-store',headers:viewHdr()});
      if(!r.ok)throw Error(String(r.status));
      const data=await r.json();
      const s=getState();
      const mergedEntries=mergeShoppingChecks(s.shopping?.entries,data.checks);
      if(JSON.stringify(mergedEntries)!==JSON.stringify(s.shopping?.entries||{})){
        save({...s,shopping:cleanShopping({...(s.shopping||{}),entries:mergedEntries})},{skipFullSync:true});
      }
      if(!failedCheck)syncStatus='synced';
      if(!silent&&$('appView')?.dataset?.app==='shopping')render();
    }catch{
      if(!silent){syncStatus='error';if($('appView')?.dataset?.app==='shopping')render();}
    }
  }

  async function pushSingleCheck(itemId,bought){
    if(!isLinked())return;
    syncStatus='syncing';
    failedCheck=null;
    try{
      const r=await fetch('/api/shopping-checks',{
        method:'POST',
        cache:'no-store',
        headers:{'Content-Type':'application/json',...viewHdr()},
        body:JSON.stringify({itemId,bought})
      });
      if(!r.ok)throw Error(String(r.status));
      const data=await r.json();
      const s=getState();
      const mergedEntries=mergeShoppingChecks(s.shopping?.entries,data.checks);
      save({...s,shopping:cleanShopping({...(s.shopping||{}),entries:mergedEntries})},{skipFullSync:true});
      syncStatus='synced';
      failedCheck=null;
    }catch{
      syncStatus='error';
      failedCheck={itemId,bought};
      say('동기화 대기 중 · 재시도할 수 있습니다.');
    }
    if($('appView')?.dataset?.app==='shopping')render();
  }

  function patchShopping(mutator){
    const s=getState();
    const cur=structuredClone(s.shopping||{});
    if(!cur.entries)cur.entries={};
    if(!cur.custom)cur.custom=[];
    if(!cur.deleted)cur.deleted=[];
    if(!cur.edits)cur.edits={};
    mutator(cur);
    save({...s,shopping:cleanShopping(cur)});
  }

  function renderForm(existing=null){
    const isEdit=!!existing;
    const b=panel(isEdit?'쇼핑 상품 수정':'쇼핑 상품 추가');
    const form=el('form','shop-form');
    const grid=el('div','form-grid');
    const mkInput=(label,id,val,opts={})=>{
      const l=el('label',opts.wide?'wide':'',label);
      const inp=el(opts.tag||'input');
      inp.id=id;
      if(opts.type)inp.type=opts.type;
      if(opts.required)inp.required=true;
      if(opts.maxlength)inp.maxLength=opts.maxlength;
      if(opts.placeholder)inp.placeholder=opts.placeholder;
      if(opts.min!==undefined)inp.min=String(opts.min);
      if(opts.max!==undefined)inp.max=String(opts.max);
      if(opts.inputmode)inp.inputMode=opts.inputmode;
      if(opts.tag==='select'){
        for(const o of opts.options||[])inp.add(new Option(o,o));
      }
      inp.value=val??'';
      l.append(inp);
      return {l,inp};
    };
    const fName=mkInput('한글 상품명 *','sfName',existing?.name||'',{wide:true,required:true,maxlength:80,placeholder:'예) 말차 킷캣 한정판'});
    const fJp=mkInput('일본어 상품명','sfJp',existing?.jp||'',{wide:true,maxlength:100,placeholder:'예) キットカット 抹茶'});
    const fCat=mkInput('카테고리','sfCat',existing?.cat||'말차',{tag:'select',options:SHOPPING_CATEGORIES.filter(c=>c!=='전체')});
    const fPrice=mkInput('예상 가격 (엔)','sfPrice',existing?.estPrice??0,{type:'number',min:0,max:1000000,inputmode:'numeric'});
    const fLimited=mkInput('한정 구분','sfLimited',existing?.limited||'상시 판매',{maxlength:40,placeholder:'예) 지역 한정 / 기간 한정 / 돈키호테 한정'});
    const fStock=mkInput('재고 안내','sfStock',existing?.stockNote||'',{maxlength:80,placeholder:'예) 재고 미확인'});
    const fDesc=mkInput('상품 특징','sfDesc',existing?.desc||'',{wide:true,maxlength:220,placeholder:'맛·특징·메모'});
    grid.append(fName.l,fJp.l,fCat.l,fPrice.l,fLimited.l,fStock.l,fDesc.l);
    form.append(grid);
    const acts=el('div','dialog-actions');
    const right=el('div','actions-right');
    right.append(btn('취소','button button-quiet',()=>render()));
    const submitBtn=el('button','button button-primary',isEdit?'수정 저장':'상품 추가');
    submitBtn.type='submit';
    right.append(submitBtn);
    if(isEdit){
      acts.append(btn('삭제','button button-danger',()=>{
        if(!confirm(`"${existing.name}" 상품을 목록에서 삭제할까요?`))return;
        patchShopping(cur=>{
          if(existing.isCustom){cur.custom=cur.custom.filter(x=>x.id!==existing.id);}
          else if(!cur.deleted.includes(existing.id)){cur.deleted.push(existing.id);}
          delete cur.entries[existing.id];
          delete cur.edits[existing.id];
        });
        say('상품을 삭제했습니다.');
        render();
      }));
    }
    acts.append(right);
    form.append(acts);
    form.onsubmit=ev=>{
      ev.preventDefault();
      const name=fName.inp.value.trim();
      if(!name){say('상품명을 입력하세요.');return;}
      const payload={
        name,
        jp:fJp.inp.value.trim(),
        cat:fCat.inp.value,
        estPrice:Math.max(0,Math.round(Number(fPrice.inp.value)||0)),
        desc:fDesc.inp.value.trim(),
        limited:fLimited.inp.value.trim(),
        stockNote:fStock.inp.value.trim()
      };
      patchShopping(cur=>{
        if(isEdit){
          if(existing.isCustom){
            const idx=cur.custom.findIndex(x=>x.id===existing.id);
            if(idx>=0)cur.custom[idx]={...cur.custom[idx],...payload};
          }else{
            cur.edits[existing.id]=payload;
          }
          if(!cur.entries[existing.id])cur.entries[existing.id]={};
          cur.entries[existing.id].estPrice=payload.estPrice;
        }else{
          const id='shop-c-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
          cur.custom.push({id,...payload});
          cur.entries[id]={bought:false,qty:1,estPrice:payload.estPrice};
        }
      });
      say(isEdit?'상품 정보를 수정했습니다.':'새 상품을 추가했습니다.');
      render();
    };
    b.append(form);
  }

  function render(){
    const s=getState();
    const rate=s.rate||830;
    const allItems=resolveShoppingList(s);
    const t=shoppingTotals(allItems);
    const existingShopExp=(s.expenses||[]).find(x=>x.ref==='shopping');

    const b=appHost('shopping','쇼핑 리스트 · MEGA 돈키호테');
    b.classList.add('shopping-panel');

    // Summary ledger
    const sum=el('div','shop-summary');
    const progRow=el('div','shop-prog-row');
    progRow.append(el('strong','',`구매 완료 ${t.boughtCount} / ${t.totalCount}종`),el('span','shop-pct',`${t.pct}%`));
    const bar=el('div','shop-bar');
    const fill=el('div','shop-bar-fill');
    fill.style.width=`${t.pct}%`;
    bar.append(fill);
    const moneyRow=el('div','shop-money-grid');
    const estBox=el('div','shop-money-cell');
    estBox.append(el('small','','전체 예상 금액'),el('strong','',yen(t.estTotal)),el('span','',krw(t.estTotal,rate)));
    const actBox=el('div','shop-money-cell');
    actBox.append(el('small','','구매 완료 결제 합계'),el('strong','',yen(t.boughtActualTotal)),el('span','',krw(t.boughtActualTotal,rate)));
    moneyRow.append(estBox,actBox);
    sum.append(progRow,bar,moneyRow);

    if(existingShopExp){
      sum.append(el('div','shop-exp-status',`경비 연동됨 · ${existingShopExp.title} (${yen(existingShopExp.yen)}) · 재반영 시 중복 없이 갱신`));
    }
    if(isLinked()){
      const sRow=el('div','v5-shop-sync-bar'+(syncStatus==='error'?' is-error':''));
      const txt=syncStatus==='error'?'미동기화 · 체크 상태가 이 기기에만 저장되었습니다.'
        :syncStatus==='syncing'?'동행 쇼핑 체크 동기화 중…'
        :'동행 쇼핑 체크 실시간 연결됨 (상품별 병합 · 바우처 분리)';
      sRow.append(el('span','',txt));
      if(syncStatus==='error'){
        sRow.append(btn('재시도','mini-link',()=>{
          if(failedCheck)pushSingleCheck(failedCheck.itemId,failedCheck.bought);
          else pullChecks({silent:false});
        }));
      }else{
        sRow.append(btn('새로고침','mini-link',()=>pullChecks({silent:false})));
      }
      sum.append(sRow);
    }else{
      const localRow=el('div','v5-shop-sync-bar is-local');
      localRow.append(el('span','','동행 미연결 · 이 기기에만 저장됨 (공유 링크 연결 시 상품별 체크 병합)'));
      sum.append(localRow);
    }
    const sumBtns=el('div','shop-sum-actions');
    if(!viewer){
      sumBtns.append(action('＋ 상품 추가',()=>renderForm(null),true));
      sumBtns.append(action(existingShopExp?'경비 내역 갱신':'구매 내역 경비 반영',()=>{
        const cur=getState();
        const res=syncShoppingExpense(cur);
        if(res.action==='empty'){say('먼저 구매 완료로 체크한 상품을 선택하세요.');return;}
        save(res.next);
        if(res.action==='added')say(`경비(2일차)에 ${yen(res.yen)} 지출을 등록했습니다.`);
        else if(res.action==='updated')say(`기존 쇼핑 지출을 ${yen(res.prevYen)} → ${yen(res.yen)}으로 갱신했습니다.`);
        else if(res.action==='removed')say('구매 완료 상품이 없어 연동된 쇼핑 지출을 제거했습니다.');
        render();
      }));
    }
    if(onOpenExpenses)sumBtns.append(btn('경비 열기 →','mini-link',()=>{$('panel').close();onOpenExpenses()}));
    sum.append(sumBtns);
    b.append(sum);

    // V4.7: Segmented Grid/List control + independent Store Mode switch
    const modeBar=el('div','shop-mode-bar v47-shop-mode-bar');
    const seg=el('div','v47-segmented');
    seg.setAttribute('role','group');
    seg.setAttribute('aria-label','상품 보기 방식');
    seg.append(
      btn('그리드','v47-seg-btn'+(viewMode==='grid'?' active':''),()=>{if(viewMode!=='grid'){viewMode='grid';render()}}),
      btn('리스트','v47-seg-btn'+(viewMode==='list'?' active':''),()=>{if(viewMode!=='list'){viewMode='list';render()}})
    );
    const storeChip=btn(storeMode?'매장 모드 켜짐':'매장 모드','v47-store-switch'+(storeMode?' is-on':''),()=>{
      storeMode=!storeMode;
      writePrefs({storeMode});
      if(storeMode){unboughtOnly=true;viewMode='grid';}
      render();
    });
    storeChip.setAttribute('aria-pressed',String(storeMode));
    modeBar.append(seg,storeChip);
    b.append(modeBar);

    // Search + Unbought toggle
    const ctrl=el('div','shop-controls');
    const search=el('input','shop-search');
    search.type='search';
    search.placeholder='한글 · 일본어 상품명 검색';
    search.value=query;
    const toggleBtn=btn(unboughtOnly?'미구매만 보기 ✓':'미구매만 보기','filter'+(unboughtOnly?' active':''),()=>{
      unboughtOnly=!unboughtOnly;render();
    });
    ctrl.append(search,toggleBtn);
    b.append(ctrl);

    // Category filter chips
    const cats=el('div','shop-cats');
    for(const c of SHOPPING_CATEGORIES){
      const count=c==='전체'?allItems.length:allItems.filter(it=>it.cat===c||it.tags?.includes(c)).length;
      const chip=btn(`${c} ${count}`,'filter'+(activeCat===c?' active':''),()=>{activeCat=c;render()});
      cats.append(chip);
    }
    b.append(cats);

    // List container (live-updated on search input without losing focus!)
    const listWrap=el('div','shop-list'+(viewMode==='grid'?' is-grid':''));
    b.append(listWrap);

    function drawList(){
      listWrap.replaceChildren();
      const q=query.trim().toLowerCase();
      const filtered=allItems.filter(it=>{
        if(activeCat!=='전체'&&it.cat!==activeCat&&!(it.tags||[]).includes(activeCat))return false;
        if(unboughtOnly&&it.bought)return false;
        if(q){
          const hay=`${it.name} ${it.jp} ${it.desc} ${it.cat} ${it.limited}`.toLowerCase();
          if(!hay.includes(q))return false;
        }
        return true;
      });
      if(!filtered.length){
        listWrap.append(el('p','dialog-desc','조건에 맞는 상품이 없습니다.'));
        return;
      }
      const lbPhotos=filtered.filter(it=>it.photoUrl).map(it=>({
        url:it.photoUrl,
        caption:`${it.name} (${it.jp||''})`,
        source:it.photoSource||'',
        sourceUrl:it.photoSourceUrl||''
      }));

      for(let idx=0;idx<filtered.length;idx++){
        const it=filtered[idx];
        const card=el('article','shop-card'+(it.bought?' is-bought':''));
        // Media thumbnail
        const media=el('div','shop-thumb-wrap');
        if(it.photoUrl){
          const img=el('img','shop-thumb');
          img.src=it.photoUrl;
          img.alt=it.name;
          img.loading=idx<8?'eager':'lazy';
          img.decoding='async';
          attachSkeleton(img,it.photoUrl);
          media.append(img);
          media.style.cursor='zoom-in';
          media.title='사진 크게 보기';
          media.onclick=()=>{
            const li=lbPhotos.findIndex(p=>p.url===it.photoUrl);
            openLightbox(lbPhotos,Math.max(0,li));
          };
        }else{
          const ph=el('div','shop-thumb-empty v47-pkg-ph');
          ph.append(
            el('span','v47-pkg-cat',it.cat||'상품'),
            el('strong','v47-pkg-jp',it.jp||it.name),
            el('span','v47-pkg-note','패키지 이미지 준비 중')
          );
          if(it.officialUrl)ph.append(link('공식 확인 ↗',it.officialUrl,'mini-link'));
          media.append(ph);
        }

        // Info body
        const info=el('div','shop-info');
        const head=el('div','shop-head');
        const chkWrap=el('label','shop-check');
        const chk=el('input');
        chk.type='checkbox';
        chk.checked=it.bought;
        // Linked companions can collaboratively toggle ONLY shopping checkboxes!
        chk.disabled=!!viewer&&!isLinked();
        chk.setAttribute('aria-label',`${it.name} 구매 완료`);
        chk.onchange=()=>{
          const nextBought=chk.checked;
          patchShopping(cur=>{
            if(!cur.entries[it.id])cur.entries[it.id]={qty:it.qty};
            cur.entries[it.id].bought=nextBought;
          });
          if(isLinked())pushSingleCheck(it.id,nextBought);
          render();
        };
        chkWrap.append(chk);

        const titleBox=el('div','shop-titles');
        titleBox.append(el('h3','',it.name));
        if(it.jp)titleBox.append(el('div','shop-jp',it.jp));
        head.append(titleBox,chkWrap);
        info.append(head);

        // Badges
        const badges=el('div','shop-badges');
        badges.append(el('span','shop-badge cat',it.cat));
        if(it.limited&&it.limited!=='상시 판매')badges.append(el('span','shop-badge limited',it.limited));
        if(it.stockNote)badges.append(el('span','shop-badge stock',it.stockNote));
        info.append(badges);

        if(it.desc)info.append(el('p','shop-desc',it.desc));

        // Qty + Prices row
        const prices=el('div','shop-price-grid');
        // Quantity stepper
        const qBox=el('div','shop-qty-box');
        qBox.append(el('small','','수량'));
        const stepper=el('div','shop-stepper');
        const minus=btn('−','shop-step-btn',()=>{
          if(viewer||it.qty<=1)return;
          patchShopping(cur=>{
            if(!cur.entries[it.id])cur.entries[it.id]={};
            cur.entries[it.id].qty=it.qty-1;
          });
          render();
        });
        minus.disabled=!!viewer||it.qty<=1;
        const plus=btn('＋','shop-step-btn',()=>{
          if(viewer||it.qty>=99)return;
          patchShopping(cur=>{
            if(!cur.entries[it.id])cur.entries[it.id]={};
            cur.entries[it.id].qty=it.qty+1;
          });
          render();
        });
        plus.disabled=!!viewer||it.qty>=99;
        stepper.append(minus,el('span','shop-qty-val',String(it.qty)),plus);
        qBox.append(stepper);
        prices.append(qBox);

        // Estimated price (editable)
        const eBox=el('label','shop-num-box');
        eBox.append(el('small','','예상 단가(¥)'));
        const eInp=el('input');
        eInp.type='number';eInp.inputMode='numeric';eInp.min='0';eInp.max='1000000';
        eInp.value=String(it.estPrice??0);
        eInp.disabled=!!viewer;
        eInp.onchange=()=>{
          const v=Math.max(0,Math.round(Number(eInp.value)||0));
          patchShopping(cur=>{
            if(!cur.entries[it.id])cur.entries[it.id]={};
            cur.entries[it.id].estPrice=v;
          });
          render();
        };
        eBox.append(eInp,el('em','',krw((it.estPrice||0)*it.qty,rate)));
        prices.append(eBox);

        // Actual price (optional)
        const aBox=el('label','shop-num-box');
        aBox.append(el('small','','실제 단가(¥)'));
        const aInp=el('input');
        aInp.type='number';aInp.inputMode='numeric';aInp.min='0';aInp.max='1000000';
        aInp.placeholder='미입력';
        aInp.value=it.actualPrice!==null&&it.actualPrice!==undefined?String(it.actualPrice):'';
        aInp.disabled=!!viewer;
        aInp.onchange=()=>{
          const raw=aInp.value.trim();
          const v=raw===''?null:Math.max(0,Math.round(Number(raw)||0));
          patchShopping(cur=>{
            if(!cur.entries[it.id])cur.entries[it.id]={};
            cur.entries[it.id].actualPrice=v;
          });
          render();
        };
        const effUnit=it.actualPrice!==null&&it.actualPrice!==undefined?it.actualPrice:(it.estPrice||0);
        aBox.append(aInp,el('em','',it.actualPrice!==null?`소계 ${yen(effUnit*it.qty)}`:`예상 ${yen(effUnit*it.qty)}`));
        prices.append(aBox);

        info.append(prices);

        // Footer links / actions
        const foot=el('div','shop-foot');
        if(it.officialUrl)foot.append(link('공식 ↗',it.officialUrl,'mini-link'));
        if(it.photoSourceUrl)foot.append(link('출처 ↗',it.photoSourceUrl,'mini-link'));
        if(!viewer){
          const right=el('div','shop-foot-actions');
          right.append(btn('수정','mini-link',()=>renderForm(it)));
          right.append(btn('삭제','mini-link danger',()=>{
            if(!confirm(`"${it.name}" 상품을 목록에서 삭제할까요?`))return;
            patchShopping(cur=>{
              if(it.isCustom)cur.custom=cur.custom.filter(x=>x.id!==it.id);
              else if(!cur.deleted.includes(it.id))cur.deleted.push(it.id);
              delete cur.entries[it.id];
              delete cur.edits[it.id];
            });
            say('상품을 삭제했습니다.');
            render();
          }));
          foot.append(right);
        }
        info.append(foot);

        card.append(media,info);
        listWrap.append(card);
      }
    }

    search.oninput=()=>{query=search.value;drawList()};
    drawList();

    // F37: Sticky bottom total bar in Store Mode (safe-area aware)
    if(storeMode){
      const sticky=el('div','shop-store-sticky');
      const left=el('div');
      const unboughtCnt=t.totalCount-t.boughtCount;
      left.append(el('strong','',`결제 예정 ${yen(t.boughtActualTotal)}`),el('small','',` · 남은 ${unboughtCnt}종`));
      const right=btn('경비 반영','button button-primary',()=>{
        const cur=getState();
        const res=syncShoppingExpense(cur);
        if(res.action==='empty'){say('먼저 구매 완료로 체크하세요.');return;}
        save(res.next);
        say(`경비 반영 완료 (${yen(res.yen)})`);
        render();
      });
      sticky.append(left,right);
      b.append(sticky);
    }

    // Ensure class clears when panel closes
    $('panel').addEventListener('close',()=>$('panel').classList.remove('shopping-panel'),{once:true});
  }

  render();
  if(isLinked()){
    pullChecks({silent:false});
    pollTimer=setInterval(()=>{
      if($('appView')?.dataset?.app!=='shopping'||$('appView')?.hidden){clearInterval(pollTimer);pollTimer=null;return}
      if(!document.hidden&&navigator.onLine)pullChecks({silent:false});
    },12000);
  }
}
