// ชื่อเริ่มต้นของตัวละครทุกตัวอยู่ตรงนี้ที่เดียว อยากเปลี่ยนชื่อเริ่มต้นให้แก้ในเครื่องหมายคำพูด
var NAMES = {
  fai: 'ฝ้าย', boon: 'บุญมี', ton: 'ต้น', non: 'นนท์', thong: 'ทอง', kham: 'คำ', praew: 'แพรว', tong: 'โต้ง', kla: 'กล้า',
  sa: 'แม่ใหญ่สา', joi: 'น้าจ่อย', duean: 'เดือน', dao: 'ดาว', ploy: 'ครูพลอย', ek: 'ช่างเอก', phum: 'ภูมิ', huang: 'จอมหวงของกิน', jod: 'คนจดออเดอร์'
};
// ตัวที่เลือกเล่นได้ ทุกตัวค่าเท่ากันหมด
var LEADS = [
  { id: 'fai', who: ['fai'], role: 'นางรำ', intro: 'รำแถวหน้าขบวนแห่ จำทางได้ทั้งงาน' },
  { id: 'boon', who: ['boon'], role: 'หมอแคน', intro: 'เป่าแคนทีไร คนทั้งงานลุกมาฟ้อน' },
  { id: 'pair1', who: ['ton', 'non'], role: 'คู่รักร้านไก่ย่าง', intro: 'แฟนกันมาห้าปี ย่างไก่หนังกรอบที่สุดในงาน' },
  { id: 'pair2', who: ['thong', 'kham'], role: 'คู่รักรุ่นใหญ่', intro: 'พ่อใหญ่แม่ใหญ่ที่ทุกคนในงานรู้จัก' },
  { id: 'praew', who: ['praew'], role: 'มือกลอง', intro: 'เป็นไบ รักเสียงกลอง ตีได้ไม่พักทั้งขบวน' },
  { id: 'tong', who: ['tong'], role: 'นักพากย์บั้งไฟ', intro: 'พากย์มันจนคนลุ้นกันทั้งทุ่ง' },
  { id: 'kla', who: ['kla'], role: 'คนเลี้ยงควาย', intro: 'เป็นเกย์ เลี้ยงควายมาแต่เล็ก เข้าใจควายที่สุดในงาน' }
];
// งานแต่งตอนจบ: คู่ที่เป็นแฟนกันอยู่แล้ว กับคนโสดที่จับคู่เองได้ (กล้าชอบผู้ชาย จึงจับคู่กับผู้ชายหรือตัวละครที่สร้างเอง)
var COUPLES = [['ton', 'non'], ['duean', 'dao'], ['ek', 'phum'], ['thong', 'kham']];
var SINGLES = ['kla', 'boon', 'tong', 'joi', 'fai', 'praew', 'ploy'], NOTWITH = { kla: ['fai', 'praew', 'ploy'] };
// หน้าที่ของคนในงานที่ไม่ได้เป็นตัวเลือกเล่น
var JOBS_IN_FAIR = { sa: 'ร้านข้าวเหนียว', joi: 'ร้านส้มตำ', duean: 'ร้านปลาเผา', dao: 'ร้านปลาเผา', ploy: 'หัวหน้าคณะหมอลำ', ek: 'ช่างบั้งไฟ', phum: 'ช่างบั้งไฟ', huang: 'เดินเที่ยวงาน', jod: 'จดออเดอร์', ton: 'ร้านไก่ย่าง', non: 'ร้านไก่ย่าง', thong: 'พ่อใหญ่', kham: 'แม่ใหญ่' };
// ชิ้นส่วนสำหรับสร้างตัวละครเอง เพิ่มตัวเลือกใหม่ให้ต่อท้ายเสมอ ตัวที่สร้างไว้แล้วจะได้ไม่เปลี่ยนหน้าตา
var PARTS = {
  max: 12,
  hair: [['short', 'ผมสั้น'], ['part', 'ผมแสก'], ['bob', 'ผมบ๊อบ'], ['pony', 'ผมหางม้า'], ['bun', 'ผมมวย'], ['long', 'ผมยาว']],
  hc: [['#24161a', 'ดำ'], ['#4a2a20', 'น้ำตาล'], ['#7a4a2a', 'น้ำตาลอ่อน'], ['#cfc9c2', 'เทา'], ['#b8383a', 'แดง'], ['#3f5fb8', 'น้ำเงิน']],
  sk: [[0, 'ผิว 1'], [1, 'ผิว 2'], [2, 'ผิว 3'], [3, 'ผิว 4'], [4, 'ผิว 5'], [5, 'ผิว 6']],
  top: [['#d81b6a', 'บานเย็น'], ['#1f3f86', 'คราม'], ['#17857f', 'เขียวน้ำทะเล'], ['#f2a63a', 'ส้มทอง'], ['#f6efdd', 'ขาว'], ['#7a57b5', 'ม่วง'], ['#c8452f', 'แดงอิฐ'], ['#3f9a57', 'เขียวใบตอง'], ['#3a3340', 'ดำ']],
  bot: [['pants', 'กางเกง'], ['sin', 'ผ้าซิ่น'], ['sarong', 'โสร่ง']],
  bc: [['#3a2a33', 'ดำ'], ['#28485c', 'กรมท่า'], ['#7c2f55', 'เปลือกมังคุด'], ['#0f6f78', 'เขียวหัวเป็ด'], ['#7b4a2c', 'น้ำตาล'], ['#52606b', 'เทา']],
  cloth: [[null, 'ไม่มีผ้า'], ['#d8392b', 'ผ้าขาวม้าแดง'], ['#2f5fb3', 'ผ้าขาวม้าน้ำเงิน'], ['#1d8a5a', 'ผ้าขาวม้าเขียว'], ['#e0a020', 'ผ้าขาวม้าเหลือง'], ['s#ffc43a', 'สไบทอง'], ['s#ff7ab0', 'สไบชมพู']],
  acc: [['', 'ไม่มีของ'], ['flower', 'ดอกไม้'], ['straw', 'หมวกสาน'], ['band', 'ผ้าคาดหัว'], ['khaen', 'แคน'], ['drum', 'กลอง'], ['mic', 'ไมค์']],
  job: [[0, 'หมอแคน'], [0, 'คนรำ'], [0, 'คนเลี้ยงควาย'], [0, 'มือกลอง'], [0, 'นักร้องหมอลำ'], [0, 'ช่างบั้งไฟ'], [0, 'คนขายของ'], [0, 'คนทอผ้า'], [0, 'ชาวนา'], [0, 'นักพากย์บั้งไฟ'], [0, 'คนขับรถอีแต๋น'], [0, 'คนมาเที่ยวงาน']]
};
PARTS.keys = ['hair', 'hc', 'sk', 'top', 'bot', 'bc', 'cloth', 'acc', 'job'];
PARTS.label = { hair: 'ทรงผม', hc: 'สีผม', sk: 'สีผิว', top: 'เสื้อ', bot: 'ท่อนล่าง', bc: 'สีท่อนล่าง', cloth: 'ผ้า', acc: 'ของติดตัว', job: 'หน้าที่' };

