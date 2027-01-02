// 첫 HTML만 읽어도 보이는 것: 열차 한 칸의 그림, 첫 화면의 배치 규칙, 질문 쪽
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { firstCss } from '../scripts/lib/first.mjs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), css = read('src/style.css');
const C = new Function(read('src/crowd.js') + ';return { dotsOf, overAt, crowdSvg, DOTS };')(), V = new Function(read('src/words.js') + 'const tenth=n=>n,YEAR=245;' + read('src/visit.js') + ';return { agentUrl, agentText };')();
const out = mkdtempSync(join(tmpdir(), 'first-')); execFileSync(process.execPath, ['scripts/build.mjs'], { env: { ...process.env, OUT_DIR: out }, stdio: 'ignore' });
const page = p => readFileSync(join(out, p, 'index.html'), 'utf8'), week = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8'));

test('점의 수는 사람 수와 같고, 빨간 점은 정원을 넘긴 만큼이며, 모두 칸 안에 있다', () => {
  for (const [n, seats] of [[232, 160], [152, 160], [160, 160], [161, 160], [223, 154]]) {
    const l = C.dotsOf(n), svg = C.crowdSvg('봉천', n, seats);
    assert.equal(l.length, n); assert.equal(l.filter((_, i) => C.overAt(i, n, seats)).length, Math.max(0, n - seats));
    assert.equal((svg.match(/h0/g) || []).length, n); assert.equal(svg.includes('class="more"'), n > seats);
    assert.ok(l.every(([x, y]) => x > 4 && x < C.DOTS.wide - 4 && y > 4 && y < C.DOTS.high - 4)); assert.equal(new Set(l.map(String)).size, n);
  }
});
test('첫 쪽의 첫 HTML에 두 열차의 그림과 첫 화면 배치 규칙이 있다', () => {
  const h = page(''), first = h.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.equal((h.match(/<figure class="crowd">/g) || []).length, week.hello ? 2 : 0);
  for (const x of ['#start h1', '#hpick', '#ride', '@media (max-width:359px)', '@media (max-height:700px)', '@media (max-height:539px) and (min-width:560px)', '@media (min-width:1000px)', '--big:', '--me:']) assert.ok(first.includes(x), x);
  assert.ok(first.length < 14000, first.length + '자'); assert.ok(h.indexOf('<style>') < h.indexOf('assets/style.css'), '전체 규칙이 뒤에 와야 화면이 달라지지 않는다');
});
test('첫 HTML의 글은 규칙보다 두 열차와 말풍선이 먼저 보이게 들어 있다', () => {
  const h = page(''), other = page('to/gangnam'), at = x => h.indexOf(x);
  if (!week.hello) return;
  assert.ok(h.includes(`<b>${week.hello.hard}</b><small>월세 ${week.hello.won[0]}만</small>`) && at('id="hpick"') < at('id="rule"'));
  assert.match(h, /<div id="call" role="status"><b>강남역이에요\. 내리세요!<\/b><span>노란 단추를/);
  assert.ok(other.includes('<div id="call" role="status" hidden><b></b>') && /id="hpick"[^>]*><\/div>/.test(other));
  assert.ok(css.includes('#start:not([data-hi])~#stage #call{display:none}'), '다시 온 사람에게는 말풍선이 잠깐도 보이지 않는다');
});
test('골라 넣은 규칙은 모두 style.css에 있는 그대로다', () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const b of firstCss(css).split('\n').filter(x => /^[^@{}]+\{[^{}]+\}$/.test(x))) assert.ok(plain.includes(b), b.slice(0, 60));
});
test('질문 쪽은 GenRank의 질문과 끝 이름이 같고, 답변을 하나도 빼지 않는다', () => {
  const s = week.question.slug, h = page(`q/${s}`), rows = h.slice(h.indexOf('<tbody>'), h.indexOf('</tbody>')).match(/<tr>/g);
  assert.ok(h.includes(`https://www.genrank.com/ko-kr/q/${s}`)); assert.ok(h.includes(week.question.text)); assert.equal(rows.length, week.total);
  assert.ok(page('').includes(`q/${s}/"`)); assert.ok(existsSync(new URL(`../public/og/q-${s}.jpg`, import.meta.url)));
});
test('부동산 문자에는 역, 월세, 회사 역이 들어가고 주소는 그 역에서 부동산을 찾는다', () => {
  const t = V.agentText('삼전역', 62, '강남역', 10); for (const x of ['삼전역', '62만 원', '강남역', '10분']) assert.ok(t.includes(x), x);
  assert.equal(decodeURIComponent(V.agentUrl('삼전역')), 'https://map.kakao.com/link/search/삼전역 부동산');
});
