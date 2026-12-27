/* Red Inkstone · print.js
   The ticket press. Original line engravings in flat spot inks, laid out like 1980s and 90s admission tickets.
   Every picture is drawn from code: no scan, photo or existing artwork is used. */
(function (g) {
  const RI = (g.RI = g.RI || {}), f = n => +n.toFixed(1), PI = Math.PI, cos = Math.cos, sin = Math.sin;
  const rnd = s => () => ((s = (s + 0x6d2b79f5) | 0), (s = Math.imul(s ^ (s >>> 15), 1 | s)), (s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
  const P = (d, c, k, w = 4, x = '') => `<path d="${d}" fill="${c || 'none'}"${k ? ` stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
  const L = (d, k, w = 3, x = '') => P(d, 'none', k, w, x), C = (x, y, r, c, k, w = 3) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c || 'none'}"${k ? ` stroke="${k}" stroke-width="${w}"` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`, R = (x, y, w, h, c, k, sw = 3) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c || 'none'}"${k ? ` stroke="${k}" stroke-width="${sw}"` : ''}/>`;
  const sym = s => s + G('scale(-1 1)', s);
  function spline(pts, step = 6) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c, n = Math.max(2, Math.hypot(c[0] - b[0], c[1] - b[1]) / step | 0); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(pts[pts.length - 1]); return o; }
  const poly = a => 'M' + a.map(p => f(p[0]) + ' ' + f(p[1])).join('L');

  /* ---------- ornament ---------- */
  // A flame lock with echo lines, the unit of manes, brows and beards
  const lock = (c, k, w = 4) => P('M0 0C24-44 88-70 124-28C146 0 128 42 96 38C78 34 80 12 96 12C86-4 62-2 48 14C34 30 18 34 0 30Z', c, k, w) + L('M14 10C34-22 74-44 104-22M12 20C28 2 52-20 80-14', k, w * .6);
  const ruyi = (x, y, s, c, k, w = 4) => G(`translate(${x} ${y}) scale(${s})`, P('M-92 30C-124 28-128-16-96-24C-92-58-44-68-28-42C-18-72 34-74 42-40C62-60 104-44 98-14C126-4 118 34 90 30Z', c, k, w) + L('M-72 8C-92 8-92-14-74-14C-60-12-62 4-72 0M-14-6C-34-8-32-36-10-34C8-30 4-8-10-14M66 4C48 4 46-20 66-20C82-18 80-2 68-6M-92 18H88', k, w * .62));
  function sea(y0, y1, W, r, c, k, w = 3) { let s = ''; for (let j = 0, y = y0; y < y1 + r; y += r * .5, j++) for (let x = -W / 2 - r; x <= W / 2 + r * 2; x += r * 2) { const cx = x + (j % 2 ? r : 0); s += C(cx, y + r, r, c, k, w) + C(cx, y + r, r * .7, c, k, w * .8) + C(cx, y + r, r * .4, c, k, w * .7); } return s; }
  function scales(pts, w, c, k, o = {}) {
    const sp = spline(pts, 4), d = poly(sp), len = sp.length, sw = o.line || 3; let s = L(d, k, w + sw * 2) + L(d, c, w), rows = '';
    const wid = i => w * (o.taper ? Math.min(1, Math.min(i / (len * .22), 1)) : 1), n = o.rows || 4, gap = Math.max(2, Math.round(w / n * .42));
    for (let i = 3, j = 0; i < len - 3; i += gap, j++) { const [x, y] = sp[i], a = Math.atan2(sp[i + 2][1] - sp[i - 2][1], sp[i + 2][0] - sp[i - 2][0]), W = wid(i), q = W / n; for (let m = 0; m < n + 1; m++) { const v = (m - n / 2 + (j % 2 ? .5 : 0)) * q; if (Math.abs(v) > W / 2 - q * .3) continue; const px = x - sin(a) * v, py = y + cos(a) * v, h = q * .52; rows += `M${f(px + sin(a) * h)} ${f(py - cos(a) * h)}Q${f(px + cos(a) * q * .95)} ${f(py + sin(a) * q * .95)} ${f(px - sin(a) * h)} ${f(py + cos(a) * h)}`; } }
    return s + L(rows, k, sw * .72);
  }
  function flower(x, y, r, c, k, n = 12, w = 3) { let s = ''; for (let q = 2; q > 0; q--) for (let i = 0; i < n; i++) { const a = i * 2 * PI / n + (q % 2 ? PI / n : 0), R0 = r * (q === 2 ? 1 : .68); s += G(`translate(${f(x)} ${f(y)}) rotate(${f(a * 180 / PI)})`, P(`M0 0C${f(R0 * .3)} ${f(-R0 * .34)} ${f(R0 * .92)} ${f(-R0 * .3)} ${f(R0)} 0C${f(R0 * .92)} ${f(R0 * .3)} ${f(R0 * .3)} ${f(R0 * .34)} 0 0`, c, k, w) + L(`M${f(R0 * .38)} 0H${f(R0 * .82)}`, k, w * .6)); } return s + C(x, y, r * .26, c, k, w) + C(x, y, r * .1, k); }
  const beads = (d, c, k, r = 6) => L(d, k, r * 2 + 4, `stroke-dasharray="0.1 ${r * 2.5}"`) + L(d, c, r * 2 - 1, `stroke-dasharray="0.1 ${r * 2.5}"`);
  const curlcloud = (x, y, s, k, w) => G(`translate(${x} ${y}) scale(${s})`, L('M-170 0C-120-26-90 20-40 0S20-34 40-10S16 26 0 8S40-30 90-6S150 12 190-4M-120 22C-80 10-60 34-20 24S60 10 110 20', k, w / s));

  /* ---------- pictures: each fills a 600 x 800 panel, origin at its centre ---------- */
  const ART = {
    // Fire dragon, face on. Its mane is incense: thirty-two sticks, one for each section of the Tai Hang dragon.
    dragon(i) {
      const { a, b, c, k, l } = i, r = rnd(3); let s = '';
      let st = '', dots = '', st2 = ''; for (let n = 0; n < 32; n++) { const t = -PI / 2 + (n - 15.5) * .158, q = 352 + (n % 2) * 44, x = cos(t) * 150, y = -36 + sin(t) * 150; st += `M${f(x)} ${f(y)}L${f(cos(t) * q)} ${f(-36 + sin(t) * q)}`; dots += C(cos(t) * q, -36 + sin(t) * q, 13, b, l, 4) + C(cos(t) * q, -36 + sin(t) * q, 4.5, l); }
      for (let n = 0; n < 96; n++) { const t = -PI / 2 + (n - 47.5) * .0535, q = 250 + r() * 62; st2 += `M${f(cos(t) * 150)} ${f(-36 + sin(t) * 150)}L${f(cos(t) * q)} ${f(-36 + sin(t) * q)}`; }
      if (!i.unlit) s += L(st, l, 9) + L(st, b, 3) + dots + L(st2, l, 3.4);
      let m = ''; for (let n = 0; n < 9; n++) { const t = -58 + n * 23; m += G(`rotate(${t}) translate(150 0) scale(${n % 2 ? .98 : 1.16})`, lock(n % 2 ? c : a, l, 4.5)); } s += G('translate(0 -10)', sym(m));
      s += sym(P('M42-150C46-206 62-250 92-288C104-306 108-330 104-356C126-340 134-314 126-290C150-300 166-318 170-342C186-316 178-284 150-264C130-250 116-238 108-222C132-224 154-236 168-256C176-228 156-200 124-192C104-186 96-168 94-140Z', b, l, 5) + L('M56-176L92-168M60-200L98-190M70-226L104-210M84-252L112-238M98-276L122-268M110-300L126-300', l, 3.2));
      s += sym(P('M140-116C178-160 226-166 254-146C238-138 236-128 246-114C220-112 214-98 218-80C190-88 160-78 146-70Z', a, l, 5) + L('M156-100C182-122 206-132 228-134M160-88C180-100 196-106 210-106', l, 3));
      s += P('M0-178C54-186 112-170 142-132C176-92 176-38 162 8C156 50 158 74 132 112C122 152 92 178 60 182C36 184 20 172 0 172C-20 172-36 184-60 182C-92 178-122 152-132 112C-158 74-156 50-162 8C-176-38-176-92-142-132C-112-170-54-186 0-178Z', a, l, 6);
      s += P('M-98 150C-108 214-66 288 0 290C66 288 108 214 98 150C60 176 30 160 0 160S-60 176-98 150Z', a, l, 6) + P('M-84 156C-88 212-52 256 0 258C52 256 88 212 84 156C52 176 28 164 0 164S-52 176-84 156Z', l) + P('M-46 232C-40 194-20 186 0 196C20 186 40 194 46 232C24 254-24 254-46 232Z', b, l, 4) + L('M0 202V240', l, 3);
      s += sym(P('M50 156C54 188 62 206 68 218C78 200 80 176 78 154Z M20 164l8 18 9-18z', '#fff8e4', l, 3.4) + P('M30 256l7-18 9 14zM54 244l6-16 10 8z', '#fff8e4', l, 3));
      s += P('M0 44C46 32 92 44 116 74C136 104 126 146 94 158C62 168 36 150 0 154C-36 150-62 168-94 158C-126 146-136 104-116 74C-92 44-46 32 0 44Z', b, l, 5);
      s += P('M0 8C36-4 74 14 80 46C88 84 52 100 30 90C16 100 8 102 0 102S-16 100-30 90C-52 100-88 84-80 46C-74 14-36-4 0 8Z', a, l, 5.5) + sym(L('M58 66C40 78 26 58 40 46C56 40 66 56 54 62M12 30C10 50 8 66 0 74M88 86C98 104 92 128 74 136M104 92C112 110 106 134 90 144M22 118C40 128 58 128 70 120M20 132C36 140 52 142 64 138', l, 3.4));
      s += sym(P('M22-44C38-86 96-94 122-58C130-26 100 2 66-2C42-6 26-20 22-44Z', '#fff8e4', l, 6) + C(74, -42, 25, b, l, 4) + C(74, -42, 11, l) + C(80, -48, 4.5, '#fff8e4') + L('M30-24C52 10 104 12 128-22M34-8C58 22 104 22 132-2', l, 3.4));
      s += sym([[24, -86, -14, .78], [64, -108, -26, .8], [102, -104, -8, .72]].map(([x, y, t, z]) => G(`translate(${x} ${y}) rotate(${t}) scale(${z})`, lock(c, l, 5.5))).join(''));
      s += P('M0-196C34-190 42-158 26-138C44-122 26-98 0-84C-26-98-44-122-26-138C-42-158-34-190 0-196Z', b, l, 5) + L('M0-178V-104M-14-152C-26-164-10-176 0-162C10-176 26-164 14-152M-12-120C-4-112 4-112 12-120', l, 3.2);
      s += sym(L('M138 20C146 38 144 54 134 66M150-20C158 2 156 18 150 28M128-6C142 6 144 20 138 32', l, 3.2) + L('M112 92C190 78 214 142 262 116C300 94 280 52 256 66', l, 12) + L('M112 92C190 78 214 142 262 116C300 94 280 52 256 66', b, 5.5));
      let bd = ''; for (let n = 0; n < 6; n++) bd += G(`translate(${8 + n * 17} ${288 - n * n * 2.6}) rotate(${84 - n * 13}) scale(${.92 - n * .05})`, lock(n % 2 ? a : c, l, 4.5)); return s + sym(bd);
    },
    // The White Snake as a Cantonese opera heroine. The halo is her umbrella, with the 84 ribs the 1624 text gives it.
    snake(i) {
      const { a, b, c, k, l } = i; let s = C(0, -70, 292, b, l, 6), rib = ''; for (let n = 0; n < 84; n++) { const t = n * 2 * PI / 84; rib += `M${f(cos(t) * 60)} ${f(-70 + sin(t) * 60)}L${f(cos(t) * 286)} ${f(-70 + sin(t) * 286)}`; }
      s += L(rib, l, 2.6) + C(0, -70, 252, 'none', l, 4) + C(0, -70, 242, 'none', l, 2.4) + C(0, -70, 206, 'none', l, 2.4); let sc = ''; for (let n = 0; n < 28; n++) { const t = n * 2 * PI / 28; sc += C(cos(t) * 292, -70 + sin(t) * 292, 15, a, l, 4); } s = sc + s;
      const coil = [[-330, 330], [-250, 210], [-262, 40], [-236, -130], [-140, -272], [0, -322], [128, -296], [204, -206], [216, -150]]; s += scales(coil, 54, '#fffaf0', l, { rows: 4, line: 4.5 });
      const sh = G('translate(212 -156) rotate(104) scale(1.12)', P('M-26-28C6-44 62-36 88-8C94 4 88 12 74 14C44 28 4 34-26 28Z', '#fffaf0', l, 5) + C(42, -12, 7, l) + L('M88 4H40M0-14C10-4 10 8 0 16M-12-18C-4-6-4 8-12 20', l, 3) + L('M90 4h26l14-9m-14 9l14 9', c, 4));
      // robe and cloud collar
      s += P('M-300 420C-290 250-190 196-84 176C-40 200 40 200 84 176C190 196 290 250 300 420Z', a, l, 6); let fold = ''; for (let n = 0; n < 7; n++) fold += `M${110 + n * 27} ${226 + n * 16}C${120 + n * 30} ${290 + n * 8} ${112 + n * 32} 350 ${118 + n * 33} 420`; s += sym(L(fold, l, 3.2)) + sym(flower(196, 330, 40, b, l, 10, 3.4)) + flower(0, 352, 46, b, l, 12, 3.4);
      let lob = ''; for (let n = 0; n < 5; n++) { const t = (90 - n * 34) * PI / 180, x = cos(t) * 158, y = 176 + sin(t) * 96; lob += G(`translate(${f(x)} ${f(y)}) rotate(${f(-n * 34)})`, P('M0-44C44-44 58-6 34 14C54 34 24 60 0 44C-24 60-54 34-34 14C-58-6-44-44 0-44Z', n % 2 ? c : b, l, 4.5) + L('M0-26V22M-16 0C-16-16 0-16 0-4C0-16 16-16 16 0', l, 3)); } s += sym(lob);
      s += P('M-46 74V168C-30 190 30 190 46 168V74Z', '#fffaf0', l, 5) + L('M-34 126C-12 138 12 138 34 126M-40 142C-14 156 14 156 40 142', l, 2.8);
      // side hair, face
      s += sym(P('M70-92C116-80 126 0 112 96C106 132 84 134 80 104C92 40 84-20 64-60Z', l, l, 3) + L('M88-60C104-10 102 50 96 104M100-40C112 6 110 60 104 96', '#fffaf0', 2.4));
      s += P('M0-122C60-122 90-74 88-18C86 46 46 100 0 104C-46 100-86 46-88-18C-90-74-60-122 0-122Z', '#fffaf0', l, 5);
      let pz = ''; for (let n = 0; n < 7; n++) { const t = (-78 + n * 23) * PI / 180, x = cos(t) * 80, y = -24 + sin(t) * 90; pz += C(x, y, 19, l) + L(`M${f(x + 9)} ${f(y)}A9 9 0 1 0 ${f(x)} ${f(y + 9)}A5 5 0 1 0 ${f(x - 3)} ${f(y)}`, '#fffaf0', 2.6); } s += sym(pz);
      s += sym(`<ellipse cx="44" cy="22" rx="24" ry="18" fill="${i.r || c}" opacity=".5"/>` + L('M16-30C30-46 50-50 66-42', l, 5) + P('M14-8C26-22 48-22 62-12L72-18C68-4 52 6 36 4C26 4 18 0 14-8Z', '#fff', l, 3.4) + C(40, -8, 7.5, l) + L('M12-9C26-26 50-26 74-20', l, 6));
      s += L('M-8-26C-8 0-10 14-14 26C-12 36-4 34 0 34C6 36 14 34 14 26', l, 3.4) + P('M-19 58C-10 50-4 50 0 54C4 50 10 50 19 58C10 74-10 74-19 58Z', i.r || c, l, 3) + L('M-19 58C-6 62 6 62 19 58', l, 2.6) + P('M0-74C9-62 9-50 0-40C-9-50-9-62 0-74Z', i.r || c, l, 2.6);
      // phoenix crown
      s += P('M-104-92C-96-152-40-178 0-178S96-152 104-92C60-116-60-116-104-92Z', c, l, 5) + beads('M-94-104C-50-130 50-130 94-104', '#fffaf0', l, 7) + beads('M-80-128C-40-150 40-150 80-128', b, l, 6);
      s += sym([[42, -170, 24], [80, -146, 24], [106, -110, 22]].map(q => flower(q[0], q[1], q[2], b, l, 8, 3)).join('')) + flower(0, -188, 36, a, l, 12, 3.4);
      s += sym(beads('M116-96C132-40 126 60 122 146', '#fffaf0', l, 6) + P('M122 146l-13 34h26z', c, l, 3.4) + L('M114 180v30M122 180v36M130 180v30', l, 3)); return s + sh;
    },
    // A hall, a full moon and two men who could not sleep
    night(i) {
      const { a, b, c, k, l } = i; let s = C(-96, -262, 112, b, l, 6) + C(-96, -262, 100, 'none', l, 2.6); let sk = ''; for (let n = 0; n < 34; n++) sk += `M-300 ${-392 + n * 13}H300`; s = L(sk, l, 2.2) + s; s += curlcloud(130, -300, 1, l, 4.4) + curlcloud(-190, -196, .9, l, 4.4);
      s += hall(-256, 190, 512, i);
      s += R(-320, 188, 640, 240, b, l, 5); let gl = ''; for (let n = 0; n < 5; n++) gl += `M-320 ${212 + n * n * 10}H320`; for (let n = -7; n < 8; n++) gl += `M${n * 40} 190L${n * 92} 420`; s += L(gl, l, 1.8);
      // bamboo shadows like waterweed on the bright court
      const r = rnd(21); let bam = '', lf = ''; for (let n = 0; n < 6; n++) { const x = -290 + n * 116, dx = 80 + r() * 50; bam += `M${x} 420Q${x + dx * .3} 320 ${x + dx} 206`; for (let q = 0; q < 9; q++) { const t = .1 + r() * .85, px = x + dx * t * t, py = 420 - 214 * t, d = r() > .5 ? 1 : -1; lf += `M${f(px)} ${f(py)}C${f(px + d * 18)} ${f(py - 12)} ${f(px + d * 46)} ${f(py - 6)} ${f(px + d * 66)} ${f(py + 10 + r() * 10)}C${f(px + d * 42)} ${f(py + 10)} ${f(px + d * 16)} ${f(py + 8)} ${f(px)} ${f(py)}Z`; } } s += L(bam, l, 5) + P(lf, l);
      const man = (x, z, h) => G(`translate(${x} 356) scale(${z} ${Math.abs(z)})`, P('M-30 0C-36-60-30-108-16-128H18C32-108 40-60 36 0C10 10-10 10-30 0Z', '#fffaf0', l, 5) + L('M-14-126L4-96L-4-4M16-120C26-90 24-50 30-6M-20-90C-24-60-22-30-24-6', l, 3) + P('M18-104C46-90 54-64 50-44L26-52Z', '#fffaf0', l, 4.5) + C(2, -146, 19, '#fffaf0', l, 5) + P(h ? 'M-19-150L-20-186C-6-192 14-192 24-184L22-152C8-160-6-160-19-150Z' : 'M-18-152C-18-176 20-178 22-150C8-160-6-160-18-152ZM-6-174C-6-192 12-192 12-174Z', l) + L('M-6-146h8M10-146h7M6-140l3 5M2-132h9', l, 2.6) + (h ? L('M8-128C10-116 6-108 5-100', l, 4) : '')); s += man(-52, 1, 1) + man(64, -1, 0); return s;
    },
    // Nine tails, as the Classic of Mountains and Seas counts them
    // The stone monkey: peach face, gold band, two staffs crossed behind, and the cloud under him
    monkey(i) {
      const { a, b, c, l } = i, r = rnd(5); let s = '';
      if (!i.bare) { s += C(0, -70, 318, b, l, 6); for (let n = 0; n < 40; n++) { const t = n * PI / 20; s += P(`M${f(cos(t - .034) * 212)} ${f(-70 + sin(t - .034) * 212)}L${f(cos(t - .06) * 304)} ${f(-70 + sin(t - .06) * 304)}L${f(cos(t + .06) * 304)} ${f(-70 + sin(t + .06) * 304)}L${f(cos(t + .034) * 212)} ${f(-70 + sin(t + .034) * 212)}Z`, n % 2 ? c : a, l, 2.6); } }
      const st = q => G(`rotate(${q * 38} 0 -20)`, P('M-15-392H15V372H-15Z', '#e8230f', l, 5) + P('M-21-404H21V-318H-21ZM-21 292H21V384H-21Z', '#ffd92e', l, 5) + L('M-21-392H21M-21-334H21M-21 308H21M-21 368H21', l, 3) + L([...Array(9)].map((_, n) => `M-15 ${-280 + n * 62}L15 ${-262 + n * 62}`).join(''), l, 2.6));
      s += st(1) + st(-1);
      // collar and armour scales
      s += P('M-206 372C-196 236-130 176-70 156H70C130 176 196 236 206 372Z', c, l, 6); let sc = ''; for (let y = 0; y < 6; y++) for (let x = -5; x < 6; x++) { const X = x * 38 + (y % 2) * 19, Y = 214 + y * 30; if (Math.abs(X) < 92 + y * 22) sc += `M${X - 19} ${Y}Q${X} ${Y + 34} ${X + 19} ${Y}`; } s += L(sc, l, 3); s += P('M-96 162C-60 214 60 214 96 162L70 140H-70Z', a, l, 5) + L('M-78 172C-46 206 46 206 78 172', l, 3);
      // ears, fur, face
      s += sym(C(150, -46, 58, a, l, 6) + C(154, -46, 38, b, l, 4) + L('M138-66C158-74 172-58 164-40C158-26 142-30 144-44', l, 3));
      let tuft = ''; for (let n = 0; n < 26; n++) { const t = PI * .5 + (n / 25 - .5) * PI * 1.46 + PI, x = cos(t) * 168, y = -60 + sin(t) * 188; tuft += `${n ? 'L' : 'M'}${f(x * 1.12)} ${f(-60 + (y + 60) * 1.1)}L${f(cos(t + .11) * 160)} ${f(-60 + sin(t + .11) * 180)}`; } s += P(tuft + 'C140 120 70 176 0 178C-70 176-140 120-150 40Z', a, l, 6);
      let hair = ''; for (let n = 0; n < 46; n++) { const t = r() * PI * 2, q = .82 + r() * .12, x = cos(t) * 160 * q, y = -50 + sin(t) * 190 * q; hair += `M${f(x)} ${f(y)}q${f(cos(t) * 10 - 5)} ${f(sin(t) * 10 + 5)} ${f(cos(t) * 18)} ${f(sin(t) * 18)}`; } s += L(hair, l, 2.8);
      s += P('M0-96C26-150 104-152 116-92C124-46 104 0 92 40C80 100 44 146 0 148C-44 146-80 100-92 40C-104 0-124-46-116-92C-104-152-26-150 0-96Z', '#ffe9cf', l, 6);
      s += sym(P('M18-66C36-104 82-108 104-76C84-88 46-84 18-66Z', l) + P('M22-34C40-62 84-62 98-34C82-14 42-12 22-34Z', '#ffd92e', l, 5) + C(60, -36, 14, l) + C(65, -42, 4.5, '#fff') + L('M20-12C40 2 78 2 100-14M34 6C50 14 72 12 88 2', l, 3) + C(76, 40, 22, c, 'none') + L('M62 40a14 14 0 1 1 14 14a9 9 0 1 1-4-16', l, 2.8));
      s += P('M-26 22C-20 8-8 6 0 14C8 6 20 8 26 22C22 34 10 36 0 30C-10 36-22 34-26 22Z', a, l, 4.5) + P('M-60 74C-30 58 30 58 60 74C48 116 20 128 0 128C-20 128-48 116-60 74Z', '#c01d0c', l, 5) + P('M-50 74C-24 64 24 64 50 74L44 86H-44Z', '#fff', l, 3) + L('M-24 68V86M0 66V86M24 68V86M-44 104C-20 116 20 116 44 104', l, 3);
      // the band
      s += P('M-172-112C-120-176 120-176 172-112L170-78C120-142-120-142-170-78Z', '#ffd92e', l, 6) + L('M-160-102C-110-156 110-156 160-102', l, 2.8) + C(0, -160, 30, '#ffd92e', l, 5.5) + C(0, -160, 17, '#e8230f', l, 4) + sym(L('M36-150C56-172 76-160 70-142C64-130 50-136 54-146M92-138C112-154 128-138 120-124', l, 3.4));
      s += sym(P('M30-190C40-268 96-330 168-356C140-318 120-262 104-196C84-206 54-208 30-190Z', c, l, 5) + L('M50-198C62-254 100-306 140-332M74-198C86-246 108-284 128-306', l, 3));
      if (!i.bare) s += ruyi(-190, 372, 1.15, b, l, 4) + ruyi(190, 372, 1.15, b, l, 4) + ruyi(0, 388, 1.3, '#fffaf0', l, 4); return s;
    },
    fox(i) {
      const { a, b, c, k, l } = i; let s = i.bare ? '' : C(0, -90, 306, b, l, 6) + C(0, -90, 292, 'none', l, 2.6);
      const tail = n => { const q = n % 2 ? 1 : 1.07; return G(`translate(0 120) rotate(${n * 21.5}) scale(${q})`, P('M0 0C-46-90-80-190-58-280C-46-330-16-360 6-392C22-356 56-330 60-276C70-190 40-90 0 0Z', n % 2 ? c : a, l, 5) + P('M-59-276C-46-330-16-360 6-392C22-356 56-330 60-276C46-292 36-268 24-286C12-262-2-292-14-268C-26-290-44-264-59-276Z', '#fffaf0', l, 4) + L('M0-30C-24-110-42-190-32-256M0-30C-8-110-14-190-10-250M0-30C10-110 18-190 14-262M0-30C24-110 42-190 36-262M-20-300C-14-320-2-336 4-350M22-300C22-320 14-334 8-350', l, 2.8)); };
      for (const n of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) s += tail(n);
      // hills with jade on them
      const rg = (y, h, c2) => { let o = ''; for (let q = -3; q < 4; q++) { const x = q * 108 + (h % 7) * 9; o += P(`M${x - 96} 430L${x - 84} ${y + 60}C${x - 60} ${y + 20} ${x - 34} ${y - h} ${x} ${y - h}S${x + 60} ${y + 20} ${x + 90} ${y + 64}L${x + 100} 430Z`, c2, l, 4.5) + L([1, 2, 3, 4].map(e => `M${x - 70 + e * 6} ${y + 60 + e * 14}C${x - 44} ${y + 10 + e * 18} ${x - 24} ${y - h + e * 20} ${x} ${y - h + e * 20}S${x + 46} ${y + 14 + e * 18} ${x + 72 - e * 6} ${y + 62 + e * 14}`).join(''), l, 2.6); } return o; };
      if (!i.bare) s += rg(270, 30, b);
      s += P('M-92 344C-106 240-84 160-56 120H56C84 160 106 240 92 344Z', a, l, 6) + P('M-44 128C-58 200-30 262 0 286C30 262 58 200 44 128Z', '#fffaf0', l, 4.5) + L('M-26 170l10 18 12-16 6 20 12-20 10 16M-18 208l10 16 10-16 10 16 8-14M-8 244l8 14 8-14', l, 3);
      s += sym(P('M24 270C20 300 18 330 16 352H70C76 344 74 334 64 332C60 300 62 280 62 262Z', a, l, 5) + L('M34 346v-12M48 346v-12', l, 3) + L('M74 230C86 262 88 300 84 334', l, 3));
      if (!i.bare) s += rg(388, 14, c);
      s += sym(P('M36-46C40-110 66-168 108-196C126-140 126-70 104-20Z', a, l, 6) + P('M56-58C62-104 78-140 98-160C106-118 104-76 92-44Z', c, l, 4) + L('M70-66C74-96 82-120 92-136M80-60C84-86 90-104 96-116', l, 2.6));
      s += P('M0-72C44-76 88-52 106-12C134 6 146 20 150 40C126 40 120 48 124 64C100 62 90 74 84 90C56 104 34 146 0 150C-34 146-56 104-84 90C-90 74-100 62-124 64C-120 48-126 40-150 40C-146 20-134 6-106-12C-88-52-44-76 0-72Z', a, l, 6);
      s += P('M0 26C24 26 58 46 92 42C80 70 58 86 40 112C26 136 12 146 0 146C-12 146-26 136-40 112C-58 86-80 70-92 42C-58 46-24 26 0 26Z', '#fffaf0', l, 4.5);
      s += sym(P('M20 14C34-10 66-22 94-18C86 6 58 26 32 26Z', '#fffaf0', l, 4.5) + P('M44 22C38 4 48-12 62-15C72-2 66 16 56 22Z', l) + L('M16 18C32-18 66-32 104-24', l, 6) + L('M40-34C54-46 70-50 82-46M58 74l40 4M54 84l38 12M50 94l30 18', l, 3));
      s += P('M-16 104C-8 98 8 98 16 104C12 118 6 122 0 122S-12 118-16 104Z', l) + L('M0 122V132M-20 134C-12 142-4 140 0 132C4 140 12 142 20 134', l, 3.4) + P('M0-58C12-44 14-28 0-10C-14-28-12-44 0-58ZM-20-40C-10-34-8-24-10-14C-20-20-24-30-20-40ZM20-40C10-34 8-24 10-14C20-20 24-30 20-40Z', c, l, 3); return s;
    },
    // The stone that was left over, with a red brush laid across it and blossom coming down
    stone(i) {
      const { a, b, c, l } = i, r = rnd(12); let s = '';
      if (!i.bare) { s += C(0, -70, 306, b, l, 6) + C(0, -70, 290, 'none', l, 2.6); let ln = ''; for (let q = -9; q < 10; q++) { const x = q * 30, h = Math.sqrt(Math.max(0, 286 * 286 - x * x)); ln += `M${x} ${f(-70 - h)}V${f(-70 + h)}`; } s += L(ln, l, 1.6, 'opacity=".5"'); }
      // a scholar's rock, worn into holes
      s += P('M-150 330C-190 270-150 214-178 160C-214 96-150 60-168 4C-186-60-120-84-126-140C-132-214-70-226-52-280C-36-330 34-344 62-300C84-264 66-238 104-212C158-176 128-120 150-78C184-20 132 18 158 74C190 140 140 176 166 236C182 276 170 312 152 330Z', a, l, 7);
      s += P('M-70-150C-96-196-34-236-8-196C18-160-38-100-70-150ZM30-90C4-130 66-176 96-132C118-92 58-50 30-90ZM-112 50C-134 6-74-34-46 6C-24 44-86 94-112 50ZM8 84C-22 40 48-10 82 38C108 82 40 134 8 84ZM-84 210C-108 168-46 130-18 168C4 206-58 252-84 210ZM56 214C36 180 88 150 112 184C130 216 78 250 56 214Z', i.bare ? '#241030' : b, l, 6);
      s += L('M-134-60C-110-52-100-20-120 10M-24-250C-2-262 28-258 40-232M116-40C100-22 106 6 124 20M-140 130C-118 132-104 118-104 100M-30 100C-26 124-36 142-56 150M128 120C108 128 100 144 106 160M-10 270C10 256 38 260 50 278M-130 268C-114 252-92 254-80 270M0-60C-14-44-14-26-2-14M118 280C102 270 88 276 82 290', l, 4);
      if (!i.bare) {
        // the brush, loaded with red, and the slab it was dipped in
        s += P('M-226 330H226L250 392H-250Z', l) + P('M-206 340H206L224 382H-224Z', '#fffaf0', l, 4) + P('M-150 350H40C64 350 64 374 40 374H-150C-170 374-170 350-150 350Z', '#c01d0c', l, 4) + L('M-130 358H-20', '#ff9a86', 4);
        s += G('translate(24 60) rotate(38)', R(-13, -330, 26, 430, '#ffd92e', l, 5) + L('M-13-300H13M-13-286H13M-13 70H13M-13 84H13M-4-270V60', l, 3) + P('M-19 100H19L24 150C20 200 8 224 0 250C-8 224-20 200-24 150Z', '#fffaf0', l, 5) + P('M-22 164C-18 204-8 226 0 250C8 226 18 204 22 164C8 176-8 176-22 164Z', c, l, 4) + C(0, -340, 12, c, l, 4));
        for (const [x, y, q] of [[-204, -232, 62], [196, -262, 50], [-222, 96, 46], [222, 40, 58], [176, 262, 40]]) s += flower(x, y, q, c, l, 5, 4);
        for (let n = 0; n < 15; n++) { const x = -270 + r() * 540, y = -350 + r() * 640; if (Math.abs(x) < 176 && y > -290) continue; s += G(`translate(${f(x)} ${f(y)}) rotate(${f(r() * 360)}) scale(${f(.6 + r() * .5)})`, P('M0 0C6-20 34-24 44-4C36 14 12 18 0 0Z', c, l, 4) + L('M8-2C18-6 28-6 36-3', l, 2.4)); }
      }
      return s;
    },
    // A Cantonese opera general: white face, red round the eyes, pheasant feathers
    opera(i) {
      const { a, b, c, l } = i; let s = '';
      if (!i.bare) { let ray = ''; for (let q = 0; q < 28; q++) { const t = q * PI / 14; ray += `M0 20L${f(cos(t - .056) * 640)} ${f(20 + sin(t - .056) * 640)}L${f(cos(t + .056) * 640)} ${f(20 + sin(t + .056) * 640)}Z`; } s += P(ray, b); }
      // feathers
      const fe = P('M84-176C120-330 214-420 292-378C250-372 184-300 122-150Z', c, l, 6) + L('M96-168C140-300 214-388 282-378M124-226l26 6M140-262l28 4M160-296l28 0M184-328l26-6M212-354l22-12M118-240l2-26M136-276l0-26M158-308l-2-24M184-336l-4-22', l, 3.4);
      s += sym(fe);
      // flags behind the shoulders
      s += sym(G('rotate(14 150 120)', R(208, -110, 9, 350, '#ffd92e', l, 4) + P('M217-100L330-52L217 6Z', a, l, 6) + L('M228-78L300-50L228-14', l, 3)) );
      // collar and breastplate
      s += P('M-250 400C-240 268-150 206-76 186H76C150 206 240 268 250 400Z', c, l, 7); let sc = ''; for (let y = 0; y < 5; y++) for (let x = -6; x < 7; x++) { const X = x * 38 + (y % 2) * 19, Y = 254 + y * 30; if (Math.abs(X) < 116 + y * 24) sc += `M${X - 19} ${Y}Q${X} ${Y + 34} ${X + 19} ${Y}`; } s += L(sc, l, 3) + P('M-104 190C-64 250 64 250 104 190L76 168H-76Z', a, l, 6) + L('M-84 202C-48 240 48 240 84 202', l, 3) + C(0, 296, 44, '#ffd92e', l, 6) + C(0, 296, 28, a, l, 4);
      // face
      s += P('M-112-96C-120 10-92 120-44 164C-18 186 18 186 44 164C92 120 120 10 112-96Z', '#fffaf0', l, 7);
      s += sym(P('M14-50C30-96 92-104 108-62C112 0 92 52 58 66C30 62 14 14 14-50Z', '#f0369a', 'none') + P('M24-46C40-72 82-76 100-56C92-26 48-18 24-46Z', '#fffaf0', l, 5) + C(62, -48, 13, l) + C(66, -53, 4, '#fff') + L('M16-46C36-80 88-84 116-66', l, 8) + P('M14-84C40-122 88-128 118-112C88-108 48-96 22-76Z', l));
      s += L('M-8 28C-12 44-4 50 0 50C4 50 12 44 8 28', l, 4) + P('M-36 100C-20 86-8 88 0 94C8 88 20 86 36 100C22 126-22 126-36 100Z', '#c01d0c', l, 4.5) + L('M-34 101C-12 106 12 106 34 101', l, 3) + P('M0-116C8-96 8-78 0-62C-8-78-8-96 0-116Z', '#c01d0c', l, 3);
      // helmet
      s += P('M-136-92C-150-196-88-262 0-268C88-262 150-196 136-92C92-138-92-138-136-92Z', a, l, 7) + P('M-136-92C-92-138 92-138 136-92L130-62C88-106-88-106-130-62Z', '#ffd92e', l, 6) + beads('M-116-84C-74-116 74-116 116-84', '#fffaf0', l, 7);
      s += ruyi(0, -178, .62, '#ffd92e', l, 6) + C(0, -196, 20, c, l, 5) + P('M-14-268L0-338L14-268Z', '#ffd92e', l, 5) + C(0, -346, 13, a, l, 5);
      s += sym([[52, -262, 18], [92, -236, 17], [122, -200, 16], [140, -158, 15]].map(([x, y, q]) => C(x, y, q, '#fffaf0', l, 5) + C(x, y, q * .42, a, l, 3)).join('') + C(140, -78, 22, c, l, 5) + L('M134-56C130 0 134 60 124 118M146-56C146 4 150 62 142 122', a, 7) + L('M140-56C138 2 142 60 133 120', l, 2.4) + C(133, 128, 9, '#ffd92e', l, 4));
      return s;
    },
    // Your own subject: a gate with an empty board
    gate(i) {
      const { a, b, c, k, l } = i; let s = ''; const n = 36; let ray = ''; for (let q = 0; q < n; q++) { const t = q * PI * 2 / n; ray += `M0-60L${f(cos(t - .044) * 620)} ${f(-60 + sin(t - .044) * 620)}L${f(cos(t + .044) * 620)} ${f(-60 + sin(t + .044) * 620)}Z`; } s += P(ray, b) + C(0, -60, 176, c, l, 6) + C(0, -60, 162, 'none', l, 2.6);
      s += R(-310, 270, 620, 140, c, l, 6); let pv = ''; for (let q = -6; q < 7; q++) pv += `M${q * 30} 272L${q * 72} 410`; s += L(pv + 'M-310 300H310M-310 344H310', l, 2.4);
      const post = (x, w, y) => R(x - w / 2, y, w, 280 - y, a, l, 5) + L(`M${x - w / 2 + 8} ${y + 8}V270M${x + w / 2 - 8} ${y + 8}V270`, l, 2.4) + P(`M${x - w} 292L${x - w * .72} 232H${x + w * .72}L${x + w} 292Z`, '#fffaf0', l, 5) + L(`M${x - w * .5} 280C${x - w * .4} 252 ${x + w * .4} 252 ${x + w * .5} 280`, l, 3);
      s += post(-236, 38, -40) + post(236, 38, -40) + post(-112, 42, -150) + post(112, 42, -150);
      s += band(-262, -34, 150, 44, i) + band(112, -34, 150, 44, i) + band(-134, -86, 268, 46, i);
      s += roof(-298, -44, 214, 62, i, .4) + roof(84, -44, 214, 62, i, .4) + R(-96, -186, 192, 92, '#fffaf0', l, 6) + R(-84, -174, 168, 68, 'none', l, 3) + roof(-172, -190, 344, 96, i, .46) + C(0, -300, 15, c, l, 4.5); return s;
    },
    // A python over the village roofs
    python(i) {
      const { a, b, c, k, l } = i; let s = C(92, 66, 84, c, l, 5) + C(92, 66, 72, 'none', l, 2.4), rn = ''; const r = rnd(8); for (let n = 0; n < 120; n++) { const x = -330 + r() * 700, y = -420 + r() * 760; rn += `M${f(x)} ${f(y)}l-12 ${f(34 + r() * 20)}`; }
      s += G('translate(-290 330) scale(.62)', hall(0, 0, 420, i)) + G('translate(30 330) scale(.62)', hall(0, 0, 420, i)); s += scales([[-340, 260], [-210, 150], [-40, 190], [120, 230], [236, 130], [206, -40], [60, -96], [-96, -40], [-190, -130], [-120, -250], [40, -262], [136, -222]], 92, a, l, { rows: 6, line: 5 }); s += scales([[-340, 260], [-210, 150], [-40, 190], [120, 230], [236, 130], [206, -40], [60, -96]], 0.1, a, l, { rows: 1, line: .1 });
      s += G('translate(130 -226) rotate(14) scale(1.5)', P('M-40-27C-4-54 74-46 104-8C112 8 104 18 86 20C52 40-4 46-40 28Z', a) + L('M-40-27C-4-54 74-46 104-8C112 8 104 18 86 20C52 40-4 46-40 28', l, 4) + P('M34-30C48-38 64-34 70-22C58-14 42-16 34-30Z', '#fffaf0', l, 3) + C(54, -26, 5.5, l) + L('M106 2C80 10 60 10 38 4M-4-30C10-12 10 14-4 34M-20-28C-8-10-8 12-20 32M82-18h.1M6-34C20-24 24-14 22 0', l, 3) + L('M106 4C126 2 132 14 150 6m-18 4c6 4 8 10 14 12', c, 4));
      return s + L(rn, l, 3); },
    // The dream: a lotus opening over the village elder's lamp
    lotus(i) {
      const { a, b, c, k, l } = i; let ray = ''; for (let q = 0; q < 44; q++) { const t = q * PI * 2 / 44; ray += `M${f(cos(t) * 196)} ${f(-90 + sin(t) * 196)}L${f(cos(t) * (q % 2 ? 268 : 312))} ${f(-90 + sin(t) * (q % 2 ? 268 : 312))}`; } let s = L(ray, l, 9) + L(ray, b, 3.4) + C(0, -90, 184, b, l, 6) + C(0, -90, 170, 'none', l, 2.6);
      const pet = (t, h, w, col) => G(`translate(0 40) rotate(${t})`, P(`M0 0C${-w}-${h * .3} ${-w * 1.05}-${h * .72} 0-${h}C${w * 1.05}-${h * .72} ${w}-${h * .3} 0 0Z`.replace(/ -(\d)/g, ' -$1'), col, l, 5) + L(`M0-16V-${h * .8}M-${w * .24}-30C-${w * .5}-${h * .4}-${w * .46}-${h * .6}-${w * .1}-${h * .84}M${w * .24}-30C${w * .5}-${h * .4} ${w * .46}-${h * .6} ${w * .1}-${h * .84}`, l, 2.8));
      for (const [t, h, w, m] of [[-78, 214, 44, 0], [78, 214, 44, 0], [-58, 240, 52, 1], [58, 240, 52, 1], [-32, 262, 58, 0], [32, 262, 58, 0], [0, 280, 62, 1], [-46, 170, 48, 0], [46, 170, 48, 0], [-20, 186, 52, 1], [20, 186, 52, 1]]) s += pet(t, h, w, m ? a : '#fffaf0');
      s += P('M-150 40C-90 84 90 84 150 40C130 104 60 118 0 118S-130 104-150 40Z', c, l, 5) + L('M-120 62C-60 92 60 92 120 62M-96 84C-50 104 50 104 96 84', l, 2.8); if (i.bare) return s; s += ruyi(-196, 196, 1.15, a, l, 4) + ruyi(196, 196, 1.15, a, l, 4) + ruyi(0, 236, 1.5, c, l, 4) + ruyi(-240, 300, 1.4, '#fffaf0', l, 4) + ruyi(240, 300, 1.4, '#fffaf0', l, 4) + ruyi(0, 372, 1.7, a, l, 4) + ruyi(-250, 420, 1.4, c, l, 4) + ruyi(250, 420, 1.4, c, l, 4); return s;
    },
    // Three nights: the dragon goes home to the sea under three moons
    sea(i) {
      const { a, b, c, k, l } = i; let s = [[-176, -278, 50], [0, -312, 60], [176, -278, 50]].map(q => C(q[0], q[1], q[2], b, l, 5) + C(q[0], q[1], q[2] - 9, 'none', l, 2.4)).join('') + curlcloud(-60, -230, 1.1, l, 3.2) + curlcloud(130, -190, .9, l, 3.2);
      const pts = [[330, 210], [220, 120], [120, 190], [10, 250], [-120, 200], [-210, 80], [-150, -50], [-10, -70], [70, -10]]; let st = '', dt = ''; const sp = spline(pts, 5), r = rnd(5); sp.forEach((q, n) => { if (n < 4 || n > sp.length - 5 || n % 3) return; const t = Math.atan2(sp[n + 2][1] - sp[n - 2][1], sp[n + 2][0] - sp[n - 2][0]); for (const d of [-1, 1]) { const e = 62 + r() * 24, x = q[0] - sin(t) * e * d, y = q[1] + cos(t) * e * d; st += `M${f(q[0])} ${f(q[1])}L${f(x)} ${f(y)}`; if (n % 6 === 0) dt += C(x, y, 7, b, l, 3); } }); s += L(st, l, 3) + dt + scales(pts, 74, a, l, { rows: 5, line: 5 });
      s += G('translate(96 -14) scale(.44) rotate(8)', ART.dragon({ ...i })); s += sea(232, 420, 640, 58, c, l, 3.6);
      return s; }
  };
  // Hip roof with tile lines, bracket band and lattice doors, laid out from its left edge and ground line
  function roof(x, y, w, h, i, rd = .56) { const { a, b, c, l } = i, m = x + w / 2, r = w * rd / 2; let s = P(`M${x - 8} ${y}C${x + 26} ${y - 8} ${m - r - 26} ${y - h * .42} ${m - r} ${y - h}H${m + r}C${m + r + 26} ${y - h * .42} ${x + w - 26} ${y - 8} ${x + w + 8} ${y}L${x + w - 8} ${y + 16}H${x + 8}Z`, a, l, 5), t = ''; const n = Math.round(w / 15); for (let q = 1; q < n; q++) { const u = q / n, tx = m - r + 2 * r * u, bx = x + w * u; t += `M${f(tx)} ${f(y - h)}C${f(tx + (bx - tx) * .34)} ${f(y - h * .45)} ${f(bx - (bx - tx) * .3)} ${f(y - h * .12)} ${f(bx)} ${f(y)}`; } s += L(t, l, 2.6) + L(`M${x + 6} ${y + 2}H${x + w - 6}`, l, 3) + L(`M${x + 14} ${y + 9}H${x + w - 14}`, l, 8, 'stroke-dasharray="0.1 14"') + R(m - r - 8, y - h - 13, 2 * r + 16, 14, a, l, 5); for (const d of [-1, 1]) s += G(`translate(${m + d * (r + 4)} ${y - h - 10}) scale(${d} 1)`, P('M-10 2C-8-22 6-34 22-32C14-24 20-12 12 2Z', a, l, 4)); return s; }
  function band(x, y, w, h, i) { const { b, c, l } = i; let s = R(x, y, w, h, b, l, 4.5), d = ''; for (let q = x + 18; q < x + w - 6; q += 26) d += `M${q} ${y + h - 6}V${y + h * .5}M${q - 9} ${y + h * .5}H${q + 9}M${q - 9} ${y + h * .5}V${y + h * .24}M${q + 9} ${y + h * .5}V${y + h * .24}M${q} ${y + h * .5}V${y + 6}`; return s + L(d, l, 3.4); }
  function hall(x, y, w, i) {
    const { a, b, c, l } = i, bx = x + w * .11, bw = w * .78, H = w * .3; let s = R(x + w * .03, y - 26, w * .94, 28, '#fffaf0', l, 5) + L(`M${x + w * .03} ${y - 13}H${x + w * .97}`, l, 2.6) + R(bx, y - 26 - H, bw, H, '#fffaf0', l, 5); const n = 5, bay = bw / n;
    for (let q = 0; q < n; q++) { const X = bx + q * bay + 12, W = bay - 24, Y = y - 26 - H + 12, hh = H - 12; s += R(X, Y, W, hh, q === 2 ? c : b, l, 4); let t = ''; for (let e = 1; e < 6; e++) t += `M${f(X + W * e / 6)} ${f(Y)}V${f(Y + hh * .62)}`; for (let e = 1; e < 6; e++) t += `M${f(X)} ${f(Y + hh * .62 * e / 5)}H${f(X + W)}`; s += L(t + `M${f(X + W / 2)} ${f(Y)}V${f(Y + hh)}`, l, 2.6); }
    for (let q = 0; q <= n; q++) s += R(bx + q * bay - 9, y - 26 - H, 18, H, c, l, 4); const y2 = y - 26 - H; s += band(x + w * .07, y2 - w * .075, w * .86, w * .075, i) + roof(x - w * .02, y2 - w * .075 - 12, w * 1.04, w * .13, i, .76) + R(x + w * .22, y2 - w * .3, w * .56, w * .085, '#fffaf0', l, 5) + band(x + w * .18, y2 - w * .345, w * .64, w * .055, i) + roof(x + w * .06, y2 - w * .36, w * .88, w * .17, i, .52); return s;
  }

  /* ---------- lettering ---------- */
  const FONT = { potta: 'Potta One', reggae: 'Reggae One', lubri: 'WDXL Lubrifont TC', boku: 'Yuji Boku', kaisei: 'Kaisei Tokumin', amar: 'Amarante', fede: 'Federo', fell: 'IM Fell Double Pica SC' };
  // Real letter widths, so a ticket printed live sets as evenly as a baked one
  const ADV = {"lubri":{"A":531,"B":495,"C":496,"D":496,"E":485,"F":470,"G":496,"H":496,"I":272,"J":433,"K":486,"L":485,"M":617,"N":505,"O":496,"P":486,"Q":494,"R":485,"S":496,"T":400,"U":496,"V":471,"W":577,"X":514,"Y":453,"Z":497,"0":508,"1":264,"2":508,"3":498,"4":499,"5":508,"6":508,"7":385,"8":509,"9":508,"&":489,"'":130,".":181,"-":325," ":180},"amar":{"A":567,"B":563,"C":501,"D":583,"E":481,"F":467,"G":555,"H":609,"I":325,"J":427,"K":562,"L":445,"M":727,"N":618,"O":644,"P":520,"Q":644,"R":576,"S":503,"T":524,"U":585,"V":551,"W":789,"X":499,"Y":422,"Z":456,"0":591,"1":356,"2":500,"3":501,"4":553,"5":492,"6":530,"7":479,"8":587,"9":527,"&":703,"'":284,".":333,"-":478," ":330},"fede":{"A":648,"B":644,"C":752,"D":767,"E":591,"F":583,"G":786,"H":729,"I":291,"J":355,"K":609,"L":520,"M":854,"N":725,"O":850,"P":638,"Q":850,"R":652,"S":500,"T":507,"U":731,"V":655,"W":880,"X":611,"Y":540,"Z":571,"0":611,"1":314,"2":493,"3":506,"4":551,"5":521,"6":550,"7":462,"8":558,"9":549,"&":606,"'":208,".":215,"-":374," ":234},"fell":{"A":635,"B":655,"C":732,"D":814,"E":720,"F":627,"G":840,"H":819,"I":404,"J":408,"K":699,"L":725,"M":967,"N":896,"O":814,"P":585,"Q":843,"R":716,"S":556,"T":743,"U":838,"V":704,"W":1018,"X":774,"Y":687,"Z":750,"0":513,"1":357,"2":507,"3":384,"4":539,"5":439,"6":504,"7":459,"8":469,"9":512,"&":836,"'":253,".":194,"-":423," ":210}};
  const wide = (ch, font) => /[\u2E80-\uFFEF]/.test(ch) ? (font === 'lubri' ? 765 : 1000) : (ADV[font] || {})[ch] || 600;
  function measure(t, font, sp) { const G0 = (RI.glyphs || {})[font] || {}; return [...t].reduce((n, ch) => n + (G0[ch] ? G0[ch][0] : wide(ch, font)) + sp, -sp); }
  // Set text to fit a width; sx stretches it wide like a clerical hand, v stacks it
  function set(t, x, y, o) {
    const { font = 'potta', size = 80, fill = '#000', sp = 0, sx = 1, max, v, anchor = 'm', out, outw = 0, shadow, lh = 1 } = o, G0 = (RI.glyphs || {})[font] || {}, ch = [...t]; let sq = 1, k = size / 1000; if (v) { let s = ''; ch.forEach((c, n) => { s += set(c, x, y + n * size * lh, { ...o, v: 0, max: 0 }); }); return s; }
    let W = measure(t, font, sp / k) * k * sx; if (max && W > max) { const q = max / W; k *= q; W = max; sq = q; } let cx = x - (anchor === 'm' ? W / 2 : anchor === 'e' ? W : 0), a = '', live = false; const x0 = cx; for (const c of ch) { const q = G0[c]; if (q) { a += `<path transform="translate(${f(cx)} ${f(y)}) scale(${(k * sx).toFixed(4)} ${k.toFixed(4)})" d="${q[1]}"/>`; cx += (q[0] + sp * sq / k) * k * sx; } else { a += `<text transform="translate(${f(cx)} ${f(y)}) scale(${sx} 1)" font-family="'${FONT[font]}','Noto Serif TC',serif" font-size="${f(k * 1000)}">${c.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`; cx += (wide(c, font) + sp * sq / k) * k * sx; } }
    return (shadow ? `<g fill="${shadow}" transform="translate(${o.dx || 4} ${o.dy || 5})"${out ? ` stroke="${shadow}" stroke-width="${outw / k}" stroke-linejoin="round"` : ''}>${a}</g>` : '') + (out ? `<g fill="${out}" stroke="${out}" stroke-width="${outw / k}" stroke-linejoin="round">${a}</g>` : '') + `<g fill="${fill}">${a}</g>`;
  }
  const notch = (x, y, w, h, n) => `M${x + n} ${y}H${x + w - n}A${n} ${n} 0 0 0 ${x + w} ${y + n}V${y + h - n}A${n} ${n} 0 0 0 ${x + w - n} ${y + h}H${x + n}A${n} ${n} 0 0 0 ${x} ${y + h - n}V${y + n}A${n} ${n} 0 0 0 ${x + n} ${y}Z`;
  const step = (x, y, w, h, n) => `M${x + n * 2} ${y}H${x + w - n * 2}V${y + n}H${x + w - n}V${y + n * 2}H${x + w}V${y + h - n * 2}H${x + w - n}V${y + h - n}H${x + w - n * 2}V${y + h}H${x + n * 2}V${y + h - n}H${x + n}V${y + h - n * 2}H${x}V${y + n * 2}H${x + n}V${y + n}H${x + n * 2}Z`;
  const fret = (x, y, w, h, c, k) => { let d = ''; for (let q = x + 4; q < x + w - h; q += h * 1.18) d += `M${f(q)} ${y + h - 4}V${y + 5}H${f(q + h * .84)}V${y + h - 5}H${f(q + h * .3)}V${y + h * .46}H${f(q + h * .56)}`; return R(x, y, w, h, c) + L(d, k, 3); };
  let uid = 0; const clip = (d, s) => { const id = 'c' + ++uid; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
  const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;

  const discs = (t, x, y, c, l) => [...t].map((q, n) => C(x, y + n * 58, 30, c, l, 5) + set(q, x, y + n * 58 + 16, { font: 'boku', size: 44, fill: l })).join('');

  /* ---------- five ticket layouts, 600 x 1230 ---------- */
  const W = 600, H = 1230;
  const LAYOUT = {
    // Picture to the edges, colour title band, strip
    band(t, i) { return R(0, 0, W, H, i.bg) + clip(rect(0, 0, W, 850), G('translate(300 440)', ART[t.art](i))) + (t.seal ? discs(t.seal, 60, 62, i.sealc || i.b, i.l) : '') + R(0, 850, W, 266, i.t1) + set(t.zh, 300, 978, { font: t.font || 'potta', size: 118, sx: 1.1, max: 540, fill: i.ti, sp: 6 }) + set(t.en, 300, 1072, { font: 'amar', size: 56, max: 520, fill: i.te, sp: 3 }) + R(0, 1116, W, 114, i.t2) + set(t.strip, 300, 1190, { font: 'lubri', size: 44, fill: i.ts, sp: 74 }); },
    // Framed panel with scooped corners
    frame(t, i) { return R(0, 0, W, H, i.t1) + P(notch(24, 24, 552, 844, 34), i.bg, i.l, 6) + clip(notch(27, 27, 546, 838, 33), G('translate(300 452)', ART[t.art](i))) + P(notch(24, 24, 552, 844, 34), 'none', i.te, 4) + (t.seal ? set(t.seal, 528, 100, { font: 'lubri', size: 44, fill: i.sealc || i.l, v: 1, lh: 1.04 }) : '') + set(t.zh, 300, 1004, { font: t.font || 'reggae', size: 124, sx: 1.08, max: 540, fill: i.ti, sp: 8, shadow: i.sh, dx: 4, dy: 4 }) + set(t.en, 300, 1090, { font: 'fede', size: 54, max: 520, fill: i.te, sp: 4 }) + R(0, 1130, W, 100, i.t2) + set(t.strip, 300, 1196, { font: 'lubri', size: 42, fill: i.ts, sp: 74 }); },
    // Double border, name board top, plaque below
    plaque(t, i) { return R(0, 0, W, H, i.t2) + R(20, 20, 560, 100, i.t1, i.l, 5) + set(t.en, 300, 88, { font: 'fell', size: 62, max: 520, fill: i.te, sp: 2 }) + P(notch(20, 142, 560, 938, 30), i.t3, i.l, 5) + clip(rect(38, 172, 524, 690), R(0, 0, W, H, i.bg) + G('translate(300 516) scale(.9)', ART[t.art](i))) + R(38, 172, 524, 690, 'none', i.l, 5) + (t.seal ? set(t.seal, 510, 240, { font: 'boku', size: 50, fill: i.sealc || i.l, v: 1, lh: 1.08 }) : '') + P(step(52, 884, 496, 172, 13), '#fff6e0', i.l, 5) + set(t.zh, 300, 1010, { font: t.font || 'potta', size: 120, max: 440, fill: i.ti, out: i.tout, outw: 14, sp: 10 }) + R(20, 1102, 560, 108, i.t1, i.l, 5) + set(t.strip, 300, 1172, { font: 'lubri', size: 44, fill: i.ts, sp: 74 }); },
    // Title in Latin at the top, square characters below
    deco(t, i) { return R(0, 0, W, H, i.bg) + clip(rect(0, 118, W, 718), G('translate(300 540) scale(.96)', ART[t.art](i))) + set(t.en, 300, 100, { font: 'amar', size: 98, max: 550, fill: i.te, sp: 3 }) + (t.seal ? set([...t.seal][0], 44, 152, { font: 'lubri', size: 40, fill: i.te }) + set([...t.seal].slice(1).join(''), 556, 152, { font: 'lubri', size: 40, fill: i.te, anchor: 'e' }) : '') + R(0, 836, W, 272, i.t1) + set(t.zh, 300, 1032, { font: 'lubri', size: 190, sx: 1.12, max: 520, fill: i.ti, sp: 14, shadow: i.sh, dx: 5, dy: 5 }) + R(0, 1108, W, 122, i.t2) + set(t.strip, 300, 1188, { font: 'lubri', size: 46, fill: i.ts, sp: 90 }); },
    // One ink on one paper, title in a roof-shaped board
    mono(t, i) { return R(0, 0, W, H, i.t1) + clip(rect(18, 18, 564, 800), R(0, 0, W, H, i.bg) + G('translate(300 424)', ART[t.art](i))) + P('M34 934C92 924 120 894 132 860H468C480 894 508 924 566 934L548 966C520 962 504 960 492 960V1046H108V960C96 960 80 962 52 966Z', i.bg) + set(t.zh, 300, 1022, { font: 'lubri', size: 146, sx: 1.05, max: 340, fill: i.t1, sp: 8 }) + set(t.en, 300, 1112, { font: 'fell', size: 60, max: 500, fill: i.bg, sp: 5 }) + set(t.strip, 300, 1186, { font: 'lubri', size: 40, fill: i.bg, sp: 80 }) + (t.seal ? discs(t.seal, 528, 72, i.bg, i.l) : ''); }
  };
  // Inks: bg paper of the picture, a b c its flat colours, l key line, t1 t2 t3 bands, ti te ts lettering
  const INK = {
    taihang: { bg: '#e8230f', a: '#ff7a1c', b: '#ffd92e', c: '#0b7f63', l: '#3a0d12', t1: '#ffcf1f', ti: '#3a0d12', te: '#0b6d57', t2: '#5b8bd9', ts: '#fff6e0', sealc: '#ffd92e' },
    whitesnake: { bg: '#17a08c', a: '#f25aa8', b: '#e9ea1c', c: '#e1321f', l: '#3b1030', t1: '#b9b414', ti: '#3b1030', te: '#5a1147', t2: '#5a1147', ts: '#f3c7dc', sh: '#e9ea5a', sealc: '#fffaf0' },
    sushi: { bg: '#f1ead6', a: '#f1ead6', b: '#f1ead6', c: '#f1ead6', l: '#1b2f8f', t1: '#1b2f8f' },
    monkey: { bg: '#f7a8c9', a: '#e8641b', b: '#ffe14a', c: '#1a9c78', l: '#3a1026', t1: '#1b35b5', ti: '#ffe14a', te: '#ffffff', t2: '#e8230f', ts: '#fff6e0', sh: '#3a1026' },
    fox: { bg: '#8d62d9', a: '#ff7420', b: '#ffd9e6', c: '#0f7a57', l: '#26103f', t1: '#0d5a50', ti: '#ffc9dc', te: '#ffe04a', t2: '#ff7420', ts: '#26103f', sh: '#26103f' },
    redchamber: { bg: '#8e1230', a: '#8fc9bd', b: '#ffd0e2', c: '#e8230f', l: '#2b0716', t1: '#ffd0e2', ti: '#c01d0c', te: '#2b0716', t2: '#c01d0c', ts: '#fff6e0', sh: '#fffaf0', sealc: '#ffd0e2' },
    opera: { bg: '#ffcf1f', a: '#e8230f', b: '#ffe36b', c: '#12867a', l: '#2a0d1c', t1: '#1b35b5', ti: '#ffcf1f', te: '#fff6e0', t2: '#e8230f', ts: '#fff6e0', sh: '#2a0d1c', sealc: '#fff6e0' },
    own: { bg: '#8fc7f2', a: '#16825a', b: '#ffffff', c: '#ff8a1f', l: '#4a1018', t1: '#12b25b', t2: '#fff6e0', t3: '#f2501a', ti: '#4a1018', tout: '#ffcf4a', te: '#fff3c4', ts: '#fff6e0' },
    ep1: { bg: '#0f5d63', r: '#ff5b2b', a: '#b6d40f', b: '#f7c6d6', c: '#ff5b2b', l: '#0b2230', t1: '#7a5cf0', ti: '#f3f0ff', te: '#0b2230', t2: '#0f3f4a', ts: '#b6d40f', sealc: '#f7c6d6' },
    ep2: { bg: '#f0369a', r: '#e8230f', a: '#9ad8c8', b: '#ffe92e', c: '#1b8a4a', l: '#4a1034', t1: '#1b9a3c', ti: '#fff6b8', te: '#ffe92e', t2: '#1a2a80', ts: '#ffd3ea', sh: '#4a1034' },
    ep3: { bg: '#1577ea', r: '#ff5a1c', a: '#ff5a1c', b: '#ffe14a', c: '#a9dcf5', l: '#0d1f4f', t1: '#0f5a66', ti: '#ff8a2b', te: '#0d1f4f', t2: '#ff6a1c', ts: '#fff6e0', sh: '#0a3540' }
  };
  const INK2 = {
    taihang: { bg: '#f7c6d6', a: '#0f7a57', b: '#ffd92e', c: '#e8230f', l: '#123b46', t1: '#0f5d63', ti: '#ffd92e', te: '#f7c6d6', t2: '#e8230f', ts: '#fff6e0', sealc: '#ffd92e' },
    whitesnake: { r: '#e1321f', bg: '#e1321f', a: '#1a2a80', b: '#f3dd6b', c: '#0f7a57', l: '#2a0d1c', t1: '#8fc7f2', ti: '#2a0d1c', te: '#1a2a80', t2: '#1a2a80', ts: '#f3dd6b', sh: '#fff6e0', sealc: '#fffaf0' },
    sushi: { bg: '#f3dd6b', a: '#f3dd6b', b: '#f3dd6b', c: '#f3dd6b', l: '#7a1430', t1: '#7a1430' },
    monkey: { bg: '#17a08c', a: '#f2a01c', b: '#fff0d2', c: '#e8432c', l: '#10233c', t1: '#7a1430', ti: '#ffe14a', te: '#fff6e0', t2: '#10233c', ts: '#fff6e0', sh: '#10233c' },
    fox: { bg: '#f3dd6b', a: '#e1321f', b: '#17a08c', c: '#7a1430', l: '#2a0d1c', t1: '#7a1430', ti: '#f3dd6b', te: '#7a1430', t2: '#17a08c', ts: '#fff6e0', sh: '#2a0d1c' },
    redchamber: { bg: '#0f5d63', a: '#8fc7f2', b: '#fff6e0', c: '#f25aa8', l: '#0b2230', t1: '#fff6e0', ti: '#0f5d63', te: '#c01d0c', t2: '#f25aa8', ts: '#0b2230', sh: '#f7c6d6', sealc: '#fff6e0' },
    opera: { bg: '#f25aa8', a: '#1b35b5', b: '#f7a8c9', c: '#e8230f', l: '#1a0d3a', t1: '#ffe14a', ti: '#1b35b5', te: '#1a0d3a', t2: '#1b35b5', ts: '#ffe14a', sh: '#fffaf0', sealc: '#fff6e0' },
    own: { bg: '#f7c6d6', a: '#1a2a80', b: '#fff6e0', c: '#f3dd6b', l: '#16123a', t1: '#e1321f', t2: '#8fc7f2', t3: '#16825a', ti: '#1a2a80', tout: '#f7c6d6', te: '#fff6e0', ts: '#fff6e0' }
  };
  const TICKETS = {
    taihang: { zh: '大坑火龍', en: 'TAI HANG FIRE DRAGON', seal: '香港', art: 'dragon', layout: 'band', strip: '故事券' },
    whitesnake: { zh: '白蛇傳', en: 'THE WHITE SNAKE', seal: '杭州', art: 'snake', layout: 'frame', strip: '故事券' },
    sushi: { zh: '夜遊', en: 'A NIGHT WALK', seal: '黃州', art: 'night', layout: 'mono', strip: '故事券' },
    monkey: { zh: '齊天大聖', en: 'THE MONKEY KING', seal: '花果', art: 'monkey', layout: 'band', strip: '故事券' },
    fox: { zh: '九尾狐', en: 'NINE TAILS', seal: '青丘', art: 'fox', layout: 'deco', strip: '故事券' },
    redchamber: { zh: '紅樓夢', en: 'THE RED CHAMBER', seal: '石頭', art: 'stone', layout: 'frame', strip: '故事券' },
    opera: { zh: '粵劇', en: 'CANTONESE OPERA', seal: '戲棚', art: 'opera', layout: 'band', font: 'lubri', strip: '故事券' },
    own: { zh: '自選', en: 'YOUR OWN STORY', seal: '', art: 'gate', layout: 'plaque', strip: '空白券' },
    ep1: { zh: '蛇', en: 'THE SNAKE', seal: '大坑', art: 'python', layout: 'band', strip: '第一集' },
    ep2: { zh: '夢', en: 'THE DREAM', seal: '大坑', art: 'lotus', layout: 'frame', strip: '第二集' },
    ep3: { zh: '三夜', en: 'THREE NIGHTS', seal: '大坑', art: 'sea', layout: 'deco', strip: '第三集' }
  };
  const inner = (t, i) => LAYOUT[t.layout](t, i);
  const ticket = (id, over = {}) => { const t = { ...(TICKETS[id] || TICKETS.own), ...over }, i = { ...((over.second ? INK2 : INK)[over.ink || id] || INK.own), ...(over.inks || {}) }; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ticket: ${t.en.toLowerCase()}">${inner(t, i)}</svg>`; };
  RI.print = { ticket, ART, INK, INK2, TICKETS, LAYOUT: Object.keys(LAYOUT), set, W, H, FONT, parts: { P, L, C, R, G, sym, scales, sea, ruyi, curlcloud, hall, roof, band, flower, lock, beads, notch, step, fret, spline } };
})(typeof globalThis !== 'undefined' ? globalThis : window);
