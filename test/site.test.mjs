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
  const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8'), { weekOf, waysOf, makeRoute, tally, G } = new Function('NET', ['words.js', 'net.js', 'pick.js', 'week5.js', 'shake.js', 'five.js'].map(src).join('\n') + ';return { weekOf, waysOf, makeRoute, tally, G };')(N);
  const fiveOf = b => weekOf(W.ais, b, (x, y) => tally(makeRoute(at(x), at(y)), 1).over, x => G.at[at(x)].map(k => k[0]), x => N.st[at(x)][2] || [], W.week, (x, y) => tally(makeRoute(at(x), at(y)), 1).peak);
  let n = 0; for (const [f, b] of [['index.html', '강남'], ...W.offices.map(b => [`to/${W.slug[b]}/index.html`, b])]) {
    const five = fiveOf(b); if (!five) continue; n++; const t = body(pages.find(([p]) => p === f)[1]), ways = waysOf(five);
    assert.ok(ways.length > 0 && ways.length < 243); assert.ok(t.includes(`${b}까지, 5일만 출근해 보세요!`), f); assert.ok(t.includes(`월세 합계 ${five.won}만 원, 붐비는 칸은 ${five.limit}분까지!`), f);
  }
  assert.ok(n > 0, '회사 여덟 곳에 문제가 하나도 없다');
});
test('주간 쪽 제목에는 동네를 추천한 AI만 센다. 답은 했지만 동네를 말하지 않은 AI는 빼고', () => {
  const n = data.ais.filter(a => a.places.length).length, h = html('week/index.html'); assert.ok(h.match(/<title>([^<]+)/)[1].includes(`AI ${n}곳이 추천한`)); assert.ok(h.match(/name="description" content="([^"]+)"/)[1].includes(`AI ${data.ais.length}곳이`));
});
test('첫 화면은 새 문제가 나오는 때를 알려 주고 시작 단추 하나만 권한다. 혼잡 시간의 뜻은 방 고르는 화면에 있다', () => {
  for (const f of ['index.html', 'to/gangnam/index.html']) {
    const h = pages.find(([p]) => p === f)[1], start = h.slice(h.indexOf('id="start"'), h.indexOf('id="find"')), t = body(start);
    assert.ok(t.includes('매주 월요일 새 문제!'), f);
    assert.ok(body(h.slice(h.indexOf('id="choose"'), h.indexOf('id="day"'))).includes('혼잡 시간은 정원을 넘긴 칸에 타고 있는 시간이에요.'), f);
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
  for (const f of ['app.js', 'shake.js', 'words.js', 'map.js', 'pick.js', 'card.js', 'week5.js', 'five.js', 'game.html']) { const t = readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, ''), m = t.match(STALE); assert.equal(m && t.slice(Math.max(0, m.index - 30), m.index + 30), null, f); }
});

// 이름이 겹치면 게임이 아예 뜨지 않는다. 파일 여럿을 한 덩어리로 합치므로 합친 뒤에 본다
test('합친 게임 코드는 문법 오류 없이 읽힌다', () => {
  const js = readFileSync(join(out, 'assets/app.js'), 'utf8');
  assert.ok(js.length > 50000); assert.doesNotThrow(() => new Function(js));
});

