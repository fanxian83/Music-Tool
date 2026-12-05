import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import vm from 'node:vm';
import { checkForUpdates } from '../src/offline/offlineStatus.js';

test('手动更新核对线上和当前缓存版本，网络失败不会误报最新', async () => {
  const previous = {
    window: globalThis.window,
    navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'),
    fetch: globalThis.fetch,
    MessageChannel: globalThis.MessageChannel,
  };
  let activeVersion = '11';
  let installUpdate = false;
  globalThis.window = { isSecureContext: true };
  globalThis.MessageChannel = class {
    constructor() { this.port1 = { close() {} }; this.port2 = { peer: this.port1 }; }
  };
  const controller = { postMessage(_message, ports) { ports[0].peer.onmessage({ data: { version: activeVersion } }); } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { serviceWorker: { controller, getRegistration: async () => ({ active: controller, update: async function () { if (installUpdate) this.installing = { state: 'activated' }; } }) } } });
  globalThis.fetch = async () => ({ ok: true, text: async () => "const CACHE = 'music-tool-v11';" });
  try {
    assert.equal(await checkForUpdates(), 'current');
    activeVersion = '9';
    await assert.rejects(checkForUpdates(), /update/);
    installUpdate = true;
    assert.equal(await checkForUpdates(), 'updated');
    globalThis.fetch = async () => { throw new Error('network'); };
    await assert.rejects(checkForUpdates(), /network/);
  } finally {
    globalThis.window = previous.window;
    Object.defineProperty(globalThis, 'navigator', previous.navigator);
    globalThis.fetch = previous.fetch;
    globalThis.MessageChannel = previous.MessageChannel;
  }
});

test('离线安装缓存全部运行资源，且资源确实存在', async () => {
  const handlers = {};
  let assets;
  const self = {
    addEventListener(type, handler) { handlers[type] = handler; },
    skipWaiting() {},
  };
  class Request {
    constructor(url, options) { this.url = url; this.cache = options.cache; }
  }
  const caches = { open: async () => ({ addAll: async (list) => { assets = list; } }) };
  vm.runInNewContext(await readFile(new URL('../service-worker.js', import.meta.url), 'utf8'), { self, caches, Request });
  let installation;
  handlers.install({ waitUntil(promise) { installation = promise; } });
  await installation;
  assert.ok(assets.some((asset) => asset.url === './index.html'));
  assert.ok(assets.some((asset) => asset.url === './src/assets/sounds/ref-kick.mp3'));
  assert.ok(assets.every((asset) => asset.cache === 'reload'));
  await Promise.all(assets.map((asset) => access(new URL(`../${asset.url === './' ? 'index.html' : asset.url}`, import.meta.url))));
});
