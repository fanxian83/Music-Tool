/**
 * 三件乐器的基础结构定义、按键映射与第 1 批预览示范序列。
 * 后续第 2~3 批的真实音频与自定义曲目将直接复用这里的 noteId / partId。
 */

export const INSTRUMENTS = [
  {
    id: 'piano',
    name: '钢琴',
    subtitle: '黑白琴键 · 按下位移',
  },
  {
    id: 'drum',
    name: '架子鼓',
    subtitle: '六件立体鼓组 · 鼓镲联动',
  },
  {
    id: 'kalimba',
    name: '拇指琴',
    subtitle: '17 键音阶 · 中长两侧短',
  },
];

export const MODES = [
  {
    id: 'free',
    name: '自由玩',
    statusLabel: '自由演奏',
  },
  {
    id: 'watch',
    name: '看演奏',
    statusLabel: '自动演奏',
  },
  {
    id: 'learn',
    name: '跟着学',
    statusLabel: '逐键跟学',
  },
];

export const DRUM_PARTS = [
  { id: 'hihat', label: '踩镲', color: '#ffd54f', kind: 'cymbal' },
  { id: 'snare', label: '军鼓', color: '#ff3d9a', kind: 'drum' },
  { id: 'tom1', label: '高音通鼓', color: '#29b6f6', kind: 'drum' },
  { id: 'tom2', label: '中音通鼓', color: '#ab47bc', kind: 'drum' },
  { id: 'kick', label: '底鼓', color: '#9ccc29', kind: 'kick' },
  { id: 'crash', label: '吊镲', color: '#ffca28', kind: 'cymbal' },
];

/**
 * 钢琴双八度键盘定义（C4–B5，14 白键 + 10 黑键）。
 * 横屏单排展示全部；竖屏/窄屏拆分为下排（octave 4）与上排（octave 5）。
 */
export const PIANO_KEYS = [
  // 下八度 (C4 - B4)
  { id: 'C4', label: 'C4', solfege: '1', type: 'white', octave: 4, whiteIndex: 0, neonColor: '#ff4d8d' },
  { id: 'C#4', label: 'C#4', solfege: '#1', type: 'black', octave: 4, afterWhite: 0 },
  { id: 'D4', label: 'D4', solfege: '2', type: 'white', octave: 4, whiteIndex: 1, neonColor: '#ff9100' },
  { id: 'D#4', label: 'D#4', solfege: '#2', type: 'black', octave: 4, afterWhite: 1 },
  { id: 'E4', label: 'E4', solfege: '3', type: 'white', octave: 4, whiteIndex: 2, neonColor: '#ffd600' },
  { id: 'F4', label: 'F4', solfege: '4', type: 'white', octave: 4, whiteIndex: 3, neonColor: '#76ff03' },
  { id: 'F#4', label: 'F#4', solfege: '#4', type: 'black', octave: 4, afterWhite: 3 },
  { id: 'G4', label: 'G4', solfege: '5', type: 'white', octave: 4, whiteIndex: 4, neonColor: '#00e5ff' },
  { id: 'G#4', label: 'G#4', solfege: '#5', type: 'black', octave: 4, afterWhite: 4 },
  { id: 'A4', label: 'A4', solfege: '6', type: 'white', octave: 4, whiteIndex: 5, neonColor: '#448aff' },
  { id: 'A#4', label: 'A#4', solfege: '#6', type: 'black', octave: 4, afterWhite: 5 },
  { id: 'B4', label: 'B4', solfege: '7', type: 'white', octave: 4, whiteIndex: 6, neonColor: '#b388ff' },

  // 上八度 (C5 - B5)
  { id: 'C5', label: 'C5', solfege: '1̇', type: 'white', octave: 5, whiteIndex: 7, neonColor: '#ff4d8d' },
  { id: 'C#5', label: 'C#5', solfege: '#1̇', type: 'black', octave: 5, afterWhite: 7 },
  { id: 'D5', label: 'D5', solfege: '2̇', type: 'white', octave: 5, whiteIndex: 8, neonColor: '#ff9100' },
  { id: 'D#5', label: 'D#5', solfege: '#2̇', type: 'black', octave: 5, afterWhite: 8 },
  { id: 'E5', label: 'E5', solfege: '3̇', type: 'white', octave: 5, whiteIndex: 9, neonColor: '#ffd600' },
  { id: 'F5', label: 'F5', solfege: '4̇', type: 'white', octave: 5, whiteIndex: 10, neonColor: '#76ff03' },
  { id: 'F#5', label: 'F#5', solfege: '#4̇', type: 'black', octave: 5, afterWhite: 10 },
  { id: 'G5', label: 'G5', solfege: '5̇', type: 'white', octave: 5, whiteIndex: 11, neonColor: '#00e5ff' },
  { id: 'G#5', label: 'G#5', solfege: '#5̇', type: 'black', octave: 5, afterWhite: 11 },
  { id: 'A5', label: 'A5', solfege: '6̇', type: 'white', octave: 5, whiteIndex: 12, neonColor: '#448aff' },
  { id: 'A#5', label: 'A#5', solfege: '#6̇', type: 'black', octave: 5, afterWhite: 12 },
  { id: 'B5', label: 'B5', solfege: '7̇', type: 'white', octave: 5, whiteIndex: 13, neonColor: '#b388ff' },
];

