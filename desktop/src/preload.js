const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zaloweb', {
  setProxy: config => ipcRenderer.invoke('set-proxy', config),
  appVersion: () => ipcRenderer.invoke('app-version'),
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  installUpdate: () => ipcRenderer.invoke('install-update')
});
