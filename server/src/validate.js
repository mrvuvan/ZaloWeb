function safeId(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}
function validateSessionInput(input) {
  const proxyId = safeId(input.proxyId);
  const accountId = safeId(input.accountId);
  const proxy = input.proxy || {};
  const protocol = String(proxy.protocol || 'HTTP').toUpperCase();
  const host = String(proxy.host || '').trim();
  const port = Number(proxy.port);
  if (!proxyId || !accountId) throw new Error('Thiếu proxyId/accountId');
  if (!['HTTP', 'SOCKS5'].includes(protocol)) throw new Error('Giao thức proxy chỉ HTTP/SOCKS5');
  if (!host && !proxy.port) return { proxyId, accountId, proxy: null };
  if (!/^[A-Za-z0-9.-]+$/.test(host)) throw new Error('Host proxy không hợp lệ');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port proxy không hợp lệ');
  return {
    proxyId,
    accountId,
    proxy: {
      protocol,
      host,
      port,
      username: String(proxy.username || ''),
      password: String(proxy.password || '')
    }
  };
}
function proxyServer(proxy) {
  return `${proxy.protocol === 'SOCKS5' ? 'socks5' : 'http'}://${proxy.host}:${proxy.port}`;
}
module.exports = { safeId, validateSessionInput, proxyServer };
