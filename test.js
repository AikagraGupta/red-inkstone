// npm test: planted mistakes must be caught, the finished sample must be clean, and every tool must answer over MCP and A2A.
import assert from 'node:assert/strict'; import { spawn } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js'; import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import './core/print.js'; import './core/kb.js';
import './core/hant.js'; import './core/stage.js'; import './core/core.js'; import './core/sample.js';
const RI = globalThis.RI, copy = o => JSON.parse(JSON.stringify(o)); let n = 0; const ok = (name, f) => Promise.resolve(f()).then(() => { n++; console.log('ok  ' + name); });
const plant = (e, s, l, x) => { const p = copy(RI.sample); Object.assign(p.episodes[e].scenes[s].lines[l], x); return RI.verify(p).map(i => i.code).concat(RI.consistency(p).issues.map(i => i.code)); };
await ok('sample is clean', () => { assert.deepEqual(RI.verify(RI.sample), []); assert.deepEqual(RI.consistency(RI.sample).issues, []); });
await ok('unit slip caught', () => assert(plant(2, 1, 0, { en: 'A 67-foot dragon.', cite: ['length'], zh: '火龍。' }).includes('rule')));
await ok('contested count cannot be attested', () => assert(plant(2, 1, 0, { en: '72,000 sticks.', cite: ['incense'], zh: '香。', p: 'a' }).includes('overclaim')));
await ok('wrong year caught', () => assert(plant(0, 0, 0, { zh: '一八九四年，大坑。', en: '1894, Tai Hang.' }).includes('number')));
await ok('anachronism caught', () => assert(plant(2, 1, 3, { en: 'She holds a flashlight.' }).includes('period')));
await ok('modern scene may contain neon', () => assert(!plant(2, 3, 0, { en: 'Neon. A girl raises her drumsticks.' }).includes('period')));
await ok('broken custom caught', () => assert(plant(2, 1, 3, { en: 'Cho carries the dragon.' }).includes('rule')));
await ok('invented source caught', () => assert(plant(0, 0, 0, { cite: ['nosuch'] }).includes('source')));
await ok('attested with no source caught', () => assert(plant(0, 0, 2, { p: 'a', cite: [] }).includes('unsourced')));
await ok('unknown speaker caught', () => assert(plant(0, 0, 2, { who: 'ghost' }).includes('cast')));
await ok('name variant caught', () => assert(plant(0, 0, 3, { en: 'Tso runs.' }).includes('name')));
await ok('every classical quotation is in its text', () => { for (const k of Object.values(RI.packs)) for (const f of Object.values(k.facts)) if (f.q) assert(k.text.replace(/[，。！？、：]/g, '').includes(f.q.replace(/[，。！？、：]/g, '')), k.id + ' ' + f.q); });
await ok('all lines have three languages', () => RI.allLines(RI.sample).forEach(x => assert(x.l.zh && x.l.en && x.l.pt, x.id)));
await ok('translation is clean, and a lost term is caught', () => { assert.deepEqual(RI.translation(RI.sample).flags, []); const p = copy(RI.sample); p.episodes[1].scenes[2].lines[1].en = 'Just weeds.'; assert.equal(RI.translation(p).flags.length, 1); });
await ok('normalise downgrades overclaims', () => { const p = copy(RI.sample); p.episodes[2].scenes[1].lines[1].p = 'a'; const r = RI.normalise(p); assert(r.fixes.length >= 1); assert.equal(r.project.episodes[2].scenes[1].lines[1].p, 'd'); });
const tale = f => { const p = copy(RI.sample); f(p.episodes); return RI.plot(p).issues.map(i => i.msg); };
await ok('plot: a clean story replays clean', () => { const r = RI.plot(RI.sample); assert.deepEqual(r.issues, []); assert.deepEqual(r.open, []); assert(r.events >= 6); });
await ok('plot: speaking after death caught', () => assert(tale(e => { e[0].scenes[1].events = [{ k: 'dies', who: 'hoi' }]; }).some(m => /Hoi speaks here, but died in 1\.2/.test(m))));
await ok('plot: a memory may show the dead', () => assert.equal(tale(e => { e[2].scenes[3].events = [{ k: 'dies', who: 'cho' }]; e.push({ n: 4, title: e[0].title, scenes: [{ ...copy(e[0].scenes[0]), past: true }] }); }).length, 0));
await ok('plot: using what someone else has caught', () => assert(tale(e => { e[0].scenes[0].events = [{ k: 'gets', who: 'cho', item: 'sickle' }]; e[1].scenes[1].events = [{ k: 'uses', who: 'chung', item: 'sickle' }]; }).some(m => /but Cho has had it since 1\.1/.test(m))));
await ok('plot: a broken thing cannot come back', () => assert(tale(e => { e[0].scenes[0].events = [{ k: 'breaks', who: 'hoi', item: 'pole' }]; e[2].scenes[1].events = [{ k: 'uses', who: 'hoi', item: 'pole' }]; }).some(m => /broken in 1\.1/.test(m))));
await ok('plot: knowing a secret too early caught', () => assert(tale(e => { e[1].scenes[0].events = [{ k: 'learns', who: 'chung', secret: 'the dream' }]; e[1].scenes[1].events = [{ k: 'reveals', who: 'hoi', to: 'cho', secret: 'the dream' }]; }).some(m => /before learning it/.test(m))));
await ok('plot: the picture must agree with the story', () => assert(tale(e => { e[2].scenes[1].events = [{ k: 'gets', who: 'hoi', item: 'lantern' }]; e[2].scenes[2].shots[0].stage.items = [{ c: 'cho', x: 700, y: 860, hold: 'lantern' }]; }).some(m => /picture shows Cho holding the lantern/.test(m))));
await ok('plot: a promise left hanging is reported', () => { const p = copy(RI.sample); p.episodes[2].scenes[3].events = []; assert.deepEqual(RI.plot(p).open, [{ thread: 'build it again', who: 'Cho', at: '3.3' }]); });
await ok('a modern owner’s character is caught', () => { const p = copy(RI.sample); p.pack = 'monkey'; p.episodes[0].scenes[0].lines[2].en = 'Black Myth was right.'; assert(RI.verify(p).some(i => /modern film, game or comic/.test(i.msg))); });
await ok('every fact cites a source we hold', () => { let n = 0; for (const k of Object.values(RI.packs)) for (const [id, f] of Object.entries(k.facts)) { n++; assert(f.src.length && f.src.every(x => k.sources[x]), k.id + '.' + id); if (f.s === 'agreed') assert(f.src.length > 1 || f.src[0] === 'edb', k.id + '.' + id); } assert(n >= 100); });
const c = new Client({ name: 'test', version: '1' }); await c.connect(new StdioClientTransport({ command: process.execPath, args: ['server.js'] }));
const call = async (name, a) => { const r = await c.callTool({ name, arguments: a }); return { err: r.isError, t: r.content[0].text }; }, project = copy(RI.sample);
await ok('MCP lists nine tools', async () => assert.equal((await c.listTools()).tools.length, 9));
await ok('MCP culture_lookup', async () => assert.equal(JSON.parse((await call('culture_lookup', { query: '白蛇' })).t).id, 'whitesnake'));
await ok('MCP world_check', async () => assert.equal(JSON.parse((await call('world_check', { project })).t).puppets, 4));
await ok('MCP story_template', async () => assert(JSON.parse((await call('story_template', { pack: 'fox' })).t).facts.form));
await ok('MCP culture_verify', async () => assert.equal(JSON.parse((await call('culture_verify', { project, correct: true })).t).remaining.length, 0));
await ok('MCP culture_translate', async () => assert(JSON.parse((await call('culture_translate', { project })).t).glossary.length > 4));
await ok('every frame and ticket is clean SVG', () => { const c = Object.fromEntries(RI.sample.characters.map(x => [x.id, x])), twice = s => (s.match(/<[^>]*?\s([\w-]+)="[^"]*"[^>]*?\s\1="[^>]*>/) || [])[0]; for (const e of RI.sample.episodes) for (const s of e.scenes) for (const h of s.shots) for (const a of ['16:9', '9:16', '2.39']) assert.equal(twice(RI.stage.frame(h, c, { aspect: a })), undefined); for (const id of Object.keys(RI.print.TICKETS)) assert.equal(twice(RI.print.ticket(id)), undefined); });
await ok('MCP guofeng_draw', async () => assert((await call('guofeng_draw', { project, shot: '3.2A', aspect: '9:16' })).t.startsWith('<svg')));
await ok('MCP storyboard_plan', async () => {
  const plan = JSON.parse((await call('storyboard_plan', { project })).t);
  assert.ok(plan.shots.length && plan.shots[0].lens && plan.shots[0].lines.length);
  assert.ok(plan.continuity.total && plan.continuity.percent >= 75);
});
await ok('MCP market_review', async () => assert(JSON.parse((await call('market_review', { project, market: 'pt' })).t).review.some(x => x.type === 'duty')));
await ok('MCP script_export', async () => { assert((await call('script_export', { project, format: 'fdx', lang: 'zh' })).t.includes('<FinalDraft')); assert.match((await call('script_export', { project, format: 'srt', lang: 'pt', episode: 1 })).t, /^1\n00:00:0/); });
await ok('MCP script_export gives the story label', async () => assert((await call('script_export', { project, format: 'label_svg' })).t.includes('<svg')));
await ok('MCP explains a bad request', async () => assert((await call('guofeng_draw', { project, shot: '9.9Z' })).err)); await c.close();
const srv = spawn(process.execPath, ['server.js', '--a2a', '8799'], { stdio: ['ignore', 'ignore', 'pipe'] }); await new Promise(r => srv.stderr.once('data', r));
try { await ok('A2A agent card and message/send', async () => { const card = await (await fetch('http://127.0.0.1:8799/.well-known/agent-card.json')).json(); assert.equal(card.skills.length, 9); const r = await (await fetch('http://127.0.0.1:8799/', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'message/send', params: { message: { role: 'user', messageId: 'a', kind: 'message', parts: [{ kind: 'data', data: { skill: 'culture_lookup', input: { query: 'fox' } } }] } } }) })).json(); assert.equal(r.result.parts[0].data.id, 'fox'); }); } finally { srv.kill(); }
// The standalone server, against a stand-in that answers in the format Gemini documents
{ const { createServer } = await import('node:http'); let got; const g = createServer(async (q, r) => { let b = ''; for await (const d of q) b += d; got = { key: q.headers['x-goog-api-key'], body: JSON.parse(b) }; r.writeHead(200); r.end(JSON.stringify({ candidates: [{ finishReason:'STOP', content: {parts:[{ text: '{"ok":1}' }]} }] })); }); await new Promise(y => g.listen(8797, '127.0.0.1', y));
  const s = spawn(process.execPath, ['serve.js'], { stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, PORT: '8796', HOST: '127.0.0.1', GEMINI_API_KEY: 'test-only', GEMINI_BASE: 'http://127.0.0.1:8797', APP_PASSWORD: '' } }); await new Promise(y => s.stdout.once('data', y));
  try { const U = 'http://127.0.0.1:8796', ask = h => fetch(U + '/api/sample', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify({ input: 'hello' }) });
    await ok('standalone server writes through Gemini', async () => { assert.equal((await (await ask()).json()).text, '{"ok":1}'); assert.equal(got.key, 'test-only'); assert.equal(got.body.generationConfig.responseMimeType,'application/json'); assert.equal(got.body.contents[0].parts[0].text,'hello'); });
    await ok('standalone server keeps the key and its own files private', async () => { for (const f of ['.env', 'serve.js', 'package.json', 'core/../.env']) assert.equal((await fetch(`${U}/${f}`)).status, 404); assert(!(await (await fetch(U + '/api/health')).text()).includes('test-only')); assert.equal((await ask({ origin: 'https://elsewhere.example' })).status, 403); });
  } finally { s.kill(); g.close(); } }
