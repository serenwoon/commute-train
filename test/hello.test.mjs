// 첫 장면. 두 동네를 고르는 규칙과 움직이는 거리만 화면 없이 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NET, ID, engine } from '../scripts/lib/engine.mjs';
import { loadWeeks, summary } from '../scripts/lib/week.mjs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const h = new Function(['week5.js', 'shake.js', 'call.js', 'hello.js'].map(f => read('src/' + f)).join('\n') + ';return { gapDays, helloPair, helloHead, swing, shakeOf, callsOf, stepOut, callWord, caller, lookBack, turnHeads };')();
// 시험에만 쓰는 값: 혼잡 시간, 가장 붐빌 때, 월세
const T = { 가: [15, 145, 55], 나: [0, 95, 55], 다: [0, 90, 40], 라: [0, 80, 70], 마: [12, 120, 55], 바: [20, 150, 55] }, trip = st => ({ over: T[st][0], peak: T[st][1] }), rent = st => T[st]?.[2], end = st => T[st][1] - 20;
const say = (week, ai, ...l) => ({ week, ai, places: l.map(st => ({ st })) }), pair = (...a) => { const p = h.helloPair(a, '회사', trip, rent, end); return p && [p.ai, p.week, p.hard, p.easy]; };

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
  const all = loadWeeks(new URL('../data/genrank/', import.meta.url)), go = (a, b) => engine.tally(engine.makeRoute(ID.get(a), ID.get(b)), 1), last = (a, b) => engine.makeRoute(ID.get(a), ID.get(b)).seg.at(-1)[5], mid = st => NET.st[ID.get(st)]?.[3]?.[1]; let n = 0;
  for (let i = 1; i <= all.length; i++) {
    const S = summary(all.slice(0, i)), p = h.helloPair(S.all, '강남', go, mid, last);
    if (!p) continue;
    n++;
    const l = S.all.find(a => a.ai === p.ai && a.week === p.week).places.map(x => x.st);
    assert.ok(l.includes(p.hard) && l.includes(p.easy)); assert.deepEqual(p.won, [mid(p.hard), mid(p.easy)]);
    assert.equal(h.shakeOf(go(p.hard, '강남').peak).k, 2); assert.equal(h.shakeOf(go(p.easy, '강남').peak).k, 0); assert.ok(h.callsOf(last(p.hard, '강남')) - h.callsOf(last(p.easy, '강남')) >= 2);
  }
  assert.ok(n > 0);
});
test('도착할 때 붐빌수록 여러 번 말해야 내리고, 마지막 말에는 꼭 문밖으로 나간다', () => {
  assert.deepEqual([40, 57, 80, 81, 95, 96, 123, 145].map(h.callsOf), [1, 1, 1, 2, 2, 3, 4, 6]);
  for (const all of [1, 2, 4, 6]) { const l = Array.from({ length: all }, (_, i) => h.stepOut(i + 1, all)); assert.ok(l.every((x, i) => !i || x > l[i - 1])); assert.ok(l.at(-1) > 1 && l.slice(0, -1).every(x => x < 1)); }
  assert.equal(h.callWord(1, 1), '한 번에 내렸어요!'); assert.equal(h.callWord(4, 4), '4번 만에 내렸어요!'); assert.equal(h.callWord(1, 4), '꿈쩍도 안 해요!');
});
// 소리 크기를 1/60초마다 넣는다. [크기, 초]의 목록
const hear = l => { const c = h.caller(); let n = 0; for (const [v, t] of l) for (let i = 0; i < t * 60; i++) n += c.feel(v, 1 / 60); return n; };
const word = [[.2, .14], [.05, .04], [.22, .14], [.04, .04], [.2, .14], [.05, .04], [.18, .14], [.004, .6]];
test('「내릴게요」 한 마디는 한 번으로 세고, 조용한 방과 짧은 딱 소리는 세지 않는다', () => {
  assert.equal(hear([[.004, 1], ...word]), 1); assert.equal(hear([[.004, 1], ...word, ...word, ...word]), 3);
  assert.equal(hear([[.004, 5]]), 0); assert.equal(hear([[.004, 1], [.5, .05], [.004, 1]]), 0); assert.equal(hear([[.004, 1], [.3, 3], [.004, 1]]), 1, '길게 끌어도 한 번이다');
});
test('조금 시끄러운 곳에서도 소음은 세지 않고 말만 센다', () => { assert.equal(hear([[.015, 6]]), 0); assert.equal(hear([[.015, 4], ...word.map(([v, t]) => [Math.max(v, .015), t])]), 1); });
test('말하면 가까운 사람만 돌아봤다가 제자리로 돌아간다', () => {
  const me = { x: 0, y: 0 }, l = [{ x: 0, y: 40, a: 2 }, { x: 500, y: 0, a: 1 }]; h.lookBack(l, me, 100);
  for (let i = 0; i < 40; i++) h.turnHeads(l, me, 1 / 60); assert.ok(Math.abs(l[0].a) < .05, '위쪽의 나를 본다'); assert.equal(l[1].a, 1);
  for (let i = 0; i < 90; i++) h.turnHeads(l, me, 1 / 60); assert.equal(l[0].a, 2);
});
test('마이크는 단추를 눌렀을 때만 켜고, 끝나거나 다른 앱으로 가면 끄고, 소리를 저장하거나 보내지 않는다', () => {
  const app = read('src/app.js'), f = app.slice(app.indexOf('/* 첫 장면.'), app.indexOf("$('hskip').onclick"));
  assert.equal((app.match(/getUserMedia\(/g) || []).length, 1); assert.match(f, /\$\('hmic'\)\.onclick = \(\) => \{ if \(!hi\.ask\) micOn\(\); \}/); assert.doesNotMatch(f.slice(f.indexOf('function helloNext'), f.indexOf('function byeHello')), /micOn/, '노란 단추는 허락을 묻지 않는다'); assert.match(f.slice(f.indexOf('function byeHello')), /micOff\(\)/); assert.match(f, /document\.hidden && mic/);
  assert.doesNotMatch(app, /MediaRecorder|sendBeacon|SpeechRecognition/);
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
test('1년 차이를 며칠로 바꿀 때 부풀리지 않는다', () => { assert.deepEqual([10, 24, 35, 61, 69].map(h.gapDays), ['', '꼬박 1일이에요', '꼬박 1일이에요', '꼬박 2.5일이에요', '꼬박 2.5일이에요']); });
