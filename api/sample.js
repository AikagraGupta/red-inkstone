import { timingSafeEqual } from 'node:crypto';
import { request, readAnswer } from '../gemini.js';

const model='gemini-3.1-flash-lite';
let since=0, used=0;
export default async function sample(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  const fail=(status, code, message)=>res.status(status).json({code,message});
  if(req.method!=='POST' || !/^application\/json\b/i.test(req.headers['content-type']||''))
    return fail(405,'method','Use a JSON POST.');
  if(req.headers.origin && req.headers.origin !== 'https://'+req.headers.host)
    return fail(403,'origin','Use the studio on its own domain.');
  const key=process.env.GEMINI_API_KEY, pass=process.env.APP_PASSWORD;
  if (!pass || !key) return fail(503,'no_key','Live writing is unavailable. You can still run the saved demo.');
  const sent=Buffer.from(String(req.headers['x-app-password']||'')), expected=Buffer.from(pass);
  if (sent.length!==expected.length || !timingSafeEqual(sent,expected))
    return fail(401,'locked','Studio passcode required for live AI. You can still run the saved demo.');
  const d=req.body;
  if(!d || typeof d.input!=='string' || !d.input.trim() || Buffer.byteLength(d.input)>300000 ||
    (d.webSearch!==true && !['world','episode','edits'].includes(d.task)))
    return fail(400,'input','That writing request is missing or too large.');
  if(Date.now()-since>3600000){since=Date.now();used=0;}
  if(++used>90) return fail(429,'rate_limited','Studio busy. Try again later.');
  try {
    const opts={task:d.task,parts:d.parts,webSearch:d.webSearch===true};
    const result=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
      method:'POST',redirect:'error',headers:{'content-type':'application/json','x-goog-api-key':key},
      body:JSON.stringify(request(model,d.input,opts)),signal:AbortSignal.timeout(115000)
    });
    if(result.status===429) return fail(429,opts.webSearch?'search_limit':'rate_limited','Gemini is busy. Try again later.');
    if(!result.ok) return fail(502,'model','The writing service could not process this request.');
    return res.json(readAnswer(await result.json(),d.input,opts));
  } catch(err) {
    if(['bad_json','empty','truncated','blocked','thin'].includes(err.code))
      return fail(502,err.code,err.message);
    return fail(504,'timeout','The writing service could not be reached. Please retry.');
  }
}
