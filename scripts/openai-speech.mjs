import {pcmToWav} from './audio-files.mjs';
import {readFileSync} from 'node:fs';
const voicePresets=JSON.parse(readFileSync(new URL('../content/voices.json',import.meta.url),'utf8')).filter(v=>v.provider==='openai');
export const speechInstructions='Speak as a warm, patient female British nursery teacher talking gently to a three-year-old child. Use clear standard British English, natural conversational intonation and a slightly slower pace. Sound reassuring and friendly, never robotic, exaggerated or theatrical. Say only the provided text, with no introduction or extra words.';
export function getOpenAIVoice(name='coral'){
 const preset=voicePresets.find(v=>v.apiVoice===name);
 if(!preset)throw Error('不支持的 OpenAI 声音，请选择 coral 或 marin。');
 return {...preset,instructions:speechInstructions+(preset.vibe==='Sincere'?' Vibe: Sincere. Speak with genuine warmth, honesty and gentle encouragement, as if you truly care about the child. Keep the delivery grounded, conversational and clear, with natural pauses. Avoid breathy whispering, singsong delivery, exaggerated enthusiasm or a sales-like tone.':'')};
}
export async function createSpeech({key,text,voice='coral',fetchImpl=fetch}){
 const preset=getOpenAIVoice(voice);
 let response;
 try{response=await fetchImpl('https://api.openai.com/v1/audio/speech',{
  method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
  body:JSON.stringify({model:'gpt-4o-mini-tts',voice:preset.apiVoice,input:text,instructions:preset.instructions,response_format:'pcm'}),signal:AbortSignal.timeout(60000)
 });}catch{throw Error('无法连接 OpenAI，请检查本机网络后重试。');}
 if(!response.ok){
  // Never print response bodies or request options, which may contain private data.
  const hint={401:'密钥无效或已撤销，请重新配置。',403:'项目没有此语音接口权限。',429:'额度不足或请求过快，请检查 API 余额后稍后重试。'}[response.status]??'请求未成功，请稍后重试并检查模型可用性。';
  throw Error(`OpenAI HTTP ${response.status}：${hint}`);
 }
 const pcm=Buffer.from(await response.arrayBuffer());return pcmToWav(pcm);
}
