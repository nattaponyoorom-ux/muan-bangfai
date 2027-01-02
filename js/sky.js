// ขับบั้งไฟ: กติกาบนฟ้าล้วนๆ ไม่ยุ่งกับหน้าจอ ฟ้าของรอบเดียวกันเหมือนกันทุกเครื่อง
// หน่วย: y = เมตร, x = -1 ถึง 1, หนึ่งช่วงของ x เท่ากับ U เมตร
var SKY = (function (C, ROUND) {
  var K = C.sky, U = 36;
  var KIND = { kite: { r: 4.6, a: 0.34, s: 1.5 }, bird: { r: 3, a: 1, s: 0.85 }, talai: { r: 3.6, a: 1, s: 1.5 }, cloud: { r: 6.6, a: 0.05, s: 0.5 }, rocket: { r: 3.4, a: 0, s: 0 }, star: { r: 3, a: 0, s: 0 }, lamp: { r: 4, a: 0.1, s: 0.6 } };
  // แต่ละชั้นฟ้าเจอของไม่เหมือนกัน และบรรยากาศของงานวันนั้นเปลี่ยนสัดส่วน
  var ZONE = [[0, ['kite', 'kite', 'bird', 'talai']], [750, ['cloud', 'bird', 'cloud', 'talai']], [1500, ['cloud', 'star', 'rocket', 'cloud']], [2400, ['star', 'rocket', 'star', 'cloud']], [3500, ['lamp', 'star', 'lamp', 'rocket']]];
  var NIGHT = ['lamp', 'lamp', 'bird', 'talai'];
  var MOOD = { naga: 'lamp', crowd: 'kite', wind: 'kite', herd: 'bird', mud: 'cloud', rush: 'talai', fair: 'bird' };

  function build(seed, theme, top) {
    var r = ROUND.rng((seed ^ 0x1b873593) | 0), L = [], P = [], y = 130, gap = 0, n = 0, i; for (i = 0; i < 3; i++) r();
    while (y < top) {
      var z = 0; for (i = 0; i < ZONE.length; i++) if (y >= ZONE[i][0]) z = i;
      var k = r() < 0.3 && MOOD[theme] && z < 3 ? MOOD[theme] : (z === 0 && theme === 'naga' ? NIGHT : ZONE[z][1])[Math.floor(r() * 4)], q = KIND[k], hard = Math.min(1, y / 3600); gap = Math.max(-0.78, Math.min(0.78, gap + (r() - 0.5) * (0.9 + hard * 0.7)));
      n++;
      // ช่องโล่งอยู่ที่ gap เสมอ ของกีดขวางวางรอบๆ จึงผ่านได้ทุกแถว
      if (q.a >= 1) L.push({ k: k, y: y, x: 0, a: 1.12, s: q.s * (0.85 + r() * 0.4) * (r() < 0.5 ? -1 : 1), p: r() * 6.283, r: q.r });
      else {
        var m = 1 + (r() < 0.35 + hard * 0.5 ? 1 : 0); for (i = 0; i < m; i++) { var side = i ? -sd : (gap > 0.15 ? -1 : gap < -0.15 ? 1 : r() < 0.5 ? -1 : 1), sd = side, x = gap + side * (0.46 + q.r / U + q.a * 0.6 + r() * 0.35); if (Math.abs(x) > 1.05) continue; L.push({ k: k, y: y + (r() - 0.5) * 12, x: x, a: q.a * (0.7 + r() * 0.5), s: q.s * (0.8 + r() * 0.5), p: r() * 6.283, r: q.r * (k === 'cloud' ? 0.9 + r() * 0.35 : 1), d: k === 'star' || k === 'rocket' ? (side > 0 ? -1 : 1) : 0 }); }
      }
      // ถุงหมื่อเรียงเป็นทางผ่านช่องโล่ง บางแถวล่อไปเฉียดของกีดขวาง
      var bait = r() < 0.3 ? (r() < 0.5 ? -0.24 : 0.24) : 0; if (n % 2) for (i = 0; i < 4; i++) P.push({ y: y - 16 + i * 10.5, x: Math.max(-0.92, Math.min(0.92, gap + bait + Math.sin(i * 0.9 + n) * 0.07)) });
      if (n % 7 === 4) P.push({ y: y + 30, x: Math.max(-0.8, Math.min(0.8, -gap * 0.8 + (r() - 0.5) * 0.3)), ring: 1 });
      y += 62 - hard * 16 + r() * 10;
    }
    return { L: L, P: P };
  }
  function create(o) { // o: {seed, theme, fuel, size, sky}
    var b = build(o.seed || 1, o.theme, 9000), R = C.rockets[o.size == null ? 1 : o.size];
    return { t: 0, h: 0, x: 0, tx: 0, v: K.climb * 0.4, mult: 1, fuel: o.fuel, full: o.fuel, turn: K.turn * R.turn * (o.sky ? 1.25 : 1), shield: o.sky ? 2 : 0, safe: 0, slow: 0, ring: 0, coast: 0, done: false, hits: 0, bags: 0, near: 0, L: b.L, P: b.P, i: 0, j: 0, fx: [], theme: o.theme, lean: 0 };
  }
  function at(q, t) { // ตำแหน่งของสิ่งกีดขวางตอนนี้
    if (q.d) return { x: q.x + q.d * Math.sin(t * 0.9 + q.p) * 0.28, y: q.y };
    return { x: q.a > 1 ? q.a * Math.sin(q.s * t + q.p) : q.x + q.a * Math.sin(q.s * t + q.p), y: q.y };
  }
  function step(f, dt, tx) {
    if (f.done) return; f.t += dt; if (tx != null) f.tx = Math.max(-1, Math.min(1, tx));
    var d = f.tx - f.x, m = f.turn * dt * (f.slow > 0 ? 0.6 : 1), i, q, e, s, dx, dy; s = Math.max(-m, Math.min(m, d * Math.min(1, dt * 14))); f.x += s; f.lean += (s / Math.max(dt, 1e-4) * 0.2 - f.lean) * Math.min(1, dt * 10);
    if (f.theme === 'wind') f.x = Math.max(-1, Math.min(1, f.x + Math.sin(f.t * 0.8) * 0.22 * dt));
    ['safe', 'slow', 'ring'].forEach(function (k) { if (f[k] > 0) f[k] = Math.max(0, f[k] - dt); });
    var want = Math.min(K.top, K.climb + f.h * K.more) * f.mult * (f.ring > 0 ? K.ringV : 1) * (f.slow > 0 ? 0.45 : 1);
    if (f.fuel > 0) { f.v += (want - f.v) * Math.min(1, dt * 3.2); if (f.ring <= 0) f.fuel = Math.max(0, f.fuel - K.burn * (1 + f.t * K.burnUp) * dt); if (f.fuel === 0) f.fx.push({ k: 'empty' }); }
    else { f.coast += dt; f.v = Math.max(0, f.v - f.v * dt * 2.1); if (f.coast > K.coast) { f.done = true; f.fx.push({ k: 'top' }); return; } }
    if (f.t > K.max) f.fuel = 0; f.h += f.v * dt;
    while (f.i < f.L.length && f.L[f.i].y < f.h - 40) f.i++; while (f.j < f.P.length && f.P[f.j].y < f.h - 40) f.j++;
    for (i = f.j; i < f.P.length && f.P[i].y < f.h + 40; i++) {
      q = f.P[i]; if (q.got) continue; dx = (q.x - f.x) * U; dy = q.y - f.h; if (Math.hypot(dx, dy) > (q.ring ? 8 : 5.4)) continue; q.got = 1;
      if (q.ring) { f.ring = K.ring; f.safe = Math.max(f.safe, K.ring + 0.3); f.fx.push({ k: 'ring' }); } else { f.bags++; f.fuel = f.fuel > 0 ? f.fuel + K.bag * Math.max(0.3, 1 - f.h / 5000) : 0; f.mult = Math.min(K.multMax, f.mult + K.mult); f.fx.push({ k: 'bag', x: q.x, y: q.y }); }
    }
    for (i = f.i; i < f.L.length && f.L[i].y < f.h + 60; i++) {
      q = f.L[i]; if (q.hit) continue; e = at(q, f.t); dx = (e.x - f.x) * U; dy = e.y - f.h; s = q.r + K.r; var l = Math.hypot(dx, dy * 0.9);
      if (l < s && f.safe <= 0 && f.fuel > 0) {
        q.hit = 1; if (f.shield > 0) { f.shield--; f.safe = K.safe; f.fx.push({ k: 'shield', x: e.x, y: e.y }); continue; }
        f.hits++; f.fuel = Math.max(f.fuel > 12 ? 4 : 0, f.fuel - K.hitFuel); f.mult = Math.max(1, 1 + (f.mult - 1) * 0.35); f.slow = K.slow; f.safe = K.safe; f.fx.push({ k: 'crash', o: q.k, x: e.x, y: e.y });
      } else if (!q.near && l < s + 2.6 && dy < 1 && f.safe <= 0 && f.fuel > 0) { q.near = 1; f.near++; f.fuel += K.near; f.fx.push({ k: 'near', x: f.x, y: f.h }); }
    }
  }
  function add(f, n) { // เมฆฝนที่เพื่อนส่งมา ลอยขวางข้างหน้า
    var q = { k: 'cloud', y: f.h + 78, x: Math.max(-0.8, Math.min(0.8, f.x)), a: 0.26, s: 0.9, p: f.t * 0.9, r: KIND.cloud.r, d: 0, from: n }, i = f.i; while (i < f.L.length && f.L[i].y < q.y) i++; f.L.splice(i, 0, q);
  }
  return { add: add, create: create, step: step, at: at, build: build, U: U };
})(typeof CFG !== 'undefined' ? CFG : require('./config.js'), typeof ROUND !== 'undefined' ? ROUND : require('./round.js'));
if (typeof module !== 'undefined') module.exports = SKY;
