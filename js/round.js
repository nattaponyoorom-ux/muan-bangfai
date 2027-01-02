// สุ่มงานบุญของแต่ละรอบ: ผังงาน ร้านแรก ลำดับปลดล็อก เหตุการณ์ พรพญาแถน จากเลขเดียว ทุกเครื่องในห้องจึงได้งานเดียวกัน
var ROUND = (function (C) {
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(r, l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  var KINDS = ['rice', 'somtam', 'fish', 'chicken'], R = { rice: 1.9, somtam: 1.7, fish: 1.6, chicken: 1.3, bamboo: 1.9 };

  // ผังงาน 4 แบบ กลับซ้ายขวาได้ รวมเป็น 8 (ผังแรกคือผังเดิมของเกม)
  var LAY = [
    { rice: [-5.6, 1.6], somtam: [-2.2, 5.6], fish: [4.5, 3.9], pond: [5.2, 6.2], chicken: [6.9, -0.6], bamboo: [-6.2, 8.8], mud: [[1.4, 4.6], [-4.6, 11], [7.2, 9.4]], pad: [1.3, 0.9], stage: [5, 11.4], home: [-0.6, 10.6],
      t: { basket: [-2.9, -1.2], shoes: [-2.3, 0.9], stage: [3.4, 10.2], truck: [-0.6, 10.2], crew: [3.7, 0.2], rice: [-7.3, -1.6], somtam: [-4.5, 5.0], fish: [2.6, 2.9], chicken: [7.2, 1.9] } },
    { rice: [5.7, 6.4], somtam: [-5.7, 0.4], fish: [0.3, 3.3], pond: [0.3, 5.6], chicken: [-6.9, 5.2], bamboo: [-5.6, 9.2], mud: [[3.2, 1.9], [-3.4, 4.4], [7.2, 3.2]], pad: [5.4, 0.1], stage: [4.4, 11.4], home: [-1.2, 10.8],
      t: { basket: [-1.6, -1.2], shoes: [0.9, -0.6], stage: [2.6, 9.9], truck: [-1.2, 10.2], crew: [7.7, -0.9], rice: [3.4, 3.9], somtam: [-3.1, 1.4], fish: [-2.2, 2.9], chicken: [-7.4, 7.3] } },
    { rice: [-1.3, 8.2], somtam: [5.6, 0.3], fish: [-4.7, 2.2], pond: [-5.5, 4.5], chicken: [-6.9, -0.9], bamboo: [6.3, 6.4], mud: [[2.9, 4.6], [-3.1, 0.6], [1.9, 11.4]], pad: [0.3, 1.5], stage: [5.2, 11.4], home: [-6.2, 10.8],
      t: { basket: [-1.9, -1.4], shoes: [2.5, -0.9], stage: [3.5, 9.9], truck: [-6.2, 10.2], crew: [2.7, 1.8], rice: [1.7, 7.0], somtam: [7.7, 2.9], fish: [-2.3, 3.5], chicken: [-4.4, -1.1] } },
    { rice: [5.5, 1.9], somtam: [4.6, 7.6], fish: [-4.7, 0.6], pond: [-5.5, 2.9], chicken: [-7.0, 6.4], bamboo: [-4.6, 9.9], mud: [[-1.2, 3.4], [7.4, 6.0], [-7.4, 9.0]], pad: [0.4, 6.3], stage: [5.2, 11.5], home: [0.4, 11],
      t: { basket: [-1.8, -1.2], shoes: [1.0, -0.4], stage: [3.3, 10.4], truck: [0.2, 10.3], crew: [-2.0, 6.7], rice: [2.6, 0.9], somtam: [7.3, 7.9], fish: [-2.2, 0.9], chicken: [-4.7, 6.4] } }
  ];
  // ริมโขงตอนกลางคืน: ไม่มีหนองน้ำ หาปลาที่โป๊ะ แม่น้ำอยู่ด้านล่างทั้งแถบ
  var RIVER = { rice: [5.6, 1.7], somtam: [-5.7, 0.3], fish: [-1.9, 6.5], pond: [99, 99], chicken: [-7.0, 5.0], bamboo: [6.2, 6.0], mud: [[-4.4, 3.5]], pad: [0.5, 2.6], stage: [-5.2, 7.4], home: [3.1, 7.2], dock: [1.9, 7.3],
    t: { basket: [-1.9, -1.2], shoes: [1.9, -0.6], stage: [-3.9, 5.6], truck: [3.6, 6.6], crew: [-1.9, 3.5], rice: [2.7, 1.7], somtam: [-3.0, 1.0], fish: [-0.1, 6.0], chicken: [-7.3, 3.0] } };
  function world(n, flip, slots) {
    var L = n === 4 ? RIVER : LAY[n], f = flip ? -1 : 1, P = function (p) { return { x: p[0] * f, y: p[1] }; }, m = { key: n + (flip ? 'b' : 'a'), n: n, flip: !!flip, stalls: {}, sources: {}, t: {} }, k;
    KINDS.forEach(function (q, i) { m.stalls[q] = { x: -5.4 + 3.6 * slots.indexOf(q), y: -6 }; });
    for (k in R) { m.sources[k] = P(L[k]); m.sources[k].r = R[k]; }
    for (k in L.t) m.t[k] = P(L.t[k]);
    m.pond = P(L.pond); m.pond.rx = C.pond.rx; m.pond.ry = C.pond.ry; m.muds = L.mud.map(function (q) { q = P(q); q.r = C.mud.r; return q; });
    m.pad = P(L.pad); m.pad.r = C.pad.r; m.stage = P(L.stage); m.home = P(L.home); m.table = { x: m.sources.chicken.x + 0.8 * f, y: m.sources.chicken.y - 0.3 };
    var a = m.sources.somtam, b = m.sources.bamboo, q = m.sources.fish; m.trees = [[-1.1, 1.6], [0.2, 2.3], [1.5, 1.5], [0.2, 0.7]].map(function (d) { return [a.x + d[0] * f, a.y + d[1]]; }); m.grove = [[-1.3, 0.2], [0.1, 1.3], [1.3, 0.5]].map(function (d) { return [b.x + d[0] * f, b.y + d[1]]; });
    m.creel = { x: q.x - 0.2 * f, y: q.y + 0.45 }; m.field = { x: m.sources.rice.x, y: m.sources.rice.y }; if (L.dock) { m.dock = P(L.dock); m.river = 7.9; m.y1 = 7.7; } return m;
  }

  // ของสี่อย่างสลับชั้นกันได้ ราคา เวลาเก็บ และเวลาปรุงไปกับชั้น รอบไหนร้านไหนเปิดก่อนจึงยากง่ายเท่ากัน
  var TIER = KINDS.map(function (k) { return C.items[k]; });
  function goods(order) { var g = { bamboo: C.items.bamboo }; order.forEach(function (k, i) { g[k] = { tier: i, price: TIER[i].price, gather: TIER[i].gather, cook: TIER[i].cook }; }); return g; }

  // แผ่นปลดล็อก: wave = โผล่หลังเปิดร้านที่เท่าไร
  function tiles(o, m) {
    var k = o.order, S = function (i) { return 's_' + k[i]; }, t = m.t, nm = C.items, E = o.early, L = [], sale = o.theme === 'fair' ? 0.7 : 1;
    var up = { stage: [0, 150, 400, 600], truck: [0, 190, 420, 700], shoes1: [0, 100, 180, 260], hand: [0, 90, 200, 300] };
    function add(id, name, cost, p, after, need, main) { var q = { id: id, name: name, cost: main ? cost : Math.round(cost * sale / 10) * 10, x: p.x, y: p.y }; if (after) q.after = after; if (need) q.need = need; if (main) q.main = 1; L.push(q); }
    function shopAt(i) { var q = m.stalls[k[i]]; return { x: q.x, y: -4.4 }; }
    var w = { stage: 2, truck: 3, shoes1: 2, hand: 1 }; if (E !== 'hand') { w[E] = 1; w.hand = 2; if (E === 'truck') w.stage = 3; if (E === 'stage') w.truck = 2; }
    add(S(1), 'ร้าน' + nm[k[1]].name, 50, shopAt(1), null, null, 1);
    add('basket1', 'ตะกร้า 14 ชิ้น', 60, t.basket, S(1));
    add('h_' + k[0], 'ลูกมือร้าน' + nm[k[0]].name, up.hand[w.hand], t[k[0]], S(w.hand));
    add(S(2), 'ร้าน' + nm[k[2]].name, 220, shopAt(2), S(1), null, 1);
    add('h_' + k[1], 'ลูกมือร้าน' + nm[k[1]].name, 200, t[k[1]], S(2));
    add('basket2', 'ตะกร้า 24 ชิ้น', 260, t.basket, 'basket1', S(2));
    add('shoes1', 'รองเท้าวิ่งไว', up.shoes1[w.shoes1], t.shoes, S(w.shoes1));
    add('stage', 'เวทีหมอลำ', up.stage[w.stage], t.stage, S(w.stage));
    add(S(3), 'ร้าน' + nm[k[3]].name, 600, shopAt(3), S(2), null, 1);
    add('h_' + k[2], 'ลูกมือร้าน' + nm[k[2]].name, 380, t[k[2]], S(3));
    add('h_' + k[3], 'ลูกมือร้าน' + nm[k[3]].name, 600, t[k[3]], S(3));
    add('truck', 'รถอีแต๋น', up.truck[w.truck], t.truck, S(w.truck));
    add('basket3', 'ตะกร้า 40 ชิ้น', 700, t.basket, 'basket2', S(3));
    add('shoes2', 'รองเท้าวิ่งไวมาก', 500, t.shoes, 'shoes1', S(3));
    add('pad', 'ลานบั้งไฟ', o.rules > 1 ? 1000 : 1200, m.pad, S(3), null, 1);
    add('master', 'จ้างช่างบั้งไฟ', 1800, t.crew, 'pad', 'bamboo', 1);
    add('deco', 'เอ้บั้งไฟ', 2400, t.crew, 'master', null, 1);
    return L;
  }

  function classic() { // กติกาแบบเดิม ใช้ตอนในห้องมีคนที่ยังเปิดเกมรุ่นเก่าค้างไว้
    var m = world(0, false, KINDS), E = {}, k; m.muds = m.muds.slice(0, 1); for (k in C.events) if (C.events[k].after) E[k] = Object.assign({}, C.events[k]);
    return { rules: 1, map: m, order: KINDS, slots: KINDS, goods: goods(KINDS), tiles: C.tiles, events: E, theme: '', early: 'hand', offers: [], pal: 0, plan: ['s_somtam', 'basket1', 'h_rice', 's_fish', 'basket2', 'h_somtam', 'shoes1', 's_chicken', 'stage', 'h_chicken', 'h_fish', 'basket3', 'truck', 'pad', 'master', 'deco'] };
  }
  var THEMES = Object.keys(C.themes).filter(function (k) { return !C.themes[k].only; }), BAD = ['chicken', 'stray', 'hoarder', 'muddle'];
  function make(seed, rules) {
    if (rules === 1) return classic();
    var r = rng((seed ^ 0x3c6ef372) | 0), o = { rules: rules || 3, i: 0 }, i; for (i = 0; i < 3; i++) r();
    o.order = mix(r, KINDS); o.slots = mix(r, KINDS); o.theme = THEMES[Math.floor(r() * THEMES.length)]; o.early = ['hand', 'stage', 'truck', 'shoes1'][Math.floor(r() * 4)]; o.pal = Math.floor(r() * 3);
    var n = Math.floor(r() * LAY.length), fl = r() < 0.5; o.map = world(n, fl, o.slots); if (o.theme !== 'mud') o.map.muds = o.map.muds.slice(0, 1);
    o.goods = goods(o.order); o.tiles = tiles(o, o.map);
    // เหตุการณ์: ควายกับงานฝากมีทุกรอบ ตัวป่วนมาสองอย่างจากสี่ ขบวนมาหนึ่งหรือสองขบวน และเวลามาไม่ซ้ำกัน
    var s = function (q) { return 's_' + o.order[q]; }, AT = { buffalo: s(2), chicken: s(2), stray: s(2), spicy: s(1), hoarder: s(1), muddle: s(2), parade: 'stage', pride: s(3), ask: s(1) }, on = ['buffalo', 'spicy', 'ask'].concat(mix(r, BAD).slice(0, 2)), p = r(); if (p < 0.65) on.push('parade'); if (p > 0.35) on.push('pride');
    if (o.theme === 'rush' && on.indexOf('stray') < 0) on.push('stray');
    o.events = {}; on.forEach(function (k) { var e = Object.assign({}, C.events[k]), q = 0.55 + r() * 0.9; e.after = AT[k]; e.first = Math.round(e.first * q); o.events[k] = e; });
    var T = C.themes[o.theme]; if (T.events) for (i in T.events) if (o.events[i]) Object.assign(o.events[i], T.events[i]);
    // พรพญาแถน: สามครั้ง ครั้งละสามอย่าง ไม่ซ้ำกันในรอบเดียว
    var all = mix(r, Object.keys(C.powers)), a = all.filter(function (k) { return !C.powers[k].late; }).slice(0, 3), rest = all.filter(function (k) { return a.indexOf(k) < 0; }); o.offers = [a, rest.slice(0, 3), rest.slice(3, 6)];
    if (o.rules > 2) fresh(o, rng((seed ^ 0x5f356495) | 0), fl); o.plan = plan(o); return o;
  }
  // กติการุ่น 3: มินิเกมสองอย่าง และบางรอบเป็นงานกลางคืนริมโขง
  function fresh(o, r, fl) {
    var i, k, t3 = 's_' + o.order[2], t4 = 's_' + o.order[3]; for (i = 0; i < 3; i++) r();
    o.place = r() < 0.4 ? 'river' : 'field';
    if (o.place === 'river') {
      o.map = world(4, fl, o.slots); o.theme = 'naga'; o.tiles = tiles(o, o.map); o.pal = 3;
      o.events.naga = Object.assign({}, C.events.naga, { after: 's_' + o.order[1], first: 14 + Math.round(r() * 10) }); o.events.boat = Object.assign({}, C.events.boat, { after: t3, first: 20 + Math.round(r() * 20) });
      o.events.buffalo = Object.assign({}, C.events.buffalo, { after: t3, first: Math.round(30 + r() * 25) }); delete o.events.stray;
    }
    o.events.drum = Object.assign({}, C.events.drum, { after: 'stage', first: 8 + Math.round(r() * 10) });
    o.events.race = Object.assign({}, C.events.race, { after: r() < 0.5 ? t3 : t4, first: 24 + Math.round(r() * 30) });
  }
  function plan(o) { // ลำดับที่ลูกศรแนะนำ: ของถูกก่อนในแต่ละช่วง ร้านใหม่คั่นกลาง
    var W = [[], [], [], []], at = {}, out = []; o.tiles.forEach(function (t) { var n = t.need && t.need !== 'bamboo' ? t.need : t.after; if (!t.main) { W[o.order.indexOf((n || '').slice(2))].push(t); } });
    for (var i = 1; i < 4; i++) { out.push('s_' + o.order[i]); W[i].sort(function (a, b) { return a.cost - b.cost; }); var n = i < 3 ? 3 : 6; out = out.concat(W[i].slice(0, n).map(function (t) { return t.id; })); if (i < 3) W[i + 1] = W[i + 1].concat(W[i].slice(n)); } return out.concat(['pad', 'master', 'deco']);
  }
  return { make: make, rng: rng, mix: mix, KINDS: KINDS, LAY: LAY, world: world };
})(typeof CFG !== 'undefined' ? CFG : require('./config.js'));
if (typeof module !== 'undefined') module.exports = ROUND;
