import { INSTRUMENTS, MODES } from './config/instruments.js';
import { getThemeMeta } from './config/themes.js';
import { AudioEngineStub } from './audio/audioEngine.js';
import { PreviewPlayer } from './player/previewPlayer.js';
import { loadThemePreference, saveThemePreference } from './storage/localStore.js';
import { mountNavBar } from './ui/navBar.js';
import { mountDrumStage } from './ui/drumIllustration.js';
import { mountPianoStage } from './ui/pianoStage.js';
import { mountKalimbaStage } from './ui/kalimbaStage.js';
import { renderParentModal } from './ui/parentModal.js';

const navRoot = document.getElementById('top-nav');
const stageRoot = document.getElementById('stage-root');
const parentModalRoot = document.getElementById('parent-modal-root');
const toastRoot = document.getElementById('toast-root');

const audioEngine = new AudioEngineStub();

const state = {
  instrument: 'drum',
  mode: 'free',
  theme: loadThemePreference(),
  parentOpen: false,
  playerState: null,
};

let activeStageApi = null;
let statusStripEl = null;
let instrumentContainerEl = null;
let lastToastAt = 0;
let colorIndex = 0;

function showToast(message) {
  const now = Date.now();
  if (now - lastToastAt < 400) return;
  lastToastAt = now;
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.textContent = message;
  toastRoot.appendChild(item);
  setTimeout(() => {
    item.remove();
  }, 2250);
}

function getInstrumentMeta(id) {
  return INSTRUMENTS.find((item) => item.id === id) || INSTRUMENTS[0];
}

function getModeMeta(id) {
  return MODES.find((item) => item.id === id) || MODES[0];
}

const previewPlayer = new PreviewPlayer({
  onHighlight({ guideId, pulseId }) {
    if (!activeStageApi) return;
    if (pulseId) {
      showHit(pulseId);
    }
    activeStageApi.setGuide(guideId || null);
  },
  onStateChange(playerState) {
    state.playerState = playerState;
    activeStageApi?.setWatchLocked(state.mode === 'watch' && playerState.isPlaying);
    renderStatusStrip();
  },
});

function showHit(id) {
  activeStageApi?.pulse(id);
  const attribute = { drum: 'part', piano: 'note', kalimba: 'tine' }[state.instrument];
  const target = instrumentContainerEl?.querySelector(`[data-${attribute}="${CSS.escape(id)}"]`);
  if (!target) return;

  const stageRect = stageRoot.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const effect = document.createElement('div');
  effect.className = `hit-effect hit-effect--${state.instrument}`;
  effect.setAttribute('aria-hidden', 'true');
  effect.style.left = `${targetRect.left + targetRect.width / 2 - stageRect.left}px`;
  effect.style.top = `${targetRect.top + targetRect.height / 2 - stageRect.top}px`;
  colorIndex = (colorIndex + 1) % 4;
  stageRoot.dataset.hitColor = String(colorIndex);
  effect.innerHTML = `
    <span class="hit-effect__flash"></span>
    ${Array.from({ length: 3 }, (_, index) =>
      `<span class="hit-effect__ring" style="--delay:${index * 110}ms;--ring-color:hsl(${(colorIndex * 75 + index * 70) % 360} 100% 78%)"></span>`
    ).join('')}
    ${Array.from({ length: 16 }, (_, index) =>
      `<span class="hit-effect__spark ${index % 4 === 0 ? 'is-star' : index % 4 === 1 ? 'is-diamond' : index % 4 === 2 ? 'is-triangle' : ''}" style="--angle:${index * 22.5}deg;--distance:${65 + (index % 5) * 22}px;--color:hsl(${(index * 47 + colorIndex * 70) % 360} 100% 70%)"></span>`
    ).join('')}
  `;
  stageRoot.appendChild(effect);
  effect.addEventListener('animationend', (event) => {
    if (event.target === effect) effect.remove();
  });
}

function buildStageLayout() {
  stageRoot.innerHTML = `
    <div class="stage-status-strip" aria-label="当前预览状态"></div>
    <div class="instrument-stage"></div>
  `;
  statusStripEl = stageRoot.querySelector('.stage-status-strip');
  instrumentContainerEl = stageRoot.querySelector('.instrument-stage');
}

