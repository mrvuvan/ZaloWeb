const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zaloweb', {
  setProxy: config => ipcRenderer.invoke('set-proxy', config),
  testProxy: config => ipcRenderer.invoke('test-proxy', config),
  appVersion: () => ipcRenderer.invoke('app-version'),
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  onProxyAuth: cb => ipcRenderer.on('proxy-auth', (_e, info) => cb(info))
});
