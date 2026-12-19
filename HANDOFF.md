# 배포 체크리스트 (곽준영 님용)

준비는 끝났습니다. 아래 **3단계**만 하면 링크가 생깁니다.

---

## ① Cloudflare 계정 (이미 있으면 건너뛰기)

1. https://dash.cloudflare.com/sign-up 접속
2. 이메일 + 비밀번호 입력 → `Sign up` (무료, 카드 등록 없음)
3. 메일로 온 인증 링크 클릭

## ② 터미널에서 로그인

프로젝트 폴더로 이동:

```bash
cd projects/cloudflare-plaza
npm install
```

그다음 둘 중 **편한 것 하나**:

- **브라우저 인증 (가장 쉬움)**
  ```bash
  npx wrangler login
  ```
  → 브라우저 창이 뜨면 Cloudflare 로그인 → `Allow` 클릭

- **API 토큰으로 로그인** (브라우저 창이 안 뜰 때)
  1. https://dash.cloudflare.com/profile/api-tokens → `Create Token`
  2. `Edit Cloudflare Workers` 템플릿 → `Continue` → `Create Token`
  3. 나온 토큰을 복사해서:
  ```bash
  export CLOUDFLARE_API_TOKEN=붙여넣기
  ```

## ③ 배포

```bash
npx wrangler deploy
```

> 로라가 대신 배포하는 경우: `sh projects/cloudflare-plaza/deploy.sh`
> (토큰만 넣어 주시면 됩니다)

- 처음 한 번은 `workers.dev` 서브도메인을 정하라고 나옵니다.
  https://dash.cloudflare.com → **Workers & Pages** → 오른쪽 위 **서브도메인** 에서 원하는 이름 입력 → 저장
  그다음 같은 명령을 한 번 더 실행하면 됩니다.

배포가 끝나면 주소가 출력됩니다:

```
https://bitcoin-plaza.<정한이름>.workers.dev
```

**이 주소가 고정 링크입니다.** 카카오톡 오픈톡방에 그대로 붙이면 됩니다.
나중에 코드를 고쳐도 `npx wrangler deploy` 만 다시 하면 같은 주소에 반영됩니다.

---

## 그다음 (원할 때)

| 하고 싶은 것 | 하는 방법 |
|---|---|
| 방 정원 바꾸기 (50 → 100) | `wrangler.toml` 의 `ROOM_CAPACITY = "100"` 로 수정 → `npx wrangler deploy` |
| 채팅 제한 바꾸기 | 같은 파일의 `CHAT_MAX_LEN`, `CHAT_MIN_INTERVAL_MS` |
| 내 도메인 연결 | Cloudflare 대시보드 `Add a site` → 네임서버 변경 → `wrangler.toml` 의 `routes` 주석 해제 → 배포 |
| 아이디 만들기 기능 켜기 | README 4장 "(선택) 아이디 만들기 — D1" 참고 (`wrangler d1 create` 3줄) |

## 확인할 것

- 폰에서 링크 열기 → `아이디 없이 바로 들어가기` → 광장이 보이고 스틱으로 걸어지는지
- 같은 링크를 다른 폰/다른 탭에서 열기 → 서로 캐릭터가 보이고 채팅 말풍선이 뜨는지
- 광장 가운데 전광판에 비트코인 시세가 뜨는지 (업비트 응답이 없으면 `--` 로 표시됩니다)
- 우측 상단 `EN` / `한` 버튼으로 언어가 바뀌는지
