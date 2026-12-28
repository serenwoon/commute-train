import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engine, ID } from '../scripts/lib/engine.mjs';
import { weekOf } from '../scripts/lib/five.mjs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const p = { weekOf, ...new Function(read('src/week5.js') + ';return { stateOf, squares, waysOf, altOf, yearOf }')() };
const offices = JSON.parse(read('site.json')).offices, NET = JSON.parse(read('data/net.json')), memo = {};
const over = (a, b) => memo[a + b] ??= engine.tally(engine.makeRoute(ID.get(a), ID.get(b)), 1).over, lines = st => engine.G.at[ID.get(st)].map(k => k[0]), rooms = st => NET.st[ID.get(st)][2] || [];
// 다음 주 답이 들어와도 시험이 흔들리지 않게 정해 둔 네 주로 본다
const weeks = ['12-06', '12-13', '12-20', '12-27'].map(d => JSON.parse(read(`data/genrank/2026-${d}.json`)));
const make = (w, to = '강남', key = w.week) => p.weekOf(w.answers, to, over, lines, rooms, key);
const every = NET.st.filter(x => x.length > 1).map(x => x[0]), made = weeks.flatMap(w => every.map(b => [`${w.week} ${b}`, make(w, b)]));
const all = f => { for (const [k, w] of made) f(k, w); };
// 돈이 되는 방 가운데 날마다 한 가지 기준으로만 고르기
const least = (wk, by) => { const picks = []; for (const d of wk.days) { const t = p.stateOf(wk, picks); if (t.done) break; picks.push(d.trio.map((x, i) => [...by(x), i, x.cost]).filter(x => x[3] <= t.left).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]); } return p.stateOf(wk, picks); };

