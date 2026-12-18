const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const { checkForUpdate, downloadAndStage, applyUpdate } = require('./updater');
const { testProxy, cleanHost } = require('./proxy-test');

let mainWindow;
// UA Chrome desktop thuan: UA mac dinh cua Electron chua chu 'Electron' khien
// chat.zalo.me hien trang gioi thieu 'Tai Zalo PC' thay vi ma QR dang nhap.
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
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
  mainWindow.webContents.setUserAgent(CHROME_UA);
  // Popup cua webview (nut 'Dung ban web'...) mo ngay trong cung webview/phien proxy,
  // khong mo cua so Electron roi.
  mainWindow.webContents.on('did-attach-webview', (_e, guest) => {
    guest.setUserAgent(CHROME_UA);
    guest.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(url)) guest.loadURL(url);
      return { action: 'deny' };
    });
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
  ses.setUserAgent(CHROME_UA);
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
  return { version: u.version, available: u.available, hasAssets: u.channel==='repo' || !!(u.zip && u.sha) };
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
