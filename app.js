{
const RI = globalThis.RI, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o)), store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const LANG = { zh: '中文', en: 'English', pt: 'Português' }, MK = { a: 'Attested', d: 'Disputed', i: 'Invented' };
// The shelf: finished stories that ship with the studio, and every story written or opened here
const SHIP = [RI.sample, RI.geminiSample, ...RI.examples], shipped = id => SHIP.find(x => x.id === id);
let mine = store.get('ri.lib') || []; { const old = store.get('ri.live.1'); if (old && old.id && !mine.some(x => x.id === old.id)) { mine.unshift(old); if (store.set('ri.lib', mine)) try { localStorage.removeItem('ri.live.1'); } catch {} } }
const load0 = id => clone(mine.find(x => x.id === id) || (shipped(id) && (store.get('ri.ed.' + id) || shipped(id))) || RI.sample);
let p = load0(store.get('ri.open')), ep = 1, lang = 'en', aspect = 'fill', market = p.market, undo = [], flash = {}, editing = null, cap = {}, abort = null;
const FULL = 'This browser is out of space, so that was not kept. Save the project file under Share, or delete a story.';
const isSample = () => p.id === RI.sample.id, save = () => { let ok; if (shipped(p.id)) ok = store.set('ri.ed.' + p.id, p); else { const i = mine.findIndex(x => x.id === p.id); if (i < 0) mine.unshift(clone(p)); else mine[i] = clone(p); ok = store.set('ri.lib', mine); } if (!ok) flash.msg = FULL; return ok; };
const open = q => { p = q; ep = 1; undo = []; market = p.market; shot = 0; editing = null; lang = 'en'; store.set('ri.open', p.id); };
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
const paint = (box, shot, c, quick, lift = .06) => { wet(box, shot.stage); let h = shot; if (tall()) { const at = shot.atv || (shot.size === 'ELS' ? [900, 560] : shot.at) || [800, 560], w = (shot.w || RI.stage.camera(shot, '16:9')[2]) * .72; h = { ...shot, at: [at[0], at[1] + Math.min(960, w) * lift] }; } const s = lay(box, RI.stage.frame(h, c, { aspect: tall() ? '1:1' : '16:9' }), quick); s.parentNode.classList.toggle('flip', !!shot.flip); return s; };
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