test('서울 1~9호선 어느 역을 회사로 골라도 5일 문제가 나온다', () => { assert.ok(every.length > 250); assert.deepEqual(made.filter(([, w]) => !w).map(([k]) => k), []); });
test('같은 주에 같은 회사를 고르면 누구에게나 같은 문제가 나오고, 회사나 주가 바뀌면 달라진다', () => {
  const w = weeks.at(-1); assert.deepEqual(make(w), make(w)); assert.notDeepEqual(make(w).days, make(w, '역삼').days); assert.notDeepEqual(make(w, '강남', 'A').days, make(w, '강남', 'B').days);
});
test('5일 내내 회사는 하나이고, 한 번 본 동네와 말은 다시 나오지 않으며, 회사 동네는 나오지 않는다', () => all((k, w) => {
  assert.equal(w.to, k.slice(11)); assert.equal(w.days.length, 5, k); const t = w.days.flatMap(x => x.trio); assert.equal(new Set(t.map(x => x.st)).size, 15, k); assert.equal(new Set(t.map(x => x.said)).size, 15, k); assert.ok(!t.some(x => x.st === w.to), k);
}));
test('방값은 실제로 계약된 월세(만 원) 그대로이고, 방은 그 동네에서 보증금 1,000만 원 아래로 계약된 방이다', () => all((k, w) => {
  for (const x of w.days.flatMap(d => d.trio)) { assert.ok(rooms(x.st).includes(x.room), k); assert.ok(x.room[2] <= 1000 && x.room[3] >= 25); assert.equal(x.cost, x.room[3]); assert.equal(x.over, Math.round(over(x.st, w.to) * 10) / 10); }
}));
test('날마다 가장 싼 방과 가장 비싼 방의 월세가 10만 원 넘게 차이 난다', () => all((k, w) => { for (const d of w.days) { const c = d.trio.map(x => x.cost); assert.ok(Math.max(...c) - Math.min(...c) >= 10, k); } }));
test('싼 방만 고르면 혼잡 시간이 제한을 넘고, 덜 붐비는 방만 고르면 주중에 월세 예산이 떨어진다', () => all((k, w) => {
  assert.equal(least(w, x => [x.cost, x.over]).why, 'time', k + ' 싼 방'); assert.equal(least(w, x => [x.over, x.cost]).why, 'won', k + ' 덜 붐비는 방'); assert.equal(w.won % 10, 0); assert.equal(w.limit % 5, 0); assert.ok(w.limit > 0);
}));
test('5일 중 3일은 덜 붐비는 방이 가장 싼 방이 아니다', () => all((k, w) => {
  assert.ok(w.days.filter(d => { const lo = Math.min(...d.trio.map(x => x.over)), c = Math.min(...d.trio.map(x => x.cost)); return d.trio.filter(x => x.over - lo < 1).every(x => x.cost > c); }).length >= 3, k);
}));
test('아무렇게나 골라도 열에 셋에서 다섯은 금요일까지 간다', () => {
  const play = (w, picks) => { const t = p.stateOf(w, picks); if (t.done) return t.why ? 0 : 1; const o = w.days[picks.length].trio.map((x, i) => i).filter(i => w.days[picks.length].trio[i].cost <= t.left); return o.reduce((n, i) => n + play(w, [...picks, i]), 0) / o.length; };
  all((k, w) => { const r = play(w, []); assert.ok(r > .3 && r < .5, k + ' ' + r); });
});
const day = (...o) => ({ trio: o.map(([over, cost], i) => ({ st: 'S' + i, over, cost })) }), wk = { to: '강남', won: 80, limit: 30, days: [day([0, 30], [10, 20], [20, 10]), day([5, 20], [5.4, 15], [20, 10]), day([20, 10], [0, 30], [9, 15]), day([1, 20], [2, 15], [3, 12]), day([0, 25], [0, 20], [0, 18])] };
test('날마다 방값을 쓰고 끼인 시간이 쌓인다', () => {
  assert.deepEqual(p.stateOf(wk, []), { total: 0, left: 80, marks: [], last: -1, why: '', done: false });
  assert.deepEqual(p.stateOf(wk, [0, 1]), { total: 5.4, left: 35, marks: ['low', 'low'], last: 1, why: '', done: false });
  assert.deepEqual(p.stateOf(wk, [1, 1, 2, 2, 2]), { total: 27.4, left: 0, marks: ['mid', 'low', 'mid', 'high', 'low'], last: 4, why: '', done: true });
});
test('끼인 시간이 한도를 넘거나, 남은 돈으로 다음 날 방을 못 구하면 끝난다', () => {
  assert.deepEqual([p.stateOf(wk, [2, 1, 2]).why, p.stateOf(wk, [2, 1, 2]).last], ['time', 2]);
  assert.deepEqual([p.stateOf(wk, [0, 0, 1]).why, p.stateOf(wk, [0, 0, 1]).left, p.stateOf(wk, [0, 0, 1]).done], ['won', 0, true]);
  assert.equal(p.stateOf(wk, [1, 2, 0]).why, 'time'); assert.equal(p.stateOf({ ...wk, limit: 50 }, [1, 2, 0]).why, ''); // 딱 50분은 넘은 것이 아니다
});
test('금요일까지 가는 길을 덜 끼는 차례로 센다', () => { const l = p.waysOf(wk); assert.ok(l.length > 0); assert.deepEqual(l, [...l].sort((a, b) => a - b)); assert.ok(l.includes(27.4)); assert.ok(l.every(n => n <= 30)); });
test('친구에게 보내는 줄에는 동네 이름이 없고 날마다 한 칸이다', () => { assert.equal(p.squares(['low', 'mid', 'high']), '월🟩 화🟨 수⬛'); });
test('답이 모자라 5일을 못 채우면 null이다', () => { assert.equal(p.weekOf(weeks.at(-1).answers.slice(0, 1).map(a => ({ ...a, places: a.places.slice(0, 4) })), '강남', over, lines, rooms, 'x'), null); });
const { record, brief } = new Function(read('src/words.js') + read('src/week5.js') + ';return { record, brief };')();
test('주마다 첫 도전과 최고 기록을 남긴다. 성공이 실패보다, 짧은 혼잡 시간이 긴 것보다, 멀리 간 실패가 일찍 끝난 실패보다 낫다', () => {
  const T = (total, last, why = '') => ({ total, last, why, left: 1, marks: [], done: true }), W1 = '2026-12-27'; let l = record({}, W1, T(60, 1, 'time'));
  assert.deepEqual(l[W1], { first: { total: 60, last: 1, why: 'time' }, best: { total: 60, last: 1, why: 'time' } });
  l = record(l, W1, T(20, 1, 'won')); assert.equal(l[W1].best.why, 'won'); l = record(l, W1, T(50, 4)); l = record(l, W1, T(36.3, 4)); l = record(l, W1, T(40, 4)); l = record(l, W1, T(70, 3, 'time'));
  assert.equal(l[W1].best.total, 36.3); assert.equal(l[W1].first.total, 60);
});
test('기록은 최근 열두 주만 남는다', () => { let l = {}; for (let i = 0; i < 15; i++) l = record(l, new Date(Date.parse('2026-12-27') + i * 7 * 864e5).toISOString().slice(0, 10), { total: i, last: 4, why: '' }); assert.equal(Object.keys(l).length, 12); assert.ok(!l['2026-12-27'] && l['2027-04-04']); });
test('기록을 한 줄로 말한다', () => { assert.equal(brief({ total: 36.3, last: 4, why: '' }), '5일 성공, 혼잡 36.3분'); assert.equal(brief({ total: 60, last: 1, why: 'time' }), '화요일 실패'); assert.equal(brief({ total: 20, last: 1, why: 'won' }), '수요일 실패'); });
// 같은 AI 답변 안에서 더 덜 붐비는 동네
const ans = [{ ai: 'A', places: [{ st: '봉천' }, { st: '강남' }, { st: '구의' }, { st: '삼전' }, { st: '구의' }] }, { ai: 'B', places: [{ st: '신림' }] }], O = { 봉천: 15, 구의: 0, 삼전: .4, 신림: 15 };
test('고른 방을 추천한 답변에서 회사까지 가장 덜 붐비는 동네를 찾는다. 회사 동네는 빼고, 1분 안쪽 차이는 같다고 본다', () => {
  assert.deepEqual(p.altOf(ans, 'A', '봉천', '강남', st => O[st]), { n: 3, st: '구의', over: 0 });
  assert.deepEqual(p.altOf(ans, 'A', '삼전', '강남', st => O[st]), { n: 3, st: '', over: 0 });
  assert.deepEqual(p.altOf(ans, 'B', '신림', '강남', st => O[st]), { n: 1, st: '', over: 15 });
  assert.equal(p.altOf(ans, 'C', '신림', '강남', st => O[st]), null);
});
test('계약한 방의 1년 월세와 1년 혼잡 시간을, 타 본 방 가운데 가장 덜 붐빈 방이나 가장 싼 방과 비교한다', () => {
  const l = [{ st: '봉천', cost: 47, over: 15 }, { st: '삼전', cost: 62, over: 0 }, { st: '가양', cost: 55, over: 24.5 }];
  assert.deepEqual(p.yearOf(l, 0), { won: 564, hours: 61, vs: { st: '삼전', by: 'calm', won: -180, hours: 61 } }); // 1년 월세 180만 원을 아끼고 61시간이 는다
  assert.deepEqual(p.yearOf(l, 1), { won: 744, hours: 0, vs: { st: '봉천', by: 'cheap', won: 180, hours: -61 } });
  assert.deepEqual(p.yearOf([{ st: '가', cost: 40, over: 0 }, { st: '나', cost: 50, over: 9 }], 0).vs, null); // 가장 덜 붐비고 가장 싸다
  assert.deepEqual(p.yearOf([{ st: '가', cost: 40, over: 3 }], 0), { won: 480, hours: 12, vs: null });
});
test('기록은 주와 회사마다 따로 남는다', () => {
  let l = record({}, '2026-12-27 강남', { total: 30, last: 4, why: '' }); l = record(l, '2026-12-27 여의도', { total: 60, last: 1, why: 'time' }); l = record(l, '2026-12-27 강남', { total: 20, last: 4, why: '' });
  assert.deepEqual(Object.keys(l), ['2026-12-27 강남', '2026-12-27 여의도']); assert.equal(l['2026-12-27 강남'].best.total, 20); assert.equal(l['2026-12-27 여의도'].best.why, 'time');
});
