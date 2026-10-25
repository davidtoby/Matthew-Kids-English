import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectWav,pcmToWav} from '../scripts/audio-files.mjs';
function wav(frames,amplitude=1000){const b=Buffer.alloc(44+frames*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(frames*2,40);for(let i=44;i<b.length;i+=2)b.writeInt16LE(amplitude,i);return b;}
test('rejects header-only and padded empty audio (original no-sound regression)',()=>{assert.throws(()=>inspectWav(wav(0)),/no playable/);const padded=Buffer.concat([wav(0),Buffer.alloc(4096)]);assert.throws(()=>inspectWav(padded),/no playable/);});
test('rejects silent, truncated and too short audio',()=>{assert.throws(()=>inspectWav(wav(10000,0)),/silent/);assert.throws(()=>inspectWav(wav(10000).subarray(0,100)),/Truncated/);assert.throws(()=>inspectWav(wav(10)),/short/);});
test('accepts non-empty audible PCM',()=>{const result=inspectWav(wav(22050));assert.equal(result.duration,1);assert.equal(result.peak,1000);});

test('wraps raw PCM with accurate WAV sizes and preserves every sample',()=>{
 const pcm=wav(24000).subarray(44);const output=pcmToWav(pcm);
 assert.equal(output.readUInt32LE(4),output.length-8);assert.equal(output.readUInt32LE(40),pcm.length);
 assert.equal(output.readUInt32LE(24),24000);assert.equal(output.readUInt16LE(22),1);
 assert.deepEqual(output.subarray(44),pcm);assert.equal(inspectWav(output).duration,1);
});
test('rejects empty, incomplete and silent raw PCM instead of producing invalid audio',()=>{
 assert.throws(()=>pcmToWav(Buffer.alloc(0)),/Invalid PCM/);
 assert.throws(()=>pcmToWav(Buffer.alloc(3)),/incomplete/);
 assert.throws(()=>pcmToWav(Buffer.alloc(48000)),/silent/);
});
test('unknown-length streaming WAV reproduces original error; raw PCM avoids its header',()=>{
 const streaming=wav(24000);streaming.writeUInt32LE(0xffffffff,4);streaming.writeUInt32LE(0xffffffff,40);
 assert.throws(()=>inspectWav(streaming),/Truncated WAV chunk/);
 const normalized=pcmToWav(streaming.subarray(44));assert.equal(inspectWav(normalized).duration,1);
});