await ok('every finished example passes every check', async () => { await import('./core/examples.js'); await import('./core/more.js'); for (const p of RI.examples) { assert.deepEqual([...RI.verify(p), ...RI.consistency(p).issues, ...RI.form(p).issues], [], p.id); assert.deepEqual(RI.translation(p).flags.filter(f => !/fast/.test(f.msg)), [], p.id); } assert.equal(new Set([RI.sample, ...RI.examples].map(p => p.genre)).size, 5); });
await import('./core/geminisample.js');
await ok('summary: a false age, a false number and Simplified Chinese are caught', () => { const p = copy(RI.sample); assert.deepEqual(RI.about(p), []); p.logline = { zh: '千年火龙祭礼。', en: 'An ancient 67,000-year ritual.', pt: 'Um ritual.' }; const m = RI.about(p).map(i => i.msg).join(' '); assert(/began in 1880/.test(m) && /67000/.test(m) && /Simplified/.test(m)); });
await ok('summary: a story with almost no sources says so', () => { const p = copy(RI.sample); RI.allLines(p).forEach(x => { x.l.p = 'i'; x.l.cite = []; }); assert(RI.about(p).some(i => i.code === 'evidence')); });
await ok('speech with no speaker is caught', () => { const p = copy(RI.sample); const x = RI.allLines(p).find(x => x.l.t === 'd'); x.l.t = 'a'; delete x.l.who; x.l.en = 'Is he still running a fever?'; assert(RI.form(p).issues.some(i => i.line === x.id && /no speaker/.test(i.msg))); });
await ok('Simplified Chinese becomes Traditional, and Traditional is left alone', () => { assert.equal(RI.hant('她的头发白了，后来皇后说这里很干净。'), '她的頭髮白了，後來皇后說這裏很乾淨。'); const t = '大坑舞火龍，皇后、公里、若干'; assert.equal(RI.hant(t), t); });
await ok('the saved Gemini story passes every check and rests on sources', () => { const p = RI.geminiSample; assert.deepEqual([...RI.verify(p), ...RI.consistency(p).issues, ...RI.form(p).issues, ...RI.about(p)], []); assert(RI.rights(p).count.a >= 5); });
await import('./core/quiz.js');
await ok('every guess has the right answer: real and argued-over ones rest on a fact with that standing, made-up ones on an invented line', () => {
  const films = [RI.sample, ...RI.examples]; let q = 0;
  for (const [id, set] of Object.entries(RI.quiz.all)) {
    const p = films.find(x => x.id === id); assert(p, id); const facts = RI.packOf(p).facts, lines = new Map(RI.allLines(p).map(x => [x.id, x.l])); assert.equal(set.length, 5, id); assert(set.some(x => x[0] === 'i') && set.some(x => x[0] === 'd'), id + ' needs a mix');
    for (const [a, say, , f, line] of set) { q++; assert(lines.has(line), id + ' ' + line); if (a === 'i') { assert(!f); assert.equal(lines.get(line).p, 'i', id + ': ' + say); } else { assert(facts[f], id + ' ' + f); assert((a === 'd' ? ['conflict'] : ['agreed', 'primary', 'settled']).includes(facts[f].s), id + ': ' + say); } }
  }
  assert.equal(q, 35);
});
await ok('a story written here gets its own guesses', () => { const p = copy(RI.sample); p.id = 'mine'; const g = RI.quiz(p); assert.equal(g.length, 5); for (const x of g) assert.equal(RI.allLines(p).find(l => l.id === x.line).l.p, x.a); });
console.log(`${n} checks passed`);
