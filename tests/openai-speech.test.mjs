import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectWav} from '../scripts/audio-files.mjs';
import {createSpeech} from '../scripts/openai-speech.mjs';
function wave(){const b=Buffer.alloc(44+22050*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);for(let i=44;i<b.length;i+=2)b.writeInt16LE(1000,i);return b;}
test('requests Coral female speech with British teacher direction and validates audio',async()=>{
 const wav=wave();const result=await createSpeech({key:'test-placeholder',text:'Hello.',fetchImpl:async(url,options)=>{
  assert.equal(url,'https://api.openai.com/v1/audio/speech');assert.equal(options.headers.Authorization,'Bearer test-placeholder');
  const body=JSON.parse(options.body);assert.equal(body.input,'Hello.');assert.equal(body.voice,'coral');assert.equal(body.response_format,'pcm');assert.match(body.instructions,/female British nursery teacher/);
  return new Response(wav.subarray(44),{status:200});
 }});assert.equal(result.readUInt32LE(4),result.length-8);assert.equal(result.readUInt32LE(24),24000);assert.equal(result.readUInt32LE(40),result.length-44);assert.deepEqual(result.subarray(44),wav.subarray(44));assert.ok(inspectWav(result).duration>.9);
});
test('does not expose API responses or key through HTTP or connection errors',async()=>{
 for(const status of [401,403,429,500])await assert.rejects(createSpeech({key:'test-private-key',text:'Hi',fetchImpl:async()=>new Response('test-private-key',{status})}),e=>e.message.includes(String(status))&&!e.message.includes('test-private-key'));
 await assert.rejects(createSpeech({key:'test-private-key',text:'Hi',fetchImpl:async()=>{throw Error('test-private-key');}}),e=>!e.message.includes('test-private-key'));
});
test('rejects successful responses containing corrupt or empty audio',async()=>{
 await assert.rejects(createSpeech({key:'test-placeholder',text:'Hi',fetchImpl:async()=>new Response(Buffer.alloc(100))}),/short|silent/);
});

test('Marin uses Sincere instructions and does not inherit Coral audio identity',async()=>{
 const result=await createSpeech({key:'test-placeholder',text:'I need a wee, please.',voice:'marin',fetchImpl:async(_url,options)=>{
  const body=JSON.parse(options.body);assert.equal(body.voice,'marin');assert.match(body.instructions,/Vibe: Sincere/);assert.match(body.instructions,/female British nursery teacher/);assert.match(body.instructions,/natural pauses/);assert.equal(body.input,'I need a wee, please.');return new Response(wave().subarray(44));
 }});assert.ok(inspectWav(result).duration>.9);
});
test('unsupported ChatGPT voice names fail before any billable request',async()=>{
 let calls=0;await assert.rejects(createSpeech({key:'test-placeholder',text:'Hi',voice:'maple',fetchImpl:async()=>{calls++;return new Response();}}),/不支持/);assert.equal(calls,0);
});
