// 화면에서 쓰는 길 찾기(src/net.js)를 쪽을 만들 때도 그대로 쓴다
import { readFileSync } from 'node:fs';
const at = p => new URL('../../' + p, import.meta.url);
export const NET = JSON.parse(readFileSync(at('data/net.json')));
export const engine = new Function('NET', readFileSync(at('src/net.js'), 'utf8') + ';return { makeRoute, tally, passed, stName, G };')(NET);
export const ID = new Map(NET.st.map((s, i) => [s[0], i]));
export const SEATS = L => L === '9' ? 154 : 160;
