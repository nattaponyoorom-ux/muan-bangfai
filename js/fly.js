// ภาพตอนขับบั้งไฟขึ้นฟ้า กติกาอยู่ใน sky.js
var FLY = (function (A, C, K, SC) {
  var ell = A.ell, poly = A.poly, line = A.line, rr = A.rr, put = A.put, T = SC.T, FONT = SC.FONT, SHOW = SC.SHOW, M = 4.8, P = [], calm = false, shake = 0;
  // สีฟ้าตามความสูง: เย็นที่ลานงาน ฟ้าใส เมฆฝน ดาว แล้วถึงเมืองแถน
  var AIR = [[0, '#ffb36b', '#ffe3a8'], [260, '#8cc4f2', '#ffe9d2'], [800, '#4f8fd6', '#a9d4f5'], [1400, '#3a5f9e', '#7f9cc4'], [2000, '#2b2f7c', '#5b6fc0'], [2700, '#1a1450', '#4b3a96'], [3300, '#3a1a63', '#c2557f'], [3700, '#c9557a', '#ffc96a'], [4600, '#f09a4a', '#fff0c0'], [7000, '#fbd98a', '#ffffff']];
  var AIRN = [[0, '#191a52', '#5a3a78'], [700, '#14164a', '#33306e'], [1500, '#0e1038', '#26265c'], [2500, '#140f40', '#3f2a74'], [3200, '#3a1a63', '#a2457a'], [3700, '#c9557a', '#ffc96a'], [4600, '#f09a4a', '#fff0c0'], [7000, '#fbd98a', '#ffffff']];
  function hex(a, b, f) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = [16, 8, 0].map(function (q) { return Math.round((x >> q & 255) + ((y >> q & 255) - (x >> q & 255)) * f); }); return 'rgb(' + o + ')'; }
  function air(h, AIR) { var i = 0; while (i < AIR.length - 2 && h >= AIR[i + 1][0]) i++; var a = AIR[i], b = AIR[i + 1], f = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return [hex(a[1], b[1], f), hex(a[2], b[2], f)]; }
  function cloud(c, x, y, k, a, col) { c.globalAlpha = a; [[-34, 6, 20], [-12, -4, 26], [16, -2, 24], [38, 7, 17]].forEach(function (q) { ell(c, x + q[0] * k, y + q[1] * k, q[2] * k, q[2] * k * 0.72, col || '#fff'); }); rr(c, x - 52 * k, y + 6 * k, 104 * k, 15 * k, 7 * k, col || '#fff'); c.globalAlpha = 1; }

  /* ---------- ของที่เจอบนฟ้า ---------- */
  var KITE = [['#e8432f', '#ffc43a'], ['#19958c', '#fff3d6'], ['#7a3fa8', '#ffb5d3'], ['#2f6fc0', '#ffe08a']];
  function kite(c, x, y, r, t, n) { // ว่าวสนู: ปีกใหญ่ หางยาว มีคันสนูพาดหัว
    var q = KITE[n % 4], a = Math.sin(t * 2.2 + n) * 0.14, k = r / 22; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(14, 90, 46, 190); c.stroke();
    [-1, 1].forEach(function (s) { c.strokeStyle = q[1]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(s * 7, 20); for (var i = 1; i < 6; i++) c.lineTo(s * 7 + Math.sin(t * 7 + i + n) * 5, 20 + i * 9); c.stroke(); });
    c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, -19); c.quadraticCurveTo(30, -24, 33, -7); c.quadraticCurveTo(16, 3, 0, 1); c.quadraticCurveTo(-16, 3, -33, -7); c.quadraticCurveTo(-30, -24, 0, -19); c.fill(); poly(c, [-14, 2, 14, 2, 9, 22, -9, 22], q[1]); poly(c, [-8, -14, 8, -14, 0, -2], q[1]); ell(c, -20, -11, 3.6, 3, q[1]); ell(c, 20, -11, 3.6, 3, q[1]);
    line(c, [0, -24, 0, 22], '#8a5a34', 2); c.strokeStyle = '#8a5a34'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-26, -25); c.quadraticCurveTo(0, -36, 26, -25); c.stroke(); line(c, [-26, -25, 26, -25], '#fff3d6', 1.4); c.restore();
  }
  function talai(c, x, y, r, t, n) { // บั้งไฟตะไล: วงไม้ไผ่หมุนพ่นไฟ
    c.save(); c.translate(x, y); for (var i = 0; i < 8; i++) { var a = t * 13 + i * 0.785, q = (t * 3 + i * 0.3) % 1; ell(c, Math.cos(a) * (r + 3 + q * 12), Math.sin(a) * (r + 3 + q * 12), 4 - q * 3, 4 - q * 3, i % 2 ? '#ffd23a' : '#ff8a2a'); }
    c.rotate(t * 13); c.lineWidth = 5; c.strokeStyle = '#b9812f'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#e9c26a'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.stroke(); rr(c, -r, -5, r * 2, 10, 4, n % 2 ? '#d81b6a' : '#2f6fc0'); rr(c, -3, -5, 6, 10, 2, '#ffc43a'); c.restore();
  }
  function storm(c, x, y, r, t, n) { // เมฆฝน
    var k = r / 30, fl = Math.sin(t * 3 + n * 2.1) > 0.9; c.strokeStyle = 'rgba(190,225,250,.75)'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i < 7; i++) { var q = (t * 1.6 + i * 0.37) % 1, X = x + (i - 3) * 9 * k; c.moveTo(X, y + 14 * k + q * 34); c.lineTo(X - 3, y + 24 * k + q * 34); } c.stroke();
    if (fl) poly(c, [x + 4, y + 8 * k, x - 9 * k, y + 32 * k, x, y + 30 * k, x - 7 * k, y + 52 * k, x + 13 * k, y + 24 * k, x + 4 * k, y + 26 * k], '#ffe86a'); cloud(c, x, y, k * 0.86, 1, fl ? '#8c96b8' : '#5d6788'); cloud(c, x - 3 * k, y - 6 * k, k * 0.62, 1, fl ? '#c3cbe6' : '#7b86a8');
  }
  function other(c, x, y, r, t, n, d) { // บั้งไฟลูกอื่นพุ่งเฉียง
    c.save(); c.translate(x, y); c.rotate(d * 0.5); for (var i = 0; i < 6; i++) { var q = (t * 4 + i / 6) % 1; ell(c, Math.sin(i * 3 + t * 20) * 3, 24 + q * 34, 7 - q * 4, 7 - q * 4, q < 0.4 ? '#ffd23a' : 'rgba(255,246,223,.5)'); } rr(c, -7, -20, 14, 40, 3, KITE[n % 4][0]); poly(c, [-7, -20, 7, -20, 0, -36], '#ffc43a'); rr(c, -8, -10, 16, 5, 2, '#ffc43a'); rr(c, -8, 8, 16, 5, 2, '#ffc43a'); line(c, [0, 20, 0, 48], '#c9963a', 4); c.restore();
  }
  function meteor(c, x, y, r, t, n, d) { c.save(); c.translate(x, y); c.rotate(-d * 0.7); for (var i = 5; i > 0; i--) { c.globalAlpha = 0.16; poly(c, [-r * 0.9, 0, r * 0.9, 0, 0, -20 - i * 15], '#fff6c9'); } c.globalAlpha = 1; A.star(c, 0, 0, r * 1.25, '#ffc43a'); A.star(c, 0, 0, r * 0.75, '#fff6c9'); c.restore(); }
  function lamp(c, x, y, r, t, n) { var k = r / 20; c.save(); c.translate(x, y + Math.sin(t * 2 + n) * 4); c.scale(k, k); ell(c, 0, 0, 34, 34, 'rgba(255,220,120,.28)'); rr(c, -13, -18, 26, 34, 8, '#ff8a2a'); rr(c, -7, -18, 14, 34, 6, '#ffd23a'); rr(c, -15, -22, 30, 6, 3, '#8f1c4e'); rr(c, -12, 14, 24, 5, 2.5, '#8f1c4e'); [-6, 0, 6].forEach(function (d) { line(c, [d, 19, d + Math.sin(t * 5 + d) * 2, 32], '#fff3d6', 2); }); c.restore(); }
  var DRAW = { kite: kite, talai: talai, cloud: storm, rocket: other, star: meteor, lamp: lamp };
  function ring(c, x, y, t) { // ลมหนุน: วงดอกคูน
    c.save(); c.translate(x, y); c.scale(1, 0.42); c.lineWidth = 13; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(0, 0, 34, 0, 6.3); c.stroke(); for (var i = 0; i < 14; i++) { var a = i * 0.4488 + t * 2; ell(c, Math.cos(a) * 34, Math.sin(a) * 34, 7, 12, i % 2 ? '#ffd23a' : '#fff3a8'); } c.restore(); for (i = 0; i < 3; i++) { var q = (t * 1.4 + i / 3) % 1; c.globalAlpha = 1 - q; poly(c, [x - 9, y + 12 - q * 46, x + 9, y + 12 - q * 46, x, y - 2 - q * 46], '#fff'); } c.globalAlpha = 1;
  }

  /* ---------- เมืองแถน ---------- */
  function palace(c, x, y, k0) { c.save(); c.translate(x, y); c.scale(k0, k0); [[-78, 0.62], [78, 0.62], [0, 1.1]].forEach(function (q) { var k = q[1], X = q[0], Y = 30; rr(c, X - 30 * k, Y - 46 * k, 60 * k, 46 * k, 3, '#fff3d6'); rr(c, X - 9 * k, Y - 30 * k, 18 * k, 30 * k, 8 * k, '#8f1c4e'); [0, 1, 2].forEach(function (i) { var w = (48 - i * 12) * k, b = Y - (42 + i * 20) * k; poly(c, [X - w, b, X + w, b, X + w * 0.35, b - 24 * k, X - w * 0.35, b - 24 * k], i % 2 ? '#d81b6a' : '#ffc43a'); }); poly(c, [X - 5 * k, Y - 102 * k, X + 5 * k, Y - 102 * k, X, Y - 150 * k], '#ffe08a'); }); cloud(c, -70, 42, 1.3, 1); cloud(c, 66, 44, 1.35, 1); cloud(c, 0, 54, 1.5, 1); c.restore(); }

  /* ---------- ประกาย ---------- */
  function puff(x, h, o) { if (P.length < 160) P.push({ x: x, h: h, vx: o.vx || 0, vh: o.vh || 0, t: o.t || 0.6, m: o.t || 0.6, r: o.r || 4, c: o.c, g: o.g || 0 }); }
  function burst(x, h, n, cols, pw) { if (calm) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = pw * (0.3 + Math.random() * 0.7); puff(x, h, { vx: Math.cos(a) * v, vh: Math.sin(a) * v, t: 0.5 + Math.random() * 0.5, r: 3 + Math.random() * 4, c: cols[i % cols.length] }); } }
  var words = [];
  function say(s, x, h, col, size) { if (words.length > 6) words.shift(); words.push({ s: s, x: x, h: h, c: col, n: size || 19, t: 1 }); }
  function onFx(f, e) {
    var U = SKY.U; if (e.k === 'bag') burst(e.x * U, e.y, 5, ['#ffc43a', '#fff3d6'], 9);
    if (e.k === 'crash') { burst(e.x * U, e.y, 22, ['#ff8a2a', '#ffd23a', '#4a3a38'], 26); shake = 0.4; say({ kite: 'ชนว่าว!', bird: 'ชนนก!', talai: 'โดนตะไล!', cloud: 'เปียกฝน!', rocket: 'ชนกันกลางฟ้า!', star: 'โดนดาวตก!', lamp: 'ชนโคม!' }[e.o], f.x * U, f.h + 20, '#fff', 24); }
    if (e.k === 'shield') { burst(e.x * U, e.y, 18, ['#8fd8ff', '#fff'], 24); say('พรคุ้มไว้!', f.x * U, f.h + 20, '#c9efff', 22); }
    if (e.k === 'near') say('เฉียดฉิว!', f.x * U, f.h + 14, '#ffe08a', 18); if (e.k === 'ring') { burst(f.x * U, f.h, 16, ['#ffd23a', '#fff'], 20); say('ลมหนุน!', f.x * U, f.h + 20, '#fff3a8', 24); }
    if (e.k === 'top') burst(f.x * U, f.h, 46, A.RAIN, 44);
  }

  /* ---------- วาดหนึ่งเฟรม ---------- */
  // o: {pat, size, ground (0 ถึง 1 ยังไม่ปล่อย), marks: [{h, n, col}], folk, hold}
  function draw(c, f, t, dt, V, o) {
    var W = V.VW, H = V.VH, X0 = W / 2, U = SKY.U, h = f.h, sy0 = H * (o.hold ? 0.66 : 0.72), i, q, z = [0.5, 0.58, 0.68][o.size];
    if (!o.hold && f.t < 1) sy0 = H * (0.66 + 0.06 * f.t); shake = Math.max(0, shake - dt); var sx = calm ? 0 : Math.sin(t * 73) * shake * 16, nt = f.theme === 'naga', g = air(h, nt ? AIRN : AIR), gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, g[0]); gr.addColorStop(1, g[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    var X = function (x) { return X0 + x * M + sx; }, Y = function (y) { return sy0 - (y - h) * M; };
    if (nt && h < 1500) { ell(c, W * 0.76, H * 0.2 + h * 0.12, 42, 42, 'rgba(255,246,214,.25)'); ell(c, W * 0.76, H * 0.2 + h * 0.12, 30, 30, '#fff3cf'); }
    if (h > 1500 || nt) { c.globalAlpha = (nt ? 0.9 : Math.min(1, (h - 1500) / 700)) * (h > 3600 ? Math.max(0.25, 1 - (h - 3600) / 900) : 1); for (i = 0; i < 70; i++) { var tw = 1 + i % 3 * 0.6 + Math.sin(t * 3 + i) * 0.3; ell(c, (i * 97.3) % W, ((i * 53.7) + h * 0.5) % H, tw, tw, '#fff6c9'); } c.globalAlpha = 1; }
    if (h > C.sky.heaven - 260) { q = (h - C.sky.heaven) * 0.55; palace(c, X0, H * 0.26 + q, 1.05); for (i = 0; i < 9; i++) cloud(c, (i * 131) % (W + 120) - 60, H * 0.55 + (i * 83) % (H * 0.5) + q * 0.8, 1.1, 0.75, '#fff3d6'); }
    for (i = 0; i < 12; i++) { var sp = 1.5 + (i % 4) * 0.8, yy = ((i * 149 + h * sp) % (H + 300)) - 150; if (h > 120 + i * 30 || yy < H * 0.45) cloud(c, (i * 131) % (W + 120) - 60, yy, 0.6 + (i % 4) * 0.26, h > 2300 || nt ? 0.16 : 0.34 + (i % 3) * 0.12, h > 1100 && h < 2000 ? '#dfe6f2' : '#fff'); }
    o.night = nt; if (h < 190) land(c, t, W, H, Y(0), o);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, 0, Math.max(0, X(-U * 1.16)), H); c.fillRect(X(U * 1.16), 0, W, H);
    (o.marks || []).forEach(function (m) { var y = Y(m.h); if (y < 60 || y > H + 20 || m.h < 60) return; c.setLineDash([12, 8]); line(c, [0, y, W, y], m.col, 2.6); c.setLineDash([]); c.font = '500 14px ' + FONT; var w = c.measureText(m.n).width + 18; rr(c, 8, y - 25, w, 22, 11, m.col); T(c, m.n, 17, y - 9, 14, m.ink || '#4a1528'); });
    if (Math.abs(C.sky.heaven - h) * M < H) { var hy = Y(C.sky.heaven); c.setLineDash([2, 9]); c.lineCap = 'round'; line(c, [0, hy, W, hy], '#fff3c9', 5); c.lineCap = 'butt'; c.setLineDash([]); T(c, 'ประตูเมืองแถน', X0, hy - 10, 19, '#fff3c9', 'center', SHOW, '#8f1c4e', 5); }
    for (i = f.j; i < f.P.length; i++) { q = f.P[i]; yy = Y(q.y); if (yy < -60) break; if (q.got || yy > H + 40) continue; if (q.ring) ring(c, X(q.x * U), yy, t + i); else if (nt) SC.ball(c, X(q.x * U), yy + Math.sin(t * 5 + i) * 2, 9, t); else { ell(c, X(q.x * U), yy, 16, 16, 'rgba(255,214,90,.34)'); SC.pouch(c, X(q.x * U), yy + Math.sin(t * 5 + i) * 2, 0.95); } }
    for (i = f.i; i < f.L.length; i++) { q = f.L[i]; var e = SKY.at(q, f.t); yy = Y(e.y); if (yy < -110) break; if (yy > H + 110) continue; c.globalAlpha = q.hit ? 0.35 : 1; if (q.k === 'bird') SC.bird(c, X(e.x * U), yy, t + i, 1.7, Math.cos(q.s * f.t + q.p) * q.s < 0); else DRAW[q.k](c, X(e.x * U), yy, q.r * M * (q.k === 'cloud' ? 1 : 0.92), t, i, q.d || 1); if (q.from) T(c, 'จาก' + q.from, X(e.x * U), yy - 34, 14, '#fff', 'center', FONT, '#8f1c4e', 4); c.globalAlpha = 1; }
    for (i = P.length - 1; i >= 0; i--) { q = P[i]; q.t -= dt; if (q.t <= 0) { P.splice(i, 1); continue; } q.x += q.vx * dt; q.h += q.vh * dt; q.r += q.g * dt; c.globalAlpha = Math.min(1, q.t / q.m * 1.4) * (q.g ? 0.55 : 1); ell(c, X(q.x), Y(q.h), q.r, q.r, q.c); } c.globalAlpha = 1;
    // บั้งไฟของเรา
    var RX = X(f.x * U), RY = Y(h), on = f.fuel > 0 && !o.hold && !f.done, hot = f.ring > 0 ? 1.7 : 1;
    if (!f.done || o.hold) {
      c.save(); c.translate(RX + (o.hold && o.lit ? Math.sin(t * 60) * 1.6 : 0), RY); c.rotate(f.done ? 0 : f.lean * 0.34 + (f.slow > 0 ? Math.sin(t * 30) * 0.16 : 0) + (f.fuel <= 0 && !o.hold ? Math.min(1, f.coast) * 0.5 : 0)); c.scale(z, z);
      if (on || o.lit) { var fl = (on ? 46 + Math.random() * 22 : 16 + Math.random() * 10) * hot; poly(c, [-13, 52, 13, 52, 0, 62 + fl * 1.5], '#ff8a2a'); poly(c, [-9, 52, 9, 52, 0, 56 + fl], '#ffd23a'); poly(c, [-4.5, 52, 4.5, 52, 0, 52 + fl * 0.55], '#fff'); }
      put(c, A.rocket(2, o.pat), 0, 200, 1); c.restore();
      if (on) { puff(f.x * U + (Math.random() - 0.5) * 2, h - 11 - Math.random() * 5, { vx: (Math.random() - 0.5) * 7, vh: -12, t: 0.75, r: 6, g: 20, c: Math.random() < 0.3 ? '#ffb02e' : '#fff6e6' }); if (f.ring > 0) puff(f.x * U + (Math.random() - 0.5) * 7, h - 6, { vh: -30, t: 0.5, r: 4, c: '#ffe08a' }); }
      if (f.shield > 0 || f.safe > 0 && !o.hold) { c.globalAlpha = f.shield > 0 ? 0.55 : 0.35 + Math.sin(t * 20) * 0.2; c.lineWidth = 3; c.strokeStyle = f.shield > 0 ? '#a9e4ff' : '#fff'; c.beginPath(); c.ellipse(RX, RY, 30, 52, 0, 0, 6.3); c.stroke(); c.globalAlpha = 1; }
    }
    for (i = words.length - 1; i >= 0; i--) { q = words[i]; q.t -= dt; if (q.t <= 0) { words.splice(i, 1); continue; } q.h += dt * 14; c.globalAlpha = Math.min(1, q.t * 2.5); T(c, q.s, Math.max(70, Math.min(W - 70, X(q.x))), Y(q.h) - 40, q.n, q.c, 'center', FONT, '#4a1528', 5); } c.globalAlpha = 1;
    if (f.theme === 'wind' && !o.hold && !calm) { var wd = Math.sin(f.t * 0.8); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; for (i = 0; i < 9; i++) { var wx = ((i * 131 + t * 420 * wd) % (W + 200) + W + 200) % (W + 200) - 100, wy = (i * 97 + h * 3) % H; line(c, [wx, wy, wx + 40 * Math.abs(wd) + 10, wy], 'rgba(255,255,255,' + 0.5 * Math.abs(wd) + ')', 2); } }
  }
  function land(c, t, W, H, y, o) { // ลานงานตอนปล่อยบั้งไฟ
    if (o.night) { c.fillStyle = '#1f3566'; c.fillRect(0, y - 6, W, 40); for (var j = 0; j < 9; j++) line(c, [(j * 97 + t * 12) % W, y + 4 + j % 3 * 9, (j * 97 + t * 12) % W + 26, y + 4 + j % 3 * 9], 'rgba(205,232,255,.35)', 2); SC.fireBoat(c, W * 0.2, y + 8, t, 0.42); SC.fireBoat(c, W * 0.83, y + 12, t + 2, 0.34, true); }
    c.fillStyle = o.night ? '#566f44' : '#b9b04c'; c.fillRect(0, y + 30, W, H); poly(c, [-20, y + 52, W + 20, y + 52, W + 60, y + 400, -60, y + 400], o.night ? '#96593f' : '#d5834c'); for (var i = 0; i < 7; i++) if (!o.night || i % 3 !== 1) put(c, A.palm(120 + i % 3 * 10), (i + 0.5) * W / 7 + (i % 2 ? 12 : -12), y + 48 - (i % 2) * 8, 0.62);
    var x = W / 2; line(c, [x - 30, y + 130, x - 15, y - 60], '#4b7828', 7); line(c, [x + 30, y + 130, x + 15, y - 60], '#4b7828', 7); line(c, [x - 30, y + 130, x - 15, y - 60], '#8fbf4b', 5); line(c, [x + 30, y + 130, x + 15, y - 60], '#8fbf4b', 5); for (i = 0; i < 7; i++) line(c, [x - 30 + i * 2.1, y + 118 - i * 26, x + 30 - i * 2.1, y + 118 - i * 26], '#8fbf4b', 4);
    (o.folk || []).forEach(function (k, i) { var fx = 24 + i * (W - 48) / 11; if (Math.abs(fx - x) < 34) fx += fx < x ? -22 : 22; put(c, A.man(k, { fr: Math.floor(t * 6 + i) % 4, arm: o.hold && !o.lit ? (i % 3 ? 'down' : 'up') : 'up' }), fx, y + 150 + (i % 2) * 28 - (calm ? 0 : Math.abs(Math.sin(t * 7 + i)) * (o.hold && !o.lit ? 3 : 10)), 1); });
  }
  return { draw: draw, onFx: onFx, palace: palace, cloud: cloud, kite: kite, reset: function () { P = []; words = []; shake = 0; }, setCalm: function (v) { calm = v; }, M: M };
})(ART, CFG, CORE, SCENE);
