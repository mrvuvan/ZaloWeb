const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSessionInput, proxyServer } = require('../src/validate');
test('validate HTTP proxy', () => {
  const x = validateSessionInput({proxyId:'p1',accountId:'a1',proxy:{protocol:'HTTP',host:'proxy.example.com',port:8080,username:'u'}});
  assert.equal(proxyServer(x.proxy), 'http://proxy.example.com:8080');
});
test('validate SOCKS5 proxy', () => {
  const x = validateSessionInput({proxyId:'p1',accountId:'a1',proxy:{protocol:'SOCKS5',host:'proxy.example.com',port:1080}});
  assert.equal(proxyServer(x.proxy), 'socks5://proxy.example.com:1080');
});
test('reject bad port', () => assert.throws(() => validateSessionInput({proxyId:'p',accountId:'a',proxy:{host:'h',port:99999}})));

test('allow no proxy for local proof', () => {
  const x = validateSessionInput({proxyId:'p1',accountId:'a1',proxy:{}});
  assert.equal(x.proxy, null);
});
