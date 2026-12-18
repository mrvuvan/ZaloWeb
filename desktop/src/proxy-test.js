'use strict';
// Kiem tra proxy bang ket noi that toi chat.zalo.me:443 (chi CONNECT/handshake,
// khong tai noi dung, khong doc cookie/token). Phan loai: song/chet, sai mat khau,
// sai giao thuc, timeout.
const net = require('net');

const TARGET_HOST = 'chat.zalo.me';
const TARGET_PORT = 443;
const TIMEOUT_MS = 5000;

function cleanHost(host) {
  return String(host || '').trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split('/')[0].split('@').pop().split(':')[0].trim();
}

function probeHttp(cfg) {
  return new Promise(resolve => {
    const started = Date.now();
    const socket = net.connect({ host: cfg.host, port: cfg.port });
    let buf = Buffer.alloc(0);
    let done = false;
    const finish = r => { if (done) return; done = true; try { socket.destroy(); } catch (e) {} resolve({ protocol: 'HTTP', ms: Date.now() - started, ...r }); };
    socket.setTimeout(TIMEOUT_MS);
    socket.on('timeout', () => finish({ ok: false, code: 'timeout', message: 'Proxy không phản hồi trong 5 giây (timeout). Proxy có thể đã chết, sai port, hoặc chặn IP của máy này.' }));
    socket.on('error', e => finish({ ok: false, code: e.code || 'connect_error', message: `Không kết nối được tới proxy (${e.code || e.message}). Kiểm tra host/port, proxy còn hạn không, và IP máy này có được proxy cho phép không.` }));
    socket.on('connect', () => {
      const auth = cfg.username ? `Proxy-Authorization: Basic ${Buffer.from(`${cfg.username}:${cfg.password || ''}`).toString('base64')}\r\n` : '';
      socket.write(`CONNECT ${TARGET_HOST}:${TARGET_PORT} HTTP/1.1\r\nHost: ${TARGET_HOST}:${TARGET_PORT}\r\nProxy-Connection: keep-alive\r\n${auth}\r\n`);
    });
    socket.on('data', chunk => {
      buf = Buffer.concat([buf, chunk]);
      const text = buf.toString('latin1');
      const m = text.match(/^HTTP\/\d\.\d\s+(\d{3})/);
      if (!m && buf.length < 8192 && !text.includes('\r\n\r\n')) return;
      if (!m) return finish({ ok: false, code: 'not_http', message: 'Máy chủ proxy không trả lời theo HTTP. Rất có thể proxy này là SOCKS5 — hãy đổi giao thức sang SOCKS5 rồi kiểm tra lại.' });
      const status = Number(m[1]);
      if (status === 200) return finish({ ok: true, code: 'ok', message: `Proxy HTTP sống, kết nối được tới ${TARGET_HOST} (${Date.now() - started} ms).` });
      if (status === 407) return finish({ ok: false, code: 'auth', message: 'Proxy yêu cầu xác thực nhưng username/mật khẩu chưa đúng (407). Kiểm tra lại username và mật khẩu proxy.' });
      if (status === 403) return finish({ ok: false, code: 'forbidden', message: 'Proxy từ chối kết nối (403). Proxy có thể chặn IP máy này hoặc hết hạn/giới hạn.' });
      return finish({ ok: false, code: `http_${status}`, message: `Proxy trả lỗi HTTP ${status} khi kết nối tới ${TARGET_HOST}.` });
    });
    socket.on('close', () => finish({ ok: false, code: 'closed', message: 'Proxy đóng kết nối ngay. Có thể sai giao thức (proxy SOCKS5 nhưng đang chọn HTTP), sai port, hoặc proxy đã chết.' }));
  });
}

