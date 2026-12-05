/**
 * 音频模块占位（第 1 批：仅提供结构化接口与未接入状态，真实 Web Audio 合成/采样将在第 2 批接入）
 */
export class AudioEngineStub {
  constructor() {
    this.ready = false;
    this.volume = 0.8;
    this.batchStatus = 'pending-batch-2';
  }

  getStatusText() {
    return '音频未接入（第 1 批前端预览 · 第 2 批接入真实发声）';
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value) || 0));
  }

  trigger(_instrument, _targetId) {
    // 第 1 批仅做视觉反馈与亮键示意，暂不发声
    return { played: false, reason: this.batchStatus };
  }
}
