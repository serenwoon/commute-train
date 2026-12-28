import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const w = new Function(readFileSync(new URL('../src/words.js', import.meta.url), 'utf8') + ';return { josa, ro, byAI, verdict, crowdLine, askOf, askText, askHtml };')();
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
test('AI에게 다시 물어볼 질문: 원래 질문은 그대로 두고 내 회사, 출근 시간, 월세를 더한다', () => {
  const q = '사회초년생이 자취하기 좋은 동네 추천해 줘', l = w.askOf(q, '선릉', 49), t = w.askText(l);
  assert.equal(t, '아침 8시에 지하철을 타고 선릉역으로 출근하는 사회초년생이 자취하기 좋은 동네 추천해 줘. 월세는 49만 원 이하로 찾고 있어. 동네마다 출근길에 어느 구간이 얼마나 붐비는지도 알려 줘.');
  assert.deepEqual(l.filter(x => !x.me).map(x => x.t), [q + '.']); // 더한 말에만 표시한다
  assert.equal(w.askHtml(l).replace(/<\/?mark>/g, ''), t); assert.equal(w.askHtml(l).match(/<mark>/g).length, 2); assert.ok(!w.askHtml(w.askOf('<b>', '선릉', 0)).includes('<b>'));
  assert.ok(w.askOf(q, '서울역', 60)[0].t.includes('서울역으로')); assert.ok(!w.askText(w.askOf(q, '선릉', 0)).includes('월세'));
  assert.ok(w.askText(w.askOf(q + '.', '선릉', 49)).includes('추천해 줘. 월세'));
});
