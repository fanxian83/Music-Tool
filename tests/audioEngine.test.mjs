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

test('拇指琴发出基音和泛音，停止时关闭全部声音', async () => {
  const originalWindow = globalThis.window;
  const oscillators = [];
  const node = () => ({ connect(next) { return next; }, disconnect() {} });
  globalThis.window = {
    AudioContext: class {
      sampleRate = 1000;
      currentTime = 0;
      destination = node();
      resume() { return Promise.resolve(); }
      createGain() {
        return {
          ...node(),
          gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
        };
      }
      createConvolver() { return node(); }
      createBuffer(_channels, length) { return { getChannelData() { return new Float32Array(length); } }; }
      createOscillator() {
        const oscillator = { ...node(), frequency: {}, start() {}, stop() {} };
        oscillators.push(oscillator);
        return oscillator;
      }
      createBufferSource() { return { ...node(), start() {}, stop() {} }; }
    },
  };
  try {
    const audio = new AudioEngine();
    await audio.trigger('kalimba', 'A4');
    assert.deepEqual(oscillators.map((oscillator) => oscillator.frequency.value), [440, 440 * 4.02, 440 * 9.6]);
    assert.equal(audio.sources.size, 4);
    audio.stopAll();
    assert.equal(audio.sources.size, 0);
    assert.equal(audio.kalimbaOutput, null);
  } finally {
    globalThis.window = originalWindow;
  }
});
