// เล่นห้องออนไลน์จริงบนหน้าเกมจริง ด้วยเบราว์เซอร์ 3 ตัวแทนมือถือ 3 เครื่อง ผ่านเน็ตจริง
import { webkit, chromium, devices } from 'playwright';
import fs from 'fs';
const URL0 = process.env.GAME, T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1).padStart(6), ...a);
let bad = 0; const ok = (n, c, x = '') => { log(c ? 'PASS' : 'FAIL', n, x); if (!c) bad++; };
fs.mkdirSync('shots', { recursive: true });
const wk = await webkit.launch(), cr = await chromium.launch();
async function phone(b, dev, nick, hash = '') {
  const d = { ...devices[dev], deviceScaleFactor: 1 }, ctx = await b.newContext(d), p = await ctx.newPage(); p.nick = nick; p.ctx = ctx;
  p.on('pageerror', e => { log('PAGEERROR', nick, e.message); bad++; }); p.on('requestfailed', r => log('REQFAIL', nick, r.url(), r.failure()?.errorText)); p.on('response', r => { if (r.status() >= 400) { log('HTTP', r.status(), r.url()); bad++; } });
  const a = Date.now(); await p.goto(URL0 + hash, { waitUntil: 'load' }); await p.waitForFunction(() => window.GAME && GAME.buttons.length); log(nick, dev, 'loaded in', Date.now() - a, 'ms'); return p;
}
const st = p => p.evaluate(() => { const r = GAME.room, s = GAME.s; return { scene: GAME.scene, seed: s && s.seed, t: s && s.t, pts: s && s.pts, hits: s && s.buffalo.filter(b => b.from).length, room: r && { code: r.code, state: r.state, host: r.host, lost: !!r.lost, n: r.list().map(q => q.n), down: !!r.down, over: r.over, rank: r.rank.map(q => [q.name, q.win, q.time, q.g, q.fun, q.p, q.out]), me: r.peers[r.me].p, riv: r.rivals().map(q => ({ n: q.n, p: q.p, g: q.g, age: Date.now() - q.at, out: !!q.out, weak: !!q.weak })) } }; });
async function press(p, id) { const q = await p.evaluate(id => { const b = GAME.buttons.find(b => b.id === id); return b && { x: (b.x + b.w / 2) * GAME.u, y: (b.y + b.h / 2) * GAME.u }; }, id); if (!q) throw Error(p.nick + ' no button ' + id); await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(120); }
const until = async (f, ms, n) => { const a = Date.now(); while (Date.now() - a < ms) { if (await f()) { return Date.now() - a; } await new Promise(r => setTimeout(r, 150)); } log('TIMEOUT', n); return -1; };
async function nick(p, v) { await p.evaluate(v => { const b = document.getElementById('name'); b.value = v; b.oninput({}); }, v); }
// บอตเดินตามลูกศรด้วยการลากนิ้วในหน้า
const bot = p => p.evaluate(() => { let d = 0; const cv = document.getElementById('game'), ev = (k, x, y) => cv.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y, pointerId: 77, bubbles: true, cancelable: true })); window.BOT = true; window.fps = 0; (function f() { fps++; requestAnimationFrame(f); })();
  setInterval(() => { const s = GAME.s, cx = innerWidth / 2, cy = innerHeight * .78; if (!BOT || GAME.scene !== 'play' || !s || !s.goal) { if (d) { ev('pointerup', cx, cy); d = 0; } return; } const g = s.goal, dx = ART.px(g.x, g.y) - ART.px(s.p.x, s.p.y), dy = ART.py(g.y) - ART.py(s.p.y), h = Math.hypot(dx, dy); if (!d) { ev('pointerdown', cx, cy); d = 1; } h < 9 ? ev('pointermove', cx, cy) : ev('pointermove', cx + dx / h * 40, cy + dy / h * 40); }, 33); });

