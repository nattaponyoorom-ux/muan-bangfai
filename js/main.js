// หน้าจอ เมนู การลากนิ้ว และการเชื่อมกติกากับภาพและเสียง
(function () {
  var A = ART, K = CORE, C = CFG, T = SCENE.T, SHOW = SCENE.SHOW, FONT = SCENE.FONT;
  var cv = document.getElementById('game'), c = cv.getContext('2d'), live = document.getElementById('live'), keys = document.getElementById('keys'), box = document.getElementById('name');
  var W, H, D, u, V = {}, scene = 'home', sT = 0, t = 0, last = 0, B = [], press = null, s = null, demo = null;
  var lead = 'fai', best = 0, soundOn = true, pat = 'naga', stick = null, kb = {}, banner = null, paused = false, chooser = 0, res = null, moved = 0, toast = null;
  var room = null, code = '', joinErr = '', bell = null;
  var INK = '#4a1528', CREAM = '#fff6df', PINK = '#d81b6a', GOLD = '#ffc43a', TEAL = '#17857f';
  var sv = {}; try { sv = JSON.parse(localStorage.getItem('muanbangfai') || '{}') || {}; } catch (e) { } best = +sv.best || 0; soundOn = sv.sound !== false; var snowOn = sv.snow !== false; SCENE.setSnow(snowOn); WHO.load(sv); lead = WHO.lead(sv.lead).id;
  // ตราสะสมกับของแต่งตัว: ข้อมูลเก่าหรือเสียก็เริ่มจากค่าว่าง
  var got = {}, count = {}, wear = '', bestPts = Math.max(0, +sv.pts || 0), couple = ['ton', 'non'], fresh = [], later = [], pop = null, flash = 0;
  C.badges.forEach(function (b) { if (sv.badges && sv.badges[b.id]) got[b.id] = 1; if (b.all) count[b.k] = Math.max(0, Math.min(9999, Math.floor(sv.count && +sv.count[b.k]) || 0)); });
  function hasWear(w) { return C.badges.some(function (b) { return b.wear === w && got[b.id]; }); } function hasPat(q) { return !q.badge || !!got[q.badge]; }
  if (hasWear(sv.wear)) wear = sv.wear; C.patterns.forEach(function (q) { if (q.id === sv.pat && hasPat(q)) pat = q.id; });
  function person(id) { if (NAMES[id] && Object.prototype.hasOwnProperty.call(NAMES, id)) return { k: id, n: WHO.name(id) }; var m = WHO.mine.filter(function (m) { return m.id === id; })[0]; return m ? { k: WHO.key(m.look), n: m.name || 'ไม่มีชื่อ' } : null; }
  function okPair(a, b) { return a !== b && !!person(a) && !!person(b) && (NOTWITH[a] || []).indexOf(b) < 0 && (NOTWITH[b] || []).indexOf(a) < 0; }
  if (Array.isArray(sv.couple) && okPair(String(sv.couple[0]), String(sv.couple[1]))) couple = [String(sv.couple[0]), String(sv.couple[1])];
  function skin(l, w) { return l.map(function (k) { return A.dress(k, w == null ? wear : w); }); }
  var saveOk = true; function save() { var d = WHO.dump(); d.lead = lead; d.best = best; d.sound = soundOn; d.snow = snowOn; d.badges = got; d.count = count; d.wear = wear; d.pts = bestPts; d.couple = couple; d.pat = pat; try { localStorage.setItem('muanbangfai', JSON.stringify(d)); saveOk = true; } catch (e) { saveOk = false; } }
  function folk() { SCENE.setFolk(WHO.mine.filter(function (m) { return m.id !== lead; })); } folk();
  var calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { } SCENE.setCalm(calm);

  function fit() {
    if (typing()) return; W = self.innerWidth || 390; H = self.innerHeight || 700; D = Math.min(2.5, self.devicePixelRatio || 1); if (W < 50 || H < 50) return;
    u = Math.max(0.6, Math.min(W / 390, H / 640, 1.55)); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    V = { VW: W / u, VH: H / u, sc: Math.round(u * D * 20) / 20 }; A.setScale(V.sc);
  }
  function tm(x) { x = Math.max(0, x); var m = Math.floor(x / 60), q = Math.floor(x % 60); return m + ':' + (q < 10 ? '0' : '') + q; }
  function go(n) { scene = n; sT = 0; B = []; press = null; stick = null; box.blur(); box.style.display = 'none'; }

  /* ---------- ปุ่ม ---------- */
  function btn(id, label, x, y, w, h, o, fn) {
    o = o || {}; var on = press && press.id === id, col = o.col || PINK, d = on ? 3 : 0; if (o.off) col = '#a58f86';
    A.rr(c, x, y + 5, w, h, 17, A.shade(col, -0.4)); A.rr(c, x, y + d, w, h, 17, col); A.rr(c, x + 5, y + d + 4, w - 10, h * 0.36, 12, 'rgba(255,255,255,.13)');
    if (label) T(c, label, x + w / 2, y + d + h / 2 + (o.size || 21) * 0.36, o.size || 21, o.ink || '#fff', 'center');
    if (o.draw) o.draw(x + w / 2, y + d + h / 2);
    if (document.activeElement && document.activeElement.id === 'k_' + id) { A.rr(c, x - 4, y - 4, w + 8, h + 13, 20); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
    B.push({ id: id, x: x, y: y, w: w, h: h + 6, fn: fn, label: o.say || label });
  }
  var sig = '';
  function syncKeys() { // ปุ่มจริงซ่อนอยู่ใต้ภาพ สำหรับแป้นพิมพ์และโปรแกรมอ่านหน้าจอ
    var n = B.map(function (b) { return b.id + '|' + b.label + '|' + Math.round(b.x) + ',' + Math.round(b.y); }).join(';'); if (n === sig) return; sig = n;
    var f = document.activeElement && document.activeElement.id; keys.textContent = '';
    B.forEach(function (b) { var e = document.createElement('button'); e.id = 'k_' + b.id; e.textContent = b.label; e.style.left = b.x * u + 'px'; e.style.top = b.y * u + 'px'; e.style.width = b.w * u + 'px'; e.style.height = b.h * u + 'px'; e.onclick = function () { SOUND.start(); fire(b.id); }; keys.appendChild(e); if (e.id === f) e.focus(); });
  }
  function fire(id) { for (var i = 0; i < B.length; i++) if (B[i].id === id) { SOUND.play('tap'); B[i].fn(); return; } }
  function tell(x) { if (live.textContent !== x) live.textContent = x; }
  function panel(x, y, w, h, col) { A.rr(c, x, y + 6, w, h, 22, 'rgba(74,21,40,.35)'); A.rr(c, x, y, w, h, 22, col || CREAM); c.save(); A.rr(c, x, y, w, h, 22); c.clip(); A.put(c, A.khit(w, 9, 'pink', 7), x, y); c.fillStyle = GOLD; c.fillRect(x, y + 9, w, 1.6); c.restore(); }
  function dim(a) { c.fillStyle = 'rgba(60,14,38,' + a + ')'; c.fillRect(0, 0, V.VW, V.VH); }
  function soundBtn(x, y) {
    btn('sound', '', x, y, 44, 40, { col: '#6b2a4c', say: soundOn ? 'ปิดเสียง' : 'เปิดเสียง', draw: function (X, Y) { A.poly(c, [X - 11, Y - 4, X - 6, Y - 4, X + 1, Y - 10, X + 1, Y + 10, X - 6, Y + 4, X - 11, Y + 4], '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); if (soundOn) { c.arc(X + 2, Y, 7, -0.9, 0.9); c.moveTo(X + 2 + 12 * Math.cos(-0.9), Y + 12 * Math.sin(-0.9)); c.arc(X + 2, Y, 12, -0.9, 0.9); } else { c.moveTo(X + 5, Y - 5); c.lineTo(X + 14, Y + 5); c.moveTo(X + 14, Y - 5); c.lineTo(X + 5, Y + 5); } c.stroke(); } }, function () { soundOn = !soundOn; SOUND.set(soundOn); save(); });
  }

  /* ---------- หน้าแรก ---------- */
  function makeDemo() { SCENE.reset(); demo = K.create({ seed: 77 }); ['somtam', 'fish', 'chicken'].forEach(function (k) { demo.stalls[k].open = true; }); ['rice', 'somtam', 'fish', 'chicken'].forEach(function (k, i) { demo.stalls[k].raw = 16 + i * 9; }); demo.own.stage = 1; demo.p.x = 20; demo.t = 90; demo.next = {}; for (var i = 0; i < 500; i++) { K.step(demo, 1 / 30, 0, 0); demo.p.x = 20; } demo.fx.length = 0; }
  function home(dt) {
    if (!demo) makeDemo(); K.KINDS.forEach(function (k) { if (demo.stalls[k].raw < 8) demo.stalls[k].raw = 30; demo.stalls[k].cash = Math.min(demo.stalls[k].cash, 300); }); K.step(demo, dt, 0, 0); demo.p.x = 20; demo.fx.length = 0;
    SCENE.draw(c, demo, t, dt, V, { menu: 1, noPlayer: 1, noGoal: 1, pat: pat, mid: 0.5, focus: { x: 1.3 + Math.sin(t * 0.12) * (calm ? 0 : 1.6), y: -2.4 }, snap: sT < 0.1 });
    var X = V.VW / 2, Y = V.VH, w = Math.min(340, V.VW - 32), g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, 'rgba(143,28,78,.92)'); g.addColorStop(1, 'rgba(143,28,78,0)'); c.fillStyle = g; c.fillRect(0, 0, V.VW, 190);
    A.put(c, A.khit(V.VW, 10, 'pink', 7), 0, 0); [0, 1].forEach(function (i) { var x = i ? V.VW - 26 : 26; c.save(); c.translate(x, 10); c.rotate(calm ? 0 : Math.sin(t * 1.4 + i) * 0.08); A.line(c, [0, 0, 0, 112], '#fff3d6', 1.4); A.put(c, A.web(18, i ? 'teal' : 'rain', i), 0, 130); c.restore(); });
    T(c, 'ม่วนบั้งไฟ', X - 6, 91, 55, '#5a0f33', 'center', SHOW); T(c, 'ม่วนบั้งไฟ', X - 8, 87, 55, '#fff3c9', 'center', SHOW);
    T(c, 'เปิดร้าน หาเงิน จุดบั้งไฟให้ไวที่สุด', X, 122, 16, '#fff', 'center');
    var h = 346, y0 = Y - h - 12; panel(X - w / 2, y0, w, h);
    var all = WHO.leads(), me = WHO.lead(lead), at = all.map(function (q) { return q.id; }).indexOf(me.id), cy = y0 + 92; A.ell(c, X - w / 2 + 88, cy + 4, 42, 12, 'rgba(143,28,78,.18)');
    duo(skin(me.who), X - w / 2 + 88, cy + 2, me.who.length > 1 ? 1.1 : 1.28, Math.floor(t * 5) % 4);
    fitT(WHO.title(me), X - w / 2 + 146, y0 + 40, 22, INK, w - 188); fitT(me.role, X - w / 2 + 146, y0 + 61, 15, PINK, w - 158); wrap(me.intro, X - w / 2 + 146, y0 + 82, w - 160, 14, '#6b3a4a', 18);
    function ch(d) { lead = all[(at + d + all.length) % all.length].id; save(); folk(); var q = WHO.lead(lead); tell(WHO.title(q) + ' ' + q.role + ' ' + q.intro); }
    btn('prev', '‹', X - w / 2 + 6, y0 + 42, 34, 48, { col: GOLD, ink: INK, size: 28, say: 'ตัวละครก่อนหน้า' }, function () { ch(-1); }); btn('next', '›', X + w / 2 - 40, y0 + 8, 34, 34, { col: GOLD, ink: INK, size: 26, say: 'ตัวละครถัดไป' }, function () { ch(1); });
    T(c, (at + 1) + '/' + all.length, X - w / 2 + 88, y0 + 124, 14, '#8a5a5a', 'center');
    btn('solo', 'เล่นคนเดียว', X - w / 2 + 16, y0 + 138, w - 32, 56, { size: 24 }, function () { begin(Math.floor(Math.random() * 1e9), false); });
    btn('online', 'เล่นออนไลน์กับเพื่อน', X - w / 2 + 16, y0 + 206, w - 32, 48, { col: TEAL, size: 19 }, function () { joinErr = ''; go('online'); });
    var hw = (w - 42) / 2, n = Object.keys(got).length; btn('cast', 'ตัวละคร', X - w / 2 + 16, y0 + 266, hw, 46, { col: '#7a4a9c', size: 17 }, function () { page = 0; go('cast'); });
    btn('badges', n ? 'ตราสะสม ' + n + '/' + C.badges.length : 'ตราสะสม', X + 5, y0 + 266, hw, 46, { col: '#b8741a', size: 17 }, function () { go('badges'); });
    fitT(best ? 'เวลาดีที่สุด ' + tm(best) + (bestPts ? '   แต้มสูงสุด ' + bestPts.toLocaleString('en-US') : '') : 'รอบหนึ่งราว 6 ถึง 10 นาที', X, y0 + 334, 14, '#8a5a5a', w - 20, 'center');
    soundBtn(V.VW - 54, 16);
  }
  function wrap(str, x, y, w, size, col, lh) { // ตัดคำไทยด้วย Intl.Segmenter ถ้ามี
    c.font = '500 ' + size + 'px ' + FONT; var words; try { words = Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(str), function (q) { return q.segment; }); } catch (e) { words = str.split(/( )/); }
    var l = ''; words.forEach(function (q) { if (c.measureText(l + q).width > w && l) { T(c, l.trim(), x, y, size, col); y += lh; l = q.trim() ? q : ''; } else l += q; }); T(c, l.trim(), x, y, size, col); return y;
  }

  /* ---------- เล่น ---------- */
  function begin(seed, online) {
    var me = WHO.lead(lead); s = K.create({ seed: seed, online: online, who: me.who, lead: me.id }); folk(); SCENE.reset(); SCENE.cam.x = A.px(s.p.x, s.p.y); SCENE.cam.y = A.py(s.p.y); res = null; paused = false; banner = null; moved = 0; chooser = 0; s.pat = pat; s.skin = skin(me.who); fresh = []; later = []; pop = null; friends = false; tips = {}; gk = ''; gT = 0; bell = { have: 0, next: C.online.bellStart, lastTo: null }; go('play'); SOUND.start(); SOUND.music(true); tell('เริ่มเกม ลากนิ้วเพื่อเดินไปเก็บรวงข้าว');
  }
  var friends = false, tips = {}, gk = '', gT = 0;
  function earn(why) { // นับงานเล็กๆ ไปหาตรา
    if (count[why] != null && why !== 'fin') { count[why]++; save(); } badgeCheck();
  }
  function badgeVal(b) { var one = { dodge: function () { return s && s.tally.dodge ? s.tally.dodge.n : 0; }, top: function () { return s ? s.top : 0; }, best: function () { return s ? s.best : 0; } }; return b.one ? one[b.k]() : count[b.k] || 0; }
  function badgeCheck() {
    C.badges.forEach(function (b) { if (got[b.id] || badgeVal(b) < (b.one || b.all)) return; got[b.id] = 1; fresh.push(b); save(); later.push(['ได้ตรา' + b.name, 'ปลดล็อก' + b.gift, '#b8741a', 2.6, 'badge']); });
  }
  function shout(a, b, col, d) { banner = { a: a, b: b || '', col: col || PINK, t: d || 2.4 }; tell(a + ' ' + (b || '')); }
  var SND = { pick: 'pick', drop: 'drop', cash: 'cash', pay: 'pay', sell: 'sell', buy: 'buy', hit: 'hit', slip: 'splat', mud: 'splat', buffaloMud: 'splat', caught: 'cluck', thief: 'cluck', boom: 'boom', stray: 'whistle', spicy: 'spicy', buffalo: 'moo', bamboo: 'drop', bambooDone: 'buy', tip: 'cheer', parade: 'cheer', shared: 'sell', noShare: 'cluck', fixed: 'sell' };
  function handle(e) {
    if (e.k === 'score') { pop = { s: '+' + e.n + '  ' + C.points[e.why].name, t: 1.9 }; flash = 1; SOUND.play('score'); earn(e.why); return; }
    if (e.k === 'pride') { shout('ขบวนสายรุ้งมาแล้ว!', 'เดินไปด้วยกัน ได้แต้มม่วน', '#7a3fa8', 2.8); SOUND.play('cheer'); } if (e.k === 'joined') SOUND.play('cheer');
    SCENE.onFx(s, e); if (SND[e.k]) SOUND.play(SND[e.k], s.p.stack.length);
    if (e.k === 'buffalo') shout(e.from ? e.from + 'ส่งควายมา!' : 'ควายมา!', 'วิ่งหนี หรือล่อลงบ่อโคลน', '#c8322b');
    if (e.k === 'thief') shout('ไก่จอมขโมย!', 'วิ่งไปจับก่อนมันคาบของหนี', '#c8322b'); if (e.k === 'stray') shout('บั้งไฟหลงทาง!', 'หลบเด้อ', '#c8322b', 2);
    if (e.k === 'tip') shout('คนตื่นเต้นกันใหญ่', 'จ่ายเพิ่ม 1.5 เท่า 10 วินาที', TEAL); if (e.k === 'parade') shout('ขบวนผีตาโขนมาแล้ว', 'เหมาซื้อ 15 ชุดที่ร้าน' + C.items[e.it].name, '#6a3fa0', 3);
    if (e.k === 'hoarder') shout('บ่แบ่งเด้อ!', WHO.name('huang') + 'เดินมาแล้ว วิ่งไปขอแบ่งเลย', '#b8741a', 2.2); if (e.k === 'shared') shout('ยอมแบ่งให้หนึ่งชิ้น', 'วิ่งไวขึ้น ' + C.events.hoarder.last + ' วินาที', TEAL, 1.8);
    if (e.k === 'muddle') shout('ป้ายร้านสลับกัน!', 'ไปสะกิด' + WHO.name('jod') + 'ที', '#6a3fa0', 2.4);
    if (e.k === 'bambooDone') shout('ไม้ไผ่ครบแล้ว!', 'ไปจ้างช่างบั้งไฟ', TEAL); if (e.k === 'stolen') shout('ไก่หนีไปได้', 'เสียของไป ' + e.n + ' ชิ้น', '#8a5a5a', 1.8);
    if (e.k === 'buy') {
      var q = { s_somtam: ['เปิดร้านส้มตำแล้ว!', WHO.name('joi') + 'รออยู่ ไปเก็บมะละกอเลย'], s_fish: ['เปิดร้านปลาเผาแล้ว!', 'ร้านของ' + WHO.pair('duean', 'dao')], s_chicken: ['เปิดร้านไก่ย่างแล้ว!', s.lead === 'pair1' ? WHO.pair('thong', 'kham') + 'มาช่วยเฝ้าร้าน' : 'ร้านของ' + WHO.pair('ton', 'non')], stage: [WHO.name('ploy') + 'ขึ้นเวทีแล้ว!', 'ลูกค้ามาไวขึ้นและสั่งเพิ่ม'], truck: ['ได้รถอีแต๋นแล้ว!', 'ช่วยขนของเข้าร้านเอง'], pad: ['เปิดลานบั้งไฟแล้ว!', 'ตัดไม้ไผ่มาให้ครบ 30 ลำ'], master: [WHO.pair('ek', 'phum') + 'มาแล้ว!', 'คู่รักช่างบั้งไฟมือหนึ่งของงาน'] }[e.id];
      if (q) shout(q[0], q[1], PINK, 2.8); else if (e.id === 'deco') { chooser = s.online ? 8 : 999; } else shout('ได้' + K.TILE[e.id].name + 'แล้ว', '', TEAL, 1.5);
    }
    if (e.k === 'launch') finish();
  }
  function finish() { count.fin++; if (s.t <= C.stars[0]) count.star3++; badgeCheck(); save(); res = { t: s.t, time: raceT(), won: true, top: false }; if (!s.online) { res.top = !best || s.t < best; res.topPts = s.pts > bestPts; if (res.top) best = s.t; if (res.topPts) bestPts = s.pts; save(); } if (room) room.launch(raceT()); go('launch'); SOUND.music(false); SOUND.play('rocket'); tell('บั้งไฟขึ้นแล้ว ใช้เวลา ' + tm(res.time)); }
  function raceT() { return room && room.t0 ? Math.max(0, (Date.now() - room.t0) / 1000) : s.t; }
  function input() {
    var x = 0, y = 0; if (kb.ArrowLeft || kb.a) x--; if (kb.ArrowRight || kb.d) x++; if (kb.ArrowUp || kb.w) y--; if (kb.ArrowDown || kb.s) y++;
    if (stick) { var dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy); if (d > 7) { x = dx / Math.max(d, 1); y = dy / Math.max(d, 1); var m = Math.min(1, d / 34); x *= m; y *= m; } }
    var sy = y / A.F, sx = x + A.K * sy, n = Math.hypot(sx, sy), v = Math.min(1, Math.hypot(x, y)); return n ? [sx / n * v, sy / n * v] : [0, 0]; // ทิศบนจอเป็นทิศบนลาน
  }
  var HINT = { pick: function (g) { return 'เก็บ' + C.items[g.k].raw; }, give: function (g) { return 'เอาไปส่งที่ร้าน' + C.items[g.k].name; }, cash: function () { return 'เดินไปเก็บเงิน'; }, pay: function (g) { return 'ไปยืนบนแผ่น' + K.TILE[g.id].name; }, build: function () { return 'เอาไม้ไผ่ไปส่งที่ลานบั้งไฟ'; }, launch: function () { return 'ยืนในวงเพื่อจุดบั้งไฟ'; } };
  function play(dt) {
    var stop = paused || (chooser > 0 && !s.online) || (room && (room.over || room.count > 0)); if (room) race(dt); if (chooser > 0 && chooser < 99) { chooser -= dt; if (chooser <= 0) chooser = 0; }
    if (!stop) { var v = input(); if (v[0] || v[1]) moved += dt; K.step(s, dt, v[0], v[1]); K.goal(s); if (s.top >= 40 || s.best >= 500) badgeCheck(); var ev = s.fx.splice(0); for (var i = 0; i < ev.length; i++) { handle(ev[i]); if (scene !== 'play') return; } }
    SCENE.draw(c, s, t, stop ? 0 : dt, V, {}); hud(dt);
    if (stick && !stop) { c.globalAlpha = 0.55; A.ell(c, stick.ox, stick.oy, 46, 46, 'rgba(255,255,255,.4)'); var dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy), m = d > 38 ? 38 / d : 1; A.ell(c, stick.ox + dx * m, stick.oy + dy * m, 21, 21, '#fff'); c.globalAlpha = 1; }
    if (room && room.count > 0) { dim(0.35); T(c, String(room.count), V.VW / 2, V.VH / 2 + 40, 130, '#fff', 'center', SHOW, '#8f1c4e', 14); }
    else if (moved < 0.6 && !paused) { var X = V.VW / 2, Y = V.VH * 0.8, q = Math.sin(t * 2.4) * 46; A.rr(c, X - 120, Y + 32, 240, 40, 20, 'rgba(74,21,40,.82)'); T(c, 'ลากนิ้วเพื่อเดิน', X, Y + 59, 19, '#fff', 'center'); A.rr(c, X - 62, Y - 6, 124, 12, 6, 'rgba(255,255,255,.5)'); A.ell(c, X + q, Y, 19, 19, '#fff'); A.ell(c, X + q, Y, 12, 12, PINK); }
    if (chooser > 0) choose(); else if (paused) pauseView();
  }
  function hud(dt) { // โชว์แค่เงิน แต้ม เวลา ที่เหลือเก็บไว้ในปุ่มเมนู
    var X = V.VW / 2, p = s.p, w = Math.min(V.VW - 16, 420), x0 = X - w / 2; flash = Math.max(0, flash - dt * 2.5);
    A.rr(c, x0, 12, w, 50, 15, 'rgba(50,8,28,.3)'); A.rr(c, x0, 8, w, 50, 15, '#7c1843'); c.save(); A.rr(c, x0, 8, w, 50, 15); c.clip(); A.put(c, A.khit(w, 9, 'pink', 7), x0, 49); c.fillStyle = GOLD; c.fillRect(x0, 47.6, w, 1.4); c.restore();
    A.put(c, A.item('cash'), x0 + 24, 36, 0.92); fitT(p.money.toLocaleString('en-US'), x0 + 42, 36, 20, '#fff', 72);
    var n = s.pts.toLocaleString('en-US'), z = 1 + flash * 0.25; c.save(); c.translate(X - 20, 29); c.scale(z, z); c.font = '500 20px ' + FONT; var nw = c.measureText(n).width; A.put(c, A.web(10, 'teal'), -nw / 2 - 14, -1, 1); T(c, n, 4, 7, 20, '#ffe08a', 'center'); T(c, 'แต้ม', nw / 2 + 9, 6, 14, '#f3cfe0'); c.restore();
    clock(x0 + w - 116, 28); T(c, tm(room ? raceT() : s.t), x0 + w - 103, 36, 19, '#fff');
    btn('pause', '', x0 + w - 48, 12, 40, 30, { col: '#a8305f', say: 'เมนู', draw: function (a, b) { [-6, 0, 6].forEach(function (d) { A.rr(c, a - 9, b + d - 1.5, 18, 3, 1.5, '#fff'); }); } }, function () { paused = true; stick = null; });
    var y = 68; if (room) y = track(x0, w, y, dt);
    var g = s.goal, k = g ? g.type + (g.k || g.id || '') : ''; if (k !== gk) { gk = k; gT = 0; tips[k] = (tips[k] || 0) + 1; } gT += dt; if (!banner && later.length) { var q = later.shift(); shout(q[0], q[1], q[2], q[3]); SOUND.play(q[4]); }
    var py = y; if (g && !banner && !paused && (s.t < 75 || gT < 4 && tips[k] < 2 || gT > 14)) { var h = HINT[g.type](g); if (s.scare > 0) h = 'รอคนลุกขึ้นก่อน'; c.font = '500 16px ' + FONT; var hw = c.measureText(h).width + 30; A.rr(c, X - hw / 2, y, hw, 30, 15, 'rgba(255,246,223,.94)'); T(c, h, X, y + 21, 16, INK, 'center'); py = y + 36; }
    if (banner) { banner.t -= dt; var a = Math.min(1, banner.t * 4); c.globalAlpha = Math.max(0, a); var bw = Math.min(330, V.VW - 30), bh = banner.b ? 66 : 46; A.rr(c, X - bw / 2, y, bw, bh, 18, banner.col); fitT(banner.a, X, y + 30, 23, '#fff', bw - 24, 'center', SHOW); if (banner.b) fitT(banner.b, X, y + 53, 15, '#fff', bw - 20, 'center'); c.globalAlpha = 1; py = y + bh + 6; if (banner.t <= 0) banner = null; }
    if (pop) { pop.t -= dt; c.globalAlpha = Math.max(0, Math.min(1, pop.t * 3)); c.font = '500 15px ' + FONT; var pw = c.measureText(pop.s).width + 26, up = Math.max(0, pop.t - 1.7) * 40; A.rr(c, X - pw / 2, py + up, pw, 27, 13.5, GOLD); T(c, pop.s, X, py + up + 19, 15, INK, 'center'); c.globalAlpha = 1; py += 31; if (pop.t <= 0) pop = null; }
    if (s.tip > 0 && !banner) T(c, 'ลูกค้าจ่าย 1.5 เท่า ' + Math.ceil(s.tip) + ' วิ', X, py + 18, 15, '#fff3a8', 'center', FONT, '#6b1a30', 4);
  }
  function clock(x, y) { A.ell(c, x, y, 8.5, 8.5, '#fff'); A.ell(c, x, y, 6.4, 6.4, '#7c1843'); A.line(c, [x, y - 4, x, y, x + 3, y + 1.6], '#fff', 1.8); }
  function bar(x, y, w) { var pr = K.progress(s); A.rr(c, x, y, w, 15, 7.5, 'rgba(74,21,40,.75)'); A.rr(c, x + 2.5, y + 2.5, Math.max(10, (w - 5) * pr), 10, 5, GOLD); c.save(); c.translate(x + w - 8, y + 6); A.put(c, A.dish('rocket'), 0, 0, 0.95); c.restore(); face(s.skin[0], x + 10 + (w - 34) * pr, y + 7, CREAM); }
  function face(k, x, y, col) { c.save(); c.beginPath(); c.arc(x, y, 13, 0, 6.3); c.fillStyle = col; c.fill(); c.clip(); A.put(c, A.man(k, { fr: 1, arm: 'down' }), x, y + 27, 0.6); c.restore(); }
  function choose() {
    var L = C.patterns.filter(hasPat), rows = Math.ceil(L.length / 4), ch = rows > 1 ? 150 : 206, X = V.VW / 2, w = Math.min(350, V.VW - 24), h = 104 + rows * (ch + 8), y = V.VH / 2 - h / 2; dim(0.45); panel(X - w / 2, y, w, h); T(c, 'เลือกลายบั้งไฟ', X, y + 44, 28, INK, 'center', SHOW);
    L.forEach(function (q, i) { var bw = (w - 50) / 4, x = X - w / 2 + 10 + (i % 4) * (bw + 10), yy = y + 60 + Math.floor(i / 4) * (ch + 8); btn('pat' + i, '', x, yy, bw, ch, { col: q.id === pat ? '#ffd97a' : '#ffe9bd', say: q.name, draw: function (a, b) { c.save(); c.beginPath(); c.rect(x + 3, yy + 4, bw - 6, ch - 34); c.clip(); A.put(c, A.rocket(2, q.id), a, yy + (rows > 1 ? 232 : 294), rows > 1 ? 0.76 : 0.94); c.restore(); } }, function () { pat = s.pat = q.id; save(); chooser = 0; shout('ทุกอย่างพร้อมแล้ว!', 'ไปยืนในวงเพื่อจุดบั้งไฟ', PINK, 3); }); fitT(q.name.replace('ลาย', ''), x + bw / 2, yy + ch - 10, 14, INK, bw - 6, 'center'); });
    T(c, s.online ? 'เหลือเวลาเลือก ' + Math.ceil(chooser) + ' วินาที' : 'ทุกลายขึ้นสูงเท่ากัน', X, y + h - 16, 15, '#8a5a5a', 'center');
  }
  function pauseView() {
    var X = V.VW / 2, w = Math.min(310, V.VW - 30), h = 392, y = V.VH / 2 - h / 2, x = X - w / 2 + 20, W = w - 40, g = s.goal; dim(0.5); panel(X - w / 2, y, w, h); T(c, 'พักก่อน', X, y + 54, 34, INK, 'center', SHOW); if (room) T(c, 'เวลาแข่งยังเดินอยู่', X, y + 75, 14, '#c8322b', 'center');
    bar(x, y + 92, W); fitT('มาแล้ว ' + Math.floor(K.progress(s) * 100) + '%', X, y + 132, 15, '#8a5a5a', W, 'center'); if (g) fitT('ต่อไป ' + HINT[g.type](g), X, y + 153, 16, INK, W, 'center');
    btn('resume', 'เล่นต่อ', x, y + 168, W, 58, { size: 24 }, function () { paused = false; SOUND.start(); });
    btn('sound', soundOn ? 'เสียงเปิดอยู่' : 'เสียงปิดอยู่', x, y + 242, W / 2 - 5, 48, { col: '#6b2a4c', size: 15, say: soundOn ? 'ปิดเสียง' : 'เปิดเสียง' }, function () { soundOn = !soundOn; SOUND.set(soundOn); save(); });
    btn('snow', snowOn ? 'หิมะตกอยู่' : 'หิมะหยุดแล้ว', x + W / 2 + 5, y + 242, W / 2 - 5, 48, { col: '#3f7fb5', size: 15, say: snowOn ? 'ปิดหิมะ' : 'เปิดหิมะ' }, function () { snowOn = !snowOn; SCENE.setSnow(snowOn); save(); });
    btn('quit', room ? 'ออกจากห้อง' : 'กลับหน้าแรก', x, y + 308, W, 46, { col: '#8a5a5a', size: 18 }, function () { leave(); }); T(c, 'แตะปุ่มเสียงหรือหิมะเพื่อเปิดปิด', X, y + 380, 14, '#8a5a5a', 'center');
  }
  function leave() { if (room) room.leave(); room = null; mark(''); awake(false); s = null; SOUND.music(false); go('home'); }

  /* ---------- จุดบั้งไฟ ---------- */
  function launch(dt) {
    var X = V.VW / 2, Hh = V.VH, z = sT, i; var stop = [[0, '#ffb36b', '#ffe3a8'], [0.9, '#ffb9c2', '#ffe9d2'], [2, '#7fb4ee', '#dcecfb'], [3.2, '#2b4fa8', '#7fb5ea'], [4.6, '#1d1a5e', '#5a3fa0']], a = stop[0], b = stop[4]; for (i = 0; i < 4; i++) if (z >= stop[i][0]) { a = stop[i]; b = stop[i + 1]; }
    var f = Math.min(1, (z - a[0]) / (b[0] - a[0])), g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, mix(a[1], b[1], f)); g.addColorStop(1, mix(a[2], b[2], f)); c.fillStyle = g; c.fillRect(0, 0, V.VW, Hh);
    if (z > 3) { c.globalAlpha = Math.min(1, (z - 3) / 1.4); for (i = 0; i < 60; i++) A.ell(c, (i * 97.3) % V.VW, ((i * 53.7) + z * 30) % Hh, 1 + i % 3 * 0.6, 1 + i % 3 * 0.6, '#fff6c9'); c.globalAlpha = 1; }
    for (i = 0; i < 16; i++) { var sp = 260 + (i % 4) * 130, y = ((i * 149) % (Hh + 300)) - 260 + (z * sp) % (Hh + 300); y = ((y + 200) % (Hh + 300)) - 150; if (z < 4.4 || i % 3 === 0) cloud((i * 131) % (V.VW + 120) - 60, y, 0.7 + (i % 4) * 0.28, 0.5 + (i % 3) * 0.16); }
    if (z < 1.4) { var gy = Hh + z * z * 700; c.fillStyle = '#d5834c'; c.fillRect(0, gy - 90, V.VW, 900); for (i = 0; i < 12; i++) A.put(c, A.man(['sa', 'joi', 'duean', 'dao', 'ton', 'non', 'ploy', 'boon', 'ek', 'phum', 'thong', 'kham'][i], { fr: Math.floor(t * 6 + i) % 4, arm: 'up' }), 20 + i * (V.VW - 40) / 11, gy - 50 + (i % 2) * 30 - Math.abs(Math.sin(t * 7 + i)) * 10, 0.95); }
    if (z > 4.2) palace(X, Hh * 0.27 - Math.max(0, 5.4 - z) * 260);
    var ry = Hh * 0.9 - Math.min(1, z / 1.1) * Hh * 0.1, wob = calm ? 0 : Math.sin(t * 9) * 3; if (z > 5) ry -= (z - 5) * (z - 5) * 160;
    for (i = 0; i < 16; i++) { var q = (t * 2.6 + i / 16) % 1; A.ell(c, X + wob + Math.sin(i * 7 + t * 9) * 16 * q, ry - 118 + q * 210, 9 + q * 26, 9 + q * 24, i % 3 ? 'rgba(255,246,223,' + (0.55 * (1 - q)) + ')' : 'rgba(255,170,46,' + (0.9 * (1 - q)) + ')'); }
    A.put(c, A.rocket(2, s.pat), X + wob, ry, 1); A.poly(c, [X - 11 + wob, ry - 148, X + 11 + wob, ry - 148, X + wob, ry - 90 - Math.random() * 26], '#ffd23a'); A.poly(c, [X - 6 + wob, ry - 148, X + 6 + wob, ry - 148, X + wob, ry - 116 - Math.random() * 14], '#fff');
    if (z < 2.6) T(c, 'ไปโลด!', X, 130, 58, '#fff', 'center', SHOW, '#8f1c4e', 10); else if (z > 4.6) { T(c, 'ถึงพญาแถนแล้ว', X, 74, 32, '#fff3c9', 'center', SHOW, '#3a1550', 7); }
    if (z > 6.2) { go('couple'); SOUND.play('cheer'); SOUND.music(true, true); }
  }
  function mix(a, b, f) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = [16, 8, 0].map(function (q) { return Math.round((x >> q & 255) + ((y >> q & 255) - (x >> q & 255)) * f); }); return 'rgb(' + o + ')'; }
  function cloud(x, y, k, a) { c.globalAlpha = a; [[-34, 6, 20], [-12, -4, 26], [16, -2, 24], [38, 7, 17]].forEach(function (q) { A.ell(c, x + q[0] * k, y + q[1] * k, q[2] * k, q[2] * k * 0.72, '#fff'); }); A.rr(c, x - 52 * k, y + 6 * k, 104 * k, 15 * k, 7 * k, '#fff'); c.globalAlpha = 1; }
  function palace(x, y) { [[-62, 0.62], [62, 0.62], [0, 1]].forEach(function (q) { var k = q[1], X = x + q[0], Y = y + 30; A.rr(c, X - 30 * k, Y - 46 * k, 60 * k, 46 * k, 3, '#fff3d6'); A.rr(c, X - 9 * k, Y - 30 * k, 18 * k, 30 * k, 8 * k, '#8f1c4e'); [0, 1, 2].forEach(function (i) { var w = (48 - i * 12) * k, b = Y - (42 + i * 20) * k; A.poly(c, [X - w, b, X + w, b, X + w * 0.35, b - 24 * k, X - w * 0.35, b - 24 * k], i % 2 ? '#d81b6a' : '#ffc43a'); }); A.poly(c, [X - 5 * k, Y - 102 * k, X + 5 * k, Y - 102 * k, X, Y - 150 * k], '#ffe08a'); }); cloud(x - 60, y + 42, 1.3, 1); cloud(x + 56, y + 44, 1.35, 1); cloud(x, y + 54, 1.5, 1); }

  /* ---------- สรุปผล ---------- */
  var CHEER = [[1300, 'ม่วนอีหลี!'], [1050, 'ม่วนคักๆ!'], [750, 'ม่วนหลาย!'], [0, 'ม่วนดี!']];
  function result(dt) {
    if (!s) return; SCENE.draw(c, s, t, dt, V, { noGoal: 1, mid: 0.72, dry: 1 }); s.p.stun = 0; s.p.moving = false; c.strokeStyle = 'rgba(200,232,245,.75)'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i < (calm ? 20 : 70); i++) { var x = (i * 71.3 + t * 40) % (V.VW + 30), y = (i * i * 37.9 + i * 211.3 + t * (700 + i % 4 * 60)) % V.VH; c.moveTo(x, y); c.lineTo(x - 3, y + 16); } c.stroke();
    var X = V.VW / 2, w = Math.min(350, V.VW - 28); if (room) return raceResult(X, w);
    var rows = Object.keys(s.tally).filter(function (k) { return s.tally[k].p; }).map(function (k) { var q = s.tally[k]; return [C.points[k].name, k === 'fin' ? '' : Math.min(q.n, C.points[k].max) + ' ครั้ง', k === 'fin' ? C.points.fin.p : q.p, k]; }), left = s.tally.fin ? s.tally.fin.p - C.points.fin.p : 0; rows.sort(function (a, b) { return b[2] - a[2]; }); if (left) rows.unshift(['เวลาเหลือจาก 10 นาที', '', left]);
    var lh = Math.min(23, (V.VH - 342 + (fresh.length ? -14 : 30)) / Math.max(1, rows.length)), fs = Math.min(15, lh - 3), new1 = fresh.length ? 44 : 0, h = 268 + rows.length * lh + new1; y = Math.max(8, (V.VH - h) / 2 - 8); panel(X - w / 2, y, w, h);
    var st = s.t <= C.stars[0] ? 3 : s.t <= C.stars[1] ? 2 : 1, lv = CHEER.filter(function (q) { return s.pts >= q[0]; })[0][1], x0 = X - w / 2 + 20, x1 = X + w / 2 - 20; T(c, lv, X, y + 50, 36, PINK, 'center', SHOW);
    for (i = 0; i < 3; i++) { var k = Math.min(1, Math.max(0, sT * 3 - 0.6 - i)), r = (i === 1 ? 21 : 17) * (i < st ? k * (1 + Math.max(0, 1 - k) * 0.8) : 1); starS(X - 46 + i * 46, y + 82 - (i === 1 ? 4 : 0), r, i < st ? GOLD : '#e6d3bd'); }
    var show = Math.max(0, (sT - 0.5) / 0.14), sum = 0; rows.forEach(function (q, i) { if (i < show) sum += q[2]; }); if (show > rows.length) sum = s.pts;
    A.rr(c, x0, y + 108, w / 2 - 25, 62, 14, '#f4e4d0'); A.rr(c, X + 5, y + 108, w / 2 - 25, 62, 14, '#ffe3a0'); var xa = x0 + w / 4 - 12, xb = X + w / 4 - 8; T(c, 'เวลา' + (res.top ? ' สถิติใหม่' : ''), xa, y + 126, 14, res.top ? PINK : '#8a5a5a', 'center'); T(c, tm(s.t), xa, y + 159, 31, INK, 'center'); T(c, 'แต้มม่วน' + (res.topPts ? ' สถิติใหม่' : ''), xb, y + 126, 14, res.topPts ? PINK : '#8a5a5a', 'center'); T(c, sum.toLocaleString('en-US'), xb, y + 159, 31, INK, 'center');
    rows.forEach(function (q, i) { if (i >= show) return; var Y = y + 190 + i * lh; if (i % 2) A.rr(c, x0 - 6, Y - lh * 0.72, w - 28, lh, 6, 'rgba(143,28,78,.06)'); T(c, q[0], x0, Y, fs, INK); T(c, q[1], x1 - 58, Y, fs - 1, '#8a5a5a', 'right'); T(c, '+' + q[2], x1, Y, fs, PINK, 'right'); });
    var yb = y + h - 78; if (new1) { var mw = Math.min(40, 190 / fresh.length); T(c, 'ได้ตราใหม่', x0, yb - 24, 15, '#b8741a'); fresh.forEach(function (b, i) { var z = Math.min(1, Math.max(0, sT * 2.5 - 2.5 - i * 0.5)); if (z) medal(b, x0 + 104 + i * mw, yb - 30, 15 * z, true); }); if (fresh.length === 1) fitT(fresh[0].name, x0 + 128, yb - 24, 15, INK, w - 170); }
    btn('again', 'เล่นอีกรอบ', X - w / 2 + 18, yb, w - 36 - 110, 56, { size: 22 }, function () { begin(Math.floor(Math.random() * 1e9), false); }); btn('home', 'หน้าแรก', X + w / 2 - 118, yb, 100, 56, { col: TEAL, size: 17 }, leave);
  }
  function raceResult(X, w) {
    var R = room.rank, h = 262 + R.length * 50, y = Math.max(10, (V.VH - h) / 2 - 10), me = R.some(function (q) { return q.me && q.win; }), fun = R.filter(function (q) { return q.fun; }); panel(X - w / 2, y, w, h); T(c, me ? 'คักหลาย! คุณชนะ' : 'จบการแข่งแล้ว', X, y + 50, 31, PINK, 'center', SHOW);
    R.forEach(function (q, i) { var Y = y + 66 + i * 50; A.rr(c, X - w / 2 + 14, Y, w - 28, 44, 12, q.win ? '#ffe3a0' : '#f4e4d0'); T(c, String(q.win ? 1 : i + 1), X - w / 2 + 32, Y + 29, 19, INK, 'center'); c.save(); c.beginPath(); c.rect(X - w / 2 + 44, Y, 52, 44); c.clip(); var l = skin(looks(q.c), q.w); l.forEach(function (n, j) { A.put(c, A.man(n, { fr: 1, arm: 'down' }), X - w / 2 + 69 + (l.length > 1 ? j * 18 - 9 : 0), Y + 64, 0.75); }); c.restore(); fitT(q.name + (q.me ? ' (คุณ)' : ''), X - w / 2 + 102, Y + 28, 16, INK, w - 206); T(c, q.out ? 'ออกไปแล้ว' : q.time ? tm(q.time) + '.' + Math.floor(q.time * 10 % 10) : 'ไปได้ ' + Math.floor(q.p * 100) + '%', X + w / 2 - 24, Y + 20, 15, PINK, 'right'); T(c, q.g.toLocaleString('en-US') + ' แต้ม', X + w / 2 - 24, Y + 37, 13, q.fun ? '#b8741a' : '#8a5a5a', 'right'); });
    var Y = y + 72 + R.length * 50; A.rr(c, X - w / 2 + 14, Y, w - 28, 46, 12, '#7a3fa8'); A.put(c, A.web(13, 'rain', 1), X - w / 2 + 38, Y + 21); T(c, 'แชมป์แต้มม่วน', X - w / 2 + 62, Y + 19, 14, '#ffe08a'); fitT(fun.length ? fun.map(function (q) { return q.name; }).join(' กับ ') + '  ' + fun[0].g.toLocaleString('en-US') + ' แต้ม' : 'รอบนี้ยังไม่มีใครได้แต้ม', X - w / 2 + 62, Y + 38, 17, '#fff', w - 90);
    btn('again', 'กลับไปที่ห้อง', X - w / 2 + 18, y + h - 124, w - 36, 52, { size: 21 }, function () { s = null; SOUND.music(false); room.lobby(); go('room'); }); btn('home', 'ออกจากห้อง', X - w / 2 + 18, y + h - 58, w - 36, 40, { col: '#8a5a5a', size: 17 }, leave);
  }
  function starS(x, y, r, col) { c.fillStyle = col; c.beginPath(); for (var i = 0; i < 10; i++) { var a = -1.571 + i * 0.6283, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

  /* ---------- ตัวช่วยวาดข้อความกับตัวละคร ---------- */
  function fitT(x, X, Y, size, col, max, al, font) { c.font = (font === SHOW ? '' : '500 ') + size + 'px ' + (font || FONT); var w = c.measureText(x).width; T(c, x, X, Y, w > max ? Math.max(9, Math.floor(size * max / w)) : size, col, al, font); }
  function duo(who, x, y, k, f, arm) { who.forEach(function (n, i) { A.put(c, A.man(n, { fr: f, arm: arm || 'down' }), x + (who.length > 1 ? (i ? 15 : -15) * k : 0), y, k); }); }
  function looks(q) { if (typeof q !== 'string') return [WHO.key(q)]; for (var i = 0; i < LEADS.length; i++) if (LEADS[i].id === q) return LEADS[i].who; return ['fai']; }
  function ground(bare) {
    var g = c.createLinearGradient(0, 0, 0, V.VH); g.addColorStop(0, '#8f1c4e'); g.addColorStop(1, '#d5662f'); c.fillStyle = g; c.fillRect(0, 0, V.VW, V.VH); A.put(c, A.khit(V.VW, 16, 'plum'), 0, 0); A.put(c, A.khit(V.VW, 8, 'plum', 7), 0, V.VH - 8);
    for (var i = 0; i < 11; i++) A.poly(c, [i * V.VW / 11, 16, (i + 1) * V.VW / 11, 16, (i + 0.5) * V.VW / 11, 29], ['#ffc43a', '#19958c', '#fff3d6', '#e8432f'][i % 4]);
    if (bare) return; c.save(); c.translate(V.VW - 30, 16); c.rotate(calm ? 0 : Math.sin(t * 1.3) * 0.1); A.line(c, [0, 0, 0, 24], '#fff3d6', 1.4); A.put(c, A.web(15, 'teal', 1), 0, 38); c.restore();
  }
  function head(x, back) { T(c, x, V.VW / 2, 70, 30, '#fff3c9', 'center', SHOW); btn('back', '‹', 12, 42, 42, 38, { col: '#6b2a4c', size: 26, say: 'กลับ' }, back); }

  /* ---------- ช่องพิมพ์ชื่อ: ช่องจริงของเครื่อง วางไว้ครึ่งบนของจอ แป้นพิมพ์จะได้ไม่บัง ---------- */
  var page = 0, edit = null, sure = 0;
  function typing() { return document.activeElement === box && box.style.display !== 'none'; }
  function field(x, y, w, h, val, hint, fn) {
    A.rr(c, x - 3, y - 3, w + 6, h + 6, 15, GOLD); var st = box.style; if (st.display !== 'block') { st.display = 'block'; box.value = val; box.placeholder = hint; }
    st.left = x * u + 'px'; st.top = y * u + 'px'; st.width = w * u + 'px'; st.height = h * u + 'px'; st.fontSize = Math.max(16, 19 * u) + 'px'; box.oninput = function () { fn(box.value); save(); };
  }
  box.addEventListener('focus', function () { setTimeout(function () { try { scrollTo(0, 0); } catch (e) { } }, 60); }); box.addEventListener('blur', function () { try { scrollTo(0, 0); } catch (e) { } });
  box.addEventListener('keydown', function (e) { if (e.stopPropagation) e.stopPropagation(); if (e.key === 'Enter') box.blur(); });
  try { self.visualViewport.addEventListener('scroll', function () { if (typing()) scrollTo(0, 0); }); } catch (e) { }

  function cast() {
    ground(); head('ตัวละคร', function () { go('home'); }); var keys = Object.keys(NAMES), mine = WHO.mine, all = keys.map(function (k) { return { k: k }; }).concat(mine.map(function (m) { return { m: m }; })); if (mine.length < PARTS.max) all.push({ add: 1 });
    var w = Math.min(V.VW - 20, 420), x0 = (V.VW - w) / 2, n = 12, pages = Math.ceil(all.length / n), cw = (w - 24) / 4, chh = Math.min(132, (V.VH - 250) / 3); if (page >= pages) page = pages - 1;
    T(c, 'แตะตัวละครเพื่อตั้งชื่อ', V.VW / 2, 100, 16, '#fff', 'center');
    all.slice(page * n, page * n + n).forEach(function (q, i) {
      var x = x0 + (i % 4) * (cw + 8), y = 114 + Math.floor(i / 4) * (chh + 10), nm = q.k ? WHO.name(q.k) : q.m ? q.m.name || 'ไม่มีชื่อ' : 'สร้างเอง', job = q.k ? JOBS_IN_FAIR[q.k] || (LEADS.filter(function (l) { return l.who[0] === q.k; })[0] || {}).role : q.m ? PARTS.job[q.m.look[8]][1] : 'เหลือ ' + (PARTS.max - mine.length);
      btn('who' + i, '', x, y, cw, chh, { col: q.add ? GOLD : q.m ? '#ffe3ef' : CREAM, say: nm + ' ' + job }, function () { if (q.add) { var m = WHO.add(); if (!m) return; save(); edit = { m: m }; } else edit = q; sure = 0; go('edit'); });
      if (q.add) { A.rr(c, x + cw / 2 - 4, y + chh / 2 - 34, 8, 40, 4, INK); A.rr(c, x + cw / 2 - 20, y + chh / 2 - 18, 40, 8, 4, INK); } else A.put(c, A.man(q.k || WHO.key(q.m.look), { fr: 1, arm: 'down' }), x + cw / 2, y + chh - 40, Math.min(1.05, (chh - 46) / 72));
      fitT(nm, x + cw / 2, y + chh - 22, 15, INK, cw - 8, 'center'); fitT(job, x + cw / 2, y + chh - 7, 13, '#8a5a5a', cw - 6, 'center');
    });
    var y = V.VH - 96; btn('pprev', '‹', x0, y, 56, 46, { col: GOLD, ink: INK, size: 28, say: 'หน้าก่อน' }, function () { page = (page + pages - 1) % pages; }); btn('pnext', '›', x0 + w - 56, y, 56, 46, { col: GOLD, ink: INK, size: 28, say: 'หน้าถัดไป' }, function () { page = (page + 1) % pages; }); T(c, 'หน้า ' + (page + 1) + '/' + pages, V.VW / 2, y + 30, 17, '#fff', 'center');
    if (sure > 0) sure -= 1 / 60; btn('reset', sure > 0 ? 'แตะอีกครั้งเพื่อยืนยัน' : 'คืนชื่อเริ่มต้นทั้งหมด', V.VW / 2 - 110, y + 54, 220, 32, { col: '#6b2a4c', size: 14 }, function () { if (sure > 0) { WHO.resetAll(); save(); sure = 0; note('คืนชื่อเริ่มต้นแล้ว'); } else sure = 4; });
  }
  function note(x) { toast = { s: x, t: 2.4 }; tell(x); }
  function editor() {
    ground(); var m = edit.m, back = function () { box.blur(); save(); folk(); go('cast'); if (!saveOk) note('เครื่องนี้ไม่ให้บันทึก ชื่อจะอยู่จนกว่าจะปิดเกม'); }; head(m ? 'สร้างตัวละคร' : 'ตั้งชื่อ', back);
    var X = V.VW / 2, w = Math.min(V.VW - 28, 380), x0 = X - w / 2; panel(x0, 92, w, m ? V.VH - 180 : 268);
    field(x0 + 16, 108, w - 32, 44, m ? m.name : WHO.raw(edit.k), m ? 'พิมพ์ชื่อ' : NAMES[edit.k], function (v) { if (m) m.name = WHO.clean(v); else WHO.set(edit.k, v); });
    T(c, 'ไม่เกิน 12 ตัวอักษร เก็บไว้ในเครื่องนี้', X, 172, 14, '#8a5a5a', 'center'); var k = m ? WHO.key(m.look) : edit.k, f = Math.floor(t * 5) % 4;
    A.ell(c, X, 288, 40, 11, 'rgba(143,28,78,.16)'); A.put(c, A.man(k, { fr: f, arm: 'down' }), X - (m ? 46 : 0), 286, 1.36); if (m) A.put(c, A.man(k, { fr: f, back: true, arm: 'down' }), X + 46, 286, 1.36);
    fitT(m ? m.name || 'ไม่มีชื่อ' : WHO.name(edit.k), X, 314, 20, INK, w - 40, 'center');
    if (m) {
      var ch = Math.min(50, (V.VH - 180 - 240) / 5); PARTS.keys.forEach(function (q, i) {
        var wide = q === 'job', cw = wide ? w - 24 : (w - 32) / 2, x = x0 + 12 + (i % 2 && !wide ? cw + 8 : 0), y = 326 + Math.floor(i / 2) * ch, L = PARTS[q], j = i; function st(d) { m.look[j] = (m.look[j] + d + L.length) % L.length; save(); tell(PARTS.label[q] + ' ' + L[m.look[j]][1]); }
        btn(q + '-', '‹', x, y, 34, ch - 12, { col: GOLD, ink: INK, size: 22, say: PARTS.label[q] + ' ก่อนหน้า' }, function () { st(-1); }); btn(q + '+', '›', x + cw - 34, y, 34, ch - 12, { col: GOLD, ink: INK, size: 22, say: PARTS.label[q] + ' ถัดไป' }, function () { st(1); });
        T(c, PARTS.label[q], x + cw / 2, y + ch / 2 - 10, 13, '#8a5a5a', 'center'); fitT(L[m.look[j]][1], x + cw / 2, y + ch / 2 + 7, 15, INK, cw - 74, 'center');
      });
      btn('del', sure > 0 ? 'แตะอีกครั้งเพื่อลบ' : 'ลบ', x0, V.VH - 76, 110, 52, { col: '#8a5a5a', size: sure > 0 ? 13 : 18 }, function () { if (sure > 0) { WHO.remove(m.id); lead = WHO.lead(lead).id; if (couple.indexOf(m.id) >= 0) couple = ['ton', 'non']; sure = 0; back(); } else sure = 4; }); if (sure > 0) sure -= 1 / 60;
      btn('done', 'เสร็จแล้ว', x0 + 120, V.VH - 76, w - 120, 52, { size: 22 }, back);
    } else { T(c, JOBS_IN_FAIR[edit.k] || (LEADS.filter(function (l) { return l.who[0] === edit.k; })[0] || {}).role, X, 338, 16, PINK, 'center'); btn('def', 'ใช้ชื่อเริ่มต้น', x0, 378, 140, 52, { col: '#8a5a5a', size: 17 }, function () { WHO.set(edit.k, ''); box.value = ''; save(); }); btn('done', 'เสร็จแล้ว', x0 + 150, 378, w - 150, 52, { size: 22 }, back); }
  }

  /* ---------- ตราสะสม ---------- */
  function medal(b, x, y, r, on) {
    A.ell(c, x, y + 2, r + 3, r + 3, on ? '#8a5414' : '#c9b6a2'); A.ell(c, x, y, r + 3, r + 3, on ? GOLD : '#dccab5'); A.ell(c, x, y, r, r, on ? '#fff3d6' : '#efe2cf'); c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.clip(); c.globalAlpha = on ? 1 : 0.28; var i, k = r / 22;
    if (b.id === 'first') A.put(c, A.dish('rocket'), x, y + 1, 1.15 * k); if (b.id === 'dodge' || b.id === 'spa') A.put(c, A.buffalo(0, b.id === 'spa' ? 'mud' : 'chase'), x - 2, y + 15 * k, 0.48 * k); if (b.id === 'hen') A.put(c, A.hen(0, 0), x - 2, y + 15 * k, 0.95 * k);
    if (b.id === 'tall') for (i = 0; i < 6; i++) A.put(c, A.item(['rice', 'somtam', 'fish', 'chicken', 'rice', 'somtam'][i]), x, y + 18 * k - i * 6.4 * k, 0.72 * k); if (b.id === 'chain') for (i = 0; i < 6; i++) A.put(c, A.item('cash'), x + (i % 2 ? 7 : -7) * k, y + 13 * k - Math.floor(i / 2) * 7 * k, 0.72 * k);
    if (b.id === 'khon') A.put(c, A.takhon(0, 0), x, y + 34 * k, 0.62 * k); if (b.id === 'friend') A.put(c, A.dish('donut'), x, y, 1.15 * k); if (b.id === 'pride') A.RAIN.forEach(function (q, i) { c.strokeStyle = q; c.lineWidth = 2.9 * k; c.beginPath(); c.arc(x, y + 9 * k, (19 - i * 2.7) * k, 3.1416, 0); c.stroke(); }); if (b.id === 'gold') [[-9, 5, 8], [9, 5, 8], [0, -5, 11]].forEach(function (q) { starS(x + q[0] * k, y + q[1] * k, q[2] * k, '#f2a02a'); });
    c.restore();
  }
  function badgesView() {
    ground(); head('ตราสะสม', function () { go('home'); }); var w = Math.min(V.VW - 20, 430), x0 = (V.VW - w) / 2, cw = (w - 8) / 2, ch = Math.min(112, (V.VH - 84 - 52) / 5 - 8);
    C.badges.forEach(function (b, i) {
      var x = x0 + (i % 2) * (cw + 8), y = 84 + Math.floor(i / 2) * (ch + 8), on = !!got[b.id], v = b.one ? 0 : Math.min(badgeVal(b), b.all), worn = on && b.wear && wear === b.wear, dy = Math.max(0, (ch - 78) / 2), tx = x + 62, tw = cw - 68; btn('badge' + i, '', x, y, cw, ch, { col: worn ? '#ffd97a' : on ? CREAM : '#ecd9c4', say: b.name + ' ' + (on ? 'ได้แล้ว ' + b.gift : b.do) }, function () { if (!on) return note(b.do); if (b.pat) { pat = b.pat; save(); return note('ใช้' + b.gift.replace('บั้งไฟ', '') + 'รอบหน้าได้เลย'); } wear = worn ? '' : b.wear; save(); note(wear ? 'ใส่' + b.gift + 'แล้ว' : 'ถอดแล้ว'); });
      medal(b, x + 32, y + ch / 2 - 1, 22, on); y += dy; fitT(b.name, tx, y + 23, 16, INK, tw); if (on) { fitT('ได้' + b.gift, tx, y + 43, 14, '#8a5a5a', tw); T(c, worn ? 'ใส่อยู่' : b.wear ? 'แตะเพื่อใส่' : pat === b.pat ? 'ใช้ลายนี้อยู่' : 'แตะเพื่อใช้', tx, y + 63, 14, PINK); }
      else { var e = wrap(b.do, tx, y + 41, tw, 13, '#8a5a5a', 16); if (ch > 78) { if (b.all > 1) { A.rr(c, tx, e + 9, tw - 30, 7, 3.5, 'rgba(74,21,40,.18)'); if (v) A.rr(c, tx, e + 9, (tw - 30) * v / b.all, 7, 3.5, '#e8943a'); T(c, v + '/' + b.all, x + cw - 8, e + 16, 13, '#8a5a5a', 'right'); } } }
    });
    fitT('ตราให้แค่ของแต่งตัวกับลายบั้งไฟ ทุกคนเก่งเท่ากัน', V.VW / 2, V.VH - 24, 15, '#fff', V.VW - 20, 'center');
  }

  /* ---------- เลือกคู่แต่งงาน ---------- */
  function setPair(a, b) { couple = [a, b]; save(); tell(person(a).n + 'กับ' + person(b).n); }
  function shift(side, d) { // เปลี่ยนคนทีละฝั่ง: ตัวละครที่สร้างเองมาก่อน แล้วค่อยคนโสดในงาน
    var L = WHO.mine.map(function (m) { return m.id; }).concat(SINGLES), other = couple[1 - side], cur = couple[side]; if (L.indexOf(other) < 0) { var a = L[0], b = L.filter(function (q) { return okPair(a, q); })[0]; return setPair(a, b); }
    var i = L.indexOf(cur), n = 0; do { i = (i + d + L.length) % L.length; } while (!okPair(L[i], other) && n++ < L.length); side ? setPair(other, L[i]) : setPair(L[i], other);
  }
  function coupleView() {
    ground(1); var X = V.VW / 2, w = Math.min(V.VW - 24, 360), x0 = X - w / 2, a = person(couple[0]), b = person(couple[1]), top = Math.max(0, (V.VH - 640) * 0.45); if (!a || !b) { couple = ['ton', 'non']; return; }
    T(c, 'วันนี้งานแต่งของใคร', X, 72 + top * 0.4, 31, '#fff3c9', 'center', SHOW); var y = 92 + top; panel(x0, y, w, 232); A.ell(c, X, y + 156, 112, 25, '#9c4a2c'); A.ell(c, X, y + 153, 108, 23, '#e9bd62'); A.ell(c, X, y + 153, 90, 17, '#d8433a');
    var hp = calm ? 0 : Math.abs(Math.sin(t * 3)) * 3; A.put(c, A.man(A.bridal(a.k, 0), { fr: 1, arm: 'carry' }), X - 42, y + 152 - hp, 1.55); A.put(c, A.man(A.bridal(b.k, 1), { fr: 1, arm: 'carry' }), X + 42, y + 152 - hp, 1.55); c.save(); c.translate(X, y + 44 + Math.sin(t * 2) * 3); c.scale(1.6, 1.6); SCENE.heart(c, 0, 0); c.restore();
    [0, 1].forEach(function (i) { var cx = X + (i ? 1 : -1) * w / 4, q = i ? b : a; btn('c' + i + '-', '‹', cx - w / 4 + 10, y + 184, 34, 36, { col: GOLD, ink: INK, size: 24, say: (i ? 'คนขวา' : 'คนซ้าย') + ' ก่อนหน้า' }, function () { shift(i, -1); }); btn('c' + i + '+', '›', cx + w / 4 - 44, y + 184, 34, 36, { col: GOLD, ink: INK, size: 24, say: (i ? 'คนขวา' : 'คนซ้าย') + ' ถัดไป' }, function () { shift(i, 1); }); fitT(q.n, cx, y + 208, 17, INK, w / 2 - 96, 'center'); });
    var yy = y + 244; T(c, 'คู่รักในงาน', X, yy + 12, 15, '#fff', 'center'); COUPLES.forEach(function (q, i) { var cw = (w - 10) / 2, on = couple[0] === q[0] && couple[1] === q[1]; btn('pair' + i, '', x0 + (i % 2) * (cw + 10), yy + 24 + Math.floor(i / 2) * 52, cw, 42, { col: on ? GOLD : CREAM, say: WHO.pair(q[0], q[1]) }, function () { setPair(q[0], q[1]); }); fitT(WHO.pair(q[0], q[1]), x0 + (i % 2) * (cw + 10) + cw / 2, yy + 51 + Math.floor(i / 2) * 52, 16, INK, cw - 14, 'center'); });
    wrapC(WHO.mine.length ? 'แตะลูกศรเพื่อจับคู่ตัวละครที่คุณสร้าง' : 'แตะลูกศรเพื่อจับคู่เอง รวมถึงตัวละครที่คุณสร้าง', X, yy + 146, w, 14); var left = room ? Math.max(0, Math.ceil(12 - sT)) : 0;
    btn('wed', room ? 'ไปงานแต่ง ' + left : 'ไปงานแต่ง', x0, yy + 160, w - 116, 56, { size: 22 }, function () { go('wedding'); }); btn('skip', 'ดูผลเลย', x0 + w - 106, yy + 160, 106, 56, { col: '#6b2a4c', size: 17 }, function () { go('result'); }); if (room && sT > 12) go('wedding');
  }
  function wrapC(x, X, y, w, size) { fitT(x, X, y, size, '#fff', w, 'center'); }

  /* ---------- ฉากจบ: งานแต่งของคู่ที่เลือก ---------- */
  function wedding(dt) {
    var X = V.VW / 2, Y = V.VH * 0.62, z = sT, i, g = c.createLinearGradient(0, 0, 0, V.VH); g.addColorStop(0, '#5a9fd0'); g.addColorStop(0.42, '#ffd9a0'); g.addColorStop(0.43, '#d5834c'); g.addColorStop(1, '#b85c38'); c.fillStyle = g; c.fillRect(0, 0, V.VW, V.VH);
    ['#e8432f', '#ff8a2a', '#ffd23a', '#3fa857', '#2f6fc0', '#7a3fa8'].forEach(function (q, i) { c.globalAlpha = 0.55 * Math.min(1, z); c.strokeStyle = q; c.lineWidth = 7; c.beginPath(); c.arc(X, V.VH * 0.5, V.VW * 0.62 - i * 7, 3.1416, 0); c.stroke(); }); c.globalAlpha = 1;
    c.save(); c.translate(X - A.px(5, 11.4), V.VH * 0.45 - A.py(11.4)); SCENE.stageAt(c, t); c.restore();
    for (i = 0; i < 2; i++) A.put(c, A.tung(i ? '#d81b6a' : '#1d8a86', '#ffc43a'), i ? V.VW - 34 : 16, V.VH * 0.56, 1);
    var P1 = person(couple[0]) || person('ton'), P2 = person(couple[1]) || person('non'), pairN = P1.n + 'กับ' + P2.n, inPair = function (k) { return k === couple[0] || k === couple[1] || k === P1.k || k === P2.k; };
    var hop = function (k) { return calm ? 0 : Math.abs(Math.sin(t * 4.6 + k)) * 8; }, folkL = (s.skin || s.who).filter(function (k, i) { return !inPair(s.who[i]); }).concat(['sa', 'joi', 'duean', 'dao', 'ton', 'non', 'praew', 'tong', 'kla', 'fai', 'huang', 'jod', 'ek', 'phum', 'boon'].filter(function (k) { return s.who.indexOf(k) < 0 && !inPair(k); })).slice(0, 12);
    var R = [[98, -44], [142, -6], [172, 58], [128, 92], [70, 128], [166, 142]]; var crowd = folkL.map(function (k, i) { var r = R[Math.floor(i / 2) % 6]; return [k, X + (i % 2 ? 1 : -1) * Math.min(r[0], V.VW / 2 - 20 - (r[0] === 166 ? 6 : 0)), Y + r[1], i]; });
    function folk1(q) { A.ell(c, q[1], q[2], 15, 5, 'rgba(90,25,20,.22)'); A.put(c, A.man(q[0], { fr: Math.floor(t * 5 + q[3]) % 4, arm: Math.floor(t * 2.3 + q[3]) % 3 ? 'up' : 'carry' }), q[1], q[2] - hop(q[3]), 1.08); }
    crowd.filter(function (q) { return q[2] < Y + 30; }).forEach(folk1);
    // เสื่อ คู่แต่งงาน และพาขวัญ
    A.ell(c, X, Y + 26, 104, 36, '#9c4a2c'); A.ell(c, X, Y + 23, 100, 33, '#e9bd62'); A.ell(c, X, Y + 23, 82, 26, '#d8433a'); A.ell(c, X, Y + 23, 74, 22, '#f2c35a');
    A.put(c, A.man(A.bridal(P1.k, 0), { fr: 1, arm: 'carry' }), X - 26, Y + 20, 1.5); A.put(c, A.man(A.bridal(P2.k, 1), { fr: 1, arm: 'carry' }), X + 26, Y + 20, 1.5);
    var tied = Math.max(0, Math.min(6, Math.floor((z - 1.6) / 1.15))), ph = ((z - 1.6) / 1.15) % 1; for (i = 0; i < tied; i++) { var bx = X + (i % 2 ? 1 : -1) * (26 + (i % 4 < 2 ? 15 : -15)); A.line(c, [bx - 5, Y - 28 + Math.floor(i / 2) * 2.6, bx + 5, Y - 28 + Math.floor(i / 2) * 2.6], '#fff', 2.2); }
    var G = ['thong', 'kham', 'ploy', 'kla', 'sa', 'joi', 'boon', 'fai', 'tong'].filter(function (k) { return !inPair(k); }).map(function (k, i) { return [k, i % 2 ? 1 : -1]; }), q = G[Math.max(0, Math.min(5, Math.floor((z - 1.6) / 1.15)))];
    if (z > 1.6 && z < 8.5 && q) { var e = Math.sin(Math.min(1, ph) * 3.1416), gx = X + q[1] * (112 - e * 34); A.ell(c, gx, Y + 32, 15, 5, 'rgba(90,25,20,.22)'); A.put(c, A.man(q[0], { fr: 1, arm: 'carry' }), gx, Y + 32, 1.2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx - q[1] * 13, Y - 8); c.quadraticCurveTo(X + q[1] * 60, Y + 12 - e * 24, X + q[1] * 40, Y - 27); c.stroke(); }
    bai(X, Y + 62); crowd.filter(function (q) { return q[2] >= Y + 30; }).sort(function (a, b) { return a[2] - b[2]; }).forEach(folk1);
    var mn = WHO.mine.filter(function (m) { return !inPair(m.id) && m.id !== s.lead; }).slice(0, 8); mn.forEach(function (m, i) { var x = X + (i - (mn.length - 1) / 2) * Math.min(46, (V.VW - 50) / mn.length), y = Math.min(V.VH - 40, Y + 190) - hop(i + 3); A.put(c, A.man(WHO.key(m.look), { fr: Math.floor(t * 5 + i) % 4, arm: 'up' }), x, y, 1.08); });
    for (i = 0; i < (calm ? 10 : 34); i++) { var px = (i * 67.7 + Math.sin(t + i) * 22) % V.VW, py = (i * 91.3 + t * (34 + i % 5 * 9)) % V.VH; A.ell(c, px, py, 4.2, 2.6, ['#ffd24a', '#ff9ac0', '#fff3d6'][i % 3], t * 1.4 + i); }
    if (z > 2) for (i = 0; i < 4; i++) { var hz = (t * 0.45 + i / 4) % 1; c.globalAlpha = 1 - hz; c.save(); c.translate(X + Math.sin(i * 3 + t) * 34, Y - 104 - hz * 76); c.scale(1.5, 1.5); SCENE.heart(c, 0, 0); c.restore(); } c.globalAlpha = 1;
    A.rr(c, 14, 16, V.VW - 28, room ? 98 : 76, 20, 'rgba(143,28,78,.93)'); fitT('งานแต่งของ' + pairN, X, 52, 27, '#fff3c9', V.VW - 56, 'center', SHOW); fitT(z < 8.5 ? 'คนทั้งงานมาสู่ขวัญ ผูกแขนอวยพรให้ฮักกันนานๆ' : 'ม่วนกันทั้งงาน', X, 78, 15, '#fff', V.VW - 52, 'center');
    if (room) { var wn = room.rank.filter(function (q) { return q.win; }).map(function (q) { return q.name; }).join(' กับ '); fitT('ผู้ชนะรอบนี้ ' + wn, X, 102, 15, '#ffe08a', V.VW - 52, 'center'); }
    T(c, 'แตะเพื่อดูผล', X, V.VH - 14, 15, '#fff', 'center', FONT, '#6b1a30', 4); if (z < 0.1) tell('งานแต่งของ' + pairN); if (z > 13) go('result');
  }
  function bai(x, y) { // พาขวัญกับบายศรี
    A.ell(c, x, y + 4, 42, 12, 'rgba(90,25,20,.28)'); A.poly(c, [x - 30, y - 10, x + 30, y - 10, x + 20, y + 4, x - 20, y + 4], '#b9812f'); A.ell(c, x, y - 11, 36, 10, '#e9bd62'); A.ell(c, x, y - 12, 31, 7.5, '#fff3d6');
    for (var k = 0; k < 4; k++) { var w = 27 - k * 6, b = y - 14 - k * 15; for (var i = -3; i < 4; i++) A.poly(c, [x + i * w / 3.4 - 4.6, b, x + i * w / 3.4 + 4.6, b, x + i * w / 3.0, b - 18], i % 2 ? '#2f7d3c' : '#4fa04c'); for (i = -2; i < 3; i++) A.ell(c, x + i * w / 2.4, b, 2.9, 2.9, i % 2 ? '#fff' : '#ffc43a'); }
    A.poly(c, [x - 5, y - 68, x + 5, y - 68, x, y - 92], '#2f7d3c'); A.ell(c, x, y - 92, 4, 4, '#ff86b4'); [-24, 24].forEach(function (d) { A.ell(c, x + d, y - 16, 5, 6.4, '#fffaf0'); A.ell(c, x + d * 0.72, y - 13, 5, 6, '#fffaf0'); });
  }

  /* ---------- ออนไลน์ ---------- */
  function canNet() { var h = (self.location && location.hostname) || ''; return !!self.WebSocket && !!self.crypto && !!crypto.subtle && !self.claude && !/claude|anthropic/.test(h) && h !== ''; }
  var FAIL = { connect: 'ต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง', none: 'ไม่พบห้องนี้ เช็กรหัสอีกที', full: 'ห้องนี้เต็มแล้ว', gone: 'เน็ตหายเกิน 60 วินาที เลยออกจากการแข่งแล้ว' }, tried = 0;
  function enter(cd, host) {
    SOUND.start(); joinErr = ''; var me = WHO.lead(lead); if (!host) tried = 9;
    room = ROOM.make({ code: cd, host: host, nick: WHO.nick || 'ผู้เล่น', look: me.look ? me.look.slice() : me.id, wear: wear, open: self.TESTNET || NET.open, on: {
      start: function (seed) { begin(seed, true); SOUND.play('count'); }, buffalo: function (from) { if (s && scene === 'play') K.addBuffalo(s, from); },
      over: function () { if (scene === 'play') { SOUND.music(true, true); go('couple'); } },
      fail: function (w) { if (w === 'connect' && host && tried < 2) { tried++; room = null; return enter(newCode(tried + 1), true); } room = null; s = null; mark(''); awake(false); SOUND.music(false); joinErr = FAIL[w]; go('online'); }
    } }); mark(cd); awake(true); go('room');
  }
  function mark(cd) { try { history.replaceState(null, '', location.pathname + location.search + (cd ? '#room-' + cd : '')); } catch (e) { } } // จำรหัสไว้ในที่อยู่ หน้าโหลดใหม่ก็กลับห้องเดิมได้
  var wl = null; function awake(on) { try { if (!on) { if (wl) wl.release(); wl = null; } else if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (q) { if (room) wl = q; else q.release(); }, function () { }); } catch (e) { } } // กันจอดับตอนรอเพื่อน
  function newCode(r) { var q = String(r || 1); while (q.length < 6) q += Math.floor(Math.random() * 10); return q; }
  function online() {
    ground(); head('เล่นกับเพื่อน', function () { go('home'); }); var X = V.VW / 2, w = Math.min(V.VW - 32, 350), x0 = X - w / 2;
    if (!canNet()) {
      var web = self.MBF_HOME || ''; panel(x0, 120, w, web ? 300 : 230); T(c, web ? 'เล่นที่หน้าเกมตัวจริง' : 'เปิดห้องในหน้านี้ไม่ได้', X, 166, 25, INK, 'center', SHOW);
      wrap(web ? 'ห้องแข่งกับเพื่อนเปิดแล้ว อยู่ที่หน้าเกมบน GitHub ส่วนหน้านี้เล่นคนเดียวได้' : 'ลองเปิดเกมใน Safari หรือ Chrome หรือเล่นคนเดียวไปก่อนได้เลย', x0 + 26, 200, w - 52, 17, '#6b3a4a', 26);
      if (web) { fitT(web.replace('https://', ''), X, 282, 15, PINK, w - 30, 'center'); btn('web', 'ไปหน้าเล่นออนไลน์', x0 + 20, 296, w - 40, 50, { size: 20 }, function () { var q = null; try { q = self.open(web, '_blank'); } catch (e) { } if (!q) { try { navigator.clipboard.writeText(web).then(function () { note('คัดลอกลิงก์แล้ว วางในเบราว์เซอร์ได้เลย'); }, function () { }); } catch (e) { } } }); }
      btn('solo2', 'เล่นคนเดียว', x0 + 20, web ? 356 : 276, w - 40, web ? 48 : 54, { size: web ? 19 : 22, col: web ? TEAL : PINK }, function () { begin(Math.floor(Math.random() * 1e9), false); }); return;
    }
    panel(x0, 108, w, 400); T(c, 'ชื่อเล่นของคุณ', X, 140, 17, INK, 'center'); field(x0 + 20, 152, w - 40, 46, WHO.nick, 'เพื่อนจะเห็นชื่อนี้', function (v) { WHO.nick = v; });
    fitT(joinErr || 'ไม่เกิน 10 ตัวอักษร เพื่อนเห็นแค่ชื่อนี้กับหน้าตาตัวละคร', X, 222, 14, joinErr ? '#c8322b' : '#8a5a5a', w - 30, 'center'); var me = WHO.lead(lead); duo(skin(me.who), X, 308, 1.1, Math.floor(t * 5) % 4);
    var hc = linkCode(), P1 = [330, 58, { size: 23 }], P2 = [404, 54, { col: TEAL, size: 20 }], m = hc ? P2 : P1, j = hc ? P1 : P2; // มาจากลิงก์ของเพื่อน ให้ปุ่มเข้าห้องอยู่บนสุด
    btn('make', 'สร้างห้องใหม่', x0 + 20, m[0], w - 40, m[1], m[2], function () { tried = 0; enter(newCode(1), true); });
    btn('join', hc ? 'เข้าห้อง ' + hc.slice(0, 3) + ' ' + hc.slice(3) : 'ใส่รหัสห้อง', x0 + 20, j[0], w - 40, j[1], j[2], function () { if (hc) { enter(hc, false); } else { code = ''; go('join'); } }); T(c, '2 ถึง 4 คน จุดก่อนชนะ แต้มเยอะสุดได้อีกตำแหน่ง', X, 488, 14, '#8a5a5a', 'center');
  }
  function linkCode() { var q = /^#room-([123]\d{5})$/.exec((self.location && location.hash) || ''); return q ? q[1] : ''; }
  function joinView() {
    ground(); head('ใส่รหัสห้อง', function () { go('online'); }); var X = V.VW / 2, w = Math.min(V.VW - 32, 340), x0 = X - w / 2, i, k = (w - 20) / 6; for (i = 0; i < 6; i++) { A.rr(c, x0 + i * (k + 4), 104, k, 60, 12, i === code.length ? GOLD : CREAM); T(c, code[i] || '', x0 + i * (k + 4) + k / 2, 147, 34, INK, 'center'); }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'ok'].forEach(function (q, i) { var bw = (w - 20) / 3, h = Math.min(70, (V.VH - 250) / 4), x = x0 + (i % 3) * (bw + 10), y = 190 + Math.floor(i / 3) * (h + 12), on = q === 'ok' && code.length < 6; btn('n' + q, q === 'x' ? 'ลบ' : q === 'ok' ? 'เข้าห้อง' : q, x, y, bw, h, { col: q === 'ok' ? PINK : q === 'x' ? '#8a5a5a' : CREAM, ink: q === 'ok' || q === 'x' ? '#fff' : INK, size: q === 'ok' || q === 'x' ? 19 : 28, off: on }, function () { if (q === 'x') code = code.slice(0, -1); else if (q === 'ok') { if (code.length === 6) { if (!/^[123]/.test(code)) { joinErr = FAIL.none; go('online'); } else enter(code, false); } } else if (code.length < 6) code += q; }); });
  }
  function roomView() {
    ground(); head('ห้องแข่ง', leave); var X = V.VW / 2, w = Math.min(V.VW - 32, 350), x0 = X - w / 2; if (!room) return; var wait = room.state === 'connecting' || room.state === 'looking', l = room.list();
    panel(x0, 96, w, 116); T(c, 'รหัสห้อง', X, 124, 15, '#8a5a5a', 'center'); T(c, room.code.slice(0, 3) + ' ' + room.code.slice(3), X, 168, 44, PINK, 'center'); T(c, room.lost ? 'ยังไม่เจอเพื่อนในห้องนี้' : wait ? 'กำลังต่อ...' : 'บอกรหัสนี้ให้เพื่อน', X, 196, 15, room.lost ? '#c8322b' : '#8a5a5a', 'center');
    btn('share', 'ส่งลิงก์ให้เพื่อน', x0, 226, w, 46, { col: TEAL, size: 18 }, function () { var q = location.origin + location.pathname + '#room-' + room.code, txt = 'มาแข่งม่วนบั้งไฟกัน รหัสห้อง ' + room.code; var cp = function () { try { navigator.clipboard.writeText(q).then(function () { note('คัดลอกลิงก์แล้ว'); }, function () { note('รหัสห้อง ' + room.code); }); } catch (e) { note('รหัสห้อง ' + room.code); } }; if (navigator.share) navigator.share({ title: 'ม่วนบั้งไฟ', text: txt, url: q }).catch(function (e) { if (e && e.name !== 'AbortError') cp(); }); else cp(); });
    for (var i = 0; i < 4; i++) { var q = l[i], y = 288 + i * 54; A.rr(c, x0, y, w, 48, 14, q ? CREAM : 'rgba(255,246,223,.28)'); if (!q) { T(c, 'ที่ว่าง', X, y + 31, 16, 'rgba(255,255,255,.8)', 'center'); continue; } c.save(); c.beginPath(); c.rect(x0 + 6, y, 62, 48); c.clip(); duo(skin(looks(q.c), q.w), x0 + 37, y + 66, 0.78, 1); c.restore(); fitT(q.n || 'ผู้เล่น', x0 + 78, y + 31, 19, INK, w - 200); T(c, q.me ? 'คุณ' : q.ph === 'race' ? 'กำลังแข่ง' : q.weak ? 'เน็ตช้า' : 'พร้อม', x0 + w - 16, y + 31, 15, q.me ? PINK : TEAL, 'right'); if (i === 0 && room.state !== 'looking') T(c, 'เจ้าของห้อง', x0 + w - 84, y + 31, 13, '#8a5a5a', 'right'); }
    var ok = l.length >= C.online.min; if (room.lost) { T(c, 'เช็กรหัสอีกที หรือบอกเพื่อน', X, 536, 17, '#fff', 'center'); T(c, 'ให้กลับมาที่หน้าเกม แล้วจะเจอกันเอง', X, 562, 17, '#fff', 'center'); } else if (room.state === 'looking') T(c, 'กำลังหาเพื่อนในห้อง', X, 544, 19, '#fff', 'center'); else if (room.state === 'busy') T(c, 'เพื่อนกำลังแข่งอยู่ รอรอบถัดไป', X, 530, 17, '#fff', 'center'); else if (room.host) btn('start', ok ? 'เริ่มแข่ง' : 'รอเพื่อนอีก 1 คน', x0, 512, w, 58, { size: 23, off: !ok }, function () { if (ok) room.start(); }); else T(c, 'รอเจ้าของห้องกดเริ่ม', X, 544, 19, '#fff', 'center');
  }
  var cnt = 0, al = false;
  function race(dt) {
    room.progress(K.progress(s), s.pts); if (room.count !== cnt) { SOUND.play(room.count ? 'count' : 'go'); cnt = room.count; if (!cnt) al = false; }
    if (room.alone && !al) { al = true; shout('เพื่อนออกไปหมดแล้ว', 'คุณชนะ เล่นต่อจนจุดบั้งไฟได้เลย', TEAL, 4); } var T0 = raceT(); if (!bell.have && T0 >= bell.next && !room.alone) { bell.have = 1; shout('ได้กระดิ่งควาย!', 'แตะแถบเพื่อน แล้วเลือกคนที่จะส่งไปหา', '#6a3fa0', 3); SOUND.play('bell'); }
  }
  function track(x0, w, y, dt) { // ทางเดียวรวมหน้าทุกคน แตะเพื่อกางรายชื่อ
    var L = room.rivals(), can = bell.have && !room.alone, pw = w - (can ? 92 : 30);
    btn('friends', '', x0, y, w, 27, { col: can ? '#6a3fa0' : '#7c1843', say: can ? 'เลือกเพื่อนที่จะส่งควายไปหา' : 'ดูเพื่อนที่แข่งกันอยู่' }, function () { friends = !friends; }); A.rr(c, x0 + 12, y + 10, pw - 6, 7, 3.5, 'rgba(255,255,255,.28)'); A.put(c, A.dish('rocket'), x0 + 12 + pw, y + 13, 0.8);
    var F = L.filter(function (q) { return !q.out; }).map(function (q) { return { p: q.p, k: skin(looks(q.c), q.w)[0] }; }).concat({ p: K.progress(s), k: s.skin[0], me: 1 }).sort(function (a, b) { return a.p - b.p || (a.me ? 1 : -1); }), gp = 19, i; // หน้าที่ซ้อนกันขยับออกให้เห็นครบทุกคน
    F.forEach(function (q) { q.x = x0 + 20 + (pw - 34) * q.p; }); for (i = 1; i < F.length; i++) if (F[i].x < F[i - 1].x + gp) F[i].x = F[i - 1].x + gp; var ov = F[F.length - 1].x - (x0 + pw - 6); if (ov > 0) for (i = F.length - 1; i >= 0; i--) { var mxx = x0 + pw - 6 - (F.length - 1 - i) * gp; if (F[i].x > mxx) F[i].x = mxx; }
    F.forEach(function (q) { if (!q.me) face(q.k, q.x, y + 13, '#fff'); }); F.forEach(function (q) { if (q.me) { A.ell(c, q.x, y + 13, 15, 15, '#fff'); face(q.k, q.x, y + 13, GOLD); } }); if (can) T(c, 'ส่งควาย', x0 + w - 10, y + 20, 15, '#ffe08a', 'right');
    y += 36; return friends && !paused ? rivals(x0, w, y, L) : y;
  }
  function rivals(x0, w, y, L) {
    L.forEach(function (q, i) {
      var can = bell.have && room.canHit(q, bell.lastTo) && !room.alone, h = 32; btn('r' + i, '', x0, y, w, h, { col: can ? '#6a3fa0' : '#6b2a4c', say: (can ? 'ส่งควายไปหา ' : '') + (q.n || 'เพื่อน') }, function () { if (!can) { if (bell.have) note(q.s > 0 ? 'เพิ่งโดนควาย รออีก ' + q.s + ' วิ' : 'ส่งหาคนนี้ตอนนี้ไม่ได้'); else friends = false; return; } room.send(q.id); friends = false; bell.have = 0; bell.lastTo = q.id; bell.next = raceT() + (room.last() ? C.online.bellLast : C.online.bell); note('ส่งควายไปหา ' + (q.n || 'เพื่อน') + ' แล้ว'); SOUND.play('moo'); });
      c.save(); c.beginPath(); c.rect(x0 + 4, y, 30, h); c.clip(); A.put(c, A.man(skin(looks(q.c), q.w)[0], { fr: 1, arm: 'down' }), x0 + 19, y + 50, 0.62); c.restore(); fitT(q.n || 'เพื่อน', x0 + 38, y + 22, 15, '#fff', 92); var bx = x0 + 136, bw = w - 136 - 88; A.rr(c, bx, y + 11, bw, 10, 5, 'rgba(255,255,255,.25)'); A.rr(c, bx, y + 11, Math.max(8, bw * q.p), 10, 5, GOLD);
      T(c, q.out ? 'ออก' : q.weak ? 'หลุด' : can ? 'ส่งควาย' : (q.g || 0) + ' แต้ม', x0 + w - 10, y + 22, 15, can ? '#ffe08a' : '#fff', 'right'); y += h + 9;
    }); return y;
  }

  /* ---------- นิ้วกับแป้นพิมพ์ ---------- */
  function pt(e) { return { x: e.clientX / u, y: e.clientY / u }; }
  function hitB(q) { for (var i = B.length - 1; i >= 0; i--) { var b = B[i]; if (q.x > b.x - 4 && q.x < b.x + b.w + 4 && q.y > b.y - 4 && q.y < b.y + b.h + 4) return b; } return null; }
  cv.addEventListener('pointerdown', function (e) { if (e.cancelable) e.preventDefault(); SOUND.start(); var q = pt(e), b = hitB(q); if (b) { press = { id: b.id, pid: e.pointerId }; return; } if (scene === 'play' && !stick) { stick = { id: e.pointerId, ox: q.x, oy: q.y, x: q.x, y: q.y }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } } if (scene === 'launch' && sT > 1.5) sT = 6.3; if (scene === 'wedding' && sT > 0.7) go('result'); });
  cv.addEventListener('pointermove', function (e) { if (stick && e.pointerId === stick.id) { var q = pt(e); stick.x = q.x; stick.y = q.y; var dx = q.x - stick.ox, dy = q.y - stick.oy, d = Math.hypot(dx, dy); if (d > 62) { stick.ox += dx * (1 - 62 / d); stick.oy += dy * (1 - 62 / d); } } });
  function up(e) { SOUND.start(); if (stick && e.pointerId === stick.id) stick = null; if (press && press.pid === e.pointerId) { var b = hitB(pt(e)), id = press.id; press = null; if (b && b.id === id && e.type !== 'pointercancel') fire(id); } }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'dblclick', 'contextmenu'].forEach(function (n) { document.addEventListener(n, function (e) { if (n === 'touchend') SOUND.start(); if (e.target === box) return; if (typing() && n === 'touchend') box.blur(); if (e.cancelable && n !== 'touchstart') e.preventDefault(); }, { passive: false }); });
  addEventListener('keydown', function (e) { if (typing()) return; kb[e.key] = true; if (/^Arrow/.test(e.key)) e.preventDefault(); if (e.key === 'Escape' && scene === 'play') paused = !paused; }); addEventListener('keyup', function (e) { kb[e.key] = false; }); addEventListener('blur', function () { kb = {}; stick = null; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (scene === 'play' && !room) paused = true; stick = null; SOUND.pause(true); } else { if (room) awake(true); SOUND.pause(false); last = 0; } });
  addEventListener('resize', fit); addEventListener('hashchange', function () { if (linkCode() && !room && /home|online|join/.test(scene)) { joinErr = ''; go('online'); } });

  /* ---------- วงรอบ ---------- */
  var VIEWS = { home: home, play: play, launch: launch, result: result, wedding: wedding, couple: coupleView, badges: badgesView, cast: cast, edit: editor, online: online, join: joinView, room: roomView };
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt; sT += dt; if (Math.abs((self.innerWidth || W) - W) > 1 || Math.abs((self.innerHeight || H) - H) > 1) fit();
    c.setTransform(u * D, 0, 0, u * D, 0, 0); B = []; if (room) room.tick(); VIEWS[scene](dt);
    if (toast) { toast.t -= dt; T(c, toast.s, V.VW / 2, V.VH - 30, 16, '#fff', 'center', FONT, '#4a1528', 6); if (toast.t <= 0) toast = null; }
    syncKeys(); requestAnimationFrame(frame);
  }
  function boot(d) {
    fit(); SOUND.set(soundOn); if (document.fonts && document.fonts.load) { document.fonts.load('500 20px Mitr', 'กA1'); document.fonts.load('40px Chonburi', 'ก'); }
    if (d && d.s) { try { s = d.s; s.r = K.rng((s.seed + Math.floor(s.t * 30)) | 0); pat = s.pat || pat; s.skin = skin(s.who); if (!s.tally) s.tally = {}; SCENE.reset(); bell = { have: 0, next: 1e9 }; go('play'); paused = true; moved = 1; } catch (e) { s = null; } }
    if (scene === 'home' && linkCode()) go('online'); requestAnimationFrame(frame);
  }
  var hot = self.claude && self.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { if (scene !== 'play' || !s || room) return {}; var q = {}; for (var k in s) if (k !== 'r' && k !== 'fx' && k !== 'goal') q[k] = s[k]; q.fx = []; q.goal = null; return { s: JSON.parse(JSON.stringify(q)) }; });
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  self.GAME = { get s() { return s; }, get scene() { return scene; }, get buttons() { return B; }, get room() { return room; }, get u() { return u; } };
})();
