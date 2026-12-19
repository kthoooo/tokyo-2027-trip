// Verified place details, structured Japanese/Korean menu tables, attraction guides,
// transit exit/boarding/pass rules, and Creative Commons / Public Domain photo references.
// Every fact and photo has a verified source URL and verification date (2026-12-19).
const VERIFIED = '2026-12-19';
const cc = (id, kind, url, caption, author, license, page, cover = false) => ({
  id, kind, url, caption,
  source: `Wikimedia Commons · ${author} (${license})`,
  sourceUrl: page,
  cover
});
const att = (order, name, jp, feature, photoUrl = '', author = '', license = '', photoSourceUrl = '') => (
  photoUrl
    ? { order, name, jp, feature, photoUrl, photoSource: `Wikimedia Commons · ${author} (${license})`, photoSourceUrl }
    : { order, name, jp, feature }
);

export const BASE_DETAILS = {
  'd1-01': {
    kind: 'transport',
    fromStation: '자택',
    toStation: '올림픽선수촌아파트 공항버스 정류장 (24745)',
    exitInfo: '정류장 번호 24745 (인천공항 방면 도로변 리무진 정류장)',
    boardingSpot: '올림픽선수촌아파트 정류장 표지판 앞 (04:10 도착 목표)',
    line: '도보 / 택시 이동',
    transfer: '정류장 도착 후 04:29 예정 6300번 리무진 대기',
    passInfo: '한국 교통카드(티머니·후불교통) 사용 가능',
    price: '도보 무료',
    caution: '새벽 시간대이므로 여권·항공권·보조배터리·eSIM QR을 출발 직전 다시 확인하세요.',
    sourceLabel: '서울공항리무진 6300번 노선 안내',
    sourceUrl: 'https://www.seoulairbus.com/ko/bus/6300',
    verifiedAt: VERIFIED
  },
  'd1-02': {
    kind: 'transport',
    fromStation: '올림픽선수촌아파트 정류장 (24745)',
    toStation: '인천국제공항 제1여객터미널 (3층 출국장)',
    exitInfo: '인천공항 T1 3층 출국장 하차장 (제주항공 카운터 인접 구역 하차)',
    boardingSpot: '정류장 ID 24745 (강일동 기점 04:00 첫차 출발분 탑승)',
    line: '서울공항리무진 6300번',
    transfer: '직통 (길동·둔촌 → 올림픽선수촌 → 방이·오금·수서역 → 인천공항 T1)',
    passInfo: '일본 교통패스 해당 없음 · 한국 교통카드/현장결제 가능',
    price: '성인 17,000원 / 어린이 11,000원',
    caution: '기점 첫차(04:00) 출발 후 도로 상황에 따라 도착 시각이 수 분 앞당겨질 수 있으니 15분 전 대기하세요.',
    sourceLabel: '서울공항리무진 6300번 공식 시간표·요금',
    sourceUrl: 'https://www.seoulairbus.com/ko/bus/6300',
    verifiedAt: VERIFIED
  },
  'd1-03': {
    kind: 'transport',
    fromStation: '인천국제공항 제1여객터미널 3층 출국장',
    toStation: '인천공항 T1 탑승동 / 출발 게이트',
    exitInfo: '3층 출국장 체크인 카운터 → 출국장 보안검색대',
    boardingSpot: '당일 전광판 및 모바일 탑승권에 표시된 제주항공 출발 게이트',
    line: '제주항공 국제선 출국 수속',
    transfer: '위탁 수하물 수속 → 스마트패스/보안검색 → 자동출국심사 → 탑승구 이동(셔틀트레인 탑승동 여부 확인)',
    passInfo: '해당 없음 (여권 · 모바일/종이 탑승권 지참)',
    price: '항공권 포함',
    caution: '보조배터리·전자담배·라이터는 위탁 수하물 반입이 불가하므로 반드시 기내 휴대하세요.',
    sourceLabel: '인천국제공항 출국 절차 안내',
    sourceUrl: 'https://www.airport.kr/ap_ko/974/subview.do',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-03-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Incheon_International_Airport_Terminal_1_Station_3.JPG/960px-Incheon_International_Airport_Terminal_1_Station_3.JPG', '인천국제공항 제1여객터미널 교통센터 구역', 'hyolee2', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Incheon_International_Airport_Terminal_1_Station_3.JPG', true)
    ]
  },
  'd1-04': {
    kind: 'transport',
    fromStation: '인천국제공항 T1 (08:25) → 나리타공항 제3터미널 도착 (10:50)',
    toStation: '공항 제2빌딩역 (제2터미널 B1F 철도 개찰구)',
    exitInfo: '나리타 T3 1층 도착 로비 출구 → 제2터미널 연락 통로 또는 1층 셔틀버스 승강장',
    boardingSpot: 'T3 1층 무료 터미널 셔틀버스 승강장(약 3~6분) 또는 바닥 파란 트랙 보행 통로(약 600m, 도보 15분)',
    line: '제주항공 도쿄행 + 나리타 T3→T2 터미널 이동',
    transfer: '입국심사·수하물 수취·세관 통과(Visit Japan Web QR) → T2 이동 → 지하 1층(B1F) 게이세이선 매표소/개찰구',
    passInfo: '터미널 무료 셔틀버스 무료 · T2 지하에서 스카이라이너 티켓 교환/발권',
    price: '항공권 구매 완료 / 터미널 셔틀 무료',
    caution: '캐리어가 있으면 T3 1층 무료 셔틀버스가 훨씬 편합니다. T2 도착 후 B1F 게이세이선(京成線) 표지판을 따라 내려가세요.',
    sourceLabel: '나리타국제공항 터미널 간 이동 공식 안내',
    sourceUrl: 'https://www.narita-airport.jp/ko/access/terminal/',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-04-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Narita_International_Airport_Terminal_3%2C_April_2023.jpg/960px-Narita_International_Airport_Terminal_3%2C_April_2023.jpg', '나리타국제공항 제3터미널 외관', 'Calistemon', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Narita_International_Airport_Terminal_3,_April_2023.jpg', true)
    ]
  },
  'd1-05': {
    kind: 'transport',
    fromStation: '공항 제2빌딩역 (成田空港第2ビル駅 · KS41)',
    toStation: '게이세이 닛포리역 (日暮里駅 · KS02)',
    exitInfo: '닛포리역 북개찰구(北改札口) 또는 JR 연락 개찰구 방면',
    boardingSpot: '제2터미널 B1F 게이세이선 스카이라이너 전용 개찰구(주황색 나리타 스카이액세스선 1번 홈 방면, 전석 지정석)',
    line: '게이세이 스카이라이너 22호 (나리타 스카이액세스선 경유)',
    transfer: '직통 (무정차 약 36분). 바우처/e-ticket을 스카이라이너 카운터 또는 전용 발매기에서 지정석 실물 티켓으로 교환 후 탑승',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · 스카이라이너 특급권 + 승차권(또는 IC카드) 필수',
    price: '편도 성인 IC 2,567엔 / 종이 승차권 2,580엔 (운임 + 라이너권 1,300엔, 온라인 e-ticket 할인 별도)',
    caution: 'JR 연락 개찰구로 바로 통과하면 코인로커 찾기가 번거로울 수 있으므로, 코인로커 위치에 맞춰 일반 개찰구/JR 개찰구를 구분하세요.',
    sourceLabel: '게이세이 전철 스카이라이너 시간표·운임 공식',
    sourceUrl: 'https://www.keisei.co.jp/keisei/tetudou/skyliner/jp/traffic/skyliner_timetable.php',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-05-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Keisei_Narita-airport-Terminal-2-3-STA_Gate.jpg/960px-Keisei_Narita-airport-Terminal-2-3-STA_Gate.jpg', '게이세이 공항 제2빌딩역 개찰구', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Keisei_Narita-airport-Terminal-2-3-STA_Gate.jpg', true),
      cc('p-d1-05-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Keisei_AE_series_%282009%29_cabin.jpg/960px-Keisei_AE_series_%282009%29_cabin.jpg', '게이세이 스카이라이너 AE형 지정석 객실', 'PekePON', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Keisei_AE_series_(2009)_cabin.jpg'),
      cc('p-d1-05-3', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Keisei-Nippori-STA_Home-2.jpg/960px-Keisei-Nippori-STA_Home-2.jpg', '게이세이 닛포리역 하차 승강장', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Keisei-Nippori-STA_Home-2.jpg')
    ]
  },
  'd1-06': {
    kind: 'transport',
    fromStation: 'JR 닛포리역 (JY07 / JK32)',
    toStation: 'JR 신바시역 (JY29 / JK24)',
    exitInfo: '신바시역 히비야 출구(日比谷口 · SL광장 방면) → 니시신바시 방면 도보 약 8분 (또는 긴자선 도라노몬역 1번 출구 도보 4분)',
    boardingSpot: '닛포리역 북개찰구 밖/내 코인로커에 캐리어 보관 후 → JR 야마노테선(10번 홈) 또는 게이힌토호쿠선(9번 홈) 도쿄·시나가와 방면',
    line: 'JR 야마노테선 / 게이힌토호쿠선',
    transfer: '직통 (약 16~18분 소요)',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 결제',
    price: 'JR IC 209엔 / 승차권 210엔 (2026년 3월 개정 운임, 코인로커 별도)',
    caution: '21시에 다시 닛포리역에서 짐을 찾아 숙소(동쪽 출구 방면)로 가므로, 북개찰구 동쪽 출구 인근 개찰구 밖 코인로커에 보관하면 동선이 가장 깔끔합니다.',
    sourceLabel: 'JR 동일본 역 구내도 · 운임 안내',
    sourceUrl: 'https://www.jreast.co.jp/estation/stations/1184.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-06-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg/960px-Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg', '닛포리역 출입구 외관', 'Eugene Ormandy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Nippori_Station,_Tokyo_(2023-04-18)_2.jpg', true)
    ]
  },
  'd1-07': {
    kind: 'food',
    summary: '니시신바시(西新橋 1-21-1)에 위치한 진한 돈코츠 소유 수프와 극태면의 지로 인스파이어계 라멘 본점입니다.',
    signature: '라멘(らーめん, 기본 면 약 300g), 아지타마 라멘, 네기 라멘, 차슈 추가(부타마시) 라멘, 츠케멘',
    recommended: '기본 라멘(らーめん) 또는 아지타마 라멘 — 기본도 일반 라멘의 2배 가까운 면량(300g)과 숙주 토핑이 올라갑니다.',
    price: '1인 약 1,000~1,350엔대',
    hours: '평일 11:00–23:00 (브레이크타임 없음) / 주말·공휴일 11:00–15:00, 17:00–21:00 (연말연시 외 무휴)',
    orderMethod: '입구 식권 자판기에서 사전 구매(현금 준비 권장). 지로 특유의 복잡한 마늘 콜 대신 테이블 위 다진 마늘·특제 고춧가루(唐花)를 직접 넣어 먹으며, 야채·기름(アブラ) 조절만 식권 제출 시 말합니다.',
    caution: '신바시역 히비야 출구 도보 약 8분(우치사이와이초역 A3 출구 도보 5분, 도라노몬역 1번 출구 도보 4분). 13:20 방문 시 직장인 점심 피크 직후라 비교적 수월합니다.',
    sourceLabel: '라멘 바리오 공식 홈페이지',
    sourceUrl: 'http://www.bario.co.jp/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'らーめん', ko: '기본 돈코츠 소유 라멘 (극태면 약 300g · 차슈 · 숙주)', price: '약 ¥1,000~1,100', rec: true },
      { jp: '味玉らーめん', ko: '반숙 맛달걀 토핑 라멘', price: '약 ¥1,150~1,250', rec: true },
      { jp: 'ネギらーめん', ko: '파채 듬뿍 돈코츠 소유 라멘', price: '약 ¥1,200~1,300', rec: false },
      { jp: '豚増しらーめん', ko: '두툼한 차슈 증량 라멘 (대식가용)', price: '약 ¥1,350~1,500', rec: false },
      { jp: 'つけ麺', ko: '납작 굵은 면 찍어 먹는 츠케멘', price: '약 ¥1,050~1,200', rec: false },
      { jp: 'らーめん（麺少なめ）', ko: '면 적게 요청 (식권 제출 시 전달)', price: '기본가 동일', rec: false }
    ],
    photos: [
      cc('p-d1-07-1', 'food', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Tonkotsu_Shoyu_Ramen_%40_Bario_%40_Kanda_%2812406478455%29.jpg/960px-Tonkotsu_Shoyu_Ramen_%40_Bario_%40_Kanda_%2812406478455%29.jpg', '라멘 바리오 대표 돈코츠 소유 라멘 (바리오 직영점 촬영)', 'Guilhem Vellut', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Tonkotsu_Shoyu_Ramen_@_Bario_@_Kanda_(12406478455).jpg', true),
      cc('p-d1-07-2', 'food', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Tonkotsu_Shoyu_Ramen_%40_Bario_%40_Kanda_%2812406942954%29.jpg/960px-Tonkotsu_Shoyu_Ramen_%40_Bario_%40_Kanda_%2812406942954%29.jpg', '라멘 바리오 숙주·차슈 토핑 클로즈업 (바리오 직영점 촬영)', 'Guilhem Vellut', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Tonkotsu_Shoyu_Ramen_@_Bario_@_Kanda_(12406942954).jpg')
    ]
  },
  'd1-08': {
    kind: 'transport',
    fromStation: '유리카모메 신바시역 (U01)',
    toStation: '오다이바카이힌코엔역 (お台場海浜公園 · U06)',
    exitInfo: 'JR 신바시역 남개찰구 → 시오도메 출구(汐留口) 바로 앞 유리카모메 1A 출입구 / 하차 시 북쪽 출구(덱스 도쿄 비치 직결 데크)',
    boardingSpot: '유리카모메 신바시역 지상 2층 승강장 (전 열차 도요스 방면 · 맨 앞칸 전망석 추천)',
    line: '신교통 유리카모메 (ゆりかもめ)',
    transfer: '직통 5정거장 (약 13분 소요). 하차 후 보행자 데크로 덱스 도쿄 비치 3층 조이폴리스 입구 도보 2분',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 사용 가능',
    price: '편도 성인 IC 325엔 / 승차권 330엔',
    caution: '히비야 출구·가라스모리 출구 반대편인 "시오도메 출구" 쪽에 유리카모메 신바시역이 있습니다.',
    sourceLabel: '유리카모메 신바시역·운임 공식 안내',
    sourceUrl: 'https://www.yurikamome.co.jp/station-timetable/u-01.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-08-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Yurikamome_Shimbashi_Station_20240627_132908.jpg/960px-Yurikamome_Shimbashi_Station_20240627_132908.jpg', '유리카모메 신바시역 입구', 'Mike Peel', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Yurikamome_Shimbashi_Station_20240627_132908.jpg', true),
      cc('p-d1-08-2', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Odaiba-kaihink%C5%8Den_Station%2C_at_Daiba%2C_Minato%2C_Tokyo_%282019-01-01%29_01.jpg/960px-Odaiba-kaihink%C5%8Den_Station%2C_at_Daiba%2C_Minato%2C_Tokyo_%282019-01-01%29_01.jpg', '오다이바카이힌코엔역 역사', 'Lombroso', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Odaiba-kaihink%C5%8Den_Station,_at_Daiba,_Minato,_Tokyo_(2019-01-01)_01.jpg'),
      cc('p-d1-08-3', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Rainbow_Bridge%2C_Tokyo%2C_South_view_from_Odaiba_20190419_1.jpg/960px-Rainbow_Bridge%2C_Tokyo%2C_South_view_from_Odaiba_20190419_1.jpg', '오다이바 해변과 레인보우 브리지', 'DXR', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Rainbow_Bridge,_Tokyo,_South_view_from_Odaiba_20190419_1.jpg')
    ]
  },
  'd1-09': {
    kind: 'attraction',
    summary: '오다이바 덱스 도쿄 비치 아일랜드몰 3F~5F에 자리한 일본 최대급 실내형 디지털·스릴 테마파크입니다.',
    highlights: '하프파이프 도쿄, 격음 라이브 코스터, 트랜스포머 360도 회전 슈팅, 하우스 오브 더 데드 스칼렛 던',
    routeOrder: '1) 3층 게이트 패스포트 교환·입장 → 2) 1st Floor 하프파이프 도쿄 & 격음 라이브 코스터 우선 탑승 → 3) 트랜스포머 R360Z / 2nd·3rd Floor 4D·호러·탐험 어트랙션 → 4) 18:15 전 퇴장',
    duration: '약 3시간 40분 (14:40–18:20)',
    price: '패스포트(입장+1일 자유이용) 성인 6,000엔 / 입장권 1,500엔 (구매 완료)',
    caution: '회전형 어트랙션은 치마·굽 높은 신발 탑승이 제한될 수 있으며, 호주머니 소지품은 탑승 전 전용 바구니/로커에 보관합니다. 19:00 잇신 예약을 위해 18:20 정각에 역으로 출발하세요.',
    sourceLabel: '도쿄 조이폴리스 공식 캘린더 · 어트랙션 안내',
    sourceUrl: 'https://tokyo-joypolis.com/calendar/',
    verifiedAt: VERIFIED,
    attractions: [
      att('1순위', '하프파이프 도쿄', 'ハーフパイプ トーキョー (1st Floor)', '2인 협동 타이밍 스핀 보드 스릴 라이드. 조이폴리스 최고 인기 기종으로 입장 직후 대기가 가장 짧을 때 탑승하세요.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Joypolis%2C_Decks.jpg/960px-Joypolis%2C_Decks.jpg', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Joypolis,_Decks.jpg'),
      att('2순위', '격음 라이브 코스터', '撃音 ライブ コースター (1st Floor)', '리듬게임 구간 후 실내 트랙을 급가속·회전 주행하는 세계 최초 사운드 코스터입니다.'),
      att('3순위', '트랜스포머 휴먼 얼라이언스 스페셜', 'トランスフォーマー・ヒューマンアライアンス スペシャル', '전후좌우 360도 회전 구형 기체(R360Z)에 탑승해 조작하는 체감형 슈팅 어트랙션입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/R360Z-TRANSFORMERS.jpg/960px-R360Z-TRANSFORMERS.jpg', 'Mocchy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:R360Z-TRANSFORMERS.jpg'),
      att('4순위', '하우스 오브 더 데드 스칼렛 던', 'ハウス・オブ・ザ・デッド ～スカーレット・ドーン～ (2nd Floor)', '움직이는 좌석과 바람·진동 효과가 결합된 4D 호러 건슈팅 어트랙션입니다.')
    ],
    photos: [
      cc('p-d1-09-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Joypolis%2C_Decks.jpg/960px-Joypolis%2C_Decks.jpg', '덱스 도쿄 비치 내 도쿄 조이폴리스 입구', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Joypolis,_Decks.jpg', true),
      cc('p-d1-09-2', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/R360Z-TRANSFORMERS.jpg/960px-R360Z-TRANSFORMERS.jpg', '도쿄 조이폴리스 360도 회전 기체 어트랙션(트랜스포머)', 'Mocchy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:R360Z-TRANSFORMERS.jpg'),
      cc('p-d1-09-3', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/DECKS_Tokyo_Beach2.jpg/960px-DECKS_Tokyo_Beach2.jpg', '덱스 도쿄 비치 외관 전경', '江戸村のとくぞう', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:DECKS_Tokyo_Beach2.jpg')
    ]
  },
  'd1-10': {
    kind: 'transport',
    fromStation: '오다이바카이힌코엔역 (U06)',
    toStation: '유리카모메 신바시역 (U01)',
    exitInfo: '유리카모메 신바시역 개찰구 → JR 신바시역 가라스모리 출구(烏森口) 방면 이동',
    boardingSpot: '오다이바카이힌코엔역 2번 홈 (신바시 방면)',
    line: '신교통 유리카모메 (신바시행)',
    transfer: '직통 약 13분 → 신바시역 하차 후 잇신 신바시점까지 도보 약 3분',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 결제',
    price: '편도 성인 IC 325엔 / 승차권 330엔',
    caution: '19:00 잇신 예약 시간에 늦지 않도록 18:20에 조이폴리스를 나와 바로 승강장으로 이동하세요.',
    sourceLabel: '유리카모메 오다이바카이힌코엔역 시간표',
    sourceUrl: 'https://www.yurikamome.co.jp/station-timetable/u-06.html',
    verifiedAt: VERIFIED
  },
  'd1-11': {
    kind: 'food',
    summary: 'JR 신바시역 도보 약 3분 거리의 숯불 야키토리 · 와규 · 타베호다이(무한리필) 개별실 이자카야입니다.',
    signature: '숯불 야키토리, 와규 하라미 구이, 아부리 니쿠스시(육초밥), 사시미 코스 및 무한리필 플랜',
    recommended: '일~화 한정 특선 코스 또는 무한리필+노미호다이 플랜 (현장에서 요일 적용 조건·포함 항목 확인 후 확정)',
    price: '1인 약 3,000~5,000엔 (코스·요일·음료 옵션별 상이)',
    hours: '13:00–24:00 (요리 L.O. 23:00, 음료 L.O. 23:30)',
    orderMethod: '19:00 예약자명 확인 후 개별실 착석. 무한리필 코스는 적용 요일·시간 제한(보통 2시간, L.O. 30분 전)·자릿세/오토시 유무를 직원에게 먼저 확인하고 주문하세요.',
    caution: '일정일(월요일 01.25)은 주말 한정 플랜 대신 평일(일~화) 코스가 적용될 수 있으니 구루나비 예약 플랜 조건을 현장에서 대조하세요.',
    sourceLabel: '라쿠텐 구루나비 잇신 신바시 플랜 공식 페이지',
    sourceUrl: 'https://r.gnavi.co.jp/plan/1er08hh40000/plan-reserve/plan/plan_list/%3Ac14?sc_lid=plan_list_photo',
    verifiedAt: VERIFIED,
    menus: [
      { jp: '日～火限定『一心得々コース』', ko: '일~화 한정 잇신 특선 8품 + 2시간 음료무제한 코스 (아부리 육초밥·숯불 닭구이 등)', price: '¥3,000 (세금포함·쿠폰가 기준)', rec: true },
      { jp: '【極みコース】全9品＋2.5h飲み放題', ko: '직송 선어·와규 하라미·다이센도리 9품 + 2.5시간 노미호다이', price: '¥4,000 (세금포함)', rec: true },
      { jp: '牛ハラミ＋焼鳥＋揚物等 食べ放題', ko: '소 안창살·야키토리·튀김 등 40품 무한리필 + 2시간 노미호다이 (요일 조건 현장 확인)', price: '¥3,800~4,800', rec: false },
      { jp: '『大漁コース』全10品＋3h飲み放題', ko: '제철 사시미 5점·카이센동 포함 10품 + 3시간 노미호다이', price: '¥5,000 (세금포함)', rec: false },
      { jp: '2時間単品飲み放題', ko: '단품 주문 시 2시간 주류·음료 무제한', price: '¥1,680~2,180', rec: false }
    ]
  },
  'd1-12': {
    kind: 'hotel',
    summary: '도쿄 아라카와구 히가시닛포리(東日暮里 4-35-14)에 위치한 전 객실 주방·세탁기 구비 레지던스형 숙소입니다.',
    checkIn: '15:00부터 (사전 이메일로 발송된 현관·객실 보안코드 입력 비대면 스마트 체크인)',
    checkOut: '10:00까지',
    facilities: '객실 전용 주방(인덕션·조리도구·냉장고), 세탁기, 무료 Wi-Fi, 욕실/욕조, 냉난방 완비 (객실에 따라 다다미 거실 구성)',
    caution: '최단 접근역: JR 우구이스다니역 북쪽 출구(北口) 도보 약 7~8분 / 히비야선 이리야역 3·4번 출구 도보 약 10~12분 / JR·게이세이 닛포리역 동쪽 출구 도보 약 12~15분. 신바시에서 JR로 닛포리역에 들러 코인로커 캐리어를 회수한 뒤 숙소로 이동하거나 택시(기본요금권)를 이용하세요.',
    sourceLabel: '란도르 레지던스 도쿄 그랜드 공식 페이지',
    sourceUrl: 'https://www.randor.asia/tokyo-grand',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d1-12-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/JRE_Uguisudani-STA_North-Gate.jpg/960px-JRE_Uguisudani-STA_North-Gate.jpg', '숙소 최단 JR역인 우구이스다니역 북쪽 개찰구(도보 약 7~8분)', 'MaedaAkihiko', 'CC0', 'https://commons.wikimedia.org/wiki/File:JRE_Uguisudani-STA_North-Gate.jpg', true)
    ]
  },
  'd1-13': {
    kind: 'food',
    summary: 'JR 닛포리역 동쪽 출구 도보 약 3분(히가시닛포리 5-51-12 닛포리 야스나가 빌딩 5F)에 위치한 심야 영업 체인 이자카야입니다.',
    signature: '야키토리 모둠, 사시미 모둠, 테바사키, 모츠나베, 철판 교자, 하이볼·사와',
    recommended: '2차용 가벼운 꼬치구이·교자와 하이볼/레몬사와',
    price: '1인 약 1,800~3,000엔대 (오토시·심야 할증 별도)',
    hours: '매일 16:00–익일 03:00 (요리·음료 L.O. 익일 02:30, 연중무휴)',
    orderMethod: '좌석 태블릿(다국어 전환 지원)으로 사진과 가격을 보며 개별 주문합니다.',
    caution: '22시 이후 심야 시간대에는 심야 요금(통상 10%) 및 기본 안주(오토시) 부과 여부를 확인하세요. 2일차 07:10 출발을 고려해 23:30 전 마무리합니다.',
    sourceLabel: '몬테로자 우오타미 닛포리 동쪽 출구역앞점 공식',
    sourceUrl: 'https://shop.monteroza.co.jp/detail/871021/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: '串焼盛合せ', ko: '숯불 야키토리(닭꼬치) 모둠', price: '약 ¥800~1,100', rec: true },
      { jp: '鉄板餃子', ko: '철판 구이 교자 만두', price: '약 ¥500~650', rec: true },
      { jp: 'お造り盛合せ', ko: '사시미 모둠', price: '약 ¥1,000~1,600', rec: false },
      { jp: '若鶏の唐揚げ', ko: '일본식 닭다리살 가라아게', price: '약 ¥550~650', rec: false },
      { jp: '角ハイボール / レモンサワー', ko: '가쿠 하이볼 / 레몬 사와', price: '약 ¥450~550', rec: true }
    ],
    photos: [
      cc('p-d1-13-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Uotami_Kamiigusa_minamiguchi_ekimae_branch_2017-12-06.jpg/960px-Uotami_Kamiigusa_minamiguchi_ekimae_branch_2017-12-06.jpg', '우오타미(魚民) 체인 간판 디자인 참고 (닛포리점은 야스나가빌딩 5F)', 'Asanagi', 'CC0', 'https://commons.wikimedia.org/wiki/File:Uotami_Kamiigusa_minamiguchi_ekimae_branch_2017-12-06.jpg', true)
    ]
  },
  'd1-14': {
    kind: 'attraction',
    summary: '1일차 일정을 마치고 숙소로 복귀해 2일차 아침 일정을 준비하는 휴식 시간입니다.',
    highlights: '2일차 팀랩 보더리스 QR 티켓 및 도쿄 지하철 24시간권 준비, 휴대전화·보조배터리 충전',
    routeOrder: '닛포리 동쪽 출구 → 숙소 도보 복귀 → 다음 날 복장(팀랩 거울 바닥 대비 바지) 점검',
    duration: '숙박',
    price: '숙박 포함',
    caution: '2일차는 07:10 숙소 출발이므로 알람을 미리 맞춰 두세요.',
    sourceLabel: '란도르 레지던스 도쿄 그랜드 공식',
    sourceUrl: 'https://www.randor.asia/tokyo-grand',
    verifiedAt: VERIFIED
  },
  'd2-01': {
    kind: 'transport',
    fromStation: '도쿄메트로 이리야역 (入谷駅 · H19)',
    toStation: '도쿄메트로 츠키지역 (築地駅 · H11)',
    exitInfo: '승차: 이리야역 3번 또는 4번 출입구 / 하차: 츠키지역 1번 또는 2번 출구 (츠키지 혼간지·장외시장 방면 도보 1~3분)',
    boardingSpot: '이리야역 1번 홈 (우에노·긴자·나카메구로 방면)',
    line: '도쿄메트로 히비야선',
    transfer: '직통 8정거장 (약 16분 소요)',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 적용 가능 ✅ (첫 개찰구 투입 시각부터 24시간 유효)',
    price: '지하철 24시간권 사용 (개별 승차 시 IC 209엔 / 승차권 210엔)',
    caution: '이날 메트로를 5회 이상 탑승(합계 약 1,000엔+)하므로 아침 이리야역 개찰구에서 첫 번째 지하철 24시간권을 개시하면 다음 날 아침 이리야→핫초보리(05:48)까지 커버됩니다!',
    sourceLabel: '도쿄메트로 이리야역 · Tokyo Subway Ticket 공식',
    sourceUrl: 'https://www.tokyometro.jp/lang_kr/ticket/value/travel/index.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d2-01-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Iriya-station-Exit1.jpg/960px-Iriya-station-Exit1.jpg', '도쿄메트로 히비야선 이리야역 출입구', 'Tokyo-Good', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Iriya-station-Exit1.jpg', true),
      cc('p-d2-01-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Tokyo-Metro_Iriya-STA_Platform1.jpg/960px-Tokyo-Metro_Iriya-STA_Platform1.jpg', '이리야역 1번 승강장 (츠키지·나카메구로 방면)', 'MaedaAkihiko', 'CC0', 'https://commons.wikimedia.org/wiki/File:Tokyo-Metro_Iriya-STA_Platform1.jpg'),
      cc('p-d2-01-3', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Tsukiji-station-Exit1.jpg/960px-Tsukiji-station-Exit1.jpg', '하차역인 츠키지역 1번 출입구 (장외시장 방면)', 'Tokyo-Good', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tsukiji-station-Exit1.jpg')
    ]
  },
  'd2-02': {
    kind: 'food',
    summary: '츠키지 장외시장 중심부에 위치한 참치·해산물 도매 직영 카이센동 전문점(본점)입니다.',
    signature: '나카오치 도쿠동, 마구로 3종 모둠 덮밥(참치·연어알·성게), 서비스 런치동, 본마구로 카이센동',
    recommended: '나카오치 도쿠동(7종 해산물 가성비 덮밥) 또는 마구로 3종 모둠 덮밥(된장국 포함)',
    price: '1,000엔대 서비스 덮밥 ~ 2,000~3,800엔대 특선 덮밥 (시세 변동)',
    hours: '기본 04:30–16:30 (L.O. 16:00 / 화·수요일은 06:00 오픈일 있음, 구이류 15:00 마감)',
    orderMethod: '매장 앞 사진 메뉴판으로 번호/메뉴를 고른 뒤 주문 시 선결제(前払い)합니다.',
    caution: '츠키지역 1·2번 출구에서 도보 약 3분. 09:30 팀랩 보더리스 입장을 위해 08:40 전에는 식사를 마치고 역으로 이동하세요.',
    sourceLabel: '츠키지 칸노 본점 공식 매장·메뉴 페이지',
    sourceUrl: 'https://tsukiji-kanno.com/jp/kanno_store.html',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'なかおち得丼', ko: '나카오치(참치 갈빗살)·잿방어·새우·오징어·연어 등 모둠 인기 덮밥', price: '약 ¥1,500~2,000 (시세)', rec: true },
      { jp: 'まぐろ三種盛丼（みそ汁付）', ko: '참치 아카미 · 연어알(이쿠라) · 성게(우니) 3종 덮밥 + 된장국', price: '약 ¥2,000~2,800 (시세)', rec: true },
      { jp: '本鮪の海鮮丼', ko: '참다랑어(혼마구로) 중심 프리미엄 해산물 덮밥', price: '시세 변동', rec: false },
      { jp: 'サーモンいくら丼', ko: '생연어 & 연어알 덮밥', price: '약 ¥1,800~2,400', rec: false },
      { jp: 'サービス丼（日替わり）', ko: '일일 한정 가성비 해산물 서비스 덮밥', price: '약 ¥1,000~1,300', rec: false },
      { jp: 'おまかせにぎり', ko: '성게·연어알 포함 스시 모둠 (9관 / 11관)', price: '시세 변동', rec: false }
    ],
    photos: [
      cc('p-d2-02-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4%2820210829%29_03.jpg/960px-%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4%2820210829%29_03.jpg', '츠키지 장외시장 상점가 거리 (츠키지 칸노 본점 위치 구역)', '経済特区', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4(20210829)_03.jpg', true)
    ]
  },
  'd2-03': {
    kind: 'transport',
    fromStation: '도쿄메트로 츠키지역 (H11)',
    toStation: '도쿄메트로 가미야초역 (神谷町駅 · H05)',
    exitInfo: '가미야초역 5번 출구 지하 통로 직결 → 아자부다이힐스 가든 플라자 B 지하 1층(B1F)',
    boardingSpot: '츠키지역 1번 홈 (긴자·가스미가세키·나카메구로 방면)',
    line: '도쿄메트로 히비야선',
    transfer: '직통 6정거장 (약 11분 소요). 개찰구 통과 후 "麻布台ヒルズ (Azabudai Hills)" 5번 출구 안내판만 따라가면 비 맞지 않고 도착',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 적용 가능 ✅',
    price: '지하철 24시간권 사용 (개별 승차 시 IC 178엔 / 승차권 180엔)',
    caution: '아자부다이힐스 부지가 넓으므로 "모리 JP 타워"가 아닌 "가든 플라자 B (Garden Plaza B) B1F" 표지판을 확인하세요.',
    sourceLabel: '팀랩 보더리스 공식 오시는 길 안내',
    sourceUrl: 'https://www.teamlab.art/jp/e/borderless-azabudai/#access',
    verifiedAt: VERIFIED
  },
  'd2-04': {
    kind: 'attraction',
    summary: '아자부다이힐스 가든 플라자 B 지하 1층에 문을 연 모리 빌딩 디지털 아트 뮤지엄 "팀랩 보더리스"입니다.',
    highlights: 'Bubble Universe, 라이트 스컬프처(Light Sculpture), Microcosmoses, 경계 없이 방을 넘나드는 미디어 아트, EN TEA HOUSE',
    routeOrder: '1) 입장 전 무료 로커에 외투·가방 보관 → 2) 인기 포토존 Bubble Universe · Light Sculpture 우선 감상 → 3) 방과 방 사이 이동하는 작품 추적 관람 → 4) EN TEA HOUSE 말차/차 체험(선택)',
    duration: '약 2시간 (09:30–11:30)',
    price: '성인 변동 가격제 3,400~5,800엔 (09:30 입장권 예약 완료)',
    caution: '거울 바닥 전시실이 많아 치마 착용 시 주의가 필요하며, 굽 높은 구두는 일부 경사·요철 구역 입장이 제한됩니다. 플래시·삼각대·셀카봉 반입 금지.',
    sourceLabel: '모리 빌딩 디지털 아트 뮤지엄 팀랩 보더리스 공식',
    sourceUrl: 'https://www.teamlab.art/jp/e/borderless-azabudai/',
    verifiedAt: VERIFIED,
    attractions: [
      att('1순위', '라이트 스컬프처 & 보더리스 월드', 'Light Sculpture / Borderless World', '수많은 광선과 디지털 폭포·꽃·새 작품이 고정된 방 없이 복도와 다른 방으로 살아 움직이는 대표 몰입 공간입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/TeamLab_Borderless_Azabudai_Hills.jpg/960px-TeamLab_Borderless_Azabudai_Hills.jpg', 'DannyWithLove', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:TeamLab_Borderless_Azabudai_Hills.jpg'),
      att('2순위', '버블 유니버스 (Bubble Universe)', 'Bubble Universe', '무수한 발광 구체로 가득 찬 아자부다이힐스 신규 대표 전시실. 대기줄이 생기기 쉬운 인기 포토존이므로 초반에 방문하세요.'),
      att('3순위', '마이크로코스모스 (Microcosmoses)', 'Microcosmoses - Wobbling Light', '레일 위를 달리는 수많은 빛의 구체 사이로 공간 전체가 움직이는 듯한 입체감을 주는 전시실입니다.'),
      att('휴식·선택', '엔 티 하우스 (EN TEA HOUSE)', 'EN TEA HOUSE 幻花亭', '찻잔에 차를 따르면 찻물 위에 디지털 꽃이 피어나고 잔을 들면 흩어지는 유료 티하우스(별도 결제)입니다.')
    ],
    photos: [
      cc('p-d2-04-1', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/TeamLab_Borderless_Azabudai_Hills.jpg/960px-TeamLab_Borderless_Azabudai_Hills.jpg', '아자부다이힐스 팀랩 보더리스 Light Sculpture 전시 내부', 'DannyWithLove', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:TeamLab_Borderless_Azabudai_Hills.jpg', true),
      cc('p-d2-04-2', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg/960px-Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg', '아자부다이힐스 단지 외관', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg')
    ]
  },
  'd2-05': {
    kind: 'transport',
    fromStation: '도쿄메트로 가미야초역 (H05)',
    toStation: '도쿄메트로 신주쿠역 (M08)',
    exitInfo: '신주쿠역 지하 통로 B12·B13 출구 (동쪽 출구 알타·크로스 신주쿠·가부키초 방면 직결)',
    boardingSpot: '가미야초역 2번 홈 (가스미가세키·긴자·기타센주 방면)',
    line: '도쿄메트로 히비야선 → 마루노우치선',
    transfer: '가미야초역 탑승 → 2정거장 뒤 가스미가세키역(霞ケ関) 개찰구 내 환승 → 마루노우치선 오기쿠보(신주쿠) 방면 탑승 (총 약 22분)',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 전 구간 적용 가능 ✅ (도에이 오에도선도 24시간권에 포함됨)',
    price: '지하철 24시간권 사용 (개별 승차 시 메트로 경로 IC 209엔)',
    caution: '신주쿠 지하 통로에서 B12b/B13 출구로 올라오면 크로스 신주쿠 3D 고양이 바로 앞 광장이며, 가부키초 규카츠 아오나까지 도보 3분입니다.',
    sourceLabel: '도쿄메트로 신주쿠역 구내도 · 출구 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/shinjuku/index.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d2-05-1', 'station', 'https://upload.wikimedia.org/wikipedia/commons/3/3f/Shinjuku_Station_East_Exit.jpg', '신주쿠역 동쪽 출구 외관', 'Sean-Jin', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Shinjuku_Station_East_Exit.jpg', true)
    ]
  },
  'd2-06': {
    kind: 'food',
    summary: '신주쿠역 동쪽 출구 도보 약 3분(가부키초 1-6-3 이시즈카 빌딩 지하 1층)에 위치한 바삭한 레어 규카츠 정식 전문점입니다.',
    signature: '아오나 정식(적신 규카츠), 쿠로게 와규 규카츠 세트, 부위 믹스 세트 (백미/십육곡미·수프·샐러드 포함)',
    recommended: '쿠로게 와규 세트 또는 아오나+쿠로게 와규 비교 세트 (십육곡미 선택 가능)',
    price: '정식 약 1,100~1,900엔대 (고기 등급·중량별 상이)',
    hours: '매일 11:00–24:00 (L.O. 23:30, 연중무휴)',
    orderMethod: '착석 후 고기 등급(아오나 적신 / 쿠로게 와규 등), 중량, 밥 종류(백미 또는 십육곡미)를 직원에게 주문합니다.',
    caution: '얇은 튀김옷의 미디엄 레어 상태로 제공되며 개인 화로 없이 와사비·암염·특제 간장소스를 곁들여 먹는 스타일입니다.',
    sourceLabel: '규카츠 아오나 공식 홈페이지',
    sourceUrl: 'https://gyukatsu-aona.com/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'あおな定食（赤身）', ko: '담백한 적신 소고기 규카츠 정식 (밥·수프·샐러드 포함)', price: '약 ¥1,100~1,480', rec: true },
      { jp: '黒毛和牛かつセット', ko: '마블링 풍부한 쿠로게 와규 규카츠 정식', price: '약 ¥1,500~1,950', rec: true },
      { jp: 'ミックスセット', ko: '적신 + 쿠로게 와규 부위 비교 정식', price: '약 ¥1,650~2,100', rec: true },
      { jp: '【単品】牛かつ (100g)', ko: '적신 규카츠 고기 단품 추가 (100g)', price: '약 ¥1,040', rec: false },
      { jp: '【単品】黒毛和牛 (100g)', ko: '쿠로게 와규 규카츠 고기 단품 추가 (100g)', price: '약 ¥1,540', rec: false }
    ]
  },
  'd2-07': {
    kind: 'attraction',
    summary: '신주쿠역 동쪽 출구 앞 크로스 신주쿠 빌딩 옥상에 설치된 4K 곡면 LED 대형 3D 삼색고양이 전광판입니다.',
    highlights: '매시 00·15·30·45분 정각 방영되는 3D "고양이 채널" 특별 영상과 광고 사이 깜짝 등장',
    routeOrder: '13:10 도착 → 신주쿠역 동쪽 출구 알타 앞 횡단보도 건너편 대각선 위치에서 13:15 "고양이 채널" 상영 촬영 → 가부키초 이동',
    duration: '약 15분 (13:10–13:25, 13:15 상영 맞춤)',
    price: '무료',
    caution: '곡면 모서리가 정면으로 보이는 역 앞 광장 출구(B12b/B13 인근)에서 올려다봐야 입체 착시가 가장 뚜렷합니다.',
    sourceLabel: '크로스 신주쿠 비전 공식 사이트',
    sourceUrl: 'https://vision.xspace.tokyo/',
    verifiedAt: VERIFIED,
    attractions: [
      att('베스트 앵글', '크로스 신주쿠 비전 3D 삼색고양이', 'クロス新宿ビジョン 新宿東口の猫', '07:00 기상~익일 01:00 소등. 매시 00·15·30·45분마다 약 2분간 3D 전용 프로그램이 상영됩니다(일정상 13:15 상영 관람 가능).', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg/960px-Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg', 'Suicasmo', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg')
    ],
    photos: [
      cc('p-d2-07-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg/960px-Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg', '크로스 신주쿠 비전 대형 3D 삼색고양이', 'Suicasmo', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Big_calico_cat_at_Cross_Shinjuku_Vision_20211203-2.jpg', true),
      cc('p-d2-07-2', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Cross-Shinjuku-Vision_2023.jpg/960px-Cross-Shinjuku-Vision_2023.jpg', '신주쿠역 동쪽 출구 앞 크로스 신주쿠 빌딩 전경', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Cross-Shinjuku-Vision_2023.jpg')
    ]
  },
  'd2-08': {
    kind: 'attraction',
    summary: '신주쿠를 상징하는 붉은 아치 간판(가부키초 이치방가이)과 신주쿠 토호 빌딩으로 뻗은 고질라 로드 중심 거리입니다.',
    highlights: '가부키초 이치방가이 아치 인증샷, 센트럴 로드(고질라 로드) 거리 구경',
    routeOrder: '야스쿠니도리 건너 가부키초 이치방가이 아치 촬영 → 동쪽 센트럴 로드(고질라 로드) 진입 → 토호 빌딩 정면 이동',
    duration: '약 20분 (13:25–13:45)',
    price: '무료',
    caution: '낮 시간대라 안전하고 한산하지만 거리 호객 행위에는 응하지 마세요.',
    sourceLabel: '신주쿠 관광진흥협회 공식 안내',
    sourceUrl: 'https://www.kanko-shinjuku.jp/',
    verifiedAt: VERIFIED,
    attractions: [
      att('포토스팟 1', '가부키초 이치방가이 아치', '歌舞伎町一番街 アーチ', '신주쿠 가부키초의 대표 랜드마크 게이트. 야스쿠니도리 건너편 보도에서 찍으면 아치 전체가 한눈에 담깁니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg/960px-Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg', 'Basile Morin', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Kabukicho_red_gate_and_colorful_neon_street_signs_at_night,_Shinjuku,_Tokyo,_Japan.jpg'),
      att('포토스팟 2', '가부키초 고질라 로드 (센트럴 로드)', 'セントラルロード（ゴジラロード）', '거리 정면 끝 빌딩 위로 고질라 헤드가 내려다보는 직선 보행자 거리입니다.')
    ],
    photos: [
      cc('p-d2-08-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg/960px-Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg', '가부키초 이치방가이 붉은 아치 게이트', 'Basile Morin', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Kabukicho_red_gate_and_colorful_neon_street_signs_at_night,_Shinjuku,_Tokyo,_Japan.jpg', true),
      cc('p-d2-08-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg/960px-%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg', '가부키초 이치방가이 낮 거리 모습', '片割れ靴下', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg')
    ]
  },
  'd2-09': {
    kind: 'attraction',
    summary: '신주쿠 토호 빌딩 8층 야외 테라스에 설치된 높이 약 12m 실물 크기 고질라 헤드입니다.',
    highlights: '14:00 정각 고질라 BGM · 포효 사운드 · 안광 및 스모크 연출',
    routeOrder: '13:50경 신주쿠 토호 빌딩 앞 고질라 로드 광장 대기 → 14:00 정각 연출 관람 후 신주쿠산초메역으로 출발',
    duration: '약 30분 (13:45–14:15)',
    price: '거리 외부 관람 무료',
    caution: '연출 쇼타임은 매일 12:00~20:00 매시 정각(00분)입니다. 8층 호텔 테라스 출입은 투숙객·카페 이용객 등으로 제한될 수 있어 고질라 로드 지상 정면 관람이 기본입니다.',
    sourceLabel: 'TOHO 시네마즈 신주쿠 공식 시설·액세스',
    sourceUrl: 'https://hlo.tohotheater.jp/net/schedule/076/TNPI2000J01.do',
    verifiedAt: VERIFIED,
    attractions: [
      att('14:00 정각 쇼타임', '고질라 헤드 정시 포효 연출', '新宿東宝ビル ゴジラヘッド', '12:00–20:00 매시 00분에 영화 테마곡과 함께 눈이 빛나며 입에서 스모크를 뿜는 연출이 약 2~3분간 진행됩니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg/960px-Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg', 'Another Believer', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku,_Tokyo,_2019_-_018.jpg')
    ],
    photos: [
      cc('p-d2-09-1', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg/960px-Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg', '신주쿠 토호 빌딩 위 고질라 헤드', 'Another Believer', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku,_Tokyo,_2019_-_018.jpg', true),
      cc('p-d2-09-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Shinjuku_toho_building_kabukicho_2015.jpg/960px-Shinjuku_toho_building_kabukicho_2015.jpg', '고질라 로드에서 올려다본 신주쿠 토호 빌딩', '落ち穂拾いする人', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Shinjuku_toho_building_kabukicho_2015.jpg')
    ]
  },
  'd2-10': {
    kind: 'transport',
    fromStation: '도쿄메트로 신주쿠산초메역 (新宿三丁目駅 · F13)',
    toStation: '메이지진구마에〈하라주쿠〉역 (明治神宮前駅 · F15)',
    exitInfo: '승차: 신주쿠 서브나드 지하상가 연결 E2·B9·B13 출입구 / 하차: 메이지진구마에역 2번 출구 (WITH HARAJUKU 도보 1분)',
    boardingSpot: '신주쿠산초메역 후쿠토신선 3번 홈 (시부야·요코하마 방면)',
    line: '도쿄메트로 후쿠토신선',
    transfer: '직통 2정거장 (각역정차 약 4분). 하차 후 JR 하라주쿠역 방면 북쪽 개찰구 → 2번 출구 엘리베이터/계단',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 적용 가능 ✅',
    price: '지하철 24시간권 사용 (개별 승차 시 IC 178엔 / 승차권 180엔)',
    caution: '평일 낮 후쿠토신선 급행(F라이너)은 메이지진구마에역을 통과하는 열차가 있으므로 전광판에서 각역정차(各駅停車) 정차 여부를 꼭 확인하세요.',
    sourceLabel: '도쿄메트로 메이지진구마에역 출구 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/meiji-jingumae/index.html',
    verifiedAt: VERIFIED
  },
  'd2-11': {
    kind: 'food',
    summary: '하라주쿠역 앞 복합몰 WITH HARAJUKU 2층에 입점한 교토 노포 차집 "모리한(森半)" 우지말차 디저트 전문 카페입니다.',
    signature: '우지말차 티라미수(히노키 나무 됫박), 말차 라떼, 말차 딸기 티라미수, 우지말차 파르페',
    recommended: '우지말차 티라미수 + 말차 라떼 세트 (일정 예산: 라떼 2잔 + 티라미수 1개 약 2,200엔)',
    price: '단품 650~1,400엔 / 2인 디저트 세트 약 2,200엔',
    hours: '평일 11:00–19:00 (L.O. 18:30) / 주말·공휴일 11:00–20:00 (L.O. 19:30)',
    orderMethod: '좌석 확보 후 주문 카운터에서 주문·선결제하고 진동벨/번호로 수령합니다. 야외 테라스석도 이용할 수 있습니다.',
    caution: '메이지진구마에역 2번 출구 바로 옆 WITH HARAJUKU 2층 통로 쪽에 위치합니다.',
    sourceLabel: 'MACCHA HOUSE 말차관 WITH HARAJUKU 공식',
    sourceUrl: 'https://maccha-house.com/cr1339/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: '宇治抹茶ティラミス', ko: '히노키 나무 됫박(마스)에 담긴 시그니처 우지말차 마스카포네 티라미수', price: '¥950', rec: true },
      { jp: '抹茶ラテ（温 / 冷）', ko: '교토 모리한 우지말차 라떼 (HOT / ICE · 티라미수 세트 할인 가능)', price: '약 ¥650~750', rec: true },
      { jp: '抹茶いちごティラミス', ko: '딸기 과육을 더한 우지말차 티라미수', price: '약 ¥1,080~1,150', rec: false },
      { jp: '点て立て抹茶あずき白玉ラテ', ko: '즉석 격불 말차 단팥 시라타마(찹쌀경단) 라떼', price: '약 ¥850~950', rec: false },
      { jp: '宇治抹茶パフェ', ko: '말차 아이스크림·경단·젤리가 층을 이룬 파르페', price: '약 ¥1,350~1,500', rec: false }
    ],
    photos: [
      cc('p-d2-11-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg/960px-WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg', '말차하우스가 2층에 입점한 WITH HARAJUKU 외관 (하라주쿠역 앞)', 'しんぎんぐきゃっと', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg', true)
    ]
  },
  'd2-12': {
    kind: 'transport',
    fromStation: '메이지진구마에〈하라주쿠〉역 (F15)',
    toStation: '도쿄메트로 시부야역 (渋谷駅 · F16)',
    exitInfo: '시부야역 하치코 개찰구 방면 A8 출구 (하치코 광장·스크램블 교차로 직결)',
    boardingSpot: '메이지진구마에역 후쿠토신선 1번 홈 (시부야·요코하마 방면)',
    line: '도쿄메트로 후쿠토신선',
    transfer: '직통 1정거장 (약 2분 소요). 지하 5층 홈에서 에스컬레이터로 하치코 개찰구/A8 출구 방면 이동',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 적용 가능 ✅',
    price: '지하철 24시간권 사용 (개별 승차 시 IC 178엔 / 승차권 180엔)',
    caution: '후쿠토신선 시부야역 승강장은 지하 깊은 곳에 있어 지상 A8 출구까지 도보 5~7분이 더 걸립니다.',
    sourceLabel: '도쿄메트로 시부야역 구내도 · 출구 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/shibuya/index.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d2-12-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Tokyu-Metoro_Shibuya-STA_Hachiko.jpg/960px-Tokyu-Metoro_Shibuya-STA_Hachiko.jpg', '도쿄메트로·도큐 시부야역 하치코 출구(A8 출입구)', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyu-Metoro_Shibuya-STA_Hachiko.jpg', true)
    ]
  },
  'd2-13': {
    kind: 'attraction',
    summary: '한 번의 보행 신호에 수천 명이 동시에 건너는 도쿄 시부야의 상징 스크램블 교차로와 센터가이 자유 산책 시간입니다.',
    highlights: '충견 하치코 동상, 시부야 스크램블 교차로 보행, 센터가이·시부야 109·스크램블 스퀘어 저층부 쇼핑',
    routeOrder: 'A8 출구 하치코 동상 → 스크램블 교차로 횡단 → 시부야 센터가이 자유 산책 → 16:55 쿠라스시(우다가와초 23-3 7F) 도착',
    duration: '약 1시간 30분 (15:30–17:00)',
    price: '무료',
    caution: '교차로 차도 내 멈춰 서서 촬영하는 행위는 위험하며 경찰 제지를 받을 수 있으므로 보행 흐름에 맞춰 촬영하세요.',
    sourceLabel: '도쿄 공식 관광 사이트 GO TOKYO 시부야 가이드',
    sourceUrl: 'https://www.gotokyo.org/kr/destinations/western-tokyo/shibuya/index.html',
    verifiedAt: VERIFIED,
    attractions: [
      att('1코스', '시부야 스크램블 교차로 & 하치코 광장', '渋谷スクランブル交差点 / ハチ公前広場', '시부야역 하치코 출구 바로 앞 5거리 보행자 교차로. 저녁 야경은 뒤이어 시부야 스카이에서도 내려다볼 수 있습니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg/960px-Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg', 'Benh LIEU SONG', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg'),
      att('2코스', '시부야 센터가이 · 우다가와초 쇼핑가', '渋谷センター街', '교차로 건너편 메인 보행자 상점가. 다음 일정인 쿠라스시 시부야 에키마에점(제1칸긴 공동빌딩 7F)이 바로 초입에 있습니다.')
    ],
    photos: [
      cc('p-d2-13-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg/960px-Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg', '시부야 스크램블 교차로', 'Benh LIEU SONG', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg', true),
      cc('p-d2-13-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Shibuya_Crossing%2C_Aerial.jpg/960px-Shibuya_Crossing%2C_Aerial.jpg', '상공에서 내려다본 시부야 스크램블 교차로', 'David Kernan', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Crossing,_Aerial.jpg')
    ]
  },
  'd2-14': {
    kind: 'food',
    summary: '스크램블 교차로 바로 앞(우다가와초 23-3 시부야 제1칸긴 공동빌딩 7층)에 위치한 도심형 쿠라스시 매장입니다.',
    signature: '숙성 참치, 생연어·아부리 치즈 연어, 특제 차완무시, 천연 다시 우동, 5접시마다 빅쿠라폰 캡슐 추첨',
    recommended: '숙성 마구로, 아부리 치즈 서몬, 특제 차완무시(계란찜)',
    price: '도심형 매장 기준 기본 1접시 145엔~ (2인 약 2,500~4,000엔)',
    hours: '평일 11:00–23:00 / 주말·공휴일 10:20–23:00 (최종입장 22:30, 연중무휴)',
    orderMethod: '사전 웹 예약 번호를 입구 접수기에 체크인 → 배정된 테이블 번호 착석 → 터치패널(한국어 지원) 또는 스마트폰 주문 → 빈 접시 투입구 투입(5접시당 빅쿠라폰) → 셀프 정산기 결제.',
    caution: '2027-01-11(방문 15일 전) 예약 오픈일에 성인 2명 17:00 예약을 꼭 완료하세요. 1층 엘리베이터 대기가 있을 수 있어 5~10분 일찍 올라가세요.',
    sourceLabel: '쿠라스시 시부야 에키마에점 공식 예약 페이지',
    sourceUrl: 'https://reservation.kurasushi.co.jp/shops?shopId=177872',
    verifiedAt: VERIFIED,
    menus: [
      { jp: '極み熟成まぐろ', ko: '특제 숙성 참치 아카미 (2점)', price: '¥145~ (도시형 기본접시)', rec: true },
      { jp: 'あぶりチーズサーモン', ko: '토치 직화 치즈 마요 연어 초밥 (2점)', price: '¥145~', rec: true },
      { jp: 'はまち / サーモン', ko: '방어(하마치) / 생연어 초밥', price: '¥145~200대', rec: true },
      { jp: '特製茶碗蒸し', ko: '해산물 육수 일본식 계란찜 (차완무시)', price: '약 ¥250~300', rec: true },
      { jp: '天然だしうどん（平日限定）', ko: '평일 한정 천연 가쓰오 다시 우동', price: '약 ¥230~280', rec: false },
      { jp: 'ビッくらポン！プラス', ko: '빅쿠라폰 당첨 확률 업 옵션 (주문 전 터치패널에서 선택 가능)', price: '접시당 +¥10', rec: false }
    ],
    photos: [
      cc('p-d2-14-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Kura_Sushi_Shinsekai-Tsutenkaku.jpg/960px-Kura_Sushi_Shinsekai-Tsutenkaku.jpg', '쿠라스시 브랜드 간판 참고 (시부야 에키마에점은 제1칸긴 공동빌딩 7층)', 'Mr.ちゅらさん', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Kura_Sushi_Shinsekai-Tsutenkaku.jpg', true)
    ]
  },
  'd2-15': {
    kind: 'transport',
    fromStation: '쿠라스시 시부야 에키마에점 (우다가와초 23-3 7F)',
    toStation: '시부야 스크램블 스퀘어 14층 (SHIBUYA SKY 티켓 카운터)',
    exitInfo: '시부야역 지하 B6 출구 직결 또는 지상 스크램블 교차로 동쪽 시부야 스크램블 스퀘어 1층 전용 엘리베이터홀',
    boardingSpot: '시부야 스크램블 스퀘어 1층(또는 지하 2층) "SHIBUYA SKY 전용 직통 엘리베이터" 탑승 → 14층 하차',
    line: '도보 이동 + 전용 직통 엘리베이터',
    transfer: '스크램블 교차로 횡단(도보 약 5분) → 쇼핑몰 일반 에스컬레이터 대신 SHIBUYA SKY 전용 엘리베이터 이용이 가장 빠름',
    passInfo: '해당 없음 (도보)',
    price: '무료',
    caution: '쇼핑몰 층별 에스컬레이터로 올라가면 시간이 오래 걸리므로 1층 외부/입구의 SHIBUYA SKY 전용 엘리베이터 안내를 찾으세요.',
    sourceLabel: 'SHIBUYA SKY 공식 오시는 길(14층 입장 안내)',
    sourceUrl: 'https://www.shibuya-scramble-square.com/sky/about/',
    verifiedAt: VERIFIED
  },
  'd2-16': {
    kind: 'attraction',
    summary: '지상 229m 높이의 시부야 최고층 야외 옥상 전망대(SKY STAGE)와 실내 전망 회랑(46층 SKY GALLERY)입니다.',
    highlights: 'SKY EDGE 코너 야경 포토존, 도쿄타워·신주쿠 도심 360도 파노라마, 크로싱 라이트 레이저 연출, 46층 실내 라운지',
    routeOrder: '1) 14층 QR 티켓 입장 → 2) 45층 상승 엘리베이터(천장 미디어 연출) → 3) 46층 무료 로커(100엔 동전 반환식)에 가방·모자 보관 → 4) 옥상 SKY STAGE & SKY EDGE 야경 촬영 → 5) 46층 실내 SKY GALLERY 감상 후 하강',
    duration: '약 1시간 10분 (18:30경–19:40)',
    price: '성인 공식 WEB 사전예매 15:00 이후 3,400엔 (10:00–14:59 2,700엔 / 당일 창구 +300엔)',
    caution: '옥상 반입 엄격 제한: 가방·파우치·모자·삼각대·셀카봉·이어폰·음료 모두 반입 금지(46층 100엔 반환식 로커 이용, 100엔 동전 준비). 주머니에 들어가는 스마트폰과 목걸이 스트랩 있는 카메라만 허용됩니다. 1월 옥상은 강풍으로 매우 추우니 두꺼운 외투를 입으세요.',
    sourceLabel: 'SHIBUYA SKY 공식 티켓 · 반입 제한 안내',
    sourceUrl: 'https://www.shibuya-scramble-square.com/sky/ticket/',
    verifiedAt: VERIFIED,
    attractions: [
      att('1순위 포토존', '옥상 스카이 스테이지 & 스카이 엣지', 'SKY STAGE / SKY EDGE (RF)', '유리 난간 모서리에서 시부야 도심 야경을 배경으로 촬영하는 대표 포토존. 대기줄이 있으므로 옥상 진입 직후 먼저 서세요.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg/960px-Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg', 'Real Estate Japan', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_scramble_square_sky_rooftop_couches_(48995414602).jpg'),
      att('2순위', '클라우드 해먹 & 크로싱 라이트', 'CLOUD HAMMOCK / CROSSING LIGHT (RF)', '옥상 그물 해먹에 누워 밤하늘을 보거나 19시 이후 매 30분마다 밤하늘을 비추는 서치라이트 연출을 감상할 수 있습니다.'),
      att('3순위', '46층 실내 스카이 갤러리', 'SKY GALLERY (46F)', '옥상 바람을 피해 따뜻하게 스크램블 교차로 직하방 뷰와 미디어 아트, 기념품 숍을 둘러보는 실내 전망층입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Shibuya_Scramble_Square_SHIBUYA_SKY_%2852651902582%29.jpg/960px-Shibuya_Scramble_Square_SHIBUYA_SKY_%2852651902582%29.jpg', 'Dick Thomas Johnson', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Scramble_Square_SHIBUYA_SKY_(52651902582).jpg')
    ],
    photos: [
      cc('p-d2-16-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg/960px-Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg', 'SHIBUYA SKY 옥상 SKY STAGE 전망 공간', 'Real Estate Japan', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_scramble_square_sky_rooftop_couches_(48995414602).jpg', true),
      cc('p-d2-16-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Shibuya_Scramble_Square_SHIBUYA_SKY_%2852651902582%29.jpg/960px-Shibuya_Scramble_Square_SHIBUYA_SKY_%2852651902582%29.jpg', '시부야 스크램블 스퀘어 SHIBUYA SKY 야간 외관', 'Dick Thomas Johnson', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Scramble_Square_SHIBUYA_SKY_(52651902582).jpg'),
      cc('p-d2-16-3', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Shibuya_Scramble_Square_2.jpg/960px-Shibuya_Scramble_Square_2.jpg', '시부야 스크램블 스퀘어 주간 전경', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Scramble_Square_2.jpg')
    ]
  },
  'd2-17': {
    kind: 'attraction',
    summary: '시부야역 하치코 출구 도보 약 5분(우다가와초 28-6)에 위치한 지하 1층~지상 7층 규모의 플래그십 24시간 메가 돈키호테입니다.',
    highlights: '지하 1층 식품·주류, 1~3층 과자·기념품·의약품·화장품, 상층 생활잡화·캐릭터 굿즈, 시부야 한정 상품',
    routeOrder: '엘리베이터로 상층 이동 → 아래층으로 내려오며 장바구니 담기 → 면세(Tax-Free) 전용 카운터에서 여권 제시 일괄 결제',
    duration: '약 1시간 30분 (19:40–21:10)',
    price: '입장 무료 (세전 5,000엔 이상 구매 시 면세 가능)',
    caution: '24시간 영업. 면세 처리를 받으려면 반드시 본인 실물 여권이 필요하며, 면세 포장된 소모품(식품·화장품·의약품)은 일본 출국 전 개봉하면 안 됩니다.',
    sourceLabel: 'MEGA 돈키호테 시부야 본점 공식 매장 안내',
    sourceUrl: 'https://www.donki.com/store/shop_detail.php?shop_id=21',
    verifiedAt: VERIFIED,
    attractions: [
      att('1단계', '식품 · 과자 · 주류 코너 (B1F~1F)', '食品・お菓子・お酒フロア', '말차 과자, 일본 라멘·조미료, 위스키·사케 등 부피가 큰 품목을 확인할 수 있습니다.'),
      att('2단계', '의약품 · 화장품 · 생활잡화 (2F~4F)', '医薬品・コスメ・日用品', '드럭스토어 인기 상비약·패치·스킨케어 코너. 의약품은 계산대가 분리된 품목이 있는지 확인하세요.'),
      att('3단계', '면세(Tax-Free) 전용 카운터', '免税カウンター', '20~21시대에는 면세 대기줄이 15~25분 걸릴 수 있으므로 쇼핑 마감 시간을 20:45 전후로 잡으세요.')
    ]
  },
  'd2-18': {
    kind: 'transport',
    fromStation: '도쿄메트로 시부야역 (G01)',
    toStation: '도쿄메트로 이리야역 (H19)',
    exitInfo: '승차: 시부야역 스크램블 스퀘어/히카리에 방면 3층 긴자선 개찰구 / 하차: 이리야역 3·4번 출구',
    boardingSpot: '시부야역 지상 3층 긴자선 승강장 (전 열차 아사쿠사 방면 시발역이라 앉아가기 좋음)',
    line: '도쿄메트로 긴자선 → 히비야선',
    transfer: '시부야역(긴자선) → 우에노역(上野) 하차 후 개찰구 내 지하 통로 환승 → 히비야선(기타센주 방면) 1정거장 이리야역 하차 (총 약 35분)',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 전 구간 적용 가능 ✅',
    price: '지하철 24시간권 사용 (개별 승차 시 IC 252엔 / 승차권 260엔)',
    caution: '3일차 새벽 05:25 숙소 출발(디즈니씨 오픈런)이므로 귀가 즉시 방한용품·보조배터리·모바일 티켓을 챙기고 일찍 취침하세요.',
    sourceLabel: '도쿄메트로 긴자선·히비야선 노선 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/shibuya/index.html',
    verifiedAt: VERIFIED
  },
  'd3-01': {
    kind: 'transport',
    fromStation: '숙소 (히가시닛포리)',
    toStation: '도쿄메트로 이리야역 (H19)',
    exitInfo: '이리야역 3번 또는 4번 출입구 진입',
    boardingSpot: '이리야역 1번 홈 (나카메구로 방면 · 7호차 부근 탑승 시 핫초보리 환승 최단)',
    line: '도보 이동 (약 10~12분)',
    transfer: '05:48 히비야선 열차 탑승을 위해 늦어도 05:30에는 숙소 문을 나서세요.',
    passInfo: '2일차 아침(07:20경) 개시한 지하철 24시간권이 아직 유효 시간 내라면 그대로 사용 가능 ✅',
    price: '도보 무료',
    caution: '1월 새벽 기온이 영하~영상 2도 안팎이므로 핫팩과 장갑을 출발 때부터 착용하세요.',
    sourceLabel: '도쿄메트로 이리야역 시간표 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/iriya/index.html',
    verifiedAt: VERIFIED
  },
  'd3-02': {
    kind: 'transport',
    fromStation: '도쿄메트로 이리야역 (H19)',
    toStation: '도쿄메트로 핫초보리역 (八丁堀駅 · H12)',
    exitInfo: '핫초보리역 사쿠라가와 공원 방면 개찰구(桜川公園方面改札) → JR 게이요선 지하 연락 통로',
    boardingSpot: '이리야역 1번 홈 나카메구로 방면 (맨 앞쪽 7호차 부근 탑승 시 핫초보리 환승 계단 바로 앞)',
    line: '도쿄메트로 히비야선 (05:48 목표 열차)',
    transfer: '직통 7정거장 (약 13분). 하차 후 7호차 방향 계단 → 메트로 개찰구 퇴장 → 지하 환승 통로 직진 → JR 게이요선 개찰구 입장(환승 도보 약 5~6분)',
    passInfo: 'Tokyo Subway Ticket(지하철 24시간권) 유효 시간 내 적용 가능 ✅ (핫초보리 메트로 개찰구까지)',
    price: '24시간권 유효 시 무료 (시간 만료 시 IC 178엔 / 승차권 180엔)',
    caution: '핫초보리역에서는 메트로(24시간권) 개찰구로 나온 뒤 JR 개찰구에는 Suica/PASMO IC카드를 태그해 들어가야 합니다.',
    sourceLabel: '도쿄메트로 핫초보리역 구내도 · 환승 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/hatchobori/index.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d3-02-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Tokyo-Hatchobori-Station-ExitA2.jpg/960px-Tokyo-Hatchobori-Station-ExitA2.jpg', '도쿄메트로·JR 핫초보리역 출입구', 'Tokyo-Good', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo-Hatchobori-Station-ExitA2.jpg', true)
    ]
  },
  'd3-03': {
    kind: 'transport',
    fromStation: 'JR 핫초보리역 (JE02)',
    toStation: 'JR 마이하마역 (舞浜駅 · JE07)',
    exitInfo: '마이하마역 남쪽 출구(南口 · South Exit) 개찰구 → 좌측 보행 데크 따라 리조트 게이트웨이 스테이션 직결',
    boardingSpot: 'JR 핫초보리역 지하 3층 1번 홈 (게이요선 소가·가이힌마쿠하리 방면 / 무사시노선 직통 열차도 마이하마 정차)',
    line: 'JR 게이요선 (06:13 목표 열차)',
    transfer: '직통 5정거장 (쾌속·각역 모두 마이하마 정차, 약 14분 소요)',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 태그',
    price: 'JR IC 253엔 / 승차권 260엔',
    caution: '마이하마역 남쪽 개찰구를 나와 오른쪽(익스피어리·디즈니랜드 도보 방향)이 아닌 "왼쪽" 모노레일 역으로 이동하세요.',
    sourceLabel: 'JR 동일본 핫초보리역 · 마이하마역 구내도',
    sourceUrl: 'https://www.jreast.co.jp/estation/stations/1442.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d3-03-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/JREast-Hatchobori-station-platform.jpg/960px-JREast-Hatchobori-station-platform.jpg', 'JR 게이요선 핫초보리역 지하 승강장', 'LERK', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:JREast-Hatchobori-station-platform.jpg', true),
      cc('p-d3-03-2', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/JR_Maihama_Station_South_Exit.JPG/960px-JR_Maihama_Station_South_Exit.JPG', 'JR 마이하마역 남쪽 출구 광장', 'ARICA13', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:JR_Maihama_Station_South_Exit.JPG')
    ]
  },
  'd3-04': {
    kind: 'transport',
    fromStation: '리조트 게이트웨이 스테이션 (JR 마이하마역 옆)',
    toStation: '도쿄 디즈니씨 스테이션',
    exitInfo: '도쿄 디즈니씨 스테이션 1층 개찰구 → 노스(North) 또는 사우스(South) 파크 입장 게이트 광장',
    boardingSpot: '리조트 게이트웨이 스테이션 승강장 (단방향 순환 모노레일)',
    line: '디즈니 리조트라인',
    transfer: '리조트 게이트웨이 → 도쿄 디즈니랜드 → 베이사이드 → 도쿄 디즈니씨 (3정거장, 약 9분 소요)',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 바로 태그 가능',
    price: '편도 성인 300엔 (왕복 2회 이용 시 편도 IC 600엔이 1일 프리패스 700엔보다 저렴)',
    caution: '발매기 줄을 서지 말고 충전된 Suica/PASMO로 바로 개찰구를 통과하면 오픈런 대기열에서 앞자리를 잡기 유리합니다.',
    sourceLabel: '디즈니 리조트라인 공식 역·운임 안내',
    sourceUrl: 'https://www.tokyodisneyresort.jp/tdr/resortline/station.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d3-04-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg/960px-Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg', '리조트 게이트웨이 스테이션 모노레일 승강장', 'LERK', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg', true),
      cc('p-d3-04-2', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Tokyo_Disneyland_resort_Monorail.jpg/960px-Tokyo_Disneyland_resort_Monorail.jpg', '디즈니 리조트라인 모노레일 열차', 'Paul Synnott', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Disneyland_resort_Monorail.jpg')
    ]
  },
  'd3-05': {
    kind: 'attraction',
    summary: '도쿄 디즈니씨 오픈런(07:00 도착 ~ 09:00 개장) 보안검색 및 게이트 입장 대기 일정입니다.',
    highlights: '입장 직후 판타지 스프링스(겨울왕국) 및 소어링 대기 최소화, 40주년 프라이어리티 패스 즉시 발권',
    routeOrder: '모노레일 하차 → 비교적 줄이 짧은 쪽(노스/사우스) 보안검색 대기열 합류 → 게이트 통과 즉시 공식 앱 새로고침 후 패스 취득 & 최우선 어트랙션 이동',
    duration: '약 2시간 (07:00–09:00)',
    price: '1데이 패스포트 포함',
    caution: '바닷바람이 강한 야외 광장 대기이므로 접이식 방석/돗자리·핫팩·보온 음료·보조배터리가 필수입니다. 캔·병 주류 및 삼각대·셀카봉은 보안검색에서 반입 제한됩니다.',
    sourceLabel: '도쿄 디즈니 리조트 파크 입장·반입 안내',
    sourceUrl: 'https://www.tokyodisneyresort.jp/kr/tdr/guide.html',
    verifiedAt: VERIFIED
  },
  'd3-06': {
    kind: 'attraction',
    summary: '판타지 스프링스를 포함해 8개 테마 포트로 이루어진 세계 유일의 바다 테마 디즈니 파크입니다.',
    highlights: '안나와 엘사의 프로즌 저니(겨울왕국), 소어링: 판타스틱 플라이트, 타워 오브 테러, 인디아나 존스 어드벤처, 토이 스토리 마니아',
    routeOrder: '1) 입장 즉시 공식 앱으로 프라이어리티 패스(인디아나 존스 등) 발권 + 겨울왕국(판타지 스프링스) 또는 소어링 오픈런 직행 → 2) 나머지 최우선 기종(소어링/겨울왕국) 탑승 → 3) 아메리칸 워터프론트(타워 오브 테러 · 토이 스토리 마니아) → 4) 프로메테우스 화산 포토스팟 & 식사/굿즈 → 5) 17:00 출구 방향 이동 시작 (17:30 퇴장)',
    duration: '약 8시간 30분 (09:00–17:30)',
    price: '1데이 패스포트 성인 8,900~12,400엔 변동제 (2027년 1월 평일 9,900엔 구간, 구매 완료 · DPA 미구매 계획)',
    caution: '2027년 1월 27일 공식 휴장 확인 항목: 센터 오브 디 어스(1/8–3/8), 디즈니씨 일렉트릭 레일웨이(1/8–2/10), 아리엘 플레이그라운드(1/5–2/15), 야간 쇼 빌리브! 씨 오브 드림스(1/6–2/4). 판타지 스프링스는 파크 안쪽 끝(입구에서 도보 약 15~20분)이라 퇴장 시 17:00 정각에 출발해야 18:30 도요스 예약에 늦지 않습니다.',
    sourceLabel: '도쿄 디즈니씨 월간 운영·휴장 공식 정보',
    sourceUrl: 'https://www.tokyodisneyresort.jp/tds/monthly/stop.html',
    verifiedAt: VERIFIED,
    attractions: [
      att('최우선 1', '안나와 엘사의 프로즌 저니 (판타지 스프링스)', 'アナとエルサのフローズンジャーニー', '보트를 타고 겨울왕국 명장면과 음악을 체험하는 최고 인기 어트랙션. DPA 미구매 계획이므로 입장 직후 대기시간과 운영 방식을 앱에서 첫 번째로 확인하세요.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg/960px-Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg', 'Fred Cherrygarden', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg'),
      att('최우선 2', '소어링: 판타스틱 플라이트 (메디테러니언 하버)', 'ソアリン：ファンタスティック・フライト', '대형 돔 스크린과 바람·향기 효과로 전 세계 명소 상공을 비행하는 시뮬레이터. 입구에서 가까워 오픈 직후 또는 늦은 오후 대기시간 변화를 체크하세요.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Soaring_-_Fantastic_Flight%2C_Tokyo_DisneySea_%2853427552464%29.jpg/960px-Soaring_-_Fantastic_Flight%2C_Tokyo_DisneySea_%2853427552464%29.jpg', 'Jeremy Thompson', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Soaring_-_Fantastic_Flight,_Tokyo_DisneySea_(53427552464).jpg'),
      att('3순위', '인디아나 존스 어드벤처: 크리스탈 해골의 마궁', 'インディ・ジョーンズ・アドベンチャー', '로스트 리버 델타의 고속 다크라이드(판타지 스프링스 바로 옆 구역). 무료 40주년 프라이어리티 패스 대상 여부를 입장 직후 확인해 묶어서 동선을 짜면 효율적입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Tokyo_Disney_Sea.jpg/960px-Tokyo_Disney_Sea.jpg', 'CasinoKat', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Disney_Sea.jpg'),
      att('4순위', '타워 오브 테러 (아메리칸 워터프론트)', 'タワー・オブ・テラー', '저주받은 호텔 하이라이트 타워에서 수직 급강하하는 스릴 어트랙션. 출구 방면(아메리칸 워터프론트)이라 오후 후반 동선에 배치하면 퇴장이 수월합니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Laika_ac_Tokyo_DisneySea_%287861687034%29.jpg/960px-Laika_ac_Tokyo_DisneySea_%287861687034%29.jpg', 'Laika ac', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Laika_ac_Tokyo_DisneySea_(7861687034).jpg'),
      att('포토·주의', '프로메테우스 화산 (센터 오브 디 어스 휴장)', 'プロメテウス火山 / ミステリアスアイランド', '디즈니씨 중앙 랜드마크 포토스팟. 내부 어트랙션인 센터 오브 디 어스는 2027.01.08–03.08 정기 점검 휴장이므로 외부 사진 위주로 감상합니다.', 'https://upload.wikimedia.org/wikipedia/commons/1/16/Mount_Prometheus.jpg', 'Chuck from San Francisco, CA', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Mount_Prometheus.jpg')
    ],
    photos: [
      cc('p-d3-06-1', 'attraction', 'https://upload.wikimedia.org/wikipedia/commons/1/16/Mount_Prometheus.jpg', '도쿄 디즈니씨 프로메테우스 화산 전경', 'Chuck from San Francisco, CA', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Mount_Prometheus.jpg', true),
      cc('p-d3-06-2', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg/960px-Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg', '판타지 스프링스 안나와 엘사의 프로즌 저니 내부 대기 공간', 'Fred Cherrygarden', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Anna_and_Elsa%E2%80%99s_Frozen_Journey_-_Queue.jpg'),
      cc('p-d3-06-3', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Soaring_-_Fantastic_Flight%2C_Tokyo_DisneySea_%2853427552464%29.jpg/960px-Soaring_-_Fantastic_Flight%2C_Tokyo_DisneySea_%2853427552464%29.jpg', '소어링: 판타스틱 플라이트 외관', 'Jeremy Thompson', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Soaring_-_Fantastic_Flight,_Tokyo_DisneySea_(53427552464).jpg'),
      cc('p-d3-06-4', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Laika_ac_Tokyo_DisneySea_%287861687034%29.jpg/960px-Laika_ac_Tokyo_DisneySea_%287861687034%29.jpg', '아메리칸 워터프론트 타워 오브 테러', 'Laika ac', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Laika_ac_Tokyo_DisneySea_(7861687034).jpg'),
      cc('p-d3-06-5', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Tokyo_DisneySea_American_Waterfront_View_201306.jpg/960px-Tokyo_DisneySea_American_Waterfront_View_201306.jpg', '도쿄 디즈니씨 아메리칸 워터프론트 항구 풍경', 'Wing1990hk', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_American_Waterfront_View_201306.jpg')
    ]
  },
  'd3-07': {
    kind: 'transport',
    fromStation: '도쿄 디즈니씨 스테이션 → JR 마이하마역 (JE07)',
    toStation: '도쿄메트로 도요스역 (豊洲駅 · Y22)',
    exitInfo: '도요스역 4번 출구 (후카가와 이치반테이까지 도보 약 1~2분)',
    boardingSpot: '디즈니씨 스테이션 모노레일(1정거장: 리조트 게이트웨이 하차) → 마이하마역 JR 게이요선 2번 홈(도쿄 방면)',
    line: '디즈니 리조트라인 → JR 게이요선 → 도쿄메트로 유라쿠초선',
    transfer: '1) 디즈니씨→리조트 게이트웨이(모노레일, 베이사이드 반대 단방향 주의·3정거장이 아닌 리조트 게이트웨이 1정거장!) → 2) 마이하마역→신키바역(新木場, JR 게이요선 2정거장 6분) → 3) 신키바역 유라쿠초선 환승→도요스역(2정거장 5분)',
    passInfo: '유라쿠초선(신키바→도요스) 구간만 새 지하철 24시간권 적용 가능하나, 이날은 메트로 탑승이 적어 전 구간 Suica/PASMO 결제가 유리(2번째 24시간권은 아끼거나 필요 시 개시)',
    price: '모노레일 300엔 + JR 199엔 + 유라쿠초선 178엔 (합계 677엔 · 유효 24시간권 적용 시 유라쿠초선 178엔 차감 → 현장 499엔)',
    caution: '디즈니 리조트라인은 시계 반대 단방향 순환이라 디즈니씨 스테이션에서 리조트 게이트웨이 스테이션은 바로 다음 역(약 2~3분)입니다!',
    sourceLabel: '도쿄메트로 도요스역 출구 · 환승 안내',
    sourceUrl: 'https://www.tokyometro.jp/station/toyosu/index.html',
    verifiedAt: VERIFIED
  },
  'd3-08': {
    kind: 'food',
    summary: '도요스역 4번 출구 도보 1분(고토구 도요스 4-2-7)에 위치한 노포 정육점 직영 한 마리 매입 와규 야키니쿠 전문점입니다.',
    signature: '엄선 와규 7단 모둠(厳選七段盛り合わせ), 와규 특상 갈비, 키와미 탄시오(우설), 명물 갈비국밥',
    recommended: '엄선 와규 7단 모둠 600g (계단식 나무 단에 부위별 라벨과 함께 제공되는 대표 시그니처)',
    price: '7단 모둠 약 6,980엔 전후 / 2인 식사·음료 합계 약 9,000~12,000엔대',
    hours: '평일 런치 11:00–14:00 (L.O. 13:30), 디너 17:00–23:00 (L.O. 22:30) / 주말·공휴일 16:00–22:30',
    orderMethod: '18:30 예약 확인 후 테이블 착석 주문. 고기 부위별 추천 굽기와 소스(소금·타레·계란 노른자 야키스키 등)에 맞춰 구워 먹습니다.',
    caution: '도요스역 4번 출구로 나와 직진 1분 거리입니다. 21:00 도요스 만요클럽 입장을 위해 20:25경 계산을 마무리하세요.',
    sourceLabel: '후카가와 이치반테이 공식 메뉴 페이지',
    sourceUrl: 'https://ichibantei.com/mori/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: '厳選七段盛り合わせ', ko: '정육점 엄선 와규·희소부위 7단 계단 모둠 (야키스키 상갈비 포함 등)', price: '약 ¥6,980 전후', rec: true },
      { jp: '極みタン塩', ko: '두툼하게 썬 특선 우설 소금구이', price: '약 ¥1,980', rec: true },
      { jp: '和牛特上カルビ', ko: '마블링 와규 특상 갈비 단품', price: '약 ¥1,380~1,680', rec: false },
      { jp: '名物 カルビクッパ', ko: '식사 마무리용 명물 매콤 갈비국밥', price: '¥880', rec: true },
      { jp: 'ライス / キムチ盛合せ', ko: '공기밥 / 김치 모둠', price: '약 ¥300~680', rec: false }
    ]
  },
  'd3-09': {
    kind: 'transport',
    fromStation: '유리카모메 도요스역 (U16)',
    toStation: '유리카모메 시조마에역 (市場前駅 · U14)',
    exitInfo: '시조마에역 개찰구(2층) → 2A 보행자 데크(페데스트리안 데크) 직결 → 도요스 센캬쿠반라이·만요클럽 2층 입구',
    boardingSpot: '유리카모메 도요스역 지상 고가 승강장 (전 열차 신바시 방면 시발역)',
    line: '신교통 유리카모메',
    transfer: '직통 2정거장 (약 3~4분 소요). 개찰구를 나와 우측 연결 데크만 따라가면 신호등 없이 도보 4분 직결',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 결제',
    price: '편도 성인 IC 189엔 / 승차권 190엔',
    caution: '이치반테이 앞 유라쿠초선 지하 출구 옆 에스컬레이터/엘리베이터로 지상 고가 유리카모메 도요스역에 바로 올라갈 수 있습니다.',
    sourceLabel: '유리카모메 시조마에역 공식 안내',
    sourceUrl: 'https://www.yurikamome.co.jp/station-timetable/u-14.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d3-09-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Shij%C5%8D-mae_Station_2019a.jpg/960px-Shij%C5%8D-mae_Station_2019a.jpg', '유리카모메 시조마에역 역사 및 연결 보행 데크', '江戸村のとくぞう', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Shij%C5%8D-mae_Station_2019a.jpg', true)
    ]
  },
  'd3-10': {
    kind: 'attraction',
    summary: '도요스 센캬쿠반라이 온천동에 위치한 대형 온천 휴양 시설로, 하코네·유가와라 명탕 원수를 매일 탱크로리로 직송합니다.',
    highlights: '6층 노천탕·대욕장·사우나, 10층 입관객 전용 360도 전망 족욕 정원(도쿄만·레인보우 브리지 야경), 릴랙스룸',
    routeOrder: '1) 7층 프론트 바우처 체크인 & 유카타 선택 → 2) 6층 대욕장·노천탕 온천욕(디즈니씨 피로 회복) → 3) 유카타 착용 후 10층 전망 족욕 정원 야경 감상 → 4) 음료 포함권 사용 & 22:55 정산 퇴관',
    duration: '약 2시간 (21:00–23:00)',
    price: '마루토쿠 세트 성인 3,850엔 + 입욕세 150엔 현지 별도 (유카타·타월 모두 포함, 음료 포함 이용권 구매 완료)',
    caution: '사전 구매 이용권이 있어도 성인 1인당 입욕세(入湯税) 150엔은 퇴관 정산 시 별도 부과되는 경우가 일반적이니 확인하세요. 문신(타투)이 있는 경우 규정에 따른 커버 스티커 부착 조건이 있습니다.',
    sourceLabel: '도쿄 도요스 만요클럽 공식 사이트',
    sourceUrl: 'https://tokyo-toyosu.manyo.co.jp/',
    verifiedAt: VERIFIED,
    attractions: [
      att('1코스', '하코네·유가와라 원수 노천탕 & 대욕장 (6F)', '大浴場・露天風呂', '도쿄만을 바라보는 개방적인 노천탕과 네유(누워서 즐기는 탕), 사우나 시설. 샴푸·어메니티·수건이 모두 비치되어 빈손 이용 가능합니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg/960px-Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg', 'Souka Kinmei', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg'),
      att('2코스', '전망 족욕 정원 (10F 최상층)', '展望足湯庭園', '만요클럽 입관객 전용 루프탑 360도 파노라마 족욕탕(8층 무료 족욕탕보다 더 높고 한적함). 레인보우 브리지 야경 포토스팟입니다.'),
      att('참고', '도요스 센캬쿠반라이 에도 거리 (2F)', '豊洲 千客万来（江戸前市場）', '온천동과 연결된 에도 시대 풍 상점가(상점 대부분은 18~22시 마감이나 야간 조명 산책로가 아름답습니다).', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Toyosu_Senkyaku_Banrai_2F_2024.JPG/960px-Toyosu_Senkyaku_Banrai_2F_2024.JPG', 'Fotointheworld', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Senkyaku_Banrai_2F_2024.JPG')
    ],
    photos: [
      cc('p-d3-10-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg/960px-Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg', '도요스 센캬쿠반라이와 도쿄 도요스 만요클럽 온천동 전경', 'Souka Kinmei', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Gururi_Park%E3%83%BB%E8%B1%8A%E6%B4%B2%E5%8D%83%E5%AE%A2%E4%B8%87%E6%9D%A5.jpg', true),
      cc('p-d3-10-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Toyosu_Senkyaku_Banrai_2F_2024.JPG/960px-Toyosu_Senkyaku_Banrai_2F_2024.JPG', '만요클럽과 연결된 도요스 센캬쿠반라이 2층 거리', 'Fotointheworld', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Senkyaku_Banrai_2F_2024.JPG')
    ]
  },
  'd3-11': {
    kind: 'transport',
    fromStation: '유리카모메 시조마에역 (U14)',
    toStation: '이리야역 (H19) 또는 JR 우구이스다니역 (JY06)',
    exitInfo: '이리야역 3·4번 출구 또는 JR 우구이스다니역 북쪽 출구(北口 · 숙소까지 도보 7~8분)',
    boardingSpot: '시조마에역 1번 홈(도요스 방면 · 4분) 또는 2번 홈(신바시 방면 · 27분)',
    line: '경로 A: 유리카모메(도요스) → 유라쿠초선(유라쿠초) → JR 야마노테선(우구이스다니) / 경로 B: 유리카모메(도요스) → 유라쿠초선 → 히비야선(이리야)',
    transfer: '23:00 출발 추천 경로: 시조마에→도요스(유리카모메 4분) → 유라쿠초선 긴자잇초메/쓰키시마 환승 또는 유라쿠초역→JR 우구이스다니역(총 약 40~45분)',
    passInfo: '유리카모메·JR 미적용 ❌ · Suica/PASMO IC카드 결제 권장',
    price: '유리카모메 189엔 + 메트로 209엔 (경로 B 합계 398엔 · 유효 24시간권 적용 시 메트로 209엔 차감 → 현장 189엔 / JR 경로 A 약 550~610엔)',
    caution: '23:25 이후에는 환승 노선 막차가 빠르게 끊기므로 반드시 23:05 전후 시조마에역 개찰구를 통과하세요.',
    sourceLabel: '유리카모메 시조마에역 막차·시간표 공식',
    sourceUrl: 'https://www.yurikamome.co.jp/station-timetable/u-14.html',
    verifiedAt: VERIFIED
  },
  'd4-01': {
    kind: 'hotel',
    summary: '3박 4일 숙박을 마무리하는 란도르 레지던스 도쿄 그랜드 퇴실 일정입니다.',
    checkIn: '15:00 (1일차 체크인 완료)',
    checkOut: '10:00까지 (일정상 09:00 조기 체크아웃)',
    facilities: '비대면 체크아웃 (객실 내 태블릿 또는 안내 메일의 체크아웃 절차 확인)',
    caution: '냉장고 내 음식물, 침대 주변 충전기, 여권, 면세 영수증·밀봉 봉투, 스카이라이너 귀국편 바우처를 최종 점검하세요.',
    sourceLabel: '란도르 레지던스 도쿄 그랜드 공식',
    sourceUrl: 'https://www.randor.asia/tokyo-grand',
    verifiedAt: VERIFIED
  },
  'd4-02': {
    kind: 'transport',
    fromStation: '숙소 (히가시닛포리 4-35-14)',
    toStation: '닛포리역 동쪽 출구 / 북개찰구 코인로커 (日暮里駅)',
    exitInfo: '닛포리역 동쪽 출구(東口) 에스컬레이터/엘리베이터 → 2층 북개찰구(北改札口) 주변 코인로커',
    boardingSpot: '보관 완료 후 이치요시 소바까지 동쪽 출구에서 도보 약 3~4분',
    line: '도보 이동 + 역 코인로커 수하물 보관',
    transfer: '16:25 게이세이 스카이라이너 탑승 시 바로 꺼낼 수 있도록 게이세이선 북개찰구 인근 개찰구 밖 대형 코인로커 이용',
    passInfo: '코인로커 Suica/PASMO IC 결제기 우선 이용 (현금 전용 로커 대비 100엔 동전 보유)',
    price: '대형 코인로커 1회 약 700~900엔',
    caution: '로커 번호와 주변 표지판 사진을 반드시 찍어 두세요(닛포리역 로커 구역이 여러 곳이라 16:10 회수 시 헷갈리기 쉽습니다).',
    sourceLabel: 'JR 동일본 닛포리역 구내도(코인로커 위치)',
    sourceUrl: 'https://www.jreast.co.jp/estation/stations/1184.html',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d4-02-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg/960px-Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg', '닛포리역 동쪽 출구 외관', 'Eugene Ormandy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Nippori_Station,_Tokyo_(2023-04-18)_2.jpg', true)
    ]
  },
  'd4-03': {
    kind: 'food',
    summary: '닛포리역 동쪽 출구 도보 약 3분 거리에 위치한 24시간 영업 도쿄 최고 인기 타치구이(서서 먹는) 소바 명소입니다.',
    signature: '점보 게소텐(대형 오징어 다리 튀김), 후토소바(굵은 시골풍 특주 메밀면), 카케소바, 베니쇼가텐(생강 튀김)',
    recommended: '소바 보통(또는 후토소바 보통) + 점보 게소텐(260엔) + 베니쇼가텐 반쪽(70엔) 조합!',
    price: '1인 약 550~730엔 (가성비 최고 아침 식사)',
    hours: '24시간 영업 (연중무휴)',
    orderMethod: '자판기가 아닌 대면 카운터 주문 방식: 줄 서서 진열장 앞 직원에게 ① 온/냉(냉소바 +30엔) · 면 종류(일반 소바/굵은 후토소바/우동) · 양(소/보통/대)을 말하고 ② 올릴 튀김(점보 게소텐 등, 붉은 스티커 메뉴는 하프 가능)을 지목한 뒤 바로 현금 계산합니다.',
    caution: '현금(동전·1,000엔권)만 받으므로 고액권 대신 잔돈을 미리 준비하세요. 스탠딩 카운터라 회전이 매우 빠릅니다.',
    sourceLabel: '이치요시 소바 공식 메뉴 · 가격표',
    sourceUrl: 'http://ichiyoshisoba.com/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'かけそば / うどん（並）', ko: '기본 온소바 / 우동 (보통 · 소 사이즈는 ¥210)', price: '¥350 (소 ¥210 / 대 ¥460)', rec: true },
      { jp: '名物！太蕎麦（並）', ko: '쫄깃하고 굵은 특주 메밀면 후토소바 (보통 · 냉면 변경 +¥30)', price: '¥400 (소 ¥240 / 대 ¥630)', rec: true },
      { jp: 'ジャンボゲソ天', ko: '그릇을 덮는 명물 점보 오징어 다리 튀김 토핑', price: '¥260', rec: true },
      { jp: 'ゲソ天', ko: '일반 사이즈 오징어 다리 튀김 토핑', price: '¥200', rec: false },
      { jp: '紅ショウガ天（普通 / 半分）', ko: '붉은 초생강 튀김 (기본 / 반쪽 하프 주문 가능)', price: '¥130 / 반쪽 ¥70', rec: true },
      { jp: '五目かきあげ（普通 / 半分）', ko: '5종 야채 모둠 카키아게 튀김 (기본 / 반쪽)', price: '¥180 / 반쪽 ¥100', rec: false }
    ]
  },
  'd4-04': {
    kind: 'attraction',
    summary: '닛포리역에서 JR로 4정거장(약 8분) 거리인 도쿄 대표 전자제품·애니메이션·피규어·레트로 게임 상점가입니다.',
    highlights: '아키하바라 라디오회관(10:00 오픈), 요도바시 Akiba(09:30 오픈), 주오도리 거리 상점가',
    routeOrder: '1) 닛포리역 JR 탑승(IC 199엔) → 아키하바라역 전기상가 남쪽 출구 하차 → 2) 역 바로 앞 라디오회관(10:00 정각 오픈, 피규어·굿즈 1~10층) → 3) 주오도리를 따라 북쪽(스에히로초역 방면)으로 걸으며 구경 → 4) 11:55 미노킨 간다 본점 도착',
    duration: '약 2시간 (10:00–12:00)',
    price: '거리 관람 무료 (JR 닛포리→아키하바라 IC 199엔 별도)',
    caution: '애니메이트·만다라케·일부 레트로 게임숍은 11:00~12:00 오픈이므로 10:00에는 일찍 여는 라디오회관(10:00)이나 요도바시 Akiba(09:30)부터 들어가면 시간을 아낄 수 있습니다.',
    sourceLabel: '아키하바라 라디오회관 공식 사이트',
    sourceUrl: 'https://www.akihabara-radiokaikan.co.jp/',
    verifiedAt: VERIFIED,
    attractions: [
      att('10:00 첫 코스', '아키하바라 라디오회관', '秋葉原ラジオ会館 (10:00–20:00)', '전기상가 남쪽 출구 바로 앞 10층 규모 서브컬처 백화점(아미아미·K-BOOKS·카이요도·기념품 숍 입점). 10시에 문을 열어 오전 첫 코스로 최적입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/2nd_generation_Akihabara_Radio_Kaikan.JPG/960px-2nd_generation_Akihabara_Radio_Kaikan.JPG', 'Tokumeigakarinoaoshima', 'CC0', 'https://commons.wikimedia.org/wiki/File:2nd_generation_Akihabara_Radio_Kaikan.JPG'),
      att('09:30~ 상시', '요도바시 카메라 멀티미디어 Akiba', 'ヨドバシカメラ マルチメディアAkiba (09:30–22:00)', '카메라·가전·게임·완구·가챠 코너가 총집합한 초대형 매장(중앙 개찰구 측).', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Yodobashi-Akiba-01.jpg/960px-Yodobashi-Akiba-01.jpg', 'Rs1421', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Yodobashi-Akiba-01.jpg'),
      att('11:00~ 북상 동선', '아키하바라 주오도리 상점가', '秋葉原 中央通り', '전기상가 메인 대로. 북쪽으로 쭉 걸어 올라가면 점심 식당인 미노킨 간다 본점(스에히로초역 바로 옆)과 자연스럽게 이어집니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Akihabara_Electric_Town_9999_25.jpg/960px-Akihabara_Electric_Town_9999_25.jpg', 'Hyppolyte de Saint-Rambert', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Akihabara_Electric_Town_9999_25.jpg')
    ],
    photos: [
      cc('p-d4-04-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Akihabara_Electric_Town_9999_25.jpg/960px-Akihabara_Electric_Town_9999_25.jpg', '아키하바라 전기상가 주오도리 전경', 'Hyppolyte de Saint-Rambert', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Akihabara_Electric_Town_9999_25.jpg', true),
      cc('p-d4-04-2', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/2nd_generation_Akihabara_Radio_Kaikan.JPG/960px-2nd_generation_Akihabara_Radio_Kaikan.JPG', '아키하바라 라디오회관 외관 (전기상가 남쪽 출구 앞)', 'Tokumeigakarinoaoshima', 'CC0', 'https://commons.wikimedia.org/wiki/File:2nd_generation_Akihabara_Radio_Kaikan.JPG'),
      cc('p-d4-04-3', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Yodobashi-Akiba-01.jpg/960px-Yodobashi-Akiba-01.jpg', '요도바시 카메라 멀티미디어 Akiba', 'Rs1421', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Yodobashi-Akiba-01.jpg')
    ]
  },
  'd4-05': {
    kind: 'food',
    summary: '주오도리 북단 스에히로초역 4번 출구 도보 1분(소토칸다 6-14-3 VORT 스에히로초 II 1F)에 위치한 비장탄 직화 히츠마부시 전문점입니다.',
    signature: '히츠마부시(나미/조), 수량 한정 간(키모) 히츠마부시, 우나동, 다시마키 타마고',
    recommended: '히츠마부시(나미 또는 조) — 찌지 않고 비장탄에 직화로 구워 껍질이 바삭한 미노 지야키(地焼き) 방식',
    price: '히츠마부시(나미) 약 3,950~5,550엔대 / 우나동 약 3,750엔~',
    hours: '런치 11:00–15:00 (L.O. 14:30) / 디너 17:00–21:00 (L.O. 20:30)',
    orderMethod: '타베로그 등에서 사전 런치 예약 가능(예약 미확인 상태이므로 출발 전 확정 권장). 히츠마부시는 ① 그대로 ② 파·와사비·김 약미 추가 ③ 육수(오차즈케) ④ 가장 좋았던 방식 순으로 4등분해 즐깁니다.',
    caution: '주문 후 숯불 직화 조리에 약 15~25분 소요될 수 있으므로 12:00 정시에 입장하세요.',
    sourceLabel: '미노킨 간다 본점 타베로그 공식 매장 페이지',
    sourceUrl: 'https://tabelog.com/tokyo/A1311/A131101/13277621/',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'ひつまぶし（並）', ko: '비장탄 직화 장어 히츠마부시 기본 (맑은국·절임·약미·육수 포함)', price: '약 ¥4,350~5,550 (시기별 상이)', rec: true },
      { jp: 'ひつまぶし（上）', ko: '장어 1마리 분량 히츠마부시 상(上)', price: '시세·사이즈별 상이', rec: true },
      { jp: '肝入りひつまぶし（上・数量限定）', ko: '수량 한정 장어 간 구이 토핑 히츠마부시', price: '수량 한정 · 매장 확인', rec: false },
      { jp: 'うな丼（並）', ko: '비장탄 직화 장어 덮밥 (우나동)', price: '약 ¥3,750~', rec: false },
      { jp: 'だし巻きたまご（ハーフ / 1本）', ko: '육수 가득 일본식 계란말이 (하프 / 1개)', price: '사이드 단품', rec: false }
    ],
    photos: [
      cc('p-d4-05-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Suehirocho-Station-Exit4.jpg/960px-Suehirocho-Station-Exit4.jpg', '미노킨 간다 본점 도보 1분 거리의 긴자선 스에히로초역 4번 출입구', 'Kansai-good', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Suehirocho-Station-Exit4.jpg', true)
    ]
  },
  'd4-06': {
    kind: 'transport',
    fromStation: '미노킨 간다 본점 (스에히로초역 사거리 북측)',
    toStation: '에그베이비 카페 (JR 오카치마치역 남쪽 출구 고가 아래)',
    exitInfo: 'JR 오카치마치역 남쪽 출구(南口) 도보 1분 (우에노 5-10-9 JR 고가 아래)',
    boardingSpot: '주오도리 북상 → 우에노히로코지 사거리 우회전 → JR 고가 선로 아래 카페 입구',
    line: '도보 이동 (약 7~9분, 약 550m)',
    transfer: '지하철 탑승 없이 평지 도보 이동이 가장 빠릅니다. 14:00 푸딩 판매 시작 전 대기 줄에 합류합니다.',
    passInfo: '해당 없음 (도보)',
    price: '무료',
    caution: '에그베이비 푸딩은 14:00 판매 개시 한정 메뉴라 13:35~13:45경 미리 도착해 좌석·주문 순서를 잡는 동선입니다.',
    sourceLabel: 'egg baby cafe 공식 위치 안내',
    sourceUrl: 'https://www.eocc.jp/general-6',
    verifiedAt: VERIFIED
  },
  'd4-07': {
    kind: 'food',
    summary: 'JR 오카치마치역 남쪽 출구 고가 아래(우에노 5-10-9)에 자리한 브루클린 감성의 달걀 디저트·샌드위치 전문 카페입니다.',
    signature: '에그베이비 푸딩(사각형 클래식 단단한 푸딩), 에그베이비 샌드 with 프렌치프라이, 에그 토스트',
    recommended: '에그베이비 푸딩 (550엔) + 아메리카노/카페라떼',
    price: '푸딩 550엔 / 음료 세트 시 1인 약 1,000~1,400엔',
    hours: '10:00–22:00 (부정기 휴무 / 에그베이비 푸딩은 매일 14:00부터 한정 수량 제공)',
    orderMethod: '직원 안내 또는 좌석 확보 후 1층 카운터에서 주문·결제합니다.',
    caution: '14:00 푸딩 제공 직후 주문이 몰릴 수 있으므로 14:25 도쿄역 이동 시각을 지켜 빠르게 주문하세요.',
    sourceLabel: 'egg baby cafe 공식 홈페이지',
    sourceUrl: 'https://www.eocc.jp/general-6',
    verifiedAt: VERIFIED,
    menus: [
      { jp: 'egg baby pudding（エッグベイビープリン）', ko: '14:00 한정 판매 시그니처 사각 클래식 푸딩 (생크림·쌉싸름한 카라멜)', price: '¥550', rec: true },
      { jp: 'エッグベイビーサンド with フレンチフライ', ko: '반숙 달걀 듬뿍 샌드위치 & 감자튀김 플레이트', price: '약 ¥990~1,100', rec: false },
      { jp: 'ブレンドコーヒー / アメリカーノ', ko: '블렌드 커피 / 아메리카노 (HOT / ICE)', price: '약 ¥450~550', rec: true },
      { jp: 'カフェラテ', ko: '카페라떼 (HOT / ICE)', price: '약 ¥520~600', rec: false }
    ],
    photos: [
      cc('p-d4-07-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/D51_steam_whistle%2C_2k540_AKI-OKA_ARTISAN_%282013-11-02_03.18_by_%E3%81%B2%E3%81%A7%E3%82%8F%E3%81%8F_%40Photozou_190913753%29.jpg/960px-D51_steam_whistle%2C_2k540_AKI-OKA_ARTISAN_%282013-11-02_03.18_by_%E3%81%B2%E3%81%A7%E3%82%8F%E3%81%8F_%40Photozou_190913753%29.jpg', 'JR 오카치마치역 남측 고가 아래 아케이드 구역(2k540 · 매장 인접)', 'ひでわく', 'CC BY 2.1 jp', 'https://commons.wikimedia.org/wiki/File:D51_steam_whistle,_2k540_AKI-OKA_ARTISAN_(2013-11-02_03.18_by_%E3%81%B2%E3%81%A7%E3%82%8F%E3%81%8F_@Photozou_190913753).jpg', true)
    ]
  },
  'd4-08': {
    kind: 'transport',
    fromStation: 'JR 오카치마치역 (御徒町駅 · JY04 / JK29)',
    toStation: 'JR 도쿄역 (東京駅 · JY01 / JK26)',
    exitInfo: '도쿄역 야에스 지하 중앙 개찰구(八重洲地下中央口 · B1F) → 개찰구 바로 앞 도쿄 캐릭터 스트리트 직결',
    boardingSpot: 'JR 오카치마치역 남쪽 개찰구 입장 → 1·2번 홈(아키하바라·도쿄·시나가와 방면)',
    line: 'JR 야마노테선 또는 게이힌토호쿠선',
    transfer: '직통 3정거장 (약 6분 소요). 하차 후 마루노우치(서쪽)가 아닌 "야에스(八重洲 · 동쪽) 지하 중앙 개찰구" 표지판을 따라 지하 1층으로 내려가 개찰구를 나가세요!',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 결제',
    price: 'JR IC 155엔 / 승차권 160엔 (2026년 3월 개정 3km 구간 기준)',
    caution: '도쿄역에서 마루노우치 쪽으로 잘못 나가면 우회 도보 10분 이상 걸리므로 반드시 "八重洲地下中央口 (Yaesu Underground Central Exit)"를 확인하세요.',
    sourceLabel: '도쿄역 이치방가이 공식 오시는 길 안내',
    sourceUrl: 'https://www.tokyoeki-1bangai.co.jp/access/',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d4-08-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Tokyo_Station-5.jpg/960px-Tokyo_Station-5.jpg', 'JR 도쿄역 외관', '江戸村のとくぞう', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Station-5.jpg', true)
    ]
  },
  'd4-09': {
    kind: 'attraction',
    summary: '도쿄역 야에스 지하 중앙 개찰구 바로 밖(도쿄역 이치방가이 B1F 북측 통로)에 약 30여 개 공식 캐릭터 숍이 밀집한 거리입니다.',
    highlights: '치이카와 랜드, 포켓몬 스토어 도쿄역점(역장 피카츄 한정), 지브리 동구리 공화국, 점프 숍, 리락쿠마·산리오·모후산드',
    routeOrder: '야에스 지하 중앙 개찰구 출구 → 원하는 1~2개 핵심 매장(포켓몬 스토어 · 지브리 · 치이카와 등) 집중 쇼핑 → 15:30 정각 JR 야에스 개찰구 재입장',
    duration: '약 40분 (14:50–15:30)',
    price: '입장 무료 (개찰구 밖 지하상가)',
    caution: '체류 시간이 40분이고 일부 인기 매장(치이카와 랜드 등)은 혼잡 시 입장 정리권을 운영하므로 원하는 매장을 먼저 직행하고 15:30에는 반드시 닛포리로 출발하세요.',
    sourceLabel: '도쿄역 이치방가이 도쿄 캐릭터 스트리트 공식',
    sourceUrl: 'https://www.tokyoeki-1bangai.co.jp/shop/detail/?cd=000012',
    verifiedAt: VERIFIED,
    attractions: [
      att('인기 1', '포켓몬 스토어 도쿄역점', 'ポケモンストア 東京駅店', '도쿄역 한정 "역장 피카츄" 인형·마스코트 등 여행 기념품을 빠르게 고르기 좋은 공식 미니 스토어입니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg/960px-Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg', 'Dr.yellow', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg'),
      att('인기 2', '치이카와 랜드 / 모후산드 / 리락쿠마', 'ちいかわらんど TOKYO Station ほか', '캐릭터 스트리트 내에서도 대기열이 가장 잦은 핵심 굿즈 라인입니다.'),
      att('인기 3', '지브리 동구리 공화국 & 점프 숍', 'どんぐり共和国 / JUMP SHOP', '스튜디오 지브리 공식 소품과 주간 소년점프 공식 굿즈를 한 통로에서 함께 둘러볼 수 있습니다.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Tokyo_Character_Street_%285282387073%29.jpg/960px-Tokyo_Character_Street_%285282387073%29.jpg', 'DozoDomo', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Character_Street_(5282387073).jpg')
    ],
    photos: [
      cc('p-d4-09-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg/960px-Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg', '도쿄역 이치방가이 도쿄 캐릭터 스트리트', 'Dr.yellow', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg', true),
      cc('p-d4-09-2', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Tokyo_Character_Street_%285282387073%29.jpg/960px-Tokyo_Character_Street_%285282387073%29.jpg', '도쿄 캐릭터 스트리트 지하 통로 매장들', 'DozoDomo', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Character_Street_(5282387073).jpg')
    ]
  },
  'd4-10': {
    kind: 'transport',
    fromStation: 'JR 도쿄역 (JY01 / JK26)',
    toStation: 'JR 닛포리역 (JY07 / JK32)',
    exitInfo: '닛포리역 북개찰구(北改札口) 퇴장 → 아침에 보관한 코인로커 캐리어 회수 → 바로 옆 게이세이선 개찰구 이동',
    boardingSpot: '도쿄역 3·4번 홈 (게이힌토호쿠선·야마노테선 우에노·오미야 방면)',
    line: 'JR 야마노테선 / 게이힌토호쿠선',
    transfer: '직통 약 11~12분 소요 (게이힌토호쿠선 쾌속은 일부 역 통과하나 우에노·닛포리 정차 여부 전광판 확인, 야마노테선은 전 열차 정차)',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · Suica/PASMO IC카드 결제',
    price: 'JR IC 199엔 / 승차권 200엔 (2026년 3월 개정 운임)',
    caution: '개찰구 밖 코인로커에 짐을 맡겼으므로 JR 연락 개찰구(게이세이 직결)로 바로 들어가지 말고 반드시 일반 북개찰구로 나와 짐부터 찾으세요!',
    sourceLabel: 'JR 동일본 닛포리역 구내도',
    sourceUrl: 'https://www.jreast.co.jp/estation/stations/1184.html',
    verifiedAt: VERIFIED
  },
  'd4-11': {
    kind: 'transport',
    fromStation: '게이세이 닛포리역 (KS02)',
    toStation: '나리타공항역 (成田空港駅 · KS42 · 제1터미널 직결)',
    exitInfo: '종점 나리타공항역(成田空港駅) 하차 → 제1터미널 B1F 개찰구 퇴장 (앞 역인 공항 제2빌딩역 하차 금지!)',
    boardingSpot: '게이세이 닛포리역 스카이라이너 전용 개찰구 통과 → 1층 스카이라이너 전용 승강장 (전석 지정석)',
    line: '게이세이 스카이라이너 67호 (16:25 출발 → 17:04 도착 목표)',
    transfer: '직통 약 39분 소요. 탑승 전 게이세이 북개찰구 매표기/카운터에서 귀국편 바우처를 16:25(67호) 지정석 티켓으로 발권하세요.',
    passInfo: '도쿄 지하철 24시간권 미적용 ❌ · 스카이라이너 지정석 특급권 + 승차권 필수',
    price: '편도 성인 IC 2,567엔 / 승차권 2,580엔 (왕복권 보유 시 추가 결제 없음)',
    caution: '귀국편 에어부산은 제1터미널(T1) 출발입니다. 1일차에 탔던 "공항 제2빌딩역"에서 내리지 말고 반드시 종점 "나리타공항역"에서 내리세요!',
    sourceLabel: '게이세이 스카이라이너 공식 시각표',
    sourceUrl: 'https://www.keisei.co.jp/keisei/tetudou/skyliner/jp/traffic/skyliner_timetable.php',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d4-11-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Keisei-Nippori-STA_Home-2.jpg/960px-Keisei-Nippori-STA_Home-2.jpg', '게이세이 닛포리역 승강장', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Keisei-Nippori-STA_Home-2.jpg', true),
      cc('p-d4-11-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Keisei_AE_series_%282009%29_cabin.jpg/960px-Keisei_AE_series_%282009%29_cabin.jpg', '게이세이 스카이라이너 AE형 객실', 'PekePON', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Keisei_AE_series_(2009)_cabin.jpg')
    ]
  },
  'd4-12': {
    kind: 'transport',
    fromStation: '나리타공항역 (제1터미널 B1F)',
    toStation: '나리타국제공항 제1터미널 4층 국제선 출국장',
    exitInfo: 'B1F 중앙 개찰구 → 엘리베이터/에스컬레이터로 4층 국제선 출발 로비(남윙/북윙 전광판에서 에어부산 카운터 확인)',
    boardingSpot: '4층 에어부산 체크인 카운터 → 보안검색 · 출국심사 → 탑승 게이트',
    line: '에어부산 출국 수속 · 면세 구역',
    transfer: '수하물 위탁 전 액체류(푸딩·음료·화장품 100ml 초과분)는 캐리어에 넣고, 보조배터리는 기내 휴대 가방에 분리 보관',
    passInfo: '남은 물리 Suica 잔액은 공항 편의점·면세점에서 소진 가능',
    price: '항공권 포함',
    caution: '20:00 출발 에어부산 국제선 탑승수속 및 수하물 위탁은 출발 50분 전(19:10) 마감됩니다. 모바일 체크인을 해도 위탁 수하물이 있으면 19:10 전 카운터 접수를 완료해야 하며, 출발 2시간~2시간 30분 전(17:30–18:00) 공항 도착을 권장합니다.',
    sourceLabel: '에어부산 국제선 탑승수속 마감 안내 · 나리타공항 T1',
    sourceUrl: 'https://www.airbusan.com/content/common/service/checkIn/',
    verifiedAt: VERIFIED,
    photos: [
      cc('p-d4-12-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Narita_International_Airport%2C_Terminal_1.JPG/960px-Narita_International_Airport%2C_Terminal_1.JPG', '나리타국제공항 제1터미널 출국 로비', 'Terence Ong', 'CC BY 2.5', 'https://commons.wikimedia.org/wiki/File:Narita_International_Airport,_Terminal_1.JPG', true),
      cc('p-d4-12-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG/960px-Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG', '나리타공항 제1터미널 탑승 대기 라운지', 'JKT-c', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG')
    ]
  },
  'd4-13': {
    kind: 'transport',
    fromStation: '나리타국제공항 제1터미널 (20:00 출발)',
    toStation: '인천국제공항 제2여객터미널 (22:30 도착)',
    exitInfo: '인천공항 제2여객터미널(T2) 1층 도착장 → 지하 1층 교통센터(공항버스·공항철도) 또는 1층 택시 승강장',
    boardingSpot: '나리타 T1 지정 탑승구',
    line: '에어부산 귀국편 (BX)',
    transfer: '인천공항 T2 입국심사·수하물 수취 → 귀가 심야 리무진/공항철도 막차 또는 택시 탑승',
    passInfo: '한국 교통카드 사용',
    price: '항공권 구매 완료',
    caution: '출국 시 이용했던 제1터미널(T1)이 아닌 "인천공항 제2터미널(T2)" 도착입니다. 22:30 착륙 후 수하물을 찾으면 23시 이후가 되므로 귀가 심야버스/공항철도 막차 시각을 착륙 직후 확인하세요.',
    sourceLabel: '인천국제공항 제2여객터미널 심야 교통 안내',
    sourceUrl: 'https://www.airport.kr/ap_ko/979/subview.do',
    verifiedAt: VERIFIED
  }
};
