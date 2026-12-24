import assert from 'node:assert/strict';
import test from 'node:test';
import { request, readAnswer } from './gemini.js';
import './core/print.js';
import './core/kb.js';
import './core/hant.js';
import './core/stage.js';
import './core/core.js';
import './core/sample.js';
import './core/geminisample.js';
import './core/replay.js';
import './agent.js';

const { agent, sample, allLines, timeline } = globalThis.RI;
const brief = {pack:'taihang',genre:'video',audience:'teen',market:'hk'};
const tri = {zh:'小雨',en:'Drizzle',pt:'Chuva'};
const world = () => ({
  title:tri, logline:tri, spirit:tri, rules:['Stay in the village'], originals:[],
  characters:[{id:'ah-kin',en:'Ah Kin',zh:'阿健',look:{}}],
  outline:[{title:tri,beats:'The storm arrives.'}]
});
const line = () => ({...tri,who:'ahkin',t:'d',p:'i',cite:[]});
function episode() {
  return {title:tri, scenes:[{lines:[line(),line()], place:tri, time:tri,
    shots:[1,2].map(n=>({stage:{items:[{c:'ah-kin',x:700,y:850}]},lines:[n]}))}]};
}
const ui = {step(){}};
const fake = (json) => ({json,limits:async()=>({webSearch:true})});

test('Gemini uses separate contracts and accepts only final non-thinking output',()=>{
  const model='gemini-3.1-flash-lite';
  const schema = task=>request(model,'input',{task,parts:3}).generationConfig.responseJsonSchema;
  assert.equal(schema('world').properties.outline.minItems,3);
  assert.ok(schema('episode').properties.scenes);
  assert.ok(schema('edits').properties.changes);
  assert.ok(!request('gemini-3.8-flash','x').generationConfig.thinkingConfig);
  const ok=readAnswer({candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'ignored'},{text:'{"ok":true}'}]}}]});
  assert.equal(ok.text,'{"ok":true}');
  for (const [reason,code] of [['SAFETY','blocked'],['MAX_TOKENS','truncated'],['STOP','bad_json']])
    assert.throws(()=>readAnswer({candidates:[{finishReason:reason,content:{parts:[{text:'{'}]}}]}),{code});
});
test('custom research accepts only source-linked Google Search segments',()=>{
  const meta={groundingChunks:[{web:{uri:'https://example.org',title:'Museum'}}],
    groundingSupports:[{segment:{text:'A festival in 1900.'},groundingChunkIndices:[0]},{segment:{text:'Unsupported'},groundingChunkIndices:[1]}]};
  const result=readAnswer({candidates:[{finishReason:'STOP',groundingMetadata:meta}]},'festival',{webSearch:true});
  const data=JSON.parse(result.text);
  assert.equal(Object.keys(data.facts).length,1);
  assert.deepEqual(data.facts.web0.nums,['1900']);
  assert.throws(()=>readAnswer({candidates:[{finishReason:'STOP'}]},'x',{webSearch:true}),{code:'thin'});
});
test('draft recovers from missing scene data, preserves cast and covers each subtitle once',async()=>{
  let n=0;
  const p=await agent.run(fake(async (_,{task})=>task==='world'?world():++n===1?{}:episode()),brief,ui);
  assert.equal(n,2);
  assert.equal(p.characters[0].id,'ahkin');
  assert.deepEqual(timeline(p).flatMap(t=>t.shot.lines),[0,1]);
  assert.equal(timeline(p)[0].shot.stage.items[0].c,'ahkin');
});
test('manual notes bypass search and cannot be marked attested',async()=>{
  const ep=episode();
  Object.assign(ep.scenes[0].lines[0],{p:'a',cite:['note0']});
  const p=await agent.run(fake(async (_,{task,webSearch})=>{
    assert.ok(!webSearch);
    return task==='world'?world():ep;
  }),{...brief,pack:'own',own:'A village',notes:'A village tradition.'},ui);
  assert.equal(p.packData.kind,'unclear');
  assert.equal(allLines(p)[0].l.p,'d');
});
test('a blocked request or quota error stops without a second charge',async()=>{
  for (const code of ['blocked','rate_limited','bad_key','timeout','search_limit']){
    let n=0;
    await assert.rejects(agent.run(fake(async()=>{if(!n++)return world();throw {code};}),brief,ui),{code});
    assert.equal(n,2);
  }
});
test('a revision keeps untouched scenes, respects episode boundaries and applies no partial edits',async()=>{
  const l=allLines(sample)[0].l;
  const invoke=changes=>agent.revise(fake(async()=>({reply:'Done',changes})),sample,1,'test');
  const change={id:'1.1.1',line:{...l,en:'The rain falls.'}};
  const before=JSON.stringify(sample);
  const out=await invoke([change]);
  assert.deepEqual(out.changed,['1.1.1']);
  assert.equal(allLines(out.project)[0].l.en,change.line.en);
  assert.deepEqual(out.project.episodes[1],sample.episodes[1]);
  await assert.rejects(invoke([change,{...change,id:'2.1.1'}]),{code:'invalid_story'});
  await assert.rejects(invoke([{...change,line:{en:'Missing translations'}}]),{code:'invalid_story'});
  assert.equal(JSON.stringify(sample),before);
});


