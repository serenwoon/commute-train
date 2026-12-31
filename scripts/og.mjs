// 주소마다 다른 공유 그림을 내 컴퓨터의 크롬으로 찍어 public/og/ 에 둔다. 이미 있는 그림은 건너뛴다.
//   node scripts/build.mjs && node scripts/og.mjs [--all | --only=og/to-,og/week]    그 뒤에 다시 build
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { openChrome } from './lib/chrome.mjs';
import { aiSlug } from './lib/places.mjs';
import { engine, ID } from './lib/engine.mjs';
import { loadWeeks } from './lib/week.mjs';
const at = p => new URL('../' + p, import.meta.url), { base } = JSON.parse(readFileSync(at('site.json'))), W = JSON.parse(readFileSync(at('dist/data/week.json'))), all = process.argv.includes('--all'), only = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean), PORT = 8799;
const S = W.slug, jobs = [];
const job = (file, path, title, sub) => {
  if (only.length ? only.some(x => file.startsWith(x)) : all || !existsSync(at('public/' + file))) jobs.push({ file, path, title, sub });
};
job('og/home.jpg', '', '자취방 계약 전에\n출근부터', 'AI가 추천한 동네에서\n5일 출근에 도전하세요');
const QS = W.question.slug;
job(`og/q-${QS}.jpg`, '', '자취 동네를\nAI에게 물으면', '답변마다 출근길을 맞춰 봤어요');
job('og/week.jpg', '', 'AI가 추천한\n자취 동네', '직접 타 보면 얼마나 붐빌까요?');
// 쪽 종류마다 다른 그림. 열차에는 그 쪽에 나오는 동네 하나를 태운다
const far = l => l.find(st => W.page.includes(st) && !W.offices.includes(st)) || W.page.find(st => !W.offices.includes(st)), day = w => `${+w.slice(5, 7)}월 ${+w.slice(8)}일`, ride = st => `from/${S[st]}/${S[W.offices[0]]}/`;
job('og/from.jpg', ride(far(W.top.slice(2).map(t => t.st))), '동네별\n아침 8시\n출근길', `AI가 추천한 ${W.page.length}곳을\n모두 비교해 보세요`);
job('og/how.jpg', ride(far(W.top.slice(3).map(t => t.st))), '한 칸에\n몇 명이 탈까?', '탑승 인원을 계산한 방법과\n자료 출처');
const weeks = loadWeeks(at('data/genrank/')), lines = st => [...new Set(engine.G.at[ID.get(st)].map(k => k[0]))];
for (const ai of new Set(weeks.flatMap(w => w.answers.filter(a => a.places.length).map(a => a.ai)))) job(`og/ai-${aiSlug(ai)}.jpg`, ride(far(weeks.at(-1).answers.find(a => a.ai === ai)?.places.map(p => p.st) || [])), `${ai}의\n추천 동네`, '출근길까지 비교해 봤어요');
for (const L of '123456789') { const st = W.page.filter(x => lines(x).includes(L) && !W.offices.includes(x)); if (st.length) job(`og/line-${L}.jpg`, ride(st[0]), `${L}호선\n자취 동네`, '아침 8시, 어디서 타야\n덜 붐빌까요?'); }
for (const w of weeks) job(`og/week-${w.week}.jpg`, ride(far(w.answers.flatMap(a => a.places.map(p => p.st)))), `${day(w.week)}\nAI가 추천한\n자취 동네`, '이때 답변을 다시 볼 수 있어요');
for (const b of W.offices) job(`og/to-${S[b]}.jpg`, `to/${S[b]}/`, `${b} 출근\n어디 살아야\n덜 붐빌까`, 'AI가 추천한 동네에서\n아침 8시 열차를 타 봐요');
for (const a of W.page) {
  const o = W.offices.find(b => b !== a);
  job(`og/from-${S[a]}.jpg`, `from/${S[a]}/${S[o]}/`, `${a}에서\n자취하면\n출근길은`, 'N');
}
for (const a of W.page) for (const b of W.offices) if (a !== b) job(`og/${S[a]}-${S[b]}.jpg`, `from/${S[a]}/${S[b]}/`, `${a}에서\n${b}까지\n아침 8시`, 'N');
if (!jobs.length) { console.log('새로 찍을 그림이 없습니다'); process.exit(); }
mkdirSync(at('public/og/'), { recursive: true });
const browser = await openChrome(PORT);
try {
  const open = () => browser.tab({ width: 1200, height: 630, deviceScaleFactor: 2 / 3, mobile: false });
  const CSS = `*{transition:none!important}html,body{overflow:hidden!important}#more,.sheet,#talk,#arm,#pads,#skip,#toast{display:none!important}body{display:block!important}#game{position:fixed!important;inset:0!important;width:1200px!important;max-width:none!important;height:630px!important;min-height:0!important;display:block!important}#stage{position:absolute!important;left:640px;top:0;width:560px;height:630px;border-radius:48px 0 0 48px;box-shadow:0 0 0 9px var(--line)}#car{transform:none!important}#sign{position:absolute;left:44px;top:40px;width:552px;margin:0!important;padding:11px 28px!important;border-width:6px!important}#sign b{font-size:27px!important}#count{font-family:"Black Han Sans"}#meter{position:absolute;left:44px;top:452px;padding:0!important;gap:16px!important;align-items:baseline}#count{font-size:96px!important}#cap{font-size:26px!important}#og{position:absolute;left:44px;top:150px;color:#fff;font:400 78px/1.14 "Black Han Sans";white-space:pre;margin:0}#ogs{position:absolute;left:44px;top:458px;color:#fff;font:700 34px/1.35 "Gothic A1";white-space:pre;margin:0}#ogf{position:absolute;left:44px;bottom:30px;color:#fff;font:500 22px/1.3 "Gothic A1";white-space:pre;margin:0}`;
  const list = process.env.ONLY ? jobs.slice(0, +process.env.ONLY) : jobs; let next = 0, n = 0;
  await Promise.all(Array.from({ length: Math.min(6, list.length) }, async () => { const { send, run } = await open();
  for (let j; (j = list[next++]);) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${base}${j.path}?debug` });
    for (let i = 0; ; i++) {
      await new Promise(r => setTimeout(r, 60));
      if (await run(`location.search==='?debug'&&location.pathname===${JSON.stringify(base + j.path)}&&!!window.__ride&&document.fonts.status==='loaded'`).catch(() => false)) break;
      if (i > 200) throw new Error('쪽이 열리지 않습니다: ' + j.path);
    }
    await run(`(async()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s);const g=document.getElementById('game'),p=(i,t)=>{const e=document.createElement('p');e.id=i;e.textContent=t;g.append(e);return e};const o=p('og',${JSON.stringify(j.title)});let f=78;while(o.scrollWidth>560&&f>40||o.offsetWidth>560&&f>40)o.style.fontSize=--f+'px';${j.sub === 'N' ? '' : `document.getElementById('meter').style.display='none';p('ogs',${JSON.stringify(j.sub)});`}p('ogf',${JSON.stringify('자취방 계약 전에 출근부터   ' + (j.sub === 'N' ? '사람 수: 서울시 공공데이터' : '동네 추천 출처: GenRank.com'))});await document.fonts.ready;await new Promise(r=>setTimeout(r,450));})()`);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 66 });
    writeFileSync(at('public/' + j.file), Buffer.from(data, 'base64'));
    if (++n % 100 === 0) console.log(n + '/' + jobs.length);
  } }));
  console.log(`공유 그림 ${n}장을 만들었습니다`);
} finally { browser.close(); }
