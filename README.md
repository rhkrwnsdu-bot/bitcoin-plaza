# 비트코인 광장 (bitcoin-plaza)

링크 하나로 누구나 들어와 같이 노는 **3D 비트코인 광장**입니다.
Cloudflare Workers + Durable Objects 위에서 돌아가고, 화면은 **WebGL 없이 단일 `<canvas>` 2D 소프트웨어 3D**로 그립니다(휴대폰 WebView에서도 확실히 동작).

- 방 하나 정원은 기본 **50명**, 차면 `room-2`, `room-3` … 이 자동으로 생깁니다.
- 같은 방 사람들의 캐릭터·이동·채팅 말풍선이 실시간으로 보입니다.
- 광장 가운데 전광판은 **업비트 원화 시세**를 15초마다 새로 불러옵니다.
- 입장 화면에서 🇰🇷 / 🇺🇸 로 한국어·영어를 바꿀 수 있습니다.
- 주소는 `https://bitcoin-plaza.<계정>.workers.dev` 로 **고정**이고, 이후 업데이트도 `npx wrangler deploy` 한 번으로 같은 주소에 반영됩니다.

---

## 1. 파일 구조

```
projects/cloudflare-plaza/
├── wrangler.toml          배포 설정 (이름·정원·Durable Object·(선택)D1)
├── schema.sql             (선택) 아이디 기능용 D1 테이블
├── src/worker.js          워커: 라우팅 · 업비트 프록시 · 방 배정 · 방 Durable Object · (선택) 로그인
├── public/
│   ├── index.html         입장 화면 + 게임 화면 마크업
│   ├── style.css          스타일
│   ├── i18n.js            한국어/영어 문구 (한 곳에 모음)
│   └── app.js             3D 렌더러 · 캐릭터 · 입력 · 채팅 · 시세 전광판 · 네트워크
├── test/
│   ├── e2e.py             Playwright 로컬 검증 (모바일 390×844, 두 탭 동시 접속)
│   ├── dev-server.mjs     Miniflare 로컬 서버 (워커만)
│   └── static-proxy.mjs   정적 파일 + /api·/ws 프록시 (로컬 테스트용)
└── shots/                 로컬 검증 스크린샷
```

## 2. 설정 바꾸는 곳 — `wrangler.toml` 의 `[vars]`

| 값 | 뜻 | 기본 |
|---|---|---|
| `ROOM_CAPACITY` | **방 하나 정원** | `"50"` |
| `ROOM_SCAN_MAX` | 방을 몇 번까지 찾아볼지 (room-1 ~ room-N) | `"60"` |
| `CHAT_MAX_LEN` | 채팅 한 줄 최대 글자 수 | `"200"` |
| `CHAT_MIN_INTERVAL_MS` | 같은 사람 채팅 최소 간격(도배 방지) | `"1000"` |
| `POS_BROADCAST_MS` | 위치를 모아 보내는 주기 (50 = 초당 20회) | `"50"` |
| `TICKER_MARKETS` | 전광판 마켓 | `"KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-XLM"` |
| `TICKER_CACHE_TTL` | 업비트 응답 캐시(초) | `"10"` |
| `SESSION_DAYS` | (D1 켠 경우) 로그인 유지 일수 | `"30"` |
| `KDF_ITERATIONS` | (D1 켠 경우) 비밀번호 해시 반복 | `"50000"` |

**정원을 100으로 바꾸고 싶다면** `ROOM_CAPACITY = "100"` 으로 고치고 `npx wrangler deploy` 만 다시 하면 됩니다. 코드에 숫자가 박혀 있지 않습니다.

### 이 작업 환경에서 바로 배포할 때
```bash
export CLOUDFLARE_API_TOKEN=...
sh projects/cloudflare-plaza/deploy.sh
```
(wrangler 4.172.1 이 `node_modules` 에 설치돼 있고, `deploy.sh` 가 node 경로까지 잡아 줍니다.)

## 3. 로컬에서 돌려 보기

### (권장) wrangler 로 한 번에
```bash
cd projects/cloudflare-plaza
npm install
npx wrangler dev --local          # http://127.0.0.1:8787
```
`wrangler dev` 는 정적 파일(`[assets]`)까지 알아서 서빙합니다.

### (대안) Miniflare + 정적 프록시
이 저장소의 로컬 검증은 아래 조합으로 돌렸습니다(샌드박스에서 `wrangler dev` 프록시가 응답하지 않는 환경이어서).
```bash
node test/dev-server.mjs 8787                 # 워커(방·API)
node test/static-proxy.mjs 8080 8787          # public/ + /api·/ws → 8787
# 브라우저에서 http://127.0.0.1:8080
ROOM_CAPACITY=2 node test/dev-server.mjs 8787 # 정원 넘침 테스트용
```

### 자동 검증
```bash
python3 test/e2e.py --base http://127.0.0.1:8080 --out shots            # 두 탭·채팅·언어·시세
python3 test/e2e.py --base http://127.0.0.1:8080 --out shots/cap --mode capacity
```

## 4. 배포 — 순서대로

1. **Cloudflare 무료 가입** — https://dash.cloudflare.com/sign-up (카드 등록 없이 무료 플랜)
2. **로그인(둘 중 하나)**
   - 브라우저 인증: `npx wrangler login`
   - 또는 API 토큰: 대시보드 → My Profile → API Tokens → Create Token
     (`Edit Cloudflare Workers` 템플릿, Account: 본인 계정, Zone: 비워도 됨)
     → `export CLOUDFLARE_API_TOKEN=발급받은토큰` (계정이 여러 개면 `export CLOUDFLARE_ACCOUNT_ID=...` 도 함께)
