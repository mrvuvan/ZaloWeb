const http = require('http');
const fs = require('fs');
const path = require('path');
const { validateSessionInput, proxyServer } = require('./validate');

const PORT = Number(process.env.PORT || 4319);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.ZALOWEB_DATA_DIR || path.join(__dirname, '..', 'data');
const sessions = new Map();
let chromiumPromise = null;

function loadChromium() {
  if (!chromiumPromise) chromiumPromise = Promise.resolve(require('playwright').chromium);
  return chromiumPromise;
}
function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.ZALOWEB_CORS_ORIGIN || 'https://mrvuvan.github.io',
    'Access-Control-Allow-Headers': 'Content-Type',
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
  const chromium = await loadChromium();
  const profileDir = path.join(DATA_DIR, 'profiles', id);
  fs.mkdirSync(profileDir, { recursive: true });
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: process.env.ZALOWEB_HEADLESS !== '0',
    viewport: { width: 560, height: 820 },
    proxy: {
      server: proxyServer(config.proxy),
      username: config.proxy.username || undefined,
      password: config.proxy.password || undefined
    }
  });
  const page = context.pages()[0] || await context.newPage();
  await page.goto('https://chat.zalo.me/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const session = { id, context, page, createdAt: new Date().toISOString() };
  sessions.set(id, session);
  return session;
}
async function sessionStatus(session) {
  const url = session.page.url();
  const title = await session.page.title().catch(() => '');
  const hasQr = await session.page.evaluate(() => {
    const text = document.body ? document.body.innerText : '';
    return /quét mã|qr/i.test(text) || !!document.querySelector('canvas, img[src*="qr"], img[alt*="QR"]');
  }).catch(() => false);
  return { id: session.id, url, title, hasQr, createdAt: session.createdAt };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === 'OPTIONS') return sendJson(res, 204, {});
    if (url.pathname === '/health') return sendJson(res, 200, { ok: true, service: 'zaloweb-server', sessions: sessions.size });
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const file = path.join(__dirname, '..', '..', 'index.html');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(fs.readFileSync(file));
    }
    if (req.method === 'POST' && url.pathname === '/api/sessions') {
      const session = await createSession(await readJson(req));
      return sendJson(res, 201, await sessionStatus(session));
    }
    const match = url.pathname.match(/^\/api\/sessions\/([^/]+)(\/qr)?$/);
    if (match) {
      const session = sessions.get(decodeURIComponent(match[1]));
      if (!session) return sendJson(res, 404, { error: 'Phiên không tồn tại' });
      if (req.method === 'GET' && match[2]) {
        const png = await session.page.screenshot({ type: 'png' });
        return sendJson(res, 200, { ...(await sessionStatus(session)), image: `data:image/png;base64,${png.toString('base64')}` });
      }
      if (req.method === 'GET') return sendJson(res, 200, await sessionStatus(session));
      if (req.method === 'DELETE') {
        await session.context.close();
        sessions.delete(session.id);
        return sendJson(res, 200, { ok: true });
      }
    }
    return sendJson(res, 404, { error: 'Không tìm thấy' });
  } catch (error) {
    return sendJson(res, 400, { error: error.message });
  }
});
if (require.main === module) server.listen(PORT, HOST, () => console.log(`ZaloWeb server http://${HOST}:${PORT}`));
module.exports = { server, sessions };
