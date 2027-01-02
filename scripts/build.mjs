// 저장해 둔 자료로 쪽을 모두 만든다. GenRank를 부르지 않으므로 키가 없어도 된다. node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { NET, engine, ID } from './lib/engine.mjs';
import { loadWeeks, summary, about, gapOf } from './lib/week.mjs';
import { weekOf } from './lib/five.mjs';
import { roman, aiSlug } from './lib/places.mjs';
import { siteName, manyHands } from './lib/sources.mjs';
import { streakOf } from './lib/history.mjs';
import { metaFor, headTags, graphOf } from './lib/meta.mjs';
import { pageList } from './lib/pagelist.mjs';
import { firstCss } from './lib/first.mjs';
const at = p => new URL('../' + p, import.meta.url), read = p => readFileSync(at(p), 'utf8');
const SITE = JSON.parse(read('site.json')), OUT = process.env.OUT_DIR ? new URL('file://' + process.env.OUT_DIR.replace(/\/?$/, '/')) : at('dist/'), BASE = SITE.base, OFFICES = SITE.offices;
const W = new Function(read('src/words.js') + read('src/map.js') + ';return { stripOf, mapOf, josa, ro, mins, yk, comma, CLOCK, seatsOf, lineName, day2, Q_URL, E_URL, nextOn, byAI, verdict, crowdLine, batchim, pitch5, how5, askOf, askHtml, srcLine, longLine };')();
const { josa, ro, mins, yk, comma, CLOCK, seatsOf, lineName, day2, Q_URL, E_URL } = W, META = metaFor(W);
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), ln = L => `<span class="ln" data-line="${L}">${L}</span>`;

/* 사실 */
const weeks = loadWeeks(at('data/genrank/')), S = summary(weeks), Q = Q_URL + S.question.slug, when = day2(S.week);
// 10주 기록. 아직 받은 적이 없으면 그 이야기를 빼고 만든다
const PAST = existsSync(at('data/genrank/history.json')) ? JSON.parse(read('data/genrank/history.json')) : null, LONG = Object.fromEntries(Object.keys(PAST?.places || {}).map(st => [st, streakOf(PAST, st)]).filter(x => x[1] >= 5).sort((a, b) => b[1] - a[1]));
const cntSrc = s => ({ n: s.n, known: s.known, crowd: s.crowd }), WEEKSRC = S.ais.reduce((t, a) => ({ n: t.n + a.src.n, known: t.known + a.src.known, crowd: t.crowd + a.src.crowd }), { n: 0, known: 0, crowd: 0 });
const linesAt = st => [...new Set(engine.G.at[ID.get(st)].map(k => k[0]))].sort();
// 한 번이라도 답에 나온 동네는 다음 주에 빠져도 주소를 지우지 않는다
const PLACES = [...new Set([...S.top.map(t => t.st), ...weeks.flatMap(w => w.answers.flatMap(a => a.places.map(p => p.st)))])].filter(s => ID.has(s));
const SLUG = Object.fromEntries([...new Set([...PLACES, ...OFFICES])].map(s => [s, roman(s)])), ENTITY = {};
for (const w of weeks) for (const a of w.answers) for (const p of a.places) if (!ENTITY[p.st] || p.name === p.st) ENTITY[p.st] = p.slug || p.name;
const BY = Object.fromEntries(PLACES.map(st => [st, { ...about(S, st, linesAt(st)), slug: ENTITY[st] }]));
const routes = new Map(), route = (a, b) => {
  const k = a + '>' + b;
  if (!routes.has(k)) routes.set(k, engine.makeRoute(ID.get(a), ID.get(b)));
  return routes.get(k);
}, trip = (a, b, t = 1) => engine.tally(route(a, b), t);
const per = (load, L) => Math.round(seatsOf(L) * load / 100), most = c => per(c.peak, c.top[0]), rent = st => NET.st[ID.get(st)][3], area = st => NET.st[ID.get(st)][1];
const lineTowns = L => S.top.map(t => t.st).filter(st => ID.has(st) && linesAt(st).includes(L)), LINES = [...'123456789'].filter(L => lineTowns(L).filter(st => st !== '강남').length > 1), AIS = [...new Set([...S.ais, ...S.all].map(a => a.ai))].filter(ai => S.all.some(a => a.ai === ai && a.places.some(p => p.st !== '강남')));
const urlAI = ai => `${BASE}ai/${aiSlug(ai)}/`, urlLine = L => `${BASE}line/${L}/`, urlWeek = w => `${BASE}week/${w}/`;
const TOP = S.top.filter(t => t.n > 1), sorted = (b, l) => l.filter(s => s !== b).map(st => ({ st, ...trip(st, b) })).sort((x, y) => x.over - y.over || x.peak - y.peak || x.ride - y.ride);
const urlTo = b => `${BASE}to/${SLUG[b]}/`, urlFrom = a => `${BASE}from/${SLUG[a]}/`, urlPair = (a, b) => `${BASE}from/${SLUG[a]}/${SLUG[b]}/`;

/* 파일 */
const writeOut = (p, t) => {
  const u = new URL(p, OUT);
  mkdirSync(dirname(u.pathname), { recursive: true });
  writeFileSync(u, t);
};
const app = read('src/app.js').replace('/*WORDS*/', () => read('src/words.js') + read('src/map.js')).replace('/*NETJS*/', () => read('src/net.js')).replace('/*CORE*/', () => read('src/core.js')).replace('/*PICK*/', () => read('src/pick.js')).replace('/*WEEK5*/', () => read('src/week5.js')).replace('/*VISIT*/', () => read('src/visit.js')).replace('/*FIVE*/', () => read('src/five.js')).replace('/*SHAKE*/', () => read('src/shake.js') + read('src/hello.js')).replace('/*CALL*/', () => read('src/call.js') + read('src/sound.js')).replace('/*TRAIL*/', () => read('src/trail.js')).replace('/*CAR*/', () => read('src/car.js')).replace('/*CARD*/', () => read('src/card.js')), css = read('src/style.css'), net = read('data/net.json');
// 회사마다 이번 주 5일 문제. 화면은 같은 코드로 직접 만들고, 여기서는 첫 HTML에 적을 예산과 제한만 쓴다
const FIVES = Object.fromEntries(OFFICES.map(b => [b, weekOf(S.ais, b, (a, c) => trip(a, c).over, linesAt, st => NET.st[ID.get(st)][2] || [], S.week, (a, c) => trip(a, c).peak)])), BLIND = 'AI 추천만 보고 가장 덜 붐비는 방을 맞혀 보세요! 방을 고르면 아침 8시 열차가 출발해요.', leadTo = b => FIVES[b] ? W.pitch5(FIVES[b]) : BLIND, ruleTo = b => FIVES[b] ? W.how5(FIVES[b]) : '';
const HI = new Function(read('src/week5.js') + read('src/shake.js') + read('src/call.js') + read('src/hello.js') + ';return { helloPair, helloHead, helloPick, HELLO_CALL, yearGap, YEAR, callsOf };')(), endOf = (a, b) => engine.makeRoute(ID.get(a), ID.get(b)).seg.at(-1)[5], hello = HI.helloPair(S.all, '강남', trip, st => ID.has(st) && rent(st)?.[1], endOf);
const week = JSON.stringify({ hello, week: S.week, question: S.question, weeks: S.weeks.length, total: S.total, ais: S.ais.map(a => ({ ...a, src: { ...cntSrc(a.src), sites: a.src.sites.filter(x => !manyHands(x)) } })), src: WEEKSRC, long: LONG, top: S.top.map(({ st, n }) => ({ st, n })), by: Object.fromEntries(Object.entries(BY).map(([k, v]) => [k, { n: v.n, crowd: v.crowd, slug: v.slug, said: v.said.slice(0, 1) }])), fresh: S.fresh, offices: OFFICES, page: PLACES, slug: SLUG });
const crowdSvg = new Function(read('src/crowd.js') + ';return crowdSvg;')(), FIRST = firstCss(css), urlQ = `${BASE}q/${S.question.slug}/`;
const VER = createHash('sha256').update(app + css + net + week).digest('hex').slice(0, 10);
writeOut('assets/app.js', app);
writeOut('assets/style.css', css);
writeOut('data/net.json', net);
writeOut('data/week.json', week);
if (existsSync(at('public/'))) cpSync(at('public/'), OUT, { recursive: true });

