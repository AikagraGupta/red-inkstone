#!/usr/bin/env node
// One-time setup: paste a model key here. It is hidden as you type and saved only in .env on this computer.
import fs from 'node:fs'; import path from 'node:path'; import readline from 'node:readline'; import { fileURLToPath } from 'node:url';
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env');
const ask = (q, hide) => new Promise(y => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY }); let on = false; if (hide && process.stdin.isTTY) rl._writeToOutput = s => { if (!on) process.stdout.write(s); }; rl.question(q, a => { rl.close(); if (hide) process.stdout.write('\n'); y(a.trim()); }); on = true; });
const which = process.argv[2] === 'claude' ? ['ANTHROPIC_API_KEY', 'Claude'] : ['GEMINI_API_KEY', 'Gemini'];
const key = await ask(`Paste your ${which[1]} API key and press Enter (it stays hidden): `, true); if (!key || /\s/.test(key)) { console.error('No key was saved. Run “npm run setup” again.'); process.exit(1); }
const keep = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith(which[0] + '=')) : []; fs.writeFileSync(file, [...keep, `${which[0]}=${key}`].join('\n') + '\n', { mode: 0o600 }); try { fs.chmodSync(file, 0o600); } catch {}
console.log('Saved in .env on this computer. Now run “npm start”.');
