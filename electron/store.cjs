const fs = require('node:fs/promises');
const path = require('node:path');
const content = require('../content/scenes.json');
const ids = new Set(content.flatMap(s => s.phrases.map(p=>p.id)));
const voices = require('../content/voices.json');
const voiceIds = new Set(voices.map(v=>v.id));
const fresh = () => ({version:1,seen:[],results:[],volume:0.8,voice:voices[0].id});
function valid(d) { return d && d.version===1 && Array.isArray(d.seen) && d.seen.every(x=>ids.has(x)) && Array.isArray(d.results) && d.results.length<=500 && d.results.every(r=>r && ids.has(r.id) && ['correct','retry','skip'].includes(r.outcome)) && Number.isFinite(d.volume) && d.volume>=0 && d.volume<=1 && (d.voice===undefined || voiceIds.has(d.voice)); }
function createStore(dir) {
 let queue=Promise.resolve(); let recovered=false;
 const file=path.join(dir,'learning.json');
 async function load(){
  await fs.mkdir(dir,{recursive:true});
  try { const d=JSON.parse(await fs.readFile(file,'utf8')); if(!valid(d)) throw Error('Invalid data'); if(d.voice===undefined){d.voice=voices[0].id;await save(d);} return d; }
  catch(e){if(e.code!=='ENOENT'){await fs.copyFile(file,file+'.corrupt-'+Date.now()); recovered=true;} const d=fresh(); await save(d); return d;}
 }
 async function save(d){await fs.writeFile(file+'.tmp',JSON.stringify(d)); await fs.rename(file+'.tmp',file);}
 function run(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
 return {
 read:()=>run(async()=>({...await load(),recovered})),
 update:(op)=>run(async()=>{
  if(!op || typeof op!=='object')throw Error('Invalid operation');
  const d=await load();
  if(op.type==='seen' && ids.has(op.id)){d.seen=[...new Set([...d.seen,op.id])];}
  else if(op.type==='result' && ids.has(op.id) && ['correct','retry','skip'].includes(op.outcome)){d.results=[...d.results,{id:op.id,outcome:op.outcome}].slice(-500);}
  else if(op.type==='volume' && Number.isFinite(op.value) && op.value>=0 && op.value<=1){d.volume=op.value;}
  else if(op.type==='voice' && voiceIds.has(op.value)){d.voice=op.value;}
  else if(op.type==='clear'){await save(fresh());recovered=false;return fresh();}
  else throw Error('Invalid operation');
  await save(d); return {...d,recovered};
 })};
}
module.exports={createStore,valid,fresh};
