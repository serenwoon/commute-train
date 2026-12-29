// 보러 갈 방. 적어 둔 동네와 월세를 회사까지의 혼잡 시간으로 비교한다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const v = new Function(['words.js', 'week5.js', 'visit.js'].map(f => read('src/' + f)).join('\n') + ';return { VISITS, cleanVisits, addVisit, wonOf, visitRows, visitLine };')();
const known = st => ['봉천', '구의', '성수', '신림'].includes(st);
// 시험에만 쓰는 값
const trip = st => ({ 봉천: { over: 15, ride: 15 }, 구의: { over: 0, ride: 17 }, 성수: { over: 0.4, ride: 13 }, 신림: { over: 15, ride: 17 } })[st];

test('저장한 값이 망가졌으면 쓸 수 있는 방만 남긴다', () => {
  for (const x of [null, undefined, 'x', {}, 3]) assert.deepEqual(v.cleanVisits(x, known), []);
  assert.deepEqual(v.cleanVisits([{ st: '봉천', won: 55 }, { st: '없는역', won: 50 }, null, { st: '구의' }, { st: '구의', won: -3 }, { st: '구의', won: 60.5 }, { st: '성수', won: 70, x: 1 }], known), [{ st: '봉천', won: 55 }, { st: '성수', won: 70 }]);
});
test('같은 동네라도 월세가 다르면 따로 적고, 똑같은 방은 한 번만 적는다', () => {
  let l = v.addVisit([], { st: '봉천', won: 55 }); l = v.addVisit(l, { st: '봉천', won: 60 }); l = v.addVisit(l, { st: '봉천', won: 55 });
  assert.deepEqual(l, [{ st: '봉천', won: 55 }, { st: '봉천', won: 60 }]);
});
test('여덟 곳까지만 적고, 넘치면 원래 목록을 그대로 돌려준다', () => {
  let l = []; for (let i = 0; i < 12; i++) l = v.addVisit(l, { st: '봉천', won: 40 + i });
  assert.equal(v.VISITS, 8); assert.equal(l.length, 8); assert.equal(l[7].won, 47);
});
test('월세는 1만 원부터 999만 원까지 숫자로만 받는다', () => {
  for (const [t, n] of [['55', 55], [' 60 ', 60], ['60만', 60], ['60만 원', 60], ['0', 0], ['', 0], ['육십', 0], ['1000', 0], ['5.5', 0], ['-5', 0]]) assert.equal(v.wonOf(t), n, t);
});
test('혼잡 시간이 짧은 순서로, 같으면 월세가 싼 순서로 놓고 회사 동네도 받는다', () => {
  const l = [{ st: '신림', won: 46 }, { st: '구의', won: 70 }, { st: '봉천', won: 40 }, { st: '구의', won: 62 }], r = v.visitRows(l, '강남', trip);
  assert.deepEqual(r.map(x => [x.st, x.won, x.over, x.i]), [['구의', 62, 0, 3], ['구의', 70, 0, 1], ['봉천', 40, 15, 2], ['신림', 46, 15, 0]]);
  assert.deepEqual(v.visitRows([{ st: '봉천', won: 40 }], '봉천', trip)[0], { st: '봉천', won: 40, i: 0, over: 0, ride: 0, here: true });
});
test('한 줄 비교는 1년 월세와 1년 혼잡 시간의 차이를 말한다', () => {
  const say = l => v.visitLine(v.visitRows(l, '강남', trip), '강남');
  assert.match(say([]), /적어 두/);
  assert.match(say([{ st: '봉천', won: 55 }]), /한 곳 더/);
  // 월세 15만 원 차이는 1년 180만 원, 혼잡 15분 차이는 245일이면 61시간
  assert.equal(say([{ st: '봉천', won: 55 }, { st: '구의', won: 70 }]), '구의 방은 가장 싼 봉천 방보다 1년에 월세를 180만 원 더 내고, 혼잡 시간은 61시간 줄어요.');
  assert.equal(say([{ st: '봉천', won: 55 }, { st: '구의', won: 50 }]), '구의 방이 월세도 가장 싸고 혼잡 시간도 가장 짧아요!');
  assert.equal(say([{ st: '성수', won: 60 }, { st: '구의', won: 70 }]), '혼잡 시간은 비슷해요. 월세는 성수 방이 가장 싸요.');
  assert.equal(say([{ st: '봉천', won: 50 }, { st: '신림', won: 50 }]), '혼잡 시간도 월세도 비슷해요. 직접 타 보고 비교해 보세요!');
});
test('5일 출근을 저장해도 적어 둔 방이 지워지지 않는다', () => {
  const app = read('src/app.js'), keep = app.match(/const keep5 = .*/)[0];
  assert.match(keep, /visits/);
});
