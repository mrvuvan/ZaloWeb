window.addEventListener('message', event => {
  if (event.source !== window || event.data?.source !== 'zaloweb-page') return;
  chrome.runtime.sendMessage({type: event.data.type}, response => {
    window.postMessage({source: 'zaloweb-extension', requestId: event.data.requestId, response}, window.location.origin);
  });
});
window.postMessage({source: 'zaloweb-extension', type: 'READY'}, window.location.origin);
