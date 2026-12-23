// Situational Japanese Phrasebook with per-restaurant real menu integration
import {$,element as el,btn,copy,say} from './ui.js';

const PHRASES = {
  food: [
    {label:'예약 확인',ko:'예약했습니다. 2명입니다.',jp:'予約しています。2名です。',pron:'요야쿠 시테 이마스. 니메이데스.',modes:['reserved']},
    {label:'무한리필 주문',ko:'음식·주류 무한리필 코스 2인분으로 부탁드립니다.',jp:'食べ飲み放題コースを2名分お願いします。',pron:'타베노미호다이 코스오 니메이분 오네가이시마스.',modes:['ayce']},
    {label:'생맥주·사시미 추가',ko:'생맥주와 사시미 옵션도 2인분 추가해 주세요.',jp:'生ビールとお刺身のオプションも2名分追加してください。',pron:'나마비루토 오사시미노 오푸숀모 니메이분 츠이카시테 쿠다사이.',modes:['ayce']},
    {label:'금연석 요청',ko:'금연석으로 부탁드립니다.',jp:'禁煙席をお願いします。',pron:'킨엔세키오 오네가이시마스.',modes:['general','izakaya','ayce','sushi','yakiniku']},
    {label:'추천 메뉴 문의',ko:'이 가게에서 추천하는 메뉴가 무엇인가요?',jp:'このお店のおすすめメニューは何ですか？',pron:'코노 오미세노 오스스메 메뉴와 난데스카?',modes:['general','ramen','cafe','izakaya','ayce','sushi','yakiniku']},
    {label:'치즈 제외 요청',ko:'치즈는 빼고 만들어 주세요.',jp:'チーズ抜きでお願いします。',pron:'치즈 누키데 오네가이시마스.',modes:['general','sushi','ayce','cafe']},
    {label:'계산 요청',ko:'계산 부탁드립니다.',jp:'お会計をお願いします。',pron:'오카이케이오 오네가이시마스.',modes:['general','ramen','cafe','izakaya','ayce','sushi','yakiniku']}
  ],
  transport: [
    {label:'목적지·승강장 문의',ko:'이 열차가 목적지 역에 가나요? 몇 번 승강장인가요?',jp:'この電車は目的の駅に行きますか？何番線ですか？',pron:'코노 덴샤와 모쿠테키노 에키니 이키마스카? 난반센데스카?'},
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

// Korean pronunciation for every verified menu name in details-data.js
const MENU_PRON={
  '豚らーめん':'부타 라멘','まぐろ三種盛り丼':'마구로 산슈 모리동','中トロ三種盛り丼':'츄토로 산슈 모리동','季節の海鮮丼':'키세츠노 카이센동','食べ飲み放題':'타베노미호다이','ソフトドリンク飲み放題付き':'소후토 도링쿠 노미호다이 츠키','刺身・生ビールオプション':'사시미 나마비루 오푸숀',
  'らーめん':'라멘','味玉らーめん':'아지타마 라멘','ネギらーめん':'네기 라멘','豚増しらーめん':'부타마시 라멘','つけ麺':'츠케멘','らーめん（麺少なめ）':'라멘 (멘 스쿠나메)',
  'もも貴族焼（たれ / 塩 / スパイス）':'모모 키조쿠야키 (타레 / 시오 / 스파이스)','かわ塩 / かわたれ':'카와 시오 / 카와 타레','つくね塩 / つくねたれ':'츠쿠네 시오 / 츠쿠네 타레','手羽先塩 / 手羽先たれ':'테바사키 시오 / 테바사키 타레','トリキの唐揚':'토리키노 카라아게','とり釜飯':'토리 카마메시',
  '串焼盛合せ':'쿠시야키 모리아와세','鉄板餃子':'텟판 교자','お造り盛合せ':'오츠쿠리 모리아와세','若鶏の唐揚げ':'와카도리노 카라아게','角ハイボール / レモンサワー':'카쿠 하이보루 / 레몬 사와',
  'なかおち得丼':'나카오치 토쿠동','まぐろ三種盛丼（みそ汁付）':'마구로 산슈 모리동 (미소시루 츠키)','本鮪の海鮮丼':'혼마구로노 카이센동','サーモンいくら丼':'사몬 이쿠라동','サービス丼（日替わり）':'사비스동 (히가와리)','おまかせにぎり':'오마카세 니기리',
  'あおな定食（赤身）':'아오나 테이쇼쿠 (아카미)','黒毛和牛かつセット':'쿠로게 와규 카츠 셋토','ミックスセット':'밋쿠스 셋토','【単品】牛かつ (100g)':'탄핀 규카츠 (햐쿠 구라무)','【単品】黒毛和牛 (100g)':'탄핀 쿠로게 와규 (햐쿠 구라무)',
  '宇治抹茶ティラミス':'우지 맛차 티라미스','抹茶ラテ（温 / 冷）':'맛차 라테 (온 / 레이)','抹茶いちごティラミス':'맛차 이치고 티라미스','点て立て抹茶あずき白玉ラテ':'타테타테 맛차 아즈키 시라타마 라테','宇治抹茶パフェ':'우지 맛차 파훼',
  '極み熟成まぐろ':'키와미 주쿠세이 마구로','あぶりチーズサーモン':'아부리 치즈 사몬','はまち / サーモン':'하마치 / 사몬','特製茶碗蒸し':'토쿠세이 차완무시','天然だしうどん（平日限定）':'텐넨 다시 우동 (헤이지츠 겐테이)','ビッくらポン！プラス':'빗쿠라퐁! 푸라스',
  '厳選七段盛り合わせ':'겐센 나나단 모리아와세','極みタン塩':'키와미 탄시오','和牛特上カルビ':'와규 토쿠조 카루비','名物 カルビクッパ':'메이부츠 카루비 쿳파','ライス / キムチ盛合せ':'라이스 / 키무치 모리아와세',
  'かけそば / うどん（並）':'카케소바 / 우동 (나미)','名物！太蕎麦（並）':'메이부츠! 후토소바 (나미)','ジャンボゲソ天':'잠보 게소텐','ゲソ天':'게소텐','紅ショウガ天（普通 / 半分）':'베니쇼가텐 (후츠 / 한분)','五目かきあげ（普通 / 半分）':'고모쿠 카키아게 (후츠 / 한분)',
  'ひつまぶし（並）':'히츠마부시 (나미)','ひつまぶし（上）':'히츠마부시 (조)','肝入りひつまぶし（上・数量限定）':'키모이리 히츠마부시 (조 · 스료 겐테이)','うな丼（並）':'우나동 (나미)','だし巻きたまご（ハーフ / 1本）':'다시마키 타마고 (하후 / 잇폰)',
  'egg baby pudding（エッグベイビープリン）':'엣구 베이비 푸린','エッグベイビーサンド with フレンチフライ':'엣구 베이비 산도 위즈 후렌치 후라이','ブレンドコーヒー / アメリカーノ':'부렌도 코히 / 아메리카노','カフェラテ':'카훼 라테'
};

// Station readings for tailored transit phrases (Japanese name parsed from toStation)
const STATION_PRON={
  '日暮里駅':'닛포리 에키','築地駅':'츠키지 에키','神谷町駅':'카미야초 에키','明治神宮前駅':'메이지진구마에 에키','渋谷駅':'시부야 에키','八丁堀駅':'핫초보리 에키','舞浜駅':'마이하마 에키','豊洲駅':'토요스 에키','市場前駅':'시조마에 에키','東京駅':'토쿄 에키','成田空港駅':'나리타쿠코 에키','お台場海浜公園駅':'오다이바카이힌코엔 에키'
};

const KANA={'あ':'아','い':'이','う':'우','え':'에','お':'오','か':'카','き':'키','く':'쿠','け':'케','こ':'코','が':'가','ぎ':'기','ぐ':'구','げ':'게','ご':'고','さ':'사','し':'시','す':'스','せ':'세','そ':'소','ざ':'자','じ':'지','ず':'즈','ぜ':'제','ぞ':'조','た':'타','ち':'치','つ':'츠','て':'테','と':'토','だ':'다','ぢ':'지','づ':'즈','で':'데','ど':'도','な':'나','に':'니','ぬ':'누','ね':'네','の':'노','は':'하','ひ':'히','ふ':'후','へ':'헤','ほ':'호','ば':'바','び':'비','ぶ':'부','べ':'베','ぼ':'보','ぱ':'파','ぴ':'피','ぷ':'푸','ぺ':'페','ぽ':'포','ま':'마','み':'미','む':'무','め':'메','も':'모','や':'야','ゆ':'유','よ':'요','ら':'라','り':'리','る':'루','れ':'레','ろ':'로','わ':'와','を':'오','ゔ':'부','ぁ':'아','ぃ':'이','ぅ':'우','ぇ':'에','ぉ':'오'};
const KANA2={'きゃ':'캬','きゅ':'큐','きょ':'쿄','ぎゃ':'갸','ぎゅ':'규','ぎょ':'교','しゃ':'샤','しゅ':'슈','しょ':'쇼','じゃ':'자','じゅ':'주','じょ':'조','ちゃ':'차','ちゅ':'추','ちょ':'초','にゃ':'냐','にゅ':'뉴','にょ':'뇨','ひゃ':'햐','ひゅ':'휴','ひょ':'효','びゃ':'뱌','びゅ':'뷰','びょ':'뵤','ぴゃ':'퍄','ぴゅ':'퓨','ぴょ':'표','みゃ':'먀','みゅ':'뮤','みょ':'묘','りゃ':'랴','りゅ':'류','りょ':'료','てぃ':'티','でぃ':'디','ふぁ':'파','ふぃ':'피','ふぇ':'페','ふぉ':'포','しぇ':'셰','じぇ':'제','ちぇ':'체','うぃ':'위','うぇ':'웨'};
function addFinal(out,finalIdx){
  const last=out.at(-1);
  const code=last?last.charCodeAt(0)-0xAC00:-1;
  if(code>=0&&code<11172&&code%28===0){out[out.length-1]=String.fromCharCode(0xAC00+code+finalIdx);return true}
  return false;
}
// Kana → Hangul fallback for user-added menus. Returns '' when kanji makes reading uncertain.
export function kanaToHangul(text){
  if(!text)return '';
  if(/[\u4e00-\u9fff]/.test(text))return '';
  const s=[...text].map(c=>{const n=c.charCodeAt(0);return n>=0x30A1&&n<=0x30F6?String.fromCharCode(n-0x60):c}).join('');
  const out=[];
  for(let i=0;i<s.length;i++){
    const pair=s.slice(i,i+2);
    if(KANA2[pair]){out.push(KANA2[pair]);i++;continue}
    const c=s[i];
    if(c==='ー')continue;
    if(c==='ん'){if(!addFinal(out,4))out.push('ㄴ');continue}
    if(c==='っ'){addFinal(out,19);continue}
    out.push(KANA[c]??c);
  }
  return out.join('');
}
export const menuPron=jp=>MENU_PRON[jp]||kanaToHangul(jp);
const isCourse=jp=>/コース|放題/.test(jp||'');

function categoryKeyFor(category,detailKind){
  if(category==='shopping')return 'shopping';
  if(detailKind==='food')return 'food';
  if(detailKind==='transport')return 'transport';
  if(detailKind==='hotel')return 'hotel';
  return null;
}

function menuOrderPhrases(menus){
  if(!Array.isArray(menus)||!menus.length)return [];
  return menus.filter(m=>m.jp).slice(0,8).map(m=>{
    const course=isCourse(m.jp);
    const reading=menuPron(m.jp);
    const name=reading||'(메뉴명)';
    return {
      label:course?'코스 주문 · 2인분':(m.rec?'추천 주문':'메뉴 주문'),
      ko:course?`「${m.ko||m.jp}」 2인분으로 부탁드립니다.${m.price?' ('+m.price+' · 1인 기준)':''}`:`「${m.ko||m.jp}」 1개 주세요.${m.price?' ('+m.price+')':''}`,
      jp:course?`${m.jp}を2名分お願いします。`:`${m.jp}をひとつお願いします。`,
      pron:course?`${name}오 니메이분 오네가이시마스.`:`${name}오 히토츠 오네가이시마스.`+(reading?'':' (메뉴명은 화면을 보여주세요)')
    };
  });
}

function stationFrom(toStation){
  const m=(toStation||'').match(/\(([^·)]+?)\s*·/);
  if(!m||!/[\u3040-\u30ff\u4e00-\u9fff]/.test(m[1]))return null;
  const jp=m[1].trim().endsWith('駅')?m[1].trim():m[1].trim()+'駅';
  const pron=STATION_PRON[jp];
  if(!pron)return null;
  return {jp,pron,ko:toStation.split('(')[0].trim()};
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

export function foodModesFor(item,detail){
  const id=item?.id||'';
  const title=String(item?.title||'');
  const txt=`${title} ${detail?.summary||''} ${detail?.signature||''}`;
  const modes=new Set();
  if(['예약 완료','예약 전','예약 미확인'].includes(item?.status))modes.add('reserved');
  if(id==='d1-13'||/무한리필|食べ飲み放題/.test(txt)){modes.add('ayce');modes.add('izakaya');}
  else if(id==='d1-16'||/야키토리|이자카야/.test(txt))modes.add('izakaya');
  else if(item?.category==='cafe'||/카페|말차|푸딩/.test(txt))modes.add('cafe');
  else if(/라멘|소바/.test(txt))modes.add('ramen');
  else if(/스시|쿠라스시|초밥/.test(txt))modes.add('sushi');
  else if(/와규|야키니쿠|이치반테이/.test(txt))modes.add('yakiniku');
  else modes.add('general');
  return modes;
}

export function renderPhrasesSection(item,detail){
  const baseKey=categoryKeyFor(item.category,detail?.kind);
  const menuItems=detail?.kind==='food'?menuOrderPhrases(detail.menus):[];
  let list=baseKey?PHRASES[baseKey]:[];
  if(baseKey==='food'){
    const modes=foodModesFor(item,detail);
    list=list.filter(ph=>!ph.modes||ph.modes.some(m=>modes.has(m)));
  }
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
    const st=baseKey==='transport'?stationFrom(detail?.toStation):null;
    if(st){
      const tailored={...list[0],ko:`이 열차가 「${st.ko}」에 가나요? 몇 번 승강장인가요?`,jp:`この電車は${st.jp}に行きますか？何番線ですか？`,pron:`코노 덴샤와 ${st.pron}니 이키마스카? 난반센데스카?`};
      wrap.append(makeRow(tailored),...list.slice(1).map(makeRow));
    }else{
      for(const ph of list)wrap.append(makeRow(ph));
    }
    sec.append(wrap);
  }
  return sec;
}
