// 첫 장면. 두 동네를 고르는 규칙과 움직이는 거리만 화면 없이 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NET, ID, engine } from '../scripts/lib/engine.mjs';
import { loadWeeks, summary } from '../scripts/lib/week.mjs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const h = new Function(['week5.js', 'shake.js', 'hello.js'].map(f => read('src/' + f)).join('\n') + ';return { helloPair, helloHead, holdCrowd, swing, shakeOf };')();
// 시험에만 쓰는 값: 혼잡 시간, 가장 붐빌 때, 월세
const T = { 가: [15, 145, 55], 나: [0, 95, 55], 다: [0, 90, 40], 라: [0, 80, 70], 마: [12, 120, 55], 바: [20, 150, 55] }, trip = st => ({ over: T[st][0], peak: T[st][1] }), rent = st => T[st]?.[2];
const say = (week, ai, ...l) => ({ week, ai, places: l.map(st => ({ st })) }), pair = (...a) => { const p = h.helloPair(a, '회사', trip, rent); return p && [p.ai, p.week, p.hard, p.easy]; };

test('같은 답변에서 꿈쩍도 안 하는 동네와, 월세가 같거나 싼데 우르르 움직이는 동네를 고른다', () => {
  assert.deepEqual(pair(say('1', 'A', '가', '나')), ['A', '1', '가', '나']);
  assert.deepEqual(pair(say('1', 'A', '가', '다', '나')), ['A', '1', '가', '나'], '월세가 같은 짝이 먼저다');
  assert.deepEqual(pair(say('1', 'A', '바', '가', '나')), ['A', '1', '바', '나'], 'AI가 먼저 추천한 동네가 앞이다');
});
test('서로 다른 답변의 동네, 더 비싼 동네, 조금씩 움직이는 동네, 월세를 모르는 동네는 짝이 되지 않는다', () => {
  assert.equal(pair(say('1', 'A', '가'), say('1', 'B', '나')), null);
  assert.equal(pair(say('1', 'A', '가', '라')), null);
  assert.equal(pair(say('1', 'A', '마', '나')), null);
  assert.equal(pair(say('1', 'A', '가', '회사', '모름')), null);
  assert.equal(pair(), null);
});
test('가장 새로운 주의 짝을 고르고, 그 주에 없으면 앞 주로 간다', () => {
  assert.deepEqual(pair(say('2026-12-20', 'A', '가', '나'), say('2026-12-27', 'B', '바', '나')), ['B', '2026-12-27', '바', '나']);
  assert.deepEqual(pair(say('2026-12-20', 'A', '가', '나'), say('2026-12-27', 'B', '마', '나')), ['A', '2026-12-20', '가', '나']);
});
test('제목은 월세 차이와 1년 시간 차이를 말한다', () => {
  assert.equal(h.helloHead({ save: 0, gap: 15 }), '월세는 같은데, 정원 넘긴 열차는 1년에 61시간 차이');
  assert.equal(h.helloHead({ save: 15, gap: 15 }), '월세는 15만 원 싼데, 정원 넘긴 열차는 1년에 61시간 차이');
});
test('저장해 둔 어느 주에 골라도 두 동네는 그 답변에 실제로 있고, 숫자가 맞다', () => {
  const all = loadWeeks(new URL('../data/genrank/', import.meta.url)), go = (a, b) => engine.tally(engine.makeRoute(ID.get(a), ID.get(b)), 1), mid = st => NET.st[ID.get(st)]?.[3]?.[1]; let n = 0;
  for (let i = 1; i <= all.length; i++) {
    const S = summary(all.slice(0, i)), p = h.helloPair(S.all, '강남', go, mid);
    if (!p) continue;
    n++;
    const l = S.all.find(a => a.ai === p.ai && a.week === p.week).places.map(x => x.st);
    assert.ok(l.includes(p.hard) && l.includes(p.easy)); assert.deepEqual(p.won, [mid(p.hard), mid(p.easy)]);
    assert.equal(h.shakeOf(go(p.hard, '강남').peak).k, 2); assert.equal(h.shakeOf(go(p.easy, '강남').peak).k, 0);
  }
  assert.ok(n > 0);
});
test('사람들은 화면에 적은 거리보다 멀리 움직이지 않고, 사람마다 조금씩 다르게 멈춘다', () => {
  const l = [1, 2, 3, 4].map(k => ({ k, x: 200, x0: 100, vx: 9 })); l.push({ k: 5, x: 300 }, { k: 6, x: 97, x0: 100, vx: -1 });
  h.holdCrowd(l, 30);
  const far = l.slice(0, 4).map(p => p.x - 100);
  assert.ok(far.every(x => x <= 30 && x >= 20), far.join()); assert.ok(new Set(far.map(x => x.toFixed(2))).size > 2);
  assert.equal(l[4].x, 300, '방금 탄 사람은 그대로'); assert.equal(l[5].x, 97, '조금 움직인 사람은 그대로');
});
// 컴퓨터: 누르지 않고 마우스만 움직여도 흔들린다. 휴대폰: 손가락을 대고 밀 때만
test('마우스는 누르지 않아도 흔들리고, 손가락은 대고 있을 때만 흔들린다', () => {
  const mouse = h.swing(), finger = h.swing();
  assert.equal(mouse.move('mouse', 100), 0, '들어온 순간은 세지 않는다'); assert.equal(mouse.move('mouse', 118), 2); assert.equal(mouse.move('mouse', 100), -2);
  mouse.leave(); assert.equal(mouse.move('mouse', 400), 0, '나갔다 들어온 사이는 세지 않는다');
  assert.equal(finger.move('touch', 100), 0); assert.equal(finger.move('touch', 150), 0);
  finger.down(100); assert.equal(finger.move('touch', 118), 2); finger.up(); assert.equal(finger.move('touch', 200), 0);
  assert.equal(mouse.move('mouse', 401), 0, '1px 떨림은 세지 않는다');
});