/* 쪽 틀 */
const urls = [], listed = [], game = read('src/game.html');
const NAV = `<nav class="top"><a href="${BASE}">게임하기</a><a href="${BASE}week/">이번 주 AI 답변</a><a href="${BASE}from/">동네별 출근길</a><a href="${urlTo('강남')}">회사별 비교</a><a href="${BASE}how/">계산 방법</a></nav>`;
const FOOT = `<footer><p>동네 추천은 <a href="${Q}">GenRank.com</a>이 측정한 AI 답변에서, 탑승 인원과 월세는 공공데이터에서 가져와 이 사이트가 따로 계산했어요. GenRank.com이 매긴 순위가 아니에요.</p><p>출처: GenRank.com, ${when} 측정</p></footer>`;
function page({ path, title, desc, og, crumbs, preset, own, h1, lead, rule = '', body }) {
  // 짝 그림이 없으면 동네 그림을, 그것도 없으면 첫 쪽 그림을 쓴다
  const url = SITE.origin + BASE + path, img = SITE.origin + BASE + ([og, preset && `og/from-${SLUG[preset[0]]}.jpg`].find(f => f && existsSync(at('public/' + f))) || (path.startsWith('week/') ? 'og/week.jpg' : 'og/home.jpg'));
  const top = preset ? game.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ hello: !path && hello ? ' data-hi' : '', hpick: !path && hello ? HI.helloPick(hello, 0) : '', callhide: !path && hello ? '' : ' hidden', call: !path && hello ? HI.HELLO_CALL[0] : '', callsub: !path && hello ? HI.HELLO_CALL[1] : '', from: preset[0], to: preset[1], h1, lead, rule, q: Q, week: when, base: BASE })[k]).replace('id="game"', `id="game"${path ? ' data-preset="1"' : ''}${own ? ' data-own="1"' : ''}`).replace('class="pick one"', own ? 'class="pick"' : 'class="pick one"').replace('aria-haspopup="dialog" hidden', own ? 'aria-haspopup="dialog"' : 'aria-haspopup="dialog" hidden') : '';
  if (path !== '404.html') { urls.push(url); listed.push({ path, title, desc, image: img }); }
  writeOut(path.endsWith('.html') ? path : path + 'index.html', `<!DOCTYPE html>
<html lang="ko" data-og="${og}" data-base="${BASE}" data-v="${VER}" data-line="2">
<head>
<meta charset="utf-8">
${headTags({ esc, site: SITE.name, title, desc, url, image: img, index: path !== '404.html', graph: path !== '404.html' && graphOf({ site: SITE.name, root: SITE.origin + BASE, url, title, desc, image: img, crumbs }) })}
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${BASE}icon-180.png"><link rel="manifest" href="${BASE}manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="출근부터">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Gothic+A1:wght@500;700;900&family=Nanum+Pen+Script&display=swap">
${path ? '' : `<style>\n${FIRST}\n</style>\n`}<link rel="stylesheet" href="${BASE}assets/style.css?v=${VER}">
</head>
<body>
${top}<article id="more"><div class="in">
${NAV}${crumbs.length ? `
<nav class="path" aria-label="현재 위치"><ol><li><a href="${BASE}">홈</a></li>${crumbs.map(([n, p], i) => i < crumbs.length - 1 ? `<li><a href="${BASE}${p}">${n}</a></li>` : `<li aria-current="page">${n}</li>`).join('')}</ol></nav>` : ''}
${preset ? '' : `<h1>${h1}</h1>\n<p>${lead}</p>\n`}${body}
${FOOT}
</div></article>
${preset ? `<noscript><p>게임을 하려면 자바스크립트를 켜 주세요. 구간별 인원은 아래에서 볼 수 있어요.</p></noscript><script src="${BASE}assets/app.js?v=${VER}" defer></script>` : ''}
</body>
</html>
`);
}

