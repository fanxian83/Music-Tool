let status = { ready: false, label: '正在准备离线资源' };
const CURRENT_VERSION = '14';

function waitForActivation(worker) {
  return new Promise((resolve, reject) => {
    if (worker.state === 'activated') return resolve();
    if (worker.state === 'redundant') return reject(new Error('Install failed'));
    const timeout = setTimeout(() => reject(new Error('Install timed out')), 30000);
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') { clearTimeout(timeout); resolve(); }
      if (worker.state === 'redundant') { clearTimeout(timeout); reject(new Error('Install failed')); }
    });
  });
}

function getControllerVersion() {
  return new Promise((resolve) => {
    const controller = navigator.serviceWorker.controller;
    if (!controller) return resolve(null);
    const channel = new MessageChannel();
    const timeout = setTimeout(() => { channel.port1.close(); resolve(null); }, 2000);
    channel.port1.onmessage = (event) => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(event.data?.version || null);
    };
    controller.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
  });
}

export async function checkForUpdates() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) throw new Error('unavailable');
  const response = await fetch(`./service-worker.js?check=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error('network');
  const version = (await response.text()).match(/const CACHE = 'music-tool-v(\d+)'/)?.[1];
  if (!version) throw new Error('version');
  const controllerVersion = await getControllerVersion();
  if (version === CURRENT_VERSION && controllerVersion === version) return 'current';

  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) throw new Error('unavailable');
  const previous = registration.active;
  await registration.update();
  const worker = registration.installing || registration.waiting || (registration.active !== previous && registration.active);
  if (!worker && await getControllerVersion() === version) return 'updated';
  if (!worker) throw new Error('update');
  await waitForActivation(worker);
  return 'updated';
}

export function getOfflinePreviewStatus() {
  return status;
}

export async function prepareOffline(onChange) {
  function update(ready, label) {
    status = { ready, label };
    onChange();
  }

  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    update(false, '离线功能需要 HTTPS 地址；当前预览不支持离线');
    return;
  }

  try {
    const hadController = Boolean(navigator.serviceWorker.controller);
    if (hadController) {
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    }
    const registration = await navigator.serviceWorker.register('./service-worker.js', { updateViaCache: 'none' });
    if (navigator.onLine) {
      try { await registration.update(); } catch { /* 已缓存版本仍可离线使用。 */ }
    }
    const worker = registration.installing || registration.waiting || registration.active;
    if (!worker) throw new Error('Service worker unavailable');
    await waitForActivation(worker);
    update(true, '离线资源已就绪，可断网使用已完成的功能');
  } catch {
    update(false, '离线资源准备失败，请联网后重新打开');
  }
}
