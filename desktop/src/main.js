const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const { checkForUpdate, downloadAndStage, applyUpdate } = require('./updater');
const { testProxy, cleanHost } = require('./proxy-test');

let mainWindow;
const proxyCredentials = new Map();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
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
  const host = cleanHost(config.host);
  const port = Number(config.port);
  if (!host || !(port >= 1 && port <= 65535)) throw new Error('Host/port proxy chua hop le');
  // Dang rule theo tung scheme la dang Electron/Chromium khuyen dung;
  // dang scheme://host:port cu co the bi hieu sai voi mot so proxy xac thuc.
  const proxyRules = config.protocol === 'SOCKS5'
    ? `socks5://${host}:${port}`
    : `http=${host}:${port};https=${host}:${port}`;
  await ses.setProxy({ proxyRules, proxyBypassRules: '<-loopback>' });
  try { await ses.closeAllConnections(); } catch (e) {}
  proxyCredentials.set(partition, {
    username: config.username || '', password: config.password || '',
    host, port, protocol: config.protocol === 'SOCKS5' ? 'SOCKS5' : 'HTTP'
  });
  return { partition, proxyRules };
});

ipcMain.handle('test-proxy', async (_event, config) => testProxy(config));

app.on('login', (event, _webContents, _details, authInfo, callback) => {
  if (!authInfo.isProxy) return;
  event.preventDefault();
  const values = [...proxyCredentials.values()];
  const credential = values.find(c => c.host === authInfo.host && Number(c.port) === Number(authInfo.port))
    || values[values.length - 1] || { username: '', password: '' };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('proxy-auth', { host: authInfo.host, port: authInfo.port, hasUsername: !!credential.username, hasPassword: !!credential.password });
  }
  callback(credential.username, credential.password);
});

ipcMain.handle('app-version', () => app.getVersion());
ipcMain.handle('check-update', async () => {
  const u = await checkForUpdate(app.getVersion());
  return { version: u.version, available: u.available, hasAssets: !!(u.zip && u.sha) };
});
ipcMain.handle('install-update', async () => {
  if (!app.isPackaged) throw new Error('Ban chay thu chua cai dat, khong tu cap nhat');
  const u = await checkForUpdate(app.getVersion());
  if (!u.available) return { updated: false, version: u.version };
  const staged = await downloadAndStage(u, app.getPath('userData'));
  applyUpdate(staged, path.dirname(process.execPath));
  setTimeout(() => app.quit(), 500);
  return { updated: true, version: u.version };
});
