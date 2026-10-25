const { contextBridge, ipcRenderer }=require('electron');
contextBridge.exposeInMainWorld('learning',{read:()=>ipcRenderer.invoke('learning:read'),update:op=>ipcRenderer.invoke('learning:update',op)});