test('resume keeps the world and completed episodes without repeating paid calls',async()=>{
  const progress={}, calls=[];
  const input={...brief,genre:'drama'};
  let interrupted=false;
  const api=fake(async (_,opts)=>{
    calls.push(opts.task);
    if (opts.task==='world') return {...world(),outline:Array(3).fill(world().outline[0])};
    if(calls.length===3 && !interrupted){interrupted=true;throw {code:'timeout'};}
    const e=episode(); Object.assign(e.scenes[0].lines[1],{t:'a',who:'',p:'a',cite:['grass']}); return e;
  });
  await assert.rejects(agent.run(api,input,ui,undefined,progress),{code:'timeout'});
  const p=await agent.run(api,input,ui,undefined,progress);
  assert.equal(p.episodes.length,3);
  assert.deepEqual(calls,['world','episode','episode','episode','episode']);
});

test('five comic panels survive, with the dragon behind the cast',async()=>{
  const ep=episode();
  const s=ep.scenes[0];
  s.shots=Array.from({length:5},(_,i)=>({stage:{items:[{c:'ahkin'},{p:'dragon'}]},lines:[i]}));
  s.lines=Array.from({length:5},line);
  const out=await agent.run(fake(async (_,opts)=>opts.task==='world'?world():ep),brief,ui);
  assert.equal(timeline(out).length,5);
  assert.equal(timeline(out)[0].shot.stage.items[0].p,'dragon');
});

test('the schema asks for a speaker on every line',()=>{
  const l=request('gemini-3.1-flash-lite','x',{task:'episode'}).generationConfig.responseJsonSchema.properties.scenes.items.properties.lines.items;
  assert.ok(l.required.includes('who'));
});
test('speech without speakers or sources is sent back once, and a named speaker is kept',async()=>{
  const prompts=[]; let n=0;
  const mute=()=>{ const e=episode(); e.scenes[0].lines=[0,1,2].map(()=>({...tri,en:'Is he still ill?',who:'',t:'a',p:'i',cite:[]})); return e; };
  const good=()=>{ const e=episode(); e.scenes[0].lines=[{...tri,en:'Is he still ill?',who:'ahkin',t:'a',p:'i',cite:[]},{...tri,en:'Pearl grass is bound to the rope.',who:'',t:'a',p:'a',cite:['grass']}]; return e; };
  const out=await agent.run(fake(async(q,o)=>{ if(o.task==='world')return world(); if(o.task==='episode'){prompts.push(q);return n++?good():mute();} return {reply:'',changes:[]}; }),brief,ui);
  assert.equal(prompts.length,2);
  assert.match(prompts[1],/no speaker/);
  const first=allLines(out)[0].l;
  assert.equal(first.t,'d'); assert.equal(first.who,'ahkin');
  assert.equal(allLines(out)[1].l.p,'a');
});
test('a false claim in the summary is sent back once',async()=>{
  let n=0; const seen=[];
  await agent.run(fake(async(q,o)=>{ if(o.task==='world'){seen.push(q);return n++?world():{...world(),logline:{...tri,en:'A thousand-year ritual.'}};} if(o.task==='episode')return episode(); return {reply:'',changes:[]}; }),brief,ui);
  assert.equal(seen.length,2); assert.match(seen[1],/1880/);
});

