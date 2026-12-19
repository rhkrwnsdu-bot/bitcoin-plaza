/**
 * 비트코인 광장 — Cloudflare Worker
 *
 *  GET  /                      → public/index.html (정적 파일, 고정 주소)
 *  GET  /api/ticker            → 업비트 공개 API 프록시 (3D 전광판용 시세)
 *  GET  /api/candles           → 업비트 분봉 프록시 (필요할 때만)
 *  GET  /api/rooms             → 방 목록 + 인원
 *  GET  /api/rooms/assign      → 들어갈 방 자동 배정 (정원 차면 다음 방)
 *  POST /api/signup            → 아이디 만들기 (D1)
 *  POST /api/login             → 로그인 (D1)
 *  POST /api/logout            → 로그아웃
 *  GET  /api/me                → 로그인 상태 확인
 *  GET  /ws?room=room-1        → 방 WebSocket (Durable Object: Room)
 *
 * 방 정원/채팅 제한 같은 값은 전부 wrangler.toml 의 [vars] 에 있습니다.
 */

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
};

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: JSON_HEADERS,
  });
}

function intVar(raw, fallback, min, max) {
  const n = parseInt(raw, 10);
  if (!isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function roomCapacity(env) {
  return intVar(env.ROOM_CAPACITY, 50, 1, 500);
}

function roomScanMax(env) {
  return intVar(env.ROOM_SCAN_MAX, 60, 1, 400);
}

/* ------------------------------------------------------------------ */
/*  라우팅                                                             */
/* ------------------------------------------------------------------ */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/api/ticker') return await handleTicker(env);
      if (path === '/api/candles') return await handleCandles(env, url);
      if (path === '/api/rooms') return await handleRooms(env);
      if (path === '/api/rooms/assign') return await handleAssign(env, url);
      if (path === '/api/health') return json({ ok: true, at: Date.now() });
      if (path === '/api/config') return handleConfig(env);

      if (path === '/api/signup' && request.method === 'POST') return await handleSignup(request, env);
      if (path === '/api/login' && request.method === 'POST') return await handleLogin(request, env);
      if (path === '/api/logout' && request.method === 'POST') return await handleLogout(request, env);
      if (path === '/api/me') return await handleMe(request, env);

      if (path === '/ws') return await handleWs(request, env, url);

      if (path.indexOf('/api/') === 0) return json({ ok: false, error: 'not_found' }, 404);

      // 나머지는 정적 파일(public/)
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response('assets binding missing', { status: 500 });
    } catch (err) {
      return json({ ok: false, error: 'server_error', detail: String((err && err.message) || err) }, 500);
    }
  },
};

/* ------------------------------------------------------------------ */
/*  방 배정 — 정원이 남은 첫 방, 없으면 새 방을 만든다                  */
/* ------------------------------------------------------------------ */

async function probeRoom(env, name) {
  const id = env.ROOMS.idFromName(name);
  const stub = env.ROOMS.get(id);
  const res = await stub.fetch('https://room/_count', {
    headers: { 'x-room-name': name },
  });
  if (!res.ok) return { name, count: 0, capacity: roomCapacity(env) };
  const data = await res.json();
  return { name, count: data.count || 0, capacity: data.capacity || roomCapacity(env) };
}

async function assignRoom(env, exclude) {
  const cap = roomCapacity(env);
  const max = roomScanMax(env);
  for (let i = 1; i <= max; i++) {
    const name = 'room-' + i;
    if (exclude && exclude.indexOf(name) >= 0) continue;
    const r = await probeRoom(env, name);
    if (r.count < cap) return { room: name, count: r.count, capacity: cap };
  }
  // 모든 방이 찼다면 마지막 다음 방을 새로 만든다
  const name = 'room-' + (max + 1);
  return { room: name, count: 0, capacity: cap };
}

function handleConfig(env) {
  return json({
    ok: true,
    roomCapacity: roomCapacity(env),
    chatMax: intVar(env.CHAT_MAX_LEN, 200, 20, 1000),
    // D1 바인딩이 없으면 아이디 만들기는 숨깁니다 (아이디 없이 입장이 기본)
    auth: !!env.DB,
    tickerPollMs: 15000,
  });
}

