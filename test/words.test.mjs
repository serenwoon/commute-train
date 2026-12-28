import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const w = new Function(readFileSync(new URL('../src/words.js', import.meta.url), 'utf8') + ';return { josa, ro, byAI, verdict, crowdLine };')();
test('조사를 받침에 맞춘다', () => {
  assert.equal(w.josa('봉천', '이', '가'), '봉천이'); assert.equal(w.josa('ChatGPT', '이', '가'), 'ChatGPT가'); assert.equal(w.josa('네이버 AI 브리핑', '이', '가'), '네이버 AI 브리핑이');
  assert.equal(w.ro('강남'), '강남으로'); assert.equal(w.ro('잠실'), '잠실로'); assert.equal(w.ro('광화문'), '광화문으로'); assert.equal(w.ro('을지로입구'), '을지로입구로');
});
const over = { 가: 15, 나: 9, 다: 0, 라: 0 }, ride = st => ({ over: over[st], peak: 100, ride: 10 }), P = (...l) => l.map(st => ({ st }));
test('답마다 먼저 꼽은 동네와 가장 덜 끼는 동네를 고르고, 회사 동네는 뺀다', () => {
  const [a, b, c] = w.byAI([{ ai: 'A', places: P('가', '나', '다', '라') }, { ai: 'B', places: P('라', '가') }, { ai: 'C', places: [] }], '강남', 1, ride);
  assert.equal(a.first.st, '가'); assert.equal(a.best.st, '다'); assert.equal(a.best.i, 2); assert.equal(b.best.st, '라'); assert.equal(c.first, null);
  assert.equal(w.byAI([{ ai: 'A', places: P('가', '나') }], '가', 1, ride)[0].first.st, '나');
});
test('판정 글은 셈과 맞는다', () => {
  assert.match(w.verdict(w.byAI([{ ai: 'A', places: P('가', '다') }, { ai: 'B', places: P('나') }], '강남', 1, ride), '강남'), /어느 AI든 .*9분 이상.*다예요/);
  assert.match(w.verdict(w.byAI([{ ai: 'A', places: P('가') }, { ai: 'B', places: P('나') }], '강남', 1, ride), '강남'), /B가 첫 번째로 추천한 나가 9분으로 가장 짧아요/);
  assert.match(w.verdict(w.byAI([{ ai: 'C', places: P('라') }], '강남', 1, ride), '강남'), /거의 넘지 않아요/); assert.match(w.verdict([{ ai: 'A', first: null }], '강남'), /동네가 없어요/);
});
test('다음 문제는 잰 일요일의 다음다음 월요일에 나온다', () => {
  const nextOn = new Function(readFileSync(new URL('../src/words.js', import.meta.url), 'utf8') + ';return nextOn;')();
  assert.equal(nextOn('2026-12-27'), '2027-01-04'); assert.equal(nextOn('2027-02-21'), '2027-03-01'); assert.equal(new Date(nextOn('2026-12-20')).getUTCDay(), 1);
});
