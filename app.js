{
const RI = globalThis.RI, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o)), store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const LANG = { zh: '中文', en: 'English', pt: 'Português' }, MK = { a: 'From a source', d: 'Argued over', i: 'Made up' };
// The shelf: finished stories that ship with the studio, and every story written or opened here
const SHIP = [RI.sample, RI.geminiSample, ...RI.examples], shipped = id => SHIP.find(x => x.id === id);
let mine = store.get('ri.lib') || []; { const old = store.get('ri.live.1'); if (old && old.id && !mine.some(x => x.id === old.id)) { mine.unshift(old); if (store.set('ri.lib', mine)) try { localStorage.removeItem('ri.live.1'); } catch {} } }
const load0 = id => clone(mine.find(x => x.id === id) || (shipped(id) && (store.get('ri.ed.' + id) || shipped(id))) || RI.sample);
let sceneId = '', p = load0(store.get('ri.open') || RI.sample.id), ep = 1, lang = 'en', aspect = 'fill', market = RI.review.marketOf(p), undo = [], flash = {}, editing = null, cap = {}, abort = null;
const FULL = 'Your browser is out of space, so we couldn’t save that. Download the story from Share, or delete an old one.';
const isSample = () => p.id === RI.sample.id, save = () => { let ok; if (shipped(p.id)) ok = store.set('ri.ed.' + p.id, p); else { const i = mine.findIndex(x => x.id === p.id); if (i < 0) mine.unshift(clone(p)); else mine[i] = clone(p); ok = store.set('ri.lib', mine); } if (!ok) flash.msg = FULL; return ok; };
const open = q => { p = q; ep = 1; sceneId = ''; undo = []; market = RI.review.marketOf(p); shot = 0; editing = null; lang = 'en'; store.set('ri.open', p.id); };
const gen = (q = p) => RI.genres[q.genre] || RI.genres.drama, unit = () => gen().unit, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, AI = () => (cap.sample && cap.sample.by) || 'Claude';
const cast = (q = p) => Object.fromEntries(q.characters.filter(c => c.look).map(c => [c.id, c]));
const L = (o, l = lang) => (o && (o[l] || o.en)) || '', cls = l => l === 'zh' ? 'zh' : '', mk = m => `<i class="mk ${m}" aria-hidden="true"></i>`;
const issues = () => { const m = {}; [...RI.verify(p), ...RI.consistency(p).issues, ...RI.form(p).issues].forEach(i => (m[i.line] = m[i.line] || []).push(i)); return m; };
const seg = (el, opts, cur, fn) => { el.innerHTML = Object.entries(opts).map(([k, v]) => `<button type="button" data-k="${esc(k)}" aria-pressed="${k == cur}">${esc(v)}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) fn(b.dataset.k); }; };

/* ---------- tickets ---------- */
const PACKART = { taihang: ['python', 'lotus', 'dragon', 'sea'], whitesnake: ['snake', 'python', 'lotus', 'night'], sushi: ['night', 'lotus', 'gate', 'night'], fox: ['fox', 'gate', 'lotus', 'night'], monkey: ['monkey', 'lotus', 'gate', 'night'], web: ['gate', 'lotus', 'night', 'gate'] }, LAY = ['band', 'frame', 'deco', 'plaque'], EPS = ['ep1', 'ep2', 'ep3', 'own'];
// The room takes a deep ink from the story or the open episode, so white text always reads
const FIELD = ['#07333a', '#4a0a35', '#0d1f4f', '#34102e'], ROOM = { taihang: '#0a1745', whitesnake: '#06353c', sushi: '#0c1a5a', fox: '#2a1150', monkey: '#0b3a2a', own: '#4a1226', web: '#4a1226' };
const room = c => document.documentElement.style.setProperty('--room', c);
const baked = (id, alt) => `<img src="art/${id}.webp" alt="${esc(alt)}" loading="lazy" width="720" height="1476">`;
// Finished stories use printed plates. A story written just now is drawn on the spot, from the same press.
const epTicket = e => isSample() && !e.scenes.some(s => s.live) ? baked('ep' + e.n, `${unit()} ${e.n}: ${e.title.en}`) : RI.print.ticket(EPS[(e.n - 1) % 4], { zh: [...(e.title.zh || p.title.zh)].slice(0, 5).join(''), en: (e.title.en || '').toUpperCase().slice(0, 26), seal: '', art: (PACKART[p.pack] || PACKART.web)[(e.n - 1) % 4], layout: LAY[(e.n - 1) % 4], strip: p.genre === 'video' ? '短片' : `第${'一二三四'[(e.n - 1) % 4]}${{ picture: '章', comic: '頁' }[p.genre] || '集'}` });
const pap = () => isSample() ? '' : ' pap';

/* ---------- moving pictures ---------- */
// Lay a new picture over the old one and let them cross
function lay(box, svg, quick) {
  const old = [...box.querySelectorAll('.lay')], d = document.createElement('div'); d.className = 'lay in'; d.innerHTML = svg; box.prepend(d); old.forEach(o => box.prepend(o)); d.getBoundingClientRect(); if (quick) d.style.transition = 'none'; d.classList.remove('in');
  setTimeout(() => old.forEach(o => o.remove()), quick ? 0 : 760); return d.querySelector('svg');
}
const wet = (box, stage) => box.querySelector('.wx').classList.toggle('on', !!stage && (stage.time === 'storm' || (stage.items || []).some(i => i.p === 'rain')));
const tall = () => innerHeight > innerWidth, shape = () => tall() ? '9:16' : '16:9';
// On a phone the picture sits above the words, so frame it square and lift the subject clear of them
const paint = (box, shot, c, quick, lift = .06, keep) => { wet(box, shot.stage); let h = shot; if (tall() && !keep) { const at = shot.atv || (shot.size === 'ELS' ? [900, 560] : shot.at) || [800, 560], w = (shot.w || RI.stage.camera(shot, '16:9')[2]) * .72; h = { ...shot, at: [at[0], at[1] + Math.min(960, w) * lift] }; } const s = lay(box, RI.stage.frame(h, c, { aspect: tall() && !keep ? '1:1' : '16:9' }), quick); s.parentNode.classList.toggle('flip', !!shot.flip); return s; };
// The opening scene for each story, played by the same puppets as the films
const who = (id, style, wear, cloth, cloth2, trim, age = 30, beard) => ({ id, age, look: { style, wear, cloth, cloth2, trim, pant: cloth2, beard } });
const OPEN = {
  taihang: { shot: null },
  whitesnake: { cast: [who('x', 'scholar', 'robe', '#2f7f8c', '#1d525b', '#ffd92e'), who('b', 'lady', 'dress', '#f6f1e6', '#cdbfae', '#f25aa8')], shot: { size: 'LS', at: [760, 690], atv: [890, 640], w: 1080, stage: { set: 'lake', time: 'storm', items: [{ p: 'boat', x: 860, y: 850 }, { c: 'x', x: 800, y: 865, pose: 'hold', hold: 'umbrella', mood: 'calm' }, { c: 'b', x: 1010, y: 865, pose: 'stand', mood: 'joy', flip: 1 }, { p: 'rain' }] } } },
  sushi: { cast: [who('s', 'scholar', 'robe', '#f1ead6', '#c9bfa2', '#1b2f8f', 45, 'long'), who('z', 'scholar', 'robe', '#5b8bd9', '#1b2f8f', '#f1ead6', 40)], shot: { size: 'LS', at: [760, 700], atv: [900, 600], w: 1080, stage: { set: 'courtyard', time: 'night', items: [{ p: 'bambooShadow' }, { p: 'moonlight', x: 760, y: 560 }, { c: 's', x: 830, y: 860, pose: 'walk', mood: 'calm' }, { c: 'z', x: 1010, y: 868, pose: 'stand', mood: 'calm', flip: 1 }] } } },
  fox: { cast: [], shot: { size: 'LS', at: [800, 640], atv: [980, 600], w: 1300, stage: { set: 'mountain', time: 'dusk', items: [{ p: 'fox', x: 980, y: 860, s: 1.35 }] } } },
  monkey: { cast: [who('w', 'monkey', 'robe', '#e8b21c', '#b07c0c', '#e8230f')], shot: { size: 'LS', at: [760, 640], atv: [900, 560], w: 1120, stage: { set: 'mountain', time: 'dawn', items: [{ p: 'cloud', x: 900, y: 800 }, { c: 'w', x: 900, y: 770, pose: 'hold', hold: 'staff', mood: 'joy' }] } } },
  own: { cast: [who('g', 'bob', 'tunic', '#e8230f', '#8c1408', '#ffd92e', 11)], shot: { size: 'ELS', at: [880, 500], atv: [860, 560], stage: { set: 'temple', time: 'dawn', items: [{ c: 'g', x: 880, y: 880, pose: 'walk', mood: 'joy' }] } } }
};
const scene0 = id => { const o = OPEN[id] || OPEN.own; if (!o.shot) { const h = RI.timeline(RI.sample).find(x => x.id === '3.2B').shot; return [{ ...h, flip: 1, w: 1060, at: [800, 640], atv: [h.at[0] - 130, 600], stage: { ...h.stage, items: h.stage.items.filter(i => !i.c) } }, {}]; } return [o.shot, Object.fromEntries(o.cast.map(c => [c.id, c]))]; };

/* ---------- a record of everything the page does ---------- */
const ACT = []; let actN = 0;
const took = ms => ms === undefined ? '' : ms < 1 ? 'under 1 ms' : ms < 1000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(1) + ' s';
const item = e => `<li data-w="${e.who}" data-s="${e.state}" data-id="${e.id}"><i aria-hidden="true"></i><div><p>${esc(e.text)}</p><em>${esc(e.tool || e.by || (e.who === 'you' ? 'You' : e.who === 'ai' ? 'AI' : 'Code'))}</em></div><small>${e.state === 'on' ? 'working' : took(e.ms)}</small>${(e.detail || []).filter(Boolean).length ? `<details><summary>Show details</summary>${e.detail.filter(Boolean).map(d => `<p>${esc(d)}</p>`).join('')}</details>` : ''}</li>`;
// Returns a function that closes the entry with its result
function tell(e, onto) {
  const x = { id: ++actN, state: 'on', ...e }; ACT.unshift(x); if (ACT.length > 250) ACT.pop(); onto && onto(x);
  $('#actb').classList.remove('hot'); void $('#actb').offsetWidth; $('#actb').classList.add('hot'); if (!$('#act').hidden) $('#afeed').insertAdjacentHTML('afterbegin', item(x));
  const redo = () => $$(`.fd [data-id="${x.id}"]`).forEach(o => { const was = o.querySelector('details')?.open; o.outerHTML = item(x); const n = $(`.fd [data-id="${x.id}"]`); if (n) { n.style.animation = 'none'; if (was && n.querySelector('details')) n.querySelector('details').open = true; } });
  return done => { if (!done && x.state !== 'on') return; Object.assign(x, { state: 'ok' }, done); redo(); onto && onto(x); };
}
const you = (text, detail) => tell({ who: 'you', state: 'ok', text, detail })();
$('#actb').onclick = () => { const a = $('#act'); a.hidden = !a.hidden; $('#actb').setAttribute('aria-expanded', !a.hidden); if (!a.hidden) { $('#afeed').innerHTML = ACT.map(item).join('') || '<li class="none">Nothing yet. When you change a line or start a story, each step shows up here.</li>'; $('#actx').focus(); } };
$('#actx').onclick = () => { $('#act').hidden = true; $('#actb').setAttribute('aria-expanded', false); $('#actb').focus(); };
let toastT = 0; const toast = (msg, warn) => { const t = $('#toast'); t.hidden = true; void t.offsetWidth; t.textContent = msg; t.className = warn ? 'warn' : ''; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 4200); };
// After any edit, run the same checks a new story gets, and say what they found
function checked() { const a = RI.agent.audit(p, { log: tell }), n = a.lines.length + a.summary.length; toast(n ? `We checked it again and found ${many(n, 'problem')}.` : 'We checked it again. Nothing looks wrong.', n); }

/* ---------- home ---------- */
const SHORT = { taihang: ['大坑火龍', 'Tai Hang Fire Dragon'], whitesnake: ['白蛇傳', 'The White Snake'], sushi: ['夜遊', 'A Night Walk'], fox: ['九尾狐', 'The Nine-Tailed Fox'], monkey: ['齊天大聖', 'The Monkey King'], own: ['自選', 'Your Own Story'] };
const ANGLES = { taihang: ['A young drummer keeps a promise.', 'One night, told by the people holding the tail.', 'The boy who is scared of the fire.'], whitesnake: ['Tell it from the monk’s side.', 'What the umbrella saw.', 'The friend who gets left behind.'], sushi: ['Two friends who can’t sleep.', 'The moon as a guest who stays too long.', 'A letter he never sent.'], fox: ['A child who’s told to fear the fox.', 'The fox tells it herself.', 'The last person who still believes.'], monkey: ['The day the monkey got bored.', 'Five pillars, played for laughs.', 'Losing a bet, and what comes after.'], own: [] };
// Points the sources really do disagree on. Each one opens the Make page with the question already in it.
const ARGUE = [['taihang', 'dream', 'Who told the village to dance?', 'Everyone remembers the dream differently.'], ['fox', 'goodbad', 'Is the fox good luck or bad?', 'A village that can’t agree about the fox.'], ['monkey', 'author', 'Who really wrote Monkey?', 'A book turns up with no name on it.'], ['taihang', 'body', 'Where did the snake’s body go?', 'Two neighbours, two stories about the snake.'], ['whitesnake', 'fallday', 'What day did the tower fall?', 'The day the tower fell, told by two people who were there.'], ['taihang', 'incense', 'How many sticks of incense?', 'A child tries to count the incense.'], ['sushi', 'wording', 'How does the night walk end?', 'One small word at the end of a letter.']];
const heroShot = (q, t) => q.id === RI.sample.id ? t.find(x => x.id === '3.2B') || t[0] : q.id === RI.geminiSample.id ? t.find(x => x.id === '2.2A') || t[0] : t.find(x => x.shot.stage.items.some(i => ['fox', 'python', 'dragon', 'pillars'].includes(i.p)) && x.shot.stage.items.some(i => i.c)) || t.find(x => x.shot.stage.items.filter(i => i.c).length > 1 && ['LS', 'ELS'].includes(x.shot.size)) || t[0];
const metaOf = q => { const n = RI.timeline(q); return [gen(q).en, q.episodes.length > 1 ? many(q.episodes.length, gen(q).unit.toLowerCase()) : '', q.genre === 'comic' ? many(n.length, 'panel') : span(n.reduce((a, x) => a + x.dur, 0)), RI.audiences[q.audience] ? 'For ' + RI.audiences[q.audience].en.toLowerCase() : ''].filter(Boolean); };
// A silent trailer: the best shot first, then the rest of the film
let trT = 0, trHold = false; const trailStop = () => { clearInterval(trT); trT = 0; };
function trail(box, q, say) {
  trailStop(); const R = RI.timeline(q), c = cast(q), h = heroShot(q, R), order = [h, ...R.filter(x => x !== h)]; let i = 0;
  const next = quick => { const x = order[i++ % order.length], l = x.lines.find(l => l.t === 'd'); paint(box, x.shot, c, quick, .36); if (say) say.textContent = l ? RI.nameOf(q, l.who, 'en') + ': ' + l.en : ''; };
  next(true); if (!calm()) trT = setInterval(() => { if (!document.hidden && th.hidden && !$('#direct').open && !trHold && scrollY < innerHeight * .8) next(); }, 5200);
}
const FEAT = [RI.sample.id, 'ex-palm', 'ex-umbrella', 'ex-fox', RI.geminiSample.id].filter(shipped); let feat = 0;
function bill() {
  const q = load0(FEAT[feat]); room(ROOM[q.pack] || ROOM.web); $('#az').textContent = q.title.zh; $('#ah').textContent = q.title.en; $('#bm').innerHTML = metaOf(q).map(x => `<span>${esc(x)}</span>`).join(''); $('#ab').textContent = q.logline.en;
  $('#dots').innerHTML = FEAT.map((id, i) => `<button type="button" data-n="${i}" aria-pressed="${i === feat}" aria-label="Show ${esc(shipped(id).title.en)}"></button>`).join('') + (calm() ? '' : `<button type="button" class="hold" id="hold" aria-label="${trHold ? 'Play the trailer' : 'Pause the trailer'}">${trHold ? IC.play : IC.pause}</button>`); trail($('#hpic'), q, $('#bcap'));
}
$('#dots').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'hold') { trHold = !trHold; b.innerHTML = trHold ? IC.play : IC.pause; b.setAttribute('aria-label', trHold ? 'Play the trailer' : 'Pause the trailer'); return; } feat = +b.dataset.n; bill(); $(`#dots [data-n="${feat}"]`).focus({ preventScroll: true }); };
let autoplay = false; $('#bplay').onclick = () => { open(load0(FEAT[feat])); autoplay = true; location.hash = 'film'; }; $('#bmore').onclick = () => { open(load0(FEAT[feat])); location.hash = 'film'; };
const still = {}, stillOf = q => { const k = q.id + (shipped(q.id) ? '' : (q.edits || []).length); return still[k] ||= RI.stage.frame(heroShot(q, RI.timeline(q)).shot, cast(q), { aspect: '16:9' }); };
const picture = id => still['s' + id] ||= RI.stage.frame(RI.timeline(RI.sample).find(x => x.id === id).shot, cast(RI.sample), { aspect: '16:9' });
const tile = (pic, title, sub, attr, tag = '') => `<button type="button" class="lc" ${attr}><div class="fr pap">${pic}</div>${tag}<span class="bd"><b>${esc(title)}</b><span>${esc(sub)}</span></span></button>`;
const card = q => { const own = !shipped(q.id), t = tile(stillOf(q), q.title.en, `${gen(q).en}${q.episodes.length > 1 ? ', ' + many(q.episodes.length, gen(q).unit.toLowerCase()) : ''}`, `data-open="${esc(q.id)}"`, q.id === RI.geminiSample.id ? '<span class="fm">Gemini draft, edited</span>' : own ? '<span class="fm n">Yours</span>' : ''); return own ? `<div class="own">${t}<button type="button" class="del" data-del="${esc(q.id)}">Delete</button></div>` : t; };
const CH = d => `<button type="button" class="arw ${d}" aria-label="${d === 'l' ? 'Back' : 'More'}" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>`;
const rowOf = (id, title, inner, sub) => inner ? `<div class="rw" data-row="${id}"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}${CH('l')}<div class="rail">${inner}</div>${CH('r')}</div>` : '';
const safe = q => { try { return card(q); } catch { return ''; } };
const ROWS = {
  mine: () => rowOf('mine', 'Your stories', (job && job.state === 'on' ? tile(stillOf(RI.sample), 'Being written now', $('#runtitle').textContent, 'data-go="run"', '<span class="fm n">Live</span>') : '') + mine.map(safe).join('')),
  watch: () => rowOf('watch', 'Watch a story', SHIP.map(safe).join('')),
  legends: () => rowOf('legends', 'Make your own from a legend', Object.keys(SHORT).map((id, i) => `<button type="button" class="num" data-pack="${id}" aria-label="Make a story from ${esc(SHORT[id][1])}"><i aria-hidden="true">${i + 1}</i><span class="tk">${baked(id, '')}</span></button>`).join('')),
  argue: () => rowOf('argue', 'Nobody knows for sure', ARGUE.map(([pk, f, t, a], i) => { const c = [['#f3dd6b', '#2a0d1c'], ['#0f5d63', '#fff'], ['#f7a8c9', '#3b1030'], ['#1b35b5', '#fff'], ['#ff7a1c', '#2a0d1c'], ['#4a0a35', '#ffe14a'], ['#fff0d2', '#2a0d1c']][i % 7]; return `<button type="button" class="arg pap" style="background:${c[0]};color:${c[1]}" data-pack="${pk}" data-angle="${esc(a)}"><small>${esc(SHORT[pk][1])}</small><p>${esc(t)}</p><span style="font-size:.9375rem;line-height:1.35">${esc(RI.packs[pk].facts[f].en.split(/(?<=[.?!]) /).slice(-1)[0])}</span><u>Make a story about it</u></button>`; }).join(''), 'The old sources disagree about these. Pick one and make a story out of it.'),
  how: () => rowOf('how', 'Things to try', [['replay', '3.2A', 'Watch a story being written', 'Takes about half a minute'], ['characters', '1.2B', 'Make a character', 'Pick the hair, clothes, hats and more'], ['tools', '2.3C', 'Test the fact checker', 'Type something false and see what happens'], ['file', '3.4A', 'Open a saved story', 'One you downloaded earlier']].map(([g, s, t, d]) => tile(picture(s), t, d, `data-go="${g}"`)).join(''))
};
// Four people this is for. Choosing one sets the defaults and puts the most useful row first.
const ROLES = { museum: ['Museum', 'I want to show what’s true', 'chung', { genre: 'video', audience: 'family', market: 'hk' }, ['argue', 'watch', 'legends', 'how']], studio: ['Film studio', 'I need a script we can film', 'cho', { genre: 'drama', audience: 'adult', market: 'uk' }, ['watch', 'legends', 'argue', 'how']], teacher: ['Teacher', 'I want a story for my class', 'yan', { genre: 'picture', audience: 'family', market: 'hk' }, ['legends', 'watch', 'argue', 'how']], look: ['Just looking', 'I’m having a look around', 'hoi', { genre: 'drama', audience: 'teen', market: 'uk' }, ['watch', 'how', 'legends', 'argue']] };
let role = store.get('ri.role'); if (!ROLES[role]) role = '';
const face = (id, bg) => { const c = RI.sample.characters.find(x => x.id === id); return `<span style="background:${bg}">${RI.stage.portrait(c, { mood: 'joy', box: c.age < 14 ? '-62 -226 124 124' : '-72 -310 144 144' })}</span>`; }, FBG = { museum: '#f3dd6b', studio: '#f25aa8', teacher: '#8fc7f2', look: '#ff7a1c' };
$('#ps').innerHTML = Object.entries(ROLES).map(([k, r]) => `<button type="button" data-role="${k}">${face(r[2], FBG[k])}<b>${r[0]}</b><small>${r[1]}</small></button>`).join('');
const avatar = () => { const r = role || 'look'; $('#me span').outerHTML = face(ROLES[r][2], FBG[r]); $('#me').setAttribute('aria-label', role ? `You picked: ${ROLES[r][0]}. Change it` : 'Choose your role'); };
function whom(on) { $('#whom').hidden = !on; $('#main').inert = $('#hdr').inert = on; document.body.style.overflow = on ? 'hidden' : ''; if (on) $('#ps button').focus(); }
function pick(k) { const first = !role; role = k; store.set('ri.role', k); avatar(); whom(false); setForm({ ...brief(), ...ROLES[k][3] }); if (!first) toast(`Changed to: ${ROLES[k][0].toLowerCase()}.`); if (view === 'start') rows(); else if (view === 'make') makePage(); $('#me').focus({ preventScroll: true }); }
$('#ps').onclick = e => { const b = e.target.closest('[data-role]'); if (b) pick(b.dataset.role); }; $('#me').onclick = () => whom(true);
$('#whom').onkeydown = e => { if (e.key === 'Escape') {whom(false);$('#me').focus({preventScroll:true});return;} if (e.key === 'Tab') { const f = $$('#ps button'), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
function rows() { $('#rows').innerHTML = ROWS.mine() + (ROLES[role] || ROLES.look)[4].map(k => ROWS[k]()).join(''); }
function home() {
  $('#shelfnote').textContent='';bill();rows();
  const resume=$('#resumeStudio');
  resume.hidden=!store.get('ri.open');
  resume.textContent='Continue editing · '+p.title.en;
}
$('#rows').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.classList.contains('arw')) { const r = b.parentNode.querySelector('.rail'); r.scrollBy({ left: (b.classList.contains('l') ? -1 : 1) * r.clientWidth * .8, behavior: calm() ? 'auto' : 'smooth' }); }
  else if (d.open) { open(load0(d.open)); location.hash = 'film'; }
  else if (d.pack) preset(d.pack, d.angle);
  else if (d.go) goTo(d.go);
  else if (d.del) { if (!d.sure) { d.sure = 1; b.textContent = 'Delete for good?'; b.onblur = () => rows(); return; } b.onblur = null; const t = mine.find(x => x.id === d.del); mine = mine.filter(x => x.id !== d.del); store.set('ri.lib', mine); try { localStorage.removeItem('ri.tr.' + d.del); } catch {} if (p.id === d.del) open(load0()); if(job?.id===d.del){job=null;pill();} rows(); you(`Deleted “${t ? t.title.en : 'a story'}”`); toast('Deleted.'); }
};
const goTo = g => { if (g === 'replay') return replayRun(); if (g === 'file') return $('#file').click(); if (g === 'making') open(load0(RI.geminiSample.id)); if (g === 'memory') open(load0(RI.geminiSample.id)); location.hash = g; };
// Point at a card and it plays through its own shots
let pv = 0; const pvStop = () => { clearInterval(pv); pv = 0; $$('.lc[data-on]').forEach(b => { b.querySelector('.fr').innerHTML = b._was; b.removeAttribute('data-on'); }); };
if (matchMedia('(hover:hover)').matches) { $('#main').addEventListener('mouseover', e => { const b = e.target.closest('.lc[data-open]'); if (!b || b.dataset.on || calm()) return; pvStop(); const q = load0(b.dataset.open), T = RI.timeline(q), c = cast(q), f = b.querySelector('.fr'); let i = 0; b._was = f.innerHTML; b.dataset.on = 1; pv = setInterval(() => f.innerHTML = RI.stage.frame(T[i++ % T.length].shot, c, { aspect: '16:9' }), 1000); }); $('#main').addEventListener('mouseout', e => { const b = e.target.closest('.lc[data-on]'); if (b && !b.contains(e.relatedTarget)) pvStop(); }); }

/* ---------- characters: pick one, change anything, put them in a story ---------- */
const PAL = { skin: ['#fbe3cf', '#f6d3b3', '#eec39c', '#dca67c', '#c48a5e', '#a56d45', '#7d4f31', '#5a3823'], hair: ['#1c1626', '#3b2418', '#6b3a1e', '#a5522e', '#d9a441', '#8d8792', '#e4dfe8', '#1b2f8f', '#f25aa8', '#0f7a57'], cloth: ['#e2574c', '#e8230f', '#ff7a1c', '#ffd42e', '#b6d40f', '#1b8a4a', '#0f7a57', '#2f7f86', '#8fc7f2', '#1b35b5', '#5b5fa8', '#7a3fa8', '#f25aa8', '#f7a8c9', '#f6f1e6', '#8a5a2b', '#808a99', '#241d3a'] };
const SAY = { style: { braids: 'Braids', queue: 'Long queue', elder: 'Old man’s queue', scholar: 'Scholar’s hat', lady: 'Pinned up', monk: 'Shaved', youth: 'Tied back', bob: 'Bob', plain: 'Short', monkey: 'Monkey King', pig: 'Pig', topknot: 'Topknot', twinbuns: 'Two buns', ponytail: 'Ponytail', loose: 'Long and loose', crop: 'Spiky crop', curls: 'Curls', bald: 'Bald' }, wear: { tunic: 'Jacket and trousers', robe: 'Long robe', dress: 'Dress' }, beard: { short: 'Short beard', long: 'Long beard', tache: 'Moustache' }, hat: { straw: 'Straw hat', skullcap: 'Skullcap', crown: 'Crown', headband: 'Headband', flowers: 'Flowers', kerchief: 'Kerchief', tiger: 'Tiger hat', beanie: 'Bobble hat' }, specs: { round: 'Round glasses', shades: 'Dark glasses' }, mark: { blush: 'Rosy cheeks', freckles: 'Freckles', mole: 'Mole', scar: 'Scar', opera: 'Opera paint' }, print: { dots: 'Dots', checks: 'Diamonds', stripes: 'Stripes', waves: 'Waves', flowers: 'Flowers', clouds: 'Clouds', stars: 'Stars' }, over: { vest: 'Waistcoat', apron: 'Apron', cape: 'Cape', sash: 'Sash', armour: 'Armour' }, extra: { scarf: 'Scarf', beads: 'Beads', bag: 'Bag', basket: 'Herb basket', pendant: 'Jade pendant', bow: 'Bow tie' } };
const cap1 = t => t[0].toUpperCase() + t.slice(1), TABS5 = ['Person', 'Hair', 'Face', 'Clothes', 'Extras', 'Acting'];
const FOLK = [['Mei', '阿美'], ['Siu-Ling', '小玲'], ['Kit', '阿傑'], ['Wing', '阿詠'], ['Yuet', '阿月'], ['Lok', '阿樂'], ['Fung', '阿鳳'], ['Keung', '阿強'], ['Shan', '阿珊'], ['Bo', '阿寶']], JOBS = ['lantern maker', 'fisher', 'tea seller', 'opera singer', 'messenger', 'cook', 'kite maker', 'student', 'ferry pilot', 'night watch'], WANTS = ['To be taken seriously', 'To find out who started the fire', 'To get home before the rain', 'To win one argument', 'To see the sea', 'To keep a promise'];
let chars = (store.get('ri.chars') || []).filter(c => c && c.look), ctab = 'Person', M = null, chUndo = [];
const legendCast = () => { const seen = new Set(); return SHIP.flatMap(q => load0(q.id).characters.filter(c => c.look).map(c => ({ ...c, from: q.id, src: q.title.en }))).filter(c => !seen.has(c.from + c.id) && seen.add(c.from + c.id)); };
const SCENE = { cho: ['mountain', 'dawn', 'hold', 'grass'], hoi: ['village', 'day', 'hold', 'stick'], chung: ['temple', 'dusk', 'bow', 'incense'], yan: ['alley', 'neon', 'drum', 'sticks'], wukong: ['mountain', 'day', 'raise', 'staff'], bai: ['lake', 'storm', 'hold', 'umbrella'], lin: ['mountain', 'day', 'hold', 'lantern'], su: ['courtyard', 'night', 'think', 'scroll'], qing: ['lake', 'dusk', 'point', ''], ling: ['modern', 'neon', 'call', 'pomelo'] };
function load5(c) { const s = SCENE[c.id] || ['village', 'day', 'stand', '']; M = { id: c.mine ? c.id : '', en: c.en, zh: c.zh, age: c.age, role: c.role || '', want: c.want || '', look: clone(c.look), set: s[0], time: s[1], pose: s[2], hold: s[3], mood: 'joy', from: c.from || '', who: c.from ? c.id : '' }; chUndo = []; }
const person = () => ({ id: 'me', en: M.en, zh: M.zh, age: M.age, look: M.look }), kidK = a => a < 14 ? .74 : a < 18 ? .9 : 1;
const headBox = () => { const k = kidK(M.age), t = M.look.tall || 1; return `${-68 * k} ${-346 * k * t} ${138 * k} ${138 * k}`; }, wholeBox = () => { const k = kidK(M.age); return `${-125 * k} ${-352 * k} ${250 * k} ${372 * k}`; };
const mini = (look, box, o = {}) => RI.stage.portrait({ age: M.age, look: { ...M.look, ...look } }, { box, mood: 'joy', ...o });
function stage5(pop) {
  const s = { size: 'LS', at: [800, 640], w: 1000, stage: { set: M.set, time: M.time, items: [{ c: 'me', x: 800, y: 885, s: 1.42, pose: M.pose, hold: M.hold || undefined, mood: M.mood }, ...(M.time === 'storm' && M.set !== 'interior' ? [{ p: 'rain' }] : [])] } };
  $('#chpic').innerHTML = RI.stage.frame(s, { me: person() }, { aspect: innerWidth <= 820 ? '1:1' : '16:9' }); $('#chname').innerHTML = `<b lang="zh">${esc(M.zh)}</b><span>${esc(M.en || 'No name yet')}</span>`; if (pop && !calm()) $('#chpic').animate([{ transform: 'scale(1.025)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
}
const tiles5 = (key, list, box, none) => `<div class="op ${box === 'whole' ? 'tallop' : ''}">${none ? `<button type="button" data-set="${key}" data-v="" aria-pressed="${!M.look[key]}"><span class="pv">${mini({ [key]: undefined }, box === 'whole' ? wholeBox() : headBox())}</span>None</button>` : ''}${list.map(v => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${M.look[key] === v}"><span class="pv">${mini({ [key]: v }, box === 'whole' ? wholeBox() : headBox())}</span>${SAY[key][v] || cap1(v)}</button>`).join('')}</div>`;
const inks = (key, pal, label, now) => { const v = (M.look[key] || now || '').toLowerCase(); return `<fieldset class="ink"><legend>${label}</legend>${PAL[pal].map(c => `<button type="button" data-ink="${key}" data-v="${c}" style="background:${c}" aria-pressed="${v === c}" aria-label="${label} ${c}"></button>`).join('')}<label class="any" style="background:${v || '#888888'}"><input type="color" data-any="${key}" value="${v || '#888888'}" aria-label="${label}, any colour"><span>Any</span></label></fieldset>`; };
const slide5 = (k, label, a, b, step, v, say) => `<label class="sl"><span>${label}</span><input type="range" data-sl="${k}" min="${a}" max="${b}" step="${step}" value="${v}"><output>${say}</output></label>`;
const pct = v => Math.round(v * 100) + '%', chip5 = (key, list, cur, names = {}) => `<div class="chp">${list.map(v => `<button type="button" data-do="${key}" data-v="${v}" aria-pressed="${cur === v}">${names[v] || cap1(v || 'nothing')}</button>`).join('')}</div>`;
const LK = () => RI.stage.LOOK, PANEL = {
  Person: () => `<div class="fg"><label>Name<input class="fld" data-f="en" maxlength="30" value="${esc(M.en)}" autocomplete="off"></label><label>Chinese name<input class="fld" data-f="zh" lang="zh" maxlength="8" value="${esc(M.zh)}" autocomplete="off"></label><label>What do they do?<input class="fld" data-f="role" maxlength="60" value="${esc(M.role)}" autocomplete="off"></label><label>What do they want?<input class="fld" data-f="want" maxlength="120" value="${esc(M.want)}" autocomplete="off"></label></div>${slide5('age', 'Age', 5, 90, 1, M.age, M.age)}${slide5('tall', 'Height', .8, 1.2, .02, M.look.tall || 1, pct(M.look.tall || 1))}${slide5('wide', 'Build', .8, 1.3, .02, M.look.wide || 1, pct(M.look.wide || 1))}${inks('skin', 'skin', 'Skin', '#f6d3b3')}`,
  Hair: () => tiles5('style', RI.stage.STYLES, 'head') + inks('hair', 'hair', 'Hair colour', '#1c1626'),
  Face: () => `<h3>Marks and paint</h3>${tiles5('mark', LK().mark, 'head', 1)}<h3>Beard</h3>${tiles5('beard', LK().beard, 'head', 1)}<h3>Glasses</h3>${tiles5('specs', LK().specs, 'head', 1)}`,
  Clothes: () => `<h3>Shape</h3>${tiles5('wear', RI.stage.WEAR, 'whole')}${inks('cloth', 'cloth', 'Main colour')}${inks('trim', 'cloth', 'Trim', '#e9c45c')}${M.look.wear === 'tunic' ? inks('pant', 'cloth', 'Trousers', '#27324f') : ''}<h3>Pattern</h3>${tiles5('print', LK().print, 'whole', 1)}${M.look.print ? inks('motif', 'cloth', 'Pattern colour', M.look.trim) : ''}<h3>On top</h3>${tiles5('over', LK().over, 'whole', 1)}${M.look.over || ['scarf', 'bag', 'bow'].includes(M.look.extra) ? inks('layer', 'cloth', 'Top layer colour', '#e8230f') : ''}`,
  Extras: () => `<h3>Hat</h3>${tiles5('hat', LK().hat, 'head', 1)}<h3>Around the neck or on the back</h3>${tiles5('extra', LK().extra, 'whole', 1)}${['scarf', 'bag', 'bow'].includes(M.look.extra) ? inks('layer', 'cloth', 'Its colour', '#e8230f') : ''}<h3>Shoes</h3>${inks('shoe', 'cloth', 'Shoe colour', '#1a1524')}`,
  Acting: () => `<h3>Pose</h3>${chip5('pose', RI.stage.POSES, M.pose)}<h3>Mood</h3>${chip5('mood', RI.stage.MOODS, M.mood, { shut: 'Eyes shut', joy: 'Happy', worry: 'Worried', shout: 'Shouting' })}<h3>In their hand</h3>${chip5('hold', ['', ...RI.stage.HELD], M.hold)}<h3>Where</h3>${chip5('set', RI.stage.SETS, M.set)}<h3>When</h3>${chip5('time', Object.keys(RI.stage.HOURS), M.time)}`
};
function panel5() { const box = $('#chpanel'), y = box.scrollTop; $('#chtabs').innerHTML = TABS5.map(t => `<button type="button" role="tab" id="tb5-${t}" aria-controls="chpanel" aria-selected="${t === ctab}" tabindex="${t === ctab ? 0 : -1}" data-tab="${t}">${t}</button>`).join(''); box.innerHTML = PANEL[ctab](); box.setAttribute('aria-labelledby', 'tb5-' + ctab); box.scrollTop = y; $('#chundo').disabled = !chUndo.length; }
const pickCard = (c, own) => `<div class="pk"><button type="button" data-pick="${esc((own ? 'my:' : c.from + ':') + c.id)}" aria-label="Start from ${esc(c.en)}"><span class="pv">${RI.stage.portrait(c, { mood: 'joy', box: c.age < 14 ? '-56 -262 112 112' : '-74 -350 148 148' })}</span><b>${esc(c.en)}</b></button>${own ? `<button type="button" class="del" data-drop="${esc(c.id)}" aria-label="Delete ${esc(c.en)}">Delete</button>` : ''}</div>`;
function picks() { $('#chpick').innerHTML = `<button type="button" class="pk new" data-pick="new"><span class="pv">+</span><b>Someone new</b></button>` + chars.map(c => pickCard(c, 1)).join('') + legendCast().map(c => pickCard(c)).join(''); $('#chcount').textContent = chars.length ? `${many(chars.length, 'character')} of your own, then the cast of every story.` : 'The cast of every story. Pick one to start from, or make someone new.'; }
function target5() { const q = load0($('#chstory').value || p.id); $('#chwho').innerHTML = q.characters.filter(c => c.look).map(c => `<option value="${esc(c.id)}" ${c.id === M.who ? 'selected' : ''}>${esc(c.en)}</option>`).join(''); }
function characters() {
  room('#3b1030'); if (!M) load5(chars[0] ? { ...chars[0], mine: 1 } : { ...load0(RI.sample.id).characters[0], from: RI.sample.id }); picks(); stage5(); panel5();
  $('#chstory').innerHTML = [...mine, ...SHIP].map(q => `<option value="${esc(q.id)}" ${q.id === (M.from || p.id) ? 'selected' : ''}>${esc(load0(q.id).title.en)}</option>`).join(''); target5(); $('#chmsg').textContent = '';
}
const keep5 = () => { chUndo.push(clone(M)); if (chUndo.length > 60) chUndo.shift(); }, touch5 = () => { stage5(1); panel5(); };
const CLASH = { cloth: () => { delete M.look.cloth2; M.look.cloth2 = '#' + [1, 3, 5].map(i => Math.round(parseInt(M.look.cloth.slice(i, i + 2), 16) * .68).toString(16).padStart(2, '0')).join(''); delete M.look.patch; } };
function surprise() {
  const any = a => a[Math.random() * a.length | 0], maybe = (a, n) => Math.random() < n ? any(a) : undefined, n = any(FOLK), age = any([8, 11, 16, 22, 27, 34, 45, 58, 70]), S = RI.stage; keep5();
  M = { ...M, id: '', from: '', who: '', en: n[0], zh: n[1], age, role: `${cap1(any(JOBS))}, ${age}`, want: any(WANTS), pose: any(['stand', 'walk', 'hold', 'point', 'call', 'raise', 'run']), hold: any(['', '', 'lantern', 'umbrella', 'scroll', 'staff', 'torch']), mood: any(['joy', 'joy', 'calm', 'worry']), set: any(S.SETS), time: any(Object.keys(S.HOURS)),
    look: { style: any(S.STYLES.filter(x => !['monkey', 'pig', 'elder'].includes(x))), wear: any(S.WEAR), skin: any(PAL.skin), hair: age > 55 ? any(['#8d8792', '#e4dfe8']) : any(PAL.hair.slice(0, 5)), cloth: any(PAL.cloth), trim: any(PAL.cloth), pant: any(PAL.cloth), motif: any(PAL.cloth), layer: any(PAL.cloth), hat: maybe(S.LOOK.hat, .4), specs: maybe(S.LOOK.specs, .2), mark: maybe(S.LOOK.mark, .35), beard: age > 24 ? maybe(S.LOOK.beard, .2) : undefined, print: maybe(S.LOOK.print, .6), over: maybe(S.LOOK.over, .4), extra: maybe(S.LOOK.extra, .4), tall: .88 + Math.random() * .26, wide: .86 + Math.random() * .34 } }; CLASH.cloth(); touch5();
}
$('#chrand').onclick = surprise; $('#chundo').onclick = () => { if (chUndo.length) { M = chUndo.pop(); touch5(); } };
$('#chtabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { ctab = b.dataset.tab; $('#chpanel').scrollTop = 0; panel5(); $(`#chtabs [data-tab="${ctab}"]`).focus({ preventScroll: true }); } };
$('#chtabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); ctab = TABS5[(TABS5.indexOf(ctab) + d + TABS5.length) % TABS5.length]; panel5(); $(`#chtabs [data-tab="${ctab}"]`).focus(); };
$('#chpick').onclick = e => {
  const x = e.target.closest('[data-drop]'); if (x) { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; x.onblur = () => picks(); return; } x.onblur = null; const c = chars.find(c => c.id === x.dataset.drop); chars = chars.filter(c => c.id !== x.dataset.drop); store.set('ri.chars', chars); if (M.id === x.dataset.drop) M.id = ''; you(`Deleted the character “${c ? c.en : ''}”`); picks(); return; }
  const b = e.target.closest('[data-pick]'); if (!b) return; const v = b.dataset.pick;
  if (v === 'new') { load5({ id: '', en: '', zh: '', age: 20, role: '', want: '', look: { style: 'plain', wear: 'tunic', cloth: '#2f7f86', trim: '#ffd42e', pant: '#241d3a' } }); CLASH.cloth(); ctab = 'Person'; }
  else { const [a, id] = [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1)]; load5(a === 'my' ? { ...chars.find(c => c.id === id), mine: 1 } : { ...load0(a).characters.find(c => c.id === id), from: a }); if (a !== 'my') $('#chstory').value = a; }
  target5(); touch5(); $('#chmsg').textContent = ''; $('#chtop').scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
};
$('#chpanel').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, q = d.set ? `[data-set="${d.set}"][data-v="${d.v}"]` : d.ink ? `[data-ink="${d.ink}"][data-v="${d.v}"]` : `[data-do="${d.do}"][data-v="${d.v}"]`; keep5(); if (d.set) { if (d.v) M.look[d.set] = d.v; else delete M.look[d.set]; } else if (d.ink) { M.look[d.ink] = d.v; CLASH[d.ink]?.(); } else M[d.do] = d.v; touch5(); $('#chpanel ' + q)?.focus({ preventScroll: true }); };
$('#chpanel').oninput = e => { const x = e.target, d = x.dataset; if (d.f) { M[d.f] = x.value; $('#chname').innerHTML = `<b lang="zh">${esc(M.zh)}</b><span>${esc(M.en || 'No name yet')}</span>`; } else if (d.sl) { if (!x._k) { keep5(); x._k = 1; } if (d.sl === 'age') M.age = +x.value; else M.look[d.sl] = +x.value; x.nextElementSibling.textContent = d.sl === 'age' ? x.value : pct(+x.value); stage5(); } else if (d.any) { if (!x._k) { keep5(); x._k = 1; } M.look[d.any] = x.value; CLASH[d.any]?.(); x.parentNode.style.background = x.value; stage5(); } $('#chundo').disabled = !chUndo.length; };
$('#chpanel').onchange = e => { if (e.target.dataset.any || e.target.dataset.sl) { const d = e.target.dataset, q = d.any ? `[data-any="${d.any}"]` : `[data-sl="${d.sl}"]`; panel5(); $('#chpanel ' + q)?.focus({ preventScroll: true }); } };
$('#chstory').onchange = target5;
function save5(quiet) {
  if (!M.en.trim()) { ctab = 'Person'; panel5(); $('#chpanel [data-f=en]').focus(); $('#chmsg').textContent = 'Give them a name first.'; return null; }
  const c = { id: M.id || 'my' + Date.now().toString(36), en: M.en.trim(), zh: (M.zh || M.en).trim(), age: M.age, role: M.role.trim() || `${M.age} years old`, want: M.want.trim(), p: 'i', look: RI.stage.cleanLook(M.look) }; const i = chars.findIndex(x => x.id === c.id); if (i < 0) chars.unshift(c); else chars[i] = c; M.id = c.id;
  if (!store.set('ri.chars', chars)) { $('#chmsg').textContent = FULL; return null; } picks(); if (!quiet) { $('#chmsg').textContent = `${c.en} is saved with your characters.`; toast(`Saved ${c.en}.`); } you(`Saved the character “${c.en}”`); return c;
}
$('#chsave').onclick = () => save5();
$('#chnew').onclick = () => { const c = save5(1); if (!c) return; const b = brief(); store.set('ri.brief', { ...b, cast: [c.id, ...(b.cast || []).filter(x => x !== c.id)].slice(0, 3) }); castPick = [c.id, ...castPick.filter(x => x !== c.id)].slice(0, 3); location.hash = 'make'; };
// Put this look on someone in a finished story, everywhere at once. With the name too, every line that says the old one changes
$('#chput').onclick = () => {
  const q = load0($('#chstory').value), id = $('#chwho').value, old = q.characters.find(c => c.id === id); if (!old) return; const named = $('#chrename').checked; if (named && !M.en.trim()) { ctab = 'Person'; panel5(); $('#chmsg').textContent = 'Give them a name first.'; return; }
  open(q); push(); const was = { en: old.en, zh: old.zh }, who = p.characters.find(c => c.id === id); who.look = RI.stage.cleanLook(M.look); who.age = M.age; let hits = 0;
  if (named && (M.en.trim() !== was.en || (M.zh || M.en).trim() !== was.zh)) { const en = M.en.trim(), zh = (M.zh || M.en).trim(), rx = new RegExp(`(^|[^\\p{L}])${was.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu'), fix = (t, l) => { if (typeof t !== 'string') return t; if (!(l === 'zh' ? was.zh : was.en)?.trim()) return t; const n = l === 'zh' ? t.split(was.zh).join(zh) : t.replace(rx, (m, a) => a + en); if (n !== t) hits++; return n; }; who.en = en; who.zh = zh; if (M.role.trim()) who.role = M.role.trim(); if (M.want.trim()) who.want = M.want.trim(); for (const x of RI.allLines(p)) { for (const l of ['zh', 'en', 'pt']) x.l[l] = fix(x.l[l], l); if (x.l.note) x.l.note = fix(fix(x.l.note, 'en'), 'zh'); } for (const c of p.characters) if (c !== who) c.want = fix(c.want, 'en'); for (const o of [p.title, p.logline, p.spirit]) if (o) for (const l of ['zh', 'en', 'pt']) if (o[l]) o[l] = fix(o[l], l); p.rules = (p.rules || []).map(t => fix(t, 'en')); for (const e of p.episodes) { for (const l of ['zh', 'en', 'pt']) if (e.title[l]) e.title[l] = fix(e.title[l], l); for (const s of e.scenes) for (const h of s.shots) for (const k of ['alt', 'move', 'sound']) h[k] = fix(h[k], 'en'); } }
  const n = RI.timeline(p).filter(x => x.shot.stage.items.some(i => i.c === id)).length; log('cast', `${was.en}’s look changed${named ? `, now called ${who.en}` : ''}`); save(); tell({ who: 'code', tool: 'guofeng_draw', state: 'ok', text: `Drew ${who.en} again in ${many(n, 'shot')}${hits ? ` and changed the name in ${many(hits, 'place')}` : ''}.` });
  flash.msg = `${who.en} has a new look in ${many(n, 'shot')}. Undo it on the Script page.`; checked(); if (location.hash === '#film') route(); else location.hash = 'film';
};
const editLook = id => { const c = p.characters.find(c => c.id === id); if (!c || !c.look) return; load5({ ...c, from: p.id }); ctab = 'Clothes'; location.hash = 'characters'; };

/* ---------- make a story ---------- */
let opened = '';
const GSAY = { drama: '3 episodes, about a minute each', picture: 'To read out loud', video: 'About a minute long', podcast: 'Just voices and sound', comic: 'Panels and speech bubbles' };
const setForm = (b, persist = true) => { for (const n of ['pack', 'genre', 'audience', 'market']) { const r = $(`[name=${n}][value="${b[n]}"]`); if (r) r.checked = true; } if (persist) store.set('ri.brief', brief()); };
function start() {
  const f = { pack: 'taihang', genre: 'drama', audience: 'teen', market: 'uk', ...((ROLES[role] || [])[3] || {}), ...(store.get('ri.brief') || {}) };
  $('#packs').innerHTML = Object.keys(SHORT).map(id => `<label><input type="radio" name="pack" value="${id}" aria-label="${esc(SHORT[id][1])}"><span class="tk">${baked(id, '')}</span></label>`).join('');
  const opt = (name, o, sub) => $('#o-' + name).innerHTML = Object.entries(o).map(([k, v]) => `<label><input type="radio" name="${name}" value="${k}"><b>${esc(v.en)}</b><span>${sub(k, v)}</span></label>`).join('');
  opt('genre', RI.genres, k => GSAY[k] || ''); opt('audience', RI.audiences, (k, v) => `<span lang="zh">${v.zh}</span>`); opt('market', RI.markets, (k, v) => `<span lang="zh">${v.zh}</span>`);
  $('[name=pack]').checked = $('[name=genre]').checked = $('[name=audience]').checked = $('[name=market]').checked = true; setForm(f, false);
  castPick = (f.cast || []).filter(id => chars.some(c => c.id === id)); $('#f-angle').value = f.angle || ''; $('#f-own').value = f.own || ''; $('#notes').value = f.notes || ''; $('#research').open = !!f.notes;
  $('#brief').onchange = () => { store.set('ri.brief', brief()); makePage(); }; $('#brief').oninput = () => store.set('ri.brief', brief());
}
let castPick = [];
const brief = () => { const v = n => ($(`[name=${n}]:checked`) || {}).value; return { cast: castPick, pack: v('pack'), own: $('#f-own').value.trim(), notes: $('#notes').value.trim(), genre: v('genre'), audience: v('audience'), market: v('market'), angle: $('#f-angle').value.trim() }; };
const preset = (pack, angle) => { setForm({ ...brief(), pack }); $('#f-angle').value = angle || ''; store.set('ri.brief', brief()); location.hash = 'make'; };
const argued = fs => fs.filter(f => f.s === 'conflict' || f.s === 'settled').length;
function castRow() { castPick = castPick.filter(id => chars.some(c => c.id === id)); $('#mycast').innerHTML = chars.map(c => `<button type="button" class="pk" data-cast="${esc(c.id)}" aria-pressed="${castPick.includes(c.id)}"><span class="pv">${RI.stage.portrait(c, { mood: 'joy', box: c.age < 14 ? '-56 -262 112 112' : '-74 -350 148 148' })}</span><b>${esc(c.en)}</b></button>`).join('') + '<a class="pk new" href="#characters"><span class="pv">+</span><b>Make one</b></a>'; $('#castsay').textContent = castPick.length ? `${castPick.map(id => chars.find(c => c.id === id).en).join(', ')} will be in it, looking exactly as you made them.` : chars.length ? 'Pick up to 3, or leave it to the writer.' : 'Leave this empty and the AI will choose, or make your own.'; }
$('#mycast').onclick = e => { const b = e.target.closest('[data-cast]'); if (!b) return; const id = b.dataset.cast; if (castPick.includes(id)) castPick = castPick.filter(x => x !== id); else if (castPick.length < 3) castPick.push(id); else { $('#castsay').textContent = 'Three is the most. Take one out first.'; return; } store.set('ri.brief', brief()); castRow(); $(`[data-cast="${id}"]`).focus({ preventScroll: true }); };
function makePage() {
  const b = brief(), k = RI.packs[b.pack], g = RI.genres[b.genre], m = RI.markets[b.market], fs = k ? Object.values(k.facts) : []; room(ROOM[b.pack]); $('#ownrow').hidden = !!k; $('#runnote').textContent = '';
  $('#todo').innerHTML = [k ? `We read ${fs.length} facts from ${Object.keys(k.sources).length} sources.` : 'We search the web for facts, or use the notes you paste in.', `The AI writes ${g.parts === 1 ? 'it' : many(g.parts, g.unit.toLowerCase())} in Chinese, English and Portuguese.`, 'We check every line and send mistakes back to be fixed.', `We draw the pictures and look for anything that could be a problem in ${esc(m.en === 'United Kingdom' ? 'the UK' : m.en === 'United States' ? 'the US' : m.en)}.`].map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('');
  castRow(); $('#ideas').innerHTML = (ANGLES[b.pack] || []).map(a => `<button type="button" data-idea="${esc(a)}">${esc(a)}</button>`).join('');
  if (opened !== b.pack || !$('#ppic .lay')) { opened = b.pack; const [s, c] = scene0(b.pack); wet($('#ppic'), s.stage); lay($('#ppic'), RI.stage.frame(s, c, { aspect: '16:9' })); }
}
$('#ideas').onclick = e => { const b = e.target.closest('[data-idea]'); if (b) { $('#f-angle').value = b.dataset.idea; store.set('ri.brief', brief()); $('#f-angle').focus(); } };
function system() {
  const s = RI.sample, ln = (a, b, d) => s.episodes[a].scenes[b].lines[d], M = [['a', 'From a source', 'The sources we have agree on this. You should still read them yourself. (In the files you download, this is called “attested”.)', ln(2, 1, 0)], ['d', 'Argued over', 'The sources disagree, or only one of them says it. You can use it in a story, but don’t present it as fact. (In the files, “disputed”.)', ln(0, 1, 0)], ['i', 'Made up', 'The writer invented this for the story. It isn’t history, and somebody may own it. (In the files, “invented”.)', ln(2, 2, 3)]];
  $('#marks').innerHTML = M.map(([m, n, d, l]) => `<div class="row mrk">${mk(m)}<div><h3>${n}</h3><p style="margin-top:4px">${d}</p></div><div><q><span lang="zh">${esc(l.zh)}</span><span>${esc(l.en)}</span></q><p class="n">${l.note ? esc(l.note) : 'Cho is our character, so this line belongs to the writer.'}</p></div></div>`).join('');
}
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (!j || !Array.isArray(j.episodes) || !Array.isArray(j.characters) || !j.title) throw 0; if(!Object.hasOwn(RI.packs,j.pack)) {
      const data=j.packData;
      if(j.pack!=='web' || !data?.facts || !data?.sources) throw 0;
      data.kind='unclear';data.deny=[];data.claims=[];data.text='';
      for(const fact of Object.values(data.facts)) {
        if(!Array.isArray(fact.src) || typeof fact.en!=='string' || fact.src.some(id=>typeof id!=='string'||!Object.hasOwn(data.sources,id))) throw 0;
        fact.nums=fact.en.match(/\d+/g)||[];
        fact.s='web';
      }
    }
    if(!Object.hasOwn(RI.markets,j.market) || !Object.hasOwn(RI.genres,j.genre) || !Object.hasOwn(RI.audiences,j.audience)) throw 0;
    for(const k of ['commission','feedback','visualChecks']) if(j[k] && (typeof j[k]!=='object'||Array.isArray(j[k])))delete j[k];
    if(j.commission?.records && (typeof j.commission.records!=='object'||Array.isArray(j.commission.records)))delete j.commission.records;
    const { project: q } = RI.normalise(j);
    if(!q.episodes.every(e=>e.scenes.length && e.scenes.every(s=>s.lines.length && s.shots.length)))throw 0; if (!RI.timeline(q).length) throw 0; q.edits = (Array.isArray(j.edits) ? j.edits : []).map(x => ({ at: String(x.at), line: String(x.line), what: String(x.what) })); q.id = 'file-' + Date.now().toString(36); open(q); const ok = save(); location.hash = 'film'; if (!ok) flash.msg = FULL; }
  catch { $('#shelfnote').textContent = 'That isn’t a Red Inkstone story. Look for the .json file you downloaded from Share.'; }
};
const projects = () => { $('#story').textContent = p.title.en; };

/* ---------- script ---------- */
const srcLinks = cites => { const k = RI.packOf(p), ids = [...new Set(cites.flatMap(c => k.facts[c]?.src||[]))]; return ids.map(i => k.sources[i] && /^https:\/\//.test(k.sources[i].url) ? `<a href="${esc(k.sources[i].url)}" target="_blank" rel="noopener" title="${esc(k.sources[i].t)}">${esc(short(k.sources[i].by))}</a>` : '').filter(Boolean).join(', '); };
const short = s => ({ 'HKSAR Government': 'ICH Office', 'The Education University of Hong Kong': 'EdUHK', 'CUHK Department of English': 'CUHK', 'Cathay, interviews with the troupe': 'Cathay', 'Hong Kong Free Press / AFP': 'HKFP', 'The Young Reporter, HKBU': 'HKBU', 'Marie Claire Taiwan': 'Marie Claire', 'CUHK Institute of Chinese Studies': 'CUHK', 'Education Bureau, HKSAR': 'EDB' }[s] || s);
let nowScene = '', eye = null;
function summary(ab) {
  const F = [['logline', 'Summary'], ['spirit', 'Main idea']];
  $('#about2').innerHTML = `<details ${ab.length ? 'open' : ''}><summary>Edit the summary and main idea</summary>${ab.map(i => `<p class="bug">${esc(i.msg)} ${esc(i.fix || '')}</p>`).join('')}${F.map(([k, n]) => `<label>${n}<textarea rows="2" data-sum="${k}" class="${cls(lang)}">${esc(L(p[k] || {}))}</textarea></label>`).join('')}</details>`;
}
$('#about2').onchange = e => { const k = e.target.dataset.sum, v = e.target.value.trim(); if (!k || !v || v === L(p[k] || {})) return; push(); const old = L(p[k] || {}); p[k] = { ...p[k], [lang]: v }; log(k === 'logline' ? 'summary' : 'main idea', `${LANG[lang]} rewritten from “${old}” to “${v}”`); save(); script(); checked(); };
function selectScene(id, reveal) {
  const picker = $('#scope');
  if (sceneId !== id) revising?.abort();
  picker.value = id;
  sceneId = picker.value;
  const buttons = $$('[data-scene]');
  for (const button of buttons) {
    const selected = button.dataset.scene === sceneId;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? 'Changing this scene' : 'Change this scene';
  }
  const section = buttons.find(b => b.dataset.scene === sceneId)?.closest('.scene');
  if (section) {
    if (reveal) section.scrollIntoView({ block:'start' });
    lookAt(section.querySelector('.ln'));
  } else if (reveal) watch();
}
$('#scope').onchange = e => selectScene(e.target.value, true);
function script() {
  nowScene = '';
  const e = p.episodes.find(x => x.n === ep) || p.episodes[0]; ep = e.n; const r = RI.rights(p), iss = issues(), bad = Object.keys(iss).length;
  room(FIELD[(ep - 1) % 4]); projects(); $('#se').textContent = L(e.title); $('#se').className = cls(lang);
  $('#key').innerHTML = ['a', 'd', 'i'].map(m => `<span>${mk(m)}${r.count[m]} ${MK[m].toLowerCase()}</span>`).join('');
  seg($('#eps'), Object.fromEntries(p.episodes.map(x => [x.n, `${unit()} ${x.n}`])), ep, k => { ep = +k; sceneId = ''; editing = null; script(); scrollTo(0, 0); }); $('#eps').hidden = p.episodes.length < 2;
  const ab = RI.about(p), sum = ab.length ? (bad ? 'So does the summary.' : 'The summary needs fixing.') : '';
  $('#status').textContent = flash.msg || (bad || sum ? [bad ? `${bad} line${bad > 1 ? 's' : ''} need${bad > 1 ? '' : 's'} fixing.` : '', sum].filter(Boolean).join(' ') : 'We didn’t find any mistakes. Read the sources yourself before you publish.'); $('#status').style.color = (bad || sum) && !flash.msg ? 'var(--proof)' : '';
  summary(ab);
  $('#scope').replaceChildren(new Option('All scenes', ''), ...e.scenes.map((s,i) => {
    const id = `${ep}.${i+1}`;
    return new Option(`Scene ${id}: ${L(s.place)}`, id);
  }));
  if(!revising)$('#askInfo').textContent='';
  $('#ask').placeholder = innerWidth < 540 ? 'Ask for a change' : isSample() ? 'Make it stormy. Give Cho a yellow coat.' : 'Change the words, weather or clothes';
  $('#undo').hidden = !undo.length; $('#plant').hidden = !isSample();
  $('#lines').innerHTML = e.scenes.map((s, si) => `<section class="scene"><div class="sceneHead"><h2><span class="${cls(lang)}">${esc(L(s.place))}</span>, ${esc(lang === 'en' ? s.time.en.toLowerCase() : L(s.time))}</h2><button class="scenePick" type="button" data-scene="${ep}.${si+1}"></button></div>` + s.lines.map((l, li) => {
    const id = `${e.n}.${si + 1}.${li + 1}`, b = iss[id], who = l.t === 'd' ? RI.nameOf(p, l.who, lang) : '', src = srcLinks(l.cite || []);
    const evidence = (l.cite||[]).map(key=>RI.packOf(p).facts[key]).filter(Boolean)
      .map(f=>'<p><b>'+esc((FS[f.s]||['','Source'])[1])+'.</b> '+esc(f.en)+'</p>').join('');
    const evidencePanel=evidence?'<details class="evidence"><summary>What the sources say</summary>'+evidence+'</details>':'';
    const note = b ? b.map(x => `<p class="bug">${esc(RI.plain(x.msg))}${x.fix ? ` ${esc(RI.plain(x.fix))}` : ''}</p>`).join('') : `${l.note ? `<p>${esc(l.note)}</p>` : ''}${src ? `<p>${l.p === 'd' ? 'Compare' : 'From'} ${src}</p>` : ''}`;
    return `<div class="ln ${b ? 'bad' : ''}" id="l-${id}" data-s="${si}" data-l="${li}"><button class="mark" data-mark="${id}" title="${MK[l.p]}. Click to change" aria-label="${MK[l.p]}. Click to change">${mk(l.p)}</button><div class="body">${who ? `<span class="who ${cls(lang)}">${esc(who)}</span>` : ''}${editing === id ? `<label class="sr" for="edt">Edit line</label><textarea id="edt" class="${cls(lang)}">${esc(L(l))}</textarea><label class="spk">Speaker <select id="edw"><option value="">Nobody, it’s an action</option>${p.characters.map(c => `<option value="${esc(c.id)}" ${l.t === 'd' && l.who === c.id ? 'selected' : ''}>${esc(RI.nameOf(p, c.id, 'en'))}</option>`).join('')}</select></label><div style="display:flex;gap:18px;margin-top:8px"><button type="button" class="btn sm" data-save="${id}">Save</button><button class="txt" data-cancel>Cancel</button></div>` : `<p class="t ${cls(lang)} ${l.t === 'a' ? 'act' : ''}" ${lang !== 'en' ? `lang="${lang === 'zh' ? 'zh-HK' : 'pt'}"` : ''}>${esc(L(l))}</p>`}</div><div class="note">${note}${evidencePanel}</div>${editing === id ? '' : `<button class="txt ed" data-edit="${id}">Edit</button>`}</div>`;
  }).join('') + '</section>').join('');
  flash = {}; selectScene(sceneId, false); watch();
}
// The picture beside the script follows the line you are reading
function lookAt(row) {
  if (!row || (sceneId && sceneId !== `${ep}.${+row.dataset.s + 1}`)) return;
  $$('.ln.now').forEach(x => x.classList.remove('now')); row.classList.add('now'); const s = p.episodes[ep - 1].scenes[+row.dataset.s], li = +row.dataset.l, i = Math.max(0, s.shots.findIndex(h => (h.lines || []).includes(li))), h = s.shots[i]; if (!h) return;
  const key = `${p.id}.${ep}.${row.dataset.s}.${i}.${shape()}`; $('#from').dataset.id = `${ep}.${+row.dataset.s + 1}${String.fromCharCode(65 + i)}`; $('#slug').textContent = `${s.place.en}, ${s.time.en.toLowerCase()}`; if (key === nowScene) return;
  nowScene = key; const box = $('#spic'), wide = innerWidth > 1080; wet(box, h.stage); const art=lay(box, RI.stage.frame(h, cast(), { aspect: '16:9' }));
  if(wide && art)art.setAttribute('preserveAspectRatio','xMidYMid meet');
}
function watch() { eye && eye.disconnect(); if (innerWidth > 1080 || scrollY < 10) lookAt($('.ln')); eye = new IntersectionObserver(es => { const v = es.filter(x => x.isIntersecting).pop(); if (v && scrollY > 10) lookAt(v.target); }, { rootMargin: innerWidth > 1080 ? '-38% 0px -58% 0px' : '-52% 0px -44% 0px' }); $$('.ln').forEach(x => eye.observe(x)); }
$('#lines').addEventListener('focusin', e => lookAt(e.target.closest('.ln'))); $('#lines').addEventListener('mouseover', e => { if (innerWidth > 1080) lookAt(e.target.closest('.ln')); });
$('#from').onclick = () => theatre(Math.max(0, RI.timeline(p).findIndex(x => x.id === $('#from').dataset.id)), true);
const find = id => RI.allLines(p).find(x => x.id === id), push = () => { undo.push(clone(p)); if (undo.length > 30) undo.shift(); };
const log = (line, what) => { p.edits = p.edits || []; const d = new Date(); you(`${/^\d/.test(line) ? 'Line ' + line : 'The ' + line}: ${what}`); p.edits.push({ at: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, line, what }); };
$('#lines').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.scene) {
    selectScene(sceneId === d.scene ? '' : d.scene, true);
    $('#ask').focus({preventScroll:true});
  }
  else if (d.edit) { editing = d.edit; script(); $('#edt').focus(); }
  else if ('cancel' in d) { editing = null; script(); }
  else if (d.save) { const v = $('#edt').value.trim(), w = $('#edw').value, was = find(d.save).l, text = v && v !== L(was), who = w !== (was.t === 'd' ? was.who : ''); if (text || who) { push(); const x = find(d.save); if (text) { log(d.save, `${LANG[lang]} rewritten from “${L(x.l)}” to “${v}”`); x.l[lang] = v; } if (who) { x.l.t = w ? 'd' : 'a'; if (w) { x.l.who = w; if (x.s && x.s.cast && !x.s.cast.includes(w)) x.s.cast.push(w); } else delete x.l.who; log(d.save, w ? `Speaker set to ${RI.nameOf(p, w, 'en')}` : 'Changed from speech to action'); } save(); editing = null; script(); checked(); } else { editing = null; script(); } }
  else if (d.mark) { const x = find(d.mark), n = { a: 'd', d: 'i', i: 'a' }[x.l.p]; push(); log(d.mark, `Mark changed from ${MK[x.l.p].toLowerCase()} to ${MK[n].toLowerCase()}`); x.l.p = n; save(); flash.msg = `Line ${d.mark} is now ${MK[n].toLowerCase()}.`; script(); checked(); const m = $(`[data-mark="${d.mark}"]`); m && m.focus({ preventScroll: true }); }
};
$('#undo').onclick = () => { const {feedback,commission,visualChecks}=p; p = undo.pop(); Object.assign(p,{feedback,commission,visualChecks}); save(); editing = null; script(); you('Undid the last change'); checked(); };
// Four realistic mistakes: a unit slip from real press coverage, a contested count, a broken custom, an anachronism
$('#plant').onclick = () => {
  push(); ep = 3; sceneId = ''; editing = null; const q = p.episodes[2].scenes; Object.assign(q[1].lines[0], { en: 'A 67-foot dragon, planted with 72,000 sticks of incense, catches light one point at a time.', zh: '六十七呎長的火龍，插滿七萬二千枝香，一點一點亮起。', pt: 'Um dragão de 67 pés, cravado com 72.000 paus de incenso, acende-se ponto a ponto.', cite: ['length', 'incense'], p: 'a' });
  Object.assign(q[1].lines[3], { zh: '阿草抬起火龍，咬着手電筒。', en: 'Cho carries the dragon, a flashlight between her teeth.', pt: 'Cho carrega o dragão, com uma lanterna elétrica entre os dentes.' }); script(); const n = Object.values(issues()).flat().length; you('Planted four mistakes in two lines'); checked();
  $('#status').textContent = `We added 4 mistakes to 2 lines, and the checks spotted ${n} problems. Press Undo to put it back.`; $('#status').style.color = 'var(--proof)'; $('#l-3\\.2\\.1').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
};
const NOPE = () => window.claude && claude.standalone ? 'No AI is connected, so we can’t write anything new. You can still watch and edit every story. (If you run the server: stop it, run “npm run setup”, then start it again.)' : 'You need to be signed in to write something new. You can still watch and edit every story here.';
const errText = e => ({ rate_limited: `${AI()} is busy, or you’ve reached your limit. Wait a few minutes and try again.`, not_granted: 'You said no to using the AI. Press the button again if you change your mind.' }[e && e.code] || (e && e.message) || 'Something went wrong. Please try again.');
// Interactive, local preview. Changes are applied only after explicit confirmation.
function direct(q, selected, example=false) {
  const sequence=RI.timeline(q);
  const hasActor=t=>t.shot.stage.items.some(x=>x.c && q.characters.some(c=>c.id===x.c && c.look));
  const t=sequence.find(x=>x.id===selected) || sequence.find(hasActor) || sequence[0];
  if(!t)return;
  const scene=t.id.slice(0,-1), actors=q.characters.filter(c=>c.look && t.shot.stage.items.some(x=>x.c===c.id));
  const before=JSON.stringify(q);
  const dlg=$('#direct'), actor=$('#dirActor'), split=$('#dirSplit');
  let changes=[], preview=q, weather='', colors={}, moods={};
  for(const id of ['#dirAct','#dirWardrobe']) $(id).hidden=!actors.length;
  actor.replaceChildren(...actors.map(c=>new Option(c.en,c.id)));
  const sceneCount=sequence.filter(x=>x.scene===t.scene).length;
  $('#dirTitle').textContent=q.title.en;
  $('#dirShot').textContent=t.id+'  ·  '+t.scene.place.en;
  const render=(project,frame)=>RI.stage.frame(frame,cast(project),{aspect:'16:9'});
  $('#oldArt').innerHTML=render(q,t.shot);
  const palette=[['Original','conic-gradient(#e05d3b,#ffce44,#77c8c0,#a889da,#e05d3b)'],['Saffron','#ffd032'],['Vermilion','#e74e3d'],['Jade','#31bb97'],['Indigo','#7075e3'],['Ivory','#ffedce']];
  const choices=(id,list,cur,change)=>{
    const wrap=$(id);
    wrap.replaceChildren(...list.map(([label,value])=>{
      const button=document.createElement('button');
      button.type='button';button.setAttribute('aria-pressed',String(cur===value));
      if(id==='#dirColors'){
        button.setAttribute('aria-label',label);button.title=label;
        button.style.setProperty('--color',value);
      } else button.textContent=label;
      button.onclick=()=>{change(value);drawPreview();wrap.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};
      return button;
    }));
  };
  function divide() {
    $('#dirFrame').style.setProperty('--cut',split.value+'%');
    $('.dirBefore').hidden=+split.value<24;
    $('.dirAfter').hidden=+split.value>76;
  }
  function drawPreview() {
    const c=actors.find(x=>x.id===actor.value);
    choices('#dirLight',[['Original',''],['Storm','storm'],['Sunrise','dawn'],['Day','day'],['Dusk','dusk'],['Night','night']],weather,v=>weather=v);
    if(c){
      const original=palette[0][1];
      choices('#dirColors',palette,colors[c.id]||original,v=>{if(v===original)delete colors[c.id];else colors[c.id]=v;});
      choices('#dirMood',[['Original',''],['Happy','joy'],['Worried','worry'],['Shout','shout']],moods[c.id]||'',v=>{if(v)moods[c.id]=v;else delete moods[c.id];});
      $('#dirCount').textContent=c.en+' appears in '+many(sequence.filter(x=>x.shot.stage.items.some(a=>a.c===c.id)).length,'shot')+'. The costume follows every appearance.';
    }
    preview=clone(q);
    const plan={scenes:weather?[{id:scene,time:weather}]:[],
      cast:Object.entries(colors).map(([id,cloth])=>({id,cloth})),
      acting:Object.entries(moods).map(([who,mood])=>({shot:t.id,who,mood}))};
    changes=RI.agent.redraw(preview,plan,t.ep.n,scene);
    $('#newArt').innerHTML=render(preview,RI.timeline(preview).find(x=>x.id===t.id).shot);
    $('#dirSave').disabled=!changes.length;
    $('#dirReset').disabled=!changes.length;
    $('#dirInfo').textContent=changes.length?many(changes.length,'visual change')+' · Script stays as written.': 'Try a new look. Nothing changes until you apply it.';
    $('#dirLight').setAttribute('aria-label','Lighting for '+many(sceneCount,'shot'));
    if(+split.value>83) split.value='40';
    divide();
  }
  actor.onchange=drawPreview;
  split.oninput=divide;split.value='40';
  if(example) {
    weather=t.shot.stage.time==='storm'?'dawn':'storm';
    if(actors[0])colors[actors[0].id]=actors[0].look.cloth===palette[1][1]?palette[3][1]:palette[1][1];
  }
  $('#dirReset').onclick=()=>{colors={};moods={};weather='';drawPreview();};
  $('#dirClose').onclick=()=>dlg.close();
  $('#dirSave').onclick=()=>{
    if (!changes.length)return;
    if(view==='start')open(q);
    if(JSON.stringify(p)!==before){dlg.close();toast('The story changed. Open the shot again.');return;}
    push();p=preview;ep=t.ep.n;sceneId=scene;editing=null;
    log('pictures',changes.map(x=>x.label).join('. '));
    const ok=save();
    dlg.close();
    const reveal=()=>{
      selectScene(scene,true);
      const line=document.getElementById('l-'+scene+'.'+((t.shot.lines[0]??0)+1));
      if(line){line.scrollIntoView({block:'center'});lookAt(line);}
      toast(ok?'Changes saved in this browser.':FULL);
    };
    if(view==='script'){script();reveal();}
    else{location.hash='script';window.addEventListener('hashchange',reveal,{once:true});}
  };
  drawPreview();dlg.showModal();
}
$('#directHome').onclick=()=>{
  const q=load0(FEAT[feat]);
  direct(q,q.id===RI.sample.id?'3.2C':'',true);
};
$('#tryPreview').onclick=()=>direct(p,$('#from').dataset.id);
$('#directFilm').onclick=()=>{
  const id=T[shot]?.id;$('#thx').click();direct(p,id);
};
$('#introReplay').onclick=()=>replayRun();
$('#quickReplay').onclick=()=>replayRun();
$('#resumeStudio').onclick=()=>{location.hash='script';};

let revising=null;
function compareEdits(r,request,baseline) {
  const dialog=$('#compare'), byId=new Map(RI.allLines(r.project).map(x=>[x.id,x.l]));
  const checks=[...RI.verify(r.project),...RI.consistency(r.project).issues,...RI.form(r.project).issues];
  const T0=RI.timeline(p), T1=RI.timeline(r.project), c0=cast(p), c1=cast(r.project), shot=(T,c,id)=>RI.stage.frame(T.find(x=>x.id===id).shot,c,{aspect:'16:9'});
  $('#compareTitle').textContent='Do you like '+(r.changed.length+r.drawn.length===1?'this change?':'these '+(r.changed.length+r.drawn.length)+' changes?');
  $('#reply').textContent=r.reply;
  $('#diff').innerHTML=r.drawn.map(d=>'<article><small>'+esc(d.label)+'</small><div class="two"><figure><div class="fr pap">'+shot(T0,c0,d.shot)+'</div><figcaption>Before</figcaption></figure><figure><div class="fr pap">'+shot(T1,c1,d.shot)+'</div><figcaption>After</figcaption></figure></div></article>').join('')+r.changed.map(id=>{
    const old=find(id).l, next=byId.get(id);
    const lines=l=>'<p class="old">'+esc(L(old,l))+'</p><p class="new">'+esc(L(next,l))+'</p>';
    return '<article><small>Line '+esc(id)+(old.p===next.p?'':'. Was “'+MK[old.p].toLowerCase()+'”, now “'+MK[next.p].toLowerCase()+'”')+'</small>'+lines(lang)+
      '<details><summary>Other languages</summary>'+Object.keys(LANG).filter(l=>l!==lang).map(l=>lines(l)).join('')+'</details>'+
      checks.filter(x=>x.line===id).map(x=>'<p class="warn">'+esc(RI.plain(x.msg))+'</p>').join('')+'</article>';
  }).join('');
  $('#discard').onclick=()=>dialog.close();
  $('#applyChanges').onclick=()=>{
    dialog.close();
    if(JSON.stringify(p)!==baseline) { $('#status').textContent='You changed the story while we were working. Please ask again.';return; }
    push(); p=r.project; log(r.changed.join(', ')||'pictures','Changed by '+AI()+' because you asked: '+request);
    flash.msg=[r.changed.length&&many(r.changed.length,'line')+' changed',r.drawn.length&&many(r.drawn.length,'picture change')+' made'].filter(Boolean).join(', ')+'. Press Undo to go back.';
    if(r.drawn.length)tell({who:'code',tool:'guofeng_draw',state:'ok',text:'Drew the pictures again: '+r.drawn.map(d=>d.label).join('. ')+'.'});
    save(); $('#ask').value=''; editing=null; script(); checked();
    const first=r.changed[0]||r.drawn.map(d=>d.line||d.shot.replace(/[A-Z]$/,'.1'))[0]; if(first)document.getElementById('l-'+first)?.scrollIntoView({block:'center'});
  };
  dialog.showModal(); dialog.scrollTop=0;
}
$('#askf').onsubmit=async e=>{
  e.preventDefault();
  if (revising) {revising.abort();return;}
  const request=$('#ask').value.trim();
  if(!request)return $('#ask').focus();
  if(!cap.sample){$('#status').textContent=NOPE();return;}
  const baseline=JSON.stringify(p), part=ep, target=sceneId;
  const ctrl=revising=new AbortController(), told=tell({who:'ai',by:AI(),text:`Asked for a change: “${request}”`}), t1=performance.now();
  $('#askb').textContent='Cancel';$('#ask').readOnly=true;
  const info=$('#askInfo');
  const progress=()=>{
    const seconds=Math.floor((performance.now()-t1)/1000);
    info.textContent=seconds<12?'Preparing a preview · '+seconds+'s':'Waiting for '+AI()+' · '+seconds+'s. You can cancel without changing the script.';
  };
  progress();
  const ticker=setInterval(progress,1000);
  $('#status').textContent=AI()+' is working on it…';
  try {
    const r=await RI.agent.revise(cap.sample, JSON.parse(baseline), part, request, ctrl.signal, target);
    told({ms:performance.now()-t1,detail:[r.reply,...r.drawn.map(d=>d.label),...r.changed.map(id=>'Line '+id+' would change')]});
    if(ctrl.signal.aborted || view!=='script')return;
    if(JSON.stringify(p)!==baseline || part!==ep){$('#status').textContent='You changed the script while we were working. Please ask again.';return;}
    if(!r.changed.length&&!r.drawn.length){$('#status').textContent=r.reply||'The AI didn’t suggest any changes.';return;}
    $('#status').textContent='Nothing has changed yet. Pick a version first.';
    compareEdits(r,request,baseline);
  } catch(x) { told({state:'bad',ms:performance.now()-t1,detail:[errText(x)]}); $('#status').textContent=ctrl.signal.aborted?'Cancelled. Nothing changed.':errText(x); }
  finally {
    clearInterval(ticker);
    info.textContent=($('#compare').open||view!=='script')?'':$('#status').textContent;
    revising=null; $('#askb').textContent='Ask '+AI();$('#ask').readOnly=false;
  }
};

/* ---------- the control room: watch it being made ---------- */
const STEPS = [['look', 'Look up facts', 'Reading the sources'], ['world', 'Characters', 'Choosing the characters'], ['write', 'Write', 'Writing'], ['check', 'Check', 'Checking every line'], ['repair', 'Fix', 'Fixing mistakes'], ['draw', 'Draw', 'Drawing the pictures'], ['review', 'Look for problems', 'Checking it’s OK to show'], ['pack', 'Finish', 'Getting the files ready']];
let rushT = 0, lastDraft = null, runLog = [], clockT = 0, t00 = 0, fast = false; const rushStop = () => { clearInterval(rushT); $('#rush').textContent = ''; };
const draftOf = d => { try { return RI.normalise(clone(d)).project; } catch { return null; } };
// Show each finished part while the next one is being written
function rushes(draft) {
  const q = draftOf(draft); if (!q) return; const c = cast(q), n = q.episodes.length, e = q.episodes[n - 1];
  $('#sofar').innerHTML = `<h2>The story so far</h2><p style="margin-top:4px"><b>${esc(q.title.en)}</b> <span lang="zh">${esc(q.title.zh)}</span>. ${esc(q.logline.en)}</p><div class="cs">${q.characters.filter(x => x.look).map((x, i) => `<figure>${RI.stage.portrait(x, { box: x.age < 14 ? '-80 -236 160 160' : '-95 -330 190 190' })}<figcaption>${esc(x.en)}</figcaption></figure>`).join('')}</div>${e ? `<div class="ls"><h3>${gen(q).unit} ${e.n}: ${esc(e.title.en)}</h3>${e.scenes.flatMap(s => s.lines).map((l, i) => `<p style="animation-delay:${Math.min(i * 90, 1400)}ms">${mk(l.p)}<span>${l.t === 'd' ? `<b>${esc(RI.nameOf(q, l.who, 'en'))}</b> ` : ''}${esc(l.en)}</span></p>`).join('')}</div>` : ''}`;
  const R = RI.timeline(q).filter(x => x.ep.n === n); if (!R.length) return; let i = 0;
  const next = () => { const x = R[i++ % R.length], l = x.lines.find(l => l.t === 'd') || x.lines[0]; paint($('#rpic'), x.shot, c, false, .06, '16:9'); $('#rush').textContent = l ? (l.who ? RI.nameOf(q, l.who, 'en') + ': ' : '') + l.en : ''; }; clearInterval(rushT); next(); rushT = setInterval(next, 3600);
}
const counts = (log, draft) => { const s = (f, k) => log.reduce((a, e) => a + (f(e) ? k ? +e[k] || 0 : 1 : 0), 0); return [['Facts read', s(e => e.facts, 'facts')], ['Lines written', draft ? draft.episodes.reduce((a, e) => a + e.scenes.reduce((b, c) => b + c.lines.length, 0), 0) : 0], ['Checks run', s(e => e.found !== undefined)], ['Drafts sent back', s(e => e.state === 'back')], ['Things fixed', s(e => e.fixed, 'fixed')], ['Times we used the AI', s(e => e.who === 'ai')]]; };
const tiles = c => c.map(([n, v]) => `<div><b>${v}</b><span>${n}</span></div>`).join('');
function runView() { if (!job) { history.replaceState(null, '', '#make'); return route(); } show('run'); room(ROOM[job.pack] || ROOM.web); if (lastDraft && job.state !== 'stopped') rushes(lastDraft); }
$('#brief').onsubmit = e => { e.preventDefault(); write(brief()); };
$('#replay').onclick = $('#replay2').onclick = () => replayRun();
// A run carries on while you look at other pages. The pill says how it is going and takes you back.
let job = null;
function pill() {
  const text = { on: $('#runtitle').textContent, stopped: 'The run stopped', ready: 'Your story is ready' }[job && job.state];
  $('#job').hidden = !text || view === 'run'; if (text) $('#jobt').textContent = text; $('#job').dataset.state = job ? job.state : '';
}
$('#job').onclick = () => { if (job && job.state === 'ready') seeIt(); else location.hash = 'run'; };
function seeIt(play) { const {id,replay} = job; job = null; open(load0(id)); flash.fresh = !replay && !shipped(id); autoplay = !!play; if (location.hash === '#film') route(); else location.hash = 'film'; }
$('#seeit').onclick = () => seeIt(true);
$('#fast').onclick = () => { fast = !fast; $('#fast').textContent = fast ? 'Normal speed' : 'Speed up'; };
addEventListener('beforeunload', e => { if (abort && job && !job.replay) e.preventDefault(); });
function write(b, progress = {}) {
  if (abort) { location.hash = 'run'; return; }
  if (b.pack === 'own' && b.notes?.split(/\r?\n/).filter(x => x.trim()).length > 14) { $('#runnote').textContent = 'Use up to 14 research notes.'; return; }
  if (b.pack === 'own' && !b.own) { $('#runnote').textContent = 'Name a subject first.'; return $('#f-own').focus(); }
  if (!cap.sample) { $('#runnote').textContent = cap.ready ? NOPE() : 'Connecting. Try again in a moment.'; return; }
  go(cap.sample, { ...b, cast: (b.cast || []).map(id => chars.find(c => c.id === id)).filter(Boolean).map(clone) }, progress);
}
function replayRun() { if (abort) { location.hash = 'run'; return; } fast = false; $('#fast').textContent = 'Speed up'; go(RI.replay.model(() => fast ? .2 : 1), RI.replay.brief, {}, true); }
async function go(sample, b, progress, replay) {
  const g = RI.genres[b.genre], name = b.base ? b.base.title.en : b.pack === 'own' ? b.own : SHORT[b.pack] ? SHORT[b.pack][1] : 'your story';
  $('#suggestions').hidden = !progress.suggestions; if (progress.suggestions) $('#suggestions').srcdoc = progress.suggestions;
  $('#retry').hidden = $('#seeit').hidden = true; $('#retry').onclick = () => replay ? replayRun() : write(b, progress); $('#runnote').textContent = ''; $('#fast').hidden = !replay; $('#rnote').hidden = !replay; $('#rnote').textContent = replay ? 'This is a replay. The first drafts are real Gemini answers. The better ones were edited later, with AI help. The checks are running right now.' : '';
  room(ROOM[b.pack] || ROOM.web); { const [s, c] = scene0(b.pack); wet($('#rpic'), s.stage); lay($('#rpic'), RI.stage.frame(s, c, { aspect: '16:9' }), true); } rushStop(); $('#runtitle').textContent = 'Starting'; $('#runsub').textContent = `${g.en} about ${name}, for ${RI.audiences[b.audience].en.toLowerCase()}${b.angle ? '. “' + b.angle.replace(/[.]$/, '') + '”' : ''}.`;
  $('#steps').innerHTML = STEPS.map(([i, n]) => `<li data-i="${i}"><b>${n}</b><span></span></li>`).join(''); $('#feed').innerHTML = ''; $('#sofar').innerHTML = ''; $('#stop').textContent = 'Stop';
  abort = new AbortController(); const run = abort; job = { state: 'on', pack: b.pack, replay }; lastDraft = null; runLog = []; $('#stats').innerHTML = tiles(counts(runLog)); t00 = Date.now(); clearInterval(clockT);
  const badge = () => { const s = Math.round((Date.now() - t00) / 1000); $('#live').textContent = `${replay ? 'Replay' : 'Live'} ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }; $('#live').className = 'live'; badge(); clockT = setInterval(badge, 1000);
  you(replay ? 'Started the full run' : `Asked for a ${g.en.toLowerCase()} about ${name}`); if (location.hash === '#run') route(); else location.hash = 'run';
  // The checks take milliseconds. Show them one after another, so people can follow what happened.
  // Retry keeps the provider calls from earlier attempts in the final Making of record.
  if (progress.history?.length) {
    runLog = progress.history.slice();
    $('#feed').innerHTML = runLog.map(item).join('');
  }
  const Q = [], seen = runLog.slice(); let going = false, idle = null; const pump = () => { if (run !== abort) { Q.length = 0; idle?.(); return; } const f = Q.shift(); if (!f) { going = false; idle && idle(); return; } going = true; f(); setTimeout(pump, calm() ? 0 : fast ? 60 : 260); }, soon = f => { Q.push(f); if (!going) pump(); }, drained = () => going ? new Promise(y => idle = y) : Promise.resolve();
  const tally = () => $('#stats').innerHTML = tiles(counts(seen, lastDraft && draftOf(lastDraft)));
  const onto = x => { if (run !== abort) return; if (runLog.includes(x)) { if (seen.includes(x)) tally(); return; } runLog.push(x); soon(() => { const f = $('#feed'), low = f.scrollHeight - f.scrollTop - f.clientHeight < 90; seen.push(x); f.insertAdjacentHTML('beforeend', item(x)); if (low) f.scrollTop = f.scrollHeight; tally(); }); };
  const ui = { log: e => tell(e.who === 'ai' ? { ...e, by: replay ? 'Gemini, saved answer' : AI() } : e, onto), suggestions(html) { if (run !== abort) return; const frame = $('#suggestions'); progress.suggestions = html; frame.srcdoc = html; frame.hidden = false; },
    step(i, s, t) { soon(() => step1(i, s, t)); }, peek(d) { soon(() => { lastDraft = d; if (view === 'run') rushes(d); }); } };
  const step1 = (i, s, t) => { const li = $(`#steps [data-i=${i}]`); if (!li) return; li.dataset.s = s; if (t !== undefined) li.lastElementChild.textContent = t; if (s === 'on') $('#runtitle').textContent = i === 'write' && t ? t.replace(/^Part (\d) of (\d): (.*)$/, `Writing part $1 of $2`) : STEPS.find(x => x[0] === i)[2]; pill(); };
  const ended = () => { clearInterval(clockT); $('#fast').hidden = true; $('#live').classList.add('off'); };
  try {
    const out = await RI.agent.run(sample, b, ui, run.signal, progress); if (run !== abort) return; await drained(); if (run !== abort) return; abort = null; $('#retry').onclick = null; ended(); lastDraft = out;
    // Keep the replay separate when this browser already has a personal edit of the example.
    const fork = replay && !!store.get('ri.ed.' + RI.geminiSample.id);
    const id = replay && !fork ? RI.geminiSample.id : out.id;
    if (fork) {
      out.title.en += ' (replay)';
      out.writer = { provider:'Replay', source:'Saved Gemini draft, corrected later' };
    }
    store.set('ri.tr.' + id, runLog.map(({ who, tool, by, text, state, ms, detail, facts, found, fixed }) => ({ who, tool, by, text, state, ms: ms && +ms.toFixed(1), detail: (detail || []).slice(0, 8), facts, found, fixed }))); traces[id] = runLog.slice();
    if (!replay || fork) { mine.unshift(clone(out)); if (!store.set('ri.lib', mine)) { flash.msg = FULL; toast(FULL, true); } }
    // Stay here, so the whole record can be read, and offer the film
    job = { state: 'ready', id, pack: b.pack, replay }; $('#runtitle').textContent = 'It’s ready'; $('#stats').innerHTML = tiles(counts(runLog, out)); if (view === 'run') { rushes(out); if (!calm() && document.activeElement === document.body) $('#seeit').focus({ preventScroll: true }); } $('#seeit').hidden = false; $('#stop').textContent = 'Back to Home'; pill(); if (view === 'start') rows();
  } catch (x) {
    if (run !== abort) return; await drained(); if (run !== abort) return; progress.history=runLog.slice(); abort = null; ended(); job = { state: 'stopped', pack: b.pack }; rushStop(); $('#runtitle').textContent = 'The run stopped'; pill();
    $('#retry').textContent = replay ? 'Replay again' : progress.world ? 'Carry on from here' : 'Try again'; $('#retry').hidden = ['search_limit', 'bad_key', 'blocked'].includes(x?.code) || !!x?.status; $('#rnote').hidden = false; $('#rnote').textContent = errText(x) + (progress.world ? ' You can return to this run until you start another one or reload the page.' : ''); $('#stop').textContent = 'Back to Home';
  }
}
// Tell the same world again in another form: same cast, same rules, same core idea
{ const o = (o, c) => Object.entries(o).map(([k, v]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${esc(v.en)}</option>`).join(''), d = $('#redo');
  $('#again2').onclick = () => { $('#redoh').textContent = `Retell ${p.title.en}`; $('#r-genre').innerHTML = o(RI.genres, Object.keys(RI.genres).find(k => k !== p.genre)); $('#r-aud').innerHTML = o(RI.audiences, p.audience); $('#r-market').innerHTML = o(RI.markets, p.market); $('#r-angle').value = ''; $('#redonote').textContent = ''; d.showModal(); };
  d.onclick = e => { if (e.target === d) d.close(); };
  $('#redof').onsubmit = e => { e.preventDefault(); if (!cap.sample) { $('#redonote').textContent = cap.ready ? NOPE() : 'Connecting. Try again in a moment.'; return; } d.close(); write({ base: clone(p), pack: p.pack, own: '', genre: $('#r-genre').value, audience: $('#r-aud').value, market: $('#r-market').value, angle: $('#r-angle').value.trim() }); }; }
$('#stop').onclick = () => {
  const on = !!abort; abort?.abort(); abort = null; job = null; $('#retry').onclick=null; clearInterval(clockT); rushStop(); if (on) { you('Stopped the run'); toast('Stopped.'); }
  location.hash = 'start';
};

/* ---------- film page ---------- */
const secs = () => T.reduce((a, x) => a + x.dur, 0), span = s => `${Math.floor(s / 60) ? Math.floor(s / 60) + ' min ' : ''}${s % 60 ? s % 60 + ' s' : ''}`.trim();
function film() {
  T = RI.timeline(p); const c = cast(), con = RI.consistency(p); room(ROOM[p.pack] || ROOM.web); projects();
  $('#fz').textContent = p.title.zh; $('#fe').textContent = p.title.en; $('#fl').textContent = p.logline.en; $('#fm').innerHTML = metaOf(p).map(x => `<span>${esc(x)}</span>`).join(''); $('#fnew').textContent = flash.msg || (flash.fresh ? 'Just written, and kept with your stories.' : p.id === RI.geminiSample.id ? 'Gemini wrote the first draft. It was edited afterwards, with AI help.' : ''); flash = {}; trail($('#fpic'), p); $('#more').innerHTML = rowOf('more', 'Watch another story', [...mine, ...SHIP].filter(x => x.id !== p.id).map(safe).join(''));
  $('#grid').innerHTML = p.episodes.map(e => { const i0 = T.findIndex(x => x.ep === e); return `<div class="eprow"><h2>${e.n}. ${esc(e.title.en)}<small>${span(T.filter(x => x.ep === e).reduce((a, x) => a + x.dur, 0))}</small></h2><div class="strip"><button class="t" data-shot="${i0}" aria-label="Play ${unit().toLowerCase()} ${e.n}"><span class="tk${pap()}">${epTicket(e)}</span></button>${T.map((x, i) => x.ep !== e ? '' : `<button data-shot="${i}" aria-label="Play from shot ${x.id}"><div class="fr pap">${RI.stage.frame(x.shot, c, { aspect: '16:9' })}</div><p>${esc(x.shot.alt)}.</p><p>${RI.review.SIZE[x.shot.size] || "Wide"}, ${x.dur} seconds</p></button>`).join('')}</div></div>`; }).join('');
  const look = p.characters.filter(c => c.look), hold = { cho: ['hold', 'grass', 'joy'], hoi: ['hold', 'stick', 'calm'], chung: ['think', '', 'calm'], yan: ['drum', 'sticks', 'joy'] }, CT = [['#f3dd6b', '#0f7a57', '#fff6e0'], ['#f25aa8', '#1a2a80', '#ffe92e'], ['#ff7a1c', '#5a1147', '#ffd0e2'], ['#8fc7f2', '#c01d0c', '#fff6e0'], ['#9ad8c8', '#1b35b5', '#ffe14a'], ['#c79be8', '#0d5a50', '#ffe14a']];
  $('#cast').innerHTML = look.map((c, i) => { const h = hold[c.id] || ['stand', '', 'calm'], q = CT[i % 6]; return `<article class="ct pap" style="background:${q[0]}"><div class="pic">${RI.stage.portrait(c, { pose: h[0], hold: h[1], mood: h[2], box: c.age < 14 ? '-122 -282 244 298' : '-160 -374 320 390' })}</div><div class="nm" style="background:${q[1]};color:${q[2]}"><b lang="zh">${esc(c.zh)}</b><span>${esc(c.en)}</span></div><div class="st">${esc(c.role)}</div><button type="button" class="lk" data-look="${esc(c.id)}">Change their look</button></article>`; }).join('');
  $('#cons').textContent = `We draw each character once and use the same drawing in all ${con.shots} pictures, so nobody’s face or clothes change by accident.${con.issues.length ? ` ${many(con.issues.length, 'thing')} in the plot ${con.issues.length > 1 ? 'don’t' : 'doesn’t'} add up yet. See Checks.` : ''} ${con.open.length ? ` Still open at the end: ${con.open.map(o => o.thread).join(', ')}.` : ''}`;
}
$('#cast').onclick = e => { const b = e.target.closest('[data-look]'); if (b) editLook(b.dataset.look); };
$('#more').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.del) return; if (b.dataset.open) { open(load0(b.dataset.open)); route(); } else $('#rows').onclick(e); };
$('#grid').onclick = e => { const b = e.target.closest('[data-shot]'); if (b) theatre(+b.dataset.shot, !b.classList.contains('t')); }; $('#play').onclick = () => theatre(0);

/* ---------- the theatre ---------- */
let shot = 0, playing = false, t0 = 0, held = 0, raf = 0, sound = false, spoken = true, T = [], svgNow = null, hold = 0, back = null, idleT = 0, gate = 0;
const VOICE = ['airy', 'rounded', 'buttery', 'glassy'], th = $('#theatre'), IC = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/></svg>' };
const SHAPES = { fill: 'Fill Screen', '16:9': '16:9', '9:16': '9:16', '2.39': '2.39' }, view9 = () => aspect === 'fill' ? shape() : aspect, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function theatre(i, skip) {
  T = RI.timeline(p); if (!T.length) return; back = document.activeElement; th.hidden = false; $('#main').inert = $('#hdr').inert = true; document.body.style.overflow = 'hidden'; $('#thend').hidden = true; RI.sound.start(); seg($('#langs2'), LANG, lang, k => { lang = k; langs(); draw(now()); });
  const tot = secs(); $('#prog').innerHTML = p.episodes.map(e => { const x = T.filter(t => t.ep === e); return `<button data-go="${T.indexOf(x[0])}" style="flex:${x.reduce((a, t) => a + t.dur, 0) / tot}" aria-label="${unit()} ${e.n}: ${esc(e.title.en)}"><i></i></button>`; }).join('');
  screenShape(); playing = true; icon(); cue(i, skip); wake(); $('#pp').focus({ preventScroll: true }); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function leave() { if (th.hidden) return; stopPlay(); RI.sound.stop(); clearTimeout(idleT); th.hidden = true; th.classList.remove('idle'); $('#main').inert = $('#hdr').inert = false; document.body.style.overflow = ''; $$('#screen .lay').forEach(x => x.remove()); if (back && back.isConnected) back.focus({ preventScroll: true }); if (view === 'script') script(); }
const screenShape = () => { $('#screen').dataset.a = aspect; $('#asp').textContent = SHAPES[aspect]; };
const icon = () => { $('#pp').innerHTML = playing ? IC.pause : IC.play; $('#pp').setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
const now = () => held + (playing ? (performance.now() - t0) / 1000 : 0);
// An episode opens on its ticket, then cuts to the first shot
function cue(i, skip) {
  i = Math.max(0, Math.min(i, T.length - 1)); const x = T[i], first = !T[i - 1] || T[i - 1].ep !== x.ep; clearTimeout(gate); $('#tcard').hidden = true; $('#tcard').classList.remove('out'); hold = 0; $('#thend').hidden = true;
  if (skip || !first || !playing) return load(i);
  shot = i; hold = 1; held = 0; $('#cap').innerHTML = ''; $('#cap').dataset.x = ''; const c = $('#tcard'); c.style.background = FIELD[(x.ep.n - 1) % 4]; c.innerHTML = `<div class="tk${pap()}">${epTicket(x.ep)}</div><div class="nm"><p class="z" lang="zh">${esc(x.ep.title.zh)}</p><p class="e">${esc(lang === 'pt' ? x.ep.title.pt : x.ep.title.en)}</p></div>`; c.hidden = false; RI.sound.title(); bars();
  gate = setTimeout(() => { load(i); c.classList.add('out'); gate = setTimeout(() => { c.hidden = true; c.classList.remove('out'); }, 420); }, 2900);
}
function load(i) {
  hold = 0; shot = Math.max(0, Math.min(i, T.length - 1)); const x = T[shot], box = $('#screen'); wet(box, x.shot.stage); svgNow = lay(box, RI.stage.frame(x.shot, cast(), { aspect: view9() }), calm()); if (playing) RI.sound.play(x.shot);
  held = 0; t0 = performance.now(); spoken = true; if (sound && cap.tts && playing) { const d = x.lines.filter(l => l.t === 'd'); if (d.length) { spoken = false; const s = shot; RI.sound.duck(true); cap.tts.speak(d.map(l => ({ text: L(l), voice: VOICE[Math.max(0, p.characters.findIndex(c => c.id === l.who)) % 4] }))).catch(() => {}).finally(() => { RI.sound.duck(false); if (s === shot) spoken = true; }); } } draw(0);
}
// Camera moves slide and scale the finished drawing, which keeps them smooth on a phone
function draw(el) {
  const x = T[shot]; if (!x || hold) return; const k = Math.min(1, el / x.dur), z = k * k * (3 - 2 * k), m = x.shot.move.toLowerCase(); let s = 1, dx = 0, dy = 0;
  if (/push|drift/.test(m)) s = 1 - .15 * z; else if (/pull|back|out\b/.test(m)) s = .85 + .15 * z; else if (/track|arc|whip|lead|pan/.test(m)) { s = .9; dx = (.5 - z) * .1; } else if (/crane|rise|up/.test(m)) { s = .9; dy = (.5 - z) * .1; } else if (/tilt|down/.test(m)) { s = .9; dy = (z - .5) * .1; } else if (/handheld/.test(m)) { s = .95; dx = Math.sin(el * 2.3) * .006 + Math.sin(el * 5.1) * .003; dy = Math.sin(el * 3.1) * .006; }
  if (svgNow && !calm()) svgNow.style.transform = `scale(${(1 / s).toFixed(4)}) translate(${(-dx * 100).toFixed(3)}%,${(-dy * 100).toFixed(3)}%)`;
  const d = x.lines.filter(l => l.t === 'd'), src = d.length ? d : x.lines.slice(0, 1), sl = d.length ? RI.slots(x, lang).find(s => el < s.to) : null, l = d.length ? (sl ? sl.l : d[d.length - 1]) : src[0], c = $('#cap'), txt = l ? L(l) : ''; if (c.dataset.x !== txt + lang) { c.dataset.x = txt + lang; c.innerHTML = l ? `<span class="${cls(lang)} ${l.t === 'a' ? 'act' : ''}">${esc(txt)}</span>` : ''; } bars(el);
}
function bars(el = 0) { const n = T[shot].ep.n; $$('#prog button').forEach((b, i) => { const xs = T.filter(t => t.ep === p.episodes[i]), d = xs.reduce((a, t) => a + t.dur, 0); b.firstChild.style.width = (p.episodes[i].n < n ? 100 : p.episodes[i].n > n ? 0 : Math.min(100, (T[shot].t - xs[0].t + Math.min(el, T[shot].dur)) / d * 100)).toFixed(2) + '%'; }); }
function tick() { if (!playing) return; if (!hold) { const el = now(); draw(el); if (el >= T[shot].dur && spoken) { if (shot < T.length - 1) cue(shot + 1); else return ending(); } } raf = requestAnimationFrame(tick); }
function ending() { stopPlay(); RI.sound.title(); $('#endz').textContent = p.title.zh; $('#endt').textContent = L(p.title); $('#thend').hidden = false; $('#cap').innerHTML = ''; $('#cap').dataset.x = ''; th.classList.add('idle'); th.style.cursor = 'default'; $('#thx').style.cssText = 'opacity:1;pointer-events:auto'; $('#again').focus({ preventScroll: true }); }
function stopPlay() { if (playing) held += hold ? 0 : (performance.now() - t0) / 1000; playing = false; clearTimeout(gate); cancelAnimationFrame(raf); icon(); if (cap.tts) try { cap.tts.stop(); } catch {} }
function toggle() { if (playing) { const h = hold; stopPlay(); RI.sound.stop(); if (h) load(shot); if (h) { $('#tcard').hidden = true; } } else { if (!$('#thend').hidden) return replay(); playing = true; t0 = performance.now(); icon(); RI.sound.play(T[shot].shot); spoken = true; raf = requestAnimationFrame(tick); } wake(); }
const replay = () => { $('#thx').style.cssText = ''; th.style.cursor = ''; $('#thend').hidden = true; playing = true; icon(); cue(0); wake(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
const step = d => { if (!$('#thend').hidden) return; cue(shot + d, true); wake(); };
function wake() { if (th.hidden || !$('#thend').hidden) return; th.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (playing && !$('#ctl').matches(':hover')) th.classList.add('idle'); }, 2800); }
['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(e => th.addEventListener(e, wake));
$('#pp').onclick = toggle; $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#thx').onclick = () => { $('#thx').style.cssText = ''; th.style.cursor = ''; leave(); }; $('#again').onclick = replay; $('#toscript').onclick = () => { $('#thx').click(); location.hash = 'script'; }; $('#toshare').onclick = () => { $('#thx').click(); location.hash = 'deliver'; };
$('#screen').onclick = toggle; $('#prog').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { if (!playing) { playing = true; icon(); raf = requestAnimationFrame(tick); } cue(+b.dataset.go); } };
$('#snd').onclick = () => { RI.sound.on = !RI.sound.on; $('#snd').setAttribute('aria-pressed', RI.sound.on); };
$('#voice').onclick = () => { sound = !sound; $('#voice').setAttribute('aria-pressed', sound); if (!sound && cap.tts) cap.tts.stop(); };
$('#asp').onclick = () => { const k = Object.keys(SHAPES); aspect = k[(k.indexOf(aspect) + 1) % k.length]; screenShape(); if (hold) return; const h = held, s = t0; svgNow = lay($('#screen'), RI.stage.frame(T[shot].shot, cast(), { aspect: view9() }), true); held = h; t0 = s; draw(now()); };
addEventListener('keydown', e => { if (th.hidden) return; if (e.key === 'Escape') return $('#thx').click(); if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'm') $('#snd').click(); else if (e.key === ' ' && !/BUTTON/.test(e.target.tagName)) { e.preventDefault(); toggle(); } else if (e.key === 'Tab') { const f = [...th.querySelectorAll('button')].filter(b => b.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
document.addEventListener('visibilitychange', () => { if (document.hidden && !th.hidden && playing) toggle(); });

/* ---------- world ---------- */
const FS = { agreed: ['a', 'Sources agree'], primary: ['a', 'In the original text'], settled: ['a', 'Settled'], single: ['d', 'Only one source'], conflict: ['d', 'Sources disagree'], web: ['d', 'From the web, not checked'] };
let ff = 'all';
function world() {
  const k = RI.packOf(p); room(ROOM[p.pack] || ROOM.web);
  const f = Object.entries(k.facts), ord = { conflict: 0, settled: 1, single: 2, web: 3, agreed: 4, primary: 5 }, n = f.filter(([, x]) => ['conflict', 'settled'].includes(x.s)).length; const lc = RI.rights(p).count; $('#k3').innerHTML = [['a', 'The sources agree on it.'], ['d', 'The sources disagree, or only one says it.'], ['i', 'The writer invented it.']].map(([m, t]) => `<span><b>${mk(m)}${lc[m]} ${MK[m].toLowerCase()}</b>${t}</span>`).join(''); $('#fh').textContent = `The ${f.length} facts we used`; $('#fp').textContent = n ? `The sources argued about ${n} of these, so the script doesn’t present those as certain.` : 'Each one links to where we found it.';
  const FF = { all: 'All', arg: 'Argued over', one: 'One source', ok: 'Agreed' }, pickF = { all: () => 1, arg: s => ['conflict', 'settled'].includes(s), one: s => ['single', 'web'].includes(s), ok: s => ['agreed', 'primary'].includes(s) }; if (!f.some(([, x]) => pickF[ff](x.s))) ff = 'all'; seg($('#ff'), Object.fromEntries(Object.entries(FF).filter(([q]) => f.some(([, x]) => pickF[q](x.s)))), ff, q => { ff = q; world(); });
  $('#facts').innerHTML = f.filter(([, x]) => pickF[ff](x.s)).sort((a, b) => ord[a[1].s] - ord[b[1].s]).map(([id, x]) => { const [m, t] = FS[x.s]; return `<div class="row fact"><span class="st ${m === 'd' || x.s === 'settled' ? 'hot' : ''}">${mk(m)}${t}</span><span>${esc(x.en)}${x.q ? ` <span lang="zh">「${esc(x.q)}」</span>` : ''}${x.s === 'web' ? ` <button class="txt" data-ok="${esc(id)}">I’ve checked this</button>` : ''}</span><span class="src">${srcLinks([id])}</span></div>`; }).join('');
}
$('#facts').onclick = e => { const b = e.target.closest('[data-ok]'); if (!b || !p.packData) return; push(); p.packData.facts[b.dataset.ok].s = 'agreed'; log(b.dataset.ok, 'You checked this web source'); save(); world(); answers(); };

/* ---------- memory: what the story knows, scene by scene ---------- */
function memory() {
  room(ROOM[p.pack] || ROOM.web); const S = p.episodes.flatMap(e => e.scenes.map((s, i) => ({ id: `${e.n}.${i + 1}`, s }))), nm = id => RI.nameOf(p, id, 'en'), R = {}, con = RI.consistency(p), bad = new Set(con.issues.map(i => i.line.split('.').slice(0, 2).join('.')));
  const put = (key, kind, at, text, cls, holder) => { const r = R[key] ||= { kind, name: key.slice(2), cells: {}, hold: {} }; r.cells[at] = { text: (r.cells[at] ? r.cells[at].text + ', then ' : '') + text, cls }; r.hold[at] = holder; };
  S.forEach(({ id, s }) => (s.events || []).forEach(v => { const w = nm(v.who), t = v.to && nm(v.to);
    if (v.item) put('i:' + v.item, 'Thing', id, { gets: `${w} gets it`, gives: `${w} gives it to ${t}`, loses: `${w} loses it`, uses: `${w} uses it`, breaks: `${w} breaks it` }[v.k], v.k === 'breaks' ? 'x' : '', v.k === 'gives' ? t : ['gets', 'uses'].includes(v.k) ? w : '');
    else if (v.secret) put('s:' + v.secret, 'Secret', id, v.k === 'learns' ? `${w} learns it` : `${w} tells ${t || 'everyone'}`, '', 'known');
    else if (v.thread) put('p:' + v.thread, 'Promise', id, v.k === 'promises' ? `${w} promises` : `${w} keeps it`, v.k === 'keeps' ? 'k' : '', v.k === 'promises' ? 'open' : '');
    else put('w:' + w, 'Person', id, { leaves: 'Leaves', dies: 'Dies', returns: 'Comes back' }[v.k] || v.k, v.k === 'dies' ? 'x' : '', v.k === 'returns' ? '' : v.k === 'dies' ? 'gone' : 'away'); }));
  const rowsM = Object.values(R).sort((a, b) => ['Thing', 'Secret', 'Promise', 'Person'].indexOf(a.kind) - ['Thing', 'Secret', 'Promise', 'Person'].indexOf(b.kind));
  $('#memst').textContent = con.issues.length ? `We went through ${many(S.length, 'scene')} and found ${many(con.issues.length, 'problem')}.` : `We went through ${many(S.length, 'scene')} and nothing contradicts itself.`;
  $('#grd').innerHTML = rowsM.length ? `<thead><tr><th>What</th>${S.map(x => `<th>${bad.has(x.id) ? '! ' : ''}${x.id}</th>`).join('')}</tr></thead><tbody>${rowsM.map(r => { let h = ''; return `<tr><th scope="row">${esc(r.name[0].toUpperCase() + r.name.slice(1))}<br><span style="color:var(--ink2);font:500 .8125rem var(--sys)">${r.kind}</span></th>${S.map(x => { const c = r.cells[x.id]; if (c) { h = r.hold[x.id]; return `<td class="e ${c.cls}">${esc(c.text)}</td>`; } return `<td class="${h ? 'h' : ''}">${h ? esc(h === 'open' ? 'Still open' : h === 'known' ? 'Known' : h === 'gone' ? 'Gone' : h === 'away' ? 'Away' : h + ' has it') : ''}</td>`; }).join('')}</tr>`; }).join('')}</tbody>` : '<tbody><tr><td>Nothing changes hands in this story, so there’s nothing to keep track of.</td></tr></tbody>';
  const box = (t, l) => l.length ? `<div class="box"><h2>${t}</h2>${l.map(x => `<p>${x}</p>`).join('')}</div>` : '';
  $('#mem').innerHTML = box('What the story is about', p.spirit ? [esc(L(p.spirit, 'en')), `<span lang="zh">${esc(p.spirit.zh || '')}</span>`] : []) + box('Rules the story has to follow', (p.rules || []).map(r => esc(r))) + box('Who’s in it', p.characters.map(c => `<b>${esc(c.en)}</b> <span lang="zh">${esc(c.zh)}</span>. ${esc(c.role || '')}${c.want ? `. Wants: ${esc(c.want.charAt(0).toLowerCase() + c.want.slice(1))}` : ''}`)) + box('Not finished by the end', con.open.map(o => `${esc(o.who)}: ${esc(o.thread)}, since ${o.at}`)) + box('What doesn’t add up', con.issues.map(i => `Line ${esc(i.line)}: ${esc(i.msg)}`));
}

/* ---------- making of: the whole record for one story ---------- */
const traces = {};
function making(again) {
  room(ROOM[p.pack] || ROOM.web); let t = again ? null : traces[p.id] || store.get('ri.tr.' + p.id), kept = !!t;
  if (!t) { t = []; const log = e => { const x = { state: 'on', ...e }; t.push(x); return d => Object.assign(x, d); }; const t0 = performance.now(), a = RI.agent.audit(p, { log }); RI.agent.finish(p, { log, step() {} }); const n = a.lines.length + a.summary.length; if (again) { t.forEach(e => tell({ ...e })); toast(n ? `${many(n, 'problem')} found.` : 'We checked it again. Nothing looks wrong.', n); } }
  $('#mkp').textContent = kept ? (p.id === RI.geminiSample.id || p.writer?.provider==='Replay' ? 'These are the steps from the example you watched, and how long each one took.' : 'These are all the steps, and how long each one took.') : `${again ? 'We’ve just run the checks again.' : 'We didn’t keep a record of this one being written, so these are the checks we’ve just run on it.'} None of these steps uses AI.`;
  const e = (p.edits || []).map(x => ({ who: 'you', state: 'ok', text: `${/^\d/.test(x.line) ? 'Line ' + x.line : x.line ? x.line[0].toUpperCase() + x.line.slice(1) : 'Edit'}: ${x.what}`, tool: x.at })), all = [...t, ...e]; $('#mkh').textContent = `${many(all.length, 'step')}, in order`;
  $('#mstats').innerHTML = tiles(kept ? counts(t, p) : [['Facts', Object.keys(RI.packOf(p).facts).length], ['Lines', RI.allLines(p).length], ['Pictures', RI.timeline(p).length], ['Checks run', t.filter(x => x.found !== undefined).length], ['Problems found', t.reduce((a, x) => a + (x.found || 0), 0)], ['Changes you made', e.length]]); $('#mfeed').innerHTML = all.map((x, i) => item({ id: 'm' + i, ...x })).join('');
}
$('#recheck').onclick = () => making(true);

/* ---------- the nine tools, by hand ---------- */
const sel = (id, label, o, cur) => `<label>${label}<select data-t="${id}">${Object.entries(o).map(([k, v]) => `<option value="${esc(k)}" ${k === String(cur) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
const packsO = () => Object.fromEntries(Object.keys(RI.packs).filter(k => SHORT[k]).map(k => [k, SHORT[k][1]])), names = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.en])), listO = a => Object.fromEntries(a.map(x => [x, x[0].toUpperCase() + x.slice(1)])), storiesO = () => Object.fromEntries([...mine, ...SHIP].map(q => [q.id, q.title.en])), ps = a => a.map(x => `<p>${x}</p>`).join('');
const chips = (key, l) => `<div class="ideas" style="flex-basis:100%;margin:0">${l.map(([k, t]) => `<button type="button" data-chip="${key}" data-v="${esc(k)}">${esc(t)}</button>`).join('')}</div>`;
// Match a typed claim to the closest facts we hold, by the words they share
const closest = (k, t) => { const stop = /^(with|that|this|from|they|have|were|been|their|there|into|dragon|fire)$/, w = new Set((t.toLowerCase().match(/[a-z]{4,}|\d[\d,]*/g) || []).map(x => x.replace(/,/g, '').replace(/s$/, '')).filter(x => !stop.test(x))); return Object.entries(k.facts).map(([id, f]) => [id, (f.en.toLowerCase().match(/[a-z]{4,}|\d[\d,]*/g) || []).reduce((a, x) => a + (w.has(x.replace(/,/g, '').replace(/s$/, '')) ? 1 : 0), 0)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 1).map(x => x[0]); };
const BREAK = { ok: ['Leave it as it is', () => {}], steal: ['Hoi uses a lantern he never had', q => (q.episodes[2].scenes[2].events ||= []).push({ k: 'uses', who: 'hoi', item: 'lantern' })], secret: ['Hoi talks about a dream nobody told him', q => (q.episodes[1].scenes[1].events ||= []).push({ k: 'reveals', who: 'hoi', secret: 'the dream' })], dead: ['Uncle Chung dies, then speaks', q => (q.episodes[1].scenes[1].events ||= []).push({ k: 'dies', who: 'chung' })], name: ['Spell Cho’s name another way', q => { const l = q.episodes[0].scenes[0].lines[0]; l.en += ' Chow looks up.'; }] };
const PLAY = {
  culture_lookup: ['Look up a legend', 'See the facts we have, where they came from and whether the sources agree.', () => sel('pack', 'Legend', packsO(), 'fox'), v => { const k = RI.packs[v.pack], f = Object.values(k.facts), ord = { conflict: 0, settled: 1, single: 2 }; return { say: `${f.length} facts from ${Object.keys(k.sources).length} sources. ${argued(f) || 'None'} argued over.`, html: ps(f.slice().sort((a, b) => (ord[a.s] ?? 3) - (ord[b.s] ?? 3)).map(x => `${mk(FS[x.s][0])} <b>${FS[x.s][1]}.</b> ${esc(x.en)}`)), raw: k.facts }; }],
  culture_verify: ['Check a claim', 'Type something about the legend. It’s checked against the sources, the period and local custom.', () => sel('pack', 'Legend', packsO(), 'taihang') + `<label style="flex:1 1 100%">Your claim<textarea data-t="claim" rows="2">The dragon is 67 feet long.</textarea></label>` + chips('claim', [['The dragon is 67 feet long.', '67 feet long'], ['The dragon is 67 metres long.', '67 metres long'], ['The dance is an ancient tradition.', 'An ancient tradition'], ['The dragon carries 72,000 sticks of incense.', '72,000 sticks of incense'], ['Cho switches on a flashlight.', 'Cho has a flashlight']]), v => { const k = RI.packs[v.pack], t = v.claim.trim(); if (!t) return { say: 'Type a claim first.', html: '', raw: {} }; const cite = closest(k, t), base = RI.sample.episodes[0].scenes[0], q = { ...RI.sample, pack: v.pack, episodes: [{ n: 1, title: { en: '' }, scenes: [{ ...base, events: [], shots: [], lines: [{ t: 'a', p: 'a', en: t, zh: '', pt: '', cite }] }] }] }, r = RI.verify(q), f = cite.map(c => k.facts[c]); return { bad: r.length, say: r.length ? many(r.length, 'problem') + ' found.' : 'No problem found.', html: ps([...r.map(x => `<b>${esc(RI.plain(x.msg).replace('Marked as sourced, but no source is given.', 'We don’t have a source for that.').replace(/^Marked as sourced, but (.)/, (m, a) => a.toUpperCase()))}</b> ${esc({ overclaim: 'Say it’s argued over, or leave the number out.', unsourced: '' }[x.code] ?? (x.fix || ''))}`), ...f.map(x => `The closest fact we have: ${esc(x.en)}`), ...(r.length ? [] : ['This catches wrong numbers, wrong periods, broken customs and argued-over facts. A person still has to read the source.'])]), raw: r }; }],
  world_check: ['Break the plot', 'We check that scenes in The Grass Dragon don’t contradict each other. Break something and see if we notice.', () => sel('how', 'What should go wrong?', Object.fromEntries(Object.entries(BREAK).map(([k, v]) => [k, v[0]])), 'steal'), v => { const q = clone(RI.sample); BREAK[v.how][1](q); const r = RI.consistency(q); return { bad: r.issues.length, say: r.issues.length ? `${many(r.issues.length, 'problem')} found in ${r.shots} shots.` : `${r.events} story events and ${r.shots} shots replayed. Nothing wrong.`, html: ps(r.issues.length ? r.issues.map(i => `<b>Line ${esc(i.line)}: ${esc(i.msg)}</b> ${esc(i.fix)}`) : Object.entries(r.holds).map(([k, w]) => `${esc(w)} still has the ${esc(k)}.`)), raw: r }; }],
  story_template: ['See the writing rules', 'This is what we tell the AI before it starts, so a comic comes out as a comic.', () => sel('genre', 'Form', names(RI.genres), 'comic') + sel('pack', 'Legend', packsO(), 'monkey') + sel('audience', 'For', names(RI.audiences), 'teen'), v => { const g = RI.genres[v.genre], k = RI.packs[v.pack], n = Object.values(k.facts); return { say: `Rules for a ${g.en.toLowerCase()}.`, html: ps([esc(g.spec), `Each part: ${esc(g.ask)}.`, `For ${RI.audiences[v.audience].en.toLowerCase()}, from ${n.length} facts about ${esc(SHORT[v.pack][1])}.`, 'A line can be marked true only if the sources agree. Anything argued over has to say so.']), raw: { form: g, audience: RI.audiences[v.audience], facts: n.length } }; }],
  culture_translate: ['Check the translations', 'Looks for missing lines, key words that got lost and subtitles too quick to read.', () => sel('story', 'Story', storiesO(), RI.sample.id) + sel('how', 'Try', { ok: 'As it is', lost: 'Lose a key word', long: 'Make a line far too long' }, 'lost'), v => { const q = clone(load0(v.story)), all = RI.allLines(q); if (v.how === 'lost') { const x = all.find(x => Object.entries(RI.terms).some(([t, w]) => x.l.zh.includes(t) && x.l.en.toLowerCase().includes(w.en.toLowerCase()))); if (x) for (const [t, w] of Object.entries(RI.terms)) if (x.l.zh.includes(t)) x.l.en = x.l.en.replace(new RegExp(w.en, 'i'), 'thing'); } if (v.how === 'long') { const d = all.find(x => x.l.t === 'd') || all[0]; d.l.en = Array(9).fill(d.l.en).join(' '); } const r = RI.translation(q); return { bad: r.flags.length, say: r.flags.length ? many(r.flags.length, 'thing') + ' to look at.' : `${all.length} lines in three languages. Nothing wrong.`, html: ps([...r.flags.slice(0, 10).map(f => `<b>Line ${esc(f.line)}, ${LANG[f.lang]}.</b> ${esc(f.msg)}`), ...r.glossary.map(g => `<b lang="zh">${esc(g.zh)}</b> ${esc(g.en)}. ${esc(g.note)}`)]), raw: r }; }],
  guofeng_draw: ['Draw a shot', 'Pick a place, an hour and a person. It’s drawn in code, so the same person always looks the same.', () => sel('who', 'Who', { cho: 'Cho', hoi: 'Hoi', chung: 'Uncle Chung', yan: 'Yan', w: 'Monkey King', b: 'White Snake' }, 'w') + sel('set', 'Where', listO(RI.stage.SETS), 'mountain') + sel('time', 'When', listO(Object.keys(RI.stage.HOURS)), 'dusk') + sel('pose', 'Doing', listO(RI.stage.POSES), 'raise') + sel('hold', 'Holding', { '': 'Nothing', ...listO(RI.stage.HELD) }, 'staff') + sel('size', 'Shot', { LS: 'Whole body', MS: 'Waist up', CU: 'Close up' }, 'LS') + sel('shape', 'Shape', { '16:9': 'Wide', '9:16': 'Phone', '1:1': 'Square' }, '16:9'), v => { const c = cast(RI.sample)[v.who] || Object.values(OPEN).flatMap(o => o.cast || []).find(x => x.id === v.who), s = { size: v.size, at: [800, { LS: 640, MS: 600, CU: 560 }[v.size]], w: { LS: 1080, MS: 700, CU: 430 }[v.size], stage: { set: v.set, time: v.time, items: [{ c: v.who, x: 800, y: 865, pose: v.pose, hold: v.hold || undefined, mood: 'joy' }] } }, svg = RI.stage.frame(s, { [v.who]: c }, { aspect: v.shape }); return { say: `Drawn. ${(svg.length / 1024).toFixed(0)} KB, and no image model used.`, pic: svg, shape: v.shape, raw: s }; }],
  storyboard_plan: ['Plan the filming', 'See the camera notes for each picture, and check that characters stay the same.', () => sel('story','Story',storiesO(),RI.sample.id), v=>{
    const raw=RI.review.storyboard(load0(v.story)), c=raw.continuity;
    return {raw,say:many(raw.shots.length,'picture')+'. '+(c.percent===null?'Nobody appears twice.':c.percent+'% of appearances use the same drawing.'),html:ps([c.method,...raw.shots.map(x=>esc([x.id,x.place.en,x.framing,x.lens,x.movement,x.seconds+' seconds'].join(', ')))])};
  }],
  market_review: ['Check a country', 'See what the law asks for, and tips for showing the story there.', () => sel('story', 'Story', storiesO(), RI.sample.id) + sel('mk', 'Country', names(RI.markets), 'us'), v => { const q = load0(v.story), r = RI.compliance(q, v.mk), d = r.filter(x => x.type === 'duty'), o = RI.rights(q); return { say: `${d.length ? many(d.length, 'legal duty').replace('dutys', 'duties') : 'No legal duties'} and ${many(r.length - d.length, 'suggestion')}.`, html: ps([...r.map(x => `<b>${{ duty: 'Legal duty', change: 'Change needed', advice: 'Suggestion' }[x.type]}: ${esc(x.title)}.</b> ${esc(x.why)} ${esc(x.act)}${x.url ? ` <a href="${esc(x.url)}" target="_blank" rel="noopener">Source</a>` : ''}`), `<b>Who owns what:</b> ${o.count.a} sourced lines, ${o.count.d} argued over, ${o.count.i} made up.`]), raw: { review: r, rights: o } }; }],
  script_export: ['Export a file', 'Download a script, subtitles or a shooting plan.', () => sel('story', 'Story', storiesO(), RI.sample.id) + sel('fmt', 'File', { fountain: 'Fountain script', fdx: 'Final Draft script', srt: 'Subtitles', shots: 'Shot list', plan: 'Shooting plan', report: 'Sources and rights' }, 'fountain') + sel('lang', 'Language', LANG, 'en'), v => { const q = load0(v.story), f = { fountain: ['fountain', () => RI.fountain(q, v.lang)], fdx: ['fdx', () => RI.fdx(q, v.lang)], srt: ['srt', () => RI.srt(q, v.lang, q.episodes[0].n)], shots: ['csv', () => RI.csv(RI.shotlist(q))], plan: ['csv', () => RI.csv(RI.schedule(q))], report: ['md', () => RI.report(q, q.market)] }[v.fmt], t = f[1](); return { say: `${(t.length / 1024).toFixed(1)} KB, ${t.split('\n').length} lines.`, html: `<pre>${esc(t.slice(0, 2600))}${t.length > 2600 ? '\n…' : ''}</pre>`, save: [`${slug(q)}-${v.fmt}.${f[0]}`, t] }; }]
};
let tool = 'culture_verify', toolT = 0;
function toolsPage() {
  room(ROOM.monkey); $('#tls').innerHTML = Object.entries(PLAY).map(([k, t]) => `<button type="button" data-tool="${k}" aria-pressed="${k === tool}"><b>${t[0]}</b><span>${k}</span></button>`).join('');
  const t = PLAY[tool]; $('#tp').innerHTML = `<h2>${t[0]}</h2><p style="margin-top:4px;max-width:62ch">${t[1]}</p><div class="ctl2">${t[2]()}</div><p class="ran" role="status"><i aria-hidden="true"></i><span id="tsay"></span></p><div id="tout"></div>`; tryTool();
}
function tryTool(quiet) {
  const v = Object.fromEntries($$('#tp [data-t]').map(x => [x.dataset.t, x.value])), t0 = performance.now(); let r; try { r = PLAY[tool][3](v); } catch (e) { r = { bad: 1, say: 'That didn’t work: ' + e.message, html: '' }; } const ms = performance.now() - t0;
  if (!quiet) tell({ who: 'code', tool, text: `You tried this yourself. ${r.say}`, state: 'ok', ms, detail: Object.values(v).filter(Boolean).slice(0, 6) }); $('#tsay').textContent = `${r.say} Took ${took(ms)}.`; $('#tp .ran').classList.toggle('bad', !!r.bad);
  $('#tout').innerHTML = (r.pic ? `<div class="${r.shape === '9:16' ? 'up' : ''}"><div class="fr pap" style="position:relative;overflow:hidden;aspect-ratio:${r.shape.replace(':', '/')};${r.shape === '1:1' ? 'max-width:460px' : ''}">${r.pic}</div></div>` : r.html ? `<div class="out" tabindex="0" aria-label="Result">${r.html}</div>` : '') + (r.save ? '<button type="button" class="btn sm" id="tsave" style="margin-top:14px">Save this file</button><p id="tsv" role="status" style="margin-top:8px"></p>' : '') + (r.raw && Object.keys(r.raw).length ? `<details style="margin-top:12px"><summary>What another agent gets back</summary><div class="out" tabindex="0"><pre>${esc(JSON.stringify(r.raw, null, 1).slice(0, 5000))}</pre></div></details>` : '');
  if (r.save) $('#tsave').onclick = async () => { try { if (!cap.downloads) throw new Error('Saving isn’t available in this view.'); await cap.downloads.save({ filename: r.save[0], data: r.save[1] }); $('#tsv').textContent = `Saved ${r.save[0]}.`; } catch (e) { if (e.code !== 'declined') $('#tsv').textContent = e.message || 'That file could not be saved.'; } };
}
$('#tls').onclick = e => { const b = e.target.closest('[data-tool]'); if (!b) return; tool = b.dataset.tool; toolsPage(); $(`[data-tool="${tool}"]`).focus({ preventScroll: true }); if (innerWidth <= 1080) $('#tp').scrollIntoView({ block: 'start' }); };
$('#tp').addEventListener('change', e => { if (e.target.dataset.t) { clearTimeout(toolT); tryTool(); } }); $('#tp').addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') { clearTimeout(toolT); toolT = setTimeout(() => tryTool(true), 350); } });
$('#tp').addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (b) { if (b.dataset.chip === 'claim') $('#tp [data-t=pack]').value = 'taihang'; $(`#tp [data-t=${b.dataset.chip}]`).value = b.dataset.v; tryTool(); } });

/* ---------- markets ---------- */
const GLOSS = RI.glossary;
function markets() {
  seg($('#mks'), Object.fromEntries(Object.entries(RI.markets).map(([k, v]) => [k, v.en])), market, k => { market = k; (p.commission ||= {}).market=k; if(!save())toast(FULL); markets(); answers(); });
  $('#mlist').innerHTML = RI.compliance(p, market).sort((a, b) => ({ duty: 0, change: 1, advice: 2 }[a.type] - { duty: 0, change: 1, advice: 2 }[b.type])).map(c => `<div class="row mr"><span class="k ${c.type}">${{ duty: 'The law says so', change: 'Change this', advice: 'Tip' }[c.type]}</span><div><h3>${esc(c.title)}</h3><p style="margin-top:6px">${esc(c.why)} ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">Source</a>` : ''}</p></div><p>${esc(c.act)}${c.lines.length ? ` <span class="s2">Line${c.lines.length > 1 ? 's' : ''} ${c.lines.join(', ')}.</span>` : ''}</p></div>`).join('');
  $('#gl').innerHTML = (GLOSS[p.pack] || []).map(([z, e, n]) => `<div><p class="g" lang="zh">${z}</p><h3>${e}</h3><p style="margin-top:4px">${n}</p></div>`).join(''); $('#glb').hidden = !GLOSS[p.pack];
  const tr = RI.translation(p).flags; $('#trs').textContent = tr.length ? `${many(tr.length, 'thing')} to look at: ` + tr.slice(0, 4).map(f => `${f.line} ${LANG[f.lang]}. ${f.msg}`).join(' ') : 'No line is missing, and every subtitle stays up long enough to read.';
  $('#tri').innerHTML = RI.allLines(p).map(x => `<tr><td>${x.id}</td><td lang="zh-HK">${esc(x.l.zh)}</td><td>${esc(x.l.en)}</td><td lang="pt">${esc(x.l.pt)}</td></tr>`).join('');
}
function rights() {
  const r = RI.rights(p), g = [['The old legend', 'Usually free to use, but check', i => ['Public domain', 'Living heritage', 'To be cleared'].includes(i.cls)], ['Shared by many people', 'Use it, but don’t say it’s yours', i => i.cls === 'Shared tradition'], ['The new parts', 'Somebody may own these', i => i.cls === 'Original']];
  const k = RI.packOf(p), used = m => [...new Set(RI.allLines(p).filter(x => x.l.p === m).flatMap(x => x.l.cite || []))].map(c => k.facts[c]).filter(Boolean), more = [['Facts we used', used('a')], ['Things people still argue about', used('d')], null];
  $('#own3').innerHTML = g.map(([t, s, f], gi) => { const it = r.items.filter(f); const q = [['來源', '#fff0d2', '#2a0d1c'], ['共享', '#f7a8c9', '#3b1030'], ['創作', '#0f5d63', '#fff']][gi]; return `<div class="pap soft-grain" style="background-color:${q[1]};color:${q[2]}"><p class="z" lang="zh">${q[0]}</p><h2>${t}</h2><p>${s}</p><ul>${it.map(i => `<li><b>${esc(i.el)}</b><p>${esc(i.can)}</p><p>${esc(i.act)}</p></li>`).join('') || ''}${more[gi] && more[gi][1].length ? `<li><b>${more[gi][0]}</b>${more[gi][1].map(x => `<p style="margin-top:9px">${esc(x.en)}</p>`).join('')}</li>` : ''}</ul></div>`; }).join('');
  $('#edits').innerHTML = (p.edits || []).length ? `${p.edits.slice().reverse().map(e => `<p class="row">${esc(e.at)}, ${/^\d/.test(e.line) ? 'line ' : ''}${esc(e.line)}. ${esc(e.what)}</p>`).join('')}` : '<p class="row s2">You haven’t changed anything yet.</p>';
}

/* ---------- checks: four questions on one page ---------- */
let openQ = '';
function answers() {
  const c = RI.rights(p).count, bad = Object.keys(issues()).length + RI.about(p).length, con = RI.consistency(p).issues.length, cp = RI.compliance(p, market), must = cp.filter(x => x.type !== 'advice').length, tips = cp.length - must, tr = RI.translation(p).flags.length, own = RI.rights(p).items, neu = own.filter(i => i.cls === 'Original').length, m = RI.markets[market].en.replace(/^United/, 'the United');
  const set = (q, t, tone, word) => { $('#a-' + q).textContent = t; const s = $('#s-' + q); s.dataset.t = tone; s.textContent = word; };
  set('world', bad ? `${many(bad, 'line')} may be wrong. Fix ${bad > 1 ? 'them' : 'it'} in the script.` : `Some of it. ${c.a} lines come from a source, ${c.d} are argued over and ${c.i} are made up.`, bad ? 'fix' : c.d ? 'look' : 'ok', bad ? 'Needs fixing' : c.d ? 'Have a look' : 'Looks fine');
  set('memory', con ? `Not yet. ${many(con, 'thing')} in the plot ${con > 1 ? 'contradict' : 'contradicts'} something earlier.` : 'Yes. Nobody uses something they’ve lost, or knows something they were never told.', con ? 'fix' : 'ok', con ? 'Needs fixing' : 'Looks fine');
  set('markets', `In ${m}, there ${must === 1 ? 'is' : 'are'} ${must ? many(must, 'thing') : 'no things'} you need to do${tips ? ` and ${many(tips, 'tip')}` : ''}.${tr ? ` ${many(tr, 'translation')} could be better.` : ''}`.replace('there are no things you need to do', 'there’s nothing you have to do'), must || tr ? 'look' : 'ok', must || tr ? 'Have a look' : 'Looks fine');
  set('rights', `${own[0].cls === 'To be cleared' ? 'We don’t know who owns this subject yet.' : own[0].cls === 'Living heritage' ? 'It’s a living tradition, so talk to the people who keep it going.' : 'The old legend is usually free to use.'} The story adds ${many(neu, 'new part')} that someone may own.`, own[0].cls === 'To be cleared' ? 'fix' : 'look', own[0].cls === 'To be cleared' ? 'Find out' : 'Have a look');
}
function checks() { world(); memory(); markets(); rights(); answers(); $$('.q4[id]').forEach(d => d.open = d.id === 'q-' + openQ); if (openQ) setTimeout(() => { const d = $('#q-' + openQ); openQ = ''; if (d && view === 'checks') scrollTo(0, Math.max(0, d.getBoundingClientRect().top + scrollY - 130)); }, 0); }

/* ---------- client review & delivery ---------- */
const R = RI.review;
const deskStyle = document.createElement('style');
deskStyle.textContent = R.css;
document.head.append(deskStyle);
let reviewShot = '', reviewStory = '', listing = 'source';
function review() {
  if (reviewStory !== p.id) {
    reviewStory = p.id;
    reviewShot = isSample() ? '3.2B' : '';
    listing = 'source';
  }
  const { b, frames } = R.prepare(p);
  const queued = b.shots.find(s=>s.review.status === 'changes');
  const root = $('#reviewDesk');
  function queue() {
    const open=b.shots.filter(s=>s.review.status==='changes');
    $('#reviewQueue').innerHTML=open.length?'<span class="rdDim">Pictures you want changed:</span>'+open.map(s=>`<button data-findshot="${esc(s.id)}">${esc(s.id)}</button>`).join(''):'';
  }
  const actions={
    start: reviewShot || queued?.id,
    focus(s) {reviewShot=s.id;},
    save(s) {
      reviewShot = s.id;
      queue();
      (p.feedback ||= {})[s.id] = {rev:s.rev,status:s.review.status,note:s.review.note};
      return save();
    },
    revise(s) {
      const instruction = s.review.note ? `Shot ${s.id}. ${s.review.note}` : '';
      if ($('#ask').value.trim() && $('#ask').value!==instruction &&
          !confirm('You’ve already typed a change on the script page. Replace it with this note?')) return;
      reviewShot = s.id; ep = s.episode; sceneId = s.scene; editing = null;
      $('#ask').value = instruction;
      location.hash = 'script';
      window.addEventListener('hashchange',()=>{
        selectScene(sceneId,true);
        $('#ask').focus({preventScroll:true});
      },{once:true});
    },
    send(button,id) {reviewShot=id;saveFile(slug()+'-review.html',()=>R.copy(p,id),button,$('#reviewMessage'));}
  };
  R.mount(root,b,frames,esc,actions);
  queue();
  $('#adaptShot').textContent='Adapt this scene for '+b.market.replace(/^United/,'the United');
  $('#adaptShot').onclick=()=>{
    const s=b.shots.find(x=>x.id===reviewShot);
    actions.revise({...s,review:{note:`Adapt this scene for ${b.audience} in ${b.market}. Explain unfamiliar cultural references through the action. Keep the original meaning, source marks and story core.${s.review.note?' '+s.review.note:''}`}});
  };
  $('#reviewQueue').onclick=e=>{
    const id=e.target.closest('[data-findshot]')?.dataset.findshot;
    if(id) root.querySelectorAll('.rdFilm button')[b.shots.findIndex(s=>s.id===id)]?.click();
  };
}
$('#returnNotes').onclick=()=>$('#feedbackFile').click();
$('#feedbackFile').onchange=async e=>{
  const f=e.target.files[0], msg=$('#reviewMessage'), current=p;
  e.target.value=''; if (!f) return;
  try {
    if(f.size>500000) throw Error('That file is too big. Choose the small .json file with the notes in it.');
    const file=JSON.parse(await f.text());
    if(p!==current || view!=='review') return;
    const {rows,skipped}=R.feedback(p,file), ids=Object.keys(rows);
    if(!ids.length) throw Error('None of those notes match. The pictures may have changed since they were written.');
    const note=skipped.length?` We’ll leave out ${skipped.length} that no longer match.`:'';
    if(!confirm(`Load notes for ${many(ids.length,'picture')}? They’ll replace any notes you have on those pictures.${note}`))return;
    p.feedback={...p.feedback,...rows};
    const ok=save();
    reviewShot=ids.find(id=>rows[id].status==='changes') || ids[0];
    review();msg.textContent=ok?`Loaded notes for ${many(ids.length,'picture')}.${note}`:FULL;
  } catch(err){msg.textContent=err instanceof SyntaxError?'That isn’t a Red Inkstone notes file.':err.message;}
};
const optList=(entries,cur)=>entries.map(([k,label])=>`<option value="${esc(k)}" ${cur===k?'selected':''}>${esc(label)}</option>`).join('');
const marketOptions=()=>Object.entries(RI.markets).map(([k,v])=>[k,v.en]);
function registerForm() {
  const docs=R.licences(p,market), item=docs.find(d=>d.key===listing)||docs[0];
  listing=item.key;
  const textField=(key,label,kind='text')=>`<label>${label}<input type="${kind}" maxlength="160" name="${key}" value="${esc(item[key])}"></label>`;
  $('#assetEditor').innerHTML=`<label>Which part of the story?<select id="regItem">${optList(docs.map(d=>[d.key,(d.flags.length?'• ':'')+d.name]),listing)}</select></label>
    <div class="rdFields"><label>Why can you use it?<select name="basis">${optList(R.modes.map(m=>[m,R.modeNames[m]||m]),item.basis)}</select></label>
    ${textField('ref','Proof, or who to credit')}</div>
    <div id="licenseFields" class="rdFields" ${item.basis==='Licensed'?'':'hidden'}>
    ${textField('owner','Who gave permission?')}${textField('scope','What does it allow?')}
    <label>Which countries?<select name="territory">${optList([['','Choose one'],['all','Everywhere'],...marketOptions()],item.territory)}</select></label>
    ${textField('expires','Until when?','date')}</div>
    <p class="rdDim">${esc(item.action)}</p><p class="rdWarn" id="regIssues"></p>`;
  $('#regItem').onchange=e=>{listing=e.target.value;registerForm();};
  $('#assetEditor').oninput=e=>{
    if(!e.target.name)return;
    const record=Object.fromEntries(new FormData($('#assetEditor')));
    $('#licenseFields').hidden=record.basis!=='Licensed';
    (p.commission.records ||= {})[listing]={...record,name:item.name};
    updateDelivery(save());
  };
  updateDelivery();
}
function updateDelivery(ok=true) {
  const docs=R.licences(p,market), row=docs.find(d=>d.key===listing);
  $('#regIssues').textContent=row.flags.join('. ') || 'Noted. Check the details with whoever owns it.';
  $('#regItem').selectedOptions[0].textContent=(row.flags.length?'• ':'')+row.name;
  const b=R.board(p), decisions=b.shots.map(s=>R.read(p,s));
  const pending=decisions.filter(r=>r.status!=='approved').length;
  const flags=RI.compliance(p,market);
  $('#handoffCount').textContent=`Still to do: approve ${many(pending,'picture')} and fill in ${many(docs.filter(d=>d.flags.length).length,'permission')}.`;
  $('#dispatchStatus').textContent=ok?'Saved in this browser':FULL;
  $('#territoryNote').innerHTML=`<h2>${esc(RI.markets[market].en)}</h2><p class="rdDim">${many(flags.length,'thing')} to think about before you show it there.</p>`+
    flags.map(f=>`<details class="rdLine"><summary>${esc(f.title)}</summary><p>${esc(f.why)} ${esc(f.act)}</p><p class="rdDim">${f.lines.length?'Lines '+esc(f.lines.join(', ')):''}</p></details>`).join('');
}
$('#newEdition').onclick=()=>{
  const q=R.edition(p,$('#branchMarket').value,'edition-'+Date.now().toString(36));
  const next=[q,...mine];
  if(!store.set('ri.lib',next))return toast(FULL);
  mine=next;
  open(clone(q));location.hash='review';
};
function castReview(c,active) {
  const checks=c.cast.flatMap(ch=>ch.scenes.filter(s=>s.key).map(s=>({ch,s})));
  const v=c.visual, panel=$('#visualReview');
  if(!checks.length){panel.replaceChildren();return;}
  const current=checks.find(x=>x.s.key===active) || checks.find(x=>!x.s.rating) || checks[0];
  const {ch,s}=current, actor=p.characters.find(x=>x.id===ch.id);
  const T=RI.timeline(p), puppets=cast();
  panel.innerHTML=`<div class="rdRow rdSpace rdAction"><b>Check the drawings yourself: ${v.checked} of ${v.total} done</b>
    <span class="rdK">${v.percent===null?'Not finished':v.percent+'% match. '+(v.percent>=75?'That’s enough':'Aim for 75%')}</span></div>
    <p class="rdDim">The character is on the left, and the pictures they’re in are on the right. Do they look like the same person? You’ll get a score once you’ve been through them all.</p>
    <select id="pairSelect" class="rdAction" aria-label="Character and scene">${optList(checks.map(x=>[x.s.key,x.ch.name+', scene '+x.s.scene+(x.s.rating?' (done)':'')]),s.key)}</select>
    <figure>${actor?.look?RI.stage.portrait(actor):'<span>No drawing yet</span>'}
    <div>${s.shots.map(id=>RI.stage.frame(T.find(t=>t.id===id).shot,puppets)).join('')}</div></figure>
    <div class="rdRow"><button data-grade="match" aria-pressed="${s.rating==='match'}">Same person</button><button data-grade="different" aria-pressed="${s.rating==='different'}">Looks different</button></div>`;
  $('#pairSelect').onchange=e=>castReview(c,e.target.value);
  panel.querySelectorAll('[data-grade]').forEach(el=>el.onclick=()=>{
    (p.visualChecks ||= {})[s.key]={value:el.dataset.grade,rev:s.rev};
    if (!save())toast(FULL);
    castReview(R.continuity(p));
    $('#pairSelect').focus({preventScroll:true});
  });
}
function deliveryCheck() {
  if (!p.commission || typeof p.commission!=='object' || Array.isArray(p.commission)) p.commission={};
  market=R.marketOf(p);
  const c=R.continuity(p);
  $('#branchMarket').innerHTML=optList(marketOptions().filter(([k])=>k!==market),'');
  $('#clientOrg').value=p.commission.client||'';
  $('#clientUse').value=p.commission.use||'';
  $('#clientMarket').innerHTML=optList(marketOptions(),market);
  $('#clientBrief').oninput=e=>{
    if (!e.target.name) return;
    p.commission[e.target.name]=e.target.value;
    market=R.marketOf(p);
    if(e.target.name==='market')$('#branchMarket').innerHTML=optList(marketOptions().filter(([k])=>k!==market),'');
    updateDelivery(save());
  };
  $('#castCheck').innerHTML=`<div class="rdRow rdSpace"><h2>Do characters look the same in every scene?</h2><b class="rdK">${c.percent===null?'Nobody appears twice':c.percent+'%'}</b></div>
    <p class="rdDim">${c.percent===null?'There’s nothing to compare yet.':`${c.matched} of ${c.total} appearances use the same drawing. We aim for at least 75%.`} This only checks that the drawing is reused. To judge how they look, compare them yourself below.</p>`+
    c.cast.map(ch=>{
      const a=p.characters.find(x=>x.id===ch.id);
      return `<div class="rdLine rdRow"><div class="rdFace">${a?.look?RI.stage.portrait(a):''}</div><div><b>${esc(ch.name)}</b><p class="rdDim">${many(ch.scenes.length,'scene')}${ch.scenes.length===1?'':ch.scenes.every(s=>s.ok)?', same drawing':', drawn differently in some'}</p></div>
        <div class="rdRow">${ch.scenes.map(s=>`<button data-spot="${esc(s.shots[0])}" title="See picture ${esc(s.shots[0])}">${s.ok?'':'! '}${esc(s.scene)}</button>`).join('')}</div></div>`;
    }).join('');
  $('#castCheck').onclick=e=>{const id=e.target.closest('[data-spot]')?.dataset.spot;if(id){reviewStory=p.id;reviewShot=id;location.hash='review';}};
  castReview(c);
  registerForm();
}
$('#clientBrief').onsubmit=$('#assetEditor').onsubmit=e=>e.preventDefault();
$('#checkReport').onclick=e=>saveFile(slug()+'-review.md',()=>RI.report(p,market),e.currentTarget,$('#dispatchStatus'));

/* ---------- deliver ---------- */
let dl = 'en';
const slug = (q = p) => (q.title.en || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'story';
const FILES = [['Script', 'Ready to print, with a circle beside each line.', 'pdf', () => pdfScript()], ['Storyboard', 'Every picture, with camera notes, sound and words.', 'pdf', () => pdfBoard()], ['Script for screenwriting apps', 'Opens in Final Draft, Highland and similar apps.', 'zip', () => zip(['script'])], ['Shooting plan', 'What to film in each place, and who and what you need.', 'csv', () => RI.csv(RI.schedule(p))], ['Shot list', 'A spreadsheet with one row for each picture.', 'csv', () => RI.csv(RI.shotlist(p))], ['Subtitles', 'In Chinese, English and Portuguese.', 'zip', () => zip(['subs'])], ['Sources and ownership', 'Where each line came from, who owns what, and tips for each country.', 'md', () => RI.report(p, market)], ['Artwork', 'Every character and picture, for animators.', 'zip', () => zip(['art'])], ['The whole story as one file', 'Keep this one. You can open it again from Home.', 'json', () => JSON.stringify({ aiGenerated: true, label: RI.LABEL, ...p }, null, 1)]];
const FIT = i => !(i === 3 && ['picture', 'podcast', 'comic'].includes(p.genre)) && !(i === 5 && ['picture', 'comic'].includes(p.genre));
const NAMES = ['script', 'storyboard', 'script-files', 'schedule', 'shot-list', 'subtitles', 'rights-report', 'artwork', 'project'];
const lib = {}; const js = u => lib[u] = lib[u] || new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = () => { delete lib[u]; n(new Error('A helper library did not load. Check the connection and try again.')); }; document.head.append(s); });
// The server keeps its own copies. A page hosted without the server falls back to the public ones.
const JZ = 'lib/jszip.js', JP = 'lib/jspdf.js', CZ = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', CP = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
async function zip(parts) {
  await js(JZ).catch(() => js(CZ)); const z = new JSZip(), s = slug();
  if (parts.includes('script')) for (const l of ['en', 'zh', 'pt']) { z.file(`script/${s}-${l}.fdx`, RI.fdx(p, l)); z.file(`script/${s}-${l}.fountain`, RI.fountain(p, l)); }
  if (parts.includes('subs') && FIT(5)) for (const e of p.episodes) for (const l of ['zh', 'en', 'pt']) z.file(`subtitles/ep${e.n}-${l}.srt`, RI.srt(p, l, e.n));
  if (parts.includes('art')) { const c = cast(); p.characters.filter(x => x.look).forEach(x => z.file(`puppets/${x.id}.svg`, RI.stage.portrait(x))); for (const a of ['16:9', '9:16']) RI.timeline(p).forEach(x => z.file(`frames-${a.replace(':', 'x')}/${x.id}.svg`, RI.stage.frame(x.shot, c, { aspect: a }).replace('>', `><metadata>AI-generated: true. ${RI.LABEL.en}</metadata>`))); }
  if (parts.includes('all')) { if (FIT(3)) z.file(`${s}-schedule.csv`, RI.csv(RI.schedule(p))); z.file(`${s}-shot-list.csv`, RI.csv(RI.shotlist(p))); z.file(`${s}-rights-report.md`, RI.report(p, market));
    z.file('review/client.html',R.copy(p));
    z.file('review/storyboard.json',JSON.stringify(R.storyboard(p),null,2));
    z.file('review/asset-register.json',JSON.stringify(R.licences(p,market),null,2));
    z.file('review/markets.json',JSON.stringify(Object.fromEntries(Object.keys(RI.markets).map(m=>[m,{notes:RI.compliance(p,m),assets:R.licences(p,m)}])),null,2));
    z.file('review/README.txt','To get someone’s opinion, send them client.html and nothing else. They can open it, leave notes and download those notes as a file. Then go to Share, open the pictures and choose “Load someone’s notes”. The other files include your private permission notes.'); z.file(`${s}-project.json`, FILES[8][3]()); z.file(`${s}-script-${dl}.pdf`, await pdfScript()); z.file(`${s}-storyboard-${dl}.pdf`, await pdfBoard()); }
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
// PDF pages are typeset on canvas so Chinese type embeds without shipping a font file
const FL = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif', FZ = '"PingFang HK","Noto Sans HK","Noto Sans CJK HK",sans-serif', FSG = '"Potta One","Noto Sans HK",sans-serif';
const cjk = () => { if (!$('#cjk')) document.head.insertAdjacentHTML('beforeend', '<link id="cjk" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+HK:wght@400;600&display=swap">'); return new Promise(r => { const l = $('#cjk'); if (l.sheet) r(); else { l.onload = l.onerror = r; setTimeout(r, 4000); } }); };
const fnt = (z, px, l = dl) => `${z ? '600 ' : ''}${px}px ${l === 'zh' ? FZ : FL}`;
function wrap(x, t, w) { const tk = String(t).match(/[\u2E80-\u9FFF\uFF00-\uFFEF][，。！？、：；」）]*|[^\s\u2E80-\u9FFF\uFF00-\uFFEF]+\s*|\s+/g) || [], o = []; let c = ''; for (const k of tk) { if (c && x.measureText(c + k.trimEnd()).width > w) { o.push(c.trimEnd()); c = k; } else c += k; } if (c) o.push(c.trimEnd()); return o; }
async function doc(land, W, H, paint) { await js(JP).catch(() => js(CP)); await cjk(); await Promise.all([document.fonts.load('60px "Potta One"', p.title.zh), document.fonts.load(`600 20px "Noto Sans HK"`, p.title.zh), document.fonts.load(`20px "Noto Sans HK"`, p.title.zh + RI.allLines(p).map(x => x.l.zh).join('') + p.characters.map(c => c.zh).join(''))]).catch(() => {}); const d = new jspdf.jsPDF({ orientation: land ? 'l' : 'p', unit: 'pt', format: 'a4', compress: true }); d.setProperties({ title: p.title.en, subject: RI.LABEL.en, creator: 'Red Inkstone', keywords: 'AI-generated' }); let first = true; const page = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#14123a'; x.textBaseline = 'top'; return x; }, flush = x => { if (!first) d.addPage(); first = false; d.addImage(x.canvas.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, d.internal.pageSize.getWidth(), d.internal.pageSize.getHeight()); }; await paint(page, flush); return d.output('blob'); }
const ring = (x, X, Y, m) => { x.save(); x.strokeStyle = x.fillStyle = '#c01d0c'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 9, 0, 7); x.stroke(); if (m === 'a') x.fill(); if (m === 'd') { x.beginPath(); x.arc(X, Y, 9, Math.PI / 2, Math.PI * 1.5); x.fill(); } x.restore(); };
const plate = async e => { const s = epTicket(e), m = /src="([^"]+)"/.exec(s); return new Promise(y => { const i = new Image(); i.onload = () => y(i); i.onerror = () => y(null); i.src = m && !s.startsWith('<svg') ? m[1] : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="600" height="1230" ')); }); };
const pdfScript = () => doc(false, 1240, 1754, async (page, flush) => {
  const pl = await Promise.all(p.episodes.map(plate));
  let x = page(), y = 150, n = 1; const foot = () => { x.font = `18px ${FL}`; x.fillStyle = '#5d5b7d'; x.fillText(`${p.title.en}, page ${n++}`, 120, 1674); x.font = fnt(0, 18); x.fillText(RI.LABEL[dl], 520, 1674); x.fillStyle = '#14123a'; }, need = h => { if (y + h > 1620) { foot(); flush(x); x = page(); y = 120; } };
  pl.slice(0, 3).forEach((i, n) => i && x.drawImage(i, 120 + n * 250, y, 220, 451)); y += 520; x.font = `140px ${FSG}`; x.fillText(p.title.zh, 112, y); y += 180; x.font = `500 48px ${FL}`; x.fillText(dl === 'pt' ? p.title.pt : p.title.en, 120, y); y += 80; x.font = fnt(0, 26); wrap(x, L(p.logline, dl), 900).forEach(t => { x.fillText(t, 120, y); y += 38; }); y += 50;
  for (const e of p.episodes) { need(150); x.font = fnt(1, 34); x.fillText(`${e.n}  ${L(e.title, dl)}`, 120, y); y += 66; e.scenes.forEach((s, si) => { need(130); x.font = fnt(1, 22); x.fillText(`${e.n}.${si + 1}  ${s.int ? 'INT.' : 'EXT.'} ${L(s.place, dl)}, ${L(s.time, dl)}`, 120, y); y += 44; s.lines.forEach(l => { const say = l.t === 'd', X = say ? 250 : 120, w = say ? 470 : 640; x.font = fnt(0, 24); const b = wrap(x, L(l, dl), w); x.font = `17px ${FL}`; const nt = wrap(x, l.note || (l.cite || []).map(c => (RI.packOf(p).facts[c] || {}).en).filter(Boolean)[0] || '', 300), h = Math.max(b.length * 36 + (say ? 32 : 0), nt.length * 24) + 22; need(h); ring(x, 90, y + 14, l.p); let Y = y; if (say) { x.font = fnt(1, 20); x.fillText(RI.nameOf(p, l.who, dl), X, Y); Y += 32; } x.font = fnt(0, 24); b.forEach(t => { x.fillText(t, X, Y); Y += 36; }); x.fillStyle = '#c01d0c'; x.font = `17px ${FL}`; nt.forEach((t, i) => x.fillText(t, 830, y + 4 + i * 24)); x.fillStyle = '#14123a'; y += h; }); y += 26; }); y += 30; }
  foot(); flush(x);
});
const img = svg => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(new Error('A frame could not be drawn.')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="960" height="540" ')); });
const pdfBoard = () => doc(true, 1754, 1240, async (page, flush) => {
  const T = RI.timeline(p), c = cast(); for (let i = 0; i < T.length; i += 6) { const x = page(); x.font = `42px ${FSG}`; x.fillText(p.title.zh, 80, 56); x.font = `22px ${FL}`; x.fillText(`${p.title.en}, storyboard ${i / 6 + 1} of ${Math.ceil(T.length / 6)}`, 92 + 44 * p.title.zh.length, 72);
    for (let j = 0; j < 6 && T[i + j]; j++) { const s = T[i + j], X = 80 + (j % 3) * 540, Y = 140 + (j / 3 | 0) * 530; x.drawImage(await img(RI.stage.frame(s.shot, c)), X, Y, 510, 287); x.font = `600 20px ${FL}`; x.fillText(`${s.id}  ${s.shot.size}  ${s.dur} s`, X, Y + 300); x.font = `18px ${FL}`; let Yy = Y + 328; x.fillStyle = '#5d5b7d'; wrap(x, `${s.shot.move}, ${s.shot.lens}. ${s.shot.sound}.`, 505).slice(0, 2).forEach(t => { x.fillText(t, X, Yy); Yy += 24; }); x.fillStyle = '#14123a'; x.font = fnt(0, 19); s.lines.slice(0, 3).flatMap(l => wrap(x, (l.t === 'd' ? RI.nameOf(p, l.who, dl) + ': ' : '') + L(l, dl), 505)).slice(0, 5).forEach(t => { x.fillText(t, X, Yy + 4); Yy += 26; }); }
    x.font = fnt(0, 16); x.fillStyle = '#5d5b7d'; x.fillText(RI.LABEL[dl], 80, 1200); flush(x); }
});
async function saveFile(name, make, btn, msg = $('#dlmsg')) {
  if (!cap.downloads) { msg.textContent = 'You can’t download files here. Sign in and open the page again.'; return; } const old = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing'; msg.textContent = '';
  try { const t1 = performance.now(), data = await make(); tell({ who: 'code', tool: 'script_export', state: 'ok', text: `Made ${name}`, ms: performance.now() - t1 }); await cap.downloads.save({ filename: name, data }); msg.textContent = `Saved ${name}.`; } catch (e) { msg.textContent = e && e.code === 'declined' ? '' : (e && e.message) || 'That file could not be saved. Try again.'; } finally { btn.disabled = false; btn.textContent = old; }
}
function deliver() {
  const open = Object.keys(issues()).length; $('#dlp').textContent = open ? `${many(open, 'line')} in the script may be wrong. You can still download it, but it’s better to fix ${open > 1 ? 'them' : 'it'} first.` : 'Get someone’s opinion, or download the files and start making it.';
  seg($('#langs3'), LANG, dl, k => { dl = k; deliver(); }); $('#schd').hidden = !FIT(3); $('#files').innerHTML = FILES.map((f, i) => !FIT(i) ? '' : `<div class="row file"><div><b>${f[0]}</b><p>${f[1]}</p></div><button class="btn q sm" data-f="${i}" aria-label="Save ${esc(f[0])} as ${f[2].toUpperCase()}">${f[2].toUpperCase()}</button></div>`).join('');
  const s = RI.schedule(p); $('#sch').innerHTML = `<thead><tr>${['Place', 'Scene', 'Time', 'Who', 'Things you need', 'Effects', 'Seconds', 'Remember'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${s.map((r, i) => `<tr><td>${i && s[i - 1].place === r.place ? '' : `<b style="font-weight:600">${esc(r.place)}</b><br><span lang="zh">${esc(r.placeZh)}</span>`}</td><td>${r.scene}</td><td>${r.ie}, ${esc(r.time.toLowerCase())}</td><td>${esc(r.cast)}</td><td>${esc(r.props)}</td><td>${esc(r.fx)}</td><td>${r.secs}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody>`;
}
$('#files').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { const i = +b.dataset.f, f = FILES[i]; saveFile(`${slug()}-${NAMES[i]}${[0, 1].includes(i) ? '-' + dl : ''}.${f[2]}`, f[3], b); } };
$('#zip').onclick = e => saveFile(`${slug()}-package.zip`, () => zip(['script', 'subs', 'art', 'all']), e.currentTarget);

/* ---------- system ---------- */
const TOOLS = [['storyboard_plan','Builds a shot breakdown and checks recurring character designs.','Project in. Camera, timing, lines and cast by shot out.'], ['culture_lookup', 'Finds a subject’s dated facts and where sources disagree.', 'IP name in. Facts, status and links out.'], ['world_check', 'Holds the cast, rules, looks and plot. Replays who has what and who knows what, scene by scene.', 'Project in. Plot, continuity and form problems out.'], ['story_template', 'Gives a writing model the form, the rules and the exact format to return.', 'IP, form, audience, market in. Brief out.'], ['culture_verify', 'Tests each line’s mark against sources, numbers, period and custom.', 'Draft in. Corrected marks and flags out.'], ['culture_translate', 'Checks each translation for gaps, lost terms and subtitle speed, and returns the glossary.', 'Project in. Flags and glossary out.'], ['guofeng_draw', 'Draws a shot from puppets, sets and a camera, in any frame shape.', 'Shot in. SVG out.'], ['market_review', 'Lists legal duties with sources, and editorial advice for a market. Also the rights ledger.', 'Project and market in. Report out.'], ['script_export', 'Writes Final Draft, Fountain, subtitles, shot list and schedule.', 'Project and format in. File out.']];
$('#tl').innerHTML = TOOLS.map(t => `<div class="row tl"><b>${t[0]}</b><span>${t[1]}</span><span class="s2">${t[2]}</span></div>`).join('');

/* ---------- routing ---------- */
const VIEWS = { review, deliveryCheck, characters, start: home, make: makePage, run: runView, film, script, checks, deliver, making: () => making(), tools: toolsPage, system }, STORY = ['film', 'script', 'checks', 'review', 'deliveryCheck', 'deliver', 'making'];
function langs() { seg($('#langs'), LANG, lang, k => { lang = k; editing = null; langs(); script(); }); }
let view = 'start';
const TAB = { review: 'deliver', deliveryCheck: 'deliver', making: 'deliver' };
const NAV = { characters: 'characters', start: 'start', make: 'make', run: 'make', tools: 'system', system: 'system' };
function show(v) {
  view = v; if (v === 'system') room(ROOM.fox); else if (STORY.includes(v) && v !== 'script') room(ROOM[p.pack] || ROOM.web); document.body.dataset.view = v; const st = STORY.includes(v); if (st) document.body.dataset.story = 1; else delete document.body.dataset.story; $('#tabs').hidden = !st; $('#tabt').textContent = p.title.en;
  $$('[data-v]').forEach(s => { if (s.tagName === 'SECTION') s.hidden = s.dataset.v !== v; }); const mark = (sel, h) => $$(sel).forEach(a => { if (a.getAttribute('href') === '#' + h) { a.setAttribute('aria-current', 'page'); if (sel[1] === 't') { const b = a.parentNode; if (a.offsetLeft + a.offsetWidth > b.scrollLeft + b.clientWidth || a.offsetLeft < b.scrollLeft) b.scrollLeft = a.offsetLeft - 60; } } else a.removeAttribute('aria-current'); }); mark('nav a', NAV[v]); mark('#tabs a', TAB[v] || v);
}
function route() { let v = location.hash.slice(1); if (v === 'storyboard') v = 'film'; if (['world', 'memory', 'markets', 'rights'].includes(v)) { openQ = v; v = 'checks'; history.replaceState(null, '', '#checks'); } if (!Object.hasOwn(VIEWS, v)) v = 'start'; if (v === 'run' && !job) v = 'make'; if (view === 'run' && v !== 'run' && job?.state === 'ready') job = null; if (!th.hidden) leave(); if ($('#direct').open)$('#direct').close(); if (v !== 'script') { sceneId = ''; revising?.abort(); $('#compare').close(); } rushStop(); trailStop(); pvStop(); show(v); VIEWS[v](); scrollTo(0, 0); pill(); if (autoplay) { autoplay = false; if (v === 'film') theatre(0); } }
addEventListener('scroll', () => document.body.classList.toggle('down', scrollY > 40), { passive: true });
function all() { nowScene = ''; langs(); if (VIEWS[view]) VIEWS[view](); }
addEventListener('hashchange', route);
let rsz = 0, was = shape(); addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { if (was === shape()) return; was = shape(); nowScene = ''; if (!th.hidden) { if (!hold) load(shot); } else if (VIEWS[view]) VIEWS[view](); }, 200); });
start(); avatar(); langs(); route();
(async () => { const use = n => window.claude && claude.use ? claude.use(n).catch(() => null) : Promise.resolve(null); use('downloads').then(d => cap.downloads = d); use('tts').then(t => { cap.tts = t; $('#voice').hidden = !t; }); cap.sample = await use('sample'); cap.ready = true;
  $('#askb').textContent=cap.sample?'Ask '+AI():'Edit with AI';
  if(!cap.sample?.locked)$('#scriptHint').firstChild.textContent=cap.sample?'Preview the writing process. ':'Live writing is offline. ';
  const writer = cap.sample?.modelId?.replace(/^gemini-/, 'Gemini ').replace(/-/g, ' ').replace(/flash lite/i, 'Flash-Lite') || AI();
  $('#engine').textContent = cap.sample ? `${writer} will write it, in Chinese, English and Portuguese.` : 'No AI is connected here, so you can’t write a new one yet. You can still watch the example.';
  $('#run').textContent = cap.sample ? `Write it with ${AI()}` : 'Write it'; if (!cap.sample) { $('#run').className = 'btn glassb'; $('#replay').className = 'btn red'; $('#plan .bx').insertBefore($('#replay'), $('#run')); }
})();
window.claude?.hot?.snapshot(() => ({ ep, lang, ask: $('#ask').value })); window.claude?.hot?.ready?.(d => { if (!d) return; if (d.lang) lang = d.lang; if (d.ep) ep = d.ep; if (d.ask) $('#ask').value = d.ask; all(); });
RI.app = { get p() { return p; }, zip, pdfScript, pdfBoard, FILES };
}
