const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');

let mainWindow;
const proxyCredentials = new Map();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('set-proxy', async (_event, config) => {
  const partition = `persist:zaloweb-${config.proxyId}-${config.accountId}`;
  const ses = session.fromPartition(partition);
  const scheme = config.protocol === 'SOCKS5' ? 'socks5' : 'http';
  await ses.setProxy({ proxyRules: `${scheme}://${config.host}:${config.port}` });
  proxyCredentials.set(partition, { username: config.username || '', password: config.password || '' });
  return { partition };
});

app.on('login', (event, _webContents, _details, authInfo, callback) => {
  if (!authInfo.isProxy) return;
  event.preventDefault();
  const values = [...proxyCredentials.values()];
  const credential = values[values.length - 1] || { username: '', password: '' };
  callback(credential.username, credential.password);
});
