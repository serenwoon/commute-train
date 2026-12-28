import test from 'node:test';
import assert from 'node:assert/strict';
import { crowded, crowdedLines, commutes, said, digest, aiName } from '../scripts/lib/answers.mjs';
// 아래 답은 시험용으로 지은 글이다. 실제 AI 답이 아니다.
const ST = new Set(['신림', '봉천', '망원', '가양']);

test('열차가 붐빈다는 문장만 찾는다', () => {
  assert.equal(crowded('* **주의:** 9호선 급행은 지옥철이라 힘들어요. 월세는 싸요.'), '9호선 급행은 지옥철이라 힘들어요.');
  for (const t of ['평균 월세는 97만원이고 9호선이 가까워요', '골목은 인파로 밤에 시끄러워요', '낮과 밤의 소음과 혼잡도', '출퇴근하기 좋아요', '']) assert.equal(crowded(t), '', t);
});
test('출근을 말했는지 본다', () => { assert.ok(commutes('강남 출퇴근이 편해요')); assert.ok(!commutes('월세가 싸요')); assert.ok(!commutes(null)); });
test('동네를 권한 문장을 고르고, 출퇴근 이야기를 먼저 고른다', () => {
  const t = '- **봉천·신림(관악구)** — 월세가 다른 곳보다 싼 편이에요. 2호선으로 강남까지 20분이면 가요.[1]\n- **망원** — 한강이 가깝고 카페가 많아요.';
  assert.equal(said(t, ['신림'], ['봉천', '신림', '망원']), '2호선으로 강남까지 20분이면 가요.');
  assert.equal(said(t, ['망원'], ['봉천', '신림', '망원']), '한강이 가깝고 카페가 많아요.');
});
test('표에서는 동네 다음 칸을, 제목 줄에서는 아래에 딸린 줄을 읽는다', () => {
  assert.equal(said('| 동네 | 장점 | 대상 |\n|---|---|---|\n| 신림/봉천 | 월세 부담이 적고 원룸이 많음 | 월세를 가장 아끼고 싶은 사회초년생 |', ['봉천']), '월세 부담이 적고 원룸이 많음');
  assert.equal(said('* **강서구 (가양동 / 9호선)**\n  * **장점:** 급행을 타면 여의도까지 금방 가요.\n* **마포구**\n  * 홍대가 가깝고 놀 곳이 많아요.', ['가양동']), '급행을 타면 여의도까지 금방 가요.');
});
test('다른 동네만 말한 문장, 목록, 당부하는 말은 옮기지 않는다', () => {
  assert.equal(said('- 신림: 망원은 여의도로 출근하기 편하다는 평이 있어요.', ['신림'], ['신림', '망원']), '');
  assert.equal(said('- 관악구 (신림·봉천·낙성대·서울대입구)', ['신림']), '');
  assert.equal(said('- 신림: 역에서 집까지 가는 길을 꼭 확인하세요.', ['신림']), '');
});
test('AI 이름은 모델이 바뀌어도 서비스 이름으로 적는다', () => {
  assert.equal(aiName('openai/gpt-9'), 'ChatGPT'); assert.equal(aiName('serpapi/naver-ai-mode'), '네이버 AI탭'); assert.equal(aiName('new/one', '새 AI'), '새 AI');
});
const res = over => ({ week_start: '2026-12-27', methodology_version: '7.3', question: { slug: 'q', text: '동네 추천해 줘' }, models: [], responses: [{ model_id: 'openai/x', status: 'ok', measured_at: '2026-12-26T15:00:00Z', response_text: '- 신림: 강남으로 출근하기 편한 동네예요.', entities: [{ name: '관악구', rank: 1 }, { name: '신림', rank: 2, slug: '신림' }] }, { model_id: 'google/y', status: 'failed', response_text: null }], ...over });
// 인용은 첫 문장 하나지만, 「2호선이 붐빈다고 말한 답변 0개」는 뒤 문장까지 봐야 맞다
test('붐빈다고 말한 호선은 답 전체에서 찾는다', () => {
  const t = '9호선 급행은 지옥철이라 힘들어요. 월세는 싸요.\n- 2호선도 출근 시간에 매우 혼잡해요.\n- 7호선은 여유로워요.';
  assert.equal(crowded(t), '9호선 급행은 지옥철이라 힘들어요.'); assert.deepEqual(crowdedLines(t), ['9', '2']); assert.deepEqual(crowdedLines('월세가 싸요'), []);
  assert.deepEqual(digest(res({ responses: [{ model_id: 'a/b', status: 'ok', response_text: t, entities: [{ name: '신림', slug: '신림' }] }] }), ST).answers[0]?.crowdLines, ['9', '2']);
});
test('응답을 저장할 꼴로 줄인다. 원문은 남기지 않는다', () => {
  const d = digest(res(), ST);
  assert.equal(d.answers.length, 1); assert.deepEqual(d.answers[0].places, [{ st: '신림', name: '신림', slug: '신림', said: '강남으로 출근하기 편한 동네예요.' }]);
  assert.deepEqual(d.answers[0].rest, ['관악구']); assert.ok(!JSON.stringify(d).includes('response_text'));
});
test('모양이 다르거나 빈 응답은 받지 않는다', () => {
  assert.throws(() => digest({}, ST), /모양/); assert.throws(() => digest(res({ responses: [] }), ST), /하나도 없/);
  assert.throws(() => digest(res({ responses: [{ model_id: 'a/b', status: 'ok', response_text: '어디로 출근하세요?', entities: [] }] }), ST), /찾지 못/);
});
test('다른 동네를 권하며 가는 곳으로만 나온 이름은 그 동네 이야기로 보지 않는다', () => {
  const t = '- 2호선에 탑승한 월세 저렴한 신대방을 강남 출퇴근 직장인에게 적합한 곳으로 소개합니다.';
  assert.equal(said(t, ['강남', '강남'], ['신대방']), ''); assert.match(said(t, ['신대방', '신대방'], ['강남']), /신대방을 강남 출퇴근/);
});
test('다른 곳을 권하며 견준 이름은 그 동네를 권한 말로 보지 않는다', () => {
  const t = '- 마곡 중심부보다 가양역이나 화곡동 일대에서 합리적인 월세 매물을 찾기 쉽습니다.';
  assert.equal(said(t, ['마곡', '마곡'], ['가양']), ''); assert.match(said(t, ['가양', '가양'], ['마곡']), /찾기 쉽습니다/);
});
test('「마곡지구로 출퇴근」도 가는 곳이다', () => { assert.equal(said('- 여의도나 마곡지구로 출퇴근하는 사회초년생에게 적합합니다.', ['마곡', '마곡'], ['가양']), ''); });
test('「마곡 대비」도 견준 말이다', () => { assert.equal(said('- 여의도 출퇴근 최적, 마곡 대비 합리적 시세', ['마곡', '마곡'], ['가양']), ''); });
