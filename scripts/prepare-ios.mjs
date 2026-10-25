import {cp,mkdir,rm,readFile,readdir} from 'node:fs/promises';
import {checkAudio} from './audio-files.mjs';
const root=new URL('../',import.meta.url);
const scenes=JSON.parse(await readFile(new URL('content/scenes.json',root),'utf8'));
const voices=JSON.parse(await readFile(new URL('content/voices.json',root),'utf8'));
for(const voice of voices)for(const phrase of scenes.flatMap(s=>s.phrases))await checkAudio(new URL(`dist/audio/${voice.id}/${phrase.id}.wav`,root));
async function audit(dir){for(const entry of await readdir(dir,{withFileTypes:true})){if(/^\.env|^photo$|^private$|matthew-welcome/i.test(entry.name))throw Error('Private asset must not be bundled: '+entry.name);if(entry.isSymbolicLink())throw Error('Symlink in mobile resources');if(entry.isDirectory())await audit(new URL(entry.name+'/',dir));}}
await audit(new URL('dist/',root));
const output=new URL('ios/Generated/',root);await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
await cp(new URL('dist/',root),new URL('Web/',output),{recursive:true});
await mkdir(new URL('Content/',output));
for(const name of ['scenes','voices'])await cp(new URL(`content/${name}.json`,root),new URL(`Content/${name}.json`,output));
console.log('Prepared offline iOS resources. No API key or personal photo is included.');
