// Official Tokyo Joypolis Attraction Catalog (1F / 2F / 3F · verified for 2027-01-25)
// Official sources:
//   Attractions: https://tokyo-joypolis.com/attraction/
//   Calendar:    https://tokyo-joypolis.com/calendar/ (no long-term closures listed as of 2026-12)
// Photos: verified Creative Commons attraction photos (local WebP) where available;
// attractions without open-licensed ride photos explicitly display a labeled park interior reference photo.

export const JOYPOLIS_FLOORS = [
  ['1F','1F (3층 게이트)'],
  ['2F','2F (4층)'],
  ['3F','3F (5층)']
];

export const JOYPOLIS_TYPES = ['스릴형','슈팅형','호러형','체험형','관람형'];

const OFFICIAL_LIST = 'https://tokyo-joypolis.com/attraction/';
const OFFICIAL_CAL = 'https://tokyo-joypolis.com/calendar/';

const PHOTO_PIRATES = {
  photoUrl:'./media/jp-pirates.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 파이러츠 플런더 체험 장면',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/pirates.html'
};
const PHOTO_HOTD = {
  photoUrl:'./media/jp-hotd.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 하우스 오브 더 데드 4D 시어터',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/hod.html'
};
const PHOTO_MISSIONSPARK = {
  photoUrl:'./media/jp-missionspark.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 미션 스파크 내부 플레이 공간',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/missionspark.html'
};
const PHOTO_AOT = {
  photoUrl:'./media/jp-aot.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 진격의 거인 내부 체험 장면',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/shingeki.html'
};
const PHOTO_SADAKO = {
  photoUrl:'./media/jp-sadako.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 사다코 내부 체험 공간',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/sadako.html'
};
const PHOTO_LOLACARLA = {
  photoUrl:'./media/jp-lolacarla.webp',
  photoSource:'TOKYO JOYPOLIS 공식 페이지 (사용자 허가 확인) · 로라와 칼라 터치 테이블 체험',
  photoSourceUrl:'https://tokyo-joypolis.com/attraction/bijomen.html'
};
const PHOTO_HALFPIPE = {
  photoUrl:'./media/jp-halfpipe.webp',
  photoSource:'Flickr · Dick Thomas Johnson (CC BY 2.0) · 하프파이프 도쿄 탑승 장면',
  photoSourceUrl:'https://www.flickr.com/photos/31029865@N06/54576580347/'
};
const PHOTO_GEKION = {
  photoUrl:'./media/jp-gekion.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 격음 라이브 코스터 트랙·차량',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/53397655640/'
};
const PHOTO_ZEROLATENCY = {
  photoUrl:'./media/jp-zerolatency.webp',
  photoSource:'해외 동일 시스템 체험 사진 (LA 지점) · Flickr · RobotSkirts (CC BY-NC 2.0)',
  photoSourceUrl:'https://www.flickr.com/photos/hackaday/28590630303/'
};
const PHOTO_DAIBA = {
  photoUrl:'./media/jp-atrium.webp',
  photoSource:'관내 회유 구역 참고 사진 (조이폴리스 아트리움) · Flickr · IQRemix (CC BY-SA 2.0)',
  photoSourceUrl:'https://www.flickr.com/photos/iqremix/17445678343/'
};
const PHOTO_R360Z = {
  photoUrl:'./media/2a263f6f2276.webp',
  photoSource:'Wikimedia Commons · Mocchy (CC BY-SA 4.0)',
  photoSourceUrl:'https://commons.wikimedia.org/wiki/File:R360Z-TRANSFORMERS.jpg'
};
const PHOTO_STORMG = {
  photoUrl:'./media/jp-stormg.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 스톰 G 360도 회전 기체',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/53396198547/'
};
const PHOTO_SONIC = {
  photoUrl:'./media/jp-sonic.webp',
  photoSource:'Flickr · TheKilens (CC BY-NC-SA 2.0) · 소닉 애슬레틱스 트레드밀 체험',
  photoSourceUrl:'https://www.flickr.com/photos/thekilens/3614230588/'
};
const PHOTO_WILDWING = {
  photoUrl:'./media/jp-wildwing.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 와일드 윙 모션 시트',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/5900191432/'
};
const PHOTO_WILDJUNGLE = {
  photoUrl:'./media/jp-wildjungle.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 와일드 정글 탑승 구역·좌석',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/5900190552/'
};
const PHOTO_MURDER = {
  photoUrl:'./media/jp-murderlodge.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 머더 롯지 암흑 체험관 파사드',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/53397532954/'
};
const PHOTO_FORTUNE = {
  photoUrl:'./media/jp-fortuneforest.webp',
  photoSource:'Flickr · Roller Coaster Philosophy (CC BY 2.0) · 포춘 포레스트 내부 입구',
  photoSourceUrl:'https://www.flickr.com/photos/rollercoasterphilosophy/53397636120/'
};

