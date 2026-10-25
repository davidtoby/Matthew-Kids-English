import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const readme=await readFile(new URL('README.md',root),'utf8');
const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'));
const scenes=JSON.parse(await readFile(new URL('content/scenes.json',root),'utf8'));
const voices=JSON.parse(await readFile(new URL('content/voices.json',root),'utf8'));
test('English and Chinese guides both explain setup, paid voice generation and contribution',()=>{
 const english=readme.indexOf('\n## English\n'),chinese=readme.indexOf('\n## 中文\n');assert.ok(english>=0&&chinese>english);
 for(const section of [readme.slice(english,chinese),readme.slice(chinese)]){
  for(const command of ['npm ci','npm run openai:setup','npm run openai:check','npm run audio:openai','npm run audio:marin','npm run audio:prepare','npm run verify','npm start','git pull --ff-only','git remote add upstream'])assert.ok(section.includes(command),`Missing guide command: ${command}`);
  assert.match(section,/\.env\.local/);assert.match(section,/0600/);assert.match(section,/VITE_/);assert.match(section,/https:\/\/platform.openai.com\/api-keys/);
 }
 assert.match(readme,/Contributions are welcome/);assert.match(readme,/欢迎大家一起来优化仓库/);
});
test('all documented npm run commands exist and product counts match configuration',()=>{
 for(const [,script] of readme.matchAll(/npm run ([a-z][\w:-]*)/g))assert.ok(Object.hasOwn(pkg.scripts,script),`Unknown documented script: ${script}`);
 const count=scenes.reduce((sum,s)=>sum+s.phrases.length,0);
 assert.ok(readme.includes(`${scenes.length} scenes and ${count} expressions`));assert.ok(readme.includes(`${scenes.length} 个场景、${count} 个表达`));assert.equal(voices.length,5);
});

test('public contribution guide distinguishes forks and pull requests from direct push access',()=>{
 assert.match(readme,/This is a \*\*public repository\*\*/);
 assert.match(readme,/这是一个\*\*公开仓库\*\*/);
 assert.match(readme,/Direct pushes.*authorized collaborators/);
 assert.match(readme,/原仓库仍仅允许获授权的协作者直接推送/);
 assert.doesNotMatch(readme,/currently \*\*private\*\*|仓库目前为\*\*私有仓库/);
});

test('both guides explain local-only photos and photo-free public history',()=>{
 for(const section of [readme.slice(readme.indexOf('\n## English\n'),readme.indexOf('\n## 中文\n')),readme.slice(readme.indexOf('\n## 中文\n'))]){assert.ok(section.includes('photo/welcome.jpg'));assert.ok(section.includes('userData'));assert.ok(section.includes('assets/'));}
});
