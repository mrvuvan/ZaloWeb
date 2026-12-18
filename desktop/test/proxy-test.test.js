'use strict';
const test = require('node:test');
const assert = require('node:assert');
const net = require('net');
const { testProxy } = require('../src/proxy-test');

function listen(server) {
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
}

// HTTP proxy gia: CONNECT co xac thuc user1/secret-test
function httpProxyServer() {
  return net.createServer(socket => {
    let buf = '';
    socket.on('data', chunk => {
      buf += chunk.toString('latin1');
      if (!buf.includes('\r\n\r\n')) return;
      const expected = 'Basic ' + Buffer.from('user1:secret-test').toString('base64');
      if (buf.startsWith('CONNECT ') && buf.includes(expected)) {
        socket.end('HTTP/1.1 200 Connection Established\r\n\r\n');
      } else if (buf.startsWith('CONNECT ')) {
        socket.end('HTTP/1.1 407 Proxy Authentication Required\r\nProxy-Authenticate: Basic\r\n\r\n');
      } else {
        socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
      }
    });
    socket.on('error', () => {});
  });
}

// SOCKS5 proxy gia: xac thuc user1/secret-test, CONNECT tra thanh cong
function socks5Server() {
  return net.createServer(socket => {
    let stage = 0;
    socket.on('data', chunk => {
      if (stage === 0) { stage = 1; socket.write(Buffer.from([0x05, 0x02])); return; }
      if (stage === 1) {
        const ulen = chunk[1];
        const user = chunk.subarray(2, 2 + ulen).toString();
        const plen = chunk[2 + ulen];
        const pass = chunk.subarray(3 + ulen, 3 + ulen + plen).toString();
        if (user === 'user1' && pass === 'secret-test') { stage = 2; socket.write(Buffer.from([0x01, 0x00])); }
        else socket.end(Buffer.from([0x01, 0x01]));
        return;
      }
      socket.end(Buffer.from([0x05, 0x00, 0x00, 0x01, 127, 0, 0, 1, 0, 0]));
    });
    socket.on('error', () => {});
  });
}

test('HTTP proxy with auth ok', async () => {
  const server = httpProxyServer();
  const port = await listen(server);
  const r = await testProxy({ protocol: 'HTTP', host: '127.0.0.1', port, username: 'user1', password: 'secret-test' });
  server.close();
  assert.equal(r.ok, true, r.message);
});

test('HTTP proxy wrong password -> auth', async () => {
  const server = httpProxyServer();
  const port = await listen(server);
  const r = await testProxy({ protocol: 'HTTP', host: '127.0.0.1', port, username: 'user1', password: 'wrong' });
  server.close();
  assert.equal(r.ok, false);
  assert.equal(r.code, 'auth', r.message);
});

test('SOCKS5 proxy with auth ok', async () => {
  const server = socks5Server();
  const port = await listen(server);
  const r = await testProxy({ protocol: 'SOCKS5', host: '127.0.0.1', port, username: 'user1', password: 'secret-test' });
  server.close();
  assert.equal(r.ok, true, r.message);
});

test('HTTP chosen but server is SOCKS5 -> auto picks SOCKS5', async () => {
  const server = socks5Server();
  const port = await listen(server);
  const r = await testProxy({ protocol: 'HTTP', host: '127.0.0.1', port, username: 'user1', password: 'secret-test' });
  server.close();
  assert.equal(r.ok, true, r.message);
  assert.equal(r.protocol, 'SOCKS5', JSON.stringify(r));
  assert.equal(r.results.length, 2);
});

test('SOCKS5 chosen but server is HTTP -> auto picks HTTP', async () => {
  const server = httpProxyServer();
  const port = await listen(server);
  const r = await testProxy({ protocol: 'SOCKS5', host: '127.0.0.1', port, username: 'user1', password: 'secret-test' });
  server.close();
  assert.equal(r.ok, true, r.message);
  assert.equal(r.protocol, 'HTTP', JSON.stringify(r));
  assert.equal(r.results.length, 2);
});

test('Dead proxy -> clear failure, no alternate', async () => {
  const server = net.createServer();
  const port = await listen(server);
  await new Promise(res => server.close(res));
  const r = await testProxy({ protocol: 'HTTP', host: '127.0.0.1', port, username: 'user1', password: 'secret-test' });
  assert.equal(r.ok, false);
  assert.equal(r.results.length, 2);
  assert.ok(r.message.includes('HTTP') && r.message.includes('SOCKS5'), r.message);
});