function renderStatusStrip() {
  if (!statusStripEl) return;
  const themeMeta = getThemeMeta(state.theme);
  const instMeta = getInstrumentMeta(state.instrument);
  const modeMeta = getModeMeta(state.mode);
  const p = state.playerState;

  let noteText = modeMeta.statusLabel;
  let actionsHtml = '';

  if (state.mode === 'free') {
    noteText = `${instMeta.name} · ${instMeta.subtitle}（点按看亮键/波纹；真实音色第 2 批接入）`;
  } else if (state.mode === 'watch' && p) {
    const progress = `${p.stepIndex}/${p.totalSteps}`;
    noteText = p.isPlaying
      ? `${p.title}（${progress}）· 播放示意期间触碰乐器无效`
      : p.completed
        ? `${p.title}（${progress}）· 示意完成，可重播或切换模式`
        : `${p.title}（${progress}）· 第 2 批接入真实音频与内置曲目`;
    actionsHtml = `
      <button type="button" class="mini-action-btn is-primary" data-watch-action="toggle">
        ${p.isPlaying ? '暂停示意' : '播放示意'}
      </button>
      <button type="button" class="mini-action-btn" data-watch-action="replay">重播</button>
    `;
  } else if (state.mode === 'learn' && p) {
    const progress = `${p.stepIndex}/${p.totalSteps}`;
    noteText = p.completed
      ? `${p.title}（${progress}）· 跟学示意完成！`
      : `${p.title}（${progress}）· 只按闪亮键才会推进，按错无反馈`;
    actionsHtml = `
      <button type="button" class="mini-action-btn" data-learn-action="restart">重新跟学</button>
    `;
  }

  statusStripEl.innerHTML = `
    <div class="stage-status-left">
      <span class="status-badge">
        <span class="status-dot"></span>
        第 1 批前端预览 · ${themeMeta.name}
      </span>
      <span class="status-note">${noteText}</span>
    </div>
    <div class="stage-status-actions">${actionsHtml}</div>
  `;

  statusStripEl.querySelector('[data-watch-action="toggle"]')?.addEventListener('click', () => {
    if (state.playerState?.isPlaying) {
      previewPlayer.pauseWatch();
    } else {
      previewPlayer.startWatch();
    }
  });

  statusStripEl.querySelector('[data-watch-action="replay"]')?.addEventListener('click', () => {
    previewPlayer.replayWatch();
  });

  statusStripEl.querySelector('[data-learn-action="restart"]')?.addEventListener('click', () => {
    previewPlayer.restartLearn();
  });
}

function handleInstrumentTrigger(targetId) {
  if (state.mode === 'watch') {
    // 看演奏模式下，播放期间触碰乐器不发声、不触发特效、不打断播放
    if (state.playerState?.isPlaying) {
      return;
    }
    // 暂停状态下仅允许预览当前点按反馈? 按文档要求「看演奏：触碰乐器不发声、不触发特效、不打断播放」，统一忽略乐器触碰
    return;
  }

  if (state.mode === 'learn') {
    const result = previewPlayer.handleLearnInput(targetId);
    if (!result.accepted) {
      // 按错不发声、不出特效、不推进
      return;
    }
    audioEngine.trigger(state.instrument, targetId);
    if (result.completed) {
      showToast('预览演示序列已全部按完！');
    }
    return;
  }

  // 自由玩模式
  showHit(targetId);
  audioEngine.trigger(state.instrument, targetId);
}

function mountCurrentInstrument() {
  activeStageApi?.clearAll?.();
  activeStageApi?.destroy?.();

  const handlers = {
    onTrigger: handleInstrumentTrigger,
    allowGlissando: () => state.mode === 'free',
  };

  if (state.instrument === 'drum') {
    activeStageApi = mountDrumStage(instrumentContainerEl, handlers);
  } else if (state.instrument === 'piano') {
    activeStageApi = mountPianoStage(instrumentContainerEl, handlers);
  } else {
    activeStageApi = mountKalimbaStage(instrumentContainerEl, handlers);
  }

  activeStageApi.setTheme(state.theme);
}

function syncBodyAttributes() {
  document.body.dataset.theme = state.theme;
  document.body.dataset.instrument = state.instrument;
  document.body.dataset.mode = state.mode;
}

function renderModal() {
  renderParentModal(parentModalRoot, {
    isOpen: state.parentOpen,
    theme: state.theme,
    audioStatus: audioEngine.getStatusText(),
    onSelectTheme(nextTheme) {
      state.theme = nextTheme;
      saveThemePreference(nextTheme);
      syncBodyAttributes();
      activeStageApi?.setTheme(nextTheme);
      renderStatusStrip();
      renderModal();
      showToast(`已切换为「${getThemeMeta(nextTheme).name}」`);
    },
    onClose() {
      state.parentOpen = false;
      renderModal();
    },
  });
}

buildStageLayout();

const navApi = mountNavBar(navRoot, {
  onSelectInstrument(nextInstrument) {
    if (nextInstrument === state.instrument) return;
    state.instrument = nextInstrument;
    syncBodyAttributes();
    navApi.update(state);
    mountCurrentInstrument();
    previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
  },
  onSelectMode(nextMode) {
    if (nextMode === state.mode) return;
    state.mode = nextMode;
    syncBodyAttributes();
    navApi.update(state);
    activeStageApi?.clearAll?.();
    previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
  },
  onOpenParent() {
    previewPlayer.pauseWatch();
    state.parentOpen = true;
    renderModal();
  },
  onShortPressLock() {
    showToast('防误触保护：请长按右上角锁图标 1.5 秒进入家长区');
  },
});

syncBodyAttributes();
navApi.update(state);
mountCurrentInstrument();
previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
