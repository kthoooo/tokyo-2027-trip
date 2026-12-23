// Official Tokyo DisneySea Attraction Catalog (all 8 themed ports · verified for 2027-01-27)
// Official sources:
//   Attractions: https://www.tokyodisneyresort.jp/tds/attraction.html
//   Closures:    https://www.tokyodisneyresort.jp/tds/monthly/stop.html
// Priority Pass ended 2026-08-31 officially; DPA & Single Rider availability may vary on the day.
// Only verified CC/PD Wikimedia Commons photos (reused from details-data.js) are attached.

export const DISNEY_PORTS = [
  ['mediterranean','메디테러니언 하버'],
  ['american','아메리칸 워터프론트'],
  ['port','포트 디스커버리'],
  ['lostriver','로스트 리버 델타'],
  ['arabian','아라비안 코스트'],
  ['mermaid','머메이드 라군'],
  ['mysterious','미스테리어스 아일랜드'],
  ['fantasy','판타지 스프링스']
];

export const DISNEY_TYPES = ['스릴형','실내형','관람형','이동형','체험형'];

const OFFICIAL_LIST = 'https://www.tokyodisneyresort.jp/tds/attraction.html';
const OFFICIAL_STOP = 'https://www.tokyodisneyresort.jp/tds/monthly/stop.html';

export const DISNEY_LEGACY_MAP = {
  'ds-0':'frozen',
  'ds-1':'soaring',
  'ds-2':'indiana',
  'ds-3':'tower',
  'ds-4':'center'
};