// 흔들기 찬스: 흔들 수 없는 사람도 버튼으로 열 수 있고, 움직임은 밖으로 나가지 않는다
test('흔들기 찬스는 버튼으로도 열리고, 흔들기 전에는 동네 이름과 인원을 보여 주지 않는다', () => {
  const g = pages.find(([p]) => p === 'index.html')[1], js = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/shake.js', import.meta.url), 'utf8');
  assert.match(g, /<button type="button" id="cshake" hidden>/); assert.match(g, /<section class="sheet" id="shake" aria-labelledby="stitle" hidden>/);
  assert.match(js, /버튼으로 흔들기/); assert.match(js, /requestPermission/);
  assert.doesNotMatch(js, /sendBeacon|XMLHttpRequest|WebSocket/);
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
// 손으로 쓴 문서. 쪽 목록(docs/pages.md)은 build가 만든다
const docs = ['README.md', 'docs/design.md', 'docs/features.md', 'docs/addresses.md', 'docs/data.md'], doc = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// 앞부분만 읽는 사람도 많다. 처음 온 사람이 찾는 것은 앞에 두고, 자세한 표는 docs/에 둔다
test('README는 짧고, API 경로와 실행 방법, 갱신, 화면 크기, 빈 결과 안내가 앞에 있다', () => {
  const md = doc('README.md'), at = x => { const i = md.indexOf(x); assert.ok(i >= 0, x); return i + x.length; }, bytes = i => Buffer.byteLength(md.slice(0, i));
  assert.ok(md.length <= 4300, `README ${md.length}자`);
  for (const x of ['GET /api/v2/runs', 'GET /api/v2/questions/realestate-best-general/results?week=', 'GET /api/v2/questions/realestate-best-general/history?weeks=10', 'npm run build', 'npm run serve', 'npm test']) assert.ok(at(x) <= 2000, `${x}: ${at(x)}자째`);
  for (const x of ['.github/workflows/weekly.yml', 'GENRANK_API_KEY', '@media (max-width:359px)', '@media (min-width:1000px)', '이번 주에는 추천한 동네가 없어요', '연결이 느려요', '## 화면을 이렇게 만들었습니다', 'docs/8-sizes.jpg']) assert.ok(at(x) <= 3500 && bytes(at(x)) <= 7000, `${x}: ${at(x)}자째`);
  for (const f of docs.slice(1).concat('docs/pages.md')) assert.ok(md.includes(`](${f})`), f);
});
test('README에 적은 색과 글꼴이 실제 모양 파일에 있다', () => {
  const md = doc('README.md'), css = doc('src/style.css'), box = md.slice(md.indexOf('## 화면을 이렇게'), md.indexOf('## 결과가 없거나')), hex = [...box.matchAll(/#[0-9a-f]{6}/g)].map(m => m[0]);
  assert.ok(hex.length >= 2); for (const x of [...hex, 'Black Han Sans', 'Gothic A1']) assert.ok(box.includes(x) && css.includes(x), x);
});
test('문서에 적은 우리 주소와 그림, 파일이 실제로 있다', () => {
  for (const f of docs) for (const [, u] of doc(f).matchAll(/(?:src="|\]\()(?!https?:|#)([^")#]+)/g)) assert.ok(existsSync(new URL(u, new URL('../' + f, import.meta.url))), `${f}: ${u}`);
  for (const f of docs) for (const [, u] of doc(f).matchAll(/`((?:src|scripts|test|data|count|docs|\.github)\/[\w./-]+)`/g)) assert.ok(existsSync(new URL('../' + u, import.meta.url)), `${f}: ${u}`);
  const md = docs.map(doc).join('\n'), ours = [...md.matchAll(/https:\/\/serenwoon\.github\.io\/commute-train\/([\w./-]*)/g)].map(m => m[1]), pics = [...md.matchAll(/src="([^"]+)/g)].map(m => m[1]);
  assert.ok(ours.length >= 6 && pics.length >= 3, `주소 ${ours.length}, 그림 ${pics.length}`);
  // 답변을 쉬는 AI가 생기면 그 AI의 쪽은 없어질 수 있다
  for (const u of ours) if (!u.startsWith('ai/')) assert.ok(existsSync(join(out, u.endsWith('/') || !u ? u + 'index.html' : u)), u);
});
test('회사 쪽마다 그 회사를 넣은 질문이 첫 HTML에 있고, 원래 질문은 GenRank로 이어진다', () => {
  for (const b of data.offices) { const h = html(`to/${data.slug[b]}/index.html`), t = body(h).replace(/\s+/g, ' '), yk = b.endsWith('역') ? b : b + '역'; assert.ok(t.includes(`아침 8시에 지하철을 타고 ${yk}으로 출근하는`), b); assert.ok(t.includes(data.question.text), b); assert.ok(h.slice(h.indexOf('id="ask"')).includes('https://www.genrank.com/ko-kr/q/' + data.question.slug), b); }
});
// 문장이 길면 추천 단어가 아래 붙는 단추 판 뒤로 숨었다. 판 안에 두면 어떤 크기에서도 보인다
test('추천 단어는 카드 만들기 단추와 같은 판에 있다', () => {
  const g = readFileSync(new URL('../src/game.html', import.meta.url), 'utf8'), fix = g.slice(g.indexOf('id="fix"'), g.indexOf('id="end"')), shelf = fix.slice(fix.indexOf('class="shelf"'));
  assert.match(shelf.slice(0, shelf.indexOf('id="xok"')), /id="xhints"[\s\S]*id="xsave"/);
});
// 날짜와 개수는 주마다 바뀌므로 숫자는 같다고 보고, 문구가 실제 쪽과 코드에 있는지만 본다
test('문서의 제목, 설명, 화면 규칙, 안내 문구, 갱신 일정이 실제와 같다', () => {
  const read = doc, md = docs.map(doc).join('\n'), num = t => t.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\d+(\.\d+)?/g, '0'), rows = [...md.matchAll(/^\| [^|]+ \| \d+ \| https:\/\/serenwoon\.github\.io\/commute-train\/(\S*) \| ([^|]+) \| ([^|]+) \| \[[^\]]+\]\(\S+\/commute-train\/(\S+)\) \|$/gm)];
  assert.equal(rows.length, 11);
  for (const [, u, title, , og] of rows) if (existsSync(join(out, u))) { const h = html(u + 'index.html'); assert.equal(num(h.match(/og:title" content="([^"]+)"/)[1]), num(title), u); assert.ok(existsSync(join(out, og)), og); }
  const few = [...doc('README.md').matchAll(/^\| \[[^\]]+\]\(https:\/\/serenwoon\.github\.io\/commute-train\/(\S*)\) \| ([^|]+) \|$/gm)]; assert.equal(few.length, 4);
  for (const [, u, title] of few) assert.equal(num(html(u + 'index.html').match(/og:title" content="([^"]+)"/)[1]), num(title), u);
  const css = read('src/style.css'), media = [...md.matchAll(/`(@media [^`]+)`/g)].map(m => m[1]); assert.ok(media.length >= 5); for (const m of media) assert.ok(css.includes(m), m);
  const src = ['src/app.js', 'src/words.js', 'scripts/build.mjs'].map(read).join('\n'), box = md.slice(md.indexOf('## 자료가 없거나 늦을 때')), says = [...box.slice(0, box.indexOf('\n## ')).matchAll(/^\| [^|]+ \| ([^|]+) \|$/gm)].map(m => m[1]).filter(x => x !== '문구'); assert.equal(says.length, 6); for (const x of says) assert.ok(src.includes(x), x);
  const short = [...doc('README.md').matchAll(/「([^」]+요)[.」]/g)].map(m => m[1]); assert.ok(short.length >= 4); for (const x of short) assert.ok(src.includes(x), x);
  const yml = read('.github/workflows/weekly.yml'); for (const [, c] of md.matchAll(/cron: '([^']+)'/g)) assert.ok(yml.includes(`cron: '${c}'`), c);
});
test('게임 코드가 찾는 자리가 화면 틀에 모두 있다', () => {
  const g = readFileSync(new URL('../src/game.html', import.meta.url), 'utf8'), have = new Set([...g.matchAll(/id="(\w+)"/g)].map(m => m[1]).concat('pen')), want = new Set([...readFileSync(new URL('../src/app.js', import.meta.url), 'utf8').matchAll(/\$\('(\w+)'\)/g)].map(m => m[1]));
  assert.deepEqual([...want].filter(x => !have.has(x)), []);
});

// 첫 화면은 회사를 고르고 바로 시작하는 곳이다. 말뜻 풀이는 그 말이 처음 쓰이는 방 고르기 화면에 둔다
test('첫 화면이 화면 틀의 맨 앞에 있고, 규칙은 한 줄이다', () => {
  const g = readFileSync(new URL('../src/game.html', import.meta.url), 'utf8'), app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.equal(g.match(/<main[^>]*>\s*<(\w+)[^>]*id="(\w+)"/)?.[2], 'start');
  for (const f of ['index.html', 'to/gangnam/index.html']) {
    const rule = html(f).match(/<p id="rule">([\s\S]*?)<\/p>/)[1];
    assert.match(rule, /월세 합계 [\d,]+만 원, 붐비는 칸은 [\d.]+분까지/, f); assert.ok(body(rule).trim().length < 40, `${f}: ${body(rule)}`);
  }
  assert.match(app, /'월세와 AI 추천을 보고 고르세요! 정원을 넘긴 칸에 타면 혼잡 시간이 쌓여요\.'/); assert.match(app, /\$\('cnote'\)\.textContent = \(picks5\.length \? '혼잡 시간은 정원을 넘긴 칸에 타고 있는 시간이에요/); // 월요일에는 위에서 알려 주고, 화요일부터는 아래에 둔다
});
// 읽고 나서 남에게 말할 수 있는 사실을 분모와 함께 맨 앞에 둔다. 개수는 주마다 바뀐다
test('첫 쪽 자료는 첫 장면에서 흔들어 본 두 동네로 시작하고, 숫자마다 근거로 이어진다', () => {
  const W = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8')).hello, h = html('index.html'), more = h.split('id="more"')[1], first = more.slice(more.indexOf('<h2'), more.indexOf('<h2', more.indexOf('<h2') + 3));
  // 조건에 맞는 두 동네가 없는 주에는 첫 장면도, 이 자료도 없다
  assert.equal(/<section[^>]*id="start"[^>]* data-hi/.test(h), !!W); assert.doesNotMatch(html('to/gangnam/index.html'), /id="start"[^>]* data-hi/);
  if (!W) return;
  assert.match(first, /<h2>월세는 [^<]*정원 넘긴 열차는 1년에 \d+시간 차이<\/h2>/); assert.match(first, /https:\/\/www\.genrank\.com\/ko-kr\/q\//); assert.match(first, /이 사이트가 따로 계산한 값/);
  for (const st of [W.hard, W.easy]) assert.ok(first.includes(`>${st}</a>`), st); assert.ok(first.includes(W.ai));
});
test('그다음 자료는 답변 몇 개 중 몇 개인지를 말하고, GenRank로 이어진다', () => {
  const more = html('index.html').split('id="more"')[1], at = more.search(/<h2[^>]*>AI 답변 \d+개 중/), h2 = more.slice(at).match(/<h2[^>]*>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<\/p>/);
  assert.match(h2[1], new RegExp(`답변 ${data.total ?? '\\d+'}개 중`)); assert.match(h2[1], /답변은 \d+개/); assert.match(h2[2], /https:\/\/www\.genrank\.com\/ko-kr\/q\//); assert.match(body(h2[2]), /정원을 넘긴/);
});
// 쪽을 모두 적은 목록. scripts/build.mjs가 쪽과 함께 새로 쓰고, 주마다 답과 같이 저장된다
test('AI가 참고한 자료와 10주 기록이 첫 쪽, 이번 주 쪽, 게임 자료에 있고, 제목으로만 봤다고 밝힌다', () => {
  const page = p => readFileSync(join(out, p, 'index.html'), 'utf8'), home = body(page('')), week = body(page('week')), W = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8'));
  for (const h of [home, week]) assert.match(h, /글 내용은 읽지 않았어요/);
  assert.match(home, /AI는 무엇을 보고 추천했을까요\?/); assert.match(home, /참고 자료는 [\d,]+개/); assert.match(week, /주 동안 추천한 AI 수/);
  for (const a of W.ais) { assert.deepEqual(Object.keys(a.src).sort(), ['crowd', 'known', 'n', 'sites']); assert.ok(!a.src.sites.some(x => /blog\.naver|youtube|instagram/.test(x))); assert.ok(a.src.crowd <= a.src.known && a.src.known <= a.src.n); }
  assert.ok(W.src.n >= W.src.known); assert.ok(Object.values(W.long).every(n => n >= 5));
  // 남의 글 제목과 주소는 옮기지 않는다
  for (const f of readdirSync('data/genrank').filter(x => /^\d/.test(x))) for (const a of JSON.parse(readFileSync('data/genrank/' + f, 'utf8')).answers) for (const s of a.sources) assert.deepEqual(Object.keys(s), ['site', 'crowd']);
});
// 쪽마다 다른 것: 구조화 데이터, 현재 위치, 공유 그림과 그 설명
const attr = (h, re) => (h.match(re)?.[1] || '').replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c)), real = pages.filter(([f]) => f !== '404.html');
test('쪽마다 검색엔진이 읽는 자료와 현재 위치가 있고, 마지막 자리가 그 쪽의 주소다', () => {
  for (const [f, h] of real) {
    const url = origin + base + f.replace(/index\.html$/, ''), l = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'], c = l.find(x => x['@type'] === 'BreadcrumbList');
    if (f === 'index.html') { assert.equal(l.find(x => x['@type'] === 'VideoGame').url, url); continue; }
    assert.equal(c.itemListElement.at(-1).item, url, f); assert.deepEqual(c.itemListElement.map(x => x.position), c.itemListElement.map((_, i) => i + 1));
    assert.match(h, /<nav class="path" aria-label="현재 위치">/, f);
    for (const x of c.itemListElement) assert.ok(existsSync(join(out, x.item.replace(origin + base, ''), 'index.html')), f + ' ' + x.item);
  }
});
test('공유 그림의 이름이 쪽마다 다르고, 그림 설명도 있다', () => {
  const want = real.map(([, h]) => attr(h, /data-og="([^"]+)"/)); assert.equal(new Set(want).size, real.length); assert.ok(want.every(Boolean));
  for (const [f, h] of real) { assert.ok(attr(h, /og:image:alt" content="([^"]+)"/).length > 10, f); assert.ok(existsSync(join(out, attr(h, /og:image" content="([^"]+)"/).replace(origin + base, ''))), f); }
});
test('AI마다, 호선마다, 지난 주마다 따로 열리는 쪽이 있고 다른 쪽에서 갈 수 있다', () => {
  const has = re => files.filter(f => re.test(f)), map = readFileSync(join(out, 'sitemap.xml'), 'utf8'), W = JSON.parse(readFileSync(join(out, 'data/week.json'), 'utf8')), saved = readdirSync('data/genrank').filter(f => /^\d/.test(f)).length;
  const ai = has(/^ai\/[a-z-]+\/index\.html$/), line = has(/^line\/\d\/index\.html$/), past = has(/^week\/\d{4}-\d\d-\d\d\/index\.html$/);
  assert.ok(ai.length >= 3); assert.ok(line.length >= 5); assert.equal(past.length, saved - 1);
  const links = html('week/index.html') + html('from/index.html');
  for (const f of [...ai, ...line, ...past]) { const u = base + f.replace('index.html', ''); assert.ok(map.includes(origin + u), u); assert.ok(links.includes(`href="${u}"`), u); }
});
test('동네 쪽의 설명에는 그 동네의 혼잡 시간과 월세가 들어 있다', () => { for (const [f, h] of pages.filter(([f]) => /^from\/[^/]+\/index/.test(f))) assert.match(attr(h, /name="description" content="([^"]+)"/), /혼잡 시간 [\d.]+분.*월세 중간값 \d+만 원/, f); });
test('홈 화면에 추가할 이름과 그림이 있다', () => {
  const m = JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8')), size = f => { const b = readFileSync(join(out, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
  assert.equal(m.start_url, base); assert.equal(m.display, 'standalone'); assert.ok(m.icons.some(i => i.purpose === 'maskable'));
  for (const i of m.icons) assert.equal(size(i.src.replace(base, '')), i.sizes); assert.equal(size('icon-180.png'), '180x180');
  for (const [f, h] of pages) { assert.match(h, /rel="manifest"/, f); assert.match(h, /rel="apple-touch-icon"/, f); }
});
test('저장소의 쪽 목록이 실제로 만든 쪽과 같다', () => {
  const md = readFileSync(new URL('../docs/pages.md', import.meta.url), 'utf8'), rows = [...md.matchAll(/^\| \[(\/[^\]]*)\]\((https:[^)]+)\) \| ([^|]+) \|$/gm)], num = t => t.replace(/\d+(\.\d+)?/g, '0');
  assert.deepEqual(rows.map(r => r[2].replace(origin + base, '') + 'index.html').sort(), pages.map(([f]) => f).filter(f => f !== '404.html').sort(), '목록이 옛것이면 node scripts/build.mjs를 먼저 돌린다');
  for (const [, , u, t] of rows) assert.equal(num(t), num(html(u.replace(origin + base, '') + 'index.html').match(/og:title" content="([^"]+)"/)[1].replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c))), u);
  assert.match(readFileSync(new URL('../.github/workflows/weekly.yml', import.meta.url), 'utf8'), /git add data\/genrank docs\/pages\.md/);
});
// 표에 나온 동네마다 그 말이 나온 GenRank 쪽으로 바로 갈 수 있어야 한다
test('AI 비교표의 동네마다, 몇 주 연속 추천된 동네에도 GenRank 링크가 있다', () => {
  const E = 'https://www.genrank.com/ko-kr/e/'; let seen = 0;
  for (const [f, h] of pages) for (const [t] of h.matchAll(/<table class="num"><thead><tr><th scope="col">AI<\/th>[\s\S]*?<\/table>/g)) for (const [, td] of t.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)) {
    if (/첫 번째 추천과 같아요|회사 동네만/.test(td)) continue; seen++;
    if (/추천한 동네가 없어요/.test(td)) { assert.match(td, /genrank\.com\/ko-kr\/q\//, f); continue; }
    const st = td.match(/<a href="[^"]*\/from\/[^"]+">([^<]+)<\/a>/)?.[1]; assert.ok(st, f + td); assert.ok(td.includes(`href="${E}`) && ents(td).has(entOf(st)), `${f}: ${st}`);
  }
  assert.ok(seen > 20, String(seen));
  const long = html('index.html').match(/<p>[^\n]*?주 연속 AI 추천 동네예요[\s\S]*?<\/p>/); if (long) assert.ok(long[0].includes(E), long[0].slice(0, 200));
  const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), part = app.slice(app.indexOf('function aiPart'), app.indexOf("$('aitable').onclick")); assert.match(part, /genA\(p\.st/);
});