/* 되풀이해서 쓰는 조각 */
// GenRank 자료 옆에는 그 자료가 나온 GenRank 쪽을 잇는다. 동네는 동네 쪽, 답변 전체는 질문 쪽
const gen = (st, text = `GenRank.com에서 ${st} 보기`) => `<a href="${E_URL(ENTITY[st] || st)}">${text}</a>`, answersOf = st => gen(st, BY[st]?.n ? `GenRank.com 답변 ${BY[st].n}개` : undefined);
const over = m => `<td class="${m < 1 ? 'free' : m >= 5 ? 'over' : ''}">${mins(m)}</td>`;
const quotes = (st, n) => BY[st]?.said.length ? `<ul>${BY[st].said.slice(0, n).map(q => `<li>“${esc(q.text)}”<small>${esc(q.ai)}, ${day2(q.week)} 측정, ${gen(st)}</small></li>`).join('')}</ul>` : `<p>최근 ${S.weeks.length}주 답변에서는 소개할 문장을 찾지 못했어요. ${gen(st)}</p>`;
const crowdOf = st => W.crowdLine(st, BY[st].n, BY[st].crowd, linesAt(st), S.weeks.length);
const aiTable = b => {
  const rows = W.byAI(S.ais, b, 1, trip), one = p => `<a href="${urlPair(p.st, b)}">${p.st}</a><br>${p.over < 1 ? `<span class="free">${mins(p.over)}</span>` : mins(p.over)}<small>${gen(p.st, 'GenRank.com')}</small>`;
  return `<p>${W.verdict(rows, b)}</p><div class="wide"><table class="num"><thead><tr><th scope="col">AI</th><th scope="col">첫 번째 추천</th><th scope="col">추천 중 가장 덜 붐비는 동네</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.ai)}</th>${r.first ? `<td>${one(r.first)}</td><td>${r.best.i ? one(r.best) : '첫 번째 추천과 같아요'}</td>` : `<td colspan="2">${r.n ? '회사 동네만 추천했어요' : `이번 주에는 추천한 동네가 없어요<small><a href="${Q}">GenRank.com</a></small>`}</td>`}</tr>`).join('')}</tbody></table></div><p class="small">숫자는 혼잡 시간이에요. 정원을 넘긴 칸에 타고 있는 시간을 뜻해요. GenRank.com을 누르면 그 동네 페이지가 열려요. 출처: <a href="${Q}">GenRank.com</a>, ${when} 측정</p>`;
};
const mapTo = (b, l) => W.mapOf(l.map(x => ({ st: `<a href="${urlPair(x.st, b)}">${x.st}</a>`, seg: route(x.st, b).seg, over: x.over, text: `월 ${rent(x.st)[1]}만`, note: `열차 ${Math.round(x.ride)}분` })), b), MAPNOTE = '숫자는 혼잡 시간이에요. 선의 길이가 열차 시간이고, 정원을 넘긴 구간을 굵게 그렸어요.';
const placeTable = (b, l) => `<div class="wide"><table class="num"><thead><tr><th scope="col">집에서 가까운 역</th><th scope="col">혼잡 시간</th><th scope="col">가장 붐빌 때</th><th scope="col">열차</th><th scope="col">월세</th></tr></thead><tbody>${sorted(b, l).map(x => `<tr><th scope="row"><a href="${urlPair(x.st, b)}">${x.st}</a><small>${answersOf(x.st)}</small></th>${over(x.over)}<td>${most(x)}명</td><td>${Math.round(x.ride)}분</td><td>${rent(x.st)[1]}만</td></tr>`).join('')}</tbody></table></div>`;
// 가장 자주 추천한 동네가 지나는 호선을 붐빈다고 말한 답변이 몇 개인지. 첫 쪽 맨 앞 제목과 그 아래 글에 쓴다
const crowdOwn = S.crowd.filter(x => linesAt(TOP[0].st).some(L => x.lines.includes(L))).length;
const crowdHead = `AI 답변 ${S.total}개 중 ${linesAt(TOP[0].st).join(', ')}호선이 붐빈다고 말한 답변은 ${crowdOwn}개`;
const crowdFact = (() => {
  const c = S.crowd, who = [...new Set(c.map(x => x.ai))];
  const lined = c.filter(x => x.lines.length), named = [...new Set(lined.flatMap(x => x.lines))].map(L => L + '호선').join(', ');
  const [a, b] = TOP, t = trip(a.st, '강남');
  const about = lined.length ? `${lined.length}개는 ${named} 이야기예요` : '호선은 말하지 않았어요';
  const count = !c.length ? '없어요' : `${c.length}개예요${who.length === 1 && c.length > 1 ? `. 모두 ${who[0]}의 답변이고` : '. 그중'} ${about}`;
  const pair = b && b.n === a.n ? `${b.st}${W.batchim(b.st) ? '과' : '와'} 함께 ` : '';
  return [
    `최근 ${S.weeks.length}주 동안 모은 <a href="${Q}">GenRank.com 답변 ${S.total}개</a> 중 ${S.commute}개가 출근을 말했어요.`,
    `열차나 출근길이 붐빈다고 말한 답변은 ${count}.`,
    `그런데 ${pair}가장 자주 추천한 ${a.st}에서 강남까지 가는 아침 8시 열차에는 ${t.top[1]}에서 ${t.top[2]} 사이에 한 칸 ${most(t)}명이 타요.`,
    mins(t.ride) === mins(t.over) ? `열차로 가는 ${mins(t.ride)} 내내 정원을 넘긴 칸이에요.` : `열차로 가는 ${mins(t.ride)} 중 ${mins(t.over)}은 정원을 넘긴 칸이에요.`,
  ].join(' ');
})();
const gapFact = (() => {
  const g = gapOf(S.all, OFFICES, (a, b) => trip(a, b).over);
  return `<a href="${Q}">「${esc(S.question.text)}」</a>라는 질문에는 회사가 어디인지 들어 있지 않아요. 동네를 둘 이상 추천한 최근 ${S.weeks.length}주 답변 ${g.answers}개를 회사 ${OFFICES.length}곳과 하나씩 짝지어 ${g.n}가지를 계산해 봤어요. 그중 ${g.far}가지는 첫 번째로 추천한 동네보다 혼잡 시간이 5분 이상 짧은 동네가 같은 답변 안에 있었어요. 첫 번째 추천이 그 답변에서 가장 덜 붐비는 동네인 경우는 ${g.same}가지였어요. GenRank.com 답변으로 이 사이트가 따로 계산한 값이에요.`;
})();
// AI가 참고한 자료와 10주 기록
const TITLES = '참고 자료는 사이트와 제목만 확인했고, 글 내용은 읽지 않았어요.';
const srcFact = (() => {
  const s = S.src;
  if (!s.known) return '';
  const both = s.sites.filter(x => x.ais.length > 2 && !manyHands(x.site)), most1 = both.filter(x => x.ais.length === both[0].ais.length).slice(0, 2), names = most1.map(x => siteName(x.site));
  return `<p>최근 ${S.weeks.length}주 <a href="${Q}">GenRank.com 답변</a>에 달린 참고 자료는 ${s.n}개예요. 제목을 확인한 ${s.known}개 중 붐빈다는 말이 있는 제목은 ${s.crowd}개였어요.${names.length ? ` 서로 다른 AI ${most1[0].ais.length}곳이 함께 참고한 사이트도 있어요: ${names.join(', ')}` : ''}</p>`;
})();
const longFact = (() => {
  const l = Object.entries(LONG).filter(([st], i, all) => st !== '강남' && all[i][1] === all[0][1]).slice(0, 2);
  return l.length ? `<p>${l.map(([st]) => `<a href="${urlFrom(st)}">${st}</a>`).join(', ')}${W.batchim(l[l.length - 1][0]) ? '은' : '는'} ${l[0][1]}주 연속 AI 추천 동네예요. 강남까지 혼잡 시간은 ${(t => new Set(t).size === 1 && t.length > 1 ? '모두 ' + t[0] : l.map(([st], i) => `${l.length > 1 ? st + ' ' : ''}${t[i]}`).join(', '))(l.map(([st]) => mins(trip(st, '강남').over)))}이에요. ${l.map(([st]) => gen(st)).join(', ')}</p>` : '';
})();
const SMALL = `<p class="small">혼잡 시간은 정원을 넘긴 칸에 타고 있는 시간이고, 월세는 16~24㎡ 방의 중간값이에요. 탑승 인원은 평일 30분 평균 혼잡도에 한 칸 정원(1~8호선 160명, 9호선 154명)을 곱한 값이에요. <a href="${BASE}how/">계산 방법과 출처</a></p>`;

// 첫 장면에서 흔들어 본 두 동네의 숫자
const helloFact = hello ? (() => {
  const p = hello, x = trip(p.hard, '강남'), y = trip(p.easy, '강남'), row = (st, t) => `<tr><th scope="row"><a href="${urlPair(st, '강남')}">${st}</a><small>${gen(st, 'GenRank.com')}</small></th><td>${rent(st)[1]}만</td><td>${Math.round(t.ride)}분</td><td>${most(t)}명</td>${over(t.over)}</tr>`;
  return `<h2>${HI.helloHead(p)}</h2><p>${day2(p.week)}에 측정한 ${esc(p.ai)}의 <a href="${Q}">같은 답변</a>에 ${p.hard}${W.batchim(p.hard) ? '과' : '와'} ${p.easy}${W.batchim(p.easy) ? '이' : '가'} 함께 나왔어요. 월세 중간값은 ${p.save ? `${W.josa(p.easy, '이', '가')} ${p.save}만 원 싸요` : `똑같이 ${p.won[0]}만 원이에요`}. 그런데 아침 8시에 강남까지 가면 정원을 넘긴 칸에 타는 시간이 ${W.josa(p.hard, '은', '는')} ${mins(x.over)}, ${W.josa(p.easy, '은', '는')} ${mins(y.over)}이에요. 1년에 ${HI.YEAR}일 출근하면 ${HI.yearGap(p.gap)}시간 차이가 나요. GenRank.com 답변과 공공데이터로 이 사이트가 따로 계산한 값이에요.</p>${crowdSvg(p.hard, most(x), seatsOf(x.top[0]))}${crowdSvg(p.easy, most(y), seatsOf(y.top[0]))}<p class="small">점 하나가 한 명이고, 빨간 점은 정원을 넘긴 만큼이에요. 가장 붐비는 구간의 인원이고, 서 있는 자리는 실제와 달라요.</p><div class="wide"><table class="num"><thead><tr><th scope="col">집에서 가까운 역</th><th scope="col">월세</th><th scope="col">열차</th><th scope="col">가장 붐빌 때</th><th scope="col">혼잡 시간</th></tr></thead><tbody>${row(p.hard, x)}${row(p.easy, y)}</tbody></table></div>`;
})() : '';

/* 1. 첫 쪽 */
page({ ...META.home({ site: SITE.name, stations: NET.st.filter(s => s.length > 1).length }), preset: [TOP[0].st, '강남'],
  h1: '자취방 계약 전에 출근부터', lead: leadTo('강남'), rule: ruleTo('강남'),
  body: `${helloFact}<h2>${crowdHead}</h2><p>${crowdFact}</p><p><a href="${urlQ}">답변 ${S.total}개의 출근길 모두 보기</a></p><p><a href="${BASE}week/">이번 주 AI 답변 보기</a></p>