export const DISNEY_ATTRACTIONS = [
  // 1. 판타지 스프링스 (4)
  {
    id:'frozen',port:'fantasy',name:'안나와 엘사의 프로즌 저니',jp:'アナとエルサのフローズンジャーニー',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 6분 30초',
    dpa:true,pp:false,singleRider:true,closed:false,closedPeriod:'',
    desc:'보트를 타고 영화 겨울왕국의 명장면과 음악을 체험하는 대형 다크라이드.',
    photoUrl:'./disney/frozen-v47.webp',
    photoSource:'Wikimedia Commons · Fred Cherrygarden (CC BY-SA 4.0)',
    photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/255/',defaultTarget:true,defaultPriority:1
  },
  {
    id:'rapunzel',port:'fantasy',name:'라푼젤의 랜턴 페스티벌',jp:'ラプンツェルのランタンフェスティバル',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 5분',
    dpa:true,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'등불 축제로 향하는 보트를 타고 라푼젤의 명장면을 감상하는 로맨틱 라이드.',
    photoUrl:'./disney/rapunzel.webp',photoSource:'Wikimedia Commons · Fred Cherrygarden (CC BY-SA 4.0) · 판타지 스프링스 라푼젤의 숲/타워',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Fantasy_Springs_-_Rapunzel%E2%80%99s_Forest.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/256/'
  },
  {
    id:'peterpan',port:'fantasy',name:'피터팬의 네버랜드 어드벤처',jp:'ピーターパンのネバーランドアドベンチャー',
    type:'실내형',thrill:'중',audience:'102cm 이상',duration:'약 6분',
    dpa:true,pp:false,singleRider:true,closed:false,closedPeriod:'',
    desc:'3D 고글을 착용하고 피터팬과 함께 네버랜드 하늘을 나는 모험 라이드.',
    photoUrl:'./disney/peterpan.webp',photoSource:'Wikimedia Commons · Fred Cherrygarden (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Peter_Pan%E2%80%99s_Never_Land_Adventure_-_Queue.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/257/'
  },
  {
    id:'tinkerbell',port:'fantasy',name:'페어리 팅커벨의 비지 버기',jp:'フェアリー・ティンカーベルのビジーバギー',
    type:'체험형',thrill:'하',audience:'전 연령',duration:'약 2분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'요정의 크기가 되어 픽시 할로우 사계절을 버기카로 돌아보는 라이드.',
    photoUrl:'./disney/tinkerbell.webp',photoSource:'Wikimedia Commons · Fred Cherrygarden (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Fairy_Tinker_Bell%E2%80%99s_Busy_Buggies_-_Winter_Woods.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/258/'
  },

  // 2. 메디테러니언 하버 (4)
  {
    id:'soaring',port:'mediterranean',name:'소어링: 판타스틱 플라이트',jp:'ソアリン：ファンタスティック・フライト',
    type:'실내형',thrill:'중',audience:'102cm 이상',duration:'약 5분',
    dpa:true,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'대형 돔 스크린과 바람·향기 효과로 세계 명소 상공을 비행하는 시뮬레이터.',
    photoUrl:'./disney/soaring-v47.webp',
    photoSource:'Wikimedia Commons · Jeremy Thompson (CC BY 2.0)',
    photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Soaring_-_Fantastic_Flight,_Tokyo_DisneySea_(53427552464).jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/219/',defaultTarget:true,defaultPriority:1
  },
  {
    id:'gondola',port:'mediterranean',name:'베네치안 곤돌라',jp:'ヴェネツィアン・ゴンドラ',
    type:'이동형',thrill:'없음',audience:'전 연령',duration:'약 11분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'곤돌리에가 노를 젓는 배를 타고 운하와 항구 풍경을 감상하는 유람 체험.',
    photoUrl:'./disney/gondola-v47.webp',photoSource:'Wikimedia Commons · Okwhatev at en.wikipedia (CC BY-SA 2.5)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_-_Venice.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/230/'
  },
  {
    id:'steamer',port:'mediterranean',name:'디즈니씨 트랜짓 스티머 라인',jp:'ディズニーシー・トランジットスチーマーライン',
    type:'이동형',thrill:'없음',audience:'전 연령',duration:'약 6~13분 (노선별 상이)',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'항구와 로스트 리버 델타 등을 잇는 증기선 이동·유람 어트랙션.',
    photoUrl:'./disney/steamer.webp',photoSource:'Wikimedia Commons · ARICAD (CC BY-SA 3.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:TDS_DisneySea_Transit_Steamer_Line.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/227/'
  },
  {
    id:'fortress',port:'mediterranean',name:'포트리스 익스플로레이션',jp:'フォートレス・エクスプロレーション',
    type:'체험형',thrill:'없음',audience:'전 연령',duration:'자유 관람',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'대항해시대 요새·범선·천문 장치를 직접 탐험하는 워크스루 시설.',
    photoUrl:'./disney/fortress.webp',photoSource:'Wikimedia Commons · Steven Miller (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/Special:Redirect/page/204375180',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/244/'
  },

  // 3. 아메리칸 워터프론트 (5)
  {
    id:'tower',port:'american',name:'타워 오브 테러',jp:'タワー・オブ・テラー',
    type:'스릴형',thrill:'상',audience:'102cm 이상',duration:'약 2분',
    dpa:true,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'저주받은 호텔 엘리베이터에서 수직 급강하를 체험하는 대표 스릴 라이드.',
    photoUrl:'./disney/tower-v47.webp',
    photoSource:'Wikimedia Commons · Laika ac (CC BY-SA 2.0)',
    photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Laika_ac_Tokyo_DisneySea_(7861687034).jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/243/',defaultTarget:true,defaultPriority:4
  },
  {
    id:'toystory',port:'american',name:'토이 스토리 마니아!',jp:'トイ・ストーリー・マニア！',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 1분 30초 (본 체험)',
    dpa:true,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'3D 안경을 쓰고 트램을 타며 슈팅 게임을 즐기는 최고 인기 실내 라이드.',
    photoUrl:'./disney/toystory-v47.webp',photoSource:'Wikimedia Commons · Wing1990hk (CC BY 3.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_Toy_Story_Mania_Night_View_201306.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/218/'
  },
  {
    id:'turtletalk',port:'american',name:'터틀 토크',jp:'タートル・トーク',
    type:'관람형',thrill:'없음',audience:'전 연령 (일본어 진행)',duration:'약 15분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'S.S. 콜럼비아호 안에서 바다거북 크러쉬와 실시간 대화하는 시어터.',
    photoUrl:'./disney/turtletalk.webp',photoSource:'Flickr · Keiichi Inoue (CC BY-NC-SA 2.0 · 비상업 개인용) · S.S. 콜럼비아호 내부',photoSourceUrl:'https://www.flickr.com/photos/dreamagicjp/5202111044/',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/246/'
  },
  {
    id:'bigcity',port:'american',name:'빅 시티 비히클',jp:'ビッグシティ・ヴィークル',
    type:'이동형',thrill:'없음',audience:'전 연령',duration:'약 10~15분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'20세기 초 뉴욕 거리 풍경을 클래식 자동차로 둘러보는 이동형 라이드.',
    photoUrl:'./disney/bigcity.webp',photoSource:'Wikimedia Commons · Jeremy Thompson (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/w/index.php?curid=150365175',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/233/'
  },
  {
    id:'electricrailway',port:'american',name:'디즈니씨 일렉트릭 레일웨이',jp:'ディズニーシー・エレクトリックレールウェイ',
    type:'이동형',thrill:'없음',audience:'전 연령',duration:'약 2분 30초',
    dpa:false,pp:false,singleRider:false,closed:true,closedPeriod:'2027.01.08–02.10 정기 점검',
    desc:'아메리칸 워터프론트와 포트 디스커버리를 잇는 고가 전철.',
    photoUrl:'./disney/electricrailway.webp',photoSource:'Wikimedia Commons · Garet (GFDL)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:DisneySea_Electric_Railway.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/232/'
  },

  // 4. 포트 디스커버리 (2)
  {
    id:'searider',port:'port',name:'니모 & 프렌즈 씨라이더',jp:'ニモ＆フレンズ・シーライダー',
    type:'실내형',thrill:'중',audience:'90cm 이상',duration:'약 5분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'잠수정 크기로 축소되어 니모·도리와 바닷속을 모험하는 시뮬레이터.',
    photoUrl:'./disney/searider-v47.webp',photoSource:'Wikimedia Commons · Jeremy Thompson (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Nemo_%26_Friends_SeaRider_1.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/247/'
  },

  // 5. 로스트 리버 델타 (2)
  {
    id:'indiana',port:'lostriver',name:'인디아나 존스 어드벤처: 크리스탈 해골의 마궁',jp:'インディ・ジョーンズ・アドベンチャー：クリスタルスカルの魔宮',
    type:'스릴형',thrill:'상',audience:'117cm 이상',duration:'약 3분',
    dpa:true,pp:false,singleRider:true,closed:false,closedPeriod:'',
    desc:'오프로드 지프를 타고 마궁의 함정을 돌파하는 고속 어드벤처 라이드.',
    photoUrl:'./disney/indiana-v47.webp',
    photoSource:'Wikimedia Commons · CasinoKat (CC BY-SA 3.0)',
    photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_Disney_Sea.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/222/',defaultTarget:true,defaultPriority:3
  },
  {
    id:'raging',port:'lostriver',name:'레이징 스피리츠',jp:'レイジングスピリッツ',
    type:'스릴형',thrill:'상',audience:'117cm–195cm',duration:'약 1분 30초',
    dpa:true,pp:false,singleRider:true,closed:false,closedPeriod:'',
    desc:'360도 수직 루프 회전을 포함한 야외 고속 롤러코스터.',
    photoUrl:'./disney/raging-v47.webp',photoSource:'Wikimedia Commons · Cabeza2000 (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Raging_Spirits_(Tokyo_DisneySea)_Nov_2019.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/242/'
  },

  // 6. 아라비안 코스트 (4)
  {
    id:'sindbad',port:'arabian',name:'신드바드 스토리북 보야지',jp:'シンドバッド・ストーリーブック・ヴォヤッジ',
    type:'실내형',thrill:'없음',audience:'전 연령',duration:'약 10분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'보트를 타고 음악과 함께 신드바드·찬두의 항해를 감상하는 힐링 라이드.',
    photoUrl:'./disney/sindbad.webp',photoSource:'Wikimedia Commons · ARICAD (CC BY-SA 3.0)',photoSourceUrl:'https://commons.wikimedia.org/w/index.php?curid=2100266',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/235/'
  },
  {
    id:'magiclamp',port:'arabian',name:'매직 램프 시어터',jp:'マジックランプシアター',
    type:'관람형',thrill:'없음',audience:'전 연령 (일본어 진행)',duration:'약 23분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'3D 영상과 실제 마술 공연이 결합된 지니의 라이브 시어터.',
    photoUrl:'./disney/caravan.webp',photoSource:'주변 구역 참고 사진 (아라비안 코스트) · Wikimedia Commons · othree (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_Disney_Sea_(52853566495).jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/226/'
  },
  {
    id:'caravan',port:'arabian',name:'캐러밴 캐러셀',jp:'キャラバンカルーセル',
    type:'체험형',thrill:'없음',audience:'전 연령',duration:'약 2분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'지니와 낙타 등을 탈 수 있는 2층 구조 회전목마.',
    photoUrl:'./disney/caravan.webp',photoSource:'Wikimedia Commons · othree (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_Disney_Sea_(52853566495).jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/236/'
  },
  {
    id:'jasmine',port:'arabian',name:'자스민의 플라잉 카펫',jp:'ジャスミンのフライングカーペット',
    type:'체험형',thrill:'하',audience:'전 연령',duration:'약 1분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'양탄자의 높낮이와 기울기를 직접 조종하는 야외 회전 라이드.',
    photoUrl:'./disney/jasmine.webp',photoSource:'Wikimedia Commons · Wing1990hk (CC BY 3.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_The_Magic_Carpets_of_Aladdin_201306.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/220/'
  },

  // 7. 머메이드 라군 (7)
  {
    id:'flounder',port:'mermaid',name:'플라운더의 플라잉 피시 코스터',jp:'フランダーのフライングフィッシュコースター',
    type:'스릴형',thrill:'중',audience:'90cm 이상',duration:'약 1분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'날치를 타고 구불구불 달리는 경쾌한 패밀리 롤러코스터.',
    photoUrl:'./disney/flounder.webp',photoSource:'Wikimedia Commons · Freddo (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Flounder%27s_Flying_Fish_Coaster.JPG',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/237/'
  },
  {
    id:'scuttle',port:'mermaid',name:'스커틀의 스쿠터',jp:'スカットルのスクーター',
    type:'체험형',thrill:'하',audience:'전 연령',duration:'약 1분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'소라껍데기를 타고 스커틀 주위를 회전·상하 이동하는 라이드.',
    photoUrl:'./disney/scuttle-v47.webp',photoSource:'Wikimedia Commons · Jeremy Thompson (CC BY 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Scuttle%27s_Scooters,_Tokyo_DisneySea_(5886741575).jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/238/'
  },
  {
    id:'jellyfish',port:'mermaid',name:'점핀 젤리피시',jp:'ジャンピン・ジェリーフィッシュ',
    type:'실내형',thrill:'없음',audience:'전 연령',duration:'약 1분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'해파리 조개에 타고 실내 천장을 부드럽게 오르내리는 라이드.',
    photoUrl:'./disney/jellyfish.webp',photoSource:'Wikimedia Commons · Wing1990hk (CC BY 3.0) — 머메이드 라군 내부(점핀 젤리피시·월풀)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_Mermaid_Lagoon_Interior_View_201306.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/239/'
  },
  {
    id:'blowfish',port:'mermaid',name:'블로피시 벌룬 레이스',jp:'ブローフィッシュ・バルーンレース',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 1분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'복어 풍선에 매달려 원형으로 회전하는 실내 패밀리 라이드.',
    photoUrl:'./disney/blowfish.webp',photoSource:'주변 구역 참고 사진 (머메이드 라군 야경) · Wikimedia Commons · Dipak123 (CC BY-SA 3.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Mermaid_lagoon_at_Tokyo_Disney_sea.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/240/'
  },
  {
    id:'whirlpool',port:'mermaid',name:'월풀',jp:'ワールプール',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 1분 30초',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'해초 컵을 타고 빙글빙글 회전하는 실내 티컵형 라이드.',
    photoUrl:'./disney/whirlpool.webp',photoSource:'주변 구역 참고 사진 (머메이드 라군 외관) · Wikimedia Commons · Cabeza2000 (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_Mermaid_Lagoon_Exterior_Dec_2019.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/241/'
  },
  {
    id:'ariel',port:'mermaid',name:'아리엘의 플레이그라운드',jp:'アリエルのプレイグラウンド',
    type:'체험형',thrill:'없음',audience:'전 연령',duration:'자유 관람',
    dpa:false,pp:false,singleRider:false,closed:true,closedPeriod:'2027.01.05–02.15 정기 점검',
    desc:'동굴과 침몰선 등을 탐험하는 실내 어린이 플레이 구역.',
    photoUrl:'https://live.staticflickr.com/102/313624148_52ee94526d_z.jpg',photoSource:'Flickr · sfgamchick (CC BY-NC-ND 2.0 · 원본 무수정 · 비상업 개인용)',photoSourceUrl:'https://www.flickr.com/photos/sfgamchick/313624148/',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/202/'
  },
  {
    id:'mermaidtheater',port:'mermaid',name:'머메이드 라군 시어터',jp:'マーメイドラグーンシアター',
    type:'관람형',thrill:'없음',audience:'전 연령',duration:'—',
    dpa:false,pp:false,singleRider:false,closed:true,closedPeriod:'2020.07.01–재개 미정 (장기 운휴)',
    desc:'인어공주 공연 전용 실내 원형 극장 (장기 운영 중단 중).',
    photoUrl:'./disney/mermaidtheater.webp',photoSource:'Wikimedia Commons · Wing1990hk (CC BY 3.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_Mermaid_Lagoon_Exterior_20130607.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/221/'
  },

  // 8. 미스테리어스 아일랜드 (2)
  {
    id:'center',port:'mysterious',name:'센터 오브 디 어스',jp:'センター・オブ・ジ・アース',
    type:'스릴형',thrill:'상',audience:'117cm 이상',duration:'약 3분',
    dpa:true,pp:false,singleRider:false,closed:true,closedPeriod:'2027.01.08–03.08 정기 점검',
    desc:'프로메테우스 화산 내부 지저 세계를 질주·급강하하는 스릴 라이드.',
    photoUrl:'./disney/center-v47.webp',photoSource:'Wikimedia Commons · Louiemantia (CC BY-SA 4.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Mt_Prometheus_at_Tokyo_DisneySea.jpg',
    photoSource:'Wikimedia Commons · Chuck from San Francisco, CA (CC BY-SA 2.0)',
    photoSourceUrl:'https://commons.wikimedia.org/wiki/File:Mount_Prometheus.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/223/'
  },
  {
    id:'leagues',port:'mysterious',name:'해저 2만 마일',jp:'海底2万マイル',
    type:'실내형',thrill:'하',audience:'전 연령',duration:'약 5분',
    dpa:false,pp:false,singleRider:false,closed:false,closedPeriod:'',
    desc:'소형 잠수정으로 서치라이트를 비추며 심해 미스터리를 탐험하는 라이드.',
    photoUrl:'./disney/leagues.webp',photoSource:'Wikimedia Commons · Derek Springer (CC BY-SA 2.0)',photoSourceUrl:'https://commons.wikimedia.org/wiki/File:20,000_Leagues_Under_the_Sea_01.jpg',
    officialUrl:'https://www.tokyodisneyresort.jp/tds/attraction/detail/224/'
  }
];
