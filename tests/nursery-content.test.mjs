import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildRound} from '../src/round.js';
const scenes=JSON.parse(await readFile(new URL('../content/scenes.json',import.meta.url)));
const phraseMap=new Map(scenes.flatMap(s=>s.phrases.map(p=>[p.id,p])));
test('matches Matthew’s day in order, with toilet support outside the timetable',()=>{
 assert.deepEqual(scenes.filter(s=>s.kind==='daily').map(s=>s.id),['arrival','warmup','garden','play','snack','tidy','story','lunch','home']);
 const care=scenes.find(s=>s.id==='care');assert.equal(care.kind,'support');assert.equal(phraseMap.get('wee').en,'I need a wee, please.');assert.equal(phraseMap.get('poo').en,'I need a poo, please.');assert.match(care.tip,/不用等/);
 for(const id of ['morning','hi','please','thanks','sorry','join','help'])assert.ok(phraseMap.has(id));
 const snack=scenes.find(s=>s.id==='snack');assert.match(snack.tip,/不是让孩子喝咖啡/);assert.equal(snack.title,'Fruit & coffee time');assert.equal(snack.titleEmphasis,'coffee time');
});
test('all expressions have picture assets and old IDs remain compatible',async()=>{
 const phrases=scenes.flatMap(s=>s.phrases);assert.equal(new Set(phrases.map(p=>p.id)).size,43);
 for(const p of phrases){assert.ok(p.en&&p.zh);assert.match(await readFile(`assets/images/${p.id}.svg`,'utf8'),/<svg/);}
 for(const id of ['hello','goodbye','come','sit','join','mine','yours','help','tidy','snack','water','more','done','thanks','toilet','wash'])assert.ok(phraseMap.has(id));
});
test('rounds contain 3–5 questions and all content can be sampled, including sixth items',()=>{
 const input=['a','b','c','d','e','f'];assert.deepEqual(buildRound(input,()=>.999),input.slice(0,5));assert.ok(buildRound(input,()=>0).includes('f'));assert.deepEqual(input,['a','b','c','d','e','f']);
 for(const scene of scenes){const round=buildRound(scene.phrases);assert.ok(round.length>=3&&round.length<=5);assert.ok(round.every(p=>scene.phrases.some(candidate=>p.id===candidate.id)));}
 assert.throws(()=>buildRound(['a']));assert.equal(buildRound(['a','b']).length,3);
});
