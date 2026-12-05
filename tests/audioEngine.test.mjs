import test from 'node:test';
import assert from 'node:assert/strict';
import { AudioEngine } from '../src/audio/audioEngine.js';

test('加载中的声音在切换乐器后不会迟到播放', async () => {
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;
  let finishFetch;
  let started = 0;
  globalThis.window = {
    AudioContext: class {
      resume() { return Promise.resolve(); }
      decodeAudioData() { return Promise.resolve({}); }
      createBufferSource() {
        return {
          playbackRate: {},
          connect() { return { connect() {} }; },
          start() { started += 1; },
        };
      }
      createGain() { return { gain: {}, disconnect() {} }; }
    },
  };
  globalThis.fetch = () => new Promise((resolve) => {
    finishFetch = () => resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
  });
  try {
    const audio = new AudioEngine();
    const pending = audio.trigger('piano', 'C4');
    audio.stopAll();
    finishFetch();
    await pending;
    assert.equal(started, 0);
  } finally {
    globalThis.window = originalWindow;
    globalThis.fetch = originalFetch;
  }
});
