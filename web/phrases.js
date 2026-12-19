// Situational Japanese Phrasebook with per-restaurant real menu integration
import {$,element as el,btn,copy,say} from './ui.js';

const PHRASES = {
  food: [
    {label:'예약 확인',ko:'예약했습니다. 2명입니다.',jp:'予約しています。2名です。',pron:'요야쿠 시테 이마스. 니메이데스.'},
    {label:'무한리필 주문',ko:'음식과 주류 무한리필 코스로 주문하고 싶습니다.',jp:'食べ飲み放題コースをお願いしたいです。',pron:'타베노미호다이 코스오 오네가이시타이데스.'},
    {label:'생맥주·사시미 추가',ko:'생맥주와 사시미 옵션도 추가해 주세요.',jp:'生ビールとお刺身のオプションも追加してください。',pron:'나마비루토 오사시미노 오푸숀모 츠이카시테 쿠다사이.'},
    {label:'금연석 요청',ko:'금연석으로 부탁드립니다.',jp:'禁煙席をお願いします。',pron:'킨엔세키오 오네가이시마스.'},
    {label:'추천 메뉴 문의',ko:'이 가게에서 추천하는 메뉴가 무엇인가요?',jp:'このお店のおすすめメニューは何ですか？',pron:'코노 오미세노 오스스메 메뉴와 난데스카?'},
    {label:'치즈 제외 요청',ko:'치즈는 빼고 만들어 주세요.',jp:'チーズ抜きでお願いします。',pron:'치즈 누키데 오네가이시마스.'},
    {label:'계산 요청',ko:'계산 부탁드립니다.',jp:'お会計をお願いします。',pron:'오카이케이오 오네가이시마스.'}
  ],
  transport: [
    {label:'목적지·승강장 문의',ko:'이 열차로 목적지에 갈 수 있나요? 몇 번 승강장인가요?',jp:'この電車で目的地に行けますか？何番ホームですか？',pron:'코노 덴샤데 모쿠테키치니 이케마스카? 난반 호무데스카?'},
    {label:'환승 방법 문의',ko:'어디서 환승해야 하나요?',jp:'どこで乗り換えればいいですか？',pron:'도코데 노리카에레바 이이데스카?'},
    {label:'캐리어 보관 장소',ko:'큰 캐리어를 넣을 수 있는 코인로커가 어디에 있나요?',jp:'大きいスーツケースが入るコインロッカーはどこですか？',pron:'오오키이 스츠케스가 하이루 코인롯카와 도코데스카?'}
  ],
  hotel: [
    {label:'체크인·체크아웃',ko:'체크인(체크아웃)하고 싶습니다.',jp:'チェックイン（チェックアウト）をお願いします。',pron:'쳇쿠인 (쳇쿠아우토)오 오네가이시마스.'},
    {label:'짐 보관 요청',ko:'체크인 전(체크아웃 후)에 짐을 맡길 수 있나요?',jp:'チェックイン前（チェックアウト後）に荷物を預かってもらえますか？',pron:'쳇쿠인 마에 (쳇쿠아우토 고)니 니모츠오 아즈캇테 모라에마스카?'},
    {label:'시설 이용 문의',ko:'와이파이 비밀번호와 세탁기·주방 사용법을 알려 주세요.',jp:'Wi-Fiのパスワードと洗濯機・キッチンの使い方を教えてください。',pron:'와이파이노 파스와도토 센타쿠키·킷친노 츠카이카타오 오시에테 쿠다사이.'}
  ],
  shopping: [
    {label:'재고·사이즈 문의',ko:'이 상품의 다른 사이즈나 재고가 있나요?',jp:'これの別のサイズや在庫はありますか？',pron:'코레노 베츠노 사이즈야 자이코와 아리마스카?'},
    {label:'면세 요청',ko:'면세(택스 프리)로 계산 가능한가요?',jp:'免税（タックスフリー）はできますか？',pron:'멘제이 (탁쿠스 후리)와 데키마스카?'},
    {label:'결제수단 문의',ko:'신용카드나 교통카드(Suica)로 결제할 수 있나요?',jp:'クレジットカードかSuicaは使えますか？',pron:'쿠레짓토카도카 스이카와 츠카에마스카?'}
  ]
};

function categoryKeyFor(category,detailKind){
  if(category==='shopping')return 'shopping';
  if(detailKind==='food')return 'food';
  if(detailKind==='transport')return 'transport';
  if(detailKind==='hotel')return 'hotel';
  return null;
}

