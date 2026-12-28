import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const p = new Function(readFileSync(new URL('../src/words.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/pick.js', import.meta.url), 'utf8') + ';return { hide, deckOf, three, cut, target, hints };')();
const show = l => l.map(([t, h]) => h ? '□' : t).join('');
test('권한 동네의 이름만 가리고 회사 쪽 이름은 남긴다', () => {
  assert.equal(show(p.hide('강남 직장인이라면 봉천동(서울대입구), 신림, 구로디지털단지 인근이 많이 거론됩니다.', ['봉천', '서울대입구', '신림', '구로디지털단지'])), '강남 직장인이라면 □(□), □, □ 인근이 많이 거론됩니다.');
  assert.equal(show(p.hide('마곡 중심부보다 가양역이나 화곡동 일대에서', ['마곡동', '가양', '화곡'])), '□ 중심부보다 □이나 □ 일대에서');
  assert.equal(show(p.hide('가산디지털단지역(1·7호선) 인근', ['가산', '가산디지털단지'])), '□(1·7호선) 인근');
});
test('낱말 속에 우연히 든 글자는 가리지 않는다', () => {
  assert.equal(show(p.hide('마포구의 조용한 골목, 구의역 쪽', ['구의'])), '마포구의 조용한 골목, □ 쪽');
  assert.equal(show(p.hide('조용한 동네예요.', [])), '조용한 동네예요.');
});
const ais = [{ ai: 'A', places: [{ st: '가양', name: '가양', said: '강남까지 매우 수월합니다.' }, { st: '강남', name: '강남', said: '회사가 있는 동네라 월세가 비쌉니다.' }, { st: '발산', name: '발산', said: '' }] }, { ai: 'B', places: [{ st: '성수', name: '성수동', said: '젊은 층이 찾는 상권이 좋습니다.' }, { st: '신림', name: '신림', said: '서울 다른 곳보다 월세가 쌉니다.' }, { st: '봉천', name: '봉천', said: '서울 다른 곳보다 월세가 쌉니다.' }] }, { ai: 'C', places: [{ st: '왕십리', name: '왕십리', said: '여러 호선이 지나 교통이 편리함' }, { st: '화곡', name: '화곡', said: '강남 출퇴근이 편리합니다.' }] }];
const OVER = { 가양: 24, 성수: 0, 신림: 15, 봉천: 15, 왕십리: 0, 화곡: 20 }, over = st => OVER[st];
test('말이 있는 동네만, 회사 동네를 빼고 모은다', () => {
  const d = p.deckOf(ais, '강남'); assert.deepEqual(d.map(x => x.st), ['가양', '성수', '신림', '봉천', '왕십리', '화곡']); assert.ok(!d[0].names.includes('강남'));
});
test('방 셋은 동네와 말이 서로 다르고, 덜 끼는 방과 더 끼는 방이 함께 나온다', () => {
  const d = p.deckOf(ais, '강남');
  for (let n = 0; n < 200; n++) { const l = p.three(d, over, new Set(), Math.random); assert.equal(l.length, 3); assert.equal(new Set(l.map(x => x.st)).size, 3); assert.equal(new Set(l.map(x => x.said)).size, 3); const o = l.map(x => over(x.st)); assert.ok(Math.max(...o) - Math.min(...o) >= 5); }
});
test('본 방은 다 볼 때까지 다시 나오지 않고, 모자라면 처음부터 다시 돈다', () => {
  const d = p.deckOf(ais, '강남'); let round = 0;
  for (let n = 0; n < 300; n++) {
    const used = new Set(), a = p.three(d, over, used, Math.random); assert.equal(used.size, 3); const b = p.three(d, over, used, Math.random); assert.equal(b.length, 3);
    // 남은 방으로 셋을 채우면 겹치지 않고, 못 채우면 본 방을 비우고 다시 돈다. 다시 돌 때는 우연히 같은 셋이 나올 수도 있다
    if (used.size === 6) assert.ok(!b.some(x => a.includes(x))); else { assert.equal(used.size, 3); round++; }
  }
  assert.ok(round > 0 && round < 300);
  assert.equal(p.three(d.slice(0, 2), over, new Set(), Math.random), null);
});
test('고칠 낱말은 칭찬하는 말부터 고르고, 끝의 점은 낱말에 넣지 않는다', () => {
  const at = t => { const l = p.cut(t); return l[p.target(l)].w; };
  assert.equal(at('9호선 급행을 타면 여의도, 강남권까지 진입하기 매우 수월합니다.'), '수월합니다');
  assert.equal(at('6호선을 이용해 공덕, 용산, 합정 등으로 출퇴근하기 좋습니다.'), '좋습니다');
  assert.equal(at('지하철 2호선을 통해 강남권까지 20~30분 내외로 이동할 수 있어 직장인 선호도가 높습니다.'), '20~30분');
  assert.equal(at('지하철이 많고 월세가 상대적으로 높은 편입니다.'), '편입니다');
  assert.equal(p.cut('좋습니다. 네').map(x => x.w + x.tail).join(' '), '좋습니다. 네');
});
test('본보기 낱말은 고칠 낱말과 말끝이 같다', () => {
  for (const [w, end] of [['수월합니다', /니다$/], ['편리하고', /고$/], ['유리하다는', /다는$/], ['만해요', /요$/], ['탄탄함', /[함빔힘]$/], ['강점으로', /로$/], ['뛰어나지만', /지만$/], ['입지입니다', /입니다$/], ['20~30분', /15분$/]]) for (const h of p.hints(w, { over: 12, ride: 15 })) assert.match(h, end, w);
  assert.notDeepEqual(p.hints('수월합니다', { over: 0, ride: 15 }), p.hints('수월합니다', { over: 12, ride: 15 }));
});
test('호선을 말한 문장은 그 역에 그 호선이 서야 쓴다', () => {
  const lines = st => ({ 마곡: ['5'], 가양: ['9'], 군자: ['5', '7'] })[st], a = [{ ai: 'A', places: ['마곡', '가양'].map(st => ({ st, name: st, said: '9호선 급행을 타면 강남까지 매우 수월합니다.' })) }, { ai: 'B', places: [{ st: '군자', name: '군자', said: '5·7호선 교통을 쓰는 차분한 주거지입니다.' }] }, { ai: 'C', places: [{ st: '마곡', name: '마곡', said: '새 건물이 많아 주거 환경이 깔끔합니다.' }] }];
  assert.deepEqual(p.deckOf(a, '강남', lines).map(x => x.ai + x.st), ['A가양', 'B군자', 'C마곡']);
});
test('「살펴볼 만해요」는 한 덩어리로 바꾼다. 뒤쪽만 바꾸면 「살펴볼 빽빽해요」가 된다', () => {
  for (const [t, w, end] of [['회사가 마곡·여의도 등 서쪽이면 살펴볼 만해요.', '살펴볼 만해요', /요$/], ['번화한 편이지만 다양한 생활 편의를 원하면 고려할 만합니다.', '고려할 만합니다', /니다$/]]) {
    const l = p.cut(t), i = p.target(l); assert.equal(l[i].w, w); assert.equal(l[i].tail, '.');
    assert.equal(l.map(x => x.head + x.w + x.tail).join(' '), t); for (const h of p.hints(l[i].w, { over: 12, ride: 15 })) assert.match(h, end);
  }
});
