# 비트코인 마당 (bitcoin-plaza · hodlplaza.com)

링크 하나로 누구나 들어와 같이 노는 **3D 비트코인 광장**입니다.
Cloudflare Workers + Durable Objects 위에서 돌아가고, 화면은 뮤즈가 만든 three.js(WebGL) 3D '비트코인 마당'을 기반으로 하며,
같은 방 사람들의 캐릭터·이동·채팅이 실시간으로 보입니다.

- 고정 주소: **https://hodlplaza.com** (기존 `https://bitcoin-plaza.<계정>.workers.dev` 도 유지)
- 방 하나 정원 기본 **50명**, 차면 `room-2`, `room-3` … 이 자동으로 생깁니다.
- 입장 화면: 큰 **"아이디 없이 바로 들어가기"** + **"아이디 만들기"**
- 언어: **KR / US / JP** 작은 3버튼 (한국어·영어·일본어)
- 시세 전광판: KR 원화 · US 달러 · JP 엔화 (서버 `/api/ticker` 경유, 캐시/폴백)
- 경마장(20초 이내 경주·관중석), 채굴장(계속 오르는 해시레이트), 비트코인 보유 TOP 15(하루 1회 갱신), 노래 4버튼(페이지 내 WebAudio 합성)
- 이동은 느리게, 뒤로 가면 180도 돌지 않고 후진
- 후원: 우측 작은 `♥ 후원` 버튼 → 모달의 `투네이션으로 후원하기`(새 탭) / `링크 복사` → **https://tonation.me/tonate/hodlplaza**

---

## 1. 파일 구조

```
projects/cloudflare-plaza/
├── wrangler.toml          배포 설정 (이름·정원·속도·경마·TOP15 주기·Durable Objects·도메인)
├── src/worker.js          워커: 라우팅 · /api/ticker(KR/US/JP) · /api/top15 · 방 배정 · Room/Accounts/Board DO
├── public/                ★ 현재 서빙되는 프런트엔드 (뮤즈 3D + 멀티 연결)
│   ├── index.html         뮤즈 '비트코인 마당' 마크업·CSS (입장/언어/노래/경마/채팅 HUD)
│   ├── app.js             뮤즈 3D 앱 + Cloudflare /ws 멀티플레이 연결부 + WebAudio 4트랙
│   └── three.bundle.js    뮤즈 HTML에 박혀 있던 three.js 번들(디코드)
├── legacy-2d/             백업: WebGL 없이 canvas 2D로 그리던 이전 버전 (서빙 안 함)
│   ├── index.html · app.js · i18n.js · style.css · e2e-2d.py
├── reference/             사용자가 준 뮤즈 원본 HTML (그대로 보관)
│   └── muse-biteukoin-madang.html
├── test/
│   ├── e2e.py             Playwright 검증 (모바일 390×844 · WebGL 표준 브라우저 · 두 탭 멀티)
│   ├── capture.py         스크린샷 캡처
│   ├── dev-server.mjs     Miniflare 로컬 서버 (워커 + DO)
│   └── static-proxy.mjs   public/ + /api·/ws 프록시 (로컬 테스트용)
├── shots/                 로컬 검증 스크린샷
└── DATA_SOURCES.md        시세·TOP15 수치 출처/추정 안내
```

> `legacy-2d/` 는 Pickle 앱 미니앱 WebView처럼 WebGL이 막힌 환경을 위해 만들었던 예전 2D 버전입니다.
> hodlplaza.com 은 일반 웹브라우저용이라 WebGL을 쓰는 뮤즈 화면을 그대로 사용합니다.

## 2. 설정 바꾸는 곳 — `wrangler.toml` 의 `[vars]`

