// 화면 크기마다 게임을 끝까지 열어 보고 넘친 글자, 작은 단추, 읽기 어려운 글자를 센다. 하나라도 있으면 1로 끝난다.
//   node scripts/build.mjs && node scripts/phone.mjs
import { openChrome } from './lib/chrome.mjs';
import { readFileSync } from 'node:fs';
const { base } = JSON.parse(readFileSync(new URL('../site.json', import.meta.url))), PORT = 8798, ROOT = `http://127.0.0.1:${PORT}${base}`;
const SIZES = [[320, 568], [360, 640], [390, 844], [430, 932], [844, 390], [1280, 800]];
const PAGES = ['from/', 'from/sillim/', 'from/sillim/gangnam/', 'to/gangnam/', 'line/2/', 'week/', 'week/2026-12-20/', 'q/realestate-best-general/', 'ai/claude/', 'how/', '404.html'];
const zz = ms => new Promise(r => setTimeout(r, ms));

/* 화면 안에서 도는 자. 보이는 것만 잰다 */
const ruler = () => {
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && +c.opacity > .05 && !e.closest('[hidden],.sr'); };
  const rgb = t => { const m = t.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  // 배경이 그림이거나 반투명이면 정할 수 없어 뺀다
  const under = e => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x), b = rgb(c.backgroundColor); if (c.backgroundImage !== 'none') return null; if (b[3] > .98) return b; if (b[3] > .02) return null; } return [255, 255, 255, 1]; };
  const name = e => (e.textContent || e.placeholder || e.id).trim().slice(0, 14), out = { wide: [], small: [], links: [], tiny: [], pale: [], taps: 0, texts: 0 };
  if (document.scrollingElement.scrollWidth > innerWidth) out.wide.push(`화면 ${document.scrollingElement.scrollWidth - innerWidth}px`);
  for (const e of document.querySelectorAll('.sheet:not([hidden]) *,#call:not([hidden]) *,#more *')) { const r = e.getBoundingClientRect(); if (vis(e) && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.wide,.top')) out.wide.push(name(e)); }
  for (const e of document.querySelectorAll('button,a,input')) {
    if (!vis(e) || e.disabled) continue;
    const r = e.getBoundingClientRect(), inside = getComputedStyle(e).display === 'inline';
    out.taps++;
    // 단추와 메뉴는 44px, 문장과 표 안의 링크와 고쳐 쓸 단어는 24px
    if (inside || e.closest('td,th,li,.num,p,#paper')) { if (r.height < 24) out.links.push(`${name(e)} ${Math.round(r.height)}`); } else if (Math.round(r.height) < 44 || Math.round(r.width) < 44) out.small.push(`${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const e = w.currentNode.parentElement, t = w.currentNode.data.trim();
    if (!t || e.closest('script,style,canvas,svg,noscript') || !vis(e)) continue;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize), b = under(e);
    out.texts++;
    if (px < 12) out.tiny.push(`${t.slice(0, 12)} ${px}px`);
    if (b) { const [x, y] = [lum(rgb(c.color)), lum(b)].sort((p, q) => q - p), k = (x + .05) / (y + .05); if (k < (px >= 24 || px >= 18.6 && +c.fontWeight >= 700 ? 3 : 4.5)) out.pale.push(`${t.slice(0, 12)} ${k.toFixed(2)}`); }
  }
  return out;
};
const NAMES = { wide: '넘친 글자', small: '44px보다 작은 단추', links: '24px보다 낮은 글 링크', tiny: '12px보다 작은 글자', pale: '대비가 낮은 글자' }, total = { taps: 0, texts: 0, screens: 0 }, bad = [];
const browser = await openChrome(PORT);
async function size([width, height]) {
  const t = await browser.tab({ width, height, deviceScaleFactor: 1, mobile: width < 1000 }), at = `${width}x${height}`;
  const see = async where => {
    const r = await t.run(`(${ruler})()`);
    total.taps += r.taps; total.texts += r.texts; total.screens++;
    for (const k in NAMES) if (r[k].length) bad.push(`${at} ${where}, ${NAMES[k]}: ${[...new Set(r[k])].slice(0, 6).join(' / ')}`);
  };
  const until = async (q, n = 200) => { for (let i = 0; i < n; i++) { if (await t.run(q).catch(() => false)) return; await zz(50); } throw new Error(`${at} 기다린 화면이 나오지 않았습니다: ${q}`); };
  const shown = id => until(`!document.getElementById('${id}').hidden`), tap = q => t.run(`document.querySelector(${JSON.stringify(q)}).click()`), go = async p => { await t.send('Page.navigate', { url: ROOT + p }); await until(`location.href===${JSON.stringify(ROOT + p)}&&document.readyState==='complete'&&document.fonts.status==='loaded'`); await zz(150); };
  await go('?debug');
  await until('!!window.__ride&&!document.getElementById("ride").disabled');
  // 처음 온 사람은 두 열차에서 내려 본다. 조건에 맞는 두 동네가 없는 주에는 바로 첫 화면이다
  const hello = at => t.run(`document.getElementById('start').${at}`);
  if (await hello("hasAttribute('data-hi')")) {
    await until("document.getElementById('call').innerText.includes('내리세요')"); await zz(200); await see('첫 장면');
    await tap('#ride'); await zz(300); await see('한 번 말한 뒤');
    if (await t.run(`(()=>{const b=document.getElementById('shout').getBoundingClientRect(),z=document.getElementById('start').getBoundingClientRect(),c=document.getElementById('call').getBoundingClientRect();return z.top>c.bottom&&b.bottom>z.top-8})()`)) bad.push(`${at} 말풍선이 흰 판에 가려졌습니다`); for (let i = 0; i < 9 && !await t.run("document.querySelectorAll('#hpick strong').length===1"); i++) await tap('#ride');
    await until("document.querySelectorAll('#hpick strong').length===1"); await zz(300); await see('첫 열차에서 내린 뒤');
    await tap('#ride'); await zz(100); for (let i = 0; i < 9 && !await t.run("document.getElementById('start').dataset.hi==='both'"); i++) await tap('#ride');
    await zz(300); await see('두 열차에서 내린 뒤');
    await tap('#ride'); await until("__ride.mode==='title'"); await zz(150);
  }
  await see('첫 화면');
  await tap('#pw'); await zz(200); await see('역 고르기'); await tap('#fclose');
  await tap('#vgo'); await shown('visit'); await zz(150); await see('보러 갈 방, 빈 목록');
  for (const [st, won] of [['봉천', 55], ['구로디지털단지', 48], ['구의', 70]]) {
    await tap('#vst'); await shown('find'); await t.run(`q.value=${JSON.stringify(st)};q.dispatchEvent(new Event('input'))`); await tap('#list button');
    await shown('visit'); await t.run(`vwon.value='${won}'`); await tap('#vadd');
  }
  await until("document.querySelectorAll('#vlist li').length===3"); await zz(150); await see('보러 갈 방 세 곳');
  await tap('#vclose'); await shown('start'); await zz(150); await see('방을 적은 뒤 첫 화면');
  await tap('#ride'); await shown('choose'); await zz(300); await see('방 고르기');
  await tap('#cshake'); await shown('shake'); await zz(300); await see('흔들기 찬스'); await tap('#skip');
  for (let d = 0; d < 5; d++) {
    await until(`!document.getElementById('choose').hidden&&__ride.picks.length===${d}`);
    // 예산과 혼잡 시간 안에 끝나는 길을 따라간다
    const k = await t.run(`(()=>{const f=__ride.five;let r=null;const go=(q,m,t)=>{if(m<0||t>f.limit)return;if(q.length===5){if(!r||t<r[0])r=[t,q];return}f.days[q.length].trio.forEach((x,i)=>go([...q,i],m-x.cost,t+x.over))};go([],f.won,0);return r[1][${d}]})()`);
    await tap(`.slip[data-k="${k}"]`); await until("document.documentElement.classList.contains('riding')");
    if (!d) { await zz(300); await see('열차 안'); }
    await tap('#skip'); await shown('day'); await zz(150);
    if (d % 2 === 0) await see(`${d + 1}일째 결과`);
    await tap('#dnext');
  }
  await shown('end'); await zz(400); await until("!document.getAnimations().some(a=>a.animationName==='mark'&&a.playState==='running')"); await see('5일 결과');
  await tap('#end button[data-i="0"]'); await until("!document.getElementById('wdeal').hidden"); await zz(300); await until("!document.getAnimations().some(a=>a.animationName==='mark'&&a.playState==='running')"); await see('계약한 결과');
  await tap('#vgo5'); await shown('visit'); await until("document.querySelectorAll('#vlist li').length===3"); await tap('#vclose'); await shown('end');
  await tap('#fixgo'); await shown('fix'); await zz(200); await see('단어 바꾸기'); await tap('#xhints button'); await tap('#xsave');
  await shown('end'); await zz(600); await until("!document.getAnimations().some(a=>a.animationName==='mark'&&a.playState==='running')"); await see('카드를 만든 뒤 결과');
  // 다시 온 사람은 첫 장면을 건너뛰고 적어 둔 방을 먼저 본다
  await go('?debug'); await until("!!window.__ride&&!document.getElementById('ride').disabled");
  if (await hello("hasAttribute('data-hi')") || await t.run("document.getElementById('seen').hidden")) bad.push(`${at} 다시 온 첫 화면이 다릅니다`);
  await see('다시 온 첫 화면');
  for (const p of PAGES) { await go(p); await see('/' + p); }
  if (t.errors.length) bad.push(`${at} 오류: ${t.errors[0]}`);
}
try { await Promise.all(SIZES.map(size)); } finally { browser.close(); }
console.log(`${SIZES.map(s => s.join('x')).join(', ')}에서 화면 ${total.screens}개, 누르는 칸 ${total.taps}개, 글자 ${total.texts}곳을 쟀습니다`);
console.log(bad.length ? bad.sort().join('\n') : '넘친 글자 0, 44px보다 작은 단추 0, 24px보다 낮은 글 링크 0, 12px보다 작은 글자 0, 대비가 낮은 글자 0');
process.exit(bad.length ? 1 : 0);
