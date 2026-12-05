const soundRoot = new URL('../assets/sounds/', import.meta.url);
const samples = {
  piano: [
    ['piano-C4.mp3', 60], ['piano-F4.mp3', 65], ['piano-A4.mp3', 69],
    ['piano-C5.mp3', 72], ['piano-F5.mp3', 77], ['piano-A5.mp3', 81],
  ],
  kalimba: [],
  drum: [
    ['ref-kick.mp3', 'kick'], ['ref-snare.mp3', 'snare'], ['ref-hihat.mp3', 'hihat'],
    ['ref-crash.mp3', 'crash'], ['ref-tom1.mp3', 'tom1'], ['ref-tom2.mp3', 'tom2'],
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
    this.kalimbaOutput = null;
    this.kalimbaReverb = null;
    this.pluckNoise = null;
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
    if (instrument === 'kalimba') {
      const epoch = this.epoch;
      await this.unlock();
      if (epoch === this.epoch) this.playKalimba(pitch);
      return;
    }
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
    source.playbackRate.value = instrument === 'drum' ? 1 : 2 ** ((pitch - sample[1]) / 12);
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

  playKalimba(pitch) {
    const context = this.context;
    const now = context.currentTime;
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    const partials = [[1, 0.42, 2.4], [4.02, 0.12, 0.9], [9.6, 0.035, 0.3]];

    if (!this.kalimbaOutput) {
      const output = context.createGain();
      const convolver = context.createConvolver();
      const wet = context.createGain();
      const length = Math.floor(context.sampleRate * 1.6);
      const impulse = context.createBuffer(2, length, context.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        for (let index = 0; index < length; index += 1) {
          data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 2.2;
        }
      }
      convolver.buffer = impulse;
      wet.gain.value = 0.2;
      output.connect(context.destination);
      output.connect(convolver).connect(wet).connect(context.destination);
      this.kalimbaOutput = output;
      this.kalimbaReverb = { convolver, wet };

      const noiseLength = Math.floor(context.sampleRate * 0.02);
      this.pluckNoise = context.createBuffer(1, noiseLength, context.sampleRate);
      const noise = this.pluckNoise.getChannelData(0);
      for (let index = 0; index < noiseLength; index += 1) {
        noise[index] = (Math.random() * 2 - 1) * (1 - index / noiseLength);
      }
    }

    for (const [ratio, level, duration] of partials) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.linearRampToValueAtTime(level * this.volume, now + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope).connect(this.kalimbaOutput);
      this.sources.add(oscillator);
      oscillator.onended = () => {
        this.sources.delete(oscillator);
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(now);
      oscillator.stop(now + duration + 0.05);
    }
    const transient = context.createBufferSource();
    const envelope = context.createGain();
    transient.buffer = this.pluckNoise;
    envelope.gain.setValueAtTime(0.09 * this.volume, now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    transient.connect(envelope).connect(this.kalimbaOutput);
    this.sources.add(transient);
    transient.onended = () => {
      this.sources.delete(transient);
      transient.disconnect();
      envelope.disconnect();
    };
    transient.start(now);
  }

  stopAll() {
    this.epoch += 1;
    for (const source of this.sources) source.stop();
    this.sources.clear();
    if (this.kalimbaOutput) {
      this.kalimbaOutput.disconnect();
      this.kalimbaReverb.convolver.disconnect();
      this.kalimbaReverb.wet.disconnect();
      this.kalimbaOutput = null;
      this.kalimbaReverb = null;
    }
  }
}
