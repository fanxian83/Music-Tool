import { INSTRUMENTS, MODES, KALIMBA_TUNINGS } from '../config/instruments.js';

const LONG_PRESS_MS = 1500;
const RING_CIRCUMFERENCE = 176;

function renderInstrumentIcon(id) {
  if (id === 'piano') {
    return `
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <rect x="3" y="6" width="30" height="24" rx="5" fill="#ffffff" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"/>
        <line x1="13" y1="6" x2="13" y2="30" stroke="#cdd4ec" stroke-width="1.4"/>
        <line x1="23" y1="6" x2="23" y2="30" stroke="#cdd4ec" stroke-width="1.4"/>
        <rect x="9.5" y="6" width="5.5" height="14" rx="1.6" fill="#232844"/>
        <rect x="20.5" y="6" width="5.5" height="14" rx="1.6" fill="#232844"/>
      </svg>
    `;
  }
  if (id === 'drum') {
    return `
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <ellipse cx="18" cy="24" rx="11" ry="4.5" fill="#d82775"/>
        <rect x="7" y="13" width="22" height="11" fill="#ff3d9a"/>
        <ellipse cx="18" cy="13" rx="11" ry="4.5" fill="#ffe6f3" stroke="#e4ebff" stroke-width="1.6"/>
        <line x1="10" y1="15.5" x2="10" y2="25.5" stroke="#dce4ff" stroke-width="1.6"/>
        <line x1="18" y1="17" x2="18" y2="27.5" stroke="#dce4ff" stroke-width="1.6"/>
        <line x1="26" y1="15.5" x2="26" y2="25.5" stroke="#dce4ff" stroke-width="1.6"/>
        <line x1="9" y1="6.5" x2="16" y2="12" stroke="#ffd54f" stroke-width="2" stroke-linecap="round"/>
        <line x1="27" y1="6.5" x2="20" y2="12" stroke="#ffd54f" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="7" y="4" width="22" height="28" rx="6" fill="#e57a3c" stroke="#ffbe85" stroke-width="1.4"/>
      <circle cx="18" cy="22" r="4.5" fill="#6b2e13"/>
      <rect x="9" y="8" width="18" height="2.4" rx="1.2" fill="#e6ecf5"/>
      <rect x="11" y="7" width="1.8" height="9" rx="0.9" fill="#f5f8ff"/>
      <rect x="14" y="7" width="1.8" height="11" rx="0.9" fill="#f5f8ff"/>
      <rect x="17.1" y="7" width="1.8" height="13" rx="0.9" fill="#f5f8ff"/>
      <rect x="20.2" y="7" width="1.8" height="11" rx="0.9" fill="#f5f8ff"/>
      <rect x="23.2" y="7" width="1.8" height="9" rx="0.9" fill="#f5f8ff"/>
    </svg>
  `;
}

function renderLockIcon() {
  return `
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path d="M7.5 10V7.8a4.5 4.5 0 0 1 9 0V10" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
      <rect x="5" y="10" width="14" height="10.5" rx="3" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/>
      <circle cx="12" cy="15.2" r="1.4" fill="currentColor"/>
    </svg>
  `;
}

/**
 * 顶部独立导航栏组件：
 * - 左侧：三件乐器切换
 * - 中间：三种模式切换（自由玩 / 看演奏 / 跟着学）
 * - 右侧：家长锁（长按 1.5 秒开启，防止宝宝误触）
 */
export function mountNavBar(container, { onSelectInstrument, onSelectMode, onSelectTuning, onSelectOrientation, onOpenParent, onShortPressLock, onCheckUpdate }) {
  let holdFrame = null;
  let holdStart = 0;
  let holdTriggered = false;
  let activePointerId = null;

  container.innerHTML = `
    <section class="menu-group">
      <h2 class="menu-group-title">乐器</h2>
      <div class="nav-instruments" role="tablist" aria-label="切换乐器">
      ${INSTRUMENTS.map(
        (inst) => `
          <button
            type="button"
            class="nav-instrument-btn"
            data-instrument="${inst.id}"
            aria-label="切换到${inst.name}"
          >
            <span class="nav-instrument-icon">${renderInstrumentIcon(inst.id)}</span>
            <span class="nav-instrument-label">${inst.name}</span>
          </button>
        `
      ).join('')}
      </div>
    </section>

    <section class="menu-group nav-tuning-group" hidden>
      <h2 class="menu-group-title">拇指琴调性</h2>
      <div class="nav-tunings" role="group" aria-label="拇指琴调性">
        ${Object.keys(KALIMBA_TUNINGS).map((key) => `<button type="button" class="orientation-btn" data-tuning="${key}" aria-pressed="false">${key}调</button>`).join('')}
      </div>
    </section>
    <section class="menu-group">
      <h2 class="menu-group-title">玩法</h2>
      <div class="nav-modes" role="tablist" aria-label="切换玩法模式">
      ${MODES.map(
        (mode) => `
          <button
            type="button"
            class="nav-mode-btn"
            data-mode="${mode.id}"
          >
            ${mode.name}
          </button>
        `
      ).join('')}
      </div>
    </section>
    <section class="menu-group">
      <h2 class="menu-group-title">画面方向</h2>
      <div class="nav-orientation" aria-label="选择画面方向">
        <button type="button" class="orientation-btn" data-orientation-choice="landscape">横屏</button>
        <button type="button" class="orientation-btn" data-orientation-choice="portrait">竖屏</button>
      </div>
    </section>
    <div class="nav-parent-wrap">
      <button type="button" class="parent-lock-btn" aria-label="长按 1.5 秒进入家长设置" title="长按 1.5 秒进入家长设置">
        <span class="parent-lock-icon">
          <svg class="parent-lock-ring" viewBox="0 0 62 62" aria-hidden="true">
            <circle cx="31" cy="31" r="28"></circle>
          </svg>
          ${renderLockIcon()}
        </span>
        <span class="parent-lock-copy"><strong>家长设置</strong><small>长按进入</small></span>
      </button>
    </div>
    <div class="app-update">
      <span>版本 v14</span>
      <button type="button" class="app-update-btn">检查更新</button>
      <span class="app-update-status" aria-live="polite"></span>
    </div>
  `;

  const instButtons = [...container.querySelectorAll('.nav-instrument-btn')];
  const modeButtons = [...container.querySelectorAll('.nav-mode-btn')];
  const orientationButtons = [...container.querySelectorAll('.orientation-btn')];
  const tuningGroup = container.querySelector('.nav-tuning-group');
  const tuningButtons = [...container.querySelectorAll('[data-tuning]')];
  tuningButtons.forEach((btn) => btn.addEventListener('click', () => onSelectTuning(btn.dataset.tuning)));
  const lockBtn = container.querySelector('.parent-lock-btn');
  const ringCircle = lockBtn.querySelector('circle');
  const updateButton = container.querySelector('.app-update-btn');
  const updateStatus = container.querySelector('.app-update-status');
  updateButton.addEventListener('click', () => onCheckUpdate(updateButton, updateStatus));

  instButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectInstrument(btn.dataset.instrument);
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectMode(btn.dataset.mode);
    });
  });
  orientationButtons.forEach((btn) => {
    btn.addEventListener('click', () => onSelectOrientation(btn.dataset.orientationChoice));
  });

  function cancelHold(showHint = false) {
    if (holdFrame) {
      cancelAnimationFrame(holdFrame);
      holdFrame = null;
    }
    const elapsed = performance.now() - holdStart;
    activePointerId = null;
    lockBtn.classList.remove('is-holding');
    ringCircle.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    if (showHint && !holdTriggered && elapsed < LONG_PRESS_MS) {
      onShortPressLock?.();
    }
  }

  function tickHold(now) {
    const progress = Math.min(1, (now - holdStart) / LONG_PRESS_MS);
    ringCircle.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
    if (progress >= 1) {
      holdTriggered = true;
      cancelHold(false);
      onOpenParent();
      return;
    }
    holdFrame = requestAnimationFrame(tickHold);
  }

  lockBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    lockBtn.setPointerCapture?.(e.pointerId);
    holdTriggered = false;
    holdStart = performance.now();
    lockBtn.classList.add('is-holding');
    holdFrame = requestAnimationFrame(tickHold);
  });

  lockBtn.addEventListener('pointerup', (e) => {
    if (e.pointerId !== activePointerId) return;
    cancelHold(true);
  });

  lockBtn.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== activePointerId) return;
    cancelHold(false);
  });

  lockBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  // 支持键盘辅助无障碍操作（回车/空格直接触发或测试）
  lockBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenParent();
    }
  });

  return {
    update({ instrument, mode, orientation, kalimbaTuning }) {
      tuningGroup.hidden = instrument !== 'kalimba';
      tuningButtons.forEach((btn) => {
        const active = btn.dataset.tuning === kalimbaTuning;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      instButtons.forEach((btn) => {
        const active = btn.dataset.instrument === instrument;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      modeButtons.forEach((btn) => {
        const active = btn.dataset.mode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      orientationButtons.forEach((btn) => {
        if (!btn.dataset.orientationChoice) return;
        const active = btn.dataset.orientationChoice === orientation;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    },
  };
}
