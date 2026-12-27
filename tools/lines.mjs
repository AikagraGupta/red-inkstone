// Lists every line the finished films speak: which voice says it and what the clip is called.
import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['print', 'kb', 'hant', 'stage', 'core', 'sample', 'examples', 'more', 'geminisample', 'voice']) vm.runInThisContext(fs.readFileSync(path.join(root, 'core', f + '.js'), 'utf8'));
const RI = globalThis.RI, out = new Map();
for (const p of [RI.sample, RI.geminiSample, ...RI.examples]) for (const x of RI.timeline(p)) for (const l of RI.voice.queue(p, x)) out.set(l.key, { key: l.key, voice: l.voice, text: l.text, story: p.id, who: l.who || 'narrator' });
console.log(JSON.stringify([...out.values()]));
