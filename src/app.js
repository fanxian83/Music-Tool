import { getThemeMeta } from './config/themes.js';
import { AudioEngine } from './audio/audioEngine.js';
import { EXAMPLE_SEQUENCES, KALIMBA_TUNINGS, transposeKalimbaNote } from './config/instruments.js';
import { PreviewPlayer } from './player/previewPlayer.js';
import { loadThemePreference, saveThemePreference } from './storage/localStore.js';
import { mountNavBar } from './ui/navBar.js';
import { mountDrumStage } from './ui/drumIllustration.js';
import { mountPianoStage } from './ui/pianoStage.js';
import { mountKalimbaStage } from './ui/kalimbaStage.js';
import { renderParentModal } from './ui/parentModal.js';
import { checkForUpdates, getOfflinePreviewStatus, prepareOffline } from './offline/offlineStatus.js';

const navRoot = document.getElementById('top-nav');
const menuToggle = document.getElementById('menu-toggle');
const stageRoot = document.getElementById('stage-root');
const parentModalRoot = document.getElementById('parent-modal-root');
const toastRoot = document.getElementById('toast-root');

const audioEngine = new AudioEngine();

const state = {
  instrument: 'drum',
  mode: 'free',
  theme: loadThemePreference(),
  parentOpen: false,
  playerState: null,
  orientation: loadOrientation(),
  kalimbaTuning: loadKalimbaTuning(),
};

let activeStageApi = null;
let statusStripEl = null;
let instrumentContainerEl = null;
let lastToastAt = 0;
let colorIndex = 0;
let playbackRequest = 0;

function loadKalimbaTuning() {
  try {
    const saved = localStorage.getItem('kids-music-tool:kalimba-tuning');
    return Object.hasOwn(KALIMBA_TUNINGS, saved) ? saved : 'C';
  } catch { return 'C'; }
}

function loadOrientation() {
  try {
    return localStorage.getItem('kids-music-tool:orientation') === 'portrait' ? 'portrait' : 'landscape';
  } catch {
    return 'landscape';
  }
}

function applyOrientation() {
  const physicalLandscape = window.innerWidth > window.innerHeight;
  const desiredLandscape = state.orientation === 'landscape';
  document.body.dataset.orientation = state.orientation;
  document.body.dataset.rotation = physicalLandscape === desiredLandscape
    ? 'none' : desiredLandscape ? 'clockwise' : 'counterclockwise';
}

window.addEventListener('resize', applyOrientation);

function playSound(id) {
  const note = state.instrument === 'kalimba' ? transposeKalimbaNote(id, state.kalimbaTuning) : id;
  audioEngine.trigger(state.instrument, note).catch(() => showToast('音色加载失败，请检查网络后重试'));
}

function setMenuOpen(open) {
  navRoot.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '关闭乐器和玩法菜单' : '打开乐器和玩法菜单');
}

menuToggle.addEventListener('click', () => setMenuOpen(navRoot.hidden));
document.addEventListener('pointerdown', (event) => {
  if (!navRoot.hidden && !navRoot.contains(event.target) && !menuToggle.contains(event.target)) {
    setMenuOpen(false);
  }
});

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

const previewPlayer = new PreviewPlayer({
  onHighlight({ guideId, pulseId }) {
    if (!activeStageApi) return;
    if (pulseId) {
      showHit(pulseId);
      if (state.mode === 'watch') playSound(pulseId);
    }
    activeStageApi.setGuide(guideId || null);
  },
  onStateChange(playerState) {
    const previous = state.playerState;
    state.playerState = playerState;
    activeStageApi?.setWatchLocked(state.mode === 'watch' && playerState.isPlaying);
    if (playerState.mode === 'watch' && previous?.mode === 'watch'
      && previous.instrument === playerState.instrument && previous.exampleIndex === playerState.exampleIndex
      && previous.isPlaying === playerState.isPlaying && previous.loop === playerState.loop
      && previous.completed === playerState.completed) return;
    renderStatusStrip();
  },
});