// 1) เซิร์ฟเวอร์ฟรีแต่ละที่ต่อได้ไหม เร็วแค่ไหน
const a = await phone(wk, 'iPhone 13', 'ฟ้า');
const rel = await a.evaluate(() => new Promise(res => { const out = {}, t = Date.now(), L = NET.open('987654', { up() { }, down() { }, fail() { }, msg() { } }); const seen = {}; const iv = setInterval(() => (L.lines || []).forEach(q => { if (q.ready && !seen[q.url]) { seen[q.url] = 1; out[q.url] = Date.now() - t; } }), 20); setTimeout(() => { clearInterval(iv); (L.lines || []).forEach(q => { if (!out[q.url]) out[q.url] = 'no (' + q.tries + ' tries)'; }); L.close(); res(out); }, 12000); }));
log('relays', JSON.stringify(rel)); ok('อย่างน้อย 2 ที่ต่อได้', Object.values(rel).filter(v => typeof v === 'number').length >= 2);
const rtt = await a.evaluate(() => new Promise(res => { const z = {}, r = {}; let L; const t = []; L = NET.open('987653', { up() { }, down() { }, fail() { res('fail'); }, msg(m) { if (z[m.i]) t.push(Date.now() - z[m.i]); } }); for (let i = 0; i < 8; i++) setTimeout(() => { z[i] = Date.now(); L.send({ i }); }, 4000 + i * 300); setTimeout(() => { L.close(); res(t); }, 9000); })); log('round trips ms', JSON.stringify(rtt));
await a.screenshot({ path: 'shots/1-home.jpg', type: 'jpeg', quality: 55 });

// 2) สร้างห้อง เข้าจากลิงก์ และเข้าด้วยรหัส
await press(a, 'online'); await nick(a, 'ฟ้า'); let t = Date.now(); await press(a, 'make'); await until(async () => (await st(a)).room?.state === 'lobby', 20000, 'lobby'); log('room ready in', Date.now() - t); const code = (await st(a)).room.code; log('code', code, 'url', a.url());
const b = await phone(cr, 'Pixel 7', 'โอม', '#room-' + code); ok('เปิดลิงก์แล้วถึงหน้าเข้าห้อง', (await st(b)).scene === 'online'); await nick(b, 'โอม'); t = Date.now(); await press(b, 'join'); await until(async () => (await st(b)).room?.n.length === 2, 20000, 'join link'); log('join by link in', Date.now() - t);
const c = await phone(wk, 'iPhone SE', 'นุ่น'); await press(c, 'online'); await nick(c, 'นุ่น'); await press(c, 'join'); for (const k of code) await press(c, 'n' + k); t = Date.now(); await press(c, 'nok'); await until(async () => (await st(c)).room?.n.length === 3, 20000, 'join code'); log('join by code in', Date.now() - t);
const d = await phone(cr, 'Galaxy S9+', 'ใบเตย', '#room-' + code); await nick(d, 'ใบเตย'); await press(d, 'join'); await until(async () => (await st(d)).room?.n.length === 4, 20000, 'join 4'); await until(async () => (await Promise.all([a, b, c, d].map(st))).every(q => q.room?.n.length === 4), 10000, 'all see 4'); let S = await Promise.all([a, b, c, d].map(st)); ok('ทุกเครื่องเห็น 4 คน', S.every(q => q.room.n.length === 4), S.map(q => q.room.n.join('/')).join(' | ')); ok('เจ้าของห้องคนเดียว', S.filter(q => q.room.host).length === 1 && S[0].room.host);
const v = await phone(cr, 'Pixel 7', 'คนที่ห้า', '#room-' + code); await press(v, 'join'); await v.waitForTimeout(6000); ok('คนที่ 5 เข้าไม่ได้', (await st(v)).scene === 'online' && (await st(a)).room.n.length === 4, (await st(v)).scene + ' ' + (await st(a)).room.n.join('/')); await v.ctx.close();
const w = await phone(cr, 'Pixel 7', 'หลง'); await press(w, 'online'); await press(w, 'join'); for (const k of (code === '555555' ? '555556' : '555555')) await press(w, 'n' + k); await press(w, 'nok'); await w.waitForTimeout(9000); ok('รหัสผิดขึ้นว่าไม่เจอ', (await st(w)).room?.lost); await w.ctx.close();
await a.waitForTimeout(300); await a.screenshot({ path: 'shots/2-room.jpg', type: 'jpeg', quality: 55 });

