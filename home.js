/* Red Inkstone · home.js
   The story under the first screen: what goes wrong, how the pipeline works, the label, and where to go next.
   Every count, label and picture is read from the app's own data, so this page can't drift from what the tools do. */
(function (g) {
  const RI = (g.RI = g.RI || {});
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DRAFT = ['“To save his ailing younger brother, a rebellious drummer must complete the ', ' fire dragon ritual before a typhoon strikes.”'];
  const TRUE = 'ex-metres', code = l => l.map(t => `<code>${t}</code>`).join(' ');
  let step = 0, which = 0, A;

  const story = id => A.shipped(id);
  function steps() {
    const k = RI.packs.taihang, facts = Object.values(k.facts), all = Object.values(RI.packs).reduce((n, p) => n + Object.keys(p.facts).length, 0), no = k.claims[0].msg;
    const p = RI.sample, shot = (RI.timeline(p).find(t => t.id === '3.2B') || RI.timeline(p)[0]).shot;
    return [
      ['Look up', 'the facts first', 'It reads before it writes', `There are ${all} facts in our library, and each one links to its source. If the sources disagree, we write that down too.`, ['culture_lookup'],
        `<div class="t-ex"><small>For the fire dragon: ${facts.length} facts from ${Object.keys(k.sources).length} sources</small><ul><li>${esc(k.facts.year.en)}<span>The sources agree</span></li><li>${esc(k.facts.grass.en)}<span>The sources agree</span></li><li>How many incense sticks? Counts run from 12,000 to 72,000.<span>The sources disagree, so we say so</span></li></ul></div>`],
      ['Write', 'Gemini drafts it', 'Gemini writes the draft', 'You pick the legend, the kind of story, who it’s for and where it will be shown. Gemini picks the characters and the plot, then writes one part at a time. Another AI model could do this job.', ['story_template'],
        `<div class="t-ex"><small>A real first draft</small><p class="say">${DRAFT[0]}ancient${DRAFT[1]}</p></div>`],
      ['Check', 'our code reads it', 'Our code reads every line', 'It checks facts, dates, customs, the plot and the translations. This part isn’t AI, so it gives the same answer every time. If something’s wrong, the draft goes back with the reason.', ['culture_verify', 'world_check', 'culture_translate'],
        `<div class="t-ex bad"><small>Sent back</small><p class="say">“…the <del>ancient</del> fire dragon ritual…”</p><p class="hand" style="margin-top:12px">${esc(no)}</p></div>`],
      ['Draw', 'every shot', 'Our code draws the pictures', 'We don’t use an AI image maker. Each character is drawn from the same set of instructions, so a face never changes from one shot to the next.', ['guofeng_draw', 'storyboard_plan'],
        `<div class="t-ex"><div class="pic" role="img" aria-label="${esc(shot.alt)}">${RI.stage.frame(shot, p.characters, { aspect: '16:9' })}</div></div>`],
      ['Review', 'who owns what', 'It checks who to ask', 'Some legends are free to use. Some are customs that people still keep alive, so we name them and ask you to talk to them first. It also lists what to do before you show the story in another country.', ['market_review'],
        `<div class="t-ex"><small>For the fire dragon</small><p class="say">A living tradition. Talk to ${esc(k.steward.en)} first.</p></div>`],
      ['Hand over', 'you decide', 'You get the whole package', 'Change any line, then download everything in Chinese, English and Portuguese. A person always has the last word.', ['script_export'],
        '<div class="t-ex"><ul><li>Script<span>PDF and screenwriting apps</span></li><li>Storyboard<span>Every picture, with camera notes</span></li><li>Subtitles and shooting plan<span>Ready for a film crew</span></li><li>Story label<span>What’s real and what isn’t</span></li></ul></div>']
    ];
  }
  let S;
  function show(i, focus) {
    step = i; const [, , h, p, tools, ex] = S[i];
    document.querySelectorAll('#tale .t-steps button').forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; if (focus && n === i) b.focus(); });
    const s = document.querySelector('#t-show'); s.setAttribute('aria-labelledby', 't-s' + i); s.innerHTML = `<div><h3>${h}</h3><p>${p}</p><p class="tool">${tools.length > 1 ? 'Tools' : 'Tool'}: ${code(tools)}</p></div>${ex}`;
  }
  function label(i) {
    which = i; const p = story(i ? RI.sample.id : TRUE), c = RI.label.facts(p).pct;
    document.querySelectorAll('#tale .t-pick button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    document.querySelector('#t-lab').innerHTML = RI.label.svg(p);
    document.querySelector('#t-sum').innerHTML = `<p><b style="color:#0f7a57">${c.a}%</b>comes from a source</p><p><b style="color:#986100">${c.d}%</b>people still argue over</p><p><b style="color:#cb311c">${c.i}%</b>made up</p>`;
    document.querySelector('#t-note').textContent = i ? 'made-up lines are marked!' : 'every line has a source!';
  }
  function build(api) {
    A = api; const box = document.querySelector('#tale'); if (!box || !RI.packs || !RI.label) return; S = steps();
    box.innerHTML = `
<section class="t-chatsec" aria-labelledby="t-h1"><div class="in"><h2 id="t-h1">We asked an AI for a legend. One word is wrong.</h2>
<div class="two"><div class="t-chat"><p class="you">Write me a story about the Tai Hang fire dragon.</p><div class="ai"><small>Gemini, first draft</small><p class="say">${DRAFT[0]}<del>ancient</del>${DRAFT[1]}</p><span class="hand">It’s from 1880!</span></div></div>
<ul class="t-who"><li><b>A museum</b><span>would print it on the wall.</span></li><li><b>A film studio</b><span>would put it on screen.</span></li><li><b>A school</b><span>would teach it.</span></li></ul></div></div><div class="t-drg" aria-hidden="true"></div></section>
<section class="t-pen" aria-labelledby="t-h2"><div class="in two"><div><h2 id="t-h2">So we gave the AI a red pen.</h2><p class="lead">Red Inkstone writes the story, then checks it line by line. It’s named after a real reader, who filled the margins of a famous Chinese novel with notes in red ink.</p></div><img src="art/dots-zhiyan.svg" alt="脂硯, the Chinese name for Red Inkstone" width="620" height="1180" loading="lazy"></div></section>
<section class="t-pipe" aria-labelledby="t-h3"><div class="in"><h2 id="t-h3">The AI writes. Our code holds the pen.</h2><p class="lead">This is what happens when you ask for a story. Press a step to see inside it.</p>
<div class="t-steps" role="tablist" aria-label="The six steps"><svg class="t-back" viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true"><path d="M196 44C180 4 30 0 6 38"/><path d="M-4 24L6 42L22 32"/></svg><span class="hand" aria-hidden="true">Wrong? Do it again.</span>${S.map(([t, s], i) => `<button type="button" role="tab" id="t-s${i}" aria-controls="t-show"><i aria-hidden="true">${i + 1}</i><b>${t}</b><span>${s}</span></button>`).join('')}</div>
<div class="t-show" id="t-show" role="tabpanel"></div></div><div class="t-drg" aria-hidden="true"></div></section>
<section class="t-label" aria-labelledby="t-h4"><div class="in two" style="margin-top:0"><div><h2 id="t-h4">Every story gets a label.</h2><p class="lead">It works like the label on food. It tells you what’s real, what people argue over and what we made up.</p>
<div class="t-pick" role="group" aria-label="Choose a story"><button type="button">All true</button><button type="button">With invented characters</button></div><div class="t-sum" id="t-sum" aria-live="polite"></div><span class="hand t-note" id="t-note"></span></div><div class="t-lab" id="t-lab"></div></div><div class="t-drg" aria-hidden="true"></div></section>
<section class="t-end" aria-labelledby="t-h5"><div class="in two"><div><h2 id="t-h5">Now you try it.</h2><p class="lead">Play one of ours, or make your own. Other AI agents can use our <a href="#tools">nine tools</a> too, through MCP and A2A.</p><div class="t-go"><a href="#start" id="t-top">Pick a legend</a><a href="#make">Make your own</a><a href="film/">Watch the film</a></div></div><img class="head" src="art/dots-head.svg" alt="The fire dragon’s head, drawn in small squares" width="1000" height="1021" loading="lazy"></div>
<div class="in t-foot"><span>Made by Legend Has It: Aikagra Gupta, Ashutosh Jalan, Zhansaya Makhambetaliyeva and Fang Yi Zhou Edwin</span><span><a href="#system">More on how it works</a> and <a href="https://github.com/AikagraGupta/red-inkstone">the code</a></span></div><div class="t-drg" aria-hidden="true"></div></section>`;
    const tabs = box.querySelector('.t-steps');
    tabs.onclick = e => { const b = e.target.closest('button'); if (b) show(+b.id.slice(3)); };
    tabs.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); show((step + d + S.length) % S.length, true); } };
    box.querySelectorAll('.t-pick button').forEach((b, i) => { b.onclick = () => label(i); });
    const down = document.querySelector('#down'); if (down) down.onclick = () => box.scrollIntoView({ behavior: A.calm() ? 'auto' : 'smooth' });
    box.querySelector('#t-top').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: A.calm() ? 'auto' : 'smooth' }); document.querySelector('#deck [aria-checked=true]')?.focus({ preventScroll: true }); };
    // Coming back from the film page lands you where you left
    const mem = f => { try { return f(sessionStorage); } catch { return null; } };
    box.querySelector('a[href="film/"]').onclick = () => { mem(s => s.setItem('ri.film', '1')); };
    if (mem(s => s.getItem('ri.film'))) { mem(s => s.removeItem('ri.film')); if (/^(#start)?$/.test(location.hash)) requestAnimationFrame(() => box.querySelector('.t-end').scrollIntoView()); }
    addEventListener('pageshow', e => { if (e.persisted) mem(s => s.removeItem('ri.film')); });
    // The dragon runs along as you scroll
    let t = 0; addEventListener('scroll', () => { if (t || A.calm() || document.body.dataset.view !== 'start') return; t = requestAnimationFrame(() => { t = 0; box.style.setProperty('--run', Math.round(-scrollY * .35)); }); }, { passive: true });
    show(0); label(0);
  }
  RI.home = { build };
})(typeof globalThis !== 'undefined' ? globalThis : window);
