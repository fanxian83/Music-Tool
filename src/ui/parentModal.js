import { THEMES } from '../config/themes.js';
import { getStorageBatchStatus } from '../storage/localStore.js';
import { getOfflinePreviewStatus } from '../offline/offlineStatus.js';

/**
 * 家长控制面板（长按右上角锁图标 1.5 秒进入）
 * 第 1 批提供双外观实时切换，并明确标示第 2~4 批待接入功能状态。
 */
export function renderParentModal(root, { isOpen, theme, audioStatus, onSelectTheme, onClose }) {
  if (!isOpen) {
    root.innerHTML = '';
    return;
  }

  const storageStatus = getStorageBatchStatus();
  const offlineStatus = getOfflinePreviewStatus();

  root.innerHTML = `
    <div class="parent-overlay" role="dialog" aria-modal="true" aria-labelledby="parent-modal-title">
      <div class="parent-card">
        <div class="parent-header">
          <div>
            <h2 id="parent-modal-title" class="parent-title">家长设置 · 前端预览</h2>
            <p class="parent-subtitle">已通过长按防误触门禁进入 · 退出后回到宝宝可操作界面</p>
          </div>
          <button type="button" class="parent-close-btn" data-action="close-parent">
            返回演奏界面
          </button>
        </div>

        <section class="parent-section">
          <h3 class="parent-section-title">
            外观切换
            <span class="roadmap-tag">第 1 批已可实时对比</span>
          </h3>
          <div class="theme-grid">
            ${Object.values(THEMES)
              .map(
                (item) => `
                  <button
                    type="button"
                    class="theme-option-card ${theme === item.id ? 'is-selected' : ''}"
                    data-theme-choice="${item.id}"
                  >
                    <div class="theme-swatch theme-swatch--${item.id}">
                      <span>${item.name}</span>
                      <span>${theme === item.id ? '当前使用' : item.badge}</span>
                    </div>
                    <div class="theme-option-name">${item.name}</div>
                    <div class="theme-option-desc">${item.shortDesc}</div>
                  </button>
                `
              )
              .join('')}
          </div>
        </section>

        <section class="parent-section">
          <h3 class="parent-section-title">玩法帮助</h3>
          <div class="roadmap-box">
            <p>自由玩可以随意点按乐器。看演奏会自动展示示范，点播放或暂停控制。跟着学时，按亮起的键才会进入下一步，按错没有反馈。</p>
            <p>当前是前端预览，播放和跟学展示亮键效果，声音与完整曲目将在后续接入。</p>
          </div>
        </section>

        <section class="parent-section">
          <h3 class="parent-section-title">
            尚未接入的功能状态说明
            <span class="roadmap-tag">按交接批次逐步接入</span>
          </h3>
          <div class="roadmap-grid">
            <div class="roadmap-box">
              <div class="roadmap-box-head">
                <span>音量与真实发声</span>
                <span class="roadmap-tag">第 2 批接入</span>
              </div>
              <p>${audioStatus}</p>
              <div class="volume-preview-row">
                <input type="range" min="0" max="100" value="80" disabled aria-label="音量滑块预览（暂未接入）" />
                <span class="roadmap-tag">80% 占位</span>
              </div>
            </div>

            <div class="roadmap-box">
              <div class="roadmap-box-head">
                <span>自动演奏与内置示范</span>
                <span class="roadmap-tag">第 2 批接入</span>
              </div>
              <p>当前「看演奏 / 跟着学」仅提供亮键与防误触逻辑示意，真实多音时序与内置曲目在第 2 批接入。</p>
            </div>

            <div class="roadmap-box">
              <div class="roadmap-box-head">
                <span>录制、命名与备份恢复</span>
                <span class="roadmap-tag">第 3 批接入</span>
              </div>
              <p>${storageStatus.customSongs}；${storageStatus.backupRestore}。</p>
            </div>

            <div class="roadmap-box">
              <div class="roadmap-box-head">
                <span>离线就绪与 iPad 引导式访问</span>
                <span class="roadmap-tag">第 4 批接入</span>
              </div>
              <p>${offlineStatus.label}。成品交付阶段将在 iPad 真机验证主屏幕启动与双层防误触。</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  root.querySelector('[data-action="close-parent"]').addEventListener('click', onClose);
  root.querySelector('.parent-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  });
  root.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectTheme(btn.dataset.themeChoice);
    });
  });
}
