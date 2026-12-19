// 로컬 테스트 하네스: 정적 파일(public/) + /api·/ws → Miniflare 프록시
// (샌드박스에서 `wrangler dev` 의 프록시 워커가 응답하지 않아 만든 대체 경로입니다.
//  실제 배포에서는 Cloudflare 의 [assets] 라우터가 같은 일을 합니다.)
// 실행: node test/static-proxy.mjs [listenPort] [targetPort]
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "public");
const listenPort = Number(process.argv[2] || 8080);
const targetPort = Number(process.argv[3] || 8787);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function proxy(req, res) {
  const p = http.request(
    { host: "127.0.0.1", port: targetPort, path: req.url, method: req.method, headers: req.headers },
    (pr) => {
      res.writeHead(pr.statusCode || 502, pr.headers);
      pr.pipe(res);
    }
  );
  p.on("error", (e) => {
    res.writeHead(502, { "content-type": "text/plain" });
    res.end("proxy error: " + e.message);
  });
  req.pipe(p);
}

const server = http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (url.startsWith("/api/") || url === "/ws") return proxy(req, res);
  let file = path.join(root, decodeURIComponent(url === "/" ? "/index.html" : url));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end("no");
    return;
  }
  fs.readFile(file, (err, buf) => {
    if (err) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(buf);
  });
});

server.on("upgrade", (req, socket, head) => {
  const up = net.connect(targetPort, "127.0.0.1", () => {
    const lines = [`GET ${req.url} HTTP/1.1`];
    for (const [k, v] of Object.entries(req.headers)) lines.push(`${k}: ${v}`);
    up.write(lines.join("\r\n") + "\r\n\r\n");
    if (head && head.length) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});

server.listen(listenPort, "127.0.0.1", () => {
  console.log(`PROXY_READY http://127.0.0.1:${listenPort} -> ${targetPort}`);
});
