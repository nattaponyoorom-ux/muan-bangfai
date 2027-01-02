// มินิเกมในงาน: ตีกลองหมอลำตามจังหวะ กับขี่ควายแข่ง สั้นๆ ข้ามได้ ไม่เหมือนเดิมทุกครั้งเพราะสุ่มจากเลขเดียว
var MINI = (function (C, ROUND, A, SC) {
  var D = C.mini.drum, R = C.mini.race, KEEP = { drum: 1, race: 1 };
  function start(k, seed, who, night) { var r = ROUND.rng(seed | 0), m = { k: k, t: 0, done: false, out: null, fx: [], who: who, r: r, end: 0, night: !!night }, i; for (i = 0; i < 3; i++) r(); (k === 'drum' ? drum : race)(m, r); return m; }

  /* ---------- กลองหมอลำ: สองใบ ซ้ายขวา ---------- */
  function drum(m, r) {
    var b = m.beat = D.beat * (0.9 + r() * 0.16), t = 2.1, n = 0, L = [], lane = r() < 0.5 ? 0 : 1, run = 0; m.lead = 1.35;
    while (n < D.notes) { if (run <= 0) { lane = 1 - lane; run = 1 + Math.floor(r() * 3); } run--; L.push({ t: t, l: lane, s: 0 }); n++; var q = r(); if (q < 0.16 && n < D.notes - 1 && n > 5) { t += b / 2; L.push({ t: t, l: 1 - lane, s: 0 }); n++; t += b / 2; } else t += q > 0.86 ? b * 2 : b; }
    m.L = L; m.last = t + 0.5; m.sum = 0; m.combo = 0; m.top = 0; m.word = ''; m.wT = 0; m.hitT = [0, 0]; m.bi = 0;
  }
  function hit(m, l) { // ตีใบ l: เทียบกับโน้ตที่ใกล้ที่สุดของใบนั้น
    m.hitT[l] = 1; m.fx.push(l ? 'drumR' : 'drumL'); var best = null, bd = 9; m.L.forEach(function (q) { if (!q.s && q.l === l) { var d = Math.abs(q.t - m.t); if (d < bd) { bd = d; best = q; } } }); if (!best || bd > D.good) return 0;
    best.s = bd <= D.best ? 2 : 1; best.at = m.t; m.sum += best.s === 2 ? 1 : 0.6; m.combo++; m.top = Math.max(m.top, m.combo); m.word = best.s === 2 ? 'เป๊ะ!' : 'ดี'; m.wT = 0.5; return best.s;
  }
  function stepDrum(m, dt) {
    m.L.forEach(function (q) { if (!q.s && m.t > q.t + D.good) { q.s = -1; m.combo = 0; m.word = 'พลาด'; m.wT = 0.4; } }); m.hitT[0] = Math.max(0, m.hitT[0] - dt * 6); m.hitT[1] = Math.max(0, m.hitT[1] - dt * 6); m.wT = Math.max(0, m.wT - dt);
    while (0.26 + m.bi * m.beat / 2 < m.t && m.t < m.last) { m.fx.push('khaen:' + m.bi); m.bi++; } if (m.t > m.last && m.out == null) { m.out = Math.min(1, m.sum / m.L.length); m.end = 0; }
  }
  function drawDrum(c, m, t, V) {
    var W = V.VW, H = V.VH, X = W / 2, hy = H * 0.74, i, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1550'); g.addColorStop(0.6, '#7a2c6a'); g.addColorStop(1, '#3a1638'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (i = 0; i < 12; i++) { var a = i / 12 * 6.283 + t * 0.16; c.globalAlpha = 0.16; A.poly(c, [X, H * 0.3, X + Math.cos(a) * H, H * 0.3 + Math.sin(a) * H, X + Math.cos(a + 0.26) * H, H * 0.3 + Math.sin(a + 0.26) * H], i % 2 ? '#f0287a' : '#ffb02e'); } c.globalAlpha = 1;
    var hop = Math.abs(Math.sin(m.t / m.beat * 3.1416)) * 9, y0 = H * 0.34; A.guest(7001, 'f'); A.guest(7002, 'f'); [['g7001f', -118], ['g7002f', 118]].forEach(function (q, i) { A.put(c, A.man(q[0], { fr: Math.floor(t * 5) % 4, arm: Math.floor(m.t / m.beat) % 2 === i ? 'up' : 'carry' }), X + Math.max(-W / 2 + 30, Math.min(W / 2 - 30, q[1])), y0 - hop, 1.25); }); A.put(c, A.man('ploy', { fr: 1, arm: Math.floor(m.t / m.beat / 2) % 2 ? 'up' : 'down' }), X + 34, y0 - hop * 0.5, 1.5); A.put(c, A.man('boon', { fr: 1, arm: 'carry' }), X - 38, y0, 1.35);
    A.rr(c, -10, y0, W + 20, 14, 2, '#b9772e'); A.put(c, A.khit(Math.ceil(W), 16, 'pink'), 0, y0 + 12);
    var lx = Math.min(92, W * 0.235); [0, 1].forEach(function (l) { var x = X + (l ? lx : -lx); A.rr(c, x - 44, y0 + 30, 88, hy - y0 - 20, 20, 'rgba(255,255,255,.09)'); });
    m.L.forEach(function (q) { var x = X + (q.l ? lx : -lx), d = q.t - m.t; if (q.s > 0) { var z = (m.t - q.at) * 3; if (z < 1) { c.globalAlpha = 1 - z; c.lineWidth = 6 * (1 - z) + 1; c.strokeStyle = q.s === 2 ? '#ffe08a' : '#fff'; c.beginPath(); c.arc(x, hy, 38 + z * 40, 0, 6.3); c.stroke(); c.globalAlpha = 1; } return; } if (d > m.lead || d < -0.3) return; var y = hy - d / m.lead * (hy - y0 - 50), k = 1 - Math.max(0, d) * 0.12; c.globalAlpha = q.s < 0 ? 0.25 : 1; A.ell(c, x, y + 4, 31 * k, 31 * k, 'rgba(30,8,30,.45)'); A.ell(c, x, y, 31 * k, 31 * k, q.l ? '#19958c' : '#f0287a'); A.ell(c, x, y - 2, 24 * k, 24 * k, q.l ? '#5fd0c4' : '#ff86b4'); SC.T(c, q.l ? 'ป๊ะ' : 'ตุ้ม', x, y + 6, 17, '#fff', 'center', SC.FONT, q.l ? '#0f5f66' : '#8f1c4e', 4); c.globalAlpha = 1; });
    [0, 1].forEach(function (l) { var x = X + (l ? lx : -lx), p = m.hitT[l], y = hy + p * 5; A.rr(c, x - 50, y + 4, 100, 76, 22, '#6e2618'); A.rr(c, x - 50, y, 100, 70, 22, '#9c3b24'); for (var j = 0; j < 7; j++) A.line(c, [x - 46 + j * 15.3, y + 8, x - 38 + j * 12.8, y + 66], '#ffc43a', 2); A.ell(c, x, y, 50, 24, '#c98a4a'); A.ell(c, x, y - 2, 44, 20, p > 0.2 ? '#fffbe8' : '#f7e6c4'); c.lineWidth = 3; c.strokeStyle = l ? '#19958c' : '#f0287a'; c.beginPath(); c.ellipse(x, y - 2, 30, 13, 0, 0, 6.3); c.stroke(); });
    if (m.wT > 0) SC.T(c, m.word, X, hy - 84, 34, m.word === 'เป๊ะ!' ? '#ffe08a' : m.word === 'ดี' ? '#fff' : '#ffb5a8', 'center', SC.SHOW, '#4a1528', 7); if (m.combo > 2) SC.T(c, 'ติดกัน ' + m.combo, X, hy - 56, 17, '#fff', 'center', SC.FONT, '#4a1528', 5);
  }

  /* ---------- ขี่ควายแข่ง: สามเลน ---------- */
  function race(m, r) {
    var L = [], x = 26, i, pl = 1; while (x < R.len - 12) { var l = Math.floor(r() * 3), k = r() < 0.3 ? 'grass' : r() < 0.6 ? 'hay' : 'mud'; L.push({ x: x, l: l, k: k }); if (k !== 'grass' && r() < 0.5) { var l2 = (l + 1 + Math.floor(r() * 2)) % 3; L.push({ x: x + 1, l: l2, k: r() < 0.5 ? 'hay' : 'mud' }); } else if (r() < 0.25) L.push({ x: x + 5, l: (l + 1) % 3, k: 'grass' }); x += 13 + r() * 8; }
    m.L = L; m.x = 0; m.l = 1; m.ly = 1; m.v = 0; m.slow = 0; m.boost = 0; m.hits = 0; m.ate = 0; m.C = [0, 1, 2].map(function (i) { return { x: 0, l: i, ly: i, v: 0, base: R.speed * (0.9 + r() * 0.11), slow: 0, next: 2 + r() * 4, n: ['boon', 'joi', 'praew'][i], t: 0 }; }); m.go = 1.4;
  }
  function lane(m, d) { if (m.k !== 'race' || m.out != null) return; var l = Math.max(0, Math.min(2, m.l + d)); if (l !== m.l) { m.l = l; m.fx.push('tap'); } }
  function stepRace(m, dt) {
    if (m.t < m.go) return; if (!m.went) { m.went = 1; m.fx.push('go'); m.fx.push('moo'); }
    var b = m.boost > 0 ? 1.38 : 1, want = R.speed * b * (m.slow > 0 ? 0.36 : 1), i, q; m.v += (want - m.v) * Math.min(1, dt * 4); m.x += m.v * dt; m.ly += (m.l - m.ly) * Math.min(1, dt * 11); m.slow = Math.max(0, m.slow - dt); m.boost = Math.max(0, m.boost - dt);
    for (i = 0; i < m.L.length; i++) { q = m.L[i]; if (q.got || Math.abs(q.x - m.x - 1.4) > 1.5 || Math.abs(q.l - m.ly) > 0.5) continue; q.got = 1; if (q.k === 'grass') { m.boost = 1.3; m.slow = 0; m.ate++; m.fx.push('spicy'); } else { m.slow = q.k === 'hay' ? 0.85 : 0.65; m.boost = 0; m.hits++; m.fx.push(q.k === 'hay' ? 'hit' : 'splat'); } }
    m.C.forEach(function (k) { if (k.t) return; k.next -= dt; if (k.next <= 0) { k.next = 2.5 + m.r() * 4; if (m.r() < 0.42) k.slow = 0.6; else k.l = Math.max(0, Math.min(2, k.l + (m.r() < 0.5 ? -1 : 1))); } k.slow = Math.max(0, k.slow - dt); k.v += (k.base * (k.slow > 0 ? 0.45 : 1) - k.v) * Math.min(1, dt * 4); k.x += k.v * dt; k.ly += (k.l - k.ly) * Math.min(1, dt * 7); if (k.x >= R.len) k.t = m.t; });
    if (m.x >= R.len && m.out == null) { m.out = m.C.filter(function (k) { return k.t; }).length; m.end = 0; m.fx.push('cheer'); }
  }
  function drawRace(c, m, t, V) {
    var W = V.VW, H = V.VH, P = 12.5, sx = Math.min(W * 0.27, 190), cam = m.x, X = function (x) { return sx + (x - cam) * P; }, y0 = H * 0.5, lh = Math.min(92, H * 0.125), Y = function (l) { return y0 + 46 + l * lh; }, i, g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, m.night ? '#14164a' : '#6fb0e4'); g.addColorStop(1, m.night ? '#7a4a86' : '#ffe3b0'); c.fillStyle = g; c.fillRect(0, 0, W, y0); if (m.night) { A.ell(c, W * 0.78, H * 0.2, 30, 30, '#fff3cf'); for (i = 0; i < 30; i++) A.ell(c, (i * 97.3) % W, (i * 53.7) % (y0 * 0.8), 1.3, 1.3, '#fff6c9'); }
    for (i = 0; i < 9; i++) { var tx = ((i * 190 - cam * 3.2) % (W + 240) + W + 240) % (W + 240) - 120; A.put(c, A.palm(120 + i % 3 * 10), tx, y0 - 52, 0.9); } A.rr(c, -10, y0 - 62, W + 20, 70, 2, '#8fa84c');
    for (i = 0; i < 26; i++) { var cx = ((i * 47 - cam * P * 0.8) % (W + 94) + W + 94) % (W + 94) - 47, id = 8100 + i * 37, w = i % 2 ? 'f' : 'm'; A.guest(id, w); A.put(c, A.man('g' + id + w, { fr: Math.floor(t * 6 + i) % 4, arm: i % 3 ? 'up' : 'down' }), cx, y0 - 4 - (i % 2) * 15 - Math.abs(Math.sin(t * 6 + i)) * 6, 0.92); }
    A.rr(c, -10, y0 - 6, W + 20, 12, 2, '#b9772e'); for (i = 0; i < 40; i++) { var fx = ((i * 36 - cam * P) % (W + 72) + W + 72) % (W + 72) - 36; A.poly(c, [fx, y0 + 6, fx + 18, y0 + 6, fx + 9, y0 + 22], ['#e8432f', '#ffc43a', '#19958c', '#f0287a'][i % 4]); }
    c.fillStyle = '#d5834c'; c.fillRect(0, y0 + 6, W, H - y0); c.fillStyle = '#cf7440'; c.fillRect(0, y0 + 8 + lh, W, lh); for (i = 0; i < 4; i++) { c.setLineDash([26, 20]); c.lineDashOffset = cam * P; A.line(c, [0, y0 + 10 + i * lh, W, y0 + 10 + i * lh], 'rgba(255,246,223,.65)', 3); } c.setLineDash([]); c.lineDashOffset = 0; c.fillStyle = '#b9b04c'; c.fillRect(0, y0 + 14 + lh * 3, W, H);
    [0, R.len].forEach(function (x) { var q = X(x); if (q < -60 || q > W + 60) return; for (var j = 0; j < 12; j++) for (var k = 0; k < 2; k++) { c.fillStyle = (j + k) % 2 ? '#fff' : '#4a1528'; c.fillRect(q + k * 9, y0 + 10 + j * lh / 4, 9, lh / 4); } if (x) { A.line(c, [q + 9, y0 + 8, q + 9, y0 - 92], '#8a5a34', 6); A.rr(c, q - 52, y0 - 118, 122, 34, 8, '#d81b6a'); SC.T(c, 'เส้นชัย', q + 9, y0 - 94, 20, '#fff', 'center', SC.SHOW); } });
    var D2 = []; m.L.forEach(function (q) { var x = X(q.x); if (x < -60 || x > W + 60) return; D2.push([Y(q.l) - 4, function () { var y = Y(q.l); if (q.k === 'grass') { if (q.got) return; A.ell(c, x, y, 26, 9, 'rgba(255,224,138,.6)'); for (var j = 0; j < 4; j++) A.put(c, A.rice(1), x - 14 + j * 9, y + 2, 0.8); } if (q.k === 'hay') { c.globalAlpha = q.got ? 0.5 : 1; A.ell(c, x, y + 2, 26, 9, 'rgba(90,25,20,.25)'); A.rr(c, x - 21, y - 30, 42, 32, 9, '#d8a23c'); A.rr(c, x - 21, y - 30, 42, 10, 6, '#f0c25a'); A.line(c, [x - 10, y - 30, x - 10, y + 2], '#a8742a', 3); A.line(c, [x + 10, y - 30, x + 10, y + 2], '#a8742a', 3); c.globalAlpha = 1; } if (q.k === 'mud') { A.ell(c, x, y + 1, 32, 12, '#6b4026'); A.ell(c, x - 6, y - 2, 16, 5, '#8a5734'); } }]); });
    function beast(x, ly, v, who, me, slow) { var y = Y(ly), run = v > 1, hop = run ? Math.abs(Math.sin(t * 11 + ly * 2)) * 6 : 0, sh = slow > 0 ? Math.sin(t * 40) * 3 : 0; A.ell(c, x, y + 2, 40, 11, 'rgba(90,25,20,.28)'); if (me) { c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(x, y + 2, 46, 14, 0, 0, 6.3); c.stroke(); } who.forEach(function (k, i) { A.put(c, A.man(k, { fr: 1, arm: me && m.boost > 0 ? 'up' : 'carry' }), x - 8 - i * 20 + sh, y - 26 - hop, 0.92); }); A.put(c, A.buffalo(run ? Math.floor(t * 13) % 4 : 0, slow > 0 ? 'mud' : 'chase'), x + sh, y - hop * 0.5, 1); }
    m.C.forEach(function (k) { var x = X(k.x); if (x > -90 && x < W + 90) D2.push([Y(k.ly) - 1, function () { beast(x, k.ly, k.v, [k.n], false, k.slow); }]); }); D2.push([Y(m.ly), function () { beast(sx, m.ly, m.v, m.who, true, m.slow); if (m.boost > 0) for (var j = 0; j < 4; j++) A.line(c, [sx - 60 - j * 12, Y(m.ly) - 14 - j * 9, sx - 96 - j * 14, Y(m.ly) - 14 - j * 9], 'rgba(255,255,255,.8)', 3); }]); D2.sort(function (a, b) { return a[0] - b[0]; }); D2.forEach(function (q) { q[1](); });
    if (m.night) { c.fillStyle = 'rgba(12,14,56,.26)'; c.fillRect(0, 0, W, H); for (i = 0; i < 7; i++) { var lx = ((i * 150 - cam * P) % (W + 300) + W + 300) % (W + 300) - 150; SC.glow(c, lx, y0 - 20, 70, 0.55); A.rr(c, lx - 7, y0 - 30, 14, 18, 5, '#ffe08a'); } }
    var bw = W - 120, bx = 20, by = 76; A.rr(c, bx, by, bw, 12, 6, 'rgba(74,21,40,.6)'); m.C.forEach(function (k) { A.ell(c, bx + 6 + (bw - 12) * Math.min(1, k.x / R.len), by + 6, 6, 6, '#fff'); }); A.ell(c, bx + 6 + (bw - 12) * Math.min(1, m.x / R.len), by + 6, 9, 9, '#ffc43a'); var pos = 1 + m.C.filter(function (k) { return k.x > m.x; }).length; if (m.went && m.out == null) SC.T(c, 'ที่ ' + pos, bx + bw + 14, by + 14, 22, '#fff', 'left', SC.SHOW, '#4a1528', 6);
    if (m.t < m.go) SC.T(c, m.t < 0.7 ? 'เตรียม' : 'พร้อม', W / 2, H * 0.3, 50, '#fff', 'center', SC.SHOW, '#8f1c4e', 9);
  }

  function step(m, dt) { m.t += dt; if (m.out != null) { m.end += dt; if (m.end > 0.1 && m.k === 'race') stepRace2(m, dt); return; } (m.k === 'drum' ? stepDrum : stepRace)(m, dt); if (m.t > 60) m.out = m.k === 'drum' ? 0 : 3; }
  function stepRace2(m, dt) { m.v *= Math.max(0, 1 - dt * 1.4); m.x += m.v * dt; }
  function tap(m, x, y, V) { if (m.out != null) return; if (m.k === 'drum') return hit(m, x < V.VW / 2 ? 0 : 1); lane(m, y < V.VH * 0.5 + 46 + m.l * Math.min(92, V.VH * 0.125) - 18 ? -1 : 1); }
  function draw(c, m, t, V) { (m.k === 'drum' ? drawDrum : drawRace)(c, m, t, V); }
  return { start: start, step: step, tap: tap, hit: hit, lane: lane, draw: draw };
})(CFG, ROUND, typeof ART !== 'undefined' ? ART : null, typeof SCENE !== 'undefined' ? SCENE : null);
if (typeof module !== 'undefined') module.exports = MINI;
