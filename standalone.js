/* Red Inkstone · standalone.js — outside Claude, this stands in for the three services the page asks for: a writer, file saving and voices. Inside Claude it does nothing. */
(function () {
  if (window.claude?.use) return; let info = null; const health = fetch('api/health', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => info = j);
  let password='';
  async function unlock() {
    const modal=document.createElement('dialog');
    modal.style.cssText='max-width:min(420px,90vw);background:#121e37;color:white;padding:26px;border:1px solid #ffffff40;border-radius:15px;margin:auto';
    modal.innerHTML='<form method="dialog"><h2>Enter the password</h2><p style="margin:14px 0">You need a password to write with Gemini. Your answers and the story so far will be sent to Google. You don’t need it to watch, edit or download anything.</p><label>Password<input type="password" required autocomplete="off" style="display:block;width:100%;padding:10px;margin:8px 0 18px;color:white;background:#071128;border:1px solid #ffffff60"></label><button class="btn sm" value="unlock">Continue</button> <button class="btn q sm" value="cancel" formnovalidate>Cancel</button></form>';
    document.body.append(modal);
    const value=await new Promise(done=>{modal.onclose=()=>done(modal.returnValue==='unlock'?modal.querySelector('input').value.trim():'');modal.showModal();});
    modal.remove();
    if (!value) throw {code:'locked',message:'You need the password to write something new. You can still watch and edit every story.'};
    return value;
  }
  async function sample(input, o = {}) {
    if(info?.locked && !password) password=await unlock();
    for (let n = 0; n < 2; n++) {
      const deadline = AbortSignal.timeout?.(o.task === 'edits' ? 35000 : 120000);
      const signal = deadline && o.signal && AbortSignal.any ? AbortSignal.any([o.signal, deadline]) : o.signal || deadline;
      const r = await fetch('api/sample', { method: 'POST', headers: { 'content-type': 'application/json', 'x-app-password': password }, body: JSON.stringify({ input: typeof input === 'string' ? input : input.map(m => m.content).join('\n\n'), task:o.task, parts:o.parts, webSearch: !!o.webSearch }), signal }).catch(e => {
        if (e?.name === 'TimeoutError') throw { code: 'timeout', message: o.task === 'edits' ? 'The edit took too long. Try again or use Direct a scene.' : 'The writer took too long. Try again.' };
        throw e && e.name === 'AbortError' ? e : { code: 'offline', message: 'The studio’s server cannot be reached.' }; });
      const j = await r.json().catch(() => ({})); if (r.ok) { if (j.suggestions) o.onSuggestions?.(j.suggestions); return { text: j.text, truncated: false }; }
      if (j.code === 'locked') {password=''; if (!n) { password=await unlock();continue; }} throw { code: j.code || 'server', message: j.message || 'The studio’s server had a problem. Try again.' };
    }
  }
  sample.limits = async () => ({ webSearch: true });
  sample.json = async (q, o) => { if (o?.webSearch && info?.model === 'Gemini') q = o.subject || q;
    const t = (await sample(o?.webSearch && info?.model === 'Gemini' ? q : q + '\n\nReply with the JSON object only: no code fence, no comments.', o)).text, a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw { code: 'bad_json', message: 'The model’s answer was not in the right form. Try again.' }; try { return JSON.parse(t.slice(a, b + 1)); } catch { throw { code: 'bad_json', message: 'The model’s answer was cut off or malformed. Try again.' }; } };
  const downloads = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); } };
  const synth = window.speechSynthesis, tts = synth && { stop: () => synth.cancel(), speak: lines => new Promise(y => { synth.cancel(); const all = Array.isArray(lines) ? lines : [{ text: lines }]; let left = all.length; if (!left) return y(); all.forEach((l, i) => { const u = new SpeechSynthesisUtterance(l.text); u.lang = /[\u4e00-\u9fff]/.test(l.text) ? 'zh-HK' : document.documentElement.dataset.say || 'en-GB'; u.pitch = [1.1, .85, 1, .7][['airy', 'rounded', 'buttery', 'glassy'].indexOf(l.voice)] || 1; u.onend = u.onerror = () => { if (!--left) y(); }; synth.speak(u); }); setTimeout(y, 25000); }) };
  window.claude = { standalone: true, use: async n => { if (n === 'downloads') return downloads; if (n === 'tts') return tts || null; if (n === 'sample') { await health; return info && info.ready ? Object.assign(sample, { by: info.model, modelId: info.modelId, locked: !!info.locked }) : null; } return null; } };
})();
