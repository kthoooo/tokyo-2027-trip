import {$,panel,appHost,p,element as el,action,btn,link,download,write,read,say} from './ui.js';
import {TRIP} from './itinerary.js';
import {local,delay,locked,ledger,expense,current,parseYenEstimate} from './state.js';
import {previewDelay,readPrefs,writePrefs} from './v2.js';
import {BASE_DETAILS} from './details-data.js';
export function adjust(state,items,save){
 const b=panel('시간 일괄 조정','<div class="form-grid"><label class="wide">이 일정부터 하루 끝까지<select id="after"></select></label><label>방향<select id="sign"><option value="1">늦추기</option><option value="-1">앞당기기</option></select></label><label>조정할 시간 (분)<input type="number" inputmode="numeric" min="1" max="720" value="10" id="amount"></label></div><div class="event-actions" id="presets"></div><div id="changes"></div>');
 const after=$('after');
 for(const e of items)after.add(new Option(e.time+' '+e.title+(locked(e)?' · 잠금':''),e.id));
 after.value=items.find(e=>!state.done[e.id]&&!locked(e))?.id||items[0]?.id||'';
 const area=$('changes');
 // F32: Non-cumulative preview always calculated from original baseline state
 function preview(){
  area.replaceChildren();
  try{
   const {out,diffs,impacts}=previewDelay(state,state.tab,after.value,Number($('amount').value)*Number($('sign').value));
   area.append(p('원본 기준으로 매번 재계산되어 지연이 누적되지 않습니다. 고정 예약·항공편·열차는 잠깁니다.'));
   if(!diffs.length){area.append(p('조정할 수 있는 유동 일정이 없습니다.'));return}
   for(const im of impacts){
    area.append(el('div','warn compact',`⚠ ${im.reason} · ${im.moving.title} ↔ ${im.fixed.title} (${im.shortByMin}분 부족)`));
   }
   const tbl=el('table','v2-diff-table');
   tbl.innerHTML='<thead><tr><th>일정</th><th>기존</th><th>변경</th><th>증감</th></tr></thead>';
   const tb=el('tbody');
   for(const d of diffs){
    const tr=el('tr');
    tr.append(
     el('td','',d.title),
     el('td','v2-diff-time',d.oldTime),
     el('td','v2-diff-time',d.newTime),
     el('td','v2-diff-time',(d.deltaMin>0?'+':'')+d.deltaMin+'분')
    );
    tb.append(tr);
   }
   tbl.append(tb);
   area.append(tbl);
   const acts=el('div','event-actions');
   acts.append(
    action(diffs.length+'개 일정 적용',()=>{
     if(impacts.length&&!confirm(`고정 일정 충돌·겹침이 ${impacts.length}건 있습니다. 그대로 적용할까요?`))return;
     save(out);
     $('panel').close();
     say(`${diffs.length}개 일정을 조정했습니다. 더보기에서 되돌릴 수 있습니다.`);
    },true),
    action('취소',()=>$('panel').close())
   );
   area.append(acts);
  }catch(e){area.append(p(e.message))}
 }
 for(const n of [10,20,30,60])$('presets').append(btn(n+'분','filter',()=>{$('amount').value=n;preview()}));
 after.onchange=$('sign').onchange=$('amount').oninput=preview;preview()
}
export function money(state,save,viewer){
 const yen=n=>'¥'+n.toLocaleString('ko-KR');
 const {expenses:xs,rate}=state,{total,days,paid,net}=ledger(xs);
 const b=appHost('expenses','2인 여행 경비','<div class="total'+(net===0?' is-settled':'')+'"><small>실제 지출 합계</small><h2>'+yen(total)+'</h2><div id="krw"></div><p>'+(net===0?'정산 완료 (추가 송금 없음)':(net>0?'B가 A에게 ':'A가 B에게 ')+yen(Math.abs(net))+' 보내기')+'</p></div>');

 const grid=el('div','v47-exp-grid');
 // Card 1: A/B Settlement Summary
 const settleCard=el('section','v47-exp-card');
 settleCard.append(el('h3','v47-exp-card-title','결제 분담 요약'));
 const stat=el('div','moneyStats');
 const aBox=el('div','v47-payer-box');aBox.append(el('small','','A 결제'),el('strong','',yen(paid)));
 const bBox=el('div','v47-payer-box');bBox.append(el('small','','B 결제'),el('strong','',yen(total-paid)));
 stat.append(aBox,bBox);
 settleCard.append(stat,p('공동 지출은 반씩 나누고 남는 1엔은 A가 부담합니다. 확정 결제액은 환율 변경 시 덮어쓰지 않습니다.'));
 if(!viewer)settleCard.append(action('＋ 지출 기록',()=>form(),true));

 // Card 2: Rate & Total Budget Settings
 const cfgCard=el('section','v47-exp-card');
 cfgCard.append(el('h3','v47-exp-card-title','환율 · 예산 설정'));
 const prefBudget=readPrefs().budgetYen||0;
 const budWrap=el('label','rate','총예산 (엔, 0=미설정) ');
 const budIn=el('input');budIn.type='number';budIn.min='0';budIn.max='99999999';budIn.value=prefBudget||'';budIn.placeholder='예) 150000';budIn.inputMode='numeric';
 const budStatus=el('div','v2-budget-bars');
 const drawBars=bud=>{
  budStatus.replaceChildren();
  if(bud>0){
   const rem=bud-total,pct=Math.min(100,Math.round(total/bud*100));
   const row=el('div','v2-bar-row');
   row.append(el('span','','예산 사용'),(()=>{const tr=el('div','v2-bar-track'),fl=el('div','v2-bar-fill'+(rem<0?' over':' ok'));fl.style.width=pct+'%';tr.append(fl);return tr})(),el('strong','v2-budget-val',pct+'%'));
   budStatus.append(row,el('small','',rem>=0?`잔액 ${yen(rem)} (약 ${Math.round(rem*(input?.valueAsNumber||rate)/100).toLocaleString('ko-KR')}원)`:`예산 초과 ${yen(Math.abs(rem))}`));
  }
  const maxDay=Math.max(1,...days);
  days.forEach((sum,d)=>{
   const row=el('div','v2-bar-row');
   const pct=Math.round(sum/maxDay*100);
   row.append(el('span','','DAY '+(d+1)),(()=>{const tr=el('div','v2-bar-track'),fl=el('div','v2-bar-fill');fl.style.width=pct+'%';tr.append(fl);return tr})(),el('span','v2-budget-val',yen(sum)));
   budStatus.append(row);
  });
 };
 budIn.onchange=()=>{const v=Math.max(0,Math.round(Number(budIn.value)||0));writePrefs({budgetYen:v});drawBars(v)};
 budWrap.append(budIn);
 const r=el('label','rate','100엔당 원화 (직접 입력) '),input=el('input');
 input.type='number';input.step='0.01';input.min='0.01';input.max='100000';input.value=rate;input.inputMode='decimal';
 const calc=()=>{$('krw').textContent=input.valueAsNumber>0?'약 '+Math.round(total*input.valueAsNumber/100).toLocaleString('ko-KR')+'원 (기준: 100엔='+input.valueAsNumber+'원)':'환율을 입력하세요.';drawBars(Math.max(0,Math.round(Number(budIn.value)||0)))};
 input.oninput=calc;input.onchange=()=>{if(input.valueAsNumber>0&&input.checkValidity()){if(!viewer)save({...state,rate:input.valueAsNumber})}else{input.value=rate;calc()}};
 r.append(input);
 cfgCard.append(r,budWrap);

 // Card 3: Daily Bars Card
 const chartCard=el('section','v47-exp-card v47-exp-wide');
 chartCard.append(el('h3','v47-exp-card-title','일차별 지출 현황'),budStatus);

 grid.append(settleCard,cfgCard,chartCard);
 b.append(grid);
 calc();

 const pbRows=[];let pbDelta=0;
 for(const e of current(state)){
  const entry=state.planB?.[e.id];
  if(!entry?.activeId)continue;
  const opt=entry.options?.find(x=>x.id===entry.activeId);
  if(!opt)continue;
  const origYen=parseYenEstimate(BASE_DETAILS[e.id]?.price||'');
  const diff=opt.yenCost&&origYen?opt.yenCost-origYen:null;
  if(diff!==null)pbDelta+=diff;
  pbRows.push({e,opt,origYen,diff});
 }
 if(pbRows.length){
  const pbBox=el('div','planb-expense-box');
  pbBox.append(el('strong','','플랜 B 적용에 따른 예상 경비 변동 '+(pbDelta===0?'(차이 없음)':(pbDelta>0?'+':'')+'¥'+pbDelta.toLocaleString('ko-KR')+' / 1인 기준')));
  for(const r of pbRows){
   pbBox.append(el('small','',`${r.e.title} → ${r.opt.title}: ${r.origYen?'¥'+r.origYen.toLocaleString('ko-KR'):'미정'} → ${r.opt.yenCost?'¥'+r.opt.yenCost.toLocaleString('ko-KR'):(r.opt.price||'미정')}`));
  }
  pbBox.append(el('small','','실제 결제 기록(위 합계)은 그대로 유지되며, 현장 결제 후 지출 기록으로 반영하세요.'));
  b.append(pbBox);
 }

 // Reference Estimated Cost Card (clearly separated from actual expenses!)
 const estCats={food:0,transport:0,attraction:0};
 for(const e of current(state)){
  const dInfo=BASE_DETAILS[e.id];
  if(!dInfo)continue;
  const txt=dInfo.price||dInfo.fare||dInfo.admission||'';
  const val=parseYenEstimate(txt);
  if(!val)continue;
  if(e.category==='food')estCats.food+=val;
  else if(e.category==='transport')estCats.transport+=val;
  else if(e.category==='attraction'||e.category==='activity')estCats.attraction+=val;
 }
 const estSum=estCats.food+estCats.transport+estCats.attraction;
 if(!xs.length){
  const emptyCard=el('section','v47-exp-card v47-exp-empty');
  emptyCard.append(
   el('strong','','아직 기록된 실제 지출이 없습니다'),
   p('현지 결제나 사전 예매 내역을 기록하면 일차별 그래프와 2인 정산 금액이 자동 계산됩니다.')
  );
  if(!viewer)emptyCard.append(action('첫 지출 기록하기',()=>form(),true));
  b.append(emptyCard);
 }
 if(estSum>0){
  const estCard=el('section','v47-exp-card v47-exp-est');
  estCard.append(
   el('div','v47-est-head',undefined)
  );
  estCard.querySelector('.v47-est-head').append(
   el('h3','v47-exp-card-title','일정 기반 예상 경비 참고'),
   el('span','v47-est-tag','추정치 · 실제 지출 별도')
  );
  const estGrid=el('div','v47-est-grid');
  for(const [lbl,val] of [['식사 예상 (1인)',estCats.food],['교통 요금 참고 (1인)',estCats.transport],['입장권·시설 (1인)',estCats.attraction]]){
   const cell=el('div','v47-est-cell');
   cell.append(el('small','',lbl),el('strong','',yen(val)));
   estGrid.append(cell);
  }
  estCard.append(estGrid,el('small','dialog-desc','일정 상세에 기재된 가격 범위 하한/단일 요금 기준 참고치이며, 24시간권·사전 구매권 적용 여부 및 메뉴 선택에 따라 실제 금액과 다릅니다.'));
  b.append(estCard);
 }

 if(xs.length){
  const listCard=el('section','v47-exp-card');
  listCard.append(el('h3','v47-exp-card-title','일차별 지출 내역'));
  days.forEach((sum,d)=>{
   const dayXs=xs.map((x,i)=>({x,i})).filter(({x})=>x.day===d+1);
   if(!dayXs.length)return;
   listCard.append(el('h4','billday',TRIP.days[d].label+' · '+yen(sum)));
   dayXs.forEach(({x,i})=>{
    const row=el('div','maprow');
    row.append(el('span','',x.title+' · '+(x.payer?'B':'A')+' 결제 / '+({both:'공동',a:'A 개인',b:'B 개인'})[x.for]),el('b','',yen(x.yen)));
    if(!viewer)row.append(btn('수정','mini-link',()=>form(i)));
    listCard.append(row);
   });
  });
  b.append(listCard);
 }
 function form(i){
  const x=xs[i]||{day:state.tab,payer:0,for:'both',title:'',yen:''};
  panel('지출 기록','<form id="bill"><div class="form-grid"><label class="wide">사용처<input id="what" required maxlength="100" placeholder="예) 점심 식사"></label><label>일차<select id="bday"></select></label><label>금액 (엔)<input type="number" inputmode="numeric" required min="1" max="99999999" id="cost"></label><label>결제한 사람<select id="payer"><option value="0">A</option><option value="1">B</option></select></label><label>부담할 사람<select id="who"><option value="both">공동 · 반반</option><option value="a">A 개인</option><option value="b">B 개인</option></select></label></div><div class="dialog-actions"><button type="button" class="button button-quiet" id="cancelBill">취소</button><button class="button button-primary">저장</button></div></form>');
  for(const d of TRIP.days)$('bday').add(new Option(d.label,d.id));
  for(const [id,k] of Object.entries({what:'title',bday:'day',cost:'yen',payer:'payer',who:'for'}))$(id).value=x[k];
  const finish=arr=>{const next={...state,expenses:arr,rate:+input.value||rate};save(next);money(next,save,viewer)};
  $('cancelBill').onclick=()=>money({...state,rate:+input.value||rate},save,viewer);
  if(i!==undefined)$('bill').append(btn('기록 삭제','button button-danger',()=>{if(confirm('이 지출을 삭제할까요?'))finish(xs.filter((_,j)=>i!==j))}));
  $('bill').onsubmit=ev=>{ev.preventDefault();try{
   const arr=xs.slice();arr[i??arr.length]=expense({day:+$('bday').value,title:$('what').value.trim(),yen:+$('cost').value,payer:+$('payer').value,for:$('who').value});if(arr.length>1000)throw Error('최대 1,000건까지 기록됩니다.');finish(arr)
  }catch(e){say(e.message)}};
 }
}
export const weatherEndpoint='https://api.open-meteo.com/v1/forecast?latitude=35.68&longitude=139.76&timezone=Asia%2FTokyo&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&forecast_days=16';
const sky=c=>c===0?'맑음':c<3?'구름 조금':c===3?'흐림':c<50?'안개':c<60?'이슬비':c<70?'비':c<80?'눈':c<85?'소나기':c<90?'눈':'뇌우';
let weather=read('weather2'),working=false;
export async function forecast(force=false){
 if(working)return;working=true;
 if(navigator.onLine&&(force||!weather||Date.now()-weather.at>1800000)){
  for(const url of ['/api/weather',weatherEndpoint]){
   try{
    const r=await fetch(url,{signal:AbortSignal.timeout(6000)});if(!r.ok)continue;
    const w=await r.json();if(!w.daily?.time||!Number.isFinite(w.current?.temperature_2m))continue;
    weather={...w,at:Date.now()};write('weather2',weather);break
   }catch{}
  }
 }
 working=false;
 if(weather){const c=weather.current;$('forecast').textContent='도쿄 '+Math.round(c.temperature_2m)+'° · '+sky(c.weather_code)}
 else $('forecast').textContent='도쿄 날씨';
}
export function showWeather(){
 const b=panel('도쿄 날씨');
 if(weather){
  const {current:c,daily:d,at}=weather;
  b.append(el('h3','',sky(c.weather_code)+' '+c.temperature_2m+'° · 체감 '+c.apparent_temperature+'°'),p(local(at).replace('T',' ')+' 도쿄 기준 조회'));
  const lines=d.time.filter(t=>TRIP.days.some(x=>x.date===t));
  if(!lines.length)b.append(p('여행일이 예보 범위에 들어오면 해당 날짜가 표시됩니다.'));
  d.time.forEach((t,i)=>{if(i>3&&!lines.includes(t))return;
   const v=n=>n==null?'–':Math.round(n);
   b.append(el('div','shiftline'+(lines.includes(t)?' highlight':''),t.slice(5)+' · '+sky(d.weather_code[i])+' · '+v(d.temperature_2m_min[i])+'° / '+v(d.temperature_2m_max[i])+'° · 강수 '+v(d.precipitation_probability_max[i])+'%'))
  })
 }else b.append(p('날씨 데이터를 불러오지 못했습니다. 인터넷 연결을 확인하세요.'));
 b.append(action('새로고침',async ev=>{ev.target.disabled=true;ev.target.textContent='확인 중…';await forecast(true);if($('panel').open&&$('panelTitle').textContent==='도쿄 날씨')showWeather()}),link('Open-Meteo','https://open-meteo.com/'),link('일본 기상청','https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=130000'));
}
export function saveOffline(all,print){
 const page=document.createElement('div');page.id='printout';
 for(const d of TRIP.days){
  const part=el('section','');part.append(el('h2','','TOKYO 2027 · '+d.label),el('small','','저장 '+local().replace('T',' ')));
  for(const e of all.filter(x=>x.day===d.id)){
   const item=el('article','');item.append(el('b','',e.time+'   '+e.title+' · '+e.status),el('div','',[e.note,e.map].filter(Boolean).join(' / ')));part.append(item)
  }page.append(part)
 }
 if(print){document.body.append(page);window.print();setTimeout(()=>page.remove(),1000);return}
 download('Tokyo-2027.html','<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>도쿄 2027</title><style>body{font:16px/1.5 system-ui;color:#153c3b;margin:20px auto;padding:12px;max-width:740px}article{padding:9px 0;border-bottom:1px solid #ccc;break-inside:avoid}section{break-before:page}section:first-child{break-before:auto}article div{font-size:14px;color:#455}</style>'+page.outerHTML+'</html>','text/html;charset=utf-8')
}
