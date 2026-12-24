// Red Inkstone • shared between the studio, the agent tools and the offline review copy.
(function (RI) {
  'use strict';
  const clean = (v, n = 160) => typeof v === 'string' ? v.trim().slice(0,n) : '';
  const html = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const valid = (map, id) => typeof id === 'string' && Object.hasOwn(map,id);
  const marketOf = p => valid(RI.markets,p.commission?.market) ? p.commission.market : p.market;
  const SIZE = {ELS:'Very wide',LS:'Wide',MS:'Medium',MCU:'Fairly close',CU:'Close-up'};
  const modeNames = {'Check rights':'Not sure yet','Licensed':'We have a licence','Original':'We made it ourselves','Public domain':'It’s too old for copyright','Living heritage':'It’s a living tradition','Shared tradition':'It’s shared by many people'};
  const modes = ['Check rights','Licensed','Original','Public domain','Living heritage','Shared tradition'];
  function licences(p, market = marketOf(p), today = new Date().toISOString().slice(0,10)) {
    const entries = p.commission?.records || {};
    return RI.rights(p).items.map((item,i) => {
      const key = !i ? 'source' : i <= p.characters.length ? 'cast-' + p.characters[i-1].id :
        i === p.characters.length + (p.originals || []).length + 1 ? 'art' : 'work-' + i;
      const v = entries[key]?.name === item.el ? entries[key] : {};
      const basis = modes.includes(v.basis) ? v.basis : modes.includes(item.cls) ? item.cls : modes[0];
      const ref = clean(v.ref), owner = clean(v.owner), scope = clean(v.scope);
      const territory = valid(RI.markets,v.territory) || v.territory === 'all' ? v.territory : '';
      const expires = clean(v.expires,10);
      const flags = [];
      if (basis === 'Check rights') flags.push('Find out who owns it');
      if (basis === 'Licensed') {
        if (!owner || !ref || !scope) flags.push('Add who gave permission, some proof and what it allows');
        if (!territory) flags.push('Choose which countries it covers');
        else if (territory !== 'all' && territory !== market) flags.push('This permission doesn’t cover the country you chose');
        if (!expires) flags.push('Add an end date');
        else if (!/^\d{4}-\d\d-\d\d$/.test(expires) || isNaN(Date.parse(expires)) || new Date(expires).toISOString().slice(0,10) !== expires) flags.push('That date doesn’t look right');
        else if (expires < today) flags.push('This permission has run out');
      } else if (!ref) flags.push('Add some proof, or who to credit');
      return { key, name:item.el, basis, owner, ref, territory, scope, expires, flags, action:item.act };
    });
  }
  // Each character contributes once per scene, even in a scene with many cuts.
  // Only characters seen in multiple scenes enter the cross-scene denominator.
  function continuity(p) {
    const people = new Map(p.characters.map(c=>[c.id,c])), seen = new Map();
    for (const t of RI.timeline(p)) {
      const scene = t.id.slice(0,-1);
      for (const it of t.shot.stage.items) if (it.c) {
        if (!seen.has(it.c)) seen.set(it.c,new Map());
        const scenes = seen.get(it.c);
        const entry = scenes.get(scene) || {scene,shots:[],ok:true};
        entry.shots.push(t.id);
        if (!people.get(it.c)?.look || it.look || people.get(it.c)?.unseen) entry.ok=false;
        scenes.set(scene, entry);
      }
    }
    const cast = [...seen].map(([id, scenes])=>({id,name:people.get(id)?.en || id,scenes:[...scenes.values()]}));
    const repeats=cast.filter(c=>c.scenes.length>1).flatMap(c=>c.scenes);
    const matched=repeats.filter(s=>s.ok).length, total=repeats.length;
    const frames=new Map(RI.timeline(p).map(t=>[t.id,t.shot]));
    let checked=0, consistent=0;
    for (const c of cast.filter(x=>x.scenes.length>1)) for (const s of c.scenes) {
      s.key=c.id+'@'+s.scene;
      s.rev=version([people.get(c.id),s.shots.map(id=>frames.get(id))]);
      const rating=p.visualChecks?.[s.key];
      if (rating?.rev===s.rev && ['match','different'].includes(rating.value)) {
        checked++;
        s.rating=rating.value;
        if (s.rating==='match') consistent++;
      }
    }
    const visual={checked,consistent,total,percent:total && checked===total ? Math.floor(100*consistent/total) : null};
    return {cast, visual, matched, total, percent:total ? Math.floor(100*matched/total) : null,
      target:75, method:'Shared character design per recurring character per scene. A missing design or shot override fails that scene. This checks references, not visual similarity.'};
  }
  function edition(p,market,id) {
    if (!valid(RI.markets,market) || !id || id===p.id) throw Error('Choose a market for the copy.');
    const q=structuredClone(p);
    q.id=id;
    q.market=market;
    q.commission={...q.commission, market};
    q.editionOf=p.editionOf||p.id;
    q.feedback={};
    q.visualChecks={};
    q.parentTitle=p.parentTitle || p.title.en;
    q.title.en=q.parentTitle+' · '+RI.markets[market].en;
    return q;
  }
  function storyboard(p) {
    const refs = new Map(RI.allLines(p).map(x=>[x.l,x.id]));
    const shots = RI.timeline(p).map(t=>({
      id:t.id, episode:t.ep.n, scene:t.id.slice(0,-1), place:t.scene.place, time:t.scene.time, start:t.t,
      seconds:t.dur, framing:t.shot.size, movement:t.shot.move, lens:t.shot.lens, sound:t.shot.sound,
      description:t.shot.alt, cast:[...new Set(t.shot.stage.items.map(i=>i.c).filter(Boolean))],
      lines:t.lines.map(l=>({id:refs.get(l),...l}))
    }));
    return {title:p.title, genre:p.genre, shots, continuity:continuity(p)};
  }
  // A local change detector, never an authentication or signing mechanism.
  function version(value) {
    const text=JSON.stringify(value);
    let a=17,b=31;
    for(let i=0;i<text.length;i++){
      a=Math.imul(a ^ text.charCodeAt(i),16777619);
      b=Math.imul(b + text.charCodeAt(i),65599);
    }
    return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
  }
  const urlOf = s => {try { const u=new URL(s); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch {return '';}};
  function board(p) {
    const plan=storyboard(p), pack=RI.packOf(p), market=marketOf(p);
    const client=clean(p.commission?.client), use=clean(p.commission?.use,280);
    const characters=Object.fromEntries(p.characters.map(c=>[c.id,c]));
    const flags=[...RI.verify(p),...RI.consistency(p).issues,...RI.translation(p).flags,...RI.form(p).issues];
    const glossary=RI.translation(p).glossary;
    const scenes=RI.timeline(p);
    const shots=plan.shots.map((shot,i)=>{
      const lines=shot.lines.map(l=>{
        const refs=(l.cite || []).filter(id=>valid(pack.facts,id)).map(id=>{
          const f=pack.facts[id];
          return {id,detail:f.en, sources:(f.src || []).map(s=>pack.sources[s]).filter(Boolean).map(s=>({title:s.t,url:urlOf(s.url)}))};
        });
        const notes=glossary.filter(g=>l.zh.includes(g.zh) || l.en.toLowerCase().includes(g.en.toLowerCase()));
        return {...l,refs,notes,speaker:l.who ? characters[l.who]?.en : '',flags:flags.filter(f=>f.line===l.id).map(f=>f.msg)};
      });
      const names=shot.cast.map(id=>characters[id]?.en||id);
      const rev=version([market,client,use,p.title,p.spirit,shot.id,shot.place,shot.time,scenes[i].shot,lines,shot.cast.map(id=>characters[id])]);
      return {...shot,names,lines,rev};
    });
    return {project:p.id, title:p.title, spirit:p.spirit, client,use,market:RI.markets[market].en,
      format:RI.genres[p.genre].en, audience:RI.audiences[p.audience]?.en, shots, continuity:plan.continuity};
  }
  const decisions = ['pending','approved','changes'];
  function read(p,shot) {
    const row=p.feedback?.[shot.id];
    if (!row || row.rev !== shot.rev) return {status:'pending',note:'',stale:!!row,prior:clean(row?.note,600)};
    return {status:decisions.includes(row.status) ? row.status : 'pending',note:clean(row.note,600),stale:false};
  }
  function feedback(p, file) {
    if (!file || file.type!=='red-inkstone/review/1' || file.project !== p.id || !Array.isArray(file.rows) || file.rows.length>100)
      throw Error('Those notes are for a different story.');
    const shots=new Map(board(p).shots.map(s=>[s.id,s])), rows={}, skipped=[];
    for (const item of file.rows) {
      const shot=shots.get(item?.id);
      if (!shot || item.rev!==shot.rev || !decisions.includes(item.status) || typeof item.note!=='string' || Object.hasOwn(rows,item.id)) {
        skipped.push(item?.id);continue;
      }
      rows[shot.id]={rev:shot.rev,status:item.status,note:clean(item.note,600)};
    }
    return {rows,skipped};
  }
  function report(p, mk=marketOf(p)) {
    const b=board(p), c=b.continuity, docs=licences(p,mk);
    return [
      '## Production review', '', 'Client · '+(b.client||'Unassigned'), 'Intended use · '+(b.use||'Unspecified'),
      'Story core · '+(b.spirit?.en||''), 'Format · '+b.format+' / '+b.audience+' / '+RI.markets[mk].en,
      '', '### Design continuity', '', (c.percent===null?'No recurring cast to measure':c.matched+'/'+c.total+' ('+c.percent+'%) · target ≥75%'),c.method,
      'Human visual review · '+c.visual.checked+'/'+c.total+' reviewed · '+(c.visual.percent===null?'No final rate':c.visual.percent+'% match'),
      ...c.cast.map(x=>'- '+x.name+' · '+x.scenes.map(s=>s.scene+(s.ok?'':' (check)')+(s.rating?' / '+s.rating:'')).join(', ')),
      '', '### Asset register', '', 'Entries are supplied by the production team. Review the underlying permissions before release.',
      ...docs.map(v=>'- '+[v.name,v.basis,v.owner,v.ref,v.scope,RI.markets[v.territory]?.en || v.territory,v.expires,...v.flags].filter(Boolean).join(' · ')),
      '', '### Shot decisions', '', ...b.shots.map(s=>{const r=read(p,s);return '- '+s.id+' · '+(r.stale?'Recheck after edit':r.status)+(r.note?' · '+r.note:'');}),
      '', '### Cultural notes', '', ...RI.translation(p).glossary.map(g=>'- '+g.zh+' / '+g.en+' · '+g.note), ''
    ].join('\n');
  }

  const css=`
  .riDesk{--paper:#fff9ed;--sun:#ffd05a;--muted:#c8ced9;--rule:#ffffff36;color:#fff;font:16px/1.45 "Segoe UI",system-ui,sans-serif;max-width:1520px;margin:auto}
  .riDesk *{box-sizing:border-box;min-width:0}
  .riDesk :is(p,h1,h2,figure){margin:0}
  .riDesk .rdRow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .riDesk .rdSpace{justify-content:space-between}
  .riDesk .rdK{font:700 12px/1.5 "Segoe UI",sans-serif;letter-spacing:1.5px;color:var(--sun);text-transform:uppercase}
  .riDesk h1,.riDesk h2{font:600 clamp(24px,2.3vw,40px)/1.2 Georgia,"Noto Serif HK",serif;overflow-wrap:anywhere}
  .riDesk .rdSplit{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(330px,1fr);gap:clamp(18px,2.5vw,44px);margin-top:16px}
  .riDesk :is(button,.rdBtn,select){background:#ffffff0c;border:1px solid var(--rule);color:white;padding:8px 13px;border-radius:7px;cursor:pointer;font:600 14px/1.35 "Segoe UI",sans-serif;min-height:38px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
  .riDesk select option{color:white;background:#121e32}
  .riDesk :is(button,.rdBtn):hover{border-color:#fff}
  .riDesk :is(button,select,input,textarea,.rdBtn):focus-visible{outline:3px solid var(--sun);outline-offset:2px}
  .riDesk :is(button,.rdBtn).rdStrong,.riDesk button[aria-pressed=true]{color:#101d30;background:var(--paper)}
  .riDesk button:disabled{opacity:.46;cursor:default}
  .riDesk .rdDim{font-size:14px;color:var(--muted)}
  .riDesk .rdPanel{border-top:1px solid var(--rule);padding-top:14px}
  .riDesk .rdFrame{display:block;width:100%;aspect-ratio:16/9;background:#060d1c;object-fit:cover;border-radius:9px}
  .riDesk .rdFilm{display:flex;overflow:auto;gap:8px;padding:8px 2px 10px;scrollbar-width:thin;scrollbar-color:#ffffff50 transparent}
  .riDesk .rdFilm button{padding:0;position:relative;flex:none;width:116px;overflow:hidden;border-width:2px;aspect-ratio:16/9}
  .riDesk .rdFilm img{width:100%;height:100%;object-fit:cover}
  .riDesk .rdFilm span{position:absolute;bottom:0;left:0;color:white;background:#0b1329ed;font-size:12px;padding:2px 6px;border-radius:0 5px 0 0}
  .riDesk .rdFilm button[aria-pressed=true]{border-color:var(--sun);box-shadow:0 0 0 1px var(--sun)}
  .riDesk .rdFilm [data-state=approved] span{background:#05614b}
  .riDesk .rdFilm [data-state=changes] span{background:#a33222}
  .riDesk :is(input,textarea){display:block;color:white;width:100%;font:inherit;border:1px solid var(--rule);background:#070e205e;border-radius:6px;padding:9px 11px;resize:vertical}
  .riDesk :is(input,textarea)::placeholder{color:#c1c5d1}
  .riDesk .rdLine{padding:13px 0;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
  .riDesk .rdLine p{font-size:16px;line-height:1.42;margin:5px 0}
  .riDesk .rdLine p[lang=zh-HK]{font-size:19px}
  .riDesk .rdLine details{margin:4px 0;padding:0;border:0}.riDesk .rdLine summary{font-size:14px;cursor:pointer;color:var(--muted)}
  .riDesk .rdLine details p,.riDesk .rdLine a{font-size:14px}
  .riDesk .rdLine a{display:inline-block;color:var(--sun);margin-right:10px;text-decoration:underline}
  .riDesk .rdLines{max-height:clamp(190px,32vh,420px);overflow:auto;padding-right:8px;scrollbar-width:thin}
  .riDesk .rdMark{font-size:13px;font-weight:700;color:#91e4cb}
  .riDesk .rdMark.d{color:var(--sun)}.riDesk .rdMark.i{color:#ffb0a2}
  .riDesk .rdNote{margin:10px 0}
  .riDesk .rdRail{height:4px;background:#ffffff26;margin:12px 0 16px}.riDesk .rdRail div{height:100%;background:var(--sun)}
  .riDesk .rdAction{margin:12px 0}
  .riDesk .rdWarn{color:var(--sun);font-size:14px;overflow-wrap:anywhere}
  @media(max-width:920px){.riDesk .rdSplit{grid-template-columns:1fr}.riDesk .rdLines{max-height:none}.riDesk .rdFilm button{width:96px}.riDesk :is(button,.rdBtn,select){font-size:13px;padding:8px 10px}.riDesk .rdRow{gap:7px}}
  `;
  // This function is also embedded in an exported review. It never calls a model or server.
  function mount(root,b,frames,escape,actions) {
    const get = q=>root.querySelector(q);
    let i=Math.max(0,b.shots.findIndex(s=>s.id===actions?.start)), changed=new Set();
    const e=escape;
    root.innerHTML=`<div class="rdRow rdSpace"><div><div class="rdK">${b.client?'For '+e(b.client)+', to':'To'} show in ${e(b.market.replace(/^United/,'the United'))}</div>
      <h1>${e(b.title.en)} <span lang="zh-HK">${e(b.title.zh)}</span></h1></div>
      <div class="rdRow"><span class="rdDim" data-count></span><button class="rdStrong" data-send>${actions?'Save a copy to send':'Download my notes'}</button></div></div>
      <p class="rdDim" style="margin-top:7px">${e(b.use||b.spirit?.en)}</p>
      <div class="rdRail"><div></div></div>
      <div class="rdSplit"><div>
      <img class="rdFrame" alt=""><div class="rdRow rdSpace rdAction"><strong data-scene-title></strong>
      <div class="rdRow"><button data-prev aria-label="Previous shot">←</button><button data-next aria-label="Next shot">→</button></div></div>
      <p class="rdDim" data-camera></p><div class="rdFilm" aria-label="Shots"></div>
      <div class="rdRow rdSpace"><span class="rdDim" data-cast></span><button data-jump>Next one to check</button></div>
      </div><div class="rdPanel"><div class="rdRow rdSpace"><strong>What happens here</strong>
      <select data-lang aria-label="Translation"><option value="en">中文 + English</option><option value="pt">中文 + Português</option></select></div>
      <div class="rdLines"></div><p class="rdWarn" data-stale></p>
      <label class="rdDim" style="display:block;margin-top:14px" for="rdText">Your note</label>
      <textarea id="rdText" class="rdNote" maxlength="600" rows="2" placeholder="What would you change?"></textarea>
      <div class="rdRow"><button data-decision="approved">Looks good</button><button data-decision="changes">Change this</button>
      ${actions?'<button data-revise>Ask the AI to change it</button>':''}</div>
      <p data-result role="status" class="rdDim" style="margin-top:10px"></p></div></div>
      <p class="rdDim" style="margin:20px 0">The story was written with AI. ${actions?'Your answers are saved in this browser. The copy you send includes your notes and the pictures.':'Download your notes before you close this page, then send the file back.'} Shot approval covers creative review only.</p>`;
    const strip=get('.rdFilm');
    const thumbs=b.shots.map((s,n)=>{
      const btn=document.createElement('button');
      btn.setAttribute('aria-label','Shot '+s.id);
      btn.innerHTML=`<img alt="" loading="lazy"><span></span>`;
      btn.firstChild.src=frames[n];btn.onclick=()=>show(n);strip.append(btn);return btn;
    });
    function update() {
      const r=b.shots[i].review, done=b.shots.filter(s=>s.review.status==='approved').length;
      get('[data-count]').textContent=done+' of '+b.shots.length+' approved';
      get('.rdRail div').style.width=(done/b.shots.length*100)+'%';
      for (const el of root.querySelectorAll('[data-decision]')) el.setAttribute('aria-pressed',String(el.dataset.decision===r.status));
      thumbs.forEach((el,n)=>{
        const s=b.shots[n];
        el.dataset.state=s.review.status;el.setAttribute('aria-pressed',String(n===i));
        el.lastChild.textContent=({approved:'✓ ',changes:'↺ ',pending:s.review.stale?'! ':''})[s.review.status]+s.id;
      });
      get('[data-jump]').disabled=done===b.shots.length;
    }
    function lines() {
      const lang=get('[data-lang]').value;
      get('.rdLines').innerHTML=b.shots[i].lines.map(l=>`<div class="rdLine">
        <div class="rdRow rdSpace"><span class="rdMark ${e(l.p)}">${e(l.id)}, ${({a:'From a source',d:'Argued over',i:'Made up'})[l.p]||'Check'}</span><b>${e(l.speaker)}</b></div>
        <p lang="zh-HK">${e(l.zh)}</p><p lang="${lang}">${e(l[lang])}</p>
        ${l.flags.map(f=>'<p class="rdWarn">'+e(f)+'</p>').join('')}
        <details><summary>${l.refs.length?'What the sources say':'About this line'}${l.notes.length?' and what it means':''}</summary>
        <p>${e(l.note || (l.p==='i'?'The writer made this up for the story.':!l.refs.length?'This needs a source.':''))}</p>
        ${l.refs.map(f=>'<p>'+e(f.detail)+'</p>'+f.sources.map(s=>s.url?`<a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.title)} ↗</a>`:e(s.title)).join(' ')).join('')}
        ${l.notes.map(g=>`<p>${e(g.zh)} · ${e(g.en)}. ${e(g.note)}</p>`).join('')}</details></div>`).join('') || '<p class="rdLine">Nobody speaks in this picture.</p>';
      get('.rdLines').scrollTop=0;
    }
    function show(n) {
      i=n;const s=b.shots[i], r=s.review;
      actions?.focus(s);
      get('.rdFrame').src=frames[i];get('.rdFrame').alt=s.description||s.place.en;
      get('[data-scene-title]').textContent=s.id+', '+s.place.en;
      get('[data-camera]').textContent=[(SIZE[s.framing]||s.framing)+', '+s.seconds+' seconds.',s.movement?'Camera: '+s.movement.toLowerCase()+'.':'',s.sound?'Sound: '+s.sound.toLowerCase()+'.':''].filter(Boolean).join(' ');
      get('[data-cast]').textContent=s.names.join(', ')||'No characters';
      get('[data-prev]').disabled=!i;get('[data-next]').disabled=i===b.shots.length-1;
      get('#rdText').value=r.note;
      get('[data-stale]').textContent=r.stale?'This has changed since you last looked. '+(r.prior?'Your note was: '+r.prior:''):'';
      get('[data-result]').textContent='';
      lines();update();
      strip.scrollLeft=thumbs[i].offsetLeft-thumbs[0].offsetLeft-(strip.clientWidth-thumbs[i].offsetWidth)/2;
    }
    function save(status) {
      const s=b.shots[i], note=get('#rdText').value;
      s.review={status,note,stale:false};changed.add(i);update();
      get('[data-stale]').textContent='';
      const ok=actions ? actions.save(s) : true;
      get('[data-result]').textContent=ok?(actions?'Saved.':'Added to your notes. Download them before you close this page.'):'Your browser is out of space. Download the story before you leave.';
    }
    get('#rdText').oninput=()=>save(get('#rdText').value.trim()?'changes':'pending');
    for (const el of root.querySelectorAll('[data-decision]')) el.onclick=()=>save(b.shots[i].review.status===el.dataset.decision?'pending':el.dataset.decision);
    get('[data-lang]').onchange=lines;
    get('[data-prev]').onclick=()=>show(i-1);get('[data-next]').onclick=()=>show(i+1);
    get('[data-jump]').onclick=()=>{for(let n=1;n<=b.shots.length;n++){const j=(i+n)%b.shots.length;if(b.shots[j].review.status!=='approved')return show(j);}};
    if(actions)get('[data-revise]').onclick=()=>actions.revise(b.shots[i]);
    get('[data-send]').onclick=()=>{
      if (actions) return actions.send(get('[data-send]'),b.shots[i].id);
      if (!changed.size) {get('[data-result]').textContent='Approve a picture or write a note first.';return;}
      const rows=[...changed].map(n=>{const s=b.shots[n];return {id:s.id,rev:s.rev,status:s.review.status,note:s.review.note};});
      const a=document.createElement('a');a.download='red-inkstone-feedback.json';
      a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'red-inkstone/review/1',project:b.project,rows})],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      get('[data-result]').textContent='Now send that file back.';
    };
    show(i);
  }
  function prepare(p) {
    const b=board(p), cast=Object.fromEntries(p.characters.filter(c=>c.look).map(c=>[c.id,c]));
    const frames=RI.timeline(p).map(x=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(RI.stage.frame(x.shot,cast)));
    for (const s of b.shots) s.review=read(p,s);
    return {b,frames};
  }
  function copy(p,start='') {
    const {b,frames}=prepare(p);
    // Keep structured data inert, including story text that contains HTML.
    const data=JSON.stringify({b,frames,start}).replace(/</g,'\\u003c');
    return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
      <title>${html(b.title.en)} · Red Inkstone</title><style>body{background:#101933;color:white;margin:0;padding:clamp(14px,4vw,64px)}${css}</style>
      <main class="riDesk"></main><script type="application/json" id="data">${data}</script>
      <script>const {b,frames,start}=JSON.parse(document.getElementById('data').textContent);
      (${mount.toString()})(document.querySelector('main'),b,frames,${html.toString()});
      const button=Array.from(document.querySelectorAll('.rdFilm button')).find(x=>x.getAttribute('aria-label')==='Shot '+start);
      if(button)button.click();</script></html>`;
  }
  RI.review={edition,marketOf,licences,modes,modeNames,continuity,storyboard,board,read,feedback,report,prepare,copy,css,mount,html,SIZE};
})(globalThis.RI);

