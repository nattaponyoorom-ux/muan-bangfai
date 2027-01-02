// กติกาของเกมทั้งหมด ไม่ยุ่งกับหน้าจอหรือเสียง จึงเอาไปจำลองเล่นนอกเบราว์เซอร์ได้
var CORE = (function (C, ROUND) {
  var rng = ROUND.rng, PW = C.power;
  var KINDS = ['rice', 'somtam', 'fish', 'chicken'];
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function between(r, p) { return p[0] + r() * (p[1] - p[0]); }

  function create(o) {
    o = o || {};
    var d = ROUND.make(o.seed || 1, o.rules || 3), r = rng(o.seed || 1), s = {
      seed: o.seed || 1, r: r, t: 0, rules: d.rules, d: d, m: d.map, theme: d.theme, pow: {}, offer: d.offers.length ? 0 : -1, picks: [], size: 1, mue: 0, windX: 0, sold30: 0, ask: null, pouch: null, boat: null, nagas: [], flock: [], invite: null, mini: null, away: 0, rainT: 6, birdT: 0, high: 0, land: 0, online: !!o.online, who: o.who || ['fai'], lead: o.lead || 'fai',
      p: { x: -4, y: -1.6, dir: 0, moving: false, stack: [], money: 0, stun: 0, safe: 0, mud: 0, mudT: 0, slipT: 0, boost: 0, boostV: 1, soot: 0, gT: 0, dT: 0 },
      own: {}, paid: {}, dwell: 0, dwellId: null, stalls: {}, helpers: [], drops: [],
      bamboo: 0, launch: 0, done: false, doneAt: 0, built: 0,
      buffalo: [], thief: null, stray: null, spicy: null, hoarder: null, muddle: null, parade: null, tip: 0, scare: 0,
      truck: null, next: {}, quiet: 0, pride: null, pts: 0, tally: {}, top: 0, chain: 0, chainT: 0, best: 0, haul: 0, haulT: -9, fx: [], cid: 0, sold: 0, earned: 0, hits: 0, goal: null
    };
    KINDS.forEach(function (k) { s.stalls[k] = { id: k, open: k === d.order[0], raw: 0, cash: 0, line: [], cook: 0, spawn: 0.5, x: d.map.stalls[k].x, y: d.map.stalls[k].y }; });
    if (d.rules > 1) { var q = d.map.sources[d.order[0]]; s.p.x = q.x * 0.35; s.p.y = -1.9; if (d.theme === 'herd') s.next.buffalo = d.events.buffalo.first + 14; } total(s);
    return s;
  }
  function poles(s) { return s.rules > 1 ? C.rockets[s.size].bamboo : C.bamboo; }
  function total(s) { s.total = s.d.tiles.reduce(function (a, t) { return a + (t.main ? t.cost : 0); }, 0) + poles(s) * BVAL; }
  function tileOf(s, id) { for (var i = 0; i < s.d.tiles.length; i++) if (s.d.tiles[i].id === id) return s.d.tiles[i]; return null; }
  function has(s, id) { return id === 'bamboo' ? s.bamboo >= poles(s) : !!s.own[id]; }
  // พรพญาแถนกับขนาดบั้งไฟ: หน้าจอถาม แล้วเรียกสองตัวนี้
  function bless(s, id) { var l = s.d.offers[s.offer]; if (!l || l.indexOf(id) < 0) return; s.pow[id] = 1; s.picks.push(id); s.offer = -1; if (id === 'gold') s.next.buffalo = Math.min(s.next.buffalo || 1e9, s.t + 5); if (id === 'rain') s.rainT = 3; }
  function resize(s, n) { var q = C.rockets[n]; if (!q || s.bamboo || s.paid.master) return; s.size = n; s.d.tiles.forEach(function (t) { if (t.id === 'master') t.cost = Math.round(1800 * q.cost / 50) * 50; if (t.id === 'deco') t.cost = Math.round(2400 * q.cost / 50) * 50; }); total(s); }
  function visible(s) {
    return s.d.tiles.filter(function (t) { return !s.own[t.id] && (!t.after || has(s, t.after)) && (!t.need || has(s, t.need)); });
  }
  function cap(s) { if (s.pow.big) return PW.big; var n = C.basket[s.own.basket3 ? 3 : s.own.basket2 ? 2 : s.own.basket1 ? 1 : 0]; return s.pow.twin ? Math.ceil(n * PW.twinCap) : n; }
  function speed(s) {
    var v = C.player.speed * C.shoes[s.own.shoes2 ? 2 : s.own.shoes1 ? 1 : 0];
    if (s.p.boost > 0) v *= s.p.boostV;
    if (s.p.mud) v *= C.mud.slow; if (s.p.sticky > 0) v *= C.pranks.sticky.slow;
    if (s.pow.run) v *= 1 + PW.run * Math.min(1, (s.p.run || 0) / PW.runIn);
    if (s.pow.big) v *= 1 - PW.bigSlow * Math.min(1, Math.max(0, s.p.stack.length - 14) / (PW.big - 14));
    return v;
  }
  function fx(s, k, d) { d = d || {}; d.k = k; if (s.fx.length < 200) s.fx.push(d); }

  // แต้มม่วน: ได้อย่างเดียว ไม่มีหัก แต่ละอย่างมีเพดานครั้ง
  function score(s, why, extra) {
    var w = C.points[why], q = s.tally[why] || (s.tally[why] = { n: 0, p: 0 }), n = w.p + (extra || 0); q.n++; if (q.n > w.max) return;
    q.p += n; s.pts += n; fx(s, 'score', { why: why, n: n });
  }

  // ความคืบหน้า 0 ถึง 1: นับเฉพาะของที่จำเป็นต่อการจุดบั้งไฟ
  var BVAL = 15;
  function progress(s) {
    if (s.done && !s.early) return 1;
    var v = Math.min(s.bamboo, poles(s)) * BVAL;
    s.d.tiles.forEach(function (t) { if (t.main) v += s.own[t.id] ? t.cost : (s.paid[t.id] || 0); });
    return Math.min(0.99, Math.pow(v / s.total, 0.35)); // ยกกำลังให้แถบเดินใกล้เคียงเวลาจริง เพราะช่วงท้ายหาเงินได้ไวกว่าช่วงแรก
  }

  function buy(s, t) {
    s.own[t.id] = s.t; fx(s, 'buy', { id: t.id, x: t.x, y: t.y });
    if (t.id.slice(0, 2) === 's_') s.stalls[t.id.slice(2)].open = true;
    if (t.id.slice(0, 2) === 'h_') {
      var k = t.id.slice(2), src = s.m.sources[k];
      s.helpers.push({ k: k, x: t.x, y: t.y, n: 0, st: 'go', gT: 0, tx: src.x, ty: src.y, moving: true });
    }
    if (t.id === 'truck') s.truck = { t: 4, load: null, x: s.m.home.x, y: s.m.home.y, st: 'park' };
    var E = s.d.events, n, i = s.d.order.indexOf(t.id.slice(2));
    for (n in E) if (E[n].after === t.id) s.next[n] = Math.min(s.next[n] > s.t ? s.next[n] : 1e9, s.t + E[n].first);
    if (s.rules > 1 && t.id.slice(0, 2) === 's_' && i > 1) { s.offer = i - 1; fx(s, 'offer', {}); }
    if (s.rules > 1 && t.id === 'pad') fx(s, 'size', {});
  }

  function scatter(s, n) {
    var p = s.p, i, a;
    n = Math.min(n, p.stack.length);
    for (i = 0; i < n; i++) { a = s.r() * 6.283; s.drops.push({ k: p.stack.pop(), x: clampX(p.x + Math.cos(a) * (0.9 + s.r())), y: clampY(p.y + Math.sin(a) * (0.9 + s.r()), s), t: 12, hold: 0.9, fx: p.x, fy: p.y }); }
    return n;
  }
  function clampX(x) { return Math.max(C.bounds.x0, Math.min(C.bounds.x1, x)); }
  function clampY(y, s) { return Math.max(C.bounds.y0, Math.min(s && s.m.y1 || C.bounds.y1, y)); }

  function movePlayer(s, dt, ix, iy) {
    var p = s.p, m = Math.hypot(ix, iy), v;
    p.moving = false;
    ['stun', 'safe', 'boost', 'soot', 'mudT', 'slipT', 'sticky', 'smoke'].forEach(function (k) { if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); });
    p.mud = inMud(s, p) ? 1 : 0;
    if (p.mud) {
      if (!p.mudT) fx(s, 'mud', { x: p.x, y: p.y });
      p.mudT = 8;
      if (p.stack.length >= C.mud.slipAt && !p.slipT && !p.stun) {
        p.slipT = C.mud.again; p.stun = C.mud.stun; fx(s, 'slip', { x: p.x, y: p.y, n: scatter(s, C.mud.drop) });
      }
    }
    if (s.theme === 'wind') { var g = Math.sin(s.t * 0.42 + s.seed % 7); s.windX = Math.abs(g) < 0.25 ? 0 : g > 0 ? 1 : -1; }
    if (p.stun > 0 || m < 0.05) { p.still = (p.still || 0) + dt; if (p.still > 0.35 || p.stun > 0) p.run = 0; return; }
    p.still = 0; p.run = Math.min(PW.runIn, (p.run || 0) + dt);
    if (m > 1) { ix /= m; iy /= m; }
    v = speed(s) * dt; p.x += ix * v + s.windX * C.themes.wind.push * Math.min(1, m) * dt; p.y += iy * v; p.dir = Math.atan2(iy, ix); p.moving = true;
    pushOut(s, p); p.x = clampX(p.x); p.y = clampY(p.y, s);
  }
  function inMud(s, p) { for (var i = 0; i < s.m.muds.length; i++) { var q = s.m.muds[i]; if (Math.hypot(p.x - q.x, (p.y - q.y) * 1.2) < q.r) return q; } return null; }
  function pushOut(s, p) { // หนองน้ำเดินทะลุไม่ได้
    var q = s.m.pond, ex = (p.x - q.x) / q.rx, ey = (p.y - q.y) / q.ry, d = Math.hypot(ex, ey);
    if (d < 1) { d = d || 0.01; p.x = q.x + ex / d * q.rx; p.y = q.y + ey / d * q.ry; }
  }

  function work(s, dt) { // เก็บของ ส่งของ เก็บเงิน จ่ายเงิน
    var p = s.p, k, i, st, full = p.stack.length >= cap(s), src;
    if (p.stun > 0) return;
    // เก็บของสด
    var at = null;
    var M = s.m, far = s.pow.mag && !p.moving ? PW.mag : 1, bd = 1e9, dd, near = C.player.pickReach, bn = poles(s);
    for (k in M.sources) {
      if (k === 'bamboo' ? !(s.own.pad && !s.own.master && s.bamboo + count(p.stack, 'bamboo') < bn) : !s.stalls[k].open) continue;
      dd = dist(p, M.sources[k]); if (dd < M.sources[k].r * far && (far === 1 || dd / M.sources[k].r < bd)) { at = k; bd = dd / M.sources[k].r; }
    }
    s.at = at;
    // เดินผ่านเฉยๆ เก็บช้าลง จะได้ไม่เผลอเต็มตะกร้า
    if (at && !full) { p.gT += dt * (s.pow.twin ? 2 : 1) * (p.moving && s.rules > 1 && !s.pow.run ? 0.5 : 1); if (p.gT >= s.d.goods[at].gather * (s.theme === 'mud' ? C.themes.mud.gather : 1)) { p.gT = 0; p.stack.push(at); fx(s, 'pick', { it: at, x: p.x, y: p.y }); } }
    else if (!at) p.gT = 0;
    if (at && full && !s.fullT) { s.fullT = 2; fx(s, 'full', {}); }
    if (s.fullT > 0) s.fullT = Math.max(0, s.fullT - dt);
    if (p.stack.length > s.top) s.top = p.stack.length;
    // ของที่หล่น
    for (i = s.drops.length - 1; i >= 0; i--) {
      var d = s.drops[i]; d.t -= dt; d.hold -= dt;
      if (d.t <= 0) s.drops.splice(i, 1);
      else if (d.hold <= 0 && p.stack.length < cap(s) && dist(p, d) < (s.pow.mag ? 2.4 : 0.95)) { s.drops.splice(i, 1); p.stack.push(d.k); fx(s, 'pick', { it: d.k, x: p.x, y: p.y }); }
    }
    // ส่งของเข้าร้าน กับรับเงิน
    p.dT -= dt;
    for (k in s.stalls) {
      st = s.stalls[k]; if (!st.open) continue;
      if (dist(p, { x: st.x - 0.7, y: -4.5 }) < C.player.dropReach && p.dT <= 0 && st.raw < C.rawMax) {
        i = p.stack.lastIndexOf(k);
        if (i >= 0) { p.stack.splice(i, 1); st.raw++; p.dT = 0.05; fx(s, 'drop', { it: k, x: st.x, y: st.y }); s.haul = s.t - s.haulT > 2.5 ? 1 : s.haul + 1; s.haulT = s.t; if (s.haul === C.points.load) score(s, 'haul'); }
      }
      if (st.cash > 0 && dist(p, { x: st.x + 1, y: -4.3 }) < (s.pow.mag ? PW.cashReach : near)) {
        var g = Math.min(st.cash, Math.max(1, Math.ceil(st.cash * 7 * dt)));
        st.cash -= g; p.money += g; fx(s, 'cash', { n: g, x: st.x + 1, y: -4.3 });
      }
    }
    // ส่งไม้ไผ่
    if (s.own.pad && !s.own.master && p.dT <= 0 && s.bamboo < bn && dist(p, M.pad) < M.pad.r + 0.5) {
      i = p.stack.lastIndexOf('bamboo');
      if (i >= 0) { p.stack.splice(i, 1); s.bamboo++; p.dT = 0.07; fx(s, 'bamboo', { n: s.bamboo, x: M.pad.x, y: M.pad.y }); if (s.bamboo === bn) { fx(s, 'bambooDone', {}); noMore(s); } }
    }
    // แผ่นปลดล็อก
    var on = null;
    visible(s).forEach(function (t) { if (dist(p, t) < 0.95) on = t; });
    if (on && on.id === s.dwellId) s.dwell += dt; else { s.dwell = 0; s.dwellId = on ? on.id : null; }
    if (on && s.dwell > C.payDelay && p.money > 0) {
      var left = on.cost - (s.paid[on.id] || 0), pay = Math.min(left, p.money, Math.max(1, Math.ceil(on.cost * 0.9 * dt)));
      p.money -= pay; s.paid[on.id] = (s.paid[on.id] || 0) + pay; fx(s, 'pay', { x: on.x, y: on.y });
      if (s.paid[on.id] >= on.cost) buy(s, on);
    }
    // จุดบั้งไฟ
    if (s.own.deco) {
      if (dist(p, M.pad) < M.pad.r) { s.launch += dt; if (s.launch >= (s.rules > 1 ? C.goLaunch : C.launchHold)) lift(s); }
      else s.launch = Math.max(0, s.launch - dt * 2);
    }
  }
  function lift(s) { // จุดบั้งไฟ: ครบแล้ว หรือหมดเวลาในห้องแข่งก็จุดเท่าที่ทำได้
    if (s.done) return; s.early = !s.own.deco; s.done = true; s.doneAt = s.t; if (!s.early && (!s.online || s.rules > 1)) score(s, 'fin', s.online ? 0 : C.points.left * Math.max(0, Math.ceil(C.points.until - s.t))); fx(s, 'launch', {});
  }
  function powder(s, n, x, y) { if (s.rules > 2) n = Math.min(n, C.fuel.bagMax - s.mue); if (n <= 0) return; s.mue += n; fx(s, 'powder', { n: n, x: x == null ? s.p.x : x, y: y == null ? s.p.y : y }); }
  // หมื่อในบั้งไฟมาจากไหนบ้าง: ทำงานบุญได้ดีแค่ไหน บั้งไฟก็ขึ้นได้สูงแค่นั้น
  function fuel(s, first) {
    var F = C.fuel, q = C.rockets[s.size], l = [], part = s.early ? F.part + (1 - F.part) * Math.max(0, Math.min(1, (progress(s) - 0.4) / 0.6)) : 1;
    l.push([q.name + (s.early ? ' ยังไม่เสร็จ' : ''), Math.round(q.fuel * part)]); var n = Math.min(F.pointMax, Math.round(Math.max(0, s.pts) * F.perPoint)); if (n) l.push(['แต้มม่วน', n]); if (s.mue) l.push(['หมื่อที่เก็บได้', s.mue]);
    if (s.online ? first : !s.early && s.doneAt <= F.soonT) l.push([s.online ? 'จุดก่อนเพื่อน' : 'จุดไว', s.online ? F.first : F.soon]); return l;
  }
  function landed(s, h) { // บั้งไฟตกแล้ว นับความสูงเป็นแต้ม
    s.high = Math.round(h); if (!s.online) score(s, 'high', Math.round(s.high / 10)); s.land = 1;
  }
  function skyStars(h) { var n = 1; if (h >= C.skyStars[1]) n = 2; if (h >= C.skyStars[2]) n = 3; return n; }
  function noMore(s) { // ครบแล้ว ไม้ไผ่ที่เกินหายไป จะได้ไม่ค้างเต็มตะกร้า
    var f = function (k) { return k !== 'bamboo'; };
    s.p.stack = s.p.stack.filter(f); s.drops = s.drops.filter(function (d) { return d.k !== 'bamboo'; });
  }
  function count(a, k) { var n = 0, i; for (i = 0; i < a.length; i++) if (a[i] === k) n++; return n; }

  function stalls(s, dt) {
    var c = C.customers, k, i, st, u, every;
    if (s.tip > 0) s.tip -= dt; if (s.scare > 0) s.scare -= dt; else if (s.chainT > 0) { s.chainT -= dt; if (s.chainT <= 0) s.chain = 0; }
    for (k in s.stalls) {
      st = s.stalls[k]; if (!st.open) continue;
      every = c.every * (s.own.stage ? C.stage.faster : 1) * (s.theme === 'crowd' ? C.themes.crowd.every : 1);
      st.spawn -= dt;
      var waiting = st.line.filter(function (u) { return u.st !== 'leave'; });
      if (st.spawn <= 0 && waiting.length < (s.theme === 'crowd' ? C.themes.crowd.line : c.line)) {
        st.spawn = every * (0.75 + s.r() * 0.5);
        var pair = s.r() < c.couple && s.t > 40;
        u = { id: ++s.cid, pair: pair, look: Math.floor(s.r() * 1e6), want: Math.round(between(s.r, c.want)) + (s.own.stage ? C.stage.more : 0), got: 0, x: st.x + (s.r() < 0.5 ? -4 : 4), y: -13.5, wait: 0, st: 'come' };
        if (s.t < 20) u.want = Math.min(2, u.want);
        if (pair) u.want *= c.coupleWant;
        st.line.push(u);
      }
      var n = 0;
      for (i = 0; i < st.line.length; i++) {
        u = st.line[i];
        if (u.st === 'leave') { go(u, { x: u.ox, y: -14 }, c.walk * 1.15 * dt); if (u.y < -13.7) { st.line.splice(i, 1); i--; } continue; }
        var ty = st.y - 1.5 - n * 1.15; n++;
        if (go(u, { x: st.x - 0.2, y: ty }, c.walk * dt) && u.st === 'come') u.st = 'wait';
        if (u.st === 'wait' && s.scare <= 0) {
          u.wait += dt;
          if (u.wait > (s.theme === 'crowd' ? C.themes.crowd.patience : c.patience) && s.t > c.firstFree && !(n === 1 && st.raw > 0)) { u.st = 'leave'; u.sad = true; u.ox = st.x - 4; fx(s, 'sad', { x: u.x, y: u.y }); }
        }
      }
      // ปรุงและขาย: ขบวนผีตาโขนได้ก่อน แล้วค่อยคนหน้าแถว
      var par = s.parade && s.parade.k === k && s.parade.st === 'buy' ? s.parade : null, front = null;
      if (!par) for (i = 0; i < st.line.length && !front; i++) if (st.line[i].st === 'wait') front = st.line[i]; else if (st.line[i].st === 'come') break;
      st.busy = false;
      if (st.raw > 0 && (par || front) && s.scare <= 0) {
        st.hot = !!s.pow.cook && Math.abs(s.p.x - st.x) < 1.9 && s.p.y < -2.9; st.busy = true; st.cook += dt * (st.hot ? PW.cook : 1);
        if (st.cook >= s.d.goods[k].cook) {
          st.cook = 0; st.raw--; s.sold++; s.chain++; s.chainT = C.points.gap; if (s.chain > s.best) s.best = s.chain; if (s.chain % C.points.every === 0 || C.points.early.indexOf(s.chain) >= 0) score(s, 'chain');
          if (s.pow.fuse && s.sold % PW.fuse === 0 && s.sold30 < PW.fuseMax) { s.sold30 += PW.fuseN; powder(s, PW.fuseN, st.x, -4.4); }
          var pay = s.d.goods[k].price * (s.pow.combo ? 1 + Math.min(PW.comboMax, s.chain / PW.combo) : 1) * (par ? s.d.events.parade.pay : front.pair ? c.couplePay : 1) * (s.tip > 0 ? C.events.stray.tip : 1);
          pay = Math.round(pay); st.cash += pay; s.earned += pay; fx(s, 'sell', { it: k, n: pay, x: st.x, y: st.y });
          u = par || front; u.got++;
          if (u.got >= u.want) { if (par) { par.st = 'leave'; score(s, 'khon'); } else { u.st = 'leave'; u.ox = st.x + (u.id % 2 ? 4 : -4); } fx(s, 'happy', { x: u.x, y: u.y }); }
        }
      }
    }
  }
  function go(o, q, v) { var d = dist(o, q); if (d <= v) { o.x = q.x; o.y = q.y; o.moving = false; return true; } o.x += (q.x - o.x) / d * v; o.y += (q.y - o.y) / d * v; o.face = q.x - o.x; o.moving = true; return false; }

  function helpers(s, dt) {
    s.helpers.forEach(function (h) {
      var st = s.stalls[h.k], src = s.m.sources[h.k], fast = h.hot > 0 ? PW.hotV : 1, v = C.helper.speed * dt * fast; if (h.hot > 0) h.hot -= dt; else if (s.pow.help && dist(h, s.p) < 0.95) { h.hot = PW.hot; fx(s, 'hot', { x: h.x, y: h.y }); }
      if (h.st === 'go') { if (go(h, { x: src.x + 0.9, y: src.y - 0.5 }, v)) h.st = 'pick'; }
      else if (h.st === 'pick') {
        h.gT += dt * fast; if (h.gT > s.d.goods[h.k].gather * C.helper.slow) { h.gT = 0; h.n++; }
        if (h.n >= C.helper.cap) h.st = 'back';
      } else if (h.st === 'back') { if (go(h, { x: st.x - 1.5, y: -4.6 }, v) && st.raw < C.rawMax - 20) { st.raw += h.n; h.n = 0; h.st = 'go'; } }
      pushOut(s, h);
    });
    var T = s.truck;
    if (T) {
      T.t -= dt;
      if (T.st === 'park' && T.t <= 0) {
        T.plan = KINDS.filter(function (k) { return s.stalls[k].open; }).sort(function (a, b) { return s.stalls[a].raw - s.stalls[b].raw; }).slice(0, C.truck.stalls);
        T.st = 'go'; T.i = 0; fx(s, 'truck', {});
      } else if (T.st === 'go') {
        var k = T.plan[T.i];
        if (!k) { if (go(T, s.m.home, 5 * dt)) { T.st = 'park'; T.t = C.truck.every; } }
        else if (go(T, { x: s.stalls[k].x, y: -3.2 }, 5 * dt)) { s.stalls[k].raw = Math.min(C.rawMax, s.stalls[k].raw + C.truck.load); fx(s, 'unload', { it: k, x: s.stalls[k].x, y: s.stalls[k].y }); T.i++; }
      }
    }
  }

  function addBuffalo(s, from) {
    var side = s.p.x > 0 ? -1 : 1;
    s.buffalo.push({ x: side * 10.5, y: clampY(s.p.y + 1, s), st: 'warn', t: (s.d.events.buffalo || C.events.buffalo).warn, from: from || null, face: -side });
    fx(s, 'buffalo', { from: from || null });
  }
  function threat(s) { return s.buffalo.length || s.thief || s.stray || s.hoarder || s.muddle; }
  function boost(s, v, d) { // แรงวิ่งไม่ซ้อนกัน อันที่แรงกว่าอยู่ต่อ
    if (s.p.boost > 0 && s.p.boostV > v) return; s.p.boostV = v; s.p.boost = d;
  }
  function events(s, dt) {
    var E = s.d.events, p = s.p, n, i;
    if (s.quiet > 0) s.quiet -= dt;
    for (n in s.next) {
      if (s.t < s.next[n]) continue;
      var bad = n === 'buffalo' || n === 'chicken' || n === 'stray' || n === 'hoarder' || n === 'muddle';
      if (bad && (threat(s) || s.quiet > 0 || s.away) || (n === 'ask' || n === 'boat') && (s.ask || s.boat) || (n === 'drum' || n === 'race') && (s.invite || s.mini)) continue;
      if (n === 'pride' && s.parade || n === 'parade' && s.pride) continue; // ขบวนมาทีละขบวน
      s.next[n] = s.t + between(s.r, n === 'buffalo' && s.pow.gold ? PW.goldEvery : E[n].every);
      if (bad) s.quiet = C.events.gap * (s.theme === 'herd' || s.pow.gold ? 0.5 : 1);
      if (n === 'ask') newAsk(s);
      if (n === 'drum' || n === 'race') { var iq = n === 'drum' ? { x: s.m.t.stage.x + (s.m.river ? (s.m.flip ? -1.7 : 1.7) : 0), y: s.m.t.stage.y - (s.m.river ? 1 : 0) } : spot(s, 2.5); s.invite = { k: n, x: iq.x, y: iq.y, t: E[n].stay, in: 0 }; fx(s, 'invite', { it: n }); }
      if (n === 'naga') { var nn = Math.round(between(s.r, E.naga.n)), nx = (s.r() * 2 - 1) * 5.5, nd = s.p.x > nx ? -1 : 1; if (Math.abs(nx) > 3) nd = nx > 0 ? -1 : 1; for (i = 0; i < nn; i++) { s.nagas.push({ x: clampX(nx), t: -i * E.naga.gap }); nx += nd * (2 + s.r() * 0.9); if (Math.abs(nx) > 7.4) { nd = -nd; nx += nd * 4; } } fx(s, 'naga', { n: nn }); }
      if (n === 'boat') { var bo = KINDS.filter(function (k) { return s.stalls[k].open; }), bk = bo[Math.floor(s.r() * bo.length)]; s.boat = { k: bk, n: Math.max(8, Math.min(26, Math.round(Math.min(cap(s), 24) * (0.9 + s.r() * 0.3)))), got: 0, x: s.m.dock.x > 0 ? 15 : -15, st: 'come', t: E.boat.stay, dT: 0 }; fx(s, 'boat', { it: bk, n: s.boat.n }); }
      if (n === 'buffalo') addBuffalo(s);
      if (n === 'chicken') {
        var best = null; KINDS.forEach(function (k) { if (s.stalls[k].open && s.stalls[k].raw >= 3 && (!best || s.stalls[k].raw > s.stalls[best].raw)) best = k; });
        if (best) { s.thief = { k: best, x: s.stalls[best].x + 6 * (s.stalls[best].x > 0 ? -1 : 1), y: 3, st: 'come', n: 0, t: 0 }; fx(s, 'thief', { it: best }); }
        else s.next[n] = s.t + 15;
      }
      if (n === 'stray') { s.stray = { t: 0, x: -9, y: 2 + s.r() * 5, a: 0, hit: false }; s.scare = E.stray.scare; fx(s, 'stray', {}); }
      if (n === 'hoarder') { s.hoarder = { x: s.p.x > 0 ? -9 : 9, y: 2 + s.r() * 5, st: 'stroll', t: E.hoarder.stay, turn: 0, tx: 0, ty: 2 }; fx(s, 'hoarder', {}); }
      if (n === 'muddle') { s.muddle = { x: s.r() < 0.5 ? -3.6 : 0, y: -3.7, t: E.muddle.last }; fx(s, 'muddle', {}); }
      if (n === 'pride') { s.pride = { x: -11.5, y: -2.7, with: 0, joined: false }; fx(s, 'pride', {}); }
      if (n === 'spicy') s.spicy = { x: -1.8 + (s.r() * 4 - 2), y: -2 + s.r() * (s.rules > 1 ? 1.2 : 3), t: E.spicy.stay };
      if (n === 'parade') {
        var ks = KINDS.filter(function (k) { return s.stalls[k].open; }), k = ks[Math.floor(s.r() * ks.length)];
        s.parade = { k: k, x: -13, y: -12.6, st: 'come', want: E.parade.want, got: 0, t: E.parade.stay, mask: 0 }; fx(s, 'parade', { it: k });
      }
    }
    // ควาย
    for (i = s.buffalo.length - 1; i >= 0; i--) {
      var b = s.buffalo[i], B = E.buffalo || C.events.buffalo; b.t -= dt;
      if (b.st === 'warn') { if (b.t <= 0) { b.st = 'chase'; b.t = B.chase; } }
      else if (b.st === 'chase') {
        go(b, p, B.speed * dt); pushOut(s, b);
        if (inMud(s, b)) { var bp = B.mudPay; if (s.pow.gold) { n = 0; KINDS.forEach(function (k) { if (s.stalls[k].open) n++; }); bp += PW.goldPay[Math.min(2, Math.max(0, n - 2))]; } b.st = 'mud'; b.t = 5; p.money += bp; s.earned += bp; fx(s, 'buffaloMud', { x: b.x, y: b.y, n: bp }); score(s, 'mud'); }
        else if (dist(b, p) < B.hit && p.safe <= 0 && !s.away) {
          var lost = scatter(s, Math.min(B.dropMax, Math.ceil(p.stack.length * B.drop)));
          p.stun = B.stun; p.safe = B.safe; s.hits++; b.st = 'home'; b.t = 6; fx(s, 'hit', { n: lost, x: p.x, y: p.y });
        } else if (b.t <= 0) { b.st = 'home'; b.t = 6; fx(s, 'tired', { x: b.x, y: b.y }); score(s, 'dodge'); }
      } else if (b.st === 'mud') { if (b.t <= 0) { b.st = 'home'; b.t = 6; } }
      else { go(b, { x: b.x > 0 ? 12 : -12, y: b.y }, 2.6 * dt); if (Math.abs(b.x) > 10.8 || b.t <= 0) s.buffalo.splice(i, 1); }
    }
    // ไก่จอมขโมย กับไก่ยกเล้าที่เพื่อนส่งมา
    if (s.thief && hen(s, s.thief, E.chicken || C.events.chicken, dt)) s.thief = null;
    for (i = s.flock.length - 1; i >= 0; i--) if (hen(s, s.flock[i], C.pranks.hens, dt)) s.flock.splice(i, 1);
    // บั้งไฟหลงทาง
    var y = s.stray;
    if (y) {
      y.t += dt; var vx = 5.2, a = Math.sin(y.t * 5.5) * 1.1; y.a = a; y.x += Math.cos(a) * vx * dt; y.y = clampY(y.y + Math.sin(a) * vx * dt, s);
      if (!y.hit && dist(y, p) < 0.8 && p.stun <= 0) { y.hit = true; p.stun = E.stray.stun; p.soot = 6; fx(s, 'boom', { x: p.x, y: p.y }); }
      if (y.t > E.stray.last || y.x > 10) { s.stray = null; s.tip = E.stray.tipFor; fx(s, 'tip', {}); if (!y.hit) score(s, 'stray'); if (s.theme === 'rush' && !s.pouch) { var pq = { x: clampX(y.x - 4 - s.r() * 8), y: clampY(y.y, s) }; pushOut(s, pq); s.pouch = { x: clampX(pq.x), y: Math.max(-2.4, pq.y), t: 22 }; fx(s, 'pouch', {}); } }
    }
    // ส้มตำเผ็ด
    if (s.spicy) { s.spicy.t -= dt; if (dist(s.spicy, p) < 0.9) { boost(s, E.spicy.boost, E.spicy.last); s.spicy = null; fx(s, 'spicy', { x: p.x, y: p.y }); score(s, 'hot'); } else if (s.spicy.t <= 0) s.spicy = null; }
    // จอมหวงของกิน: เข้าใกล้แล้ววิ่งหนี จับได้จะยอมแบ่งหนึ่งชิ้น
    var z = s.hoarder, Z = E.hoarder;
    if (z) {
      z.t -= dt; var dz = dist(z, p);
      if (z.st === 'home') { if (go(z, { x: z.x > 0 ? 11 : -11, y: z.y }, 3.2 * dt) || Math.abs(z.x) > 9.6) s.hoarder = null; }
      else if (dz < Z.reach && p.stun <= 0) { boost(s, Z.boost, Z.last); z.st = 'home'; z.gave = true; fx(s, 'shared', { x: z.x, y: z.y }); score(s, 'share'); }
      else if (z.t <= 0) z.st = 'home';
      else if (dz < Z.see) {
        z.st = 'run'; if (!(z.said > s.t)) { z.said = s.t + 4; fx(s, 'noShare', { x: z.x, y: z.y }); }
        var ax = (z.x - p.x) / dz, ay = (z.y - p.y) / dz; if (z.x > 7.4 && ax > 0 || z.x < -7.4 && ax < 0) { ax = 0; ay = ay < 0 ? -1 : 1; } if (z.y > 11.4 && ay > 0 || z.y < -3.9 && ay < 0) { ay = 0; ax = ax || (z.x > 0 ? -1 : 1); }
        z.face = ax; z.moving = true; z.x = clampX(z.x + ax * Z.speed * dt); z.y = clampY(z.y + ay * Z.speed * dt, s); pushOut(s, z);
      } else { z.st = 'stroll'; z.turn -= dt; if (z.turn <= 0) { z.turn = 2.5; z.tx = -6 + s.r() * 12; z.ty = -2 + s.r() * (s.m.y1 ? 9 : 11); } go(z, { x: z.tx, y: z.ty }, 1.5 * dt); pushOut(s, z); }
    }
    // คนจดออเดอร์เผลอ: ป้ายร้านสลับกันชั่วครู่ ไม่กระทบของหรือเงิน
    if (s.muddle) { s.muddle.t -= dt; if (dist(s.muddle, p) < E.muddle.reach && p.stun <= 0) { p.money += E.muddle.pay; s.earned += E.muddle.pay; fx(s, 'fixed', { x: s.muddle.x, y: s.muddle.y, n: E.muddle.pay }); s.muddle = null; score(s, 'fix'); } else if (s.muddle.t <= 0) s.muddle = null; }
    // ขบวนสายรุ้ง: เดินผ่านหน้าร้าน ใครเดินไปด้วยกันได้แต้ม ไม่กระทบเงิน
    var w = s.pride, W = E.pride;
    if (w) {
      w.x += W.speed * dt; var tail = w.x - (W.n - 1) * 0.95;
      if (!w.joined && Math.abs(p.y - w.y) < W.near && p.x < w.x + 1.2 && p.x > tail - 1.2) { w.with += dt; if (w.with >= W.join) { w.joined = true; fx(s, 'joined', { x: p.x, y: p.y }); score(s, 'pride'); } }
      if (tail > 11) s.pride = null;
    }
    // ขบวนผีตาโขน
    var q = s.parade;
    if (q) {
      if (q.st === 'come') { if (go(q, { x: s.stalls[q.k].x - 2.5, y: -12.3 }, 3 * dt)) q.st = 'buy'; }
      else if (q.st === 'buy') { q.t -= dt; if (q.t <= 0) { q.st = 'leave'; fx(s, 'paradeEnd', { n: q.got }); } }
      else if (go(q, { x: 11, y: -12.6 }, 3 * dt)) s.parade = null;
    }
    // งานฝาก: คนในงานขอของถึงที่ เอาไปส่งให้ครบได้เงินกับหมื่อ
    var a = s.ask, Q = E.ask;
    if (a) {
      a.t -= dt; a.dT -= dt; if (a.got >= a.n) { if (a.t <= 0) s.ask = null; }
      else if (a.t <= 0) { fx(s, 'askOut', { x: a.x, y: a.y }); s.ask = null; }
      else if (dist(a, p) < Q.reach && p.stun <= 0 && a.dT <= 0) {
        i = p.stack.lastIndexOf(a.k); if (i >= 0) {
          p.stack.splice(i, 1); a.got++; a.dT = 0.07; fx(s, 'give', { it: a.k, x: a.x, y: a.y });
          if (a.got >= a.n) { var gp = Math.round(a.n * s.d.goods[a.k].price * Q.pay / 5) * 5; p.money += gp; s.earned += gp; a.t = 2.2; fx(s, 'asked', { x: a.x, y: a.y, n: gp }); score(s, 'ask'); powder(s, Q.powder, a.x, a.y); }
        }
      }
    }
    // มีคนชวนเล่นมินิเกม: เดินเข้าไปหาเองถึงจะเริ่ม
    var v = s.invite; if (v) { v.t -= dt; if (v.t <= 0) s.invite = null; else if (dist(v, p) < E[v.k].reach && p.stun <= 0) { v.in += dt; if (v.in > 0.55) { s.mini = { k: v.k, seed: Math.floor(s.r() * 1e9) }; s.away = 1; s.invite = null; fx(s, 'mini', { it: v.k }); } } else v.in = 0; }
    // ลูกไฟพญานาค: ผุดจากน้ำเงียบๆ ลอยต่ำอยู่ครู่เดียวแล้วขึ้นฟ้าหายไป
    var N = E.naga; for (i = s.nagas.length - 1; i >= 0; i--) { var b2 = s.nagas[i]; b2.t += dt; if (b2.t > N.warn && b2.t < N.warn + N.low && Math.abs(b2.x - p.x) < N.reach * (s.pow.mag ? 1.5 : 1) && p.y > s.m.y1 - 2 && p.stun <= 0) { n = 0; KINDS.forEach(function (k) { if (s.stalls[k].open) n++; }); n = N.pay[Math.max(0, n - 1)]; p.money += n; s.earned += n; s.nagas.splice(i, 1); fx(s, 'nagaGot', { x: b2.x, y: s.m.river - 0.2, n: n }); score(s, 'naga'); powder(s, N.powder, p.x, p.y); } else if (b2.t > N.warn + N.low + 3) s.nagas.splice(i, 1); }
    // เรือไฟแวะโป๊ะ: เหมาของจำนวนมากในราคาสูง
    var T = s.boat, Bt = E.boat; if (T) {
      if (T.st === 'come') { T.x += (s.m.dock.x - T.x) * Math.min(1, dt * 1.1) + (s.m.dock.x > T.x ? 1 : -1) * dt * 0.8; if (Math.abs(T.x - s.m.dock.x) < 0.25) T.st = 'wait'; }
      else if (T.st === 'wait') { T.t -= dt; T.dT -= dt; if (T.t <= 0) { T.st = 'leave'; fx(s, 'boatOut', {}); } else if (dist(s.m.dock, p) < Bt.reach && p.stun <= 0 && T.dT <= 0) { i = p.stack.lastIndexOf(T.k); if (i >= 0) { p.stack.splice(i, 1); T.got++; T.dT = 0.06; fx(s, 'give', { it: T.k, x: T.x, y: s.m.river + 0.4 }); if (T.got >= T.n) { var tp = Math.round(T.n * s.d.goods[T.k].price * Bt.pay / 5) * 5; p.money += tp; s.earned += tp; T.st = 'leave'; fx(s, 'boated', { x: s.m.dock.x, y: s.m.dock.y, n: tp }); score(s, 'boat'); powder(s, Bt.powder); } } } }
      else { T.x += (T.x < s.m.dock.x - 0.3 || s.m.dock.x < 0 ? -1 : 1) * dt * 3.4; if (Math.abs(T.x) > 15) s.boat = null; }
    }
    if (s.pouch) { s.pouch.t -= dt; if (dist(s.pouch, p) < (s.pow.mag ? 2.4 : 1)) { powder(s, C.themes.rush.pouch, s.pouch.x, s.pouch.y); s.pouch = null; } else if (s.pouch.t <= 0) s.pouch = null; }
    powers(s, dt);
  }
  function hen(s, h, K, dt) { // จบแล้วคืน true
    var p = s.p;
    if (h.st !== 'home' && dist(h, p) < K.reach && p.stun <= 0) {
      s.stalls[h.k].raw = Math.min(C.rawMax, s.stalls[h.k].raw + h.n); p.money += K.reward; s.earned += K.reward; fx(s, 'caught', { x: h.x, y: h.y, n: K.reward }); score(s, 'hen'); h.n = 0; h.st = 'home';
    } else if (h.st === 'come') { if (go(h, { x: s.stalls[h.k].x + 0.2, y: -4.2 }, K.speed * dt)) { h.st = 'steal'; h.t = 0; } }
    else if (h.st === 'steal') {
      h.t += dt;
      if (h.t > K.steal) { h.t = 0; if (s.stalls[h.k].raw > 0) { s.stalls[h.k].raw--; h.n++; } else h.st = 'flee'; if (h.n >= K.max) h.st = 'flee'; }
    } else if (go(h, { x: h.x > 0 ? 11 : -11, y: 4 }, K.speed * (h.st === 'home' ? 1.6 : 0.9) * dt) || Math.abs(h.x) > 10) { if (h.n) fx(s, 'stolen', { n: h.n }); return true; }
    return false;
  }
  // ของแกล้งจากเพื่อนในห้องออนไลน์
  function prank(s, k, from) {
    if (s.done || !C.pranks[k]) k = 'buffalo'; if (s.done) return; if (k === 'buffalo') return addBuffalo(s, from); var q = C.pranks[k], o = KINDS.filter(function (k) { return s.stalls[k].open; }), i;
    if (k === 'sticky' || k === 'smoke') s.p[k] = q.last; if (k === 'hens') for (i = 0; i < q.n; i++) s.flock.push({ k: o[i % o.length], x: (i % 2 ? 1 : -1) * 9, y: 1 + i * 1.6, st: 'come', n: 0, t: -i * 0.4 }); fx(s, 'prank', { it: k, from: from });
  }
  // มินิเกมจบ: g = 0 ถึง 1 ของการตีกลอง หรืออันดับ 0 ถึง 3 ของการแข่งควาย
  function prize(s, k, g) {
    var M = C.mini[k], top = 0, w, pay, pw; s.mini = null; s.away = 0; s.p.safe = 2.5; if (g == null) return null; KINDS.forEach(function (q) { if (s.stalls[q].open) top = Math.max(top, s.d.goods[q].price); });
    if (k === 'drum') { w = g >= 0.85 ? 2 : g >= 0.5 ? 1 : 0; pay = M.pay * top * (0.35 + g * 0.85); pw = M.powder[w]; if (w) s.tip = M.tip * w; } else { w = 3 - g; pay = M.pay * top * [1.25, 0.85, 0.55, 0.35][g]; pw = M.powder[g]; }
    pay = Math.round(pay / 5) * 5; s.p.money += pay; s.earned += pay; powder(s, pw); score(s, k, w * 10); return { pay: pay, powder: pw, w: w };
  }
  function spot(s, far) { // จุดว่างบนลาน ไม่ทับหนอง ลาน แผ่นปลดล็อก หรือที่เก็บของ
    for (var i = 0; i < 40; i++) {
      var q = { x: -7 + s.r() * 14, y: -1.6 + s.r() * (s.m.y1 ? 8 : 12) }, e = Math.hypot((q.x - s.m.pond.x) / (s.m.pond.rx + 0.5), (q.y - s.m.pond.y) / (s.m.pond.ry + 0.5)), ok = e > 1 && dist(q, s.m.pad) > 2.1 && dist(q, s.p) > (far || 0) && !inMud(s, q), k;
      for (k in s.m.sources) if (dist(q, s.m.sources[k]) < s.m.sources[k].r + 0.2) ok = false; s.d.tiles.forEach(function (t) { if (dist(q, t) < 1.25) ok = false; }); if (Math.abs(q.x - s.m.stage.x) < 2.7 && q.y > s.m.stage.y - 2) ok = false; if (s.m.dock && dist(q, s.m.dock) < 1.9) ok = false; if (ok) return q;
    } return { x: 0, y: -1.8 };
  }
  function newAsk(s) {
    var o = KINDS.filter(function (k) { return s.stalls[k].open; }), k = o[Math.floor(s.r() * o.length)], q = spot(s, 2.5), c = cap(s); s.ask = { k: k, n: Math.max(4, Math.min(12, Math.round(Math.min(c, 24) * (0.4 + s.r() * 0.25)))), got: 0, x: q.x, y: q.y, t: s.d.events.ask.stay, dT: 0, look: Math.floor(s.r() * 1e6) }; fx(s, 'ask', { it: k, n: s.ask.n });
  }
  function powers(s, dt) {
    var p = s.p, i;
    if (s.pow.rain) { s.rainT -= dt; if (s.rainT <= 0) { s.rainT = PW.rainEvery; var o = s.d.order.filter(function (k) { return s.stalls[k].open; }), k = s.r() < 0.7 ? o[o.length - 1] : o[Math.floor(s.r() * o.length)], q = spot(s, 2); for (i = 0; i < PW.rainN && s.drops.length < 50; i++) { var a = i * 2.4; s.drops.push({ k: k, x: clampX(q.x + Math.cos(a) * 0.38 * Math.sqrt(i)), y: clampY(q.y + Math.sin(a) * 0.38 * Math.sqrt(i), s), t: 15, hold: 0.9, sky: 1, fx: q.x, fy: q.y }); } fx(s, 'rain', { x: q.x, y: q.y }); } }
    if (s.pow.bird) { s.birdT -= dt; if (s.birdT <= 0 && p.stack.length >= cap(s)) { var l = []; for (i = p.stack.length - 1; i >= 0; i--) { var kk = p.stack[i]; if (s.stalls[kk] && s.stalls[kk].raw < C.rawMax) { s.stalls[kk].raw++; p.stack.splice(i, 1); l.push(kk); } } if (l.length) { s.birdT = PW.bird; if (l.length >= C.points.load) score(s, 'haul'); fx(s, 'bird', { l: l, x: s.stalls[l[0]].x }); } } }
  }

  function step(s, dt, ix, iy) {
    if (s.done) return;
    s.t += dt; movePlayer(s, dt, ix || 0, iy || 0); work(s, dt); stalls(s, dt); helpers(s, dt); events(s, dt);
  }

  // ลูกศรบอกทาง: ควรทำอะไรต่อ (ใช้ทั้งในเกมจริงและในตัวจำลอง)
  function rush(s) { return s.d.tiles.filter(function (t) { return t.main; }).map(function (t) { return t.id; }); }
  function wantTile(s, order) { var v = visible(s), i, j; order = order || s.d.plan; for (i = 0; i < order.length; i++) for (j = 0; j < v.length; j++) if (v[j].id === order[i]) return v[j]; return null; }
  function goal(s, order) {
    var p = s.p, c = cap(s), best = null, bv = -1, g = s.goal, k, st, t, M = s.m, bn = poles(s); if (s.pow.big) c = Math.min(c, 40);
    if (s.own.deco) return s.goal = { type: 'launch', x: M.pad.x, y: M.pad.y };
    t = wantTile(s, order);
    var left = t ? t.cost - (s.paid[t.id] || 0) : 1e9, pile = 0, big = null;
    for (k in s.stalls) { st = s.stalls[k]; pile += st.cash; if (!big || st.cash > big.cash) big = st; }
    // ทำงานเดิมให้จบก่อน
    if (g) {
      if (g.type === 'pick' && p.stack.length < c && (g.k !== 'bamboo' || s.bamboo + count(p.stack, 'bamboo') < bn) && !(t && p.stack.length === 0 && p.money >= left)) return g;
      if (g.type === 'give' && count(p.stack, g.k) > 0 && s.stalls[g.k].raw < C.rawMax) return g;
      if (g.type === 'build' && count(p.stack, 'bamboo') > 0) return g;
      if (g.type === 'pay' && !s.own[g.id] && p.money > 0) return g;
      if (g.type === 'cash' && s.stalls[g.k].cash > 0) return g;
    }
    if (count(p.stack, 'bamboo')) return s.goal = { type: 'build', x: M.pad.x, y: M.pad.y + (M.pad.y > 4 ? -1.7 : 1.7) };
    for (k in s.stalls) if (count(p.stack, k) && s.stalls[k].raw < C.rawMax) return s.goal = { type: 'give', k: k, x: s.stalls[k].x - 0.5, y: -4.2 };
    if (t && p.money >= left) return s.goal = { type: 'pay', id: t.id, x: t.x, y: t.y };
    if (big && big.cash > 0 && (p.money + pile >= left || big.cash > left * 0.25 || big.cash > 250)) return s.goal = { type: 'cash', k: big.id, x: big.x + 1, y: -4.1 };
    if (s.own.pad && s.bamboo < bn) return s.goal = { type: 'pick', k: 'bamboo', x: M.sources.bamboo.x + (M.sources.bamboo.x > 0 ? -0.8 : 0.8), y: M.sources.bamboo.y - 0.8 };
    for (k in s.stalls) {
      st = s.stalls[k]; if (!st.open) continue;
      var v = s.d.goods[k].price * Math.max(0, 1 - st.raw / 20);
      if (v > bv) { bv = v; best = k; }
    }
    if (bv < 3 && big.cash > 0) return s.goal = { type: 'cash', k: big.id, x: big.x + 1, y: -4.1 };
    var q = M.sources[best]; return s.goal = { type: 'pick', k: best, x: q.x + 0.2, y: q.y - 0.4 };
  }

  return { create: create, step: step, goal: goal, progress: progress, visible: visible, cap: cap, speed: speed, addBuffalo: addBuffalo, prank: prank, prize: prize, tileOf: tileOf, poles: poles, bless: bless, resize: resize, lift: lift, fuel: fuel, landed: landed, skyStars: skyStars, KINDS: KINDS, rush: rush, count: count, dist: dist, rng: rng };
})(typeof CFG !== 'undefined' ? CFG : require('./config.js'), typeof ROUND !== 'undefined' ? ROUND : require('./round.js'));
if (typeof module !== 'undefined') module.exports = CORE;
