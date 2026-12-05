/**
 * 架子鼓（6 件套立体舞台）
 * 结合参考图布局：左上踩镲、左下军鼓、中上左高音通鼓、中上右中音通鼓、中下底鼓、右上吊镲。
 * 支持彩光游乐场 & 真实外观两套造型与反馈效果。
 */
export function mountDrumStage(container, { onTrigger }) {
  const pulseTimers = new Map();

  container.innerHTML = `
    <div class="instrument-canvas-wrap">
      <svg class="drum-stage-svg" viewBox="0 0 960 600" role="group" aria-label="架子鼓演奏区">
        <defs>
          <!-- 彩光外壳渐变 -->
          <linearGradient id="neon-snare-shell" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff2d87"/>
            <stop offset="50%" stop-color="#ff5ca8"/>
            <stop offset="100%" stop-color="#d81b60"/>
          </linearGradient>
          <linearGradient id="neon-tom1-shell" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0288d1"/>
            <stop offset="50%" stop-color="#29b6f6"/>
            <stop offset="100%" stop-color="#0277bd"/>
          </linearGradient>
          <linearGradient id="neon-tom2-shell" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6a1b9a"/>
            <stop offset="50%" stop-color="#ab47bc"/>
            <stop offset="100%" stop-color="#5c1687"/>
          </linearGradient>
          <linearGradient id="neon-kick-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b2eb27"/>
            <stop offset="55%" stop-color="#8bc34a"/>
            <stop offset="100%" stop-color="#558b2f"/>
          </linearGradient>

          <!-- 真实胡桃木外壳渐变 -->
          <linearGradient id="wood-shell" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#4d2412"/>
            <stop offset="28%" stop-color="#8c4723"/>
            <stop offset="52%" stop-color="#a85b30"/>
            <stop offset="78%" stop-color="#76381b"/>
            <stop offset="100%" stop-color="#3c1a0c"/>
          </linearGradient>

          <!-- 鼓面渐变 -->
          <radialGradient id="neon-head" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="76%" stop-color="#eef3ff"/>
            <stop offset="100%" stop-color="#d2dcf8"/>
          </radialGradient>
          <radialGradient id="real-head" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#f8eedc"/>
            <stop offset="75%" stop-color="#eadbc2"/>
            <stop offset="100%" stop-color="#d2be9e"/>
          </radialGradient>

          <!-- 金属镲片渐变 -->
          <radialGradient id="cymbal-gold" cx="44%" cy="38%" r="58%">
            <stop offset="0%" stop-color="#fff4b8"/>
            <stop offset="35%" stop-color="#ffd54f"/>
            <stop offset="72%" stop-color="#e5a922"/>
            <stop offset="100%" stop-color="#b87c11"/>
          </radialGradient>

          <!-- 镀铬金属 -->
          <linearGradient id="chrome-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8b96a8"/>
            <stop offset="35%" stop-color="#eef4ff"/>
            <stop offset="68%" stop-color="#b5c0d4"/>
            <stop offset="100%" stop-color="#6b7688"/>
          </linearGradient>

          <!-- 彩光波纹 -->
          <radialGradient id="neon-ripple" cx="50%" cy="50%" r="50%">
            <stop offset="20%" stop-color="#00e5ff" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#ff4081" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#ffd740" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="real-ripple" cx="50%" cy="50%" r="50%">
            <stop offset="30%" stop-color="#ffe082" stop-opacity="0.88"/>
            <stop offset="75%" stop-color="#ffb74d" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#ffb74d" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- 地面软阴影 / 地毯感 -->
        <ellipse cx="480" cy="540" rx="380" ry="44" fill="rgba(0,0,0,0.28)" />

        <!-- 中央支架连接 -->
        <g stroke="url(#chrome-metal)" stroke-linecap="round" fill="none">
          <line x1="480" y1="210" x2="480" y2="295" stroke-width="14"/>
          <line x1="395" y1="230" x2="565" y2="230" stroke-width="12"/>
        </g>

        <!-- 1. 左上：踩镲 (Hi-Hat) -->
        <g class="drum-hit-target is-cymbal" data-part="hihat" tabindex="0" aria-label="踩镲">
          <!-- 支架 -->
          <line x1="158" y1="78" x2="158" y2="470" stroke="url(#chrome-metal)" stroke-width="11" stroke-linecap="round"/>
          <line x1="158" y1="395" x2="108" y2="480" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <line x1="158" y1="395" x2="206" y2="480" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <circle class="drum-foot" cx="106" cy="482" r="9"/>
          <circle class="drum-foot" cx="208" cy="482" r="9"/>
          <!-- 下片 & 上片 -->
          <ellipse cx="158" cy="184" rx="110" ry="38" fill="#c98e18" stroke="#9b6709" stroke-width="2"/>
          <ellipse cx="158" cy="166" rx="112" ry="40" fill="url(#cymbal-gold)" stroke="#ffeb99" stroke-width="2"/>
          <ellipse cx="158" cy="164" rx="34" ry="12" fill="#ffe587" opacity="0.65"/>
          <rect x="151" y="146" width="14" height="16" rx="5" fill="url(#chrome-metal)"/>
          <ellipse class="drum-ripple-ring" cx="158" cy="166" rx="118" ry="46" fill="none" stroke-width="9"/>
          <ellipse class="drum-guide-ring" cx="158" cy="166" rx="126" ry="52" fill="none" stroke-width="5"/>
          <text class="drum-part-label" x="158" y="232" text-anchor="middle">踩镲</text>
        </g>

        <!-- 2. 右上：吊镲 (Crash) -->
        <g class="drum-hit-target is-cymbal" data-part="crash" tabindex="0" aria-label="吊镲">
          <line x1="800" y1="115" x2="800" y2="478" stroke="url(#chrome-metal)" stroke-width="11" stroke-linecap="round"/>
          <line x1="800" y1="380" x2="740" y2="482" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <line x1="800" y1="380" x2="860" y2="482" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <circle class="drum-foot" cx="738" cy="484" r="9"/>
          <circle class="drum-foot" cx="862" cy="484" r="9"/>
          <ellipse cx="800" cy="154" rx="124" ry="46" fill="url(#cymbal-gold)" stroke="#ffe89c" stroke-width="2.2"/>
          <ellipse cx="800" cy="151" rx="38" ry="14" fill="#fff0ad" opacity="0.68"/>
          <rect x="793" y="133" width="14" height="16" rx="5" fill="url(#chrome-metal)"/>
          <ellipse class="drum-ripple-ring" cx="800" cy="154" rx="130" ry="52" fill="none" stroke-width="9"/>
          <ellipse class="drum-guide-ring" cx="800" cy="154" rx="138" ry="58" fill="none" stroke-width="5"/>
          <text class="drum-part-label" x="800" y="226" text-anchor="middle">吊镲</text>
        </g>

        <!-- 3. 中上左：高音通鼓 (Tom 1) -->
        <g class="drum-hit-target" data-part="tom1" tabindex="0" aria-label="高音通鼓">
          <path class="drum-shell drum-shell--tom1" d="M276 178 v86 a104 42 0 0 0 208 0 v-86 z"/>
          <ellipse class="drum-head-outer" cx="380" cy="178" rx="108" ry="44" fill="url(#chrome-metal)"/>
          <ellipse class="drum-head" cx="380" cy="178" rx="99" ry="38"/>
          <!-- 鼓耳 -->
          <rect x="288" y="200" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <rect x="374" y="216" width="12" height="38" rx="4" fill="url(#chrome-metal)"/>
          <rect x="462" y="200" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <ellipse class="drum-ripple-ring" cx="380" cy="178" rx="96" ry="36" fill="none" stroke-width="10"/>
          <ellipse class="drum-guide-ring" cx="380" cy="178" rx="116" ry="50" fill="none" stroke-width="5"/>
          <text class="drum-part-label" x="380" y="183" text-anchor="middle">高音通鼓</text>
        </g>

        <!-- 4. 中上右：中音通鼓 (Tom 2) -->
        <g class="drum-hit-target" data-part="tom2" tabindex="0" aria-label="中音通鼓">
          <path class="drum-shell drum-shell--tom2" d="M476 178 v86 a104 42 0 0 0 208 0 v-86 z"/>
          <ellipse class="drum-head-outer" cx="580" cy="178" rx="108" ry="44" fill="url(#chrome-metal)"/>
          <ellipse class="drum-head" cx="580" cy="178" rx="99" ry="38"/>
          <rect x="488" y="200" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <rect x="574" y="216" width="12" height="38" rx="4" fill="url(#chrome-metal)"/>
          <rect x="662" y="200" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <ellipse class="drum-ripple-ring" cx="580" cy="178" rx="96" ry="36" fill="none" stroke-width="10"/>
          <ellipse class="drum-guide-ring" cx="580" cy="178" rx="116" ry="50" fill="none" stroke-width="5"/>
          <text class="drum-part-label" x="580" y="183" text-anchor="middle">中音通鼓</text>
        </g>

        <!-- 5. 中下：底鼓 (Kick) -->
        <g class="drum-hit-target" data-part="kick" tabindex="0" aria-label="底鼓">
          <!-- 支腿 -->
          <line x1="364" y1="452" x2="328" y2="538" stroke="url(#chrome-metal)" stroke-width="13" stroke-linecap="round"/>
          <line x1="596" y1="452" x2="632" y2="538" stroke="url(#chrome-metal)" stroke-width="13" stroke-linecap="round"/>
          <circle class="drum-foot" cx="326" cy="542" r="11"/>
          <circle class="drum-foot" cx="634" cy="542" r="11"/>
          <!-- 鼓身与鼓框 -->
          <circle class="drum-shell drum-shell--kick" cx="480" cy="402" r="154"/>
          <circle cx="480" cy="402" r="144" fill="url(#chrome-metal)"/>
          <circle class="drum-head" cx="480" cy="402" r="134"/>
          <!-- 鼓耳 -->
          <rect x="473" y="250" width="14" height="22" rx="5" fill="url(#chrome-metal)"/>
          <rect x="473" y="532" width="14" height="22" rx="5" fill="url(#chrome-metal)"/>
          <rect x="330" y="395" width="22" height="14" rx="5" fill="url(#chrome-metal)"/>
          <rect x="608" y="395" width="22" height="14" rx="5" fill="url(#chrome-metal)"/>
          <circle class="drum-ripple-ring" cx="480" cy="402" r="130" fill="none" stroke-width="14"/>
          <circle class="drum-guide-ring" cx="480" cy="402" r="160" fill="none" stroke-width="6"/>
          <text class="drum-part-label" x="480" y="408" text-anchor="middle">底鼓</text>
        </g>

        <!-- 6. 左下：军鼓 (Snare) -->
        <g class="drum-hit-target" data-part="snare" tabindex="0" aria-label="军鼓">
          <!-- 军鼓架 -->
          <line x1="210" y1="420" x2="210" y2="496" stroke="url(#chrome-metal)" stroke-width="11" stroke-linecap="round"/>
          <line x1="210" y1="468" x2="156" y2="536" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <line x1="210" y1="468" x2="264" y2="536" stroke="url(#chrome-metal)" stroke-width="10" stroke-linecap="round"/>
          <circle class="drum-foot" cx="154" cy="540" r="10"/>
          <circle class="drum-foot" cx="266" cy="540" r="10"/>
          <!-- 鼓身 -->
          <path class="drum-shell drum-shell--snare" d="M96 348 v72 a114 48 0 0 0 228 0 v-72 z"/>
          <ellipse cx="210" cy="348" rx="118" ry="50" fill="url(#chrome-metal)"/>
          <ellipse class="drum-head" cx="210" cy="348" rx="108" ry="44"/>
          <rect x="108" y="370" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <rect x="204" y="388" width="12" height="36" rx="4" fill="url(#chrome-metal)"/>
          <rect x="301" y="370" width="11" height="36" rx="4" fill="url(#chrome-metal)"/>
          <ellipse class="drum-ripple-ring" cx="210" cy="348" rx="105" ry="42" fill="none" stroke-width="10"/>
          <ellipse class="drum-guide-ring" cx="210" cy="348" rx="126" ry="56" fill="none" stroke-width="5"/>
          <text class="drum-part-label" x="210" y="354" text-anchor="middle">军鼓</text>
        </g>
      </svg>
    </div>
  `;

  const wrap = container.querySelector('.instrument-canvas-wrap');
  const partMap = new Map();
  container.querySelectorAll('.drum-hit-target').forEach((el) => {
    partMap.set(el.dataset.part, el);

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      onTrigger(el.dataset.part);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTrigger(el.dataset.part);
      }
    });
  });

  function applyThemeStyles(theme) {
    const isNeon = theme === 'neon';
    container.querySelector('.drum-shell--snare').setAttribute('fill', isNeon ? 'url(#neon-snare-shell)' : 'url(#wood-shell)');
    container.querySelector('.drum-shell--tom1').setAttribute('fill', isNeon ? 'url(#neon-tom1-shell)' : 'url(#wood-shell)');
    container.querySelector('.drum-shell--tom2').setAttribute('fill', isNeon ? 'url(#neon-tom2-shell)' : 'url(#wood-shell)');
    container.querySelector('.drum-shell--kick').setAttribute('fill', isNeon ? 'url(#neon-kick-shell)' : 'url(#wood-shell)');

    container.querySelectorAll('.drum-head').forEach((head) => {
      head.setAttribute('fill', isNeon ? 'url(#neon-head)' : 'url(#real-head)');
    });
    container.querySelectorAll('.drum-foot').forEach((foot) => {
      foot.setAttribute('fill', isNeon ? '#aeea00' : '#262321');
    });
    container.querySelectorAll('.drum-ripple-ring').forEach((ring) => {
      ring.setAttribute('stroke', isNeon ? '#00e5ff' : '#ffbe55');
    });
    container.querySelectorAll('.drum-guide-ring').forEach((ring) => {
      ring.setAttribute('stroke', isNeon ? '#00e5ff' : '#ffbe55');
    });
    container.querySelectorAll('.drum-part-label').forEach((label) => {
      label.setAttribute('fill', isNeon ? '#2c2368' : '#53341d');
    });
  }

  return {
    setTheme(theme) {
      applyThemeStyles(theme);
    },
    setWatchLocked(locked) {
      wrap.classList.toggle('is-watch-locked', locked);
    },
    pulse(partId) {
      const el = partMap.get(partId);
      if (!el) return;
      el.classList.remove('is-pressed', 'is-pulsing');
      // 触发重排以重新播放波纹动画
      void el.getBoundingClientRect();
      el.classList.add('is-pressed', 'is-pulsing');
      clearTimeout(pulseTimers.get(partId));
      pulseTimers.set(
        partId,
        setTimeout(() => {
          el.classList.remove('is-pressed', 'is-pulsing');
        }, 240)
      );
    },
    setGuide(partId) {
      partMap.forEach((el, id) => {
        el.classList.toggle('is-guide', id === partId);
      });
    },
    clearAll() {
      pulseTimers.forEach((t) => clearTimeout(t));
      pulseTimers.clear();
      partMap.forEach((el) => {
        el.classList.remove('is-pressed', 'is-pulsing', 'is-guide');
      });
    },
  };
}
