import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { genrank, lastWeek } from '../scripts/lib/genrank.mjs';
import { update, keyOf } from '../scripts/fetch-genrank.mjs';
const reply = (status, body, head = {}) => new Response(JSON.stringify(body), { status, headers: head });
const run = list => { const slept = [], seen = []; return { slept, seen, opt: { key: 'grk_test', sleep: async ms => slept.push(ms), fetcher: async (u, o) => { seen.push([u, o.headers.Authorization]); const x = list.shift(); if (x instanceof Error) throw x; return x; } } }; };

test('키는 주소가 아니라 머리글에만 들어간다', async () => {
  const t = run([reply(200, { ok: 1 })]); assert.deepEqual(await genrank('/runs', { weeks: 4 }, t.opt), { ok: 1 });
  assert.ok(!t.seen[0][0].includes('grk_')); assert.equal(t.seen[0][1], 'Bearer grk_test');
});
test('잠시 기다리라고 하면 그만큼 쉬고 다시 부른다', async () => {
  const t = run([reply(429, { code: 'RATE_LIMITED' }, { 'retry-after': '7' }), new Error('끊김'), reply(200, { ok: 1 })]);
  await genrank('/x', {}, t.opt); assert.equal(t.slept[0], 7000); assert.equal(t.seen.length, 3);
});
test('한도를 다 썼거나 키가 틀리면 바로 멈추고, 오류 글에 키가 없다', async () => {
  for (const [s, code] of [[429, 'QUOTA_EXCEEDED'], [401, 'UNAUTHORIZED']]) { const t = run([reply(s, { code, error: '안 됨' })]); await assert.rejects(genrank('/x', {}, t.opt), e => e.code === code && !e.message.includes('grk_')); assert.equal(t.seen.length, 1); }
  await assert.rejects(genrank('/x', {}, {}), /GENRANK_API_KEY/);
});
test('측정이 끝나지 않은 주는 건너뛴다', () => {
  const r = (week_start, status, scope = 'national') => ({ week_start, status, scope });
  assert.equal(lastWeek([r('2027-01-03', 'completed'), r('2027-01-03', 'running'), r('2026-12-27', 'completed'), r('2027-01-10', 'completed', 'regional')]), '2026-12-27'); assert.equal(lastWeek([]), '');
});
test('키는 환경 변수가 먼저고 그다음이 .env다', () => { assert.equal(keyOf({ GENRANK_API_KEY: 'a' }, 'GENRANK_API_KEY=b'), 'a'); assert.equal(keyOf({}, '# 글\nGENRANK_API_KEY="b"\n'), 'b'); assert.equal(keyOf({}, 'GENRANK_API_KEY=\n'), ''); });

const ST = new Set(['신림']), good = week => ({ week_start: week, question: { slug: 'q', text: 'q' }, responses: [{ model_id: 'openai/x', status: 'ok', response_text: '- 신림: 강남으로 출근하기 편한 동네예요.', entities: [{ name: '신림', rank: 1 }] }] });
test('새 주만 받고, 깨진 응답이면 파일을 만들지 않는다', async () => {
  const dir = pathToFileURL(mkdtempSync(join(tmpdir(), 'gr-')) + '/'), runs = { runs: [{ week_start: '2026-12-27', status: 'completed', scope: 'national' }] }, log = () => {};
  const call = async (p, q) => p === '/runs' ? runs : good(q.week);
  await assert.rejects(update({ dir, stations: ST, log, call: async p => p === '/runs' ? runs : { responses: [] } })); assert.deepEqual(readdirSync(dir), []);
  assert.equal(await update({ dir, stations: ST, log, call, back: 1 }), 2); assert.deepEqual(readdirSync(dir).sort(), ['2026-12-20.json', '2026-12-27.json']);
  assert.equal(await update({ dir, stations: ST, log, call }), 0);
});
