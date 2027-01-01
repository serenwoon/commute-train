import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/sound.js', import.meta.url), 'utf8'), app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const S = new Function('window', src + ';return { murmurOf, TUNES, LOOP, sounds };');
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
  const a = sounds(true); a.play('door'); a.say(1); a.change(); a.music(true); a.air(1, 120); assert.equal(made, 0);
  const b = sounds(false); b.wake(); assert.equal(made, 0);
  a.hush = true; a.wake(); assert.equal(made, 0);
  a.hush = false; a.wake(); a.play('door'); assert.equal(made, 1, '소리를 만들 수 없는 브라우저에서도 멈추지 않는다');
});
test('음악 파일은 가볍고, 되풀이하는 구간이 마디에 딱 맞는다', () => {
  const { LOOP } = S({}), size = f => readFileSync(new URL(`../public/sound/${f}.mp3`, import.meta.url)).length;
  assert.ok(size('song') < 600e3 && size('swap') < 60e3);
  // 한 마디는 2.5초이고 모두 스물여섯 마디다. 64kbps라 1초가 8,000바이트다
  assert.ok(Math.abs(LOOP.to - LOOP.from - 26 * 2.5) < 1e-9); assert.ok(size('song') / 8000 > LOOP.to);
});
test('환승 신호음은 직접 탈 때만 나고, 음악은 누른 뒤에 받는다', () => {
  assert.match(app, /if \(mode === 'ride'\) sfx\.change\(\)/);
  const was = globalThis.fetch, got = []; globalThis.fetch = u => { got.push(u); return Promise.reject(new Error('없음')); };
  try { S({}).sounds(true, ['말'], { song: '곡', swap: '환승' }); } finally { globalThis.fetch = was; }
  assert.deepEqual(got, ['말']);
});
test('「내릴게요!」 목소리 파일은 작고, AI가 만든 목소리라고 밝힌다', () => {
  for (const i of [1, 2]) assert.ok(readFileSync(new URL(`../public/voice/naeril-${i}.mp3`, import.meta.url)).length < 12000);
  assert.match(readFileSync(new URL('../docs/data.md', import.meta.url), 'utf8'), /AI 음성 합성/);
});