async function handleAssign(env, url) {
  const exclude = (url.searchParams.get('exclude') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const a = await assignRoom(env, exclude);
  return json({ ok: true, room: a.room, count: a.count, capacity: a.capacity });
}

async function handleRooms(env) {
  const cap = roomCapacity(env);
  const max = Math.min(roomScanMax(env), 20);
  const rooms = [];
  let sawEmpty = false;
  for (let i = 1; i <= max; i++) {
    const name = 'room-' + i;
    const r = await probeRoom(env, name);
    if (r.count > 0) rooms.push({ name, count: r.count, capacity: cap });
    else if (rooms.length > 0) { sawEmpty = true; break; }
    if (i === max && !sawEmpty) rooms.push({ name, count: 0, capacity: cap });
  }
  const total = rooms.reduce((s, r) => s + r.count, 0);
  return json({ ok: true, capacity: cap, total, rooms });
}

/* ------------------------------------------------------------------ */
/*  WebSocket — 방 Durable Object 로 넘긴다                            */
/* ------------------------------------------------------------------ */

async function handleWs(request, env, url) {
  const upgrade = request.headers.get('Upgrade') || '';
  if (upgrade.toLowerCase() !== 'websocket') {
    return json({ ok: false, error: 'expected_websocket' }, 426);
  }
  const room = url.searchParams.get('room') || 'room-1';
  const id = env.ROOMS.idFromName(room);
  const stub = env.ROOMS.get(id);
  const fwd = new Request('https://room/ws', request);
  fwd.headers.set('x-room-name', room);
  return stub.fetch(fwd);
}

/* ------------------------------------------------------------------ */
/*  업비트 시세 프록시                                                  */
/* ------------------------------------------------------------------ */

const TICKER_KEYS = ['BTC', 'ETH', 'SOL', 'XRP', 'XLM'];

async function handleTicker(env) {
  const markets = env.TICKER_MARKETS || 'KRW-BTC,KRW-ETH,KRW-SOL,KRW-XRP,KRW-XLM';
  const ttl = intVar(env.TICKER_CACHE_TTL, 10, 1, 60);
  const upbit = 'https://api.upbit.com/v1/ticker?markets=' + encodeURIComponent(markets);

  let res;
  try {
    res = await fetch(upbit, {
      headers: { accept: 'application/json' },
      cf: { cacheTtl: ttl, cacheEverything: true },
    });
  } catch (err) {
    return json({ ok: false, source: 'upbit', error: 'upbit_unreachable', at: Date.now() });
  }
  if (!res.ok) {
    return json({ ok: false, source: 'upbit', error: 'upbit_http_' + res.status, at: Date.now() });
  }

  let arr;
  try {
    arr = await res.json();
  } catch (err) {
    return json({ ok: false, source: 'upbit', error: 'upbit_bad_json', at: Date.now() });
  }
  if (!Array.isArray(arr)) {
    return json({ ok: false, source: 'upbit', error: 'upbit_bad_shape', at: Date.now() });
  }

  const items = {};
  let n = 0;
  for (const t of arr) {
    if (!t || !t.market) continue;
    const key = String(t.market).split('-')[1];
    if (TICKER_KEYS.indexOf(key) < 0) continue;
    if (typeof t.trade_price !== 'number' || !isFinite(t.trade_price)) continue;
    const rate = typeof t.signed_change_rate === 'number' ? t.signed_change_rate : (t.change_rate || 0);
    const diff = typeof t.signed_change_price === 'number' ? t.signed_change_price : (t.change_price || 0);
    items[key] = {
      price: t.trade_price,
      changePct: rate * 100,
      changePrice: diff,
      ts: t.trade_timestamp || 0,
    };
    n++;
  }
  if (!n) return json({ ok: false, source: 'upbit', error: 'upbit_empty', at: Date.now() });
  return new Response(
    JSON.stringify({ ok: true, source: 'upbit', at: Date.now(), items }),
    {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + ttl },
    }
  );
}

