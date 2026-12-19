// 로컬 개발용 서버 (Miniflare) — wrangler dev 대신 쓰는 테스트 하네스
// 실행: node test/dev-server.mjs [port]
//   ROOM_CAPACITY=2 node test/dev-server.mjs 8787   ← 정원 테스트
import { Miniflare, Log, LogLevel } from "miniflare";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const port = Number(process.argv[2] || process.env.PORT || 8787);

const mf = new Miniflare({
  modules: true,
  scriptPath: path.join(root, "src/worker.js"),
  compatibilityDate: "2024-11-01",
  // 정적 파일은 test/static-proxy.mjs 가 서빙합니다 (아래 주석 참고)
  // assets: { directory: path.join(root, "public"), binding: "ASSETS" },
  durableObjects: {
    ROOMS: { className: "Room", useSQLite: true },
    ACCOUNTS: { className: "Accounts", useSQLite: true },
    BOARD: { className: "Board", useSQLite: true },
  },
  d1Databases: process.env.WITH_D1 ? { DB: "plaza-db" } : undefined,
  bindings: {
    ROOM_CAPACITY: process.env.ROOM_CAPACITY || "50",
    ROOM_SCAN_MAX: process.env.ROOM_SCAN_MAX || "60",
    CHAT_MAX_LEN: "200",
    CHAT_MIN_INTERVAL_MS: "1000",
    POS_BROADCAST_MS: "50",
    MOVE_SPEED: process.env.MOVE_SPEED || "105",
    RACE_DURATION_SEC: process.env.RACE_DURATION_SEC || "14",
    RACE_COUNTDOWN_SEC: process.env.RACE_COUNTDOWN_SEC || "3",
    RACE_HORSES: process.env.RACE_HORSES || "6",
    RACE_INTERVAL_SEC: process.env.RACE_INTERVAL_SEC || "6",
    TOP15_REFRESH_HOURS: process.env.TOP15_REFRESH_HOURS || "24",
    TICKER_MARKETS: "KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-XLM",
    TICKER_USDT_MARKETS: "USDT-BTC,USDT-ETH,USDT-SOL,USDT-XRP,USDT-XLM",
    TICKER_CACHE_TTL: "10",
    TICKER_FALLBACK_USDJPY: "161.8",
    SESSION_DAYS: "30",
    KDF_ITERATIONS: "50000",
  },
  host: "127.0.0.1",
  port,
  log: new Log(LogLevel.WARN),
});

const url = await mf.ready;
console.log("PLAZA_READY " + url.origin + " capacity=" + (process.env.ROOM_CAPACITY || "50"));

process.on("SIGTERM", async () => {
  await mf.dispose();
  process.exit(0);
});
process.on("SIGINT", async () => {
  await mf.dispose();
  process.exit(0);
});
