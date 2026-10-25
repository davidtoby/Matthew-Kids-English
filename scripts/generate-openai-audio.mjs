import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {loadOpenAIKey} from './openai-key.mjs';
import {createSpeech,getOpenAIVoice} from './openai-speech.mjs';
import {checkAudio} from './audio-files.mjs';
const root=new URL('../',import.meta.url);
const preview=process.argv.includes('--preview');
try{
 const args=process.argv.slice(2);const voiceIndex=args.indexOf('--voice');
 const name=voiceIndex<0?'coral':args[voiceIndex+1];
 if(voiceIndex>=0&&(!name||name.startsWith('--')))throw Error('--voice 后需要 coral 或 marin。');
 const preset=getOpenAIVoice(name);
 const key=await loadOpenAIKey();
 const scenes=JSON.parse(await readFile(new URL('content/scenes.json',root),'utf8'));
 const phrases=preview?[{id:'preview',en:'Hello, Matthew! Would you like to play? Your turn.'}]:scenes.flatMap(s=>s.phrases);
 const dir=new URL(`assets/audio/${preset.id}/`,root);await mkdir(dir,{recursive:true});
 console.log(preview?`生成一段 ${preset.label} 试听（会产生 API 用量）。`:`生成 ${phrases.length} 句 ${preset.label}（会产生 API 用量）；已存在的有效音频不重复请求。`);
 for(const phrase of phrases){
  const file=new URL(`${phrase.id}.wav`,dir);
  try{await checkAudio(file);console.log(`Cached ${phrase.id}`);continue;}catch{}
  const audio=await createSpeech({key,text:phrase.en,voice:preset.apiVoice});
  const temp=new URL(`${phrase.id}.tmp.wav`,dir);
  try{await writeFile(temp,audio);await rename(temp,file);}finally{await rm(temp,{force:true});}
  console.log(`Generated ${phrase.id}`);
 }
 console.log(preview?`试听文件：assets/audio/${preset.id}/preview.wav（可用 afplay 播放）。`:`全部生成完成。运行 npm start，在家长空间选择 ${preset.label}。之后播放无需联网或密钥。`);
}catch(e){console.error(e.message);process.exitCode=1;}
