// วาดทุกอย่างด้วยโค้ด ไม่มีรูปจากที่อื่น
var ART = (function () {
  var S = 44, F = 0.62, K = 0.28;                 // ขนาดหนึ่งก้าว ความเอียง และการเฉียงของมุมกล้อง
  var cache = {}, SC = 2;
  function px(x, y) { return (x - K * y) * S; }
  function py(y, z) { return y * F * S - (z || 0) * S; }
  function setScale(s) { if (Math.abs(s - SC) > 0.01) { SC = s; cache = {}; } }
  var make = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function shade(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, t = a < 0 ? 0 : 255, k = Math.abs(a);
    r = Math.round(r + (t - r) * k); g = Math.round(g + (t - g) * k); b = Math.round(b + (t - b) * k);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  // สไปรต์ที่วาดครั้งเดียวแล้วเก็บไว้ใช้ซ้ำ: ax, ay คือจุดยืน
  var count = 0;
  function spr(key, w, h, ax, ay, fn) {
    var s = cache[key];
    if (!s && ++count > 900) { count = 0; cache = {}; }   // กันหน่วยความจำบวมเมื่อหน้าตาลูกค้าเยอะ
    if (!s) {
      var cv = make(Math.max(1, Math.ceil(w * SC)), Math.max(1, Math.ceil(h * SC))), c = cv.getContext('2d');
      c.scale(SC, SC); c.translate(ax, ay); c.lineJoin = 'round'; c.lineCap = 'round'; fn(c);
      s = cache[key] = { cv: cv, w: w, h: h, ax: ax, ay: ay };
    }
    return s;
  }
  function put(c, s, x, y, k, flip) {
    k = k || 1;
    if (flip) { c.save(); c.translate(x, y); c.scale(-k, k); c.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h); c.restore(); }
    else c.drawImage(s.cv, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
  }
  function poly(c, p, col) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } }
  function rr(c, x, y, w, h, r, col) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } }
  function ell(c, x, y, a, b, col, rot) { c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, 6.2832); if (col) { c.fillStyle = col; c.fill(); } }
  function line(c, p, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }

  // กล่องสามมิติ: x,y กลางฐาน กว้าง w ลึก d สูง h
  function box(c, x, y, z, w, d, h, col, o) {
    o = o || {}; var x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, t = z + h;
    poly(c, [px(x1, y1), py(y1, z), px(x1, y0), py(y0, z), px(x1, y0), py(y0, t), px(x1, y1), py(y1, t)], o.side || shade(col, -0.34));
    poly(c, [px(x0, y1), py(y1, z), px(x1, y1), py(y1, z), px(x1, y1), py(y1, t), px(x0, y1), py(y1, t)], o.front || shade(col, -0.12));
    poly(c, [px(x0, y1), py(y1, t), px(x1, y1), py(y1, t), px(x1, y0), py(y0, t), px(x0, y0), py(y0, t)], o.top || shade(col, 0.16));
  }

  /* ---------- ผ้าขิดกับธุง ลายวาดเองแบบเก็บยกเส้นทีละช่อง ---------- */
  var RAIN = ['#e8432f', '#ff8a2a', '#ffd23a', '#3fa857', '#2f6fc0', '#7a3fa8'];
  var KHIT = { pink: ['#8f1c4e', '#ffc43a', '#fff3d6', '#19958c'], teal: ['#0f5f66', '#ffd24a', '#fff3d6', '#e8546a'], plum: ['#4a2160', '#ffb02e', '#ffe9c4', '#e8432f'], gold: ['#c98a1e', '#7a1f4c', '#fff3c9', '#8f1c4e'] };
  function cells(c, x, y, w, h, q, n) { // ข้าวหลามตัดซ้อนชั้นต่อกันเป็นแถว n = จำนวนช่องแนวตั้ง (เลขคี่)
    var k = h / n, m = (n - 1) / 2, P = n + 3, N = Math.ceil(w / k), i, j; c.fillStyle = q[0]; c.fillRect(x, y, w, h);
    for (i = 0; i < N; i++) for (j = 0; j < n; j++) { var a = Math.abs((i + 400 * P - Math.floor(N / 2)) % P - Math.floor(P / 2)), d = a + Math.abs(j - m), o = d === m ? 1 : d === m - 2 || n > 9 && d === m - 4 ? 2 : d === 0 ? 3 : (j === 0 || j === n - 1) && a > m ? 3 : 0; if (o) { c.fillStyle = q[o]; c.fillRect(x + i * k, y + j * k, Math.min(k, w - i * k) + 0.12, k + 0.12); } }
  }
  function khit(w, h, tone, n) { w = Math.round(w); return spr('kh' + w + '_' + h + tone + (n || 9), w, h, 0, 0, function (c) { cells(c, 0, 0, w, h, KHIT[tone], n || 9); }); }
  function web(r, tone, six) { // ธุงใยแมงมุม: ด้ายสีพันรอบไม้ไผ่ไขว้
    var q = { pink: ['#d81b6a', '#ffc43a', '#fff3d6', '#19958c', '#8f1c4e'], teal: ['#17857f', '#fff3d6', '#ffc43a', '#e8543f', '#0f5f66'], rain: RAIN }[tone], n = six ? 6 : 4, H = r + 20;
    return spr('web' + r + tone + n, r * 2 + 8, H + r + 8, r + 4, r + 4, function (c) {
      var at = function (i, d) { var a = -1.5708 + i * 6.2832 / n; return [Math.cos(a) * d, Math.sin(a) * d]; }, i, j, L = Math.max(4, Math.floor(r / 3.4));
      for (i = 0; i < n; i++) { var e = at(i, r); line(c, [0, 0, e[0], e[1]], '#a8793a', 1.8); }
      for (j = 0; j < L; j++) { var d = r * 0.9 * (1 - j / L), p = []; for (i = 0; i < n; i++) { e = at(i, d); p.push(e[0], e[1]); } poly(c, p, q[j % q.length]); }
      for (i = 0; i < n; i++) { e = at(i, r); ell(c, e[0], e[1], 2.6, 2.6, q[1]); if (e[1] > -2) for (j = -1; j < 2; j++) line(c, [e[0], e[1] + 2, e[0] + j * 2.2, e[1] + (i === n / 2 ? 17 : 11)], q[(j + 1) % 3], 1.5); }
    });
  }

  /* ---------- คน ---------- */
  var SK = ['#e3a878', '#d79a69', '#c98a5a', '#ebb48a', '#b87a4c', '#9c6540'];
  var P = {
    fai: { sk: 0, hair: 'bun', hc: '#2a1519', flower: '#fff2c9', top: '#d81b6a', sabai: '#ffc43a', bot: 'sin', bc: '#0f6f78', hem: '#ffc43a' },
    boon: { sk: 2, hair: 'short', hc: '#24161a', top: '#2f5fb3', bot: 'pants', bc: '#4a2b3a', sash: '#d8392b', khaen: 1 },
    ton: { sk: 1, hair: 'short', hc: '#1f1618', top: '#1f3f86', bot: 'pants', bc: '#3a2a33', sash: '#e2423a' },
    non: { sk: 3, hair: 'part', hc: '#3a211b', top: '#f6efdd', bot: 'pants', bc: '#52606b', sash: '#1d8a86' },
    thong: { sk: 2, hair: 'short', hc: '#d9d4cd', top: '#f7f2e4', bot: 'sarong', bc: '#7c2f55', sash: '#3a62b0' },
    kham: { sk: 1, hair: 'bun', hc: '#cfc9c2', top: '#8f3f8a', bot: 'sin', bc: '#3b2c56', hem: '#e2a93a', flower: '#ff7a59' },
    praew: { sk: 0, hair: 'pony', hc: '#301a1d', top: '#ff7a2f', bot: 'pants', bc: '#28485c', sash: '#ffd34d', drum: 1 },
    tong: { sk: 3, hair: 'cap', hc: '#22181b', cap: '#d81b6a', top: '#19958c', bot: 'pants', bc: '#3c2d3b', mic: 1 },
    sa: { sk: 1, hair: 'bun', hc: '#b9b2ab', top: '#fff3d6', bot: 'sin', bc: '#8c2f3b', hem: '#f0b73c', apron: '#e8b04a' },
    joi: { sk: 2, hair: 'short', hc: '#2b1a1d', top: '#3f9a57', bot: 'pants', bc: '#3a3340', apron: '#f4ead2' },
    duean: { sk: 0, hair: 'bob', hc: '#2a181c', top: '#5b49a8', bot: 'sin', bc: '#21647a', hem: '#ffd24a', apron: '#f4ead2' },
    dao: { sk: 3, hair: 'pony', hc: '#4a2a20', top: '#ef5a78', bot: 'pants', bc: '#34465e', apron: '#f4ead2' },
    ploy: { sk: 3, hair: 'long', hc: '#3a1a22', flower: '#ffd24a', top: '#f0287a', bot: 'gown', bc: '#f0287a', hem: '#ffe08a', mic: 1, spark: 1 },
    ek: { sk: 1, hair: 'short', hc: '#241719', top: '#c8452f', bot: 'pants', bc: '#2e3b4e', sash: '#ffd24a', band: '#fff3d6' },
    kla: { sk: 1, hair: 'short', hc: '#24161a', straw: 1, top: '#3f6fb0', bot: 'pants', bc: '#5a4334', sash: '#d8392b' },
    huang: { sk: 3, hair: 'part', hc: '#3a221b', top: '#f2a63a', bot: 'pants', bc: '#28485c', bucket: 1 },
    jod: { sk: 0, hair: 'short', hc: '#24161a', top: '#7a57b5', bot: 'pants', bc: '#3a3340', apron: '#f4ead2', pen: 1 },
    phum: { sk: 0, hair: 'part', hc: '#2c1b1b', top: '#2c8f9a', bot: 'pants', bc: '#4b3a34', sash: '#ffd24a' }
  };
  var TOPS = ['#e8543f', '#f2a63a', '#3f8fc4', '#7a57b5', '#3fa27a', '#f5ecd8', '#d9477f', '#2f6c8c'], BOTS = ['#3a3946', '#6b3550', '#2f5866', '#7b4a2c', '#4b3a66'];
  function guest(n, who) { // ลูกค้าหน้าตาสุ่มจากเลข
    var k = 'g' + n + who;
    if (!P[k]) {
      var f = who === 'f', r = n >> 3;
      P[k] = { sk: r % 4, hair: f ? ['bun', 'pony', 'long', 'bob'][r % 4] : ['short', 'part', 'cap', 'short'][r % 4], hc: ['#2a181b', '#3b221c', '#1f1517'][r % 3], cap: TOPS[(r + 3) % 8], top: TOPS[r % 8], bot: f && r % 3 ? 'sin' : 'pants', bc: BOTS[r % 5], hem: '#f0b73c', sash: r % 4 === 1 ? '#d8392b' : null };
    }
    return P[k];
  }
  function checks(c, x, y, w, h, col) { // ลายผ้าขาวม้า
    c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.75)';
    for (var i = 2; i < w; i += 5) c.fillRect(x + i, y, 1.4, h);
    for (i = 1.5; i < h; i += 4) c.fillRect(x, y + i, w, 1.1);
  }
  function person(c, p, o) {
    var f = o.fr || 0, back = o.back, sk = SK[p.sk], lift = [2.5, 0, -2.5, 0][f], bob = f % 2 ? 0 : -1, arm = o.arm || 'down';
    var mud = o.mud, legs = p.bot === 'pants' ? p.bc : sk;
    rr(c, -7, -15 - Math.max(0, lift), 5.6, 15, 2.5, legs); rr(c, 1.4, -15 - Math.max(0, -lift), 5.6, 15, 2.5, legs);
    c.fillStyle = '#5a3526'; rr(c, -8, -3 - Math.max(0, lift), 7.4, 3.6, 1.8, '#5a3526'); rr(c, 0.8, -3 - Math.max(0, -lift), 7.4, 3.6, 1.8, '#5a3526');
    c.save(); c.translate(0, bob);
    if (p.bot === 'pants') rr(c, -8.4, -23, 16.8, 11, 4, p.bc);
    if (p.hair === 'long' && !back) rr(c, -13, -52, 26, 27, 9, p.hc);
    if (p.khaen && !back) khaen(c, 9, -26);
    // ท่อนล่าง
    if (p.bot === 'sin' || p.bot === 'gown' || p.bot === 'sarong') {
      var by = p.bot === 'gown' ? -1 : p.bot === 'sarong' ? -7 : -4, bw = p.bot === 'gown' ? 13.5 : 9.5;
      poly(c, [-8.5, -23, 8.5, -23, bw, by, -bw, by], p.bc);
      if (p.bot === 'sarong') { c.save(); poly(c, [-8.5, -23, 8.5, -23, bw, by, -bw, by]); c.clip(); checks(c, -14, -24, 28, 22, p.bc); c.restore(); }
      if (p.hem) poly(c, [-bw + 0.6, by - 4, bw - 0.6, by - 4, bw, by, -bw, by], p.hem);
    }
    // ตัว
    rr(c, -10, -37, 20, 17, 6, p.top); rr(c, 4, -37, 6, 17, 4, 'rgba(60,10,30,.16)');
    if (p.sabai) poly(c, back ? [10, -37, 3, -37, -10, -24, -10, -20] : [-10, -37, -3, -37, 10, -24, 10, -20], p.sabai);
    if (p.khit) { c.save(); rr(c, -10, -37, 20, 17, 6); c.clip(); cells(c, -10, -34, 20, 11, KHIT.gold, 7); c.restore(); }
    if (p.apron && !back) { rr(c, -6.5, -32, 13, 15, 3, p.apron); }
    if (p.sash) { checks(c, -10, -24, 20, 5, p.sash); checks(c, back ? -9 : 4, -20, 5, 9, p.sash); }
    if (p.spark) { c.fillStyle = '#fff6c9'; [[-6, -32], [3, -28], [-2, -18], [6, -12], [-8, -8], [1, -6]].forEach(function (q) { ell(c, q[0], q[1], 1.1, 1.1, '#fff6c9'); }); }
    if (p.drum && !back) { rr(c, -9, -25, 18, 12, 3, '#9c3b24'); ell(c, 0, -25, 9, 3, '#f7e6c4'); line(c, [-9, -36, 7, -25], '#5a2c1e', 1.6); }
    if (p.neck) { var nk = function (x, y, w, h) { if (p.neck === 'rainbow') RAIN.forEach(function (q, i) { c.fillStyle = q; c.fillRect(x, y + i * h / 6, w, h / 6 + 0.2); }); else checks(c, x, y, w, h, p.neck); }; nk(-9.5, -38.5, 19, 5.4); nk(back ? -8.5 : 2.5, -34, 6, 15); if (!back) nk(-7.5, -34, 5, 10); }
    // แขน
    var up = arm === 'up' ? -1 : 1, hy = arm === 'up' ? (p.pen ? -30 : -52) : arm === 'carry' ? -33 : arm === 'work' ? -24 : -21 + lift * 0.5, hx = arm === 'up' ? (p.pen ? 11 : 14) : arm === 'carry' ? 11 : arm === 'work' ? 7 : 12.5;
    c.lineWidth = 5; c.strokeStyle = shade(p.top, -0.12);
    c.beginPath(); c.moveTo(-9, -33); c.lineTo((-9 - hx) / 2 - 1, (-33 + hy) / 2); c.moveTo(9, -33); c.lineTo((9 + hx) / 2 + 1, (-33 + hy) / 2); c.stroke();
    c.lineWidth = 4.2; c.strokeStyle = sk;
    c.beginPath(); c.moveTo((-9 - hx) / 2 - 1, (-33 + hy) / 2); c.lineTo(-hx, hy); c.moveTo((9 + hx) / 2 + 1, (-33 + hy) / 2); c.lineTo(hx, hy); c.stroke();
    if (p.mic && !back) { line(c, [hx - 2, hy, 6, -38], sk, 4.2); rr(c, 3.5, -43, 3.6, 7, 1.6, '#3a2a33'); ell(c, 5.3, -43.5, 2.8, 2.8, '#ffe08a'); }
    if (p.bucket && !back) { ell(c, 0, -20, 9, 3, 'rgba(60,20,20,.2)'); poly(c, [-9.5, -36, 9.5, -36, 7.5, -19, -7.5, -19], '#17857f'); poly(c, [3, -36, 9.5, -36, 7.5, -19, 2.4, -19], '#0f6660'); [[-6, -38, 5], [0, -40, 5.4], [6, -38, 5]].forEach(function (q, i) { ell(c, q[0], q[1], q[2], 4, i === 1 ? '#e9a23c' : '#c9732c'); }); ell(c, 0, -40, 1.7, 1.3, '#7a3f1c'); line(c, [-13, -30, -6, -26], sk, 4.4); line(c, [13, -30, 6, -26], sk, 4.4); }
    if (p.pen && !back) { rr(c, -13, -31, 10, 13, 1.6, '#fff'); line(c, [-11, -27, -5, -27], '#8a93a0', 1.1); line(c, [-11, -23.6, -6, -23.6], '#8a93a0', 1.1); if (o.arm === 'up') { line(c, [13, -33, 17, -44], sk, 4.4); line(c, [20, -50, 12.5, -47], '#2f6fc0', 2.4); } }
    // หัว
    if (p.hair === 'bun') ell(c, 0, -62, 6, 5.2, p.hc);
    if (p.hair === 'pony') ell(c, back ? 0 : 11, back ? -40 : -44, 4.5, 9, p.hc, back ? 0 : -0.3);
    ell(c, -12.2, -47, 2.6, 3.2, shade(sk, -0.08)); ell(c, 12.2, -47, 2.6, 3.2, shade(sk, -0.14));
    ell(c, 0, -48, 12.6, 12, sk);
    c.fillStyle = p.hc;
    if (back) { ell(c, 0, -49.5, 13, 12, p.hc); if (p.hair === 'long') rr(c, -12.5, -50, 25, 25, 8, p.hc); }
    else {
      c.beginPath(); c.moveTo(-13, -46);
      c.bezierCurveTo(-15, -64, 15, -64, 13, -46);
      if (p.hair === 'part') c.bezierCurveTo(11, -54, 2, -56, -3, -57), c.bezierCurveTo(-6, -53, -11, -52, -13, -46);
      else if (p.hair === 'bob' || p.hair === 'long') { c.lineTo(13.5, -38); c.lineTo(10.5, -38); c.bezierCurveTo(11, -50, 5, -53, 0, -53.5); c.bezierCurveTo(-5, -53, -11, -50, -10.5, -38); c.lineTo(-13.5, -38); }
      else c.bezierCurveTo(10, -53, 5, -55, 0, -55), c.bezierCurveTo(-5, -55, -10, -53, -13, -46);
      c.closePath(); c.fill();
    }
    if (p.hair === 'cap') { c.fillStyle = p.cap; c.beginPath(); c.arc(0, -51, 13.2, 3.1416, 0); c.closePath(); c.fill(); if (!back) rr(c, -4, -53, 19, 4, 2, shade(p.cap, -0.2)); }
    if (p.straw) { ell(c, 0, -55, 19, 5.4, '#b9812f'); ell(c, 0, -56.4, 18.6, 4.8, '#e9bd62'); c.fillStyle = '#dca650'; c.beginPath(); c.moveTo(-11, -56.5); c.quadraticCurveTo(0, -78, 11, -56.5); c.closePath(); c.fill(); line(c, [-9.4, -58.6, 9.4, -58.6], '#a11f2a', 2.4); }
    if (p.band) { c.fillStyle = p.band; c.fillRect(-12.6, -55, 25.2, 3.6); }
    if (p.flower) { ell(c, back ? -9 : 9, -58, 3.6, 3.6, p.flower); ell(c, back ? -9 : 9, -58, 1.4, 1.4, '#f2a02a'); }
    if (p.crown) [-1, -0.62, -0.25, 0.12, 0.5, 0.88].forEach(function (q, i) { var X = q * 12.4, Y = -54 - Math.cos(q * 1.35) * 7; ell(c, X, Y + 1.5, 3.4, 2, '#4f9a3c', q); for (var j = 0; j < 4; j++) ell(c, X + Math.cos(j * 1.57 + i) * 2.1, Y + Math.sin(j * 1.57 + i) * 2, 2, 2, j % 2 ? '#ffd23a' : '#f2b21c'); });
    if (p.crest) { poly(c, [-13, -55, 13, -55, 11, -61, -11, -61], '#ffc43a'); for (var ci = -2; ci < 3; ci++) { var ch = 15 - Math.abs(ci) * 3.4; poly(c, [ci * 5.2 - 3.4, -60, ci * 5.2 + 3.4, -60, ci * 5.6 + (ci < 0 ? -2 : 2), -60 - ch], ci % 2 ? '#ffc43a' : '#19958c'); } ell(c, 0, -58, 2.2, 2.2, '#e8432f'); }
    if (p.pin) { var bx0 = back ? -8 : 8; line(c, [bx0, -56, bx0 + (back ? -8 : 8), -70], '#c98a1e', 2); star(c, bx0 + (back ? -9 : 9), -72, 7.5, '#ffc43a'); ell(c, bx0 + (back ? -9 : 9), -72, 2.4, 2.4, '#f0287a'); line(c, [-12, -55, 12, -55], '#ffe08a', 2.4); }
    if (p.mask) { poly(c, [-9, -66, 9, -66, 4, -84, -4, -84], '#e9bd62'); line(c, [-7.6, -70, 7.6, -70], '#a8793a', 1.4); line(c, [-6, -75, 6, -75], '#a8793a', 1.4); ell(c, 0, -63, 11.5, 7.5, '#e8432f'); if (!back) { ell(c, -5, -64, 2.8, 2.4, '#fff'); ell(c, 5, -64, 2.8, 2.4, '#fff'); ell(c, -5, -64, 1.2, 1.2, '#2a1519'); ell(c, 5, -64, 1.2, 1.2, '#2a1519'); c.strokeStyle = '#ffc43a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -62); c.quadraticCurveTo(7, -56, 12, -62); c.stroke(); } poly(c, [-10, -66, -17, -75, -6, -70], '#19958c'); poly(c, [10, -66, 17, -75, 6, -70], '#19958c'); }
    if (!back) {
      if (o.soot) { ell(c, 0, -46, 11, 9, '#4a3a38'); }
      c.fillStyle = '#2a1519'; if (o.soot) c.fillStyle = '#fff';
      ell(c, -4.6, -47, 1.7, 2.2, c.fillStyle); ell(c, 4.6, -47, 1.7, 2.2, c.fillStyle);
      ell(c, -8, -43, 2.3, 1.4, 'rgba(240,90,90,.35)'); ell(c, 8, -43, 2.3, 1.4, 'rgba(240,90,90,.35)');
      c.strokeStyle = o.soot ? '#fff' : '#7a2a2a'; c.lineWidth = 1.5; c.beginPath();
      if (o.sad) c.arc(0, -39.5, 2.6, 3.5, 5.9); else c.arc(0, -43.4, 3.1, 0.35, 2.8); c.stroke();
    }
    if (mud) { var m = '#7a4a2c'; ell(c, -6, -30, 5, 4, m); ell(c, 5, -24, 4, 3.4, m); ell(c, 6, -54, 4.4, 3, m); ell(c, -8, -12, 3.6, 3, m); ell(c, 3, -7, 3, 2.6, m); }
    if (p.khaen && back) khaen(c, 9, -26);
    c.restore();
  }
  function khaen(c, x, y) { c.save(); c.translate(x, y); c.rotate(0.28); for (var i = 0; i < 5; i++) rr(c, -5 + i * 2.2, -30 - i * 1.6, 2, 38 + i * 1.6, 1, i % 2 ? '#d9a84a' : '#c08a34'); rr(c, -6.5, -4, 13, 5, 2.4, '#7a4a22'); c.restore(); }
  function man(name, o) { // name เป็นคีย์ใน P
    var k = 'p' + name + (o.back ? 'b' : 'f') + (o.fr || 0) + (o.arm || '') + (o.mud ? 'm' : '') + (o.soot ? 's' : '') + (o.sad ? 'x' : '');
    var m = P[name].mask ? 14 : P[name].crest || P[name].pin ? 10 : 0; return spr(k, 56, 78 + m, 28, 74 + m, function (c) { person(c, P[name], o); });
  }

  var WEAR = { red: { neck: '#d8392b' }, indigo: { neck: '#2f5fb3' }, rainbow: { neck: 'rainbow' }, khoon: { crown: 1, flower: null, straw: null, band: null }, gold: { top: '#c98a1e', khit: 1, sabai: null, apron: null }, mask: { mask: 1, straw: null, crown: null }, naga: { crest: 1, straw: null, band: null, flower: null }, pin: { pin: 1, straw: null, flower: null } };
  function dress(k, w) { if (!WEAR[w] || !P[k]) return k; var n = k + '+' + w; if (!P[n]) { P[n] = Object.assign({}, P[k], WEAR[w]); if (w === 'mask' && P[k].hair === 'bun') P[n].hair = 'bob'; } return n; }
  function bridal(k, side) { // ชุดแต่งงานของใครก็ได้: เสื้อขาว ผ้าเบี่ยงสี และดอกไม้ทัดหู
    var q = P[k], n = k + '+w' + side; if (!P[n]) P[n] = { sk: q.sk, hair: q.hair === 'cap' ? 'short' : q.hair, hc: q.hc, top: '#fffaf0', sabai: side ? '#d81b6a' : '#e9b23c', bot: q.bot === 'pants' ? 'sarong' : q.bot, bc: q.bot === 'pants' ? (side ? '#7c2f55' : '#1f3f86') : q.bot === 'gown' ? '#f7d9e4' : (side ? '#7c2f55' : '#1f3f86'), hem: '#f0b73c', flower: '#fff2c9' }; return n;
  }

  /* ---------- ของ ---------- */
  var THICK = { rice: 0.15, somtam: 0.2, fish: 0.13, chicken: 0.16, bamboo: 0.12, cash: 0.1 };
  function item(k) {
    return spr('i' + k, 52, 26, 26, 18, function (c) {
      if (k === 'rice') { box(c, 0, 0, 0, 0.56, 0.34, 0.15, '#e8b437'); line(c, [-11, 2, -11, -5], '#b0761c', 2); for (var i = 0; i < 4; i++) ell(c, 10 + i * 1.3, -4 + i * 1.8, 3, 1.3, '#f8d768', 0.3); }
      if (k === 'somtam') { ell(c, 0, -2, 13.5, 6.2, '#3f8f3c'); ell(c, 2.5, -3, 10, 4.8, '#f08a2c'); ell(c, -3, -4.6, 5, 1.8, 'rgba(255,255,255,.35)'); ell(c, -12.5, -2.4, 2, 1.6, '#5b3a1f'); }
      if (k === 'fish') { poly(c, [9, -2, 17, -7, 16, 3], '#4f7f94'); ell(c, -1, -2, 12.5, 4.6, '#7fb2c4'); ell(c, -2, -0.6, 10, 2.6, '#dff0f2'); ell(c, -8.5, -3, 1.3, 1.3, '#22313a'); line(c, [-4.6, -5, -5, 0.6], '#4f7f94', 1); }
      if (k === 'chicken') { line(c, [-18, -1, 18, -4], '#d9b25a', 2.6); ell(c, 0, -3, 11, 5.4, '#d9792c'); ell(c, -2, -4.6, 7, 2.6, '#f3a854'); ell(c, 8, -0.4, 4, 2.4, '#b85f1f'); ell(c, -8, 0, 4, 2.4, '#b85f1f'); }
      if (k === 'bamboo') { rr(c, -23, -6, 46, 6.4, 3, '#6fa53a'); rr(c, -23, -6, 46, 2.4, 1.2, '#a8d062'); [-11, 1, 13].forEach(function (x) { c.fillStyle = '#48762a'; c.fillRect(x, -6, 1.8, 6.4); }); ell(c, 22, -2.8, 2, 3, '#d9e6a0'); }
      if (k === 'cash') { box(c, 0, 0, 0, 0.5, 0.34, 0.1, '#4cb563'); ell(c, 0.5, -4.4, 4, 1.9, '#d6f3cf'); c.fillStyle = '#fff4cf'; c.fillRect(-7.5, 1.4, 3, 4.4); }
    });
  }
  function dish(k) { // ไอคอนสินค้า 30x30
    return spr('d' + k, 34, 34, 17, 17, function (c) {
      if (k === 'rice') { ell(c, 0, 10, 9, 3, 'rgba(70,20,20,.18)'); rr(c, -9, -2, 18, 12, 4, '#d59a43'); rr(c, -10.5, -9, 21, 8.5, 4, '#e9b75c'); c.strokeStyle = '#a86f26'; c.lineWidth = 1; for (var i = -8; i < 9; i += 4) { c.beginPath(); c.moveTo(i, -1); c.lineTo(i + 3, 9); c.moveTo(i + 3, -1); c.lineTo(i, 9); c.stroke(); } line(c, [-9, -5, 9, -5], '#a86f26', 1.2); }
      if (k === 'somtam') { ell(c, 0, 4, 14, 7, '#f6f0e2'); ell(c, 0, 3, 11, 5, '#e6dcc4'); for (i = 0; i < 12; i++) line(c, [-8 + i * 1.3, 3 - (i % 4), -5 + i * 1.1, -4 + (i % 3) * 2], i % 3 ? '#c9dc8a' : '#f2a03a', 2); ell(c, -3, -2, 2.6, 2.4, '#e23b2e'); ell(c, 4, 0, 2.4, 2.2, '#e23b2e'); ell(c, 1, -5, 1.4, 2.6, '#2f8a3a', 0.6); }
      if (k === 'fish') { poly(c, [8, 0, 16, -6, 15, 7], '#9a5a2c'); ell(c, -1, 0, 13, 6.4, '#c9803c'); ell(c, -1, -2, 10, 3, '#f1e6d2'); ell(c, -9.5, -1, 1.4, 1.4, '#2a1519'); line(c, [-3, -5, -5, 5], '#7a4320', 1.5); line(c, [3, -5, 1, 5], '#7a4320', 1.5); }
      if (k === 'chicken') { line(c, [-13, 10, 13, -11], '#d9b25a', 3); ell(c, 0, 0, 10, 8, '#d9742a', -0.6); ell(c, -2, -3, 6, 4, '#f4a957', -0.6); ell(c, 7, 5, 4.6, 2.8, '#b85f1f', 0.5); ell(c, -8, 1, 4, 2.6, '#b85f1f', -0.2); }
      if (k === 'bamboo') { [-7, 0, 7].forEach(function (x, i) { rr(c, x - 2.6, -13 + i * 2, 5.4, 25, 2.4, '#74ab3d'); c.fillStyle = '#4b7c2a'; c.fillRect(x - 2.6, -5 + i * 2, 5.4, 1.6); c.fillRect(x - 2.6, 4 + i, 5.4, 1.6); }); }
      if (k === 'donut') { ell(c, 0, 2, 13, 11.5, '#a8611f'); ell(c, 0, 0, 13, 11.5, '#e0963c'); for (i = 0; i < 16; i++) ell(c, Math.cos(i * 2.4) * (7 + i % 3 * 1.7), Math.sin(i * 2.4) * (6 + i % 3 * 1.5), 1.2, 1, i % 2 ? '#ffe0a0' : '#b8701f'); ell(c, 0, 1, 4.6, 3.8, '#8a4a18'); ell(c, 0, 1.8, 4, 3, '#fff6df'); }
      if (k === 'helper') { c.save(); c.translate(0, 14); c.scale(0.42, 0.42); person(c, P.joi, { arm: 'up' }); c.restore(); }
      if (k === 'basket') { rr(c, -11, -3, 22, 15, 5, '#c9863a'); c.strokeStyle = '#8c5520'; c.lineWidth = 1.3; for (i = -8; i < 10; i += 4) { c.beginPath(); c.moveTo(i, -3); c.lineTo(i, 12); c.stroke(); } rr(c, -13, -6, 26, 5, 2.5, '#e2a857'); c.lineWidth = 2; c.beginPath(); c.arc(0, -5, 9, 3.3, 6.1); c.stroke(); }
      if (k === 'shoes') { poly(c, [-13, 6, -11, -6, -3, -6, 1, 0, 12, 2, 13, 8, -13, 8], '#e8432f'); rr(c, -13, 7, 27, 4, 2, '#fff3d6'); line(c, [-3, -4, 2, -7], '#fff3d6', 2); line(c, [-16, -4, -20, -4], '#ffd24a', 2); }
      if (k === 'stage') { rr(c, -14, 4, 28, 8, 2, '#8c2f6b'); poly(c, [-12, 4, 0, -14, 12, 4], '#f0287a'); ell(c, 0, -3, 3, 3, '#ffe08a'); rr(c, -1.4, -3, 2.8, 9, 1.4, '#3a2a33'); }
      if (k === 'truck') { rr(c, -15, -4, 17, 9, 2, '#c9863a'); rr(c, 1, -2, 13, 7, 2, '#2f6fc0'); rr(c, 0, -11, 9, 3, 1.5, '#e8432f'); line(c, [2, -9, 2, -2], '#3a2a33', 1.6); line(c, [8, -9, 8, -2], '#3a2a33', 1.6); ell(c, -9, 7, 4.4, 4.4, '#2f2428'); ell(c, 8, 7, 4.4, 4.4, '#2f2428'); ell(c, -9, 7, 1.6, 1.6, '#d9cfc0'); ell(c, 8, 7, 1.6, 1.6, '#d9cfc0'); }
      if (k === 'rocket') { c.save(); c.rotate(0.5); rr(c, -4, -9, 8, 18, 2, '#d81b6a'); poly(c, [-4, -9, 4, -9, 0, -17], '#ffc43a'); line(c, [0, 9, 0, 17], '#c9963a', 2); c.fillStyle = '#ffc43a'; c.fillRect(-4, -4, 8, 2.4); c.fillRect(-4, 4, 8, 2.4); c.restore(); }
      if (k === 'master') { c.save(); c.translate(-6, 14); c.scale(0.38, 0.38); person(c, P.ek, { arm: 'up' }); c.translate(32, 0); person(c, P.phum, { arm: 'up' }); c.restore(); }
      if (k === 'deco') { [['#e8432f', -8, -4], ['#ffc43a', 0, -10], ['#19958c', 8, -4], ['#d81b6a', 5, 6], ['#3a62b0', -5, 6]].forEach(function (q) { ell(c, q[1], q[2], 5.2, 5.2, q[0]); }); ell(c, 0, -1, 4, 4, '#fff3d6'); }
    });
  }
  var ICON = { s: 1, h: 'helper' };
  function tileIcon(id) {
    if (id.slice(0, 2) === 's_') return dish(id.slice(2));
    if (id.slice(0, 2) === 'h_') return dish('helper');
    if (id.slice(0, 6) === 'basket') return dish('basket');
    if (id.slice(0, 5) === 'shoes') return dish('shoes');
    return dish({ stage: 'stage', truck: 'truck', pad: 'rocket', master: 'master', deco: 'deco' }[id]);
  }

  /* ---------- ต้นไม้และของในฉาก ---------- */
  function rice(st) { // st 0 ตอ 1 โต
    return spr('rice' + st, 30, 40, 15, 36, function (c) {
      if (!st) { for (var i = 0; i < 5; i++) line(c, [-6 + i * 3, 0, -6 + i * 3, -5], '#b98b3a', 2); return; }
      for (i = 0; i < 7; i++) { var a = (i - 3) * 0.16, x = Math.sin(a) * 26, y = -24 + Math.abs(i - 3) * 1.6; c.strokeStyle = i % 2 ? '#7aa53a' : '#9dbb45'; c.lineWidth = 2; c.beginPath(); c.moveTo((i - 3) * 1.4, 0); c.quadraticCurveTo(x * 0.4, y * 0.7, x, y); c.stroke(); ell(c, x + (i > 3 ? 2 : i < 3 ? -2 : 0), y + 2, 2.3, 5, '#f3c23d', a * 1.6); }
    });
  }
  function papaya(n) {
    return spr('papa' + n, 100, 130, 50, 122, function (c) {
      ell(c, 8, 0, 26, 8, 'rgba(90,30,20,.22)'); poly(c, [-5, 0, 6, 0, 3.5, -72, -3.5, -72], '#a98a5c'); poly(c, [1.5, 0, 6, 0, 3.5, -72, 1, -72], '#85683f');
      for (var i = 10; i < 70; i += 9) line(c, [-4, -i, 4, -i - 1], '#7d6238', 1.2);
      for (i = 0; i < 9; i++) { var a = i / 9 * 6.283, x = Math.cos(a) * 34, y = -84 + Math.sin(a) * 17 - 4; line(c, [0, -76, x * 0.6, y], '#7fae45', 2); star(c, x, y, 15, i % 2 ? '#4f9440' : '#67ad49'); }
      for (i = 0; i < n; i++) ell(c, [-7, 7, 0, -10, 10][i], [-66, -66, -60, -57, -58][i], 5.4, 8, i % 2 ? '#f08a2c' : '#7bb24a');
    });
  }
  function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (var i = 0; i < 14; i++) { var a = i / 14 * 6.283, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.62); } c.closePath(); c.fill(); }
  function bamboo(cut) {
    return spr('bam' + (cut ? 1 : 0), 120, 200, 60, 190, function (c) {
      ell(c, 8, 0, 40, 11, 'rgba(90,30,20,.22)');
      var q = [[-26, -6, 0.1], [-14, 2, -0.05], [-2, -4, 0.02], [10, 3, 0.06], [22, -3, 0.12], [-20, 6, -0.09], [16, 8, 0.03]];
      q.forEach(function (b, i) { var h = cut && i % 2 ? 26 : 140 + (i % 3) * 14; c.save(); c.translate(b[0], b[1]); c.rotate(b[2]); rr(c, -3.6, -h, 7.2, h, 3, i % 2 ? '#7fb140' : '#6a9c36'); rr(c, -3.6, -h, 2.6, h, 1.3, '#b2d66a'); c.fillStyle = '#4b7828'; for (var j = 16; j < h; j += 20) c.fillRect(-3.8, -j, 7.6, 1.8); if (h > 60) for (j = 0; j < 7; j++) ell(c, (j % 2 ? 9 : -9), -h + 6 + j * 11, 10, 3, j % 2 ? '#5b9a3a' : '#7dbb4c', j % 2 ? 0.5 : -0.5 + 3.14); c.restore(); });
    });
  }
  function palm(h) {
    return spr('palm' + h, 120, h + 60, 60, h + 52, function (c) {
      ell(c, 6, 0, 20, 6, 'rgba(90,30,20,.2)'); poly(c, [-6, 0, 6, 0, 3.6, -h, -3.6, -h], '#8a6a4a'); poly(c, [1, 0, 6, 0, 3.6, -h, 1, -h], '#6d5138');
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; c.save(); c.translate(0, -h); c.rotate(a); poly(c, [0, -3, 30, -14, 38, 0, 30, 14, 0, 3], i % 2 ? '#3f7d45' : '#57954c'); c.restore(); }
      ell(c, 0, -h, 9, 8, '#2f6338');
    });
  }
  function parasol(a, b) {
    return spr('para' + a + b, 110, 120, 50, 112, function (c) {
      rr(c, -2, -84, 4, 84, 2, '#8a5a34'); c.save(); c.translate(0, -84);
      for (var i = 0; i < 10; i++) { var t0 = i / 10 * 6.283, t1 = (i + 1) / 10 * 6.283; c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(0, -20); c.lineTo(Math.cos(t0) * 46, Math.sin(t0) * 19); c.quadraticCurveTo(Math.cos((t0 + t1) / 2) * 50, Math.sin((t0 + t1) / 2) * 22 + 3, Math.cos(t1) * 46, Math.sin(t1) * 19); c.closePath(); c.fill(); }
      c.globalAlpha = 0.16; c.fillStyle = '#3a0f1c'; c.beginPath(); c.moveTo(0, -20); c.lineTo(44, 6); c.quadraticCurveTo(26, 24, 2, 21); c.closePath(); c.fill(); c.globalAlpha = 1; ell(c, 0, -21, 3, 3, '#ffe08a'); c.restore();
    });
  }
  var BEAST = ['..xxxx....', '.xxxxxxxx.', 'xxxxxxxx.x', 'x.xxxxxx..', 'x.xx..xx..', 'x.xx..xx..'], FISH = ['...xxx...x', '.xxxxxxxxx', 'xx.xxxxxx.', '.xxxxxxxxx', '...xxx...x'];
  function motif(c, m, x, y, k, col) { c.fillStyle = col; m.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] === 'x') c.fillRect(x + i * k, y + j * k, k + 0.1, k + 0.1); }); }
  function tung(col, col2) { // ธุงผะเหวด: ผ้าทอหน้าแคบยาว คั่นซี่ไม้ไผ่ มีรูปช้าง ปลา ข้าวหลามตัด ปลายเป็นสามแฉกห้อยพู่
    return spr('tung' + col, 44, 170, 10, 162, function (c) {
      rr(c, -2, -158, 4, 158, 2, '#a8793a'); line(c, [0, -154, 26, -151], '#a8793a', 2.4); line(c, [16, -152, 16, -148], '#a8793a', 1.4); c.fillStyle = col; c.fillRect(7, -148, 18, 112);
      var i, q = [col, col2, '#fff3d6', col2]; for (i = 0; i < 5; i++) { var y = -146 + i * 22; if (i % 2 === 0) cells(c, 7, y + 2, 18, 16, q, 9); else motif(c, i === 1 ? BEAST : FISH, 9, y + 5, 1.4, col2); rr(c, 4, y - 2, 24, 2.2, 1, '#e9c26a'); }
      [0, 6, 12].forEach(function (d, i) { poly(c, [7 + d, -36, 13 + d, -36, 10 + d, -25], i % 2 ? col2 : col); line(c, [10 + d, -25, 10 + d, -18], i % 2 ? col : col2, 2); }); rr(c, 4, -38, 24, 2.2, 1, '#e9c26a');
    });
  }
  function sign(k, name, col) {
    return spr('sign' + k, 84, 92, 42, 88, function (c) {
      rr(c, -28, -40, 4, 40, 2, '#8a5a34'); rr(c, 24, -40, 4, 40, 2, '#8a5a34'); rr(c, -38, -76, 76, 42, 9, shade(col, -0.25)); rr(c, -38, -79, 76, 42, 9, col); rr(c, -34, -75, 68, 34, 6, '#fff6df');
      c.fillStyle = '#4a1528'; c.font = '500 14px Mitr, Thonburi, sans-serif'; c.textAlign = 'center'; c.fillText(name, 0, -53);
    });
  }
  function gear(k, t) { // อุปกรณ์ปรุง
    return spr('gear' + k + t, 74, 70, 37, 56, function (c) {
      if (k === 'rice') { ell(c, 0, 0, 15, 5, 'rgba(90,30,20,.22)'); rr(c, -13, -13, 26, 13, 4, '#8b4a34'); rr(c, -8, -9, 16, 7, 3, '#3a1c18'); ell(c, 0, -4, 6, 2.6, t ? '#ffb02e' : '#ff7a2f'); ell(c, 0, -17, 12, 8, '#6f7880'); ell(c, 0, -23, 9, 3, '#9aa4ab'); poly(c, [-13, -44, 13, -44, 6, -24, -6, -24], '#dca650'); c.strokeStyle = '#a87327'; c.lineWidth = 1; for (var i = -10; i < 12; i += 5) { c.beginPath(); c.moveTo(i, -44); c.lineTo(i * 0.5, -24); c.stroke(); } ell(c, 0, -44, 13, 4.4, '#fffdf2'); }
      if (k === 'somtam') { ell(c, 0, 0, 14, 5, 'rgba(90,30,20,.22)'); poly(c, [-12, -22, 12, -22, 8, 0, -8, 0], '#b5623c'); poly(c, [3, -22, 12, -22, 8, 0, 2, 0], '#8f4528'); ell(c, 0, -22, 12, 4.6, '#7a3a22'); ell(c, 0, -21.6, 9, 3, '#d8dc92'); c.save(); c.translate(t ? 3 : -2, t ? -30 : -22); c.rotate(0.2); rr(c, -3, -24, 6, 30, 3, '#d9a65c'); c.restore(); }
      if (k === 'fish' || k === 'chicken') { var w = k === 'fish' ? 24 : 30; rr(c, -w, -14, w * 2, 15, 3, '#5d6168'); rr(c, -w, -18, w * 2, 6, 3, '#83898f'); for (i = -w + 6; i < w; i += 9) ell(c, i, -14, 3.4, 1.8, (i + t) % 2 ? '#ff7a2f' : '#ffb02e'); var n = k === 'fish' ? 3 : 4; for (i = 0; i < n; i++) { c.save(); c.translate(-w + 10 + i * 14, -21); if (k === 'fish') { c.rotate(-0.35); ell(c, 0, 0, 9, 4.6, '#c9803c'); ell(c, 0, -1, 6.5, 2.2, '#efe0c6'); poly(c, [7, 0, 13, -4.6, 12.4, 4.6], '#9a5a2c'); ell(c, -6, -1, 1.1, 1.1, '#2a1519'); } else { line(c, [0, 10, 0, -14], '#e0bd68', 2.4); ell(c, 0, -1, 6, 8, '#d9742a'); ell(c, -1, -3, 3.4, 4.6, '#f4a957'); } c.restore(); } }
    });
  }
  function buffalo(fr, st) {
    return spr('buf' + fr + st, 150, 104, 66, 92, function (c) {
      var g = '#5d5560', d = '#3f3944', l = [4, 0, -4, 0][fr]; ell(c, 0, 0, 44, 10, 'rgba(70,20,20,.25)');
      if (st !== 'mud') { [[-26, l], [-16, -l], [16, l], [27, -l]].forEach(function (q) { rr(c, q[0] - 4.5 + q[1], -24, 9, 23, 4, d); }); }
      ell(c, 0, -36, 38, 21, g); ell(c, 6, -29, 30, 13, d); ell(c, -6, -44, 26, 10, '#756c78'); line(c, [-36, -40, -46, -26 + l], d, 4);
      c.save(); c.translate(38, -44 + (st === 'chase' ? 6 : 0)); c.rotate(st === 'chase' ? 0.3 : 0);
      c.strokeStyle = '#e9dfca'; c.lineWidth = 6; c.beginPath(); c.moveTo(-4, -12); c.quadraticCurveTo(-26, -14, -30, -32); c.moveTo(8, -12); c.quadraticCurveTo(26, -18, 22, -36); c.stroke();
      ell(c, 2, 0, 14, 15, g); ell(c, 7, 9, 11, 8, '#8d8391'); ell(c, 4, 9, 1.6, 2, d); ell(c, 11, 9, 1.6, 2, d); ell(c, -2, -3, 2.6, 3, '#fff'); ell(c, 9, -3, 2.6, 3, '#fff'); ell(c, -1.4, -2.6, 1.4, 1.8, '#1d1519'); ell(c, 9.6, -2.6, 1.4, 1.8, '#1d1519');
      if (st === 'chase') { line(c, [-6, -8, 0, -6], '#1d1519', 2); line(c, [13, -8, 7, -6], '#1d1519', 2); } if (st === 'mud') { c.strokeStyle = '#1d1519'; c.lineWidth = 1.6; c.beginPath(); c.arc(7, 11, 4, 0.3, 2.8); c.stroke(); }
      ell(c, -13, -6, 7, 3.6, d, -0.4); ell(c, 2, 20, 4, 4, '#ffc43a'); c.restore();
      if (st === 'mud') { ell(c, 0, -14, 46, 15, '#7a4a2c'); ell(c, -8, -20, 30, 6, '#94603a'); }
    });
  }
  function hen(fr, loot) {
    return spr('hen' + fr + loot, 60, 56, 28, 48, function (c) {
      ell(c, 0, 0, 13, 4, 'rgba(70,20,20,.25)'); var l = fr % 2 ? 3 : -3; line(c, [-3, -10, -3 + l, 0], '#f0a02a', 2.4); line(c, [3, -10, 3 - l, 0], '#f0a02a', 2.4);
      poly(c, [-10, -20, -24, -32, -20, -14], '#8a3a22'); ell(c, 0, -17, 14, 11, '#f7efe0'); ell(c, -3, -16, 8, 6, '#e0c9a4'); ell(c, 11, -29, 8, 8, '#f7efe0'); ell(c, 9, -38, 3, 3.4, '#e23b2e'); ell(c, 13, -38, 3, 3.4, '#e23b2e'); poly(c, [18, -30, 26, -27, 18, -24], '#f0a02a');
      rr(c, 5, -33, 14, 6, 3, '#2a1519'); ell(c, 9, -30, 1.8, 1.8, '#fff'); ell(c, 15, -30, 1.8, 1.8, '#fff');
    });
  }
  function takhon(i, fr) { // ผู้เล่นผีตาโขนสวมหน้ากากหวด
    return spr('tk' + i + fr, 64, 104, 32, 98, function (c) {
      var A = [['#e8432f', '#ffc43a'], ['#19958c', '#ff7ab0'], ['#3a62b0', '#ffd24a'], ['#d81b6a', '#7ed0c4'], ['#7a57b5', '#ffb02e']][i % 5], l = fr % 2 ? 2.5 : -2.5;
      ell(c, 0, 0, 15, 5, 'rgba(70,20,20,.22)'); rr(c, -8, -14 - Math.max(0, l), 6, 14, 2, '#3a2a33'); rr(c, 2, -14 - Math.max(0, -l), 6, 14, 2, '#3a2a33');
      poly(c, [-10, -40, 10, -40, 15, -8, -15, -8], A[0]); for (var j = 0; j < 6; j++) poly(c, [-14 + j * 5, -8, -9 + j * 5, -8, -11 + j * 5, -1], j % 2 ? A[1] : '#fff3d6'); for (j = 0; j < 5; j++) ell(c, -8 + j * 4, -30 + (j % 2) * 9, 2.4, 2.4, A[1]);
      line(c, [-10, -36, -20, -44 + l * 2], A[0], 6); line(c, [10, -36, 20, -44 - l * 2], A[0], 6);
      poly(c, [-17, -84, 17, -84, 9, -66, -9, -66], '#dca650'); ell(c, 0, -84, 17, 4.6, '#b9812f'); ell(c, 0, -56, 12.5, 15, '#fff3d6');
      ell(c, -5, -60, 3.4, 3.8, '#2a1519'); ell(c, 5, -60, 3.4, 3.8, '#2a1519'); ell(c, -5, -60, 1.2, 1.2, '#fff'); ell(c, 5, -60, 1.2, 1.2, '#fff'); poly(c, [-2.4, -58, 2.4, -58, 7, -45, 3, -44], A[0]);
      c.strokeStyle = A[0]; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -52, 7.5, 0.5, 2.6); c.stroke(); ell(c, -9, -52, 2, 2, A[1]); ell(c, 9, -52, 2, 2, A[1]);
    });
  }
  function truck(load, flip) {
    return spr('truck' + (load ? 1 : 0), 150, 96, 75, 84, function (c) {
      ell(c, 0, 0, 62, 12, 'rgba(70,20,20,.25)'); rr(c, -62, -40, 66, 26, 3, '#b9772e'); for (var i = 0; i < 4; i++) { c.fillStyle = '#8c5520'; c.fillRect(-60 + i * 16, -40, 2.4, 26); } rr(c, -62, -43, 66, 5, 2, '#d99a45');
      if (load) { for (i = 0; i < 5; i++) { ell(c, -52 + i * 11, -46, 8, 6, ['#e8b437', '#f08a2c', '#7fb2c4', '#d9792c', '#e8b437'][i]); } for (i = 0; i < 4; i++) ell(c, -46 + i * 11, -53, 8, 6, ['#f08a2c', '#e8b437', '#d9792c', '#7fb2c4'][i]); }
      rr(c, 6, -34, 50, 20, 4, '#2f6fc0'); rr(c, 10, -31, 42, 6, 3, '#ffc43a'); [16, 28, 40].forEach(function (x) { poly(c, [x, -20, x + 5, -25, x + 10, -20, x + 5, -15], '#fff3d6'); }); rr(c, 52, -30, 8, 14, 3, '#d9dde0');
      line(c, [8, -72, 8, -34], '#3a2a33', 3); line(c, [34, -72, 34, -34], '#3a2a33', 3); rr(c, 2, -77, 38, 7, 3, '#e8432f'); line(c, [32, -42, 26, -34], '#3a2a33', 3);
      [[-42, 11], [44, 10]].forEach(function (q) { ell(c, q[0], -10, q[1], q[1], '#2f2428'); ell(c, q[0], -10, 4.4, 4.4, '#e3d8c6'); });
    });
  }

  /* ---------- บั้งไฟลูกใหญ่ ---------- */
  var PAT = { naga: ['#0f7f6d', '#ffc43a', '#e8432f'], khaoma: ['#d8392b', '#ffffff', '#2f5fb3'], khoon: ['#f2b21c', '#fff6c9', '#2f8a4a'], rainbow: ['#e8432f', '#ffffff', '#7a57b5'], khit: ['#8f1c4e', '#ffc43a', '#19958c'], tung: ['#3a62b0', '#ffe08a', '#fff3d6'], donut: ['#ff9ac0', '#e0963c', '#fff3d6'], hen: ['#fff3d6', '#e8432f', '#ffc43a'] };
  function rocket(st, pat) { // st 1 ตัวเปล่า 2 เอ้แล้ว
    return spr('rk' + st + pat, 90, 300, 45, 290, function (c) {
      var C = PAT[pat] || PAT.naga, w = 13, t = -250, b = -150;
      line(c, [0, b, 0, 0], '#c9963a', 7); line(c, [-2, b, -2, 0], '#e9c26a', 2); for (var i = 10; i < 146; i += 22) { c.fillStyle = '#8f6526'; c.fillRect(-3.6, -i, 7.2, 2); }
      [-w - 2, w + 2].forEach(function (x) { rr(c, x - 3, b - 46, 6, 48, 2.6, '#9dbb45'); });
      rr(c, -w, t, w * 2, b - t, 3, st > 1 ? C[0] : '#d9c79a');
      if (st > 1) {
        c.save(); rr(c, -w, t, w * 2, b - t, 3); c.clip();
        if (pat === 'rainbow') ['#e8432f', '#ff8a2a', '#ffd23a', '#3fa857', '#2f6fc0', '#7a3fa8'].forEach(function (q, i) { poly(c, [-w - 2, t + i * 17 + 8, w + 2, t + i * 17 - 4, w + 2, t + i * 17 + 13, -w - 2, t + i * 17 + 25], q); });
        else if (pat === 'khaoma') { checks(c, -w, t, w * 2, 100, C[0]); c.fillStyle = 'rgba(47,95,179,.55)'; for (i = 0; i < 100; i += 16) c.fillRect(-w, t + i, w * 2, 5); }
        else if (pat === 'khoon') for (i = 0; i < 14; i++) { var x = (i % 2 ? 6 : -6), y = t + 8 + i * 7; for (var j = 0; j < 5; j++) ell(c, x + Math.cos(j * 1.256) * 3.4, y + Math.sin(j * 1.256) * 3.4, 2.4, 2.4, C[1]); ell(c, x, y, 1.6, 1.6, '#c8452f'); }
        else if (pat === 'khit') { cells(c, -w, t + 8, w * 2, 26, KHIT.pink, 13); cells(c, -w, t + 36, w * 2, 11, KHIT.teal, 7); cells(c, -w, t + 55, w * 2, 26, KHIT.plum, 13); cells(c, -w, t + 83, w * 2, 11, KHIT.teal, 7); }
        else if (pat === 'tung') for (i = 0; i < 4; i++) { rr(c, -w, t + 9 + i * 23, w * 2, 2, 1, '#e9c26a'); motif(c, i % 2 ? FISH : BEAST, -9, t + 15 + i * 23, 1.8, i % 2 ? '#fff3d6' : '#ffe08a'); }
        else if (pat === 'donut') for (i = 0; i < 8; i++) { x = i % 2 ? 6 : -6; y = t + 12 + i * 12; ell(c, x, y, 6, 5.4, '#b8701f'); ell(c, x, y - 0.8, 6, 5.2, '#e9a54a'); ell(c, x, y - 0.4, 2.2, 1.8, C[0]); }
        else if (pat === 'hen') for (i = 0; i < 6; i++) { x = i % 2 ? 4 : -5; y = t + 14 + i * 15; ell(c, x, y, 5.6, 4.6, '#c9732c'); ell(c, x + 4.6, y - 4.6, 2.9, 2.9, '#d9843a'); poly(c, [x - 4, y - 1, x - 10, y - 7, x - 8, y + 2], '#8f3f1c'); poly(c, [x + 7, y - 5, x + 10.4, y - 4, x + 7, y - 3], '#ffc43a'); ell(c, x + 4.4, y - 7.6, 2, 1.5, '#e8432f'); }
        else for (i = 0; i < 9; i++) for (j = -1; j < 2; j++) { c.strokeStyle = C[1]; c.lineWidth = 1.8; c.beginPath(); c.arc(j * 10 + (i % 2) * 5, t + 6 + i * 11, 6, 0, 3.1416); c.stroke(); }
        c.restore(); [t + 2, t + 48, b - 8].forEach(function (y) { rr(c, -w - 1.5, y, w * 2 + 3, 6, 2, '#ffc43a'); });
      } else for (i = 0; i < 5; i++) line(c, [-w, t + 12 + i * 20, w, t + 12 + i * 20], '#a8874a', 2);
      rr(c, w - 7, t, 7, b - t, 2, 'rgba(50,10,30,.2)');
      if (st > 1) { // หัวพญานาค
        c.fillStyle = pat === 'rainbow' ? '#2f6fc0' : C[0]; c.beginPath(); c.moveTo(-w, t + 1); c.bezierCurveTo(-w - 4, t - 20, 2, t - 24, 6, t - 32); c.bezierCurveTo(20, t - 30, 24, t - 16, 12, t - 13); c.bezierCurveTo(12, t - 6, w, t - 4, w, t + 1); c.closePath(); c.fill();
        poly(c, [-2, t - 20, -10, t - 42, 8, t - 31], '#ffc43a'); poly(c, [-8, t - 12, -18, t - 28, -3, t - 20], '#ffc43a'); ell(c, 10, t - 23, 2.6, 2.6, '#fff'); ell(c, 10.6, t - 23, 1.3, 1.3, '#2a1519'); line(c, [14, t - 15, 22, t - 17], '#e8432f', 2.4);
        for (i = 0; i < 4; i++) line(c, [(i - 1.5) * 7, b + 2, (i - 1.5) * 9, b + 24 + i % 2 * 8], ['#e8432f', '#ffc43a', '#19958c', '#d81b6a'][i], 3);
      } else poly(c, [-w, t, w, t, 0, t - 24], '#c2a869');
    });
  }

  return { S: S, F: F, K: K, px: px, py: py, setScale: setScale, spr: spr, put: put, poly: poly, rr: rr, ell: ell, line: line, box: box, shade: shade, man: man, guest: guest, P: P, item: item, dish: dish, tileIcon: tileIcon, THICK: THICK, rice: rice, papaya: papaya, bamboo: bamboo, palm: palm, parasol: parasol, tung: tung, sign: sign, gear: gear, buffalo: buffalo, hen: hen, takhon: takhon, truck: truck, rocket: rocket, star: star, checks: checks, person: person, khit: khit, web: web, RAIN: RAIN, dress: dress, bridal: bridal, WEAR: WEAR, KHIT: KHIT };
})();
if (typeof module !== 'undefined') module.exports = ART;
