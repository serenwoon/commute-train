// 주소마다 다른 공유 그림을 내 컴퓨터의 크롬으로 찍어 public/og/ 에 둔다. 이미 있는 그림은 건너뛴다.
//   node scripts/build.mjs && node scripts/og.mjs [--all | --only=og/to-,og/week]    그 뒤에 다시 build
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const at = p => new URL('../' + p, import.meta.url), { base } = JSON.parse(readFileSync(at('site.json'))), W = JSON.parse(readFileSync(at('dist/data/week.json'))), all = process.argv.includes('--all'), only = (process.argv.find(x => x.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean), PORT = 8799;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', S = W.slug, jobs = [];
const job = (file, path, title, sub) => { if (only.length ? only.some(x => file.startsWith(x)) : all || !existsSync(at('public/' + file))) jobs.push({ file, path, title, sub }); };
job('og/home.jpg', '', '자취방 계약 전에\n출근부터', 'AI가 추천한 동네에서\n5일 출근에 도전하세요');
job('og/week.jpg', '', 'AI가 추천한\n자취 동네', '직접 타 보면 얼마나 붐빌까요?');
for (const b of W.offices) job(`og/to-${S[b]}.jpg`, `to/${S[b]}/`, `${b} 출근\n어디 살아야\n덜 붐빌까`, 'AI가 추천한 동네에서\n아침 8시 열차를 타 봐요');
for (const a of W.page) { const o = W.offices.find(b => b !== a); job(`og/from-${S[a]}.jpg`, `from/${S[a]}/${S[o]}/`, `${a}에서\n자취하면\n출근길은`, 'N'); }
for (const { st: a, n } of W.top) if (n > 1 && S[a] && W.page.includes(a)) for (const b of W.offices) if (a !== b) job(`og/${S[a]}-${S[b]}.jpg`, `from/${S[a]}/${S[b]}/`, `${a}에서\n${b}까지\n아침 8시`, 'N');
if (!jobs.length) { console.log('새로 찍을 그림이 없습니다'); process.exit(); }
mkdirSync(at('public/og/'), { recursive: true });
const server = spawn(process.execPath, [at('scripts/serve.mjs').pathname, PORT], { stdio: 'ignore' });
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--hide-scrollbars', '--no-first-run', '--user-data-dir=' + mkdtempSync(tmpdir() + '/og-'), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
try {
  const root = await new Promise((ok, no) => { let t = ''; chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/([^/]+)/); if (m) ok(m[1]); }); setTimeout(() => no(new Error('크롬이 뜨지 않았습니다')), 15000).unref(); });
  // 창 여러 개로 나눠 찍는다
  const open = async () => {
    const page = await (await fetch(`http://${root}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
    let id = 0; const wait = new Map(); ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } });
    const send = (method, params = {}) => new Promise((ok, no) => { const i = ++id; wait.set(i, m => m.error ? no(new Error(method + ' ' + m.error.message)) : ok(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
    const run = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 2 / 3, mobile: false });
    return { send, run };
  };
  const CSS = `html,body{overflow:hidden!important}#more,.sheet,#talk,#arm,#pads,#skip,#toast{display:none!important}body{display:block!important}#game{position:fixed!important;inset:0!important;width:1200px!important;max-width:none!important;height:630px!important;min-height:0!important;display:block!important}#stage{position:absolute!important;left:640px;top:0;width:560px;height:630px;border-radius:48px 0 0 48px;box-shadow:0 0 0 9px var(--line)}#car{transform:none!important}#sign{position:absolute;left:44px;top:40px;width:552px;margin:0!important;padding:11px 28px!important;border-width:6px!important}#sign b{font-size:27px!important}#count{font-family:"Black Han Sans"}#meter{position:absolute;left:44px;top:452px;padding:0!important;gap:16px!important;align-items:baseline}#count{font-size:96px!important}#cap{font-size:26px!important}#og{position:absolute;left:44px;top:150px;color:#fff;font:400 78px/1.14 "Black Han Sans";white-space:pre;margin:0}#ogs{position:absolute;left:44px;top:458px;color:#fff;font:700 34px/1.35 "Gothic A1";white-space:pre;margin:0}#ogf{position:absolute;left:44px;bottom:30px;color:#fff;font:500 22px/1.3 "Gothic A1";white-space:pre;margin:0}`;
  const list = process.env.ONLY ? jobs.slice(0, +process.env.ONLY) : jobs; let next = 0, n = 0;
  await Promise.all(Array.from({ length: Math.min(6, list.length) }, async () => { const { send, run } = await open(); for (let j; (j = list[next++]);) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${base}${j.path}?debug` });
    for (let i = 0; ; i++) { await new Promise(r => setTimeout(r, 60)); if (await run(`location.search==='?debug'&&location.pathname===${JSON.stringify(base + j.path)}&&!!window.__ride&&document.fonts.status==='loaded'`).catch(() => false)) break; if (i > 200) throw new Error('쪽이 열리지 않습니다: ' + j.path); }
    await run(`(async()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s);const g=document.getElementById('game'),p=(i,t)=>{const e=document.createElement('p');e.id=i;e.textContent=t;g.append(e);return e};const o=p('og',${JSON.stringify(j.title)});let f=78;while(o.scrollWidth>560&&f>40||o.offsetWidth>560&&f>40)o.style.fontSize=--f+'px';${j.sub === 'N' ? '' : `document.getElementById('meter').style.display='none';p('ogs',${JSON.stringify(j.sub)});`}p('ogf',${JSON.stringify('자취방 계약 전에 출근부터   ' + (j.sub === 'N' ? '사람 수: 서울시 공공데이터' : '동네 추천 출처: GenRank.com'))});await document.fonts.ready;await new Promise(r=>setTimeout(r,450));})()`);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 66 }); writeFileSync(at('public/' + j.file), Buffer.from(data, 'base64')); if (++n % 100 === 0) console.log(n + '/' + jobs.length);
  } }));
  console.log(`공유 그림 ${n}장을 만들었습니다`);
} finally { chrome.kill(); server.kill(); }
