(() => {
const $ = id => document.getElementById(id), root = document.documentElement, BASE = root.dataset.base, VER = root.dataset.v, calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get() { try { return JSON.parse(localStorage.getItem('commute')); } catch { return null; } }, set(v) { try { localStorage.setItem('commute', JSON.stringify(v)); } catch { /* 저장할 수 없는 브라우저 */ } } };
/*WORDS*/
/* 자료 불러오기. 길 자료가 없으면 탈 수 없고, AI 답만 없으면 역을 직접 골라 탈 수 있다 */
async function load1(name) { const r = await fetch(`${BASE}data/${name}.json?v=${VER}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }); if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); }
function begin() {
  $('fail').hidden = true; $('ride').hidden = false; $('ride').textContent = '열차 자료를 불러오고 있어요';
  const slow = setTimeout(() => { $('ride').textContent = '연결이 느려요. 조금만 기다려 주세요'; }, 4000);
  Promise.allSettled([load1('net'), load1('week')]).then(([n, w]) => {
    clearTimeout(slow);
    if (n.status === 'rejected' || !n.value.st) { $('ride').hidden = true; $('fail').hidden = false; $('fail').firstElementChild.textContent = navigator.onLine === false ? '인터넷이 끊겨서 열차 자료를 못 불러왔어요.' : '열차 자료를 못 불러왔어요. 구간별 숫자는 아래에서 볼 수 있어요.'; return; }
    play(n.value, w.status === 'fulfilled' && w.value.ais ? w.value : null);
  });
}
$('fail').querySelector('button').onclick = begin; begin();

function play(NET, WEEK) {
/*NETJS*/
/*CORE*/
const ID = n => NET.st.findIndex(x => x[0] === n && x.length > 1), nm = i => NET.st[i][0];
let failed = !WEEK; if (failed) WEEK = { ais: [], top: [], by: {}, offices: ['강남', '여의도', '광화문', '구로디지털단지', '잠실'], slug: {}, page: [], fresh: [], total: 0, weeks: 4 };
// 최근 네 주 답에 두 번 넘게 나온 동네와 그 수
const TOP = new Map(WEEK.top.filter(t => t.n > 1).slice(0, 14).map(t => [ID(t.st), t.n]).filter(([i]) => i >= 0)), WORK = WEEK.offices.map(ID).filter(i => i >= 0);
const badge = L => `<span class="ln" data-line="${L}">${L}</span>`, esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const rides = new Map(), tripOf = (st, to, sl) => { const k = st + '>' + to; if (!rides.has(k)) rides.set(k, makeRoute(ID(st), ID(to))); return tally(rides.get(k), sl); };
/* 방: [동, 계약한 날, 보증금, 월세, 넓이, 갈래, 층, 지은 해] */
const THIS = String(new Date().getFullYear()).slice(2), day = d => (d.startsWith(THIS) ? '' : `20${d.slice(0, 2)}년 `) + `${+d.slice(2, 4)}월 ${+d.slice(4)}일 계약`.replace(/ /g, '\u00a0');
const floorOf = c => c[6] > 0 ? ` ${c[6]}층` : c[6] < 0 ? ` 지하 ${-c[6]}층` : '';
const size = c => `${Math.round(c[4])}⁠㎡(${(c[4] / 3.3058).toFixed(1)}평)`;
const card = c => [`보증금 ${comma(c[2])}만`, c[0], NET.kind[c[5]] + floorOf(c), size(c), c[7] ? `${c[7]}년 지음` : '', day(c[1])].filter(Boolean);
const seenOf = s => s.read ? roomAt(s) + 1 : 0;
// 보증금 1,000만 원에 맞춘 월세. 같은 건물 계약끼리 견주면 보증금 1,000만 원이 월 5만 원과 맞바뀐다(가운데값)
const level = r => r[3] + 5 * (r[2] - 1000) / 1000, band = r => r[4] < 16 ? 0 : r[4] < 24 ? 1 : 2, YEAR = 245;
const won = m => { const t = Math.max(1, Math.round(m * 10)); return (t >= 10 ? Math.floor(t / 10) + '만' + (t % 10 ? ' ' : '') : '') + (t % 10 ? t % 10 + '천' : '') + ' 원'; };
const six = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, ROOMS); };


/*PICK*/
/*WEEK5*/
/*CAR*/
/*CARD*/
/* 누르기 */
const touch = new Map(), keys = new Set(); let like = false, lift = 0;
function press() {
  if (mode !== 'ride' && mode !== 'ready') { like = false; return 0; }
  let l = keys.has('f') || keys.has(' '), r = keys.has('j') || keys.has(' '); like = keys.has('g');
  for (const t of touch.values()) { if (t === 'like') like = true; else if (t === 'both') l = r = true; else if (t === 'l') l = true; else r = true; }
  if ($('one').checked && (l || r)) l = r = true;
  if (like) lift = l && !r ? 1 : r && !l ? -1 : lift || 1;
  $('pl').classList.toggle('on', l); $('pr').classList.toggle('on', r);
  return l && r ? 1 : l || r || (like && $('one').checked) ? .5 : 0;
}
$('game').addEventListener('pointerdown', e => {
  if (e.target.closest('#like')) { e.preventDefault(); touch.set(e.pointerId, 'like'); return; }
  if (e.target.closest('button,.sheet') || !riding()) return; e.preventDefault();
  const b = $('game').getBoundingClientRect(); touch.set(e.pointerId, e.pointerType === 'mouse' ? 'both' : e.clientX < b.left + b.width / 2 ? 'l' : 'r');
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => touch.delete(e.pointerId));
$('game').addEventListener('touchstart', e => { if (riding() && (e.target.closest('#like') || !e.target.closest('button,.sheet'))) e.preventDefault(); }, { passive: false });
$('game').addEventListener('contextmenu', e => { if (riding() && !e.target.closest('.sheet')) e.preventDefault(); });
const keyOf = e => ({ 'ㄹ': 'f', 'ㅓ': 'j', 'ㅎ': 'g' })[e.key] || e.key.toLowerCase();
addEventListener('keydown', e => { const k = keyOf(e); if (riding() && 'fjg '.includes(k) && !(e.target.closest && e.target.closest('.sheet'))) { keys.add(k); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(keyOf(e)));
addEventListener('blur', () => { touch.clear(); keys.clear(); });

/* 진행 */
const riding = () => way === 'hold' && (mode === 'ride' || mode === 'ready');
const ask = new URLSearchParams(location.search), old = $('game').dataset.preset ? null : store.get(), pick = (...l) => l.map(n => n ? ID(n) : -1).find(i => i >= 0);
let inWeek = !$('game').dataset.preset && !ask.has('from') && !ask.has('to'), way = 'look', own = !!$('game').dataset.own || ask.has('from'), trio = null, mine = null, room1 = null, word = null, games = 0, wins = 0; const used = new Set();
let mode = 'title', src = pick(ask.get('from'), old && old.from, $('game').dataset.from), dst = pick(ask.get('to'), old && old.to, $('game').dataset.to), route = makeRoute(src, dst), slot = Math.max(0, [0, 1, 2].indexOf(+(ask.get('t') ?? 1))), s = null, toastT = 0, last = 0, acc = 0, boardT = 0, clock = 0;
function toast(t, info, sec) { $('toast').textContent = t; $('toast').className = 'on' + (info ? ' info' : ''); toastT = sec || 1.1; }
function fresh(sl, look) {
  s = newRide(route, sl, look); s.rooms = look ? [room1] : six(NET.st[src][2]); crowd = []; leaving = []; cnt = 0; me.y = H / 2; me.x = me.tx = W / 2 + 14; cnt = already(.6); sign();
}
let cnt = 0; // 한 칸에 탄 사람 수. 화면에는 문 둘레에 선 사람만 보인다
const load = () => people(s.legs[s.i].load, s.legs[s.i].cap);
// 첫 화면 뒤에는 고른 길에서 가장 붐비는 구간을 보여 준다
function busy() { $('skip').hidden = true; fresh(slot); s.demo = true; s.i = route.seg.indexOf(tally(route, slot).top); s.phase = 'ride'; s.gap = .6; while (board(load(), true)); cnt = load(); sign(); }
function sign() {
  const l = s.legs[s.i], n = l.from.length + l.to.length; $('from').textContent = l.from; $('to').textContent = l.to; $('sign').className = n > 12 ? 'longer' : n > 9 ? 'long' : '';
  root.dataset.line = $('dot').dataset.line = $('dot').textContent = l.line; $('capn').textContent = l.cap;
}
const SHEETS = ['start', 'find', 'choose', 'day', 'fix', 'end'], only = id => { for (const x of SHEETS) $(x).hidden = x !== id; if (id) $(id).scrollTop = 0; };
const setWay = w => { way = $('game').dataset.way = w; };
// 말만 보고 방 고르기
const linesAt = i => [...new Set(G.at[i].map(k => k[0]))].sort();
const linesOf = st => linesAt(ID(st));
const LIKE = r => r[4] >= 14 && r[4] < 26, roomFor = i => { const l = NET.st[i][2], k = l.filter(LIKE); return (k.length ? k : l)[Math.floor(Math.random() * (k.length || l.length))]; };
// 가린 칸과 뒤에 붙은 괄호, 쉼표가 줄 끝에서 갈라지지 않게 띄어쓰기마다 묶는다
const mask = (t, names) => hide(t, names).map(([x, h]) => h ? `<i class="hid" style="width:${x.length}em"><span class="sr">가린 동네 이름</span></i>` : esc(x).replace(/\s+/g, '\n')).join('').split('\n').map(w => `<span class="nb">${w}</span>`).join(' ');
function choose() {
  const b = nm(dst), over = st => tripOf(st, b, 1).over, l = three(deckOf(WEEK.ais, b, linesOf), over, used, Math.random);
  if (!l) { own = true; home0(); return; }
  $('ctitle').textContent = `어느 방에서 ${b}까지 다닐래요?`; $('csub').textContent = 'AI가 권한 말만 보고, 아침 8시에 가장 덜 끼일 방을 고르세요.'; $('cgauge').hidden = true; $('cnote').textContent = '큰 숫자는 보증금/월세(만 원)예요. 실제로 계약된 방이라 지금 구할 수는 없어요.'; $('cback').textContent = '회사 바꾸기';
  slipsOf(l.map(x => ({ ...x, i: ID(x.st), room: roomFor(ID(x.st)), over: over(x.st) })));
}
function slipsOf(l) {
  slot = 1; mode = 'pick'; trio = l;
  const left = run ? stateOf(five, picks5).left : 0;
  $('slips').innerHTML = trio.map((x, k) => `<button type="button" class="slip${run ? ' rent' : ''}" data-k="${k}"${run && x.cost > left ? ' disabled' : ''}><span class="won" aria-label="${run ? `월세 ${manwon(x.cost)}` : `보증금 ${comma(x.room[2])}만 원, 월세 ${x.room[3]}만 원`}">${run ? `<small>월세</small> ${x.cost}<small>만 원</small>` : `${comma(x.room[2])}/${x.room[3]}`}</span><span class="what">${run ? `보증금 ${comma(x.room[2])},` : size(x.room)} ${NET.kind[x.room[5]]}${run ? '' : floorOf(x.room)}</span><q>${mask(x.said, x.names)}</q><span class="by">${esc(x.ai)}</span>${run && x.cost > left ? `<span class="poor">예산이 ${manwon(x.cost - left)} 모자라요</span>` : ''}</button>`).join('');
  only('choose'); scrollTo({ top: 0, behavior: 'instant' });
}
$('slips').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled || mode !== 'pick') return; mode = 'open'; mine = trio[+b.dataset.k]; if (run) { picks5.push(+b.dataset.k); save5(); } else games++;
  for (const x of $('slips').children) x.classList.add(x === b ? 'mine' : 'off');
  const names = hide(mine.said, mine.names).filter(x => x[1]); b.querySelectorAll('.hid').forEach((x, k) => { x.textContent = names[k][0]; x.classList.add('open'); });
  b.querySelector('.by').textContent = `${mine.ai}가 권한 `.replace('가 ', batchim(mine.ai) ? '이 ' : '가 ') + yk(mine.st);
  src = mine.i; room1 = mine.room; word = { ai: mine.ai, week: WEEK.week, text: mine.said }; route = makeRoute(src, dst); setTimeout(() => look(1), calmMotion ? 900 : 1300);
};
$('cback').onclick = () => home0();
// AI가 그 동네를 두고 한 말. 이번 주 답이 먼저다
const wordOf = (st, ai) => { for (const a of WEEK.ais) if (!ai || a.ai === ai) { const p = a.places.find(x => x.st === st && x.said && sameLine(x.said, linesOf(st))); if (p) return { ai: a.ai, week: WEEK.week, text: p.said }; } const q = WEEK.by[st] && WEEK.by[st].said.find(x => sameLine(x.text, linesOf(st))); return q ? { ai: q.ai, week: q.week, text: q.text } : null; };
// 직접 고른 동네에서 타 보기
function ownRide(ai) { trio = mine = null; room1 = roomFor(src); word = wordOf(nm(src), ai); look(slot); }
// 보기만 하는 열차
function look(sl) {
  slot = sl; setWay('look'); $('talk').hidden = !word; if (word) { $('tq').textContent = word.text; $('tby').textContent = word.ai; }
  $('tquota').hidden = !run; if (run) { before = picks5.length > 1 ? stateOf(five, picks5.slice(0, -1)).total : 0; crossed = false; } else store.set({ ...store.get(), to: nm(dst), week: WEEK.week });
  root.classList.add('riding'); cv.style.transform = ''; scrollTo({ top: 0, behavior: 'instant' }); only(''); layout(); fresh(sl, true); peakAt = route.seg.indexOf(tally(route, sl).top); $('skip').hidden = false; mode = 'ride'; toast(`${CLOCK[sl]}, ${yk(nm(src))}`, true, 1);
}
let peakAt = -1;
const packOf = (el, n, cap) => { const w = 290; el.children[0].style.width = n / w * 100 + '%'; el.children[1].style.width = Math.min(n, cap) / w * 100 + '%'; const more = n - cap, wide = more / w > .19; el.children[2].textContent = more > 0 ? `정원 ${cap}명` : `${n}명`; el.children[3].textContent = more > 0 ? `+${more}명` : ''; el.children[3].style.left = `calc(${(wide ? cap : n) / w * 100}% + 9px)`; el.children[3].className = wide ? '' : 'out'; };
// 타 본 뒤 AI가 한 말에서 낱말 하나를 고친다
let parts = [], at = 0;
const partOf = c => mins(c.ride) === mins(c.over) ? `${mins(c.ride)} 내내` : `${mins(c.ride)} 가운데 ${mins(c.over)}을`;
const arrive = () => run ? toDay() : toFix();
function toFix() {
  root.classList.remove('riding'); toastT = 0; $('toast').className = ''; if (!word) return finish();
  const a = nm(src), b = nm(dst), c = tally(route, slot), cap = seatsOf(c.top[0]), n = people(c.peak, cap); mode = 'fix';
  $('xfrom').textContent = (run ? `${worstDay}요일, ` : '') + `${a}에서 ${b}까지, 아침 ${CLOCK[slot]}`;
  $('xtitle').textContent = c.over >= 1 ? `${partOf(c)} 정원 넘긴 칸에 서서 왔어요` : c.over ? `정원을 ${mins(c.over)}만 넘겼어요` : `${mins(c.ride)} 동안 정원을 한 번도 넘지 않았어요`;
  packOf($('fix').querySelector('.pack'), n, cap);
  $('xask').innerHTML = (run && c.over ? '닷새 가운데 가장 많이 끼인 길이에요. '.replace('닷새', picks5.length === 5 ? '닷새' : '이번 출근') : '') + `${esc(josa(word.ai, '은', '는'))} ${josa(a, '을', '를')} 이렇게 권했어요. <b>타 본 대로 한 낱말만 고쳐 주세요.</b>`;
  parts = cut(word.text); at = target(parts); paper(''); only('fix'); scrollTo({ top: 0, behavior: 'instant' }); if (matchMedia('(pointer:fine)').matches) $('pen').focus({ preventScroll: true });
}
function paper(v) {
  $('paper').className = word.text.length > 44 ? 'long' : ''; $('paper').innerHTML = parts.map((x, i) => i === at ? `<span class="w on"><span class="penbox"><input id="pen" type="text" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(x.w)} 대신 쓸 말" placeholder="여기에 써요"><span class="low">${esc(x.head)}<s>${esc(x.w)}</s>${esc(x.tail)}</span></span></span>` : `<button type="button" class="w" data-i="${i}">${esc(x.head + x.w + x.tail)}</button>`).join(' ');
  $('pen').value = v; $('pen').oninput = wrote; wrote();
  $('xhints').innerHTML = '<span>본보기</span>' + hints(parts[at].w, tally(route, slot)).map(h => `<button type="button">${esc(h)}</button>`).join('');
}
const inkLen = t => [...t].reduce((n, c) => n + (/[ -~]/.test(c) ? .5 : .92), 0);
function wrote() { const v = $('pen').value; $('pen').style.width = Math.max(inkLen(v) + .5, inkLen(parts[at].w) * .7, 4.4) + 'em'; $('xsave').disabled = !v.trim(); }
$('paper').onclick = e => { const b = e.target.closest('button'); if (!b) return; at = +b.dataset.i; paper(''); $('pen').focus({ preventScroll: true }); };
$('xhints').onclick = e => { const b = e.target.closest('button'); if (b) { $('pen').value = b.textContent; wrote(); } };
let made = null; // 고친 말: {to: 새 낱말} 또는 {ok: true}
$('xform').onsubmit = e => { e.preventDefault(); const v = $('pen').value.trim(); if (!v) return; made = { to: v }; document.activeElement && document.activeElement.blur(); finish(); };
$('xok').onclick = () => { made = { ok: true }; finish(); };
$('xskip').onclick = () => { made = null; finish(); };
function cardOf() {
  const a = nm(src), b = nm(dst), c = tally(route, slot);
  $('mycard').hidden = !made; $('ctold').textContent = '';
  if (made) { const cap = seatsOf(c.top[0]), d = { ...made, parts, at, ai: word.ai, a, b, when: day2(word.week), n: people(c.peak, cap), cap, time: !c.over ? `${mins(c.ride)} 동안 정원을 넘지 않음` : mins(c.ride) === mins(c.over) ? `${mins(c.ride)} 내내 정원 넘김` : `${mins(c.ride)} 가운데 ${mins(c.over)} 동안 정원 넘김`, line: c.top[0], at8: CLOCK[slot] }; drawCard($('card'), d); $('card').setAttribute('aria-label', made.ok ? `${word.ai}의 말에 맞다고 동그라미를 친 카드` : `${word.ai}의 말에서 ${josa(parts[at].w, '을', '를')} 지우고 ${ro(made.to)} 고쳐 쓴 카드`); }
}
function endLook() {
  const a = nm(src), b = nm(dst); cardOf();
  $('more3').classList.remove('quiet'); $('trio').hidden = $('more3').hidden = !mine; $('next3').textContent = '다음 방 세 곳 보기'; $('more3').hidden = false;
  if (!mine) { $('etitle').textContent = `${a}에서 ${b}까지`; $('next3').textContent = '이름 가린 방 보기'; return; }
  const l = [...trio].sort((x, y) => x.over - y.over), low = l[0].over, hit = mine.over - low < 1, flat = l[2].over - low < 1; if (!mine.told) { mine.told = true; if (hit) wins++; }
  $('etitle').textContent = flat ? '세 방이 비슷하게 끼여요' : hit ? '셋 가운데 가장 덜 끼는 방이었어요' : l[2] === mine || l[2].over - mine.over < 1 ? '셋 가운데 가장 많이 끼는 방이었어요' : '셋 가운데 두 번째 방이었어요';
  const stand = x => x.over ? `정원 넘긴 칸에 ${mins(x.over)} 서 있어요.` : '정원을 한 번도 넘지 않아요.';
  $('eline').textContent = (hit ? `${a}에서 ${b}까지 ${stand(mine)}` : `가장 덜 끼는 방은 ${l[0].st}에 있었어요. ${stand(l[0])} ${josa(a, '은', '는')} ${mins(mine.over)}이에요.`) + (games > 1 ? ` 지금까지 ${games}판 가운데 ${wins}번 맞혔어요.` : '');
  const mx = Math.max(l[2].over, 1); $('trank').innerHTML = l.map(x => `<dt${x === mine ? ' class="me"' : ''}>${x.st}<small>${esc(x.ai)}${x === mine ? ', 내가 고른 방' : ''}</small></dt><div class="b"><i style="width:${x.over / mx * 100}%"></i></div><dd>${mins(x.over)}, 월 ${x.room[3]}만</dd>`).join('');
}
/* 닷새 출근 */
let run = false, picks5 = [], first5 = null, before = 0, crossed = false, worstDay = '', base5 = null;
const five = failed ? null : WEEK.five, manwon = n => comma(n) + '만 원', SPAN = ['', '하루', '이틀', '사흘', '나흘', '닷새'];
const sig5 = five && [five.won, five.limit, ...five.days.flatMap(d => [d.to, ...d.trio.map(x => x.st + x.cost)])].join();
{ const v = (store.get() || {}).five; if (five && v && v.sig === sig5 && Array.isArray(v.picks) && v.picks.length < 6 && v.picks.every(k => k === 0 || k === 1 || k === 2)) { picks5 = v.picks; first5 = v.first || null; } }
const save5 = () => { const t = stateOf(five, picks5); if (t.done && !first5) first5 = { total: t.total, last: t.last, why: t.why, p: picks5.join('') }; store.set({ ...store.get(), week: WEEK.week, five: { sig: sig5, picks: picks5, first: first5 } }); };
const quota = (id, v) => { const e = $(id), over = v > five.limit; e.classList.toggle('over', over); e.children[0].style.width = Math.min(100, v / five.limit * 100) + '%'; e.children[1].textContent = `끼여 간 시간 ${mins(v)}`; e.children[2].textContent = `한도 ${five.limit}분`; };
// 남은 월세 예산은 줄고 끼인 시간은 찬다
const gauges = (id, t) => { const [m, c] = $(id).children, over = t.total > five.limit; m.children[1].textContent = manwon(t.left); m.querySelector('u').style.width = t.left / five.won * 100 + '%'; c.className = over ? 'over' : ''; c.children[1].textContent = `${tenth(t.total)} / ${five.limit}분`; c.querySelector('u').style.width = Math.min(100, t.total / five.limit * 100) + '%'; };
const tiles = (id, t, now) => [...$(id).children].forEach((li, i) => { li.dataset.m = t.marks[i] || (i === now ? 'now' : ''); li.children[1].innerHTML = `<i>${five.days[i].to.replace('디지털단지', '디지털<wbr>단지')}</i>`; li.children[2].textContent = i < t.marks.length ? mins(five.days[i].trio[picks5[i]].over) : '\u00a0'; });
function go5() { if (stateOf(five, picks5).done) picks5 = []; base5 = { src, dst }; run = true; openDay(); }
function openDay() {
  const n = picks5.length, d = five.days[n]; dst = ID(d.to); made = null;
  const t = stateOf(five, picks5); $('ctitle').textContent = `${DAYS[n]}요일, ${ro(d.to)} 출근해요`; $('cgauge').hidden = false; gauges('cgauge', t); $('cback').textContent = '그만하기';
  $('csub').textContent = n === 4 ? '마지막 날이에요. 남은 예산을 다 써도 돼요.' : n ? `남은 ${SPAN[5 - n]}은 월세 ${manwon(Math.floor(t.left / (5 - n)))}꼴이에요.` : `월세와 AI가 권한 말을 보고 고르세요. 닷새 평균 ${manwon(Math.floor(t.left / 5))}꼴이에요.`;
  $('cnote').textContent = '실제로 계약된 방이라 지금 구할 수는 없어요. 고른 방의 월세만 예산에서 빠지고 보증금(만 원)은 넣지 않아요.';
  slipsOf(d.trio.map(x => ({ ...x, i: ID(x.st) })));
}
// 막대 색은 요일 칸, 친구에게 보내는 네모와 같다
const rankOf = (l, me) => { const lo = Math.min(...l.map(x => x.over)), hi = Math.max(...l.map(x => x.over)), mx = Math.max(hi, 1); return [...l].sort((x, y) => x.over - y.over).map(x => `<dt${x === me ? ' class="me"' : ''}><span>${x.st}</span> 월 ${x.cost}만<small>${esc(x.ai)}${x === me ? ', 내가 고른 방' : ''}</small></dt><div class="b"><i data-m="${x.over - lo < 1 ? 'low' : hi - x.over < 1 ? 'high' : 'mid'}" style="width:${x.over / mx * 100}%"></i></div><dd>${mins(x.over)}</dd>`).join(''); };
// 하루가 끝난 뒤
function toDay() {
  root.classList.remove('riding'); toastT = 0; $('toast').className = ''; mode = 'day';
  const n = picks5.length - 1, t = stateOf(five, picks5), v = mine.over, m = t.marks[n], flat = Math.max(...trio.map(x => x.over)) - Math.min(...trio.map(x => x.over)) < 1;
  $('dfrom').textContent = `${DAYS[n]}요일, ${mine.st}에서 ${five.days[n].to}까지`;
  $('dtitle').textContent = t.why === 'time' ? `한도 ${five.limit}분을 넘겼어요` : v ? `${mins(v)} 끼여 왔어요` : '한 번도 안 끼었어요';
  $('dline').textContent = flat ? '세 방이 비슷하게 끼여요.' : { low: '셋 가운데 가장 덜 끼는 방이었어요.', mid: '셋 가운데 두 번째 방이었어요.', high: '셋 가운데 가장 많이 끼는 방이었어요.' }[m];
  $('drank').innerHTML = rankOf(trio, mine); $('dsum').hidden = !t.done; $('dsum').textContent = t.why === 'time' ? `${DAYS[n]}요일에 출근이 끝났어요` : t.why ? `남은 예산으로는 ${DAYS[n + 1]}요일 방을 못 구해요` : '금요일까지 다 왔어요';
  gauges('dgauge', t); tiles('dtiles', t, t.done ? -1 : n + 1); $('dnext').textContent = t.done ? '결과 보기' : `${DAYS[n + 1]}요일 방 고르기`; only('day'); scrollTo({ top: 0, behavior: 'instant' });
}
// 끝나면 가장 많이 끼인 날의 말을 고친다
$('dnext').onclick = () => {
  if (!stateOf(five, picks5).done) return openDay();
  const l = picks5.map((k, i) => ({ ...five.days[i].trio[k], day: i })), w = l.reduce((x, y) => y.over >= x.over ? y : x); worstDay = DAYS[w.day]; src = ID(w.st); dst = ID(five.days[w.day].to); route = makeRoute(src, dst); slot = 1; mine = w; room1 = w.room; word = { ai: w.ai, week: WEEK.week, text: w.said }; toFix();
};
const ended = t => t.why === 'time' ? `${DAYS[t.last]}요일에 ${five.limit}분을 넘겼어요` : t.why ? `${DAYS[t.last + 1]}요일 월세가 모자랐어요` : '금요일까지 출근했어요';
const spent = t => `월세로 ${manwon(five.won - t.left)}을 쓰고 ${mins(t.total)} 끼였어요.`;
const again = () => first5 && first5.p !== picks5.join('');
const resultText = () => { const t = stateOf(five, picks5); return `자취방 계약 전에 출근부터, ${day2(WEEK.week)} 문제${again() ? ' (다시 도전)' : ''}\n${squares(t.marks)}\n${ended(t)}. ${spent(t)}`; };
function endWeek() {
  const t = stateOf(five, picks5), ways = waysOf(five), rank = ways.filter(n => n < t.total).length + 1;
  $('etitle').textContent = ended(t);
  $('eline').textContent = `${SPAN[picks5.length]} 동안 ${spent(t)} ` + (t.why ? `금요일까지 가는 길은 ${ways.length}가지가 있어요.` : `금요일까지 가는 ${ways.length}가지 길 가운데 ${rank === 1 ? '가장' : `${rank}번째로`} 덜 끼였어요.`) + (again() ? ` 이번 주 첫 도전은 ${first5.why ? `${DAYS[first5.last]}요일까지였어요.` : `${mins(first5.total)}이었어요.`}` : '');
  tiles('etiles', t, -1); gauges('egauge', t); cardOf(); $('trio').hidden = true; $('more3').hidden = false; $('next3').textContent = '다시 도전하기'; $('more3').classList.add('quiet'); $('wsend').hidden = !!made; $('wtold').textContent = '';
  $('wlist').innerHTML = picks5.map((k, i) => { const d = five.days[i], x = d.trio[k], low = [...d.trio].sort((p, q) => p.over - q.over)[0]; return `<dt>${DAYS[i]}</dt><dd><b>${x.st}에서 ${d.to}까지 ${mins(x.over)}</b>월세 ${manwon(x.cost)}, ${esc(josa(x.ai, '이', '가'))} 권한 방${t.marks[i] === 'low' ? '. 가장 덜 끼는 방이었어요' : `. 가장 덜 끼는 방은 ${low.st}\u00a0${mins(low.over)},\u00a0월세 ${manwon(low.cost)}`}</dd>`; }).join('');
  $('wsrc').innerHTML = `AI의 말은 <a href="${Q_URL + WEEK.question.slug}">GenRank.com</a>에서 ${day2(WEEK.week)}에 잰 답이에요. 이번 주에는 누구에게나 같은 문제가 나오고, 새 답을 받으면 문제도 바뀌어요. 친구에게 보내는 네모는 초록이 가장 덜 끼는 방, 노랑이 두 번째, 검정이 가장 많이 끼는 방이에요.`;
  only('end'); scrollTo({ top: 0, behavior: 'instant' });
}
$('wsend').onclick = async () => {
  const url = new URL(BASE, location.href).href, text = resultText();
  if (navigator.share) { try { await navigator.share({ text: text + '\n' + url }); } catch { /* 보내기를 그만둠 */ } return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); $('wtold').textContent = '결과와 주소를 복사했어요. 대화 창에 붙여 넣으세요.'; } catch { $('wtold').textContent = '이 주소를 보내세요: ' + url; }
};
$('mywork').onclick = () => { home0(); setKind('blind'); plan(); }; $('whome').onclick = () => home0();
// 달리는 동안 이번 길에서 지금까지 끼인 시간
const soFar = () => s.legs.reduce((n, l, i) => n + (l.load > 100 && (i < s.i || s.done) ? l.min : l.load > 100 && i === s.i && s.phase === 'ride' ? l.min * clamp(s.t / phaseLen(s), 0, 1) : 0), 0);
const cardFile = () => new Promise(ok => $('card').toBlob(b => ok(new File([b], `고친말_${nm(src)}_${nm(dst)}.png`, { type: 'image/png' })), 'image/png'));
$('cshare').onclick = async () => {
  const f = await cardFile(), url = new URL(run ? BASE : linkOf(), location.href).href, text = run ? resultText() : made.ok ? `${word.ai}의 말이 맞는지 ${nm(src)}에서 ${nm(dst)}까지 게임으로 타 봤어요.` : `${josa(word.ai, '이', '가')} ${nm(src)}을 권하며 한 말을, 게임으로 타 보고 고쳤어요.`.replace(nm(src) + '을', josa(nm(src), '을', '를'));
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: text + '\n' + url }); } catch { /* 보내기를 그만둠 */ } return; }
  saveFile(f); try { await navigator.clipboard.writeText(text + '\n' + url); $('ctold').textContent = '그림을 저장하고 글과 주소를 복사했어요. 대화 창에 함께 붙여 넣으세요.'; } catch { $('ctold').textContent = '그림을 저장했어요. 주소는 ' + url; }
};
const saveFile = f => { const u = URL.createObjectURL(f), x = document.createElement('a'); x.href = u; x.download = f.name; x.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
$('csave').onclick = async () => { saveFile(await cardFile()); $('ctold').textContent = '그림을 저장했어요.'; };
$('next3').onclick = () => { if (run) { picks5 = []; save5(); openDay(); } else choose(); }; $('hold').onclick = () => start(slot);
// 직접 버텨 보기
function start(sl) {
  run = false; setWay('hold'); made = null; slot = sl; root.classList.add('riding'); cv.style.transform = ''; scrollTo({ top: 0, behavior: 'instant' }); touch.clear(); keys.clear(); only(''); layout(); fresh(sl); $('skip').hidden = false; mode = 'ready'; document.activeElement && document.activeElement.blur();
  $('armtxt').textContent = '팔 힘'; toast($('one').checked ? '꾹 누르면 문이 열려요' : '양쪽을 꾹 누르면 문이 열려요', true, 99);
}
function finish() {
  mode = 'end'; root.classList.remove('riding'); toastT = 0; $('toast').className = '';
  const a = nm(src), b = nm(dst), c = tally(route, slot), cap = c.top[0] === '9' ? 154 : RULE.seats, n = people(c.peak, cap), out = s.done === 'missed' && passed(route, s.i);
  const watched = way === 'look'; $('wkend').hidden = $('wkmore').hidden = !run; $('oneway').hidden = run; if (run) return endWeek();
  $('myrooms').hidden = $('onebox').hidden = watched; $('mycard').hidden = $('trio').hidden = $('more3').hidden = !watched; $('pack').hidden = watched && !!word; $('send').hidden = watched && !!made;
  $('etitle').textContent = out ? (out.next ? `${yk(out.at)}에서 못 ${out.last ? '내리고' : '갈아타고'} ${yk(out.next)}까지 갔어요` : `${yk(out.at)}에서 맨 나중에 내렸어요`) : s.done ? `${yk(b)}에 내렸어요` : `${a}에서 ${b}까지`;
  $('eline').textContent = `${CLOCK[slot]}에 ${yk(a)}에서 타면, 열차 ${mins(c.ride)} ` + (c.over ? `${mins(c.ride) === mins(c.over) ? '내내' : `가운데 ${mins(c.over)}을`} 정원 넘긴 칸에 서서 가요.` : '동안 정원을 한 번도 넘지 않아요.');
  packOf($('pack'), n, cap); if (watched) endLook();
  $('epack').textContent = `이 길에서 가장 붐빈 곳은 ${lineName(c.top[7])} ${c.top[1]}에서 ${c.top[2]} 사이예요. ` + (n > cap ? watched && word ? `정원 ${cap}명인 칸에 ${n}명이 타요.` : `초록 막대가 정원 ${cap}명이고, 검은 부분이 넘친 ${n - cap}명이에요.` : n === cap ? '정원만큼 탔어요.' : `정원 ${cap}명보다 ${cap - n}명 적어요.`);
  const area = NET.st[src][1], line = r => `<b>월 ${comma(r[3])}만 원</b> 보증금 ${comma(r[2])}만<span>${[r[0] + ' ' + NET.kind[r[5]] + floorOf(r), size(r).replace('(', '\u2060('), r[7] ? r[7] + '년\u00a0지음' : '', day(r[1])].filter(Boolean).join(', ')}</span>`;
  const lost = s.done === 'missed' ? s.liked[s.liked.length - 1] : undefined, picks = s.done ? s.liked.filter(k => k !== lost) : [0, 1, 2, 3, 4, 5], seen = seenOf(s);
  $('rtitle').textContent = picks.length ? '어느 방을 계약할까요?' : s.liked.length ? '찜한 방을 놓쳤어요' : seen ? `찜하지 않고 본 방 ${seen}곳` : '방을 한 곳도 못 봤어요';
  if (!watched) $('rooms').innerHTML = picks.map(k => `<button type="button" class="room" data-k="${k}" aria-pressed="false">${line(s.rooms[k])}</button>`).join('')
    + (lost !== undefined ? `<div class="room lost">${line(s.rooms[lost])}<span>늦게 내린 사이 다른 사람이 먼저 계약했어요.</span></div>` : '')
    + (!s.liked.length && s.done ? s.rooms.slice(0, seen).map(r => `<div class="room">${line(r)}</div>`).join('') : '');
  $('deal').hidden = true;
  $('rnote').textContent = (!picks.length ? '틈이 넓을 때 한 손을 떼고 하트를 꾹 누르면 찜할 수 있어요. ' : '') + `${area}에서 이미 계약된 방이라 지금 구할 수는 없어요. 보증금 3천만 원, 33㎡ 이하의 새 월세 계약 가운데 최근 것에서 골랐고, 탈 때마다 바뀌어요.`;
  $('times').innerHTML = CLOCK.map((t, i) => { const o = tally(route, i).over; return `<button type="button" data-t="${i}" aria-pressed="${i === slot}">${t}<small>${o ? mins(o) + ' 넘침' : '안 넘침'}</small></button>`; }).join('');
  saidOf(a); aiPart(b); next(a, b);
  // 네 주 동안 자주 나온 동네에, 이번 주 답마다 가장 덜 끼는 동네를 더한다
  const free = byAI(WEEK.ais, b, slot, tripOf).filter(r => r.best).map(r => ID(r.best.st)), many = i => (WEEK.by[nm(i)] || { n: 0 }).n;
  const rows = [...new Set([src, ...TOP.keys(), ...free])].filter(i => i !== dst).map(i => ({ i, ...(i === src ? tally(route, slot) : tripOf(nm(i), b, slot)) })).sort((x, y) => x.over - y.over || x.peak - y.peak || x.ride - y.ride), mx = Math.max(...rows.map(x => x.over), 1);
  rowsNow = rows; $('knote').hidden = failed; $('ktitle').textContent = failed ? '' : `AI가 꼽은 동네에서 ${b}까지`;
  $('rank').innerHTML = failed ? '' : rows.map(x => `<dt${x.i === src ? ' class="me"' : ''}>${nm(x.i)}<small>${many(x.i) ? `답 ${many(x.i)}편` : '내가 고른 역'}</small></dt><div class="b"><i style="width:${x.over / mx * 100}%"></i></div><dd>${mins(x.over)}, 월 ${NET.st[x.i][3][1]}만</dd>`).join('');
  only('end'); scrollTo({ top: 0, behavior: 'instant' });
}
// AI가 이 동네를 권하며 한 말
function saidOf(a) {
  const b = WEEK.by[a], q = b && b.said[0], L = linesAt(src); $('said').hidden = failed; if (failed) return;
  $('said').innerHTML = (way === 'look' && word ? '' : q ? `<h3>AI는 ${josa(a, '을', '를')} 이렇게 권했어요</h3><blockquote>${esc(q.text)}</blockquote><p class="small">${esc(q.ai)}, ${day2(q.week)} 측정, <a href="${E_URL(b.slug)}">GenRank.com에서 ${a} 보기</a></p>` : `<h3>AI 답 속의 ${a}</h3>`)
    + `<p>${crowdLine(a, b ? b.n : 0, b ? b.crowd : 0, L, WEEK.weeks)}</p>` + (way === 'look' && word && b ? `<p class="small">AI의 말은 ${day2(word.week)}에 잰 답에서 한 문장을 옮겼어요. <a href="${E_URL(b.slug)}">GenRank.com에서 ${a} 보기</a></p>` : '');
}
// 이번 주 AI 답 여섯을 내 회사까지의 열차로 견준다
function aiPart(b) {
  const rows = byAI(WEEK.ais, b, slot, tripOf), go = (p, ai) => `<button type="button" data-ai="${esc(ai)}" data-st="${p.st}"${p.st === nm(src) ? ' class="me"' : ''}>${p.st}</button><b${p.over < 1 ? ' class="free"' : ''}>${mins(p.over)}</b>`;
  $('atitle').textContent = failed ? '이번 주 AI 답을 못 불러왔어요' : '누구의 추천을 따라가면 덜 끼일까요?';
  $('aitable').innerHTML = failed ? `<p>역을 직접 골라 타는 데는 문제가 없어요. AI 답까지 견주려면 다시 불러와 주세요.</p><button type="button" class="line" data-reload>다시 불러오기</button>` : `<p>${verdict(rows, b)}</p><table class="aitab"><thead><tr><th scope="col">AI</th><th scope="col">맨 먼저 꼽은 동네</th><th scope="col">같은 답에서 가장 덜 끼는 동네</th></tr></thead><tbody>`
    + rows.map(r => `<tr><th scope="row">${esc(r.ai)}</th>` + (r.first ? `<td>${go(r.first, r.ai)}</td><td>${r.best.i ? go(r.best, r.ai) : '맨 먼저 꼽은 동네'}</td>` : `<td colspan="2">${r.n ? '회사 동네만 꼽았어요' : '이번 주에는 동네를 꼽지 않았어요'}</td>`) + '</tr>').join('')
    + `</tbody></table><p class="small">시간은 정원을 넘긴 칸에 서 있는 시간이에요. 동네 이름을 누르면 그 열차를 타요. 출처: <a href="${Q_URL + WEEK.question.slug}">GenRank.com</a>, ${day2(WEEK.week)} 측정</p>`;
}
$('aitable').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('reload' in b.dataset) return location.reload(); src = ID(b.dataset.st); route = makeRoute(src, dst); ownRide(b.dataset.ai); };
// 결과 뒤에 할 일
const linkOf = () => { const a = nm(src), b = nm(dst), own = WEEK.page.includes(a) && WEEK.offices.includes(b), t = slot === 1 ? '' : 't=' + slot; return own ? `${BASE}from/${WEEK.slug[a]}/${WEEK.slug[b]}/${t && '?' + t}` : `${BASE}?from=${encodeURIComponent(a)}&to=${encodeURIComponent(b)}${t && '&' + t}`; };
function workday() { const d = new Date(Date.now() + 9 * 36e5); do d.setUTCDate(d.getUTCDate() + 1); while (d.getUTCDay() % 6 === 0); return d; }
function next(a, b) {
  const d = workday(), own = WEEK.page.includes(a) && WEEK.offices.includes(b);
  $('ics').textContent = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${CLOCK[slot]}, ${yk(a)}에서 직접 타 보기로 달력에 넣기`; $('told').textContent = '';
  $('page').hidden = !own; $('page').href = linkOf(); $('page').textContent = `${a}에서 ${b}까지 구간마다 몇 명인지 보기`;
}
$('ics').onclick = () => {
  const a = nm(src), b = nm(dst), d = workday().toISOString().slice(0, 10).replace(/-/g, ''), p = n => String(n).padStart(2, '0'), [h, m] = CLOCK[slot].split(':').map(Number), e = h * 60 + m + Math.ceil(route.total / 60), at = (x, y) => `TZID=Asia/Seoul:${d}T${p(x)}${p(y)}00`, c = tally(route, slot);
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//commute-train//KO', 'BEGIN:VEVENT', `UID:${d}-${src}-${dst}-${slot}@commute-train`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;${at(h, m)}`, `DTEND;${at(Math.floor(e / 60), e % 60)}`, `SUMMARY:${a}에서 ${b}까지 직접 타 보기`, `LOCATION:${yk(a)}`, `DESCRIPTION:평균으로는 ${c.top[1]}과 ${c.top[2]} 사이가 가장 붐벼요. 방을 보러 가기 전에 한 번 타 보세요.`.replace(/과 /, batchim(c.top[1]) ? '과 ' : '와 '), 'END:VEVENT', 'END:VCALENDAR'];
  const u = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })), x = document.createElement('a'); x.href = u; x.download = `출근열차_${a}_${b}.ics`; x.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  $('told').textContent = '달력 파일을 받았어요. 열면 일정이 들어가요. 쉬는 날이면 날짜를 옮겨 주세요.';
};
$('send').onclick = async () => {
  const c = tally(route, slot), url = new URL(linkOf(), location.href).href, text = `${nm(src)}에서 ${nm(dst)}까지 ${CLOCK[slot]} 열차, ${c.top[1]}에서 ${c.top[2]} 사이에는 한 칸에 ${people(c.peak, seatsOf(c.top[0]))}명이 타요. 끝까지 버틸 수 있나요?`;
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* 보내기를 그만둠 */ } return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); $('told').textContent = '글과 주소를 복사했어요. 대화 창에 붙여 넣으세요.'; } catch { $('told').textContent = '이 주소를 보내세요: ' + url; }
};
// 고른 방을, 회사까지 덜 붐비는 AI 추천 동네(내가 가장 덜 붐비면 더 붐비는 동네)의 비슷한 크기 방과 견준다
let rowsNow = [];
function deal(r) {
  const b = band(r), me = rowsNow.find(x => x.i === src), others = rowsNow.filter(x => x.i !== src), low = others[0], here = Math.round(level(r) - NET.st[src][3][b]);
  const more = low && me.over - low.over >= 1, T = more ? low : [...TOP.keys()].map(i => others.find(x => x.i === i)).find(x => x && x.over - me.over >= 1);
  const own = here ? `${nm(src)} 쪽의 비슷한 크기 방보다 월 ${Math.abs(here)}만 원 ${here < 0 ? '싸요' : '비싸요'}.` : `${nm(src)} 쪽의 비슷한 크기 방과 값이 같아요.`;
  let a, c, say;
  if (T) {
    const save = Math.round((NET.st[T.i][3][b] - level(r)) * 12), h = Math.round(Math.abs(me.over - T.over) * YEAR / 60), t = nm(T.i), each = won(Math.abs(save) / h);
    a = [save < 0 ? '한 해 더 내는 월세' : '한 해 아끼는 월세', comma(Math.abs(save)) + '만 원']; c = [more ? '한 해 더 끼여 가는 시간' : '한 해 덜 끼여 가는 시간', h + '시간'];
    say = `${t}의 비슷한 크기 방과 견줬어요. ` + (more ? (save > 0 ? `한 시간 버틸 때마다 ${each}을 아끼는 셈이에요.` : save ? '그쪽이 더 싸고 덜 붐벼요. 다른 방도 눌러 보세요.' : '값은 같은데 그쪽이 덜 붐벼요.') : save < 0 ? `덜 붐비는 한 시간을 ${each}에 사는 셈이에요.` : save ? '값도 싸고 덜 붐비는 방을 골랐어요.' : '값은 같은데 덜 붐비는 방을 골랐어요.');
  } else { a = ['한 해 월세', comma(r[3] * 12) + '만 원']; c = ['한 해 끼여 가는 시간', Math.round(me.over * YEAR / 60) + '시간']; say = 'AI가 꼽은 다른 동네와 붐비는 시간이 비슷해서, 월세만 보고 골라도 돼요.'; }
  $('deal').innerHTML = `<dl><dt>${a[0]}</dt><dd>${a[1]}</dd><dt>${c[0]}</dt><dd>${c[1]}</dd></dl><p>${say}</p><p>${own}</p>`; $('deal').hidden = false;
  $('deal').scrollIntoView({ block: 'nearest', behavior: calmMotion ? 'auto' : 'smooth' });
}
$('rooms').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('rooms').querySelectorAll('button')) x.setAttribute('aria-pressed', x === b); deal(s.rooms[+b.dataset.k]); };
const kindOf = () => failed || own ? 'own' : inWeek && five ? 'week' : 'blind';
function home0() { if (run) { run = false; ({ src, dst } = base5); } mode = 'title'; setWay('look'); only('start'); layout(); plan(); }
/* 역 고르기 */
function plan() {
  for (const [id, i, t] of [['ph', src, '집에서 가까운 역'], ['pw', dst, '회사에서 가까운 역']]) { $(id).innerHTML = `<small>${t}</small>${nm(i)}`; $(id).className = nm(i).length > 6 ? 'sm' : ''; }
  const same = src === dst, kind = kindOf(); $('alt').disabled = false; const blind = kind !== 'own', wk = kind === 'week'; $('wkbox').hidden = !wk; $('ends').hidden = wk; $('back5').hidden = wk || !five;
  if (wk) { const t = stateOf(five, picks5); tiles('wtiles', t, t.done ? -1 : picks5.length); gauges('wgauge', t); }
  $('ph').hidden = $('via').hidden = blind; $('ends').className = 'pick' + (blind ? ' one' : '');
  $('ride').disabled = same && !blind; $('ride').textContent = wk ? stateOf(five, picks5).done ? '월요일부터 다시 하기' : `${DAYS[picks5.length]}요일 출근하기` : blind ? '방 세 곳 보기' : `${nm(src)}에서 아침 ${CLOCK[slot]} 열차 타기`; $('alt').hidden = failed; $('alt').textContent = wk ? '내 회사로 해 보기' : blind ? '살고 싶은 동네를 직접 고르기' : '이름을 가린 방에서 고르기';
  if (same && blind) { src = WORK.concat([...TOP.keys()]).find(i => i !== dst); }
  else if (same) { $('via').textContent = '집과 회사 역이 같아요. 다른 역을 골라 주세요.'; return; }
  route = makeRoute(src, dst); const c = tally(route, slot), ks = route.seg.map(x => x[7]).filter((k, i, l) => k !== l[i - 1]);
  $('via').innerHTML = ks.map(k => badge(k[0]) + (k === '9급' ? '급행' : '')).join('') + `<span>열차 ${Math.round(c.ride)}분, 가장 붐빌 때 한 칸에 ${people(c.peak, c.top[0] === '9' ? 154 : RULE.seats)}명</span>`;
  if (W) busy(); lift0();
}
// 첫 화면에서는 아래 판에 가리지 않게 그림을 올려, 노란 패딩을 입은 내가 보이게 한다
function lift0() { const a = $('stage').getBoundingClientRect(), b = $('start').getBoundingClientRect(); cv.style.transform = mode === 'title' && b.height ? `translateY(${-Math.max(0, Math.round((a.bottom - b.top) / 2))}px)` : ''; }
let who = 'home', tab = '';
function list() {
  const q = $('q').value.replace(/\s|역$/g, ''), row = (i, L, note) => `<button type="button" data-i="${i}">${stName(i, L)}${note ? `<small>${note}</small>` : ''}</button>`, ln = i => linesAt(i).join(', ') + '호선';
  $('tabs').innerHTML = `<button type="button" data-t="" aria-pressed="${!q && !tab}">${who === 'home' && TOP.size ? 'AI 추천' : '빠른 선택'}</button>` + Object.keys(NET.order).map(L => `<button type="button" data-t="${L}" aria-label="${L}호선" aria-pressed="${!q && tab === L}">${badge(L)}</button>`).join('');
  let h;
  if (q) { const all = [...new Set(Object.values(NET.order).flat())], at = i => Math.min(...[nm(i), stName(i, '4')].map(n => (n.indexOf(q) + 99) % 99)); h = all.filter(i => nm(i).includes(q) || stName(i, '4').includes(q)).sort((a, b) => at(a) - at(b) || nm(a).length - nm(b).length).map(i => row(i, nm(i).includes(q) ? '' : '4', ln(i))).join('') || `<p>「${q.replace(/[<&]/g, '')}」 역이 없어요. 서울 안의 1~9호선 역만 고를 수 있어요.</p>`; }
  else if (tab) h = NET.order[tab].map(i => { const o = linesAt(i).filter(x => x !== tab); return row(i, tab, o.length ? o.join(', ') + '호선 갈아타기' : ''); }).join('');
  else h = who === 'home' ? [...TOP].map(([i, k]) => row(i, '', `네 주 답 ${k}편`)).join('') || '<p>역 이름을 넣거나 위에서 호선을 골라 주세요.</p>' : WORK.map(i => row(i, '', ln(i))).join('');
  $('list').innerHTML = h; $('list').scrollTop = 0;
}
function openFind(w) { who = w; tab = ''; $('q').value = ''; $('ftitle').textContent = w === 'home' ? '집에서 가까운 역' : '회사에서 가까운 역'; only('find'); list(); if (matchMedia('(pointer:fine)').matches) $('q').focus(); }
function closeFind() { only('start'); const b = $(who === 'home' ? 'ph' : 'pw'); (b.hidden ? $('alt') : b).focus({ preventScroll: true }); }
$('ph').onclick = () => openFind('home'); $('pw').onclick = () => openFind('work'); $('fclose').onclick = closeFind; $('q').oninput = list;
$('find').addEventListener('keydown', e => { if (e.key === 'Escape') closeFind(); if (e.key === 'Enter' && e.target === $('q')) { const b = $('q').value && $('list').querySelector('button'); if (b) b.click(); } });
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; $('q').value = ''; const x = $('tabs').scrollLeft; list(); $('tabs').scrollLeft = x; } };
$('list').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (who === 'home') { src = +b.dataset.i; setKind('own'); } else { dst = +b.dataset.i; used.clear(); } closeFind(); plan(); };
$('ride').onclick = () => ({ week: go5, own: ownRide, blind: choose })[kindOf()]();
// 고르는 방식이 바뀌면 첫 화면의 설명도 맞춘다
const LEAD = { week: five && `AI가 권한 말을 보고 닷새 동안 방을 고르세요. 월세 합은 ${manwon(five.won)}, 끼이는 시간은 ${five.limit}분까지예요.`, blind: 'AI가 동네를 권하며 한 말만 보고 방을 고르세요. 고르면 아침 8시 열차가 와요.', own: '고른 동네에서 회사까지 아침 8시 열차를 타 보세요.' };
function setKind(k) { if (kindOf() !== k) $('lead').textContent = LEAD[k]; own = k === 'own'; inWeek = k === 'week'; }
$('alt').onclick = () => { const k = kindOf(); if (k === 'blind') return openFind('home'); setKind('blind'); plan(); };
$('back5').onclick = () => { setKind('week'); plan(); };
$('times').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (way === 'hold') start(+b.dataset.t); else { made = null; slot = +b.dataset.t; trio = mine = null; look(slot); } };
$('again').onclick = () => way === 'hold' ? start(slot) : look(slot); $('other').onclick = home0; $('skip').onclick = () => { if (mode === 'ride' || mode === 'ready') way === 'look' ? arrive() : finish(); };
// 첫 화면 뒤에서 혼자 타고 가는 사람
const demo = () => s.phase === 'door' || (s.gap < .6 && s.arm > .4) ? 1 : 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!W || !s || mode === 'pick' || mode === 'open' || mode === 'day' || mode === 'fix' || mode === 'end') return; clock += dt;
  let p = press();
  if (mode === 'ready' && p) { mode = 'ride'; toast(tally(route, slot).peak < RULE.calm ? '한산해요. 방을 둘러보세요' : '사람들이 타요. 버티세요', true, 1.2); }
  const live = mode === 'ride' || mode === 'title';
  if (mode === 'title') p = demo();
  if (live) {
    const i = s.i, ph = s.phase; acc += dt;
    while (acc >= 1 / 120) { acc -= 1 / 120; if (s.look) glide(s, 1 / 120); else step(s, p, 1 / 120, like); if (s.done) break; }
    if (s.i !== i || s.phase !== ph) { sign(); if (s.look && s.i === peakAt && s.phase === 'ride') toast(`여기가 가장 붐벼요. ${load()}명`, load() <= s.legs[s.i].cap, 1.3); if (s.phase === 'swap') { toast(`${s.legs[s.i].key.length > 1 && s.legs[s.i].line === '2' ? '2호선 지선' : lineName(s.legs[s.i].key)}으로 갈아타요`, true, 1.4); crowd = []; leaving = []; cnt = already(.6); } else if (s.phase === 'door' && ph === 'ride') swapSome(); }
    if (s.got) { s.got = 0; if (mode === 'ride') toast(`찜했어요. ${s.liked.length < RULE.likes ? `${RULE.likes - s.liked.length}곳 더 할 수 있어요` : '세 곳을 다 골랐어요'}`, true, 1); }
    if (s.event) { s.event = 0; if (mode === 'ride') toast(s.shoved < 3 ? '떠밀렸어요. 문에서 한 걸음 멀어졌어요' : '문에서 너무 멀어졌어요'); me.tx -= W * .07; }
    if (s.phase !== 'swap') { boardT += dt; const n = load(), every = s.look ? .006 : s.phase === 'door' ? Math.max(.012, .5 / Math.max(1, Math.abs(wantOf(n) - crowd.length))) : .03; cnt += (n - cnt) * Math.min(1, dt * 7); while (boardT > every) { boardT -= every; if (!board(n)) { boardT = 0; break; } } }
    if (run && mode === 'ride') { const v = Math.round((before + soFar()) * 10) / 10; quota('tquota', v); if (v > five.limit && !crossed) { crossed = true; toast(`한도 ${five.limit}분을 넘겼어요`, false, 1.4); } }
    if (s.done) { if (mode === 'title') busy(); else { mode = 'out'; setTimeout(s.look ? arrive : finish, s.done === 'missed' ? 900 : 700); if (s.done === 'arrived') toast(`${yk(nm(dst))}이에요. 내려요`, true, 2); } }
  }
  me.x += (me.tx - me.x) * Math.min(1, dt * 6);
  const moving = live && s.phase === 'ride', sway = calmMotion || !moving ? 0 : Math.sin(clock * 3.1) * .22;
  crowdStep(s.gap, dt, sway, s.phase !== 'door'); draw(s, dt, s.holding > 0 && live);
  const l = s.legs[s.i]; $('count').textContent = Math.round(cnt) + '명';
  $('dot').style.left = (s.phase === 'ride' ? clamp(s.t / phaseLen(s), 0, 1) * 100 : 0) + '%';
  $('fill').style.transform = `scaleX(${s.arm})`; $('arm').classList.toggle('out', s.spent); $('armtxt').textContent = s.spent ? '손을 떼세요' : '팔 힘';
  [...$('lives').children].forEach((x, i) => x.classList.toggle('off', i >= 3 - s.shoved));
  $('pads').classList.toggle('lift', mode === 'ride' && s.spent && p > 0);
  $('pads').classList.toggle('now', mode === 'ready' || (mode === 'ride' && !s.spent && (s.phase === 'door' || (s.phase === 'ride' && phaseLen(s) - s.t < .35))));
  const full = s.liked.length >= RULE.likes, has = s.liked.includes(roomAt(s)), b = $('like');
  b.style.setProperty('--p', has || full ? 1 : s.like); b.classList.toggle('done', full || has);
  b.classList.toggle('now', mode === 'ride' && !full && !has && s.phase === 'ride' && s.gap > .62 && s.arm > .3);
  const t = has ? '찜함' : `찜 ${s.liked.length}/${RULE.likes}`; if ($('liked').textContent !== t) $('liked').textContent = t;
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
}
new ResizeObserver(() => { layout(); if (!s) plan(); lift0(); me.y = H / 2; if (s) me.tx = me.x = W / 2 + 14 - s.shoved * W * .07; }).observe($('stage'));
if (WEEK.week && Date.now() - Date.parse(WEEK.week) > 11 * 864e5) $('old').textContent = '. 새 답을 아직 받지 못해 지난 답을 보여 줘요';
$('meter').classList.remove('wait');
if (failed) $('src').textContent = '이번 주 AI 답을 못 불러왔어요. 역은 직접 골라 탈 수 있어요.';
if (inWeek && !five && !failed) $('lead').textContent = LEAD.blind;
else if (old && old.week && WEEK.week && old.week < WEEK.week && inWeek && five) $('lead').textContent = `AI 답이 새로 나와 문제도 바뀌었어요. 월세 합은 ${manwon(five.won)}, 끼이는 시간은 ${five.limit}분까지예요.`;
requestAnimationFrame(frame);
if (ask.has('debug')) window.__ride = { get s() { return s; }, get mode() { return mode; }, get route() { return route; }, get trio() { return trio; }, get five() { return five; }, get picks() { return picks5; }, finish };
}
})();