async function handleCandles(env, url) {
  const market = (url.searchParams.get('market') || 'KRW-BTC').toUpperCase();
  const unit = intVar(url.searchParams.get('unit'), 1, 1, 240);
  const count = intVar(url.searchParams.get('count'), 30, 1, 200);
  if (!/^[A-Z]{2,10}-[A-Z0-9]{2,10}$/.test(market)) {
    return json({ ok: false, error: 'bad_market' }, 400);
  }
  const target = 'https://api.upbit.com/v1/candles/minutes/' + unit + '?market=' + market + '&count=' + count;
  try {
    const res = await fetch(target, {
      headers: { accept: 'application/json' },
      cf: { cacheTtl: 30, cacheEverything: true },
    });
    if (!res.ok) return json({ ok: false, source: 'upbit', error: 'upbit_http_' + res.status });
    const arr = await res.json();
    return new Response(JSON.stringify({ ok: true, source: 'upbit', market, unit, candles: arr }), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' },
    });
  } catch (err) {
    return json({ ok: false, source: 'upbit', error: 'upbit_unreachable' });
  }
}

/* ------------------------------------------------------------------ */
/*  아이디 (D1)                                                        */
/* ------------------------------------------------------------------ */

const HANDLE_RE = /^[a-z0-9_]{3,16}$/;

const encoder = new TextEncoder();

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function randomHex(bytes) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function hashPassword(password, saltHex, iterations) {
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function cleanNickname(nick) {
  const s = String(nick || '').replace(/[\u0000-\u001f<>]/g, '').trim();
  return s.slice(0, 12);
}

async function readJson(request) {
  const ct = request.headers.get('content-type') || '';
  if (ct.indexOf('application/json') < 0) return null;
  const text = await request.text();
  if (text.length > 4096) return null;
  try {
    return JSON.parse(text);
  } catch (err) {
    return null;
  }
}

function bearer(request) {
  const h = request.headers.get('authorization') || '';
  const m = /^Bearer\s+([a-f0-9]{16,128})$/i.exec(h.trim());
  return m ? m[1].toLowerCase() : '';
}

async function createSession(env, handle) {
  const days = intVar(env.SESSION_DAYS, 30, 1, 365);
  const token = randomHex(24);
  const now = new Date();
  const expires = new Date(now.getTime() + days * 86400000);
  await env.DB.prepare('INSERT INTO sessions (token, handle, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, handle, expires.toISOString(), now.toISOString())
    .run();
  return { token, expires_at: expires.toISOString() };
}

async function handleSignup(request, env) {
  if (!env.DB) return json({ ok: false, error: 'db_not_configured' }, 503);
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: 'bad_body' }, 400);

  const handle = String(body.handle || '').trim().toLowerCase();
  const password = String(body.password || '');
  const nickname = cleanNickname(body.nickname);

  if (!HANDLE_RE.test(handle)) return json({ ok: false, error: 'bad_handle' }, 400);
  if (password.length < 6 || password.length > 72) return json({ ok: false, error: 'bad_password' }, 400);
  if (nickname.length < 2) return json({ ok: false, error: 'bad_nickname' }, 400);

  const exists = await env.DB.prepare('SELECT handle FROM users WHERE handle = ?').bind(handle).first();
  if (exists) return json({ ok: false, error: 'handle_taken' }, 409);

  const salt = randomHex(16);
  const iterations = intVar(env.KDF_ITERATIONS, 50000, 1000, 200000);
  const hash = await hashPassword(password, salt, iterations);
  const now = new Date().toISOString();

  try {
    await env.DB.prepare(
      'INSERT INTO users (handle, pw_hash, pw_salt, pw_iter, nickname, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(handle, hash, salt, iterations, nickname, now)
      .run();
  } catch (err) {
    const msg = String((err && err.message) || err);
    if (msg.indexOf('UNIQUE') >= 0) return json({ ok: false, error: 'handle_taken' }, 409);
    return json({ ok: false, error: 'signup_failed', detail: msg }, 500);
  }

  const session = await createSession(env, handle);
  return json({ ok: true, handle, nickname, token: session.token, expires_at: session.expires_at });
}

async function handleLogin(request, env) {
  if (!env.DB) return json({ ok: false, error: 'db_not_configured' }, 503);
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: 'bad_body' }, 400);

  const handle = String(body.handle || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!HANDLE_RE.test(handle) || !password) return json({ ok: false, error: 'bad_credentials' }, 400);

  const row = await env.DB.prepare(
    'SELECT handle, pw_hash, pw_salt, pw_iter, nickname FROM users WHERE handle = ?'
  )
    .bind(handle)
    .first();
  if (!row) return json({ ok: false, error: 'bad_credentials' }, 401);

  const iterations = intVar(row.pw_iter, 50000, 1000, 200000);
  const hash = await hashPassword(password, row.pw_salt, iterations);
  if (!safeEqualHex(hash, row.pw_hash)) return json({ ok: false, error: 'bad_credentials' }, 401);

  const session = await createSession(env, handle);
  return json({ ok: true, handle: row.handle, nickname: row.nickname, token: session.token, expires_at: session.expires_at });
}