${srcFact ? `<h2>AI는 무엇을 보고 추천했을까요?</h2>${srcFact}${longFact}<p class="small">${TITLES}</p>` : ''}
<h2>같은 답변도 회사에 따라 결과가 달라요</h2><p>${gapFact}</p>
<h2>강남으로 출근한다면 어느 AI의 추천이 좋을까요?</h2>${aiTable('강남')}
<h2>회사가 어디예요?</h2><p>회사마다 5일 문제가 달라요. 역을 고르면 그 회사로 바로 도전할 수 있고, AI가 추천한 동네를 덜 붐비는 순서로도 볼 수 있어요. 다른 역은 게임 첫 화면에서 골라 주세요.</p><div class="links">${OFFICES.map(b => `<a href="${urlTo(b)}">${b}</a>`).join('')}</div>
<h2>AI가 자주 추천한 동네</h2><p>${day2(S.weeks[0])}부터 ${when}까지 측정한 답변 ${S.total}개에서 세었어요.</p><ul>${TOP.slice(0, 14).map(t => `<li><a href="${urlFrom(t.st)}">${t.st}</a> ${t.n}개<small>강남까지 혼잡 시간 ${mins(trip(t.st, '강남').over)}, 월세 중간값 ${rent(t.st)[1]}만 원. ${gen(t.st)}</small></li>`).join('')}</ul><p><a href="${BASE}from/">추천 동네 ${PLACES.length}곳 모두 보기</a></p><p class="small">질문은 <a href="${Q}">「${esc(S.question.text)}」</a>예요. 출처: GenRank.com, ${when} 측정</p>${SMALL}` });

/* 2. 회사마다 */
for (const b of OFFICES) {
  const l = sorted(b, TOP.map(t => t.st)), low = l[0], first = W.byAI(S.ais, b, 1, trip).find(r => r.first)?.first.st || low.st;
  page({ ...META.office({ slug: SLUG[b], to: b, low, ais: S.ais.length }), preset: [first, b],
    h1: `${b} 출근, 어디 살아야 덜 붐빌까`, lead: leadTo(b), rule: ruleTo(b),
    body: `<h2>어느 AI의 추천이 가장 덜 붐빌까요?</h2>${aiTable(b)}
<h2 id="ask">AI에게 다시 물어본다면</h2><p>원래 질문에는 회사가 없어요. 회사, 출근 시간, 월세를 더해서 물어보세요!</p><p class="asked">${W.askHtml(W.askOf(S.question.text, b, FIVES[b] ? Math.floor(FIVES[b].won / 5) : 0))}</p><p class="small">색칠한 부분이 더한 내용이에요. <a href="${Q}">GenRank.com에서 원래 질문 보기</a></p>
<h2>AI가 추천한 동네에서 ${b}까지, 덜 붐비는 순서</h2><p>최근 ${S.weeks.length}주 답변에 두 번 이상 나온 동네예요. 아침 8시 출발 기준이에요.</p>${mapTo(b, l.slice(0, 6))}<p class="small">${MAPNOTE}</p>${placeTable(b, TOP.map(t => t.st))}${SMALL}
<h2>다른 회사 역</h2><div class="links">${OFFICES.filter(x => x !== b).map(x => `<a href="${urlTo(x)}">${x}</a>`).join('')}</div>` });
}

/* 3. 동네마다, 그리고 동네에서 회사까지 */
for (const a of PLACES) {
  const offs = OFFICES.filter(b => b !== a), B = BY[a], g = trip(a, offs[0]), tag = B.now.length ? `이번 주에는 ${B.now.join(', ')}${W.batchim(B.now[B.now.length - 1]) ? '이' : '가'} 추천했어요.` : `이번 주 답변에는 나오지 않았어요.`;
  const rents = `<div class="wide"><table class="num"><thead><tr><th scope="col">방 크기</th><th scope="col">월세 중간값</th></tr></thead><tbody>${['10~16㎡', '16~24㎡', '24~33㎡'].map((n, i) => `<tr><th scope="row">${n}</th><td>${rent(a)[i]}만 원</td></tr>`).join('')}</tbody></table></div><p class="small">${area(a)}에서 새로 맺은 월세 계약을 보증금 1,000만 원 기준으로 맞춘 값이에요.</p>`;
  page({ ...META.place({ slug: SLUG[a], from: a, trips: offs.slice(0, 2).map(b => [b, trip(a, b).over]), rent: rent(a)[1], n: B.n }), own: true, preset: [a, offs[0]],
    h1: `${a}에서 자취하면 출근길은`, lead: `${ro(offs[0])} 가는 아침 8시 열차는 ${g.top[1]}에서 ${g.top[2]} 사이에 한 칸 ${most(g)}명이 타요. 직접 타 보고, AI의 말을 바꿔 보세요!`,
    body: `<h2>AI는 ${josa(a, '을', '를')} 이렇게 추천했어요</h2>${quotes(a, 4)}<p>${crowdOf(a)} ${tag}${LONG[a] ? ` ${W.longLine(a, LONG[a])}` : ''}</p>
