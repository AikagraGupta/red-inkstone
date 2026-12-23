/* Red Inkstone · standalone.js — outside Claude, this stands in for the three services the page asks for: a writer, file saving and voices. Inside Claude it does nothing. */
(function () {
  if (window.claude?.use) return; let info = null; const health = fetch('api/health', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => info = j);
  const pass = { get: () => { try { return sessionStorage.getItem('ri.pass') || ''; } catch { return ''; } }, set: v => { try { sessionStorage.setItem('ri.pass', v); } catch {} } };
  async function sample(input, o = {}) {
    for (let n = 0; n < 2; n++) {
      const r = await fetch('api/sample', { method: 'POST', headers: { 'content-type': 'application/json', 'x-app-password': pass.get() }, body: JSON.stringify({ input: typeof input === 'string' ? input : input.map(m => m.content).join('\n\n'), task:o.task, parts:o.parts, webSearch: !!o.webSearch }), signal: o.signal }).catch(e => { throw e && e.name === 'AbortError' ? e : { code: 'offline', message: 'The studio’s server cannot be reached.' }; });
      const j = await r.json().catch(() => ({})); if (r.ok) { if (j.suggestions) o.onSuggestions?.(j.suggestions); return { text: j.text, truncated: false }; }
      if (j.code === 'locked' && !n) { const v = window.prompt('Password for this studio'); if (v) { pass.set(v); continue; } } throw { code: j.code || 'server', message: j.message || 'The studio’s server had a problem. Try again.' };
    }
  }
  sample.limits = async () => ({ webSearch: true });
  sample.json = async (q, o) => { if (o?.webSearch && info?.model === 'Gemini') q = o.subject || q;
    const t = (await sample(o?.webSearch && info?.model === 'Gemini' ? q : q + '\n\nReply with the JSON object only: no code fence, no comments.', o)).text, a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw { code: 'bad_json', message: 'The model’s answer was not in the right form. Try again.' }; try { return JSON.parse(t.slice(a, b + 1)); } catch { throw { code: 'bad_json', message: 'The model’s answer was cut off or malformed. Try again.' }; } };
  const downloads = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); } };
  const synth = window.speechSynthesis, tts = synth && { stop: () => synth.cancel(), speak: lines => new Promise(y => { synth.cancel(); const all = Array.isArray(lines) ? lines : [{ text: lines }]; let left = all.length; if (!left) return y(); all.forEach((l, i) => { const u = new SpeechSynthesisUtterance(l.text); u.lang = /[\u4e00-\u9fff]/.test(l.text) ? 'zh-HK' : document.documentElement.dataset.say || 'en-GB'; u.pitch = [1.1, .85, 1, .7][['airy', 'rounded', 'buttery', 'glassy'].indexOf(l.voice)] || 1; u.onend = u.onerror = () => { if (!--left) y(); }; synth.speak(u); }); setTimeout(y, 25000); }) };
  window.claude = { standalone: true, use: async n => { if (n === 'downloads') return downloads; if (n === 'tts') return tts || null; if (n === 'sample') { await health; return info && info.ready ? Object.assign(sample, { by: info.model, modelId: info.modelId }) : null; } return null; } };
})();
