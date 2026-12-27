import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engine, ID } from '../scripts/lib/engine.mjs';
import { weekOf } from '../scripts/lib/five.mjs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const p = { weekOf, ...new Function(read('src/week5.js') + ';return { stateOf, squares, waysOf }')() };
const offices = JSON.parse(read('site.json')).offices, NET = JSON.parse(read('data/net.json')), memo = {};
const over = (a, b) => memo[a + b] ??= engine.tally(engine.makeRoute(ID.get(a), ID.get(b)), 1).over, lines = st => engine.G.at[ID.get(st)].map(k => k[0]), rooms = st => NET.st[ID.get(st)][2] || [];
// 다음 주 답이 들어와도 시험이 흔들리지 않게 정해 둔 네 주로 본다
const weeks = ['12-06', '12-13', '12-20', '12-27'].map(d => JSON.parse(read(`data/genrank/2026-${d}.json`)));
const make = (w, key = w.week) => p.weekOf(w.answers, offices, over, lines, rooms, key);
const made = weeks.flatMap(w => [w.week, 'a', 'b', 'c', 'd', 'e'].map(k => [w.week + ' ' + k, make(w, k)]));
// 돈이 되는 방 가운데 날마다 한 가지 기준으로만 고르기
const least = (wk, by) => { const picks = []; for (const d of wk.days) { const t = p.stateOf(wk, picks); if (t.done) break; picks.push(d.trio.map((x, i) => [...by(x), i, x.cost]).filter(x => x[3] <= t.left).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]); } return p.stateOf(wk, picks); };

test('같은 주에는 누구에게나 같은 문제가 나오고, 주가 바뀌면 달라진다', () => { const w = weeks.at(-1); assert.deepEqual(make(w), make(w)); assert.notDeepEqual(make(w, 'A').days, make(w, 'B').days); });
test('닷새 동안 회사가 날마다 다르고, 한 번 본 동네와 말은 다시 나오지 않는다', () => {
  for (const [k, w] of made) { const d = w.days; assert.equal(d.length, 5, k); assert.equal(new Set(d.map(x => x.to)).size, 5); const t = d.flatMap(x => x.trio); assert.equal(new Set(t.map(x => x.st)).size, 15); assert.equal(new Set(t.map(x => x.said)).size, 15); for (const x of d) assert.ok(!x.trio.some(y => y.st === x.to)); }
});
test('방값은 실제로 계약된 월세(만 원) 그대로이고, 방은 그 동네에서 보증금 1,000만 원 아래로 계약된 방이다', () => {
  for (const [, w] of made) for (const x of w.days.flatMap(d => d.trio)) { assert.ok(rooms(x.st).includes(x.room)); assert.ok(x.room[2] <= 1000 && x.room[3] >= 25); assert.equal(x.cost, x.room[3]); }
});
test('날마다 가장 싼 방과 가장 비싼 방의 월세가 10만 원 넘게 차이 난다', () => { for (const [k, w] of made) for (const d of w.days) { const c = d.trio.map(x => x.cost); assert.ok(Math.max(...c) - Math.min(...c) >= 10, k); } });
test('싼 방만 고르면 한도를 넘고, 덜 끼는 방만 고르면 주중에 월세 예산이 떨어진다', () => {
  for (const [k, w] of made) { assert.equal(least(w, x => [x.cost, x.over]).why, 'time', k + ' 싼 방'); assert.equal(least(w, x => [x.over, x.cost]).why, 'won', k + ' 덜 끼는 방'); assert.equal(w.won % 10, 0); assert.equal(w.limit % 5, 0); }
});
test('닷새 가운데 사흘은 덜 끼는 방이 가장 싼 방이 아니다', () => {
  for (const [k, w] of made) assert.ok(w.days.filter(d => { const lo = Math.min(...d.trio.map(x => x.over)), c = Math.min(...d.trio.map(x => x.cost)); return d.trio.filter(x => x.over - lo < 1).every(x => x.cost > c); }).length >= 3, k);
});
test('아무렇게나 골라도 열에 셋에서 다섯은 금요일까지 간다', () => {
  const play = (w, picks) => { const t = p.stateOf(w, picks); if (t.done) return t.why ? 0 : 1; const o = w.days[picks.length].trio.map((x, i) => i).filter(i => w.days[picks.length].trio[i].cost <= t.left); return o.reduce((n, i) => n + play(w, [...picks, i]), 0) / o.length; };
  for (const [k, w] of made) { const r = play(w, []); assert.ok(r > .3 && r < .5, k + ' ' + r); }
});
const day = (...o) => ({ to: '강남', trio: o.map(([over, cost], i) => ({ st: 'S' + i, over, cost })) }), wk = { won: 80, limit: 30, days: [day([0, 30], [10, 20], [20, 10]), day([5, 20], [5.4, 15], [20, 10]), day([20, 10], [0, 30], [9, 15]), day([1, 20], [2, 15], [3, 12]), day([0, 25], [0, 20], [0, 18])] };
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
test('답이 모자라 닷새를 못 채우면 null이다', () => { assert.equal(p.weekOf(weeks.at(-1).answers.slice(0, 1).map(a => ({ ...a, places: a.places.slice(0, 4) })), offices, over, lines, rooms, 'x'), null); });