/**
 * 标准 17 键拇指琴布局：中间 C4 最长，向两侧交替排列并逐渐缩短。
 * lengthRatio 表示琴片相对中心键的视觉长度比例。
 */
export const KALIMBA_TINES = [
  { id: 'D6', note: 'D6', jianpu: '2̈', lengthRatio: 0.54, neonColor: '#ff4081' },
  { id: 'B5', note: 'B5', jianpu: '7̇', lengthRatio: 0.59, neonColor: '#ff6e40' },
  { id: 'G5', note: 'G5', jianpu: '5̇', lengthRatio: 0.65, neonColor: '#ffd740' },
  { id: 'E5', note: 'E5', jianpu: '3̇', lengthRatio: 0.71, neonColor: '#b2ff59' },
  { id: 'C5', note: 'C5', jianpu: '1̇', lengthRatio: 0.77, neonColor: '#69f0ae' },
  { id: 'A4', note: 'A4', jianpu: '6', lengthRatio: 0.83, neonColor: '#40c4ff' },
  { id: 'F4', note: 'F4', jianpu: '4', lengthRatio: 0.89, neonColor: '#448aff' },
  { id: 'D4', note: 'D4', jianpu: '2', lengthRatio: 0.95, neonColor: '#7c4dff' },
  { id: 'C4', note: 'C4', jianpu: '1', lengthRatio: 1.0, neonColor: '#00e5ff' },
  { id: 'E4', note: 'E4', jianpu: '3', lengthRatio: 0.95, neonColor: '#7c4dff' },
  { id: 'G4', note: 'G4', jianpu: '5', lengthRatio: 0.89, neonColor: '#448aff' },
  { id: 'B4', note: 'B4', jianpu: '7', lengthRatio: 0.83, neonColor: '#40c4ff' },
  { id: 'D5', note: 'D5', jianpu: '2̇', lengthRatio: 0.77, neonColor: '#69f0ae' },
  { id: 'F5', note: 'F5', jianpu: '4̇', lengthRatio: 0.71, neonColor: '#b2ff59' },
  { id: 'A5', note: 'A5', jianpu: '6̇', lengthRatio: 0.65, neonColor: '#ffd740' },
  { id: 'C6', note: 'C6', jianpu: '1̈', lengthRatio: 0.59, neonColor: '#ff6e40' },
  { id: 'E6', note: 'E6', jianpu: '3̈', lengthRatio: 0.54, neonColor: '#ff4081' },
];

export const KALIMBA_TUNINGS = { C: 0, D: 2, F: 5, G: 7 };

export function transposeKalimbaNote(note, tuning) {
  const match = /^([A-G])(\d+)$/.exec(note);
  if (!match || !Object.hasOwn(KALIMBA_TUNINGS, tuning)) return note;
  const pitchClasses = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const semitone = pitchClasses.indexOf(match[1]) + KALIMBA_TUNINGS[tuning];
  return `${pitchClasses[semitone % 12]}${Number(match[2]) + Math.floor(semitone / 12)}`;
}

/**
 * 第 1 批预览使用的示范亮键序列（无音频，仅作模式逻辑与亮键效果示意）
 */
