// 쪽을 임시 폴더에 만들어 링크, 제목, 설명, 키가 새지 않는지를 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const out = mkdtempSync(join(tmpdir(), 'site-')), { base, origin } = JSON.parse(readFileSync(new URL('../site.json', import.meta.url)));
execFileSync(process.execPath, [new URL('../scripts/build.mjs', import.meta.url).pathname], { env: { ...process.env, OUT_DIR: out, GENRANK_API_KEY: '' } });
const files = readdirSync(out, { recursive: true }).map(String), pages = files.filter(f => f.endsWith('.html')).map(f => [f, readFileSync(join(out, f), 'utf8')]);
const body = h => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
test('쪽마다 제목, 설명, 공유 그림, 색인 허용, 본문이 첫 HTML에 있다', () => {
  assert.ok(pages.length > 100); const titles = new Map();
  for (const [f, h] of pages) {
    const t = h.match(/<title>([^<]+)<\/title>/)?.[1], d = h.match(/name="description" content="([^"]+)"/)?.[1], og = h.match(/og:image" content="([^"]+)"/)?.[1];
    assert.ok(t && d, f); assert.equal(titles.get(t), undefined, `${f} 와 ${titles.get(t)} 의 제목이 같다`); titles.set(t, f);
    assert.ok(existsSync(join(out, og.replace(origin + base, ''))), `${f} 공유 그림이 없다: ${og}`);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, f + ' h1'); if (f !== '404.html') { assert.match(h, /content="index,follow"/); assert.ok(body(h).replace(/\s+/g, '').length > 500, f + ' 본문이 짧다'); assert.match(h, /출처: GenRank\.com|출처: <a href="https:\/\/www\.genrank\.com/); }
  }
});
test('안쪽 링크가 모두 이어진다', () => {
  const bad = new Set(); for (const [f, h] of pages) for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) { const p = u.replace(base, ''); if (!existsSync(join(out, u.endsWith('/') ? p + 'index.html' : p))) bad.add(f + ' → ' + u); }
  assert.deepEqual([...bad], []);
});
test('채워지지 않은 값이 없다', () => { for (const [f, h] of pages) assert.doesNotMatch(body(h), /undefined|NaN|null|\{\{|\[object/, f); });
test('조사가 맞는다', () => {
  const end = c => (c.charCodeAt(0) - 0xac00) % 28;
  for (const [f, h] of pages) { const t = body(h); for (const [w, c, j] of t.matchAll(/[가-힣]*([가-힣])(이에요|예요)(?![가-힣])/g)) assert.equal(j === '이에요', end(c) > 0 || w.endsWith('이이에요'), `${f}: ${w}`); }
});
test('키와 GenRank를 부르는 주소가 브라우저로 나가지 않는다', () => { for (const f of files.filter(x => /\.(html|js|json|txt|xml)$/.test(x))) assert.doesNotMatch(readFileSync(join(out, f), 'utf8'), /grk_|GENRANK_API_KEY|genrank\.com\/api/, f); });
test('끼워 맞춘 게임 코드가 문법에 맞고, 남은 자리표시가 없다', () => {
  const js = readFileSync(join(out, 'assets/app.js'), 'utf8'); assert.doesNotThrow(() => new Function(js)); assert.doesNotMatch(js, /\/\*(WORDS|NETJS|CORE|PICK|WEEK5|CAR|CARD)\*\//);
});

test('이번 주에 싣는 닷새 문제에 금요일까지 가는 길이 있고, 첫 화면의 월세 예산과 한도가 그 문제와 같다', () => {
  const five = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8')).five; if (!five) return; // 답이 모자란 주에는 방 세 곳 고르기로 연다
  const ways = new Function(readFileSync(new URL('../src/week5.js', import.meta.url), 'utf8') + ';return waysOf;')()(five), home = body(pages.find(([f]) => f === 'index.html')[1]);
  assert.equal(five.days.length, 5); assert.ok(ways.length > 0 && ways.length < 243); assert.ok(home.includes(`월세 합계 ${five.won}만 원`)); assert.ok(home.includes(`혼잡 시간 ${five.limit}분`));
});
// 게임에서 쓰지 않기로 한 말. 버티고개는 6호선 역 이름이다. 주석과 AI가 한 말(따옴표 안)은 보지 않는다
const STALE = /버티(?!고개)|버텨|버틸|버틴|끼이|끼여|끼인|끼일|끼였|끼었|덜 끼|끼는 (방|동네)|견주|견줘|견줬|셈한|셈했|셈하|낱말|가운데값|닷새|사흘|나흘|맨 먼저 꼽|본보기|팔 힘/;
test('버리기로 한 말이 쪽에도 게임 코드에도 남아 있지 않다', () => {
  for (const [f, h] of pages) { const t = body(h).replace(/“[^”]*”/g, ''), m = t.match(STALE); assert.equal(m && t.slice(Math.max(0, m.index - 20), m.index + 20), null, f); }
  for (const f of ['app.js', 'words.js', 'pick.js', 'card.js', 'week5.js', 'game.html']) { const t = readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, ''), m = t.match(STALE); assert.equal(m && t.slice(Math.max(0, m.index - 30), m.index + 30), null, f); }
});
