import assert from 'node:assert/strict';
import test from 'node:test';
import { request, readAnswer } from './gemini.js';
import './core/print.js';
import './core/kb.js';
import './core/stage.js';
import './core/core.js';
import './core/sample.js';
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
    return episode();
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
