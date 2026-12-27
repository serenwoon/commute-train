import test from 'node:test';
import assert from 'node:assert/strict';
import { summary, about } from '../scripts/lib/week.mjs';
const A = (ai, crowded, ...l) => ({ id: ai, ai, places: l.map(st => ({ st, name: st, slug: st, said: st + ' 이야기' })), rest: [], commute: true, crowded });
const wk = (week, ...answers) => ({ week, question: { slug: 'q', text: 'q' }, answers });
const L = [wk('2026-11-01', A('Claude', '', '옛날')), wk('2026-12-20', A('Claude', '9호선 급행은 지옥철이에요', '가양', '신림')), wk('2026-12-27', A('Gemini', '', '신림', '화곡'), A('ChatGPT', '', '화곡'), A('네이버 AI탭', ''))];
test('최근 네 주만 세고, 새로 나온 동네와 빠진 동네를 안다', () => {
  const s = summary(L); assert.equal(s.total, 4); assert.deepEqual(s.weeks, ['2026-12-20', '2026-12-27']); assert.deepEqual(s.top.map(t => [t.st, t.n]), [['신림', 2], ['화곡', 2], ['가양', 1]]);
  assert.deepEqual(s.fresh, ['화곡']); assert.deepEqual(s.gone, ['가양']); assert.deepEqual(s.ais.map(a => a.ai), ['ChatGPT', 'Gemini', '네이버 AI탭']);
});
test('동네를 지나는 호선이 붐빈다고 말한 답만 센다', () => {
  const s = summary(L); assert.equal(about(s, '가양', ['9']).crowd, 1); assert.equal(about(s, '신림', ['2']).crowd, 0); assert.equal(about(s, '신림', ['2']).n, 2); assert.equal(about(s, '없는곳', ['1']).n, 0);
});
test('저장된 주가 없으면 멈춘다', () => assert.throws(() => summary([]), /없습니다/));
