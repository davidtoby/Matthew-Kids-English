const {app,BrowserWindow,protocol,net,ipcMain,session}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {createStore}=require('./store.cjs');
const {resolvePhoto}=require('./photo.cjs');
protocol.registerSchemesAsPrivileged([{scheme:'matthew',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.whenReady().then(()=>{
 const root=path.resolve(__dirname,'../dist');
 protocol.handle('matthew',async request=>{
  const url=new URL(request.url); const name=decodeURIComponent(url.pathname);
  if(url.hostname!=='app')return new Response('Forbidden',{status:403});
  if(name==='/local-photo'){
   try{const photo=await resolvePhoto({userData:app.getPath('userData'),projectRoot:path.resolve(__dirname,'..'),isPackaged:app.isPackaged});
    if(!photo)return new Response('No local photo',{status:404});
    const response=await net.fetch(pathToFileURL(photo).toString());
    const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');
    return new Response(response.body,{status:response.status,headers});
   }catch{return new Response('Local photo unavailable',{status:404});}
  }
  const target=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(url.hostname!=='app' || !target.startsWith(root+path.sep))return new Response('Forbidden',{status:403});
  return net.fetch(pathToFileURL(target).toString());
 });
 const store=createStore(app.getPath('userData')); let win;
 function check(event){if(event.sender!==win?.webContents || event.senderFrame!==win.webContents.mainFrame || !event.senderFrame.url.startsWith('matthew://app/'))throw Error('Untrusted caller');}
 ipcMain.handle('learning:read',e=>{check(e);return store.read();});
 ipcMain.handle('learning:update',(e,op)=>{check(e);return store.update(op);});
 session.defaultSession.setPermissionRequestHandler((_w,_p,reply)=>reply(false));
 session.defaultSession.setPermissionCheckHandler(()=>false);
 function open(){win=new BrowserWindow({width:1180,height:840,minWidth:820,minHeight:650,backgroundColor:'#faf7f0',title:'Matthew Kids English',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',e=>e.preventDefault());
 win.loadURL('matthew://app/');}
 open();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)open();});
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
