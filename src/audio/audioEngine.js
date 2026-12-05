const soundRoot = new URL('../assets/sounds/', import.meta.url);
const samples = {
  piano: [
    ['piano-C4.mp3', 60], ['piano-F4.mp3', 65], ['piano-A4.mp3', 69],
    ['piano-C5.mp3', 72], ['piano-F5.mp3', 77], ['piano-A5.mp3', 81],
  ],
  kalimba: [
    ['kalimba-d4.mp3', 62], ['kalimba-as4.mp3', 70],
    ['kalimba-e5.mp3', 76], ['kalimba-cs6.mp3', 85],
  ],
  drum: [
    ['kick.mp3', 'kick'], ['snare.mp3', 'snare'], ['hihat.mp3', 'hihat'],
    ['crash.mp3', 'crash'], ['tom.mp3', 'tom1'], ['tom.mp3', 'tom2'],
  ],
};

function midi(note) {
  const match = /^([A-G])(#?)(\d)$/.exec(note);
  if (!match) return null;
  const semitones = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  return (Number(match[3]) + 1) * 12 + semitones[match[1]] + (match[2] ? 1 : 0);
}

export class AudioEngine {
  constructor() {
    this.context = null;
    this.buffers = new Map();
    this.sources = new Set();
    this.epoch = 0;
    this.volume = 0.8;
  }

  getStatusText() {
    return '使用本地乐器录音。音色初次加载需要短暂等待。';
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
  }

  unlock() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) throw new Error('此浏览器不支持音频播放');
      this.context = new Context();
    }
    return this.context.resume();
  }

  load(file) {
    if (!this.buffers.has(file)) {
      const loading = fetch(new URL(file, soundRoot))
        .then((response) => {
          if (!response.ok) throw new Error('音色加载失败');
          return response.arrayBuffer();
        })
        .then((data) => this.context.decodeAudioData(data))
        .catch((error) => {
          this.buffers.delete(file);
          throw error;
        });
      this.buffers.set(file, loading);
    }
    return this.buffers.get(file);
  }

  async prepare(instrument) {
    const resumed = this.unlock();
    await Promise.all([resumed, ...samples[instrument].map(([file]) => this.load(file))]);
  }

  async trigger(instrument, target) {
    const list = samples[instrument];
    const pitch = instrument === 'drum' ? null : midi(target);
    if (!list || (instrument !== 'drum' && pitch === null)) return;
    const sample = instrument === 'drum'
      ? list.find(([, name]) => name === target)
      : list.reduce((best, item) => Math.abs(item[1] - pitch) < Math.abs(best[1] - pitch) ? item : best);
    if (!sample) return;
    const epoch = this.epoch;
    const resumed = this.unlock();
    const [buffer] = await Promise.all([this.load(sample[0]), resumed]);
    if (epoch !== this.epoch) return;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = instrument === 'drum'
      ? (target === 'tom2' ? 0.78 : 1)
      : 2 ** ((pitch - sample[1]) / 12);
    gain.gain.value = this.volume * (instrument === 'drum' ? 0.55 : 0.7);
    source.connect(gain).connect(this.context.destination);
    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }

  stopAll() {
    this.epoch += 1;
    for (const source of this.sources) source.stop();
    this.sources.clear();
  }
}