/* ---------- stories ---------- */
const SHORT = { taihang: ['大坑火龍', 'Tai Hang Fire Dragon'], whitesnake: ['白蛇傳', 'The White Snake'], sushi: ['夜遊', 'A Night Walk'], fox: ['九尾狐', 'The Nine-Tailed Fox'], monkey: ['齊天大聖', 'The Monkey King'], own: ['自選', 'Your Own Story'] };
let opened = '';
function start() {
  const f = store.get('ri.brief') || {}, cur = SHORT[f.pack] ? f.pack : 'taihang';
  $('#packs').insertAdjacentHTML('beforeend', Object.keys(SHORT).map(id => `<label><input type="radio" name="pack" value="${id}" ${cur === id ? 'checked' : ''} aria-label="${esc(SHORT[id][1])}"><span class="tk">${baked(id, '')}</span></label>`).join(''));
  const opt = (o, c) => Object.entries(o).map(([k, v]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${esc(v.en)}</option>`).join('');
  $('#f-genre').innerHTML = opt(RI.genres, f.genre); $('#f-aud').innerHTML = opt(RI.audiences, f.audience || 'teen'); $('#f-market').innerHTML = opt(RI.markets, f.market || 'uk'); $('#f-angle').value = f.angle || ''; $('#f-own').value = f.own || ''; $('#notes').value=f.notes || ''; $('#research').open=!!f.notes;
  $('#brief').onchange = () => { store.set('ri.brief', brief()); startProject(); }; $('#brief').oninput = () => store.set('ri.brief', brief());
  $('#optb').onclick = () => $('#opts').showModal(); $('#optok').onclick = () => $('#opts').close(); $('#opts').onclick = e => { if (e.target === $('#opts')) $('#opts').close(); };
  $('#opts').onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#opts').close(); } };
  $('#watch0').onclick = () => { open(load0(demo(brief().pack))); location.hash = 'film'; theatre(0); };
}
// The newest finished story for a legend: yours first, then ours
const demo = pack => ([...mine, ...SHIP].find(x => x.pack === pack) || { id: { monkey: 'ex-palm' }[pack] || RI.sample.id }).id;
const brief = () => ({ pack: ($('[name=pack]:checked') || {}).value, own: $('#f-own').value.trim(), notes:$('#notes').value.trim(), genre: $('#f-genre').value, audience: $('#f-aud').value, market: $('#f-market').value, angle: $('#f-angle').value.trim() });
function startProject() {
  const b = brief(), k = RI.packs[b.pack]; room(ROOM[b.pack]); $('#az').textContent = SHORT[b.pack][0]; $('#ah').textContent = SHORT[b.pack][1]; $('#ownrow').hidden = !!k;
  $('#ab').textContent = k ? k.blurb : 'Name a subject for web research, or add your own notes. You review the evidence.';
  $('#setline').textContent = `${RI.genres[b.genre].en} for ${RI.audiences[b.audience].en.toLowerCase()} in ${{ hk: 'Hong Kong', uk: 'the UK', us: 'the US', pt: 'Portugal', my: 'Malaysia' }[b.market] || RI.markets[b.market].en}.`;
  $('#watch0 span').textContent = `Watch ${load0(demo(b.pack)).title.en}`;
  if (opened !== b.pack + shape()) { const first = !opened; opened = b.pack + shape(); paint($('#hpic'), ...scene0(b.pack), first, .16); }
  shelf();
}
function system() {
  const s = RI.sample, ln = (a, b, d) => s.episodes[a].scenes[b].lines[d], M = [['a', 'Attested', 'Links to a primary or corroborated source. Check that the evidence supports the wording.', ln(2, 1, 0)], ['d', 'Disputed', 'Sources differ, or only one says so. Tell it, but don’t claim it.', ln(0, 1, 0)], ['i', 'Invented', 'A creative addition. Document the author and review rights before licensing.', ln(2, 2, 3)]];
  $('#marks').innerHTML = M.map(([m, n, d, l]) => `<div class="row mrk">${mk(m)}<div><h3>${n}</h3><p style="margin-top:4px">${d}</p></div><div><q><span lang="zh">${esc(l.zh)}</span><span>${esc(l.en)}</span></q><p class="n">${l.note ? esc(l.note) : 'Cho is our character, so this line belongs to the writer.'}</p></div></div>`).join('');
}
// Every finished story, as a row of stills
const heroShot = (q, t) => q.id === RI.sample.id ? t.find(x => x.id === '3.1A') || t[0] : t.find(x => x.shot.stage.items.some(i => ['fox', 'python', 'dragon', 'pillars'].includes(i.p)) && x.shot.stage.items.some(i => i.c)) || t.find(x => x.shot.stage.items.filter(i => i.c).length > 1 && ['LS', 'ELS'].includes(x.shot.size)) || t[0];
const still = {}, card = q => { const own = !shipped(q.id), k = q.id + (own ? (q.edits || []).length : ''); if (!still[k]) { const t = RI.timeline(q); still[k] = RI.stage.frame(heroShot(q, t).shot, cast(q), { aspect: '16:9' }); } return `<div class="it"><button type="button" data-open="${esc(q.id)}" aria-label="Open ${esc(q.title.en)}"><div class="fr pap">${still[k]}</div><p><b>${esc(q.title.en)}</b></p><p>${q.id===RI.geminiSample.id?'Gemini example · ':''}${gen(q).en}${q.episodes.length > 1 ? ', ' + many(q.episodes.length, gen(q).unit.toLowerCase()) : ''}</p></button>${own ? `<button type="button" class="del" data-del="${esc(q.id)}">Delete</button>` : ''}</div>`; };
function shelf() {
  $('#shelf').innerHTML = [...mine, ...SHIP].map(q => { try { return card(q); } catch { return ''; } }).join('') + '<div class="it"><button type="button" id="openf"><div class="fr add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></div><p><b>Open a Story File</b></p><p>A project file saved from Share</p></button></div>';
}
$('#shelf').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.open) { open(load0(d.open)); location.hash = 'film'; }
  else if (d.del) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Delete for good?'; b.onblur = () => shelf(); return; } b.onblur = null; mine = mine.filter(x => x.id !== d.del); store.set('ri.lib', mine); if (p.id === d.del) open(load0()); startProject(); }
  else $('#file').click();
};
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (!j || !Array.isArray(j.episodes) || !Array.isArray(j.characters) || !j.title) throw 0; if(!Object.hasOwn(RI.packs,j.pack)) {
      const data=j.packData;
      if(j.pack!=='web' || !data?.facts || !data?.sources) throw 0;
      data.kind='unclear';data.deny=[];data.text='';
      for(const fact of Object.values(data.facts)) {
        if(!Array.isArray(fact.src) || typeof fact.en!=='string') throw 0;
        fact.s='web';
      }
    }
    if(!Object.hasOwn(RI.markets,j.market) || !Object.hasOwn(RI.genres,j.genre) || !Object.hasOwn(RI.audiences,j.audience)) throw 0;
    const { project: q } = RI.normalise(j);
    if(!q.episodes.every(e=>e.scenes.length && e.scenes.every(s=>s.lines.length && s.shots.length)))throw 0; if (!RI.timeline(q).length) throw 0; q.edits = (Array.isArray(j.edits) ? j.edits : []).map(x => ({ at: String(x.at), line: String(x.line), what: String(x.what) })); q.id = 'file-' + Date.now().toString(36); open(q); const ok = save(); location.hash = 'film'; if (!ok) flash.msg = FULL; }
  catch { $('#shelfnote').textContent = 'That is not a Red Inkstone project file. Look for the .json you saved from Share.'; }
};
const projects = () => { $('#story').textContent = p.title.en; };

/* ---------- script ---------- */
const srcLinks = cites => { const k = RI.packOf(p), ids = [...new Set(cites.flatMap(c => k.facts[c]?.src||[]))]; return ids.map(i => k.sources[i] && /^https:\/\//.test(k.sources[i].url) ? `<a href="${esc(k.sources[i].url)}" target="_blank" rel="noopener" title="${esc(k.sources[i].t)}">${esc(short(k.sources[i].by))}</a>` : '').filter(Boolean).join(', '); };
const short = s => ({ 'HKSAR Government': 'ICH Office', 'The Education University of Hong Kong': 'EdUHK', 'CUHK Department of English': 'CUHK', 'Cathay, interviews with the troupe': 'Cathay', 'Hong Kong Free Press / AFP': 'HKFP', 'The Young Reporter, HKBU': 'HKBU', 'Marie Claire Taiwan': 'Marie Claire', 'CUHK Institute of Chinese Studies': 'CUHK', 'Education Bureau, HKSAR': 'EDB' }[s] || s);
let nowScene = '', eye = null;
function script() {
  const e = p.episodes.find(x => x.n === ep) || p.episodes[0]; ep = e.n; const r = RI.rights(p), iss = issues(), bad = Object.keys(iss).length;
  room(FIELD[(ep - 1) % 4]); projects(); $('#se').textContent = L(e.title); $('#se').className = cls(lang);
  $('#key').innerHTML = ['a', 'd', 'i'].map(m => `<span>${mk(m)}${r.count[m]} ${MK[m].toLowerCase()}</span>`).join('');
  seg($('#eps'), Object.fromEntries(p.episodes.map(x => [x.n, `${unit()} ${x.n}`])), ep, k => { ep = +k; editing = null; script(); scrollTo(0, 0); }); $('#eps').hidden = p.episodes.length < 2;
  $('#status').textContent = flash.msg || (bad ? `${bad} line${bad > 1 ? 's' : ''} need${bad > 1 ? '' : 's'} attention.` : 'No automated flags. Review sources before publishing.'); $('#status').style.color = bad && !flash.msg ? 'var(--proof)' : '';
  $('#ask').placeholder = `Ask for a change${isSample() ? ': make Hoi’s guilt clearer' : ''}`; $('#undo').hidden = !undo.length; $('#plant').hidden = !isSample();
  $('#lines').innerHTML = e.scenes.map((s, si) => `<section class="scene"><h2><span class="${cls(lang)}">${esc(L(s.place))}</span>, ${esc(lang === 'en' ? s.time.en.toLowerCase() : L(s.time))}</h2>` + s.lines.map((l, li) => {
    const id = `${e.n}.${si + 1}.${li + 1}`, b = iss[id], who = l.t === 'd' ? RI.nameOf(p, l.who, lang) : '', src = srcLinks(l.cite || []);
    const evidence = (l.cite||[]).map(key=>RI.packOf(p).facts[key]).filter(Boolean)
      .map(f=>'<p><b>'+esc(f.s)+'</b> · '+esc(f.en)+'</p>').join('');
    const evidencePanel=evidence?'<details class="evidence"><summary>Check evidence</summary>'+evidence+'</details>':'';
    const note = b ? b.map(x => `<p class="bug">${esc(x.msg)}${x.fix ? ` ${esc(x.fix)}` : ''}</p>`).join('') : `${l.note ? `<p>${esc(l.note)}</p>` : ''}${src ? `<p>${l.p === 'd' ? 'See' : 'From'} ${src}</p>` : ''}`;
    return `<div class="ln ${b ? 'bad' : ''}" id="l-${id}" data-s="${si}" data-l="${li}"><button class="mark" data-mark="${id}" title="${MK[l.p]}. Change mark" aria-label="${MK[l.p]}. Change mark">${mk(l.p)}</button><div class="body">${who ? `<span class="who ${cls(lang)}">${esc(who)}</span>` : ''}${editing === id ? `<label class="sr" for="edt">Edit line</label><textarea id="edt" class="${cls(lang)}">${esc(L(l))}</textarea><div style="display:flex;gap:18px;margin-top:8px"><button type="button" class="btn sm" data-save="${id}">Save</button><button class="txt" data-cancel>Cancel</button></div>` : `<p class="t ${cls(lang)} ${l.t === 'a' ? 'act' : ''}" ${lang !== 'en' ? `lang="${lang === 'zh' ? 'zh-HK' : 'pt'}"` : ''}>${esc(L(l))}</p>`}</div><div class="note">${note}${evidencePanel}</div>${editing === id ? '' : `<button class="txt ed" data-edit="${id}">Edit</button>`}</div>`;
  }).join('') + '</section>').join('');
  flash = {}; watch();
}
// The picture beside the script follows the line you are reading
function lookAt(row) {
  if (!row) return; $$('.ln.now').forEach(x => x.classList.remove('now')); row.classList.add('now'); const s = p.episodes[ep - 1].scenes[+row.dataset.s], li = +row.dataset.l, i = Math.max(0, s.shots.findIndex(h => (h.lines || []).includes(li))), h = s.shots[i]; if (!h) return;
  const key = `${p.id}.${ep}.${row.dataset.s}.${i}.${shape()}`; $('#from').dataset.id = `${ep}.${+row.dataset.s + 1}${String.fromCharCode(65 + i)}`; $('#slug').textContent = `${s.place.en}, ${s.time.en.toLowerCase()}`; if (key === nowScene) return;
  nowScene = key; const box = $('#spic'), wide = innerWidth > 1080; wet(box, h.stage); lay(box, RI.stage.frame(h, cast(), { aspect: wide && box.clientHeight > box.clientWidth ? '9:16' : '16:9' }));
}
function watch() { eye && eye.disconnect(); if (innerWidth > 1080 || scrollY < 10) lookAt($('.ln')); eye = new IntersectionObserver(es => { const v = es.filter(x => x.isIntersecting).pop(); if (v && scrollY > 10) lookAt(v.target); }, { rootMargin: innerWidth > 1080 ? '-38% 0px -58% 0px' : '-52% 0px -44% 0px' }); $$('.ln').forEach(x => eye.observe(x)); }
$('#lines').addEventListener('focusin', e => lookAt(e.target.closest('.ln'))); $('#lines').addEventListener('mouseover', e => { if (innerWidth > 1080) lookAt(e.target.closest('.ln')); });
$('#from').onclick = () => theatre(Math.max(0, RI.timeline(p).findIndex(x => x.id === $('#from').dataset.id)), true);
const find = id => RI.allLines(p).find(x => x.id === id), push = () => { undo.push(clone(p)); if (undo.length > 30) undo.shift(); };
const log = (line, what) => { p.edits = p.edits || []; const d = new Date(); p.edits.push({ at: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, line, what }); };
$('#lines').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.edit) { editing = d.edit; script(); $('#edt').focus(); }
  else if ('cancel' in d) { editing = null; script(); }
  else if (d.save) { const x = find(d.save), v = $('#edt').value.trim(); if (v && v !== L(x.l)) { push(); const old = L(x.l); x.l[lang] = v; log(d.save, `${LANG[lang]} rewritten from “${old}” to “${v}”`); save(); } editing = null; script(); }
  else if (d.mark) { const x = find(d.mark), n = { a: 'd', d: 'i', i: 'a' }[x.l.p]; push(); log(d.mark, `Mark changed from ${MK[x.l.p].toLowerCase()} to ${MK[n].toLowerCase()}`); x.l.p = n; save(); flash.msg = `Line ${d.mark} is now ${MK[n].toLowerCase()}.`; script(); const m = $(`[data-mark="${d.mark}"]`); m && m.focus({ preventScroll: true }); }
};
$('#undo').onclick = () => { p = undo.pop(); save(); editing = null; script(); };
// Four realistic mistakes: a unit slip from real press coverage, a contested count, a broken custom, an anachronism
$('#plant').onclick = () => {
  push(); ep = 3; editing = null; const q = p.episodes[2].scenes; Object.assign(q[1].lines[0], { en: 'A 67-foot dragon, planted with 72,000 sticks of incense, catches light one point at a time.', zh: '六十七呎長的火龍，插滿七萬二千枝香，一點一點亮起。', pt: 'Um dragão de 67 pés, cravado com 72.000 paus de incenso, acende-se ponto a ponto.', cite: ['length', 'incense'], p: 'a' });
  Object.assign(q[1].lines[3], { zh: '阿草抬起火龍，咬着手電筒。', en: 'Cho carries the dragon, a flashlight between her teeth.', pt: 'Cho carrega o dragão, com uma lanterna elétrica entre os dentes.' }); script(); const n = Object.values(issues()).flat().length;
  $('#status').textContent = `Planted 4 errors in 2 lines. The checker raised ${n} flags. Undo to restore.`; $('#status').style.color = 'var(--proof)'; $('#l-3\\.2\\.1').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
};
const NOPE = () => window.claude && claude.standalone ? 'No writing model is connected. Stop the server, run “npm run setup”, then start it again. Every finished story works without one.' : 'Live writing needs a signed-in Claude viewer, which this view doesn’t have. Every finished story works in full.';
const errText = e => ({ rate_limited: `${AI()} is busy or your usage limit is reached. Wait a little, then try again.`, not_granted: 'Permission to use Claude was declined. Press the button again to allow it.' }[e && e.code] || (e && e.message) || 'The run stopped. Try again.');
let revising=null;
function compareEdits(r,request,baseline) {
  const dialog=$('#compare'), byId=new Map(RI.allLines(r.project).map(x=>[x.id,x.l]));
  const checks=[...RI.verify(r.project),...RI.consistency(r.project).issues,...RI.form(r.project).issues];
  $('#compareTitle').textContent='Review '+many(r.changed.length,'change');
  $('#reply').textContent=r.reply;
  $('#diff').innerHTML=r.changed.map(id=>{
    const old=find(id).l, next=byId.get(id);
    const lines=l=>'<p class="old">'+esc(L(old,l))+'</p><p class="new">'+esc(L(next,l))+'</p>';
    return '<article><small>Line '+esc(id)+' · '+MK[old.p]+' → '+MK[next.p]+'</small>'+lines(lang)+
      '<details><summary>Other languages</summary>'+Object.keys(LANG).filter(l=>l!==lang).map(l=>lines(l)).join('')+'</details>'+
      checks.filter(x=>x.line===id).map(x=>'<p class="warn">'+esc(x.msg)+'</p>').join('')+'</article>';
  }).join('');
  $('#discard').onclick=()=>dialog.close();
  $('#applyChanges').onclick=()=>{
    dialog.close();
    if(JSON.stringify(p)!==baseline) { $('#status').textContent='The story changed. Request a new revision.';return; }
    push(); p=r.project; log(r.changed.join(', '),AI()+' revision · '+request);
    flash.msg=many(r.changed.length,'line')+' changed. Use Undo to revert.';
    save(); $('#ask').value=''; editing=null; script();
    document.getElementById('l-'+r.changed[0])?.scrollIntoView({block:'center'});
  };
  dialog.showModal(); dialog.scrollTop=0;
}
$('#askf').onsubmit=async e=>{
  e.preventDefault();
  if (revising) {revising.abort();return;}
  const request=$('#ask').value.trim();
  if(!request)return $('#ask').focus();
  if(!cap.sample){$('#status').textContent=NOPE();return;}
  const baseline=JSON.stringify(p), part=ep;
  const ctrl=revising=new AbortController();
  $('#askb').textContent='Cancel';$('#ask').readOnly=true;
  $('#status').textContent=AI()+' is drafting changes…';
  try {
    const r=await RI.agent.revise(cap.sample, JSON.parse(baseline), part, request, ctrl.signal);
    if(ctrl.signal.aborted || view!=='script')return;
    if(JSON.stringify(p)!==baseline || part!==ep){$('#status').textContent='The script changed. Request a new revision.';return;}
    if(!r.changed.length){$('#status').textContent=r.reply||'No changes suggested.';return;}
    $('#status').textContent='Original script kept until you apply changes.';
    compareEdits(r,request,baseline);
  } catch(x) { $('#status').textContent=ctrl.signal.aborted?'Revision cancelled.':errText(x); }
  finally { revising=null; $('#askb').textContent='Revise';$('#ask').readOnly=false; }
};

/* ---------- live run: watch it being made ---------- */
const STEPS = [['look', 'Look up sources', 'Reading the sources'], ['world', 'Build the world', 'Casting the story'], ['write', 'Write the script', 'Writing'], ['check', 'Check every line', 'Checking every line'], ['repair', 'Repair what failed', 'Repairing'], ['draw', 'Draw the film', 'Drawing the film'], ['review', 'Review rights and market', 'Reviewing the rights']];
let rushT = 0; const rushStop = () => { clearInterval(rushT); $('#rush').textContent = ''; };
// Show each finished part while the next one is being written
function rushes(draft) {
  let q; try { q = RI.normalise(clone(draft)).project; } catch { return; } const R = RI.timeline(q).filter(x => x.ep.n === q.episodes.length), c = Object.fromEntries(q.characters.map(x => [x.id, x])); if (!R.length) return; let i = 0;
  const next = () => { const x = R[i++ % R.length], l = x.lines.find(l => l.t === 'd') || x.lines[0]; paint($('#rpic'), x.shot, c); $('#rush').textContent = l ? (l.who ? RI.nameOf(q, l.who, 'en') + ': ' : '') + l.en : ''; }; clearInterval(rushT); next(); rushT = setInterval(next, 5200);
}
$('#brief').onsubmit = e => { e.preventDefault(); write(brief()); };
async function write(b,progress={}) {
  if (abort) return;
  if (b.pack === 'own' && b.notes?.split(/\r?\n/).filter(x=>x.trim()).length>14) { $('#runnote').textContent='Use up to 14 research notes.'; return; }
  if (b.pack === 'own' && !b.own) { $('#runnote').textContent = 'Name a subject first.'; return $('#f-own').focus(); }
  if (!cap.sample) { $('#runnote').textContent = cap.ready ? NOPE() : 'Connecting. Try again in a moment.'; return; }
  $('#suggestions').hidden=!progress.suggestions;
  if(progress.suggestions) $('#suggestions').srcdoc=progress.suggestions;
  $('#retry').hidden=true;
  $('#retry').onclick=()=>write(b,progress);
  $('#runnote').textContent = ''; room(ROOM[b.pack] || ROOM.web); paint($('#rpic'), ...scene0(b.pack), true); rushStop(); $('#runtitle').textContent = 'Starting'; $('#steps').innerHTML = STEPS.map(([i, n]) => `<li data-i="${i}">${mk('i')}<b>${n}</b><span></span></li>`).join(''); $('#runsub').textContent = AI()+' is working on your story. Completed scenes will appear here.'; $('#stop').textContent = 'Stop'; show('run'); scrollTo(0, 0); abort = new AbortController(); const run = abort;
  const ui = { suggestions(html) {
    if (run!==abort) return;
    const frame=$('#suggestions');
    progress.suggestions=html;
    frame.srcdoc=html;
    frame.hidden=false;
  }, step(i, s, t) { if (run !== abort) return; const li = $(`#steps [data-i=${i}]`); li.dataset.s = s; if (t !== undefined) li.lastElementChild.textContent = t; if (s === 'on') $('#runtitle').textContent = i === 'write' && t ? t.replace(/^Part (\d) of (\d): (.*)$/, 'Writing part $1 of $2') : STEPS.find(x => x[0] === i)[2]; }, peek(d) { if (run === abort) rushes(d); } };
  try { const out = await RI.agent.run(cap.sample, b, ui, run.signal, progress); if (run !== abort) return; rushStop(); open(out); const saved=save(); abort = null; flash.fresh = saved; $('#retry').onclick=null; if (location.hash === '#film') route(); else location.hash = 'film'; }
  catch (x) { if (run !== abort) return; abort = null; rushStop(); $('#runtitle').textContent = 'The run stopped';
    $('#retry').textContent = progress.world?'Resume story':'Try again'; $('#retry').hidden = ['search_limit','bad_key','blocked'].includes(x?.code) || !!x?.status; $('#runsub').textContent = errText(x)+(progress.world?' The completed steps are kept until you leave this screen.':''); $('#stop').textContent = 'Back to Stories'; }
}
// Tell the same world again in another form: same cast, same rules, same core idea
{ const o = (o, c) => Object.entries(o).map(([k, v]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${esc(v.en)}</option>`).join(''), d = $('#redo');
  $('#again2').onclick = () => { $('#redoh').textContent = `Retell ${p.title.en}`; $('#r-genre').innerHTML = o(RI.genres, Object.keys(RI.genres).find(k => k !== p.genre)); $('#r-aud').innerHTML = o(RI.audiences, p.audience); $('#r-market').innerHTML = o(RI.markets, p.market); $('#r-angle').value = ''; $('#redonote').textContent = ''; d.showModal(); };
  d.onclick = e => { if (e.target === d) d.close(); };
  $('#redof').onsubmit = e => { e.preventDefault(); if (!cap.sample) { $('#redonote').textContent = cap.ready ? NOPE() : 'Connecting. Try again in a moment.'; return; } d.close(); write({ base: clone(p), pack: p.pack, own: '', genre: $('#r-genre').value, audience: $('#r-aud').value, market: $('#r-market').value, angle: $('#r-angle').value.trim() }); }; }
$('#stop').onclick = () => {
  abort?.abort(); abort = null; rushStop();
  if (location.hash!=='#start') location.hash='start';
  else route();
};

/* ---------- film page ---------- */
const secs = () => T.reduce((a, x) => a + x.dur, 0), span = s => `${Math.floor(s / 60) ? Math.floor(s / 60) + ' min ' : ''}${s % 60 ? s % 60 + ' s' : ''}`.trim();
function film() {
  T = RI.timeline(p); const c = cast(), con = RI.consistency(p), best = heroShot(p, T); room(ROOM[p.pack] || ROOM.web); projects();
  $('#fz').textContent = p.title.zh; $('#fe').textContent = p.title.en; $('#fl').textContent = p.logline.en; $('#fm').textContent = `${flash.msg || (flash.fresh ? 'Just written and kept on your shelf.' : p.id===RI.geminiSample.id?'Saved Gemini example.':'')} ${gen().en}, ${p.episodes.length > 1 ? many(p.episodes.length, unit().toLowerCase()) + ', ' : ''}${p.genre === 'comic' ? many(T.length, 'panel') : span(secs())}.`.trim(); flash = {}; paint($('#fpic'), best.shot, c, true, .17);
  $('#grid').innerHTML = p.episodes.map(e => { const i0 = T.findIndex(x => x.ep === e); return `<div class="eprow"><h2>${e.n}. ${esc(e.title.en)}</h2><div class="strip"><button class="t" data-shot="${i0}" aria-label="Play ${unit().toLowerCase()} ${e.n}"><span class="tk${pap()}">${epTicket(e)}</span></button>${T.map((x, i) => x.ep !== e ? '' : `<button data-shot="${i}" aria-label="Play from shot ${x.id}"><div class="fr pap">${RI.stage.frame(x.shot, c, { aspect: '16:9' })}</div><p>${esc(x.shot.alt)}.</p><p>${x.id}, ${x.shot.size}, ${x.dur} s</p></button>`).join('')}</div></div>`; }).join('');
  const look = p.characters.filter(c => c.look), hold = { cho: ['hold', 'grass', 'joy'], hoi: ['hold', 'stick', 'calm'], chung: ['think', '', 'calm'], yan: ['drum', 'sticks', 'joy'] }, CT = [['#f3dd6b', '#0f7a57', '#fff6e0'], ['#f25aa8', '#1a2a80', '#ffe92e'], ['#ff7a1c', '#5a1147', '#ffd0e2'], ['#8fc7f2', '#c01d0c', '#fff6e0'], ['#9ad8c8', '#1b35b5', '#ffe14a'], ['#c79be8', '#0d5a50', '#ffe14a']];
  $('#cast').innerHTML = look.map((c, i) => { const h = hold[c.id] || ['stand', '', 'calm'], q = CT[i % 6]; return `<article class="ct pap" style="background:${q[0]}"><div class="pic">${RI.stage.portrait(c, { pose: h[0], hold: h[1], mood: h[2], box: c.age < 14 ? '-122 -282 244 298' : '-160 -374 320 390' })}</div><div class="nm" style="background:${q[1]};color:${q[2]}"><b lang="zh">${esc(c.zh)}</b><span>${esc(c.en)}</span></div><div class="st">${esc(c.role)}</div></article>`; }).join('');
  $('#cons').textContent = `Each person is drawn once and reused in all ${con.shots} shots, so a face or costume can’t change between scenes.${con.issues.length ? ` ${con.issues.length} continuity problem${con.issues.length > 1 ? 's are' : ' is'} open in the script.` : ''} ${con.events ? `${many(con.events, 'story event')} replayed in order, so nobody uses what they lost or knows what they were never told.` : ''}${con.open.length ? ` Still open at the end: ${con.open.map(o => o.thread).join(', ')}.` : ''}`;
}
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
const FS = { agreed: ['a', 'Sources agree'], primary: ['a', 'In the original text'], settled: ['a', 'Settled'], single: ['d', 'One source only'], conflict: ['d', 'Sources disagree'], web: ['d', 'From the web, not reviewed'] };
let ff = 'all';
function world() {
  const k = RI.packOf(p); room(ROOM[p.pack] || ROOM.web);
  $('#rules').innerHTML = (p.rules || []).map(r => `<p class="row">${esc(r)}</p>`).join('');
  const f = Object.entries(k.facts), ord = { conflict: 0, settled: 1, single: 2, web: 3, agreed: 4, primary: 5 }, n = f.filter(([, x]) => ['conflict', 'settled'].includes(x.s)).length; $('#fh').textContent = n ? `${n} of ${f.length} facts are argued over` : `${f.length} facts behind the story`; $('#fp').textContent = n ? 'Most tools would pick one version and hide the argument. Here the script has to respect it.' : 'Each links to where it came from.';
  const FF = { all: 'All', arg: 'Argued Over', one: 'One Source', ok: 'Agreed' }, pickF = { all: () => 1, arg: s => ['conflict', 'settled'].includes(s), one: s => ['single', 'web'].includes(s), ok: s => ['agreed', 'primary'].includes(s) }; if (!f.some(([, x]) => pickF[ff](x.s))) ff = 'all'; seg($('#ff'), Object.fromEntries(Object.entries(FF).filter(([q]) => f.some(([, x]) => pickF[q](x.s)))), ff, q => { ff = q; world(); });
  $('#facts').innerHTML = f.filter(([, x]) => pickF[ff](x.s)).sort((a, b) => ord[a[1].s] - ord[b[1].s]).map(([id, x]) => { const [m, t] = FS[x.s]; return `<div class="row fact"><span class="st ${m === 'd' || x.s === 'settled' ? 'hot' : ''}">${mk(m)}${t}</span><span>${esc(x.en)}${x.q ? ` <span lang="zh">「${esc(x.q)}」</span>` : ''}${x.s === 'web' ? ` <button class="txt" data-ok="${esc(id)}">I’ve checked this</button>` : ''}</span><span class="src">${srcLinks([id])}</span></div>`; }).join('');
}
$('#facts').onclick = e => { const b = e.target.closest('[data-ok]'); if (!b || !p.packData) return; push(); p.packData.facts[b.dataset.ok].s = 'agreed'; log(b.dataset.ok, 'Web source reviewed by a person'); save(); world(); };

/* ---------- markets ---------- */
const GLOSS = RI.glossary;
function markets() {
  seg($('#mks'), Object.fromEntries(Object.entries(RI.markets).map(([k, v]) => [k, v.en])), market, k => { market = k; markets(); });
  $('#mlist').innerHTML = RI.compliance(p, market).sort((a, b) => ({ duty: 0, change: 1, advice: 2 }[a.type] - { duty: 0, change: 1, advice: 2 }[b.type])).map(c => `<div class="row mr"><span class="k ${c.type}">${{ duty: 'Legal duty', change: 'Change needed', advice: 'Advice' }[c.type]}</span><div><h3>${esc(c.title)}</h3><p style="margin-top:6px">${esc(c.why)} ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">Source</a>` : ''}</p></div><p>${esc(c.act)}${c.lines.length ? ` <span class="s2">Line${c.lines.length > 1 ? 's' : ''} ${c.lines.join(', ')}.</span>` : ''}</p></div>`).join('');
  $('#gl').innerHTML = (GLOSS[p.pack] || []).map(([z, e, n]) => `<div><p class="g" lang="zh">${z}</p><h3>${e}</h3><p style="margin-top:4px">${n}</p></div>`).join(''); $('#glb').hidden = !GLOSS[p.pack];
  const tr = RI.translation(p).flags; $('#trs').textContent = tr.length ? `${tr.length} translation flag${tr.length > 1 ? 's' : ''}: ` + tr.slice(0, 4).map(f => `${f.line} ${LANG[f.lang]}. ${f.msg}`).join(' ') : 'Nothing is missing, key terms are kept, and every subtitle can be read in time.';
  $('#tri').innerHTML = RI.allLines(p).map(x => `<tr><td>${x.id}</td><td lang="zh-HK">${esc(x.l.zh)}</td><td>${esc(x.l.en)}</td><td lang="pt">${esc(x.l.pt)}</td></tr>`).join('');
}
function rights() {
  const r = RI.rights(p), g = [['Free for everyone', 'Nobody can license it', i => ['Public domain', 'Living heritage', 'To be cleared'].includes(i.cls)], ['Shared, with care', 'Use it, don’t claim it', i => i.cls === 'Shared tradition'], ['Yours to license', 'Name it in the contract', i => i.cls === 'Original']];
  const k = RI.packOf(p), used = m => [...new Set(RI.allLines(p).filter(x => x.l.p === m).flatMap(x => x.l.cite || []))].map(c => k.facts[c]).filter(Boolean), more = [['Facts the script relies on', used('a')], ['Tellings nobody has settled', used('d')], null];
  $('#own3').innerHTML = g.map(([t, s, f], gi) => { const it = r.items.filter(f); const q = [['公有', '#fff0d2', '#2a0d1c'], ['共享', '#f7a8c9', '#3b1030'], ['自有', '#0f5d63', '#fff']][gi]; return `<div class="pap soft-grain" style="background-color:${q[1]};color:${q[2]}"><p class="z" lang="zh">${q[0]}</p><h2>${t}</h2><p>${s}</p><ul>${it.map(i => `<li><b>${esc(i.el)}</b><p>${esc(i.can)}</p><p>${esc(i.act)}</p></li>`).join('') || ''}${more[gi] && more[gi][1].length ? `<li><b>${more[gi][0]}</b>${more[gi][1].map(x => `<p style="margin-top:9px">${esc(x.en)}</p>`).join('')}</li>` : ''}</ul></div>`; }).join('');
  $('#edits').innerHTML = (p.edits || []).length ? `${p.edits.slice().reverse().map(e => `<p class="row">${esc(e.at)}, ${/^\d/.test(e.line) ? 'line ' : ''}${esc(e.line)}. ${esc(e.what)}</p>`).join('')}` : '<p class="row s2">No edits yet. Change any line in the script and it appears here.</p>';
}

/* ---------- deliver ---------- */
let dl = 'en';
const slug = () => (p.title.en || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'story';
const FILES = [['Script', 'Laid out for reading, with marks in the margin.', 'pdf', () => pdfScript()], ['Storyboard', 'Every frame with shot, lens, sound and dialogue.', 'pdf', () => pdfBoard()], ['Final Draft and Fountain', 'Editable script files for Final Draft, Highland and others.', 'zip', () => zip(['script'])], ['Shooting schedule', 'Scenes grouped by location, with cast, props, effects and permits.', 'csv', () => RI.csv(RI.schedule(p))], ['Shot list', 'One row per shot.', 'csv', () => RI.csv(RI.shotlist(p))], ['Subtitles', 'Chinese, English and Portuguese, one file per episode.', 'zip', () => zip(['subs'])], ['Source and rights report', 'Line-by-line provenance, ownership, market review.', 'md', () => RI.report(p, market)], ['Puppets and frames', 'Vector artwork for animators.', 'zip', () => zip(['art'])], ['Project file', 'Everything as data. Reopens from the shelf here, or in the MCP server.', 'json', () => JSON.stringify({ aiGenerated: true, label: RI.LABEL, ...p }, null, 1)]];
const FIT = i => !(i === 3 && ['picture', 'podcast', 'comic'].includes(p.genre)) && !(i === 5 && ['picture', 'comic'].includes(p.genre));
const NAMES = ['script', 'storyboard', 'script-files', 'schedule', 'shot-list', 'subtitles', 'rights-report', 'artwork', 'project'];
const lib = {}; const js = u => lib[u] = lib[u] || new Promise((y, n) => { const s = document.createElement('script'); s.src = u; s.onload = y; s.onerror = () => { delete lib[u]; n(new Error('A helper library did not load. Check the connection and try again.')); }; document.head.append(s); });
const JZ = 'lib/jszip.js', JP = 'lib/jspdf.js';
async function zip(parts) {
  await js(JZ); const z = new JSZip(), s = slug();
  if (parts.includes('script')) for (const l of ['en', 'zh', 'pt']) { z.file(`script/${s}-${l}.fdx`, RI.fdx(p, l)); z.file(`script/${s}-${l}.fountain`, RI.fountain(p, l)); }
  if (parts.includes('subs') && FIT(5)) for (const e of p.episodes) for (const l of ['zh', 'en', 'pt']) z.file(`subtitles/ep${e.n}-${l}.srt`, RI.srt(p, l, e.n));
  if (parts.includes('art')) { const c = cast(); p.characters.filter(x => x.look).forEach(x => z.file(`puppets/${x.id}.svg`, RI.stage.portrait(x))); for (const a of ['16:9', '9:16']) RI.timeline(p).forEach(x => z.file(`frames-${a.replace(':', 'x')}/${x.id}.svg`, RI.stage.frame(x.shot, c, { aspect: a }).replace('>', `><metadata>AI-generated: true. ${RI.LABEL.en}</metadata>`))); }
  if (parts.includes('all')) { if (FIT(3)) z.file(`${s}-schedule.csv`, RI.csv(RI.schedule(p))); z.file(`${s}-shot-list.csv`, RI.csv(RI.shotlist(p))); z.file(`${s}-rights-report.md`, RI.report(p, market)); z.file(`${s}-project.json`, FILES[8][3]()); z.file(`${s}-script-${dl}.pdf`, await pdfScript()); z.file(`${s}-storyboard-${dl}.pdf`, await pdfBoard()); }
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
// PDF pages are typeset on canvas so Chinese type embeds without shipping a font file
const FL = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif', FZ = '"PingFang HK","Noto Sans HK","Noto Sans CJK HK",sans-serif', FSG = '"Potta One","Noto Sans HK",sans-serif';
const cjk = () => { if (!$('#cjk')) document.head.insertAdjacentHTML('beforeend', '<link id="cjk" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+HK:wght@400;600&display=swap">'); return new Promise(r => { const l = $('#cjk'); if (l.sheet) r(); else { l.onload = l.onerror = r; setTimeout(r, 4000); } }); };
const fnt = (z, px, l = dl) => `${z ? '600 ' : ''}${px}px ${l === 'zh' ? FZ : FL}`;
function wrap(x, t, w) { const tk = String(t).match(/[\u2E80-\u9FFF\uFF00-\uFFEF][，。！？、：；」）]*|[^\s\u2E80-\u9FFF\uFF00-\uFFEF]+\s*|\s+/g) || [], o = []; let c = ''; for (const k of tk) { if (c && x.measureText(c + k.trimEnd()).width > w) { o.push(c.trimEnd()); c = k; } else c += k; } if (c) o.push(c.trimEnd()); return o; }
async function doc(land, W, H, paint) { await js(JP); await cjk(); await Promise.all([document.fonts.load('60px "Potta One"', p.title.zh), document.fonts.load(`600 20px "Noto Sans HK"`, p.title.zh), document.fonts.load(`20px "Noto Sans HK"`, p.title.zh + RI.allLines(p).map(x => x.l.zh).join('') + p.characters.map(c => c.zh).join(''))]).catch(() => {}); const d = new jspdf.jsPDF({ orientation: land ? 'l' : 'p', unit: 'pt', format: 'a4', compress: true }); d.setProperties({ title: p.title.en, subject: RI.LABEL.en, creator: 'Red Inkstone', keywords: 'AI-generated' }); let first = true; const page = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#14123a'; x.textBaseline = 'top'; return x; }, flush = x => { if (!first) d.addPage(); first = false; d.addImage(x.canvas.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, d.internal.pageSize.getWidth(), d.internal.pageSize.getHeight()); }; await paint(page, flush); return d.output('blob'); }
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
async function saveFile(name, make, btn) {
  if (!cap.downloads) { $('#dlmsg').textContent = 'Saving files isn’t available in this view. Open the page in Claude while signed in.'; return; } const old = btn.textContent; btn.disabled = true; btn.textContent = 'Preparing'; $('#dlmsg').textContent = '';
  try { await cap.downloads.save({ filename: name, data: await make() }); $('#dlmsg').textContent = `Saved ${name}.`; } catch (e) { $('#dlmsg').textContent = e && e.code === 'declined' ? '' : (e && e.message) || 'That file could not be saved. Try again.'; } finally { btn.disabled = false; btn.textContent = old; }
}
function deliver() {
  const open = Object.keys(issues()).length; $('#dlp').textContent = open ? `${open} line${open > 1 ? 's are' : ' is'} still flagged in the script. You can export now, and the report will list ${open > 1 ? 'them' : 'it'}.` : 'Every line passes its checks. Take the whole package, or one file.';
  seg($('#langs3'), LANG, dl, k => { dl = k; deliver(); }); $('#dlh').textContent = { picture: 'Ready to illustrate', podcast: 'Ready to record', comic: 'Ready to ink' }[p.genre] || 'Ready to shoot'; $('#schd').hidden = !FIT(3); $('#files').innerHTML = FILES.map((f, i) => !FIT(i) ? '' : `<div class="row file"><div><b>${f[0]}</b><p>${f[1]}</p></div><button class="btn q sm" data-f="${i}" aria-label="Save ${esc(f[0])} as ${f[2].toUpperCase()}">${f[2].toUpperCase()}</button></div>`).join('');
  const s = RI.schedule(p); $('#sch').innerHTML = `<thead><tr>${['Location', 'Scene', 'Time', 'Cast', 'Props', 'Effects', 'Seconds', 'Watch for'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${s.map((r, i) => `<tr><td>${i && s[i - 1].place === r.place ? '' : `<b style="font-weight:600">${esc(r.place)}</b><br><span lang="zh">${esc(r.placeZh)}</span>`}</td><td>${r.scene}</td><td>${r.ie}, ${esc(r.time.toLowerCase())}</td><td>${esc(r.cast)}</td><td>${esc(r.props)}</td><td>${esc(r.fx)}</td><td>${r.secs}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody>`;
}
$('#files').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { const i = +b.dataset.f, f = FILES[i]; saveFile(`${slug()}-${NAMES[i]}${[0, 1].includes(i) ? '-' + dl : ''}.${f[2]}`, f[3], b); } };
$('#zip').onclick = e => saveFile(`${slug()}-package.zip`, () => zip(['script', 'subs', 'art', 'all']), e.currentTarget);

/* ---------- system ---------- */
const TOOLS = [['culture_lookup', 'Finds a subject’s dated facts and where sources disagree.', 'IP name in. Facts, status and links out.'], ['world_check', 'Holds the cast, rules, looks and plot. Replays who has what and who knows what, scene by scene.', 'Project in. Plot, continuity and form problems out.'], ['story_template', 'Gives a writing model the form, the rules and the exact format to return.', 'IP, form, audience, market in. Brief out.'], ['culture_verify', 'Tests each line’s mark against sources, numbers, period and custom.', 'Draft in. Corrected marks and flags out.'], ['culture_translate', 'Checks each translation for gaps, lost terms and subtitle speed, and returns the glossary.', 'Project in. Flags and glossary out.'], ['guofeng_draw', 'Draws a shot from puppets, sets and a camera, in any frame shape.', 'Shot in. SVG out.'], ['market_review', 'Lists legal duties with sources, and editorial advice for a market. Also the rights ledger.', 'Project and market in. Report out.'], ['script_export', 'Writes Final Draft, Fountain, subtitles, shot list and schedule.', 'Project and format in. File out.']];
$('#tl').innerHTML = TOOLS.map(t => `<div class="row tl"><b>${t[0]}</b><span>${t[1]}</span><span class="s2">${t[2]}</span></div>`).join('');

/* ---------- routing ---------- */
const VIEWS = { start: startProject, film, storyboard: film, script, world, markets, rights, deliver, system };
function langs() { seg($('#langs'), LANG, lang, k => { lang = k; editing = null; langs(); script(); }); }
let view = 'start';
const TAB = { start: 'start', run: 'start', system: 'start', film: 'film', script: 'script', world: 'script', deliver: 'deliver', markets: 'deliver', rights: 'deliver' };
$$('[data-sub]').forEach(s => s.innerHTML = [['deliver', 'Files'], ['markets', 'Markets'], ['rights', 'Rights']].map(([h, n]) => `<a href="#${h}">${n}</a>`).join(''));
function show(v) { view = v; $('#newstory').hidden = v === 'start'; $('#how').hidden = v !== 'start'; if (v !== 'film' && v !== 'script') room(v === 'start' || v === 'run' ? ROOM[brief().pack] : ROOM[p.pack] || ROOM.web); document.body.dataset.view = v; $$('[data-v]').forEach(s => s.hidden = s.dataset.v !== v); $$('nav a').forEach(a => a.getAttribute('href') === '#' + TAB[v] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $$('[data-sub] a').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); }
function route() { const h = location.hash.slice(1), v = h === 'storyboard' ? 'film' : VIEWS[h] ? h : 'start'; if (!th.hidden) leave(); if(abort) { abort.abort(); abort=null; rushStop(); } if (v!=='script') { revising?.abort(); $('#compare').close(); } show(v); VIEWS[v](); scrollTo(0, 0); }
function all() { nowScene = ''; langs(); if (VIEWS[view]) VIEWS[view](); }
addEventListener('hashchange', route);
let rsz = 0, was = shape(); addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { if (was === shape()) return; was = shape(); nowScene = ''; if (!th.hidden) { if (!hold) load(shot); } else if (VIEWS[view]) VIEWS[view](); }, 200); });
start(); langs(); route();
(async () => { const use = n => window.claude && claude.use ? claude.use(n).catch(() => null) : Promise.resolve(null); use('downloads').then(d => cap.downloads = d); use('tts').then(t => { cap.tts = t; $('#voice').hidden = !t; }); cap.sample = await use('sample'); cap.ready = true;
  const writer = cap.sample?.modelId?.replace(/^gemini-/,'Gemini ').replace(/-/g,' ').replace(/flash lite/i,'Flash-Lite') || AI();
  $('#engine').textContent=cap.sample ? writer+'  ·  中文 / English / Português' : 'Preview mode · Run npm run setup to connect a writer';
  $('#run').textContent=cap.sample ? 'Write with '+AI() : 'Connect a writer';
})();
window.claude?.hot?.snapshot(() => ({ ep, lang, ask: $('#ask').value })); window.claude?.hot?.ready?.(d => { if (!d) return; if (d.lang) lang = d.lang; if (d.ep) ep = d.ep; if (d.ask) $('#ask').value = d.ask; all(); });
RI.app = { get p() { return p; }, zip, pdfScript, pdfBoard, FILES };
}
