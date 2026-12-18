const { app, BrowserWindow, ipcMain, session, safeStorage, Menu } = require('electron');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const { checkForUpdate, downloadAndStage, applyUpdate } = require('./updater');
const { testProxy, cleanHost } = require('./proxy-test');

let mainWindow;
// UA Chrome desktop thuan: UA mac dinh cua Electron chua chu 'Electron' khien
// chat.zalo.me hien trang gioi thieu 'Tai Zalo PC' thay vi ma QR dang nhap.
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const proxyCredentials = new Map();

// Mat khau proxy luu ma hoa bang safeStorage (DPAPI tren Windows) trong userData,
// khong luu dang ro/localStorage. Mo lai app tu lay dung, khong hoi lai.
function passwordStoreFile() { return path.join(app.getPath('userData'), 'proxy-passwords.json'); }
function readPasswordStore() {
  try { return JSON.parse(fs.readFileSync(passwordStoreFile(), 'utf8')) || {}; } catch (e) { return {}; }
}
function writePasswordStore(store) {
  fs.mkdirSync(path.dirname(passwordStoreFile()), { recursive: true });
  fs.writeFileSync(passwordStoreFile(), JSON.stringify(store));
}
// Windows: safeStorage dung DPAPI cua he dieu hanh. Neu kho he dieu hanh
// khong kha dung (vd Linux khong keyring) thi ma hoa AES-256-GCM bang khoa
// rieng trong userData (quyen 0600) - van khong bao gio luu dang ro.
function fallbackKey() {
  const file = path.join(app.getPath('userData'), 'proxy-passwords.key');
  try { return fs.readFileSync(file); } catch (e) {}
  const key = crypto.randomBytes(32);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, key, { mode: 0o600 });
  return key;
}
function encryptValue(text) {
  if (safeStorage.isEncryptionAvailable()) return 'ss:' + safeStorage.encryptString(text).toString('base64');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', fallbackKey(), iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return 'aes:' + Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64');
}
function decryptValue(value) {
  if (value.startsWith('ss:')) return safeStorage.decryptString(Buffer.from(value.slice(3), 'base64'));
  if (value.startsWith('aes:')) {
    const buf = Buffer.from(value.slice(4), 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', fallbackKey(), buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    return decipher.update(buf.subarray(28)) + decipher.final('utf8');
  }
  return safeStorage.decryptString(Buffer.from(value, 'base64'));
}
function saveProxyPassword(proxyId, password) {
  if (!proxyId || typeof password !== 'string') return false;
  const store = readPasswordStore();
  store[proxyId] = encryptValue(password);
  writePasswordStore(store);
  return true;
}
function getProxyPassword(proxyId) {
  if (!proxyId) return null;
  const store = readPasswordStore();
  if (!Object.prototype.hasOwnProperty.call(store, proxyId)) return null;
  try { return decryptValue(store[proxyId]); } catch (e) { return null; }
}
function deleteProxyPassword(proxyId) {
  const store = readPasswordStore();
  if (Object.prototype.hasOwnProperty.call(store, proxyId)) { delete store[proxyId]; writePasswordStore(store); }
  return true;
}
function resolveProxyPassword(config) {
  const proxyId = config.proxyId || config.id;
  if (typeof config.password === 'string' && config.password !== '') {
    saveProxyPassword(proxyId, config.password);
    return config.password;
  }
  const saved = getProxyPassword(proxyId);
  return saved === null ? (config.password || '') : saved;
}

function createWindow() {
  Menu.setApplicationMenu(null); // bo thanh File/Edit/View/Window/Help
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
  // Chan mo ung dung ngoai/deep-link (zalo://, intent://...): trang link nhom
  // zalo.me/g bam 'Tham gia nhom/Mo Zalo' bat Zalo PC cua user (loi that
  // v0.5.30, goi loi 16:40 18/12/2026). Chi http/https trong khung nick.
  const guardContents = (contents) => {
    contents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(url) && contents.getType() === 'webview') contents.loadURL(url);
      return { action: 'deny' };
    });
    const blockExternal = (event, url) => {
      if (url && !/^https?:\/\//i.test(url)) event.preventDefault();
    };
    contents.on('will-navigate', blockExternal);
    contents.on('will-redirect', blockExternal);
  };
  guardContents(mainWindow.webContents);
  // Popup cua webview mo ngay trong cung webview/phien proxy, khong cua so roi.
  mainWindow.webContents.on('did-attach-webview', (_e, guest) => {
    guest.setUserAgent(CHROME_UA);
    guardContents(guest);
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle('set-proxy', async (_event, config) => {
  config = { ...config, password: resolveProxyPassword(config) };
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

ipcMain.handle('test-proxy', async (_event, config) => testProxy({ ...config, password: resolveProxyPassword(config) }));
ipcMain.handle('save-proxy-password', (_event, proxyId, password) => saveProxyPassword(proxyId, password));
ipcMain.handle('delete-proxy-password', (_event, proxyId) => deleteProxyPassword(proxyId));
ipcMain.handle('has-proxy-passwords', (_event, proxyIds) => {
  const store = readPasswordStore(); const out = {};
  for (const id of proxyIds || []) out[id] = Object.prototype.hasOwnProperty.call(store, id);
  return out;
});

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