async function handleLogout(request, env) {
  if (!env.DB) return json({ ok: true });
  const token = bearer(request);
  if (token) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
  }
  return json({ ok: true });
}

async function handleMe(request, env) {
  if (!env.DB) return json({ ok: false, error: 'db_not_configured' }, 503);
  const token = bearer(request);
  if (!token) return json({ ok: false, error: 'no_token' }, 401);

  const row = await env.DB.prepare(
    'SELECT s.handle, s.expires_at, u.nickname FROM sessions s JOIN users u ON u.handle = s.handle WHERE s.token = ?'
  )
    .bind(token)
    .first();
  if (!row) return json({ ok: false, error: 'bad_token' }, 401);
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return json({ ok: false, error: 'expired' }, 401);
  }
  return json({ ok: true, handle: row.handle, nickname: row.nickname, expires_at: row.expires_at });
}

/* ------------------------------------------------------------------ */
/*  Room — 방 하나 = Durable Object 하나                                */
/* ------------------------------------------------------------------ */

function r1(n) {
  return Math.round(n * 10) / 10;
}

function clampNum(n, min, max, fallback) {
  const v = Number(n);
  if (!isFinite(v)) return fallback;
  return v < min ? min : (v > max ? max : v);
}

export class Room {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.players = new Map();   // id -> { id, nick, look, x, z, r, lastChat, lastPersist, seen }
    this.recent = [];           // 최근 채팅 (새로 온 사람에게 보여 줌)
    this.nextId = 1;
    this.dirty = new Set();
    this.flushTimer = null;
    this.restored = false;
    this.room = 'room-1';