<h2>${a}에서 회사까지 아침 8시</h2><div class="wide"><table class="num"><thead><tr><th scope="col">회사에서 가까운 역</th><th scope="col">혼잡 시간</th><th scope="col">가장 붐빌 때</th><th scope="col">열차</th></tr></thead><tbody>${sorted2(a, offs)}</tbody></table></div>${SMALL}
<h2>${a}의 월세</h2>${rents}
<h2>AI가 함께 추천한 다른 동네</h2><div class="links">${near(a).map(s => `<a href="${urlFrom(s)}">${s}</a>`).join('')}</div>` });
  for (const b of offs) {
    const r = route(a, b), T = [0, 1, 2].map(t => trip(a, b, t)), c = T[1], alt = [0, 2].map(t => ({ t, o: T[t].over })).sort((x, y) => x.o - y.o)[0], better = sorted(b, TOP.map(t => t.st).filter(s => s !== a)).slice(0, 6), swaps = r.seg.filter((s, i) => i && s[7] !== r.seg[i - 1][7]);
    const segs = r.seg.map((s, i) => `<tr><th scope="row">${ln(s[0])}${s[1]} → ${s[2]}${i && s[7] !== r.seg[i - 1][7] ? '<br><small>환승 후</small>' : ''}</th>${[4, 5, 6].map(k => `<td${s[k] > 100 ? ' class="over"' : ''}>${per(s[k], s[0])}명</td>`).join('')}</tr>`).join('');
    page({ ...META.pair({ slug: SLUG[a], slugTo: SLUG[b], from: a, to: b, most: most(c), trip: c }), own: true, preset: [a, b],
      h1: `${a}에서 ${b}까지, 아침 8시`, lead: `${c.top[1]}에서 ${c.top[2]} 사이에는 정원 ${seatsOf(c.top[0])}명인 칸에 ${most(c)}명이 타요. 직접 타 보고, AI의 말을 바꿔 보세요!`,
      body: `<h2>구간별로 한 칸에 몇 명이 탈까요?</h2><p>8시에 타면 열차로 ${mins(c.ride)}, ${!c.over ? '정원을 한 번도 넘지 않아요.' : mins(c.ride) === mins(c.over) ? '이동하는 내내 정원 초과예요.' : `그중 혼잡 시간은 ${mins(c.over)}이에요.`} ${swaps.length ? `${swaps.map(s => s[1] + '에서 ' + ro(lineName(s[7]))).join(', ')} 환승해요.` : '환승은 없어요.'} ${c.over - alt.o >= 1 ? `${CLOCK[alt.t]}에 타면 ${mins(alt.o)}으로 줄어요.` : '30분 일찍 타거나 늦게 타도 거의 비슷해요.'}</p>${W.mapOf(T.map((c, t) => ({ st: CLOCK[t], seg: r.seg, over: c.over, text: '출발', slot: t })), b)}<p class="small">${MAPNOTE}</p><div class="wide"><table class="num"><thead><tr><th scope="col">구간</th>${CLOCK.map(t => `<th scope="col">${t} 출발</th>`).join('')}</tr></thead><tbody>${segs}</tbody></table></div><p class="small">빨간 숫자는 정원을 넘긴 칸이에요.</p>${SMALL}
<h2>AI는 ${josa(a, '을', '를')} 이렇게 추천했어요</h2>${quotes(a, 2)}<p>${crowdOf(a)}</p>
<h2>${b}까지 덜 붐비는 동네</h2><ul>${better.map(x => `<li><a href="${urlPair(x.st, b)}">${x.st}</a> ${mins(x.over)}<small>열차 ${Math.round(x.ride)}분, 가장 붐빌 때 ${most(x)}명, 월세 ${rent(x.st)[1]}만 원. ${answersOf(x.st)}에 나왔어요</small></li>`).join('')}</ul><p><a href="${urlTo(b)}">${ro(b)} 출근할 때 덜 붐비는 순서 모두 보기</a></p>
<h2>${a}의 월세</h2>${rents}
<h2>${a}에서 다른 회사로</h2><div class="links">${offs.filter(x => x !== b).map(x => `<a href="${urlPair(a, x)}">${x}</a>`).join('')}</div>` });
  }
}
function sorted2(a, offs) {
  return offs.map(b => ({ b, ...trip(a, b) })).sort((x, y) => x.over - y.over || x.peak - y.peak).map(x => `<tr><th scope="row"><a href="${urlPair(a, x.b)}">${x.b}</a></th>${over(x.over)}<td>${most(x)}명</td><td>${Math.round(x.ride)}분</td></tr>`).join('');
}
function near(a) {
  const c = new Map();
  for (const x of weeks.flatMap(w => w.answers)) if (x.places.some(p => p.st === a)) for (const p of x.places) if (p.st !== a) c.set(p.st, (c.get(p.st) || 0) + 1);
  return [...c].sort((x, y) => y[1] - x[1]).slice(0, 8).map(x => x[0]);
}

page({ ...META.places({ count: PLACES.length }),
  h1: 'AI가 추천한 동네별 출근길', lead: `${day2(weeks[0].week)}부터 ${when}까지 측정한 AI 답변에 나온 동네 ${PLACES.length}곳이에요. 동네를 고르면 회사까지 가는 아침 8시 열차, AI의 추천 문장, 월세를 볼 수 있어요.`,
  body: `<h2>동네 고르기</h2><ul class="towns">${[...PLACES].sort((a, b) => a.localeCompare(b, 'ko')).map(st => `<li><a href="${urlFrom(st)}">${st}</a><small>${answersOf(st)}</small></li>`).join('')}</ul><p class="small">답변 수는 최근 ${S.weeks.length}주 답변 ${S.total}개에서 세었어요. 질문은 <a href="${Q}">「${esc(S.question.text)}」</a>예요. 출처: GenRank.com, ${when} 측정</p>
<h2>호선별로 보기</h2><div class="links">${LINES.map(L => `<a href="${urlLine(L)}">${ln(L)}${L}호선</a>`).join('')}</div>
<h2>강남까지 덜 붐비는 순서</h2>${placeTable('강남', PLACES)}${SMALL}
<h2>다른 회사 역으로 비교하기</h2><div class="links">${OFFICES.map(b => `<a href="${urlTo(b)}">${b}</a>`).join('')}</div>` });

/* 4. 이번 주 AI 답 */
const nameList = l => l.map(s => `<a href="${urlFrom(s)}">${s}</a>`).join(', ') + (W.batchim(l[l.length - 1]) ? '이에요' : '예요');
const move = [S.fresh.length ? `${day2(S.before)}에는 없다가 이번에 나온 동네는 ${nameList(S.fresh)}.` : '', S.gone.length ? `이번에 빠진 동네는 ${nameList(S.gone)}.` : ''].filter(Boolean).join('</p><p>');
const inWeek = weeks.filter(w => S.weeks.includes(w.week)), cnt = (w, st) => w.answers.filter(a => a.places.some(p => p.st === st)).length;
page({ ...META.week({ when, ais: S.ais.length, named: S.ais.filter(a => a.places.length).length, question: S.question.text }),
  h1: `${when}, AI가 추천한 자취 동네`, lead: `질문은 <a href="${Q}">「${esc(S.question.text)}」</a>예요. 출처: GenRank.com, ${when} 측정`,
  body: `<h2>붐빈다는 말은 얼마나 나왔을까요?</h2><p>${crowdFact} ${linesAt(TOP[0].st).join(', ')}호선이 붐빈다고 말한 답변은 ${crowdOwn}개였어요.</p>${S.crowd.length ? `<ul>${S.crowd.map(c => `<li>“${esc(c.text)}”<small>${esc(c.ai)}, ${day2(c.week)} 측정, <a href="${Q}">GenRank.com에서 질문 보기</a></small></li>`).join('')}</ul>` : ''}<p class="small">답변에서 혼잡, 붐빔, 지옥철 같은 단어를 열차나 출근과 함께 쓴 문장을 찾아 세었어요.</p>
