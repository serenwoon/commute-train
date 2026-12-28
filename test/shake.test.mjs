// 흔들기 찬스. 화면 없이 도는 규칙만 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NET, ID, engine } from '../scripts/lib/engine.mjs';
import { weekOf } from '../scripts/lib/five.mjs';
const { shakeOf, shaker, pushCrowd, canShake, sameAll, spreadOf, movedOf } = new Function(readFileSync('src/shake.js', 'utf8') + ';return { shakeOf, shaker, pushCrowd, canShake, sameAll, spreadOf, movedOf };')();

test('정원 안이면 우르르, 30%까지 넘으면 조금씩, 그보다 많으면 꿈쩍도 안 한다', () => {
  assert.deepEqual([40, 100, 100.4, 130, 131, 180].map(p => shakeOf(p).k), [0, 0, 0, 1, 2, 2]);
  assert.deepEqual([101, 130.4, 130.6].map(p => shakeOf(p).k), [1, 1, 2]);
  assert.equal(new Set([50, 120, 150].map(p => shakeOf(p).title)).size, 3);
});

test('움직인 거리는 붐빌수록 줄고, 같은 말이 나온 방끼리도 구별된다', () => {
  const l = [40, 60, 87, 100, 115, 130, 133, 145, 150, 175, 240].map(p => shakeOf(p).cm);
  for (let i = 1; i < l.length; i++) assert.ok(l[i] < l[i - 1] || l[i] === 1, l.join(' '));
  assert.ok(l.every(x => Number.isInteger(x) && x >= 1 && x <= 60), l.join(' '));
  assert.ok(shakeOf(100).cm >= 25 && shakeOf(131).cm <= 10, '우르르와 꿈쩍 안 함은 거리로도 크게 다르다');
});

// 흔드는 신호를 넣고 ms 뒤에 몇 번 흔들렸는지 본다
const wave = (hz, amp, ms, make = x => ({ acceleration: { x } })) => {
  const h = shaker();
  for (let t = 0; t < ms; t += 16) { h.feel(make(amp * Math.sin(t / 1000 * hz * 2 * Math.PI))); h.step(.016); }
  return h;
};
test('휴대폰을 좌우로 흔들면 2초 안에 지붕이 열린다', () => {
  for (const [hz, amp] of [[2, 8], [3.5, 14], [5, 20]]) assert.ok(wave(hz, amp, 2000).open, `1초에 ${hz}번`);
});
test('중력이 섞인 값만 주는 휴대폰에서도 열린다', () => {
  assert.ok(wave(2.5, 10, 2000, x => ({ acceleration: null, accelerationIncludingGravity: { x: x + 2.4 } })).open);
  assert.ok(wave(2.5, 10, 2000, x => ({ acceleration: { x: null }, accelerationIncludingGravity: { x: x + 2.4 } })).open);
});
test('손떨림, 기울여 들고 있기, 값이 없는 신호에는 열리지 않는다', () => {
  assert.equal(wave(8, 1.2, 4000).turns, 0);
  assert.equal(wave(0, 0, 4000, () => ({ acceleration: null, accelerationIncludingGravity: { x: 6 } })).open, false);
  const h = shaker(); assert.equal(h.feel({ acceleration: null, accelerationIncludingGravity: null }), null); assert.equal(h.feel({ acceleration: { x: null } }), null);
});
test('한쪽으로만 밀면 열리지 않고, 좌우로 번갈아 밀면 열린다', () => {
  const one = shaker(), two = shaker();
  for (let i = 0; i < 90; i++) { one.pull(1); one.step(.016); two.pull(Math.floor(i / 14) % 2 ? 1 : -1); two.step(.016); }
  assert.equal(one.open, false); assert.equal(two.open, true);
});

