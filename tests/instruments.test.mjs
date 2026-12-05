import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DRUM_PARTS,
  INSTRUMENTS,
  KALIMBA_TINES,
  MODES,
  PIANO_KEYS,
  PREVIEW_SEQUENCES,
  EXAMPLE_SEQUENCES,
  transposeKalimbaNote,
} from '../src/config/instruments.js';
import { DEFAULT_THEME_ID, THEMES, getThemeMeta } from '../src/config/themes.js';
import { PreviewPlayer } from '../src/player/previewPlayer.js';

test('循环播放在曲末回到第一键，关闭后正常结束', () => {
  const highlights = [];
  const player = new PreviewPlayer({ onHighlight: (event) => highlights.push(event) });
  player.setContext({ instrument: 'piano', mode: 'watch' });
  player.setLoop(true);
  player.isPlaying = true;
  player.stepIndex = player.getSequence().steps.length;
  player.runWatchTick();
  assert.equal(highlights.at(-1).pulseId, player.getSequence().steps[0]);
  assert.equal(player.stepIndex, 1);
  assert.equal(player.isPlaying, true);
  player.setLoop(false);
  player.stepIndex = player.getSequence().steps.length;
  player.runWatchTick();
  assert.equal(player.isPlaying, false);
  assert.equal(player.completed, true);
  player.stopAndClear();
});

test('拇指琴各调音名按半音移调，跨八度正确', () => {
  assert.equal(transposeKalimbaNote('C4', 'C'), 'C4');
  assert.equal(transposeKalimbaNote('E4', 'D'), 'F#4');
  assert.equal(transposeKalimbaNote('B4', 'F'), 'E5');
  assert.equal(transposeKalimbaNote('E6', 'G'), 'B6');
  assert.equal(transposeKalimbaNote('C4', 'invalid'), 'C4');
});

test('示范曲目只使用对应乐器的键，节拍与音符一一对应', () => {
  const keys = {
    drum: new Set(DRUM_PARTS.map((part) => part.id)),
    piano: new Set(PIANO_KEYS.map((key) => key.id)),
    kalimba: new Set(KALIMBA_TINES.map((tine) => tine.id)),
  };
  for (const [instrument, examples] of Object.entries(EXAMPLE_SEQUENCES)) {
    assert.ok(examples.length >= 5);
    for (const example of examples) {
      assert.ok(example.steps.every((step) => keys[instrument].has(step)), example.title);
      if (example.beats) {
        assert.equal(example.beats.length, example.steps.length, example.title);
        assert.ok(example.beats.every((beat) => beat > 0), example.title);
      }
    }
  }
});

test('三件乐器与模式配置完整且符合文档规格', () => {
  assert.deepEqual(
    INSTRUMENTS.map((i) => i.id),
    ['piano', 'drum', 'kalimba']
  );
  assert.deepEqual(
    MODES.map((m) => m.id),
    ['free', 'watch', 'learn']
  );
  assert.equal(DRUM_PARTS.length, 6);
  assert.equal(PIANO_KEYS.filter((k) => k.type === 'white').length, 14);
  assert.equal(PIANO_KEYS.filter((k) => k.type === 'black').length, 10);
  assert.equal(KALIMBA_TINES.length, 17);

  // 拇指琴中间最长、向两侧递减
  const centerIdx = 8;
  assert.equal(KALIMBA_TINES[centerIdx].id, 'C4');
  assert.equal(KALIMBA_TINES[centerIdx].lengthRatio, 1.0);
  for (let i = 0; i < centerIdx; i++) {
    assert.ok(KALIMBA_TINES[i].lengthRatio < KALIMBA_TINES[i + 1].lengthRatio);
  }
  for (let i = centerIdx; i < KALIMBA_TINES.length - 1; i++) {
    assert.ok(KALIMBA_TINES[i].lengthRatio > KALIMBA_TINES[i + 1].lengthRatio);
  }
});

test('切换模式保留当前示范，切换乐器回到首个示范', () => {
  const player = new PreviewPlayer({ onHighlight() {} });
  player.setContext({ instrument: 'piano', mode: 'watch' });
  player.selectExample(1);
  assert.equal(player.getSequence().title, EXAMPLE_SEQUENCES.piano[1].title);
  player.setContext({ instrument: 'piano', mode: 'learn' });
  assert.equal(player.getSequence().title, EXAMPLE_SEQUENCES.piano[1].title);
  player.setContext({ instrument: 'kalimba', mode: 'learn' });
  assert.equal(player.getSequence().title, EXAMPLE_SEQUENCES.kalimba[0].title);
});

test('双外观默认彩光游乐场，写实外观可正常切换', () => {
  assert.equal(DEFAULT_THEME_ID, 'neon');
  assert.ok(THEMES.neon);
  assert.ok(THEMES.realistic);
  assert.equal(getThemeMeta('unknown').id, 'neon');
  assert.equal(getThemeMeta('realistic').name, '真实外观');
});

test('跟着学模式仅按对当前闪亮键才推进，按错无反馈且不推进', () => {
  const highlights = [];
  const states = [];
  const player = new PreviewPlayer({
    onHighlight: (h) => highlights.push(h),
    onStateChange: (s) => states.push(s),
  });

  player.setContext({ instrument: 'drum', mode: 'learn' });
  const firstExpected = PREVIEW_SEQUENCES.drum.steps[0];
  assert.equal(highlights.at(-1).guideId, firstExpected);

  // 按错键
  const wrongRes = player.handleLearnInput('crash');
  assert.equal(wrongRes.accepted, false);
  assert.equal(states.at(-1).stepIndex, 0);

  // 按对当前键
  const rightRes = player.handleLearnInput(firstExpected);
  assert.equal(rightRes.accepted, true);
  assert.equal(states.at(-1).stepIndex, 1);
  assert.equal(highlights.at(-1).pulseId, firstExpected);
  assert.equal(highlights.at(-1).guideId, PREVIEW_SEQUENCES.drum.steps[1]);

  // 切换模式清掉亮键
  player.setContext({ instrument: 'drum', mode: 'free' });
  assert.equal(highlights.at(-1).guideId, null);
  assert.equal(highlights.at(-1).pulseId, null);
});

test('三种乐器跟学时按对产生演奏反馈，按错不产生反馈', () => {
  for (const instrument of ['drum', 'piano', 'kalimba']) {
    const highlights = [];
    const player = new PreviewPlayer({ onHighlight: (event) => highlights.push(event) });
    player.setContext({ instrument, mode: 'learn' });
    const expected = PREVIEW_SEQUENCES[instrument].steps[0];

    const countBeforeWrong = highlights.length;
    assert.equal(player.handleLearnInput('wrong-note').accepted, false);
    assert.equal(highlights.length, countBeforeWrong);

    assert.equal(player.handleLearnInput(expected).accepted, true);
    assert.equal(highlights.at(-1).pulseId, expected);
    assert.equal(highlights.at(-1).guideId, PREVIEW_SEQUENCES[instrument].steps[1]);
  }
});
