/* Red Inkstone · sound.js — the film's ambience, made in the browser. No recordings: every layer is shaped noise or a simple tone, chosen from the shot's own sound note. */
(function (g) {
  let C, bus, out, L = {}, timer, mood = {}, on = true, nz;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function boot() {
    if (C) return C.resume(); const A = g.AudioContext || g.webkitAudioContext; if (!A) return; C = new A(); out = C.createGain(); out.gain.value = 0; const cp = C.createDynamicsCompressor(); out.connect(cp); cp.connect(C.destination);
    nz = C.createBuffer(1, C.sampleRate * 4, C.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const bed = (n, type, f, q, lfo) => { const s = C.createBufferSource(); s.buffer = nz; s.loop = true; s.playbackRate.value = rnd(.92, 1.08); const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const v = C.createGain(); v.gain.value = 0; s.connect(b); b.connect(v); v.connect(out); if (lfo) { const o = C.createOscillator(), a = C.createGain(); o.frequency.value = lfo[0]; a.gain.value = lfo[1]; o.connect(a); a.connect(b.frequency); o.start(); } s.start(); L[n] = v; };
    bed('rain', 'highpass', 1500, .3); bed('storm', 'lowpass', 150, .8, [.09, 60]); bed('wind', 'bandpass', 420, 1.4, [.13, 190]); bed('water', 'lowpass', 520, .6, [.17, 230]); bed('cicada', 'bandpass', 5200, 9, [11, 700]); bed('room', 'lowpass', 210, .4);
  }
  const env = (node, v, a, d, t) => { t = t || C.currentTime; const e = C.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d); node.connect(e); e.connect(out); node.start(t); node.stop(t + a + d + .05); };
  const tone = (f, v, a, d, type = 'sine', t, to) => { const o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t || C.currentTime); if (to) o.frequency.exponentialRampToValueAtTime(to, (t || C.currentTime) + d * .6); env(o, v, a, d, t); };
  const drum = (v = .9, t) => { tone(96, v, .004, .55, 'sine', t, 42); const s = C.createBufferSource(); s.buffer = nz; const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 900; s.connect(b); env(b.context ? Object.assign(b, { start: x => s.start(x, rnd(0, 3)), stop: x => s.stop(x) }) : s, v * .25, .002, .07, t); };
  const bell = (v = .16) => [220, 443, 662, 931].forEach((f, i) => tone(f, v / (i + 1), .005, 4.5 - i * .8));
  const pluck = f => { tone(f, .085, .004, 2.6, 'triangle'); tone(f * 2.003, .022, .003, 1.1); };
  const SCALE = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2];
  let beat = 0, note = 0;
  function pulse() { // one slow clock decides when small sounds happen
    if (!C || !on || !mood.live) return; beat++;
    if (mood.drum) { if (mood.drum > 1 ? beat % 2 === 0 || beat % 8 === 5 : beat % 6 === 0) drum(mood.drum > 1 ? .75 : .85); }
    if (mood.cricket && Math.random() < .3) for (let i = 0; i < 4; i++) tone(rnd(4150, 4350), .012, .004, .04, 'sine', C.currentTime + i * .062);
    if (mood.bird && Math.random() < .16) { const f = rnd(2200, 3400); tone(f, .03, .01, .12, 'sine', 0, f * 1.35); tone(f * 1.1, .025, .01, .1, 'sine', C.currentTime + .16, f * .9); }
    if (mood.cracker && Math.random() < .55) for (let i = 0; i < 3; i++) { const s = C.createBufferSource(); s.buffer = nz; const b = C.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = 1800; s.connect(b); const t = C.currentTime + rnd(0, .22); env(Object.assign(b, { start: x => s.start(x, rnd(0, 3)), stop: x => s.stop(x) }), rnd(.08, .22), .001, .05, t); }
    if (mood.music && !mood.drum && --note <= 0) { pluck(SCALE[Math.random() * SCALE.length | 0]); note = 5 + (Math.random() * 9 | 0); }
  }
  // Read a shot's sound note, then fall back to its place and hour
  function read(shot) {
    const s = String(shot.sound || '').toLowerCase(), st = shot.stage || {}, m = { rain: 0, storm: 0, wind: 0, water: 0, cicada: 0, room: .05 }, has = r => r.test(s), hush = has(/silence|quiet|stops?\b|falls away|cut to black/), night = ['night', 'neon', 'dusk'].includes(st.time);
    if (st.time === 'storm' || has(/rain|storm|gutter|drip/)) { m.rain = .075; m.storm = .32; } if (has(/wind|breeze|grass/) || st.set === 'mountain') m.wind = .22; if (has(/water|wave|oar|hull|river|sea/) || ['lake', 'harbour'].includes(st.set)) m.water = .2; if (has(/cicada/)) m.cicada = .09;
    m.cricket = has(/cricket|frog/) || (!has(/drum/) && night && st.set !== 'interior' && !m.rain); m.bird = has(/bird/) || (['day', 'dawn'].includes(st.time) && st.set !== 'interior'); m.drum = has(/drums?\b|beat/) ? (has(/one drum|slow|first/) ? 1 : 2) : 0; m.cracker = has(/cracker|flame|fire/); m.bell = has(/bell/); m.music = true;
    if (hush) { for (const k of ['rain', 'storm', 'wind', 'water', 'cicada']) if (!(k === 'rain' && has(/rain only/))) m[k] *= .28; m.cricket = m.bird = false; if (has(/drums? stop/)) m.drum = 0; } return m;
  }
  g.RI.sound = {
    read,
    play(shot) { if (!C) return; const m = read(shot), t = C.currentTime; for (const k in L) L[k].gain.setTargetAtTime(m[k] || 0, t, .5); mood = { ...m, live: true }; if (m.bell && on) bell(); if (!timer) timer = setInterval(pulse, 280); out.gain.setTargetAtTime(on ? .85 : 0, t, .25); },
    title() { if (!C) return; for (const k in L) L[k].gain.setTargetAtTime(k === 'room' ? .05 : 0, C.currentTime, .3); mood = { live: true }; out.gain.setTargetAtTime(on ? .85 : 0, C.currentTime, .05); if (on) { drum(1); setTimeout(() => on && mood.live && bell(.1), 420); } },
    start: boot, fx(k) { if (!on) return; try { boot(); if (!C) return; if (!bus) { bus = C.createGain(); bus.gain.value = .8; bus.connect(C.destination); } const o = out; out = bus; if (k === 'tap') pluck(SCALE[3 + (Math.random() * 3 | 0)]); if (k === 'yes') { pluck(293.7); tone(440, .08, .004, 1.6, 'triangle', C.currentTime + .11); tone(587.3, .08, .004, 1.8, 'triangle', C.currentTime + .22); } if (k === 'no') tone(150, .3, .006, .4, 'triangle', 0, 96); if (k === 'stamp') { drum(1); bell(.08); } out = o; } catch {} }, stop() { clearInterval(timer); timer = 0; mood = {}; if (C) out.gain.setTargetAtTime(0, C.currentTime, .15); },
    duck(d) { if (C && on) out.gain.setTargetAtTime(d ? .4 : .85, C.currentTime, .2); }, get on() { return on; }, set on(v) { on = v; if (C) out.gain.setTargetAtTime(v ? .85 : 0, C.currentTime, .12); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
