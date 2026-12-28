// 휴대폰에서 쓰기 편한지. 뒤로 가기와 글자 대비를 화면 없이 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const makeTrail = new Function(readFileSync('src/trail.js', 'utf8') + ';return makeTrail;')(), soon = () => new Promise(r => setTimeout(r));

// 브라우저의 방문 기록을 흉내 낸다. out은 사이트 밖으로 나간 횟수
const phone = () => {
  const list = [null], b = { i: 0, out: 0, home: 0 };
  const h = { get state() { return list[b.i]; }, replaceState(s) { list[b.i] = s; }, pushState(s) { list.splice(++b.i, 99, s); }, back() { setTimeout(b.back); } };
  b.trail = makeTrail(h, () => { b.home++; b.trail.at(true); });
  b.back = () => { if (!b.i) { b.out++; return; } b.i--; b.trail.pop({ state: list[b.i] }); };
  b.hash = () => { list.splice(++b.i, 99, null); b.trail.pop({ state: null }); };
  b.size = () => list.length;
  return b;
};
test('게임 화면에서 뒤로 가기를 누르면 첫 화면으로 돌아가고, 첫 화면에서 누르면 나간다', async () => {
  const p = phone(); p.trail.at(false); await soon();
  p.back(); await soon(); assert.deepEqual([p.home, p.out], [1, 0]);
  p.back(); assert.deepEqual([p.home, p.out], [1, 1]);
});
test('화면이 여러 번 바뀌어도 뒤로 가기는 한 번이면 된다', async () => {
  const p = phone(); for (let i = 0; i < 12; i++) { p.trail.at(false); await soon(); }
  assert.equal(p.size(), 2); p.back(); await soon(); assert.equal(p.home, 1);
});
test('화면의 단추로 첫 화면에 돌아오면 방문 기록도 함께 정리한다', async () => {
  const p = phone(); p.trail.at(false); await soon(); p.trail.at(true); await soon(); await soon();
  assert.equal(p.i, 0); assert.equal(p.home, 0); p.back(); assert.equal(p.out, 1);
});
test('첫 화면을 거쳐 바로 다른 화면으로 가면 기록은 그대로다', async () => {
  const p = phone(); p.trail.at(false); await soon(); p.trail.at(true); p.trail.at(false); await soon(); await soon();
  assert.equal(p.i, 1); assert.equal(p.home, 0); p.back(); assert.equal(p.home, 1);
});
test('쪽 안의 링크로 내려갈 때는 뒤로 가기로 보지 않는다', async () => { const p = phone(); p.trail.at(false); await soon(); p.hash(); assert.equal(p.home, 0); });

