import {readFile} from 'node:fs/promises';
// WAV files can contain large padding chunks: total file size is not audio duration.
export function inspectWav(buffer){
 if(buffer.length<12 || buffer.toString('ascii',0,4)!=='RIFF' || buffer.toString('ascii',8,12)!=='WAVE')throw Error('Not a WAV file');
 let format,pcm;
 for(let offset=12;offset+8<=buffer.length;){
  const type=buffer.toString('ascii',offset,offset+4),size=buffer.readUInt32LE(offset+4),start=offset+8;
  if(start+size>buffer.length)throw Error('Truncated WAV chunk');
  if(type==='fmt ' && size>=16)format={encoding:buffer.readUInt16LE(start),channels:buffer.readUInt16LE(start+2),rate:buffer.readUInt32LE(start+4),bits:buffer.readUInt16LE(start+14)};
  if(type==='data')pcm=buffer.subarray(start,start+size);
  offset=start+size+(size%2);
 }
 if(!format || format.encoding!==1 || format.bits!==16 || !format.channels || !format.rate || !pcm?.length)throw Error('WAV contains no playable PCM audio');
 const duration=pcm.length/(format.rate*format.channels*2);
 let peak=0;for(let i=0;i+1<pcm.length;i+=2)peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
 if(duration<.15 || peak<100)throw Error('WAV is too short or silent');
 return {duration,peak};
}
export async function checkAudio(file){return inspectWav(await readFile(file));}

// Speech API PCM is mono, 24 kHz, signed 16-bit little-endian.
// Write actual sizes after downloading instead of trusting streaming WAV headers.
export function pcmToWav(pcm){
 if(!Buffer.isBuffer(pcm) || pcm.length===0 || pcm.length%2!==0)throw Error('Invalid PCM audio: missing or incomplete samples');
 if(pcm.length>0xffffffff-36)throw Error('PCM audio is too large');
 const header=Buffer.alloc(44);
 header.write('RIFF',0);header.writeUInt32LE(36+pcm.length,4);header.write('WAVE',8);
 header.write('fmt ',12);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);
 header.writeUInt16LE(1,22);header.writeUInt32LE(24000,24);header.writeUInt32LE(48000,28);
 header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
 const wav=Buffer.concat([header,pcm]);inspectWav(wav);return wav;
}
