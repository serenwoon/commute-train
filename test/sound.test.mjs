import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/sound.js', import.meta.url), 'utf8'), app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const S = new Function('window', src + ';return { murmurOf, TUNES, SONG, notesOf, sounds };');
test('붐빌수록 웅성거림이 커지고, 0과 1을 넘지 않는다', () => {
  const l = [0, 30, 57, 100, 123, 150, 300].map(S({}).murmurOf);
  assert.ok(l.every((x, i) => x >= 0 && x <= 1 && (!i || x >= l[i - 1]))); assert.equal(l[0], 0); assert.equal(l.at(-1), 1);
});
test('화면이 부르는 소리는 모두 있고, 소리마다 길이가 1초를 넘지 않는다', () => {
  const { TUNES } = S({}), used = new Set([...app.matchAll(/sfx\.play\(([^;]+)\);?/g)].flatMap(m => [...m[1].matchAll(/'([a-z]+)'/g)].map(x => x[1])));
  assert.deepEqual([...used].sort(), Object.keys(TUNES).sort());
  for (const l of Object.values(TUNES)) for (const [hz, at, len, v] of l) assert.ok(hz > 40 && at + len <= 1 && v > 0 && v <= 1);
});
test('누르기 전, 소리를 껐을 때, 마이크를 켠 동안에는 소리를 만들지 않는다', () => {
  let made = 0; const { sounds } = S({ get AudioContext() { made++; throw new Error('없음'); } });
  const a = sounds(true); a.play('door'); a.say(1); a.music(true); a.air(1, 120); assert.equal(made, 0);
  const b = sounds(false); b.wake(); assert.equal(made, 0);
  a.hush = true; a.wake(); assert.equal(made, 0);
  a.hush = false; a.wake(); a.play('door'); assert.equal(made, 1, '소리를 만들 수 없는 브라우저에서도 멈추지 않는다');
});
test('멜로디는 마디가 딱 맞고, 음이 사람 귀에 편한 높이에 있다', () => {
  const { SONG, notesOf } = S({}), { notes, beats } = notesOf(SONG);
  assert.equal(beats, SONG.low.length * 4); assert.ok(notes.every(([at, n, len], i) => at < beats && n >= 36 && n <= 76 && len > 0 && (!i || at >= notes[i - 1][0])));
});
test('「내릴게요!」 목소리 파일은 작고, AI가 만든 목소리라고 밝힌다', () => {
  for (const i of [1, 2]) assert.ok(readFileSync(new URL(`../public/voice/naeril-${i}.mp3`, import.meta.url)).length < 12000);
  assert.match(readFileSync(new URL('../docs/data.md', import.meta.url), 'utf8'), /AI 음성 합성/);
});
