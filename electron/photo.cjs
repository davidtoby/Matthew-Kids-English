const fs=require('node:fs/promises');
const path=require('node:path');
// Fixed local paths only; URLs and renderer-supplied filesystem paths are not accepted.
async function resolvePhoto({userData,projectRoot,isPackaged}){
 const dirs=[path.join(userData,'photo')];
 if(!isPackaged)dirs.push(path.join(projectRoot,'photo'));
 const names=['welcome.jpg','welcome.jpeg','welcome.png','Matthew and his mom.JPEG'];
 for(const dir of dirs){
  try{const info=await fs.lstat(dir);if(!info.isDirectory()||info.isSymbolicLink())continue;}catch(e){if(e.code==='ENOENT')continue;throw e;}
  for(const name of names){const file=path.join(dir,name);try{const info=await fs.lstat(file);if(info.isFile()&&!info.isSymbolicLink())return file;}catch(e){if(e.code!=='ENOENT')throw e;}}
 }
 return null;
}
module.exports={resolvePhoto};
