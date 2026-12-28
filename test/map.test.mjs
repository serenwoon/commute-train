// 결과를 보여 주는 노선도와 한 칸에 탄 사람 점
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engine, ID } from '../scripts/lib/engine.mjs';
const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { stripOf, mapOf, dotsOf } = new Function(src('words.js') + src('map.js') + ';return { stripOf, mapOf, dotsOf };')();
const seg = (a, b) => engine.makeRoute(ID.get(a), ID.get(b)).seg, row = (a, b, more) => { const s = seg(a, b), t = engine.tally({ seg: s }, 1); return { st: a, seg: s, over: t.over, text: '', ...more }; };
test('노선도 한 줄은 구간마다 한 칸이고, 칸의 길이는 그 구간의 시간이다', () => {
  const s = seg('합정', '강남'), h = stripOf(s, 1, 60), grow = [...h.matchAll(/flex-grow:(\d+)/g)].map(m => +m[1]);
  assert.deepEqual(grow, s.map(x => x[3])); const all = s.reduce((n, x) => n + x[3], 0) / 60; assert.ok(h.includes(`width:${(all / 60 * 100).toFixed(1)}%`));
});
test('굵은 구간의 시간을 더하면 혼잡 시간과 같다', () => {
  for (const [a, b] of [['합정', '강남'], ['봉천', '강남'], ['가양', '강남'], ['구의', '마곡'], ['역삼', '잠실']]) {
    const s = seg(a, b), jam = [...stripOf(s, 1, 60).matchAll(/class="[^"]*jam[^"]*" style="flex-grow:(\d+)/g)].reduce((n, m) => n + +m[1], 0); assert.ok(Math.abs(jam / 60 - engine.tally({ seg: s }, 1).over) < .001, a + b);
  }
});
test('갈아타는 자리에 환승역 표시가 있고, 한 번도 안 갈아타면 없다', () => {
  assert.equal((stripOf(seg('구의', '마곡'), 1, 90).match(/swap/g) || []).length, seg('구의', '마곡').filter((s, i, l) => i && s[7] !== l[i - 1][7]).length); assert.doesNotMatch(stripOf(seg('봉천', '강남'), 1, 60), /swap/);
});
test('여러 동네를 한 장에 그리면 가장 먼 동네가 끝까지 차고, 회사 이름은 한 번만 나온다', () => {
  const h = mapOf([row('봉천', '강남'), row('합정', '강남', { me: true })], '강남'); assert.equal((h.match(/class="arr"/g) || []).length, 1); assert.ok(h.includes('width:100.0%')); assert.equal((h.match(/class="way me"/g) || []).length, 1); assert.equal((h.match(/role="img"/g) || []).length, 2);
});
test('누를 수 있는 줄만 단추다', () => { assert.match(mapOf([row('봉천', '강남', { attrs: 'data-i="3"' })], '강남'), /<button type="button" data-i="3" class="way town"/); assert.doesNotMatch(mapOf([row('봉천', '강남')], '강남'), /<button/); });
test('점은 탄 사람 수만큼이고, 정원까지와 넘긴 사람을 나눠 찍는다', () => {
  const n = h => [...h.matchAll(/ d="([^"]*)"/g)].map(m => (m[1].match(/h0/g) || []).length); assert.deepEqual(n(dotsOf(232, 160)), [160, 72]); assert.deepEqual(n(dotsOf(152, 160)), [152, 0]); assert.match(dotsOf(232, 160), /72명 초과/); assert.doesNotMatch(dotsOf(152, 160), /초과/);
});
test('줄마다 다른 시각을 그릴 수 있다', () => { const s = seg('가양', '강남'), h = mapOf([0, 1, 2].map(t => row('가양', '강남', { st: 'T' + t, slot: t })), '강남'); assert.deepEqual([...h.matchAll(/그중 정원 초과 ([\d.]+)분/g)].map(m => +m[1]), [0, 1, 2].map(t => Math.round(engine.tally({ seg: s }, t).over * 10) / 10)); });