// ชื่อที่ผู้เล่นตั้งเอง เก็บในเครื่องนี้เท่านั้น
var WHO = (function () {
  var own = {}, mine = [], nick = '', LIM = 12;
  function clean(x, n) { // ตัดอักขระควบคุม เหลือข้อความล้วนไม่เกินที่กำหนด
    x = String(x == null ? '' : x).replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim(); n = n || LIM; var q;
    try { q = Array.from(new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(x), function (g) { return g.segment; }); } catch (e) { q = Array.from(x); }
    return q.slice(0, n).join('').slice(0, n * 3).trim();
  }
  function okLook(a) { return Array.isArray(a) && a.length === 9 && PARTS.keys.every(function (k, i) { return Number.isInteger(a[i]) && a[i] >= 0 && a[i] < PARTS[k].length; }); }
  function key(a) { // ลงทะเบียนหน้าตาให้ตัววาด แล้วคืนชื่อคีย์
    var k = 'x' + a.slice(0, 8).join('_'), v = function (i) { return PARTS[PARTS.keys[i]][a[i]][0]; };
    if (!ART.P[k]) { var c = v(6), ac = v(7), p = { hair: v(0), hc: v(1), sk: v(2), top: v(3), bot: v(4), bc: v(5), hem: '#f0b73c' }; if (c && c[0] === 's') p.sabai = c.slice(1); else if (c) p.sash = c; if (ac === 'flower') p.flower = '#fff2c9'; else if (ac === 'band') p.band = '#fff3d6'; else if (ac) p[ac] = 1; ART.P[k] = p; }
    return k;
  }
  function load(d) { d = d || {}; own = {}; mine = []; var k; if (d.names) for (k in NAMES) if (d.names[k]) { var c = clean(d.names[k]); if (c) own[k] = c; } if (Array.isArray(d.mine)) d.mine.slice(0, PARTS.max).forEach(function (m) { if (m && okLook(m.look)) mine.push({ id: String(m.id).replace(/[^a-z0-9]/g, '').slice(0, 12) || 'm', name: clean(m.name), look: m.look.slice() }); }); nick = clean(d.nick, 10); }
  function dump() { return { names: own, mine: mine, nick: nick }; }
  function name(k) { return own[k] || NAMES[k] || ''; }
  function leads() { return LEADS.concat(mine.map(function (m) { return { id: m.id, who: [key(m.look)], look: m.look, role: PARTS.job[m.look[8]][1], intro: 'ตัวละครที่คุณสร้างเอง', own: m }; })); }
  function lead(id) { var l = leads(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return l[0]; }
  function title(l) { return l.own ? l.own.name || 'ไม่มีชื่อ' : l.who.map(name).join('กับ'); }
  return { clean: clean, load: load, dump: dump, name: name, pair: function (a, b) { return name(a) + 'กับ' + name(b); }, leads: leads, lead: lead, title: title, key: key, okLook: okLook,
    set: function (k, v) { v = clean(v); if (v && v !== NAMES[k]) own[k] = v; else delete own[k]; }, raw: function (k) { return own[k] || ''; }, resetAll: function () { own = {}; },
    get mine() { return mine; }, add: function () { if (mine.length >= PARTS.max) return null; var r = function (n) { return Math.floor(Math.random() * n); }, m = { id: 'm' + Date.now().toString(36), name: '', look: PARTS.keys.map(function (k) { return r(k === 'acc' ? 4 : k === 'hc' ? 3 : PARTS[k].length); }) }; mine.push(m); return m; }, remove: function (id) { mine = mine.filter(function (m) { return m.id !== id; }); },
    get nick() { return nick; }, set nick(v) { nick = clean(v, 10); } };
})();
