const ZALO_URL = 'https://chat.zalo.me/';
let zaloTabId = null;

async function openZaloTab() {
  if (zaloTabId !== null) {
    try {
      const tab = await chrome.tabs.get(zaloTabId);
      await chrome.tabs.update(tab.id, {active: true});
      await chrome.windows.update(tab.windowId, {focused: true});
      return tab;
    } catch (_) { zaloTabId = null; }
  }
  const tab = await chrome.tabs.create({url: ZALO_URL, active: true});
  zaloTabId = tab.id;
  return tab;
}

async function captureQrFrame() {
  const tab = await openZaloTab();
  await new Promise(resolve => setTimeout(resolve, 2500));
  const image = await chrome.tabs.captureVisibleTab(tab.windowId, {format: 'png'});
  return {ok: true, state: 'waiting_qr', image, capturedAt: new Date().toISOString()};
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === 'ZALOWEB_PING') return {ok: true, version: chrome.runtime.getManifest().version};
      if (message?.type === 'ZALOWEB_OPEN_QR') return await captureQrFrame();
      if (message?.type === 'ZALOWEB_REFRESH_QR') return await captureQrFrame();
      if (message?.type === 'ZALOWEB_CLOSE_QR') {
        if (zaloTabId !== null) await chrome.tabs.remove(zaloTabId).catch(() => {});
        zaloTabId = null;
        return {ok: true, state: 'closed'};
      }
      return {ok: false, error: 'unknown_message'};
    } catch (error) {
      return {ok: false, error: String(error?.message || error)};
    }
  })().then(sendResponse);
  return true;
});

chrome.action?.onClicked.addListener(async tab => {
  if (chrome.sidePanel?.open && tab?.windowId) await chrome.sidePanel.open({windowId: tab.windowId});
});
