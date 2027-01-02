// กติกาของห้องแข่ง: ใครอยู่ในห้อง เริ่มเมื่อไร ใครชนะ ไม่รู้ว่าข้อความเดินทางมาอย่างไร
var ROOM = (function (O) {
  var VER = 3; // รุ่นกติกาของเครื่องนี้ ถ้าในห้องมีคนใช้รุ่นเก่า ทั้งห้องจะเล่นกติกาเก่าด้วยกัน
  function make(o) { // o: {code, host, nick, look, open, on:{start,buffalo,over,fail,change}}
    var me = Math.random().toString(36).slice(2, 10), r = { code: o.code, me: me, peers: {}, state: 'connecting', host: false, race: null, t0: 0, over: false, rank: [], count: 0, alone: false, rules: 1, callAt: 0 }, seen = {}, join = o.host ? 0 : Date.now(), beat = 0, opened = Date.now(), prot = 0, fin = 0, endAt = 0, froze = false, asked = 0, called = false, cprot = 0, downAt = 0, lastTick = 0, seq = 0, bye = {}, link;
    r.peers[me] = { id: me, n: o.nick, c: o.look, w: o.wear || '', j: join, at: Date.now(), p: 0, g: 0, me: true, ph: 'lobby', v: VER };
    function now() { return Date.now(); }
    function say(m, times) { m.id = me; m.k = m.k || Math.random().toString(36).slice(2, 9); link.send(m); for (var i = 1; i < (times || 1); i++) setTimeout(function () { link.send(m); }, i * 350); }
    function hb() { var q = r.peers[me]; var m = { t: 'hb', q: ++seq, n: q.n, c: q.c, j: join, ph: q.ph, p: Math.round(q.p * 1000) / 1000, s: Math.max(0, Math.ceil((prot - now()) / 1000)) }; if (fin) m.f = fin; if (r.peers[me].w) m.w = r.peers[me].w; m.g = q.g || 0; if (froze) m.z = 1; m.v = VER; if (r.race && r.rules > 1 && q.l) { m.l = q.l; if (q.H != null) m.H = q.H; else m.h = Math.round(q.h || 0); } if (r.race && !r.over) { if (r.rules > 1) m.G = r.rules; m.r = r.race.r; m.e = r.race.seed; m.i = r.race.ids; m.T = now() - r.t0; } say(m); }
    function others(live) { return Object.keys(r.peers).filter(function (k) { return k !== me && (!live || !r.peers[k].out); }).map(function (k) { return r.peers[k]; }); }
    function boss() { var b = null; for (var k in r.peers) { var q = r.peers[k]; if (!q.out && (!b || q.j < b.j || q.j === b.j && q.id < b.id)) b = q; } r.host = !!b && b.id === me; }
    function begin(rc, t0) { if (r.race && r.race.r === rc.r) return; if (rc.ids.indexOf(me) < 0) { r.state = 'busy'; return; } r.race = rc; r.rules = Math.max(1, Math.min(VER, rc.G || 1)); r.callAt = 0; called = false; r.t0 = t0; r.over = false; r.rank = []; r.alone = false; fin = 0; endAt = 0; froze = false; prot = 0; for (var k in r.peers) { r.peers[k].p = 0; r.peers[k].g = 0; r.peers[k].gz = false; r.peers[k].f = 0; r.peers[k].left = false; wipe(r.peers[k]); } r.peers[me].ph = 'race'; r.state = 'race'; o.on.start(rc.seed, r.rules); }
    function wipe(q) { q.l = 0; q.h = 0; q.H = null; }
    function call(sec) { if (!r.callAt) r.callAt = now() + sec * 1000; }
    // กติกาใหม่: คนแรกจุดแล้วทุกคนที่เหลือมีเวลาอีกไม่นาน จากนั้นทุกคนได้ขับบั้งไฟ ใครขึ้นสูงสุดชนะ
    function sky(q, m) { if (r.rules < 2 || r.over) return; if (m.l && !q.l) { q.l = num(m.l, 1, 9999); q.p = Math.max(q.p, 0); call(O.call); } if (m.h && q.H == null) q.h = num(m.h, 0, O.maxHigh); if (m.H != null && q.H == null) { q.H = q.h = Math.round(num(m.H, 0, O.maxHigh)); q.g = Math.round(num(m.g, 0, O.maxPoints * 2)); } }
    function num(x, a, b) { x = +x; return isFinite(x) ? Math.max(a, Math.min(b, x)) : a; }
    function got(m) {
      if (typeof m.id !== 'string' || m.id === me || m.id.length > 12 || typeof m.k !== 'string') return; var K = m.id + m.k; if (seen[K]) return; seen[K] = 1; var q = r.peers[m.id];
      if (bye[m.id] || m.t === 'hb' && q && m.q <= q.q) return; // ข้อความเก่าที่มาช้ากว่าจากอีกเซิร์ฟเวอร์
      if (m.t === 'hb') {
        if (!q) { if (others(true).length >= O.max - 1 && join > m.j) { if (!o.host && (r.state === 'lobby' || r.state === 'looking') && others(true).filter(function (x) { return x.j < join; }).length >= O.max - 1) r.state = 'full'; return; } q = r.peers[m.id] = { id: m.id, p: 0 }; }
        q.q = num(m.q, 0, 1e9); q.at = now(); if (q.out && !q.left) q.out = false; if (q.left) return; q.n = WHO.clean(m.n, 10); q.c = look(m.c); q.j = num(m.j, 0, 9e15); q.ph = m.ph === 'race' ? 'race' : 'lobby'; q.s = num(m.s, 0, 60); q.v = num(m.v, 1, 99); if (!r.over && !q.f && !(q.gz && !m.z)) q.p = num(m.p, 0, 1); q.w = typeof m.w === 'string' && Object.prototype.hasOwnProperty.call(ART.WEAR, m.w) ? m.w : ''; if (m.r && r.race && m.r === r.race.r) { if (r.rules > 1) { if (q.H == null) q.g = Math.round(num(m.g, 0, O.maxPoints * 2)); sky(q, m); } else points(q, m); }
        if (m.r && Array.isArray(m.i) && (!r.race || r.race.r !== m.r) && r.state !== 'result') begin({ r: String(m.r).slice(0, 12), seed: num(m.e, 0, 2e9), ids: m.i.slice(0, 4).map(String), G: num(m.G, 1, 99) }, now() - num(m.T, 0, 9e5));
        if (m.f && r.race && m.r === r.race.r) finish(q, num(m.f, 1, 9999)); else if (m.f && r.race && !m.r) finish(q, num(m.f, 1, 9999));
        if (r.state === 'looking') r.state = 'lobby'; boss();
        var n = others(true).filter(function (x) { return x.j < join; }).length; if (!o.host && n >= O.max && r.state === 'lobby') { r.state = 'full'; }
      }
      if (!q) return; q.at = now();
      if (m.t === 'start' && Array.isArray(m.i)) begin({ r: String(m.r).slice(0, 12), seed: num(m.e, 0, 2e9), ids: m.i.slice(0, 4).map(String), G: num(m.G, 1, 99) }, now() + 3000);
      if (m.t === 'buf' && m.to === me && m.w === 'cloud') { if (r.state === 'race' && !r.over && r.peers[me].l && r.peers[me].H == null && now() >= cprot) { cprot = now() + 5000; o.on.buffalo(q.n || 'เพื่อน', 'cloud'); } return; }
      if (m.t === 'buf' && m.to === me && r.state === 'race' && !r.over && !fin && !r.peers[me].l && now() >= prot) { prot = now() + O.protect * 1000; o.on.buffalo(q.n || 'เพื่อน', r.rules > 2 && typeof m.w === 'string' ? m.w : 'buffalo'); hb(); }
      if (m.t === 'fin' && r.race && m.r === r.race.r) { points(q, m); finish(q, num(m.f, 1, 9999)); }
      if (m.t === 'lift' && r.race && m.r === r.race.r) sky(q, { l: m.f }); if (m.t === 'land' && r.race && m.r === r.race.r) sky(q, { l: m.f, H: m.h, g: m.g });
      if (m.t === 'bye') { bye[m.id] = 1; q.out = q.left = true; if (r.state !== 'race') delete r.peers[m.id]; boss(); }
    }
    function look(c) { if (typeof c === 'string') { for (var i = 0; i < LEADS.length; i++) if (LEADS[i].id === c) return c; return LEADS[0].id; } return WHO.okLook(c) ? c : LEADS[0].id; }
    function points(q, m) { if (r.over || q.gz && !m.z) return; q.g = Math.round(num(m.g, 0, O.maxPoints)); q.gz = !!m.z; }
    function close() { if (!endAt) endAt = now() + O.settle * 1000; if (!froze) { froze = true; hb(); setTimeout(hb, 500); } } // แต้มหยุดนับพร้อมกันทุกเครื่องตอนคนแรกจุดบั้งไฟ
    function finish(q, f) { if (q.f || r.over) return; q.f = f; q.p = 1; close(); }
    function settle() {
      var l = Object.keys(r.peers).map(function (k) { return r.peers[k]; }).filter(function (q) { return r.race.ids.indexOf(q.id) >= 0; }); l.forEach(function (q) { q.p = Math.round(q.p * 1000) / 1000; });
      l.sort(function (a, b) { if (!!a.f !== !!b.f) return a.f ? -1 : 1; if (a.f) return a.f - b.f || (a.id < b.id ? -1 : 1); if (!!a.out !== !!b.out) return a.out ? 1 : -1; return b.p - a.p || (a.id < b.id ? -1 : 1); });
      var top = l[0], mx = Math.max.apply(null, l.map(function (q) { return q.out && !q.f ? 0 : q.g || 0; })); r.rank = l.map(function (q) { var w = top.f ? q.f && q.f - top.f <= 0.1001 : !q.out && q.p === top.p; return { name: q.n || 'ผู้เล่น', c: q.c, me: q.id === me, time: q.f || 0, p: q.p, out: !!q.out && !q.f, win: !!w, w: q.w || '', g: q.g || 0, fun: mx > 0 && q.g === mx && !(q.out && !q.f) }; }); r.over = true; r.peers[me].ph = 'lobby'; o.on.over();
    }
    function racers() { return Object.keys(r.peers).map(function (k) { return r.peers[k]; }).filter(function (q) { return r.race.ids.indexOf(q.id) >= 0; }); }
    function settleSky() {
      var l = racers(), ok = function (q) { return q.H != null; }; l.sort(function (a, b) { if (ok(a) !== ok(b)) return ok(a) ? -1 : 1; return (b.H || 0) - (a.H || 0) || (a.id < b.id ? -1 : 1); });
      var top = l.filter(ok)[0], mx = Math.max.apply(null, l.map(function (q) { return ok(q) ? q.g || 0 : 0; })); r.rank = l.map(function (q) { return { name: q.n || 'ผู้เล่น', c: q.c, me: q.id === me, h: q.H || 0, time: q.l || 0, p: q.p, out: !ok(q), win: ok(q) && q.H === top.H, w: q.w || '', g: q.g || 0, fun: mx > 0 && ok(q) && q.g === mx }; }); r.over = true; r.peers[me].ph = 'lobby'; o.on.over();
    }
    link = o.open(o.code, {
      msg: got, up: function () { downAt = 0; if (r.state === 'connecting') { r.state = o.host ? 'lobby' : 'looking'; asked = now(); } hb(); beat = now(); }, down: function () { if (!downAt) downAt = now(); },
      fail: function () { r.state = 'failed'; o.on.fail('connect'); }
    });
    r.tick = function () {
      var n = now(), k, q; if (r.state === 'failed') return; var gap = lastTick ? n - lastTick : 0; lastTick = n; r.down = !!downAt;
      if (gap > 4000 || downAt) { for (k in r.peers) r.peers[k].at += gap; } // เครื่องเราหายไปเอง ไม่นับว่าเพื่อนหลุด
      if (r.state === 'race' && !r.over && (gap > O.gone * 1000 || downAt && n - downAt > O.gone * 1000)) { r.state = 'failed'; link.close(); return o.on.fail('gone'); } if (n - beat > (r.state === 'race' ? r.peers[me].l && r.peers[me].H == null ? 900 : 1500 : 2000)) { beat = n; r.peers[me].at = n; hb(); } r.peers[me].at = n;
      r.lost = r.state === 'looking' && n - asked > 6000; if (r.state === 'looking' && n - asked > 180000) { r.state = 'failed'; link.close(); return o.on.fail('none'); } if (r.state === 'full') { r.state = 'failed'; say({ t: 'bye' }); link.close(); return o.on.fail('full'); }
      for (k in r.peers) { q = r.peers[k]; if (q.me) continue; q.weak = n - q.at > 8000; if (r.state !== 'race' && !r.over && n - q.at > 12000) delete r.peers[k]; else if (r.state === 'race' && n - q.at > (r.rules > 1 && r.peers[me].H != null ? O.goneEnd : O.gone) * 1000) q.out = q.left = true; } boss();
      if (r.state === 'race' && !r.over) {
        r.count = Math.max(0, Math.ceil((r.t0 - n) / 1000)); var el = (n - r.t0) / 1000;
        if (!r.alone && el > 3 && !others(true).some(function (q) { return r.race.ids.indexOf(q.id) >= 0; })) r.alone = true;
        if (r.rules > 1) {
          if (el >= O.limit) call(O.lateCall); if (r.callAt && n >= r.callAt && !r.peers[me].l && !called) { called = true; o.on.call(); }
          if (r.callAt && (racers().every(function (q) { return q.H != null || q.out; }) || n > r.callAt + O.skyMax * 1000) && r.peers[me].H != null) settleSky();
        } else { if (el >= O.limit && !endAt) close(); if (endAt && n >= endAt) settle(); }
      }
    };
    r.start = function () { if (!r.host || others(true).length + 1 < O.min) return; var rc = { r: Math.random().toString(36).slice(2, 9), seed: o.seed ? o.seed(r.level()) : Math.floor(Math.random() * 1e9), ids: r.list().map(function (q) { return q.id; }), G: r.level() }, m = { t: 'start', r: rc.r, e: rc.seed, i: rc.ids }; if (rc.G > 1) m.G = rc.G; say(m, 4); begin(rc, now() + 3000); };
    r.level = function () { return r.list().reduce(function (a, q) { return Math.min(a, q.v || 1); }, VER); };
    r.old = function () { return r.list().filter(function (q) { return (q.v || 1) < VER; }); };
    r.first = function () { return !r.rivals().some(function (q) { return q.l; }); };
    r.callLeft = function () { return r.callAt ? Math.max(0, Math.ceil((r.callAt - now()) / 1000)) : -1; };
    r.lift = function (t) { var q = r.peers[me]; if (!r.race || r.over || q.l) return; q.l = Math.max(1, Math.round(t * 1000) / 1000); call(O.call); say({ t: 'lift', r: r.race.r, f: q.l }, 4); hb(); };
    r.high = function (h) { r.peers[me].h = h; };
    r.land = function (h, g) { var q = r.peers[me]; if (!r.race || r.over || q.H != null) return; q.H = q.h = Math.round(h); q.g = Math.round(g); say({ t: 'land', r: r.race.r, f: q.l, h: q.H, g: q.g }, 4); hb(); };
    r.waiting = function () { return r.race ? racers().filter(function (q) { return !q.me && q.H == null && !q.out; }) : []; };
    r.progress = function (p, g) { if (r.rules > 1) { if (!r.peers[me].l) { r.peers[me].p = p; r.peers[me].g = Math.round(g || 0); } } else if (!froze) { r.peers[me].p = p; r.peers[me].g = Math.round(g || 0); } };
    r.launch = function (t) { if (!r.race || r.over || fin) return; fin = Math.round(t * 1000) / 1000; finish(r.peers[me], fin); say({ t: 'fin', r: r.race.r, f: fin, g: r.peers[me].g, z: 1 }, 4); hb(); };
    r.rivals = function () { return r.race ? others().filter(function (q) { return r.race.ids.indexOf(q.id) >= 0; }) : []; };
    r.canHit = function (q, last) { return !q.out && !q.f && !q.l && !q.weak && !(q.s > 0) && !(last === q.id && r.rivals().filter(function (x) { return !x.out; }).length > 1); };
    r.send = function (id, w) { var m = { t: 'buf', to: id }; if (w && w !== 'buffalo') m.w = w; say(m, 3); [1500, 3000, 4500, 6000].forEach(function (d) { setTimeout(function () { if (r.state === 'race') link.send(m); }, d); }); if (w !== 'cloud' && r.peers[id]) r.peers[id].s = O.protect; if (w === 'cloud' && r.peers[id]) r.peers[id].cl = now() + 5500; };
    r.canCloud = function (q) { return r.rules > 2 && !!q.l && q.H == null && !q.out && !q.weak && !(q.cl > now()); };
    r.list = function () { return Object.keys(r.peers).map(function (k) { return r.peers[k]; }).filter(function (q) { return !q.out; }).sort(function (a, b) { return a.j - b.j; }).slice(0, O.max); };
    r.lobby = function () { r.state = 'lobby'; r.race = null; r.t0 = 0; r.over = false; fin = 0; endAt = 0; froze = false; for (var k in r.peers) { r.peers[k].f = 0; r.peers[k].p = 0; r.peers[k].g = 0; r.peers[k].gz = false; wipe(r.peers[k]); if (r.peers[k].left) delete r.peers[k]; } r.callAt = 0; called = false; r.rules = 1; r.peers[me].ph = 'lobby'; };
    r.leave = function () { say({ t: 'bye' }, 2); link.close(); };
    r.last = function () { var m = r.peers[me].p; return r.rivals().every(function (q) { return q.out || q.p >= m; }); };
    return r;
  }
  return { make: make };
})(CFG.online);
