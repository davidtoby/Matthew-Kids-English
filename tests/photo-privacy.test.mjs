import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,mkdir,writeFile,rm,symlink,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
const {resolvePhoto}=createRequire(import.meta.url)('../electron/photo.cjs');
async function fixture(fn){const dir=await mkdtemp(path.join(tmpdir(),'matthew-photo-'));try{await fn({userData:path.join(dir,'user'),projectRoot:path.join(dir,'project')});}finally{await rm(dir,{recursive:true,force:true});}}
test('a fresh checkout does not require a personal photo',()=>fixture(async options=>{assert.equal(await resolvePhoto({...options,isPackaged:false}),null);}));
test('development photo is local; packaged apps never read project photos',()=>fixture(async options=>{const photo=path.join(options.projectRoot,'photo');await mkdir(photo,{recursive:true});await writeFile(path.join(photo,'welcome.jpg'),'test fixture');assert.equal(await resolvePhoto({...options,isPackaged:false}),path.join(photo,'welcome.jpg'));assert.equal(await resolvePhoto({...options,isPackaged:true}),null);}));
test('explicit local user photo takes precedence and is available to packaged app',()=>fixture(async options=>{for(const root of [options.projectRoot,options.userData]){await mkdir(path.join(root,'photo'),{recursive:true});await writeFile(path.join(root,'photo/welcome.png'),'fixture');}assert.equal(await resolvePhoto({...options,isPackaged:true}),path.join(options.userData,'photo/welcome.png'));assert.equal(await resolvePhoto({...options,isPackaged:false}),path.join(options.userData,'photo/welcome.png'));}));
test('symbolic links cannot expose other files',()=>fixture(async options=>{await mkdir(path.join(options.projectRoot,'photo'),{recursive:true});const target=path.join(options.projectRoot,'secret');await writeFile(target,'fixture');await symlink(target,path.join(options.projectRoot,'photo/welcome.jpg'));assert.equal(await resolvePhoto({...options,isPackaged:false}),null);}));
test('photo directories and legacy public copies are ignored, while package files exclude originals',async()=>{
 const ignore=await readFile('.gitignore','utf8');assert.match(ignore,/^photo\/$/m);assert.match(ignore,/^assets\/private\/$/m);assert.match(ignore,/^assets\/images\/matthew-welcome.jpg$/m);
 const pkg=JSON.parse(await readFile('package.json','utf8'));assert.ok(!pkg.build.files.some(pattern=>pattern.startsWith('photo/')));
 await assert.rejects(readFile('assets/images/matthew-welcome.jpg'),{code:'ENOENT'});
});
