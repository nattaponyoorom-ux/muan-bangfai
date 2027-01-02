// วาดลานงานบุญจากสถานะของเกม ไม่มีกติกาอยู่ในไฟล์นี้
var SCENE = (function (A, C, K) {
  var S = A.S, px = A.px, py = A.py, put = A.put, rr = A.rr, ell = A.ell, poly = A.poly, line = A.line, box = A.box;
  var cam = { x: 0, y: 0 }, V = null, ground = null, calm = false;
  var FONT = "Mitr, Thonburi, 'Sukhumvit Set', 'Noto Sans Thai', sans-serif", SHOW = "Chonburi, Mitr, Thonburi, 'Noto Serif Thai', serif";
  var SHOPCOL = { rice: '#e2982b', somtam: '#4c9a4a', fish: '#2f86a8', chicken: '#d6522c' };
  var PALMS = [[-8.9, -2.6, 120], [9.3, 1.9, 130], [9.1, 8.8, 120], [-9.3, 5.4, 130], [-9.2, 12.6, 120], [8.6, 13.2, 130], [-3.2, 13.6, 120], [-10.6, -9, 130], [10.4, -5.4, 120]];
  // สีพื้นลานสามแบบ: กลางวัน แดดบ่าย และเช้าหลังฝน
  var PAL = [{ g: '#b9b04c', a: 'rgba(150,160,60,.35)', b: 'rgba(214,190,96,.35)', e: '#9c4a2c', d: '#d5834c', m: '#cf7440' }, { g: '#c9a548', a: 'rgba(190,140,50,.35)', b: 'rgba(240,196,104,.35)', e: '#8c3f2a', d: '#dd8a4a', m: '#d47a3c', tint: 'rgba(255,150,70,.17)' }, { g: '#86a84a', a: 'rgba(96,140,56,.4)', b: 'rgba(170,196,96,.35)', e: '#8a4630', d: '#c67c52', m: '#bb6c48', tint: 'rgba(120,190,255,.10)' }, { g: '#6f9050', a: 'rgba(80,120,60,.4)', b: 'rgba(130,160,90,.3)', e: '#7a4030', d: '#b87450', m: '#ad6746' }];
  var TUNG = [[-3.6, -7.3, '#d81b6a', '#ffc43a'], [0, -7.3, '#1d8a86', '#ffe08a'], [3.6, -7.3, '#3a62b0', '#ffc43a'], [7.4, -7.3, '#e8543f', '#fff3d6'], [-7.4, -7.3, '#7a57b5', '#ffd24a']];
  var birds = [], plants = [], fly = [], parts = [], texts = [], hist = { lx: 0, ly: 0, px: 0, py: 0 }, shake = 0, snow = true, white = 0;
  var DRIFT = (function () { var r = K.rng(31), a = [], i; for (i = 0; i < 74; i++) { var q = r() * 6.283, d = 0.72 + r() * 0.75; a.push([Math.cos(q) * 10.5 * d, 2 + Math.sin(q) * 12.5 * d, 22 + r() * 58, 7 + r() * 15, r()]); } return a; })();

  function reset(m) {
    white = 0; birds = []; var F = m.field;
    plants = []; fly = []; parts = []; texts = []; shake = 0;
    for (var r = 0; r < 5; r++) for (var q = 0; q < 5; q++) plants.push({ x: F.x - 1.5 + q * 0.75, y: F.y - 1.4 + r * 0.72, t: 0 });
  }
  function T(c, s, x, y, size, col, al, font, stroke, sw) {
    c.font = (font === SHOW ? '' : '500 ') + size + 'px ' + (font || FONT); c.textAlign = al || 'left'; c.textBaseline = 'alphabetic';
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = sw || 4; c.strokeStyle = stroke; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  }

  /* ---------- พื้นลาน วาดครั้งเดียว ---------- */
  function makeGround(sc, M, L0) {
    L0 = PAL[L0 || 0];
    sc = Math.min(sc, 1.6); var X0 = -820, Y0 = -560, W = 1640, H = 1100, cv = document.createElement('canvas'); cv.width = W * sc; cv.height = H * sc;
    var c = cv.getContext('2d'); c.scale(sc, sc); c.translate(-X0, -Y0); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = L0.g; c.fillRect(X0, Y0, W, H);
    var r = K.rng(5), i, x, y;
    for (i = 0; i < 260; i++) { x = X0 + r() * W; y = Y0 + r() * H; ell(c, x, y, 20 + r() * 40, 8 + r() * 14, r() < 0.5 ? L0.a : L0.b); }
    function blob(pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) c.moveTo(px(mx, my), py(my)); else c.quadraticCurveTo(px(p[0], p[1]), py(p[1]), px(mx, my), py(my)); }); var p = pts[0], q = pts[1]; c.quadraticCurveTo(px(p[0], p[1]), py(p[1]), px((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), py((p[1] + q[1]) / 2)); c.fill(); }
    var L = [[-9.6, -9], [0, -10.2], [10, -9], [10.2, 0], [9.8, 9], [8.8, 14], [0, 15], [-9, 14], [-10, 8], [-10, 0]];
    blob(L.map(function (p) { return [p[0] * 1.03, p[1] + 0.35]; }), L0.e); blob(L, L0.d);
    blob([[-8.6, -7], [0, -8.4], [9, -7], [7.5, -1], [7, 3], [1, 5.4], [-4, 4], [-7.8, -1]], L0.m);
    for (i = 0; i < 150; i++) { x = -9 + r() * 18; y = -8 + r() * 21; ell(c, px(x, y), py(y), 3 + r() * 16, 1.5 + r() * 5, r() < 0.5 ? 'rgba(160,70,38,.20)' : 'rgba(250,190,130,.22)'); }
    // ถนนด้านบน
    poly(c, [px(-22, -14.6), py(-14.6), px(22, -14.6), py(-14.6), px(22, -11.6), py(-11.6), px(-22, -11.6), py(-11.6)], '#a9563a'); poly(c, [px(-22, -14.3), py(-14.3), px(22, -14.3), py(-14.3), px(22, -11.9), py(-11.9), px(-22, -11.9), py(-11.9)], '#bf6a45');
    // นาข้าว
    var f = function (a, b, d, e, col) { poly(c, [px(a, b), py(b), px(d, b), py(b), px(d, e), py(e), px(a, e), py(e)], col); };
    var Fx = M.field.x, Fy = M.field.y; f(Fx - 2.3, Fy - 2.05, Fx + 2.1, Fy + 2.15, '#8f5a2e'); f(Fx - 2.1, Fy - 1.9, Fx + 1.9, Fy + 2, '#7f9a4a'); f(Fx - 2.1, Fy - 1.9, Fx + 1.9, Fy - 1.5, '#6b8540');
    for (i = 0; i < 26; i++) { x = Fx - 1.8 + r() * 3.4; y = Fy - 1.5 + r() * 3.2; ell(c, px(x, y), py(y), 10, 3, 'rgba(190,225,214,.5)'); }
    line(c, [px(Fx - 0.1, Fy - 1.9), py(Fy - 1.9), px(Fx - 0.1, Fy + 2), py(Fy + 2)], '#8f5a2e', 5);
    // หนองน้ำ
    var q = M.pond, pd = q; if (M.river) bank(c, M, r, X0, W, Y0 + H); else { c.save(); c.translate(px(q.x, q.y), py(q.y));
    var R = q.rx * S, Ry = q.ry * S * A.F; c.transform(1, 0, -0.28 / A.F, 1, 0, 0);
    ell(c, 0, 3, R * 1.13, Ry * 1.2, '#9c5a30'); ell(c, 0, 0, R * 1.06, Ry * 1.1, '#b98a4a'); ell(c, 0, 4, R, Ry, '#1f7f86'); ell(c, 0, 8, R * 0.95, Ry * 0.88, '#2fa3a4'); ell(c, -R * 0.2, 2, R * 0.6, Ry * 0.4, 'rgba(190,240,230,.35)'); c.restore();
    [[1.4, -0.6], [1, 1], [-1, 0.8], [1.8, 0.4]].forEach(function (p, i) { p = [pd.x + p[0], pd.y + p[1]]; var X = px(p[0], p[1]), Y = py(p[1]); ell(c, X, Y, 12, 5.4, '#3f9a54'); poly(c, [X, Y, X + 12, Y - 3, X + 12, Y + 3], '#2b8f8f'); if (i % 2 === 0) { for (var k = -2; k < 3; k++) ell(c, X + k * 3, Y - 7, 2.4, 6, k % 2 ? '#ffb5d3' : '#ff86b4', k * 0.35); } }); }
    // บ่อโคลน
    M.muds.forEach(function (q) { ell(c, px(q.x, q.y), py(q.y) + 2, q.r * S * 1.14, q.r * S * 0.68, '#9a5631'); ell(c, px(q.x, q.y), py(q.y), q.r * S * 1.02, q.r * S * 0.58, '#6b4026'); ell(c, px(q.x, q.y) - 8, py(q.y) - 4, q.r * S * 0.55, q.r * S * 0.22, '#8a5734'); ell(c, px(q.x, q.y) + 16, py(q.y) + 7, 9, 3, '#8a5734'); });
    // วงลานบั้งไฟ
    q = M.pad; ell(c, px(q.x, q.y), py(q.y), q.r * S * 1.12, q.r * S * 0.72, '#a84f2e'); ell(c, px(q.x, q.y), py(q.y), q.r * S, q.r * S * 0.62, '#e2a15f'); ell(c, px(q.x, q.y), py(q.y), q.r * S * 0.72, q.r * S * 0.44, '#d68b4c');
    return { cv: cv, x: X0, y: Y0, w: W, h: H };
  }

  function bank(c, M, r, X0, W, Y1) { // แม่น้ำโขงด้านล่างของลาน
    var y = py(M.river), i, x; c.fillStyle = '#8a5a3a'; c.beginPath(); c.moveTo(X0, y - 14); for (x = X0; x <= X0 + W; x += 40) c.lineTo(x, y - 14 + Math.sin(x * 0.021) * 6 + Math.sin(x * 0.053) * 3); c.lineTo(X0 + W, Y1); c.lineTo(X0, Y1); c.closePath(); c.fill();
    var g = c.createLinearGradient(0, y, 0, Y1); g.addColorStop(0, '#3d7fa0'); g.addColorStop(0.3, '#2a5f8c'); g.addColorStop(1, '#1c3f6e'); c.fillStyle = g; c.beginPath(); c.moveTo(X0, y); for (x = X0; x <= X0 + W; x += 40) c.lineTo(x, y + Math.sin(x * 0.021) * 6 + Math.sin(x * 0.053) * 3); c.lineTo(X0 + W, Y1); c.lineTo(X0, Y1); c.closePath(); c.fill();
    for (i = 0; i < 34; i++) { x = X0 + r() * W; var yy = y + 22 + r() * (Y1 - y); line(c, [x, yy, x + 18 + r() * 40, yy], 'rgba(190,225,240,.22)', 2); }
    [[M.sources.fish.x, 1.5], [M.dock.x, 1.9]].forEach(function (q) { var x0 = q[0] - q[1] / 2, x1 = q[0] + q[1] / 2; for (var j = 0; j < 6; j++) { var a = M.river - 0.7 + j * 0.34, b = a + 0.3; poly(c, [px(x0, b), py(b) + 7, px(x1, b), py(b) + 7, px(x1, b), py(b), px(x0, b), py(b)], '#5a3a24'); poly(c, [px(x0, a), py(a), px(x1, a), py(a), px(x1, b), py(b), px(x0, b), py(b)], j % 2 ? '#a9713f' : '#b87f4a'); } });
  }

  /* ---------- กลางคืนริมโขง ---------- */
  var DK = null, LAMP = null, GLOW = null, NAGA = null;
  function soft(col) { var s = document.createElement('canvas'); s.width = s.height = 128; var c = s.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(0.45, 'rgba(' + col + ',.62)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return s; }
  function night(c, s, t, W, H, ox, oy, o) { // ความมืดทั้งจอ แล้วเจาะเป็นวงแสงตรงที่มีคนกับตะเกียง
    var q = 0.34, M = s.m, L = [], i; if (!DK) { DK = document.createElement('canvas'); DK.live = 1; LAMP = soft('0,0,0'); GLOW = soft('255,190,90'); } var w = Math.ceil(W * q), h = Math.ceil(H * q); if (DK.width !== w || DK.height !== h) { DK.width = w; DK.height = h; } var d = DK.getContext('2d');
    var add = function (x, y, r, z) { L.push([px(x, y) + ox, py(y, z || 0) + oy, r]); }; if (!o.noPlayer) add(s.p.x, s.p.y - 0.3, 150, 0.6); K.KINDS.forEach(function (k) { var st = s.stalls[k]; if (st.open || o.menu) add(st.x + 0.3, -5.9, 165, 0.8); }); for (var k in M.sources) if (k !== 'bamboo' ? s.stalls[k].open : s.own.pad) add(M.sources[k].x, M.sources[k].y, 112); add(M.pad.x, M.pad.y, s.own.pad ? 170 : 70, 1); if (s.own.stage) add(M.stage.x, M.stage.y, 235, 1); add(M.dock.x, M.dock.y + 0.3, 120); TUNG.forEach(function (q) { add(q[0], q[1], 76, 2.6); });
    K.visible(s).forEach(function (q) { add(q.x, q.y, 74); }); ['ask', 'invite', 'hoarder', 'muddle', 'spicy', 'thief'].forEach(function (k) { if (s[k]) add(s[k].x, s[k].y, 92, 0.6); }); s.buffalo.forEach(function (b) { add(b.x, b.y, 96, 0.5); }); if (s.boat) add(s.boat.x, M.river + 0.9, 190, 1); if (s.pride) add(s.pride.x - 3, s.pride.y, 190); s.nagas.forEach(function (b) { if (b.t > 0.4) add(b.x, M.river + 0.5, 110, ballZ(b)); });
    d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(12,14,56,.68)'; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out'; L.forEach(function (q0) { var r = q0[2] * q * (1 + Math.sin(t * 7 + q0[0]) * 0.012); if (q0[0] < -q0[2] || q0[0] > W + q0[2] || q0[1] < -q0[2] || q0[1] > H + q0[2]) return; d.globalAlpha = 0.92; d.drawImage(LAMP, q0[0] * q - r, q0[1] * q - r, r * 2, r * 2); }); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; c.drawImage(DK, 0, 0, W, H);
  }
  function glow(c, x, y, r, a) { if (!GLOW) GLOW = soft('255,190,90'); c.globalAlpha = a; c.drawImage(GLOW, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  function ballZ(b) { var N = C.events.naga; return b.t < N.warn ? -0.3 : b.t < N.warn + N.low ? 0.5 + Math.sin((b.t - N.warn) * 3) * 0.16 : 0.5 + Math.pow(b.t - N.warn - N.low, 1.7) * 2.6; }
  function ball(c, X, Y, r, t) { // ลูกไฟพญานาค: สีแดงชมพู ไม่มีควัน ไม่มีเสียง
    if (!NAGA) { NAGA = document.createElement('canvas'); NAGA.width = NAGA.height = 128; var b = NAGA.getContext('2d'), g = b.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,244,.95)'); g.addColorStop(0.28, 'rgba(255,110,140,.85)'); g.addColorStop(0.6, 'rgba(236,42,96,.35)'); g.addColorStop(1, 'rgba(236,42,96,0)'); b.fillStyle = g; b.fillRect(0, 0, 128, 128); }
    c.drawImage(NAGA, X - r * 2.6, Y - r * 2.6, r * 5.2, r * 5.2); ell(c, X, Y, r * 0.95, r * 0.95, 'rgba(255,120,150,.55)'); ell(c, X, Y, r * 0.66, r * 0.66, '#fff0f4');
  }
  function fireBoat(c, X, Y, t, k, flip) { // เรือไฟ: โครงไม้ไผ่ผูกตะเกียงเป็นรูปนาค
    c.save(); c.translate(X, Y + Math.sin(t * 1.3 + X * 0.01) * 2); c.scale(flip ? -k : k, k); ell(c, 0, 12, 96, 9, 'rgba(255,190,90,.25)'); c.fillStyle = '#4a2a1c'; c.beginPath(); c.moveTo(-96, -8); c.quadraticCurveTo(-80, 14, -40, 14); c.lineTo(50, 14); c.quadraticCurveTo(88, 12, 104, -14); c.quadraticCurveTo(70, -2, 40, -3); c.lineTo(-50, -3); c.closePath(); c.fill(); line(c, [-90, -4, 92, -6], '#d8a24a', 2.4);
    [-44, -8, 28].forEach(function (x) { line(c, [x, -4, x, -58], '#7a5230', 2); }); line(c, [-50, -40, 36, -40], '#7a5230', 1.6); var i, p = []; for (i = 0; i < 17; i++) { var u = i / 16; p.push([-58 + u * 116, -30 - Math.sin(u * 9.4) * 13 - u * 14]); } p.push([66, -58], [74, -62], [70, -70], [60, -66], [64, -78]); for (i = -4; i < 5; i++) p.push([i * 20, -2]);
    p.forEach(function (q, i) { var f = 0.75 + Math.sin(t * 6 + i * 1.7) * 0.25; ell(c, q[0], q[1], 5.4, 5.4, 'rgba(255,170,60,' + 0.34 * f + ')'); ell(c, q[0], q[1], 2.5, 2.8, i < 22 ? '#ffe08a' : '#ffb04a'); }); c.restore();
  }
  function river(c, s, t, W, H, ox, oy, o) {
    var M = s.m, y = py(M.river), i, x0 = -ox - 10, x1 = W - ox + 10; if (y > H - oy + 10) return; for (i = 0; i < 26; i++) { var yy = y + 20 + (i * 37.7) % 250, xx = x0 + ((i * 173 + t * (9 + i % 4 * 5)) % (x1 - x0 + 60)) - 30; line(c, [xx, yy, xx + 20 + i % 5 * 8, yy], 'rgba(205,232,255,' + (0.16 + 0.12 * Math.sin(t * 2 + i)) + ')', 2); }
    var mx = px(M.dock.x * -2.2, M.river) , my = y + 128; for (i = 0; i < 7; i++) ell(c, mx + Math.sin(t * 1.4 + i) * 7, my + i * 11 - 30, 30 - Math.abs(i - 3) * 6, 4.4, 'rgba(255,246,214,.55)'); // เงาพระจันทร์เต็มดวง
    for (i = 0; i < 9; i++) { var fx = ((i * 211 + t * 8) % 1700) - 850, fy = y + 46 + (i * 53) % 170; if (fx < x0 - 30 || fx > x1 + 30) continue; fy += Math.sin(t * 1.5 + i) * 2; glow(c, fx, fy - 5, 24, 0.5); ell(c, fx, fy, 8, 4.4, '#5a3a24'); ell(c, fx, fy - 2, 6, 2.6, '#8a5a34'); poly(c, [fx - 2.4, fy - 3, fx + 2.4, fy - 3, fx, fy - 11 - Math.sin(t * 9 + i) * 1.6], '#ffd23a'); } // กะโป๋ไฟ: ตะเกียงในกะลา
    var bx = ((t * 15 + 300) % 2400) - 1200; fireBoat(c, bx, y + 196, t, 0.72, false); if (s.boat) { var T = s.boat, X = px(T.x, M.river + 0.9), Y = py(M.river + 0.9); fireBoat(c, X, Y + 16, t, 1, T.x > 0 && T.st === 'come'); if (T.st === 'wait') bubs.push([X + 6, Y - 92, T.k, T.n - T.got, 1, T.t < 12 && Math.floor(t * 4) % 2 ? '#ffc9bd' : '#ffe08a']); }
  }

  /* ---------- เอฟเฟกต์ ---------- */
  function part(x, y, z, o) { if (parts.length < 170) parts.push({ x: x, y: y, z: z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g || 0, t: o.t || 0.6, m: o.t || 0.6, r: o.r || 4, c: o.c || '#fff', grow: o.grow || 0 }); }
  function burst(x, y, z, n, cols, pw) { if (calm) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = pw * (0.4 + Math.random() * 0.6); part(x, y, z, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: pw * (0.6 + Math.random()), g: pw * 2.6, t: 0.5 + Math.random() * 0.5, r: 2.5 + Math.random() * 3.5, c: cols[i % cols.length] }); } }
  function say(x, y, z, s, col, size) { if (texts.length > 14) texts.shift(); texts.push({ x: x, y: y, z: z, s: s, c: col || '#fff', n: size || 18, t: 1.1 }); }
  function throwItem(k, x0, y0, z0, x1, y1, z1, d) { if (fly.length < 50) fly.push({ k: k, a: [x0, y0, z0], b: [x1, y1, z1], t: 0, d: d || 0.28 }); }
  var GOLD = ['#ffc43a', '#fff3d6', '#f0287a', '#19958c'];
  function onFx(s, e) {
    var p = s.p, top = 0.5 + Math.min(p.stack.length, 40) * 0.15, M = s.m;
    if (e.k === 'pick') {
      var sx = e.x, sy = e.y, best = null, bd = 9, i;
      if (e.it === 'rice') { for (i = 0; i < plants.length; i++) { var d = Math.hypot(plants[i].x - p.x, plants[i].y - p.y); if (!plants[i].t && d < bd) { bd = d; best = plants[i]; } } if (best) { best.t = 3.2; sx = best.x; sy = best.y; burst(sx, sy, 0.3, 3, ['#f3c23d', '#9dbb45'], 1.2); } }
      if (e.it === 'somtam') { i = M.trees[Math.floor(Math.random() * 4)]; throwItem(e.it, i[0], i[1], 1.5, p.x, p.y, top); return; }
      if (e.it === 'fish') { sx = M.sources.fish.x + Math.random() - 0.3; sy = M.sources.fish.y + 1; burst(sx, sy, 0.1, 4, ['#bfeee6', '#7fd0cc'], 1.4); }
      if (e.it === 'chicken') { sx = M.table.x; sy = M.table.y; } if (e.it === 'bamboo') { i = M.grove[Math.floor(Math.random() * 3)]; sx = i[0]; sy = i[1]; burst(sx, sy, 0.5, 3, ['#8cc152', '#d9e6a0'], 1.3); }
      throwItem(e.it, sx, sy, 0.3, p.x, p.y, top);
    }
    if (e.k === 'drop') throwItem(e.it, p.x, p.y, top, e.x - 0.5, -5.7, 0.7 + s.stalls[e.it].raw / 3 * 0.15, 0.24);
    if (e.k === 'bamboo') throwItem('bamboo', p.x, p.y, top, M.pad.x, M.pad.y - 0.3, 0.3, 0.26);
    if (e.k === 'cash') { if (Math.random() < 0.5) throwItem('cash', e.x, e.y, 0.3, p.x, p.y, 0.8, 0.22); }
    if (e.k === 'pay' && Math.random() < 0.7) throwItem('cash', p.x, p.y, 0.8, e.x, e.y, 0, 0.2);
    if (e.k === 'sell') { throwItem('cash', e.x, e.y - 1.3, 0.8, e.x + 1, -4.3, 0.3, 0.35); say(e.x + 0.5, e.y, 1.4, '+' + e.n, '#fff3a8', 15); }
    if (e.k === 'buy') { burst(e.x, e.y, 0.4, 26, GOLD, 3.2); shake = 0.2; }
    if (e.k === 'hit') { burst(e.x, e.y, 0.8, 14, ['#fff3d6', '#d5834c'], 3); shake = 0.35; say(e.x, e.y, 2, e.n ? 'ของหล่น ' + e.n + ' ชิ้น' : 'โอ๊ย!', '#fff', 20); }
    if (e.k === 'slip') { burst(e.x, e.y, 0.3, 16, ['#6b4026', '#94603a'], 2.6); say(e.x, e.y, 2, 'ลื่น!', '#fff', 22); }
    if (e.k === 'mud') burst(e.x, e.y, 0.1, 8, ['#6b4026', '#94603a'], 1.8);
    if (e.k === 'buffaloMud') { burst(e.x, e.y, 0.2, 24, ['#6b4026', '#94603a'], 3); say(e.x, e.y, 2.2, 'แช่โคลนสบาย +' + e.n, '#ffe08a', 19); }
    if (e.k === 'caught') { burst(e.x, e.y, 0.5, 14, ['#fff', '#ffc43a'], 2.4); say(e.x, e.y, 1.6, 'จับได้แล้ว +' + e.n, '#ffe08a', 19); }
    if (e.k === 'boom') { burst(e.x, e.y, 0.8, 22, ['#4a3a38', '#ff8a2a', '#ffd23a'], 3); shake = 0.35; say(e.x, e.y, 2, 'ตูม!', '#fff', 24); }
    if (e.k === 'spicy') { burst(e.x, e.y, 0.8, 16, ['#e8432f', '#ffb02e'], 2.6); say(e.x, e.y, 2, 'เผ็ดหลาย!', '#ffd0b0', 22); }
    if (e.k === 'noShare') say(e.x, e.y, 2, 'บ่แบ่งเด้อ!', '#fff', 22);
    if (e.k === 'shared') { burst(e.x, e.y, 0.8, 14, ['#e9a23c', '#fff3d6'], 2.4); say(e.x, e.y, 2, 'แบ่งให้ชิ้นเดียวเด้อ', '#ffe08a', 19); }
    if (e.k === 'fixed') { burst(e.x, e.y, 0.8, 10, ['#fff', '#7a57b5'], 2); say(e.x, e.y, 2, 'อ้าว ฟังผิด! +' + e.n, '#ffe08a', 19); }
    if (e.k === 'joined') { burst(e.x, e.y, 1, 26, A.RAIN, 3); say(e.x, e.y, 2, 'ม่วนนำกัน!', '#fff', 22); }
    if (e.k === 'full') say(p.x, p.y, 2, 'ตะกร้าเต็มแล้ว', '#fff', 17);
    if (e.k === 'sad') say(e.x, e.y, 1.7, 'รอนานไป', '#ffd0c0', 15);
    if (e.k === 'unload') burst(e.x, -5.2, 0.8, 8, ['#e8b437', '#f08a2c'], 2);
    if (e.k === 'bambooDone') burst(M.pad.x, M.pad.y, 1, 26, GOLD, 3.4);
    if (e.k === 'give') throwItem(e.it, p.x, p.y, top, e.x, e.y, 0.8, 0.22);
    if (e.k === 'asked') { burst(e.x, e.y, 0.9, 20, GOLD, 2.8); say(e.x, e.y, 2.3, 'ขอบใจหลายๆ +' + e.n, '#ffe08a', 19); }
    if (e.k === 'powder') { burst(e.x, e.y, 0.6, 10, ['#3a2a33', '#ffb02e', '#ffe08a'], 2); say(e.x, e.y, 2.8, 'หมื่อ +' + e.n, '#ffd0a0', 18); }
    if (e.k === 'hot') { burst(e.x, e.y, 1, 12, ['#ffe08a', '#f0287a'], 2.4); say(e.x, e.y, 2, 'สู้ๆ!', '#ffe08a', 18); }
    if (e.k === 'nagaGot') { burst(e.x, e.y, 0.8, 16, ['#ff6e8c', '#ffd0dc', '#fff'], 2.6); say(e.x, e.y, 1.6, 'ลูกไฟพญานาค +' + e.n, '#ffc0d0', 18); }
    if (e.k === 'boated') { burst(e.x, e.y, 1, 26, GOLD, 3); say(e.x, e.y, 2.3, 'เหมาหมดลำ +' + e.n, '#ffe08a', 20); }
    if (e.k === 'rain') burst(e.x, e.y, 0.2, 10, ['#fff3d6', '#ffc43a'], 2);
    if (e.k === 'bird') { birds.push({ x0: p.x, y0: p.y, x1: e.x, l: e.l.slice(0, 8), t: 0 }); say(p.x, p.y, 2, 'นกมารับแล้ว', '#fff', 17); }
  }

  /* ---------- วาดหนึ่งเฟรม ---------- */
  function fr(t, on, sp) { return on ? Math.floor(t * (sp || 9)) % 4 : 1; }
  function pile(c, k, n, x, y, z, cols) { // กองของบนโต๊ะ
    var it = A.item(k), th = A.THICK[k] * S, i, q; for (q = 0; q < cols; q++) { var m = Math.floor((n + cols - 1 - q) / cols), X = px(x + q * 0.46, y), Y = py(y, z); for (i = 0; i < m; i++) put(c, it, X, Y - i * th, 0.86); }
  }
  function tower(c, list, x, y, lean) { // กองบนหลังผู้เล่น
    var h = 0; if (list.length > 44) list = list.slice(-44); var n = list.length; for (var i = 0; i < n; i++) { var b = Math.pow(i / 10, 1.5); put(c, A.item(list[i]), x + lean[0] * b + Math.sin(h * 0.03 + lean[2]) * b * 0.8, y - h + lean[1] * b * 0.2, 0.9); h += A.THICK[list[i]] * S * 0.95; }
  }
  var bubs = [], tags = []; function bubble(c, x, y, k, n, a, col) { bubs.push([x, y, k, n, a, col]); }
  function bubbleNow(c, x, y, k, n, a, col) {
    c.globalAlpha = a; ell(c, x, y + 3, 19, 18, 'rgba(70,20,30,.25)'); ell(c, x, y, 19, 18, col || '#fff'); poly(c, [x - 5, y + 15, x + 5, y + 15, x - 1, y + 25], col || '#fff'); put(c, A.dish(k), x, y - 4, 0.72); T(c, String(n), x, y + 15, 14, '#5a1230', 'center'); c.globalAlpha = 1;
  }
  function shadow(c, x, y, r) { ell(c, px(x, y), py(y), r, r * 0.36, 'rgba(90,25,20,.24)'); }

  function draw(c, s, t, dt, view, o) {
    V = view; var W = view.VW, H = view.VH, p = s.p, i, k, L = [];
    o = o || {};
    var M = s.m, gk = view.sc + M.key + M.muds.length + (s.d.pal || 0); if (!ground || ground.key !== gk) { ground = null; ground = makeGround(view.sc, M, s.d.pal); ground.key = gk; }
    // กล้อง
    var fx = o.focus ? o.focus.x : p.x, fy = o.focus ? o.focus.y : p.y, tx = px(fx, fy), ty = py(fy) - 30, mx = Math.max(0, 420 - W / 2);
    tx = Math.max(-mx, Math.min(mx, tx)); var mid = o.mid || 0.58; ty = Math.max(-560 + H * mid, Math.min(Math.max(-560 + H * mid, 470 - H * (1 - mid)), ty));
    if (W > 900) tx *= 0.3; var lim = W / 2 - 74, me = px(fx, fy); tx = Math.max(me - lim, Math.min(me + lim, tx)); // ผู้เล่นไม่หลุดขอบจอ
    var e = o.snap ? 1 : 1 - Math.exp(-dt * 6); cam.x += (tx - cam.x) * e; cam.y += (ty - cam.y) * e;
    if (shake > 0) shake = Math.max(0, shake - dt);
    var sh = calm ? 0 : shake * 14, ox = W / 2 - cam.x + Math.sin(t * 70) * sh, oy = H * mid - cam.y + Math.cos(t * 61) * sh;
    c.fillStyle = PAL[s.d.pal || 0].g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(ox, oy); c.drawImage(ground.cv, ground.x, ground.y, ground.w, ground.h);
    white = snow && !o.dry ? Math.min(1, white + dt / (o.menu ? 4 : 50)) : Math.max(0, white - dt / 3);
    if (white > 0) for (i = 0; i < DRIFT.length; i++) { e = DRIFT[i]; if (M.river && e[1] > M.river - 1.1) continue; var wa = Math.min(1, Math.max(0, white * 2.2 - e[4] * 1.2)); if (wa > 0) { c.globalAlpha = wa * 0.8; ell(c, px(e[0], e[1]), py(e[1]), e[2] * (0.6 + wa * 0.4), e[3], '#fbfdff'); } } c.globalAlpha = 1;
    var vis = function (x, y, m) { var X = px(x, y) + ox, Y = py(y) + oy; return X > -m && X < W + m && Y > -m * 0.4 && Y < H + m * 1.7; };
    function add(y, f) { L.push({ y: y, f: f }); }
    function hide(x, y, w, h) { var X = px(x, y) - px(p.x, p.y), Y = py(y) - py(p.y); return Math.abs(X) < w && Y > 4 && Y < h ? 0.45 : 1; }

    tags = [];
    // แผ่นปลดล็อก
    if (!o.menu) {
      var goal = s.goal;
      K.visible(s).forEach(function (q) { if (vis(q.x, q.y, 60)) tile(c, s, q, t, goal && goal.id === q.id); });
      // เสื่อส่งของและเสื่อเงิน
      K.KINDS.forEach(function (k) { var st = s.stalls[k]; if (!st.open) return; mat(c, st.x - 0.7, -4.5, 1.15, 0.95, K.count(p.stack, k) ? '#fff3d6' : 'rgba(255,243,214,.55)'); });
      if (s.own.pad && !s.own.master) { var n = K.poles(s) - s.bamboo; add(M.pad.y + 1, function () { if (n > 0) { bubble(c, px(M.pad.x, M.pad.y) + 62, py(M.pad.y) - 40, 'bamboo', n, 1); } }); }
      if (s.own.deco) { var a = Math.min(1, s.launch / (s.rules > 1 ? C.goLaunch : C.launchHold)), X = px(M.pad.x, M.pad.y), Y = py(M.pad.y); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(X, Y, 62, 39, 0, 0, 6.283); c.stroke(); c.strokeStyle = '#f0287a'; c.lineWidth = 9; c.beginPath(); c.ellipse(X, Y, 62, 39, 0, -1.57, -1.57 + a * 6.283); c.stroke(); }
    }
    // นาข้าว ต้นมะละกอ กอไผ่ ต้นตาล
    bubs = []; if (M.river) river(c, s, t, W, H, ox, oy, o);
    plants.forEach(function (q, i) { if (q.t > 0) q.t = Math.max(0, q.t - dt); if (vis(q.x, q.y, 30)) add(q.y, function () { var g = q.t > 0 ? Math.max(0, 1 - q.t / 1.2) : 1; if (g > 0) { c.save(); c.translate(px(q.x, q.y), py(q.y)); c.rotate(calm ? 0 : Math.sin(t * 1.8 + q.x * 2 + q.y) * 0.05); put(c, A.rice(1), 0, 0, 0.95 * g); c.restore(); } else put(c, A.rice(0), px(q.x, q.y), py(q.y)); }); });
    M.trees.forEach(function (q, i) { if (vis(q[0], q[1], 90)) add(q[1], function () { c.globalAlpha = hide(q[0], q[1], 52, 120); put(c, A.papaya(s.stalls.somtam.open ? 5 : 3), px(q[0], q[1]), py(q[1])); cap(c, px(q[0], q[1]), py(q[1]) - 98, 26, 9); c.globalAlpha = 1; }); });
    M.grove.forEach(function (q, i) { if (vis(q[0], q[1], 120)) add(q[1], function () { c.globalAlpha = hide(q[0], q[1], 56, 160); put(c, A.bamboo(0), px(q[0], q[1]), py(q[1])); c.globalAlpha = 1; }); });
    if (!M.palms) { var Ts = s.d.tiles.concat([M.table, M.stage, M.home]); M.palms = PALMS.filter(function (q) { if (M.river && q[1] > M.river - 1.2) return false; return !Ts.some(function (k) { var dx = px(k.x, k.y) - px(q[0], q[1]), dy = py(q[1]) - py(k.y); return Math.abs(dx) < 62 && dy > -6 && dy < q[2] + 52; }); }); } // ต้นตาลที่จะบังแผ่นปลดล็อกไม่ต้องปลูก
    M.palms.forEach(function (q) { if (vis(q[0], q[1], 130)) add(q[1], function () { var X = px(q[0], q[1]), Y = py(q[1]); c.globalAlpha = hide(q[0], q[1], 40, 150); put(c, A.palm(q[2]), X, Y); cap(c, X, Y - q[2] - 22, 27, 12); c.globalAlpha = 1; }); });
    TUNG.forEach(function (q, i) { add(q[1], function () { put(c, A.tung(q[2], q[3]), px(q[0], q[1]), py(q[1])); }); });
    add(-7.2, function () { bunting(c, t); });
    // โต๊ะหมักไก่
    var Tb = M.table; if (vis(Tb.x, Tb.y, 80)) add(Tb.y + 0.1, function () { box(c, Tb.x, Tb.y, 0, 1.3, 0.8, 0.55, '#b9772e'); ell(c, px(Tb.x - 0.25, Tb.y), py(Tb.y, 0.62), 15, 7, '#d9dde0'); ell(c, px(Tb.x - 0.25, Tb.y), py(Tb.y, 0.68), 12, 5, '#c2541f'); if (s.stalls.chicken.open) for (var i = 0; i < 3; i++) put(c, A.item('chicken'), px(Tb.x + 0.3, Tb.y), py(Tb.y, 0.58 + i * 0.16), 0.7); });
    // เข่งปลา
    var Cr = M.creel; if (vis(Cr.x, Cr.y, 60)) add(Cr.y, function () { var X = px(Cr.x, Cr.y), Y = py(Cr.y); ell(c, X, Y, 17, 6, 'rgba(90,30,20,.22)'); rr(c, X - 15, Y - 20, 30, 20, 7, '#c9863a'); rr(c, X - 16, Y - 24, 32, 7, 3.5, '#e2a857'); if (s.stalls.fish.open) { put(c, A.item('fish'), X, Y - 22, 0.8); put(c, A.item('fish'), X - 3, Y - 26, 0.8, true); } });

    // ร้าน
    K.KINDS.forEach(function (k) { var st = s.stalls[k]; if (st.open || o.menu) shop(c, s, k, st, t, add, vis, o); });
    // ลูกมือ
    s.helpers.forEach(function (h, i) { if (!vis(h.x, h.y, 60)) return; var who = ['g81m', 'g522f', 'g163m', 'g944f'][i % 4]; A.guest([81, 522, 163, 944][i % 4], i % 2 ? 'f' : 'm'); add(h.y, function () { shadow(c, h.x, h.y, 14); var bk = h.st === 'back'; var l = []; for (var j = 0; j < h.n; j++) l.push(h.k); var X = px(h.x, h.y), Y = py(h.y); if (h.hot > 0) { ell(c, X, Y, 22, 9, 'rgba(255,196,58,.55)'); if (Math.random() < 0.3) part(h.x, h.y, 1, { vz: 0.8, t: 0.4, r: 3, c: '#ffe08a' }); } if (!bk) tower(c, l, X, Y - 20, [0, 0, 0]); put(c, A.man(who, { fr: fr(t + i, h.moving), back: bk, arm: h.st === 'pick' ? 'work' : 'down' }), X, Y, 0.95, h.face < 0 && !bk); if (bk) tower(c, l, X, Y - 20, [0, 0, 0]); }); });
    // ลานบั้งไฟ
    if (s.own.pad || o.menu) add(M.pad.y, function () { c.globalAlpha = o.menu ? 1 : hide(M.pad.x, M.pad.y, 46, 210) < 1 ? 0.6 : 1; tower2(c, s, t, o); c.globalAlpha = 1; });
    if (s.own.master && !o.menu) { add(M.pad.y + 0.7, function () { var w = s.own.deco ? 'up' : 'work', x1 = M.pad.x - 2.05, y1 = M.pad.y + 0.7, x2 = M.pad.x - 1.35, y2 = M.pad.y + 1; shadow(c, x1, y1, 13); shadow(c, x2, y2, 13); put(c, A.man('ek', { fr: fr(t, !s.own.deco, 4), arm: w }), px(x1, y1), py(y1), 0.95); put(c, A.man('phum', { fr: fr(t + 0.3, !s.own.deco, 4), arm: w }), px(x2, y2), py(y2), 0.95); }); }
    // เวทีหมอลำ
    if (s.own.stage || o.menu) add(M.stage.y + 0.2, function () { stage(c, t, M.stage.x, M.stage.y); });
    // รถอีแต๋น
    if (s.truck) add(s.truck.y, function () { var q = s.truck, j = q.moving ? Math.sin(t * 40) * 1.2 : 0; put(c, A.truck(q.st === 'go' && q.plan && q.i < q.plan.length), px(q.x, q.y), py(q.y) + j, 0.92, q.face < 0); if (q.moving) part(q.x, q.y, 0.2, { vx: -0.5, vz: 0.4, t: 0.5, r: 5, c: '#e8c39a', grow: 8 }); });
    // ของหล่น
    s.drops.forEach(function (d) { add(d.y, function () { var q = Math.max(0, d.hold / 0.9), X = d.x + (d.fx - d.x) * q, Y = d.y + (d.fy - d.y) * q; if (d.t < 3 && Math.floor(t * 8) % 2) return; if (d.sky && q > 0) ell(c, px(d.x, d.y), py(d.y), 9, 4, 'rgba(90,25,20,.28)'); put(c, A.item(d.k), px(X, Y), py(Y, d.sky ? q * 9 : Math.sin(q * 3.14) * 1.2) + Math.sin(t * 6 + d.x) * 2 - 3, 0.95); }); });
    // ส้มตำเผ็ด
    if (s.spicy) add(s.spicy.y, function () { var X = px(s.spicy.x, s.spicy.y), Y = py(s.spicy.y); ell(c, X, Y, 24, 11, 'rgba(232,67,47,.35)'); put(c, A.dish('somtam'), X, Y - 16 + Math.sin(t * 5) * 3, 1.25); T(c, 'เผ็ดจัด', X, Y + 24, 14, '#fff', 'center', FONT, '#a11f2a', 4); });
    // งานฝากกับถุงหมื่อ
    if (s.ask && !o.menu) add(s.ask.y, function () { var a = s.ask, w = a.look % 2 ? 'f' : 'm', X = px(a.x, a.y), Y = py(a.y), ok = a.got >= a.n; A.guest(a.look, w); shadow(c, a.x, a.y, 14); if (!ok) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,224,138,.9)'; c.setLineDash([7, 6]); c.beginPath(); c.ellipse(X, Y, 40, 25, 0, 0, 6.283); c.stroke(); c.setLineDash([]); } put(c, A.man('g' + a.look + w, { fr: fr(t, ok, 8), arm: 'up' }), X, Y - (ok ? Math.abs(Math.sin(t * 8)) * 9 : 0), 1); if (ok) heart(c, X, Y - 96); else bubble(c, X + 20, Y - 92, a.k, a.n - a.got, 1, a.t < 12 && Math.floor(t * 4) % 2 ? '#ffc9bd' : '#ffe08a'); });
    if (s.pouch) add(s.pouch.y, function () { var X = px(s.pouch.x, s.pouch.y), Y = py(s.pouch.y); if (s.pouch.t < 4 && Math.floor(t * 8) % 2) return; ell(c, X, Y, 24, 11, 'rgba(255,196,58,.45)'); pouch(c, X, Y - 6 + Math.sin(t * 5) * 3, 1.1); T(c, 'หมื่อ', X, Y + 24, 14, '#fff', 'center', FONT, '#3a2a33', 4); });
    // สัตว์และขบวน
    s.buffalo.forEach(function (b) { add(b.y, function () { var st = b.st === 'mud' ? 'mud' : b.st === 'chase' || b.st === 'warn' ? 'chase' : 'home'; put(c, A.buffalo(st === 'mud' ? 0 : fr(t, true, 12), st), px(b.x, b.y), py(b.y), 1, (b.face || 1) < 0); if (b.from) T(c, 'จาก' + b.from, px(b.x, b.y), py(b.y, 2.3), 14, '#fff', 'center', FONT, '#8f1c4e', 4); if (b.st === 'chase' && Math.random() < 0.5) part(b.x, b.y, 0.1, { vx: Math.random() - 0.5, vz: 0.6, t: 0.5, r: 5, c: '#e8b98a', grow: 10 }); }); });
    (s.thief ? [s.thief] : []).concat(s.flock || []).forEach(function (h) { add(h.y, function () { var X = px(h.x, h.y), Y = py(h.y); put(c, A.hen(fr(t, true, 12), 0), X, Y, 1, (h.face || 1) < 0); for (var i = 0; i < h.n; i++) put(c, A.item(h.k), X - 4, Y - 26 - i * 6, 0.6); }); });
    if (s.invite && !o.menu) add(s.invite.y - 0.75, function () { invite(c, s, t); });
    if (s.parade) parade(c, s.parade, t, add);
    if (s.hoarder) add(s.hoarder.y, function () { var h = s.hoarder; shadow(c, h.x, h.y, 14); put(c, A.man('huang', { fr: fr(t, h.moving || h.st !== 'stroll', h.st === 'run' ? 14 : 7), arm: 'carry' }), px(h.x, h.y), py(h.y), 1, (h.face || 1) < 0); if (h.st !== 'run') tag(c, WHO.name('huang'), h.x, h.y); });
    if (s.muddle) add(s.muddle.y, function () { var h = s.muddle; shadow(c, h.x, h.y, 14); put(c, A.man('jod', { fr: 1, arm: 'up' }), px(h.x, h.y) + Math.sin(t * 9) * 1.2, py(h.y), 1); tag(c, WHO.name('jod'), h.x, h.y); var X = px(h.x, h.y) + 26, Y = py(h.y) - 86; for (var i = 0; i < 3; i++) ell(c, X + i * 9, Y - Math.abs(Math.sin(t * 5 + i)) * 5, 3.4, 3.4, '#fff'); });
    if (s.pride) pride(c, s, t, add, vis);
    wander(c, t, dt, add, vis, !!s.pride, M.pond, M.river ? M.river - 0.9 : 0);
    // ผู้เล่น
    if (!o.noPlayer) add(p.y, function () { player(c, s, t, dt); });
    L.sort(function (a, b) { return a.y - b.y; }); for (i = 0; i < L.length; i++) L[i].f();
    if (M.river) { c.restore(); night(c, s, t, W, H, ox, oy, o); c.save(); c.translate(ox, oy); TUNG.forEach(function (q, i) { var X = px(q[0], q[1]) + 13, Y = py(q[1]) - 158 + Math.sin(t * 1.3 + i) * 2; glow(c, X, Y + 8, 46, 0.55); rr(c, X - 8, Y - 2, 16, 20, 6, '#ffb04a'); rr(c, X - 4, Y - 2, 8, 20, 4, '#ffe08a'); rr(c, X - 9, Y - 5, 18, 4, 2, '#8f1c4e'); rr(c, X - 7, Y + 16, 14, 4, 2, '#8f1c4e'); }); [M.dock, M.sources.fish].forEach(function (q, j) { var X = px(q.x + (j ? 0.8 : 1.05), M.river + 0.7), Y = py(M.river + 0.7); line(c, [X, Y, X, Y - 46], '#5a3a24', 4); glow(c, X, Y - 50, 40, 0.6); rr(c, X - 6, Y - 60, 12, 15, 4, '#ffd23a'); }); s.nagas.forEach(function (b, i) { if (b.t < 0) return; var X = px(b.x, M.river + 0.5), Y = py(M.river + 0.5), z = ballZ(b), N = C.events.naga; for (var k = 0; k < 3; k++) { var q = (t * 0.9 + k / 3) % 1; c.globalAlpha = (1 - q) * (b.t < N.warn + N.low ? 0.8 : 0.2); c.lineWidth = 2; c.strokeStyle = '#ffb5c8'; c.beginPath(); c.ellipse(X, Y, 8 + q * 30, 4 + q * 13, 0, 0, 6.3); c.stroke(); } c.globalAlpha = 1; if (z > 0) { c.globalAlpha = Math.max(0, 1 - Math.max(0, b.t - N.warn - N.low - 1.6) / 1.4); ball(c, X, Y - z * S, 13, t); c.globalAlpha = 1; } }); }
    if (s.invite && !o.menu) inviteSign(c, s, t);
    for (i = 0; i < bubs.length; i++) bubbleNow.apply(null, [c].concat(bubs[i]));
    for (i = 0; i < tags.length; i++) T(c, tags[i][0], tags[i][1], tags[i][2], 14, '#fff', 'center', FONT, '#6b1a30', 4);
    // ของที่ลอยอยู่
    for (i = birds.length - 1; i >= 0; i--) { var bd = birds[i]; bd.t += dt / 1.1; if (bd.t >= 1) { birds.splice(i, 1); continue; } var bq = bd.t, bx2 = bd.x0 + (bd.x1 - bd.x0) * bq, by2 = bd.y0 + (-5.4 - bd.y0) * bq, bz = 1.4 + Math.sin(bq * 3.14) * 2.4, BX = px(bx2, by2), BY = py(by2, bz); for (var bi = 0; bi < bd.l.length; bi++) put(c, A.item(bd.l[bi]), BX, BY + 26 - bi * 5, 0.8); bird(c, BX, BY, t, 1.5, bd.x1 < bd.x0); }
    if (s.stray) { var y = s.stray, X = px(y.x, y.y), Y = py(y.y, 0.7); c.save(); c.translate(X, Y); c.rotate(Math.atan2(Math.sin(y.a) * A.F, Math.cos(y.a)) + 1.57); put(c, A.dish('rocket'), 0, 0, 1.5); c.restore(); for (i = 0; i < 2; i++) part(y.x - 0.3, y.y, 0.7, { vx: -2, vy: Math.random() - 0.5, t: 0.5, r: 5, c: i ? '#ffb02e' : '#f3e6d8', grow: 9 }); }
    for (i = fly.length - 1; i >= 0; i--) { var f = fly[i]; f.t += dt / f.d; if (f.t >= 1) { fly.splice(i, 1); continue; } var q = f.t, fxx = f.a[0] + (f.b[0] - f.a[0]) * q, fyy = f.a[1] + (f.b[1] - f.a[1]) * q, fz = f.a[2] + (f.b[2] - f.a[2]) * q + Math.sin(q * 3.1416) * 0.9; put(c, A.item(f.k), px(fxx, fyy), py(fyy, fz), 0.85); }
    for (i = parts.length - 1; i >= 0; i--) { var b = parts[i]; b.t -= dt; if (b.t <= 0) { parts.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= b.g * dt; if (b.z < 0) b.z = 0; b.r += b.grow * dt; c.globalAlpha = Math.min(1, b.t / b.m * 1.4) * (b.grow ? 0.5 : 1); ell(c, px(b.x, b.y), py(b.y, b.z), b.r, b.grow ? b.r * 0.8 : b.r, b.c); } c.globalAlpha = 1;
    if (!o.menu && s.goal && !o.noGoal) arrow(c, s, t);
    for (i = texts.length - 1; i >= 0; i--) { b = texts[i]; b.t -= dt; if (b.t <= 0) { texts.splice(i, 1); continue; } b.z += dt * 0.7; c.globalAlpha = Math.min(1, b.t * 2.5); c.font = '500 ' + b.n + 'px ' + FONT; var half = c.measureText(b.s).width / 2 + 8, bx = Math.max(half - ox, Math.min(W - half - ox, px(b.x, b.y))); T(c, b.s, bx, py(b.y, b.z), b.n, b.c, 'center', FONT, '#6b1a30', 5); } c.globalAlpha = 1;
    c.restore();
    if (PAL[s.d.pal || 0].tint && !o.dry) { c.fillStyle = PAL[s.d.pal].tint; c.fillRect(0, 0, W, H); }
    if (s.windX && !o.menu && !o.dry) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4; for (i = 0; i < 16; i++) { var wy = (i * 73.7 + 40) % H, wl = 50 + i % 4 * 26, wx = ((i * 131 + t * (520 + i % 5 * 90) * s.windX) % (W + 200) + W + 200) % (W + 200) - 100; c.globalAlpha = 0.25 + (i % 3) * 0.18; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + wl * 0.5, wy - 5, wx + wl, wy); c.stroke(); } c.globalAlpha = 1; }
    if (snow && !o.dry) flakes(c, W, H, t, s.windX || 0);
    // ป้ายบอกทิศงานฝากที่อยู่นอกจอ
    if (s.ask && !o.menu && s.ask.got < s.ask.n) { var ax = px(s.ask.x, s.ask.y) + ox, ay = py(s.ask.y) + oy - 40; if (ax < 20 || ax > W - 20 || ay < 110 || ay > H - 20) { ax = Math.max(30, Math.min(W - 30, ax)); ay = Math.max(170, Math.min(H - 50, ay)); bubbleNow(c, ax, ay, s.ask.k, s.ask.n - s.ask.got, 0.95, '#ffe08a'); } }
    // ลูกไฟพญานาคกับเรือไฟที่อยู่นอกจอ
    if (M.river && !o.menu) { var nb = s.nagas.filter(function (b) { var N = C.events.naga; return b.t > 0 && b.t < N.warn + N.low; })[0]; if (nb) { var nx2 = px(nb.x, M.river) + ox, ny2 = py(M.river) + oy; if (nx2 < 24 || nx2 > W - 24 || ny2 > H - 20) ball(c, Math.max(30, Math.min(W - 30, nx2)), Math.min(H - 56, ny2), 13 + Math.sin(t * 10) * 1.5, t); } if (s.boat && s.boat.st === 'wait') { var qx = px(M.dock.x, M.river) + ox, qy = py(M.river) + oy; if (qx < 20 || qx > W - 20 || qy > H + 30) bubbleNow(c, Math.max(30, Math.min(W - 30, qx)), Math.min(H - 92, qy), s.boat.k, s.boat.n - s.boat.got, 0.95, '#ffe08a'); } }
    if (s.p.smoke > 0 && !o.menu) { var sm = Math.min(1, s.p.smoke, (C.pranks.smoke.last - s.p.smoke) * 2.5); for (i = 0; i < 22; i++) { var sx = ((i * 97 + t * (26 + i % 4 * 12)) % (W + 240)) - 120, sy2 = (i * 139) % H + Math.sin(t * 0.8 + i) * 18, sd = Math.hypot(sx - W / 2, sy2 - H * 0.56), sa = sm * Math.min(0.9, 0.3 + sd / 420); c.globalAlpha = sa; ell(c, sx, sy2, 92, 66, i % 3 ? '#e9e2da' : '#cfc6be'); } c.globalAlpha = 1; }
    // ลูกศรบอกทิศควายที่อยู่นอกจอ
    s.buffalo.forEach(function (b) { if (b.st === 'home' || b.st === 'mud') return; var X = px(b.x, b.y) + ox, Y = py(b.y) + oy; if (X < 10 || X > W - 10 || Y < 60 || Y > H - 10) { X = Math.max(34, Math.min(W - 34, X)); Y = Math.max(150, Math.min(H - 60, Y)); var z = 1 + Math.sin(t * 14) * 0.08; ell(c, X, Y, 27 * z, 27 * z, '#e8432f'); ell(c, X, Y, 22 * z, 22 * z, '#fff3d6'); c.save(); c.beginPath(); c.arc(X, Y, 21 * z, 0, 6.3); c.clip(); put(c, A.buffalo(0, 'chase'), X - 14, Y + 20, 0.55, false); c.restore(); } });
  }
  function mat(c, x, y, w, d, col) { var q = [px(x - w / 2, y - d / 2), py(y - d / 2), px(x + w / 2, y - d / 2), py(y - d / 2), px(x + w / 2, y + d / 2), py(y + d / 2), px(x - w / 2, y + d / 2), py(y + d / 2)]; poly(c, q, 'rgba(110,35,30,.22)'); c.setLineDash([6, 5]); c.lineWidth = 2.2; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
  function tile(c, s, q, t, on) {
    var w = 1.62, d = 1.5, X = px(q.x, q.y), Y = py(q.y), paid = (s.paid[q.id] || 0) / q.cost, z = on ? 1 + Math.sin(t * 5) * 0.03 : 1;
    c.save(); c.translate(X, Y); c.scale(z, z); c.translate(-X, -Y);
    var P = function (a, b) { return [px(q.x - w / 2, q.y + b), py(q.y + b), px(q.x + w / 2, q.y + b), py(q.y + b), px(q.x + w / 2, q.y + a), py(q.y + a), px(q.x - w / 2, q.y + a), py(q.y + a)]; };
    poly(c, P(d / 2, -d / 2), q.main ? '#8f1c4e' : '#3a3152'); if (paid > 0) poly(c, P(d / 2, d / 2 - d * paid), '#2f9a5a');
    poly(c, P(d / 2, -d / 2)); c.lineWidth = 3; c.strokeStyle = on ? '#ffe08a' : 'rgba(255,243,214,.85)'; if (!on) c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    put(c, A.tileIcon(q.id), X + 2, Y - 9, 0.95); T(c, String(q.cost - (s.paid[q.id] || 0)), X - 3, Y + 18, 17, '#fff', 'center', FONT, 'rgba(40,10,30,.6)', 3.5);
    c.restore();
    var near = K.dist(s.p, q); if (near < 2.4 && (!tags.length || near < tags[0][3])) tags = [[q.name, X - 6, Y + 40, near]];
  }
  function bunting(c, t) {
    for (var i = 0; i < TUNG.length; i++) for (var j = i + 1; j < TUNG.length; j++) { var a = TUNG[i], b = TUNG[j]; if (Math.abs(b[0] - a[0]) > 3.9) continue; var x0 = px(Math.min(a[0], b[0]), a[1]), x1 = px(Math.max(a[0], b[0]), a[1]), y = py(a[1]) - 152; c.strokeStyle = '#fff3d6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + 44, x1, y); c.stroke(); for (var n = 1; n < 10; n++) { var u = n / 10, X = x0 + (x1 - x0) * u, Y = y + 88 * u * (1 - u), w = calm ? 0 : Math.sin(t * 3 + n) * 2; poly(c, [X - 6, Y, X + 6, Y, X + w, Y + 14], ['#e8432f', '#ffc43a', '#19958c', '#f0287a', '#3a62b0'][(n + i) % 5]); if (n === 7) { var sw = calm ? 0 : Math.sin(t * 1.3 + i) * 0.12; c.save(); c.translate(X, Y); c.rotate(sw); line(c, [0, 0, 0, 16], '#fff3d6', 1.4); put(c, A.web(13, i % 2 ? 'teal' : 'pink', i % 2), 0, 30); c.restore(); } } }
  }
  var CLERK = { rice: ['sa'], somtam: ['joi'], fish: ['duean', 'dao'], chicken: ['ton', 'non'] };
  var MIX = { rice: 'somtam', somtam: 'fish', fish: 'rice', chicken: 'fish' };
  function clerks(s, k) { return k === 'chicken' && s.lead === 'pair1' ? ['thong', 'kham'] : CLERK[k]; }
  function shop(c, s, k, st, t, add, vis, o) {
    if (!vis(st.x, st.y, 190)) return;
    var col = SHOPCOL[k], who = clerks(s, k), show = s.muddle ? MIX[k] : k, busy = st.busy, g = Math.floor(t * (busy ? 6 : 1.4)) % 2;
    add(-6.75, function () { put(c, A.parasol(col, '#fff3d6'), px(st.x + 1.15, -6.75), py(-6.75), 0.92); cap(c, px(st.x + 1.15, -6.75), py(-6.75) - 92, 27, 9); });
    add(-6.45, function () { who.forEach(function (w, i) { var x = st.x + (who.length > 1 ? 0.62 + i * 0.72 : 0.95); put(c, A.man(w, { fr: busy ? g : 1, arm: busy && (i === 0 || g) ? 'work' : 'down' }), px(x, -6.45), py(-6.45), 0.92); }); });
    add(-5.6, function () {
      box(c, st.x, -5.75, 0, 2.7, 0.85, 0.62, '#b9772e', { top: '#dca55a' });
      var X = px(st.x - 1.35, -5.325), Y = py(-5.325, 0.62), w = 2.7 * S; rr(c, X, Y, w, 21, 2, col); for (var i = 0; i < 9; i++) poly(c, [X + i * w / 9, Y + 20, X + (i + 1) * w / 9, Y + 20, X + (i + 0.5) * w / 9, Y + 28], i % 2 ? '#fff3d6' : col);
      T(c, C.items[show].name, X + w / 2, Y + 16, 15, '#fff', 'center', FONT, 'rgba(60,10,30,.45)', 3);
      put(c, A.gear(k, g), px(st.x + 0.85, -5.8), py(-5.8, 0.62), 0.78);
      if (busy && k !== 'somtam' && Math.random() < 0.25) part(st.x + 0.85, -5.8, 1.5, { vz: 0.8, vx: 0.2, t: 0.9, r: 4, c: '#fff8ec', grow: 9 });
      if (st.raw > 0) pile(c, k, st.raw, st.x - 1.02, -5.7, 0.64, 3);
      if (!o.menu && Math.abs(s.p.x - st.x) < 1.9 && s.p.y < -2.6) T(c, who.map(WHO.name).join('กับ'), X + w / 2 + 4, Y + 44, 14, '#fff', 'center', FONT, '#6b1a30', 4);
    });
    if (st.hot && busy && Math.random() < 0.4) part(st.x + 0.85, -5.8, 1.2, { vz: 1.6, vx: Math.random() - 0.5, t: 0.5, r: 5, c: Math.random() < 0.5 ? '#ff8a2a' : '#ffd23a', grow: 4 });
    if (st.cash > 0) add(-4.25, function () { var n = Math.min(54, Math.ceil(st.cash / Math.min(20, s.d.goods[k].price))), it = A.item('cash'); for (var i = 0; i < n; i++) { var q = i % 6, z = Math.floor(i / 6); put(c, it, px(st.x + 0.7 + (q % 3) * 0.42, -4.5 + Math.floor(q / 3) * 0.42), py(-4.5 + Math.floor(q / 3) * 0.42, z * 0.1), 0.72); } });
    var n = 0; st.line.forEach(function (u) {
      if (!vis(u.x, u.y, 60)) return; var idx = u.st === 'leave' ? 9 : n++;
      add(u.y, function () { guestDraw(c, s, u, t); if (u.st !== 'leave' && idx < 2 && u.st === 'wait') { var late = u.wait / C.customers.patience; if (!idx) bubble(c, px(u.x, u.y) - 22, py(u.y) - 84, show, u.want - u.got, idx ? 0.8 : 1, late > 0.65 ? '#ffc9bd' : '#fff'); } });
    });
  }
  function guestDraw(c, s, u, t) {
    var mv = u.moving, bk = u.st === 'leave', X = px(u.x, u.y), Y = py(u.y), crouch = s.scare > 0 && !bk ? 0.72 : 1, a = { fr: fr(t + u.id, mv), back: bk, arm: s.scare > 0 && !bk ? 'up' : 'down', sad: u.sad };
    if (bk && !u.sad) a.arm = 'carry';
    shadow(c, u.x, u.y, u.pair ? 24 : 14); c.save(); c.translate(X, Y); c.scale(1, crouch);
    if (u.pair) { var m = u.look % 3, g = m === 0 ? ['m', 'm'] : m === 1 ? ['f', 'f'] : ['m', 'f']; A.guest(u.look, g[0]); A.guest(u.look + 5003, g[1]); put(c, A.man('g' + u.look + g[0], a), -12, 0, 0.92); put(c, A.man('g' + (u.look + 5003) + g[1], a), 12, 0, 0.92); if (Math.floor(t * 1.2 + u.id) % 3 === 0) heart(c, 0, -80); }
    else { var w = u.look % 2 ? 'f' : 'm'; A.guest(u.look, w); put(c, A.man('g' + u.look + w, a), 0, 0, 0.92); }
    c.restore();
    if (bk && !u.sad && u.y > -10) { ell(c, X, Y - 84, 11, 11, '#ffd23a'); ell(c, X - 4, Y - 86, 1.5, 2, '#5a2a12'); ell(c, X + 4, Y - 86, 1.5, 2, '#5a2a12'); c.strokeStyle = '#5a2a12'; c.lineWidth = 1.8; c.beginPath(); c.arc(X, Y - 83, 5, 0.3, 2.84); c.stroke(); }
  }
  function cap(c, x, y, w, h) { if (white < 0.15) return; var a = c.globalAlpha, k = Math.min(1, white * 1.6); c.globalAlpha = a * k; ell(c, x, y, w * (0.5 + k * 0.5), h * (0.5 + k * 0.5), '#fbfdff'); ell(c, x + w * 0.3, y + h * 0.35, w * 0.6, h * 0.6, '#dfeaf3'); ell(c, x - 2, y - 1, w * 0.72 * k, h * 0.7 * k, '#fff'); c.globalAlpha = a; }
  function flakes(c, W, H, t, w) { // หิมะ: แค่บรรยากาศ ไม่มีผลต่อกติกา
    var n = calm ? 26 : 84, i; for (i = 0; i < n; i++) { var d = 0.45 + (i % 5) * 0.16, x = (i * 97.7 + Math.sin(t * 0.9 + i) * 16 + t * 90 * w * d - cam.x * d) % (W + 20), y = (i * 61.3 + t * (34 + d * 46) - cam.y * d) % (H + 20); if (x < 0) x += W + 20; if (y < 0) y += H + 20; c.globalAlpha = 0.55 + d * 0.4; ell(c, x - 10, y - 10, 1.3 + d * 2.1, 1.3 + d * 2.1, '#fff'); } c.globalAlpha = 1;
  }
  function tag(c, n, x, y) { T(c, n, px(x, y), py(y) + 20, 14, '#fff', 'center', FONT, '#6b1a30', 4); }
  var folk = []; // ตัวละครที่ผู้เล่นสร้างเอง เดินเที่ยวในงาน
  function setFolk(list) { folk = list.map(function (m, i) { return { k: WHO.key(m.look), n: m.name, x: -7 + (i * 5.3) % 14, y: -2 + (i * 3.7) % 12, tx: 0, ty: 4, w: i * 0.6 }; }); }
  function wander(c, t, dt, add, vis, busy, pond, lim) {
    folk.forEach(function (f, i) {
      if (busy && i < 3) return; if (lim && f.y > lim) f.y = lim; if (lim && f.ty > lim) f.ty = lim;
      if (f.w > 0) { f.w -= dt; f.m = false; if (f.w <= 0) { f.tx = -7.5 + Math.random() * 15; f.ty = -3 + Math.random() * 14; } }
      else { var d = Math.hypot(f.tx - f.x, f.ty - f.y); f.m = true; if (d < 0.2) f.w = 1 + Math.random() * 3; else { f.x += (f.tx - f.x) / d * 1.3 * dt; f.y += (f.ty - f.y) / d * 1.3 * dt; f.b = f.ty < f.y - 0.5; f.l = f.tx < f.x; var q = pond, ex = (f.x - q.x) / q.rx, ey = (f.y - q.y) / q.ry, r = Math.hypot(ex, ey); if (r < 1.05) { f.x = q.x + ex / r * q.rx * 1.06; f.y = q.y + ey / r * q.ry * 1.06; f.w = 0.5; } } }
      if (vis(f.x, f.y, 50)) add(f.y, function () { shadow(c, f.x, f.y, 14); put(c, A.man(f.k, { fr: fr(t + i, f.m, 7), back: f.m && f.b }), px(f.x, f.y), py(f.y), 0.95, f.l && !f.b); if (f.n) tag(c, f.n, f.x, f.y); });
    });
  }
  function pouch(c, x, y, k) { // ถุงหมื่อ: ถุงผ้าผูกปากด้วยเชือกแดง
    c.save(); c.translate(x, y); c.scale(k, k); ell(c, 0, 2, 11, 10, '#4a3540'); ell(c, -3, 0, 6, 7, '#6a4d5a'); poly(c, [-6, -8, 6, -8, 8, -15, 3, -12, 0, -16, -3, -12, -8, -15], '#4a3540'); line(c, [-6, -8, 6, -8], '#e8432f', 2.6); ell(c, 2, 3, 4.6, 4.6, '#ffc43a'); poly(c, [2, -2, 5.4, 5, -1.4, 5], '#e8432f'); c.restore();
  }
  function bird(c, x, y, t, k, left) { // นกเขา
    var f = Math.sin(t * 16) * 9; c.save(); c.translate(x, y); c.scale(left ? -k : k, k); poly(c, [-9, 0, -20, -4, -19, 4], '#7d6a5c'); ell(c, 0, 0, 11, 6, '#a8917c'); ell(c, 10, -4, 5, 4.6, '#b9a48f'); poly(c, [14, -4, 19, -3, 14, -1.6], '#e2a02a'); ell(c, 11.4, -5, 1, 1, '#2a1519'); poly(c, [-5, -2, 6, -2, -2, -6 - f], '#8a7462'); poly(c, [-6, -1, 4, -1, -7, -4 - f * 0.8], '#c9b6a2'); c.restore();
  }
  function drumIcon(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); rr(c, -13, -8, 26, 20, 7, '#9c3b24'); rr(c, -13, -3, 26, 3, 1, '#ffc43a'); rr(c, -13, 5, 26, 3, 1, '#ffc43a'); ell(c, 0, -8, 13, 5, '#f7e6c4'); line(c, [-16, -20, -4, -9], '#b9812f', 2.6); line(c, [16, -20, 4, -9], '#b9812f', 2.6); c.restore(); }
  function invite(c, s, t) { // คนชวนเล่นมินิเกม
    var v = s.invite, d = v.k === 'drum', who = d ? 'boon' : s.who.indexOf('kla') < 0 ? 'kla' : 'joi', X = px(v.x, v.y), Y = py(v.y), b = Math.abs(Math.sin(t * 4)) * 5; if (v.t < 5 && Math.floor(t * 6) % 2) c.globalAlpha = 0.6; c.lineWidth = 4; c.strokeStyle = '#ffe08a'; c.setLineDash([9, 7]); c.lineDashOffset = -t * 20; c.beginPath(); c.ellipse(X, Y, 44, 28, 0, 0, 6.283); c.stroke(); c.setLineDash([]); if (v.in > 0) { c.strokeStyle = '#f0287a'; c.lineWidth = 7; c.beginPath(); c.ellipse(X, Y, 44, 28, 0, -1.57, -1.57 + Math.min(1, v.in / 0.55) * 6.283); c.stroke(); }
    if (!d) put(c, A.buffalo(0, 'home'), X + 44, Y - 16, 0.82, true); ell(c, X - 36, Y - 13, 17, 6, 'rgba(90,25,20,.25)'); put(c, A.man(who, { fr: 1, arm: 'up' }), X - 36, Y - 14, 1); c.globalAlpha = 1;
  }
  function inviteSign(c, s, t) { var v = s.invite, d = v.k === 'drum', X = px(v.x, v.y), Y = py(v.y), b = Math.abs(Math.sin(t * 4)) * 5, Z = Y - 122 - b; var w2 = d ? 48 : 60; rr(c, X - w2, Z - 20, w2 * 2, 34, 15, '#6a3fa0'); poly(c, [X - 7, Z + 13, X + 7, Z + 13, X, Z + 23], '#6a3fa0'); if (d) drumIcon(c, X - 28, Z - 2, 0.72); else put(c, A.buffalo(0, 'home'), X - 36, Z + 9, 0.3); T(c, d ? 'ตีกลอง' : 'แข่งควาย', X + (d ? 13 : 20), Z + 3, 14, '#fff', 'center');
  }
  function heart(c, x, y) { c.fillStyle = '#f0287a'; c.beginPath(); c.moveTo(x, y + 7); c.bezierCurveTo(x - 12, y - 2, x - 6, y - 10, x, y - 4); c.bezierCurveTo(x + 6, y - 10, x + 12, y - 2, x, y + 7); c.fill(); }
  function parade(c, q, t, add) {
    for (var i = 0; i < 5; i++) (function (i) { var x = q.x + (q.st === 'buy' ? (i - 1) * 0.95 : -i * 0.95), y = q.y - (i % 2) * 0.5; add(y, function () { put(c, A.takhon(i, Math.floor(t * 5 + i)), px(x, y), py(y) - Math.abs(Math.sin(t * 6 + i)) * 7, 0.95); }); })(i);
    if (q.st === 'buy') add(q.y + 0.6, function () { bubble(c, px(q.x, q.y) - 84, py(q.y) - 52, q.k, q.want - q.got, 1, '#ffe9a8'); });
  }
  var MARCH = ['praew', 'tong', 'kla', 'ploy', 'fai', 'boon']; // คนในขบวนสายรุ้ง ใครที่กำลังเล่นอยู่หรืออยู่บนเวทีจะไม่ซ้ำ
  function pride(c, s, t, add, vis) {
    var q = s.pride, n = C.events.pride.n, L = folk.slice(0, 3).map(function (f) { return f.k; }), i; MARCH.forEach(function (k) { if (s.who.indexOf(k) < 0 && !(s.own.stage && (k === 'ploy' || k === 'boon'))) L.push(k); });
    [[7103, 'm'], [7204, 'm'], [7305, 'f'], [7406, 'f'], [7507, 'm'], [7608, 'f']].forEach(function (g) { A.guest(g[0], g[1]); L.push('g' + g[0] + g[1]); });
    for (i = 0; i < n; i++) (function (i) { var x = q.x - i * 0.95, y = q.y - (i % 2) * 0.34; if (vis(x, y, 60)) add(y, function () { shadow(c, x, y, 14); var X = px(x, y), Y = py(y) - (calm ? 0 : Math.abs(Math.sin(t * 6 + i * 1.3)) * 6), f = i === 0 || i > 5; if (f) { line(c, [X + 13, Y - 30, X + 13, Y - 104], '#a8793a', 2.6); flag(c, X + 14, Y - 103, 34, 22, t + i); } put(c, A.man(L[i], { fr: fr(t + i * 0.2, true, 8), arm: f ? 'up' : 'carry' }), X, Y, 0.95); }); })(i);
    var x0 = q.x - 4.95, x1 = q.x - 0.75, y = q.y + 0.24; if (vis((x0 + x1) / 2, y, 140)) add(y, function () { flag(c, px(x0, y), py(y, 0.92), (x1 - x0) * S, 27, t, 1); });
  }
  function flag(c, x, y, w, h, t, big) { // ผ้าสายรุ้งพลิ้ว
    var n = big ? 12 : 5, k = h / 6, i, j, a = calm ? 0 : big ? 2.6 : 2.2, W = []; for (i = 0; i <= n; i++) W.push(Math.sin(t * 6 - i * 0.9) * a * (big ? 1 : i / n)); A.RAIN.forEach(function (q, j) { c.fillStyle = q; c.beginPath(); for (i = 0; i <= n; i++) c.lineTo(x + w * i / n, y + j * k + W[i]); for (i = n; i >= 0; i--) c.lineTo(x + w * i / n, y + (j + 1) * k + 0.4 + W[i]); c.closePath(); c.fill(); });
    if (big) { c.fillStyle = 'rgba(255,255,255,.16)'; for (i = 1; i < n; i += 3) c.fillRect(x + w * i / n, y + W[i], w / n, h); }
  }
  function tower2(c, s, t, o) { // ค้างบั้งไฟกับตัวบั้งไฟ
    var P = s.m.pad, X = px(P.x, P.y), Y = py(P.y), full = o.menu || s.own.master, g = full ? 1 : s.bamboo / K.poles(s), z = s.rules > 1 && !o.menu ? [0.8, 0.94, 1.12][s.size] : 0.94, H = 40 + 190 * g, i;
    ell(c, X + 10, Y + 2, 46, 15, 'rgba(90,25,20,.25)');
    if (g > 0 || full) {
      var ln = function (x0, y0, x1, y1, w) { line(c, [x0, y0, x1, y1], '#4b7828', w + 1.6); line(c, [x0, y0, x1, y1], '#8fbf4b', w); };
      ln(X - 30, Y, X - 16, Y - H, 5); ln(X + 30, Y, X + 16, Y - H, 5); for (i = 1; i * 24 < H; i++) { var u = i * 24 / 230 * 14; ln(X - 30 + u - 3, Y - i * 24, X + 30 - u + 3, Y - i * 24, 3.4); }
    }
    if (full) { var pat = o.pat || s.pat || 'naga', r = A.rocket(o.menu || s.own.deco ? 2 : 1, pat), j = s.launch > 0 && !o.menu ? Math.sin(t * 60) * s.launch : 0; put(c, r, X + j, Y - 2, z); if (s.launch > 0 && !o.menu) part(P.x, P.y, 2.6, { vx: Math.random() * 2 - 1, vz: -1.5, t: 0.5, r: 6, c: Math.random() < 0.5 ? '#ffb02e' : '#fff3d6', grow: 14 }); }
  }
  function stage(c, t, x, y) {
    x = x == null ? 5 : x; y = y == null ? 11.4 : y; var q = Math.floor(t * 4); box(c, x, y, 0, 4.2, 1.7, 0.5, '#7a2c5c', { top: '#b9772e' });
    var X0 = px(x - 2.1, y - 0.85), Y0 = py(y - 0.85, 0.5), w = 4.2 * S; rr(c, X0, Y0 - 108, w, 108, 4, '#3b1c55'); c.save(); rr(c, X0, Y0 - 108, w, 108, 4); c.clip(); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283 + (calm ? 0 : t * 0.15); poly(c, [X0 + w / 2, Y0 - 40, X0 + w / 2 + Math.cos(a) * 160, Y0 - 40 + Math.sin(a) * 160, X0 + w / 2 + Math.cos(a + 0.26) * 160, Y0 - 40 + Math.sin(a + 0.26) * 160], i % 2 ? '#f0287a' : '#ff8a2a'); } c.restore();
    for (i = 0; i < 12; i++) ell(c, X0 + 8 + i * (w - 16) / 11, Y0 - 108, 4, 4, (i + q) % 2 ? '#fff6c9' : '#ffc43a'); T(c, 'หมอลำ', X0 + w / 2, Y0 - 76, 26, '#fff', 'center', SHOW, '#5a1230', 6);
    var hop = function (k) { return Math.abs(Math.sin(t * 5 + k)) * 5; }, yy = y + 0.1;
    A.put(c, A.khit(w, 14, 'pink'), px(x - 2.1, y + 0.85), py(y + 0.85, 0.5) + 4); [['g7001f', -1.35], ['g7002f', 1.35]].forEach(function (d, i) { A.guest(7001 + i, 'f'); put(c, A.man(d[0], { fr: q % 4, arm: q % 2 ? 'up' : 'carry' }), px(x + d[1], yy), py(yy, 0.5) - hop(i), 0.9); });
    put(c, A.man('boon', { fr: 1, arm: 'carry' }), px(x - 0.65, yy - 0.2), py(yy - 0.2, 0.5), 0.9); put(c, A.man('ploy', { fr: 1, arm: q % 4 < 2 ? 'down' : 'up' }), px(x + 0.25, yy + 0.25), py(yy + 0.25, 0.5) - hop(2) * 0.5, 1.05);
    [-1.9, 1.9].forEach(function (d) { box(c, x + d, y + 0.95, 0, 0.6, 0.5, 1.2, '#3a2a33'); ell(c, px(x + d, y + 1.2), py(y + 1.2, 0.35), 9, 9, '#8d8391'); ell(c, px(x + d, y + 1.2), py(y + 1.2, 0.85), 7, 7, '#8d8391'); });
    if (Math.random() < 0.06) part(x + (Math.random() - 0.5) * 4, y, 2.6, { vz: 0.5, t: 1, r: 3, c: '#ffe08a' });
  }
  function player(c, s, t, dt) {
    var p = s.p, X = px(p.x, p.y), Y = py(p.y), sdx = Math.cos(p.dir) - A.K * Math.sin(p.dir), sdy = Math.sin(p.dir), bk = sdy < -0.35, flip = sdx < 0;
    var vx = (X - hist.px) / Math.max(dt, 0.001), vy = (Y - hist.py) / Math.max(dt, 0.001); hist.px = X; hist.py = Y; if (Math.abs(vx) > 900) vx = 0;
    hist.lx += (Math.max(-9, Math.min(9, -vx * 0.045)) - hist.lx) * Math.min(1, dt * 5); hist.ly += (Math.max(-6, Math.min(6, -vy * 0.03)) - hist.ly) * Math.min(1, dt * 5);
    var lean = [hist.lx, hist.ly, t * 5], cash = [], i, n = p.money > 0 ? Math.min(40, Math.ceil(Math.sqrt(p.money) * 0.8)) : 0; for (i = 0; i < n; i++) cash.push('cash');
    var who = s.skin || s.who, pair = who.length > 1, a = { fr: fr(t, p.moving, p.boost > 0 ? 16 : 10), back: bk, arm: p.stun > 0 ? 'up' : s.at && !p.moving ? 'work' : p.stack.length ? 'carry' : 'down', mud: p.mudT > 0, soot: p.soot > 0 };
    ell(c, X, Y, pair ? 30 : 19, pair ? 11 : 8, 'rgba(90,25,20,.28)'); c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(X, Y, pair ? 33 : 23, pair ? 14 : 10.5, 0, 0, 6.283); c.stroke();
    var g = function () { tower(c, p.stack, X + (pair ? -12 : n ? -7 : 0), Y - 22, lean); if (n) tower(c, cash, X + (pair ? 13 : p.stack.length ? 15 : 0), Y - 22, lean); };
    c.save(); if (p.stun > 0) { c.translate(X, Y); c.rotate(Math.sin(t * 18) * 0.14); c.translate(-X, -Y); }
    if (!bk) g();
    if (pair) { put(c, A.man(who[0], a), X - 13, Y, 1, flip && !bk); put(c, A.man(who[1], { fr: (a.fr + 1) % 4, back: bk, arm: a.arm, mud: a.mud, soot: a.soot }), X + 13, Y, 1, flip && !bk); } else put(c, A.man(who[0], a), X, Y, 1, flip && !bk);
    if (bk) g(); c.restore();
    if (p.boost > 0) for (i = 0; i < 2; i++) part(p.x + (i ? 0.3 : -0.3), p.y, 1.1, { vx: i ? 1.4 : -1.4, vz: 0.7, t: 0.45, r: 4, c: '#fff', grow: 12 });
    if (p.moving && Math.random() < 0.25) part(p.x, p.y, 0.05, { vz: 0.4, t: 0.4, r: 3, c: '#f0c79a', grow: 8 });
    if (p.sticky > 0) for (i = 0; i < 6; i++) ell(c, X - 16 + i * 6.4, Y - 1 + (i % 2) * 4, 5.5, 3.6, i % 3 ? '#fffdf3' : '#f1ead2');
    if (p.stun > 0) for (i = 0; i < 3; i++) { var q = t * 7 + i * 2.1; A.star(c, X + Math.cos(q) * 20, Y - 72 + Math.sin(q) * 6, 6, '#ffe08a'); }
  }
  function arrow(c, s, t) {
    var g = s.goal, p = s.p, X = px(p.x, p.y), Y = py(p.y), GX = px(g.x, g.y), GY = py(g.y), d = Math.hypot(GX - X, GY - Y), b = Math.abs(Math.sin(t * 4)) * 9;
    if (d > 70) { var a = Math.atan2(GY - Y, GX - X); c.save(); c.translate(X + Math.cos(a) * 46, Y + Math.sin(a) * 30); c.rotate(a); c.scale(1 + Math.sin(t * 6) * 0.06, 1); poly(c, [-11, -12, 14, 0, -11, 12, -5, 0], '#fff'); c.lineWidth = 3; c.strokeStyle = '#8f1c4e'; c.stroke(); poly(c, [-9, -9, 11, 0, -9, 9, -4, 0], '#f0287a'); c.restore(); }
    var z = { launch: 300, build: 70, pay: 62, give: 84, cash: 64, pick: 70 }[g.type] || 70; c.save(); c.translate(GX, GY - z - b); poly(c, [-9, -26, 9, -26, 9, -8, 19, -8, 0, 13, -19, -8, -9, -8], '#f0287a'); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.fill(); c.restore();
  }
  return { draw: draw, reset: reset, onFx: onFx, T: T, FONT: FONT, SHOW: SHOW, burst: burst, bubble: bubbleNow, cam: cam, setCalm: function (v) { calm = v; }, clearGround: function () { ground = null; }, heart: heart, flag: flag, setFolk: setFolk, setSnow: function (v) { snow = v; }, pouch: pouch, bird: bird, ball: ball, drumIcon: drumIcon, fireBoat: fireBoat, glow: glow, stageAt: function (c, t) { stage(c, t); }, clerks: clerks };
})(ART, CFG, CORE);
