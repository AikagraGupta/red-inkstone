// The moments between screens: a dragon that builds itself when you arrive, and one for each step of the game.
// They set the pace. They don't pretend to work: the words are real facts from core/kb.js and real lines from the story,
// and the burning stick shows how long the moment lasts. A tap or any key skips it.
(function (g) {
  const RI = (g.RI = g.RI || {}), doc = document, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const box = doc.querySelector('#veil'); if (!box) return;
  const mem = f => { try { return f(sessionStorage); } catch { return null; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ease = t => 1 - Math.pow(1 - t, 4), cl = t => Math.max(0, Math.min(1, t)), rnd = (a, b) => a + Math.random() * (b - a);
  // Facts that stand on their own and aren't an answer in the guessing game
  const FACTS = { taihang: ['eyes', 'nights', 'hakka'], whitesnake: ['umbrella', 'fell'], sushi: ['snowhall', 'river'], fox: ['fishman', 'sheep'], monkey: ['changes', 'staff', 'stable'], redchamber: ['titles', 'eighty', 'blossom'], opera: ['boats', 'wahkwong', 'tiger'] };

  /* ---------- pictures made of squares ---------- */
  const keep = new Map(), once = (k, f) => { if (!keep.has(k)) keep.set(k, f().catch(() => [])); return keep.get(k); };
  const svgDots = name => once(name, async () => {
    const t = await (await fetch(`art/dots-${name}.svg`)).text(), out = [];
    for (const [, c, d] of t.matchAll(/fill="(#\w+)" d="([^"]+)"/g)) for (const [, x, y, s] of d.matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)/g)) out.push([+x + s / 2, +y + s / 2, +s, c]);
    return out;
  });
  const sample = (w, h, n, paint, pick) => { const c = doc.createElement('canvas'); c.width = n; c.height = Math.round(n * h / w); const x = c.getContext('2d', { willReadFrequently: true }); paint(x, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, out = []; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const k = (j * n + i) * 4, r = pick(d[k], d[k + 1], d[k + 2], d[k + 3]); if (r) out.push([i * 10 + 5, j * 10 + 5, r[0], r[1]]); } return out; };
  const plate = id => once('p:' + id, async () => {
    const m = new Image(); m.src = `art/${id}.webp`; await m.decode(); const cut = .695;
    return sample(m.width, m.height * cut, 62, (x, w, h) => { x.imageSmoothingQuality = 'high'; x.beginPath(); x.roundRect(0, 0, w, h, 4); x.clip(); x.drawImage(m, 0, 0, m.width, m.height * cut, 0, 0, w, h); }, (r, g, b, a) => { if (a < 130) return; const q = v => Math.min(255, Math.round(v / 12) * 12), l = (r * .3 + g * .59 + b * .11) / 255; return [5.2 + 3.6 * Math.sqrt(l), `rgb(${q(r)},${q(g)},${q(b)})`]; });
  });
  const glyph = (s, n, col, f) => once('g:' + s, async () => {
    try { await Promise.race([doc.fonts.load(f.replace('SZ', '80px'), s), new Promise(r => setTimeout(r, 350))]); } catch {}
    const o = sample(1, 1, n, (x, w) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = f.replace('SZ', w * 1.12 + 'px'); x.lineWidth = w * .03; x.strokeText(s, w / 2, w * .54); x.fillText(s, w / 2, w * .54); }, (r, g, b, a) => a > 110 && [8, '']), t = o.length ? o[0][1] : 0, h = o.length ? o[o.length - 1][1] - t : 1;
    return o.map(d => [d[0], d[1], d[2], col(d, (d[1] - t) / h)]);
  });
  const seal = () => once('seal', async () => { const f = '"Potta One","PingFang HK","Noto Sans HK",sans-serif'; try { await Promise.race([doc.fonts.load(`80px ${f}`, '閱'), new Promise(r => setTimeout(r, 350))]); } catch {}
    return sample(1, 1, 50, (x, w) => { x.fillStyle = '#000'; x.beginPath(); x.roundRect(0, 0, w, w, w * .13); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.roundRect(w * .055, w * .055, w * .89, w * .89, w * .09); x.lineWidth = w * .028; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${w * .7}px ${f}`; x.fillText('閱', w / 2, w * .54); }, (r, g, b, a) => a > 120 && [8.6, Math.random() < .12 ? '#ff6a50' : '#e5341f']); });

  /* ---------- drawing them ---------- */
  let cv, cx, W, H, D, P = [], T = 0, last = 0, raf = 0, end = 0, mode = '', leaving = 0, rate = 1;
  function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; }
  function place(dots, how, pitch = 10) {
    if (!dots.length) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of dots) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k0 = Math.min(H * (how === 'stamp' ? .36 : .52) / (y1 - y0), Math.min(W * .8, 620) / (x1 - x0)), k = Math.max(1, Math.floor(pitch * k0 * D)) / (pitch * D), px = v => Math.round(v * D) / D, ox = W / 2 - (x0 + x1) / 2 * k, oy = H * .375 - (y0 + y1) / 2 * k, R = (y1 - y0) * k;
    P = dots.map(([x, y, s, c]) => { const z = Math.max(1 / D, px(s * k)), X = px(x * k + ox - z / 2) + z / 2, Y = px(y * k + oy - z / 2) + z / 2, a = Math.atan2(Y - H * .375, X - W / 2), r = Math.hypot(X - W / 2, Y - H * .375) / R; return { X, Y, s: z, c, fx: X + rnd(-90, 90) + Math.sin(Y * .03) * 60, fy: H * .8 + rnd(0, H * .5), d: how === 'stamp' ? 0 : (1 - (Y - (H * .375 - R / 2)) / R) * .62 + rnd(0, .3), l: rnd(.75, 1.15), a, r, p: rnd(0, 6.3), v: rnd(.5, 1.6), g: mode === 'glow' && c === '#FFD98A' }; }).sort((a, b) => a.c < b.c ? -1 : 1);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += leaving ? dt : dt * rate; cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    const st = mode === 'stamp', hit = .5, s = st ? (T < hit ? 1 + 2.2 * Math.pow(1 - T / hit, 2) : 1 - .05 * Math.exp(-(T - hit) * 9) * Math.cos((T - hit) * 34)) : 1, jolt = st && T > hit ? Math.exp(-(T - hit) * 11) * 9 : 0, gone = leaving ? T - leaving : 0; let col = '', al = -1;
    for (const p of P) {
      let x, y, z = p.s, a = 1;
      if (st) { a = cl(T / .3); x = W / 2 + (p.X - W / 2) * s + Math.sin(T * 90) * jolt; y = H * .375 + (p.Y - H * .375) * s; z *= s; }
      else { const t = ease(cl((T - p.d) / p.l)); if (t <= 0) continue; x = p.fx + (p.X - p.fx) * t + Math.sin(t * 3.14 + p.p) * 26 * (1 - t); y = p.fy + (p.Y - p.fy) * t; z *= .35 + .65 * t; if (p.g) a = 1 - .16 * t * (.5 + .5 * Math.sin(T * 1.7 + p.X * .02)); }
      if (gone) { const o = gone * gone * 1500 * p.v; x += Math.cos(p.a) * o * (.4 + p.r); y += Math.sin(p.a) * o * (.4 + p.r) - gone * gone * 240; a *= cl(1 - gone / .52); z *= 1 - gone * .8; if (a <= 0) continue; }
      if (p.c !== col) cx.fillStyle = col = p.c; if (a !== al) cx.globalAlpha = al = a; cx.fillRect(x - z / 2, y - z / 2, z, z);
    }
    if (st && T > hit && T < hit + .6) { const u = (T - hit) / .6; cx.globalAlpha = (1 - u) * .7; cx.strokeStyle = '#ff6a50'; cx.lineWidth = 3 * (1 - u); cx.beginPath(); cx.arc(W / 2, H * .375, H * .19 + u * H * .2, 0, 7); cx.stroke(); al = -1; }
  }

  /* ---------- what each moment says ---------- */
  const pack = p => RI.packs && RI.packs[p.pack], fact = p => { const k = pack(p), l = (FACTS[p.pack] || []).filter(i => k && k.facts[i]); if (!l.length) return ''; const key = 'ri.f.' + p.pack, n = +(mem(s => s.getItem(key)) || 0); mem(s => s.setItem(key, n + 1)); return k.facts[l[n % l.length]].en; };
  const KINDS = {
    open: { ms: 3100, how: 'glow', pitch: 13.89, dots: () => svgDots('head'), h: 'Red Inkstone', p: 'Old legends, told right.' },
    hero: { ms: 3000, dots: (p, c) => plate(c.art), h: (p, c) => c.name, p: fact },
    guess: { ms: 2700, dots: () => glyph('?', 62, (d, y) => y < .36 ? '#ffd98a' : y < .78 ? '#ff7a5f' : '#4fc59a', 'italic 400 SZ "Instrument Serif",Georgia,serif'), h: 'So, what was real?', p: 'Some of it happened. Some of it, we made up.' },
    ticket: { ms: 2300, how: 'stamp', dots: seal, h: 'Stamping your ticket' },
    make: { ms: 2800, pitch: 17, dots: () => svgDots('zhiyan'), h: 'Your turn to tell one.', p: 'You pick the legend. Every line still gets checked.' },
    checks: { ms: 3000, read: true, h: 'Our code reads every line.' }
  };
  const MARK = { a: ['from a source', '#5fd3a8'], d: ['people disagree', '#ffc94d'], i: ['we made it up', '#ff8a73'] };
  function lines(p) {
    const all = RI.allLines(p).filter(x => x.l.en && x.l.en.length > 22 && x.l.en.length < 84), out = []; for (const m of ['a', 'd', 'a', 'i', 'a', 'd', 'i', 'a']) { const x = all.find(x => x.l.p === m && !out.includes(x)); if (x && out.length < 5) out.push(x); }
    return out.sort((a, b) => all.indexOf(a) - all.indexOf(b)).map((x, n) => `<div style="--n:${n};--c:${MARK[x.l.p][1]}"><q><span>${esc(x.l.en)}</span></q><em>${MARK[x.l.p][0]}</em></div>`).join('');
  }

  /* ---------- showing and leaving ---------- */
  let busy = false, done = null, timer = 0, from = [innerWidth / 2, innerHeight / 2];
  addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  const bg = () => box.querySelector('.bg');
  function build(kind, p = {}, c = {}) {
    const k = KINDS[kind], v = x => typeof x === 'function' ? x(p, c) : x || '', h = v(k.h), t = v(k.p); mode = k.how || ''; P = []; T = 0; leaving = 0; last = performance.now();
    box.style.setProperty('--v', c.room || '#171e4a'); box.className = kind; box.innerHTML = `<div class="bg"></div><canvas></canvas>${k.read ? `<div class="read">${lines(p)}</div>` : ''}<div class="say"><h2>${h.split(' ').map((w, n) => `<span class="w" style="--n:${n}"><i>${esc(w)}</i></span>`).join(' ')}</h2>${t ? `<p>${esc(t)}</p>` : ''}</div><div class="stick"><b></b><u></u></div>`;
    cv = box.querySelector('canvas'); cx = cv.getContext('2d'); size(); box.hidden = false; box.style.animation = 'none'; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    if (k.dots) k.dots(p, c).then(d => { if (busy === kind && !leaving) { T = 0; place(d, mode, k.pitch); } });
  }
  function hold(kind, ms) { const t0 = performance.now(); box.offsetWidth; box.classList.add('in'); const burn = () => { if (busy !== kind || leaving) return; const u = cl((performance.now() - t0) / ms); box.style.setProperty('--left', 1 - u); if (u < 1) requestAnimationFrame(burn); else leave(); }; burn(); }
  function leave() {
    if (!busy || leaving) return; leaving = T || .001; box.classList.add('out'); const b = bg(), R = Math.hypot(innerWidth, innerHeight) / 2 + 60;
    // The picture opens from the middle, like an iris in an old film
    const t0 = performance.now(), cy = innerHeight * (box.querySelector('.read') ? .5 : .375), cx0 = innerWidth / 2, w = innerWidth, h = innerHeight, go = now => { const u = cl((now - t0) / 640), r = (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) * R * 1.3, q = r.toFixed(1); b.style.clipPath = `path(evenodd,'M0 0H${w}V${h}H0ZM${cx0 - q} ${cy}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z')`; if (u < 1 && busy) return requestAnimationFrame(go); finish(); };
    requestAnimationFrame(go); box.style.pointerEvents = 'none';
  }
  function finish() { cancelAnimationFrame(raf); clearTimeout(timer); box.hidden = true; box.innerHTML = ''; box.className = ''; box.style.pointerEvents = ''; box.style.removeProperty('--left'); busy = false; P = []; const f = done; done = null; if (f) f(); }
  // Cover the old screen from where you pressed, change it underneath, then open on the new one
  function pass(kind, swap, p, c) {
    if (calm() || busy || !KINDS[kind] || doc.hidden) return swap(); const seen = 'ri.v.' + kind + (kind === 'hero' ? c.art : ''), short = mem(s => s.getItem(seen)); mem(s => s.setItem(seen, '1')); busy = kind; let swapped = false; const sw = () => { if (!swapped) { swapped = true; swap(); } };
    try { build(kind, p, c); } catch { busy = false; box.hidden = true; return sw(); }
    const [x, y] = from, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); box.style.pointerEvents = ''; const a = box.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R + 40}px at ${x}px ${y}px)` }], { duration: 460, easing: 'cubic-bezier(.6,0,.2,1)' });
    a.onfinish = a.oncancel = sw; timer = setTimeout(sw, 900); done = sw; rate = short && kind !== 'ticket' ? 2.1 : 1; hold(kind, short ? 1400 : KINDS[kind].ms);
  }
  box.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - last0 > 520) leave(); }); let last0 = 0;
  addEventListener('keydown', e => { if (!busy || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Shift') return; if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') e.preventDefault(); e.stopImmediatePropagation(); if (performance.now() - last0 > 520) leave(); }, true);
  addEventListener('resize', () => { if (busy && cv && (W !== innerWidth || H !== innerHeight)) { const dx = innerWidth / 2 - W / 2, dy = innerHeight * .375 - H * .375; size(); for (const p of P) { p.X += dx; p.fx += dx; p.Y += dy; p.fy += dy; } } });
  RI.veil = { pass: (...a) => { last0 = performance.now(); pass(...a); }, get busy() { return !!busy; } };

  // The opening plays once per visit, and only if you come in by the front door
  const front = /^(#start)?$/.test(location.hash) && !calm() && !mem(s => s.getItem('ri.film')) && !mem(s => s.getItem('ri.v.open'));
  if (!front) { box.hidden = true; return; } mem(s => s.setItem('ri.v.open', '1')); busy = 'open'; try { build('open'); let lit = 0; const light = () => { if (!lit && busy) { lit = 1; hold('open', KINDS.open.ms); } }; Promise.all([svgDots('head'), doc.fonts ? Promise.all([doc.fonts.load('italic 400 60px "Instrument Serif"'), doc.fonts.load('400 20px Manrope')]).catch(() => 0) : 0]).then(light); setTimeout(light, 1500); } catch { busy = false; box.hidden = true; }
})(window);
