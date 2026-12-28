import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { titlesOf, sourcesOf, siteName } from '../scripts/lib/sources.mjs';
import { historyOf, streakOf } from '../scripts/lib/history.mjs';
import { digest } from '../scripts/lib/answers.mjs';
import { summary } from '../scripts/lib/week.mjs';
import { update } from '../scripts/fetch-genrank.mjs';
const w = new Function(readFileSync(new URL('../src/words.js', import.meta.url), 'utf8') + ';return { srcLine, longLine, bothSite, bothLine };')();
// 아래 제목은 시험용으로 지은 것이다
const C = (domain, path, title) => ({ url: `https://${domain}/${path}`, domain, title, type: 'other' });

test('참고 자료는 사이트와 제목에 붐빈다는 말이 있는지만 남긴다', () => {
  const l = [C('www.a.kr', '1', '자취하기 좋은 동네'), C('m.blog.naver.com', '2', '지옥철 피하는 동네'), C('www.a.kr', '1', '자취하기 좋은 동네')];
  assert.deepEqual(sourcesOf(l, titlesOf(l)), [{ site: 'a.kr', crowd: false }, { site: 'blog.naver.com', crowd: true }]);
  assert.deepEqual(sourcesOf(undefined, new Map()), []);
});
test('제목 자리에 주소만 있으면 글 주소나 다른 AI가 단 제목으로 보고, 그래도 모르면 비워 둔다', () => {
  const l = [C('a.kr', 'contents/7', 'a.kr'), C('b.kr', 'post/' + encodeURIComponent('출근길-혼잡-적은-동네'), 'b.kr'), C('c.kr', 'contents/9', 'c.kr'), C('d.kr', 'x', '')], other = [C('a.kr', 'contents/7', '서울 자취 동네 비교')];
  assert.deepEqual(sourcesOf(l, titlesOf([...l, ...other])).map(s => s.crowd), [false, true, null, null]);
});
test('시각을 알려 주는 검색 도구는 참고 자료로 세지 않는다', () => { const l = [C('google.com', 'search?q=time', 'Current time information')]; assert.deepEqual(sourcesOf(l, titlesOf(l)), []); });
test('저장할 때 제목과 글 주소는 남기지 않는다', () => {
  const d = digest({ week_start: '2026-12-27', question: { slug: 'q', text: 'q' }, responses: [{ model_id: 'openai/x', status: 'ok', response_text: '- 신림: 강남으로 출근하기 편한 동네예요.', entities: [{ name: '신림', rank: 1 }], citations: [C('a.kr', 'contents/7', '비밀 제목')] }] }, new Set(['신림']));
  assert.deepEqual(d.answers[0].sources, [{ site: 'a.kr', crowd: false }]); assert.ok(!/비밀 제목|contents/.test(JSON.stringify(d)));
});
test('이번 주 AI마다, 그리고 네 주를 모아 센다', () => {
  const A = (ai, ...sources) => ({ ai, places: [{ st: '신림', name: '신림', said: '' }], sources }), S = (site, crowd = false) => ({ site, crowd });
  const s = summary([{ week: '2026-12-20', question: {}, answers: [A('Claude', S('a.kr'), S('youtube.com', true)), { ai: 'Gemini', places: [] }] }, { week: '2026-12-27', question: {}, answers: [A('Claude', S('a.kr'), S('b.kr')), A('Gemini', S('a.kr', null)), A('ChatGPT', S('b.kr')), A('네이버 AI탭')] }]);
  assert.deepEqual(s.ais.find(a => a.ai === 'Claude').src, { n: 2, known: 2, crowd: 0, sites: ['a.kr', 'b.kr'] });
  assert.deepEqual(s.ais.find(a => a.ai === 'Gemini').src, { n: 1, known: 0, crowd: 0, sites: ['a.kr'] });
  assert.equal(s.ais.find(a => a.ai === '네이버 AI탭').src.n, 0);
  assert.deepEqual([s.src.n, s.src.known, s.src.crowd], [6, 5, 1]); assert.deepEqual(s.src.sites[0], { site: 'a.kr', n: 3, ais: ['Claude', 'Gemini'] });
});
test('널리 쓰는 사이트는 이름으로 적는다', () => { assert.equal(siteName('blog.naver.com'), '네이버 블로그'); assert.equal(siteName('a.kr'), 'a.kr'); });

