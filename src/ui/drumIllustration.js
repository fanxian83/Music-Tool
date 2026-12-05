const parts = [
  ['hihat', '踩镲'],
  ['crash', '吊镲'],
  ['tom1', '高音通鼓'],
  ['tom2', '中音通鼓'],
  ['snare', '军鼓'],
  ['kick', '底鼓'],
];

export function mountDrumStage(container, { onTrigger }) {
  container.innerHTML = `
    <div class="instrument-canvas-wrap">
      <div class="illustrated-drums" role="group" aria-label="架子鼓演奏区">
        ${parts.map(([id, label]) => `
          <button type="button" class="illustrated-drum-hit" data-part="${id}" aria-label="${label}"></button>
        `).join('')}
      </div>
    </div>
  `;

  const wrap = container.querySelector('.instrument-canvas-wrap');
  const buttons = new Map();
  const timers = new Map();
  container.querySelectorAll('[data-part]').forEach((button) => {
    buttons.set(button.dataset.part, button);
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      onTrigger(button.dataset.part);
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onTrigger(button.dataset.part);
      }
    });
  });

  return {
    setTheme() {},
    setWatchLocked(locked) {
      wrap.classList.toggle('is-watch-locked', locked);
    },
    pulse(id) {
      const button = buttons.get(id);
      if (!button) return;
      button.classList.remove('is-pulsing');
      void button.offsetWidth;
      button.classList.add('is-pulsing');
      clearTimeout(timers.get(id));
      timers.set(id, setTimeout(() => button.classList.remove('is-pulsing'), 450));
    },
    setGuide(id) {
      buttons.forEach((button, part) => button.classList.toggle('is-guide', part === id));
    },
    clearAll() {
      timers.forEach(clearTimeout);
      timers.clear();
      buttons.forEach((button) => button.classList.remove('is-pulsing', 'is-guide'));
    },
  };
}