    this.state.blockConcurrencyWhile(async () => {
      try {
        const saved = await this.state.storage.get('room');
        if (typeof saved === 'string' && saved) this.room = saved;
      } catch (err) { /* 첫 실행 */ }
    });
  }

  capacity() {
    return roomCapacity(this.env);
  }

  chatMax() {
    return intVar(this.env.CHAT_MAX_LEN, 200, 20, 1000);
  }

  posBroadcastMs() {
    return intVar(this.env.POS_BROADCAST_MS, 50, 20, 500);
  }

  count() {
    return this.players.size;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const headerRoom = request.headers.get('x-room-name');
    if (headerRoom && headerRoom !== this.room) {
      this.room = headerRoom;
      if (this.state.storage) this.state.storage.put('room', headerRoom).catch(() => {});
    }
    this.restore();

    if (url.pathname === '/_count') {
      return json({ ok: true, room: this.room, count: this.state.getWebSockets().length, players: this.count(), capacity: this.capacity() });
    }
    if (url.pathname === '/_info') {
      const list = [];
      for (const p of this.players.values()) list.push({ id: p.id, nick: p.nick, x: r1(p.x), z: r1(p.z) });
      return json({ ok: true, room: this.room, capacity: this.capacity(), players: list });
    }
    if (url.pathname === '/ws') return this.handleUpgrade(request);
    return json({ ok: false, error: 'not_found' }, 404);
  }

  handleUpgrade(request) {
    const upgrade = (request.headers.get('Upgrade') || '').toLowerCase();
    if (upgrade !== 'websocket') return json({ ok: false, error: 'expected_websocket' }, 426);

    const sockets = this.state.getWebSockets();
    const cap = this.capacity();
    if (sockets.length >= cap) {
      return json({ ok: false, error: 'room_full', room: this.room, count: sockets.length, capacity: cap }, 409);
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.state.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  // 하이버네이션에서 깨어났을 때 살아 있는 소켓의 attachment 로 상태를 복구
  restore() {
    if (this.restored) return;
    this.restored = true;
    let sockets = [];
    try { sockets = this.state.getWebSockets(); } catch (err) { sockets = []; }
    for (const ws of sockets) {
      let a = null;
      try { a = ws.deserializeAttachment(); } catch (err) { a = null; }
      if (!a || a.id == null) continue;
      this.players.set(a.id, {
        id: a.id,
        nick: a.nick || 'anon',
        look: a.look | 0,
        x: clampNum(a.x, -1850, 1850, 1200),
        z: clampNum(a.z, -1500, 2640, 1200),
        r: clampNum(a.r, -7, 7, 0),
        ws,
        lastChat: 0,
        lastPersist: 0,
        seen: Date.now(),
      });
      if (a.id >= this.nextId) this.nextId = a.id + 1;
    }
  }

  send(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (err) { /* 닫힌 소켓 */ }
  }

  broadcast(obj, exceptId) {
    let sockets = [];
    try { sockets = this.state.getWebSockets(); } catch (err) { return; }
    const text = JSON.stringify(obj);
    for (const ws of sockets) {
      let a = null;
      try { a = ws.deserializeAttachment(); } catch (err) { a = null; }
      if (a && a.id != null && exceptId != null && a.id === exceptId) continue;
      try { ws.send(text); } catch (err) { /* 무시 */ }
    }
  }

  roomInfoPayload() {
    return { t: 'roomInfo', room: this.room, count: this.count(), capacity: this.capacity() };
  }

  broadcastRoomInfo() {
    this.broadcast(this.roomInfoPayload());
  }

  playerList() {
    const out = [];
    for (const p of this.players.values()) {
      out.push({ id: p.id, nick: p.nick, look: p.look, x: r1(p.x), z: r1(p.z), r: Math.round(p.r * 100) / 100 });
    }
    return out;
  }

  async webSocketMessage(ws, message) {
    this.restore();
    let m;
    try { m = JSON.parse(typeof message === 'string' ? message : ''); } catch (err) { return; }
    if (!m || typeof m.t !== 'string') return;

    switch (m.t) {
      case 'hello': return this.onHello(ws, m);
      case 'move': return this.onMove(ws, m);
      case 'chat': return this.onChat(ws, m);
      case 'ping': return this.send(ws, { t: 'pong', ts: Date.now() });
      default: return;
    }
  }

  onHello(ws, m) {
    let a = null;
    try { a = ws.deserializeAttachment(); } catch (err) { a = null; }

    if (a && a.id != null) {
      // 이미 들어온 소켓 — 닉네임/외모만 갱신
      const p = this.players.get(a.id);
      if (p) {
        p.nick = cleanNickname(m.nickname) || p.nick;
        p.look = clampNum(m.look, 0, 7, p.look) | 0;
      }
      this.send(ws, { t: 'welcome', id: a.id, room: this.room, count: this.count(), capacity: this.capacity(), players: this.playerList(), recent: this.recent });
      return;
    }

    const nick = cleanNickname(m.nickname) || 'anon-' + (1000 + Math.floor(Math.random() * 9000));
    const look = clampNum(m.look, 0, 7, 0) | 0;
    const x = clampNum(m.x, -1800, 1800, 1200);
    const z = clampNum(m.z, -1450, 2600, 1200);
    const r = clampNum(m.r, -7, 7, 0);

    const id = this.nextId++;
    const p = { id, nick, look, x, z, r, ws, lastChat: 0, lastPersist: Date.now(), seen: Date.now() };
    this.players.set(id, p);
    try {
      ws.serializeAttachment({ id, nick, look, x: r1(x), z: r1(z), r: Math.round(r * 100) / 100 });
    } catch (err) { /* 무시 */ }

    this.send(ws, {
      t: 'welcome',
      id,
      room: this.room,
      count: this.count(),
      capacity: this.capacity(),
      players: this.playerList(),
      recent: this.recent,
    });
    this.broadcast({ t: 'join', p: { id, nick, look, x: r1(x), z: r1(z), r: Math.round(r * 100) / 100 } }, id);
    this.broadcastRoomInfo();
  }

  onMove(ws, m) {
    let a = null;
    try { a = ws.deserializeAttachment(); } catch (err) { a = null; }
    if (!a || a.id == null) return;
    const p = this.players.get(a.id);
    if (!p) return;

    p.x = clampNum(m.x, -1800, 1800, p.x);
    p.z = clampNum(m.z, -1450, 2600, p.z);
    p.r = clampNum(m.r, -7, 7, p.r);
    p.seen = Date.now();
    this.dirty.add(p.id);

    // 하이버네이션 대비 위치를 2초에 한 번만 저장
    const now = Date.now();
    if (now - p.lastPersist > 2000) {
      p.lastPersist = now;
      try {
        ws.serializeAttachment({ id: p.id, nick: p.nick, look: p.look, x: r1(p.x), z: r1(p.z), r: Math.round(p.r * 100) / 100 });
      } catch (err) { /* 무시 */ }
    }
    this.scheduleFlush();
  }

  scheduleFlush() {
    const now = Date.now();
    const gap = this.posBroadcastMs();
    if (now - (this.lastFlushAt || 0) >= gap) {
      this.flushPositions();
      return;
    }
    if (this.flushTimer) return;
    const wait = Math.max(8, gap - (now - (this.lastFlushAt || 0)));
    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.flushPositions();
    }, wait);
  }

  flushPositions() {
    this.lastFlushAt = Date.now();
    if (!this.dirty.size) return;
    const arr = [];
    for (const id of this.dirty) {
      const p = this.players.get(id);
      if (!p) continue;
      arr.push([id, r1(p.x), r1(p.z), Math.round(p.r * 100) / 100]);
    }
    this.dirty.clear();
    if (arr.length) this.broadcast({ t: 'pos', p: arr });
  }

  onChat(ws, m) {
    let a = null;
    try { a = ws.deserializeAttachment(); } catch (err) { a = null; }
    if (!a || a.id == null) return;
    const p = this.players.get(a.id);
    if (!p) return;

    const now = Date.now();
    const gap = intVar(this.env.CHAT_MIN_INTERVAL_MS, 1000, 0, 10000);
    if (now - p.lastChat < gap) {
      this.send(ws, { t: 'chatBlocked', reason: 'too_fast' });
      return;
    }
    const max = this.chatMax();
    const text = String(m.text == null ? '' : m.text)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);
    if (!text) return;

    p.lastChat = now;
    const msg = { t: 'chat', id: p.id, nick: p.nick, text, ts: now };
    this.recent.push({ id: p.id, nick: p.nick, text, ts: now });
    if (this.recent.length > 20) this.recent.shift();
    this.broadcast(msg);
  }

  async webSocketClose(ws, code, reason, wasClean) {
    this.dropSocket(ws);
    try { ws.close(code || 1000, reason || ''); } catch (err) { /* 무시 */ }
  }

  async webSocketError(ws) {
    this.dropSocket(ws);
  }

  dropSocket(ws) {
    this.restore();
    let a = null;
    try { a = ws.deserializeAttachment(); } catch (err) { a = null; }
    if (!a || a.id == null) return;
    if (!this.players.has(a.id)) return;
    this.players.delete(a.id);
    this.dirty.delete(a.id);
    this.broadcast({ t: 'left', id: a.id });
    this.broadcastRoomInfo();
  }
}
