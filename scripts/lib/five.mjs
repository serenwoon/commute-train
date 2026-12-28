// 화면에서 쓰는 문제 만들기(src/five.js)를 쪽을 만들 때도 그대로 쓴다
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8');
export const { weekOf, luckOf } = new Function(['words.js', 'pick.js', 'week5.js', 'shake.js', 'five.js'].map(read).join('\n') + ';return { weekOf, luckOf };')();
