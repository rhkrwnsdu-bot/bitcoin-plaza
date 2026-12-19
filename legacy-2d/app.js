/* 비트코인 광장 — 클라이언트
 * 단일 <canvas> 2D 소프트웨어 3D (WebGL 없음) · 멀티플레이 WebSocket
 * 문구는 i18n.js 에 모아 두었습니다.
 */
(function () {
  'use strict';

  /* =========================================================
     언어 / 문구
     ========================================================= */
  var I18N = window.PLAZA_I18N || { ko: {}, en: {} };
  var LANG = 'ko';
  try { var savedLang = localStorage.getItem('plaza.lang'); if (savedLang === 'en' || savedLang === 'ko') LANG = savedLang; } catch (e) {}

  function t(key, vars) {
    var table = I18N[LANG] || I18N.ko || {};
    var s = table[key];
    if (s == null) s = (I18N.ko || {})[key];
    if (s == null) s = key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  }

  function applyI18n() {
    document.documentElement.lang = LANG;
    document.title = t('meta.title');
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    var htmls = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmls.length; j++) htmls[j].innerHTML = t(htmls[j].getAttribute('data-i18n-html'));
    var phs = document.querySelectorAll('[data-i18n-ph]');
    for (var k = 0; k < phs.length; k++) phs[k].setAttribute('placeholder', t(phs[k].getAttribute('data-i18n-ph')));
    chatInput.placeholder = t('chat.placeholder');
    langKo.classList.toggle('on', LANG === 'ko');
    langEn.classList.toggle('on', LANG === 'en');
    langBtn.textContent = LANG === 'ko' ? 'EN' : '한';
    helpRoom.textContent = t('help.room', { cap: CFG.capacity });
    if (authSheet.hidden === false) authMsg.textContent = '';
    updateWhoLine();
    refreshRoomChip();
    drawLed();
    setArchTitle();
  }

  /* =========================================================
     DOM
     ========================================================= */
  var stageEl = document.getElementById('stage');
  var entryEl = document.getElementById('entry');
  var langsEl = document.getElementById('langs');
  var langKo = document.getElementById('langKo');
  var langEn = document.getElementById('langEn');
  var langBtn = document.getElementById('langBtn');
  var nickInput = document.getElementById('nickInput');
  var enterBtn = document.getElementById('enterBtn');
  var accountBtn = document.getElementById('accountBtn');
  var whoLine = document.getElementById('whoLine');
  var roomChip = document.getElementById('roomChip');
  var roomText = document.getElementById('roomText');
  var chatBtn = document.getElementById('chatBtn');
  var chatBadge = document.getElementById('chatBadge');
  var chatBar = document.getElementById('chatBar');
  var chatInput = document.getElementById('chatInput');
  var chatSend = document.getElementById('chatSend');
  var toastEl = document.getElementById('toast');
  var stickEl = document.getElementById('stick');
  var knobEl = document.getElementById('knob');
  var helpBtn = document.getElementById('helpBtn');
  var helpSheet = document.getElementById('helpSheet');
  var helpClose = document.getElementById('helpClose');
  var helpRoom = document.getElementById('helpRoom');
  var authSheet = document.getElementById('authSheet');
  var authClose = document.getElementById('authClose');
  var authLogout = document.getElementById('authLogout');
  var authSubmit = document.getElementById('authSubmit');
  var authMsg = document.getElementById('authMsg');
  var authHandle = document.getElementById('authHandle');
  var authPass = document.getElementById('authPass');
  var authNick = document.getElementById('authNick');
  var authNickField = document.getElementById('authNickField');
  var authNote = document.getElementById('authNote');
  var tabLogin = document.getElementById('tabLogin');
  var tabSignup = document.getElementById('tabSignup');

  /* =========================================================
     설정 (서버 /api/config 로 채워짐)
     ========================================================= */
  var CFG = { capacity: 50, chatMax: 200, auth: false, tickerPollMs: 15000 };

  /* =========================================================
     캔버스 · 카메라 · 투영
     ========================================================= */
  var cvs = document.createElement('canvas');
  var ctx = cvs.getContext('2d', { alpha: false });
  stageEl.appendChild(cvs);

  var VW = 1, VH = 1, PS = 1, HALF_W = 0.5, HALF_H = 0.5;
  var FOCAL = 600, FOV = 62, NEAR = 6;
  var DPR_CAP = 2, dprScale = 1;
  var FOG_NEAR = 1600, FOG_FAR = 4200;
  var SUNX = -0.42, SUNY = 0.79, SUNZ = 0.44;

  var VX = 0, VY = 200, VZ = 1400;
  var FX = 0, FY = -0.2, FZ = -1;
  var RX = 1, RY = 0, RZ = 0;
  var UX = 0, UY = 1, UZ = 0;

  function fitRenderer() {
    var w = stageEl.clientWidth || window.innerWidth;
    var h = stageEl.clientHeight || window.innerHeight;
    if (w < 2 || h < 2) return;
    var dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP) * dprScale;
    dpr = Math.max(0.7, dpr);
    VW = w; VH = h;
    cvs.width = Math.max(2, Math.round(w * dpr));
    cvs.height = Math.max(2, Math.round(h * dpr));
    cvs.style.width = '100%';
    cvs.style.height = '100%';
    PS = cvs.width / w;
    HALF_W = w / 2;
    HALF_H = h / 2;
    FOCAL = (VH * 0.5) / Math.tan((w < h ? FOV : FOV - 4) * Math.PI / 360);
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist2(ax, az, bx, bz) { var dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); }

  var cam = { x: 0, z: 900, yaw: 0, pitch: -0.245, dist: 520 };

  function updateCam() {
    var tx = cam.x, ty = 104, tz = cam.z;
    var s1 = Math.sin(cam.yaw), c1 = Math.cos(cam.yaw);
    var sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
    FX = s1 * cp; FY = sp; FZ = -c1 * cp;
    VX = tx - FX * cam.dist;
    VY = ty - FY * cam.dist;
    VZ = tz - FZ * cam.dist;
    // 카메라가 광장 밖(아치·화단 밖)으로 나가지 않게
    VX = clamp(VX, BOUND.x0 + 60, BOUND.x1 - 60);
    VZ = clamp(VZ, BOUND.z0 + 60, BOUND.z1 - 60);
    if (VY < 24) VY = 24;
    // 카메라 → 캐릭터를 바라보도록 시선 재계산
    var dx = tx - VX, dy = ty - VY, dz = tz - VZ;
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    FX = dx / len; FY = dy / len; FZ = dz / len;
    var fl = Math.sqrt(FX * FX + FZ * FZ) || 1e-6;
    RX = -FZ / fl; RY = 0; RZ = FX / fl;
    UX = -FY * RZ; UY = -FZ * RX + FX * RZ; UZ = FY * RX;
  }

  var PROJ = { sx: new Float64Array(10), sy: new Float64Array(10), n: 0 };

  function projectPoint(x, y, z, out) {
    var dx = x - VX, dy = y - VY, dz = z - VZ;
    var zc = dx * FX + dy * FY + dz * FZ;
    if (zc < NEAR) return -1;
    out.x = HALF_W + FOCAL * (dx * RX + dy * RY + dz * RZ) / zc;
    out.y = HALF_H - FOCAL * (dx * UX + dy * UY + dz * UZ) / zc;
    out.z = zc;
    return zc;
  }
  var _p0 = { x: 0, y: 0, z: 0 }, _p1 = { x: 0, y: 0, z: 0 };

  // 카메라 공간 다각형 근평면 클리핑 → 화면 좌표
  function clipProject(cx, cy, cz, n, out) {
    var px = [], py = [], pz = [];
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n;
      var az = cz[i], bz = cz[j];
      var ain = az >= NEAR, bin = bz >= NEAR;
      if (ain) { px.push(cx[i]); py.push(cy[i]); pz.push(az); }
      if (ain !== bin) {
        var t = (NEAR - az) / (bz - az);
        px.push(cx[i] + (cx[j] - cx[i]) * t);
        py.push(cy[i] + (cy[j] - cy[i]) * t);
        pz.push(NEAR);
      }
    }
    var m = px.length;
    if (m < 3) return 0;
    for (var k = 0; k < m; k++) {
      out.sx[k] = HALF_W + FOCAL * px[k] / pz[k];
      out.sy[k] = HALF_H - FOCAL * py[k] / pz[k];
    }
    out.n = m;
    return m;
  }

  /* =========================================================
     색 · 안개
     ========================================================= */
  function rgbOf(hex) { return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }

  function shadeColor(hex, nx, ny, nz, depth) {
    var c = rgbOf(hex);
    var ndl = nx * SUNX + ny * SUNY + nz * SUNZ;
    if (ndl < 0) ndl = 0;
    var amb = 0.34 + 0.20 * (0.5 + 0.5 * ny);
    var k = amb + 0.48 * ndl;
    if (k > 1.0) k = 1.0;
    var r = c[0] * k, g = c[1] * k, b = c[2] * k;
    var f = (depth - FOG_NEAR) / (FOG_FAR - FOG_NEAR);
    if (f > 0) {
      if (f > 1) f = 1;
      r += (20 - r) * f; g += (14 - g) * f; b += (40 - b) * f;
    }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  /* =========================================================
     텍스처 (외부 이미지 없음 — 전부 캔버스로 그림)
     ========================================================= */
  function mkCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function canvasTex(w, h, draw) {
    var c = mkCanvas(w, h);
    draw(c.getContext('2d'), w, h);
    return c;
  }
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  var FONT_PIX = '"Galmuri11","Pretendard","Apple SD Gothic Neo",monospace';
  var FONT_BODY = '"Pretendard","Apple SD Gothic Neo",system-ui,sans-serif';
  var FONT_DISP = '"Black Han Sans","Pretendard",sans-serif';
  var FONT_MONO = '"JetBrains Mono",ui-monospace,SFMono-Regular,monospace';

  function fitFont(g, text, base, maxW, weight, fam) {
    var size = base;
    g.font = weight + ' ' + size + 'px ' + fam;
    var w = g.measureText(text).width;
    if (w > maxW) size = Math.max(12, Math.floor(base * maxW / w));
    g.font = weight + ' ' + size + 'px ' + fam;
    return size;
  }

  // 밤하늘 도시 실루엣 (원기둥 텍스처)
  var skylineTex = canvasTex(2048, 256, function (g, w, h) {
    var s = 11;
    function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    g.clearRect(0, 0, w, h);
    var x = 0;
    while (x < w) {
      var bw = 26 + rnd() * 70, bh = 46 + rnd() * 170;
      if (x + bw > w) bw = w - x;
      g.fillStyle = rnd() < 0.5 ? 'rgba(9,13,27,.96)' : 'rgba(6,9,18,.96)';
      g.fillRect(x, h - bh, bw, bh);
      if (rnd() < 0.3) {
        g.fillRect(x + bw / 2 - 1, h - bh - 16, 2, 16);
        g.fillStyle = 'rgba(255,90,74,.85)';
        g.fillRect(x + bw / 2 - 2, h - bh - 20, 4, 4);
      }
      for (var wy = h - bh + 6; wy < h - 6; wy += 7) {
        for (var wx = x + 4; wx < x + bw - 4; wx += 6) {
          if (rnd() < 0.22) {
            g.fillStyle = rnd() < 0.7 ? 'rgba(255,205,130,.45)' : 'rgba(150,190,255,.35)';
            g.fillRect(wx, wy, 3, 4);
          }
        }
      }
      x += bw + 2 + rnd() * 10;
    }
  });

  /* =========================================================
     장면 그래프 (작은 노드 트리)
     ========================================================= */
  function Node(parent) {
    this.x = 0; this.y = 0; this.z = 0;
    this.rx = 0; this.ry = 0; this.rz = 0;
    this.sx = 1; this.sy = 1; this.sz = 1;
    this.visible = true;
    this.vis = true;
    this.children = [];
    this.parent = parent || null;
    this.w = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    if (parent) parent.children.push(this);
  }
  Node.prototype.updateWorld = function () {
    var cx = Math.cos(this.rx), sx = Math.sin(this.rx);
    var cy = Math.cos(this.ry), sy = Math.sin(this.ry);
    var cz = Math.cos(this.rz), sz = Math.sin(this.rz);
    var m00 = (cy * cz + sy * sx * sz) * this.sx;
    var m01 = (-cy * sz + sy * sx * cz) * this.sy;
    var m02 = (sy * cx) * this.sz;
    var m10 = (cx * sz) * this.sx;
    var m11 = (cx * cz) * this.sy;
    var m12 = (-sx) * this.sz;
    var m20 = (-sy * cz + cy * sx * sz) * this.sx;
    var m21 = (sy * sz + cy * sx * cz) * this.sy;
    var m22 = (cy * cx) * this.sz;
    var px = this.x, py = this.y, pz = this.z;
    var w = this.w, p = this.parent;
    if (!p) {
      w[0] = m00; w[1] = m01; w[2] = m02;
      w[3] = m10; w[4] = m11; w[5] = m12;
      w[6] = m20; w[7] = m21; w[8] = m22;
      w[9] = px; w[10] = py; w[11] = pz;
      this.vis = this.visible;
    } else {
      var q = p.w;
      w[0] = q[0] * m00 + q[1] * m10 + q[2] * m20;
      w[1] = q[0] * m01 + q[1] * m11 + q[2] * m21;
      w[2] = q[0] * m02 + q[1] * m12 + q[2] * m22;
      w[3] = q[3] * m00 + q[4] * m10 + q[5] * m20;
      w[4] = q[3] * m01 + q[4] * m11 + q[5] * m21;
      w[5] = q[3] * m02 + q[4] * m12 + q[5] * m22;
      w[6] = q[6] * m00 + q[7] * m10 + q[8] * m20;
      w[7] = q[6] * m01 + q[7] * m11 + q[8] * m21;
      w[8] = q[6] * m02 + q[7] * m12 + q[8] * m22;
      w[9] = q[0] * px + q[1] * py + q[2] * pz + q[9];
      w[10] = q[3] * px + q[4] * py + q[5] * pz + q[10];
      w[11] = q[6] * px + q[7] * py + q[8] * pz + q[11];
      this.vis = p.vis && this.visible;
    }
    for (var i = 0; i < this.children.length; i++) this.children[i].updateWorld();
  };

  var root = new Node(null);

  var boxes = [];    // {node, w, h, d, color, glow}
  var planes = [];   // {node, w, h, tex, opacity}
  var glows = [];    // {node, color, size, opacity}

  function addBox(parent, color, w, h, d, x, bottom, z, glow) {
    var n = new Node(parent);
    n.x = x; n.y = bottom + h / 2; n.z = z;
    boxes.push({ node: n, w: w, h: h, d: d, color: color, glow: !!glow });
    return n;
  }
  function addPlane(parent, tex, w, h, x, y, z, rotY, opacity) {
    var n = new Node(parent);
    n.x = x; n.y = y; n.z = z; n.ry = rotY || 0;
    planes.push({ node: n, w: w, h: h, tex: tex, opacity: opacity == null ? 1 : opacity });
    return n;
  }
  function addGlow(parent, color, size, x, y, z, opacity) {
    var n = new Node(parent);
    n.x = x; n.y = y; n.z = z;
    glows.push({ node: n, color: color, size: size, opacity: opacity == null ? 0.5 : opacity });
    return n;
  }

  /* =========================================================
     텍스처 사각형 그리기 (원근 보정)
     ========================================================= */
  var TEX_EXPAND = 0;
  function drawTexTriangle(tex, u0, v0, sx0, sy0, u1, v1, sx1, sy1, u2, v2, sx2, sy2) {
    var dx1 = u1 - u0, dy1 = v1 - v0, dx2 = u2 - u0, dy2 = v2 - v0;
    var det = dx1 * dy2 - dx2 * dy1;
    if (det > -1e-6 && det < 1e-6) return;
    var ex1 = sx1 - sx0, ey1 = sy1 - sy0, ex2 = sx2 - sx0, ey2 = sy2 - sy0;
    var a = (ex1 * dy2 - ex2 * dy1) / det;
    var c = (dx1 * ex2 - dx2 * ex1) / det;
    var b = (ey1 * dy2 - ey2 * dy1) / det;
    var d = (dx1 * ey2 - dx2 * ey1) / det;
    var e = sx0 - a * u0 - c * v0;
    var f = sy0 - b * u0 - d * v0;
    var tw = tex.width, th = tex.height;
    var bx0 = Math.min(u0, u1, u2), bx1 = Math.max(u0, u1, u2);
    var by0 = Math.min(v0, v1, v2), by1 = Math.max(v0, v1, v2);
    if (bx1 <= 0 || by1 <= 0 || bx0 >= tw || by0 >= th) return;
    if (bx0 < 0) bx0 = 0;
    if (by0 < 0) by0 = 0;
    if (bx1 > tw) bx1 = tw;
    if (by1 > th) by1 = th;
    var bw = bx1 - bx0, bh = by1 - by0;
    if (bw < 0.5 || bh < 0.5) return;
    ctx.save();
    ctx.beginPath();
    if (TEX_EXPAND > 0) {
      var mx = (sx0 + sx1 + sx2) / 3, my = (sy0 + sy1 + sy2) / 3;
      var vx = sx0 - mx, vy = sy0 - my, vl = Math.sqrt(vx * vx + vy * vy) || 1;
      ctx.moveTo(sx0 + vx / vl * TEX_EXPAND, sy0 + vy / vl * TEX_EXPAND);
      vx = sx1 - mx; vy = sy1 - my; vl = Math.sqrt(vx * vx + vy * vy) || 1;
      ctx.lineTo(sx1 + vx / vl * TEX_EXPAND, sy1 + vy / vl * TEX_EXPAND);
      vx = sx2 - mx; vy = sy2 - my; vl = Math.sqrt(vx * vx + vy * vy) || 1;
      ctx.lineTo(sx2 + vx / vl * TEX_EXPAND, sy2 + vy / vl * TEX_EXPAND);
    } else {
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
    }
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(PS * a, PS * b, PS * c, PS * d, PS * e, PS * f);
    ctx.drawImage(tex, bx0, by0, bw, bh, bx0, by0, bw, bh);
    ctx.restore();
  }

  function drawTexturedPoly(pts, tex) {
    var n = pts.length, i, j;
    var anyIn = false, anyOut = false;
    for (i = 0; i < n; i++) { if (pts[i][2] >= NEAR) anyIn = true; else anyOut = true; }
    if (!anyIn) return;
    var poly = pts;
    if (anyOut) {
      poly = [];
      for (i = 0; i < n; i++) {
        j = (i + 1) % n;
        var a = pts[i], b = pts[j];
        var ain = a[2] >= NEAR, bin = b[2] >= NEAR;
        if (ain) poly.push(a);
        if (ain !== bin) {
          var tt = (NEAR - a[2]) / (b[2] - a[2]);
          poly.push([a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt, NEAR,
            a[3] + (b[3] - a[3]) * tt, a[4] + (b[4] - a[4]) * tt]);
        }
      }
      if (poly.length < 3) return;
    }
    var m = poly.length;
    var sx = [], sy = [], uu = [], vv = [];
    for (i = 0; i < m; i++) {
      var p = poly[i];
      var iz = FOCAL / p[2];
      sx.push(HALF_W + p[0] * iz);
      sy.push(HALF_H - p[1] * iz);
      uu.push(p[3]);
      vv.push(p[4]);
    }
    for (i = 1; i < m - 1; i++) {
      drawTexTriangle(tex, uu[0], vv[0], sx[0], sy[0], uu[i], vv[i], sx[i], sy[i], uu[i + 1], vv[i + 1], sx[i + 1], sy[i + 1]);
    }
  }

  /* =========================================================
     광장 건설
     ========================================================= */
  var BOUND = { x0: -1300, x1: 1300, z0: -1300, z1: 1300 };
  var BILL = { x: -150, z: -880, rot: 0.16 };
  var ARCH_Z = 1240;

  var COL = {
    ground: 0x141a2c,
    ground2: 0x1b2238,
    stone: 0x39425e,
    stone2: 0x2b3350,
    metal: 0x475270,
    metal2: 0x252d45,
    screen: 0x0a1222,
    hedge: 0x23503a,
    lamp: 0xffd08a,
    gold: 0xd68c22,
    plinth: 0x3a2f52
  };

  var ledCanvas = mkCanvas(1024, 512);
  var archTex = null;
  var archPlanes = [];

  function screenBase(g, w, h) {
    g.fillStyle = '#060b16';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,150,220,.06)';
    for (var y = 0; y < h; y += 6) g.fillRect(0, y, w, 1);
    g.strokeStyle = 'rgba(120,150,255,.16)';
    g.lineWidth = 3;
    g.strokeRect(4, 4, w - 8, h - 8);
  }

  function makeArchTex() {
    return canvasTex(1024, 200, function (g, w, h) {
      screenBase(g, w, h);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.save();
      g.shadowColor = 'rgba(247,147,26,.85)';
      g.shadowBlur = 22;
      g.fillStyle = '#ffe6a8';
      g.font = '400 ' + (LANG === 'ko' ? 78 : 64) + 'px ' + (LANG === 'ko' ? FONT_DISP : FONT_MONO);
      g.fillText(t('entry.title'), w / 2, h * 0.44);
      g.restore();
      g.font = '400 26px ' + FONT_PIX;
      g.fillStyle = '#9fb0cc';
      g.fillText('BITCOIN PLAZA', w / 2, h * 0.78);
    });
  }

  (function buildPlaza() {
    // 바닥
    // 둘레 벽 + 화단
    (function edges() {
      var seg = 6, i;
      for (i = 0; i < seg; i++) {
        var x = -1100 + i * 440;
        // 북/남 화단
        var gN = new Node(root); gN.x = x; gN.z = -1300;
        addBox(gN, COL.stone, 400, 14, 48, 0, 0, 0);
        addBox(gN, COL.hedge, 386, 40, 38, 0, 14, 0);
        var gS = new Node(root); gS.x = x; gS.z = 1300;
        addBox(gS, COL.stone, 400, 14, 48, 0, 0, -0);
        addBox(gS, COL.hedge, 386, 40, 38, 0, 14, 0);
        // 동/서 화단
        var gW = new Node(root); gW.x = -1300; gW.z = x; gW.ry = Math.PI / 2;
        addBox(gW, COL.stone, 400, 14, 48, 0, 0, 0);
        addBox(gW, COL.hedge, 386, 40, 38, 0, 14, 0);
        var gE = new Node(root); gE.x = 1300; gE.z = x; gE.ry = Math.PI / 2;
        addBox(gE, COL.stone, 400, 14, 48, 0, 0, 0);
        addBox(gE, COL.hedge, 386, 40, 38, 0, 14, 0);
      }
    })();

    // 가로등
    (function lamps() {
      var L = [
        [-620, -620], [620, -620], [-620, 620], [620, 620],
        [-420, -1020], [420, -1020], [-960, 0], [960, 0],
        [-1100, -1100], [1100, -1100], [-1100, 1100], [1100, 1100]
      ];
      for (var i = 0; i < L.length; i++) {
        var g = new Node(root);
        g.x = L[i][0]; g.z = L[i][1];
        addBox(g, COL.stone2, 18, 190, 18, 0, 0, 0);
        addBox(g, COL.lamp, 24, 26, 24, 0, 190, 0, true);
        addGlow(g, 0xffb060, 190, 0, 204, 0, 0.5);
      }
    })();

    // 가운데 ₿ 표지 (천천히 회전)
    (function center() {
      var g = new Node(root);
      g.x = 210; g.y = 250;
      addGlow(g, 0xff9a2b, 300, 0, 0, 0, 0.30);
      addGlow(g, 0x7d8cf8, 200, 0, -30, 0, 0.20);
      var glyph = canvasTex(256, 360, function (c, w, h) {
        c.save();
        c.shadowColor = 'rgba(255,150,40,.95)';
        c.shadowBlur = 34;
        c.fillStyle = '#ffb347';
        c.translate(w / 2, h / 2);
        c.scale(2.0, 2.0);
        c.translate(-50, -70);
        c.beginPath();
        c.moveTo(10, 18); c.lineTo(50, 18); c.arc(50, 43, 25, -Math.PI / 2, Math.PI / 2); c.lineTo(52, 68);
        c.arc(52, 97, 29, -Math.PI / 2, Math.PI / 2); c.lineTo(10, 126); c.closePath();
        c.moveTo(26, 30); c.lineTo(50, 30); c.arc(50, 43, 13, -Math.PI / 2, Math.PI / 2); c.lineTo(26, 56); c.closePath();
        c.moveTo(26, 81); c.lineTo(52, 81); c.arc(52, 97, 16, -Math.PI / 2, Math.PI / 2); c.lineTo(26, 113); c.closePath();
        c.fill('evenodd');
        c.fillRect(40, 4, 10, 22);
        c.fillRect(56, 4, 10, 22);
        c.fillRect(40, 104, 10, 36);
        c.fillRect(56, 104, 10, 36);
        c.restore();
      });
      centerPair = [addPlane(g, glyph, 96, 134, 0, 0, 0, 0, 0.95)];
      centerPair.push(addPlane(g, glyph, 96, 134, 0, 0, 0, Math.PI, 0.95));
    })();

    // 전광판
    (function billboard() {
      var g = new Node(root);
      g.x = BILL.x; g.z = BILL.z; g.ry = BILL.rot;
      addBox(g, COL.stone, 540, 16, 100, 0, 0, 0);
      addBox(g, COL.metal2, 28, 320, 28, -262, 0, -10);
      addBox(g, COL.metal2, 28, 320, 28, 262, 0, -10);
      addBox(g, COL.metal, 556, 286, 16, 0, 300, -6);
      addBox(g, COL.gold, 572, 12, 20, 0, 574, 0);
      addBox(g, COL.metal, 572, 12, 20, 0, 292, 0);
      addPlane(g, ledCanvas, 516, 258, 0, 442, 4.0, 0, 1);
      addGlow(g, 0x4b6fff, 380, 0, 442, 42, 0.16);
    })();

    // 입구 아치
    (function arch() {
      var g = new Node(root);
      g.z = ARCH_Z;
      addBox(g, COL.stone, 46, 30, 46, -200, 0, 0);
      addBox(g, COL.stone, 46, 30, 46, 200, 0, 0);
      addBox(g, COL.metal, 34, 180, 34, -200, 30, 0);
      addBox(g, COL.metal, 34, 180, 34, 200, 30, 0);
      addBox(g, COL.metal, 460, 92, 26, 0, 210, 0);
      addBox(g, COL.gold, 480, 10, 32, 0, 302, 0);
      archTex = makeArchTex();
      archPlanes.push(addPlane(g, archTex, 400, 78, 0, 256, 14.2, 0, 1));
      archPlanes.push(addPlane(g, archTex, 400, 78, 0, 256, -14.2, Math.PI, 1));
      addGlow(g, 0xffb060, 220, 0, 250, 20, 0.28);
    })();
  })();

  var centerPair = [null, null];

  function setArchTitle() {
    if (!archPlanes.length) return;
    archTex = makeArchTex();
    for (var i = 0; i < archPlanes.length; i++) {
      for (var j = 0; j < planes.length; j++) {
        if (planes[j].node === archPlanes[i]) planes[j].tex = archTex;
      }
    }
  }

  /* =========================================================
     캐릭터 리그
     ========================================================= */
  var faceTex = canvasTex(200, 190, function (g, w, h) {
    roundRect(g, 4, 4, w - 8, h - 8, 26);
    g.fillStyle = '#0c111c';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.12)';
    g.lineWidth = 3;
    g.stroke();
    for (var s = -1; s <= 1; s += 2) {
      var ex = w / 2 + s * 42, ey = h * 0.44;
      var eg = g.createRadialGradient(ex, ey, 3, ex, ey, 38);
      eg.addColorStop(0, '#fff6e2');
      eg.addColorStop(0.35, '#ffb347');
      eg.addColorStop(0.7, 'rgba(255,110,40,.55)');
      eg.addColorStop(1, 'rgba(255,110,40,0)');
      g.fillStyle = eg;
      g.beginPath();
      g.arc(ex, ey, 38, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(255,190,120,.85)';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(w / 2, h * 0.62, 34, 0.18 * Math.PI, 0.82 * Math.PI);
    g.stroke();
  });

  var LOOKS = [0xf7931a, 0x22c1c3, 0x8b6cf0, 0x35d07f, 0xf0568c, 0x3d8bff, 0xffc94a, 0xcfd8e6];
  function lookColor(i) { return LOOKS[((i | 0) % LOOKS.length + LOOKS.length) % LOOKS.length]; }

  function makeRig(look) {
    var base = lookColor(look);
    var dark = 0x000000;
    var r = { look: look | 0, color: base, phase: 0, walk: 0, facing: Math.PI };

    r.root = new Node(root);
    r.root.y = 0;

    r.legL = new Node(r.root); r.legL.x = -9; r.legL.y = 34;
    addBox(r.legL, base, 12, 34, 14, 0, -17, 0);
    addBox(r.legL, 0x2a1a08, 13, 7, 20, 0, -34, 2);
    r.legR = new Node(r.root); r.legR.x = 9; r.legR.y = 34;
    addBox(r.legR, base, 12, 34, 14, 0, -17, 0);
    addBox(r.legR, 0x2a1a08, 13, 7, 20, 0, -34, 2);

    r.upper = new Node(r.root);
    addBox(r.upper, base, 34, 40, 24, 0, 34, 0);
    addBox(r.upper, 0x2a1a08, 36, 5, 26, 0, 34, 0);
    r.armL = new Node(r.upper); r.armL.x = -21; r.armL.y = 72;
    addBox(r.armL, base, 9, 26, 10, 0, -26, 0);
    r.armR = new Node(r.upper); r.armR.x = 21; r.armR.y = 72;
    addBox(r.armR, base, 9, 26, 10, 0, -26, 0);

    r.head = new Node(r.upper); r.head.y = 74;
    addBox(r.head, base, 26, 26, 24, 0, 0, 0);
    addPlane(r.head, faceTex, 24, 23, 0, 13, 12.4, 0, 1);   // 얼굴판
    addBox(r.head, 0x1b2130, 3, 9, 3, 0, 24, 0);
    addBox(r.head, 0xffd08a, 7, 7, 7, 0, 32, 0, true);

    addGlow(r.root, base, 90, 0, 96, 8, 0.16);
    return r;
  }

  function poseRig(r, dt, moving) {
    var want = moving ? 1 : 0;
    r.walk += (want - r.walk) * Math.min(1, dt * 11);
    if (r.walk < 0.02) r.walk = want ? r.walk : 0;
    if (moving) r.phase += dt * 10.5;
    var A = r.walk;
    var s = Math.sin(r.phase) * 0.82 * A;
    r.legL.rx = s;
    r.legR.rx = -s;
    r.armL.rx = -s * 0.9;
    r.armR.rx = s * 0.9;
    r.upper.y = Math.abs(Math.sin(r.phase)) * 3.4 * A;
    r.upper.rz = Math.sin(r.phase) * 0.045 * A;
    r.head.rz = -Math.sin(r.phase) * 0.03 * A;
    r.root.x = r.x;
    r.root.z = r.z;
    r.root.ry = r.facing;
  }

  /* =========================================================
     플레이어 (나 + 다른 사람들)
     ========================================================= */
  var me = {
    id: null, nick: '', look: 0,
    x: 0, z: 900, facing: Math.PI, target: null,
    rig: null, bubble: null
  };
  var remotes = {};       // id -> player
  var remoteCount = 0;

  function makePlayer(id, nick, look, x, z, facing) {
    var p = {
      id: id, nick: nick, look: look | 0,
      x: x, z: z, tx: x, tz: z, facing: facing || 0, tf: facing || 0,
      rig: makeRig(look), bubble: null, alive: true
    };
    p.rig.x = x; p.rig.z = z; p.rig.facing = facing || 0;
    return p;
  }

  function removePlayer(id) {
    var p = remotes[id];
    if (!p) return;
    p.alive = false;
    // 노드 제거
    removeNodesOf(p.rig.root);
    delete remotes[id];
    remoteCount = 0;
    for (var k in remotes) if (Object.prototype.hasOwnProperty.call(remotes, k)) remoteCount++;
  }

  function removeNodesOf(node) {
    node.visible = false;
    node.vis = false;
    for (var i = 0; i < boxes.length; i++) if (boxes[i].node === node || isDescendant(boxes[i].node, node)) boxes[i].hidden = true;
    for (var j = 0; j < planes.length; j++) if (planes[j].node === node || isDescendant(planes[j].node, node)) planes[j].hidden = true;
    for (var k = 0; k < glows.length; k++) if (glows[k].node === node || isDescendant(glows[k].node, node)) glows[k].hidden = true;
  }
  function isDescendant(n, parent) {
    var p = n;
    while (p) { if (p === parent) return true; p = p.parent; }
    return false;
  }

  /* =========================================================
     렌더링
     ========================================================= */
  var items = [];
  var stars = [];
  (function initStars() {
    for (var i = 0; i < 420; i++) {
      var a = i * 2.39996, y = 0.08 + (i / 420) * 0.9;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      stars.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
  })();

  function drawSky() {
    var pitch = Math.asin(clamp(FY, -1, 1));
    var horizonY = HALF_H + FOCAL * Math.tan(pitch);
    var g = ctx.createLinearGradient(0, horizonY - FOCAL * 1.15, 0, horizonY);
    g.addColorStop(0, '#03050d');
    g.addColorStop(0.72, '#191131');
    g.addColorStop(1, '#4b2439');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);

    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (var i = 0; i < stars.length; i++) {
      var dx = stars[i][0], dy = stars[i][1], dz = stars[i][2];
      var zc = dx * FX + dy * FY + dz * FZ;
      if (zc <= 0.08) continue;
      var sx = HALF_W + FOCAL * (dx * RX + dy * RY + dz * RZ) / zc;
      var sy = HALF_H - FOCAL * (dx * UX + dy * UY + dz * UZ) / zc;
      if (sx > -2 && sx < VW + 2 && sy > -2 && sy < VH + 2) ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }

    // 도시 실루엣 (원기둥)
    var SR = 3600, SY0 = -60, SY1 = 900, SEG = 36, TWD = 2048, THT = 256;
    for (var si = 0; si < SEG; si++) {
      var a0 = si / SEG * Math.PI * 2, a1 = (si + 1) / SEG * Math.PI * 2;
      var x0 = Math.sin(a0) * SR, z0 = Math.cos(a0) * SR;
      var x1 = Math.sin(a1) * SR, z1 = Math.cos(a1) * SR;
      var cxm = (x0 + x1) * 0.5 - VX, czm = (z0 + z1) * 0.5 - VZ;
      if (cxm * FX + czm * FZ < -600) continue;
      var pts = [
        [x0 - VX, SY1 - VY, z0 - VZ, si / SEG * TWD, 0],
        [x1 - VX, SY1 - VY, z1 - VZ, (si + 1) / SEG * TWD, 0],
        [x1 - VX, SY0 - VY, z1 - VZ, (si + 1) / SEG * TWD, THT],
        [x0 - VX, SY0 - VY, z0 - VZ, si / SEG * TWD, THT]
      ];
      for (var k = 0; k < 4; k++) {
        var px = pts[k][0], py = pts[k][1], pz = pts[k][2];
        pts[k][0] = px * RX + py * RY + pz * RZ;
        pts[k][1] = px * UX + py * UY + pz * UZ;
        pts[k][2] = px * FX + py * FY + pz * FZ;
      }
      drawTexturedPoly(pts, skylineTex);
    }

    // 지평선 아래 바닥 기본색
    var yBase = Math.max(0, horizonY);
    if (yBase < VH) {
      var gb = ctx.createLinearGradient(0, yBase, 0, VH);
      gb.addColorStop(0, '#0a0c18');
      gb.addColorStop(1, '#10131f');
      ctx.fillStyle = gb;
      ctx.fillRect(0, yBase, VW, VH - yBase);
    }
  }

  function fillWorldQuad(x0, z0, x1, z1, color) {
    var cx = [0, 0, 0, 0], cy = [0, 0, 0, 0], cz = [0, 0, 0, 0];
    var pts = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]];
    var anyIn = false;
    for (var i = 0; i < 4; i++) {
      var dx = pts[i][0] - VX, dy = -VY, dz = pts[i][2] - VZ;
      cx[i] = dx * RX + dy * RY + dz * RZ;
      cy[i] = dx * UX + dy * UY + dz * UZ;
      cz[i] = dx * FX + dy * FY + dz * FZ;
      if (cz[i] >= NEAR) anyIn = true;
    }
    if (!anyIn) return;
    if (clipProject(cx, cy, cz, 4, PROJ) < 3) return;
    ctx.beginPath();
    ctx.moveTo(PROJ.sx[0], PROJ.sy[0]);
    for (var k = 1; k < PROJ.n; k++) ctx.lineTo(PROJ.sx[k], PROJ.sy[k]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawGround() {
    // 바닥 타일 (카메라 주변)
    var STEP = 200, R = 1000;
    var bx = Math.round(cam.x / STEP) * STEP;
    var bz = Math.round(cam.z / STEP) * STEP;
    for (var ix = -5; ix <= 5; ix++) {
      for (var iz = -5; iz <= 5; iz++) {
        var cx0 = bx + ix * STEP, cz0 = bz + iz * STEP;
        if (cx0 < BOUND.x0 - 100 || cx0 > BOUND.x1 || cz0 < BOUND.z0 - 100 || cz0 > BOUND.z1) continue;
        var odd = ((ix + iz) & 1) === 0;
        fillWorldQuad(cx0, cz0, cx0 + STEP, cz0 + STEP, odd ? 'rgba(34,42,66,.95)' : 'rgba(23,29,46,.95)');
      }
    }
    // 격자선
    ctx.lineWidth = 1;
    var gridCol = 'rgba(126,156,226,.22)';
    for (var gx = -1200; gx <= 1200; gx += 200) {
      strokeLine(gx, -1200, gx, 1200, gridCol);
    }
    for (var gz = -1200; gz <= 1200; gz += 200) {
      strokeLine(-1200, gz, 1200, gz, gridCol);
    }

    // 가운데 원형 문양
    strokeRing(0, 0, 300, 'rgba(247,147,26,.55)', 3);
    strokeRing(0, 0, 210, 'rgba(255,255,255,.12)', 2);
    strokeRing(0, 0, 460, 'rgba(125,140,248,.22)', 2);
  }

  // 월드 선분 → 화면 (근평면 클리핑)
  function toCam(x, y, z, out) {
    var dx = x - VX, dy = y - VY, dz = z - VZ;
    out[0] = dx * RX + dy * RY + dz * RZ;
    out[1] = dx * UX + dy * UY + dz * UZ;
    out[2] = dx * FX + dy * FY + dz * FZ;
  }
  var _ca = [0, 0, 0], _cb = [0, 0, 0];
  function strokeLine(x0, z0, x1, z1, color) {
    toCam(x0, 0, z0, _ca);
    toCam(x1, 0, z1, _cb);
    var a0 = _ca[2], b0 = _cb[2];
    if (a0 < NEAR && b0 < NEAR) return;
    var ax = _ca[0], ay = _ca[1], az = a0;
    var bx = _cb[0], by = _cb[1], bz = b0;
    if (az < NEAR) {
      var t0 = (NEAR - az) / (bz - az);
      ax += (bx - ax) * t0; ay += (by - ay) * t0; az = NEAR;
    } else if (bz < NEAR) {
      var t1 = (NEAR - bz) / (az - bz);
      bx += (ax - bx) * t1; by += (ay - by) * t1; bz = NEAR;
    }
    if (az < NEAR * 0.999 || bz < NEAR * 0.999) return;
    var sx0 = HALF_W + FOCAL * ax / az, sy0 = HALF_H - FOCAL * ay / az;
    var sx1 = HALF_W + FOCAL * bx / bz, sy1 = HALF_H - FOCAL * by / bz;
    if ((sx0 < -40 && sx1 < -40) || (sx0 > VW + 40 && sx1 > VW + 40)) return;
    if ((sy0 < -40 && sy1 < -40) || (sy0 > VH + 40 && sy1 > VH + 40)) return;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx1, sy1);
    ctx.stroke();
  }

  function strokeRing(cx, cz, r, color, width) {
    var seg = 48, last = null;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    var started = false;
    for (var i = 0; i <= seg; i++) {
      var a = i / seg * Math.PI * 2;
      var p = projectPoint(cx + Math.cos(a) * r, 2, cz + Math.sin(a) * r, _p0);
      if (p < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(_p0.x, _p0.y); started = true; }
      else ctx.lineTo(_p0.x, _p0.y);
    }
    ctx.stroke();
  }

  var BOX_FACES = [
    { n: [0, 0, 1], v: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
    { n: [0, 0, -1], v: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
    { n: [1, 0, 0], v: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
    { n: [-1, 0, 0], v: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] },
    { n: [0, 1, 0], v: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] }
  ];
  var CCX = [0, 0, 0, 0], CCY = [0, 0, 0, 0], CCZ = [0, 0, 0, 0];

  function collectBoxes() {
    for (var bi = 0; bi < boxes.length; bi++) {
      var b = boxes[bi];
      if (b.hidden) continue;
      var n = b.node;
      if (!n.vis) continue;
      var W = n.w;
      var dx = W[9] - VX, dy = W[10] - VY, dz = W[11] - VZ;
      var M0 = RX * W[0] + RY * W[3] + RZ * W[6], M1 = RX * W[1] + RY * W[4] + RZ * W[7], M2 = RX * W[2] + RY * W[5] + RZ * W[8];
      var M3 = UX * W[0] + UY * W[3] + UZ * W[6], M4 = UX * W[1] + UY * W[4] + UZ * W[7], M5 = UX * W[2] + UY * W[5] + UZ * W[8];
      var M6 = FX * W[0] + FY * W[3] + FZ * W[6], M7 = FX * W[1] + FY * W[4] + FZ * W[7], M8 = FX * W[2] + FY * W[5] + FZ * W[8];
      var M9 = RX * dx + RY * dy + RZ * dz;
      var M10 = UX * dx + UY * dy + UZ * dz;
      var M11 = FX * dx + FY * dy + FZ * dz;
      var bw = b.w, bh = b.h, bd = b.d;
      var rad = Math.sqrt(bw * bw + bh * bh + bd * bd) * 0.5;
      if (M11 + rad < NEAR) continue;
      if (M11 - rad > 4600) continue;
      for (var fi = 0; fi < 5; fi++) {
        var F = BOX_FACES[fi];
        var nx = F.n[0], ny = F.n[1], nz = F.n[2];
        var cnx = M0 * nx + M1 * ny + M2 * nz;
        var cny = M3 * nx + M4 * ny + M5 * nz;
        var cnz = M6 * nx + M7 * ny + M8 * nz;
        var fcx = nx * bw * 0.5, fcy = ny * bh * 0.5, fcz = nz * bd * 0.5;
        var ccx = M0 * fcx + M1 * fcy + M2 * fcz + M9;
        var ccy = M3 * fcx + M4 * fcy + M5 * fcz + M10;
        var ccz = M6 * fcx + M7 * fcy + M8 * fcz + M11;
        if (cnx * ccx + cny * ccy + cnz * ccz >= 0) continue;
        var allBehind = true;
        for (var k = 0; k < 4; k++) {
          var v = F.v[k];
          var lx = v[0] * bw, ly = v[1] * bh, lz = v[2] * bd;
          CCX[k] = M0 * lx + M1 * ly + M2 * lz + M9;
          CCY[k] = M3 * lx + M4 * ly + M5 * lz + M10;
          CCZ[k] = M6 * lx + M7 * ly + M8 * lz + M11;
          if (CCZ[k] >= NEAR) allBehind = false;
        }
        if (allBehind) continue;
        if (clipProject(CCX, CCY, CCZ, 4, PROJ) < 3) continue;
        var depth = ccz < NEAR ? NEAR + 1 : ccz;
        // 월드 공간 법선
        var wnx = W[0] * nx + W[1] * ny + W[2] * nz;
        var wny = W[3] * nx + W[4] * ny + W[5] * nz;
        var wnz = W[6] * nx + W[7] * ny + W[8] * nz;
        var col = b.glow ? rgbCss(b.color, depth) : shadeColor(b.color, wnx, wny, wnz, depth);
        items.push({ k: 0, d: depth, n: PROJ.n, sx: copyArr(PROJ.sx, PROJ.n), sy: copyArr(PROJ.sy, PROJ.n), c: col });
      }
    }
  }
  function copyArr(a, n) { var out = new Array(n); for (var i = 0; i < n; i++) out[i] = a[i]; return out; }

  function rgbCss(hex, depth) {
    var c = rgbOf(hex);
    var f = clamp((depth - FOG_NEAR) / (FOG_FAR - FOG_NEAR), 0, 1);
    return 'rgb(' + (c[0] + (20 - c[0]) * f | 0) + ',' + (c[1] + (14 - c[1]) * f | 0) + ',' + (c[2] + (40 - c[2]) * f | 0) + ')';
  }

  function collectPlanes() {
    for (var pi = 0; pi < planes.length; pi++) {
      var p = planes[pi];
      if (p.hidden) continue;
      var n = p.node;
      if (!n.vis) continue;
      var W = n.w;
      var nx = W[2], ny = W[5], nz = W[8];
      var tx = W[9], ty = W[10], tz = W[11];
      if (nx * (VX - tx) + ny * (VY - ty) + nz * (VZ - tz) <= 0) continue;
      var hw = p.w * 0.5, hh = p.h * 0.5;
      var ax = W[0] * hw, ay = W[3] * hw, az = W[6] * hw;
      var bx = W[1] * hh, by = W[4] * hh, bz = W[7] * hh;
      var corners = [
        [tx - ax + bx, ty - ay + by, tz - az + bz],
        [tx + ax + bx, ty + ay + by, tz + az + bz],
        [tx + ax - bx, ty + ay - by, tz + az - bz],
        [tx - ax - bx, ty - ay - by, tz - az - bz]
      ];
      var cam = [], sumZ = 0, minZ = 1e9;
      for (var k = 0; k < 4; k++) {
        var c = corners[k];
        var ddx = c[0] - VX, ddy = c[1] - VY, ddz = c[2] - VZ;
        var zc = ddx * FX + ddy * FY + ddz * FZ;
        cam.push([ddx * RX + ddy * RY + ddz * RZ, ddx * UX + ddy * UY + ddz * UZ, zc]);
        sumZ += zc;
        if (zc < minZ) minZ = zc;
      }
      if (minZ > 4600) continue;
      if (minZ < NEAR && sumZ / 4 < NEAR) continue;
      var depth = sumZ / 4;
      if (depth < NEAR) depth = NEAR + 1;
      items.push({ k: 1, d: depth, c: cam, tex: p.tex, op: archesOpacity(p.opacity) });
    }
  }
  function archesOpacity(o) { return o == null ? 1 : o; }

  function collectGlows() {
    for (var gi = 0; gi < glows.length; gi++) {
      var g = glows[gi];
      if (g.hidden) continue;
      var n = g.node;
      if (!n.vis) continue;
      var ddx = n.w[9] - VX, ddy = n.w[10] - VY, ddz = n.w[11] - VZ;
      var zc = ddx * FX + ddy * FY + ddz * FZ;
      if (zc < NEAR) continue;
      var sx = HALF_W + FOCAL * (ddx * RX + ddy * RY + ddz * RZ) / zc;
      var sy = HALF_H - FOCAL * (ddx * UX + ddy * UY + ddz * UZ) / zc;
      var r = g.size * FOCAL / zc * 0.5;
      if (r > 1600) r = 1600;
      if (sx + r < 0 || sx - r > VW || sy + r < 0 || sy - r > VH) continue;
      items.push({ k: 2, d: zc, sx: sx, sy: sy, r: r, col: g.color, op: g.opacity });
    }
  }

  var glowCache = {};
  function glowTexFor(col) {
    if (glowCache[col]) return glowCache[col];
    var c = mkCanvas(64, 64), g = c.getContext('2d');
    var r = (col >> 16) & 255, gg = (col >> 8) & 255, b = col & 255;
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    gr.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',1)');
    gr.addColorStop(0.35, 'rgba(' + r + ',' + gg + ',' + b + ',.42)');
    gr.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    glowCache[col] = c;
    return c;
  }

  function render() {
    updateCam();
    ctx.setTransform(PS, 0, 0, PS, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    drawSky();
    drawGround();

    // 그림자
    drawShadow(me.x, me.z, 30, 0.45);
    for (var rid in remotes) {
      if (!Object.prototype.hasOwnProperty.call(remotes, rid)) continue;
      var rp = remotes[rid];
      if (dist2(rp.x, rp.z, cam.x, cam.z) > 1500) continue;
      drawShadow(rp.x, rp.z, 30, 0.42);
    }

    root.updateWorld();

    items.length = 0;
    collectBoxes();
    collectPlanes();
    collectGlows();
    items.sort(function (a, b) { return b.d - a.d; });

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.k === 0) {
        ctx.beginPath();
        ctx.moveTo(it.sx[0], it.sy[0]);
        for (var j = 1; j < it.n; j++) ctx.lineTo(it.sx[j], it.sy[j]);
        ctx.closePath();
        ctx.fillStyle = it.c;
        ctx.fill();
      } else if (it.k === 1) {
        if (it.op < 1) ctx.globalAlpha = it.op;
        drawTexturedPoly([
          [it.c[0][0], it.c[0][1], it.c[0][2], 0, 0],
          [it.c[1][0], it.c[1][1], it.c[1][2], it.tex.width, 0],
          [it.c[2][0], it.c[2][1], it.c[2][2], it.tex.width, it.tex.height],
          [it.c[3][0], it.c[3][1], it.c[3][2], 0, it.tex.height]
        ], it.tex);
        if (it.op < 1) ctx.globalAlpha = 1;
      } else if (it.k === 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = it.op;
        ctx.drawImage(glowTexFor(it.col), it.sx - it.r, it.sy - it.r, it.r * 2, it.r * 2);
        ctx.restore();
      }
    }

    drawTags();
  }

  function drawShadow(x, z, r, op) {
    var seg = 14, started = false;
    ctx.beginPath();
    for (var i = 0; i <= seg; i++) {
      var a = i / seg * Math.PI * 2;
      var p = projectPoint(x + Math.cos(a) * r, 1.5, z + Math.sin(a) * r * 0.8, _p0);
      if (p < 0) { started = false; continue; }
      if (!started) { ctx.moveTo(_p0.x, _p0.y); started = true; }
      else ctx.lineTo(_p0.x, _p0.y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,0,0,' + op + ')';
    ctx.fill();
  }

  /* =========================================================
     이름표 · 말풍선 (2D 오버레이)
     ========================================================= */
  var tagList = [];
  function drawTags() {
    tagList.length = 0;
    var now = Date.now();
    for (var id in remotes) {
      if (!Object.prototype.hasOwnProperty.call(remotes, id)) continue;
      var p = remotes[id];
      var d = dist2(p.x, p.z, cam.x, cam.z);
      if (d > 1400) continue;
      var zc = projectPoint(p.x, 122, p.z, _p0);
      if (zc < 0) continue;
      if (_p0.x < -80 || _p0.x > VW + 80 || _p0.y < -60 || _p0.y > VH + 200) continue;
      tagList.push({ p: p, x: _p0.x, y: _p0.y, d: zc, me: false });
    }
    var selfZ = projectPoint(me.x, 122, me.z, _p1);
    if (selfZ >= 0) tagList.push({ p: me, x: _p1.x, y: _p1.y - 18, d: selfZ, me: true });

    tagList.sort(function (a, b) { return b.d - a.d; });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < tagList.length; i++) {
      var it = tagList[i];
      var label = it.p.nick + (it.me ? ' (' + t('name.you') + ')' : '');
      var fs = 12;
      ctx.font = '600 ' + fs + 'px ' + FONT_BODY;
      var w = ctx.measureText(label).width + 18;
      var h = 21;
      var x = it.x, y = it.y;
      ctx.globalAlpha = it.me ? 0.62 : 0.9;
      roundRect(ctx, x - w / 2, y - h / 2, w, h, 10);
      ctx.fillStyle = 'rgba(6,9,18,.72)';
      ctx.fill();
      ctx.strokeStyle = it.me ? 'rgba(247,147,26,.55)' : 'rgba(255,255,255,.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#' + ('000000' + lookColor(it.p.look).toString(16)).slice(-6);
      ctx.fillRect(x - w / 2 + 1.5, y - h / 2 + 3, 3, h - 6);
      ctx.fillStyle = '#eef1f8';
      ctx.fillText(label, x + 2, y + 1);
      ctx.globalAlpha = 1;

      if (it.p.bubble && it.p.bubble.until > now) {
        drawBubble(it.p.bubble.text, x, y - 34, it.me);
      }
    }
  }

  function wrapText(text, maxW, maxLines) {
    var lines = [], cur = '';
    var s = String(text);
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ctx.measureText(cur + ch).width > maxW && cur) {
        lines.push(cur);
        cur = ch === ' ' ? '' : ch;
        if (lines.length >= maxLines) break;
      } else {
        cur += ch;
      }
    }
    if (lines.length < maxLines && cur) lines.push(cur);
    if (!lines.length) lines.push(s.slice(0, 12));
    return lines;
  }

  function drawBubble(text, x, y, isMe) {
    var maxW = Math.min(240, VW - 48);
    ctx.font = '500 13px ' + FONT_BODY;
    var lines = wrapText(text, maxW - 28, 3);
    var lh = 17;
    var bw = 0;
    for (var j = 0; j < lines.length; j++) bw = Math.max(bw, ctx.measureText(lines[j]).width);
    var w = Math.min(maxW, bw + 28);
    var h = lines.length * lh + 14;
    var top = Math.max(6, y - h);
    var tailX = x;
    x = Math.max(w / 2 + 6, Math.min(VW - w / 2 - 6, x));
    ctx.globalAlpha = 0.98;
    roundRect(ctx, x - w / 2, top, w, h, 11);
    ctx.fillStyle = isMe ? 'rgba(255,206,115,.97)' : 'rgba(245,247,252,.97)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(Math.max(x - w / 2 + 8, Math.min(x + w / 2 - 8, tailX)) - 6, top + h - 1);
    ctx.lineTo(Math.max(x - w / 2 + 8, Math.min(x + w / 2 - 8, tailX)) + 6, top + h - 1);
    ctx.lineTo(Math.max(x - w / 2 + 8, Math.min(x + w / 2 - 8, tailX)), top + h + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#141a28';
    ctx.font = '500 13px ' + FONT_BODY;
    ctx.textAlign = 'center';
    for (var k = 0; k < lines.length; k++) {
      ctx.fillText(lines[k], x, top + 12 + k * lh + lh / 2 - 2);
    }
    ctx.globalAlpha = 1;
  }

  /* =========================================================
     이동 · 입력
     ========================================================= */
  var keys = {};
  var stickVec = { x: 0, y: 0, active: false };
  var walkTo = null;
  var moving = false;
  var SPEED = 190;
  var BLOCKS = [
    { x0: BILL.x - 290, x1: BILL.x + 290, z0: BILL.z - 130, z1: BILL.z + 70 },   // 전광판
    { x0: -225, x1: -175, z0: ARCH_Z - 26, z1: ARCH_Z + 26 },  // 아치 기둥
    { x0: 175, x1: 225, z0: ARCH_Z - 26, z1: ARCH_Z + 26 }
  ];
  function blocked(x, z) {
    for (var i = 0; i < BLOCKS.length; i++) {
      var r = BLOCKS[i];
      if (x > r.x0 - 24 && x < r.x1 + 24 && z > r.z0 - 24 && z < r.z1 + 24) return true;
    }
    return false;
  }
  function walkable(x, z) {
    return x > BOUND.x0 + 60 && x < BOUND.x1 - 60 && z > BOUND.z0 + 60 && z < BOUND.z1 - 60 && !blocked(x, z);
  }
  function tryMove(nx, nz) {
    var x = cam.x, z = cam.z;
    if (walkable(nx, z)) x = nx;
    if (walkable(x, nz)) z = nz;
    cam.x = clamp(x, BOUND.x0, BOUND.x1);
    cam.z = clamp(z, BOUND.z0, BOUND.z1);
  }

  function stepLocal(dt) {
    var fx = 0, fz = 0;
    if (keys.w || keys.arrowup) fz -= 1;
    if (keys.s || keys.arrowdown) fz += 1;
    if (keys.a || keys.arrowleft) fx -= 1;
    if (keys.d || keys.arrowright) fx += 1;
    if (stickVec.active) { fx += stickVec.x; fz += stickVec.y; }

    var ox = cam.x, oz = cam.z;
    var mag = Math.sqrt(fx * fx + fz * fz);

    if (mag > 0.08) {
      if (mag > 1) { fx /= mag; fz /= mag; }
      var c1 = Math.cos(cam.yaw), s1 = Math.sin(cam.yaw);
      var dx = fx * c1 - fz * s1;
      var dz = fx * s1 + fz * c1;
      var sp = SPEED * Math.min(1, mag);
      tryMove(cam.x + dx * sp * dt, cam.z + dz * sp * dt);
      walkTo = null;
    } else if (walkTo) {
      var tx = walkTo.x - cam.x, tz = walkTo.z - cam.z;
      var L = Math.sqrt(tx * tx + tz * tz);
      if (L < 6) walkTo = null;
      else {
        var st = Math.min(L, SPEED * dt);
        tryMove(cam.x + tx / L * st, cam.z + tz / L * st);
        if (dist2(cam.x, cam.z, ox, oz) < 0.3) walkTo = null;
      }
    }

    var mdx = cam.x - ox, mdz = cam.z - oz;
    var moved = Math.sqrt(mdx * mdx + mdz * mdz);
    moving = moved > 0.02;
    if (moving) {
      var ang = Math.atan2(mdx, mdz);
      me.facing = lerpAngle(me.facing, ang, Math.min(1, dt * 14));
    }
    me.x = cam.x;
    me.z = cam.z;
  }

  function lerpAngle(a, b, k) {
    var d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * k;
  }

  // 스틱
  (function bindStick() {
    var id = null, cx = 0, cy = 0, R = 46;
    function setKnob(dx, dy) { knobEl.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)'; }
    function begin(e) {
      if (id !== null) return;
      id = e.pointerId;
      var r = stickEl.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      stickVec.active = true;
      move(e);
      try { stickEl.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function move(e) {
      if (e.pointerId !== id) return;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var L = Math.sqrt(dx * dx + dy * dy);
      if (L > R) { dx = dx / L * R; dy = dy / L * R; }
      setKnob(dx, dy);
      var nx = dx / R, ny = dy / R;
      var m = Math.sqrt(nx * nx + ny * ny);
      if (m < 0.14) { nx = 0; ny = 0; }
      stickVec.x = nx;
      stickVec.y = ny;
      walkTo = null;
      e.preventDefault();
    }
    function end(e) {
      if (e.pointerId !== id) return;
      id = null;
      stickVec.active = false;
      stickVec.x = 0;
      stickVec.y = 0;
      setKnob(0, 0);
    }
    stickEl.addEventListener('pointerdown', begin);
    stickEl.addEventListener('pointermove', move);
    stickEl.addEventListener('pointerup', end);
    stickEl.addEventListener('pointercancel', end);
  })();

  // 시점 드래그 / 바닥 탭 이동
  var dragging = null;
  stageEl.addEventListener('pointerdown', function (e) {
    if (entryEl.hidden === false) return;
    if (e.target.closest && e.target.closest('button,a,input')) return;
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: 0 };
    stageEl.classList.add('drag');
    try { stageEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  stageEl.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    var dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    dragging.x = e.clientX;
    dragging.y = e.clientY;
    dragging.moved += Math.abs(dx) + Math.abs(dy);
    if (dragging.moved > 6) {
      cam.yaw -= dx * 0.0044;
      cam.pitch = clamp(cam.pitch + dy * 0.0032, -1.02, 0.18);
      walkTo = null;
    }
  });
  function dragEnd(e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    var still = dragging.moved < 10 && (performance.now() - dragging.t) < 700;
    var cx = dragging.x0, cy = dragging.y0;
    dragging = null;
    stageEl.classList.remove('drag');
    if (still) tapGround(cx, cy);
  }
  stageEl.addEventListener('pointerup', dragEnd);
  stageEl.addEventListener('pointercancel', function (e) {
    if (dragging && e.pointerId === dragging.id) { dragging = null; stageEl.classList.remove('drag'); }
  });

  function tapGround(clientX, clientY) {
    var r = stageEl.getBoundingClientRect();
    var sx = clientX - r.left, sy = clientY - r.top;
    var xc = (sx - HALF_W) / FOCAL, yc = -(sy - HALF_H) / FOCAL;
    var dxr = RX * xc + UX * yc + FX;
    var dyr = RY * xc + UY * yc + FY;
    var dzr = RZ * xc + UZ * yc + FZ;
    if (dyr < -1e-4) {
      var tt = -VY / dyr;
      if (tt > 0) {
        var px = VX + dxr * tt, pz = VZ + dzr * tt;
        var dx = px - cam.x, dz = pz - cam.z;
        var L = Math.sqrt(dx * dx + dz * dz);
        if (L > 8) {
          var best = null;
          for (var s = 30; s <= L; s += 24) {
            if (!walkable(cam.x + dx / L * s, cam.z + dz / L * s)) break;
            best = { x: cam.x + dx / L * s, z: cam.z + dz / L * s };
          }
          if (best) walkTo = best;
        }
      }
    }
  }

  window.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k.indexOf('arrow') === 0) {
      keys[k] = true;
      walkTo = null;
      if (k.indexOf('arrow') === 0) e.preventDefault();
    } else if (k === 'escape') {
      closeSheets();
    }
  });
  window.addEventListener('keyup', function (e) {
    var k = (e.key || '').toLowerCase();
    if (keys[k] !== undefined) keys[k] = false;
  });

  /* =========================================================
     네트워크
     ========================================================= */
  var net = {
    ws: null, status: 'idle', room: '', count: 0, cap: CFG.capacity,
    selfId: null, tries: 0, want: false, assignedRoom: '', lastMoveSent: 0,
    lastX: 0, lastZ: 0, lastF: 0, rtt: 0, pingAt: 0, unread: 0
  };

  function wsUrl(room) {
    var proto = (location.protocol === 'https:' ? 'wss:' : 'ws:');
    return proto + '//' + location.host + '/ws?room=' + encodeURIComponent(room);
  }

  function assignAndConnect(exclude) {
    net.status = 'assigning';
    refreshRoomChip();
    var url = 'api/rooms/assign' + (exclude && exclude.length ? '?exclude=' + encodeURIComponent(exclude.join(',')) : '');
    fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error('assign failed');
        net.assignedRoom = j.room;
        if (j.capacity) { net.cap = j.capacity; CFG.capacity = j.capacity; }
        openSocket(j.room);
      })
      .catch(function () {
        net.status = 'solo';
        refreshRoomChip();
        setTimeout(function () { if (net.want && (!net.ws || net.ws.readyState > 1)) retryConnect(); }, 6000);
      });
  }

  var excludedRooms = [];
  function retryConnect() {
    if (!net.want) return;
    net.tries++;
    assignAndConnect(excludedRooms);
  }

  function openSocket(room) {
    closeSocket(true);
    var ws;
    try { ws = new WebSocket(wsUrl(room)); }
    catch (err) { net.status = 'solo'; refreshRoomChip(); return; }
    net.ws = ws;
    net.status = 'connecting';
    refreshRoomChip();

    ws.onopen = function () {
      net.status = 'online';
      net.tries = 0;
      net.room = room;
      send({ t: 'hello', nickname: currentNick(), look: myLook(), x: round1(cam.x), z: round1(cam.z), r: round2(me.facing) });
      net.pingAt = Date.now();
      send({ t: 'ping' });
      refreshRoomChip();
    };
    ws.onmessage = function (ev) {
      var m;
      try { m = JSON.parse(ev.data); } catch (err) { return; }
      onNet(m);
    };
    ws.onclose = function (ev) {
      net.ws = null;
      if (!net.want) { net.status = 'idle'; refreshRoomChip(); return; }
      if (ev && ev.code === 4001) return;
      net.status = 'reconnecting';
      refreshRoomChip();
      var delay = Math.min(8000, 800 * Math.pow(1.7, Math.min(5, net.tries)));
      setTimeout(function () { if (net.want && !net.ws) retryConnect(); }, delay);
    };
    ws.onerror = function () {
      net.status = 'error';
      refreshRoomChip();
    };
  }

  function closeSocket(silent) {
    if (net.ws) {
      try { net.ws.onclose = null; net.ws.close(1000, 'bye'); } catch (err) {}
      net.ws = null;
    }
    if (!silent) { net.status = 'idle'; refreshRoomChip(); }
  }

  function send(obj) {
    if (!net.ws || net.ws.readyState !== 1) return false;
    try { net.ws.send(JSON.stringify(obj)); return true; } catch (err) { return false; }
  }

  function onNet(m) {
    if (m.t === 'welcome') {
      net.selfId = m.id;
      net.room = m.room;
      net.count = m.count;
      net.cap = m.capacity || net.cap;
      // 기존 사람들
      for (var key in remotes) if (Object.prototype.hasOwnProperty.call(remotes, key)) removePlayer(Number(key));
      remotes = {};
      var list = m.players || [];
      for (var i = 0; i < list.length; i++) {
        var pl = list[i];
        if (pl.id === net.selfId) continue;
        remotes[pl.id] = makePlayer(pl.id, pl.nick, pl.look, pl.x, pl.z, pl.r);
      }
      remoteCount = 0;
      for (var k in remotes) if (Object.prototype.hasOwnProperty.call(remotes, k)) remoteCount++;
      refreshRoomChip();
      if (m.recent && m.recent.length) {
        var last = m.recent[m.recent.length - 1];
        if (last && last.id !== net.selfId) showBubbleFor(last.id, last.text);
      }
      excludedRooms = excludedRooms.filter(function (r) { return r !== m.room; });
      return;
    }
    if (m.t === 'join' && m.p) {
      remotes[m.p.id] = makePlayer(m.p.id, m.p.nick, m.p.look, m.p.x, m.p.z, m.p.r);
      net.count = RemoteCount() + 1;
      refreshRoomChip();
      return;
    }
    if (m.t === 'left') {
      removePlayer(m.id);
      refreshRoomChip();
      return;
    }
    if (m.t === 'pos' && m.p) {
      for (var j = 0; j < m.p.length; j++) {
        var row = m.p[j];
        if (row[0] === net.selfId) continue;
        var rp = remotes[row[0]];
        if (!rp) continue;
        rp.tx = row[1];
        rp.tz = row[2];
        rp.tf = row[3];
      }
      return;
    }
    if (m.t === 'chat') {
      if (m.id === net.selfId) return;
      showBubbleFor(m.id, m.text);
      if (!chatOpen) {
        net.unread = Math.min(99, net.unread + 1);
        chatBadge.textContent = String(net.unread);
        chatBadge.classList.add('on');
      }
      return;
    }
    if (m.t === 'roomInfo') {
      net.count = m.count;
      net.cap = m.capacity || net.cap;
      refreshRoomChip();
      drawLed();
      return;
    }
    if (m.t === 'chatBlocked') {
      toast(t('chat.tooFast'));
      return;
    }
    if (m.t === 'pong') {
      if (net.pingAt) net.rtt = Date.now() - net.pingAt;
      return;
    }
  }

  function RemoteCount() {
    var n = 0;
    for (var k in remotes) if (Object.prototype.hasOwnProperty.call(remotes, k)) n++;
    return n;
  }

  function showBubbleFor(id, text) {
    var p = remotes[id];
    if (!p) {
      if (id === net.selfId) me.bubble = { text: text, until: Date.now() + 5000 };
      return;
    }
    p.bubble = { text: text, until: Date.now() + 5000 };
  }

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }

  /* =========================================================
     입장 / 닉네임 / 아이디
     ========================================================= */
  var account = null;  // {handle, nickname}
  var token = null;
  try { token = localStorage.getItem('plaza.token') || null; } catch (e) {}

  function randomNick() {
    var n = 1000 + Math.floor(Math.random() * 9000);
    return LANG === 'ko' ? '비트코이너-' + n : 'anon-' + n;
  }
  function currentNick() {
    if (account && account.nickname) return account.nickname;
    var v = (nickInput.value || '').trim();
    if (v.length >= 2) return v.slice(0, 12);
    return randomNick();
  }
  var _look = 0;
  function lookFromNick(nick) {
    var h = 2166136261;
    for (var i = 0; i < nick.length; i++) {
      h ^= nick.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h % 8;
  }
  function myLook() { return _look; }

  function updateWhoLine() {
    if (account && account.nickname) {
      whoLine.hidden = false;
      whoLine.textContent = t('entry.loggedIn', { nick: account.nickname });
      nickInput.value = account.nickname;
      authLogout.hidden = false;
      accountBtn.textContent = t('auth.title');
    } else {
      whoLine.hidden = true;
      authLogout.hidden = true;
      accountBtn.textContent = t('entry.create');
    }
  }

  function restoreNick() {
    var saved = null;
    try { saved = localStorage.getItem('plaza.nick'); } catch (e) {}
    nickInput.value = saved && saved.length >= 2 ? saved.slice(0, 12) : randomNick();
  }

  function enterPlaza() {
    var nick = currentNick();
    _look = lookFromNick(nick);
    cam.x = spawnPos.x; cam.z = spawnPos.z; cam.yaw = spawnPos.yaw;
    cam.pitch = -0.245;
    cam.dist = 520;
    try { localStorage.setItem('plaza.nick', nick); } catch (e) {}
    entryEl.hidden = true;
    langsEl.hidden = true;
    document.body.classList.add('in-plaza');
    me.nick = nick;
    me.look = myLook();
    me.rig = makeRig(me.look);
    me.x = cam.x;
    me.z = cam.z;
    net.want = true;
    assignAndConnect([]);
    toast(t('toast.entered'));
    fitRenderer();
    kick();
    setTimeout(function () { if (net.status === 'solo') toast(t('toast.solo')); }, 4500);
  }

  enterBtn.addEventListener('click', function () {
    if (net.want) return;
    enterPlaza();
  });

  /* ---------- 아이디 시트 ---------- */
  var authMode = 'login';
  function openAuth(mode) {
    authMode = mode || 'login';
    setAuthMode(authMode);
    authMsg.textContent = '';
    authMsg.classList.remove('ok');
    authSheet.hidden = false;
  }
  function setAuthMode(mode) {
    authMode = mode;
    tabLogin.classList.toggle('on', mode === 'login');
    tabSignup.classList.toggle('on', mode === 'signup');
    authNickField.hidden = mode !== 'signup';
    authSubmit.textContent = mode === 'login' ? t('auth.doLogin') : t('auth.doSignup');
    authMsg.textContent = '';
    authMsg.classList.remove('ok');
  }
  function closeSheets() {
    authSheet.hidden = true;
    helpSheet.hidden = true;
    closeChat();
  }

  accountBtn.addEventListener('click', function () {
    if (!CFG.auth) return;
    openAuth(account ? 'login' : 'signup');
  });
  tabLogin.addEventListener('click', function () { setAuthMode('login'); });
  tabSignup.addEventListener('click', function () { setAuthMode('signup'); });
  authClose.addEventListener('click', function () { authSheet.hidden = true; });
  authSheet.addEventListener('click', function (e) { if (e.target === authSheet) authSheet.hidden = true; });
  helpClose.addEventListener('click', function () { helpSheet.hidden = true; });
  helpSheet.addEventListener('click', function (e) { if (e.target === helpSheet) helpSheet.hidden = true; });
  helpBtn.addEventListener('click', function () {
    helpRoom.textContent = t('help.room', { cap: CFG.capacity });
    helpSheet.hidden = false;
  });

  function authFail(code) {
    authMsg.classList.remove('ok');
    authMsg.textContent = t('auth.err.' + code) === 'auth.err.' + code ? t('auth.err.network') : t('auth.err.' + code);
  }

  authSubmit.addEventListener('click', function () {
    var handle = (authHandle.value || '').trim().toLowerCase();
    var pass = authPass.value || '';
    var nick = (authNick.value || '').trim();
    authMsg.classList.remove('ok');
    authMsg.textContent = t('auth.working');
    var url = authMode === 'login' ? 'api/login' : 'api/signup';
    var body = { handle: handle, password: pass };
    if (authMode === 'signup') body.nickname = nick;
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.j && res.j.ok) {
          account = { handle: res.j.handle, nickname: res.j.nickname };
          token = res.j.token;
          try {
            localStorage.setItem('plaza.token', token);
            localStorage.setItem('plaza.nick', account.nickname);
          } catch (e) {}
          authMsg.classList.add('ok');
          authMsg.textContent = (LANG === 'ko' ? '환영합니다, ' : 'Welcome, ') + account.nickname + '!';
          updateWhoLine();
          authSheet.hidden = true;
          return;
        }
        authFail((res.j && res.j.error) || 'network');
      })
      .catch(function () { authFail('network'); });
  });

  authLogout.addEventListener('click', function () {
    if (token) {
      fetch('api/logout', { method: 'POST', headers: { authorization: 'Bearer ' + token } }).catch(function () {});
    }
    token = null;
    account = null;
    try { localStorage.removeItem('plaza.token'); } catch (e) {}
    updateWhoLine();
    authMsg.textContent = '';
    authSheet.hidden = true;
  });

  function checkToken() {
    if (!token) { updateWhoLine(); return; }
    fetch('api/me', { headers: { authorization: 'Bearer ' + token } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok) {
          account = { handle: j.handle, nickname: j.nickname };
          try { localStorage.setItem('plaza.nick', j.nickname); } catch (e) {}
        } else {
          token = null;
          try { localStorage.removeItem('plaza.token'); } catch (e) {}
        }
        updateWhoLine();
      })
      .catch(function () { updateWhoLine(); });
  }

  /* =========================================================
     채팅
     ========================================================= */
  var chatOpen = false;
  function openChat() {
    chatOpen = true;
    chatBar.hidden = false;
    requestAnimationFrame(function () { chatBar.classList.add('on'); });
    net.unread = 0;
    chatBadge.classList.remove('on');
    setTimeout(function () { try { chatInput.focus(); } catch (e) {} }, 60);
  }
  function closeChat() {
    chatOpen = false;
    chatBar.classList.remove('on');
    setTimeout(function () { if (!chatOpen) chatBar.hidden = true; }, 240);
    try { chatInput.blur(); } catch (e) {}
  }
  function sendChat() {
    var text = (chatInput.value || '').trim();
    if (!text) { toast(t('chat.empty')); return; }
    if (text.length > CFG.chatMax) { toast(t('chat.tooLong')); return; }
    var ok = send({ t: 'chat', text: text });
    if (!ok) {
      // 서버가 없어도 혼자 말풍선은 보이게
      me.bubble = { text: text, until: Date.now() + 5000 };
    } else {
      me.bubble = { text: text, until: Date.now() + 5000 };
    }
    chatInput.value = '';
    closeChat();
  }
  chatBtn.addEventListener('click', function () {
    if (chatOpen) closeChat(); else openChat();
  });
  chatSend.addEventListener('click', sendChat);
  chatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
  });
  chatInput.addEventListener('focus', function () {
    setTimeout(function () { try { chatInput.scrollIntoView({ block: 'end' }); } catch (e) {} }, 220);
  });

  // 모바일 키보드가 올라오면 입력창을 가리지 않게
  if (window.visualViewport) {
    var vv = window.visualViewport;
    var liftChat = function () {
      var kb = Math.max(0, window.innerHeight - vv.height - (vv.offsetTop || 0));
      chatBar.style.bottom = (kb > 40 ? kb : 0) + 'px';
    };
    vv.addEventListener('resize', liftChat);
    vv.addEventListener('scroll', liftChat);
  }

  /* =========================================================
     HUD
     ========================================================= */
  function refreshRoomChip() {
    var txt;
    if (net.status === 'online' && net.room) {
      txt = net.room + ' · ' + (net.count || 1) + '/' + net.cap;
      roomChip.classList.add('on');
      roomChip.classList.remove('warn');
    } else if (net.status === 'connecting' || net.status === 'assigning') {
      txt = t('hud.connecting');
      roomChip.classList.remove('on');
      roomChip.classList.add('warn');
    } else if (net.status === 'reconnecting') {
      txt = t('hud.reconnecting');
      roomChip.classList.remove('on');
      roomChip.classList.add('warn');
    } else if (net.status === 'solo') {
      txt = t('hud.solo');
      roomChip.classList.remove('on');
      roomChip.classList.add('warn');
    } else {
      txt = t('hud.connecting');
    }
    roomText.textContent = txt;
  }

  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); toastTimer = 0; }, 2400);
  }

  function setLang(next) {
    if (next !== 'ko' && next !== 'en') return;
    LANG = next;
    try { localStorage.setItem('plaza.lang', LANG); } catch (e) {}
    applyI18n();
    kick();
    toast(t('toast.lang'));
  }
  langKo.addEventListener('click', function () { setLang('ko'); });
  langEn.addEventListener('click', function () { setLang('en'); });
  langBtn.addEventListener('click', function () { setLang(LANG === 'ko' ? 'en' : 'ko'); });

  /* =========================================================
     전광판 (업비트 시세)
     ========================================================= */
  var led = {
    wait: true, offline: false, price: 0, pct: 0, diff: 0, src: '', time: '--:--',
    alts: {}, lastOk: 0, fails: 0
  };

  function fmtKrw(n) {
    n = Math.round(n);
    try { return n.toLocaleString(LANG === 'ko' ? 'ko-KR' : 'en-US'); }
    catch (e) { return String(n); }
  }
  function ledBg(g, w, h) {
    g.fillStyle = '#05080f';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(74,98,142,.30)';
    for (var y = 6; y < h; y += 10) {
      for (var x = 6; x < w; x += 10) {
        g.beginPath();
        g.arc(x, y, 1.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    var gr = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.9);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }

  function drawLed() {
    var c = ledCanvas.getContext('2d'), w = 1024, h = 512;
    ledBg(c, w, h);
    c.textBaseline = 'middle';

    var up = led.pct > 0.0001, down = led.pct < -0.0001;
    var col = led.wait ? '#ffb347' : (up ? '#ff5b52' : (down ? '#4d9bff' : '#dfe6f5'));

    // 상단
    c.fillStyle = led.wait ? '#ffb347' : (led.offline ? '#ff8a3c' : '#35e08f');
    c.beginPath(); c.arc(46, 46, 9, 0, Math.PI * 2); c.fill();
    c.textAlign = 'left';
    c.font = '400 36px ' + FONT_PIX;
    c.fillStyle = '#ffd27a';
    c.fillText(t('bill.market'), 68, 48);
    c.textAlign = 'right';
    c.font = '500 28px ' + FONT_MONO;
    c.fillStyle = '#9fb0cc';
    c.fillText((led.offline ? 'OFFLINE' : (led.src || '—')) + '  ' + led.time, w - 34, 48);

    // 가격
    c.textAlign = 'center';
    c.save();
    c.shadowColor = col;
    c.shadowBlur = 28;
    c.fillStyle = col;
    if (led.wait) {
      fitFont(c, t('bill.wait'), 84, 900, '400', FONT_PIX);
      c.fillText(t('bill.wait'), w / 2, 220);
    } else {
      var priceTxt = (led.offline ? '-- ' : '') + fmtKrw(led.price);
      fitFont(c, priceTxt, 118, 800, '700', FONT_MONO);
      c.fillText(priceTxt, w / 2, 226);
    }
    c.restore();

    // 변동
    c.save();
    c.fillStyle = led.wait ? '#8d97ab' : col;
    var chg;
    if (led.wait) chg = led.offline ? t('bill.offline') : t('bill.wait');
    else chg = (up ? '▲ ' : (down ? '▼ ' : '■ ')) + Math.abs(led.pct).toFixed(2) + '%' +
      (Math.abs(led.diff) > 0.5 ? '   ' + (up ? '+' : down ? '-' : '') + fmtKrw(Math.abs(led.diff)) : '');
    fitFont(c, chg, 52, 820, '700', FONT_MONO);
    c.fillText(chg, w / 2, 344);
    c.restore();

    // 알트 4종 (라벨 위, 가격 아래 — 서로 겹치지 않게)
    var keys = ['ETH', 'SOL', 'XRP', 'XLM'];
    var cw = (w - 40) / 4;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], d = led.alts[k];
      var x = 20 + i * cw;
      c.textAlign = 'left';
      c.font = '400 26px ' + FONT_PIX;
      c.fillStyle = '#ffd27a';
      c.fillText(k, x, 405);
      var txt = '--';
      var col = '#65708a';
      if (d && !led.offline) {
        var p2 = d.changePct || 0;
        txt = fmtKrw(d.price);
        col = p2 > 0.0001 ? '#ff6a60' : (p2 < -0.0001 ? '#5aa5ff' : '#dfe6f5');
      }
      c.fillStyle = col;
      c.font = '500 30px ' + FONT_MONO;
      var maxW = cw - 24;
      var tw = c.measureText(txt).width;
      if (tw > maxW) c.font = '500 ' + Math.max(18, Math.floor(30 * maxW / tw)) + 'px ' + FONT_MONO;
      c.fillText(txt, x, 452);
    }
  }

  function applyTicker(j) {
    if (!j || !j.ok || !j.items) { tickerFail(); return; }
    var btc = j.items.BTC;
    if (!btc) { tickerFail(); return; }
    led.wait = false;
    led.offline = false;
    led.price = btc.price;
    led.pct = btc.changePct || 0;
    led.diff = btc.changePrice || 0;
    led.src = String(j.source || 'upbit').toUpperCase();
    var d = btc.ts ? new Date(btc.ts) : new Date();
    led.time = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    led.alts = {};
    for (var k in j.items) if (Object.prototype.hasOwnProperty.call(j.items, k)) led.alts[k] = j.items[k];
    led.lastOk = Date.now();
    led.fails = 0;
    drawLed();
    kick();
  }

  function tickerFail() {
    led.fails++;
    if (led.lastOk) {
      // 마지막 값 유지 + '--' 표시
      led.offline = true;
      led.src = 'UPBIT';
      led.time = '--:--';
    } else {
      led.wait = true;
      led.offline = true;
    }
    drawLed();
    kick();
  }

  var tickerTimer = 0;
  function pollTicker() {
    if (tickerTimer) { clearTimeout(tickerTimer); tickerTimer = 0; }
    if (document.hidden) return;
    var ctl = null;
    var tm = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} }, 6000);
    try { ctl = new AbortController(); } catch (e) {}
    fetch('api/ticker', { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(tm); applyTicker(j); })
      .catch(function () { clearTimeout(tm); tickerFail(); })
      .then(function () {
        var wait = led.fails ? Math.min(60000, 15000 * Math.pow(2, Math.min(2, led.fails - 1))) : (CFG.tickerPollMs || 15000);
        tickerTimer = setTimeout(pollTicker, wait);
      });
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !tickerTimer) pollTicker();
  });

  /* =========================================================
     프레임 루프
     ========================================================= */
  var lastT = 0, raf = 0, frameCount = 0, fpsTime = 0, fps = 0, slow = 0;
  var netSendTimer = 0;

  function kick() {
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function frame(now) {
    raf = 0;
    var dt = (now - lastT) / 1000;
    if (!(dt > 0) || dt > 0.12) dt = 0.016;
    lastT = now;

    stepLocal(dt);
    if (me.rig) {
      me.rig.x = me.x;
      me.rig.z = me.z;
      me.rig.facing = me.facing;
      poseRig(me.rig, dt, moving);
    }
    updateRemotes(dt);
    render();
    sendMoveTick(now);

    frameCount++;
    fpsTime += dt;
    if (fpsTime >= 1) {
      fps = Math.round(frameCount / fpsTime);
      if (fps < 38) {
        slow++;
        if (slow >= 3) { dprScale *= 0.85; fitRenderer(); slow = 0; }
      } else slow = 0;
      frameCount = 0;
      fpsTime = 0;
    }

    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  function updateRemotes(dt) {
    for (var id in remotes) {
      if (!Object.prototype.hasOwnProperty.call(remotes, id)) continue;
      var p = remotes[id];
      var k = Math.min(1, dt * 9);
      p.x += (p.tx - p.x) * k;
      p.z += (p.tz - p.z) * k;
      var sp = dist2(p.x, p.z, p.tx, p.tz);
      p.facing = lerpAngle(p.facing, p.tf, Math.min(1, dt * 12));
      p.rig.x = p.x;
      p.rig.z = p.z;
      p.rig.facing = p.facing;
      poseRig(p.rig, dt, sp > 2);
    }
  }

  function sendMoveTick(now) {
    if (!net.ws || net.ws.readyState !== 1) return;
    if (now - net.lastMoveSent < 66) return;
    var df = Math.abs(((me.facing - net.lastF + Math.PI) % (Math.PI * 2)) - Math.PI);
    if (Math.abs(cam.x - net.lastX) < 0.4 && Math.abs(cam.z - net.lastZ) < 0.4 && df < 0.06) return;
    net.lastMoveSent = now;
    net.lastX = cam.x;
    net.lastZ = cam.z;
    net.lastF = me.facing;
    send({ t: 'move', x: round1(cam.x), z: round1(cam.z), r: round2(me.facing) });
  }

  /* =========================================================
     시작
     ========================================================= */
  /* ---------- 시작 위치 (사람마다 조금씩 다르게) ---------- */
  var spawnPos = { x: 0, z: 700, yaw: 0 };
  function restorePos() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('plaza.pos') || 'null'); } catch (e) { saved = null; }
    if (saved && isFinite(saved.x) && isFinite(saved.z) && walkable(saved.x, saved.z)) {
      // 같은 기기에서 여러 탭/여러 번 들어와도 겹치지 않게 살짝 흩뿌린다
      var jx = saved.x + (Math.random() - 0.5) * 110;
      var jz = saved.z + (Math.random() - 0.5) * 110;
      if (walkable(jx, jz)) { cam.x = jx; cam.z = jz; }
      else { cam.x = saved.x; cam.z = saved.z; }
      if (isFinite(saved.yaw)) cam.yaw = saved.yaw;
      spawnPos.x = cam.x; spawnPos.z = cam.z; spawnPos.yaw = cam.yaw;
      return;
    }
    cam.x = Math.round(-220 + Math.random() * 440);
    cam.z = Math.round(620 + Math.random() * 140);
    cam.yaw = (Math.random() - 0.5) * 0.4;
    spawnPos.x = cam.x; spawnPos.z = cam.z; spawnPos.yaw = cam.yaw;
  }
  function savePos() {
    try { localStorage.setItem('plaza.pos', JSON.stringify({ x: Math.round(cam.x), z: Math.round(cam.z), yaw: +cam.yaw.toFixed(2) })); } catch (e) {}
  }

  function boot() {
    applyI18n();
    restoreNick();
    restorePos();
    updateWhoLine();
    fitRenderer();
    updateCam();
    render();
    drawLed();
    refreshRoomChip();
    // 입장 화면에서는 전광판을 등지고 광장(아치 쪽)을 바라보는 구도
    if (entryEl.hidden === false) {
      cam.x = -60; cam.z = 120; cam.yaw = Math.PI * 0.97; cam.pitch = -0.19; cam.dist = 960;
    }
    kick();

    fetch('api/config', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) return;
        CFG.capacity = j.roomCapacity || CFG.capacity;
        CFG.chatMax = j.chatMax || CFG.chatMax;
        CFG.auth = !!j.auth;
        CFG.tickerPollMs = j.tickerPollMs || 15000;
        chatInput.maxLength = CFG.chatMax;
        accountBtn.hidden = !CFG.auth;
        helpRoom.textContent = t('help.room', { cap: CFG.capacity });
        refreshRoomChip();
      })
      .catch(function () { accountBtn.hidden = true; });

    checkToken();
    pollTicker();

    window.addEventListener('resize', function () { fitRenderer(); kick(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { fitRenderer(); kick(); }, 250); });
    window.addEventListener('beforeunload', savePos);
    setInterval(savePos, 5000);

    // 뒤로 가기로 채팅/시트 닫기
    window.addEventListener('popstate', function () { closeSheets(); });
  }

  /* 검증용 읽기 전용 상태 */
  window.__plaza = {
    state: function () {
      var others = [];
      for (var id in remotes) {
        if (!Object.prototype.hasOwnProperty.call(remotes, id)) continue;
        others.push({ id: Number(id), nick: remotes[id].nick, x: +remotes[id].x.toFixed(1), z: +remotes[id].z.toFixed(1), bubble: !!(remotes[id].bubble && remotes[id].bubble.until > Date.now()) });
      }
      return {
        ready: true,
        lang: LANG,
        entered: entryEl.hidden === true,
        net: { status: net.status, room: net.room, count: net.count, cap: net.cap, selfId: net.selfId, rtt: net.rtt },
        me: { x: +cam.x.toFixed(1), z: +cam.z.toFixed(1), yaw: +cam.yaw.toFixed(2), nick: me.nick, look: me.look, bubble: !!(me.bubble && me.bubble.until > Date.now()) },
        others: others,
        fps: fps,
        led: { wait: led.wait, offline: led.offline, price: led.price, pct: +(+led.pct).toFixed(2), src: led.src, time: led.time, alts: Object.keys(led.alts) },
        auto: { dprScale: +dprScale.toFixed(2), glows: true },
        canvas: [cvs.width, cvs.height]
      };
    },
    enter: function () { if (!net.want) enterPlaza(); return true; },
    chat: function (text) { if (!send({ t: 'chat', text: String(text) })) return false; me.bubble = { text: String(text), until: Date.now() + 5000 }; return true; },
    setLang: function (l) { setLang(l); return LANG; },
    walk: function (x, z) { walkTo = { x: x, z: z }; return true; },
    look: function (yaw, pitch) { cam.yaw = yaw; if (pitch != null) cam.pitch = pitch; return true; },
    setLook: function (i) { _look = i | 0; if (me.rig) removeNodesOf(me.rig.root); me.look = _look; me.rig = makeRig(_look); return true; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
