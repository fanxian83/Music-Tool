import { EXAMPLE_SEQUENCES } from '../config/instruments.js';

/**
 * 第 1 批预览演奏与教学示意调度器。
 * 负责验证模式核心规则：
 * - 看演奏：按演示顺序依次亮键，播放期间屏蔽手动触碰乐器，支持暂停/重播/切模式清零
 * - 跟着学：一次只亮 1 个目标键；按对推进下一键，按错无反馈不推进
 * 第 2 批将在此基础上接入真实时间戳、多音与内置示范曲目。
 */
export class PreviewPlayer {
  constructor({ onHighlight, onStateChange }) {
    this.onHighlight = onHighlight;
    this.onStateChange = onStateChange;
    this.instrument = 'drum';
    this.mode = 'free';
    this.isPlaying = false;
    this.stepIndex = 0;
    this.timerId = null;
    this.flashTimerId = null;
    this.completed = false;
    this.exampleIndex = 0;
    this.loop = false;
  }

  getSequence() {
    return EXAMPLE_SEQUENCES[this.instrument][this.exampleIndex];
  }

  setContext({ instrument, mode }) {
    this.stopAndClear();
    if (instrument !== this.instrument) this.exampleIndex = 0;
    this.instrument = instrument;
    this.mode = mode;
    this.completed = false;
    this.stepIndex = 0;

    if (this.mode === 'learn') {
      const seq = this.getSequence();
      this.onHighlight({
        guideId: seq.steps[0] || null,
        pulseId: null,
      });
    }
    this.emitState();
  }

  selectExample(index) {
    if (!Number.isInteger(index) || !EXAMPLE_SEQUENCES[this.instrument][index]) return;
    this.stopAndClear();
    this.exampleIndex = index;
    this.stepIndex = 0;
    this.completed = false;
    if (this.mode === 'learn') {
      this.onHighlight({ guideId: this.getSequence().steps[0], pulseId: null });
    }
    this.emitState();
  }

  setLoop(enabled) {
    this.loop = Boolean(enabled);
    this.emitState();
  }

  startWatch() {
    if (this.mode !== 'watch') return;
    if (this.isPlaying) return;
    const seq = this.getSequence();
    if (this.stepIndex >= seq.steps.length) {
      this.stepIndex = 0;
    }
    this.completed = false;
    this.isPlaying = true;
    this.emitState();
    this.runWatchTick();
  }

  pauseWatch() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearTimeout(this.timerId);
    this.timerId = null;
    this.emitState();
  }

  replayWatch() {
    this.pauseWatch();
    this.stepIndex = 0;
    this.completed = false;
    this.onHighlight({ guideId: null, pulseId: null });
    this.startWatch();
  }

  runWatchTick() {
    if (!this.isPlaying || this.mode !== 'watch') return;
    const seq = this.getSequence();
    if (this.stepIndex >= seq.steps.length) {
      if (this.loop && seq.steps.length) {
        this.stepIndex = 0;
      } else {
        this.isPlaying = false;
        this.completed = true;
        this.onHighlight({ guideId: null, pulseId: null });
        this.emitState();
        return;
      }
    }

    const targetId = seq.steps[this.stepIndex];
    this.onHighlight({ guideId: null, pulseId: targetId });
    this.stepIndex += 1;
    this.emitState();

    clearTimeout(this.flashTimerId);
    this.flashTimerId = setTimeout(() => {
      this.onHighlight({ guideId: null, pulseId: null });
    }, Math.max(240, seq.intervalMs - 140));

    const phraseEnd = (seq.title === '小星星' && (this.stepIndex === 7 || this.stepIndex === 14))
      || (seq.title === '两只老虎' && (this.stepIndex === 11 || this.stepIndex === 14));
    const beatLength = seq.beats?.[this.stepIndex - 1] ?? (phraseEnd ? 2 : 1);
    this.timerId = setTimeout(() => {
      this.runWatchTick();
    }, seq.intervalMs * beatLength);
  }

  /**
   * 跟着学模式输入判定：
   * - 按对当前亮键：返回 { accepted: true, completed } 并推进到下一键
   * - 按错其他键：返回 { accepted: false }，无反馈、不推进
   */
  handleLearnInput(targetId) {
    if (this.mode !== 'learn') return { accepted: false };
    const seq = this.getSequence();
    const expected = seq.steps[this.stepIndex];
    if (!expected || targetId !== expected) {
      return { accepted: false };
    }

    this.stepIndex += 1;
    if (this.stepIndex >= seq.steps.length) {
      this.completed = true;
      this.onHighlight({ guideId: null, pulseId: targetId });
      this.emitState();
      return { accepted: true, completed: true };
    }

    const nextId = seq.steps[this.stepIndex];
    this.onHighlight({ guideId: nextId, pulseId: targetId });
    this.emitState();
    return { accepted: true, completed: false };
  }

  restartLearn() {
    if (this.mode !== 'learn') return;
    this.stepIndex = 0;
    this.completed = false;
    const seq = this.getSequence();
    this.onHighlight({ guideId: seq.steps[0] || null, pulseId: null });
    this.emitState();
  }

  stopAndClear() {
    this.isPlaying = false;
    clearTimeout(this.timerId);
    clearTimeout(this.flashTimerId);
    this.timerId = null;
    this.flashTimerId = null;
    this.onHighlight({ guideId: null, pulseId: null });
  }

  emitState() {
    const seq = this.getSequence();
    this.onStateChange?.({
      instrument: this.instrument,
      mode: this.mode,
      isPlaying: this.isPlaying,
      stepIndex: this.stepIndex,
      totalSteps: seq.steps.length,
      title: seq.title,
      exampleIndex: this.exampleIndex,
      completed: this.completed,
      loop: this.loop,
      expectedId: this.mode === 'learn' && !this.completed ? seq.steps[this.stepIndex] : null,
    });
  }
}