export const PREVIEW_SEQUENCES = {
  drum: {
    title: '节奏亮灯示意（预览）',
    steps: ['kick', 'hihat', 'snare', 'hihat', 'kick', 'tom1', 'tom2', 'crash'],
    intervalMs: 560,
  },
  piano: {
    title: '《小星星》前奏亮键示意（预览）',
    steps: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'],
    intervalMs: 520,
  },
  kalimba: {
    title: '《小星星》前奏亮片示意（预览）',
    steps: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'],
    intervalMs: 540,
  },
};

function melody(title, phrases, intervalMs = 440) {
  const events = phrases.join(' ').trim().split(/\s+/).map((event) => {
    const [note, duration] = event.split(':');
    return { note, duration: duration ? Number(duration) : 1 };
  });
  return { title, steps: events.map((event) => event.note), beats: events.map((event) => event.duration), intervalMs };
}

const starOpening = 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2';
const starMiddle = 'G4 G4 F4 F4 E4 E4 D4:2';
const SHARED_MELODIES = [
  melody('小星星', [starOpening, starMiddle, starMiddle, starOpening], 500),
  melody('两只老虎', [
    'F4 G4 A4 F4 F4 G4 A4 F4', 'A4 B4 C5:2 A4 B4 C5:2',
    'C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 F4 C5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 F4',
    'F4 C4 F4:2 F4 C4 F4:2',
  ], 430),
  melody('生日快乐歌', [
    'G4:0.5 G4:0.5 A4 G4 C5 B4:2', 'G4:0.5 G4:0.5 A4 G4 D5 C5:2',
    'G4:0.5 G4:0.5 G5 E5 C5 B4 A4:2', 'F5:0.5 F5:0.5 E5 C5 D5 C5:2',
  ], 430),
  melody('字母歌', [starOpening, starMiddle, starMiddle, starOpening], 440),
  melody('幸福拍手歌', [
    'G4:0.5 G4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 B4:0.5 C5:0.5 D5:2',
    'G4:0.5 G4:0.5 D5:0.5 D5:0.5 D5:0.5 D5:0.5 D5:0.5 D5:0.5 C5:0.5 D5:0.5 E5:2',
    'E5:0.5 E5:0.5 F5:0.5 F5:0.5 F5:0.5 F5:0.5 D5:0.5 D5:0.5',
    'F5:0.5 F5:0.5 E5:0.5 E5:0.5 E5:0.5 D5:0.5 C5:0.5 C5:0.5',
    'E5:0.5 E5:0.5 D5:0.5 D5:0.5 D5:0.5 C5:0.5 B4:0.5 B4:0.5 A4:0.5 B4:0.5 C5:2',
  ], 460),
  melody('铃儿响叮当', [
    'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4 D4 E4:4',
    'F4 F4 F4:1.5 F4:0.5 F4 E4 E4:0.5 E4:0.5 E4 D4 D4 E4 D4:2 G4:2',
    'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4 D4 E4:4',
    'F4 F4 F4:1.5 F4:0.5 F4 E4 E4:0.5 E4:0.5 G4 G4 F4 D4 C4:4',
  ], 400),
];

export const EXAMPLE_SEQUENCES = {
  drum: [
    { title: '小小鼓手', steps: PREVIEW_SEQUENCES.drum.steps, intervalMs: 500 },
    { title: '踩镲节奏', steps: ['hihat', 'kick', 'hihat', 'snare', 'hihat', 'kick', 'hihat', 'snare'], intervalMs: 400 },
    { title: '咚哒咚哒', steps: ['kick', 'snare', 'kick', 'snare', 'kick', 'snare', 'kick', 'crash'], intervalMs: 500 },
    { title: '小火车出发', steps: ['hihat', 'hihat', 'snare', 'hihat', 'hihat', 'hihat', 'snare', 'crash'], intervalMs: 380 },
    { title: '欢乐敲敲鼓', steps: ['tom1', 'tom2', 'snare', 'snare', 'tom1', 'tom2', 'kick', 'crash'], intervalMs: 450 },
  ].map((example) => ({ ...example, steps: Array(4).fill(example.steps).flat() })),
  piano: SHARED_MELODIES,
  kalimba: SHARED_MELODIES,
};