const P = (entity_id, week_start, model_id, mentioned = true) => ({ entity_id, week_start, model_id, mentioned, rank: 1 });
const H = { question: { slug: 'q' }, entities: [{ id: '1', name: '신림동' }, { id: '2', name: '신림' }, { id: '3', name: '관악구' }, { id: '4', name: '봉천' }], points: [P('1', '2026-12-20', 'openai/x'), P('2', '2026-12-20', 'openai/x'), P('2', '2026-12-20', 'anthropic/y'), P('2', '2026-12-13', 'openai/x'), P('3', '2026-12-27', 'openai/x'), P('4', '2026-12-27', 'openai/x'), P('4', '2026-12-20', 'openai/x', false), P('1', '2026-12-27', 'openai/x'), P('4', '2026-12-13', 'openai/x')] };
test('기록은 역으로 이은 동네만, 주마다 추천한 AI 수로 줄인다', () => {
  assert.deepEqual(historyOf(H, new Set(['신림', '봉천'])), { weeks: ['2026-12-13', '2026-12-20', '2026-12-27'], asked: [1, 2, 1], places: { 신림: [1, 2, 1], 봉천: [1, 0, 1] } });
  assert.throws(() => historyOf({}, new Set()), /모양/); assert.throws(() => historyOf({ entities: [], points: [] }, new Set()), /모양/);
});
test('마지막 주부터 거꾸로, 끊기지 않고 추천된 주를 센다', () => {
  const h = historyOf(H, new Set(['신림', '봉천'])); assert.equal(streakOf(h, '신림'), 3); assert.equal(streakOf(h, '봉천'), 1); assert.equal(streakOf(h, '없는곳'), 0); assert.equal(streakOf(null, '신림'), 0);
});
test('기록도 새 주에만 받고, 기록을 못 받아도 새 답은 남긴다', async () => {
  const dir = pathToFileURL(mkdtempSync(join(tmpdir(), 'gh-')) + '/'), seen = []; let broken = true;
  const res = week => ({ week_start: week, question: { slug: 'q', text: 'q' }, responses: [{ model_id: 'openai/x', status: 'ok', response_text: '- 신림: 강남으로 출근하기 편한 동네예요.', entities: [{ name: '신림', rank: 1 }] }] });
  const call = async (p, q) => { seen.push(p); if (p === '/runs') return { runs: [{ week_start: '2026-12-27', status: 'completed', scope: 'national' }] }; if (p.endsWith('/history')) { if (broken) throw new Error('끊김'); return H; } return res(q.week); };
  const go = () => update({ dir, stations: new Set(['신림', '봉천']), log: () => {}, call });
  assert.equal(await go(), 1); assert.deepEqual(readdirSync(dir), ['2026-12-27.json']);
  broken = false; assert.equal(await go(), 0); assert.deepEqual(readdirSync(dir).sort(), ['2026-12-27.json', 'history.json']);
  const n = seen.length; await go(); assert.deepEqual(seen.slice(n), ['/runs']);
});

test('참고 자료를 한 줄로 말한다', () => {
  assert.equal(w.srcLine('Claude', { n: 6, known: 6, crowd: 0 }), 'Claude의 참고 자료 6개, 제목에 붐빈다는 말은 없었어요.');
  assert.equal(w.srcLine('Claude', { n: 1, known: 1, crowd: 0 }), 'Claude의 참고 자료 1개, 제목에 붐빈다는 말은 없었어요.');
  assert.equal(w.srcLine('Gemini', { n: 5, known: 3, crowd: 0 }), 'Gemini의 참고 자료 5개 중 제목을 확인한 3개에 붐빈다는 말은 없었어요.');
  assert.equal(w.srcLine('Gemini', { n: 5, known: 5, crowd: 2 }), 'Gemini의 참고 자료 5개 중 2개는 제목에 붐빈다는 말이 있어요.');
  for (const s of [{ n: 0, known: 0, crowd: 0 }, { n: 2, known: 0, crowd: 0 }, undefined]) assert.equal(w.srcLine('Gemini', s), '');
});
test('지금까지 고른 AI들이 똑같이 참고한 사이트를 찾는다. 방금 고른 AI가 든 것만 말한다', () => {
  const ais = [{ ai: 'A', src: { sites: ['a.kr', 'b.kr'] } }, { ai: 'B', src: { sites: ['b.kr', 'c.kr'] } }, { ai: 'C', src: { sites: ['c.kr', 'b.kr'] } }, { ai: 'D', src: { sites: [] } }, { ai: 'E' }];
  assert.deepEqual(w.bothSite(ais, ['A', 'B']), { site: 'b.kr', n: 2 }); assert.deepEqual(w.bothSite(ais, ['A', 'B', 'B', 'C']), { site: 'b.kr', n: 3 });
  for (const l of [['A'], ['A', 'A'], ['A', 'B', 'D'], ['A', 'E'], []]) assert.equal(w.bothSite(ais, l), null, l.join());
  assert.equal(w.bothLine({ site: 'b.kr', n: 3 }), '내가 고른 AI 3곳이 똑같이 참고한 사이트: b.kr'); assert.equal(w.bothLine(null), '');
});
test('다섯 주 넘게 이어진 추천만 말한다', () => { assert.equal(w.longLine('봉천', 10), '봉천은 10주 연속 AI 추천 동네예요!'); assert.equal(w.longLine('구로', 5), '구로는 5주 연속 AI 추천 동네예요!'); assert.equal(w.longLine('신림', 4), ''); assert.equal(w.longLine('신림', undefined), ''); });
