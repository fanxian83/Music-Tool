let status = { ready: false, label: '正在准备离线资源' };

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
    const registration = await navigator.serviceWorker.register('./service-worker.js');
    if (navigator.onLine) {
      try { await registration.update(); } catch { /* 已缓存版本仍可离线使用。 */ }
    }
    const worker = registration.installing || registration.waiting || registration.active;
    if (!worker) throw new Error('Service worker unavailable');
    await new Promise((resolve, reject) => {
      if (worker.state === 'activated') return resolve();
      const timeout = setTimeout(() => reject(new Error('Install timed out')), 30000);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') { clearTimeout(timeout); resolve(); }
        if (worker.state === 'redundant') { clearTimeout(timeout); reject(new Error('Install failed')); }
      });
    });
    update(true, '离线资源已就绪，可断网使用已完成的功能');
  } catch {
    update(false, '离线资源准备失败，请联网后重新打开');
  }
}