test('the full run works without a key, and says what it did',async()=>{
  const { replay, geminiSample } = globalThis.RI, log=[], steps=new Set();
  const out=await agent.run(replay.model(()=>.01),replay.brief,{step:i=>steps.add(i),peek(){},log:e=>{const x={state:'on',...e};log.push(x);return d=>Object.assign(x,d);}});
  assert.deepEqual([...steps],['look','world','write','check','repair','draw','review','pack']);
  assert.equal(log.filter(e=>e.state==='on').length,0);
  assert.equal(log.filter(e=>e.state==='back').length,3);
  assert.equal(log.filter(e=>e.who==='ai').length,8);
  assert.deepEqual(new Set(log.map(e=>e.tool).filter(Boolean)).size,8);
  assert.deepEqual(allLines(out).map(x=>x.l.en),allLines(geminiSample).map(x=>x.l.en));
});
test('the shared audit finds a planted mistake',()=>{
  const p=structuredClone(sample); p.episodes[0].scenes[0].lines[0].en='A 67-foot dragon arrives.'; const log=[];
  const a=agent.audit(p,{log:e=>{const x={...e};log.push(x);return d=>Object.assign(x,d);}});
  assert.ok(a.lines.length); assert.equal(log.length,5); assert.equal(agent.audit(sample,{}).lines.length,0);
});

test('a change can redraw the pictures, and keeps to what it may touch',async()=>{
  const {rights,...RI}=globalThis.RI, ask={reply:'Done.',changes:[],scenes:[{id:'3.2',time:'storm'},{id:'1.1',time:'day'},{id:'3.1',time:'<b>'}],cast:[{id:'cho',cloth:'#ffd42e'},{id:'hoi',cloth:'red'}],acting:[{shot:'3.3B',who:'hoi',mood:'joy',pose:'dance'}]};
  const r=await agent.revise(fake(async()=>ask),structuredClone(sample),3,'Storm, yellow coat',undefined), q=r.project, T=RI.timeline(q);
  assert.equal(r.drawn.length,3); assert.equal(r.changed.length,0);
  assert.ok(T.filter(x=>x.id.startsWith('3.2')).every(x=>x.shot.stage.time==='storm'&&x.shot.stage.items.some(i=>i.p==='rain')));
  assert.equal(T.find(x=>x.id==='1.1A').shot.stage.time,'storm'); assert.equal(q.characters[0].look.cloth,'#ffd42e'); assert.notEqual(q.characters[1].look.cloth,'red');
  assert.equal(T.find(x=>x.id==='3.3B').shot.stage.items.find(i=>i.c==='hoi').mood,'joy');
  assert.equal(agent.audit(q,{}).lines.length,0);
});
test('a chosen character is asked for again if missing, and keeps its own look',async()=>{
  const me={id:'my1',en:'Bo',zh:'阿寶',age:9,role:'Kite maker, 9',want:'To see the sea',look:{style:'twinbuns',wear:'tunic',cloth:'#ffd42e',hat:'tiger',over:'cape',tall:1.1}}, seen=[]; let n=0;
  const out=await agent.run(fake(async(q,o)=>{ if(o.task==='world'){seen.push(q);const w=world();if(n++)w.characters.push({id:'my1',en:'Wrong',zh:'錯',role:'Kite maker',look:{style:'plain',cloth:'#000000'}});return w;}
    if(o.task==='episode') {
      assert.match(q, /Required in this part: show my1/);
      const e=episode();
      e.scenes[0].shots[0].stage.items.push({c:'my1',x:1000,y:850});
      return e;
    }
    return {reply:'',changes:[]};
  }),{...brief,cast:[me]},ui);
  assert.equal(seen.length,2); assert.match(seen[0],/THE WRITER’S OWN CHARACTERS/); assert.match(seen[1],/missing: my1 \(Bo\)/);
  const c=out.characters.find(x=>x.id==='my1'); assert.equal(c.en,'Bo'); assert.equal(c.look.hat,'tiger'); assert.equal(c.look.cloth,'#ffd42e'); assert.equal(c.look.tall,1.1);
  assert.equal(c.role,me.role);
  assert.ok(timeline(out).some(x=>x.shot.stage.items.some(i=>i.c===c.id)));
});
test('looks are cleaned, and every option draws',()=>{
  const S=globalThis.RI.stage, l=S.cleanLook({style:'<x>',hat:'tiger',specs:'laser',cloth:'red;',trim:'#ffffff',tall:9,evil:'"><script>'});
  assert.deepEqual(l,{style:'plain',wear:'tunic',hat:'tiger',trim:'#ffffff',tall:1.2});
  for(const [k,v] of Object.entries({style:S.STYLES,wear:S.WEAR,...S.LOOK})) for(const x of v) for(const pose of ['stand','sit']) assert.doesNotMatch(S.portrait({age:30,look:{[k]:x}},{pose}),/NaN|undefined/);
});

