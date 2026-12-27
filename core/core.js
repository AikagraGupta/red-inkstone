/* Red Inkstone · core.js
   The checking and delivery engine. Nothing in this file calls a language model:
   a model may write a line, but it never gets to grade its own line. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  const D = { '〇': 0, '零': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
  function zhNum(s) { if (/^[〇零一二三四五六七八九]+$/.test(s)) return +[...s].map(c => D[c]).join(''); let t = 0, sec = 0, n = 0; for (const c of s) { if (c in D) n = D[c]; else { const u = { '十': 10, '百': 100, '千': 1000, '萬': 10000 }[c]; if (u === 10000) { t += (sec + n) * u; sec = 0; } else sec += (n || 1) * u; n = 0; } } return t + sec + n; }
  // Numbers that make a claim: digits, or Chinese numerals of two characters or more
  function numbers(line) {
    const out = new Set(), zh = String(line.zh || '');
    for (const m of zh.matchAll(/[〇零一二兩三四五六七八九十百千萬]{2,}/g)) if (!/^(一一|三三|兩三|三兩|千萬|萬一|七八|三五)$/.test(m[0])) out.add(String(zhNum(m[0])));
    for (const m of (zh + ' ' + (line.en || '')).matchAll(/\d[\d,]*/g)) out.add(m[0].replace(/,/g, ''));
    return [...out];
  }
  const allLines = p => p.episodes.flatMap((e, ei) => e.scenes.flatMap((s, si) => s.lines.map((l, li) => ({ l, s, e, ei, si, li, id: `${e.n}.${si + 1}.${li + 1}` }))));
  const packOf = p => RI.packs[p.pack] || p.packData || { facts: {}, sources: {}, deny: [], text: '' };

  /* culture_verify */
  function verify(p) {
    const k = packOf(p), out = [], text = (k.text || '').replace(/[，。！？、：；「」\s]/g, '');
    const add = (x, level, code, msg, fix) => out.push({ line: x.id, level, code, msg, fix });
    for (const x of allLines(p)) {
      const { l, s } = x, cites = l.cite || [], facts = cites.map(c => k.facts[c]).filter(Boolean), body = [l.zh, l.en, l.pt].join(' ');
      cites.filter(c => !k.facts[c]).forEach(c => add(x, 'stop', 'source', `Cites “${c}”, which is not in the knowledge base.`, 'Remove the citation or add the source.'));
      if (l.p === 'a' && !facts.length) add(x, 'stop', 'unsourced', 'Marked as attested with no source behind it.', 'Cite a fact or mark it invented.');
      if (l.p === 'a') facts.filter(f => f.s === 'conflict' || f.s === 'single' || f.s === 'web').forEach(f => add(x, 'stop', 'overclaim', `Marked as attested, but ${f.s === 'conflict' ? 'the sources disagree' : f.s === 'web' ? 'the source came from the web and nobody has reviewed it' : 'only one source says so'}: ${f.en}`, 'Mark it disputed.'));
      facts.filter(f => f.q && text && !text.includes(f.q.replace(/[，。！？、：；「」\s]/g, ''))).forEach(() => add(x, 'stop', 'quote', 'The quotation is not in the source text, character for character.', 'Quote the text as printed.'));
      const nums = numbers(l), ok = new Set(facts.flatMap(f => f.nums || []));
      if (cites.length || nums.some(n => +n > 99)) nums.filter(n => !ok.has(n)).forEach(n => add(x, l.p === 'i' ? 'check' : 'stop', 'number', `The number ${n} is not in any source cited here.`, ok.size ? `Sources give ${[...ok].join(', ')}.` : 'Cite a source for it or take it out.'));
      (k.deny || []).filter(d => new RegExp(d.re, 'i').test(body)).forEach(d => add(x, 'stop', 'rule', d.msg, d.fix));
      if (RI.isHans(l.zh)) add(x, 'check', 'hans', 'This line has Simplified Chinese characters.', 'Use Traditional Chinese.');
      if (!s.past && !s.modern) (k.claims || []).filter(d => new RegExp(d.re, 'i').test(body)).forEach(d => add(x, 'stop', 'rule', d.msg, d.fix));
      if (!s.modern) (RI.anachronisms[k.era] || []).filter(a => new RegExp(a[0], 'i').test(body)).forEach(a => add(x, 'stop', 'period', `This scene is set before 1900, so it cannot contain ${a[1]}.`, 'Use something from the period.'));
    }
    return out;
  }
  // The title, logline and core idea carry claims too. They have no marks, so every number and period claim must match a listed fact.
  function about(p) {
    const k = packOf(p), out = [], known = new Set(Object.values(k.facts).flatMap(f => f.nums || [])), modern = (p.episodes || []).some(e => e.scenes.some(s => s.modern));
    for (const [field, name] of [['title', 'title'], ['logline', 'summary'], ['spirit', 'core idea']]) {
      const t = p[field] || {}, body = [t.zh, t.en, t.pt].join(' '), add = (msg, fix) => out.push({ line: 'about', field, level: 'stop', code: 'about', msg, fix });
      numbers(t).filter(n => +n > 99 && !known.has(n)).forEach(n => add(`The ${name} says ${n}, which is not in any listed source.`, 'Take the number out, or use one from the facts.'));
      [...(k.deny || []), ...(k.claims || [])].filter(d => new RegExp(d.re, 'i').test(body)).forEach(d => add(`In the ${name}: ${d.msg}`, d.fix));
      if (!modern) (RI.anachronisms[k.era] || []).filter(a => new RegExp(a[0], 'i').test(body)).forEach(a => add(`The ${name} mentions ${a[1]}, but the story is set before 1900.`, 'Use something from the period.'));
      if (RI.isHans(t.zh)) add(`The ${name} uses Simplified Chinese.`, 'Use Traditional Chinese.');
    }
    const all = allLines(p), sourced = all.filter(x => x.l.p !== 'i').length;
    if (all.length > 7 && sourced / all.length < .1) out.push({ line: 'about', field: 'evidence', level: 'check', code: 'evidence', msg: `Only ${sourced} of ${all.length} lines rest${sourced === 1 ? 's' : ''} on a source.`, fix: 'Show more of the listed facts on screen.' });
    return out;
  }
  // Speech written as action: the film would play it with nobody speaking
  const talk = l => l.t !== 'd' && (/[?!]["”’)]*\s*$/.test(l.en || '') || /\b(I|I['’]m|I['’]ll|I['’]ve|we|we['’]re|we['’]ll|my|our|you|your|let['’]s)\b/i.test(String(l.en || '').replace(/[“"][^”"]*[”"]/g, '')));
  /* plot_check — a ledger of who holds what, who knows what, who is gone, and what was promised.
     The writer reports events scene by scene. Code replays them in order and looks for a scene that contradicts an earlier one. */
  const EVENTS = ['gets', 'gives', 'loses', 'uses', 'breaks', 'learns', 'reveals', 'leaves', 'dies', 'returns', 'promises', 'keeps'];
  function plot(p) {
    const own = {}, broken = {}, knows = {}, gone = {}, owed = {}, out = [], log = [], nmz = id => (p.characters.find(c => c.id === id) || { en: id }).en, HOLD = { umbrella: /umbrella|傘/i, bowl: /bowl|鉢|缽/i, scroll: /scroll|verse|letter|卷|信/i, lantern: /lantern|燈籠/i, staff: /staff|棒/i };
    for (const e of p.episodes) e.scenes.forEach((s, si) => {
      const id0 = `${e.n}.${si + 1}`, at = who => { const i = s.lines.findIndex(l => l.who === who); return `${id0}.${i < 0 ? 1 : i + 1}`; }, bad = (who, code, msg, fix) => out.push({ line: at(who), level: 'stop', code, msg, fix });
      if (!s.past) { const seen = new Set(s.lines.filter(l => l.who).map(l => l.who)); for (const w of seen) if (gone[w] && !(s.events || []).some(v => v.k === 'returns' && v.who === w)) bad(w, 'plot', `${nmz(w)} speaks here, but ${gone[w].k === 'dies' ? 'died' : 'left the story'} in ${gone[w].at}.`, 'Give the line to someone else, mark the scene as a memory, or bring them back first.'); }
      for (const v of s.events || []) {
        const w = v.who, it = v.item; log.push({ at: id0, ...v });
        if (it && broken[it] && ['uses', 'gives', 'gets'].includes(v.k)) bad(w, 'plot', `The ${it} was broken in ${broken[it]}, but it is used here.`, 'Repair it on screen or use something else.');
        if (['gives', 'uses', 'loses', 'breaks'].includes(v.k) && it && own[it] && own[it].who !== w) bad(w, 'plot', `${nmz(w)} ${v.k === 'uses' ? 'uses' : v.k} the ${it}, but ${nmz(own[it].who)} has had it since ${own[it].at}.`, `Show how ${nmz(w)} got it, or let ${nmz(own[it].who)} do this.`);
        if (v.k === 'gets') own[it] = { who: w, at: id0 }; else if (v.k === 'gives') own[it] = { who: v.to, at: id0 }; else if (v.k === 'loses') delete own[it]; else if (v.k === 'breaks') broken[it] = id0;
        else if (v.k === 'learns') (knows[v.secret] = knows[v.secret] || new Set()).add(w); else if (v.k === 'reveals') { if (knows[v.secret] && !knows[v.secret].has(w)) bad(w, 'plot', `${nmz(w)} talks about “${v.secret}” before learning it.`, 'Let them learn it first, or give the line to someone who knows.'); (knows[v.secret] = knows[v.secret] || new Set()).add(w); if (v.to) knows[v.secret].add(v.to); }
        else if (v.k === 'dies' || v.k === 'leaves') gone[w] = { at: id0, k: v.k }; else if (v.k === 'returns') { if (gone[w] && gone[w].k === 'dies' && !s.past) bad(w, 'plot', `${nmz(w)} died in ${gone[w].at} and is back here.`, 'Mark the scene as a memory, or change the death.'); delete gone[w]; }
        else if (v.k === 'promises') owed[v.thread] = { who: w, at: id0 }; else if (v.k === 'keeps') delete owed[v.thread];
      }
      // The drawing must agree with the ledger: nobody may hold in a picture what the story says someone else has
      if (!s.past) for (const h of s.shots || []) for (const i of h.stage.items || []) if (i.c && HOLD[i.hold]) { const t = Object.keys(own).find(x => HOLD[i.hold].test(x)); if (t && own[t].who !== i.c && !(s.events || []).some(v => v.item === t)) bad(i.c, 'prop', `The picture shows ${nmz(i.c)} holding the ${t}, but ${nmz(own[t].who)} has it.`, 'Show it changing hands, or redraw the shot.'); }
    });
    const seen = new Set(); return { issues: out.filter(o => { const k = o.line + o.msg; return seen.has(k) ? false : seen.add(k); }), open: Object.entries(owed).map(([thread, o]) => ({ thread, who: nmz(o.who), at: o.at })), holds: Object.fromEntries(Object.entries(own).map(([k, o]) => [k, nmz(o.who)])), events: log.length };
  }
  /* form_check — does the story obey the form it was asked for? Counted, never judged */
  function form(p) {
    const g = RI.genres[p.genre] || {}, out = [], wc = t => (String(t).match(/[\w’'-]+/g) || []).length, say = (line, msg, fix) => out.push({ line, level: 'check', code: 'form', msg, fix }), all = allLines(p), secs = e => e.scenes.flatMap(s => s.shots).reduce((a, h) => a + (h.dur || 0), 0);
    if (p.genre !== 'picture') all.filter(x => talk(x.l)).forEach(x => say(x.id, 'This sounds like speech, but no speaker is named.', 'Set t to "d" and who to the cast member speaking, or rewrite it as something we see.'));
    if (p.genre === 'drama') { const d = all.filter(x => x.l.t === 'd').length; if (all.length > 7 && d / all.length < .3) say('1.1.1', `Only ${d} of ${all.length} lines have a speaker.`, 'Name who says each spoken line.'); }
    if (p.genre === 'comic') for (const x of all) { const n = wc(x.l.en), m = x.l.t === 'a' ? 18 : 16; if (n > m) say(x.id, `${n} words will not fit a comic ${x.l.t === 'a' ? 'caption' : 'balloon'}.`, `Keep it to ${m}.`); }
    if (p.genre === 'picture') { for (const x of all) for (const q of String(x.l.en).split(/[.!?]+/)) if (wc(q) > 14) say(x.id, `A ${wc(q)}-word sentence is long for ages 5 to 8.`, 'Split it.'); const count = {}; p.episodes.forEach(e => new Set(e.scenes.flatMap(s => s.lines.map(l => l.en.trim()))).forEach(t => count[t] = (count[t] || 0) + 1)); if (p.episodes.length > 1 && !Object.values(count).some(n => n === p.episodes.length)) say('1.1.1', 'No line comes back in every part, so children have nothing to join in with.', 'Choose one refrain and repeat it word for word.'); }
    if (p.genre === 'podcast') { const d = all.filter(x => x.l.t === 'd').length; if (all.length && d / all.length < .6) say('1.1.1', `Only ${Math.round(d / all.length * 100)}% of the lines are spoken. Listeners cannot see the rest.`, 'Turn action into speech or a sound cue.'); all.filter(x => x.l.t === 'a' && /\b(looks?|sees?|smiles?|nods?|stares?|glances?)\b/i.test(x.l.en)).forEach(x => say(x.id, 'A listener cannot see this.', 'Say it, or make it a sound.')); }
    if (p.genre === 'video') { const t = p.episodes.reduce((a, e) => a + secs(e), 0); if (t > 75) say('1.1.1', `The video runs ${t} seconds.`, 'Aim for 60.'); }
    if (p.genre === 'drama') for (const e of p.episodes) { const t = secs(e); if (t > 90) say(`${e.n}.1.1`, `This episode runs ${t} seconds.`, 'Aim for 45 to 60.'); }
    return { form: g.en, unit: g.unit || 'Episode', issues: out, seconds: p.episodes.map(secs) };
  }
  /* world_check — the same people, places and looks from first scene to last */
  function consistency(p) {
    const out = [], ids = new Set(p.characters.map(c => c.id)); let use = 0, shots = 0;
    for (const x of allLines(p)) {
      if (x.l.t === 'd' && !ids.has(x.l.who)) out.push({ line: x.id, level: 'stop', code: 'cast', msg: `“${x.l.who}” speaks but is not in the cast.`, fix: 'Add the character or give the line to someone else.' });
      if (x.l.t === 'd' && x.s.cast && !x.s.cast.includes(x.l.who)) out.push({ line: x.id, level: 'check', code: 'scene', msg: 'Speaks in a scene they are not listed in.', fix: 'Add them to the scene.' });
      (p.characters || []).forEach(c => (c.not || []).filter(n => (x.l.zh + ' ' + x.l.en).includes(n)).forEach(n => out.push({ line: x.id, level: 'stop', code: 'name', msg: `“${n}” is another spelling of ${c.en}.`, fix: `Use ${c.zh} / ${c.en}.` })));
    }
    for (const e of p.episodes) for (const s of e.scenes) for (const h of s.shots || []) { shots++; for (const it of h.stage.items || []) if (it.c) { use++; if (!ids.has(it.c)) out.push({ line: s.id, level: 'stop', code: 'puppet', msg: `A shot casts “${it.c}”, who has no puppet.`, fix: 'Cast the character first.' }); if (it.look) out.push({ line: s.id, level: 'stop', code: 'look', msg: 'A shot overrides a character’s look.', fix: 'Change the puppet, not the shot.' }); } }
    const pl = plot(p); return { issues: [...out, ...pl.issues], shots, appearances: use, puppets: p.characters.filter(c => c.look).length, open: pl.open, holds: pl.holds, events: pl.events };
  }
  /* rights_review */
  function rights(p) {
    const k = packOf(p), L = allLines(p), n = t => L.filter(x => x.l.p === t).length, living = k.kind === 'living';
    const src = k.kind === 'public' ? 'Public domain' : living ? 'Living heritage' : 'To be cleared';
    const items = [{ el: `${k.zh} ${k.en}`, cls: src, can: living ? 'People still practise this today. Ask them before you perform or film it.' : k.kind === 'public' ? 'The original text is usually free to use. Check the rules in the country where you’ll show it.' : 'We don’t know who owns this. Find out before you publish.', act: living ? `Talk to ${k.steward.en} before you film, and thank them on screen.` : k.kind === 'public' ? 'Say which edition you used. A modern translation or set of notes has its own copyright.' : 'Find the owner and get permission in writing.' }];
    p.characters.forEach(c => items.push({ el: `${c.zh} ${c.en}`, cls: c.p === 'i' ? 'Original' : c.p === 'd' ? 'Shared tradition' : src, can: c.p === 'i' ? 'A new character, made up for this story.' : 'An existing figure. Look at how others have shown them before you release this.', act: c.p === 'i' ? 'If you sell the story, name this character in the contract.' : c.care || 'Don’t say you own this figure.' }));
    (p.originals || []).forEach(o => items.push({ el: o.en, cls: 'Original', can: 'A new idea, made up for this story.', act: o.act || 'If you sell the story, mention this in the contract.' }));
    items.push({ el: 'The drawings', cls: 'Original', can: 'Our own code drew these. Nothing was copied or traced. The style is a tribute to Liu Sheng’s ticket series and to 1980s admission tickets.', act: 'Mention the tribute, and keep the story file to show how the pictures were made.' });
    return { items, count: { a: n('a'), d: n('d'), i: n('i'), all: L.length }, living, edits: p.edits || [] };
  }
  /* market_review — legal duties carry a source; everything else is editorial advice */
  function compliance(p, mk) {
    const k = packOf(p), L = allLines(p), o = [], hit = (re, t) => L.filter(x => new RegExp(re, 'i').test(x.l.en + ' ' + x.l.zh) && (!t || x.l.t === t)).map(x => x.id);
    const push = (type, title, why, act, lines, url) => o.push({ type, title, why, act, lines: lines || [], url });
    if (mk === 'hk') push('duty', 'Label it as AI on Mainland platforms', 'China has required this since 1 September 2025. You need a label people can see, and one inside the file.', 'The files you download from here already have the label. Add a line at the end of the finished film too.', [], 'https://cms.law/en/chn/legal-updates/china-releases-ai-content-labeling-rules');
    if (mk === 'pt') push('duty', 'Say that AI was used', 'Article 50 of the EU AI Act has required this since 2 August 2026. For creative work, you can do it in a way that doesn’t spoil the film.', 'Add a line at the end of the film, and keep the label inside the file.', [], 'https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force');
    if (mk === 'uk' || mk === 'us' || mk === 'my') push('advice', 'Say that AI was used', 'Many platforms ask for this, even where the law doesn’t.', 'Add a line at the end of the film.', []);
    const kill = hit('python|snake|蟒|蛇').filter(i => L.find(x => x.id === i).l.t === 'a');
    if (kill.length && k.id === 'taihang') push(p.audience === 'family' ? 'change' : 'advice', 'An animal is killed on screen', p.audience === 'family' ? 'Showing an animal being hurt can affect a family rating.' : 'Some people won’t like it.', 'Don’t show it. Go straight from the raised pole to the next morning, as the pictures here do.', kill.slice(0, 3));
    const pl = hit('plague|epidemic|cough|sick|瘟疫|咳');
    if (pl.length && mk !== 'hk') push('advice', 'An illness spreads in a Chinese village', 'Since 2020, some people abroad may see this as an insult.', 'Show the villagers helping each other. Never suggest they caused it.', pl.slice(0, 3));
    const rel = hit('temple|prayer|dream|Bodhisattva|incense|Lin Fa Kung|菩薩|點睛|香|for the gods|神明');
    if (rel.length && (mk === 'my' || mk === 'us')) push(mk === 'my' ? 'change' : 'advice', 'People are shown praying', mk === 'my' ? 'Broadcasters there usually look closely at scenes of non-Muslim worship. Ask someone local.' : 'Viewers may think it’s made up.', k.id === 'taihang' ? 'Make it clear this is a real village custom. Add the caption “A Hakka village rite, Hong Kong”.' : 'Make it clear this is a real custom, and say where it comes from in a caption.', rel.slice(0, 4));
    if (hit('dragon|火龍').length && mk !== 'hk') push('advice', 'The dragon is on our side', 'In many Western stories, dragons are monsters.', 'Show people building it before you show it lit up, so viewers know it’s friendly.', hit('dragon').slice(0, 2));
    if (hit('firecracker|炮竹').length) push('change', 'There are firecrackers', 'You need government permission to use them in Hong Kong.', 'Apply early, or add them with effects afterwards. The shooting plan shows which scenes have them.', hit('firecracker|炮竹').slice(0, 3));
    if (k.id === 'opera') push('advice', 'The songs may have an owner', 'Many famous opera songs were written in the 1950s. How long they are protected changes from country to country.', 'Use words and music you have permission for. The stories here don’t quote any.', []);
    if (k.kind === 'living') push('advice', 'This is about real people', 'The people who still do this will see your film.', `Show the script to ${k.steward.en} before you finish it.`, []);
    return o;
  }
  /* shoot_schedule */
  const dur = s => (s.shots || []).reduce((a, h) => a + h.dur, 0);
  function schedule(p) {
    return p.episodes.flatMap(e => e.scenes.map((s, i) => { const t = [...new Set((s.shots || []).flatMap(h => (h.stage.items || []).map(x => x.p).filter(Boolean)))], hold = [...new Set((s.shots || []).flatMap(h => (h.stage.items || []).map(x => x.hold).filter(Boolean)))]; const fx = t.filter(x => ['rain', 'lightning', 'crackers', 'vision', 'python', 'fox'].includes(x)); return { scene: `${e.n}.${i + 1}`, ie: s.int ? 'INT' : 'EXT', place: s.place.en, placeZh: s.place.zh, time: s.time.en, cast: (s.cast || []).map(c => (p.characters.find(q => q.id === c) || {}).en).join(', '), shots: (s.shots || []).length, secs: dur(s), props: [...t.filter(x => !fx.includes(x) && !['dim', 'moonlight', 'smoke', 'bambooShadow', 'track'].includes(x)), ...hold].map(x => ({ grassfield: 'field of tall grass', grasspile: 'cut grass', crowd: 'crowd extras', sticks: 'drumsticks', stick: 'pole', straw: 'straw dragon' })[x] || x).join(', '), fx: fx.map(x => ({ crackers: 'firecrackers', vision: 'light in the room' })[x] || x).join(', '), note: fx.includes('crackers') ? 'Firecrackers: permit or VFX' : s.lines.some(l => (l.cite || []).includes('prayer')) ? 'Hakka speaker on set' : s.time.en.includes('NIGHT') ? 'Night shoot' : '' }; })).sort((a, b) => a.place.localeCompare(b.place) || a.time.localeCompare(b.time));
  }
  /* script_export */
  const xe = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const LABEL = { en: 'Made with AI assistance. Check factual claims against the listed sources before publication.', zh: '本作品由人工智能輔助生成，發布前請按所列來源核對史實。', pt: 'Criado com apoio de IA. Confirme os factos nas fontes indicadas antes da publicação.' };
  const nm = (p, id, lang) => { const c = p.characters.find(c => c.id === id) || {}; return lang === 'zh' ? c.zh || id : (c.en || id); };
  function fountain(p, lang = 'en') {
    let o = `Title: ${p.title[lang] || p.title.en}\nCredit: Adapted from ${packOf(p).en}\nSource: Red Inkstone project ${p.id}\nNotes: ${LABEL[lang] || LABEL.en}\n\n`;
    for (const e of p.episodes) { o += `# Episode ${e.n}: ${e.title[lang] || e.title.en}\n\n`; e.scenes.forEach((s, i) => { o += `.${s.int ? 'INT.' : 'EXT.'} ${(lang === 'zh' ? s.place.zh : s.place.en).toUpperCase()} - ${lang === 'zh' ? s.time.zh : s.time.en} #${e.n}.${i + 1}#\n\n`; s.lines.forEach(l => { const mark = l.p === 'a' ? `[[Attested: ${(l.cite || []).join(', ')}]]` : l.p === 'd' ? `[[Disputed: ${(l.cite || []).join(', ')}]]` : ''; o += l.t === 'd' ? `@${nm(p, l.who, lang).toUpperCase()}\n${l[lang] || l.en}\n${mark}\n\n` : `${l[lang] || l.en} ${mark}\n\n`; }); }); }
    return o;
  }
  function fdx(p, lang = 'en') {
    const para = (type, t, x = '') => `<Paragraph Type="${type}"${x}><Text>${xe(t)}</Text></Paragraph>`; let c = '';
    for (const e of p.episodes) { c += para('General', `EPISODE ${e.n}: ${e.title[lang] || e.title.en}`); e.scenes.forEach((s, i) => { c += para('Scene Heading', `${s.int ? 'INT.' : 'EXT.'} ${(lang === 'zh' ? s.place.zh : s.place.en).toUpperCase()} - ${lang === 'zh' ? s.time.zh : s.time.en}`, ` Number="${e.n}.${i + 1}"`); s.lines.forEach(l => { c += l.t === 'd' ? para('Character', nm(p, l.who, lang).toUpperCase()) + para('Dialogue', l[lang] || l.en) : para('Action', l[lang] || l.en); }); }); }
    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<FinalDraft DocumentType="Script" Template="No" Version="5"><Content>${c}</Content><TitlePage><Content>${para('General', p.title[lang] || p.title.en)}${para('General', LABEL[lang] || LABEL.en)}</Content></TitlePage></FinalDraft>`;
  }
  const csv = rows => { const q = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }, k = Object.keys(rows[0] || {}); return '\ufeff' + [k.join(','), ...rows.map(r => k.map(x => q(r[x])).join(','))].join('\n'); };
  const tc = t => { const ms = Math.round(t * 1000), z = (n, l = 2) => String(n).padStart(l, '0'); return `${z(ms / 36e5 | 0)}:${z((ms / 6e4 | 0) % 60)}:${z((ms / 1000 | 0) % 60)},${z(ms % 1000, 3)}`; };
  function timeline(p, epN) { let t = 0; const out = []; p.episodes.filter(e => !epN || e.n === epN).forEach(e => e.scenes.forEach((s, si) => (s.shots || []).forEach((h, hi) => { out.push({ t, dur: h.dur, shot: h, scene: s, ep: e, id: `${e.n}.${si + 1}${String.fromCharCode(65 + hi)}`, lines: (h.lines || []).map(i => s.lines[i]).filter(Boolean) }); t += h.dur; }))); return out; }
  // Spoken lines share a shot in proportion to their length
  function slots(c, lang) { const d = c.lines.filter(l => l.t === 'd'), w = d.map(l => (l[lang] || l.en || '').length * (lang === 'zh' ? 2 : 1) + 10), sum = w.reduce((a, b) => a + b, 0); let t = 0; return d.map((l, i) => { const len = c.dur * w[i] / sum, o = { l, from: t, to: t + len }; t += len; return o; }); }
  /* culture_translate — checks a translation the model wrote: nothing missing, terms kept, readable at speed */
  function translation(p) {
    const out = [], ids = new Map(allLines(p).map(x => [x.l, x.id])), add = (line, lang, msg) => out.push({ line, lang, msg });
    for (const x of allLines(p)) for (const lang of ['zh', 'en', 'pt']) { if (!String(x.l[lang] || '').trim()) add(x.id, lang, 'No translation.'); else if (lang !== 'zh') for (const [t, w] of Object.entries(RI.terms)) if (x.l.zh.includes(t) && !x.l[lang].toLowerCase().includes(w[lang].toLowerCase())) add(x.id, lang, `${t} should come through as “${w[lang]}”.`); }
    for (const c of timeline(p)) for (const lang of ['zh', 'en', 'pt']) for (const s of slots(c, lang)) { const r = (s.l[lang] || '').length / (s.to - s.from), max = lang === 'zh' ? 9 : 20; if (r > max) add(ids.get(s.l), lang, `Too fast to read: ${r.toFixed(0)} characters a second, against a limit of ${max}.`); }
    return { flags: out, glossary: (RI.glossary[p.pack] || []).map(([zh, en, note]) => ({ zh, en, note })) };
  }
  function srt(p, lang, epN) { let n = 0, o = ''; for (const c of timeline(p, epN)) for (const s of slots(c, lang)) o += `${++n}\n${tc(c.t + s.from + .1)} --> ${tc(c.t + s.to - .1)}\n${s.l[lang] || s.l.en}\n\n`; return o; }
  function shotlist(p) { return timeline(p).map(c => ({ shot: c.id, seconds: c.dur, size: c.shot.size, move: c.shot.move, lens: c.shot.lens, picture: c.shot.alt, sound: c.shot.sound || '', dialogue: c.lines.filter(l => l.t === 'd').map(l => `${nm(p, l.who, 'en')}: ${l.en}`).join(' / ') })); }
  function report(p, mk) {
    const k = packOf(p), r = rights(p), v = verify(p); let o = `# ${p.title.en} ${p.title.zh}: source and rights report\n\n${LABEL.en}\nThis report organises evidence for review. It cannot establish ownership or confirm the meaning of a citation.\n${p.writer ? 'Drafted with ' + (p.writer.model || p.writer.provider) + ' using ' + p.writer.source + '.' : ''}\n\n## Lines\n\n- Attested: ${r.count.a}\n- Disputed: ${r.count.d}\n- Invented: ${r.count.i}\n- Open problems: ${v.length + about(p).length}\n- Continuity events replayed: ${plot(p).events}\n\n## Who owns what\n\n| Element | Class | What you can do | Next step |\n|---|---|---|---|\n` + r.items.map(i => `| ${i.el} | ${i.cls} | ${i.can} | ${i.act} |`).join('\n');
    o += `\n\n## Market review: ${RI.markets[mk].en}\n\n` + compliance(p, mk).map(c => `- **${{ duty: 'Legal duty', change: 'Change needed', advice: 'Advice' }[c.type]}: ${c.title}.** ${c.why} ${c.act}${c.lines.length ? ` Lines ${c.lines.join(', ')}.` : ''}${c.url ? ` Source: ${c.url}` : ''}`).join('\n');
    o += `\n\n## Line by line\n\n` + allLines(p).map(x => `- ${x.id} [${{ a: 'attested', d: 'disputed', i: 'invented' }[x.l.p]}] ${x.l.en}${(x.l.cite || []).length ? ` (${x.l.cite.join(', ')})` : ''}${x.l.note ? ` Note: ${x.l.note}` : ''}`).join('\n');
    o += '\n\n## Cited facts\n\n' + [...new Set(allLines(p).flatMap(x=>x.l.cite || []))].map(id=>{
      const f=k.facts[id];return f ? '- '+id+' ['+f.s+'] '+f.en+' ('+(f.src||[]).join(', ')+')' : '- '+id+' [unknown]';
    }).join('\n');
    o += `\n\n## Sources\n\n` + Object.entries(k.sources).map(([id, s]) => `- ${id}: ${s.t}. ${s.by}. ${s.url || ''}`).join('\n');
    if ((p.edits || []).length) o += `\n\n## Revision history\n\nIncludes manual edits and accepted model suggestions.\n\n` + p.edits.map(e => `- ${e.at} line ${e.line}: ${e.what}`).join('\n');
    return o + '\n' + (RI.review ? '\n'+RI.review.report(p,mk) : '');
  }
  // Accept a model's draft only after it has been cleaned: unknown fields dropped, marks downgraded to what the sources support
  // A shot lasts at least as long as its dialogue takes to read, or to say aloud in a podcast
  function hear(h, lines, aloud) { const d = (h.lines || []).filter(n => Number.isInteger(n) && lines[n] && lines[n].t === 'd').map(n => lines[n]), chars = d.reduce((a, l) => a + Math.max(String(l.en || '').length, String(l.pt || '').length) + 10, 0); return Math.min(aloud ? 40 : 14, Math.max(2, Math.min(12, +h.dur || 5), Math.ceil(chars / (aloud ? 14 : 18)))); }
  function normalise(p) {
    let hans = 0; (function walk(o) { for (const [q, v] of Object.entries(o || {})) if (q === 'packData') continue; else if (q === 'zh' && typeof v === 'string') { const t = RI.hant(v); if (t !== v) { o[q] = t; hans++; } } else if (v && typeof v === 'object') walk(v); })(p);
    const k = packOf(p), fixes = hans ? [`${hans} text${hans === 1 ? '' : 's'} changed from Simplified to Traditional Chinese`] : []; const S = RI.stage, one = (v, list, d) => list.includes(v) ? v : d;
    p.characters = (p.characters || []).slice(0, 6).map((c, i) => ({ id: String(c.id || 'c' + i).toLowerCase().replace(/[^a-z0-9]/g, '') || 'c' + i, zh: String(c.zh || c.en || ''), en: String(c.en || c.zh || ''), role: String(c.role || ''), age: Math.max(4, Math.min(90, +c.age || 30)), p: ['a', 'd', 'i'].includes(c.p) ? c.p : 'i', want: String(c.want || ''), ...(c.unseen ? { unseen: true } : {}), look: c.unseen ? undefined : S.cleanLook(c.look || {}) }));
    const ids = p.characters.map(c => c.id);
    p.episodes = (p.episodes || []).slice(0, 4).map((e, ei) => ({ n: ei + 1, title: tri(e.title), scenes: (e.scenes || []).slice(0, 5).map((s, si) => {
      const lines = (s.lines || []).slice(0, 12).map(l => { const o = { t: l.t === 'd' && l.who ? 'd' : 'a', who: l.t === 'd' && l.who ? String(l.who).toLowerCase().replace(/[^a-z0-9]/g, '') : undefined, zh: String(l.zh || ''), en: String(l.en || ''), pt: String(l.pt || ''), p: ['a', 'd', 'i'].includes(l.p) ? l.p : 'i', cite: (Array.isArray(l.cite) ? l.cite : []).map(String).filter(c => Object.hasOwn(k.facts,c)), note: l.note ? String(l.note) : undefined }; if(o.p==='i') o.cite=[]; if (o.p !== 'i' && !o.cite.length) { fixes.push(`${ei + 1}.${si + 1}: claimed a source that does not exist, now marked invented`); o.p = 'i'; } if (o.p === 'a' && o.cite.some(c => ['conflict', 'single', 'web'].includes(k.facts[c].s))) { fixes.push(`${ei + 1}.${si + 1}: claimed certainty the sources do not have, now marked disputed`); o.p = 'd'; } return o; });
      const shots = (s.shots || []).slice(0, 5).map(h => { const st = h.stage || {}; return { size: one(h.size, S.SIZES, 'LS'), move: String(h.move || 'Static'), dur: hear(h, lines, p.genre === 'podcast'), lens: String(h.lens || '35mm'), focus: ids.includes(h.focus) ? h.focus : undefined, sound: String(h.sound || ''), alt: String(h.alt || ''), lines: (h.lines || []).filter(n => Number.isInteger(n) && lines[n]), at: Array.isArray(h.at) && h.at.length === 2 && h.at.every(Number.isFinite) ? h.at : undefined, stage: { set: one(st.set, S.SETS, 'mountain'), time: one(st.time, Object.keys(S.HOURS), 'day'), items: (st.items || []).slice(0, 8).map(i => { const q = { x: Math.max(-100, Math.min(1700, +i.x || 800)), y: Math.max(200, Math.min(980, +i.y || 850)), s: Math.max(.4, Math.min(1.8, +i.s || 1)), flip: i.flip ? 1 : 0 }; if (i.c) return ids.includes(i.c) ? { c: i.c, ...q, pose: i.pose === 'raise' && ['scroll', 'bowl', 'peach'].includes(i.hold) ? 'hold' : one(i.pose, S.POSES, 'stand'), mood: one(i.mood, S.MOODS, 'calm'), hold: one(i.hold, S.HELD, undefined) } : null; if (i.p === 'dragon') return { p: 'dragon', w: 24, lit: 1, pts: [[120, 640], [420, 560], [760, 640], [1080, 520], [1300, 560]] }; return S.PROPS.includes(i.p) ? { p: i.p, ...q } : null; }).filter(Boolean) } }; });
      shots.forEach(h => {
        // Long props cross the cast at head height. Keep faces in the foreground.
        h.stage.items.sort((a,b)=>Number(b.p==='dragon')-Number(a.p==='dragon'));
        if (!h.at) { const f = h.stage.items.filter(i => i.c), m = f.length ? f.reduce((a, i) => a + i.x, 0) / f.length : 800, say = h.lines.map(n => lines[n].who).filter(w => w && f.some(i => i.c === w)).pop(), F = f.find(i => i.c === h.focus) || f.find(i => i.c === say) || f[0] || { x: 800, y: 850 }; h.atv = f.length && h.size !== 'ELS' ? [h.size === 'LS' ? m : F.x, h.size === 'LS' ? 560 : F.y - (h.size === 'MS' ? 190 : 245)] : undefined; h.at = h.size === 'ELS' ? [800, 480] : h.size === 'LS' ? [m, 560] : [h.size === 'MS' && f.length < 4 && Math.max(...f.map(i => i.x)) - Math.min(...f.map(i => i.x)) < 640 ? m : F.x, F.y - (h.size === 'MS' ? 190 : 245)]; } });
      const events = (Array.isArray(s.events) ? s.events : []).slice(0, 8).map(v => { const o = { k: one(v && v.k, EVENTS, '') }; for (const q of ['who', 'to']) if (v && v[q]) o[q] = String(v[q]).toLowerCase().replace(/[^a-z0-9]/g, ''); for (const q of ['item', 'secret', 'thread']) if (v && v[q]) o[q] = String(v[q]).toLowerCase().slice(0, 40); return o; }).filter(v => v.k && ids.includes(v.who) && (!v.to || ids.includes(v.to)) && (['gets', 'gives', 'loses', 'uses', 'breaks'].includes(v.k) ? v.item : ['learns', 'reveals'].includes(v.k) ? v.secret : ['promises', 'keeps'].includes(v.k) ? v.thread : true) && (v.k !== 'gives' || v.to));
      return { id: `${ei + 1}.${si + 1}`, past: !!s.past, events, int: !!s.int, modern: !!s.modern, place: { zh: String((s.place || {}).zh || ''), en: String((s.place || {}).en || '') }, time: { zh: String((s.time || {}).zh || ''), en: String((s.time || {}).en || '').toUpperCase() }, cast: [...new Set([...lines.filter(l => l.who).map(l => l.who), ...shots.flatMap(h => h.stage.items.map(i => i.c)).filter(Boolean)])], lines, shots };
    }) }));
    p.title = tri(p.title); p.logline = tri(p.logline); p.originals = (p.originals || []).slice(0, 5).map(o => ({ en: String(o.en || o) })); p.edits = p.edits || []; p.genre = RI.genres[p.genre] ? p.genre : 'drama'; p.rules = (p.rules || []).map(String).slice(0, 8); return { project: p, fixes };
  }
  const tri = t => typeof t === 'string' ? { zh: t, en: t, pt: t } : { zh: String((t || {}).zh || ''), en: String((t || {}).en || ''), pt: String((t || {}).pt || (t || {}).en || '') };
  Object.assign(RI, { verify, about, talk, consistency, plot, form, EVENTS, rights, compliance, translation, slots, schedule, fountain, fdx, csv, srt, shotlist, timeline, report, normalise, allLines, packOf, numbers, LABEL, nameOf: nm, sceneSecs: dur });
})(typeof globalThis !== 'undefined' ? globalThis : window);
