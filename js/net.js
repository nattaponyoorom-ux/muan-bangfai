// การรับส่งข้อความระหว่างเครื่อง อยู่ในไฟล์นี้ไฟล์เดียว เปลี่ยนวิธีเชื่อมต่อได้โดยไม่ต้องแตะเกม
// วิธีที่ใช้: ฝากข้อความผ่านเซิร์ฟเวอร์ MQTT สาธารณะ (ฟรี ไม่ต้องมีบัญชี ไม่มีรหัสลับ) ข้อความเข้ารหัสด้วยรหัสห้อง
// ต่อทุกที่พร้อมกันและส่งซ้ำทุกที่ ขอแค่มีสักที่ที่ทุกคนต่อถึงก็แข่งกันได้ ตัวเกมตัดข้อความซ้ำเอง
var NET = (function () {
  var RELAYS = ['wss://mqtt.eclipseprojects.io/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  var enc = new TextEncoder(), dec = new TextDecoder();
  function str(x) { var b = enc.encode(x), o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; }
  function pack(type) { // ประกอบแพ็กเก็ต MQTT 3.1.1
    var a = Array.prototype.slice.call(arguments, 1), n = a.reduce(function (q, b) { return q + b.length; }, 0), len = [], m = n; do { var d = m % 128; m = Math.floor(m / 128); len.push(m ? d | 128 : d); } while (m);
    var o = new Uint8Array(1 + len.length + n), i = 1 + len.length; o[0] = type; o.set(len, 1); a.forEach(function (b) { o.set(b, i); i += b.length; }); return o;
  }
  function hex(b) { return Array.from(new Uint8Array(b), function (q) { return q.toString(16).padStart(2, '0'); }).join(''); }
  // สายเดียวไปเซิร์ฟเวอร์เดียว h: {up, down, lost, data}
  function line(url, topic, h) {
    var ws = null, buf = new Uint8Array(0), dead = false, ready = false, tries = 0, ping = null, wait = null, heard = 0, looked = 0, ever = false;
    function dial() {
      if (dead) return; var my; try { my = ws = new WebSocket(url, 'mqtt'); } catch (e) { return lost(); } ws.binaryType = 'arraybuffer'; buf = new Uint8Array(0);
      clearTimeout(wait); wait = setTimeout(function () { if (!ready && my === ws) { ws = null; if (!ever) tries++; try { my.close(); } catch (e) { } lost(); } }, 6500);
      ws.onopen = function () { var id = 'mbf' + Math.random().toString(36).slice(2, 12); my.send(pack(0x10, str('MQTT'), new Uint8Array([4, 2, 0, 40]), str(id))); };
      ws.onmessage = function (e) { if (my === ws) feed(new Uint8Array(e.data)); }; ws.onclose = function () { if (my === ws) lost(); }; ws.onerror = function () { };
    }
    function lost() { if (dead) return; var was = ready; ready = false; ws = null; clearInterval(ping); clearTimeout(wait); tries++; wait = setTimeout(dial, Math.min(ever ? 5000 : 15000, 600 * tries * tries)); if (was) h.down(); else h.lost(tries); }
    function watch() { // มือถือที่สลับแอปกลับมา สายอาจตายทั้งที่ยังดูเหมือนต่ออยู่ ถ้าเงียบเกิน 10 วินาทีให้ต่อใหม่
      var n = Date.now(), my = ws; if (n - looked > 8000) heard = n - 6500; looked = n; if (!my) return;
      if (n - heard > 10000) { ws = null; try { my.close(); } catch (e) { } return lost(); } try { my.send(pack(0xC0)); } catch (e) { }
    }
    function feed(x) {
      heard = Date.now();
      var b = new Uint8Array(buf.length + x.length); b.set(buf); b.set(x, buf.length); buf = b;
      for (; ;) {
        if (buf.length < 2) return; var n = 0, m = 1, i = 1, d; do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128 && i < 5);
        if (buf.length < i + n) return; var t = buf[0] >> 4, p = buf.subarray(i, i + n);
        if (t === 2) { if (p[1] === 0) ws.send(pack(0x82, new Uint8Array([0, 1]), str(topic), new Uint8Array([0]))); else { var my = ws; ws = null; try { my.close(); } catch (e) { } return lost(); } }
        else if (t === 9) { ready = ever = true; tries = 0; clearTimeout(wait); clearInterval(ping); heard = looked = Date.now(); ping = setInterval(watch, 4000); h.up(); }
        else if (t === 3) { var q = p[0] << 8 | p[1]; h.data(p.slice(2 + q)); }
        buf = buf.slice(i + n);
      }
    }
    dial();
    return { url: url, get ready() { return ready; }, get tries() { return tries; }, send: function (b) { if (ready && ws) try { ws.send(pack(0x30, str(topic), b)); } catch (e) { } }, close: function () { dead = true; clearInterval(ping); clearTimeout(wait); try { ws && ws.close(); } catch (e) { } } };
  }
  function open(code, h) { // h: {msg, up, down, fail}
    var key = null, L = [], dead = false, ever = false;
    if (!self.WebSocket || !self.crypto || !crypto.subtle) { setTimeout(function () { h.fail(); }, 0); return { send: function () { }, close: function () { }, lines: L }; }
    function end() { dead = true; L.forEach(function (q) { q.close(); }); }
    crypto.subtle.digest('SHA-256', enc.encode('muanbangfai-key-' + code)).then(function (k) { return crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']); })
      .then(function (k) { key = k; return crypto.subtle.digest('SHA-256', enc.encode('muanbangfai-room-' + code)); }).then(function (d) {
        var topic = 'muanbangfai/1/' + hex(d).slice(0, 24); if (dead) return;
        RELAYS.forEach(function (u) {
          L.push(line(u, topic, {
            up: function () { if (dead) return; ever = true; h.up(); }, down: function () { if (!dead && !L.some(function (q) { return q.ready; })) h.down(); }, data: read,
            lost: function () { if (!dead && !ever && L.length === RELAYS.length && L.every(function (q) { return q.tries >= 2; })) { end(); h.fail(); } }
          }));
        });
      }).catch(function () { if (!dead) { end(); h.fail(); } });
    function read(p) { if (p.length < 29 || p.length > 2000) return; crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, key, p.slice(12)).then(function (d) { var o; try { o = JSON.parse(dec.decode(d)); } catch (e) { return; } if (o && typeof o === 'object' && !dead) h.msg(o); }).catch(function () { }); }
    return {
      lines: L,
      send: function (o) { if (dead || !L.some(function (q) { return q.ready; })) return; var iv = crypto.getRandomValues(new Uint8Array(12)); crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(o))).then(function (d) { var b = new Uint8Array(12 + d.byteLength); b.set(iv); b.set(new Uint8Array(d), 12); L.forEach(function (q) { q.send(b); }); }); },
      close: function () { setTimeout(end, 400); }
    };
  }
  return { open: open, relays: RELAYS };
})();
