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
  const js = readFileSync(join(out, 'assets/app.js'), 'utf8'); assert.doesNotThrow(() => new Function(js)); assert.doesNotMatch(js, /\/\*(WORDS|NETJS|CORE|PICK|WEEK5|FIVE|CAR|CARD)\*\//);
});

test('회사 쪽마다 첫 HTML에 그 회사의 월세 예산과 혼잡 시간 제한이 있고, 화면이 받는 자료로 만든 문제와 같다', () => {
  const W = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8')), N = JSON.parse(readFileSync(join(out, 'data/net.json'), 'utf8')), at = b => N.st.findIndex(x => x[0] === b && x.length > 1);
  // 화면과 같은 자료, 같은 코드로 문제를 만든다
  const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { weekOf, waysOf, makeRoute, tally, G } = new Function('NET', ['words.js', 'net.js', 'pick.js', 'week5.js', 'five.js'].map(src).join('\n') + ';return { weekOf, waysOf, makeRoute, tally, G };')(N);
  const fiveOf = b => weekOf(W.ais, b, (x, y) => tally(makeRoute(at(x), at(y)), 1).over, x => G.at[at(x)].map(k => k[0]), x => N.st[at(x)][2] || [], W.week);
  let n = 0; for (const [f, b] of [['index.html', '강남'], ...W.offices.map(b => [`to/${W.slug[b]}/index.html`, b])]) {
    const five = fiveOf(b); if (!five) continue; n++; const t = body(pages.find(([p]) => p === f)[1]), ways = waysOf(five);
    assert.ok(ways.length > 0 && ways.length < 243); assert.ok(t.includes(`${b}까지, 5일만 출근해 보세요!`), f); assert.ok(t.includes(`월세 합계 ${five.won}만 원, 혼잡 시간 ${five.limit}분 제한!`), f);
  }
  assert.ok(n > 0, '회사 여덟 곳에 문제가 하나도 없다');
});
test('첫 화면은 혼잡 시간의 뜻과 새 문제가 나오는 때를 알려 주고, 처음에는 시작 단추 하나만 권한다', () => {
  for (const f of ['index.html', 'to/gangnam/index.html']) {
    const h = pages.find(([p]) => p === f)[1], start = h.slice(h.indexOf('id="start"'), h.indexOf('id="find"')), t = body(start);
    assert.ok(t.includes('혼잡 시간은 정원을 넘긴 칸에 타고 있는 시간이에요.'), f); assert.ok(t.includes('매주 월요일 새 문제!'), f);
    // 다른 방식은 한 번 해 본 뒤에 보인다
    assert.match(start, /<button[^>]*id="alt"[^>]* hidden/, f); assert.match(start, /<button[^>]*id="back5"[^>]* hidden/, f);
  }
  // 동네에서 회사까지 타 보는 쪽에는 5일 규칙이 없다
  assert.ok(pages.find(([p]) => p === 'from/bongcheon/gangnam/index.html')[1].includes('<p id="rule"></p>'));
});
// 게임에서 쓰지 않기로 한 말. 버티고개는 6호선 역 이름이다. 주석과 AI가 한 말(따옴표 안)은 보지 않는다
const STALE = /버티(?!고개)|버텨|버틸|버틴|끼이|끼여|끼인|끼일|끼였|끼었|덜 끼|끼는 (방|동네)|견주|견줘|견줬|셈한|셈했|셈하|낱말|가운데값|닷새|사흘|나흘|맨 먼저 꼽|본보기|팔 힘/;
test('버리기로 한 말이 쪽에도 게임 코드에도 남아 있지 않다', () => {
  for (const [f, h] of pages) { const t = body(h).replace(/“[^”]*”/g, ''), m = t.match(STALE); assert.equal(m && t.slice(Math.max(0, m.index - 20), m.index + 20), null, f); }
  for (const f of ['app.js', 'words.js', 'map.js', 'pick.js', 'card.js', 'week5.js', 'five.js', 'game.html']) { const t = readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, ''), m = t.match(STALE); assert.equal(m && t.slice(Math.max(0, m.index - 30), m.index + 30), null, f); }
});

// GenRank 자료를 보여 주는 곳에는 그 자료가 나온 GenRank 쪽으로 가는 링크가 있다
const html = f => pages.find(([p]) => p === f)[1], ENT = 'https://www.genrank.com/ko-kr/e/', ents = h => new Set([...h.matchAll(/href="(https:\/\/www\.genrank\.com\/ko-kr\/e\/[^"]+)"/g)].map(m => m[1]));
const data = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8')), entOf = st => ENT + encodeURIComponent(data.by[st].slug);
test('답변 수를 적은 동네마다 GenRank의 그 동네 페이지로 가는 링크가 있다', () => {
  const top = data.top.filter(t => t.n > 1).map(t => t.st), now = [...new Set(data.ais.flatMap(a => a.places.map(p => p.st)))];
  for (const st of top.slice(0, 14)) assert.ok(ents(html('index.html')).has(entOf(st)), '첫 쪽 ' + st);
  for (const st of top.filter(s => s !== '강남')) assert.ok(ents(html('to/gangnam/index.html')).has(entOf(st)), '회사 쪽 ' + st);
  for (const st of top) assert.ok(ents(html('week/index.html')).has(entOf(st)), '이번 주 쪽 ' + st);
  assert.ok(now.length > 5);
});
test('동네를 모두 모은 쪽이 있고, 모든 쪽의 메뉴에서 갈 수 있다', () => {
  const h = html('from/index.html'); for (const st of data.page) { assert.ok(h.includes(`href="${base}from/${data.slug[st]}/"`), st); assert.ok(ents(h).has(entOf(st)), st); }
  for (const [f, x] of pages) assert.match(x, new RegExp(`<nav class="top">[\\s\\S]*?href="${base}from/"`), f);
});
test('README에 적은 우리 주소와 그림이 실제로 있다', () => {
  const md = readFileSync(new URL('../README.md', import.meta.url), 'utf8'), ours = [...md.matchAll(/https:\/\/serenwoon\.github\.io\/commute-train\/([\w./-]*)/g)].map(m => m[1]), pics = [...md.matchAll(/(?:src="|\]\()(docs\/[^")]+)/g)].map(m => m[1]);
  assert.ok(ours.length >= 6 && pics.length >= 3, `주소 ${ours.length}, 그림 ${pics.length}`);
  for (const u of ours) assert.ok(existsSync(join(out, u.endsWith('/') || !u ? u + 'index.html' : u)), u); for (const p of pics) assert.ok(existsSync(new URL('../' + p, import.meta.url)), p);
});
test('게임 코드가 찾는 자리가 화면 틀에 모두 있다', () => {
  const g = readFileSync(new URL('../src/game.html', import.meta.url), 'utf8'), have = new Set([...g.matchAll(/id="(\w+)"/g)].map(m => m[1]).concat('pen')), want = new Set([...readFileSync(new URL('../src/app.js', import.meta.url), 'utf8').matchAll(/\$\('(\w+)'\)/g)].map(m => m[1]));
  assert.deepEqual([...want].filter(x => !have.has(x)), []);
});