function probeSocks5(cfg) {
  return new Promise(resolve => {
    const started = Date.now();
    const socket = net.connect({ host: cfg.host, port: cfg.port });
    let stage = 'greeting';
    let buf = Buffer.alloc(0);
    let done = false;
    const finish = r => { if (done) return; done = true; try { socket.destroy(); } catch (e) {} resolve({ protocol: 'SOCKS5', ms: Date.now() - started, ...r }); };
    socket.setTimeout(TIMEOUT_MS);
    socket.on('timeout', () => finish({ ok: false, code: 'timeout', message: 'Proxy không phản hồi trong 5 giây (timeout). Proxy có thể đã chết, sai port, hoặc chặn IP của máy này.' }));
    socket.on('error', e => finish({ ok: false, code: e.code || 'connect_error', message: `Không kết nối được tới proxy (${e.code || e.message}). Kiểm tra host/port, proxy còn hạn không, và IP máy này có được proxy cho phép không.` }));
    socket.on('connect', () => {
      socket.write(cfg.username ? Buffer.from([0x05, 0x02, 0x00, 0x02]) : Buffer.from([0x05, 0x01, 0x00]));
    });
    const sendConnect = () => {
      stage = 'connect';
      const domain = Buffer.from(TARGET_HOST, 'ascii');
      socket.write(Buffer.concat([Buffer.from([0x05, 0x01, 0x00, 0x03, domain.length]), domain, Buffer.from([TARGET_PORT >> 8, TARGET_PORT & 0xff])]));
    };
    socket.on('data', chunk => {
      buf = Buffer.concat([buf, chunk]);
      if (stage === 'greeting') {
        if (buf.length < 2) return;
        if (buf[0] !== 0x05) return finish({ ok: false, code: 'not_socks5', message: 'Máy chủ proxy không trả lời theo SOCKS5. Rất có thể proxy này là HTTP — hãy đổi giao thức sang HTTP rồi kiểm tra lại.' });
        const method = buf[1];
        buf = buf.subarray(2);
        if (method === 0x02) {
          if (!cfg.username) return finish({ ok: false, code: 'auth', message: 'Proxy SOCKS5 yêu cầu username/mật khẩu nhưng chưa nhập username.' });
          stage = 'auth';
          const u = Buffer.from(cfg.username, 'utf8');
          const p = Buffer.from(cfg.password || '', 'utf8');
          socket.write(Buffer.concat([Buffer.from([0x01, u.length]), u, Buffer.from([p.length]), p]));
          return;
        }
        if (method === 0x00) return sendConnect();
        return finish({ ok: false, code: 'auth', message: 'Proxy SOCKS5 không chấp nhận cách xác thực hiện tại. Kiểm tra username/mật khẩu proxy.' });
      }
      if (stage === 'auth') {
        if (buf.length < 2) return;
        if (buf[1] !== 0x00) return finish({ ok: false, code: 'auth', message: 'Sai username/mật khẩu proxy SOCKS5. Kiểm tra lại thông tin proxy.' });
        buf = buf.subarray(2);
        return sendConnect();
      }
      if (stage === 'connect') {
        if (buf.length < 2) return;
        if (buf[0] !== 0x05) return finish({ ok: false, code: 'not_socks5', message: 'Proxy không trả lời đúng SOCKS5 khi kết nối tới Zalo.' });
        if (buf[1] === 0x00) return finish({ ok: true, code: 'ok', message: `Proxy SOCKS5 sống, kết nối được tới ${TARGET_HOST} (${Date.now() - started} ms).` });
        return finish({ ok: false, code: `socks_${buf[1]}`, message: `Proxy SOCKS5 từ chối kết nối tới ${TARGET_HOST} (mã ${buf[1]}). Proxy có thể chặn đích này hoặc hết hạn.` });
      }
    });
    socket.on('close', () => finish({ ok: false, code: 'closed', message: 'Proxy đóng kết nối ngay. Có thể sai giao thức (proxy HTTP nhưng đang chọn SOCKS5), sai port, hoặc proxy đã chết.' }));
  });
}

async function testProxy(raw) {
  const cfg = {
    protocol: raw && raw.protocol === 'SOCKS5' ? 'SOCKS5' : 'HTTP',
    host: cleanHost(raw && raw.host),
    port: Number(raw && raw.port),
    username: String((raw && raw.username) || ''),
    password: String((raw && raw.password) || '')
  };
  if (!cfg.host || !(cfg.port >= 1 && cfg.port <= 65535)) {
    return { ok: false, protocol: cfg.protocol, code: 'invalid', message: 'Host/port proxy chưa hợp lệ. Host chỉ nhập tên miền/IP, không nhập http:// phía trước.', results: [] };
  }
  // Nha cung cap thuong chi ghi host, khong ghi giao thuc: tu thu CA HTTP va SOCKS5
  // song song, tu chon giao thuc ket noi duoc. User khong phai tu doan.
  // Giao thuc nao ket noi duoc truoc thi dung ngay, khong cho giao thuc kia timeout.
  const probes = [probeHttp(cfg), probeSocks5(cfg)];
  const settled = [];
  const chosen = await new Promise(resolve => {
    let remaining = probes.length;
    probes.forEach(pr => pr.then(r => {
      settled.push(r);
      if (r.ok) resolve(r);
      else if (--remaining === 0) resolve(null);
    }));
  });
  const results = settled
    .sort((a, b) => (a.protocol === 'HTTP' ? 0 : 1) - (b.protocol === 'HTTP' ? 0 : 1))
    .map(r => ({ protocol: r.protocol, ok: r.ok, code: r.code, message: r.message, ms: r.ms }));
  if (chosen) {
    return {
      ok: true, protocol: chosen.protocol, code: 'ok', host: cfg.host, port: cfg.port, results,
      message: `Đã tự thử HTTP và SOCKS5: proxy chạy bằng ${chosen.protocol}, kết nối được tới ${TARGET_HOST} (${chosen.ms} ms). App sẽ dùng ${chosen.protocol}.`
    };
  }
  const authFail = results.find(r => r.code === 'auth');
  return {
    ok: false, protocol: cfg.protocol, code: authFail ? 'auth' : 'both_failed', host: cfg.host, port: cfg.port, results, alternate: null,
    message: 'Đã tự thử cả HTTP và SOCKS5, cả hai đều không kết nối được:\n'
      + results.map(r => `• ${r.protocol}: ${r.message}`).join('\n')
      + (authFail
        ? '\nProxy có phản hồi nhưng từ chối xác thực: kiểm tra lại username/mật khẩu proxy (mật khẩu không được lưu, mở lại app phải nhập lại).'
        : '\nKhông tới được proxy ở cả hai giao thức: kiểm tra host/port, hạn proxy, và proxy có cho phép IP của máy này không (nhiều nhà cung cấp khóa theo IP, phải thêm IP máy vào danh sách cho phép).')
  };
}

module.exports = { testProxy, probeHttp, probeSocks5, cleanHost };