| 값 | 뜻 | 기본 |
|---|---|---|
| `ROOM_CAPACITY` | 방 하나 정원 | `"50"` |
| `ROOM_SCAN_MAX` | 방을 몇 번까지 찾아볼지 (room-1 ~ room-N) | `"60"` |
| `CHAT_MAX_LEN` | 채팅 한 줄 최대 글자 수 | `"200"` |
| `CHAT_MIN_INTERVAL_MS` | 같은 사람 채팅 최소 간격(도배 방지) | `"1000"` |
| `POS_BROADCAST_MS` | 위치 묶어 보내는 주기 (50 = 초당 20회) | `"50"` |
| `MOVE_SPEED` | 걷기 속도 값 (config로 노출, 클라이언트 참고용) | `"105"` |
| `RACE_DURATION_SEC` | 경마 한 경기 시간(초) — 20 초과 불가 | `"14"` |
| `RACE_COUNTDOWN_SEC` | 출발 전 카운트다운(초) | `"3"` |
| `RACE_HORSES` | 경주마 수 (1~8) | `"6"` |
| `RACE_INTERVAL_SEC` | 경기 사이 휴식(초) | `"6"` |
| `TOP15_REFRESH_HOURS` | TOP 15 갱신 주기(시간) | `"24"` |
| `TICKER_MARKETS` | 업비트 KRW 마켓 | `"KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-XLM"` |
| `TICKER_USDT_MARKETS` | 업비트 USDT(달러) 마켓 | `"USDT-BTC,USDT-ETH,USDT-SOL,USDT-XRP,USDT-XLM"` |
| `TICKER_CACHE_TTL` | 시세 응답 캐시(초) | `"10"` |
| `TICKER_FALLBACK_USDJPY` | 환율 API 실패 시 엔화 환산 폴백 | `"161.8"` |
| `SESSION_DAYS` · `KDF_ITERATIONS` | 아이디 세션·비밀번호 해시 설정 | `"30"` · `"50000"` |

**정원을 100으로 바꾸고 싶다면** `ROOM_CAPACITY = "100"` 으로 고치고 `npx wrangler deploy`(또는 main 푸시)만 하면 됩니다. 코드에 숫자가 박혀 있지 않습니다.

### 이 작업 환경에서 배포
- 저장소: `https://github.com/rhkrwnsdu-bot/bitcoin-plaza` — **main 푸시 → Cloudflare Workers Builds 자동 배포**
- 수동 배포: `export CLOUDFLARE_API_TOKEN=... && sh projects/cloudflare-plaza/deploy.sh`

## 3. 로컬에서 돌려 보기

```bash
cd projects/cloudflare-plaza
node test/dev-server.mjs 8787                 # 워커(방·API·DO)
node test/static-proxy.mjs 8080 8787          # public/ + /api·/ws → 8787
# 브라우저에서 http://127.0.0.1:8080
ROOM_CAPACITY=2 node test/dev-server.mjs 8787 # 정원 넘침 테스트용
```

```bash
python3 test/e2e.py --base http://127.0.0.1:8080 --out shots            # 전체 검증
python3 test/e2e.py --base http://127.0.0.1:8080 --out shots/cap --mode capacity
python3 test/e2e.py --base https://hodlplaza.com --out shots/live       # 배포 후 실사이트 검증
```
(이 환경의 Playwright Chromium은 `LD_LIBRARY_PATH=/workspace/.tmp/libs/lib/x86_64-linux-gnu:/workspace/.tmp/libs/usr/lib/x86_64-linux-gnu:/workspace/work/chromedeps/root/usr/lib/x86_64-linux-gnu` 가 필요했습니다.)

## 4. 서버 API

| 경로 | 설명 |
|---|---|
| `GET /` | 광장 페이지 (고정 주소) |
| `GET /api/config` | 정원·채팅 제한·아이디 여부·이동/경마/TOP15 설정값 |
| `GET /api/ticker` | KR/US/JP 시세: `{ok, krw:{BTC..}, usd:{BTC..}, jpy:{BTC..}, items(=krw), fx:{usdJpy,usdKrw}, stale}` |
| `GET /api/top15` | 비트코인 보유 TOP 15 (국가+기업 추정치, 하루 1회 캐시 — `Board` DO) |
| `GET /api/candles` | 업비트 분봉 프록시 (필요할 때만) |
| `GET /api/rooms` · `GET /api/rooms/assign` | 방 목록 · 자동 방 배정 (정원 차면 다음 방) |
| `GET /ws?room=room-1` | 방 WebSocket |
| `POST /api/signup` · `/api/login` · `/api/logout` · `GET /api/me` | 아이디 (Durable Object `Accounts` 저장소, D1 없이 동작) |

### Durable Objects
- `Room` (v1) — 방 하나 = DO 하나. 하이버네이션 WebSocket. `hello → welcome(players) · join · left · pos · chat · roomInfo · ping/pong`.
  정원이 차면 `/ws` 가 409 `room_full` → 클라이언트가 `/api/rooms/assign?exclude=...` 로 다음 방 자동 이동.
- `Accounts` (v2) — 아이디(핸들·PBKDF2 해시·세션) 저장소. D1 없이 아이디 만들기/로그인 동작.
- `Board` (v2) — TOP 15 하루 1회 갱신 캐시 저장소.

