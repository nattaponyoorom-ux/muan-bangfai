// กติกาของห้องแข่ง: ใครอยู่ในห้อง เริ่มเมื่อไร ใครชนะ ไม่รู้ว่าข้อความเดินทางมาอย่างไร
var ROOM = (function (O) {
  function make(o) { // o: {code, host, nick, look, open, on:{start,buffalo,over,fail,change}}
    var me = Math.random().toString(36).slice(2, 10), r = { code: o.code, me: me, peers: {}, state: 'connecting', host: false, race: null, t0: 0, over: false, rank: [], count: 0, alone: false }, seen = {}, join = o.host ? 0 : Date.now(), beat = 0, opened = Date.now(), prot = 0, fin = 0, endAt = 0, froze = false, asked = 0, downAt = 0, lastTick = 0, seq = 0, bye = {}, link;
    r.peers[me] = { id: me, n: o.nick, c: o.look, w: o.wear || '', j: join, at: Date.now(), p: 0, g: 0, me: true, ph: 'lobby' };
    function now() { return Date.now(); }
    function say(m, times) { m.id = me; m.k = m.k || Math.random().toString(36).slice(2, 9); link.send(m); for (var i = 1; i < (times || 1); i++) setTimeout(function () { link.send(m); }, i * 350); }
    function hb() { var q = r.peers[me]; var m = { t: 'hb', q: ++seq, n: q.n, c: q.c, j: join, ph: q.ph, p: Math.round(q.p * 1000) / 1000, s: Math.max(0, Math.ceil((prot - now()) / 1000)) }; if (fin) m.f = fin; if (r.peers[me].w) m.w = r.peers[me].w; m.g = q.g || 0; if (froze) m.z = 1; if (r.race && !r.over) { m.r = r.race.r; m.e = r.race.seed; m.i = r.race.ids; m.T = now() - r.t0; } say(m); }
    function others(live) { return Object.keys(r.peers).filter(function (k) { return k !== me && (!live || !r.peers[k].out); }).map(function (k) { return r.peers[k]; }); }
    function boss() { var b = null; for (var k in r.peers) { var q = r.peers[k]; if (!q.out && (!b || q.j < b.j || q.j === b.j && q.id < b.id)) b = q; } r.host = !!b && b.id === me; }
    function begin(rc, t0) { if (r.race && r.race.r === rc.r) return; if (rc.ids.indexOf(me) < 0) { r.state = 'busy'; return; } r.race = rc; r.t0 = t0; r.over = false; r.rank = []; r.alone = false; fin = 0; endAt = 0; froze = false; prot = 0; for (var k in r.peers) { r.peers[k].p = 0; r.peers[k].g = 0; r.peers[k].gz = false; r.peers[k].f = 0; r.peers[k].left = false; } r.peers[me].ph = 'race'; r.state = 'race'; o.on.start(rc.seed); }
    function num(x, a, b) { x = +x; return isFinite(x) ? Math.max(a, Math.min(b, x)) : a; }
    function got(m) {
      if (typeof m.id !== 'string' || m.id === me || m.id.length > 12 || typeof m.k !== 'string') return; var K = m.id + m.k; if (seen[K]) return; seen[K] = 1; var q = r.peers[m.id];
      if (bye[m.id] || m.t === 'hb' && q && m.q <= q.q) return; // ข้อความเก่าที่มาช้ากว่าจากอีกเซิร์ฟเวอร์
      if (m.t === 'hb') {
        if (!q) { if (others(true).length >= O.max - 1 && join > m.j) { if (!o.host && (r.state === 'lobby' || r.state === 'looking') && others(true).filter(function (x) { return x.j < join; }).length >= O.max - 1) r.state = 'full'; return; } q = r.peers[m.id] = { id: m.id, p: 0 }; }
        q.q = num(m.q, 0, 1e9); q.at = now(); if (q.out && !q.left) q.out = false; if (q.left) return; q.n = WHO.clean(m.n, 10); q.c = look(m.c); q.j = num(m.j, 0, 9e15); q.ph = m.ph === 'race' ? 'race' : 'lobby'; q.s = num(m.s, 0, 60); if (!r.over && !q.f && !(q.gz && !m.z)) q.p = num(m.p, 0, 1); q.w = typeof m.w === 'string' && Object.prototype.hasOwnProperty.call(ART.WEAR, m.w) ? m.w : ''; if (m.r && r.race && m.r === r.race.r) points(q, m);
        if (m.r && Array.isArray(m.i) && (!r.race || r.race.r !== m.r) && r.state !== 'result') begin({ r: String(m.r).slice(0, 12), seed: num(m.e, 0, 2e9), ids: m.i.slice(0, 4).map(String) }, now() - num(m.T, 0, 9e5));
        if (m.f && r.race && m.r === r.race.r) finish(q, num(m.f, 1, 9999)); else if (m.f && r.race && !m.r) finish(q, num(m.f, 1, 9999));
        if (r.state === 'looking') r.state = 'lobby'; boss();
        var n = others(true).filter(function (x) { return x.j < join; }).length; if (!o.host && n >= O.max && r.state === 'lobby') { r.state = 'full'; }
      }
      if (!q) return; q.at = now();
      if (m.t === 'start' && Array.isArray(m.i)) begin({ r: String(m.r).slice(0, 12), seed: num(m.e, 0, 2e9), ids: m.i.slice(0, 4).map(String) }, now() + 3000);
      if (m.t === 'buf' && m.to === me && r.state === 'race' && !r.over && !fin && now() >= prot) { prot = now() + O.protect * 1000; o.on.buffalo(q.n || 'เพื่อน'); hb(); }
      if (m.t === 'fin' && r.race && m.r === r.race.r) { points(q, m); finish(q, num(m.f, 1, 9999)); }
      if (m.t === 'bye') { bye[m.id] = 1; q.out = q.left = true; if (r.state !== 'race') delete r.peers[m.id]; boss(); }
    }
    function look(c) { if (typeof c === 'string') { for (var i = 0; i < LEADS.length; i++) if (LEADS[i].id === c) return c; return LEADS[0].id; } return WHO.okLook(c) ? c : LEADS[0].id; }
    function points(q, m) { if (r.over || q.gz && !m.z) return; q.g = Math.round(num(m.g, 0, O.maxPoints)); q.gz = !!m.z; }
    function close() { if (!endAt) endAt = now() + O.settle * 1000; if (!froze) { froze = true; hb(); setTimeout(hb, 500); } } // แต้มหยุดนับพร้อมกันทุกเครื่องตอนคนแรกจุดบั้งไฟ
    function finish(q, f) { if (q.f || r.over) return; q.f = f; q.p = 1; close(); }
    function settle() {
      var l = Object.keys(r.peers).map(function (k) { return r.peers[k]; }).filter(function (q) { return r.race.ids.indexOf(q.id) >= 0; }); l.forEach(function (q) { q.p = Math.round(q.p * 1000) / 1000; });
      l.sort(function (a, b) { if (!!a.f !== !!b.f) return a.f ? -1 : 1; if (a.f) return a.f - b.f; if (!!a.out !== !!b.out) return a.out ? 1 : -1; return b.p - a.p || (a.id < b.id ? -1 : 1); });
      var top = l[0], mx = Math.max.apply(null, l.map(function (q) { return q.out && !q.f ? 0 : q.g || 0; })); r.rank = l.map(function (q) { var w = top.f ? q.f && q.f - top.f <= 0.1001 : !q.out && q.p === top.p; return { name: q.n || 'ผู้เล่น', c: q.c, me: q.id === me, time: q.f || 0, p: q.p, out: !!q.out && !q.f, win: !!w, w: q.w || '', g: q.g || 0, fun: mx > 0 && q.g === mx && !(q.out && !q.f) }; }); r.over = true; r.peers[me].ph = 'lobby'; o.on.over();
    }
    link = o.open(o.code, {
      msg: got, up: function () { downAt = 0; if (r.state === 'connecting') { r.state = o.host ? 'lobby' : 'looking'; asked = now(); } hb(); beat = now(); }, down: function () { if (!downAt) downAt = now(); },
      fail: function () { r.state = 'failed'; o.on.fail('connect'); }
    });
    r.tick = function () {
      var n = now(), k, q; if (r.state === 'failed') return; var gap = lastTick ? n - lastTick : 0; lastTick = n; r.down = !!downAt;
      if (gap > 4000 || downAt) { for (k in r.peers) r.peers[k].at += gap; } // เครื่องเราหายไปเอง ไม่นับว่าเพื่อนหลุด
      if (r.state === 'race' && !r.over && (gap > O.gone * 1000 || downAt && n - downAt > O.gone * 1000)) { r.state = 'failed'; link.close(); return o.on.fail('gone'); } if (n - beat > (r.state === 'race' ? 1500 : 2000)) { beat = n; r.peers[me].at = n; hb(); } r.peers[me].at = n;
      r.lost = r.state === 'looking' && n - asked > 6000; if (r.state === 'looking' && n - asked > 180000) { r.state = 'failed'; link.close(); return o.on.fail('none'); } if (r.state === 'full') { r.state = 'failed'; say({ t: 'bye' }); link.close(); return o.on.fail('full'); }
      for (k in r.peers) { q = r.peers[k]; if (q.me) continue; q.weak = n - q.at > 8000; if (r.state !== 'race' && !r.over && n - q.at > 12000) delete r.peers[k]; else if (r.state === 'race' && n - q.at > O.gone * 1000) q.out = q.left = true; } boss();
      if (r.state === 'race' && !r.over) {
        r.count = Math.max(0, Math.ceil((r.t0 - n) / 1000)); var el = (n - r.t0) / 1000;
        if (!r.alone && el > 3 && !others(true).some(function (q) { return r.race.ids.indexOf(q.id) >= 0; })) r.alone = true;
        if (el >= O.limit && !endAt) close(); if (endAt && n >= endAt) settle();
      }
    };
    r.start = function () { if (!r.host || others(true).length + 1 < O.min) return; var rc = { r: Math.random().toString(36).slice(2, 9), seed: Math.floor(Math.random() * 1e9), ids: r.list().map(function (q) { return q.id; }) }; say({ t: 'start', r: rc.r, e: rc.seed, i: rc.ids }, 4); begin(rc, now() + 3000); };
    r.progress = function (p, g) { if (!froze) { r.peers[me].p = p; r.peers[me].g = Math.round(g || 0); } };
    r.launch = function (t) { if (!r.race || r.over || fin) return; fin = Math.round(t * 1000) / 1000; finish(r.peers[me], fin); say({ t: 'fin', r: r.race.r, f: fin, g: r.peers[me].g, z: 1 }, 4); hb(); };
    r.rivals = function () { return r.race ? others().filter(function (q) { return r.race.ids.indexOf(q.id) >= 0; }) : []; };
    r.canHit = function (q, last) { return !q.out && !q.f && !q.weak && !(q.s > 0) && !(last === q.id && r.rivals().filter(function (x) { return !x.out; }).length > 1); };
    r.send = function (id) { say({ t: 'buf', to: id }, 3); if (r.peers[id]) r.peers[id].s = O.protect; };
    r.list = function () { return Object.keys(r.peers).map(function (k) { return r.peers[k]; }).filter(function (q) { return !q.out; }).sort(function (a, b) { return a.j - b.j; }).slice(0, O.max); };
    r.lobby = function () { r.state = 'lobby'; r.race = null; r.t0 = 0; r.over = false; fin = 0; endAt = 0; froze = false; for (var k in r.peers) { r.peers[k].f = 0; r.peers[k].p = 0; r.peers[k].g = 0; r.peers[k].gz = false; if (r.peers[k].left) delete r.peers[k]; } r.peers[me].ph = 'lobby'; };
    r.leave = function () { say({ t: 'bye' }, 2); link.close(); };
    r.last = function () { var m = r.peers[me].p; return r.rivals().every(function (q) { return q.out || q.p >= m; }); };
    return r;
  }
  return { make: make };
})(CFG.online);