function pauseForBackground() {
  playbackRequest += 1;
  previewPlayer.pauseWatch();
  audioEngine.stopAll();
  activeStageApi?.clearAll();
  if (state.mode === 'learn') activeStageApi?.setGuide(state.playerState?.expectedId || null);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseForBackground();
});
window.addEventListener('pagehide', pauseForBackground);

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
  const rotation = document.body.dataset.rotation;
  const whiteKey = state.instrument === 'piano' && target.classList.contains('piano-key-white');
  const centerX = targetRect.left + targetRect.width * (whiteKey && rotation === 'clockwise' ? 0.2 : whiteKey && rotation === 'counterclockwise' ? 0.8 : 0.5);
  const centerY = targetRect.top + targetRect.height * (whiteKey && rotation === 'none' ? 0.8 : 0.5);
  const left = rotation === 'clockwise' ? centerY - stageRect.top
    : rotation === 'counterclockwise' ? stageRect.bottom - centerY : centerX - stageRect.left;
  const top = rotation === 'clockwise' ? stageRect.right - centerX
    : rotation === 'counterclockwise' ? centerX - stageRect.left : centerY - stageRect.top;
  effect.style.left = `${left}px`;
  effect.style.top = `${top}px`;
  colorIndex = (colorIndex + 1) % 4;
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
    <div class="instrument-stage"></div>
  `;
  instrumentContainerEl = stageRoot.querySelector('.instrument-stage');
}

function renderStatusStrip() {
  if (!statusStripEl) return;
  const p = state.playerState;

  let noteText = '';
  let actionsHtml = '';

  if (state.mode === 'free') {
    noteText = '';
  } else if (state.mode === 'watch' && p) {
    actionsHtml = `
      <button type="button" class="mini-action-btn is-primary" data-watch-action="toggle">
        ${p.isPlaying ? '暂停' : '播放'}
      </button>
      <button type="button" class="mini-action-btn" data-watch-action="replay">重播</button>
      <button type="button" class="mini-action-btn ${p.loop ? 'is-primary' : ''}" data-watch-action="loop" aria-pressed="${p.loop}">循环${p.loop ? '开' : '关'}</button>
    `;
  } else if (state.mode === 'learn' && p) {
    const progress = `${p.stepIndex}/${p.totalSteps}`;
    noteText = p.completed ? `完成 · ${progress}` : progress;
    actionsHtml = `
      <button type="button" class="mini-action-btn" data-learn-action="restart">开始跟学</button>
    `;
  }

  statusStripEl.innerHTML = `
    <div class="stage-status-left">
      ${p && state.mode !== 'free' ? `<details class="example-picker">
        <summary aria-label="选择示范曲目">${EXAMPLE_SEQUENCES[state.instrument][p.exampleIndex].title}</summary>
        <div class="example-options" aria-label="示范曲目列表">
        ${EXAMPLE_SEQUENCES[state.instrument].map((example, index) =>
          `<button type="button" class="example-option ${index === p.exampleIndex ? 'is-active' : ''}" data-example-index="${index}" aria-pressed="${index === p.exampleIndex}">${example.title}</button>`
        ).join('')}
        </div>
      </details>` : ''}
      <span class="status-note">${noteText}</span>
    </div>
    <div class="stage-status-actions">${actionsHtml}</div>
  `;

  statusStripEl.querySelectorAll('[data-example-index]').forEach((button) => button.addEventListener('click', () => {
    playbackRequest += 1;
    audioEngine.stopAll();
    previewPlayer.selectExample(Number(button.dataset.exampleIndex));
  }));

  async function startWatch(replay) {
    const request = ++playbackRequest;
    const instrument = state.instrument;
    const button = statusStripEl.querySelector('[data-watch-action="toggle"]');
    if (button) {
      button.disabled = true;
      button.textContent = '加载中';
    }
    try {
      await audioEngine.prepare(instrument);
      if (request !== playbackRequest || state.mode !== 'watch' || state.instrument !== instrument) return;
      if (replay) previewPlayer.replayWatch();
      else previewPlayer.startWatch();
      setMenuOpen(false);
    } catch {
      if (request === playbackRequest) {
        renderStatusStrip();
        showToast('音色加载失败，请检查网络后重试');
      }
    }
  }

  statusStripEl.querySelector('[data-watch-action="toggle"]')?.addEventListener('click', () => {
    if (state.playerState?.isPlaying) {
      playbackRequest += 1;
      previewPlayer.pauseWatch();
      audioEngine.stopAll();
    } else {
      startWatch(false);
    }
  });

  statusStripEl.querySelector('[data-watch-action="replay"]')?.addEventListener('click', () => {
    previewPlayer.pauseWatch();
    audioEngine.stopAll();
    startWatch(true);
  });

  statusStripEl.querySelector('[data-watch-action="loop"]')?.addEventListener('click', () => {
    previewPlayer.setLoop(!state.playerState.loop);
  });

  statusStripEl.querySelector('[data-learn-action="restart"]')?.addEventListener('click', () => {
    previewPlayer.restartLearn();
    setMenuOpen(false);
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
    playSound(targetId);
    if (result.completed) {
      showToast('演奏完成！');
    }
    return;
  }

  // 自由玩模式
  showHit(targetId);
  playSound(targetId);
}

function mountCurrentInstrument() {
  activeStageApi?.clearAll?.();
  activeStageApi?.destroy?.();

  const handlers = {
    onTrigger: handleInstrumentTrigger,
    allowGlissando: () => state.mode === 'free',
    tuning: state.kalimbaTuning,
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
  async onCheckUpdate(button, message) {
    button.disabled = true;
    message.textContent = '正在检查…';
    try {
      const result = await checkForUpdates();
      if (result === 'updated') {
        message.textContent = '更新完成，正在重新打开…';
        window.location.reload();
      } else {
        message.textContent = '已是最新版本';
      }
    } catch {
      message.textContent = '检查失败，请确认网络和代理后重试';
    } finally {
      button.disabled = false;
    }
  },
  onSelectInstrument(nextInstrument) {
    if (nextInstrument === state.instrument) return;
    playbackRequest += 1;
    audioEngine.stopAll();
    state.instrument = nextInstrument;
    syncBodyAttributes();
    navApi.update(state);
    mountCurrentInstrument();
    previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
  },
  onSelectMode(nextMode) {
    if (nextMode === state.mode) return;
    playbackRequest += 1;
    audioEngine.stopAll();
    state.mode = nextMode;
    syncBodyAttributes();
    navApi.update(state);
    activeStageApi?.clearAll?.();
    previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
  },
  onSelectTuning(key) {
    if (!Object.hasOwn(KALIMBA_TUNINGS, key) || key === state.kalimbaTuning) return;
    playbackRequest += 1;
    previewPlayer.pauseWatch();
    audioEngine.stopAll();
    state.kalimbaTuning = key;
    try { localStorage.setItem('kids-music-tool:kalimba-tuning', key); } catch {}
    activeStageApi?.setTuning(key);
    navApi.update(state);
  },
  onSelectOrientation(nextOrientation) {
    state.orientation = nextOrientation;
    try {
      localStorage.setItem('kids-music-tool:orientation', nextOrientation);
    } catch {
      // 受限存储时仍在当前页面保留选择。
    }
    applyOrientation();
    navApi.update(state);
    setMenuOpen(false);
  },
  onOpenParent() {
    playbackRequest += 1;
    setMenuOpen(false);
    previewPlayer.pauseWatch();
    audioEngine.stopAll();
    state.parentOpen = true;
    renderModal();
  },
  onShortPressLock() {
    showToast('请长按菜单里的锁图标 1.5 秒进入家长区');
  },
});

statusStripEl = document.createElement('div');
statusStripEl.className = 'stage-status-strip';
statusStripEl.setAttribute('aria-label', '演奏进度与控制');
navRoot.querySelector('.nav-modes').closest('.menu-group').appendChild(statusStripEl);

syncBodyAttributes();
applyOrientation();
navApi.update(state);
mountCurrentInstrument();
previewPlayer.setContext({ instrument: state.instrument, mode: state.mode });
prepareOffline(() => {
  if (state.parentOpen) renderModal();
  if (window.isSecureContext) showToast(getOfflinePreviewStatus().label);
});