3. **배포**
   ```bash
   cd projects/cloudflare-plaza
   sh deploy.sh            # = npm install + npx wrangler deploy (node 경로 자동)
   # 또는: npm install && npx wrangler deploy
   ```
   첫 배포에서 `workers.dev` 서브도메인을 아직 안 정했다면 대시보드에서 한 번 정해 달라고 안내가 나옵니다
   (Workers & Pages → 우측 상단 서브도메인). 정하고 나면 같은 명령을 다시 실행하면 됩니다.
4. **주소 확인** — `https://bitcoin-plaza.<계정 서브도메인>.workers.dev`
   - 이 주소가 **고정 주소**입니다. 이후 코드를 고쳐 `npx wrangler deploy` 만 다시 하면 같은 주소에 반영됩니다.
5. **정원 늘리기** — `wrangler.toml` 의 `ROOM_CAPACITY` 숫자만 바꾸고 다시 `npx wrangler deploy`.

### (선택) 커스텀 도메인
1. Cloudflare 대시보드 → Add a site → 도메인 입력 → 무료 플랜 선택
2. 안내되는 **네임서버 2개**를 도메인 등록업체(가비아·후이즈 등)에서 교체
3. 활성화(보통 수십 분~24시간) 후 `wrangler.toml` 아래 주석을 풀고 배포
   ```toml
   routes = [ { pattern = "plaza.example.com", custom_domain = true } ]
   ```

### (선택) 아이디 만들기 — D1
지금 배포본은 **아이디 없이 바로 입장**만 동작하고, `아이디 만들기` 버튼은 자동으로 숨겨집니다(D1 미설정).
켜고 싶을 때만:
```bash
npx wrangler d1 create plaza-db                   # database_id 가 나옵니다
# wrangler.toml 의 [[d1_databases]] 주석을 풀고 database_id 붙여넣기
npx wrangler d1 execute plaza-db --remote --file=./schema.sql
npx wrangler deploy
```
켜면 입장 화면에 `아이디 만들기` 가 나타나고, 로그인한 닉네임으로 광장에 들어갑니다.
(비밀번호는 PBKDF2-SHA256 + 사용자별 salt 로 저장합니다.)

## 5. 서버 API

| 경로 | 설명 |
|---|---|
| `GET /` | 광장 페이지 (고정 주소) |
| `GET /api/config` | 정원·채팅 제한·아이디 기능 사용 여부 |
| `GET /api/ticker` | 업비트 시세 프록시 (`{ok, source, items:{BTC:{price,changePct,...}}}`) |
| `GET /api/candles?market=KRW-BTC&unit=1&count=30` | 업비트 분봉 프록시 |
| `GET /api/rooms` | 방 목록과 인원 |
| `GET /api/rooms/assign` | 들어갈 방 자동 배정 (정원 차면 다음 방) |
| `GET /ws?room=room-1` | 방 WebSocket |
| `POST /api/signup` · `POST /api/login` · `POST /api/logout` · `GET /api/me` | (D1 켠 경우) 아이디 |

### 방 서버 동작 (Durable Object `Room`)
- 하이버네이션 WebSocket API (`state.acceptWebSocket`) 사용 — 사람이 없으면 잠들어 비용이 거의 없습니다.
- 클라이언트 → 서버: `hello`(닉네임·외모·위치) · `move`(1초 20회 이하로 모아서) · `chat`(200자, 1초 1회) · `ping`
- 서버 → 클라이언트: `welcome`(내 id·방·정원·사람 목록·최근 채팅) · `join` · `left` · `pos`(50ms 마다 묶어서) · `chat` · `roomInfo` · `pong`
- 정원이 차면 `/ws` 가 `409 room_full` 을 돌려주고, 클라이언트는 `/api/rooms/assign` 을 다시 불러 **다음 방으로 자동 이동**합니다.

## 6. 로컬 검증 결과 (요약)

`test/e2e.py` — 모바일 390×844, WebGL 없이:

- 입장 화면 렌더 · 한/영 전환 ✅
- `아이디 없이 바로 들어가기` → 방 배정(`room-1`) · WebSocket 연결 ✅
- 두 탭 동시 접속 → 서로 캐릭터 보임 ✅
- 한쪽 이동이 다른 쪽 화면에 반영 ✅
- 채팅 → 말풍선 표시, 5초 뒤 사라짐, 도배 방지 ✅
- `/api/ticker` 200 + 전광판에 업비트 실시간 시세 표시 ✅
- `ROOM_CAPACITY=2` 로 낮추고 3명 입장 → 3번째가 `room-2` 로 자동 배정 ✅
- 콘솔/페이지 오류 0건 ✅

스크린샷 (`shots/`):
- `entry-a.png` 입장 화면 · `plaza-solo-a.png` 광장 첫 화면 · `plaza-two-a.png` 두 사람이 서로 보이는 광장
- `chat-bubble-a.png` 채팅 말풍선 · `plaza-en-a.png` 영어 화면 · `billboard-a.png` 업비트 전광판
- 정원 넘침 테스트: `room-overflow-1.png`(room-1 첫째) · `room-overflow-2.png`(room-1 둘째) · `room-overflow-3.png`(정원이 차서 **room-2** 로 자동 배정)
