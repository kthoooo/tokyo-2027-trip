// Verified place details and Creative Commons / Public Domain photo references.
// Only confirmed information from official websites and Wikimedia Commons is included.
const cc = (id, kind, url, caption, author, license, page) => ({
  id, kind, url, caption,
  source: `Wikimedia Commons · ${author} (${license})`,
  sourceUrl: page,
  cover: false
});

export const BASE_DETAILS = {
  'd1-02': {
    kind: 'transport',
    fromStation: '올림픽선수촌아파트 정류장 (24745)',
    toStation: '인천국제공항 제1여객터미널',
    line: '서울공항리무진 6300번',
    transfer: '직통 (강일동 기점 → 길동·둔촌·올림픽선수촌 → 수서역 → 인천공항 T1 → T2)',
    price: '성인 17,000원 / 어린이 11,000원 (교통카드·현장·예매 동일)',
    caution: '기점 첫차 04:00 기준 정류장 도착 시각은 도로 상황에 따라 변동되므로 당일 실시간 버스 위치를 확인하세요.',
    sourceLabel: '서울공항리무진 6300번 안내',
    sourceUrl: 'https://www.seoulairbus.com/ko/bus/6300'
  },
  'd1-03': {
    kind: 'transport',
    fromStation: '인천공항 T1 출국장 (3층)',
    toStation: '탑승 게이트',
    line: '국제선 수속 (제주항공)',
    transfer: '공항버스 하차 후 3층 출국장 체크인 카운터 이동 → 보안검색 · 출국심사',
    price: '공항 이용료 항공권 포함',
    caution: '모바일 탑승권·여권·eSIM 설치 상태를 미리 확인하세요.',
    sourceLabel: '인천국제공항 공식 안내',
    sourceUrl: 'https://www.airport.kr/',
    photos: [
      { ...cc('p-d1-03-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Incheon_International_Airport_Terminal_1_Station_3.JPG/960px-Incheon_International_Airport_Terminal_1_Station_3.JPG', '인천국제공항 제1여객터미널 교통센터 구역', 'hyolee2', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Incheon_International_Airport_Terminal_1_Station_3.JPG'), cover: true }
    ]
  },
  'd1-04': {
    kind: 'transport',
    fromStation: '나리타공항 제3터미널 (T3)',
    toStation: '공항 제2빌딩역 (제2터미널 지하)',
    line: '터미널 연락 통로(도보) 또는 무료 셔틀버스',
    transfer: '입국심사 후 T3 → T2 이동: 도보 약 15~20분(약 600m, 무빙워크 있음) 또는 1층 무료 셔틀버스(약 3~6분, 5~10분 간격)',
    price: '터미널 간 셔틀버스 무료',
    caution: '짐이 많거나 비가 오면 1층 무료 연락버스를 이용하는 편이 편합니다.',
    sourceLabel: '나리타국제공항 터미널 이동 안내',
    sourceUrl: 'https://www.narita-airport.jp/ko/access/terminal/'
  },
  'd1-05': {
    kind: 'transport',
    fromStation: '공항 제2빌딩역 (成田空港第2ビル駅)',
    toStation: '게이세이 닛포리역 (日暮里駅)',
    line: '게이세이 스카이라이너 (전석 지정석)',
    transfer: '직통 (최단 약 36분 소요). 승차권 + 스카이라이너 특급권 모두 필요',
    price: '편도 IC 약 2,557~2,567엔 / 승차권 구매 2,580엔 (운임 + 특급 1,300엔, 온라인 e-ticket 할인 별도)',
    caution: '입국심사 지연 시 다음 열차로 변경하거나 현장 카운터·발권기에서 지정석 발권하세요.',
    sourceLabel: '게이세이 전철 스카이라이너 공식',
    sourceUrl: 'https://www.keisei.co.jp/keisei/tetudou/skyliner/jp/',
    photos: [
      { ...cc('p-d1-05-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Keisei_AE_series_%282009%29_cabin.jpg/960px-Keisei_AE_series_%282009%29_cabin.jpg', '게이세이 스카이라이너 AE형 객실 내부', 'PekePON', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Keisei_AE_series_(2009)_cabin.jpg'), cover: true },
      cc('p-d1-05-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Keisei-Nippori-STA_Home-2.jpg/960px-Keisei-Nippori-STA_Home-2.jpg', '게이세이 닛포리역 승강장', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Keisei-Nippori-STA_Home-2.jpg')
    ]
  },
  'd1-06': {
    kind: 'transport',
    fromStation: '닛포리역 (日暮里駅)',
    toStation: '신바시역 (新橋駅)',
    line: 'JR 야마노테선 또는 게이힌토호쿠선',
    transfer: '닛포리역 코인로커에 캐리어 보관 후 JR 개찰구 입장 → 도쿄·시나가와 방면 직통',
    price: 'JR IC 209엔 / 승차권 210엔 (2026년 3월 개정 운임 기준, 코인로커 요금 별도)',
    caution: '코인로커 위치·번호와 IC카드/영수증을 꼭 사진으로 남겨두세요.',
    sourceLabel: 'JR 동일본 운임 안내',
    sourceUrl: 'https://www.jreast.co.jp/',
    photos: [
      { ...cc('p-d1-06-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg/960px-Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg', '닛포리역 출입구 외관', 'Eugene Ormandy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Nippori_Station,_Tokyo_(2023-04-18)_2.jpg'), cover: true }
    ]
  },
  'd1-07': {
    kind: 'food',
    summary: '신바시역 인근의 진한 돈코츠 소유 지로계 라멘 전문점입니다.',
    signature: '라멘(らーめん, 기본 면 약 300g), 아지타마 라멘(味玉らーめん), 네기 라멘(ネギらーめん), 부타마시 라멘(豚増しらーめん), 츠케멘, 마제소바',
    recommended: '기본 라멘(らーめん) — 처음 방문 시 면·야채 양이 넉넉하므로 기본으로 시작하는 편이 무난합니다.',
    price: '기본 라멘 약 1,000~1,200엔대 (가격 변동 가능)',
    hours: '평일 11:00–23:00 / 주말·공휴일 11:00–15:00, 17:00–21:00 (연중무휴, 연말연시 제외)',
    orderMethod: '매장 입구 식권 자판기에서 사전 구매(현금 준비 권장). 별도 지로식 마늘 콜 없이 테이블 위 다진 마늘·특제 고춧가루(唐花)를 직접 취향껏 추가하며, 야채·기름(アブラ) 요청은 식권 제출 시 전달합니다.',
    caution: '양이 매우 많고(면 약 300g) 식사 피크 시간대에는 대기가 있을 수 있습니다. 자판기 결제 수단은 현금을 준비하세요.',
    sourceLabel: '라멘 바리오 신바시 본점 영업·메뉴 정보',
    sourceUrl: 'https://retty.me/'
  },
  'd1-08': {
    kind: 'transport',
    fromStation: '유리카모메 신바시역 (U01)',
    toStation: '오다이바카이힌코엔역 (お台場海浜公園, U06)',
    line: '신교통 유리카모메 (ゆりかもめ)',
    transfer: '직통 (레인보우 브리지 경유, 하차 후 덱스 도쿄 비치 3층 도쿄 조이폴리스 도보 약 2분)',
    price: '성인 IC 325엔 / 승차권 330엔 (1일권 820엔)',
    caution: '선두 차량에 탑승하면 레인보우 브리지와 도쿄만 전망을 감상하기 좋습니다.',
    sourceLabel: '유리카모메 공식 운임 안내',
    sourceUrl: 'https://www.yurikamome.co.jp/',
    photos: [
      { ...cc('p-d1-08-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Rainbow_Bridge%2C_Tokyo%2C_South_view_from_Odaiba_20190419_1.jpg/960px-Rainbow_Bridge%2C_Tokyo%2C_South_view_from_Odaiba_20190419_1.jpg', '오다이바 해변에서 본 레인보우 브리지', 'DXR', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Rainbow_Bridge,_Tokyo,_South_view_from_Odaiba_20190419_1.jpg'), cover: true }
    ]
  },
  'd1-09': {
    kind: 'attraction',
    summary: '오다이바 덱스 도쿄 비치(3F~5F)에 위치한 일본 최대급 실내형 디지털 테마파크입니다.',
    highlights: '하프파이프 도쿄(회전 스릴), 격음 라이브 코스터(리듬게임+코스터), 하우스 오브 더 데드 스칼렛 던(4D 슈팅), 포춘 포레스트(타로 점), 조이폴리스 탐험대',
    routeOrder: '입장 직후 대기줄이 긴 하프파이프 도쿄 · 격음 라이브 코스터 우선 탑승 → 4D 슈팅·탐험형 어트랙션 순으로 관람',
    duration: '약 3~4시간 (일정상 14:40–18:20)',
    price: '패스포트(입장+자유이용) 성인 6,000엔 / 입장권만 1,500엔 (이 일정은 패스포트 구매 완료)',
    caution: '평일 11:00–19:00(최종입장 18:15), 주말 10:00–20:00(시기별 변동, 공식 캘린더 확인). 19:00 신바시 예약을 위해 18:20 전 퇴장하세요.',
    sourceLabel: '도쿄 조이폴리스 공식 사이트',
    sourceUrl: 'https://tokyo-joypolis.com/calendar/'
  },
  'd1-10': {
    kind: 'transport',
    fromStation: '오다이바카이힌코엔역 (U06)',
    toStation: '유리카모메 신바시역 (U01)',
    line: '신교통 유리카모메 (신바시 방면)',
    transfer: '직통 약 13분 소요, 신바시역 하차 후 잇신까지 도보 약 3분',
    price: '성인 IC 325엔 / 승차권 330엔',
    caution: '19:00 잇신 예약 지각 방지를 위해 18:20에 여유 있게 출발하세요.',
    sourceLabel: '유리카모메 공식 운임 안내',
    sourceUrl: 'https://www.yurikamome.co.jp/'
  },
  'd1-11': {
    kind: 'food',
    summary: '신바시역 도보 약 3분 거리의 숯불 야키토리·와규·무한리필 개별실 이자카야입니다.',
    signature: '숯불 야키토리, 와규 하라미, 아부리 니쿠스시, 제철 사시미 코스 및 기간·요일별 타베호다이(무한리필) 코스',
    recommended: '현장 메뉴판에서 당일 주문 가능한 무한리필·코스 조건(시간, 라스트오더, 음료 포함 여부) 확인 후 선택',
    price: '코스 기준 약 3,000~5,000엔대 (요일·플랜별 상이, 단품 노미호다이 별도)',
    hours: '월~목·주말·공휴일 13:00–24:00 (요리 L.O. 23:00, 음료 L.O. 23:30 / 변동 가능)',
    orderMethod: '예약 내역 확인 후 착석. 무한리필·음료무제한 코스는 라스트오더 시각과 추가 요금(오토시·자리세 등)을 주문 전 확인하세요.',
    caution: '예약 완료(19:00–21:00). 일부 무한리필 코스는 요일 한정 조건이 있으므로 반드시 현장에서 포함 항목과 총액을 확인하세요.',
    sourceLabel: '라쿠텐 구루나비 잇신 신바시',
    sourceUrl: 'https://r.gnavi.co.jp/plan/1er08hh40000/plan-reserve/plan/plan_list/%3Ac14?sc_lid=plan_list_photo'
  },
  'd1-12': {
    kind: 'hotel',
    summary: '도쿄 아라카와구 히가시닛포리(東日暮里 4-35-14)에 위치한 아파트먼트 레지던스형 숙소입니다.',
    checkIn: '15:00부터 (결제 완료 후 이메일로 발송되는 출입 보안코드/암호로 비대면 스마트 체크인 방식)',
    checkOut: '10:00까지 (플랜에 따라 상이할 수 있으므로 예약 확정서 확인)',
    facilities: '객실 내 주방, 세탁기, 기본 가구·가전 완비 (객실 타입에 따라 다다미 거실 구비)',
    caution: 'JR 우구이스다니역 북쪽 출구 도보 약 7~8분, 닛포리역 도보 약 10~15분, 히비야선 이리야역 인근. 닛포리역 코인로커에서 캐리어를 먼저 회수하고 이동하세요. 체크인 안내 메일의 출입 코드를 오프라인에서도 볼 수 있게 저장해 두세요.',
    sourceLabel: '란도르 레지던스 도쿄 그랜드 공식',
    sourceUrl: 'https://www.randor.asia/tokyo-grand'
  },
  'd1-13': {
    kind: 'food',
    summary: 'JR 닛포리역 동쪽 출구 도보 약 3분(닛포리 야스나가 빌딩 5층)에 있는 몬테로자 계열 대형 체인 이자카야입니다.',
    signature: '사시미, 야키토리, 모츠나베, 각종 이자카야 안주 및 사와·하이볼·맥주',
    recommended: '가벼운 2차 안주(꼬치류, 가라아게 등)와 음료',
    price: '1인 약 2,000~3,500엔대 (오토시·심야 요금 별도 확인)',
    hours: '매일 16:00–익일 03:00 (요리·음료 L.O. 익일 02:30, 연중무휴)',
    orderMethod: '좌석 안내 후 테이블 주문(태블릿/직원 주문). 심야 시간대에는 심야 할증이나 오토시 여부를 확인하세요.',
    caution: '다음 날 07:10 숙소 출발 일정이 있으므로 무리하지 않도록 시간 관리하세요.',
    sourceLabel: '몬테로자 우오타미 공식 매장 안내',
    sourceUrl: 'https://shop.monteroza.co.jp/detail/871021/'
  },
  'd2-01': {
    kind: 'transport',
    fromStation: '도쿄메트로 이리야역 (H19)',
    toStation: '츠키지역 (H11)',
    line: '도쿄메트로 히비야선 (나카메구로 방면)',
    transfer: '직통 (환승 없음)',
    price: 'IC 209엔 / 승차권 210엔 (도쿄 지하철 24시간권 이용 가능)',
    caution: '지하철 24시간권 사용 시 개시 시각을 기억해 두세요.',
    sourceLabel: '도쿄메트로 운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd2-02': {
    kind: 'food',
    summary: '츠키지 장외시장에 위치한 해산물 덮밥(카이센동) 전문점입니다. 60종 이상의 덮밥 메뉴를 제공합니다.',
    signature: '나카오치 도쿠동(なかおち得丼), 마구로 3종 모둠 덮밥(まぐろ三種盛丼, 된장국 포함), 본마구로 카이센동, 성게·연어알 덮밥, 오마카세 니기리',
    recommended: '나카오치 도쿠동 또는 마구로 삼종 모둠 덮밥(약 2,000엔 전후~ / 시세 변동)',
    price: '서비스 덮밥 1,000엔대~ / 인기 카이센동 2,000~3,500엔대 (시세별 변동)',
    hours: '기본 04:30–16:30 (L.O. 16:00, 화·수요일은 06:00 오픈일 있음, 구이류 15:00 마감 / 방문 전 공식 캘린더 확인)',
    orderMethod: '매장 앞 메뉴 확인 후 카운터에서 주문 및 선결제(前払い) 방식입니다.',
    caution: '일정 날짜(화요일 01.26)는 06:00 오픈 가능성이 있으므로 08:00 방문은 여유 있습니다. 시세에 따라 가격이 달라질 수 있습니다.',
    sourceLabel: '츠키지 칸노 공식 사이트',
    sourceUrl: 'https://tsukiji-kanno.com/jp/kanno_store.html',
    photos: [
      { ...cc('p-d2-02-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4%2820210829%29_03.jpg/960px-%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4%2820210829%29_03.jpg', '츠키지 장외시장 거리 (츠키지 칸노 본점 위치 구역)', '経済特区', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%E7%AF%89%E5%9C%B0%E5%A0%B4%E5%A4%96%E5%B8%82%E5%A0%B4(20210829)_03.jpg'), cover: true }
    ]
  },
  'd2-03': {
    kind: 'transport',
    fromStation: '도쿄메트로 츠키지역 (H11)',
    toStation: '가미야초역 (H05)',
    line: '도쿄메트로 히비야선 (나카메구로 방면)',
    transfer: '직통. 가미야초역 5번 출구 방면에서 아자부다이힐스 가든 플라자 B(지하 1층 팀랩 보더리스)로 연결',
    price: 'IC 178엔 / 승차권 180엔 (도쿄 지하철 24시간권 적용)',
    caution: '팀랩 보더리스는 예약 시간대 준수가 중요하므로 여유 있게 이동하세요.',
    sourceLabel: '도쿄메트로 · 아자부다이힐스 접근 안내',
    sourceUrl: 'https://www.teamlab.art/jp/e/tokyo/'
  },
  'd2-04': {
    kind: 'attraction',
    summary: '아자부다이힐스 가든 플라자 B(B1F)에 위치한 "지도 없는 뮤지엄" 몰입형 디지털 아트 미술관입니다.',
    highlights: '경계 없이 방과 방을 이동하는 디지털 작품군, Bubble Universe, Microcosmoses, Infinite Crystal World, EN TEA HOUSE(찻집)',
    routeOrder: '지도가 없는 자유 탐험형 공간이므로 입장 후 큰 짐은 무료 코인로커에 보관 → 주요 대형 룸부터 순회 → 여유 시 EN TEA HOUSE 방문',
    duration: '평균 약 1.5~2.5시간 (입장 후 체류 시간 제한 없음)',
    price: '변동 가격제 성인 약 3,400~5,800엔 (이 일정은 예약 완료)',
    caution: '운영시간은 시기별 상이(보통 08:30/10:00–21:00, 최종입장 폐관 1시간 전). 바닥이 거울인 공간이 있어 치마보다 바지·편한 운동화를 권장하며, 플래시 촬영·삼각대·셀카봉은 금지입니다.',
    sourceLabel: 'teamLab Borderless 공식 사이트',
    sourceUrl: 'https://www.teamlab.art/jp/e/tokyo/',
    photos: [
      { ...cc('p-d2-04-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg/960px-Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg', '아자부다이힐스 외관 (팀랩 보더리스 위치)', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Azabudai_Hills_and_Tokyo_Tower_seen_from_Tokyo_Midtown.jpg'), cover: true },
      cc('p-d2-04-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Azabudai_Hills_and_Tokyo_Tower_at_night.jpg/960px-Azabudai_Hills_and_Tokyo_Tower_at_night.jpg', '아자부다이힐스와 도쿄타워 전경', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Azabudai_Hills_and_Tokyo_Tower_at_night.jpg')
    ]
  },
  'd2-05': {
    kind: 'transport',
    fromStation: '도쿄메트로 가미야초역 (H05)',
    toStation: '신주쿠역 (M08)',
    line: '도쿄메트로 히비야선 → 마루노우치선',
    transfer: '가미야초역(히비야선 기타센주 방면) → 가스미가세키역 환승 → 마루노우치선 신주쿠 방면 (약 21~24분)',
    price: 'IC 209엔 / 승차권 210엔 (도쿄 지하철 24시간권 적용)',
    caution: '롯폰기역에서 도에이 오에도선 환승 경로도 있으나 타사 환승으로 요금이 더 높습니다(IC 286엔). 메트로 단일 경로가 경제적입니다.',
    sourceLabel: '도쿄메트로 환승·운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/',
    photos: [
      { ...cc('p-d2-05-1', 'station', 'https://upload.wikimedia.org/wikipedia/commons/3/3f/Shinjuku_Station_East_Exit.jpg', '신주쿠역 동쪽 출구 방면', 'Sean-Jin', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Shinjuku_Station_East_Exit.jpg'), cover: true }
    ]
  },
  'd2-06': {
    kind: 'food',
    summary: '신주쿠역 동쪽 출구 도보 약 3분(가부키초 1-6-3 이시즈카 빌딩 B1F)에 위치한 규카츠 전문점입니다.',
    signature: '아오나 정식(적신 소고기 규카츠), 쿠로게 와규 규카츠 세트, 부위 믹스 세트 (밥·수프·샐러드 포함)',
    recommended: '아오나 정식 또는 쿠로게 와규 규카츠 세트 (와사비·암염·특제 소스로 취향껏 조합)',
    price: '아오나 정식 약 1,100엔~ / 쿠로게 와규 세트 약 1,480엔~ (그램 수·시세에 따라 변동)',
    hours: '매일 11:00–24:00 (L.O. 23:30, 연중무휴 / 현지 변동 가능)',
    orderMethod: '테이블 착석 후 메뉴에서 고기 종류와 중량, 밥(백미/십육곡미)을 선택해 주문합니다.',
    caution: '점심 피크(12:00–13:00)에는 지하 계단 대기가 생길 수 있습니다.',
    sourceLabel: '규카츠 아오나 신주쿠점 매장 정보',
    sourceUrl: 'https://r.gnavi.co.jp/'
  },
  'd2-07': {
    kind: 'attraction',
    summary: '신주쿠역 동쪽 출구 광장 앞 크로스 신주쿠 빌딩의 대형 곡면 LED 3D 삼색고양이 전광판입니다.',
    highlights: '입체적으로 튀어나와 보이는 대형 3D 삼색고양이 영상',
    routeOrder: '신주쿠 동쪽 출구 광장 건너편에서 정면 각도로 촬영하면 3D 입체감이 가장 잘 보입니다.',
    duration: '약 10~15분',
    price: '무료 (야외 관람)',
    caution: '상영 시간 07:00–익일 01:00 (24:00 이후 무음). 광고 사이 랜덤 등장 외에 매시 00·15·30·45분(15분 간격)에 "고양이 채널" 3D 영상이 방영됩니다.',
    sourceLabel: '크로스 신주쿠 비전 공식',
    sourceUrl: 'https://vision.xspace.tokyo/'
  },
  'd2-08': {
    kind: 'attraction',
    summary: '신주쿠 대표 번화가인 가부키초의 상징적인 붉은 네온 아치(가부키초 이치방가이) 주변 거리입니다.',
    highlights: '가부키초 이치방가이 아치 포토스팟, 신주쿠 토호 빌딩으로 이어지는 고질라 로드 산책',
    routeOrder: '크로스 신주쿠 비전 → 가부키초 이치방가이 아치 → 고질라 로드를 따라 신주쿠 토호 빌딩으로 직진',
    duration: '약 20분',
    price: '무료',
    caution: '번화가 특성상 호객 행위에는 응하지 말고 사진 촬영 시 보행자 통행에 유의하세요.',
    sourceLabel: '신주쿠 관광 안내',
    sourceUrl: 'https://www.kanko-shinjuku.jp/',
    photos: [
      { ...cc('p-d2-08-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg/960px-Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg', '가부키초 이치방가이 붉은 아치 입구', 'Basile Morin', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Kabukicho_red_gate_and_colorful_neon_street_signs_at_night,_Shinjuku,_Tokyo,_Japan.jpg'), cover: true },
      cc('p-d2-08-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg/960px-%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg', '가부키초 이치방가이 낮 거리 풍경', '片割れ靴下', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%E6%AD%8C%E8%88%9E%E4%BC%8E%E7%94%BA%E4%B8%80%E7%95%AA%E8%A1%9720200423.jpg')
    ]
  },
  'd2-09': {
    kind: 'attraction',
    summary: '신주쿠 토호 빌딩(호텔 그레이서리 신주쿠) 8층 테라스 위로 솟아 있는 실물 크기(약 12m) 고질라 헤드 조형물입니다.',
    highlights: '정시마다 눈이 발광하고 음악·포효·연기 연출이 펼쳐지는 고질라 쇼타임',
    routeOrder: '14:00 정시 연출에 맞춰 고질라 로드 정면에서 외부 관람 및 영상 촬영',
    duration: '약 15~30분',
    price: '외부 관람 무료',
    caution: '포효·발광·연기 연출은 매일 12:00–20:00 사이 매시 정각(00분)에 진행됩니다. 조형물 자체 촬영은 상시 가능합니다.',
    sourceLabel: '토호 시네마즈 · 신주쿠 토호 빌딩 안내',
    sourceUrl: 'https://www.toho.co.jp/',
    photos: [
      { ...cc('p-d2-09-1', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg/960px-Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku%2C_Tokyo%2C_2019_-_018.jpg', '신주쿠 토호 빌딩 고질라 헤드', 'Another Believer', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Shinjuku_Toho_Building_on_Godzilla_Street_in_Shinjuku,_Tokyo,_2019_-_018.jpg'), cover: true },
      cc('p-d2-09-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Shinjuku_toho_building_kabukicho_2015.jpg/960px-Shinjuku_toho_building_kabukicho_2015.jpg', '가부키초 거리에서 바라본 신주쿠 토호 빌딩', '落ち穂拾いする人', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Shinjuku_toho_building_kabukicho_2015.jpg')
    ]
  },
  'd2-10': {
    kind: 'transport',
    fromStation: '도쿄메트로 신주쿠산초메역 (F13)',
    toStation: '메이지진구마에(하라주쿠)역 (F15)',
    line: '도쿄메트로 후쿠토신선 (시부야 방면)',
    transfer: '직통 (2정거장, 약 4분 소요). 하차 후 WITH HARAJUKU까지 도보 약 2분',
    price: 'IC 178엔 / 승차권 180엔 (도쿄 지하철 24시간권 적용)',
    caution: '급행 열차는 메이지진구마에역에 평일 정차 여부를 확인하고, 확실하게 각역정차 또는 통근급행/토휴일 급행 표지를 확인하세요.',
    sourceLabel: '도쿄메트로 후쿠토신선 운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd2-11': {
    kind: 'food',
    summary: 'WITH HARAJUKU 2층에 위치한 교토 노포 차집 "모리한(森半)" 말차 전문 디저트 카페입니다.',
    signature: '우지말차 티라미수(宇治抹茶ティラミス, 히노키 됫박 그릇), 말차 라떼, 말차 파르페, 말차 딸기 티라미수',
    recommended: '우지말차 티라미수(약 950엔) + 말차 라떼 세트 (일정 메모 기준 라떼 2잔+티라미수 1개 약 2,200엔)',
    price: '티라미수 950엔(세금포함) / 음료·세트 1인 약 900~1,500엔대',
    hours: '평일 11:00–19:00 (L.O. 18:30) / 주말 11:00–20:00 (L.O. 19:30, WITH HARAJUKU 휴관일 준함)',
    orderMethod: '매장 안내에 따라 주문·결제. 실내석 외 테라스석도 운영합니다.',
    caution: '오후 티타임에는 대기열이 생길 수 있으며 영업시간은 시설 사정에 따라 변동될 수 있습니다.',
    sourceLabel: 'MACCHA HOUSE 말차관 공식',
    sourceUrl: 'https://maccha-house.com/cr1339/',
    photos: [
      { ...cc('p-d2-11-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg/960px-WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg', 'WITH HARAJUKU 건물 외관 (2층에 말차하우스 입점)', 'しんぎんぐきゃっと', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:WITH_HARAJUKU%EF%BC%88Unopened%EF%BC%89.jpg'), cover: true }
    ]
  },
  'd2-12': {
    kind: 'transport',
    fromStation: '메이지진구마에(하라주쿠)역 (F15)',
    toStation: '시부야역 (F16)',
    line: '도쿄메트로 후쿠토신선',
    transfer: '직통 1정거장 (약 2분 소요)',
    price: 'IC 178~209엔 구간 확인 (도쿄 지하철 24시간권 적용)',
    caution: '시부야역은 출구가 복잡하므로 스크램블 교차로 방면(하치코 출구/A8 등) 안내 표지를 따라 이동하세요.',
    sourceLabel: '도쿄메트로 운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd2-13': {
    kind: 'attraction',
    summary: '시부야역 하치코 출구 앞에 펼쳐지는 도쿄 대표 대규모 보행자 스크램블 교차로와 쇼핑 거리입니다.',
    highlights: '하치코 동상, 스크램블 교차로 보행 체험, 시부야 센터가이·미야시타 파크·시부야 PARCO 주변 자유 산책',
    routeOrder: '하치코 광장 → 스크램블 교차로 횡단 → 쿠라스시(우다가와초 23-3) 인근 중심 자유 쇼핑',
    duration: '약 1시간 30분 (15:30–17:00)',
    price: '무료',
    caution: '인파가 매우 많으므로 소지품 관리와 17:00 쿠라스시 예약 시간을 챙기세요.',
    sourceLabel: 'GO TOKYO 시부야 안내',
    sourceUrl: 'https://www.gotokyo.org/',
    photos: [
      { ...cc('p-d2-13-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg/960px-Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg', '시부야 스크램블 교차로', 'Benh LIEU SONG', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg'), cover: true },
      cc('p-d2-13-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Shibuya_Crossing%2C_Aerial.jpg/960px-Shibuya_Crossing%2C_Aerial.jpg', '상공에서 본 시부야 스크램블 교차로', 'David Kernan', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Crossing,_Aerial.jpg')
    ]
  },
  'd2-14': {
    kind: 'food',
    summary: '시부야역 도보 약 1~2분(우다가와초 23-3 시부야 제1칸긴 공동빌딩 7층)에 있는 도시형 회전초밥 매장입니다.',
    signature: '각종 니기리 초밥, 군함, 라멘·우동·디저트 등 사이드 메뉴, 빅쿠라폰(5접시당 캡슐 추첨)',
    recommended: '계절 한정 초밥, 연어·참치·아부리(토치구이) 시리즈, 차완무시',
    price: '도시형 매장 기준 1접시 145엔~ (접시 종류별 상이)',
    hours: '평일 11:00–23:00 / 주말·공휴일 10:20–23:00 (최종입장 22:30, 연중무휴)',
    orderMethod: '사전 예약(EPARK/공식 웹) 후 매장 체크인 단말기 접수 → 좌석 태블릿(한국어 지원)으로 주문 → 자동 레일 서빙 → 셀프 계산.',
    caution: '예약 오픈일(2027-01-11)에 맞춰 성인 2명 시간 지정 예약을 진행하세요. 시부야점은 대기가 길어 사전 예약이 안전합니다.',
    sourceLabel: '쿠라스시 공식 · 시부야 에키마에점(177872)',
    sourceUrl: 'https://reservation.kurasushi.co.jp/shops?shopId=177872'
  },
  'd2-15': {
    kind: 'transport',
    fromStation: '쿠라스시 시부야 에키마에점 (우다가와초 23-3)',
    toStation: '시부야 스크램블 스퀘어 14층 (SHIBUYA SKY 입장구)',
    line: '도보 이동 + 스크램블 스퀘어 전용 엘리베이터',
    transfer: '스크램블 교차로 건너 시부야 스크램블 스퀘어로 이동 → 14층 SHIBUYA SKY 티켓 카운터/입장 게이트',
    price: '무료 (도보 약 5~10분)',
    caution: '지정 입장 시간 전 대기줄이 있으므로 10~15분 일찍 14층에 도착하는 편이 안전합니다.',
    sourceLabel: 'SHIBUYA SKY 공식 액세스',
    sourceUrl: 'https://www.shibuya-scramble-square.com/sky/'
  },
  'd2-16': {
    kind: 'attraction',
    summary: '지상 약 229m 높이의 시부야 스크램블 스퀘어 45F·46F·옥상(SKY STAGE)으로 구성된 360도 파노라마 전망대입니다.',
    highlights: '옥상 SKY STAGE 야경, SKY EDGE 코너 포토스팟, 클라우드 해먹, 46층 실내 회랑 SKY GALLERY',
    routeOrder: '14층 입장 → 전용 엘리베이터(45층) → 46층 로커에 소지품 보관 → 옥상 SKY STAGE 야경 관람 → 46층 실내 전망·기념품 숍',
    duration: '약 1시간~1시간 20분',
    price: '성인 공식 WEB 10:00–14:59 2,700엔 / 15:00–21:20 3,400엔 (당일 창구 각 +300엔, 18:30대는 3,400엔 구간)',
    caution: '영업 10:00–22:30(최종입장 21:20). 옥상 반입 금지: 가방·백팩·모자·삼각대·셀카봉·이어폰·음료수 등 모두 46층 100엔 반환식 로커에 보관해야 합니다(스마트폰·목걸이 스트랩 카메라만 가능). 악천후 시 옥상이 폐쇄될 수 있으며 일몰/야경 시간대는 조기 매진됩니다.',
    sourceLabel: 'SHIBUYA SKY 공식 사이트',
    sourceUrl: 'https://www.shibuya-scramble-square.com/sky/ticket/',
    photos: [
      { ...cc('p-d2-16-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg/960px-Shibuya_scramble_square_sky_rooftop_couches_%2848995414602%29.jpg', 'SHIBUYA SKY 옥상 SKY STAGE 공간', 'Real Estate Japan', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Shibuya_scramble_square_sky_rooftop_couches_(48995414602).jpg'), cover: true },
      cc('p-d2-16-2', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Shibuya_Scramble_Square_2.jpg/960px-Shibuya_Scramble_Square_2.jpg', '시부야 스크램블 스퀘어 건물 외관 (14층 입장)', 'Syced', 'CC0', 'https://commons.wikimedia.org/wiki/File:Shibuya_Scramble_Square_2.jpg')
    ]
  },
  'd2-17': {
    kind: 'attraction',
    summary: '시부야역 하치코 출구 도보 약 5분(우다가와초 28-6)에 위치한 24시간 대형 종합 할인 매장입니다.',
    highlights: '과자·식품, 의약품·화장품, 캐릭터 굿즈, 기념품, 전자제품 등 층별 원스톱 쇼핑',
    routeOrder: '쇼핑 리스트 품목 위주로 위층부터 아래층으로 내려오며 쇼핑 → 면세(Tax-Free) 카운터 일괄 정산',
    duration: '약 1시간 30분 (19:40–21:10)',
    price: '입장 무료 (여권 지참 시 면세 카운터 이용 가능)',
    caution: '24시간 연중무휴. 저녁~밤 시간대 면세 계산대 대기가 길어질 수 있으므로 여권 실물과 소모품 밀봉 규정을 미리 확인하세요.',
    sourceLabel: 'MEGA 돈키호테 시부야 본점 안내',
    sourceUrl: 'https://www.donki.com/'
  },
  'd2-18': {
    kind: 'transport',
    fromStation: '도쿄메트로 시부야역 (G01)',
    toStation: '이리야역 (H19)',
    line: '도쿄메트로 긴자선 → 히비야선',
    transfer: '시부야역 긴자선(아사쿠사 방면) → 우에노역 환승 → 히비야선(기타센주 방면) 이리야역 하차 (약 34~36분)',
    price: 'IC 252엔 / 승차권 260엔 (도쿄 지하철 24시간권 유효 시 추가 운임 없음)',
    caution: '3일차 05:25 출발을 위해 귀가 후 짐·배터리·디즈니 앱을 미리 정리하세요.',
    sourceLabel: '도쿄메트로 환승·운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd3-02': {
    kind: 'transport',
    fromStation: '도쿄메트로 이리야역 (H19)',
    toStation: '핫초보리역 (H12)',
    line: '도쿄메트로 히비야선 (나카메구로 방면)',
    transfer: '직통 약 13분 소요. 핫초보리역 하차 후 JR 게이요선 환승 통로 이동',
    price: 'IC 178엔 / 승차권 180엔 (도쿄 지하철 24시간권 적용 가능)',
    caution: '목표 열차(05:48) 탑승을 위해 숙소에서 05:25 출발하세요.',
    sourceLabel: '도쿄메트로 히비야선 운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd3-03': {
    kind: 'transport',
    fromStation: 'JR 핫초보리역 (JE02)',
    toStation: 'JR 마이하마역 (JE07)',
    line: 'JR 게이요선 (소가·가이힌마쿠하리 방면)',
    transfer: '히비야선 핫초보리역에서 개찰구를 나와 JR 게이요선으로 환승(타사 환승). 마이하마역까지 직통 약 14분',
    price: 'JR 구간 IC 253엔 / 승차권 260엔 (이리야→마이하마 합계 IC 431엔)',
    caution: '마이하마역 남쪽 출구로 나오면 왼쪽에 디즈니 리조트라인 리조트 게이트웨이 스테이션이 바로 연결됩니다.',
    sourceLabel: 'JR 동일본 게이요선 운임 안내',
    sourceUrl: 'https://www.jreast.co.jp/',
    photos: [
      { ...cc('p-d3-03-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/JR_Maihama_Station_South_Exit.JPG/960px-JR_Maihama_Station_South_Exit.JPG', 'JR 마이하마역 남쪽 출구', 'ARICA13', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:JR_Maihama_Station_South_Exit.JPG'), cover: true }
    ]
  },
  'd3-04': {
    kind: 'transport',
    fromStation: '리조트 게이트웨이 스테이션',
    toStation: '도쿄 디즈니씨 스테이션',
    line: '디즈니 리조트라인 (순환 모노레일)',
    transfer: '단방향 순환 노선: 리조트 게이트웨이 → 도쿄 디즈니랜드 → 베이사이드 → 도쿄 디즈니씨 (약 9분 소요)',
    price: '편도 성인 300엔 / 어린이 150엔 (Suica·PASMO IC카드 가능, 1일 프리패스 700엔 — 왕복 2회만 타면 편도 2회 600엔이 저렴)',
    caution: '첫차 운행 시각과 플랫폼 방향(단방향 순환)을 확인하고 IC카드로 바로 탑승하세요.',
    sourceLabel: '도쿄 디즈니 리조트라인 공식',
    sourceUrl: 'https://www.tokyodisneyresort.jp/tdr/resortline/station.html',
    photos: [
      { ...cc('p-d3-04-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg/960px-Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg', '리조트 게이트웨이 스테이션 승강장', 'LERK', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Maihama-resort-line-Resort-Gateway-Station-platform-2.jpg'), cover: true },
      cc('p-d3-04-2', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Tokyo_Disneyland_resort_Monorail.jpg/960px-Tokyo_Disneyland_resort_Monorail.jpg', '디즈니 리조트라인 모노레일', 'Paul Synnott', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Disneyland_resort_Monorail.jpg')
    ]
  },
  'd3-05': {
    kind: 'attraction',
    summary: '도쿄 디즈니씨 개장(통상 09:00) 전 보안검색 및 입장 게이트 대기 시간입니다.',
    highlights: '개장 직후 인기 어트랙션 대기 시간 최소화, 공식 앱 스탠바이·40주년 프라이어리티 패스 즉시 확인',
    routeOrder: '도쿄 디즈니씨 스테이션 하차 → 노스/사우스 보안검색 대기 → 입장 즉시 공식 앱 티켓 스캔 상태 확인',
    duration: '약 2시간 (07:00–09:00)',
    price: '파크 티켓 포함',
    caution: '1월 바닷가 새벽 대기는 체감 온도가 매우 낮으므로 핫팩·장갑·방한복·보조배터리를 꼭 챙기세요.',
    sourceLabel: '도쿄 디즈니씨 공식 안내',
    sourceUrl: 'https://www.tokyodisneyresort.jp/tds/'
  },
  'd3-06': {
    kind: 'attraction',
    summary: '바다를 테마로 한 세계 유일의 디즈니 테마파크로, 판타지 스프링스 등 8개 테마 포트로 구성되어 있습니다.',
    highlights: '겨울왕국(안나와 엘사의 프로즌 저니), 소어링: 판타스틱 플라이트, 타워 오브 테러, 인디아나 존스, 토이 스토리 마니아',
    routeOrder: '개장 직후 최우선 어트랙션(겨울왕국·소어링) 공략 + 공식 앱 대기시간·패스 확인 → 17:00부터 출구 방면 이동',
    duration: '약 8시간 30분 (09:00–17:30)',
    price: '1데이 패스포트 성인 8,900~12,400엔 변동제 (2027년 1월 평일 표준 9,900엔대, 이 일정은 구매 완료)',
    caution: '2027년 1월 27일 휴장 예정: 센터 오브 디 어스(1/8–3/8), 디즈니씨 일렉트릭 레일웨이(1/8–2/10), 아리엘 플레이그라운드(1/5–2/15), 빌리브! 씨 오브 드림스(1/6–2/4). 방문 직전 공식 휴장 페이지를 재확인하세요.',
    sourceLabel: '도쿄 디즈니씨 2027년 1월 운영·휴장 정보',
    sourceUrl: 'https://www.tokyodisneyresort.jp/tds/monthly/stop.html',
    photos: [
      { ...cc('p-d3-06-1', 'attraction', 'https://upload.wikimedia.org/wikipedia/commons/1/16/Mount_Prometheus.jpg', '도쿄 디즈니씨 프로메테우스 화산', 'Chuck from San Francisco, CA', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Mount_Prometheus.jpg'), cover: true },
      cc('p-d3-06-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Tokyo_DisneySea_-_A_Walk_Along_Mount_Prometheus.jpg/960px-Tokyo_DisneySea_-_A_Walk_Along_Mount_Prometheus.jpg', '미스테리어스 아일랜드 주변 산책로', 'Okwhatev', 'CC BY-SA 2.5', 'https://commons.wikimedia.org/wiki/File:Tokyo_DisneySea_-_A_Walk_Along_Mount_Prometheus.jpg')
    ]
  },
  'd3-07': {
    kind: 'transport',
    fromStation: '도쿄 디즈니씨 스테이션 / JR 마이하마역',
    toStation: '도쿄메트로 도요스역 (Y22)',
    line: '디즈니 리조트라인 → JR 게이요선 → 도쿄메트로 유라쿠초선',
    transfer: '디즈니씨 → 리조트 게이트웨이(모노레일) → 마이하마역 JR 게이요선(도쿄 방면, 약 6분) → 신키바역 환승 → 유라쿠초선 도요스역 하차(약 5분). 도요스역에서 이치반테이 도보 약 1분',
    price: '리조트라인 300엔 + 마이하마→도요스 IC 377엔(승차권 380엔, JR 199엔 + 메트로 189엔 환승할인 포함)',
    caution: '18:30 이치반테이 예약을 놓치지 않도록 17:00부터 디즈니씨 출구로 이동하고 17:30 전후 퇴장하세요.',
    sourceLabel: 'JR 게이요선 · 도쿄메트로 유라쿠초선 운임 안내',
    sourceUrl: 'https://www.tokyometro.jp/'
  },
  'd3-08': {
    kind: 'food',
    summary: '도요스역 도보 약 1분(고토구 도요스 4-2-7)에 위치한 정육점 직영 한 마리 매입 방식의 대중 야키니쿠 전문점입니다.',
    signature: '엄선 7단 모둠(厳選七段盛り合わせ), 와규 특상 갈비, 키와미 탄시오(우설), 갈비국밥',
    recommended: '엄선 와규 7단 모둠 (약 6,980엔 전후, 600g 계획)',
    price: '7단 모둠 약 6,980엔 전후 / 단품 와규 갈비 1,380엔대~ (음료·사이드 별도)',
    hours: '평일 11:00–14:00 (L.O. 13:30), 17:00–23:00 (L.O. 22:30) / 주말·공휴일 16:00–22:30 (L.O. 22:00)',
    orderMethod: '예약(18:30–20:30) 확인 후 착석하여 메뉴 주문. 카운터석·테이블·박스석 모두 구비되어 있습니다.',
    caution: '수요일(01.27) 디너 18:30 예약 완료. 식사 후 도요스 만요클럽(21:00) 이동 시간을 고려해 식사 속도를 조절하세요.',
    sourceLabel: '후카가와 이치반테이 공식 사이트',
    sourceUrl: 'https://ichibantei.com/mori/'
  },
  'd3-09': {
    kind: 'transport',
    fromStation: '유리카모메 도요스역 (U16)',
    toStation: '시조마에역 (市場前駅, U14)',
    line: '신교통 유리카모메 (신바시 방면)',
    transfer: '직통 2정거장 (약 3~4분). 시조마에역에서 페데스트리안 데크로 도요스 센캬쿠반라이·만요클럽 도보 약 4분',
    price: '성인 IC 189엔 / 승차권 190엔',
    caution: '도보 이동 시 약 20분 이상 걸리므로 저녁 시간대에는 유리카모메 이용이 편합니다.',
    sourceLabel: '유리카모메 공식 운임 안내',
    sourceUrl: 'https://www.yurikamome.co.jp/'
  },
  'd3-10': {
    kind: 'attraction',
    summary: '도요스 센캬쿠반라이에 위치한 24시간 대형 온천 시설로, 하코네·유가와라 온천 원수를 매일 탱크로리로 직송합니다.',
    highlights: '대욕장·노천탕·사우나, 도쿄만 360도 파노라마 야경 전망 족욕 정원, 리클라이닝 휴게실',
    routeOrder: '프론트 체크인(유카타·수건 제공) → 대욕장·노천탕 온천욕 → 옥상 전망 족욕 정원 야경 감상 → 음료·휴식 → 23:00 전 체크아웃',
    duration: '약 2시간 (21:00–23:00)',
    price: '마루토쿠 세트 입관료 성인 3,850엔 + 입욕세 150엔 별도 (유카타·수건 포함 / 이 일정은 음료 포함 이용권 구매 완료)',
    caution: '24시간 영업(대욕장 청소 03:00–05:00 이용 불가). 기본 이용 시간은 10:00–익일 03:00이며 03:00 이후 체류 시 심야 요금이 추가됩니다. 막차 시간을 확인해 23:00 전후 출발하세요.',
    sourceLabel: '도쿄 도요스 만요클럽 공식 사이트',
    sourceUrl: 'https://tokyo-toyosu.manyo.co.jp/',
    photos: [
      { ...cc('p-d3-10-1', 'exterior', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Toyosu_Senkyaku_Banrai_2F_2024.JPG/960px-Toyosu_Senkyaku_Banrai_2F_2024.JPG', '도요스 센캬쿠반라이 (도요스 만요클럽 인접 복합시설)', 'Fotointheworld', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Senkyaku_Banrai_2F_2024.JPG'), cover: true },
      cc('p-d3-10-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Toyosu_Senkyaku_Banrai_1F_Festival_Plaza_2024.JPG/960px-Toyosu_Senkyaku_Banrai_1F_Festival_Plaza_2024.JPG', '도요스 센캬쿠반라이 1층 광장', 'Fotointheworld', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Toyosu_Senkyaku_Banrai_1F_Festival_Plaza_2024.JPG')
    ]
  },
  'd3-11': {
    kind: 'transport',
    fromStation: '유리카모메 시조마에역 (U14)',
    toStation: '이리야역 (H19) 또는 닛포리·우구이스다니 방면',
    line: '유리카모메 → 도쿄메트로 유라쿠초선 → 히비야선 (또는 신바시→JR 야마노테선)',
    transfer: '예시 경로: 시조마에→도요스(유리카모메) → 쓰키시마/긴자잇초메/유라쿠초 경유 히비야선 이리야역 또는 신바시역→JR 야마노테선 우구이스다니역',
    price: '경로별 약 500~600엔대 (심야 막차 시각 사전 확인)',
    caution: '23:00 출발 시 환승 막차 시간이 임박할 수 있으므로 출발 전 Google 지도에서 실시간 막차 경로를 확인하세요.',
    sourceLabel: '유리카모메 · 도쿄메트로 공식',
    sourceUrl: 'https://www.yurikamome.co.jp/'
  },
  'd4-01': {
    kind: 'hotel',
    summary: '란도르 레지던스 도쿄 그랜드 체크아웃 및 귀국 짐 정리 일정입니다.',
    checkIn: '15:00부터 (1일차 체크인 완료)',
    checkOut: '10:00까지 (일정상 09:00 여유 있게 퇴실)',
    facilities: '비대면 체크아웃 방식(예약 안내 메일의 퇴실 절차 확인)',
    caution: '여권, 충전기, 면세 쇼핑 물품, 스카이라이너 티켓, 코인로커용 현금/IC카드를 빠뜨리지 않았는지 점검하세요.',
    sourceLabel: '란도르 레지던스 도쿄 그랜드 공식',
    sourceUrl: 'https://www.randor.asia/tokyo-grand'
  },
  'd4-02': {
    kind: 'transport',
    fromStation: '숙소 (히가시닛포리)',
    toStation: '닛포리역 (日暮里駅)',
    line: '도보 이동 + 코인로커 보관',
    transfer: '닛포리역 개찰구 주변 대형 코인로커에 캐리어 보관 (귀국 시 16:10까지 회수)',
    price: '코인로커 크기별 요금 별도 (교통계 IC카드 또는 100엔 동전 준비)',
    caution: '오전 중 대형 로커가 찰 수 있으며, 16:25 스카이라이너 67호 탑승 동선을 고려해 게이세이선 연결 통로 가까운 로커 위치를 사진으로 남겨두세요.',
    sourceLabel: '닛포리역 안내',
    sourceUrl: 'https://www.jreast.co.jp/',
    photos: [
      { ...cc('p-d4-02-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg/960px-Nippori_Station%2C_Tokyo_%282023-04-18%29_2.jpg', '닛포리역 출입구 외관', 'Eugene Ormandy', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Nippori_Station,_Tokyo_(2023-04-18)_2.jpg'), cover: true }
    ]
  },
  'd4-03': {
    kind: 'food',
    summary: '닛포리역 동쪽 출구 도보 약 3~5분 거리의 24시간 영업 명물 서서 먹는 소바집(타치구이 소바)입니다.',
    signature: '카케소바/우동(소 210엔·보통 350엔·대 460엔), 굵은 면 후토소바(보통 400엔), 점보 게소텐(260엔), 게소텐(200엔), 베니쇼가텐(130엔, 반쪽 70엔)',
    recommended: '소바 보통(350엔) 또는 후토소바(400엔) + 점보 게소텐(오징어 다리 튀김, 260엔) 조합 (냉소바 +30엔)',
    price: '소바 + 점보 게소텐 합계 약 610~660엔 (변동 가능)',
    hours: '24시간 영업 (연중무휴)',
    orderMethod: '카운터에서 면 종류·양과 원하는 튀김 토핑(붉은 표시 튀김은 하프 주문 가능)을 말하고 그 자리에서 현금 결제 후 서서 식사합니다.',
    caution: '회전율이 매우 빠르며 카운터 앞 현금 결제 위주이므로 잔돈을 미리 준비하면 편합니다.',
    sourceLabel: '이치요시 소바 공식 사이트',
    sourceUrl: 'http://ichiyoshisoba.com/'
  },
  'd4-04': {
    kind: 'attraction',
    summary: '전자제품·피규어·애니메이션·레트로 게임·가챠 숍이 밀집한 도쿄 대표 서브컬처·전자상가 거리입니다.',
    highlights: '아키하바라 라디오회관, 요도바시 카메라 멀티미디어 Akiba, 주오도리(中央通り) 주변 피규어·굿즈 숍',
    routeOrder: '닛포리역 → JR 야마노테/게이힌토호쿠선 아키하바라역 하차(IC 199엔) → 전기상가 출구 → 주오도리 북상하며 미노킨(스에히로초 방면)으로 이동',
    duration: '약 2시간 (10:00–12:00)',
    price: '입장 무료 (쇼핑 별도)',
    caution: '일부 피규어·굿즈 전문 매장은 10:30~11:00 개점이므로 10:00에는 요도바시·라디오회관 등 일찍 여는 매장부터 둘러보세요.',
    sourceLabel: 'GO TOKYO 아키하바라 안내',
    sourceUrl: 'https://www.gotokyo.org/',
    photos: [
      { ...cc('p-d4-04-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Akihabara_Electric_Town_9999_25.jpg/960px-Akihabara_Electric_Town_9999_25.jpg', '아키하바라 전자상가 거리 풍경', 'Hyppolyte de Saint-Rambert', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Akihabara_Electric_Town_9999_25.jpg'), cover: true },
      cc('p-d4-04-2', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Akihabara_Electric_Town_9999_29.jpg/960px-Akihabara_Electric_Town_9999_29.jpg', '아키하바라 주오도리 상점가', 'Hyppolyte de Saint-Rambert', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Akihabara_Electric_Town_9999_29.jpg')
    ]
  },
  'd4-05': {
    kind: 'food',
    summary: '긴자선 스에히로초역 4번 출구 도보 1분(아키하바라역 전기상가 출구 도보 약 7분)에 위치한 숯불 직화 히츠마부시 전문점입니다.',
    signature: '히츠마부시(나미/조/수량한정 간 포함), 우나동, 시라야키·카바야키, 다시마키 타마고',
    recommended: '히츠마부시 (겉바속촉 비장탄 지야키 스타일 — 그대로 → 약미 → 오차즈케 순으로 3가지 방식 즐기기)',
    price: '히츠마부시(나미) 약 3,950~5,550엔대 / 우나동 약 3,750엔~ (시기·사이즈별 변동)',
    hours: '런치 11:00–15:00 (L.O. 14:30) / 디너 17:00–21:00 (L.O. 20:30, 연중무휴·임시휴무 별도 확인)',
    orderMethod: '타베로그·잇큐·구루나비 등에서 사전 온라인 예약 가능. 현재 예약 미확인 상태이므로 방문 전 예약 여부를 확정하세요.',
    caution: '장어 조리 시간이 다소 걸리므로 13:15 오카치마치 이동에 맞춰 12:00 정각 입장을 권장합니다.',
    sourceLabel: '미노킨 공식 · 타베로그',
    sourceUrl: 'https://tabelog.com/tokyo/A1311/A131101/13277621/'
  },
  'd4-06': {
    kind: 'transport',
    fromStation: '미노킨 간다 본점 (스에히로초역 인근)',
    toStation: '에그베이비 카페 (JR 오카치마치역 남쪽 출구 도보 약 1분)',
    line: '도보 이동 (약 8~10분)',
    transfer: '주오도리를 따라 북쪽 오카치마치역 고가 아래(2k540 방면 인근)로 이동',
    price: '무료 (도보)',
    caution: '에그베이비 푸딩은 14:00부터 제공되는 수량 한정 메뉴이므로 14:00 전 미리 대기 여부를 확인하세요.',
    sourceLabel: 'egg baby cafe 공식 안내',
    sourceUrl: 'https://www.eocc.jp/general-6'
  },
  'd4-07': {
    kind: 'food',
    summary: 'JR 오카치마치역 고가 아래에 위치한 달걀 요리·디저트 전문 카페입니다.',
    signature: '에그베이비 푸딩(사각형 클래식 단단한 푸딩), 반숙 달걀 샌드위치, 에그베이비 토스트, 커피·음료',
    recommended: '에그베이비 푸딩 (550엔, 세금포함)',
    price: '푸딩 550엔 / 음료 포함 1인 약 1,000~1,500엔대',
    hours: '10:00–22:00 (부정기 휴무, 시설 휴관일 준함 / 단, 푸딩은 14:00부터 제공)',
    orderMethod: '좌석 확보 후 카운터에서 주문·결제하는 셀프 방식(혼잡 시 대기 줄 안내 준수).',
    caution: '대표 사각 푸딩은 14:00 제공 개시 및 수량 한정 메뉴로 조기 품절될 수 있습니다.',
    sourceLabel: 'egg baby cafe 공식 페이지',
    sourceUrl: 'https://www.eocc.jp/general-6'
  },
  'd4-08': {
    kind: 'transport',
    fromStation: 'JR 오카치마치역',
    toStation: 'JR 도쿄역',
    line: 'JR 야마노테선 또는 게이힌토호쿠선 (도쿄·시나가와 방면)',
    transfer: '직통 약 6분 소요. 도쿄역 하차 후 야에스 지하 중앙 개찰구(八重洲地下中央口) 밖으로 나가면 바로 도쿄역 이치방가이 B1F',
    price: 'JR IC 155~167엔 구간 (2026년 3월 개정 운임 확인, 야마노테선 3정거장)',
    caution: '도쿄 캐릭터 스트리트는 개찰구 "밖"에 위치합니다.',
    sourceLabel: 'JR 동일본 · 도쿄역 이치방가이 안내',
    sourceUrl: 'https://www.tokyoeki-1bangai.co.jp/',
    photos: [
      { ...cc('p-d4-08-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Tokyo_Station-5.jpg/960px-Tokyo_Station-5.jpg', 'JR 도쿄역 외관', '江戸村のとくぞう', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Station-5.jpg'), cover: true }
    ]
  },
  'd4-09': {
    kind: 'attraction',
    summary: '도쿄역 이치방가이 지하 1층(야에스 지하 중앙 개찰구 바로 앞)에 약 30여 개 공식 캐릭터 매장이 모인 쇼핑 거리입니다.',
    highlights: '포켓몬 스토어, 지브리 동구리 공화국, 점프 숍, 치이카와 랜드, 산리오, 리락쿠마, 짱구·울트라맨 등 공식 굿즈 숍',
    routeOrder: '야에스 지하 중앙 개찰구 → 캐릭터 스트리트 북측 통로 왕복 쇼핑 → 15:30 정각 닛포리 이동 출발',
    duration: '약 40분 (14:50–15:30)',
    price: '입장 무료 (개찰구 밖 위치)',
    caution: '영업시간 10:00–20:30(일부 매장 상이). 16:25 스카이라이너 탑승을 위해 15:30에는 반드시 도쿄역 승강장으로 이동하세요.',
    sourceLabel: '도쿄역 이치방가이 캐릭터 스트리트 공식',
    sourceUrl: 'https://www.tokyoeki-1bangai.co.jp/shop/detail/?cd=000012',
    photos: [
      { ...cc('p-d4-09-1', 'spot', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg/960px-Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg', '도쿄역 이치방가이 캐릭터 스트리트', 'Dr.yellow', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_station_%22Ichibangai_-_Character_Street%22.jpg'), cover: true },
      cc('p-d4-09-2', 'attraction', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Tokyo_Character_Street_%285282387073%29.jpg/960px-Tokyo_Character_Street_%285282387073%29.jpg', '도쿄 캐릭터 스트리트 매장 통로', 'DozoDomo', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Tokyo_Character_Street_(5282387073).jpg')
    ]
  },
  'd4-10': {
    kind: 'transport',
    fromStation: 'JR 도쿄역',
    toStation: '닛포리역 (日暮里駅)',
    line: 'JR 야마노테선 또는 게이힌토호쿠선 (우에노·오미야 방면)',
    transfer: '직통 약 12분. 닛포리역 도착 후 코인로커 캐리어 회수 → 게이세이선 스카이라이너 환승 개찰구 이동',
    price: 'JR IC 199엔 / 승차권 200엔 (2026년 3월 개정 운임 기준)',
    caution: '16:10까지 캐리어 회수 및 게이세이 닛포리역 스카이라이너 승강장 진입을 완료하세요.',
    sourceLabel: 'JR 동일본 운임 안내',
    sourceUrl: 'https://www.jreast.co.jp/'
  },
  'd4-11': {
    kind: 'transport',
    fromStation: '게이세이 닛포리역 (日暮里駅)',
    toStation: '나리타공항역 (成田空港駅 · 제1터미널 직결)',
    line: '게이세이 스카이라이너 67호 (전석 지정석)',
    transfer: '직통 약 39분 소요. 공항 제2빌딩역(T2/T3)을 지나 종점 나리타공항역(제1터미널)에서 하차하세요.',
    price: '편도 IC 약 2,557~2,567엔 / 승차권 구매 2,580엔 (왕복권/e-ticket 보유 시 좌석 지정 확인)',
    caution: '에어부산 출국은 제1터미널(T1)이므로 공항 제2빌딩역에서 내리지 말고 종점 "나리타공항역"까지 탑승하세요.',
    sourceLabel: '게이세이 전철 스카이라이너 공식',
    sourceUrl: 'https://www.keisei.co.jp/keisei/tetudou/skyliner/jp/traffic/skyliner_timetable.php',
    photos: [
      { ...cc('p-d4-11-1', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Keisei-Nippori-STA_Home-2.jpg/960px-Keisei-Nippori-STA_Home-2.jpg', '게이세이 닛포리역 스카이라이너 승강장', 'MaedaAkihiko', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Keisei-Nippori-STA_Home-2.jpg'), cover: true }
    ]
  },
  'd4-12': {
    kind: 'transport',
    fromStation: '나리타공항역 (지하 1층)',
    toStation: '나리타공항 제1터미널 4층 국제선 출국장',
    line: '에어부산 수속 · 출국심사 · 면세점',
    transfer: '나리타공항역 하차 → 에스컬레이터/엘리베이터로 4층 출국 로비 이동 → 항공사 카운터 수하물 위탁 및 수속',
    price: '출국세 등 항공권 포함',
    caution: '액체류·보조배터리 기내/위탁 수하물 규정과 면세 봉투 포장 상태를 확인하고, 수속 마감 전에 여유 있게 도착하세요.',
    sourceLabel: '나리타국제공항 제1터미널 안내',
    sourceUrl: 'https://www.narita-airport.jp/',
    photos: [
      { ...cc('p-d4-12-1', 'station', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Narita_International_Airport%2C_Terminal_1.JPG/960px-Narita_International_Airport%2C_Terminal_1.JPG', '나리타국제공항 제1터미널', 'Terence Ong', 'CC BY 2.5', 'https://commons.wikimedia.org/wiki/File:Narita_International_Airport,_Terminal_1.JPG'), cover: true },
      cc('p-d4-12-2', 'platform', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG/960px-Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG', '나리타공항 제1터미널 출국 대기 공간', 'JKT-c', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Narita_International_Airport_-_Terminal_1_-_Satellite_5_-_Departure_Lounge_-_01.JPG')
    ]
  },
  'd4-13': {
    kind: 'transport',
    fromStation: '나리타공항 제1터미널 (T1)',
    toStation: '인천국제공항 제2여객터미널 (T2)',
    line: '에어부산 귀국편 (20:00–22:30)',
    transfer: '인천공항 T2 도착 후 입국심사·수하물 수취 → 심야 공항버스/택시 등 귀가 교통편 이용',
    price: '항공권 구매 완료',
    caution: '도착 터미널이 출발 시(T1)와 다른 인천공항 제2터미널(T2)입니다. 귀가 교통 막차 시각을 미리 확인하세요.',
    sourceLabel: '인천국제공항 제2여객터미널 안내',
    sourceUrl: 'https://www.airport.kr/'
  }
};
