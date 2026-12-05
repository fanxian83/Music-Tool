import { PIANO_KEYS } from '../config/instruments.js';

function renderOctaveHtml(octave) {
  const whites = PIANO_KEYS.filter((k) => k.octave === octave && k.type === 'white');
  const blacks = PIANO_KEYS.filter((k) => k.octave === octave && k.type === 'black');
  const firstWhiteIdx = whites[0].whiteIndex;

  return `
    <div class="piano-octave" data-octave="${octave}">
      <span class="piano-octave-tag">${octave === 4 ? '中音区 (C4–B4)' : '高音区 (C5–B5)'}</span>
      <div class="piano-white-row">
        ${whites
          .map(
            (key) => `
              <button
                type="button"
                class="piano-key-white"
                data-note="${key.id}"
                style="--key-neon: ${key.neonColor}"
                aria-label="钢琴 ${key.id}"
              >
                <span class="piano-key-solfege">${key.solfege}</span>
                <span class="piano-key-note">${key.label}</span>
              </button>
            `
          )
          .join('')}
      </div>
      <div class="piano-black-layer">
        ${blacks
          .map((key) => {
            const localWhite = key.afterWhite - firstWhiteIdx;
            const leftPercent = ((localWhite + 1) / 7) * 100;
            return `
              <button
                type="button"
                class="piano-key-black"
                data-note="${key.id}"
                style="left: ${leftPercent.toFixed(2)}%"
                aria-label="钢琴黑键 ${key.id}"
              >
                <span>${key.label}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

/**
 * 钢琴交互舞台（C4–B5 双八度）：
 * - 横屏单排 14 白键 + 10 黑键
 * - 竖屏/窄屏自动折为上下两排，保证足够键宽
 * - 支持多指同时按与滑奏
 */
export function mountPianoStage(container, { onTrigger, allowGlissando }) {
  const keyMap = new Map();
  const activePointers = new Map(); // pointerId -> currentNoteId
  const pulseTimers = new Map();

  container.innerHTML = `
    <div class="instrument-canvas-wrap">
      <div class="piano-cabinet" role="group" aria-label="钢琴键盘演奏区">
        <div class="piano-top-rail">
          <span>双八度钢琴 · C4–B5</span>
          <span>支持多指与滑奏</span>
        </div>
        <div class="piano-rows">
          ${renderOctaveHtml(4)}
          ${renderOctaveHtml(5)}
        </div>
      </div>
    </div>
  `;

  const wrap = container.querySelector('.instrument-canvas-wrap');
  const cabinet = container.querySelector('.piano-cabinet');

  cabinet.querySelectorAll('[data-note]').forEach((el) => {
    keyMap.set(el.dataset.note, el);
  });

  function resolveNoteAtPoint(clientX, clientY) {
    const target = document.elementFromPoint(clientX, clientY);
    const btn = target?.closest?.('[data-note]');
    return btn && cabinet.contains(btn) ? btn.dataset.note : null;
  }

  cabinet.addEventListener('pointerdown', (e) => {
    const noteId = resolveNoteAtPoint(e.clientX, e.clientY);
    if (!noteId) return;
    e.preventDefault();
    activePointers.set(e.pointerId, noteId);
    onTrigger(noteId);
  });

  cabinet.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    if (!allowGlissando()) return;
    const noteId = resolveNoteAtPoint(e.clientX, e.clientY);
    const prev = activePointers.get(e.pointerId);
    if (noteId && noteId !== prev) {
      activePointers.set(e.pointerId, noteId);
      onTrigger(noteId);
    } else if (!noteId) {
      activePointers.set(e.pointerId, null);
    }
  });

  function releasePointer(e) {
    activePointers.delete(e.pointerId);
  }

  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);

  return {
    setTheme() {
      // 钢琴双外观主要通过 body[data-theme] CSS 变量控制
    },
    setWatchLocked(locked) {
      wrap.classList.toggle('is-watch-locked', locked);
    },
    pulse(noteId) {
      const el = keyMap.get(noteId);
      if (!el) return;
      el.classList.add('is-pressed', 'is-pulsing');
      clearTimeout(pulseTimers.get(noteId));
      pulseTimers.set(
        noteId,
        setTimeout(() => {
          el.classList.remove('is-pressed', 'is-pulsing');
        }, 230)
      );
    },
    setGuide(noteId) {
      keyMap.forEach((el, id) => {
        el.classList.toggle('is-guide', id === noteId);
      });
    },
    clearAll() {
      activePointers.clear();
      pulseTimers.forEach((t) => clearTimeout(t));
      pulseTimers.clear();
      keyMap.forEach((el) => {
        el.classList.remove('is-pressed', 'is-pulsing', 'is-guide');
      });
    },
    destroy() {
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
    },
  };
}
