/* Red Inkstone · play.js
   The path everybody sees: pick a legend, dress the hero, watch the film, guess what's real, get the ticket stamped.
   Every screen has the same shape. Words and buttons on the left, the picture on the right, one gold button that moves you on. */
(function (g) {
  const RI = (g.RI = g.RI || {}); let A, $, $$, esc;
  // One finished film for each legend, and the question that makes you want to play it
  const DECK = [
    ['grass-dragon', 'Could a dragon made of grass stop a sickness?'],
    ['ex-seat', 'Who sits in the empty seat?'],
    ['ex-umbrella', 'What if the girl you like is a snake?'],
    ['ex-palm', 'Can the Monkey King jump out of a giant hand?'],
    ['ex-fox', 'Who is crying on the mountain?'],
    ['ex-margin', 'Who wrote the secret notes in red ink?'],
    ['ex-idle', 'How can water plants grow in a dry yard?']
  ];
  const INKS = { taihang: ['#f7a8c9', '#4a0a35'], opera: ['#8fc7f2', '#0c2a5a'], whitesnake: ['#9ad8c8', '#06353c'], monkey: ['#ffb15c', '#5a2206'], fox: ['#c79be8', '#2a1150'], redchamber: ['#f7a8c9', '#45081f'], sushi: ['#8fc7f2', '#0c1a5a'] };
  const ANS = { a: ['It’s real', '真', 'Real'], d: ['Nobody agrees', '疑', 'Nobody agrees'], i: ['We made it up', '虛', 'Made up'] };
  const dot = k => `<svg class="dot" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="${k === 'a' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="3.500"/>${k === 'd' ? '<path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>' : ''}</svg>`;
  const fx = k => RI.sound && RI.sound.fx && RI.sound.fx(k);
  let S, sel = 0, Q = [], qi = 0, right = 0, answered = false;
  const keep = () => A.store.set('ri.play', S), done = id => S.done[id], cards = () => DECK.filter(([id]) => A.shipped(id));
  const mins = q => { const s = Math.round(RI.timeline(q).reduce((a, x) => a + x.dur, 0)); return s < 75 ? 'about a minute' : 'about 2 minutes'; };
  const cast = q => q.characters.filter(c => c.look), hero = () => cast(A.p).find(c => c.id === S.hero[A.p.id]) || cast(A.p)[0];
  const low = t => t ? t[0].toLowerCase() + t.slice(1) : '';

  /* where you are, at the top of every screen */
  const PATH = [['start', 'Pick'], ['hero', 'Dress'], ['film', 'Watch'], ['guess', 'Guess'], ['ticket', 'Ticket']], MADE = ['Legend', 'Kind', 'Who for', 'Who’s in it'];
  function rail(at) {
    const r = $('#rail'), make = typeof at === 'number', list = make ? MADE.map((t, i) => [i, t]) : PATH, n = make ? at : PATH.findIndex(x => x[0] === at); r.hidden = at === undefined || at === 'start';
    r.innerHTML = list.map(([k, t], i) => `<li data-s="${i < n ? 'ok' : i === n ? 'on' : ''}" ${i === n ? 'aria-current="step"' : ''}>${i < n && k !== 'film' && k !== 'guess' ? (make ? `<button type="button" data-mk="${i}">${t}</button>` : `<a href="#${k}">${t}</a>`) : `<span>${t}</span>`}</li>`).join('');
  }

  /* ---------- 1. pick a legend ---------- */
  function home() {
    rail(); const n = cards().filter(([id]) => done(id)).length, all = cards().length;
    $('#dcount').textContent = n === 0 ? `Collect all ${all}` : n === all ? 'You’ve got them all!' : `${n} of ${all} collected`;
    $('#deck').innerHTML = cards().map(([id], i) => { const pk = A.shipped(id).pack, t = A.SHORT[pk][1]; return `<button type="button" role="radio" data-i="${i}" aria-label="${esc(t)}${done(id) ? ', collected' : ''}"><span class="tk">${A.baked(pk, '')}</span>${done(id) ? '<span class="seal" lang="zh" aria-hidden="true">閱</span>' : ''}</button>`; }).join('') + `<a class="mk0" href="#make" aria-label="Make your own"><span class="tk">${A.baked('own', '')}</span><b>Make your own</b></a>`;
    choose(sel, true);
  }
  function choose(i, quick) {
    const c = cards(); sel = (i + c.length) % c.length; const [id, ask] = c[sel], q = A.shipped(id); A.room(A.ROOM[q.pack]);
    $('#ghz').textContent = A.SHORT[q.pack][0]; $('#ghq').textContent = ask; $('#ghm').textContent = `${A.SHORT[q.pack][1]}, ${mins(q)}`; $('#gplay').textContent = done(id) ? 'Play again' : 'Play';
    $('#gtrue').hidden = q.pack !== 'taihang' || !A.shipped('ex-metres');
    $$('#deck [role=radio]').forEach((b, n) => { b.setAttribute('aria-checked', n === sel); b.tabIndex = n === sel ? 0 : -1; });
    const b = $(`#deck [data-i="${sel}"]`), d = $('#deck'); if (d.scrollWidth > d.clientWidth) d.scrollTo({ left: b.offsetLeft - d.clientWidth / 2 + b.offsetWidth / 2, behavior: quick || A.calm() ? 'auto' : 'smooth' });
    const [s, cc] = A.scene0(q.pack); A.paint($('#ghpic'), s, cc, quick, .36);
  }
  function play() { const id = cards()[sel][0]; fx('tap'); A.open(A.load0(id)); location.hash = 'hero'; }

  // The same dragon told only from the sources: nobody to dress and nothing to guess, so it opens on its label
  function trueOne() { fx('tap'); A.open(A.load0('ex-metres')); location.hash = 'checks'; }

  /* ---------- 2. dress the hero ---------- */
  const FITS = [{ wear: 'tunic' }, { wear: 'robe' }, { wear: 'dress' }, { wear: 'tunic', over: 'vest', print: 'dots' }, { wear: 'robe', print: 'clouds', over: 'sash' }, { wear: 'dress', print: 'flowers' }, { wear: 'tunic', over: 'apron', print: 'checks' }, { wear: 'robe', print: 'waves', over: 'cape' }, { wear: 'tunic', over: 'armour' }, { wear: 'robe', print: 'stars', extra: 'beads' }];
  const HATS = ['', 'straw', 'flowers', 'tiger', 'crown', 'kerchief', 'headband', 'skullcap', 'general'], HAIR = ['braids', 'bob', 'twinbuns', 'ponytail', 'topknot', 'plain', 'curls', 'loose', 'lady', 'scholar', 'youth', 'crop'];
  const CLOTH = ['#e8230f', '#ff7a1c', '#ffd92e', '#2f9e58', '#12867a', '#2f6fd0', '#7a3fc0', '#f25aa8', '#f1ead6', '#27324f'];
  const FITKEYS = ['wear', 'over', 'print', 'extra'], beast = c => ['monkey', 'pig'].includes(first(c.id).look.style);
  let H = null, stage = null;
  const first = id => { const q = A.shipped(A.p.id) || A.p; return q.characters.find(c => c.id === id) || A.p.characters.find(c => c.id === id); };
  const dark = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .68).toString(16).padStart(2, '0')).join('');
  const lists = () => { const o = first(H.id).look, fit = Object.fromEntries(FITKEYS.map(k => [k, o[k]])), same = f => FITKEYS.every(k => (f[k] || '') === (fit[k] || '')); return { hat: [o.hat || '', ...HATS.filter(x => x !== (o.hat || ''))], hair: [o.style, ...HAIR.filter(x => x !== o.style)], fit: [fit, ...FITS.filter(f => !same(f))] }; };
  function heroView() {
    rail('hero'); A.room(A.ROOM[A.p.pack] || A.ROOM.web); H = hero(); if (!H) return void (location.hash = 'film'); S.hero[A.p.id] = H.id; keep();
    const all = cast(A.p); $('#hwho').hidden = all.length < 2;
    $('#hwho').innerHTML = all.map(c => `<button type="button" data-who="${esc(c.id)}" aria-pressed="${c === H}"><span>${RI.stage.portrait(c, { mood: 'joy', box: c.age < 14 ? '-56 -262 112 112' : '-74 -350 148 148' })}</span><b>${esc(c.en)}</b></button>`).join('');
    $('#hink').innerHTML = CLOTH.map(c => `<button type="button" data-c="${c}" style="--k:${c}" aria-label="Colour ${CLOTH.indexOf(c) + 1}"></button>`).join('');
    draw(true);
  }
  // Children are drawn a little bigger, so everybody fills the space and nobody's hat goes under the bar
  const size = () => (H.age < 14 ? 1.42 : 1.2) * (A.tall() ? .95 : 1);
  function draw(quick) {
    const s = A.SCENE[H.id] || ['village', 'day', 'stand', ''], t = A.tall();
    const shot = { size: 'LS', w: t ? 780 : 1040, at: t ? [800, 570] : [612, 600], alt: H.en, stage: { set: s[0], time: s[1], items: [{ c: 'me', x: 800, y: 885, s: size(), pose: 'stand', mood: 'joy' }, ...(s[1] === 'storm' && s[0] !== 'interior' ? [{ p: 'rain' }] : [])] } };
    A.wet($('#hpic2'), shot.stage); stage = A.lay($('#hpic2'), RI.stage.frame(shot, { me: { id: 'me', age: H.age, look: H.look } }, { aspect: t ? '1:1' : '16:9' }), true);
    if (!quick && !A.calm()) stage.animate([{ transform: 'scale(1.012)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    $('#hn').textContent = H.en; $('#hzh').textContent = H.zh; $('#hwant').textContent = H.want ? `${H.en} wants ${low(H.want)}.` : H.role || '';
    $$('#hink button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === (H.look.cloth || '').toLowerCase()));
    const me = $(`#hwho [data-who="${H.id}"] span`); if (me) me.innerHTML = RI.stage.portrait(H, { mood: 'joy', box: H.age < 14 ? '-56 -262 112 112' : '-74 -350 148 148' });
    $('#hundo').hidden = JSON.stringify(H.look) === JSON.stringify(first(H.id).look); place();
  }
  // The arrows sit beside the part of the hero they change
  function place() {
    if (!stage || A.view !== 'hero') return; const m = stage.getScreenCTM(), box = $('#g-hero').getBoundingClientRect(); if (!m) return;
    const k = (H.age < 14 ? .74 : H.age < 18 ? .9 : 1) * size(), at = (dx, up) => [m.a * (800 + dx * k) + m.e - box.left, m.d * (885 - up * k) + m.f - box.top], reach = Math.max(A.tall() ? 74 : 120, 96 * k * m.a) + 28;
    const min = 58, ys = [['hat', 322], ['hair', 250], ['fit', 120]].map(([n, up]) => [n, at(0, up)[1]]); if (ys[1][1] - ys[0][1] < min) ys[0][1] = ys[1][1] - min;
    for (const [n, y] of ys) { const r = $(`#g-hero [data-part=${n}]`), x = at(0, 0)[0], x0 = x - reach, x1 = x + reach; r.hidden = n === 'hair' && beast(H); r.style.cssText = `left:${x0}px;width:${x1 - x0}px;top:${y}px`; }
  }
  function turn(part, d) {
    const l = lists()[part], o = H.look, now = part === 'hat' ? l.indexOf(o.hat || '') : part === 'hair' ? l.indexOf(o.style) : l.findIndex(f => FITKEYS.every(k => (f[k] || '') === (o[k] || ''))), n = l[(now + d + l.length) % l.length];
    if (part === 'hat') { if (n) o.hat = n; else delete o.hat; } else if (part === 'hair') o.style = n; else FITKEYS.forEach(k => { if (n[k]) o[k] = n[k]; else delete o[k]; }); fx('tap'); draw();
  }
  function surprise() { const l = lists(), any = a => a[Math.random() * a.length | 0], o = H.look, h = any(l.hat), f = any(l.fit); if (h) o.hat = h; else delete o.hat; if (!beast(H)) o.style = any(l.hair); FITKEYS.forEach(k => { if (f[k]) o[k] = f[k]; else delete o[k]; }); ink(any(CLOTH)); fx('yes'); }
  function ink(c) { H.look.cloth = c; H.look.cloth2 = dark(c); delete H.look.patch; draw(); }
  function film() { fx('tap'); H.look = RI.stage.cleanLook(H.look); A.save(); A.theatre(0, false, true); }

  /* ---------- 4. guess what's real ---------- */
  function watched() { if (!hero()) return void (location.hash = 'checks'); Q = []; qi = right = 0; if (location.hash === '#guess') guess(); else location.hash = 'guess'; }
  function guess() {
    rail('guess'); A.room(A.ROOM[A.p.pack] || A.ROOM.web); if (!Q.length) { Q = RI.quiz(A.p); qi = right = 0; } if (!Q.length) return void (location.hash = 'film'); ask();
  }
  function ask() {
    const q = Q[qi]; answered = false; $('#gdots').innerHTML = Q.map((x, i) => `<i data-s="${i < qi ? (x.ok ? 'ok' : 'no') : i === qi ? 'on' : ''}"></i>`).join(''); $('#gn').textContent = `Question ${qi + 1} of ${Q.length}`;
    $('#gsay').textContent = q.say; $('#gans').hidden = false; $('#gwhy').hidden = true; $('#gstamp').hidden = true; $$('#gans button').forEach(b => { b.disabled = false; });
    const T = RI.timeline(A.p), ids = RI.allLines(A.p), l = (ids.find(x => x.id === q.line) || ids[0]).l, x = T.find(t => t.lines.includes(l)) || T.find(t => t.id.startsWith(q.line.split('.').slice(0, 2).join('.'))) || T[0]; A.paint($('#gpic'), x.shot, A.cast(A.p), false, .1);
    if (A.view === 'guess' && qi) $('#gans button').focus({ preventScroll: true });
  }
  function answer(k) {
    if (answered) return; answered = true; const q = Q[qi]; q.ok = k === q.a; if (q.ok) right++; const [, zh, name] = ANS[q.a];
    $('#gans').hidden = true; $('#gwhy').hidden = false; $('#gwhy').dataset.ok = q.ok ? 1 : 0; $('#gyes').textContent = q.ok ? 'Yes!' : 'Not quite.'; $('#gis').innerHTML = `${dot(q.a)}<b>${{ a: 'It’s real', d: 'Nobody agrees', i: 'We made it up' }[q.a]}</b>`; $('#gis').dataset.k = q.a; $('#gtxt').textContent = q.why;
    const src = q.cite.length ? A.srcLinks(q.cite) : ''; $('#gsrc').innerHTML = src ? `Source: ${src}` : ''; $('#gnext').textContent = qi < Q.length - 1 ? 'Next' : 'Get my ticket';
    const s = $('#gstamp'); s.dataset.k = q.a; s.innerHTML = `<b lang="zh">${zh}</b><span>${name}</span>`; s.hidden = false; $$('#gdots i')[qi].dataset.s = q.ok ? 'ok' : 'no'; fx('stamp'); setTimeout(() => fx(q.ok ? 'yes' : 'no'), 260); $('#gnext').focus({ preventScroll: true });
  }
  function next() { fx('tap'); if (++qi < Q.length) return ask(); const id = A.p.id, was = S.done[id]; S.done[id] = { right, of: Q.length, best: Math.max(right, was ? was.best || 0 : 0), at: new Date().toISOString().slice(0, 10) }; keep(); fresh = true; location.hash = 'ticket'; }

  /* ---------- 5. the ticket ---------- */
  let fresh = false;
  const wide = t => [...t].reduce((a, c) => a + (/[\u2e80-\uffef]/.test(c) ? 1 : /[ilI.,’'|!]/.test(c) ? .32 : /[mwMW]/.test(c) ? .9 : /[A-Z]/.test(c) ? .7 : .57), 0), fit = (t, size, w) => Math.min(size, w / Math.max(.1, wide(t)));
  const FONT = { sign: '"Potta One","PingFang HK","Noto Sans HK",sans-serif', head: '"Reggae One","Noto Sans HK",sans-serif', body: '"Zen Maru Gothic","PingFang HK","Noto Sans HK",sans-serif' };
  // One drawing, used on the page and again on a canvas for the picture you can keep
  function parts(art) {
    const p = A.p, h = hero(), d = S.done[p.id] || { right: 0, of: 5 }, [bg, deep] = INKS[p.pack] || ['#f3dd6b', '#4a1226'], RED = '#d4200c', INK = '#2a0d1c', kid = h.age < 14, face = RI.stage.portrait(h, { mood: 'joy', pose: 'stand', box: kid ? '-88 -282 176 250' : '-112 -372 224 318' }).replace('<svg ', '<svg x="238" y="24" width="314" height="446" preserveAspectRatio="xMidYMax slice" ');
    const L = 600, W = 356, hole = [0, 1000].map(x => [94, 235, 376].map(y => `<circle cx="${x}" cy="${y}" r="13" fill="#000"/>`).join('')).join('');
    const shapes = `<defs><mask id="tkm"><rect width="1000" height="470" rx="16" fill="#fff"/>${hole}</mask></defs><g mask="url(#tkm)"><rect width="1000" height="470" fill="#fff2d8"/><image href="${art}" x="0" y="0" width="238" height="470" preserveAspectRatio="xMidYMid slice"/><rect x="238" y="0" width="314" height="470" fill="${bg}"/><svg x="238" y="0" width="314" height="470" viewBox="238 0 314 470">${sun(395, 250, deep)}</svg>${face}<rect x="238" y="0" width="5" height="470" fill="${INK}"/><rect x="549" y="0" width="5" height="470" fill="${INK}"/><path d="M576 14V456" stroke="${INK}" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>${Array.from({ length: d.of }, (_, i) => `<circle cx="${L + 22 + i * 47}" cy="336" r="16" fill="${i < d.right ? RED : 'none'}" stroke="${RED}" stroke-width="4"/>`).join('')}<rect x="${L}" y="250" width="${W}" height="3" fill="${INK}"/></g>`;
    const zh = [...p.title.zh].slice(0, 7).join(''), z = fit(zh, 88, W), e = fit(p.title.en, 34, W), s = fit(`Starring ${h.en}`, 27, W);
    return { shapes, texts: [[zh, L, 40 + z * .88, z, 'sign', RED], [p.title.en, L, 40 + z + 46, e, 'head', INK], [`Starring ${h.en}`, L, 40 + z + 90, s, 'body', INK], [`Guessed ${d.right} of ${d.of}`, L, 296, 26, 'body', INK], ['Red Inkstone 脂硯', L, 424, 22, 'body', INK]], seal: [908, 392, RED] };
  }
  const sun = (x, y, c) => `<g fill="${c}" opacity=".16">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, b = a + .26, r = 420; return `<path d="M${x} ${y}L${(x + Math.cos(a) * r).toFixed(0)} ${(y + Math.sin(a) * r).toFixed(0)}L${(x + Math.cos(b) * r).toFixed(0)} ${(y + Math.sin(b) * r).toFixed(0)}z"/>`; }).join('')}</g>`;
  const artOf = () => A.shipped(A.p.id) || INKS[A.p.pack] ? `art/${INKS[A.p.pack] ? A.p.pack : 'own'}.webp` : 'art/own.webp';
  function ticketView() { if (!hero()) return void (location.hash = 'checks');
    if (!S.done[A.p.id]) return void location.replace('#hero'); rail('ticket'); A.room(A.ROOM[A.p.pack] || A.ROOM.web); const d = S.done[A.p.id], t = parts(artOf()), c = cards(), n = c.filter(([id]) => done(id)).length, left = c.length - n, [x, y, red] = t.seal;
    $('#tkt').innerHTML = `<svg viewBox="0 0 1000 470" role="img" aria-label="Your ticket for ${esc(A.p.title.en)}. You guessed ${d.right} of ${d.of}.">${t.shapes}${t.texts.map(([s, x, y, z, f, c]) => `<text x="${x}" y="${y.toFixed(1)}" font-size="${z.toFixed(1)}" fill="${c}" font-weight="${f === 'body' ? 700 : 400}" style='font-family:${FONT[f]}'>${esc(s)}</text>`).join('')}<g class="sl${fresh ? ' hit' : ''}" style="transform-origin:${x}px ${y}px"><g transform="rotate(-9 ${x} ${y})"><rect x="${x - 50}" y="${y - 50}" width="100" height="100" rx="14" fill="${red}"/><rect x="${x - 42}" y="${y - 42}" width="84" height="84" rx="9" fill="none" stroke="#fff2d8" stroke-width="3"/><text x="${x}" y="${y + 23}" font-size="66" text-anchor="middle" fill="#fff2d8" style='font-family:${FONT.sign}'>閱</text></g></g></svg>`;
    if (fresh) setTimeout(() => fx('stamp'), 420); fresh = false;
    $('#tkh').textContent = d.right === d.of ? 'You got every one!' : `You got ${d.right} out of ${d.of}`; $('#tkp').textContent = d.right === d.of ? 'Nothing gets past you.' : d.right >= 3 ? 'Good eye. That’s not easy.' : 'These are tricky. Have another go if you like.';
    const f = RI.label.share(RI.rights(A.p).count), N = { a: 'real', d: 'nobody agrees on', i: 'made up' }; $('#tkmix').innerHTML = `<p>What this film was made of</p><div class="br" aria-hidden="true">${['a', 'd', 'i'].map(k => f[k] ? `<span style="width:${f[k]}%;background:${RI.label.COL[k]}"></span>` : '').join('')}</div><ul>${['a', 'd', 'i'].filter(k => f[k]).map(k => `<li><i style="background:${RI.label.COL[k]}"></i>${f[k]}% ${N[k]}</li>`).join('')}</ul>`;
    $('#tknext').textContent = left ? 'Next legend' : 'Make your own'; $('#tkleft').textContent = left ? `${n} of ${c.length} collected` : 'You’ve collected them all. Now write one yourself.'; $('#tkmsg').textContent = '';
  }
  function onward() { fx('tap'); const c = cards(), n = c.findIndex(([id]) => !done(id)); if (n < 0) return void (location.hash = 'make'); sel = n; location.hash = 'start'; }
  const img = src => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(new Error('We couldn’t make the picture. Try again.')); i.src = src; });
  const inline = async u => { const b = await (await fetch(u)).blob(); return new Promise(y => { const r = new FileReader(); r.onload = () => y(r.result); r.readAsDataURL(b); }); };
  async function png() {
    await document.fonts.ready; const t = parts(await inline(artOf())), k = 2, cv = document.createElement('canvas'); cv.width = 1000 * k; cv.height = 470 * k; const c = cv.getContext('2d');
    c.drawImage(await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${1000 * k}" height="${470 * k}" viewBox="0 0 1000 470">${t.shapes}</svg>`)), 0, 0); c.scale(k, k);
    for (const [s, x, y, z, f, col] of t.texts) { c.font = `${f === 'body' ? 700 : 400} ${z}px ${FONT[f]}`; c.fillStyle = col; c.fillText(s, x, y); }
    const [x, y, red] = t.seal; c.translate(x, y); c.rotate(-9 * Math.PI / 180); c.fillStyle = red; c.beginPath(); c.roundRect(-50, -50, 100, 100, 14); c.fill(); c.strokeStyle = '#fff2d8'; c.lineWidth = 3; c.beginPath(); c.roundRect(-42, -42, 84, 84, 9); c.stroke(); c.fillStyle = '#fff2d8'; c.textAlign = 'center'; c.font = `400 66px ${FONT.sign}`; c.fillText('閱', 0, 23);
    return new Promise((y, n) => cv.toBlob(b => b ? y(b) : n(new Error('We couldn’t make the picture. Try again.')), 'image/png'));
  }

  /* ---------- make your own: one question at a time ---------- */
  let mk = 0;
  function makeStep(n, move) { mk = Math.max(0, Math.min(3, n)); rail(mk); $$('#mk [data-step]').forEach(f => { f.hidden = +f.dataset.step !== mk; }); $('#mkback').hidden = !mk; $('#mknext').hidden = mk === 3; const off = document.body.classList.contains('noai'); $('#run').hidden = mk !== 3 || off; $('#replay').className = off && mk === 3 ? 'pb' : 'tb2'; $('#replay').hidden = mk === 1 || mk === 2; $('#engine').hidden = mk !== 0 && mk !== 3; if (move) { fx('tap'); scrollTo(0, 0); $(`#mk [data-step="${mk}"] input:checked`)?.focus({ preventScroll: true }); } }

  function start(app) {
    A = app; ({ $, $$, esc } = A); S = { done: {}, hero: {}, ...(A.store.get('ri.play') || {}) }; const at = cards().findIndex(([id]) => !done(id)); sel = Math.max(0, at);
    $('#deck').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; if (+b.dataset.i === sel) return play(); fx('tap'); choose(+b.dataset.i); };
    $('#deck').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); choose(sel + d); $(`#deck [data-i="${sel}"]`).focus({ preventScroll: true }); } };
    $('#gplay').onclick = play;
    $('#hwho').onclick = e => { const b = e.target.closest('[data-who]'); if (!b) return; H = cast(A.p).find(c => c.id === b.dataset.who); S.hero[A.p.id] = H.id; keep(); fx('tap'); $$('#hwho button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
    $('#g-hero').addEventListener('click', e => { const b = e.target.closest('[data-turn]'); if (b) turn(b.closest('[data-part]').dataset.part, +b.dataset.turn); });
    $('#hink').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { fx('tap'); ink(b.dataset.c); } };
    $('#hrand').onclick = surprise; $('#hundo').onclick = () => { H.look = A.clone(first(H.id).look); fx('tap'); draw(); }; $('#hgo').onclick = film;
    $('#gans').innerHTML = ['a', 'd', 'i'].map(k => `<button type="button" class="pb k-${k}" data-k="${k}">${dot(k)}${ANS[k][0]}</button>`).join(''); $('#gans').onclick = e => { const b = e.target.closest('[data-k]'); if (b) answer(b.dataset.k); }; $('#gnext').onclick = next;
    $('#tknext').onclick = onward; $('#tkagain').onclick = () => { fx('tap'); watched(); }; $('#tksave').onclick = e => A.saveFile(`red-inkstone-${A.p.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, png, e.currentTarget, $('#tkmsg')); $('#tkedit').onclick = () => { location.hash = 'script'; };
    $('#mknext').onclick = () => { if (!mk && $('[name=pack]:checked')?.value === 'own' && !$('#f-own').value.trim()) { $('#runnote').textContent = 'Type a subject first.'; return $('#f-own').focus(); } makeStep(mk + 1, true); }; $('#mkback').onclick = () => makeStep(mk - 1, true); $('#rail').onclick = e => { const b = e.target.closest('[data-mk]'); if (b) makeStep(+b.dataset.mk, true); };
    addEventListener('resize', () => { if (A.view === 'hero' && H) { clearTimeout(rz); rz = setTimeout(() => draw(true), 120); } });
    $('#gtrue').onclick = trueOne;
    addEventListener('hashchange', () => { if (location.hash === '#make') makeStep(0); });
    document.fonts?.ready.then(place);
  }
  let rz = 0;
  RI.play = { start, home, hero: heroView, guess, ticket: ticketView, watched, rail, makeStep, get step() { return mk; }, get fresh() { return fresh; }, DECK };
})(typeof globalThis !== 'undefined' ? globalThis : window);
