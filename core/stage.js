/* Red Inkstone · stage.js
   guofeng_draw — a paper-puppet stage. A story never describes a character twice:
   it casts a puppet once and every shot reuses that same drawing, so a face, robe
   or hairstyle cannot drift between scenes. Works in a browser and in Node. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  const rnd = s => () => ((s = (s + 0x6d2b79f5) | 0), (s = Math.imul(s ^ (s >>> 15), 1 | s)), (s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
  const f = n => +n.toFixed(1);
  let KEY = '#241030'; // the key-line ink of the scene being printed
  const ns = x => /opacity/.test(x) ? ' stroke="none"' : '';
  const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${ns(x)} ${x}/>`;
  const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x.includes('stroke-linecap') ? '' : 'stroke-linecap="round" '}stroke-linejoin="round" ${x}/>`;
  const LO = (d, c, w) => L(d, KEY, w + 5.6) + L(d, c, w);
  const C = (x, y, r, fill, e = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${ns(e)} ${e}/>`;
  const R = (x, y, w, h, fill, e = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${ns(e)} ${e}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;

  // Light for each hour. Azurite and malachite come from blue-green landscape painting.
  // Each hour is one ticket's ink set: four or five flat colours and a key line
  const HOURS = {
    night: { sky: ['#1b35b5', '#1b35b5'], far: '#1577ea', mid: '#0f7a78', near: '#0d4a5c', wall: '#fff0d2', roof: '#e8431f', ground: '#13227a', glow: '#ffd92e', water: '#1577ea', moon: '#ffe14a', ink: '#0b1040', cloud: '#7fb6f5' },
    storm: { sky: ['#0f5d63', '#0f5d63'], far: '#17807f', mid: '#0c4a54', near: '#0b3a44', wall: '#f7c6d6', roof: '#7a5cf0', ground: '#0d4450', glow: '#ffe14a', water: '#17807f', moon: null, ink: '#08202b', cloud: '#4faea6' },
    dawn: { sky: ['#f2655a', '#fbb3a4'], far: '#c79be8', mid: '#8d62d9', near: '#4b2f8f', wall: '#fff6e0', roof: '#17636b', ground: '#f3dd6b', glow: '#ff8a1f', water: '#fbc9b8', moon: '#fff3b8', ink: '#3a1440', cloud: '#ffd9cc' },
    day: { sky: ['#8fc7f2', '#8fc7f2'], far: '#b8dc3a', mid: '#16825a', near: '#0d5a50', wall: '#fff6e0', roof: '#f2501a', ground: '#f3dd6b', glow: '#ffb92e', water: '#5ea9ea', moon: null, ink: '#123b46', cloud: '#ffffff' },
    dusk: { sky: ['#f0369a', '#f0369a'], far: '#a51d78', mid: '#6b1a5c', near: '#4a1034', wall: '#ffd0e2', roof: '#0f7a57', ground: '#b9b414', glow: '#ffe92e', water: '#c42a86', moon: '#ffe92e', ink: '#3b1030', cloud: '#ff9ccb' },
    neon: { sky: ['#2a1a7e', '#2a1a7e'], far: '#1577ea', mid: '#1577ea', near: '#0f7a57', wall: '#f25aa8', roof: '#ff7a1c', ground: '#3a2aa8', glow: '#ffe14a', water: '#1577ea', moon: '#ffe14a', ink: '#120a38', cloud: '#7d63e0' }
  };
  let uid = 0;

  /* ---------- landscape ---------- */
  function ridge(seed, base, amp, step = 80) {
    const r = rnd(seed); let d = `M-200 1000L-200 ${base}`; let px = -200, py = base;
    for (let x = -200 + step; x <= 1800 + step; x += step) {
      const y = base - amp * (0.25 + 0.75 * r()) * (0.6 + 0.4 * Math.sin(x / 210 + seed));
      d += `C${f(px + step * .45)} ${f(py)} ${f(x - step * .5)} ${f(y)} ${f(x)} ${f(y)}`; px = x; py = y;
    }
    return d + 'L1900 1000Z';
  }
  function clouds(h, seed) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < 4; i++) s += G(`translate(${f(120 + i * 420 + r() * 120)} ${f(110 + r() * 190)}) scale(${f(10 + r() * 5) / 10})`, L('M-190 0C-140-28-104 22-52 0S22-38 46-10S18 30 0 8S46-34 104-6S170 14 214-4M-140 26C-92 12-68 38-22 26S68 10 122 22', h.cloud, 5));
    return s;
  }
  function sky(h, o) {
    const id = 'k' + ++uid;
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h.sky[0]}"/><stop offset="1" stop-color="${h.sky[1]}"/></linearGradient></defs>` + R(-300, -300, 2200, 1400, `url(#${id})`);
    s += clouds(h, o.seed || 3); if (h.moon && o.moon !== 0) { const [x, y, r] = o.moon || [1180, 210, 92]; s += C(x, y, r, h.moon) + `<circle cx="${x}" cy="${y}" r="${r - 13}" fill="none" stroke-width="2.4"/>`; }
    return s;
  }
  // Scale-pattern water, the way a cloud-and-wave hem is drawn
  const water = (h, y) => { const id = 'w' + ++uid, c = (x, yy) => [30, 21, 12].map(r => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${h.water}" stroke="${h.ink}" stroke-width="2.4"/>`).join(''); return `<defs><pattern id="${id}" width="60" height="30" patternUnits="userSpaceOnUse">${c(0, 15) + c(60, 15) + c(30, 30) + c(0, 45) + c(60, 45)}</pattern></defs>` + R(-300, y, 2200, 900, `url(#${id})`); };
  const RG = (seed, base, amp, step, c, h) => { const d = ridge(seed, base, amp, step), o = d.replace(/L1900 1000Z$/, '').replace(/^M-200 1000L/, 'M'); return P(d, c) + [16, 34, 54].map(q => G(`translate(0 ${q})`, L(o, h.ink, 2, 'opacity=".55"'))).join(''); };
  // Grey-brick village house with a tiled gable
  function house(h, x, y, w, ht, o = {}) {
    const rf = w * .24; let s = R(x, y - ht, w, ht, h.wall);
    s += P(`M${x} ${y - ht}h${w}v14h${-w}z`, h.ink, 'opacity=".22"');
    s += P(`M${x - 22} ${y - ht + 6}Q${x + w * .22} ${y - ht - rf * .72} ${x + w * .3} ${y - ht - rf}H${x + w * .7}Q${x + w * .78} ${y - ht - rf * .72} ${x + w + 22} ${y - ht + 6}Z`, h.roof);
    let t = ''; for (let i = 1; i < 16; i++) { const a = i / 16; t += `M${f(x + w * (.3 + .4 * a))} ${f(y - ht - rf + 4)}L${f(x - 14 + (w + 28) * a)} ${f(y - ht + 2)}`; }
    s += L(t, h.ink, 2.4) + L(`M${x - 8} ${y - ht - 1}H${x + w + 8}`, h.ink, 6, 'stroke-dasharray="0.1 11"') + R(x + w * .27, y - ht - rf - 10, w * .46, 11, h.roof);
    if (o.door !== 0) { const dx = x + w * (o.door || .4), dw = Math.min(62, w * .24), dh = Math.min(118, ht * .66); s += R(dx - 5, y - dh - 7, dw + 10, dh + 7, h.roof) + R(dx, y - dh, dw, dh, o.lit === 0 ? h.near : h.glow) + L(`M${dx + dw / 2} ${y - dh}v${dh}`, h.ink, 3) + R(dx - 15, y - dh - 4, 9, dh * .72, '#c8203f') + R(dx + dw + 6, y - dh - 4, 9, dh * .72, '#c8203f'); }
    if (o.win !== 0) { const wx = x + w * (o.win || .74), ws = Math.min(38, w * .15); s += R(wx, y - ht * .7, ws, ws, o.lit === 0 ? h.near : h.glow) + L(`M${f(wx + ws / 3)} ${f(y - ht * .7)}v${f(ws)}M${f(wx + ws * 2 / 3)} ${f(y - ht * .7)}v${f(ws)}M${f(wx)} ${f(y - ht * .7 + ws / 2)}h${f(ws)}`, h.ink, 2.4); }
    return s;
  }
  const temple = (h, x, y, w) => RI.print.parts.hall(x, y, w, { a: h.roof, b: h.glow, c: '#e8230f', l: h.ink });
  const lantern = (x, y, s = 1, c = '#e0263f') => G(`translate(${x} ${y}) scale(${s})`, L('M0 -40V-22', KEY, 3) + `<ellipse cx="0" cy="0" rx="22" ry="20" fill="${c}"/><ellipse cx="0" cy="0" rx="9" ry="20" fill="#ffb92e" stroke-width="2"/>` + R(-10, -24, 20, 6, '#d9a441') + R(-10, 18, 20, 6, '#d9a441') + L('M-5 26v16M5 26v16M0 26v20', KEY, 2.4));
  function junk(h, x, y, s = 1) {
    return G(`translate(${x} ${y}) scale(${s})`, P('M-120 0Q-96 34-60 36H70Q108 32 132-14L96-4H-96Z', h.ink) + L('M-10 0V-190M62 -4V-140', h.ink, 6) +
      P('M-14 -20Q-92 -40-104 -60Q-70 -150-10 -192Q8 -110-14 -20Z', '#d8503a') + P('M58 -18Q100 -40 112 -64Q98 -110 62 -140Q52 -80 58 -18Z', '#b93a3a') +
      L('M-98 -66Q-50 -62-8 -58M-84 -98Q-40 -96-6 -94M-62 -134Q-34 -134-6 -132M60 -50Q86 -56 108 -66M60 -84Q84 -88 104 -92', KEY, 2.6) + C(-88, -8, 5, '#ffb547'));
  }
  function bamboo(h, x, y, n, seed) {
    const r = rnd(seed); let s = '', lf = '';
    for (let i = 0; i < n; i++) { const bx = x + i * 34 + r() * 16, t = y - 420 - r() * 180, lean = r() * 40 - 10; s += LO(`M${f(bx)} ${y}Q${f(bx + lean * .3)} ${f((y + t) / 2)} ${f(bx + lean)} ${f(t)}`, h.mid, 9); for (let k = 0; k < 7; k++) { const a = .3 + r() * .7, lx = bx + lean * a * a, ly = y + (t - y) * a, dir = r() > .5 ? 1 : -1; lf += `M${f(lx)} ${f(ly)}q${f(dir * 30)} ${f(4 + r() * 10)} ${f(dir * (56 + r() * 20))} ${f(30 + r() * 20)}q${f(-dir * 34)} ${f(-6)} ${f(-dir * 56)} ${f(-30)}z`; } }
    return s + P(lf, h.mid);
  }
  function pagoda(h, x, y, s = 1) {
    let o = ''; for (let i = 0; i < 6; i++) { const w = 118 - i * 13, yy = -i * 56; o += R(-w / 2, yy - 50, w, 52, h.wall) + R(-9, yy - 38, 18, 34, h.glow, 'opacity=".9"') + P(`M${-w / 2 - 24} ${yy - 44}Q0 ${yy - 60} ${w / 2 + 24} ${yy - 44}L${w / 2 - 4} ${yy - 62}H${-w / 2 + 4}Z`, h.roof); }
    return G(`translate(${x} ${y}) scale(${s})`, o + L('M0 -344V-400', '#d9a441', 6) + C(0, -372, 9, '#d9a441'));
  }
  const pine = (h, x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, L('M0 0Q16 -80-10 -150Q-30 -210 24 -270M-6 -130Q50 -150 90 -190M-16 -190Q-70 -200-96 -236', h.ink, 13) + [[24, -284, 78], [96, -204, 62], [-100, -246, 66], [20, -210, 44]].map(([a, b, w]) => P(`M${a - w} ${b + 12}Q${a - w * .6} ${b - 32} ${a} ${b - 34}T${a + w} ${b + 12}Q${a} ${b + 24} ${a - w} ${b + 12}Z`, h.mid) + L(`M${a - w * .7} ${b + 8}Q${a} ${b - 14} ${a + w * .7} ${b + 8}M${a - w * .4} ${b - 4}Q${a} ${b - 24} ${a + w * .4} ${b - 4}`, KEY, 2.4)).join(''));

  const SETS = {
    harbour: h => RG(7, 560, 250, 130, h.far, h) + RG(12, 590, 130, 90, h.mid, h) + water(h, 580) + junk(h, 1010, 650, .7) + junk(h, 1330, 622, .42) + P('M-200 1000V760Q120 700 420 752T900 800 1500 772T1900 800V1000Z', h.near) + house(h, 60, 770, 230, 128, { door: .3 }) + house(h, 300, 782, 190, 104, { door: .5, win: .12 }),
    village: h => RG(5, 520, 260, 140, h.far, h) + RG(9, 560, 150, 100, h.mid, h) + pine(h, 1420, 690, .95) + house(h, 40, 690, 300, 170) + house(h, 372, 676, 230, 134, { door: .55, win: .16 }) + house(h, 960, 684, 330, 184, { door: .32 }) + P('M-200 1000V672Q400 700 800 684T1900 680V1000Z', h.ground) + P('M560 1000Q640 800 730 690H838Q900 800 1060 1000Z', h.wall, 'opacity=".2"'),
    alley: h => RG(5, 470, 200, 140, h.far, h) + house(h, 610, 660, 260, 190, { door: .4, win: .7 }) + house(h, 860, 660, 220, 150, { door: .4, win: .74 }) + P('M-300 1000V120L330 330V700L-300 1000Z', h.mid) + P('M-300 60L352 320L330 346L-300 150Z', h.roof) + P('M1900 1000V90L1210 330V700L1900 1000Z', h.mid) + P('M1900 30L1186 320L1210 346L1900 130Z', h.roof) + P('M-20 560L60 540V812L-20 852Z M180 510L236 500V728L180 756Z M1330 516L1400 528V772L1330 742Z', h.glow, 'opacity=".85"') + P('M-300 1000L330 698H1210L1900 1000Z', h.ground) + L('M330 700L40 1000M560 698L460 1000M800 698V1000M1010 698L1120 1000M1210 700L1520 1000M200 770H1370M40 850H1540', h.ink, 2, 'opacity=".3"') + L('M120 340Q700 520 1430 330', h.ink, 3) + [[260, 420], [520, 466], [800, 474], [1080, 456], [1310, 406]].map(([x, y]) => lantern(x, y, .95)).join(''),
    temple: h => RG(15, 540, 260, 140, h.far, h) + RG(19, 580, 150, 100, h.mid, h) + pine(h, 240, 730, 1.15) + pine(h, 1400, 720, 1) + temple(h, 500, 720, 600) + P('M-200 1000V716H1900V1000Z', h.ground) + P('M640 716H960L1080 1000H520Z', h.wall, 'opacity=".2"') + lantern(470, 560, 1.1) + lantern(1130, 560, 1.1),
    interior: h => R(-300, -300, 2200, 1100, h.mid) + R(-300, 700, 2200, 500, h.near) + L('M-300 700H1900', h.ink, 5) + L('M-300 130H1900', h.ink, 26) + L('M200 -200V700M1400 -200V700', h.ink, 24) + R(610, 220, 300, 250, h.sky[1]) + C(800, 320, 46, h.moon || h.glow, 'opacity=".95"') + L('M610 220h300v250h-300zM710 220v250M810 220v250M610 303h300M610 386h300', h.ink, 9) + G('translate(1160 700)', R(-90, -120, 180, 14, h.roof) + R(-78, -108, 12, 108, h.roof) + R(66, -108, 12, 108, h.roof) + L('M0 -226v-34M42 -208l24 -24M-42 -208l-24 -24M60 -166h34M-60 -166h-34', KEY, 9) + L('M0 -226v-34M42 -208l24 -24M-42 -208l-24 -24M60 -166h34M-60 -166h-34', h.glow, 4) + P('M-20 -120H20L12 -140H-12Z', '#b98a3a') + P('M0 -196Q17 -166 0 -142Q-17 -166 0 -196Z', '#ffcf6b')),
    mountain: h => RG(3, 520, 420, 190, h.far, h) + RG(8, 620, 330, 160, h.mid, h) + RG(21, 760, 200, 130, h.near, h) + pine(h, 250, 800, 1.3) + P('M-200 1000V790Q300 730 700 796T1500 780T1900 800V1000Z', h.ground) + L('M980 330Q960 430 1000 520T970 700', '#fff', 11, 'opacity=".55"'),
    courtyard: h => RG(5, 480, 180, 150, h.far, h) + R(-300, 400, 2200, 300, h.wall) + L('M-300 400H1900', h.roof, 34) + C(800, 556, 128, h.mid) + C(800, 556, 128, 'none', `stroke="${h.roof}" stroke-width="15"`) + bamboo(h, 1190, 720, 7, 5) + bamboo(h, 90, 720, 5, 9) + R(-300, 700, 2200, 500, h.ground) + L('M-300 780H1900M-300 880H1900M100 700L-60 1000M420 700L340 1000M800 700V1000M1180 700L1260 1000M1500 700L1660 1000', h.ink, 2, 'opacity=".25"'),
    lake: h => RG(11, 540, 190, 170, h.far, h) + RG(16, 566, 100, 120, h.mid, h) + pagoda(h, 330, 560, .72) + water(h, 562) + P('M1080 566Q1200 500 1330 566L1312 566Q1200 522 1098 566Z', h.wall) + (h.afloat ? '' : P('M-200 1000V772Q200 742 560 786T1200 796T1900 772V1000Z', h.near) + L('M120 806q9 -26 4 -40M134 806q0 -20 10 -34M430 818q8 -24 3 -38M1010 822q9 -26 4 -40M1024 822q0 -20 10 -34M1430 816q8 -24 3 -38', h.ink, 5)) + L('M1390 -60Q1370 200 1420 330M1450 -60Q1440 140 1480 260M1330 -60Q1320 90 1340 210M1510 -60Q1530 160 1520 380', h.mid, 6),
    shed: h => { let s = R(-300, -300, 2200, 1100, h.near) + P('M-300 -300H1900V120Q800 40-300 120Z', h.mid); // a bamboo theatre: poles, a painted backdrop, a raised stage
      let bb = ''; for (let i = 0; i < 12; i++) { const x = -40 + i * 152; bb += `M${x} -200V760`; } for (const y of [40, 150, 260]) bb += `M-300 ${y}H1900`; for (let i = 0; i < 11; i++) { const x = -40 + i * 152; bb += i % 2 ? `M${x} 40L${x + 152} 260` : `M${x + 152} 40L${x} 260`; } s += L(bb, h.ink, 15) + L(bb, '#e0b04a', 9);
      s += R(330, 210, 940, 430, '#c01d0c') + R(352, 232, 896, 386, '#ffd0e2') + `<defs><clipPath id="sh${++uid}"><path d="M354 234H1246V640H354Z"/></clipPath></defs><g clip-path="url(#sh${uid})" stroke="none">${G('translate(800 640) scale(.62)', RI.print.parts.sea(-120, 0, 1440, 60, '#8fc7f2', h.ink, 4))}</g>` + C(800, 400, 104, '#ffd92e') + C(800, 400, 90, 'none') + RI.print.parts.ruyi(560, 380, .8, '#fff6e0', h.ink, 4) + RI.print.parts.ruyi(1050, 420, .8, '#fff6e0', h.ink, 4);
      s += P('M330 190H1270V250Q1190 320 1110 250Q1030 320 950 250Q880 320 800 250Q720 320 650 250Q570 320 490 250Q410 320 330 250Z', '#e8230f') + L('M330 262Q410 332 490 262Q570 332 650 262Q720 332 800 262Q880 332 950 262Q1030 332 1110 262Q1190 332 1270 262', '#ffd92e', 7) + P('M330 200Q420 420 350 640H270V200ZM1270 200Q1180 420 1250 640H1330V200Z', '#e8230f') + L('M300 230V630M326 250Q366 440 322 630M1300 230V630M1274 250Q1234 440 1278 630', h.ink, 3);
      s += R(170, 640, 1260, 62, '#b9682e') + R(170, 640, 1260, 16, '#f2b04a') + L('M170 700H1430', h.ink, 5) + L([...Array(8)].map((_, i) => `M${230 + i * 163} 702V770`).join(''), h.ink, 14) + L([...Array(8)].map((_, i) => `M${230 + i * 163} 702V770`).join(''), '#e0b04a', 8);
      return s + lantern(240, 150, 1.5) + lantern(1360, 150, 1.5) + P('M-300 1000V764Q800 730 1900 764V1000Z', h.ground); },
    modern: h => { let s = ''; const r = rnd(44), sg = ['#ff4d74', '#33d6c4', '#ffc25e', '#ff7a3c']; for (let i = 0; i < 9; i++) { const x = -80 + i * 200, w = 188, t = 90 + r() * 190; s += R(x, t, w, 640, i % 2 ? h.wall : h.mid) + L(`M${f(x)} ${f(t)}h${w}`, h.roof, 10); for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) { const on = r() > .5; s += R(x + 16 + b * 58, t + 34 + a * 78, 42, 46, on ? h.glow : h.near, on ? 'opacity=".85"' : ''); } s += R(x + 6, 604, w - 12, 126, h.near) + R(x + 18, 622, w - 36, 100, sg[i % 4], 'opacity=".5"') + R(x + 24, 566, w - 48, 32, sg[(i + 1) % 4]); } return s + R(-300, 724, 2200, 500, h.ground) + L('M-300 742H1900', h.ink, 6); }
  };

  /* ---------- the fire dragon: a grass rope, planted with incense ---------- */
  function spline(pts, step = 7) {
    const o = []; for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c, n = Math.max(2, Math.hypot(c[0] - b[0], c[1] - b[1]) / step | 0);
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
    } o.push(pts[pts.length - 1]); return o;
  }
  function dragon(o) {
    const { pts, w = 26, lit = 1, head = 1, men = 0, seed = 5, h = HOURS.night } = o, r = rnd(seed), sp = spline(pts, 6), ink = KEY, pr = RI.print; let s = '';
    if (men) for (let i = 12; i < sp.length - 8; i += Math.max(7, men)) { const [x, y] = sp[i], k = w / 26; s += LO(`M${f(x)} ${f(y)}v${f(70 * k)}`, '#ffd92e', 4 * k) + G(`translate(${f(x)} ${f(y + 152 * k)}) scale(${f(k * 100) / 100})`, `<g stroke-width="3.4">${P('M-15 0L-13 -46Q-19 -86 0 -90Q19 -86 13 -46L15 0H4L0 -34L-4 0Z', (i / 7 | 0) % 2 ? '#fff6e0' : h.far)}${LO('M-9 -78L-3 -110M9 -78L3 -110', '#f6d3b3', 6)}${C(0, -104, 12, '#f6d3b3')}${P('M-13 -106Q0 -126 13 -106Z', ink)}</g>`); }
    let st = '', dt = ['', '', '', '']; sp.forEach((q, i) => { if (i < 3 || i > sp.length - 5 || i % 2) return; const a = Math.atan2(sp[i + 2][1] - sp[i - 2][1], sp[i + 2][0] - sp[i - 2][0]); for (const d of [-1, 1]) { const e = w * (1.05 + r() * .55), x = q[0] - Math.sin(a) * e * d + (r() - .5) * 6, y = q[1] + Math.cos(a) * e * d; st += `M${f(q[0])} ${f(q[1])}L${f(x)} ${f(y)}`; if (lit) dt[(i / 2 + (d > 0 ? 1 : 0)) % 4] += `M${f(x)} ${f(y)}h.1`; } });
    s += L(st, ink, w * .11) + (lit ? dt.map((d, i) => L(d, ink, w * .4) + L(d, i % 2 ? '#ffd92e' : '#fff3b8', w * .23, `class="em e${i}"`)).join('') : L(st, '#8fb52a', w * .05));
    s += pr.parts.scales(pts, w * 1.35, lit ? '#ff5a1c' : '#8fb52a', ink, { rows: w > 30 ? 5 : 4, line: Math.max(2.6, w * .12) });
    if (head) { const [x, y] = sp[sp.length - 1], k = w / 26 * .36; s += G(`translate(${f(x)} ${f(y)}) scale(${(k * (o.face || 1)).toFixed(3)} ${Math.abs(k * (o.face || 1)).toFixed(3)})`, `<g stroke="none">${pr.ART.dragon(lit ? { a: '#ff7a1c', b: '#ffd92e', c: '#0f7a57', l: ink } : { a: '#8fb52a', b: '#ffe14a', c: '#0f7a57', l: ink, unlit: 1 })}</g>`); }
    return s;
  }

  /* ---------- puppets ---------- */
  const rad = a => a * Math.PI / 180;
  const limb = (x, y, a1, l1, a2, l2) => { const ex = x + Math.sin(rad(a1)) * l1, ey = y + Math.cos(rad(a1)) * l1; return [ex, ey, ex + Math.sin(rad(a2)) * l2, ey + Math.cos(rad(a2)) * l2]; };
  // arms: [front upper, front lower, back upper, back lower] in degrees, 0 = down, 90 = forward
  const POSES = {
    stand: { arm: [6, 16, -6, 6], leg: [3, -3] }, walk: { arm: [-24, 4, 28, 52], leg: [22, -20], lean: 4 }, run: { arm: [-46, 20, 52, 110], leg: [40, -34], lean: 12 },
    hold: { arm: [58, 96, 44, 92], leg: [4, -4] }, raise: { arm: [150, 172, 138, 168], leg: [10, -10] }, strike: { arm: [168, 214, 60, 120], leg: [26, -22], lean: 8 },
    point: { arm: [84, 90, -6, 10], leg: [6, -6] }, call: { arm: [112, 160, -14, 10], leg: [8, -8], lean: 4 }, think: { arm: [22, 150, 20, 84], leg: [3, -3] },
    bow: { arm: [66, 112, 58, 108], leg: [2, -2], lean: 26 }, kneel: { arm: [52, 88, 40, 80], leg: 'k', drop: 74 }, sit: { arm: [34, 74, 26, 70], leg: 's', drop: 62 }, drum: { arm: [98, 150, 66, 110], leg: [18, -14], lean: 6 }, lie: { arm: [8, 4, -4, 4], leg: [2, -2], lie: 1 }
  };
  function face(ch, mood) {
    const k = ch.ink || KEY, old = ch.age > 55, kid = ch.age < 14, ey = kid ? 3 : 0; let s = '';
    if (ch.mark === 'opera') s += P(`M-4 ${-4 + ey}Q2 -17 15 ${-9 + ey}Q18 0 13 8Q5 12-1 7Z M19 ${-9 + ey}Q27 -14 31 ${-5 + ey}Q31 7 25 9Q19 7 18.500 1Z`, '#f0369a', 'stroke="none" opacity=".8"') + P('M16 -26Q20 -20 17 -14Q13 -20 16 -26Z', '#e8230f', 'stroke="none"');
    else s += C(2, 11, 7.5, '#f0442e', `opacity="${ch.mark === 'blush' ? .75 : .42}"`) + C(24, 11, 5.6, '#f0442e', `opacity="${ch.mark === 'blush' ? .75 : .42}"`);
    const br = { calm: [0, 0], worry: [3, -4], joy: [-1, -1], shout: [-2, 2], shut: [0, 0], grim: [-3, 4] }[mood] || [0, 0];
    s += L(`M3 ${-8 + ey + br[0]}Q8 ${-12 + ey} 13 ${-9 + ey + br[1]}M20 ${-9 + ey + br[1]}Q24 ${-12 + ey} 27 ${-8 + ey + br[0]}`, old ? '#8d8792' : k, kid ? 2.1 : 2.6);
    if (mood === 'shut' || mood === 'joy') s += L(mood === 'joy' ? `M4 ${1 + ey}Q8.500 ${-4 + ey} 13 ${1 + ey}M20 ${1 + ey}Q23.500 ${-4 + ey} 27 ${1 + ey}` : `M4 ${-1 + ey}Q8.500 ${3 + ey} 13 ${-1 + ey}M20 ${-1 + ey}Q23.500 ${3 + ey} 27 ${-1 + ey}`, k, 2.2);
    else s += `<g stroke="none"><ellipse cx="9" cy="${ey}" rx="${kid ? 2.9 : 2.5}" ry="${kid ? 3.7 : 3}" fill="${k}"/><ellipse cx="23.500" cy="${ey}" rx="${kid ? 2.6 : 2.2}" ry="${kid ? 3.7 : 3}" fill="${k}"/>` + C(10.2, ey - 1.2, .9, '#fff') + C(24.4, ey - 1.2, .9, '#fff') + '</g>' + L(`M4.500 ${-3.200 + ey}Q9 ${-5.400 + ey} 13.500 ${-2.600 + ey}M20 ${-2.600 + ey}Q24 ${-5.400 + ey} 27.200 ${-3 + ey}`, k, 1.5);
    s += L('M18.500 5q2.600 3-.6 4', k, 1.7);
    s += mood === 'shout' ? P('M10 14Q16.500 11.500 22 14Q21 23 16 23T10 14Z', '#8e1c33') + P('M12 14.500Q16.500 13 20.500 14.500L20 16.500H12.500Z', '#fff', 'stroke="none"') : L({ joy: 'M10 14.500Q16 20.500 22 14', worry: 'M12.500 18Q16 15 20 17.500', grim: 'M12 16.500H20' }[mood] || 'M12 15.500Q16 18 20.500 15.200', '#b3283f', 2.3);
    if (ch.mark === 'freckles') s += [[-1, 8], [3, 11], [7, 8], [4, 6], [22, 8], [25, 11], [27, 7]].map(([x, y]) => C(x, y, 1.2, '#a5522e', 'stroke="none"')).join('');
    if (ch.mark === 'mole') s += C(23, 19, 1.9, k, 'stroke="none"');
    if (ch.mark === 'scar') s += L('M-2 -4L6 12M-1 3l5 -2M2 8l5 -2', '#b3445a', 1.8);
    if (old) s += L('M-1 4l-4 2M-1 7l-4 3M28.500 3l2 1', '#c4775c', 1.1);
    return s;
  }
  const HATS = {
    straw: () => P('M-54 -13Q-20 -36 5 -78Q32 -36 66 -13Q6 -31-54 -13Z', '#e9c45c') + L('M5 -76L-28 -22M5 -76L-6 -26M5 -76L18 -26M5 -76L40 -21', '#8a5a1b', 2),
    skullcap: () => P('M-24 -13Q-22 -47 6 -48Q33 -47 34 -13Q6 -25-24 -13Z', '#241d3a') + L('M-23 -15Q6 -27 33 -15', '#e9c45c', 4) + C(6, -51, 6, '#e8230f'),
    crown: () => P('M-19 -26L-25 -56L-7 -43L6 -68L19 -43L36 -56L31 -25Q6 -36-19 -26Z', '#ffd92e') + C(6, -42, 4.5, '#e8230f') + C(-13, -37, 3, '#1b8a4a') + C(25, -37, 3, '#1b8a4a'),
    headband: ch => L('M-24 -13Q6 -28 33 -15', ch.trim || '#e8230f', 8) + L('M-24 -12q-13 5-20 18M-24 -11q-7 8-9 23', ch.trim || '#e8230f', 5),
    flowers: () => [[-15, -31, '#f25aa8'], [2, -39, '#ffd92e'], [19, -34, '#e8230f']].map(([x, y, c]) => [0, 1, 2, 3, 4].map(i => C(x + Math.cos(i * 1.257) * 6, y + Math.sin(i * 1.257) * 6, 5, c)).join('') + C(x, y, 3.4, '#fff6e0')).join(''),
    kerchief: ch => P('M-28 6Q-34 -40 6 -43Q36 -42 35 -11Q10 -25-14 -4Q-20 4-28 6Z', ch.trim || '#e8230f') + P('M-26 4l-22 6l8 10l16 -8z', ch.trim || '#e8230f') + [[-10, -26], [8, -33], [-19, -10], [24, -27]].map(([x, y]) => C(x, y, 2.6, '#fff6e0', 'stroke="none"')).join(''),
    tiger: () => P('M-22 -36L-26 -58L-6 -48Z M18 -47L36 -57L34 -34Z', '#ff8a1c') + P('M-30 14Q-38 -46 6 -50Q42 -46 38 -8Q8 -26-15 -2L-18 16Z', '#ff8a1c') + L('M0 -45v14M7 -47v15M14 -45v13M-24 -22l10 4M-28 -8l11 3', KEY, 3.4) + C(-9, -33, 3.6, '#fff6e0') + C(24, -33, 3.6, '#fff6e0'),
    general: ch => { const t = ch.trim || '#ffd92e', c = ch.cloth || '#e8230f'; return P('M-14 -52C-34 -92 -78 -112 -112 -96C-88 -96 -58 -74 -30 -40Z M24 -52C44 -92 88 -112 122 -96C98 -96 68 -74 40 -40Z', '#1b8a4a') + L('M-22 -50C-42 -82 -74 -100 -106 -97M32 -50C52 -82 84 -100 116 -97', KEY, 1.8) + P('M-25 -13Q-30 -56 6 -60Q42 -56 36 -13Q6 -28-25 -13Z', c) + P('M-26 -13Q6 -30 36 -13L35 -5Q6 -20-25 -5Z', t) + [[-22, -44], [-10, -58], [6, -64], [22, -58], [34, -44]].map(([x, y]) => C(x, y, 5.5, '#fffaf0')).join('') + C(6, -40, 6, t) + C(-27, -10, 6, t) + C(37, -10, 6, t) + L('M-27 -4v28M37 -4v28', c, 4); },
    beanie: ch => P('M-25 -9Q-27 -49 6 -50Q36 -49 34 -9Q6 -22-25 -9Z', ch.trim || '#1b8a4a') + LO('M-24 -10Q6 -24 34 -10', '#fff6e0', 8) + C(5, -53, 8, '#fff6e0')
  };
  const SPECS = { round: k => C(8.5, 1, 8.6, '#fff', 'fill-opacity=".28"') + C(24.5, 1, 7.6, '#fff', 'fill-opacity=".28"') + L('M-1 -1L-17 -4', k, 2), shades: k => P('M-1 -5H17L15 7Q8 11 1 6Z M18.500 -5H33L31 6Q25 10 20 6Z', '#191522') + L('M-1 -4L-17 -5M3 -2l5 6', '#191522', 2.6) };
  // Anything worn on the head goes over whatever hair is underneath
  function headOf(ch, mood) { const up = ch.style === 'monkey' ? -9 : ch.style === 'pig' ? -7 : 0; return baseHead(ch, mood) + (SPECS[ch.specs] ? SPECS[ch.specs](KEY) : '') + (HATS[ch.hat] ? G(`translate(0 ${up})`, HATS[ch.hat](ch)) : ''); }
  function baseHead(ch, mood) {
    const sk = ch.skin || '#f6d3b3', hr = ch.hair || '#1c1626', st = ch.style; let back = '', top = '';
    const cap = 'M-24 6Q-34 -30-4 -36Q26 -40 32 -12Q24 -22 10 -22Q-6 -20-10 -6Q-11 4-15 12Q-22 14-24 6Z';
    if (st === 'braids') { back = LO('M-18 14Q-34 40-26 66M22 20Q30 42 24 62', hr, 11) + L('M-26 62l-2 12M24 58l1 12', '#e0263f', 7); top = P('M-25 8Q-34 -30-2 -36Q28 -39 32 -8Q27 -15 22 -16Q16 -13 10 -15Q-2 -14-9 -5Q-11 5-15 13Q-22 15-25 8Z', hr) + L('M2 -36Q6 -26 9 -16', '#4a3b58', 1.6); }
    else if (st === 'queue') { back = L('M-20 0Q-40 34-32 80T-36 134', hr, 8) + L('M-36 132l-2 16', '#a51f3a', 4); top = P('M-24 8Q-34 -26-8 -34Q-4 -20-9 -6Q-11 5-15 12Q-22 14-24 8Z', hr) + P('M-8 -34Q24 -42 31 -14Q18 -24-9 -10Z', '#d9b79a', 'opacity=".55"'); }
    else if (st === 'elder') { back = LO('M-20 2Q-36 30-30 70', ch.hair || '#d8d2dd', 7); top = P('M-24 8Q-33 -24-9 -33Q-5 -20-9 -6Q-11 5-15 12Q-22 14-24 8Z', ch.hair || '#e4dfe8') + P('M-8 -33Q24 -41 31 -14Q18 -24-9 -10Z', '#e2bea1', 'opacity=".6"'); }
    else if (st === 'scholar') { top = P(cap, hr) + P('M-29 -12L-27 -62Q4 -70 34 -58L36 -14Q4 -26-29 -12Z', '#191522') + P('M-18 -16L-16 -50Q6 -56 26 -48L28 -18Q6 -26-18 -16Z', '#352d48') + L('M-26 -8q-16 14-20 38', '#191522', 6); }
    else if (st === 'lady') { back = P('M-20 -20Q-44 20-34 96Q-16 104-8 84Q-14 40-12 0Z', hr); top = P(cap, hr) + `<ellipse cx="-4" cy="-44" rx="19" ry="15" fill="${hr}"/><ellipse cx="-22" cy="-34" rx="12" ry="11" fill="${hr}"/>` + C(12, -42, 4.6, '#fff') + C(18, -36, 3.4, '#ffd36b') + L('M-26 -46L-44 -56M-44 -54v18', '#e9c45c', 3) + C(-44, -34, 3, '#e0263f'); }
    else if (st === 'monkey') { // our own Monkey King: a peach-shaped face in russet fur, and the gold band that has taken root
      const fur = '#d9661f', dk = '#8f3b14'; back = C(-20, -4, 13, fur) + C(-20, -4, 6.5, '#ffd9b0') + P('M-20 12Q-34 26-30 44Q-20 36-14 28Z', fur); const b0 = face(ch, mood);
      return back + P('M-21 -8Q-22 -44 8 -45Q38 -44 38 -10Q38 14 27 25Q18 34 9 33Q-9 31-16 18Q-22 8-21 -8Z', fur) + L('M-14 -28Q-10 -36-2 -39M30 -30Q26 -37 19 -40M-16 12q-6 2-9 7M-12 22q-5 4-6 9M33 12q4 3 5 8', dk, 2.2) + P('M8 -13Q16 -25 27 -19Q35 -12 31 4Q28 22 15 28Q0 24-4 6Q-6 -12 0 -18Q5 -20 8 -13Z', '#ffe0bd') + b0 + P('M-23 -20Q8 -34 39 -21L39 -13Q8 -26-22 -12Z', '#ffd92e') + C(8, -31, 6, '#ffd92e') + L('M3 -31q5 -7 10 0', KEY, 1.8);
    }
    else if (st === 'pig') { const pk = '#f2a7a0'; return P('M-22 -18Q-52 -14-46 16Q-28 14-16 -2Z', pk) + P('M-20 -8Q-20 -40 9 -41Q38 -40 38 -8Q38 18 24 28Q8 34-6 26Q-20 16-20 -8Z', pk) + face(ch, mood) + P('M8 5Q19 0 30 6Q33 15 28 20Q18 24 9 19Q5 12 8 5Z', '#e58780') + C(14.5, 12.5, 2.5, KEY, 'stroke="none"') + C(23.5, 12.8, 2.5, KEY, 'stroke="none"') + P('M-20 -20Q4 -44 38 -20Q30 -52 8 -52Q-16 -50-20 -20Z', '#1c1626') + P('M-6 -50Q8 -62 22 -50Z', '#1c1626'); }
    else if (st === 'monk') top = L('M-6 -30h.1M4 -32h.1M14 -30h.1', '#b98d6d', 3.4);
    else if (st === 'youth') top = P(cap, hr) + P('M-10 -40Q0 -58 14 -42L10 -34H-6Z', hr) + L('M-14 -36Q2 -44 18 -37', ch.trim || '#5a7fc4', 5);
    else if (st === 'bob') { back = P('M-27 -10Q-36 30-22 40L-6 30Z M26 0Q36 24 26 36L18 26Z', hr); top = P('M-27 12Q-38 -32-2 -38Q32 -42 34 -2Q30 -14 14 -15Q-4 -14-10 -5L-14 14Q-22 18-27 12Z', hr); }
    else if (st === 'topknot') { top = P(cap, hr) + P('M-4 -34Q-12 -58 6 -60Q24 -58 16 -34Z', hr) + LO('M-3 -36Q6 -41 15 -36', ch.trim || '#e9c45c', 5); }
    else if (st === 'twinbuns') { back = C(-19, -33, 14, hr) + C(33, -33, 13, hr); top = P(cap, hr) + L('M-26 -24q7 8 14 0M26 -24q6 7 12 0', ch.trim || '#e8230f', 5) + L('M-24 -22l-5 18M36 -22l4 18', ch.trim || '#e8230f', 3); }
    else if (st === 'ponytail') { back = LO('M-14 -26Q-50 -34-46 14Q-44 38-56 54', hr, 15) + L('M-20 -30l-8 10', ch.trim || '#e8230f', 7); top = P(cap, hr); }
    else if (st === 'loose') { back = P('M-24 -16Q-46 30-38 92Q-4 104 4 60L30 24Q48 62 34 94Q20 98 16 60Z', hr) + P('M-24 -16Q-40 30-36 86L-10 80L-8 0Z', hr); top = P('M-26 12Q-36 -34 4 -38Q34 -40 35 2Q30 -14 12 -20Q-4 -14-11 -2L-14 14Z', hr); }
    else if (st === 'crop') top = P('M-23 2Q-32 -30-6 -37L-2 -46L6 -38L15 -47L18 -38Q32 -34 32 -14Q20 -24 6 -22Q-8 -18-12 -4L-15 8Z', hr);
    else if (st === 'curls') { back = [[-22, 8], [-26, -8], [34, -4]].map(([x, y]) => C(x, y, 11, hr)).join(''); top = [[-18, -22], [-6, -34], [9, -38], [23, -32], [31, -20], [2, -24], [16, -24]].map(([x, y]) => C(x, y, 12, hr)).join('') + `<g stroke="none">${C(6, -28, 14, hr)}</g>`; }
    else if (st === 'bald') top = L('M2 -28q8 -3 14 1', '#fff', 3, 'opacity=".5"');
    else top = P(cap, hr);
    let beard = ''; if (ch.beard === 'tache') beard = L('M4 17Q10 10 16 13Q22 10 29 16', ch.hair || (ch.age > 55 ? '#e8e4ec' : hr), 4.4); else if (ch.beard) beard = P(ch.beard === 'long' ? 'M4 20Q16 13 29 19Q33 48 17 76Q2 50 4 20Z' : 'M7 20Q16 16 27 19Q26 34 17 40Q8 34 7 20Z', ch.hair || (ch.age > 55 ? '#e8e4ec' : hr)) + L('M8 14.500Q13 12 16 14Q20 12 26 14.500', ch.hair || (ch.age > 55 ? '#e8e4ec' : hr), 3.4);
    return back + P('M-17 -12Q-15 -32 8 -33Q30 -32 31.500 -8Q32 12 26 21Q20 30.500 13 30Q0 28-8 17Q-17 8-17 -12Z', sk) + P('M-17 -10Q-24 -12-23 -2Q-21 7-12 7Z', sk) + L('M-19 -4q3 2 3 6', KEY, 1.6) + (ch.beard ? '' : '') + face(ch, mood) + beard + top;
  }
  const HELD = {
    staff: () => LO('M-14 70L22 -168', '#e8230f', 10) + LO('M-14 70L-10 44M22 -168L18 -142', '#ffd92e', 12),
    peach: () => C(4, -14, 15, '#f7a8c9') + L('M4 -28Q0 -14 5 -1', KEY, 2) + P('M4 -28Q16 -40 26 -32Q18 -24 4 -28Z', '#16825a'),
    sickle: () => LO('M0 0V-34', '#f2a33a', 6) + LO('M0 -34Q34 -56 42 -18', '#d8dee6', 6), stick: () => LO('M-10 44L14 -120', '#f2a33a', 9), torch: () => LO('M0 30V-60', '#f2a33a', 8) + C(0, -84, 52, '#ff9a3c', 'opacity=".18"') + P('M0 -128Q30 -86 0 -58Q-30 -86 0 -128Z', '#ff7a2e') + P('M0 -104Q15 -80 0 -62Q-15 -80 0 -104Z', '#ffd86b'),
    lantern: () => LO('M-8 0L22 -10', '#f2a33a', 5) + G('translate(24 34)', lantern(0, 0, 1)), incense: () => L('M-4 8L-8 -52M0 8V-58M4 8L9 -52', '#c0392b', 2.6) + C(-8, -53, 3.4, '#ff9a3c') + C(0, -59, 3.4, '#ffd86b') + C(9, -53, 3.4, '#ff9a3c') + L('M0 -66q12 -22 0 -44t4 -46', '#fff', 3, 'opacity=".3"'),
    grass: () => G('rotate(14)', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => LO(`M0 26Q${-26 + i * 6} -30 ${-46 + i * 11} -${76 + (i % 3) * 14}`, ['#8fb52a', '#d3e34a', '#0f7a57'][i % 3], 6)).join('') + LO('M-9 4H9', '#ffd92e', 9)),
    umbrella: () => LO('M0 24V-170', '#f2a33a', 6) + P('M-128 -128Q-100 -204 0 -212Q100 -204 128 -128Q64 -146 0 -144Q-64 -146-128 -128Z', '#e8230f') + L('M0 -212Q-52 -190-64 -138M0 -212V-144M0 -212Q52 -190 64 -138M0 -212Q-90 -190-98 -134M0 -212Q90 -190 98 -134M0 -212Q-20 -180-32 -142M0 -212Q20 -180 32 -142', KEY, 2.4), bowl: () => P('M-20 -8H20Q16 12 0 12T-20 -8Z', '#e9eef6'), sticks: () => LO('M0 0L34 -34', '#e6c083', 7) + C(35, -35, 6, '#e0263f'), scroll: () => R(-8, -46, 46, 54, '#fbf3dc') + L('M-10 -46H40M-10 8H40', '#8a5a2b', 7) + L('M4 -34v30M14 -34v22M24 -34v28', '#3a2f3a', 2.5), pomelo: () => L('M0 40V-70', '#c89b52', 6) + C(0, -90, 58, '#ff9a3c', 'opacity=".2"') + C(0, -90, 24, '#c8b13a') + Array.from({ length: 22 }, (_, i) => { const a = i * .2856; return L(`M${f(Math.cos(a) * 24)} ${f(-90 + Math.sin(a) * 24)}L${f(Math.cos(a) * 42)} ${f(-90 + Math.sin(a) * 42)}`, '#b8591f', 2) + C(Math.cos(a) * 43, -90 + Math.sin(a) * 43, 3.2, '#ffb84a'); }).join('')
  };
  const PRINTS = {
    dots: (x, y, c) => C(x, y, 4.4, c, 'stroke="none"'), checks: (x, y, c) => R(x - 5, y - 5, 10, 10, c, 'stroke="none" transform="rotate(45 ' + x + ' ' + y + ')"'),
    stripes: (x, y, c) => L(`M${x - 9} ${y}H${x + 9}M${x - 9} ${y + 8}H${x + 9}`, c, 3.4), waves: (x, y, c) => L(`M${x - 11} ${y}q5 -8 11 0t11 0`, c, 3),
    flowers: (x, y, c) => `<g stroke="none">${[0, 1, 2, 3, 4].map(i => C(x + Math.cos(i * 1.257) * 4.6, y + Math.sin(i * 1.257) * 4.6, 3.7, c)).join('')}${C(x, y, 2.6, '#fff6e0')}</g>`,
    clouds: (x, y, c) => L(`M${x - 10} ${y + 3}q-3 -9 5 -8q2 -8 9 -3q9 -1 6 8q-5 5-9 1`, c, 2.8), stars: (x, y, c) => P(`M${x} ${y - 7}l2 5l5 .4l-4 3.400l1.400 5l-4.400 -2.800l-4.400 2.800l1.400 -5l-4 -3.400l5 -.4z`, c, 'stroke="none"')
  };
  const OVERS = {
    vest: (c, b) => P(`M-29 -230Q-22 -236-16 -234L-6 -178L-4 ${b}Q-24 ${b + 4}-42 ${b - 4}L-36 -168Z M22 -232L31 -228L40 -168L43 ${b - 4}Q30 ${b + 4} 20 ${b}L16 -178Z`, c), apron: (c, b, t) => P(`M-16 -204H24L30 -150Q38 -110 40 ${b + 26}Q4 ${b + 38}-34 ${b + 26}Q-30 -110-24 -150Z`, c) + L('M-15 -204L-8 -234M23 -204L16 -234M-26 -148H32', t, 5) + L(`M-10 -134h28v22h-28z`, KEY, 2.2),
    cape: (c, b, t) => LO('M-28 -230Q4 -214 32 -228', c, 12) + C(6, -219, 6, t), sash: (c) => LO('M-28 -224L38 -128', c, 13) + LO('M-36 -132Q2 -122 40 -134', c, 11) + LO('M30 -130q8 22 0 46M36 -130q14 20 10 40', c, 7),
    armour: (c, b, t) => P('M-26 -226Q4 -238 30 -224L38 -140Q4 -128-38 -140Z', c) + L('M-30 -204Q4 -194 34 -204M-33 -182Q4 -172 36 -182M-35 -160Q4 -150 37 -160M-16 -230V-136M4 -234V-134M22 -230V-137', t, 3) + C(4, -192, 11, t) + LO('M-38 -138Q2 -126 40 -139', '#5a2a10', 9)
  };
  const EXTRAS = {
    scarf: c => LO('M-22 -234Q4 -220 30 -232', c, 14) + LO('M-14 -226Q-26 -200-20 -170', c, 11), beads: () => [[-17, -224], [-13, -212], [-5, -202], [6, -198], [17, -203], [24, -214], [27, -226]].map(([x, y]) => C(x, y, 5, '#8f3b1c')).join('') + C(6, -188, 6, '#e8230f'),
    bag: c => L('M24 -228L-34 -128', '#5a2a10', 5) + P('M-56 -134h36q6 24-2 38h-32q-8 -14-2 -38z', c) + L('M-56 -120h38', KEY, 2.4), basket: () => L('M-24 -226Q-40 -190-34 -150', '#5a2a10', 5) + P('M-74 -212H-34L-40 -146H-68Z', '#c8913a') + L('M-72 -196H-36M-71 -180H-38M-69 -164H-39M-62 -212L-60 -146M-48 -212L-49 -146', KEY, 1.8) + L('M-66 -212q-6 -20-14 -24M-56 -212q0 -24-6 -32M-46 -212q6 -20 2 -32', '#1b8a4a', 6), pendant: () => L('M-14 -232Q4 -186 24 -230', '#e9c45c', 3) + C(5, -196, 9, '#1a9c78') + C(5, -196, 3, KEY, 'stroke="none"'), bow: c => P('M4 -226L-16 -238V-212Z M4 -226L25 -238V-212Z', c) + C(4, -226, 5, c)
  };
  const between = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' && v !== undefined ? Math.max(a, Math.min(b, +v)) : d;
  function puppet(ch, o = {}) {
    const tall = between(ch.tall, .8, 1.2, 1), wide = between(ch.wide, .8, 1.3, 1);
    const ps = POSES[o.pose] || POSES.stand, k = ch.age < 14 ? .74 : ch.age < 18 ? .9 : 1, cl = ch.cloth || '#2f5d8c', cd = ch.cloth2 || '#1f3f66', tr = ch.trim || '#e9c45c', sk = ch.skin || ({ monkey: '#d9661f', pig: '#f2a7a0' }[ch.style]) || '#f6d3b3', robe = ch.wear === 'robe', dress = ch.wear === 'dress', dr = ps.drop || 0;
    const sh = [2, -222], sleeve = robe || dress ? 38 : 25; let s = '';
    const arm = (a, b, back) => { const [ex, ey, hx, hy] = limb(sh[0] + (back ? 12 : -8), sh[1] + 8, a, 50, b, 46), c = back ? cd : cl; let w = LO(`M${f(sh[0] + (back ? 12 : -8))} ${f(sh[1] + 8)}L${f(ex)} ${f(ey)}`, c, 25); if (robe || dress) { const dx = hx - ex, dy = hy - ey, q = Math.hypot(dx, dy), nx = -dy / q, ny = dx / q; w = P(`M${f(ex + nx * 11)} ${f(ey + ny * 11)}L${f(hx + nx * 13)} ${f(hy + ny * 13)}L${f(hx - dx * .1)} ${f(hy + 52)}Q${f(ex)} ${f(ey + 46)} ${f(ex - nx * 11)} ${f(ey - ny * 11)}Z`, c) + LO(`M${f(sh[0] + (back ? 12 : -8))} ${f(sh[1] + 8)}L${f(ex)} ${f(ey)}`, c, 25) + L(`M${f(ex)} ${f(ey)}L${f(ex + dx * .3)} ${f(ey + dy * .3)}`, c, 20) + L(`M${f(hx + nx * 13)} ${f(hy + ny * 13)}L${f(hx - dx * .1)} ${f(hy + 52)}`, tr, 5); } else w = LO(`M${f(ex + (hx - ex) * .5)} ${f(ey + (hy - ey) * .5)}L${f(hx)} ${f(hy)}`, sk, 13) + LO(`M${f(sh[0] + (back ? 12 : -8))} ${f(sh[1] + 8)}L${f(ex)} ${f(ey)}L${f(ex + (hx - ex) * .62)} ${f(ey + (hy - ey) * .62)}`, c, sleeve); return [w, hx, hy]; };
    const [ab, bx, by] = arm(ps.arm[2], ps.arm[3], 1), [af, hx, hy] = arm(ps.arm[0], ps.arm[1], 0);
    const hand = (x, y) => C(x, y, 9.5, sk);
    let held = o.hold && HELD[o.hold] ? G(`translate(${f(hx)} ${f(hy)})`, HELD[o.hold]()) : '';
    // legs
    let legs = ''; const pant = ch.pant || '#27324f', shoe = ch.shoe || '#1a1524';
    if (!robe && !dress) {
      if (ps.leg === 'k') legs = LO('M12 -126L52 -100L48 -78', pant, 32) + LO('M-8 -126L-8 -88L-58 -80', pant, 32) + P('M36 -86h40v12h-40z M-86 -90h20v16h-20z', shoe);
      else if (ps.leg === 's') legs = LO('M10 -126L70 -122L70 -76', pant, 32) + LO('M-6 -126L52 -116L48 -74', pant, 32) + P('M56 -80h40v14h-40z', shoe);
      else { const [a, b] = ps.leg; const lg = (x, a, c) => { const kx = x + Math.sin(rad(a)) * 58, ky = -126 + Math.cos(rad(a)) * 58, fx = kx + Math.sin(rad(a - 6)) * 50, fy = -10; return LO(`M${f(fx)} ${fy - 10}V-7`, sk, 13) + LO(`M${x} -126L${f(kx)} ${f(ky)}L${f(fx)} ${fy - 14}`, c, 31) + P(`M${f(fx - 11)} -9q2 -7 12 -6l20 5q6 4 4 10h-36z`, shoe); }; legs = lg(12, b, ch.pant2 || '#1c2540') + lg(-8, a, pant); }
    }
    let body;
    if (robe) body = P(`M-26 -232Q4 -244 30 -230L38 -150Q50 -70 ${dr ? 66 : 54} ${-8 - dr}Q0 ${4 - dr}-56 ${-8 - dr}Q-44 -90-34 -150Z`, cl) + P(`M8 -236L-2 -150L-6 ${-4 - dr}L-56 ${-8 - dr}Q-44 -90-34 -150L-26 -232Z`, cd, 'opacity=".45"') + L(`M-6 -238L14 -206L0 -150V${-6 - dr}`, tr, 6) + L(`M-26 -120Q-34 -60-34 ${-16 - dr}M22 -120Q32 -60 34 ${-16 - dr}M-12 -196Q-14 -176-12 -158`, KEY, 2.2) + LO('M-35 -146Q2 -136 38 -148', tr, 11);
    else if (dress) body = P(`M-32 -148Q-60 -60-74 ${-6 - dr}Q0 ${8 - dr} 76 ${-6 - dr}Q56 -70 34 -150Z`, cl) + P(`M-12 -146Q-30 -60-34 ${-1 - dr}L-74 ${-6 - dr}Q-60 -60-32 -148Z M14 -146Q28 -60 34 ${-1 - dr}L10 ${1 - dr}Q8 -70 4 -146Z`, cd, 'opacity=".4"') + P('M-24 -230Q4 -242 28 -228L34 -146H-32Z', ch.top || cl) + L('M-8 -236L14 -206L2 -158M20 -234L12 -208', tr, 6) + L(`M-22 -130Q-38 -60-48 ${-14 - dr}M0 -130V${-10 - dr}M20 -130Q36 -60 50 ${-14 - dr}`, KEY, 2.2) + LO('M-33 -150Q2 -140 35 -152', '#e8230f', 13) + L('M-6 -146Q-12 -100 -4 -60M4 -146Q8 -96 16 -70', '#c8203f', 5);
    else body = P('M-27 -230Q4 -244 30 -228L38 -168L42 -106Q4 -96-40 -106L-34 -168Z', cl) + P('M-27 -230L-16 -234Q-22 -160-18 -100L-40 -106L-34 -168Z', cd, 'opacity=".5"') + L('M2 -238Q8 -218 26 -206L34 -166L38 -112', tr, 4) + [[14, -211], [29, -190], [34, -160]].map(([x, y]) => C(x, y, 3.4, tr)).join('') + L('M-38 -108Q4 -98 41 -108', KEY, 2.4, 'opacity=".0"') + L('M-22 -176Q-26 -140-24 -112M-8 -140V-108M20 -146Q24 -126 24 -110', KEY, 2.2) + (ch.patch ? R(-20, -150, 22, 20, ch.patch, 'opacity=".9"') : '');
    if (PRINTS[ch.print]) { const pts = robe ? [[-20, -205], [18, -186], [-22, -168], [20, -118], [-22, -112], [26, -76], [-6, -88], [-32, -62], [30, -36], [-8, -40], [8, -130]] : dress ? [[-14, -212], [22, -178], [-16, -172], [-18, -118], [18, -112], [-36, -72], [0, -84], [36, -70], [-52, -30], [-16, -38], [22, -34], [56, -28]] : [[-20, -212], [2, -192], [-20, -184], [16, -174], [-6, -164], [-26, -136], [8, -136], [28, -128], [-10, -116]]; body += pts.map(([x, y], i) => y > -dr * 1.6 - 8 ? '' : PRINTS[ch.print](x, y, ch.motif || tr, i)).join(''); }
    let cape = ''; if (OVERS[ch.over]) { if (ch.over === 'cape') { cape = P(`M-24 -232Q-66 -140-78 ${-26 - dr}Q-30 ${-10 - dr} 4 ${-26 - dr}L24 -226Z`, ch.layer || '#e8230f'); } body += OVERS[ch.over](ch.layer || '#e8230f', robe || dress ? -52 : -112, tr); }
    if (ch.strap) body += L('M-24 -226L30 -120', ch.strap, 8);
    s = G(ps.lean ? `rotate(${ps.lean} 0 -120)` : '', cape + ab + hand(bx, by) + LO('M4 -240V-222', sk, 17) + body + (EXTRAS[ch.extra] ? EXTRAS[ch.extra](ch.layer || '#e8230f') : '') + G(`translate(-2 -246) scale(${f(100 / wide ** .75) / 100} ${f(100 / tall ** .75) / 100}) translate(0 -16)`, headOf(ch, o.mood || 'calm')) + (['stick', 'staff', 'umbrella', 'torch', 'pomelo'].includes(o.hold) ? held + af : af + held) + hand(hx, hy));
    s = legs + s; if (dr) s = G(`translate(0 ${dr})`, s);
    if (ps.lie) s = G('translate(130 -30) rotate(-90)', s);
    const fl = o.flip ? -1 : 1, z = (o.s || 1) * k;
    return G(`translate(${o.x || 0} ${o.y || 0}) scale(${f(z * fl * wide * 100) / 100} ${f(z * tall * 100) / 100})`, (ps.lie ? '' : `<ellipse cx="4" cy="0" rx="${robe || dress ? 70 : 52}" ry="8" fill="${KEY}" stroke="none"/>`) + s);
  }

  /* ---------- props ---------- */
  // Five pillars that turn out to be five fingers
  const fingers = sign => { const F = [[250, 560, 104], [500, 300, 122], [780, 180, 132], [1060, 270, 122], [1310, 440, 108]]; return F.map(([x, y, w], i) => { const a = x - w / 2, b = x + w / 2, q = w / 2; return P(`M${a - 10} 900L${a} ${y + q}Q${a} ${y} ${x} ${y}Q${b} ${y} ${b} ${y + q}L${b + 10} 900Z`, i % 2 ? '#f7a8c9' : '#f58fb8') + L(`M${a + 16} ${y + 200}q${q - 16} 16 ${w - 32} 0M${a + 16} ${y + 218}q${q - 16} 16 ${w - 32} 0M${a + 12} ${y + 400}q${q - 12} 18 ${w - 24} 0M${a + 12} ${y + 420}q${q - 12} 18 ${w - 24} 0`, KEY, 3) + L(`M${b - 16} ${y + q}L${b - 10} 880`, '#c43f7c', 5); }).join('') + (sign ? [...'齊天大聖'].map((c, i) => `<text x="780" y="${470 + i * 62 + (i > 0 ? 0 : 0)}" text-anchor="middle" font-family="'PingFang HK','Noto Sans HK','Noto Sans CJK HK',sans-serif" font-weight="700" font-size="56" fill="${KEY}" stroke="none">${c}</text>`).join('') : ''); };
  const PROPS = {
    pillars: () => fingers(), pillarsSigned: () => fingers(1),
    cloud: (h, o) => G(`translate(${o.x} ${o.y}) scale(${o.s || 1})`, RI.print.parts.ruyi(-70, 14, .9, '#fff6e0', KEY, 4) + RI.print.parts.ruyi(80, 16, .95, '#f7c6d6', KEY, 4) + RI.print.parts.ruyi(4, 2, 1.15, '#fff6e0', KEY, 4)),
    python: (h, o) => G(`translate(${o.x} ${o.y}) scale(${(o.flip ? -1 : 1) * (o.s || 1)} ${o.s || 1})`, `<g stroke="none">${RI.print.parts.scales([[-260, -8], [-190, -58], [-110, -26], [-10, -22], [100, -44], [138, -110], [128, -170], [170, -226]], 50, '#b6d40f', KEY, { rows: 4, line: 4 })}</g>` + P('M142 -236Q188 -264 238 -232Q256 -212 236 -202Q190 -186 152 -202', '#b6d40f') + C(206, -228, 6.5, '#ffe14a') + C(207, -228, 2.4, KEY) + L('M242 -214l26 4m0 0l12 -7m-12 7l10 8', '#ff5b2b', 4)),
    rain: () => { const r = rnd(9); let d = ''; for (let i = 0; i < 190; i++) { const x = r() * 2000 - 100, y = r() * 1000 - 60, l = 26 + r() * 44; d += `M${f(x)} ${f(y)}l${f(-l * .34)} ${f(l)}`; } return L(d, KEY, 2.6); },
    lightning: () => P('M1080 -20L960 250H1030L900 560L1150 200H1070L1190 -20Z', '#ffe14a'),
    bed: (h, o) => G(`translate(${o.x} ${o.y})`, R(-230, -58, 460, 22, h.roof) + R(-216, -36, 16, 40, h.roof) + R(200, -36, 16, 40, h.roof) + R(-226, -74, 452, 18, '#c9b27a') + R(-222, -98, 82, 26, '#9fb7c9', 'rx="9"')),
    quilt: (h, o) => G(`translate(${o.x} ${o.y})`, P('M-88 -74Q-70 -128 40 -124T220 -86V-58H-96Z', '#f0369a') + L('M-40 -114L-20 -60M20 -124L40 -60M80 -122L98 -60M140 -112L156 -60M-60 -90Q40 -110 200 -76', KEY, 2.4)),
    grasspile: (h, o) => { const r = rnd(4); let a = ['', '', '']; for (let i = 0; i < 130; i++) { const x = (r() - .5) * 250, t = 1 - Math.abs(x) / 140; a[i % 3] += `M${f(x)} 0q${f((r() - .5) * 40)} ${f(-50 * t - 20)} ${f((r() - .5) * 110)} ${f(-110 * t - 24)}`; } return G(`translate(${o.x} ${o.y}) scale(${o.s || 1})`, P('M-140 0Q-90 -110 0 -118T140 0Z', '#4f6e2a') + L(a[0], '#7c9a3c', 5) + L(a[1], '#a8bd5a', 4) + L(a[2], '#cbd487', 3)); },
    grassfield: (h, o) => { const r = rnd(14); let a = ['', '', '']; for (let i = 0; i < 520; i++) { const x = r() * 1800 - 100, y = (o.y || 780) + r() * 150; a[i % 3] += `M${f(x)} ${f(y)}q${f((r() - .5) * 14)} ${f(-40)} ${f((r() - .5) * 50 + 12)} ${f(-70 - r() * 60)}`; } return L(a.join(''), KEY, 9) + L(a[0], '#0f7a57', 5) + L(a[1], '#8fb52a', 5) + L(a[2], '#d3e34a', 4); },
    straw: (h, o) => G(`translate(${o.x} ${o.y})`, LO('M-190 0Q-100 -22-14 -8M26 10Q100 24 190 0', '#ffd92e', 32) + LO('M-14 -8l22 -26M-10 0l30 -10M26 10l-20 20M20 4l-26 6', '#ffd92e', 5) + L('M-160 -10v20M-120 -16v20M-80 -18v20M70 6v22M110 8v22M150 0v20', KEY, 3)),
    vision: (h, o) => G(`translate(${o.x} ${o.y + 36}) scale(.74)`, `<g stroke="none">${RI.print.ART.lotus({ a: '#9ad8c8', b: '#ffe92e', c: '#f0369a', l: KEY, bare: 1 })}</g>`),
    crackers: (h, o) => { const r = rnd(o.x | 0 || 8); let s = '', d = ['', '', '']; for (let k = 0; k < (o.n || 3); k++) { const x = o.x + k * 190 + r() * 60, y = (o.y || 600) + r() * 110;  for (let i = 0; i < 34; i++) { const a = r() * 6.28, q = 20 + r() * 76; d[i % 3] += `M${f(x + Math.cos(a) * q * .35)} ${f(y + Math.sin(a) * q * .35)}L${f(x + Math.cos(a) * q)} ${f(y + Math.sin(a) * q)}`; } } let pp = ''; for (let i = 0; i < 90; i++) { pp += `M${f(o.x - 180 + r() * 800)} ${f((o.y || 600) - 160 + r() * 420)}l${f(r() * 12)} ${f(r() * 8)}`; } return s + L(d.join(''), KEY, 10) + L(d[0], '#ff5a1c', 5) + L(d[1], '#ffd92e', 5) + L(d[2], '#fff6e0', 5) + L(pp, KEY, 10) + L(pp, '#f0369a', 6); },
    drum: (h, o) => G(`translate(${o.x} ${o.y}) scale(${o.s || 1})`, LO('M-60 0L-34 -60M60 0L34 -60', '#f2a33a', 11) + P('M-92 -152Q-108 -96-86 -44H86Q108 -96 92 -152Z', '#e8230f') + `<ellipse cx="0" cy="-152" rx="92" ry="26" fill="#f7e6c4"/><ellipse cx="0" cy="-152" rx="58" ry="15" fill="#ecd3a2"/>` + L('M-92 -138Q0 -104 92 -138M-86 -58Q0 -26 86 -58', '#e9c45c', 6)),
    altar: (h, o) => G(`translate(${o.x} ${o.y})`, R(-130, -110, 260, 16, '#7a2233') + P('M-118 -94H118V-30Q0 -10-118 -30Z', '#c8203f') + L('M-108 -40Q0 -20 108 -40', '#e9c45c', 5) + R(-110, -94, 12, 94, '#5a1a28') + R(98, -94, 12, 94, '#5a1a28') + P('M-34 -110Q-44 -142 0 -142T34 -110Z', '#b98a3a') + G('translate(0 -146)', HELD.incense()) + C(-84, -124, 14, '#f2a33a') + C(-62, -124, 14, '#e2892a') + C(-73, -144, 14, '#f2a33a') + G('translate(84 -112)', R(-7, -44, 14, 44, '#e0263f') + P('M0 -72Q10 -56 0 -44Q-10 -56 0 -72Z', '#ffcf6b'))),
    crowd: (h, o) => { const r = rnd(o.seed || 31); let s = ''; for (let i = 0; i < 26; i++) { const x = -60 + i * 68 + r() * 26, y = (o.y || 900) + r() * 26, k = .9 + r() * .3; s += G(`translate(${f(x)} ${f(y)}) scale(${f(k)})`, P('M-34 80Q-38 -10 0 -14T34 80Z', h.ink) + C(0, -34, 20, h.ink) + (i % 4 === 1 ? L('M20 10L34 -70', h.ink, 11) : '')); } return s; },
    boat: (h, o) => junk(h, o.x, o.y, o.s || 1), lantern: (h, o) => lantern(o.x, o.y, o.s || 1),
    dragon: (h, o) => dragon({ ...o, h }), house: (h, o) => house(h, o.x, o.y, o.w || 260, o.h || 150, o),
    fox: (h, o) => G(`translate(${o.x} ${o.y - 250 * (o.s || 1)}) scale(${(o.flip ? -1 : 1) * .74 * (o.s || 1)} ${.74 * (o.s || 1)})`, `<g stroke="none">${RI.print.ART.fox({ a: '#ff7420', b: '#ffd9e6', c: '#0f7a57', l: KEY, bare: 1 })}</g>`),
    track: (h, o) => L(`M${o.x} ${o.y}q120 -40 220 6t240 -10t220 -60t160 -120`, h.ink, 36) + L(`M${o.x} ${o.y}q120 -40 220 6t240 -10t220 -60t160 -120`, h.far, 30) + L(`M${o.x} ${o.y}q120 -40 220 6t240 -10t220 -60t160 -120`, h.ink, 22, 'stroke-dasharray="2.4 15" stroke-linecap="butt"'),
    smoke: (h, o) => L(`M${o.x} ${o.y}q40 -60 0 -120t10 -130M${o.x + 50} ${o.y}q-30 -70 6 -130t-6 -110`, '#fff', 9, 'opacity=".14"'),
    cabinet: (h, o) => { const x = o.x - 230, y = 330; let q = R(x - 14, y - 26, 488, 30, '#7a3b1d') + R(x, y, 460, 372, '#b9682e'); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) q += R(x + 12 + i * 88, y + 12 + j * 71, 82, 62, (i + j) % 3 ? '#d98a3d' : '#f2b04a') + C(x + 53 + i * 88, y + 50 + j * 71, 6, h.ink); return q; },
    // A writing desk: lamp, black ink, red ink and a pile of pages
    desk: (h, o) => G(`translate(${o.x} ${o.y}) scale(${o.s || 1})`, R(-240, -128, 480, 22, '#b9682e') + P('M-222 -106H-190L-196 0H-216ZM222 -106H190L196 0H216Z', '#7a3b1d') + R(-190, -106, 380, 24, '#8f3b1c') + G('translate(-40 -128)', P('M-86 0L-70 -12H70L86 0Z', '#fffaf0') + P('M-80 -10L-64 -22H72L84 -10Z', '#fffaf0') + L('M-44 -17h16M-14 -17h18M18 -17h18', KEY, 3) + L('M46 -17h14', '#e8230f', 4)) + G('translate(98 -128)', P('M-30 0L-24 -14H24L30 0Z', '#241d3a') + `<ellipse cx="0" cy="-13" rx="17" ry="4" fill="#e8230f"/>`) + LO('M88 -140L142 -196', '#ffd92e', 6) + P('M82 -132L94 -146L86 -150Z', '#e8230f') + G('translate(-186 -128)', P('M-20 0H20L10 -10H-10Z', '#8f3b1c') + L('M0 -10V-44', KEY, 7) + P('M-22 -44H22L12 -58H-12Z', '#e9c45c') + P('M0 -100C16 -80 12 -60 0 -58C-12 -60-16 -80 0 -100Z', '#ffe14a') + C(0, -78, 66, '#ffe14a', 'opacity=".2"'))),
    chair: (h, o) => G(`translate(${o.x} ${o.y}) scale(${(o.flip ? -1 : 1) * (o.s || 1)} ${o.s || 1})`, LO('M-44 0V-206M44 0V-92M-20 -8V-88M20 -8V-88', '#8f3b1c', 9) + R(-54, -104, 108, 18, '#b9682e') + P('M-52 -206Q-46 -224-30 -216V-120H-52Z', '#b9682e') + (o.red ? P('M-50 -112H50V-98Q0 -70-50 -98Z', '#e8230f') : '')),
    // The front row at a festival opera, with one seat dressed in red
    seats: (h, o) => [-2, -1, 0, 1, 2].map(i => G(`translate(${o.x + i * 176} ${o.y})`, LO('M-42 0V-60M42 0V-60', '#8f3b1c', 9) + P('M-56 -70Q-60 -190 0 -194T56 -70Z', i ? '#b9682e' : '#e8230f') + P('M-42 -80Q-44 -172 0 -176T42 -80Z', i ? '#d98a3d' : '#ff5a1c') + (i ? '' : RI.print.parts.ruyi(0, -128, .26, '#ffd92e', KEY, 7)) + R(-60, -78, 120, 22, i ? '#8f3b1c' : '#c01d0c'))).join(''),
    fruit: (h, o) => G(`translate(${o.x} ${o.y}) scale(${o.s || 1})`, HELD.pomelo ? G('translate(0 0)', HELD.pomelo()) : C(0, 0, 20, '#b6d40f')),
    petals: () => { const r = rnd(23); let s = ''; for (let i = 0; i < 46; i++) s += G(`translate(${f(r() * 1700 - 50)} ${f(r() * 900)}) rotate(${f(r() * 360)}) scale(${f(.5 + r() * .7)})`, P('M0 0C5 -16 28 -20 36 -3C30 11 10 15 0 0Z', i % 3 ? '#f25aa8' : '#ffd0e2')); return s; },
    // An old page, black text with red notes squeezed in beside it. The words are the poem in chapter one.
    page: (h, o) => { const T = (t, x, y, z, c, e = '') => [...t].map((q, i) => `<text x="${x}" y="${f(y + i * z * 1.12)}" font-size="${z}" text-anchor="middle" fill="${c}" stroke="none" font-family="'WDXL Lubrifont TC','Potta One','PMingLiU',serif" ${e}>${q}</text>`).join('');
      let s = P('M250 60H1350V880H250Z', '#f3e3b4') + P('M1350 60L1384 84V900H288L250 880H1350Z', '#c9a75e') + R(286, 96, 1028, 748, 'none', 'stroke-width="5"'); for (let i = 1; i < 6; i++) s += L(`M${286 + i * 171} 96V844`, h.ink, 2.4);
      const V = ['滿紙荒唐言', '一把辛酸淚', '都云作者痴', '誰解其中味']; V.forEach((t, i) => s += T(t, 1228 - i * 171, 214, 104, '#241030')); s += T('脂硯齋', 372, 250, 92, '#c01d0c');
      if (o.notes !== 0) { const r = rnd(8); let d = ''; for (let c = 0; c < 4; c++) for (let k = 0; k < 2; k++) for (let y = 130; y < 780 - k * 200; y += 25) { const x = 1296 - c * 171 - k * 132 + 4; if (k) continue; d += `M${f(x - 6)} ${y}h${f(9 + r() * 5)}M${f(x - 2 + r() * 3)} ${y + 5}v${f(8 + r() * 4)}`; } s += L(d, '#e8230f', 3.4); s += C(1228, 640, 66, 'none', 'stroke="#e8230f" stroke-width="7"').replace(' stroke="none"', ''); } return s; },
    counter: (h, o) => R(o.x - 250, 742, 500, 26, '#f2b04a') + R(o.x - 232, 768, 464, 150, '#8f3b1c') + L(`M${o.x - 78} 768V918M${o.x + 78} 768V918`, h.ink, 4),
    dim: () => R(-300, -300, 2200, 1400, '#07092a', 'opacity=".38"'),
    moonlight: (h, o) => P(`M${o.x} ${o.y}L${o.x + 170} ${o.y}L${o.x + 420} 960H${o.x - 140}Z`, '#fff6d8', 'opacity=".16"'),
    bambooShadow: () => { const r = rnd(77); let lf = '', s = ''; for (let i = 0; i < 6; i++) { const x = 260 + i * 190; s += `M${x} 1000L${x + 130} 716`; for (let k = 0; k < 9; k++) { const a = r(), lx = x + 130 * a, ly = 1000 - 284 * a, dr = r() > .5 ? 1 : -1; lf += `M${f(lx)} ${f(ly)}q${dr * 40} -8 ${dr * 82} ${f(6 + r() * 16)}q${-dr * 50} 8 ${-dr * 82} ${f(-6 - r() * 8)}z`; } } return L(s, '#0a1033', 9, 'opacity=".4"') + P(lf, '#0a1033', 'opacity=".45"'); }
  };

  /* ---------- camera: a shot size is a crop of one shared world ---------- */
  const WIDTH = { ELS: 1600, LS: 1240, MS: 760, MCU: 520, CU: 330, ECU: 230 };
  function camera(shot, aspect) {
    const w0 = (shot.w || WIDTH[shot.size] || 1240), ar = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1, '2.39': 2.39 }[aspect] || 16 / 9;
    let [cx, cy] = shot.at || [800, 480]; let w = w0, h = w0 * 9 / 16;
    if (aspect === '9:16') { h = Math.min(1000, w0 * .84); w = h * ar; if (shot.atv) [cx, cy] = shot.atv; } else if (aspect === '1:1') { h = Math.min(960, w0 * .72); w = h; } else if (aspect === '2.39') h = w / 2.39;
    let x = cx - w / 2, y = cy - h / 2; x = Math.max(-60, Math.min(1660 - w, x)); y = Math.max(-60, Math.min(1000 - h, y)); return [f(x), f(y), f(w), f(h)];
  }
  function world(stage, cast) {
    const its = stage.items || [], ferry = stage.set === 'lake' && its.find(i => i.p === 'boat'), h = { ...(HOURS[stage.time] || HOURS.day), afloat: !!ferry }; KEY = h.ink; let s = sky(h, stage) + (SETS[stage.set] || SETS.mountain)(h);
    if (ferry) { // on the lake a boat is one you stand in, and anyone out of its reach waits on a pier
      ferry.x = Math.max(300, Math.min(1300, ferry.x || 800)); const off = its.filter(i => i.c && Math.abs(i.x - ferry.x) > 330).map(i => i.x);
      for (const sd of [-1, 1]) { const v = off.filter(x => (x - ferry.x) * sd > 0); if (v.length) { const a = sd < 0 ? -300 : Math.min(...v) - 90, b = sd < 0 ? Math.max(...v) + 90 : 1900; for (let x = a + 30; x < b; x += 150) s += R(x, 866, 26, 160, h.wood || '#7a3b1d'); s += R(a, 850, b - a, 34, '#b9682e') + L(`M${a} 867H${b}`, h.ink, 2.6); } }
      const aw = ferry.x; s += L(`M${aw - 300} 850V630M${aw - 120} 850V630`, '#7a3b1d', 13) + P(`M${aw - 340} 642Q${aw - 210} 540 ${aw - 80} 642Z`, h.roof || '#1b8a4a') + L(`M${aw - 290} 638Q${aw - 240} 590 ${aw - 210} 592M${aw - 130} 638Q${aw - 180} 590 ${aw - 210} 592`, h.ink, 3);
    }
    for (const it of its) {
      if (it === ferry) continue;
      if (it.c) { const ch = cast[it.c]; if (ch) s += puppet({ ...ch.look, age: ch.age }, it); }
      else if (PROPS[it.p]) s += PROPS[it.p](h, { x: 800, y: 720, ...it });
    }
    if (ferry) { const x = ferry.x; s += P(`M${x - 420} 812Q${x - 380} 846 ${x - 330} 846H${x + 330}Q${x + 390} 846 ${x + 440} 800Q${x + 420} 900 ${x + 330} 926H${x - 310}Q${x - 400} 906 ${x - 420} 812Z`, '#b9682e') + L(`M${x - 372} 872H${x + 384}M${x - 345} 898H${x + 356}`, h.ink, 3) + water(h, 916); }
    return `<g stroke="${h.ink}" stroke-width="3.4" stroke-linejoin="round">${s}</g>`;
  }
  function frame(shot, cast, o = {}) {
    const vb = camera(shot, o.aspect || '16:9');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${String(shot.alt || '').replace(/[&<>"]/g, '')}">${world(shot.stage, cast)}</svg>`;
  }
  // Every choice a character can have. The character maker, the importer and the change requests all read this list.
  const LOOK = { beard: ['short', 'long', 'tache'], hat: Object.keys(HATS), specs: Object.keys(SPECS), mark: ['blush', 'freckles', 'mole', 'scar', 'opera'], print: Object.keys(PRINTS), over: Object.keys(OVERS), extra: Object.keys(EXTRAS) }, INKS = ['skin', 'hair', 'cloth', 'cloth2', 'trim', 'pant', 'shoe', 'top', 'motif', 'layer', 'patch', 'strap'];
  function cleanLook(l = {}) {
    const o = { style: RI.stage.STYLES.includes(l.style) ? l.style : 'plain', wear: RI.stage.WEAR.includes(l.wear) ? l.wear : 'tunic' };
    for (const k in LOOK) if (LOOK[k].includes(l[k])) o[k] = l[k]; for (const k of INKS) if (/^#[0-9a-f]{6}$/i.test(l[k] || '')) o[k] = l[k];
    if (l.tall !== undefined) o.tall = between(l.tall, .8, 1.2, 1); if (l.wide !== undefined) o.wide = between(l.wide, .8, 1.3, 1); return o;
  }
  const portrait = (ch, o = {}) => { KEY = '#241030'; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.box || '-150 -330 300 350'}" role="img" aria-label=""><g stroke="#241030" stroke-width="3.4" stroke-linejoin="round">${puppet({ ...ch.look, age: ch.age }, { pose: o.pose || 'stand', mood: o.mood, hold: o.hold })}</g></svg>`; };
  RI.stage = { frame, portrait, puppet, dragon, world, camera, HOURS, SETS: Object.keys(SETS), PROPS: Object.keys(PROPS), POSES: Object.keys(POSES), HELD: Object.keys(HELD), MOODS: ['calm', 'worry', 'joy', 'shout', 'shut', 'grim'], WEAR: ['tunic', 'robe', 'dress'], STYLES: ['braids', 'queue', 'elder', 'scholar', 'lady', 'monk', 'youth', 'bob', 'plain', 'monkey', 'pig', 'topknot', 'twinbuns', 'ponytail', 'loose', 'crop', 'curls', 'bald'], LOOK, cleanLook, SIZES: Object.keys(WIDTH), sky, parts: { junk, ridge, water, house, P, L, C } };
})(typeof globalThis !== 'undefined' ? globalThis : window);
