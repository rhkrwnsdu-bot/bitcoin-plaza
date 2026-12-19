# 데이터 출처·추정 안내 (hodlplaza.com)

## 시세 전광판 — `/api/ticker`
- **KR 원화**: Upbit 공개 API `GET https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-XLM`
- **US 달러**: Upbit USDT 마켓 `USDT-BTC,USDT-ETH,USDT-SOL,USDT-XRP,USDT-XLM` 의 `trade_price` (USDT≈USD)
- **JP 엔화**: US 달러 가격 × USD/JPY 환율. 환율은 Coinbase 공개 API (`https://api.coinbase.com/v2/exchange-rates?currency=USD`) 1순위, 실패 시 `open.er-api.com/v6/latest/USD`, 그래도 실패 시 `TICKER_FALLBACK_USDJPY`(기본 161.8) 폴백
- 등락률(%)·변동액은 각 마켓의 `signed_change_rate` / `signed_change_price` 기준
- 응답은 `TICKER_CACHE_TTL`(기본 10초) 캐시. 업비트가 모두 실패하면 워커 메모리의 마지막 성공 값 → 그래도 없으면 내장 폴백 값으로 `stale:true` 를 붙여 응답합니다.
- 클라이언트(`public/app.js` `fetchPrices`)는 4초마다 `/api/ticker` 하나만 호출하고, 선택한 언어(KR/US/JP)의 통화로 전광판을 그립니다.

## 비트코인 보유 순위 TOP 15 — `/api/top15`
- **표시용 추정치**입니다. 실시간 정확도보다 전광판 연출이 목적이며, 공개 보도·추정 자료(bitcointreasuries.net 등 공개 집계, 각국 정부 압수·보유 추정치)를 바탕으로 `src/worker.js` 의 `TOP15_BASE` 에 **정적으로 내장**했습니다.
- 국가와 기업을 합산해 순위를 매기며, 항목별로 `gov`(국가/기업), `approx`(~ 추정) 표시를 붙입니다.
- **하루 한 번 갱신**: `Board` Durable Object 가 KST 날짜(`day`) 기준으로 결과를 저장하고, `TOP15_REFRESH_HOURS`(기본 24시간) 또는 날짜가 바뀔 때만 다시 계산합니다. 같은 날 모든 사용자는 같은 `generatedAt` 값을 받습니다.
- 하루 갱신 시 날짜 시드 난수로 항목별 ±0.2% 내외의 작은 변동만 주고 다시 정렬합니다(±0.004 ≈ ±0.2%).
- 값은 투자 판단 근거가 아니며, 사이트 어디에도 투자 권유가 아닌 표시용임을 안내합니다.

## 노래 4곡
- `public/app.js` 의 `TRACK_DEFS` / `scheduleStep` 에서 **WebAudio API로 실시간 합성**합니다. 외부 음원 파일·YouTube 등 제3자 요청이 없습니다.
- 곡 이름은 뮤즈 요청에 있던 제목(Going Up / Forever, Laura / We Call Them Poor / 숭배방)을 라벨로만 사용하며, 멜로디는 자체 생성 패턴입니다.