export const JOYPOLIS_ATTRACTIONS = [
  // 1st Floor (덱스 도쿄 비치 3층)
  {
    id:'jp-halfpipe',floor:'1F',name:'하프파이프 도쿄',jp:'ハーフパイプ トーキョー',
    type:'스릴형',thrill:'상',duration:'약 2분',height:'110cm 이상 (130cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'2인 협동 발판 조작으로 보드를 360도 회전시키며 스윙하는 조이폴리스 인기 1위 스릴 라이드.',
    caution:'치마·굽 높은 신발 제한 가능, 소지품 보관 필수',
    ...PHOTO_HALFPIPE,officialUrl:OFFICIAL_LIST,defaultTarget:true,defaultPriority:1
  },
  {
    id:'jp-gekion',floor:'1F',name:'격음 라이브 코스터',jp:'撃音 ライブ コースター',
    type:'스릴형',thrill:'상',duration:'약 3분',height:'110cm 이상',
    passport:true,closed:false,closedPeriod:'',
    desc:'세계 최초 리듬게임과 실내 롤러코스터가 결합된 사운드 어트랙션.',
    caution:'주머니 소지품 및 모자·안경 주의',
    ...PHOTO_GEKION,officialUrl:OFFICIAL_LIST,defaultTarget:true,defaultPriority:2
  },
  {
    id:'jp-pirates',floor:'1F',name:'파이러츠 플런더 ~블러디 모건의 보물~',jp:"Pirate's Plunder ～ブラッディモーガンの宝～",
    type:'슈팅형',thrill:'하',duration:'약 7분',height:'3세 이상 (110cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'최대 26명이 동시에 대형 스크린을 향해 총을 쏘는 해적 테마 건슈팅.',
    caution:'안고 탑승 불가',
    ...PHOTO_PIRATES,officialUrl:'https://tokyo-joypolis.com/attraction/pirates.html'
  },
  {
    id:'jp-zerolatency',floor:'1F',name:'ZERO LATENCY VR',jp:'ZERO LATENCY VR',
    type:'체험형',thrill:'중',duration:'약 15~30분',height:'13세 이상 (일부 타이틀 상이)',
    passport:false,closed:false,closedPeriod:'',
    desc:'넓은 공간을 자유롭게 이동하며 체험하는 프리롬 멀티플레이 VR.',
    caution:'패스포트 미적용 · 별도 유료 사전 예약제',
    ...PHOTO_ZEROLATENCY,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-daiba',floor:'1F',name:'조이폴리스 탐험대 다이바의 비보',jp:'ジョイポリ探検隊 ダイーバの秘宝と謎の紋章',
    type:'체험형',thrill:'하',duration:'약 20~30분',height:'제한 없음 (110cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'관내 곳곳을 돌아다니며 수수께끼를 푸는 회유형 탐험 어트랙션.',
    caution:'관내 전체 이동 필요(시간 여유 확보 권장)',
    ...PHOTO_DAIBA,officialUrl:OFFICIAL_LIST
  },

  // 2nd Floor (덱스 도쿄 비치 4층)
  {
    id:'jp-transformers',floor:'2F',name:'트랜스포머 휴먼 얼라이언스 스페셜',jp:'トランスフォーマー・ヒューマンアライアンス スペシャル',
    type:'슈팅형',thrill:'상',duration:'약 5분',height:'130cm 이상',
    passport:true,closed:false,closedPeriod:'',
    desc:'전후좌우 360도 회전 구형 기체(R360Z)에 탑승해 조작하는 체감형 슈팅.',
    caution:'회전 멀미 주의 · 치마 및 굽 높은 신발 제한',
    ...PHOTO_R360Z,officialUrl:OFFICIAL_LIST,defaultTarget:true,defaultPriority:3
  },
  {
    id:'jp-hotd',floor:'2F',name:'하우스 오브 더 데드 ~스칼렛 던~',jp:'ハウス・オブ・ザ・デッド ～スカーレット・ドーン～',
    type:'호러형',thrill:'중',duration:'약 10분',height:'이용 연령·공포 연출 주의',
    passport:true,closed:false,closedPeriod:'',
    desc:'움직이는 좌석과 바람·진동 효과가 결합된 4D 호러 건슈팅 시어터.',
    caution:'강한 공포·섬광 연출 포함',
    ...PHOTO_HOTD,officialUrl:'https://tokyo-joypolis.com/attraction/hod.html',defaultTarget:true,defaultPriority:4
  },
  {
    id:'jp-stormg',floor:'2F',name:'스톰 G (STORM-G)',jp:'ストーム ジー',
    type:'스릴형',thrill:'상',duration:'약 3분',height:'140cm 이상 200cm 미만',
    passport:true,closed:false,closedPeriod:'',
    desc:'360도 회전하는 미래형 썰매 기체로 시속 300km 고속 레이스를 즐기는 2인 협동 라이드.',
    caution:'키 제한 엄격(140~200cm) · 멀미 주의',
    ...PHOTO_STORMG,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-sonic',floor:'2F',name:'소닉 애슬레틱스',jp:'ソニック アスレチックス',
    type:'체험형',thrill:'하',duration:'약 5분',height:'제한 없음 (어린이 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'소닉 캐릭터와 함께 트랙 위에서 달려 경쟁하는 체감형 육상 경기.',
    caution:'움직이기 편한 신발 권장',
    ...PHOTO_SONIC,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-missionspark',floor:'2F',name:'미션 스파크',jp:'MISSION SPARK',
    type:'체험형',thrill:'하',duration:'약 5분',height:'제한 없음 (110cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'벽면의 빛나는 패널을 빠르게 눌러 점수를 겨루는 최대 8인 대전 게임.',
    caution:'실내 가벼운 활동형',
    ...PHOTO_MISSIONSPARK,officialUrl:'https://tokyo-joypolis.com/attraction/missionspark.html'
  },

  // 3rd Floor (덱스 도쿄 비치 5층)
  {
    id:'jp-wildwing',floor:'3F',name:'와일드 윙',jp:'ワイルドウイング',
    type:'스릴형',thrill:'중',duration:'약 5분',height:'110cm 이상 (130cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'복엽기와 글라이더의 곡예 비행을 체감하는 모션 시뮬레이터.',
    caution:'흔들림이 강하므로 멀미 주의',
    ...PHOTO_WILDWING,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-wildjungle',floor:'3F',name:'와일드 정글 브라더스',jp:'ワイルドジャングル ブラザーズ',
    type:'스릴형',thrill:'중',duration:'약 5분',height:'110cm 이상 (3세 이상 이용 가능)',
    passport:true,closed:false,closedPeriod:'',
    desc:'오프로드 차량을 타고 정글을 질주하는 와일드 모션 어드벤처.',
    caution:'좌석 진동 및 급회전 연출',
    ...PHOTO_WILDJUNGLE,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-aot',floor:'3F',name:'진격의 거인 THE ATTRACTION ~결단~',jp:'進撃の巨人 THE ATTRACTION ～決断～',
    type:'관람형',thrill:'중',duration:'약 15분',height:'제한 없음',
    passport:true,closed:false,closedPeriod:'',
    desc:'관객의 선택에 따라 전개가 달라지는 몰입형 멀티 스토리 어트랙션.',
    caution:'일본어 음성 진행',
    ...PHOTO_AOT,officialUrl:'https://tokyo-joypolis.com/attraction/shingeki.html'
  },
  {
    id:'jp-sadako',floor:'3F',name:'사다코 ~저주 점술의 관~',jp:'貞子 ～呪い占いの館～',
    type:'호러형',thrill:'중',duration:'약 10분',height:'연령·공포 연출 주의',
    passport:true,closed:false,closedPeriod:'',
    desc:'어두운 밀실 공간에서 공포를 체험하는 사다코 테마 호러 어트랙션.',
    caution:'폐쇄 공간·어둠·놀람 연출 포함',
    ...PHOTO_SADAKO,officialUrl:'https://tokyo-joypolis.com/attraction/sadako.html'
  },
  {
    id:'jp-murderlodge',floor:'3F',name:'머더 롯지 (3D 사운드 호러)',jp:'マーダーロッジ',
    type:'호러형',thrill:'중',duration:'약 15분',height:'연령·공포 연출 주의',
    passport:true,closed:false,closedPeriod:'',
    desc:'완전 암흑 속에서 3D 입체 음향으로 진행되는 공포 체험 시어터.',
    caution:'일본어 음성 · 암흑 연출 주의',
    ...PHOTO_MURDER,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-fortuneforest',floor:'3F',name:'포춘 포레스트',jp:'フォーチュンフォレスト',
    type:'체험형',thrill:'하',duration:'약 15분',height:'제한 없음 (110cm 미만 보호자 동반)',
    passport:true,closed:false,closedPeriod:'',
    desc:'신비로운 숲 공간에서 룬 점으로 궁합·운세를 보는 인기 점술 체험.',
    caution:'한국어 지원 여부는 현장 단말기 확인',
    ...PHOTO_FORTUNE,officialUrl:OFFICIAL_LIST
  },
  {
    id:'jp-lolacarla',floor:'3F',name:'로라와 칼라의 미양 면접',jp:'ローラとカーラの美嬢面接',
    type:'체험형',thrill:'하',duration:'약 10분',height:'제한 없음',
    passport:true,closed:false,closedPeriod:'',
    desc:'얼굴 촬영 결과를 토대로 재미있는 캐릭터 진단을 만드는 포토 체험.',
    caution:'일본어 진행 위주',
    ...PHOTO_LOLACARLA,officialUrl:'https://tokyo-joypolis.com/attraction/bijomen.html'
  }
];

export const JOYPOLIS_OFFICIAL_CALENDAR = OFFICIAL_CAL;
