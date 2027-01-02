#!/usr/bin/env node
// Red Inkstone on its own: serves the web app and passes writing requests to the model you choose.
// The key is read from the environment or .env, stays on this machine, and is never sent to the browser or logged.
import { request, readAnswer } from './gemini.js';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { timingSafeEqual } from 'node:crypto';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); }
const E = process.env, PORT = +(E.PORT || 8080), HOST = E.HOST || '127.0.0.1', LIMIT = +(E.RUNS_PER_HOUR || 60), PASS = E.APP_PASSWORD || '';
const GEMINI = E.GEMINI_API_KEY || E.GOOGLE_API_KEY || '', CLAUDE = E.ANTHROPIC_API_KEY || '';
const fail = (status, code, message) => Object.assign(new Error(message), { status, code });
async function post(url, headers, body, signal) {
  let r; try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), redirect: 'error', signal }); } catch (e) { if (signal.aborted) throw e; throw fail(502, 'offline', 'The model could not be reached. Check this server’s internet connection.'); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j; const why = String((j.error && j.error.message) || '').slice(0, 200);
  if (r.status === 401 || r.status === 403 || /api key/i.test(why)) throw fail(502, 'bad_key', 'The model refused the API key. Run “npm run setup” again with a working key.');
  if (r.status === 429 && body.tools?.some(t => t.google_search)) throw fail(429, 'search_limit', 'Google Search quota is unavailable. Use a built-in subject or paste research notes under Your Own.');
  if (r.status === 429) throw fail(429, 'rate_limited', 'The model’s usage limit is reached. Wait a little, then try again.');
  if (r.status === 404) throw fail(502, 'bad_model', 'That model name does not exist for this key. Check GEMINI_MODEL or CLAUDE_MODEL in .env.');
  throw fail(502, 'model', 'The writing service could not process this request (HTTP ' + r.status + ').');
}
const MODELS = {
  gemini: { name: 'Gemini', model: E.GEMINI_MODEL || 'gemini-3.1-flash-lite', async ask(q, opts, signal) {
    const endpoint = (E.GEMINI_BASE || 'https://generativelanguage.googleapis.com') +
      '/v1beta/models/' + encodeURIComponent(this.model) + ':generateContent';
    const result = await post(endpoint, { 'x-goog-api-key': GEMINI }, request(this.model,q,opts), signal);
    return readAnswer(result,q,opts);
  } },
  claude: { name: 'Claude', model: E.CLAUDE_MODEL || 'claude-sonnet-5-6', async ask(q, {webSearch:web}, signal) {
    const j = await post(`${E.CLAUDE_BASE || 'https://api.anthropic.com'}/v1/messages`, { 'x-api-key': CLAUDE, 'anthropic-version': '2023-06-01' }, { model: this.model, max_tokens: 16000, messages: [{ role: 'user', content: q }], ...(web ? { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }] } : {}) }, signal);
    return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  } }
};
const pick = () => { const w = (E.MODEL_PROVIDER || '').toLowerCase(); if (w === 'claude' && CLAUDE) return MODELS.claude; if (w === 'gemini' && GEMINI) return MODELS.gemini; return GEMINI ? MODELS.gemini : CLAUDE ? MODELS.claude : null; };
const used = new Map(), tooMany = ip => { const t = Date.now(), a = (used.get(ip) || []).filter(x => t - x < 3600e3); if (a.length >= LIMIT) return true; a.push(t); used.set(ip, a); if (used.size > 5000) used.clear(); return false; };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const TYPE = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg' };
// Only the web app's own files are served. Everything else in this folder, .env included, does not exist as far as a browser knows.
const PUBLIC = /^(index\.html|app\.js|play\.js|play\.css|home\.js|home\.css|veil\.js|veil\.css|agent\.js|sound\.js|standalone\.js|core\/[a-z]+\.js|voices\/[a-z0-9]+\.mp3|art\/[\w-]+\.(webp|svg))$/;
export const server = http.createServer(async (q, r) => {
  const send = (c, o) => { if (r.destroyed) return; r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); }, m = pick();
  if (!URL.canParse(q.url, 'http://x')) return send(400,{code:'url'});
  const url = new URL(q.url, 'http://x');
  if (HOST === '127.0.0.1' && !/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(q.headers.host || '')) return send(403,{code:'host'});
  if (url.pathname === '/api/health') return send(200, { ready: !!m, model: m ? m.name : null, modelId: m?.model, locked: !!PASS });
  if (url.pathname === '/api/sample') {
    if (q.method !== 'POST' || !/^application\/json/.test(q.headers['content-type'] || '')) return send(405, { code: 'method', message: 'Send JSON with POST.' });
    if (q.headers.origin && (!URL.canParse(q.headers.origin) || new URL(q.headers.origin).host !== q.headers.host)) return send(403, { code: 'origin', message: 'Requests must come from this app.' });
    if (!m) return send(503, { code: 'no_key', message: 'No model key is set. Run “npm run setup”, then restart.' });
    if (PASS && !same(q.headers['x-app-password'] || '', PASS)) return send(401, { code: 'locked', message: 'That password isn’t right. Try again.' });
    if (tooMany(q.socket.remoteAddress)) return send(429, { code: 'rate_limited', message: 'You’ve reached this hour’s limit. Try again later.' });
    const chunks = [];
    let bytes = 0;
    try {
      for await (const d of q) {
        bytes += d.length;
        if (bytes > 300000) return send(413,{code:'big',message:'That request is too long.'});
        chunks.push(d);
      }
    } catch { return send(400,{code:'disconnected'}); }
    let d;
    try { d=JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { return send(400, { code: 'json', message: 'Invalid JSON.' }); }
    if (typeof d?.input !== 'string' || !d.input.trim()) return send(400,{code:'input',message:'Nothing to write.'});
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 120e3); r.on('close', () => { if (!r.writableEnded) ac.abort(); });
    try { const result = await m.ask(d.input, {task:d.task, parts:d.parts, webSearch:d.webSearch === true}, ac.signal); return result ? send(200, typeof result === 'string' ? {text:result} : result) : send(502, { code: 'empty', message: 'The AI didn’t send anything back. Try again.' }); } catch (e) { return send(e.status || 504, { code: e.code && e.status ? e.code : 'timeout', message: e.status ? e.message : 'The model took too long to answer.' }); } finally { clearTimeout(t); }
  }
  if (url.pathname === '/favicon.ico') { r.writeHead(204); return r.end(); }
  const asset = new Map([
    ['/lib/jszip.js','node_modules/jszip/dist/jszip.min.js'],
    ['/lib/jspdf.js','node_modules/jspdf/dist/jspdf.umd.min.js']
  ]).get(url.pathname);
  if (asset && ['GET','HEAD'].includes(q.method)) {
    fs.readFile(path.join(ROOT, asset),(err,bytes)=>{
      if (err) {r.writeHead(404);return r.end();}
      r.writeHead(200,{'content-type':TYPE.js,'x-content-type-options':'nosniff'});
      r.end(bytes);
    });
    return;
  }
  const f = url.pathname === '/' ? 'index.html' : url.pathname.slice(1); if (q.method !== 'GET' && q.method !== 'HEAD' || !PUBLIC.test(f)) { r.writeHead(404); return r.end('Not found'); }
  fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); return r.end('Not found'); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()], 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' }); r.end(d); });
});
server.listen(PORT, HOST, () => { const m = pick(); console.log(`Red Inkstone is open at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${server.address().port}\n${m ? `Writing with ${m.name} (${m.model}).` : 'No model key yet, so writing is off. Run “npm run setup” to add one.'}`); if (HOST !== '127.0.0.1' && m && !PASS) console.log('This server is reachable by others and has no APP_PASSWORD, so visitors can spend your model quota.'); });
