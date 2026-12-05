import { KALIMBA_TINES, KALIMBA_TUNINGS, transposeKalimbaNote } from '../config/instruments.js';

/**
 * 拇指琴交互舞台（标准 17 键：中间最长、两侧逐渐缩短）
 * 支持横竖屏自适应琴面、多指拨弦与滑奏。
 */
export function mountKalimbaStage(container, { onTrigger, allowGlissando, tuning, onSelectTuning }) {
  const tineMap = new Map();
  const activePointers = new Map();
  const pulseTimers = new Map();

  container.innerHTML = `
    <div class="instrument-canvas-wrap">
      <div class="kalimba-stage">
        <div class="kalimba-board" role="group" aria-label="17 键拇指琴演奏区">
          <div class="kalimba-soundhole" aria-hidden="true"></div>
          <div class="kalimba-bridge" aria-hidden="true">
            <span class="kalimba-screw"></span>
            <span class="kalimba-screw"></span>
            <span class="kalimba-screw"></span>
            <span class="kalimba-screw"></span>
          </div>
          <div class="kalimba-tines-row">
            ${KALIMBA_TINES.map(
              (tine) => `
                <button
                  type="button"
                  class="kalimba-tine-slot"
                  data-tine="${tine.id}"
                  style="--tine-ratio: ${tine.lengthRatio}; --tine-neon: ${tine.neonColor}"
                  aria-label="拇指琴 ${tine.note}"
                >
                  <span class="kalimba-tine-bar">
                    <span class="kalimba-tine-jianpu">${tine.jianpu}</span>
                    <span class="kalimba-tine-note">${tine.note}</span>
                  </span>
                  <span class="kalimba-touch-cue" aria-hidden="true"></span>
                </button>
              `
            ).join('')}
          </div>
          <div class="kalimba-tunings" role="group" aria-label="拇指琴调性">
            ${Object.keys(KALIMBA_TUNINGS).map((key) => `<button type="button" class="kalimba-tuning-btn" data-tuning="${key}" aria-pressed="false">${key}调</button>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('.instrument-canvas-wrap');
  const board = container.querySelector('.kalimba-board');

  board.querySelectorAll('[data-tine]').forEach((el) => {
    tineMap.set(el.dataset.tine, el);
  });

  function setTuning(key) {
    tineMap.forEach((el, id) => {
      const note = transposeKalimbaNote(id, key);
      el.querySelector('.kalimba-tine-note').textContent = note;
      el.setAttribute('aria-label', `拇指琴 ${note}`);
    });
    board.querySelectorAll('[data-tuning]').forEach((button) => {
      const selected = button.dataset.tuning === key;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  setTuning(tuning);
  board.querySelectorAll('[data-tuning]').forEach((button) => {
    button.addEventListener('click', () => onSelectTuning(button.dataset.tuning));
  });

  function resolveTineAtPoint(clientX, clientY) {
    const target = document.elementFromPoint(clientX, clientY);
    const slot = target?.closest?.('[data-tine]');
    return slot && board.contains(slot) ? slot.dataset.tine : null;
  }

  board.addEventListener('pointerdown', (e) => {
    const tineId = resolveTineAtPoint(e.clientX, e.clientY);
    if (!tineId) return;
    e.preventDefault();
    activePointers.set(e.pointerId, tineId);
    onTrigger(tineId);
  });

  board.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    if (!allowGlissando()) return;
    const tineId = resolveTineAtPoint(e.clientX, e.clientY);
    const prev = activePointers.get(e.pointerId);
    if (tineId && tineId !== prev) {
      activePointers.set(e.pointerId, tineId);
      onTrigger(tineId);
    } else if (!tineId) {
      activePointers.set(e.pointerId, null);
    }
  });

  function releasePointer(e) {
    activePointers.delete(e.pointerId);
  }

  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);

  return {
    setTuning,
    setTheme() {},
    setWatchLocked(locked) {
      wrap.classList.toggle('is-watch-locked', locked);
    },
    pulse(tineId) {
      const el = tineMap.get(tineId);
      if (!el) return;
      el.classList.remove('is-pressed', 'is-pulsing');
      void el.getBoundingClientRect();
      el.classList.add('is-pressed', 'is-pulsing');
      clearTimeout(pulseTimers.get(tineId));
      pulseTimers.set(
        tineId,
        setTimeout(() => {
          el.classList.remove('is-pressed', 'is-pulsing');
        }, 280)
      );
    },
    setGuide(tineId) {
      tineMap.forEach((el, id) => {
        el.classList.toggle('is-guide', id === tineId);
      });
    },
    clearAll() {
      activePointers.clear();
      pulseTimers.forEach((t) => clearTimeout(t));
      pulseTimers.clear();
      tineMap.forEach((el) => {
        el.classList.remove('is-pressed', 'is-pulsing', 'is-guide');
      });
    },
    destroy() {
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
    },
  };
}
