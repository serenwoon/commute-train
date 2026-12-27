import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toStation, placesOf, roman } from '../scripts/lib/places.mjs';
const NET = JSON.parse(readFileSync(new URL('../data/net.json', import.meta.url))), ST = new Set(NET.st.filter(s => s.length > 1).map(s => s[0]));

test('GenRank가 쓴 여러 꼴의 이름을 역 하나로 잇는다', () => {
  const want = { '신림': '신림', '봉천동': '봉천', '화곡동': '화곡', '구산 (은평구)': '구산', '동작구 상도동': '상도', '마포구 서교동': '홍대입구', '가양3동': '가양', '역삼1동': '역삼', '상암': '디지털미디어시티', '명동': '명동', '가산': '가산디지털단지', '능동': '어린이대공원', '노원 공릉': '공릉', '성수동': '성수', '신림역': '신림', '마포구 성산동': '마포구청', '구로동': '구로디지털단지' };
  for (const [n, s] of Object.entries(want)) assert.equal(toStation(n, ST), s, n);
});
test('구 이름, 서울 밖, 동네가 아닌 이름은 잇지 않는다', () => {
  for (const n of ['관악구', '서울 용산', '창원', '서울 청년안심주택', '중구 (서울)', '성북', '불광천', '강북', '']) assert.equal(toStation(n, ST), '', n);
});
test('나온 순서를 지키고 같은 역은 한 번만 센다', () => {
  const r = placesOf([{ name: '신림동', rank: 3, slug: 'b' }, { name: '관악구', rank: 1, slug: 'g' }, { name: '봉천', rank: 2, slug: 'a' }, { name: '신림', rank: 4, slug: 'c' }], ST);
  assert.deepEqual(r.places.map(p => p.st), ['봉천', '신림']); assert.deepEqual(r.rest, ['관악구']);
  assert.deepEqual(placesOf(null, ST).places, []);
});
test('역 이름마다 주소가 다르고 주소에 쓸 수 있는 글자뿐이다', () => {
  const all = NET.st.map(s => roman(s[0]));
  assert.equal(new Set(all).size, all.length, all.filter((x, i) => all.indexOf(x) !== i).join());
  for (const x of all) assert.match(x, /^[a-z0-9-]+$/);
});