test('a selected speaker needs an on-screen appearance even after retry or resume',async()=>{
  const me={id:'my1',en:'Bo',zh:'阿寶',age:9,role:'Guide',look:{style:'plain'}};
  const w=world(); w.characters.push(me);
  const empty=()=>{
    const e=episode(), s=e.scenes[0];
    s.lines[0].who=me.id;
    Object.assign(s.lines[1],{p:'a',cite:['storm']});
    // Item nine would disappear during normalization.
    s.shots[0].stage.items=[...Array.from({length:8},()=>({p:'rain'})),{c:me.id}];
    return e;
  };
  const progress={world:w,episodes:[empty()]}, calls=[];
  const api=fake(async(q,o)=>{assert.equal(o.task,'episode'); calls.push(q);return empty();});
  await assert.rejects(agent.run(api,{...brief,cast:[me]},ui,undefined,progress),/Missing on screen: my1/);
  assert.equal(calls.length,2);
  assert.match(calls[1],/Missing on screen: my1/);
  assert.equal(progress.episodes.length,0);
});
test('a scene selection bounds text, weather and acting while looks stay global',async()=>{
  const p=structuredClone(sample), original=structuredClone(p), calls=[];
  const api=fake(async q=>{
    calls.push(q);
    return {reply:'Done',changes:[],scenes:[{id:calls.length===1?'3.1':'3.2',time:'storm'}],
      cast:[{id:'cho',cloth:'#ffcc00',hair:'#663311'}]};
  });
  const out=await agent.revise(api,p,3,'Storm and a yellow coat',undefined,'3.2');
  assert.equal(calls.length,2);
  assert.match(calls[0],/EDIT ONLY SCENE 3\.2/);
  assert.deepEqual(p,original);
  assert.deepEqual(out.project.episodes[2].scenes[0],p.episodes[2].scenes[0]);
  assert.ok(out.project.episodes[2].scenes[1].shots.every(h=>h.stage.time==='storm'));
  assert.equal(out.project.characters[0].look.hair,'#663311');
  for(const bad of [{acting:[{shot:'3.1B',who:'cho',mood:'joy'}]},
                    {changes:[{id:'3.3.1',line:line()}]}]) {
    await assert.rejects(agent.revise(fake(async()=>({changes:[],...bad})),p,3,'Edit',undefined,'3.2'),{code:'invalid_story'});
  }
  await assert.rejects(agent.revise(api,p,3,'Edit',undefined,'2.1'),{code:'invalid_story'});
  assert.deepEqual(p,original);
});
test('modern scenes can change time and unknown hours cannot reach the renderer',async()=>{
  const draw=time=>agent.revise(fake(async()=>({changes:[],scenes:[{id:'3.4',time}]})),sample,3,'Sunrise',undefined,'3.4');
  const out=await draw('dawn');
  assert.ok(out.project.episodes[2].scenes[3].shots.every(h=>h.stage.time==='dawn'));
  assert.equal((await draw('constructor')).drawn.length,0);
});
