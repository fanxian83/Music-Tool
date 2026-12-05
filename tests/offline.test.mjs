import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import vm from 'node:vm';

test('离线安装缓存全部运行资源，且资源确实存在', async () => {
  const handlers = {};
  let assets;
  const self = {
    addEventListener(type, handler) { handlers[type] = handler; },
    skipWaiting() {},
  };
  const caches = { open: async () => ({ addAll: async (list) => { assets = list; } }) };
  vm.runInNewContext(await readFile(new URL('../service-worker.js', import.meta.url), 'utf8'), { self, caches });
  let installation;
  handlers.install({ waitUntil(promise) { installation = promise; } });
  await installation;
  assert.ok(assets.includes('./index.html'));
  assert.ok(assets.includes('./src/assets/sounds/ref-kick.mp3'));
  await Promise.all(assets.map((asset) => access(new URL(`../${asset === './' ? 'index.html' : asset}`, import.meta.url))));
});
