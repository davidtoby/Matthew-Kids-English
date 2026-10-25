import {readFile} from 'node:fs/promises';
// Build-time scripts only. Never import this module into renderer or preload code.
export async function loadOpenAIKey({env=process.env,file=new URL('../.env.local',import.meta.url)}={}){
 if(env.OPENAI_API_KEY?.trim())return env.OPENAI_API_KEY.trim();
 let source;
 try{source=await readFile(file,'utf8');}catch(e){if(e.code==='ENOENT')throw Error('尚未配置密钥，请运行 npm run openai:setup。');throw Error('无法读取本机密钥文件，请检查文件权限。');}
 const match=source.match(/^OPENAI_API_KEY=(sk-[A-Za-z0-9_-]+)\s*$/m);
 if(!match)throw Error('本机配置无有效密钥，请运行 npm run openai:setup。');
 return match[1];
}
if(process.argv[1] && new URL(import.meta.url).pathname===process.argv[1]){
 try{await loadOpenAIKey();console.log('已找到本机 OpenAI API Key（不显示密钥，未进行网络验证）。');}
 catch(e){console.error(e.message);process.exitCode=1;}
}