// 글자 대비. 작은 글자의 기준은 4.5
const css = readFileSync('src/style.css', 'utf8'), app = readFileSync('src/app.js', 'utf8');
const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const vs = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const INK = css.match(/--ink:(#\w{6})/)[1];
test('호선 번호는 아홉 호선 모두 글자 대비가 4.5를 넘고, 색은 역명판과 거의 같다', () => {
  for (const L of '123456789') {
    const r = css.match(new RegExp(`\\[data-line="${L}"\\]\\{([^}]+)\\}`))[1], line = r.match(/--line:(#\w{6})/)[1], num = r.match(/--num:(#\w{6})/)?.[1] || line, dark = new RegExp(`\\.ln:is\\([^)]*"${L}"[^)]*\\)\\{color:var\\(--ink\\)`).test(css);
    assert.ok(vs(num, dark ? INK : '#ffffff') >= 4.5, `${L}호선 ${vs(num, dark ? INK : '#ffffff').toFixed(2)}`);
    assert.ok(vs(num, line) < 1.6, `${L}호선 번호 색이 역명판과 너무 다르다`);
  }
  assert.match(css, /\.ln\{[^}]*background:var\(--num,var\(--line\)\)/); assert.match(css, /\.five dt b\{[^}]*background:var\(--num,var\(--line\)\)/); assert.match(css, /\[data-m=past\] b\{[^}]*background:var\(--num,var\(--line\)\)/);
});
test('방을 고른 뒤나 열차 안에서 나가면 늦게 도착한 다음 화면이 열리지 않는다', () => { assert.match(app, /setTimeout\(\(\) => mode === 'open' && look\(1\)/); assert.match(app, /setTimeout\(\(\) => mode === 'out' && \(s\.look \? arrive : finish\)\(\)/); });

// 색 규칙. 초록이 2호선 말고도 띠, 테두리, 링크, 회색에 두루 쓰여 정작 볼 것이 묻혔다
const green = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return g - r > 5 && g - b > 5 || g - r > 20 && g >= b; };
test('초록은 2호선 색과 초록 전단지에만 쓴다', () => {
  assert.ok(['#00a84d', '#00663a', '#4b5f54', '#10241a', '#2c7f80'].every(c => green(c) || c === '#2c7f80'));
  const rest = css.replace(/\[data-line="2"\]\{[^}]+\}/, '').replace(/\[data-paper=green\]\{[^}]+\}/, '').replace(/--(line|num):#\w{6}/g, '');
  assert.deepEqual([...new Set(rest.match(/#[0-9a-f]{6}\b/g))].filter(green), []);
  for (const f of ['src/car.js', 'src/app.js', 'src/game.html', 'scripts/lib/meta.mjs', 'public/manifest.webmanifest']) assert.deepEqual([...new Set(readFileSync(f, 'utf8').match(/#(?:00a84d|00663a|063a22|10241a)\b/g))], [], f);
});
test('위쪽 띠와 판의 테두리, 링크는 호선이 바뀌어도 같은 색이다', () => {
  for (const L of '123456789') assert.ok(!/--(deep|night)/.test(css.match(new RegExp(`\\[data-line="${L}"\\]\\{([^}]+)\\}`))[1]), L + '호선');
  for (const q of ['.sheet{', '.pick button{', '.board{', '#spick{', '.top{']) assert.ok(!css.slice(css.indexOf('\n' + q)).split('\n')[1].includes('var(--line)'), q);
  assert.match(css, /#sign\{[^}]*border:4px solid var\(--line\)/);
});
test('바탕과 글자의 대비가 7을 넘는다', () => { const v = n => css.match(new RegExp(`--${n}:(#\\w{6})`))[1]; assert.ok(vs(v('deep'), '#ffffff') >= 7); assert.ok(vs(v('ink'), v('me')) >= 7); assert.ok(vs(v('deep'), v('me')) >= 7); });

// 결과 화면의 순서. 전에는 「결과 보기」를 눌러도 단어 바꾸기가 먼저 나왔고, 계약하기는 밑줄 글씨였다
const game = readFileSync('src/game.html', 'utf8'), code = readFileSync('src/app.js', 'utf8');
test('결과 보기를 누르면 바로 결과가 나오고, 단어 바꾸기는 결과 안에서 고른다', () => {
  const next = code.slice(code.indexOf("$('dnext').onclick"), code.indexOf('const ended'));
  assert.match(next, /finish\(\)/); assert.doesNotMatch(next, /toFix\(\)/); assert.match(code, /\$\('fixgo'\)\.onclick = toFix/);
  const at = ['id="wlist"', 'id="wsend"', 'id="reask"', 'id="fixit"', 'id="mycard"', 'id="office"', 'id="wkmore"'].map(x => game.indexOf(x)); assert.ok(at.every(x => x > 0)); assert.deepEqual(at, [...at].sort((a, b) => a - b));
});
test('계약하기는 테두리가 있는 단추이고, 실패하면 다시 도전하기가 맨 위로 온다', () => {
  assert.match(css.match(/\n\.five button\{([^}]+)\}/)[1], /border:2px solid var\(--ink\)/); assert.match(code, /if \(t\.why\) \$\('eline'\)\.after\(\$\('more3'\)\)/);
});
test('혼잡 시간의 뜻, 노선도 읽는 법, 측정한 날을 쓰는 자리에서 바로 알려 준다', () => {
  assert.match(code, /정원을 넘긴 칸에 타면 혼잡 시간이 쌓여요/); assert.match(game.slice(game.indexOf('id="day"'), game.indexOf('id="fix"')), /굵은 선은 정원을 넘긴 구간/);
  assert.match(code.match(/genList = [^\n]+/)[0], /측정/); assert.match(code.slice(code.indexOf('function toFix'), code.indexOf('function paper')), /xgen[^\n]+측정/);
});
