import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {Player} from '../src/audio.js';
import {inspectWav} from '../scripts/audio-files.mjs';
const require=createRequire(import.meta.url);
const {createStore}=require('../electron/store.cjs');
const voices=JSON.parse(await readFile(new URL('../content/voices.json',import.meta.url)));
const scenes=JSON.parse(await readFile(new URL('../content/scenes.json',import.meta.url)));
test('all nursery scenes reference unique expressions with bundled pictures and playable WAV files',async()=>{
 assert.equal(scenes.length,10);const ids=scenes.flatMap(s=>s.phrases.map(p=>p.id));assert.equal(new Set(ids).size,ids.length);
 for(const scene of scenes){assert.ok(scene.phrases.length>=2);for(const p of scene.phrases){assert.ok(p.en&&p.zh);assert.match(await readFile(`assets/images/${p.id}.svg`,'utf8'),/<svg/);for(const voice of voices){const wav=await readFile(`assets/audio/${voice.id}/${p.id}.wav`);assert.ok(inspectWav(wav).duration>=.15);}}}
});
test('store persists concurrent updates, rejects invalid values and resets',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'matthew-'));try{const store=createStore(dir);assert.equal((await store.read()).seen.length,0);
 await Promise.all(['hello','goodbye','come'].map(id=>store.update({type:'seen',id})));
 await store.update({type:'result',id:'hello',outcome:'correct'});
 const saved=await createStore(dir).read();assert.equal(saved.seen.length,3);assert.equal(saved.results.length,1);
 await assert.rejects(store.update({type:'volume',value:2}));await assert.rejects(store.update({type:'seen',id:'bad'}));
 await store.update({type:'clear'});assert.deepEqual((await store.read()).seen,[]);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('corrupt record is backed up and recovered',async()=>{const dir=await mkdtemp(path.join(tmpdir(),'matthew-'));try{await writeFile(path.join(dir,'learning.json'),'broken');const d=await createStore(dir).read();assert.equal(d.recovered,true);assert.ok((await readdir(dir)).some(n=>n.includes('.corrupt-')));}finally{await rm(dir,{recursive:true,force:true});}});
test('new playback stops old audio and stale play promises cannot mark an expression seen',async()=>{
 let resolveFirst;const made=[];const player=new Player(url=>{const a={volume:1,currentTime:5,paused:false,pause(){this.paused=true;},play:()=>url==='first'?new Promise(r=>resolveFirst=r):Promise.resolve()};made.push(a);return a;});
 const first=player.play('first',.5);assert.equal(await player.play('second',.8),true);resolveFirst();assert.equal(await first,false);assert.equal(made[0].paused,true);assert.equal(made[0].currentTime,0);player.stop();assert.equal(made[1].paused,true);
});
test('failed audio is surfaced to the caller',async()=>{const p=new Player(()=>({pause(){},play:()=>Promise.reject(Error('missing'))}));await assert.rejects(p.play('missing',1));});

test('female voice is default and selections persist; unknown voices are rejected',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'matthew-voice-'));
 try{
  const store=createStore(dir);assert.equal((await store.read()).voice,'shelley');
  await store.update({type:'voice',value:'flo'});
  assert.equal((await createStore(dir).read()).voice,'flo');
  await assert.rejects(store.update({type:'voice',value:'untrusted'}));
  await assert.rejects(store.update({type:'voice',value:42}));
  assert.equal((await store.read()).voice,'flo');
  await store.update({type:'clear'});assert.equal((await store.read()).voice,'shelley');
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('old records gain the default female voice without losing learning history',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'matthew-migrate-'));
 try{
  await writeFile(path.join(dir,'learning.json'),JSON.stringify({version:1,seen:['hello'],results:[{id:'hello',outcome:'correct'}],volume:.4}));
  const d=await createStore(dir).read();assert.equal(d.voice,'shelley');assert.deepEqual(d.seen,['hello']);assert.equal(d.results.length,1);assert.equal(d.volume,.4);assert.equal(d.recovered,false);
  assert.equal(JSON.parse(await readFile(path.join(dir,'learning.json'))).voice,'shelley');
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('Marin Sincere voice selection is accepted and persists across restart',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'matthew-marin-'));
 try{
  const store=createStore(dir);await store.update({type:'voice',value:'openai-marin'});assert.equal((await createStore(dir).read()).voice,'openai-marin');
  const marin=voices.find(v=>v.id==='openai-marin');assert.equal(marin.apiVoice,'marin');assert.equal(marin.vibe,'Sincere');assert.notEqual(marin.id,voices.find(v=>v.apiVoice==='coral').id);
 }finally{await rm(dir,{recursive:true,force:true});}
});