// 3) เริ่มแข่ง
await Promise.all([a, b, c, d].map(bot)); await press(a, 'start'); await until(async () => (await Promise.all([a, b, c, d].map(st))).every(q => q.scene === 'play' && q.t > 0.5), 15000, 'start'); S = await Promise.all([a, b, c, d].map(st)); ok('เริ่มพร้อมกัน ลานเดียวกัน', new Set(S.map(q => q.seed)).size === 1 && S.every(q => q.scene === 'play'), 'เวลา ' + S.map(q => q.t.toFixed(2)).join());
await a.waitForTimeout(60000); S = await Promise.all([a, b, c, d].map(st)); ok('เห็นความคืบหน้าของเพื่อน', S.every(q => q.room.riv.length === 3 && q.room.riv.every(r => r.p > 0 && r.age < 6000)), S.map(q => Math.round(q.room.me * 100) + '% เห็น ' + q.room.riv.map(r => r.n + ' ' + Math.round(r.p * 100) + '% ' + r.age + 'ms').join(',')).join(' | ')); log('fps', (await Promise.all([a, b, c, d].map(p => p.evaluate(() => { const f = fps; fps = 0; return f; })))).join());
await a.screenshot({ path: 'shots/3-race.jpg', type: 'jpeg', quality: 55 });

// 4) เน็ตหลุด 15 วินาทีแล้วกลับมา
await b.ctx.setOffline(true); await a.waitForTimeout(15000); S = await Promise.all([a, b].map(st)); log('ตอนหลุด: ฟ้าเห็นโอม', JSON.stringify(S[0].room.riv.find(r => r.n === 'โอม')), 'โอม down', S[1].room.down); await b.ctx.setOffline(false); const back = await until(async () => { const q = (await st(a)).room.riv.find(r => r.n === 'โอม'); return q && q.age < 2000; }, 30000, 'back'); ok('เน็ตหลุดแล้วต่อเองได้', back >= 0, back + 'ms');

// 5) ส่งควาย
await until(async () => (await st(a)).t > 123, 120000, 'bell'); await a.evaluate(() => { BOT = false; }); await a.waitForTimeout(200); await press(a, 'friends'); await a.waitForTimeout(200); await a.screenshot({ path: 'shots/4-bell.jpg', type: 'jpeg', quality: 55 }); const before = await Promise.all([b, c, d].map(st)); await press(a, 'r0'); await a.evaluate(() => { BOT = true; }); const hit = await until(async () => (await Promise.all([b, c, d].map(st))).some((q, i) => q.hits > before[i].hits), 8000, 'buffalo'); ok('ส่งควายถึงเพื่อน', hit >= 0, hit + 'ms'); await Promise.all([b.screenshot({ path: 'shots/5-hit-b.jpg', type: 'jpeg', quality: 55 }), c.screenshot({ path: 'shots/5-hit-c.jpg', type: 'jpeg', quality: 55 })]);

// 6) คนหนึ่งออกกลางเกม
await c.evaluate(() => { BOT = false; }); await c.waitForTimeout(200); await press(c, 'pause'); await press(c, 'quit'); const left = await until(async () => (await Promise.all([a, b, d].map(st))).every(q => q.room.riv.find(r => r.n === 'นุ่น')?.out), 10000, 'leave'); ok('เพื่อนออก คนที่เหลือเห็นและแข่งต่อ', left >= 0 && (await st(a)).scene === 'play', left + 'ms'); await c.ctx.close();

// 7) แข่งจนจบ
const end = await until(async () => (await Promise.all([a, b, d].map(st))).every(q => q.room?.over), 11 * 60000, 'finish'); S = await Promise.all([a, b, d].map(st)); ok('แข่งจนจบ', end >= 0); const key = q => JSON.stringify([...q.room.rank].map(r => r.map(x => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x))); ok('ผลตรงกันทุกเครื่อง', new Set(S.map(key)).size === 1, S.map(key).join(' // '));
await a.waitForTimeout(13500); await a.screenshot({ path: 'shots/6-after.jpg', type: 'jpeg', quality: 55 }); for (let i = 0; i < 4 && (await st(a)).scene !== 'result'; i++) { await a.touchscreen.tap(195, 300); await a.waitForTimeout(1500); } await a.waitForTimeout(1500); await a.screenshot({ path: 'shots/7-result.jpg', type: 'jpeg', quality: 55 }); log('หน้าสุดท้าย', (await st(a)).scene);
for (const f of ['2-room', '3-race', '4-bell', '7-result']) { const im = fs.readFileSync('shots/' + f + '.jpg').toString('base64'); for (let i = 0, n = 0; i < im.length; i += 3000, n++) console.log('IMG ' + f + ' ' + n + ' ' + im.slice(i, i + 3000)); }
log('สรุป ไม่ผ่าน', bad, 'ข้อ'); await wk.close(); await cr.close(); process.exit(bad ? 1 : 0);
