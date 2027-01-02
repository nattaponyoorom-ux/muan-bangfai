// วัดความลื่นของงานกลางทุ่งกับริมโขงในเบราว์เซอร์ตระกูลเดียวกับ iPhone ทีละเครื่อง ไม่มีการ์ดจอ
import { webkit, chromium, devices } from 'playwright';
import fs from 'fs';
fs.mkdirSync('shots', { recursive: true });
const URL0 = process.env.GAME;
for (const [nm, B] of [['webkit', webkit], ['chromium', chromium]]) for (const dpr of [1, 3]) {
  const b = await B.launch(), ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: dpr, ...(nm === 'chromium' ? { defaultBrowserType: undefined } : {}) }), p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => {
    window.SKIP = {}; const P = CanvasRenderingContext2D.prototype, di = P.drawImage, N = window.N = {}; window.N = N;
    P.drawImage = function (im) { const k = im.live ? 'dark' : im.width === 128 && im.height === 128 ? 'soft' : 'img'; N[k] = (N[k] || 0) + 1; if (SKIP[k] || SKIP.dark && this.canvas.live) return; return di.apply(this, arguments); };
    for (const m of ['fill', 'stroke', 'fillText', 'strokeText', 'fillRect', 'save', 'createLinearGradient', 'createRadialGradient']) { const f = P[m]; P[m] = function () { N[m] = (N[m] || 0) + 1; if (SKIP[m]) return m.startsWith('create') ? f.apply(this, arguments) : undefined; return f.apply(this, arguments); }; }
  });
  for (const place of ['pl1', 'pl2']) {
    await p.goto(URL0, { waitUntil: 'load' }); await p.waitForFunction(() => window.GAME && GAME.buttons.length);
    const tap = id => p.evaluate(id => { const cv = document.getElementById('game'), b = GAME.buttons.find(b => b.id === id); if (!b) return false; const x = (b.x + b.w / 2) * GAME.u, y = (b.y + b.h / 2) * GAME.u; for (const k of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y, pointerId: 7, bubbles: true, cancelable: true })); return true; }, id);
    await tap('solo'); await p.waitForTimeout(300); await tap(place); await p.waitForTimeout(600);
    await p.evaluate(() => { const s = GAME.s; const id = GAME.buttons.find(b => /^pow_/.test(b.id)); window.PID = id && id.id; }); const pid = await p.evaluate(() => PID); if (pid) await tap(pid); await p.waitForTimeout(1200);
    // งานที่เปิดครบทุกอย่าง ยืนใกล้ริมน้ำกับเวที
    await p.evaluate(() => { const s = GAME.s; s.d.tiles.forEach(t => { if (!/^(pad|master|deco)$/.test(t.id)) s.p.money += t.cost; }); s.p.money = 20000; });
    const meas = async (n, skip) => { await p.evaluate(k => { window.SKIP = k; }, skip); await p.waitForTimeout(700); const r = await p.evaluate(() => new Promise(r => { for (const k in N) delete N[k]; let n = 0, t0 = performance.now(); (function f() { n++; const t = performance.now(); if (t - t0 > 3000) { for (const k in N) N[k] = Math.round(N[k] / n); r([(n / (t - t0) * 1000).toFixed(1), document.getElementById('game').width, JSON.stringify(N), GAME.scene, !!GAME.ask]); } else requestAnimationFrame(f); })(); })); console.log(nm, 'dpr' + dpr, place, n, ...r); };
    await meas('all', {}); await meas('no dark', { dark: 1 }); await meas('no soft', { soft: 1, dark: 1 }); await meas('no img', { img: 1 }); await meas('no stroke', { stroke: 1 }); await meas('no fill', { fill: 1 }); await meas('no text', { fillText: 1, strokeText: 1 }); await meas('all again', {});
    await p.screenshot({ path: `shots/${nm}-${dpr}-${place}.jpg`, type: 'jpeg', quality: 50 });
  }
  await b.close();
}
