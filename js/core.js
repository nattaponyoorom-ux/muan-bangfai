// กติกาของเกมทั้งหมด ไม่ยุ่งกับหน้าจอหรือเสียง จึงเอาไปจำลองเล่นนอกเบราว์เซอร์ได้
var CORE = (function (C) {
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var KINDS = ['rice', 'somtam', 'fish', 'chicken'];
  var TILE = {}; C.tiles.forEach(function (t) { TILE[t.id] = t; });
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function between(r, p) { return p[0] + r() * (p[1] - p[0]); }

  function create(o) {
    o = o || {};
    var r = rng(o.seed || 1), s = {
      seed: o.seed || 1, r: r, t: 0, online: !!o.online, who: o.who || ['fai'], lead: o.lead || 'fai',
      p: { x: -4, y: -1.6, dir: 0, moving: false, stack: [], money: 0, stun: 0, safe: 0, mud: 0, mudT: 0, slipT: 0, boost: 0, boostV: 1, soot: 0, gT: 0, dT: 0 },
      own: {}, paid: {}, dwell: 0, dwellId: null, stalls: {}, helpers: [], drops: [],
      bamboo: 0, launch: 0, done: false, doneAt: 0, built: 0,
      buffalo: [], thief: null, stray: null, spicy: null, hoarder: null, muddle: null, parade: null, tip: 0, scare: 0,
      truck: null, next: {}, quiet: 0, pride: null, pts: 0, tally: {}, top: 0, chain: 0, chainT: 0, best: 0, haul: 0, haulT: -9, fx: [], cid: 0, sold: 0, earned: 0, hits: 0, goal: null
    };
    KINDS.forEach(function (k) { s.stalls[k] = { id: k, open: k === 'rice', raw: 0, cash: 0, line: [], cook: 0, spawn: 0.5, x: C.stalls[k].x, y: C.stalls[k].y }; });
    return s;
  }
  function has(s, id) { return id === 'bamboo' ? s.bamboo >= C.bamboo : !!s.own[id]; }
  function visible(s) {
    return C.tiles.filter(function (t) { return !s.own[t.id] && (!t.after || has(s, t.after)) && (!t.need || has(s, t.need)); });
  }
  function cap(s) { return C.basket[s.own.basket3 ? 3 : s.own.basket2 ? 2 : s.own.basket1 ? 1 : 0]; }
  function speed(s) {
    var v = C.player.speed * C.shoes[s.own.shoes2 ? 2 : s.own.shoes1 ? 1 : 0];
    if (s.p.boost > 0) v *= s.p.boostV;
    if (s.p.mud) v *= C.mud.slow;
    return v;
  }
  function fx(s, k, d) { d = d || {}; d.k = k; if (s.fx.length < 200) s.fx.push(d); }

  // แต้มม่วน: ได้อย่างเดียว ไม่มีหัก แต่ละอย่างมีเพดานครั้ง
  function score(s, why, extra) {
    var w = C.points[why], q = s.tally[why] || (s.tally[why] = { n: 0, p: 0 }), n = w.p + (extra || 0); q.n++; if (q.n > w.max) return;
    q.p += n; s.pts += n; fx(s, 'score', { why: why, n: n });
  }

  // ความคืบหน้า 0 ถึง 1: นับเฉพาะของที่จำเป็นต่อการจุดบั้งไฟ
  var NEED = C.tiles.filter(function (t) { return t.main; }), BVAL = 15;
  var TOTAL = NEED.reduce(function (a, t) { return a + t.cost; }, 0) + C.bamboo * BVAL;
  function progress(s) {
    if (s.done) return 1;
    var v = Math.min(s.bamboo, C.bamboo) * BVAL;
    NEED.forEach(function (t) { v += s.own[t.id] ? t.cost : (s.paid[t.id] || 0); });
    return Math.min(0.99, Math.pow(v / TOTAL, 0.35)); // ยกกำลังให้แถบเดินใกล้เคียงเวลาจริง เพราะช่วงท้ายหาเงินได้ไวกว่าช่วงแรก
  }

  function buy(s, t) {
    s.own[t.id] = s.t; fx(s, 'buy', { id: t.id, x: t.x, y: t.y });
    if (t.id.slice(0, 2) === 's_') s.stalls[t.id.slice(2)].open = true;
    if (t.id.slice(0, 2) === 'h_') {
      var k = t.id.slice(2), src = C.sources[k];
      s.helpers.push({ k: k, x: t.x, y: t.y, n: 0, st: 'go', gT: 0, tx: src.x, ty: src.y, moving: true });
    }
    if (t.id === 'truck') s.truck = { t: 4, load: null, x: -0.6, y: 10.6, st: 'park' };
    var E = C.events, n;
    for (n in E) if (E[n].after === t.id) s.next[n] = s.t + E[n].first;
  }

  function scatter(s, n) {
    var p = s.p, i, a;
    n = Math.min(n, p.stack.length);
    for (i = 0; i < n; i++) { a = s.r() * 6.283; s.drops.push({ k: p.stack.pop(), x: clampX(p.x + Math.cos(a) * (0.9 + s.r())), y: clampY(p.y + Math.sin(a) * (0.9 + s.r())), t: 12, hold: 0.9, fx: p.x, fy: p.y }); }
    return n;
  }
  function clampX(x) { return Math.max(C.bounds.x0, Math.min(C.bounds.x1, x)); }
  function clampY(y) { return Math.max(C.bounds.y0, Math.min(C.bounds.y1, y)); }

  function movePlayer(s, dt, ix, iy) {
    var p = s.p, m = Math.hypot(ix, iy), v;
    p.moving = false;
    ['stun', 'safe', 'boost', 'soot', 'mudT', 'slipT'].forEach(function (k) { if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); });
    p.mud = Math.hypot(p.x - C.mud.x, (p.y - C.mud.y) * 1.2) < C.mud.r ? 1 : 0;
    if (p.mud) {
      if (!p.mudT) fx(s, 'mud', { x: p.x, y: p.y });
      p.mudT = 8;
      if (p.stack.length >= C.mud.slipAt && !p.slipT && !p.stun) {
        p.slipT = C.mud.again; p.stun = C.mud.stun; fx(s, 'slip', { x: p.x, y: p.y, n: scatter(s, C.mud.drop) });
      }
    }
    if (p.stun > 0 || m < 0.05) return;
    if (m > 1) { ix /= m; iy /= m; }
    v = speed(s) * dt; p.x += ix * v; p.y += iy * v; p.dir = Math.atan2(iy, ix); p.moving = true;
    pushOut(p); p.x = clampX(p.x); p.y = clampY(p.y);
  }
  function pushOut(p) { // หนองน้ำกับฐานบั้งไฟเดินทะลุไม่ได้
    var q = C.pond, ex = (p.x - q.x) / q.rx, ey = (p.y - q.y) / q.ry, d = Math.hypot(ex, ey);
    if (d < 1) { d = d || 0.01; p.x = q.x + ex / d * q.rx; p.y = q.y + ey / d * q.ry; }
  }

  function work(s, dt) { // เก็บของ ส่งของ เก็บเงิน จ่ายเงิน
    var p = s.p, k, i, st, full = p.stack.length >= cap(s), src;
    if (p.stun > 0) return;
    // เก็บของสด
    var at = null;
    for (k in C.sources) {
      if (k === 'bamboo' ? !(s.own.pad && !s.own.master && s.bamboo + count(p.stack, 'bamboo') < C.bamboo) : !s.stalls[k].open) continue;
      if (dist(p, C.sources[k]) < C.sources[k].r) at = k;
    }
    s.at = at;
    if (at && !full) { p.gT += dt; if (p.gT >= C.items[at].gather) { p.gT = 0; p.stack.push(at); fx(s, 'pick', { it: at, x: p.x, y: p.y }); } }
    else if (!at) p.gT = 0;
    if (at && full && !s.fullT) { s.fullT = 2; fx(s, 'full', {}); }
    if (s.fullT > 0) s.fullT = Math.max(0, s.fullT - dt);
    if (p.stack.length > s.top) s.top = p.stack.length;
    // ของที่หล่น
    for (i = s.drops.length - 1; i >= 0; i--) {
      var d = s.drops[i]; d.t -= dt; d.hold -= dt;
      if (d.t <= 0) s.drops.splice(i, 1);
      else if (d.hold <= 0 && p.stack.length < cap(s) && dist(p, d) < 0.95) { s.drops.splice(i, 1); p.stack.push(d.k); fx(s, 'pick', { it: d.k, x: p.x, y: p.y }); }
    }
    // ส่งของเข้าร้าน กับรับเงิน
    p.dT -= dt;
    for (k in s.stalls) {
      st = s.stalls[k]; if (!st.open) continue;
      if (dist(p, { x: st.x - 0.7, y: -4.5 }) < C.player.dropReach && p.dT <= 0 && st.raw < C.rawMax) {
        i = p.stack.lastIndexOf(k);
        if (i >= 0) { p.stack.splice(i, 1); st.raw++; p.dT = 0.05; fx(s, 'drop', { it: k, x: st.x, y: st.y }); s.haul = s.t - s.haulT > 2.5 ? 1 : s.haul + 1; s.haulT = s.t; if (s.haul === C.points.load) score(s, 'haul'); }
      }
      if (st.cash > 0 && dist(p, { x: st.x + 1, y: -4.3 }) < C.player.pickReach) {
        var g = Math.min(st.cash, Math.max(1, Math.ceil(st.cash * 7 * dt)));
        st.cash -= g; p.money += g; fx(s, 'cash', { n: g, x: st.x + 1, y: -4.3 });
      }
    }
    // ส่งไม้ไผ่
    if (s.own.pad && !s.own.master && p.dT <= 0 && s.bamboo < C.bamboo && dist(p, C.pad) < C.pad.r + 0.5) {
      i = p.stack.lastIndexOf('bamboo');
      if (i >= 0) { p.stack.splice(i, 1); s.bamboo++; p.dT = 0.07; fx(s, 'bamboo', { n: s.bamboo, x: C.pad.x, y: C.pad.y }); if (s.bamboo === C.bamboo) { fx(s, 'bambooDone', {}); noMore(s); } }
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
      if (dist(p, C.pad) < C.pad.r) { s.launch += dt; if (s.launch >= C.launchHold) { s.done = true; s.doneAt = s.t; if (!s.online) score(s, 'fin', C.points.left * Math.max(0, Math.ceil(C.points.until - s.t))); fx(s, 'launch', {}); } }
      else s.launch = Math.max(0, s.launch - dt * 2);
    }
  }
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
      every = c.every * (s.own.stage ? C.stage.faster : 1);
      st.spawn -= dt;
      var waiting = st.line.filter(function (u) { return u.st !== 'leave'; });
      if (st.spawn <= 0 && waiting.length < c.line) {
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
          if (u.wait > c.patience && s.t > c.firstFree && !(n === 1 && st.raw > 0)) { u.st = 'leave'; u.sad = true; u.ox = st.x - 4; fx(s, 'sad', { x: u.x, y: u.y }); }
        }
      }
      // ปรุงและขาย: ขบวนผีตาโขนได้ก่อน แล้วค่อยคนหน้าแถว
      var par = s.parade && s.parade.k === k && s.parade.st === 'buy' ? s.parade : null, front = null;
      if (!par) for (i = 0; i < st.line.length && !front; i++) if (st.line[i].st === 'wait') front = st.line[i]; else if (st.line[i].st === 'come') break;
      st.busy = false;
      if (st.raw > 0 && (par || front) && s.scare <= 0) {
        st.busy = true; st.cook += dt;
        if (st.cook >= C.items[k].cook) {
          st.cook = 0; st.raw--; s.sold++; s.chain++; s.chainT = C.points.gap; if (s.chain > s.best) s.best = s.chain; if (s.chain % C.points.every === 0 || C.points.early.indexOf(s.chain) >= 0) score(s, 'chain');
          var pay = C.items[k].price * (par ? C.events.parade.pay : front.pair ? c.couplePay : 1) * (s.tip > 0 ? C.events.stray.tip : 1);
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
      var st = s.stalls[h.k], src = C.sources[h.k], v = C.helper.speed * dt;
      if (h.st === 'go') { if (go(h, { x: src.x + 0.9, y: src.y - 0.5 }, v)) h.st = 'pick'; }
      else if (h.st === 'pick') {
        h.gT += dt; if (h.gT > C.items[h.k].gather * C.helper.slow) { h.gT = 0; h.n++; }
        if (h.n >= C.helper.cap) h.st = 'back';
      } else if (h.st === 'back') { if (go(h, { x: st.x - 1.5, y: -4.6 }, v) && st.raw < C.rawMax - 20) { st.raw += h.n; h.n = 0; h.st = 'go'; } }
      pushOut(h);
    });
    var T = s.truck;
    if (T) {
      T.t -= dt;
      if (T.st === 'park' && T.t <= 0) {
        T.plan = KINDS.filter(function (k) { return s.stalls[k].open; }).sort(function (a, b) { return s.stalls[a].raw - s.stalls[b].raw; }).slice(0, C.truck.stalls);
        T.st = 'go'; T.i = 0; fx(s, 'truck', {});
      } else if (T.st === 'go') {
        var k = T.plan[T.i];
        if (!k) { if (go(T, { x: -0.6, y: 10.6 }, 5 * dt)) { T.st = 'park'; T.t = C.truck.every; } }
        else if (go(T, { x: s.stalls[k].x, y: -3.2 }, 5 * dt)) { s.stalls[k].raw = Math.min(C.rawMax, s.stalls[k].raw + C.truck.load); fx(s, 'unload', { it: k, x: s.stalls[k].x, y: s.stalls[k].y }); T.i++; }
      }
    }
  }

  function addBuffalo(s, from) {
    var side = s.p.x > 0 ? -1 : 1;
    s.buffalo.push({ x: side * 10.5, y: clampY(s.p.y + 1), st: 'warn', t: C.events.buffalo.warn, from: from || null, face: -side });
    fx(s, 'buffalo', { from: from || null });
  }
  function threat(s) { return s.buffalo.length || s.thief || s.stray || s.hoarder || s.muddle; }
  function boost(s, v, d) { // แรงวิ่งไม่ซ้อนกัน อันที่แรงกว่าอยู่ต่อ
    if (s.p.boost > 0 && s.p.boostV > v) return; s.p.boostV = v; s.p.boost = d;
  }
  function events(s, dt) {
    var E = C.events, p = s.p, n, i;
    if (s.quiet > 0) s.quiet -= dt;
    for (n in s.next) {
      if (s.t < s.next[n]) continue;
      var bad = n === 'buffalo' || n === 'chicken' || n === 'stray' || n === 'hoarder' || n === 'muddle';
      if (bad && (threat(s) || s.quiet > 0)) continue;
      if (n === 'pride' && s.parade || n === 'parade' && s.pride) continue; // ขบวนมาทีละขบวน
      s.next[n] = s.t + between(s.r, E[n].every);
      if (bad) s.quiet = E.gap;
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
      if (n === 'spicy') s.spicy = { x: -1.8 + (s.r() * 4 - 2), y: -2 + s.r() * 3, t: E.spicy.stay };
      if (n === 'parade') {
        var ks = KINDS.filter(function (k) { return s.stalls[k].open; }), k = ks[Math.floor(s.r() * ks.length)];
        s.parade = { k: k, x: -13, y: -12.6, st: 'come', want: E.parade.want, got: 0, t: E.parade.stay, mask: 0 }; fx(s, 'parade', { it: k });
      }
    }
    // ควาย
    for (i = s.buffalo.length - 1; i >= 0; i--) {
      var b = s.buffalo[i], B = E.buffalo; b.t -= dt;
      if (b.st === 'warn') { if (b.t <= 0) { b.st = 'chase'; b.t = B.chase; } }
      else if (b.st === 'chase') {
        go(b, p, B.speed * dt); pushOut(b);
        if (Math.hypot(b.x - C.mud.x, (b.y - C.mud.y) * 1.2) < C.mud.r) { b.st = 'mud'; b.t = 5; p.money += B.mudPay; s.earned += B.mudPay; fx(s, 'buffaloMud', { x: b.x, y: b.y, n: B.mudPay }); score(s, 'mud'); }
        else if (dist(b, p) < B.hit && p.safe <= 0) {
          var lost = scatter(s, Math.min(B.dropMax, Math.ceil(p.stack.length * B.drop)));
          p.stun = B.stun; p.safe = B.safe; s.hits++; b.st = 'home'; b.t = 6; fx(s, 'hit', { n: lost, x: p.x, y: p.y });
        } else if (b.t <= 0) { b.st = 'home'; b.t = 6; fx(s, 'tired', { x: b.x, y: b.y }); score(s, 'dodge'); }
      } else if (b.st === 'mud') { if (b.t <= 0) { b.st = 'home'; b.t = 6; } }
      else { go(b, { x: b.x > 0 ? 12 : -12, y: b.y }, 2.6 * dt); if (Math.abs(b.x) > 10.8 || b.t <= 0) s.buffalo.splice(i, 1); }
    }
    // ไก่จอมขโมย
    var h = s.thief, K = E.chicken;
    if (h) {
      if (h.st !== 'home' && dist(h, p) < K.reach && p.stun <= 0) {
        s.stalls[h.k].raw = Math.min(C.rawMax, s.stalls[h.k].raw + h.n); p.money += K.reward; s.earned += K.reward; fx(s, 'caught', { x: h.x, y: h.y, n: K.reward }); score(s, 'hen'); h.n = 0; h.st = 'home';
      } else if (h.st === 'come') { if (go(h, { x: s.stalls[h.k].x + 0.2, y: -4.2 }, K.speed * dt)) { h.st = 'steal'; h.t = 0; } }
      else if (h.st === 'steal') {
        h.t += dt;
        if (h.t > K.steal) { h.t = 0; if (s.stalls[h.k].raw > 0) { s.stalls[h.k].raw--; h.n++; } else h.st = 'flee'; if (h.n >= K.max) h.st = 'flee'; }
      } else if (go(h, { x: h.x > 0 ? 11 : -11, y: 4 }, K.speed * (h.st === 'home' ? 1.6 : 0.9) * dt) || Math.abs(h.x) > 10) { if (h.n) fx(s, 'stolen', { n: h.n }); s.thief = null; }
    }
    // บั้งไฟหลงทาง
    var y = s.stray;
    if (y) {
      y.t += dt; var vx = 5.2, a = Math.sin(y.t * 5.5) * 1.1; y.a = a; y.x += Math.cos(a) * vx * dt; y.y = clampY(y.y + Math.sin(a) * vx * dt);
      if (!y.hit && dist(y, p) < 0.8 && p.stun <= 0) { y.hit = true; p.stun = E.stray.stun; p.soot = 6; fx(s, 'boom', { x: p.x, y: p.y }); }
      if (y.t > E.stray.last || y.x > 10) { s.stray = null; s.tip = E.stray.tipFor; fx(s, 'tip', {}); if (!y.hit) score(s, 'stray'); }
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
        z.face = ax; z.moving = true; z.x = clampX(z.x + ax * Z.speed * dt); z.y = clampY(z.y + ay * Z.speed * dt); pushOut(z);
      } else { z.st = 'stroll'; z.turn -= dt; if (z.turn <= 0) { z.turn = 2.5; z.tx = -6 + s.r() * 12; z.ty = -2 + s.r() * 11; } go(z, { x: z.tx, y: z.ty }, 1.5 * dt); pushOut(z); }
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
  }

  function step(s, dt, ix, iy) {
    if (s.done) return;
    s.t += dt; movePlayer(s, dt, ix || 0, iy || 0); work(s, dt); stalls(s, dt); helpers(s, dt); events(s, dt);
  }

  // ลูกศรบอกทาง: ควรทำอะไรต่อ (ใช้ทั้งในเกมจริงและในตัวจำลอง)
  var ORDER = ['s_somtam', 'basket1', 'h_rice', 's_fish', 'basket2', 'h_somtam', 'shoes1', 's_chicken', 'stage', 'h_chicken', 'h_fish', 'basket3', 'truck', 'pad', 'master', 'deco'];
  var RUSH = ['s_somtam', 's_fish', 's_chicken', 'pad', 'master', 'deco'];
  function wantTile(s, order) { var v = visible(s), i, j; order = order || ORDER; for (i = 0; i < order.length; i++) for (j = 0; j < v.length; j++) if (v[j].id === order[i]) return v[j]; return null; }
  function goal(s, order) {
    var p = s.p, c = cap(s), best = null, bv = -1, g = s.goal, k, st, t;
    if (s.own.deco) return s.goal = { type: 'launch', x: C.pad.x, y: C.pad.y };
    t = wantTile(s, order);
    var left = t ? t.cost - (s.paid[t.id] || 0) : 1e9, pile = 0, big = null;
    for (k in s.stalls) { st = s.stalls[k]; pile += st.cash; if (!big || st.cash > big.cash) big = st; }
    // ทำงานเดิมให้จบก่อน
    if (g) {
      if (g.type === 'pick' && p.stack.length < c && (g.k !== 'bamboo' || s.bamboo + count(p.stack, 'bamboo') < C.bamboo) && !(t && p.stack.length === 0 && p.money >= left)) return g;
      if (g.type === 'give' && count(p.stack, g.k) > 0 && s.stalls[g.k].raw < C.rawMax) return g;
      if (g.type === 'build' && count(p.stack, 'bamboo') > 0) return g;
      if (g.type === 'pay' && !s.own[g.id] && p.money > 0) return g;
      if (g.type === 'cash' && s.stalls[g.k].cash > 0) return g;
    }
    if (count(p.stack, 'bamboo')) return s.goal = { type: 'build', x: C.pad.x, y: C.pad.y + 1.7 };
    for (k in s.stalls) if (count(p.stack, k) && s.stalls[k].raw < C.rawMax) return s.goal = { type: 'give', k: k, x: s.stalls[k].x - 0.5, y: -4.2 };
    if (t && p.money >= left) return s.goal = { type: 'pay', id: t.id, x: t.x, y: t.y };
    if (big && big.cash > 0 && (p.money + pile >= left || big.cash > left * 0.25 || big.cash > 250)) return s.goal = { type: 'cash', k: big.id, x: big.x + 1, y: -4.1 };
    if (s.own.pad && s.bamboo < C.bamboo) return s.goal = { type: 'pick', k: 'bamboo', x: C.sources.bamboo.x + 0.8, y: C.sources.bamboo.y - 0.8 };
    for (k in s.stalls) {
      st = s.stalls[k]; if (!st.open) continue;
      var v = C.items[k].price * Math.max(0, 1 - st.raw / 20);
      if (v > bv) { bv = v; best = k; }
    }
    if (bv < 3 && big.cash > 0) return s.goal = { type: 'cash', k: big.id, x: big.x + 1, y: -4.1 };
    var q = C.sources[best]; return s.goal = { type: 'pick', k: best, x: q.x + 0.2, y: q.y - 0.4 };
  }

  return { create: create, step: step, goal: goal, progress: progress, visible: visible, cap: cap, speed: speed, addBuffalo: addBuffalo, TILE: TILE, KINDS: KINDS, ORDER: ORDER, RUSH: RUSH, count: count, dist: dist, rng: rng, TOTAL: TOTAL };
})(typeof CFG !== 'undefined' ? CFG : require('./config.js'));
if (typeof module !== 'undefined') module.exports = CORE;
