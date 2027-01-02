// ตัวเลขทุกตัวของเกมอยู่ในไฟล์นี้ไฟล์เดียว แก้ที่นี่แล้วเปลี่ยนทั้งเกม
// หน่วย: ระยะ = ก้าว, เวลา = วินาที, เงิน = บาท
var CFG = {
  player: { speed: 3.8, dropReach: 1.25, pickReach: 1.25, stun: 0.8 },
  basket: [8, 14, 24, 40],              // จำนวนชิ้นที่แบกได้ในแต่ละขั้น
  shoes: [1, 1.15, 1.3],                // ความเร็วคูณ
  bounds: { x0: -8.4, x1: 8.4, y0: -4.7, y1: 12.2 },

  // ของแต่ละอย่าง: เก็บกี่วินาทีต่อชิ้น ปรุงกี่วินาทีต่อชุด ขายชุดละเท่าไร
  items: {
    rice:    { name: 'ข้าวเหนียว', raw: 'รวงข้าว',  place: 'นาข้าว',     gather: 0.32, cook: 0.9, price: 5 },
    somtam:  { name: 'ส้มตำ',     raw: 'มะละกอ',   place: 'ต้นมะละกอ',  gather: 0.38, cook: 1.1, price: 10 },
    fish:    { name: 'ปลาเผา',    raw: 'ปลา',      place: 'หนองปลา',    gather: 0.46, cook: 1.3, price: 18 },
    chicken: { name: 'ไก่ย่าง',   raw: 'ไก่หมัก',  place: 'โต๊ะหมักไก่', gather: 0.52, cook: 1.5, price: 30 },
    bamboo:  { name: 'ไม้ไผ่',    raw: 'ไม้ไผ่',   place: 'กอไผ่',      gather: 0.40, cook: 0,   price: 0 }
  },
  stalls: {
    rice:    { x: -5.4, y: -6 }, somtam: { x: -1.8, y: -6 },
    fish:    { x: 1.8, y: -6 },  chicken: { x: 5.4, y: -6 }
  },
  rawMax: 60,                            // ร้านหนึ่งเก็บของสดได้สูงสุด
  sources: {
    rice: { x: -5.6, y: 1.6, r: 1.9 }, somtam: { x: -2.2, y: 5.6, r: 1.7 },
    fish: { x: 4.5, y: 3.9, r: 1.6 }, chicken: { x: 6.9, y: -0.6, r: 1.3 },
    bamboo: { x: -6.2, y: 8.8, r: 1.9 }
  },
  pond: { x: 5.2, y: 6.2, rx: 2.5, ry: 1.9 },
  mud: { x: 1.4, y: 4.6, r: 1.05, slow: 0.55, slipAt: 8, drop: 3, stun: 0.7, again: 5 },
  pad: { x: 1.3, y: 0.9, r: 1.5 },

  customers: {
    every: 4.6, line: 4, patience: 45, walk: 2.6,
    want: [1, 3], couple: 0.14, coupleWant: 2, couplePay: 1.5,
    firstFree: 60                        // นาทีแรกไม่มีลูกค้าเดินหนี
  },
  helper: { speed: 2.7, cap: 5, slow: 1.5 },   // เก็บช้ากว่าผู้เล่น 1.5 เท่า

  // แผ่นปลดล็อก: main = ต้องมีถึงจะจุดบั้งไฟได้, after = ต้องซื้ออะไรก่อนถึงจะโผล่
  tiles: [
    { id: 's_somtam',  name: 'ร้านส้มตำ',      cost: 50,   x: -1.8, y: -4.4, main: 1 },
    { id: 'basket1',   name: 'ตะกร้า 14 ชิ้น',  cost: 60,   x: -2.9, y: -1.2, after: 's_somtam' },
    { id: 'h_rice',    name: 'ลูกมือร้านข้าว',  cost: 90,   x: -7.3, y: -1.6, after: 's_somtam' },
    { id: 's_fish',    name: 'ร้านปลาเผา',     cost: 220,  x: 1.8,  y: -4.4, main: 1, after: 's_somtam' },
    { id: 'h_somtam',  name: 'ลูกมือร้านส้มตำ', cost: 200,  x: -4.5, y: 5.0, after: 's_fish' },
    { id: 'basket2',   name: 'ตะกร้า 24 ชิ้น',  cost: 260,  x: -2.9, y: -1.2, after: 'basket1', need: 's_fish' },
    { id: 'shoes1',    name: 'รองเท้าวิ่งไว',   cost: 180,  x: -2.3, y: 0.9, after: 's_fish' },
    { id: 'stage',     name: 'เวทีหมอลำ',      cost: 400,  x: 3.4,  y: 10.2, after: 's_fish' },
    { id: 's_chicken', name: 'ร้านไก่ย่าง',     cost: 600,  x: 5.4,  y: -4.4, main: 1, after: 's_fish' },
    { id: 'h_fish',    name: 'ลูกมือร้านปลา',   cost: 380,  x: 2.6,  y: 2.9, after: 's_chicken' },
    { id: 'h_chicken', name: 'ลูกมือร้านไก่',   cost: 600,  x: 7.2,  y: 1.9, after: 's_chicken' },
    { id: 'truck',     name: 'รถอีแต๋น',       cost: 700,  x: -0.6, y: 10.2, after: 's_chicken' },
    { id: 'basket3',   name: 'ตะกร้า 40 ชิ้น',  cost: 700,  x: -2.9, y: -1.2, after: 'basket2', need: 's_chicken' },
    { id: 'shoes2',    name: 'รองเท้าวิ่งไวมาก', cost: 500,  x: -2.3, y: 0.9, after: 'shoes1', need: 's_chicken' },
    { id: 'pad',       name: 'ลานบั้งไฟ',      cost: 1200, x: 1.3,  y: 0.9, main: 1, after: 's_chicken' },
    { id: 'master',    name: 'จ้างช่างบั้งไฟ',   cost: 1800, x: 3.7,  y: 0.2, main: 1, after: 'pad', need: 'bamboo' },
    { id: 'deco',      name: 'เอ้บั้งไฟ',       cost: 2400, x: 3.7,  y: 0.2, main: 1, after: 'master' }
  ],
  payDelay: 0.4,                         // ยืนนิ่งบนแผ่นเท่านี้ก่อนเงินจะไหล
  bamboo: 30,                            // ไม้ไผ่ที่ต้องใช้
  launchHold: 3,                         // ยืนจุดไฟค้างไว้กี่วินาที

  stage: { faster: 0.65, more: 1 },      // หมอลำ: ลูกค้ามาไวขึ้น และสั่งเพิ่มคนละ 1
  truck: { every: 28, load: 10, stalls: 2 },

  events: {
    gap: 14,                             // เหตุการณ์ป่วนห่างกันอย่างน้อย
    buffalo: { after: 's_fish', first: 20, every: [70, 100], warn: 2, chase: 6.5, speed: 3.5, hit: 0.75, drop: 0.4, dropMax: 12, stun: 0.8, safe: 3, mudPay: 40 },
    chicken: { after: 's_fish', first: 55, every: [75, 105], steal: 0.9, max: 6, reward: 30, speed: 3.0, reach: 1.1 },
    stray:   { after: 's_fish', first: 95, every: [100, 140], last: 4, scare: 4, tip: 1.5, tipFor: 10, stun: 0.6 },
    spicy:   { after: 's_somtam', first: 30, every: [55, 75], stay: 15, boost: 1.6, last: 8 },
    hoarder: { after: 's_somtam', first: 70, every: [95, 130], stay: 20, see: 3.2, speed: 3.25, reach: 0.95, boost: 1.4, last: 6 },
    muddle:  { after: 's_fish', first: 140, every: [110, 150], last: 8, reach: 1.1, pay: 20 },
    parade:  { after: 'stage', first: 12, every: [110, 140], want: 15, pay: 1.5, stay: 40 },
    pride:   { after: 's_chicken', first: 40, every: [110, 140], n: 8, speed: 1.7, near: 1.7, join: 3 },
    ask:     { first: 18, every: [42, 66], stay: 40, reach: 1.35, pay: 2.4, powder: 6 },   // งานฝาก: คนในงานขอของถึงที่
    drum:    { first: 10, every: [95, 125], stay: 32, reach: 1.1 },                        // ชวนขึ้นเวทีตีกลอง
    race:    { first: 40, every: [110, 145], stay: 32, reach: 1.1 },                       // ชวนขี่ควายแข่ง
    naga:    { first: 18, every: [30, 44], n: [3, 5], gap: 1.5, warn: 1.3, low: 2.6, reach: 1.35, powder: 2, pay: [10, 18, 30, 45] },   // ริมโขง: ลูกไฟพญานาค
    boat:    { first: 30, every: [75, 100], stay: 46, reach: 1.5, pay: 3.4, powder: 8 }     // ริมโขง: เรือไฟแวะซื้อของที่โป๊ะ
  },

  // มินิเกม: เดินไปหาคนชวนเองถึงจะเริ่ม ไม่เล่นก็ได้
  mini: {
    drum: { beat: 0.46, notes: 24, good: 0.17, best: 0.085, pay: 16, powder: [3, 7, 11], tip: 15 },
    race: { len: 300, speed: 17, lanes: 3, pay: 16, powder: [11, 7, 4, 2] }
  },

  // บรรยากาศของแต่ละรอบ สุ่มหนึ่งอย่าง เล่นต่างกันตั้งแต่นาทีแรก
  themes: {
    crowd: { name: 'คนแห่มาเต็มงาน',  say: 'ลูกค้ามาไวเกือบเท่าตัว แต่รอไม่นาน', every: 0.6, line: 6, patience: 30 },
    wind:  { name: 'ลมแรง',          say: 'วิ่งตามลมไวขึ้น วิ่งทวนลมช้าลง', push: 1.25 },
    herd:  { name: 'ควายหลุดคอก',     say: 'ควายมาบ่อย ล่อลงโคลนได้เงินเพิ่ม', events: { buffalo: { first: 6, every: [34, 50], mudPay: 90 } }, soon: 1 },
    mud:   { name: 'ฝนเพิ่งหยุดตก',    say: 'โคลน 3 บ่อ แต่เก็บของไวขึ้น', gather: 0.72 },
    rush:  { name: 'ซ้อมจุดบั้งไฟ', say: 'บั้งไฟหลงบ่อย ทิ้งถุงหมื่อไว้ให้เก็บ', events: { stray: { first: 12, every: [30, 46] } }, pouch: 5 },
    naga:  { name: 'งานออกพรรษาริมโขง', say: 'วิ่งเก็บลูกไฟพญานาคริมน้ำ เรือไฟแวะเหมาของ', only: 1 },
    fair:  { name: 'ของถูกทั้งงาน',       say: 'ตะกร้า ลูกมือ และของเสริมลด 30%' }
  },

  // พรพญาแถน: เลือก 1 จาก 3 สามครั้งต่อรอบ late = ไม่โผล่ในครั้งแรก
  powers: {
    mag:   { name: 'ขวัญข้าวเรียก',  say: 'เก็บของและเงินได้จากไกล' },
    twin:  { name: 'มือเป็นระวิง',   say: 'เก็บไวเท่าตัว แต่แบกได้น้อยลง' },
    run:   { name: 'ตีนไวปานลม',    say: 'ยิ่งวิ่งไม่หยุด ยิ่งไว' },
    cook:  { name: 'เตาไฟลุก',      say: 'ยืนหน้าร้านไหน ร้านนั้นขายไว 3 เท่า' },
    rain:  { name: 'ฝนของกิน',      say: 'ของตกจากฟ้าเป็นกอง วิ่งไปเก็บ' },
    gold:  { name: 'ควายนำโชค',     say: 'ควายมาบ่อย ล่อลงโคลนได้เงินก้อน', late: 1 },
    combo: { name: 'ลูกคอหมอลำ',    say: 'ขายไม่ขาดมือ ราคาขึ้นถึง 1.6 เท่า' },
    bird:  { name: 'นกหาบของ',      say: 'ตะกร้าเต็มปุ๊บ นกพาไปส่งร้านให้' },
    big:   { name: 'แบกไม่อั้น',     say: 'ตะกร้าไม่มีเต็ม แต่ยิ่งหนักยิ่งช้า' },
    help:  { name: 'ลูกมือคึก',      say: 'วิ่งชนลูกมือ ให้ทำงานไว 3 เท่า', late: 1 },
    sky:   { name: 'ฝากไว้บนฟ้า',    say: 'บั้งไฟเลี้ยวไว และชนได้ 2 ครั้ง', late: 1 },
    fuse:  { name: 'ขายได้หมื่อ',    say: 'ขายครบทุก 30 ชุด ได้หมื่อใส่บั้งไฟ' }
  },
  power: { mag: 1.7, cashReach: 3.3, twinCap: 0.75, run: 0.75, runIn: 4, cook: 3, rainEvery: 13, rainN: 7, goldEvery: [30, 44], goldPay: [70, 120, 220], combo: 200, comboMax: 0.6, bird: 4, big: 90, bigSlow: 0.45, hot: 9, hotV: 3, fuse: 30, fuseN: 2, fuseMax: 24 },

  // ของแกล้งเพื่อนในห้องออนไลน์ กระดิ่งดังแต่ละครั้งได้ไม่ซ้ำกัน
  pranks: {
    buffalo: { name: 'ควาย', short: 'ควาย', say: 'ส่งควายมา!', tip: 'วิ่งหนี หรือล่อลงบ่อโคลน' },
    hens:    { name: 'ไก่ยกเล้า', short: 'ไก่', say: 'ส่งไก่มายกเล้า!', tip: 'วิ่งไล่ก่อนของหมดร้าน', n: 3, steal: 1.1, max: 4, reward: 12, speed: 2.7, reach: 1.15 },
    sticky:  { name: 'ข้าวเหนียวติดตีน', short: 'ข้าวเหนียว', say: 'โปรยข้าวเหนียวใส่!', tip: 'เดินหนืดอยู่ 7 วินาที', last: 7, slow: 0.58 },
    smoke:   { name: 'ควันบั้งไฟ', short: 'ควัน', say: 'ส่งควันบั้งไฟมา!', tip: 'มองไม่ค่อยเห็นอยู่ 7 วินาที', last: 7 },
    cloud:   { name: 'เมฆฝน', short: 'เมฆ', each: 3, say: 'ส่งเมฆฝนมา!', tip: 'หลบเร็ว', sky: 1 }
  },

  // ขนาดบั้งไฟ: เลือกตอนเปิดลาน ใหญ่ขึ้นได้สูงกว่า แต่ใช้ไม้ไผ่กับเงินมากกว่า และเลี้ยวช้ากว่า
  rockets: [
    { id: 0, name: 'บั้งไฟหมื่น', bamboo: 14, cost: 0.55, fuel: 80,  turn: 1.3,  say: 'ทำเสร็จไว เลี้ยวคล่อง' },
    { id: 1, name: 'บั้งไฟแสน',  bamboo: 24, cost: 1,    fuel: 105, turn: 1,    say: 'พอดีทุกอย่าง' },
    { id: 2, name: 'บั้งไฟล้าน',  bamboo: 36, cost: 1.5,  fuel: 132, turn: 0.76, say: 'ขึ้นสูงสุด แต่ทำนานและเลี้ยวช้า' }
  ],
  fuel: { perPoint: 1 / 40, pointMax: 32, bagMax: 45, soon: 10, soonT: 6 * 60, first: 10, part: 0.5, light: [0, 8, 16] },  // light = จังหวะจุด: ธรรมดา ดี พอดีเป๊ะ
  goLaunch: 0.7,                         // ยืนในวงเท่านี้แล้วเข้าหน้าจุดบั้งไฟ

  // บนฟ้า: 1 ช่วง = 36 เมตร กว้าง 2 ช่วง
  sky: { climb: 60, more: 0.005, top: 92, burn: 4.3, burnUp: 0.012, turn: 2.5, hitFuel: 9, slow: 0.55, safe: 1.3, bag: 0.62, mult: 0.01, multMax: 1.5, near: 0.5, ring: 1.5, ringV: 1.75, heaven: 3500, coast: 1.6, max: 120, r: 3.3 },
  skyStars: [0, 2000, 3500],

  // แต้มม่วน: ได้อย่างเดียว ไม่มีหัก แต่ละอย่างนับได้จำกัดครั้ง ถ่วงเวลาจึงไม่คุ้ม
  points: {
    chain: { p: 20, max: 12, name: 'ขายไม่ขาดมือ' },   // ขายติดกันครบ 10, 25, 50 แล้วทุก 50 ชุด
    haul:  { p: 20, max: 6,  name: 'หาบทีเดียว 20 ชิ้น' },
    dodge: { p: 30, max: 4,  name: 'หลบควายพ้น' },
    mud:   { p: 50, max: 3,  name: 'ล่อควายลงโคลน' },
    hen:   { p: 30, max: 4,  name: 'จับไก่จอมขโมย' },
    khon:  { p: 50, max: 2,  name: 'เลี้ยงขบวนผีตาโขน' },
    pride: { p: 50, max: 2,  name: 'เดินขบวนสายรุ้ง' },
    share: { p: 30, max: 3,  name: 'จอมหวงยอมแบ่ง' },
    fix:   { p: 20, max: 3,  name: 'ช่วยจดออเดอร์' },
    stray: { p: 20, max: 3,  name: 'หลบบั้งไฟหลง' },
    hot:   { p: 10, max: 5,  name: 'วิ่งเผ็ดจี๊ด' },
    fin:   { p: 100, max: 1, name: 'จุดบั้งไฟสำเร็จ' },
    ask:   { p: 40, max: 4,  name: 'ช่วยงานฝาก' },
    high:  { p: 0, max: 1,   name: 'บั้งไฟขึ้นสูง' },
    drum:  { p: 20, max: 3,  name: 'ตีกลองหมอลำ' },
    race:  { p: 20, max: 3,  name: 'ขี่ควายแข่ง' },
    naga:  { p: 8, max: 15,  name: 'เก็บลูกไฟพญานาค' },
    boat:  { p: 40, max: 3,  name: 'ส่งของให้เรือไฟ' },
    early: [10, 25], every: 50, gap: 5, load: 20, // ขายติดกันครบ 10 กับ 25 ก็ได้แต้ม แล้วทุก 50, ขายติดกันกี่ชุด ขาดช่วงได้กี่วินาที หาบกี่ชิ้น
    left: 2, until: 10 * 60              // เวลาที่เหลือจาก 10 นาที วินาทีละ 2 แต้ม (เล่นคนเดียว)
  },

  online: {
    min: 2, max: 4, limit: 12 * 60,      // แข่งไม่เกิน 12 นาที
    bell: 90, bellLast: 60, bellStart: 120, often: { bell: 50, last: 35, start: 60 }, protect: 45, gone: 60, goneEnd: 30, settle: 3, maxPoints: 1300,
    call: 45, lateCall: 30, skyMax: 95, maxHigh: 20000   // คนแรกจุดแล้ว ที่เหลือมีเวลาอีก 45 วินาที
  },
  stars: [8 * 60, 11 * 60],              // 3 ดาวภายใน, 2 ดาวภายใน


  patterns: [
    { id: 'naga', name: 'ลายพญานาค' }, { id: 'khaoma', name: 'ลายผ้าขาวม้า' },
    { id: 'khoon', name: 'ลายดอกคูน' }, { id: 'rainbow', name: 'ลายสายรุ้ง' },
    { id: 'khit', name: 'ลายผ้าขิด', badge: 'chain' }, { id: 'tung', name: 'ลายธุง', badge: 'gold' },
    { id: 'donut', name: 'ลายโดนัท', badge: 'friend' }, { id: 'hen', name: 'ลายไก่', badge: 'hen' }
  ],

  // ตราสะสม: ปลดล็อกแค่ความสวย ไม่มีผลกับการเล่น
  // one = ทำให้ได้ในรอบเดียว, all = นับสะสมทุกรอบ ตัวที่นับอยู่ใน core.js (s.tally) และ main.js
  badges: [
    { id: 'first',  name: 'บั้งไฟลูกแรก',   do: 'จุดบั้งไฟให้ได้หนึ่งครั้ง',        k: 'fin',   all: 1,  wear: 'red',     gift: 'ผ้าขาวม้าแดง' },
    { id: 'dodge',  name: 'ตีนไวหนีควาย',   do: 'หลบควายพ้น 3 ครั้งในรอบเดียว',    k: 'dodge', one: 3,  wear: 'indigo',  gift: 'ผ้าขาวม้าคราม' },
    { id: 'spa',    name: 'สปาควาย',       do: 'ล่อควายลงโคลนรวม 3 ครั้ง',        k: 'mud',   all: 3,  wear: 'khoon',   gift: 'มงกุฎดอกคูน' },
    { id: 'hen',    name: 'ไวกว่าไก่',      do: 'จับไก่จอมขโมยรวม 3 ตัว',         k: 'hen',   all: 3,  pat: 'hen',      gift: 'บั้งไฟลายไก่' },
    { id: 'tall',   name: 'แบกสูงเทียมฟ้า',  do: 'แบกของครบ 40 ชิ้นพร้อมกัน',       k: 'top',   one: 40, wear: 'gold',    gift: 'ผ้าขิดทอง' },
    { id: 'chain',  name: 'ขายไม่ขาดมือ',   do: 'ขายติดกัน 500 ชุดไม่ขาดช่วง',     k: 'best',  one: 500, pat: 'khit',    gift: 'บั้งไฟลายผ้าขิด' },
    { id: 'khon',   name: 'เจ้าภาพผีตาโขน', do: 'ขายให้ขบวนผีตาโขนครบ 15 ชุด',    k: 'khon',  all: 1,  wear: 'mask',    gift: 'หน้ากากผีตาโขน' },
    { id: 'friend', name: 'แบ่งกันกิน',     do: 'ตามจอมหวงของกินทันรวม 3 ครั้ง',   k: 'share', all: 3,  pat: 'donut',    gift: 'บั้งไฟลายโดนัท' },
    { id: 'pride',  name: 'ม่วนนำกัน',      do: 'เดินร่วมขบวนสายรุ้งหนึ่งครั้ง',     k: 'pride', all: 1,  wear: 'rainbow', gift: 'ผ้าคล้องคอสายรุ้ง' },
    { id: 'gold',   name: 'สามดาว',       do: 'ขับบั้งไฟขึ้นถึงเมืองแถน',           k: 'star3', all: 1,  pat: 'tung',     gift: 'บั้งไฟลายธุง' },
    { id: 'naga',   name: 'มือไวริมโขง',    do: 'เก็บลูกไฟพญานาครวม 20 ดวง',     k: 'naga',  all: 20, wear: 'naga',    gift: 'มงกุฎนาค' },
    { id: 'bless',  name: 'ลูกรักพญาแถน',   do: 'ได้พรพญาแถนครบทั้ง 12 อย่าง',    k: 'seen',  all: 12, wear: 'pin',     gift: 'ปิ่นเมืองแถน' }
  ]
};
if (typeof module !== 'undefined') module.exports = CFG;