<h2>AI별 추천 동네</h2>${S.ais.map(a => { const q = a.places.find(p => p.said); return `<h3>${AIS.includes(a.ai) ? `<a href="${urlAI(a.ai)}">${esc(a.ai)}</a>` : esc(a.ai)}</h3>${a.places.length ? `<div class="links">${a.places.map(p => `<a href="${urlFrom(p.st)}">${p.st}</a>`).join('')}</div>${q ? `<p class="small">${q.st}에 대해 “${esc(q.said)}” ${gen(q.st)}</p>` : ''}` : '<p>이번 주에는 동네 이름을 말하지 않았어요.</p>'}${a.src.n ? `<p class="small">${W.srcLine(esc(a.ai), a.src)} ${a.src.sites.map(x => esc(siteName(x))).join(', ')}</p>` : ''}`; }).join('')}<p class="small">${TITLES}</p><p><a href="${Q}">전체 답변은 GenRank.com에서 볼 수 있어요</a></p><p class="small">관악구처럼 구 이름만 나온 추천은 역 하나로 연결할 수 없어 뺐어요. 역 이름으로만 적힌 곳도 GenRank.com이 동네로 세지 않아 빠져요. 순서는 답변에 나온 순서예요.</p>
${move ? `<h2>지난주와 달라진 동네</h2><p>${move}</p>` : ''}
${PAST ? `<h2>${PAST.weeks.length}주 동안 추천한 AI 수</h2><div class="wide"><table class="num"><thead><tr><th scope="col">동네</th>${PAST.weeks.map(w => `<th scope="col">${+w.slice(5, 7)}.${+w.slice(8)}.</th>`).join('')}</tr></thead><tbody>${Object.entries(PAST.places).sort((a, b) => b[1].reduce((x, y) => x + y) - a[1].reduce((x, y) => x + y)).map(([st, l]) => `<tr><th scope="row">${SLUG[st] ? `<a href="${urlFrom(st)}">${st}</a>` : st}</th>${l.map(n => `<td>${n}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">질문한 AI</th>${PAST.asked.map(n => `<td>${n}</td>`).join('')}</tr></tbody></table></div><p class="small">GenRank.com이 이 질문에서 많이 나온 이름 10개의 기록을 알려 주고, 그중 역 하나로 연결한 동네만 적었어요. 질문한 AI 수는 주마다 달라요. <a href="${Q}">GenRank.com에서 질문 보기</a></p>` : ''}
<h2>${inWeek.length}주 동안 추천한 답변 수</h2><div class="wide"><table class="num"><thead><tr><th scope="col">동네</th>${inWeek.map(w => `<th scope="col">${+w.week.slice(5, 7)}.${+w.week.slice(8)}.</th>`).join('')}<th scope="col">합계</th></tr></thead><tbody>${TOP.map(t => `<tr><th scope="row"><a href="${urlFrom(t.st)}">${t.st}</a></th>${inWeek.map(w => `<td>${cnt(w, t.st)}</td>`).join('')}<td>${gen(t.st, t.n + '개')}</td></tr>`).join('')}</tbody></table></div><p class="small">합계를 누르면 GenRank.com의 그 동네 페이지가 열려요. 한 주에 답변이 ${S.ais.length}개예요. 추천이 많다고 더 좋은 동네라는 뜻은 아니에요.</p>
<h2>AI별로 모아 보기</h2><div class="links">${AIS.map(x => `<a href="${urlAI(x)}">${esc(x)}</a>`).join('')}</div>${weeks.length > 1 ? `
<h2>지난 답변 보기</h2><div class="links">${weeks.slice(0, -1).reverse().map(w => `<a href="${urlWeek(w.week)}">${day2(w.week)}</a>`).join('')}</div>` : ''}` });

/* 4-0. 질문마다. 답변 하나하나를 첫 번째 추천의 출근길과 함께 적는다 */
{
  const one = (a, b) => { const l = [...new Set(a.places.map(p => p.st))].filter(s => s !== b).map(st => ({ st, ...trip(st, b) })); return l.length ? [l[0], l.reduce((x, y) => y.over < x.over - 1 ? y : x)] : null; };
  const cell = (x, b) => `<a href="${urlPair(x.st, b)}">${x.st}</a> ${mins(x.over)}<small>${gen(x.st, 'GenRank.com')}</small>`;
  page({ ...META.question({ slug: S.question.slug, question: S.question.text, total: S.total, weeks: S.weeks.length, crowd: S.crowd.length }),
    h1: `「${esc(S.question.text)}」`, lead: `AI에게 매주 묻는 질문이에요. 최근 ${S.weeks.length}주 답변 ${S.total}개를 하나씩 출근길과 맞춰 봤어요. <a href="${Q}">GenRank.com에서 원래 질문 보기</a>`,
    body: `<h2>이 질문에는 회사가 없어요</h2><p>${gapFact}</p>
<h2>답변 하나하나, 강남까지 출근한다면</h2><div class="wide"><table class="num"><thead><tr><th scope="col">AI</th><th scope="col">첫 번째 추천</th><th scope="col">같은 답변에서 가장 덜 붐비는 동네</th></tr></thead><tbody>${[...S.all].reverse().map(a => { const r = one(a, '강남'); return `<tr><th scope="row">${esc(a.ai)}<small>${day2(a.week)} 측정</small></th>${r ? `<td>${cell(r[0], '강남')}</td><td>${r[0] === r[1] ? '첫 번째 추천과 같아요' : cell(r[1], '강남')}</td>` : `<td colspan="2">${a.places.length ? '회사 동네만 추천했어요' : `추천한 동네가 없어요<small><a href="${Q}">GenRank.com</a></small>`}</td>`}</tr>`; }).join('')}</tbody></table></div><p class="small">숫자는 혼잡 시간이에요. 1분 안쪽 차이는 같다고 봤어요. 출처: <a href="${Q}">GenRank.com</a>, ${day2(S.weeks[0])}부터 ${when}까지 측정</p>
<h2>회사를 넣어 다시 물어보세요</h2><p class="asked">${W.askHtml(W.askOf(S.question.text, '강남', FIVES['강남'] ? Math.floor(FIVES['강남'].won / 5) : 0))}</p><p class="small">색칠한 부분이 더한 내용이에요.</p><div class="links">${OFFICES.map(b => `<a href="${urlTo(b)}#ask">${b}로 물어보기</a>`).join('')}</div>${SMALL}` });
}

/* 4-1. 지난 주마다. 그 주에 AI가 한 답변을 그대로 남긴다 */
weeks.slice(0, -1).forEach(w => {
  const said = w.answers.filter(a => a.places.length), top = [...new Set(said.flatMap(a => a.places.map(p => p.st)))], d = day2(w.week), full = w.answers.filter(a => a.crowded);
  const most3 = [...top].sort((x, y) => cnt(w, y) - cnt(w, x)).slice(0, 3);
  page({ ...META.past({ week: w.week, when: d, ais: w.answers.length, question: w.question.text, top: most3 }),
    h1: `${d}, AI가 추천한 자취 동네`, lead: `질문은 <a href="${Q}">「${esc(w.question.text)}」</a>예요. 출처: GenRank.com, ${d} 측정`,
    body: `<h2>붐빈다고 말한 답변은 ${w.answers.length}개 중 ${full.length}개</h2>${full.length ? `<ul>${full.map(a => `<li>“${esc(a.crowded)}”<small>${esc(a.ai)}</small></li>`).join('')}</ul>` : '<p>이 주에는 열차나 출근길이 붐빈다고 말한 답변이 없었어요.</p>'}
<h2>AI별 추천 동네</h2>${said.map(a => { const q = a.places.find(p => p.said); return `<h3>${esc(a.ai)}</h3><div class="links">${a.places.map(p => `<a href="${urlFrom(p.st)}">${p.st}</a>`).join('')}</div>${q ? `<p class="small">${q.st}에 대해 “${esc(q.said)}” ${gen(q.st)}</p>` : ''}`; }).join('')}
<h2>강남까지 덜 붐비는 순서</h2><div class="wide"><table class="num"><thead><tr><th scope="col">동네</th><th scope="col">추천한 AI</th><th scope="col">혼잡 시간</th><th scope="col">월세</th></tr></thead><tbody>${sorted('강남', top).map(x => `<tr><th scope="row"><a href="${urlPair(x.st, '강남')}">${x.st}</a></th><td>${cnt(w, x.st)}곳</td>${over(x.over)}<td>${rent(x.st)[1]}만</td></tr>`).join('')}</tbody></table></div>${SMALL}
<h2>다른 주 보기</h2><div class="links"><a href="${BASE}week/">${when} 최신 답변</a>${weeks.slice(0, -1).filter(x => x !== w).reverse().map(x => `<a href="${urlWeek(x.week)}">${day2(x.week)}</a>`).join('')}</div>` });
});

/* 4-2. AI마다. 최근 네 주에 추천한 동네를 회사까지 덜 붐비는 순서로 */
for (const ai of AIS) {
  const mine = S.all.filter(a => a.ai === ai), l = [...new Set(mine.flatMap(a => a.places.map(p => p.st)))], low = sorted('강남', l)[0], now = S.ais.find(a => a.ai === ai), full = mine.filter(a => a.crowded);
  const rows = OFFICES.map(b => ({ b, r: W.byAI(S.ais.filter(a => a.ai === ai), b, 1, trip)[0] })).filter(x => x.r?.first), one = (p, b) => `<a href="${urlPair(p.st, b)}">${p.st}</a><br>${p.over < 1 ? `<span class="free">${mins(p.over)}</span>` : mins(p.over)}`;
  const said = l.map(st => mine.slice().reverse().flatMap(a => a.places.filter(p => p.st === st && p.said).map(p => ({ st, week: a.week, text: p.said })))[0]).filter(Boolean).filter((q, i, m) => m.findIndex(x => x.text === q.text) === i).slice(0, 5);
  page({ ...META.ai({ slug: aiSlug(ai), ai, count: l.length, low, weeks: S.weeks.length }),
    h1: `${josa(ai, '이', '가')} 추천한 자취 동네, 덜 붐비는 순서`, lead: `최근 ${S.weeks.length}주 답변 ${mine.length}개에 나온 동네 ${l.length}곳이에요. 질문은 <a href="${Q}">「${esc(S.question.text)}」</a>예요. 출처: GenRank.com, ${when} 측정`,
    body: `<h2>붐빈다고 말한 답변은 ${mine.length}개 중 ${full.length}개</h2>${full.length ? `<ul>${full.map(a => `<li>“${esc(a.crowded)}”<small>${day2(a.week)} 측정, <a href="${Q}">GenRank.com에서 질문 보기</a></small></li>`).join('')}</ul>` : `<p>${josa(ai, '은', '는')} 열차나 출근길이 붐빈다고 말하지 않았어요.</p>`}${now?.src.n ? `<p>${W.srcLine(esc(ai), now.src)}</p><p class="small">참고한 사이트: ${now.src.sites.map(x => esc(siteName(x))).join(', ')}. ${TITLES}</p>` : ''}
${rows.length ? `<h2>회사마다, 이번 주 첫 번째 추천과 가장 덜 붐비는 추천</h2><div class="wide"><table class="num"><thead><tr><th scope="col">회사 역</th><th scope="col">첫 번째 추천</th><th scope="col">가장 덜 붐비는 추천</th></tr></thead><tbody>${rows.map(({ b, r }) => `<tr><th scope="row"><a href="${urlTo(b)}">${b}</a></th><td>${one(r.first, b)}</td><td>${r.best.i ? one(r.best, b) : '첫 번째 추천과 같아요'}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h2>강남까지 덜 붐비는 순서</h2>${placeTable('강남', l)}${SMALL}
${said.length ? `<h2>${josa(ai, '이', '가')} 한 말</h2><ul>${said.map(q => `<li>“${esc(q.text)}”<small><a href="${urlFrom(q.st)}">${q.st}</a>, ${day2(q.week)} 측정, ${gen(q.st)}</small></li>`).join('')}</ul>` : ''}
<h2>다른 AI의 추천</h2><div class="links">${AIS.filter(x => x !== ai).map(x => `<a href="${urlAI(x)}">${esc(x)}</a>`).join('')}</div>` });
}

/* 4-3. 호선마다 */
for (const L of LINES) {
  const l = lineTowns(L), full = S.crowd.filter(c => c.lines.includes(L)), to = OFFICES.slice(0, 3);
  const said = l.flatMap(st => (BY[st]?.said || []).slice(0, 1).map(q => ({ ...q, st }))).filter((q, i, m) => m.findIndex(x => x.text === q.text) === i).slice(0, 6);
  page({ ...META.line({ line: L, count: l.length, low: sorted('강남', l)[0], crowd: full.length, total: S.total }),
    h1: `${L}호선 자취 동네, 아침 8시 출근길`, lead: `AI가 추천한 동네 중 ${L}호선이 지나는 ${l.length}곳이에요. 역마다 회사까지 혼잡 시간과 월세를 비교해 보세요. 출처: GenRank.com, ${when} 측정`,
    body: `<h2>AI 답변 ${S.total}개 중 ${L}호선이 붐빈다고 말한 답변은 ${full.length}개</h2>${full.length ? `<ul>${full.map(c => `<li>“${esc(c.text)}”<small>${esc(c.ai)}, ${day2(c.week)} 측정, <a href="${Q}">GenRank.com에서 질문 보기</a></small></li>`).join('')}</ul>` : `<p>최근 ${S.weeks.length}주 답변에서는 ${L}호선이 붐빈다는 말이 나오지 않았어요.</p>`}
<h2>회사까지 혼잡 시간</h2><div class="wide"><table class="num"><thead><tr><th scope="col">동네</th>${to.map(b => `<th scope="col">${b}</th>`).join('')}<th scope="col">월세</th></tr></thead><tbody>${sorted('강남', l).concat(l.includes('강남') ? [{ st: '강남' }] : []).map(x => `<tr><th scope="row"><a href="${urlFrom(x.st)}">${x.st}</a><small>${gen(x.st, `답변 ${S.top.find(t => t.st === x.st).n}개`)}</small></th>${to.map(b => b === x.st ? '<td>-</td>' : over(trip(x.st, b).over)).join('')}<td>${rent(x.st)[1]}만</td></tr>`).join('')}</tbody></table></div>${SMALL}
${said.length ? `<h2>AI가 이 동네를 추천한 이유</h2><ul>${said.map(q => `<li>“${esc(q.text)}”<small><a href="${urlFrom(q.st)}">${q.st}</a>, ${esc(q.ai)}, ${day2(q.week)} 측정, ${gen(q.st)}</small></li>`).join('')}</ul>` : ''}
<h2>다른 호선 보기</h2><div class="links">${LINES.filter(x => x !== L).map(x => `<a href="${urlLine(x)}">${ln(x)}${x}호선</a>`).join('')}</div>` });
}

/* 5. 계산 방법 */
page({ ...META.how(), h1: '계산 방법과 출처', lead: '게임에 나오는 숫자는 모두 공개된 자료로 계산했어요. 재미를 위해 정한 규칙은 따로 적었어요.',
  body: `<h2>AI 추천 동네</h2><p>GenRank.com은 매주 일요일 여러 AI에게 같은 질문을 하고 답변을 공개해요. 그중 <a href="${Q}">「${esc(S.question.text)}」</a>의 답변을 GenRank.com API로 받아요. 답변에서 GenRank.com이 뽑은 동네 이름을 가까운 1~9호선 역 하나와 연결하고, 최근 4주를 함께 세요. 새 답변은 매주 자동으로 받고, 받지 못하면 지난 답변과 측정한 날을 그대로 보여 줘요. 지금 답변은 ${when}에 측정했어요.</p><p>GenRank.com이 매긴 점수나 순위는 쓰지 않아요. 답변에 나온 횟수와 순서, 참고 자료, 주마다의 기록만 쓰고, 덜 붐비는 순서는 이 사이트가 계산했어요. AI의 말은 답변에서 한 문장씩만 가져왔고, AI가 틀린 말을 했을 수도 있어요.</p><p>참고 자료는 AI가 답변에 달아 둔 글과 영상이에요. 제목에서 혼잡, 붐빔, 지옥철 같은 단어를 찾아 세고, 제목을 알 수 없는 자료는 빼요. 글 내용은 읽지 않아서, 제목에 없어도 본문에는 있을 수 있어요. 몇 주 연속 추천인지는 같은 질문의 최근 10주 기록에서 한 곳 넘는 AI가 추천한 주를 이어서 세요.</p>
<h2>탑승 인원</h2><p>평일 30분 평균 혼잡도에 한 칸 정원을 곱해요. <a href="https://data.seoul.go.kr/dataList/OA-12928/F/1/datasetView.do">1~8호선</a>은 2026년 9월 30일 기준이고 정원은 160명, <a href="https://data.seoul.go.kr/dataList/OA-22197/F/1/datasetView.do">9호선</a>은 2026년 7월 자료이고 정원은 154명이에요. 평균이라 열차와 칸에 따라 더 붐빌 수 있어요.</p><p>경로는 1~9호선만 이용하는 가장 빠른 길이에요. 역마다 30초 정차하고, 환승할 때는 걷는 시간에 대기 5분을 더해요. 9호선 역 사이 시간은 <a href="https://www.data.go.kr/data/15041298/fileData.do">거리</a>로 추정했어요. 신분당선, 공항철도, 신림선 같은 다른 노선은 30분 단위 혼잡도 공개 자료를 찾지 못해 뺐어요. 그 노선으로 더 편하게 가는 길이 있을 수 있어요.</p>
<h2>휴대폰에 나오는 방</h2><p><a href="https://data.seoul.go.kr/dataList/OA-21276/S/1/datasetView.do">서울시 부동산 전월세가 정보</a>에 신고된 새 월세 계약이에요. 보증금 3천만 원, 33㎡ 이하인 계약 ${comma(NET.count)}건에서 골랐어요. 실제 계약된 방이라 지금은 구할 수 없어요. 건물 이름과 번지는 표시하지 않아요.</p><p>방을 비교할 때는 보증금 1,000만 원을 월 5만 원으로 바꿔요. 같은 건물, 같은 넓이의 계약끼리 비교해 얻은 중간값이에요. 계약이 50건이 안 되는 동은 구 전체의 중간값을 써요. 1년 시간은 아침 출근 245일로 계산해요.</p>
<h2>방 세 곳을 뽑는 방법</h2><p>이번 주 답변에서 추천하는 말이 있는 동네만 모아 세 곳씩 보여 줘요. 동네 이름은 가리고, 회사까지 혼잡 시간이 5분 넘게 차이 나는 두 곳을 되도록 넣어요. 가장 덜 붐비는 방은 혼잡 시간이 가장 짧은 방이에요. 바꾼 단어는 카드를 직접 공유하기 전에는 내 휴대폰 밖으로 나가지 않아요. 카드에는 AI가 쓴 단어를 지우지 않고 줄만 그어 남겨요.</p>
<h2>5일 출근 규칙</h2><p>회사 역을 고르면 그 회사로 출근하는 다섯 문제가 나와요. 서울 1~9호선 ${NET.st.filter(s => s.length > 1).length}개 역 중에서 고를 수 있어요. 문제는 회사마다, 주마다 다르고, 같은 주에 같은 회사를 고른 사람은 모두 같은 문제를 풀어요. 요일은 게임의 순서일 뿐이고, 탑승 인원은 평일 평균이에요.</p><p>방마다 적힌 월세는 그 동네에서 실제로 계약된 금액이에요. 5일 동안 고른 방의 월세를 모두 더해 예산과 비교해요. 보증금은 계산에 넣지 않는 대신 1,000만 원 이하인 방만 나와요. 싼 방만 고르면 혼잡 시간을 넘기고, 덜 붐비는 방만 고르면 중간에 예산이 떨어지도록 난이도를 맞췄어요. 그렇게 되는 방을 골라 넣었으니, 실제로 싼 동네가 늘 더 붐빈다는 뜻은 아니에요. 무작위로 고르면 열 번 중 네 번쯤 성공해요. 새 문제는 월요일 아침에 나와요. 고른 회사와 진행 상황, 첫 기록과 최고 기록은 내 휴대폰에만 저장돼요.</p><p>하루가 끝나면 방을 추천한 그 AI의 같은 답변에서 회사까지 혼잡 시간이 가장 짧은 동네를 찾아 보여 줘요. 1분 안쪽 차이는 같다고 봐요. 마지막에는 타 본 방 중 하나를 골라 계약해 볼 수 있어요. 1년 월세는 월세에 12를 곱하고, 1년 혼잡 시간은 하루 혼잡 시간에 아침 출근 245일을 곱한 값이에요. 실제 계약은 이뤄지지 않아요.</p>
<h2>흔들기 찬스</h2><p>5일에 한 번, 방을 고르기 전에 그날 나온 방들의 열차를 흔들어 볼 수 있어요. 회사까지 가는 길에서 가장 붐비는 구간의 탑승 인원으로 움직임을 정해요. 정원 안이면 우르르, 정원보다 30%까지 많으면 조금씩 움직이고, 그보다 많으면 꿈쩍도 안 해요. 몇 cm 움직였는지는 혼잡도로 정한 게임 속 숫자이고, 실제로 잰 거리가 아니에요. 세 방이 똑같이 움직이면 찬스를 돌려줘요.</p><p>얼마나 오래 붐비는지는 알려 주지 않아서, 가장 많이 움직인 방이 늘 정답은 아니에요. 휴대폰의 움직임은 흔들기 화면에서만 읽고 저장하거나 보내지 않아요.</p>
<h2>재미를 위해 정한 규칙</h2><p>방을 고른 뒤 나오는 열차는 어느 경로든 10초 안팎으로 줄였어요. 「직접 타 보기」에서 밀리는 힘, 체력이 줄어드는 속도, 세 번 밀려나면 내리지 못하는 규칙은 실제 자료가 아니에요. 「직접 타 보기」는 실제 1분을 1.5초로 줄이고, 한산한 구간은 더 빨리 지나가요. 화면은 한 칸에서 문 하나 주변만 보여 줘요. 사람이 넘어지거나 남을 미는 장면은 없어요.</p><p>「내릴게요!」는 AI 음성 합성 <a href="https://huggingface.co/Supertone/supertonic-3">Supertonic 3</a>으로 만든 목소리예요. 멜로디는 이 게임을 위해 새로 지었어요. 소리는 스피커 단추로 끌 수 있어요.</p>` });

page({ ...META.missing(), h1: '이 역에는 정차하지 않아요', lead: '페이지를 찾을 수 없어요. 주소를 다시 확인해 주세요.', body: `<a class="go" href="${BASE}">홈으로</a><h2>회사 역 선택</h2><div class="links">${OFFICES.map(b => `<a href="${urlTo(b)}">${b}</a>`).join('')}</div>` });
writeOut('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc><lastmod>${S.week}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeOut('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.origin}${BASE}sitemap.xml\n`);
writeOut('.nojekyll', '');
// 저장소에 두는 쪽 목록. 시험이 쪽을 임시 폴더에 만들 때는 건드리지 않는다
if (!process.env.OUT_DIR) writeFileSync(at('docs/pages.md'), pageList(listed, { root: SITE.origin + BASE, when }));
console.log(`${S.week} 주 답으로 ${urls.length}쪽을 만들었습니다. 동네 ${PLACES.length}곳, 회사 ${OFFICES.length}곳`);