test('붙어 선 사람은 떨어져 선 사람보다 훨씬 덜 움직인다', () => {
  const R = 24, M = 117, far = [[0, 0], [200, 0], [0, 200]], near = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) near.push([i * R * 2, j * R * 2]);
  const go = l => { const c = l.map(([x, y], k) => ({ x, y, k })), x0 = c.map(p => p.x); for (let i = 0; i < 12; i++) pushCrowd(c, 1, .016, M, R); return c.reduce((n, p, i) => n + p.x - x0[i], 0) / c.length; };
  assert.ok(go(far) > 10, '떨어져 선 사람은 눈에 띄게 움직인다'); assert.ok(go(far) > go(near) * 4, `${go(far).toFixed(1)} ${go(near).toFixed(1)}`);
});

test('찬스는 5일에 하루만 쓰고, 쓴 날에는 다시 열어 볼 수 있다', () => {
  assert.equal(canShake(-1, 0, 3), true); assert.equal(canShake(-1, 4, 2), true);
  assert.equal(canShake(2, 2, 3), true); assert.equal(canShake(2, 3, 3), false); assert.equal(canShake(0, 1, 3), false);
  assert.equal(canShake(-1, 1, 1), false, '고를 수 있는 방이 하나뿐이면 쓸모가 없다');
});

test('흔들어 본 방이 모두 같은 반응이면 찬스를 돌려준다', () => {
  const same = (...p) => sameAll(p.map(shakeOf));
  assert.equal(same(145, 145, 145), true); assert.equal(same(175, 145, 175), true, '2cm, 7cm, 2cm는 모두 꿈쩍도 안 한 것이다'); assert.equal(same(145, 150), true);
  assert.equal(same(145, 90, 145), false); assert.equal(same(131, 129), false); assert.equal(same(104, 128), false, '같은 말이라도 10cm 넘게 다르면 단서가 된다');
});
test('꿈쩍도 안 했다는 말과 움직인 거리가 서로 어긋나지 않는다', () => {
  assert.equal(movedOf(shakeOf(145)), '사람들이 겨우 7cm 움직였어요.'); assert.equal(movedOf(shakeOf(80)), '사람들이 38cm 움직였어요.');
});
test('세 방의 반응이 얼마나 벌어지는지 0에서 2로 말한다', () => { assert.equal(spreadOf([145, 150, 175]), 0); assert.equal(spreadOf([120, 145]), 1); assert.equal(spreadOf([80, 120, 145]), 2); });

// 저장해 둔 모든 주로 본다. 단서가 맞을 때가 훨씬 많아야 하지만, 늘 맞으면 문제를 푸는 재미가 없다
test('한 방만 가장 한산하게 흔들리면 그 방이 정답일 때가 많다', () => {
  const memo = new Map(), trip = (a, b) => { const k = a + b; if (!memo.has(k)) memo.set(k, engine.tally(engine.makeRoute(ID.get(a), ID.get(b)), 1)); return memo.get(k); }, lines = st => engine.G.at[ID.get(st)].map(k => k[0]);
  const names = NET.st.filter(s => s.length > 1).map(s => s[0]).filter((_, i) => i % 5 === 0); let one = 0, right = 0, days = 0;
  for (const f of readdirSync('data/genrank').filter(x => /^\d.*\.json$/.test(x))) {
    const w = JSON.parse(readFileSync('data/genrank/' + f, 'utf8'));
    for (const b of names) for (const d of weekOf(w.answers, b, (a, c) => trip(a, c).over, lines, st => NET.st[ID.get(st)][2] || [], w.week)?.days || []) {
      const k = d.trio.map(x => shakeOf(trip(x.st, b).peak).k), low = Math.min(...k), i = k.indexOf(low); days++;
      if (k.lastIndexOf(low) !== i) continue; one++; if (d.trio[i].over - Math.min(...d.trio.map(x => x.over)) < 1) right++;
    }
  }
  assert.ok(days > 200, String(days)); assert.ok(one / days > .5, `한 방만 한산한 날 ${(one / days).toFixed(2)}`); assert.ok(right / one > .8, `그 방이 정답인 날 ${(right / one).toFixed(2)}`);
});
