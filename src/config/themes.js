/**
 * 两套视觉外观配置
 * 默认采用「彩光游乐场」（neon），可选「真实外观」（realistic）。
 */
export const THEMES = {
  neon: {
    id: 'neon',
    name: '彩光游乐场',
    shortDesc: '蓝紫舞台 · 鲜亮立体 · 彩色波纹',
    badge: '默认外观',
    previewAccent: '#00e5ff',
  },
  realistic: {
    id: 'realistic',
    name: '真实外观',
    shortDesc: '暖光木纹 · 金属材质 · 局部亮边',
    badge: '写实外观',
    previewAccent: '#ffb74d',
  },
};

export const DEFAULT_THEME_ID = 'neon';

export function getThemeMeta(themeId) {
  return THEMES[themeId] || THEMES[DEFAULT_THEME_ID];
}
