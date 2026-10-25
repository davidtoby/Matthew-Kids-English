import {readFile,mkdir,rename,rm,copyFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {checkAudio} from './audio-files.mjs';
const root=new URL('../',import.meta.url);
const scenes=JSON.parse(await readFile(new URL('content/scenes.json',root),'utf8'));
const voices=JSON.parse(await readFile(new URL('content/voices.json',root),'utf8'));
let currentVoice;
try{
 for(const voice of voices){
  currentVoice=voice;
  await mkdir(new URL(`assets/audio/${voice.id}/`,root),{recursive:true});
  for(const p of scenes.flatMap(s=>s.phrases)){
   const file=new URL(`assets/audio/${voice.id}/${p.id}.wav`,root);
   try{await checkAudio(file);continue;}catch{}
   // Reuse valid old Daniel files; never relabel a male recording as a female voice.
   if(voice.id==='daniel'){
    try{const old=new URL(`assets/audio/${p.id}.wav`,root);await checkAudio(old);await copyFile(old,file);continue;}catch{}
   }
   if(voice.provider==='openai')throw Error(`缺少 ${voice.label} 音频，请运行 npm run ${voice.apiVoice==='marin'?'audio:marin':'audio:openai'}（会产生 API 用量）。启动过程不会自动调用付费接口。`);
   if(process.platform!=='darwin')throw Error('Generate speech on macOS first.');
   const temp=new URL(`assets/audio/${voice.id}/${p.id}.tmp.wav`,root);
   try{
    execFileSync('/usr/bin/say',['-v',voice.systemName,'-r',String(voice.rate),'--data-format=LEI16@22050','-o',fileURLToPath(temp),p.en],{stdio:'inherit'});
    await checkAudio(temp);
    await rename(temp,file);
    console.log(`Generated ${voice.id}/${p.id}.wav`);
   }finally{await rm(temp,{force:true});}
  }
 }
 console.log(`All ${voices.length} voices contain valid, non-silent audio for every expression.`);
}catch(e){console.error(`\n语音准备失败（${currentVoice?.label}）：${e.message}\n${currentVoice?.provider==='openai'?'请在本机 Terminal 中运行上面提示的生成命令。':'请检查 macOS 相应英式系统声音是否已安装，再运行 npm run audio:prepare。'}不会继续启动缺少语音的版本。`);process.exitCode=1;}
