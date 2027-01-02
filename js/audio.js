// เสียงทั้งหมดสังเคราะห์สด ไม่มีไฟล์เสียง ทำนองแต่งใหม่บนบันไดเสียงลายใหญ่ (ลา โด เร มี ซอล)
var SOUND = (function () {
  var AC = null, out = null, mus = null, wave = null, noise = null, on = true, timer = null, step = 0, next = 0, playing = false, fast = false, last = {};
  var SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
  var TUNE = [5, 5, 4, 3, 4, 5, 6, 5, 7, 6, 5, 4, 5, -1, 3, 4, 3, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 0, -1, 0, -1, 5, 6, 7, 8, 7, 6, 5, 6, 7, 7, 6, 5, 4, -1, 5, 4, 3, 4, 5, 3, 2, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, -1];
  function start() {
    if (!on) return;
    try {
      if (!AC) {
        var K = self.AudioContext || self.webkitAudioContext; if (!K) return;
        AC = new K(); out = AC.createGain(); out.gain.value = 0.9; out.connect(AC.destination); mus = AC.createGain(); mus.gain.value = 0.34; mus.connect(out);
        var h = [0, 1, 0.75, 0.6, 0.42, 0.36, 0.24, 0.2, 0.13, 0.1], re = new Float32Array(h.length), im = new Float32Array(h); wave = AC.createPeriodicWave(re, im);
        noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (AC.state !== 'running') { var q = AC.resume(); if (q && q.catch) q.catch(function () { }); }
    } catch (e) { AC = null; }
  }
  function env(g, t, a, v, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f, t, d, v, type, to, dest) { var o = AC.createOscillator(), g = AC.createGain(); if (type === 'khaen') o.setPeriodicWave(wave); else o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, 0.008, v, d); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + d + 0.05); }
  function hiss(t, d, v, f, q, to, dest) { var s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q || 1; env(g, t, 0.01, v, d); s.connect(b); b.connect(g); g.connect(dest || out); s.start(t); s.stop(t + d + 0.05); }
  function tick() {
    if (!AC || !playing || !on || AC.state !== 'running') return;
    var b = fast ? 0.17 : 0.205; if (next < AC.currentTime) next = AC.currentTime + 0.05;
    while (next < AC.currentTime + 0.25) {
      var i = step % TUNE.length, n = TUNE[i], t = next;
      if (n >= 0) { tone(SCALE[n], t, b * 1.15, 0.085, 'khaen', 0, mus); tone(SCALE[n] * 1.5, t, b * 0.9, 0.026, 'khaen', 0, mus); tone(SCALE[n] / 2, t, b * 1.1, 0.03, 'khaen', 0, mus); }
      if (i % 8 === 0) { tone(329.63, t, b * 7, 0.022, 'khaen', 0, mus); tone(440, t, b * 7, 0.02, 'khaen', 0, mus); }
      if (i % 4 === 0) tone(118, t, 0.2, 0.42, 'sine', 58, mus); if (i % 8 === 6 || i % 8 === 3) tone(190, t, 0.11, 0.2, 'sine', 120, mus);
      if (i % 2) hiss(t, 0.05, 0.07, 7600, 6, 0, mus); step++; next += b;
    }
  }
  function music(v, f) { playing = v; fast = !!f; if (v && !timer) timer = setInterval(tick, 70); }
  function play(k, a) {
    if (!AC || !on || AC.state !== 'running') return; var t = AC.currentTime, now = t, i; if (last[k] && now - last[k] < (k === 'sell' ? 0.09 : 0.035)) return; last[k] = now;
    try {
      if (k === 'pick') tone(420 + Math.min(40, a || 0) * 22, t, 0.07, 0.11, 'triangle', 620 + Math.min(40, a || 0) * 22);
      if (k === 'drop') tone(330, t, 0.06, 0.1, 'triangle', 240);
      if (k === 'cash') { tone(1250, t, 0.06, 0.06, 'square', 1700); }
      if (k === 'pay') tone(700, t, 0.05, 0.07, 'triangle', 900);
      if (k === 'sell') { tone(980, t, 0.08, 0.07, 'triangle'); tone(1470, t + 0.05, 0.12, 0.06, 'triangle'); }
      if (k === 'buy') [0, 2, 4, 5, 7].forEach(function (n, j) { tone(SCALE[n], t + j * 0.07, 0.3, 0.16, 'khaen'); });
      if (k === 'moo') { tone(150, t, 0.9, 0.3, 'sawtooth', 92); tone(226, t + 0.05, 0.7, 0.1, 'sawtooth', 140); [0, 0.14, 0.28].forEach(function (q) { tone(1560, t + 0.9 + q, 0.14, 0.12, 'triangle'); }); }
      if (k === 'hit') { hiss(t, 0.25, 0.5, 300, 0.8, 90); tone(160, t, 0.25, 0.4, 'sine', 50); }
      if (k === 'splat') { hiss(t, 0.3, 0.45, 700, 1.2, 160); tone(210, t + 0.04, 0.16, 0.25, 'sine', 70); }
      if (k === 'cluck') [0, 0.11, 0.24].forEach(function (q, j) { tone(760 + j * 160, t + q, 0.08, 0.15, 'square', 480); });
      if (k === 'boom') { hiss(t, 0.5, 0.6, 500, 0.6, 80); tone(120, t, 0.4, 0.5, 'sine', 36); }
      if (k === 'whistle') { tone(1500, t, 1.6, 0.08, 'sine', 500); hiss(t, 1.6, 0.16, 1800, 1.5, 900); }
      if (k === 'spicy') tone(300, t, 0.5, 0.2, 'sawtooth', 1300);
      if (k === 'cheer') { hiss(t, 1.3, 0.22, 900, 0.9, 1500); hiss(t + 0.1, 1.1, 0.14, 2100, 1.4, 2600); }
      if (k === 'rocket') { hiss(t, 4.5, 0.55, 260, 0.6, 2600); tone(70, t, 1.2, 0.5, 'sawtooth', 40); }
      if (k === 'tap') tone(620, t, 0.06, 0.12, 'triangle', 820); if (k === 'count') tone(523, t, 0.14, 0.2, 'triangle'); if (k === 'go') tone(1046, t, 0.4, 0.22, 'triangle');
      if (k === 'drumL') { tone(128, t, 0.3, 0.6, 'sine', 52); hiss(t, 0.05, 0.2, 400, 1); } if (k === 'drumR') { tone(250, t, 0.14, 0.4, 'sine', 150); hiss(t, 0.09, 0.3, 1900, 1.4); }
      if (k === 'khaen') { var nn = TUNE[a % TUNE.length]; if (nn >= 0) { tone(SCALE[nn], t, 0.26, 0.075, 'khaen'); tone(SCALE[nn] * 1.5, t, 0.2, 0.022, 'khaen'); } if (a % 2 === 0) hiss(t, 0.05, 0.05, 7600, 6); }
      if (k === 'bell') [0, 0.12, 0.24, 0.36].forEach(function (q) { tone(1870, t + q, 0.2, 0.12, 'triangle'); });
      if (k === 'score') { tone(SCALE[7], t, 0.1, 0.09, 'triangle'); tone(SCALE[9], t + 0.07, 0.18, 0.09, 'triangle'); } if (k === 'badge') [3, 5, 7, 9].forEach(function (n, j) { tone(SCALE[n], t + j * 0.09, 0.4, 0.13, 'khaen'); });
      if (k === 'lose') [5, 4, 2, 0].forEach(function (n, j) { tone(SCALE[n], t + j * 0.16, 0.3, 0.14, 'khaen'); });
    } catch (e) { }
  }
  return { start: start, play: play, music: music, get on() { return on; }, set: function (v) { on = v; if (!v && AC) { try { AC.suspend(); } catch (e) { } } if (v) start(); }, pause: function (v) { if (!AC) return; try { if (v) AC.suspend(); else if (on) AC.resume(); } catch (e) { } } };
})();
