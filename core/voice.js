/* Red Inkstone · voice.js
   Who speaks each line of a finished film, and which recording to play. The recordings were made ahead of time, so nothing is sent anywhere.
   A clip is named after its voice and its exact words. Change a line and the old recording no longer matches, so the wrong words can never play. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  // Every character has one voice for the whole story. "tell" is the narrator.
  const CAST = {
    'grass-dragon': { cho: 'girl', hoi: 'boy', chung: 'elder', yan: 'young', voice: 'calm' },
    'gemini-fire-dragon-night': { ahkai: 'lad', unclefook: 'elder' },
    'ex-umbrella': { xuan: 'man', bai: 'lady', qing: 'girl', monk: 'deep' },
    'ex-fox': { lin: 'girl', gran: 'gran' },
    'ex-idle': { mei: 'young', su: 'man', zhang: 'lad' },
    'ex-palm': { wukong: 'lively', buddha: 'deep' },
    'ex-sixteenth': { ling: 'young', keung: 'elder' },
    'ex-margin': { wen: 'young', cao: 'man', zhi: 'calm' },
    'ex-seat': { yee: 'child', por: 'gran', fong: 'lady' }
  };
  const key = (voice, text) => { let a = 0x811c9dc5, b = 5381; for (const c of voice + '|' + text) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 0x01000193) >>> 0; b = (Math.imul(b, 33) + n) >>> 0; } return a.toString(36) + b.toString(36); };
  // The lines a shot speaks. Picture books, comics and videos are narrated. Dramas let the pictures do that, and podcasts keep their sound cues silent.
  function queue(p, x) {
    const d = x.lines.filter(l => l.t === 'd'), cast = CAST[p.id] || {}, all = ['picture', 'comic', 'video'].includes(p.genre) ? x.lines : d.length ? d : p.genre === 'podcast' ? [] : x.lines.slice(0, 1);
    return all.map(l => { const voice = l.t === 'd' ? cast[l.who] || 'tell' : 'tell'; return { l, who: l.t === 'd' ? l.who : '', voice, text: l.en, key: key(voice, l.en) }; });
  }
  RI.voice = { CAST, key, queue, clips: RI.voice && RI.voice.clips || {}, at: RI.voice && RI.voice.at || {} };
})(typeof globalThis !== 'undefined' ? globalThis : window);
