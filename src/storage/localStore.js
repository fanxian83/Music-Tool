import { DEFAULT_THEME_ID, THEMES } from '../config/themes.js';

const THEME_STORAGE_KEY = 'kids-music-tool:preview-theme';

/**
 * 本机存储模块（第 1 批：仅保存预览期外观偏好；第 3 批将接入音量持久化、自定义曲目与导入导出备份）
 */
export function loadThemePreference() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && THEMES[saved]) return saved;
  } catch {
    // 隐私模式或受限环境下回退默认值
  }
  return DEFAULT_THEME_ID;
}

export function saveThemePreference(themeId) {
  if (!THEMES[themeId]) return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // 忽略受限存储异常
  }
}

export function getStorageBatchStatus() {
  return {
    customSongs: '未接入（第 3 批接入录制、命名、替换与删除）',
    backupRestore: '未接入（第 3 批接入 JSON 导出与导入校验）',
    settingsPersistence: '第 1 批仅临时记忆外观切换，完整设置持久化于第 3 批完成',
  };
}
