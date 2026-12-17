const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zaloweb', {
  setProxy: config => ipcRenderer.invoke('set-proxy', config)
});