function menuOrderPhrases(menus){
  if(!Array.isArray(menus)||!menus.length)return [];
  return menus.filter(m=>m.jp).slice(0,8).map(m=>({
    label:(m.rec?'추천 주문':'메뉴 주문'),
    ko:`「${m.ko||m.jp}」 1개 주세요.${m.price?' ('+m.price+')':''}`,
    jp:`${m.jp}をひとつお願いします。`,
    pron:`${m.jp} + 오 히토츠 오네가이시마스.`
  }));
}

export function openPhraseFullscreen(phrase){
  const dlg=$('phraseDialog');
  if(!dlg)return;
  dlg.replaceChildren();
  const card=el('div','phrase-full-card');
  const top=el('div','phrase-full-top');
  top.append(el('span','phrase-label',phrase.label||'직원에게 보여주기'));
  const close=btn('✕','close-button',()=>dlg.close());
  close.setAttribute('aria-label','회화 확대 닫기');
  top.append(close);

  const stage=el('div','phrase-full-stage');
  stage.append(
    el('p','phrase-full-jp',phrase.jp),
    el('p','phrase-full-ko',phrase.ko),
    el('p','phrase-full-pron',phrase.pron)
  );
  const actions=el('div','phrase-full-actions');
  actions.append(
    btn('일본어 복사','button button-primary',()=>copy(phrase.jp)),
    btn('닫기','button button-quiet',()=>dlg.close())
  );
  card.append(top,stage,actions);
  dlg.append(card);
  dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()};
  if(!dlg.open)dlg.showModal();
}

export function renderPhrasesSection(item,detail){
  const baseKey=categoryKeyFor(item.category,detail?.kind);
  const menuItems=detail?.kind==='food'?menuOrderPhrases(detail.menus):[];
  const list=baseKey?PHRASES[baseKey]:[];
  if(!list.length&&!menuItems.length)return null;

  const sec=el('section','guide-section phrase-section');
  const head=el('div','phrase-head');
  const titleMap={food:'식당 상황별 일본어 회화',transport:'교통 상황별 일본어 회화',hotel:'숙소 상황별 일본어 회화',shopping:'쇼핑 상황별 일본어 회화'};
  head.append(el('h3','guide-sec-title',titleMap[baseKey]||'일본어 회화'));
  sec.append(head);

  const makeRow=ph=>{
    const row=el('div','phrase-row');
    const copyBlock=el('div','phrase-copy');
    const tagLine=el('div','phrase-tagline');
    tagLine.append(el('span','phrase-label',ph.label));
    copyBlock.append(tagLine,el('strong','phrase-jp',ph.jp),el('span','phrase-ko',ph.ko),el('small','phrase-pron',ph.pron));
    const btns=el('div','phrase-btns');
    btns.append(
      btn('복사','mini-link',()=>copy(ph.jp)),
      btn('크게 보기','mini-link',()=>openPhraseFullscreen(ph))
    );
    row.append(copyBlock,btns);
    return row;
  };

  if(menuItems.length){
    const det=el('details','phrase-fold');
    det.open=true;
    det.append(el('summary','',`이 매장 실제 메뉴 주문 문장 (${menuItems.length})`));
    const wrap=el('div','phrase-list');
    for(const m of menuItems)wrap.append(makeRow(m));
    det.append(wrap);
    sec.append(det);
  }

  if(list.length){
    const wrap=el('div','phrase-list');
    // For transit/hotel/food, tailor context phrases nicely (keep all requested phrases accessible)
    if(baseKey==='food'){
      const dest=(item.map||item.title);
      const custom=[...list];
      custom[0]={...custom[0],jp:'予約しています。2名です。'};
      for(const ph of custom)wrap.append(makeRow(ph));
    }else if(baseKey==='transport'&&detail?.toStation){
      const first=list[0];
      const tailored={...first,ko:`「${detail.toStation}」에 이 열차로 갈 수 있나요? 몇 번 승강장인가요?`,jp:`この電車で${detail.toStation}に行けますか？何番ホームですか？`,pron:`코노 덴샤데 ${detail.toStation}니 이케마스카? 난반 호무데스카?`};
      wrap.append(makeRow(tailored),...list.slice(1).map(makeRow));
    }else{
      for(const ph of list)wrap.append(makeRow(ph));
    }
    sec.append(wrap);
  }
  return sec;
}
