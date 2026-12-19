# TOKYO 2027 | Cloudflare 배포용

기존 플래너를 독립 운영할 수 있는 소스입니다. 아래 작업은 최초 한 번만 진행합니다.

## 1. PC와 Antigravity 준비

- [Node.js](https://nodejs.org/) 24 이상과 [Git](https://git-scm.com/)을 설치합니다.
- [Antigravity](https://antigravity.google/)에서 이 `cloudflare` 폴더를 프로젝트로 엽니다.
- 폴더의 터미널에서 아래 명령을 실행합니다.

```powershell
npm install
npm test
npm run build
```

## 2. 새 데이터베이스 설정

[Cloudflare](https://dash.cloudflare.com/)의 개인 계정을 사용하세요. 로그인과 권한 승인은 직접 진행합니다.

```powershell
npx wrangler login
npx wrangler d1 create tokyo-2027-trip
```

생성된 데이터베이스 UUID를 `wrangler.jsonc`에서 `REPLACE_WITH_YOUR_D1_DATABASE_ID` 자리에 입력합니다. CLI가 자동으로 바인딩을 추가하려고 제안하면 설정을 확인해 `DB` 바인딩이 하나만 존재하도록 합니다. 설정의 `database_name`은 생성한 데이터베이스 이름과 같아야 합니다.

```powershell
npx wrangler d1 migrations apply DB --remote
npm run deploy
```

배포 결과에 표시되는 새 `workers.dev` 주소를 열 수 있습니다. 기존 ChatGPT 사이트는 유지됩니다.

## 3. 동행 공유용 관리자 로그인 설정

개인 관리자 키는 64자리 무작위 16진수 값입니다. 로컬 터미널에서 아래 명령으로 생성한 뒤 안전한 비밀번호 관리자에 저장합니다. 생성된 값을 AI 채팅, GitHub, 이메일 또는 소스 파일에 입력하지 마세요.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
npx wrangler secret put OWNER_KEY
```

두 번째 명령의 비밀 값 입력란에 생성한 키를 입력합니다. 공유 기능에 로그인하려면 새 사이트의 **동행 공유 → 관리자 로그인** 버튼 또는 `/owner-login` 주소를 이용합니다. 같은 키로 본인 PC와 모바일에서 로그인할 수 있습니다. 동행자에게는 키를 주지 않고 사이트에서 발급한 읽기 전용 공유 링크를 보냅니다.

로그인 세션은 14일간 유지됩니다. `/owner-login`에서 로그아웃할 수 있습니다. 관리자 키를 변경하면 이전의 모든 로그인 쿠키가 무효화됩니다. 키 설정 전에는 서버 동기화가 제한되지만, 일정 조회와 기기 내 저장은 가능합니다.

## 4. 기존 일정 불러오기

1. 기존 여행 사이트에서 **더보기 → 백업 다운로드**를 누릅니다.
2. 새 사이트에서 **더보기 → 백업 가져오기**를 누르고 JSON 파일을 선택합니다.
3. 필요한 경우 **동행 공유 → 관리자 로그인 → 동행 공유 시작**을 누릅니다.
4. 새로운 동행자 링크를 발급합니다.

백업은 브라우저에 있는 일정, 경비 및 체크 상태를 기준으로 합니다. 기존 공유 링크는 새 사이트로 이동하지 않습니다.

## 5. GitHub 저장소에 저장하고 자동 배포

[GitHub 새 저장소 생성](https://github.com/new)에서 비공개 저장소를 만들고 README를 추가하지 않은 상태로 준비합니다.

`cloudflare` 폴더를 Git 저장소로 초기화하고 아래 명령을 실행합니다. `YOUR_USERNAME`을 본인의 GitHub 사용자 이름으로 바꿉니다. 저장소 이름을 바꾸었다면 그 이름도 반영합니다.

```powershell
git init -b main
git add .
git status
git commit -m "Import Tokyo 2027 trip planner"
git remote add origin https://github.com/YOUR_USERNAME/tokyo-2027-trip.git
git push -u origin main
```

Git 로그인은 본인의 브라우저 또는 로컬 Git 인증 기능으로 진행합니다. 공유 ChatGPT 계정에 GitHub를 연결할 필요가 없습니다. `git status`에서 개인 키, 백업 JSON, 환경 파일, 테스트 환경 파일이 추적되지 않는지 확인하세요.

이후 Cloudflare 대시보드에서 **Workers & Pages → tokyo-2027-trip → Settings → Builds → Connect**로 들어가 GitHub 저장소를 연결합니다.

| 설정 | 값 |
| --- | --- |
| Production branch | main |
| Root directory | 저장소 루트 |
| Build command | npm run build |
| Deploy command | npx wrangler deploy |

Cloudflare에서 GitHub 연결 권한과 Build 권한을 승인한 후 첫 빌드 결과를 확인합니다. 빌드 환경 Node.js 버전은 24 이상으로 선택하세요.

이제 Antigravity에서 변경 내용을 테스트하고 커밋한 뒤 main 브랜치에 올리면 Cloudflare가 같은 새 사이트 주소로 자동 배포합니다. 변경 전에 Git의 최신 내용을 받고, 수정 후 테스트하세요.

## Antigravity/Gemini에 전달할 첫 요청 예시

> 이 폴더는 도쿄 여행 플래너의 Cloudflare Workers용 소스 코드입니다. README.md를 먼저 확인해 주세요. 기존 UI와 동행 공유, 경비, 오프라인, 백업 기능을 유지해 주세요. D1 데이터베이스 ID를 연결하고 npm test로 검증한 뒤 GitHub main 브랜치에 반영하면 Cloudflare에서 자동 배포됩니다. 비밀 키는 소스 코드에 저장하지 마세요.

## 파일 구성

- `web/index.html`, `web/style.css` — 사이트 화면과 디자인
- `web/itinerary.js` — 날짜별 기본 일정 및 장소
- `web/app.js`, `web/state.js`, `web/extras.js`, `web/maps.js` — 일정, 예약, 경비, 지도, 날씨 등
- `web/sync.js`, `server.js` — 동행 공유 화면 및 동기화 API
- `owner-auth.js` — ChatGPT 계정에 의존하지 않는 관리자 키 로그인
- `drizzle/0000_trips.sql` — 신규 D1 테이블 생성
- `build.mjs`, `wrangler.jsonc` — 빌드 및 배포 설정
- `tests/` — 일정과 동기화 API 검증

로컬에서 화면을 확인하려면 D1 설정 이후 `npx wrangler d1 migrations apply DB --local`을 실행하고 `npm run dev`를 실행합니다. 로컬 로그인까지 확인하려면 `.dev.vars` 파일에 별도의 테스트용 OWNER_KEY 값을 저장하고 Git에 올리지 마세요. 실제 관리자 키와 구분하는 것을 권장합니다.

## 검증 범위

Node.js 24에서 빌드와 테스트 12개를 통과했습니다. 원본에는 테스트 11개가 있습니다. 이전용 테스트는 인증 없는 접근 및 위조된 ChatGPT 사용자 헤더 거부, 로그인 쿠키, 공유 링크 읽기 전용 동작, 공유 중지, 변경 충돌 검사 등을 포함합니다. Cloudflare 계정 및 D1 데이터베이스가 아직 연결되지 않아 실제 호스팅 환경 배포는 검증하지 않았습니다.

공식 문서
- https://developers.cloudflare.com/workers/ci-cd/builds/
- https://developers.cloudflare.com/d1/cli-commands/
- https://developers.cloudflare.com/workers/configuration/secrets/
