import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {loadOpenAIKey} from '../scripts/openai-key.mjs';
test('API key environment overrides file without reading it',async()=>{assert.equal(await loadOpenAIKey({env:{OPENAI_API_KEY:'test-env-placeholder'},file:'/nonexistent/env'}),'test-env-placeholder');});
test('loads ignored local key and gives safe missing/invalid errors',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'matthew-key-'));const file=path.join(dir,'.env.local');
 try{
  await assert.rejects(loadOpenAIKey({env:{},file}),/openai:setup/);
  await writeFile(file,'OPENAI_API_KEY=sk-test-placeholder-only\n');assert.equal(await loadOpenAIKey({env:{},file}),'sk-test-placeholder-only');
  await writeFile(file,'PRIVATE_SENSITIVE_CONTENT');await assert.rejects(loadOpenAIKey({env:{},file}),e=>!e.message.includes('PRIVATE_SENSITIVE_CONTENT'));
 }finally{await rm(dir,{recursive:true,force:true});}
});