### 멀티플레이 클라이언트 연결 (`public/app.js` 안 "multiplayer" 구역)
- 입장(`enterStreet`) → `GET api/rooms/assign` → `WebSocket /ws?room=` → `hello {nickname, look, x, z, r}`
- `welcome/join` → 뮤즈 `makeFigure` 로 다른 사람 캐릭터 + 이름표·말풍선 생성, `pos` 10Hz 송신 / 수신 보간
- 채팅 입력 → 서버 브로드캐스트 → 상대 말풍선 + 채팅 로그
- 우상단 `room-1 · 2/50` 칩으로 방·인원 표시, 끊기면 자동 재연결/방 재배정, 서버가 없으면 혼자 산책

## 5. 기능 구현 메모 (뮤즈 요청 대조)

| 요청 | 현재 구현 |
|---|---|
| 아이디 없이 바로 들어가기 / 아이디 만들기 | 뮤즈 입장 모달 그대로 (아이디 만들기 = 원하는 이름 입력 입장). 서버 계정 API(`/api/signup` 등)도 `Accounts` DO로 동작 준비됨 |
| KR/US/JP 언어 | 뮤즈 `.langBtn` 3버튼, 문구·전광판 통화까지 전환 |
| 시세 전광판 KR/US/JP | 뮤즈 전광판 모양 유지, 데이터는 워커 `/api/ticker` (KR 업비트 원화 · US 업비트 USDT 달러 · JP 달러×USD/JPY). 실패 시 캐시/폴백 |
| 이동 느리게 · 후진 | 뮤즈 구현 그대로 (3인칭 걷기 3.2, 달리기 5.6 유닛/s, 뒤로 가면 회전 없이 후진 애니메이션) |
| 경마장 | 뮤즈 구현 (말 5마리, 한 경기 약 9~13초, 관중석 계단에 올라가 섞여 관람) |
| 채굴장 가짜 해시레이트 | 뮤즈 보드에 **우상향** 트렌드로 수정 (`updateHashBoard`) |
| 보유 순위 TOP 15 | 뮤즈 보드 + `/api/top15` 하루 1회 서버 캐시로 숫자 동기화 |
| 노래 4버튼 페이지 내 재생 | 뮤즈의 YouTube iframe 3개를 제거하고 4곡(Going Up / Forever, Laura / We Call Them Poor / 숭배방) 전부 **WebAudio 합성**으로 교체 (외부 요청 0) |
| 방 50명·자동 방·실시간 이동/채팅 | 기존 Worker + DO Room 에 뮤즈 프런트 연결 |
| 후원 | HUD `♥ 후원` → 모달: `투네이션으로 후원하기`(`target=_blank rel=noopener` → https://tonation.me/tonate/hodlplaza), `링크 복사`, URL 표시 |

## 6. 검증 결과 (로컬 2026-12-19)

`test/e2e.py --mode normal` (모바일 390×844 · Playwright Chromium WebGL/SwiftShader):

- 입장 화면: 제목 `비트코인 마당`, WebGL 동작, `아이디 없이 바로 들어가기`·`아이디 만들기` 버튼 표시 ✅
- 언어 KR/US/JP 3버튼 · 노래 4버튼 표시 ✅
- 시세 전광판: KR ₩63,xxx,xxx → US 전환 $46,xxx → JP 전환 ¥7,5xx,xxx / `/api/ticker` ok ✅
- `/api/top15`: 15명 · 같은 `generatedAt` 재요청 캐시 동일 · 클라이언트 보드 숫자 일치 ✅
- `아이디 만들기` 입장 → `room-1`, WS online ✅
- 두 탭(비트코이너/게스트) 같은 방 · 서로 캐릭터 보임 ✅
- A 이동이 B 화면에 반영 ✅ · `s` 키 뒤로 이동 시 `reversing=true` (회전 없음) ✅
- 채팅 → 상대 말풍선 + 채팅 로그 ✅
- 경마: racing→finished 약 9~13초 (≤20초), 말 5마리, 우승자 표시 ✅
- 채굴장 해시레이트 2.6초 사이 상승 ✅
- 노래: Going Up 재생(AudioContext running) → 숭배방 전환 → 다시 눌러 정지, iframe 0개 ✅
- 후원 버튼: `♥ 후원` → 모달 → `투네이션으로 후원하기` href=`https://tonation.me/tonate/hodlplaza` target=`_blank` rel `noopener` · 링크 복사 토스트 ✅
- 렌더 루프 fps > 0 (소프트웨어 렌더 8~10fps, 실기 GPU는 더 높음) · 콘솔/페이지 오류 0건 ✅

`ROOM_CAPACITY=2` + `--mode capacity`: 3명 중 1·2번째 `room-1`, 3번째 `room-2` 자동 배정, 오류 0건 ✅
