/* Red Inkstone · label.js
   The story label: one card, like the label on food, that says what a story is made of and who owns the parts.
   It is worked out from the finished story every time, so it can't drift from the script. */
(function (g) {
  const RI = (g.RI = g.RI || {}), INK = '#1c1030', PAPER = '#fff6e0', COL = { a: '#12867a', d: '#f2b01e', i: '#e0200d' };
  const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  // Whole numbers that always add up to 100
  function share(c) { const t = c.a + c.d + c.i || 1, r = ['a', 'd', 'i'].map(k => ({ k, v: c[k] / t * 100 })), f = Object.fromEntries(r.map(x => [x.k, Math.floor(x.v)])); let left = 100 - f.a - f.d - f.i; r.sort((x, y) => (y.v % 1) - (x.v % 1)).forEach(x => { if (left > 0) { f[x.k]++; left--; } }); return f; }
  function facts(p, market) {
    const k = RI.packOf(p), c = RI.rights(p).count, r = RI.rights(p), used = [...new Set(RI.allLines(p).flatMap(x => x.l.cite || []))].map(id => k.facts[id]).filter(Boolean), src = new Set(used.flatMap(f => f.src || [])), fight = used.filter(f => f.s === 'conflict').map(f => (f.en.split(/(?<=[.?!]) /).find(t => /\?$/.test(t)) || f.en.split(/(?<=[.?!]) /)[0])).sort((a, b) => /\?$/.test(b) - /\?$/.test(a)), mk = market || p.market || 'hk', todo = RI.compliance(p, mk).filter(x => x.type !== 'advice').length;
    const wrong = [...RI.verify(p), ...RI.consistency(p).issues, ...RI.about(p)].length, own = r.items[0].cls, fresh = r.items.filter(i => i.cls === 'Original' && i.el !== 'The drawings').length;
    return { pct: share(c), count: c, rows: [
      ['Based on', `${k.en}, from ${many(src.size, 'source')}`],
      ['Old legend', own === 'Living heritage' ? `A living tradition. Talk to ${k.steward.en} first.` : own === 'Public domain' ? 'Too old for copyright in most places' : 'We don’t know who owns this yet'],
      ['New parts', fresh ? `${many(fresh, 'new idea')} made up for this story. Someone may own ${fresh === 1 ? 'it' : 'them'}.` : 'None. Nothing was made up for this story.'],
      ...(fight.length ? [['Still argued', fight[0]]] : []),
      ['To show it in', `${RI.markets[mk].en}: ${todo ? many(todo, 'thing') + ' to do first' : 'nothing you have to do'}`],
      ['Our checks', wrong ? `${many(wrong, 'problem')} to fix` : 'No problems found in the facts or the plot'],
      ['Still needs', 'A native speaker to read the Cantonese and Portuguese']
    ] };
  }
  const wide = t => [...String(t)].reduce((a, c) => a + (/[\u2e80-\uffef]/.test(c) ? 1 : /[ilI.,’'|!:;]/.test(c) ? .3 : /[mwMW%]/.test(c) ? .86 : /[A-Z]/.test(c) ? .68 : .55), 0);
  function wrap(t, size, w) { const out = ['']; for (const word of String(t).split(' ')) { const next = (out[out.length - 1] + ' ' + word).trim(); if (wide(next) * size > w && out[out.length - 1]) out.push(word); else out[out.length - 1] = next; } return out; }
  // A list of simple shapes, so the same card can be drawn as SVG on a page or on a canvas for a PNG
  function shapes(p, market) {
    const F = facts(p, market), S = [], R = (x, y, w, h, c, r = 0) => S.push({ k: 'r', x, y, w, h, c, r }), T = (t, x, y, z, o = {}) => S.push({ k: 't', t: String(t), x, y, z, c: INK, f: 'body', ...o });
    let y = 40; T('What’s in this story', 44, y + 50, 52, { f: 'head' }); y += 74;
    const zh = p.title.zh; T(zh, 44, y + 44, 40, { f: 'sign', c: COL.i }); const tx = 44 + wide(zh) * 40 + 22; wrap(p.title.en, 32, 756 - tx).slice(0, 1).forEach(t => T(t, tx, y + 42, 32, { b: 1 })); y += 66;
    R(44, y, 712, 12, INK); y += 34; let x = 44; for (const k of ['a', 'd', 'i']) { const w = 712 * F.pct[k] / 100; if (w) { R(x, y, w, 50, COL[k]); x += w; } } y += 74;
    for (const [k, n, s] of [['a', 'From a source', 'We can show you where'], ['d', 'Argued over', 'The sources don’t agree, or there’s only one'], ['i', 'Made up', 'Written for this story']]) { S.push({ k: 'c', x: 66, y: y + 24, r: 17, c: COL[k], m: k }); T(n, 100, y + 24, 30, { b: 1 }); T(s, 100, y + 53, 21); T(F.pct[k] + '%', 756, y + 42, 50, { f: 'head', e: 1 }); y += 76; R(44, y - 8, 712, 2, INK); }
    y += 4; R(44, y - 6, 712, 8, INK); y += 26;
    for (const [n, v] of F.rows) { const ls = wrap(v, 22, 572); T(n, 44, y + 20, 22, { b: 1 }); ls.forEach((t, i) => T(t, 232, y + 20 + i * 29, 22)); y += ls.length * 29 + 15; R(44, y - 6, 712, 2, INK); y += 8; }
    y += 12; const foot = y; R(0, foot, 800, 78, COL.i); T('故事標籤', 44, foot + 51, 34, { f: 'sign', c: PAPER }); T('Written with AI. Checked line by line.', 756, foot + 48, 22, { c: PAPER, b: 1, e: 1 });
    return { W: 800, H: foot + 78, S, F };
  }
  const FONT = { head: '"Reggae One","Noto Sans HK",sans-serif', sign: '"Potta One","PingFang HK","Noto Sans HK",sans-serif', body: '"Zen Maru Gothic","PingFang HK","Noto Sans HK",sans-serif' };
  const x0 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const say = F => `Story label. ${F.pct.a}% from a source, ${F.pct.d}% argued over, ${F.pct.i}% made up. ` + F.rows.map(r => `${r[0]}: ${r[1]}`).join('. ');
  function svg(p, market) {
    const { W, H, S, F } = shapes(p, market);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${x0(say(F))}"><rect width="${W}" height="${H}" fill="${PAPER}"/>` + S.map(s => s.k === 'r' ? `<rect x="${s.x}" y="${s.y}" width="${s.w.toFixed(1)}" height="${s.h}" fill="${s.c}"/>` : s.k === 'c' ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.m === 'i' ? 'none' : s.c}" stroke="${s.c}" stroke-width="5"/>${s.m === 'd' ? `<path d="M${s.x} ${s.y - s.r}a${s.r} ${s.r} 0 0 1 0 ${2 * s.r}z" fill="${PAPER}"/>` : ''}` : `<text x="${s.x}" y="${s.y}" font-size="${s.z}" fill="${s.c}" font-family='${FONT[s.f]}' font-weight="${s.b ? 700 : s.f === 'body' ? 500 : 400}"${s.e ? ' text-anchor="end"' : ''}>${x0(s.t)}</text>`).join('') + '</svg>';
  }
  function paint(ctx, p, market, k = 2) {
    const { W, H, S } = shapes(p, market), cv = ctx.canvas; cv.width = W * k; cv.height = H * k; ctx.scale(k, k); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    for (const s of S) { ctx.fillStyle = s.c; if (s.k === 'r') ctx.fillRect(s.x, s.y, s.w, s.h); else if (s.k === 'c') { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = s.c; if (s.m !== 'i') ctx.fill(); ctx.stroke(); if (s.m === 'd') { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, -Math.PI / 2, Math.PI / 2); ctx.fill(); } } else { ctx.font = `${s.b ? 700 : s.f === 'body' ? 500 : 400} ${s.z}px ${FONT[s.f]}`; ctx.textAlign = s.e ? 'right' : 'left'; ctx.fillText(s.t, s.x, s.y); } }
  }
  RI.label = { facts, svg, paint, share, say, COL };
})(typeof globalThis !== 'undefined' ? globalThis : window);
