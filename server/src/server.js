const http = require('http');
const fs = require('fs');
const path = require('path');
const { validateSessionInput, proxyServer } = require('./validate');
const { isAuthorized, allowedOrigin, classifyStatus } = require('./security');

const PORT = Number(process.env.PORT || 4319);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.ZALOWEB_DATA_DIR || path.join(__dirname, '..', 'data');
const sessions = new Map();
const API_TOKEN = process.env.ZALOWEB_API_TOKEN || '';
const MAX_SESSIONS = Math.max(1, Math.min(24, Number(process.env.ZALOWEB_MAX_SESSIONS || 6)));
const SESSION_TTL_MS = Math.max(60000, Number(process.env.ZALOWEB_SESSION_TTL_MS || 900000));
let chromiumPromise = null;

function loadChromium() {
  if (!chromiumPromise) chromiumPromise = Promise.resolve(require('playwright').chromium);
  return chromiumPromise;
}
function sendJson(req, res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowedOrigin(req.headers.origin, process.env.ZALOWEB_CORS_ORIGIN) || 'https://mrvuvan.github.io',
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Cache-Control': 'no-store'
  });
  res.end(data);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 65536) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
async function createSession(input) {
  const config = validateSessionInput(input);
  const id = `${config.proxyId}-${config.accountId}`;
  if (sessions.has(id)) return sessions.get(id);
  if (sessions.size >= MAX_SESSIONS) throw new Error('Đã đạt giới hạn phiên đồng thời');
  const chromium = await loadChromium();
  const profileDir = path.join(DATA_DIR, 'profiles', id);
  fs.mkdirSync(profileDir, { recursive: true });
  const launchOptions = {
    headless: process.env.ZALOWEB_HEADLESS !== '0',
    viewport: { width: 560, height: 820 },
    args: ['--disable-dev-shm-usage', '--no-sandbox']
  };
  if (config.proxy) launchOptions.proxy = {
    server: proxyServer(config.proxy),
    username: config.proxy.username || undefined,
    password: config.proxy.password || undefined
  };
  const context = await chromium.launchPersistentContext(profileDir, launchOptions);
  const page = context.pages()[0] || await context.newPage();
  const session = { id, context, page, state: 'starting', error: '', createdAt: new Date().toISOString(), expiresAt: Date.now() + SESSION_TTL_MS };
  session.ready = (async () => {
    try {
      await page.goto('https://chat.zalo.me/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForFunction(() => /quét mã|đăng nhập bằng mã qr/i.test(document.body ? document.body.innerText : '') || !!document.querySelector('canvas, img[src*="qr"], img[alt*="QR"]'), null, { timeout: 45000 }).catch(() => {});
      await page.waitForTimeout(1000);
      session.state = 'ready';
    } catch (error) {
      session.state = 'error';
      session.error = error.message;
    }
  })();
  session.timer = setTimeout(async () => { sessions.delete(id); await context.close().catch(() => {}); }, SESSION_TTL_MS);
  if (session.timer.unref) session.timer.unref();
  sessions.set(id, session);
  return session;
}
async function sessionStatus(session) {
  if (session.state === 'starting') return { id: session.id, state: 'starting', hasQr: false, createdAt: session.createdAt, expiresAt: new Date(session.expiresAt).toISOString() };
  if (session.state === 'error') return { id: session.id, state: 'error', hasQr: false, error: session.error, createdAt: session.createdAt, expiresAt: new Date(session.expiresAt).toISOString() };
  const text = await session.page.evaluate(() => document.body ? document.body.innerText.slice(0, 4000) : '').catch(() => '');
  const hasQr = await session.page.evaluate(() => /quét mã|qr/i.test(document.body ? document.body.innerText : '') || !!document.querySelector('canvas, img[src*="qr"], img[alt*="QR"]')).catch(() => false);
  const state = classifyStatus({ url: session.page.url(), text, hasQr });
  return { id: session.id, state, hasQr, createdAt: session.createdAt, expiresAt: new Date(session.expiresAt).toISOString() };
}
async function qrImage(session) {
  if (session.state !== 'ready') return null;
  await session.page.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
  const box = await session.page.evaluate(() => {
    const els = [...document.querySelectorAll('canvas, img')].map(el => { const r = el.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height }; }).filter(r => r.width >= 120 && r.height >= 120 && r.width <= 420 && r.height <= 420);
    return els.sort((a,b)=>Math.abs(a.width-a.height)-Math.abs(b.width-b.height))[0] || null;
  }).catch(() => null);
  const png = box ? await session.page.screenshot({ type:'png', clip:{ x:Math.max(0,box.x-24), y:Math.max(0,box.y-24), width:box.width+48, height:box.height+48 } }) : await session.page.screenshot({ type:'png' });
  return `data:image/png;base64,${png.toString('base64')}`;
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === 'OPTIONS') return sendJson(req, res, 204, {});
    if (url.pathname === '/health') return sendJson(req, res, 200, { ok: true, service: 'zaloweb-server', sessions: sessions.size });
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const file = path.join(__dirname, '..', '..', 'index.html');
      if (!fs.existsSync(file)) return sendJson(req, res, 200, { ok: true, service: 'zaloweb-server', sessions: sessions.size });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(fs.readFileSync(file));
    }
    if (url.pathname.startsWith('/api/') && !isAuthorized(req, API_TOKEN)) return sendJson(req, res, 401, { error: 'Thiếu hoặc sai token API' });
    if (req.method === 'POST' && url.pathname === '/api/sessions') {
      const session = await createSession(await readJson(req));
      return sendJson(req, res, 201, await sessionStatus(session));
    }
    const match = url.pathname.match(/^\/api\/sessions\/([^/]+)(\/qr)?$/);
    if (match) {
      const session = sessions.get(decodeURIComponent(match[1]));
      if (!session) return sendJson(req, res, 404, { error: 'Phiên không tồn tại' });
      if (req.method === 'GET' && match[2]) {
        return sendJson(req, res, 200, { ...(await sessionStatus(session)), image: await qrImage(session) });
      }
      if (req.method === 'GET') return sendJson(req, res, 200, await sessionStatus(session));
      if (req.method === 'DELETE') {
        clearTimeout(session.timer);
        await session.context.close();
        sessions.delete(session.id);
        return sendJson(req, res, 200, { ok: true });
      }
    }
    return sendJson(req, res, 404, { error: 'Không tìm thấy' });
  } catch (error) {
    return sendJson(req, res, 400, { error: error.message });
  }
});
if (require.main === module) server.listen(PORT, HOST, () => console.log(`ZaloWeb server http://${HOST}:${PORT}`));
module.exports = { server, sessions };
