(() => {
const $ = id => document.getElementById(id), root = document.documentElement, BASE = root.dataset.base, VER = root.dataset.v, calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get() { try { return JSON.parse(localStorage.getItem('commute')); } catch { return null; } }, set(v) { try { localStorage.setItem('commute', JSON.stringify(v)); } catch { /* 저장할 수 없는 브라우저 */ } } };
/*WORDS*/
/* 자료 불러오기. 길 자료가 없으면 탈 수 없고, AI 답만 없으면 역을 직접 골라 탈 수 있다 */
async function load1(name) {
  const r = await fetch(`${BASE}data/${name}.json?v=${VER}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
  if (!r.ok) throw new Error(name + ' ' + r.status);
  return r.json();
}
const been = store.get() || {}, greet = new URLSearchParams(location.search);
if (!greet.has('hello') && (been.hi || been.to || been.week || (been.visits || []).length || ['from', 'to', 'vs', 't'].some(k => greet.has(k)))) $('start').removeAttribute('data-hi');
function begin() {
  $('fail').hidden = true; $('ride').hidden = false; $('ride').textContent = '지하철 불러오는 중';
  const slow = setTimeout(() => { $('ride').textContent = '연결이 느려요. 잠시만 기다려 주세요'; }, 4000);
  Promise.allSettled([load1('net'), load1('week')]).then(([n, w]) => {
    clearTimeout(slow);
    if (n.status === 'rejected' || !n.value.st) {
      $('ride').hidden = true;
      $('start').removeAttribute('data-hi');
      $('fail').hidden = false;
      $('fail').firstElementChild.textContent = navigator.onLine === false ? '인터넷 연결이 끊겼어요. 연결을 확인하고 다시 시도해 주세요.' : '열차 정보를 불러오지 못했어요. 구간별 인원은 아래에서 볼 수 있어요.';
      return;
    }
    play(n.value, w.status === 'fulfilled' && w.value.ais ? w.value : null);
  });
}
$('fail').querySelector('button').onclick = begin; begin();

function play(NET, WEEK) {
/*NETJS*/
/*CORE*/
const ID = n => NET.st.findIndex(x => x[0] === n && x.length > 1), nm = i => NET.st[i][0];
let failed = !WEEK;
if (failed) WEEK = { ais: [], top: [], by: {}, offices: ['강남', '여의도', '광화문', '구로디지털단지', '잠실'], slug: {}, page: [], fresh: [], total: 0, weeks: 4 };
// 최근 네 주 답에 두 번 넘게 나온 동네와 그 수
const TOP = new Map(WEEK.top.filter(t => t.n > 1).slice(0, 14).map(t => [ID(t.st), t.n]).filter(([i]) => i >= 0)), WORK = WEEK.offices.map(ID).filter(i => i >= 0);
const genA = (st, t) => `<a href="${E_URL((WEEK.by[st] || {}).slug || st)}" target="_blank" rel="noopener">${t || `GenRank.com에서 ${st} 보기`}</a>`, genList = l => `GenRank.com ${day2(WEEK.week)} 측정: ` + l.map(st => genA(st, st)).join(', ');
const badge = L => `<span class="ln" data-line="${L}">${L}</span>`, esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const rides = new Map(), tripOf = (st, to, sl) => {
  const k = st + '>' + to;
  if (!rides.has(k)) rides.set(k, makeRoute(ID(st), ID(to)));
  return tally(rides.get(k), sl);
};
/* 방: [동, 계약한 날, 보증금, 월세, 넓이, 갈래, 층, 지은 해] */
const THIS = String(new Date().getFullYear()).slice(2), day = d => (d.startsWith(THIS) ? '' : `20${d.slice(0, 2)}년 `) + `${+d.slice(2, 4)}월 ${+d.slice(4)}일 계약`.replace(/ /g, '\u00a0');
const floorOf = c => c[6] > 0 ? ` ${c[6]}층` : c[6] < 0 ? ` 지하 ${-c[6]}층` : '';
const size = c => `${Math.round(c[4])}⁠㎡(${(c[4] / 3.3058).toFixed(1)}평)`;
// 열차 속 휴대폰은 폭이 좁다. 해가 바뀌어 연도까지 적어도 잘리지 않게 점으로 줄인다
const dot = d => d.startsWith(THIS) ? day(d) : `20${d.slice(0, 2)}.${+d.slice(2, 4)}.${+d.slice(4)} 계약`;
const card = c => [`보증금 ${comma(c[2])}만`, c[0], NET.kind[c[5]] + floorOf(c), size(c), c[7] ? `${c[7]}년 지음` : '', dot(c[1])].filter(Boolean);
const seenOf = s => s.read ? roomAt(s) + 1 : 0;
// 보증금 1,000만 원에 맞춘 월세. 같은 건물 계약끼리 견주면 보증금 1,000만 원이 월 5만 원과 맞바뀐다(가운데값)
const level = r => r[3] + 5 * (r[2] - 1000) / 1000, band = r => r[4] < 16 ? 0 : r[4] < 24 ? 1 : 2;
const won = m => {
  const t = Math.max(1, Math.round(m * 10));
  return (t >= 10 ? Math.floor(t / 10) + '만' + (t % 10 ? ' ' : '') : '') + (t % 10 ? t % 10 + '천' : '') + ' 원';
};
const six = l => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, ROOMS);
};


/*PICK*/
/*WEEK5*/
/*VISIT*/
/*FIVE*/
/*SHAKE*/
/*CALL*/
/*TRAIL*/
/*CAR*/
/*CARD*/
/* 누르기 */
const touch = new Map(), keys = new Set(); let like = false, lift = 0;
function press() {
  if (mode !== 'ride' && mode !== 'ready') { like = false; return 0; }
  let l = keys.has('f') || keys.has(' '), r = keys.has('j') || keys.has(' '); like = keys.has('g');
  for (const t of touch.values()) {
    if (t === 'like') like = true;
    else if (t === 'both') l = r = true;
    else if (t === 'l') l = true;
    else r = true;
  }
  if ($('one').checked && (l || r)) l = r = true;
  if (like) lift = l && !r ? 1 : r && !l ? -1 : lift || 1;
  $('pl').classList.toggle('on', l); $('pr').classList.toggle('on', r);
  return l && r ? 1 : l || r || (like && $('one').checked) ? .5 : 0;
}
$('game').addEventListener('pointerdown', e => {
  if (e.target.closest('#like')) { e.preventDefault(); touch.set(e.pointerId, 'like'); return; }
  if (e.target.closest('button,.sheet') || !riding()) return; e.preventDefault();
  const b = $('game').getBoundingClientRect();
  touch.set(e.pointerId, e.pointerType === 'mouse' ? 'both' : e.clientX < b.left + b.width / 2 ? 'l' : 'r');
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => touch.delete(e.pointerId));
$('game').addEventListener('touchstart', e => {
  if (riding() && (e.target.closest('#like') || !e.target.closest('button,.sheet'))) e.preventDefault();
}, { passive: false });
$('game').addEventListener('contextmenu', e => { if (riding() && !e.target.closest('.sheet')) e.preventDefault(); });
const keyOf = e => ({ 'ㄹ': 'f', 'ㅓ': 'j', 'ㅎ': 'g' })[e.key] || e.key.toLowerCase();
addEventListener('keydown', e => {
  const k = keyOf(e);
  if (riding() && 'fjg '.includes(k) && !(e.target.closest && e.target.closest('.sheet'))) { keys.add(k); e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(keyOf(e)));
addEventListener('blur', () => { touch.clear(); keys.clear(); });

/* 진행 */
const riding = () => way === 'hold' && (mode === 'ride' || mode === 'ready');
const ask = new URLSearchParams(location.search), old = $('game').dataset.preset ? null : store.get(), pick = (...l) => l.map(n => n ? ID(n) : -1).find(i => i >= 0);
let inWeek = !$('game').dataset.own && !ask.has('from'), way = 'look', own = !!$('game').dataset.own || ask.has('from'), trio = null, mine = null, room1 = null, word = null, games = 0, wins = 0;
const used = new Set();
let mode = 'title', src = pick(ask.get('from'), old && old.from, $('game').dataset.from), dst = pick(ask.get('to'), old && old.to, $('game').dataset.to), route = makeRoute(src, dst), slot = Math.max(0, [0, 1, 2].indexOf(+(ask.get('t') ?? 1))), s = null, toastT = 0, last = 0, acc = 0, boardT = 0, clock = 0;
function toast(t, info, sec) {
  $('toast').textContent = t;
  $('toast').className = 'on' + (info ? ' info' : '');
  toastT = sec || 1.1;
}
function fresh(sl, look) {
  s = newRide(route, sl, look);
  s.rooms = look ? [room1] : six(NET.st[src][2]);
  crowd = [];
  leaving = [];
  cnt = 0;
  me.y = H / 2;
  me.x = me.tx = W / 2 + 14;
  cnt = already(.6);
  sign();
}
let cnt = 0; // 한 칸에 탄 사람 수. 화면에는 문 둘레에 선 사람만 보인다
const load = () => people(s.legs[s.i].load, s.legs[s.i].cap);
// 첫 화면 뒤에는 고른 길에서 가장 붐비는 구간을 보여 준다
function busy(look) {
  $('skip').hidden = true;
  fresh(slot, look);
  s.demo = true;
  s.i = route.seg.indexOf(tally(route, slot).top);
  s.phase = 'ride';
  s.gap = .6;
  while (board(load(), true));
  cnt = load();
  sign();
}
function sign() {
  const l = s.legs[s.i], n = l.from.length + l.to.length;
  $('from').textContent = l.from;
  $('to').textContent = l.to;
  $('sign').className = n > 12 ? 'longer' : n > 9 ? 'long' : '';
  root.dataset.line = $('dot').dataset.line = $('dot').textContent = l.line; $('capn').textContent = l.cap;
}
// 뒤로 가기. 역 고르기에서는 그 칸만 닫고, 게임 중에는 하던 것을 멈추고 첫 화면으로 간다. 5일 출근은 저장한 데서 이어진다
const trail = makeTrail(history, () => {
  if (!$('find').hidden) return closeFind();
  if (mode === 'hello') return byeHello();
  clearInterval(pulse); removeEventListener('devicemotion', onMove); grip = null; palm.up();
  root.classList.remove('riding', 'shaking'); toastT = 0; $('toast').className = ''; $('skip').hidden = $('talk').hidden = true;
  touch.clear(); keys.clear();
  home0();
});
addEventListener('popstate', trail.pop);
const SHEETS = ['start', 'find', 'visit', 'choose', 'shake', 'day', 'fix', 'end'], only = id => {
  trail.at(id === 'start');
  for (const x of SHEETS) $(x).hidden = x !== id;
  if (id) $(id).scrollTop = 0;
};
const setWay = w => { way = $('game').dataset.way = w; };
// 말만 보고 방 고르기
const linesAt = i => [...new Set(G.at[i].map(k => k[0]))].sort();
const linesOf = st => linesAt(ID(st));
const LIKE = r => r[4] >= 14 && r[4] < 26, roomFor = i => {
  const l = NET.st[i][2], k = l.filter(LIKE);
  return (k.length ? k : l)[Math.floor(Math.random() * (k.length || l.length))];
};
// 가린 칸과 뒤에 붙은 괄호, 쉼표가 줄 끝에서 갈라지지 않게 띄어쓰기마다 묶는다
const mask = (t, names) => hide(t, names).map(([x, h]) => h ? `<i class="hid" style="width:${x.length}em"><span class="sr">가린 동네 이름</span></i>` : esc(x).replace(/\s+/g, '\n')).join('').split('\n').map(w => `<span class="nb">${w}</span>`).join(' ');
function choose() {
  const b = nm(dst), over = st => tripOf(st, b, 1).over, l = three(deckOf(WEEK.ais, b, linesOf), over, used, Math.random);
  if (!l) { own = true; home0(); return; }
  $('ctitle').innerHTML = `${board5(b)}<span>${b}까지 출근할 방을 고르세요!</span>`;
  $('csub').textContent = 'AI 추천만 보고, 아침 8시에 가장 덜 붐빌 방을 맞혀 보세요!';
  $('cgauge').hidden = true;
  $('cnote').textContent = '큰 숫자는 보증금/월세(만 원)예요. 실제 계약된 방이라 지금은 구할 수 없어요.';
  $('cback').textContent = '나가기';
  $('cshake').hidden = true;
  slipsOf(l.map(x => ({ ...x, i: ID(x.st), room: roomFor(ID(x.st)), over: over(x.st) })));
}
// 전단지 색종이. 날마다 다른 세 장이 붙는다. 아래 쪽지는 이름 길이에 맞춰 자른다
const PAPER = ['white', 'pink', 'lemon', 'sky', 'green'], paperOf = (n, k) => PAPER[(n * 2 + k) % 5], tabsOf = ai => {
  const n = ai.length > 6 ? 3 : ai.length > 5 ? 4 : 5;
  return `<span class="sr">${esc(ai)}</span>` + `<i aria-hidden="true">${esc(ai)}</i>`.repeat(n);
};
function board5(b) { const L = linesOf(b)[0]; $('cboard').dataset.line = L; return badge(L); }
function slipsOf(l) {
  slot = 1; mode = 'pick'; trio = l; l.forEach((x, k) => { x.paper = paperOf(run ? picks5.length : games, k); });
  const left = run ? stateOf(five, picks5).left : 0;
  $('slips').innerHTML = trio.map((x, k) => `<button type="button" class="slip f${k}${run ? ' rent' : ''}" data-paper="${x.paper}" data-k="${k}"${run && x.cost > left ? ' disabled' : ''}><span class="face"><span class="won" aria-label="${run ? `월세 ${manwon(x.cost)}` : `보증금 ${comma(x.room[2])}만 원, 월세 ${x.room[3]}만 원`}">${run ? `<small>월세</small> ${x.cost}<small>만 원</small>` : `${comma(x.room[2])}/${x.room[3]}`}</span><span class="what">${run ? `보증금 ${comma(x.room[2])},` : size(x.room)} ${NET.kind[x.room[5]]}${run ? '' : floorOf(x.room)}</span><q>${mask(x.said, x.names)}</q>${feltOf(k)}${run && x.cost > left ? `<span class="poor">예산이 ${manwon(x.cost - left)} 부족해요</span>` : ''}</span><span class="by">${tabsOf(x.ai)}</span></button>`).join('');
  only('choose'); scrollTo({ top: 0, behavior: 'instant' });
}
$('slips').onclick = e => {
  const b = e.target.closest('button');
  if (!b || b.disabled || mode !== 'pick') return;
  mode = 'open';
  mine = trio[+b.dataset.k];
  if (run) { picks5.push(+b.dataset.k); save5(); } else games++;
  sfx.play('slip');
  for (const x of $('slips').children) x.classList.add(x === b ? 'mine' : 'off');
  const names = hide(mine.said, mine.names).filter(x => x[1]);
  b.querySelectorAll('.hid').forEach((x, k) => { x.textContent = names[k][0]; x.classList.add('open'); });
  b.querySelector('.by').innerHTML = `<b>${esc(josa(mine.ai, '이', '가'))} 추천한 ${yk(mine.st)}</b><i class="torn" aria-hidden="true">${esc(mine.ai)}</i>`;
  src = mine.i;
  room1 = mine.room;
  word = { ai: mine.ai, week: WEEK.week, text: mine.said };
  route = makeRoute(src, dst);
  setTimeout(() => mode === 'open' && look(1), calmMotion ? 900 : 1300);
};
$('cback').onclick = () => home0();
// AI가 그 동네를 두고 한 말. 이번 주 답이 먼저다
const wordOf = (st, ai) => {
  for (const a of WEEK.ais) if (!ai || a.ai === ai) {
    const p = a.places.find(x => x.st === st && x.said && sameLine(x.said, linesOf(st)));
    if (p) return { ai: a.ai, week: WEEK.week, text: p.said };
  }
  const q = WEEK.by[st] && WEEK.by[st].said.find(x => sameLine(x.text, linesOf(st)));
  return q ? { ai: q.ai, week: q.week, text: q.text } : null;
};
// 직접 고른 동네에서 타 보기
function ownRide(ai) { trio = mine = made = null; room1 = roomFor(src); word = wordOf(nm(src), ai); look(slot); }
// 보기만 하는 열차
function look(sl) {
  slot = sl;
  setWay('look');
  $('talk').hidden = !word;
  $('talk').dataset.paper = mine && mine.paper || 'white';
  if (word) {
    $('tq').textContent = word.text;
    $('tby').innerHTML = `${esc(word.ai)}, <a href="${Q_URL + WEEK.question.slug}" target="_blank" rel="noopener">GenRank.com</a> ${day2(word.week)} 측정`;
  }
  $('tquota').hidden = !run;
  if (run) {
    before = picks5.length > 1 ? stateOf(five, picks5.slice(0, -1)).total : 0;
    crossed = false;
  }
  root.classList.add('riding');
  cv.style.transform = '';
  scrollTo({ top: 0, behavior: 'instant' });
  only('');
  layout();
  fresh(sl, true);
  peakAt = route.seg.indexOf(tally(route, sl).top);
  $('skip').hidden = false;
  mode = 'ride';
  toast(`${CLOCK[sl]}, ${yk(nm(src))}`, true, 1);
}
let peakAt = -1;
const packOf = (el, n, cap) => { el.innerHTML = dotsOf(n, cap); };
// 타 본 뒤 AI가 한 말에서 낱말 하나를 고친다
let parts = [], at = 0;
const partOf = c => mins(c.ride) === mins(c.over) ? `${mins(c.ride)} 내내` : `${mins(c.ride)} 중 ${mins(c.over)}을`;
const arrive = () => run ? toDay() : toFix();
const wentBy = c => c.over >= 1 ? `${partOf(c)} 정원 초과 칸으로 이동했어요` : c.over ? `정원을 ${mins(c.over)}만 넘겼어요` : `${mins(c.ride)} 동안 정원을 한 번도 넘지 않았어요`;
let seek = ''; // 단어를 바꾸고 결과로 돌아갈 때 보여 줄 자리
function toFix() {
  root.classList.remove('riding'); toastT = 0; $('toast').className = ''; if (!word) return finish();
  const a = nm(src), b = nm(dst), c = tally(route, slot), cap = seatsOf(c.top[0]), n = people(c.peak, cap);
  mode = 'fix';
  $('xfrom').textContent = (run ? `${worstDay}요일, ` : '') + `${a}에서 ${b}까지, 아침 ${CLOCK[slot]}`;
  $('xtitle').textContent = wentBy(c);
  $('xskip').textContent = run ? '닫기' : '건너뛰기';
  packOf($('fix').querySelector('.pack'), n, cap);
  $('xask').innerHTML = (run && c.over ? `${picks5.length === 5 ? '5일' : '이번 도전'} 중 가장 붐빈 출근길이에요. ` : '') + `${esc(josa(word.ai, '은', '는'))} ${josa(a, '을', '를')} 이렇게 추천했어요. <b>직접 타 본 느낌대로 단어 하나를 바꿔 보세요!</b>`;
  $('xgen').innerHTML = `${genA(a)}, ${day2(word.week)} 측정`;
  parts = cut(word.text);
  at = target(parts);
  paper('');
  only('fix');
  scrollTo({ top: 0, behavior: 'instant' });
  if (matchMedia('(pointer:fine)').matches) $('pen').focus({ preventScroll: true });
}
function paper(v) {
  $('paper').className = word.text.length > 44 ? 'long' : '';
  $('paper').dataset.paper = mine && mine.paper || 'white';
  $('paper').innerHTML = parts.map((x, i) => i === at ? `<span class="w on"><span class="penbox"><input id="pen" type="text" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(x.w)} 대신 넣을 말" placeholder="여기에 입력"><span class="low">${esc(x.head)}<s>${esc(x.w)}</s>${esc(x.tail)}</span></span></span>` : `<button type="button" class="w" data-i="${i}">${esc(x.head + x.w + x.tail)}</button>`).join(' ');
  $('pen').value = v; $('pen').oninput = wrote; wrote();
  $('xhints').innerHTML = '<span>추천 단어</span>' + hints(parts[at].w, tally(route, slot)).map(h => `<button type="button">${esc(h)}</button>`).join('');
}
const inkLen = t => [...t].reduce((n, c) => n + (/[ -~]/.test(c) ? .5 : .92), 0);
function wrote() {
  const v = $('pen').value;
  $('pen').style.width = Math.max(inkLen(v) + .5, inkLen(parts[at].w) * .7, 4.4) + 'em';
  $('xsave').disabled = !v.trim();
}
$('paper').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  at = +b.dataset.i;
  paper('');
  $('pen').focus({ preventScroll: true });
};
$('xhints').onclick = e => {
  const b = e.target.closest('button');
  if (b) { $('pen').value = b.textContent; wrote(); }
};
let made = null; // 고친 말: {to: 새 낱말} 또는 {ok: true}
$('xform').onsubmit = e => {
  e.preventDefault();
  const v = $('pen').value.trim();
  if (!v) return;
  made = { to: v }; seek = 'mycard';
  document.activeElement && document.activeElement.blur();
  finish();
};
$('xok').onclick = () => { made = { ok: true }; seek = 'mycard'; finish(); };
$('xskip').onclick = () => { made = null; seek = 'fixit'; finish(); };
$('fixgo').onclick = toFix;
function cardOf() {
  const a = nm(src), b = nm(dst), c = tally(route, slot);
  $('mycard').hidden = !made; $('ctold').textContent = '';
  if (made) {
    const cap = seatsOf(c.top[0]), d = { ...made, paper: mine && mine.paper || 'white', parts, at, ai: word.ai, a, b, when: day2(word.week), n: people(c.peak, cap), cap, time: !c.over ? `${mins(c.ride)} 동안 정원 이하` : mins(c.ride) === mins(c.over) ? `${mins(c.ride)} 내내 정원 초과` : `${mins(c.ride)} 중 ${mins(c.over)} 동안 정원 초과`, line: c.top[0], at8: CLOCK[slot] };
    drawCard($('card'), d);
    $('card').setAttribute('aria-label', made.ok ? `${word.ai}의 말에 맞다고 동그라미를 친 카드` : `${word.ai}의 말에서 ${josa(parts[at].w, '을', '를')} 지우고 ${ro(made.to)} 바꾼 카드`);
  }
}
function endLook() {
  const a = nm(src), b = nm(dst); cardOf();
  $('more3').classList.remove('quiet');
  $('trio').hidden = $('more3').hidden = !mine;
  $('next3').textContent = '다음 문제';
  $('more3').hidden = false;
  if (!mine) {
    $('etitle').textContent = `${a}에서 ${b}까지`;
    $('next3').textContent = '한 문제만 풀기';
    $('more3').classList.add('quiet');
    return;
  }
  const l = [...trio].sort((x, y) => x.over - y.over), low = l[0].over, hit = mine.over - low < 1, flat = l[2].over - low < 1;
  if (!mine.told) { mine.told = true; if (hit) wins++; }
  $('etitle').textContent = flat ? '세 방의 혼잡 시간이 비슷해요' : hit ? '정답! 가장 덜 붐비는 방이에요' : l[2] === mine || l[2].over - mine.over < 1 ? '아쉬워요! 가장 붐비는 방이에요' : '아쉬워요! 두 번째로 덜 붐비는 방이에요';
  const stand = x => x.over ? `혼잡 시간은 ${mins(x.over)}이에요.` : '정원을 한 번도 넘지 않아요.';
  $('eline').textContent = (hit ? `${a}에서 ${b}까지 ${stand(mine)}` : `정답은 ${josa(l[0].st, '이었어요', '였어요')}. ${stand(l[0])} ${josa(a, '은', '는')} ${mins(mine.over)}이에요.`) + (games > 1 ? ` 지금까지 ${games}문제 중 ${wins}문제를 맞혔어요.` : '');
  $('trank').innerHTML = roomsMap(l, b, mine); $('tgen').innerHTML = genList(l.map(x => x.st));
}
/* 5일 출근. 문제는 회사마다 다르고, 고른 회사와 회사마다의 진행 상황은 내 휴대폰에만 남는다 */
let run = false, picks5 = [], first5 = null, deal5 = -1, before = 0, crossed = false, worstDay = '', base5 = -1, five = null, sig5 = '', shook5 = -1;
const fives = new Map(), manwon = n => comma(n) + '만 원', SPAN = n => n + '일';
const fiveOf = b => {
  if (!fives.has(b)) fives.set(b, failed ? null : weekOf(WEEK.ais, b, (st, to) => tripOf(st, to, 1).over, linesOf, st => NET.st[ID(st)][2] || [], WEEK.week, (st, to) => tripOf(st, to, 1).peak));
  return fives.get(b);
};
const runs5 = () => {
  const v = (store.get() || {}).runs;
  return v && v.week === WEEK.week && v.of && typeof v.of === 'object' ? v.of : {};
}, logKey = () => `${WEEK.week} ${nm(dst)}`;
// 회사를 바꾸면 그 회사의 문제와 하던 자리를 꺼낸다
function setOffice(i) {
  dst = i; five = fiveOf(nm(i)); picks5 = []; first5 = null; deal5 = shook5 = -1; if (!five) return;
  sig5 = [five.won, five.limit, ...five.days.flatMap(d => d.trio.map(x => x.st + x.cost))].join();
  const v = runs5()[nm(i)];
  if (v && v.sig === sig5 && Array.isArray(v.picks) && v.picks.length < 6 && v.picks.every(k => k === 0 || k === 1 || k === 2)) {
    picks5 = v.picks;
    first5 = v.first || null;
    if (picks5[v.deal] !== undefined) deal5 = v.deal;
    if (Number.isInteger(v.shook) && v.shook >= 0 && v.shook <= picks5.length) shook5 = v.shook;
  }
}
// 주와 회사마다 첫 도전과 최고 기록
const okRun = r => r && Number.isFinite(r.total) && Number.isInteger(r.last), kept = (store.get() || {}).log;
let log = Object.fromEntries(Object.entries(kept && typeof kept === 'object' ? kept : {}).filter(([w, r]) => /^\d{4}-\d\d-\d\d \S+$/.test(w) && r && okRun(r.first) && okRun(r.best)));
const soon = () => {
  const d = nextOn(WEEK.week);
  return Date.parse(d + 'T09:00:00+09:00') > Date.now() ? d : '';
}, nextLine = () => soon() ? `다음 문제는 ${day2(soon())} 월요일에 나와요!` : '다음 문제를 준비하고 있어요!';
let visits = cleanVisits((store.get() || {}).visits, st => ID(st) >= 0);
const keep5 = () => store.set({ hi: 1, visits, to: nm(dst), log, week: WEEK.week, runs: { week: WEEK.week, of: { ...runs5(), [nm(dst)]: { sig: sig5, picks: picks5, first: first5, deal: deal5, shook: shook5 } } } });
const save5 = () => {
  const t = stateOf(five, picks5);
  deal5 = -1;
  if (t.done && !first5) first5 = { total: t.total, last: t.last, why: t.why, p: picks5.join('') };
  if (t.done) log = record(log, logKey(), t);
  keep5();
};
const quota = (id, v) => {
  const e = $(id), over = v > five.limit;
  e.classList.toggle('over', over);
  e.style.setProperty('--n', five.limit);
  e.children[0].style.clipPath = `inset(0 ${Math.max(0, 100 - v / five.limit * 100)}% 0 0)`;
  e.children[1].textContent = `혼잡 시간 ${mins(v)}`;
  e.children[2].textContent = `제한 ${five.limit}분`;
};
// 남은 월세와 혼잡 시간. 앞 값을 주면 거기서부터 줄어드는 것을 보여 준다
const roll = (el, a, b, say) => {
  const t0 = performance.now(), id = el.dataset.roll = String(t0) + b;
  if (calmMotion || a === b) { el.textContent = say(b); return; } (function go(t) {
    if (el.dataset.roll !== id) return;
    const k = clamp((t - t0) / 700, 0, 1);
    el.textContent = say(k < 1 ? a + (b - a) * (1 - (1 - k) ** 3) : b);
    if (k < 1) requestAnimationFrame(go);
  })(t0);
};
const gauges = (id, t, was) => {
  const [m, c] = $(id).children, over = t.total > five.limit, gap = x => Math.abs(five.limit - x.total);
  roll(m.children[1], (was || t).left, t.left, v => manwon(Math.round(v)));
  roll(c.children[1], over || !was ? gap(t) : gap(was), gap(t), mins);
  c.className = over ? 'over' : '';
  c.children[2].textContent = over ? '초과' : '남음';
};
// 요일마다 고른 동네와 혼잡 시간
const tiles = (id, t, now) => [...$(id).children].forEach((li, i) => {
  const x = i < t.marks.length && five.days[i].trio[picks5[i]];
  li.dataset.m = x ? 'past' : i === now ? 'now' : '';
  li.dataset.line = linesOf(x ? x.st : five.to)[0];
  li.children[1].innerHTML = x ? `<i>${x.st.replace('디지털단지', '디지털<wbr>단지')}</i>` : '&nbsp;';
  li.children[2].textContent = x ? mins(x.over) : '\u00a0';
});
function go5() { if (stateOf(five, picks5).done) { picks5 = []; shook5 = -1; } base5 = src; run = true; save5(); openDay(); }
function openDay() {
  const n = picks5.length, d = five.days[n], b = five.to; made = null;
  const t = stateOf(five, picks5);
  $('ctitle').innerHTML = `${board5(b)}<span>${DAYS[n]}요일, ${ro(b)} 출근!</span>`;
  $('cgauge').hidden = false;
  gauges('cgauge', t);
  $('cback').textContent = '나가기';
  $('csub').textContent = n === 4 ? '마지막 날이에요! 남은 예산을 모두 써도 돼요.' : n ? `${SPAN(5 - n)} 남았어요. 한 방에 평균 ${manwon(Math.floor(t.left / (5 - n))).replace(' ', '\u00a0')}까지 쓸 수 있어요.` : '월세와 AI 추천을 보고 고르세요! 정원을 넘긴 칸에 타면 혼잡 시간이 쌓여요.';
  $('cnote').textContent = (picks5.length ? '혼잡 시간은 정원을 넘긴 칸에 타고 있는 시간이에요. ' : '') + '보증금(만 원)은 예산에 포함되지 않아요. 실제 계약된 방이라 지금은 구할 수 없어요.';
  const l = d.trio.map(x => ({ ...x, i: ID(x.st) }));
  $('cshake').hidden = !canShake(shook5, n, l.filter(x => x.cost <= t.left).length);
  $('cshake').textContent = shook5 === n ? '다시 흔들기' : '흔들기 찬스';
  slipsOf(l);
}
/* 흔들기 찬스. 지붕을 덮은 열차를 흔들면 지붕이 열리고, 붐비는 만큼 사람들이 덜 움직인다 */
let shown = new Set(), shownAt = '', at5 = 0, grip = null, roof = 1, felt = 0, pulse = 0;
const palm = swing();
const feltOf = k => run && shownAt === `${sig5} ${picks5.length}` && shown.has(k) ? `<span class="felt">흔들어 보니 <b>${shakeNow(k).cm}cm</b> 움직였어요</span>` : '';
const shakeNow = k => shakeOf(tripOf(trio[k].st, five.to, 1).peak), can = k => trio[k].cost <= stateOf(five, picks5).left;
const nextK = () => [1, 2].map(i => (at5 + i) % 3).find(k => can(k) && !shown.has(k));
const onMove = e => {
  const x = grip && grip.feel(e);
  if (x === null) return;
  felt++;
  if (Math.abs(x) > 9 && navigator.vibrate) navigator.vibrate(12);
};
$('cshake').onclick = async () => {
  // 아이폰은 누른 순간에 물어야 하므로 다른 일보다 먼저 부른다. 움직임은 이 화면에서만 읽고 저장하거나 보내지 않는다
  const E = window.DeviceMotionEvent, ok = E && E.requestPermission ? E.requestPermission().catch(() => '') : 'granted', key = `${sig5} ${picks5.length}`;
  if (shownAt !== key) { shownAt = key; shown = new Set(); }
  shook5 = picks5.length;
  keep5();
  mode = 'shake';
  if (document.fonts) document.fonts.load('30px "Black Han Sans"', SHAKE.map(x => x.title).join('')).catch(() => {});
  root.classList.add('shaking');
  $('talk').hidden = true;
  only('shake');
  scrollTo({ top: 0, behavior: 'instant' });
  shakeRoom([0, 1, 2].find(can));
  if (await ok === 'granted' && mode === 'shake') { felt = 0; removeEventListener('devicemotion', onMove); addEventListener('devicemotion', onMove); }
};
function shakeRoom(k) {
  at5 = k; clearInterval(pulse);
  grip = shaker();
  route = makeRoute(trio[k].i, dst);
  room1 = null;
  busy(true);
  $('skip').hidden = false;
  // 동네 이름과 인원은 타 볼 때까지 가린다
  $('from').textContent = '?'; $('to').textContent = five.to; $('sign').className = '';
  roof = shown.has(k) ? 0 : 1;
  settle(); lift0(); shakeText();
}
// 사람들이 제자리를 잡은 뒤부터 흔들림을 잰다
function settle() {
  me.x = me.tx = W / 2; me.y = H / 2;
  for (let i = 0; i < 200; i++) crowdStep(s.gap, 1 / 60, 0, true);
  for (const p of crowd) { p.x0 = p.x; p.vx = 0; }
}
// 고를 수 있는 방을 모두 흔들어 봤는데 똑같이 움직인 날
const evenDay = () => { const l = [0, 1, 2].filter(can); return l.every(k => shown.has(k)) && sameAll(l.map(shakeNow)); };
function shakeText() {
  const seen = shown.has(at5), v = seen && shakeNow(at5), next = nextK();
  $('spick').innerHTML = trio.map((x, k) => `<button type="button" data-k="${k}" aria-pressed="${k === at5}"${can(k) ? '' : ' disabled'}><b>월 ${x.cost}만</b><small>${can(k) ? shown.has(k) ? `${shakeNow(k).cm}cm` : esc(x.ai) : '예산 부족'}</small></button>`).join('');
  $('stitle').textContent = v ? v.title : '열차를 흔들어 보세요!';
  $('sline').textContent = v && evenDay() ? `${[0, 1, 2].filter(can).length === 3 ? '세 방' : '두 방'} 모두 반응이 같아서 찬스를 돌려드려요!` : v ? `${movedOf(v)} ${v.line}` : matchMedia('(pointer:coarse)').matches ? '휴대폰을 좌우로 흔들거나 열차를 좌우로 밀면 지붕이 열려요.' : '열차 위에서 마우스를 좌우로 움직이거나 화살표 키를 번갈아 누르면 지붕이 열려요.';
  $('sgo').textContent = !v ? '버튼으로 흔들기' : next === undefined ? '방 고르기' : '다음 방 흔들기';
}
function shakeStep(dt) {
  grip.step(dt);
  pushCrowd(crowd, grip.push * (calmMotion ? .5 : 1), dt, M, R);
  // 나도 옆 사람들이 움직인 만큼만 움직인다
  const l = crowd.filter(p => p.y > 0 && p.y < H);
  me.tx = W / 2 + (l.length ? clamp(l.reduce((n, p) => n + p.x - p.x0, 0) / l.length, -M * .5, M * .5) * .8 : 0);
  if (grip.open && !shown.has(at5)) { shown.add(at5); shakeText(); sfx.play(shakeNow(at5).cm < 15 ? 'stuck' : 'budge'); }
  if (shown.has(at5)) roof = calmMotion ? 0 : Math.max(0, roof - dt * 2.4);
}
function endShake() {
  clearInterval(pulse); removeEventListener('devicemotion', onMove);
  grip = null; root.classList.remove('shaking'); cv.style.transform = '';
  $('skip').hidden = true;
  if (evenDay()) { shook5 = -1; keep5(); }
  openDay();
}
$('spick').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) shakeRoom(+b.dataset.k); };
$('sgo').onclick = () => {
  if (shown.has(at5)) { const k = nextK(); return k === undefined ? endShake() : shakeRoom(k); }
  let i = 0; clearInterval(pulse);
  pulse = setInterval(() => { if (!grip || ++i > 6) return clearInterval(pulse); grip.pull(i % 2 ? -1.2 : 1.2); }, 190);
};
$('stage').addEventListener('pointerdown', e => { if (grip) { palm.down(e.clientX); try { $('stage').setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } } });
$('stage').addEventListener('pointermove', e => {
  const v = grip ? palm.move(e.pointerType, e.clientX) : 0;
  if (!v) return;
  grip.pull(v);
});
for (const n of ['pointerup', 'pointercancel']) $('stage').addEventListener(n, () => palm.up());
$('stage').addEventListener('pointerleave', () => palm.leave());
addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && grip && !(e.target.closest && e.target.closest('input'))) { grip.pull(d * 1.2); e.preventDefault(); } });
/* 첫 장면. 강남역에 도착한 두 동네의 열차에서 「내릴게요!」라고 말해 본다. 꽉 찬 칸에서는 여러 번 말해야 문까지 간다 */
let hi = null, mic = null;
/* 소리. 켜고 끈 것은 기억한다 */
const sfx = sounds(store.get()?.mute !== 1, [1, 2].map(i => `${BASE}voice/naeril-${i}.mp3`), { song: `${BASE}sound/song.mp3`, swap: `${BASE}sound/swap.mp3` });
const sndShow = () => $('snd').setAttribute('aria-pressed', sfx.on);
$('snd').onclick = () => { sfx.on = !sfx.on; store.set({ ...store.get(), mute: sfx.on ? 0 : 1 }); sndShow(); sfx.wake(); sfx.play('door'); };
sndShow();
addEventListener('click', () => sfx.wake(), true);
document.addEventListener('visibilitychange', () => { if (document.hidden) sfx.stop(); });
const helloOn = () => $('start').hasAttribute('data-hi') && !!WEEK.hello && kindOf() === 'week' && nm(dst) === '강남';
const HP = () => [WEEK.hello.hard, WEEK.hello.easy], need = k => callsOf(makeRoute(ID(HP()[k]), dst).seg.at(-1)[5]);
function hello() {
  if (mode === 'hello') return;
  mode = 'hello';
  // way: 눌러서 말하기(tap), 마이크로 말하기(voice). 처음에는 누르기만 하면 되고, 마이크는 원하는 사람만 켠다. can: 마이크를 쓸 수 있는 기기
  hi = { at: 0, said: 0, seen: [false, false], way: 'tap', can: !!navigator.mediaDevices?.getUserMedia, ask: 0, t: 0 };
  $('lead').textContent = lead5();
  $('ride').disabled = false; $('ride').dataset.to = '';
  helloRoom(0);
}
function helloRoom(k) {
  hi.at = k; hi.said = 0; hi.seen[k] = false; hi.t = 0;
  route = makeRoute(ID(HP()[k]), dst); room1 = roomFor(ID(HP()[k]));
  crowd = []; leaving = [];
  busy(true);
  s.i = s.legs.length - 1; while (board(load(), true)); cnt = load(); sign();
  settle(); s.phase = 'door'; lift0(); helloText();
}
function helloText() {
  const k = hi.at, st = HP()[k], v = hi.seen[k], both = hi.seen[0] && hi.seen[1], [b, line] = $('call').children, all = need(k);
  $('hpick').innerHTML = HP().map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${i === k}"><b>${x}</b><small>월세 ${WEEK.hello.won[i]}만${hi.seen[i] ? `, <strong>${need(i)}번</strong>` : ''}</small></button>`).join('');
  $('call').hidden = false;
  b.textContent = hi.said ? callWord(hi.said, all) : '강남역이에요. 내리세요!';
  line.textContent = v ? `${st}에서 온 열차, 한 칸에 ${load()}명!` : hi.said ? '한 번 더 「내릴게요!」' : hi.way === 'voice' ? '소리 내어 「내릴게요!」라고 말해 보세요' : '노란 단추를 누르거나 마이크로 말해 보세요';
  $('ride').textContent = both ? '내 회사로 해 보기' : v ? `${HP()[1 - k]} 열차에서 내리기` : hi.way === 'voice' ? '듣고 있어요. 「내릴게요!」' : '「내릴게요!」';
  $('hmic').hidden = !hi.can || hi.way === 'voice' || both; $('hmic').textContent = hi.ask ? '마이크를 허락해 주세요' : '마이크로 말하기';
  $('ride').classList.toggle('hear', hi.way === 'voice' && !v);
  $('lead').classList.toggle('shock', both); $('start').dataset.hi = both ? 'both' : '';
  if (both) showGap();
  $('hnote').textContent = both ? `. 두 동네는 ${WEEK.hello.week === WEEK.week ? '' : day2(WEEK.hello.week) + ' '}${WEEK.hello.ai}의 같은 답변에 나왔어요. 월세는 중간값, 말한 횟수는 혼잡도로 정한 게임 규칙이에요.` : hi.ask || hi.way === 'voice' ? '. 마이크는 소리 크기만 재고, 녹음하거나 보내지 않아요.' : '. 매주 새 문제!';
  lift0();
}
// 두 열차에서 모두 내리면 1년 차이를 크게 센다
function showGap() {
  const p = WEEK.hello, all = yearGap(p.gap), days = gapDays(all), t0 = performance.now();
  $('lead').innerHTML = `<span>${p.save ? `월세는 ${p.save}만 원 싼데` : '월세는 같은데'}, 1년이면</span><b><i>${all}</i>시간</b><span>정원 넘긴 열차에 더 타요!${days ? ` ${days}.` : ''}</span>`;
  if (hi.sum) return;
  hi.sum = true;
  if (calmMotion) return sfx.play('sum');
  const num = $('lead').querySelector('i'); let was = -1;
  const go = now => {
    if (!num.isConnected) return;
    const k = clamp((now - t0) / 1100, 0, 1), n = Math.round(all * (1 - (1 - k) ** 3));
    if (n !== was) { num.textContent = n; if (was >= 0) sfx.play('tick'); was = n; }
    if (k < 1) requestAnimationFrame(go); else { $('lead').classList.add('sum'); sfx.play('sum'); }
  };
  num.textContent = 0; requestAnimationFrame(go);
}
// 말 한 번. size는 소리의 크기(0~1)이고 말풍선 크기에만 쓴다. 몇 번 만에 내리는지는 크기와 상관없다
function helloCall(size = .5) {
  if (mode !== 'hello' || hi.seen[hi.at]) return;
  const all = need(hi.at), out = ++hi.said >= all;
  lookBack(crowd, me, M * 1.5);
  me.tx = W / 2 + stepOut(hi.said, all) * (zone.r - W / 2);
  const b = $('shout'); b.style.setProperty('--s', (.85 + Math.min(1, size) * .5).toFixed(2)); b.hidden = false;
  b.style.left = clamp(me.x, W * .3, W * .7) + 'px';
  // 낮은 화면에서는 아래 흰 판에 가려지지 않게 올린다
  const a = $('stage').getBoundingClientRect(), z = $('start').getBoundingClientRect(), low = Math.min(a.bottom, z.top > a.top ? z.top : a.bottom) - a.top;
  b.style.top = Math.min(cv.getBoundingClientRect().top - a.top + H / 2 + R * 1.5, low - b.offsetHeight * 1.3 - 16) + 'px'; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  if (!calmMotion && navigator.vibrate) navigator.vibrate(out ? [14, 50, 14, 50, 14] : 90);
  sfx.say(hi.said); sfx.play(out ? 'out' : hi.said === 1 ? 'stuck' : 'budge', out ? .5 : .3);
  if (out) hi.seen[hi.at] = true;
  helloText();
}
async function micOn() {
  hi.ask = 1; helloText();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (mode !== 'hello') { stream.getTracks().forEach(t => t.stop()); return; }
    const A = new (window.AudioContext || window.webkitAudioContext)(), an = A.createAnalyser(); an.fftSize = 1024;
    A.createMediaStreamSource(stream).connect(an); A.resume();
    sfx.hush = true;
    mic = { stream, A, an, buf: new Float32Array(1024), ear: caller() }; hi.way = 'voice';
  } catch { if (mode === 'hello') hi.can = false; }
  if (mode === 'hello') { hi.ask = 0; helloText(); }
}
function micOff() { if (!mic) return; sfx.hush = false; mic.stream.getTracks().forEach(t => t.stop()); mic.A.close(); mic = null; $('ride').style.removeProperty('--v'); }
// 다른 앱이나 탭으로 가면 마이크를 끈다. 돌아오면 눌러서 이어 간다
document.addEventListener('visibilitychange', () => { if (document.hidden && mic) { micOff(); if (mode === 'hello') { hi.way = 'tap'; helloText(); } } });
function helloStep(dt) {
  turnHeads(crowd, me, dt);
  if (!mic) return;
  mic.an.getFloatTimeDomainData(mic.buf);
  let n = 0; for (const x of mic.buf) n += x * x;
  const said = mic.ear.feel(Math.sqrt(n / mic.buf.length), dt);
  $('ride').style.setProperty('--v', hi.seen[hi.at] ? 0 : mic.ear.level.toFixed(2));
  if (said) helloCall(mic.ear.level);
}
function helloNext() {
  if (hi.seen[0] && hi.seen[1]) return byeHello();
  if (hi.seen[hi.at]) return helloRoom(1 - hi.at);
  helloCall();
}
function byeHello() {
  micOff(); $('shout').hidden = true; $('ride').classList.remove('hear');
  $('start').removeAttribute('data-hi'); $('call').hidden = true; $('hnote').textContent = ''; $('lead').classList.remove('shock');
  store.set({ ...store.get(), hi: 1 });
  crowd = []; leaving = []; src = pick($('game').dataset.from); room1 = null; home0();
}
$('hmic').onclick = () => { if (!hi.ask) micOn(); };
$('hskip').onclick = byeHello;
$('hpick').onclick = e => { const b = e.target.closest('button'); if (b) helloRoom(+b.dataset.k); };
// 세 방에서 회사까지. 덜 붐비는 방이 위에 온다
const segOf = (st, to) => { tripOf(st, to, slot); return rides.get(st + '>' + to).seg; };
const roomsMap = (l, to, me) => mapOf([...l].sort((x, y) => x.over - y.over).map(x => ({ st: x.st, seg: segOf(x.st, to), over: x.over, me: x === me, text: `월 ${x.cost || x.room[3]}만`, note: `열차 ${Math.round(tripOf(x.st, to, slot).ride)}분, ${esc(x.ai)}${x === me ? ', 내 선택' : ''}` })), to, slot);
// 고른 방을 추천한 그 답변에 더 덜 붐비는 동네가 있었는지
function altLine(x, low) {
  const a = altOf(WEEK.ais, x.ai, x.st, five.to, st => tripOf(st, five.to, 1).over);
  if (!a || (!a.st && a.n < 2)) return '';
  return a.st ? `같은 ${esc(x.ai)} 답변에 나온 ${genA(a.st, a.st)}${batchim(a.st) ? '은' : '는'} ${mins(a.over)}이에요.` : `${esc(josa(x.ai, '이', '가'))} 추천한 동네 ${a.n}곳 중에서${low ? '도' : '는'} 가장 덜 붐벼요.`;
}
// 고른 방을 추천한 AI가 무엇을 참고했는지, 몇 주째 추천된 동네인지. 앞에서 고른 AI와 겹치는 사이트가 있으면 그것을 말하고, 같은 AI와 같은 동네는 5일에 한 번만 말한다
function srcOf(x, day) {
  const past = picks5.slice(0, day).map((k, i) => five.days[i].trio[k]), a = WEEK.ais.find(y => y.ai === x.ai);
  const src = past.some(p => p.ai === x.ai) ? '' : bothLine(bothSite(WEEK.ais, [...past.map(p => p.ai), x.ai])) || srcLine(x.ai, a?.src);
  return [src, past.some(p => p.st === x.st) ? '' : longLine(x.st, WEEK.long?.[x.st])].filter(Boolean);
}
// 하루가 끝난 뒤
function toDay() {
  root.classList.remove('riding'); toastT = 0; $('toast').className = ''; mode = 'day';
  const n = picks5.length - 1, t = stateOf(five, picks5), v = mine.over, m = t.marks[n], flat = Math.max(...trio.map(x => x.over)) - Math.min(...trio.map(x => x.over)) < 1;
  $('dfrom').textContent = `${DAYS[n]}요일, ${mine.st}에서 ${five.to}까지`;
  $('dtitle').textContent = t.why === 'time' ? `혼잡 시간 ${five.limit}분 초과!` : v ? `혼잡 시간 ${mins(v)}` : '쾌적한 출근! 혼잡 시간 0분';
  $('dline').textContent = flat ? '세 방의 혼잡 시간이 비슷해요.' : { low: '최고의 선택! 셋 중 가장 덜 붐비는 방이에요.', mid: '나쁘지 않아요. 셋 중 두 번째로 덜 붐비는 방이에요.', high: '아쉬워요! 셋 중 가장 붐비는 방이에요.' }[m];
  $('dalt').innerHTML = altLine(mine, m === 'low');
  $('drank').innerHTML = roomsMap(trio, five.to, mine);
  $('dsrc').innerHTML = srcOf(mine, n).map(esc).join('<br>');
  $('dmap').hidden = n > 0;
  $('dgen').innerHTML = genList([...trio].sort((x, y) => x.over - y.over).map(x => x.st));
  $('dsum').hidden = !t.done;
  $('dsum').textContent = t.why === 'time' ? `${DAYS[n]}요일에서 도전이 끝났어요` : t.why ? `예산 부족! ${DAYS[n + 1]}요일 방을 구할 수 없어요` : '5일 출근 성공!';
  gauges('dgauge', t, stateOf(five, picks5.slice(0, -1)));
  tiles('dtiles', t, t.done ? -1 : n + 1);
  [...$('dtiles').children].forEach((li, i) => li.classList.toggle('new', i === n));
  $('dnext').textContent = t.done ? '결과 보기' : `${DAYS[n + 1]}요일 방 고르기`;
  $('dnext').dataset.to = t.done ? '' : five.to;
  only('day');
  scrollTo({ top: 0, behavior: 'instant' });
  busy(true);
  lift0();
}
// 끝나면 바로 결과를 보여 준다. 가장 붐빈 날의 말은 결과 안에서 골라 바꾼다
$('dnext').onclick = () => {
  if (!stateOf(five, picks5).done) return openDay();
  const l = picks5.map((k, i) => ({ ...five.days[i].trio[k], day: i })), w = l.reduce((x, y) => y.over >= x.over ? y : x);
  worstDay = DAYS[w.day];
  src = ID(w.st);
  route = makeRoute(src, dst);
  slot = 1;
  mine = { ...w, paper: paperOf(w.day, picks5[w.day]) };
  room1 = w.room;
  word = { ai: w.ai, week: WEEK.week, text: w.said };
  made = null; seek = '';
  finish();
};
const ended = t => t.why === 'time' ? `${DAYS[t.last]}요일 실패! 혼잡 시간 초과` : t.why ? `${DAYS[t.last + 1]}요일 실패! 월세 예산 부족` : '5일 출근 성공!';
const spent = t => `월세 합계 ${manwon(five.won - t.left)}, 혼잡 시간 ${mins(t.total)}`;
const again = () => first5 && first5.p !== picks5.join('');
const resultText = () => {
  const t = stateOf(five, picks5);
  const x = deal5 < 0 ? null : five.days[deal5].trio[picks5[deal5]];
  return `자취방 계약 전에 출근부터, ${ro(five.to)} 출근 (${day2(WEEK.week)} 문제${again() ? ', 재도전' : ''})\n${squares(t.marks)}\n${ended(t)}\n${spent(t)}${x ? `\n계약한 방은 월세 ${manwon(x.cost)}, 혼잡 시간 ${mins(x.over)}` : ''}`;
};
// 같은 회사로 출근하는 사람은 이 주소에서 같은 문제를 푼다
const weekLink = () => WEEK.offices.includes(five.to) ? `${BASE}to/${WEEK.slug[five.to]}/` : `${BASE}?to=${encodeURIComponent(five.to)}`;
const dareLink = () => {
  const u = weekLink();
  return `${u}${u.includes('?') ? '&' : '?'}vs=${codeOf(WEEK.week, picks5)}`;
}, DARE = '링크를 받은 친구는 같은 문제로 내 기록에 도전해요. 이름은 보내지 않아요.', dareText = () => resultText() + '\n같은 문제로 내 기록에 도전해 보세요!';
function endWeek() {
  const t = stateOf(five, picks5), ways = waysOf(five), rank = ways.filter(n => n < t.total).length + 1;
  $('etitle').textContent = ended(t);
  $('eline').textContent = `${spent(t)}이에요. ` + (t.why ? `성공 루트는 ${ways.length}가지! 다시 도전해 보세요.` : `성공 루트 ${ways.length}가지 중 혼잡 시간이 ${rank === 1 ? '가장' : `${rank}번째로`} 짧아요.`) + (again() ? ` 이번 주 첫 도전은 ${first5.why ? '실패였어요.' : `${mins(first5.total)}이었어요.`}` : '');
  $('stamp').hidden = !!t.why;
  cardOf();
  $('trio').hidden = true;
  $('more3').hidden = false;
  $('next3').textContent = '다시 도전하기';
  // 실패하면 다시 도전하기가 다음에 누를 단추다
  if (t.why) $('eline').after($('more3'));
  $('end').classList.toggle('lost', !!t.why);
  $('more3').classList.toggle('quiet', !t.why);
  const worst = tally(route, slot);
  $('fixit').hidden = !!made;
  $('fixh').textContent = `${worst.over ? '가장 붐빈 날, ' : ''}AI의 말을 바꿔 보세요`;
  $('fixday').textContent = `${worstDay}요일, ${nm(src)}에서 ${five.to}까지 ${wentBy(worst)}.`;
  $('fixq').dataset.paper = mine.paper;
  $('fixq').children[0].textContent = word.text; $('fixq').children[1].innerHTML = `${esc(word.ai)}, ${genA(nm(src), 'GenRank.com')} ${day2(word.week)} 측정`;
  $('wsend').hidden = !!made;
  $('wtold').textContent = made ? '' : DARE;
  $('ctold').textContent = DARE;
  versus(t);
  reask();
  $('wask').textContent = t.why ? '타 본 방 중에서 계약한다면?' : '어느 방을 계약할까요?';
  $('wlist').innerHTML = picks5.map((k, i) => {
    const d = five.days[i], x = d.trio[k], low = [...d.trio].sort((p, q) => p.over - q.over)[0];
    return `<dt data-line="${linesOf(x.st)[0]}"><b>${DAYS[i]}</b></dt><dd><b>${x.st}<em>${mins(x.over)}</em></b><span>월세 ${manwon(x.cost)}, ${genA(x.st, esc(x.ai) + ' 추천')}</span>${t.marks[i] === 'low' ? '' : `<span>이날 가장 덜 붐비는 방은 ${low.st}\u00a0${mins(low.over)},\u00a0월세 ${manwon(low.cost)}</span>`}<button type="button" data-i="${i}" aria-label="${x.st} 방 계약하기">계약하기</button></dd>`;
  }).join('');
  sign5();
  $('wlog').innerHTML = Object.entries(log).reverse().map(([w, r]) => `<dt>${day2(w.slice(0, 10))}, ${w.slice(11)}</dt><dd><b>${brief(r.best)}</b>첫 도전 ${brief(r.first)}</dd>`).join('');
  $('wnext').textContent = nextLine() + ' 매주 새 문제로 기록을 이어 가세요.';
  $('wcal').hidden = !soon();
  $('wcal').textContent = soon() ? `${day2(soon())} 새 문제 알림을 캘린더에 추가` : '';
  $('wcaltold').textContent = '';
  office();
  $('wsrc').innerHTML = `AI의 말은 <a href="${Q_URL + WEEK.question.slug}">GenRank.com</a>이 ${day2(WEEK.week)}에 측정한 답변이에요. AI 이름을 누르면 GenRank.com의 그 동네 페이지가 열려요. 회사가 같으면 모두 같은 문제를 풀어요. 공유할 때 나오는 네모는 초록이 가장 덜 붐비는 방, 노랑이 두 번째, 검정이 가장 붐비는 방이에요.`;
  only('end'); scrollTo({ top: 0, behavior: 'instant' });
  if (seek) { $(seek).scrollIntoView({ block: 'start', behavior: 'instant' }); seek = ''; }
}
// 친구와 요일마다 비교한다
function versus(t) {
  const f = rival();
  $('duel').hidden = !f;
  if (!f) return;
  const at = (p, i) => p[i] === undefined ? null : five.days[i].trio[p[i]];
  const cell = (x, y) => x ? `<td>${x.st}<br>${y && x.over < y.over ? `<span class="free">${mins(x.over)}</span>` : mins(x.over)}</td>` : '<td>-</td>', sum = (h, a, b) => `<tr><th scope="row">${h}</th><td>${a}</td><td>${b}</td></tr>`;
  $('dutext').textContent = duel(t, f).text;
  $('dutable').innerHTML = `<thead><tr><th scope="col">요일</th><th scope="col">나</th><th scope="col">친구</th></tr></thead><tbody>${DAYS.slice(0, Math.max(picks5.length, f.picks.length)).map((d, i) => { const a = at(picks5, i), b = at(f.picks, i); return `<tr><th scope="row">${d}</th>${cell(a, b)}${cell(b, a)}</tr>`; }).join('')}${sum('혼잡 시간', `<b>${mins(t.total)}</b>`, `<b>${mins(f.total)}</b>`)}${sum('월세 합계', manwon(five.won - t.left), manwon(five.won - f.left))}</tbody>`;
}
// 원래 질문에 내 회사, 출근 시간, 월세를 더해 AI에게 다시 물어볼 질문을 만든다. 월세는 계약한 방, 아직이면 하루 평균 예산
const myAsk = () => askOf(WEEK.question.text, five.to, deal5 < 0 ? Math.floor(five.won / 5) : five.days[deal5].trio[picks5[deal5]].cost);
function reask() { $('rsrc').textContent = srcLine('이번 주 AI 답변', WEEK.src); $('rq').innerHTML = askHtml(myAsk()); $('rtold').textContent = ''; }
$('rcopy').onclick = async () => { try {
  await navigator.clipboard.writeText(askText(myAsk()));
  $('rtold').textContent = '질문을 복사했어요! 자주 쓰는 AI에 붙여 넣어 보세요.';
} catch {
  getSelection().selectAllChildren($('rq'));
  $('rtold').textContent = '질문을 선택했어요. 길게 눌러 복사해 주세요.';
} };
$('rhome').onclick = () => { home0(); openFind('home'); };
// 계약한 방: 1년 월세와 혼잡 시간, 방 보러 갈 때 탈 열차
function sign5() {
  for (const b of $('wlist').querySelectorAll('button')) {
    const on = +b.dataset.i === deal5;
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? '계약' : '계약하기';
  }
  $('wdeal').hidden = deal5 < 0; if (deal5 < 0) return;
  const l = picks5.map((k, i) => five.days[i].trio[k]), x = l[deal5], y = yearOf(l, deal5), v = y.vs, d = workday(), hour = n => `혼잡 시간은 ${n ? `${Math.abs(n)}시간 ${n > 0 ? '늘어요' : '줄어요'}` : '같아요'}`;
  $('wdeal').querySelector('dl').innerHTML = `<dt>1년 월세</dt><dd>${manwon(y.won)}</dd><dt>1년 혼잡 시간</dt><dd>${y.hours}시간</dd>`;
  $('wvs').textContent = !v ? l.length > 1 ? '최고의 선택! 타 본 방 중 가장 덜 붐비고 월세도 가장 싸요.' : '' : v.by === 'cheap' ? `가장 싼 ${v.st} 방보다 1년에 월세를 ${manwon(v.won)} 더 내고, ${hour(v.hours)}.` : v.won < 0 ? `가장 덜 붐빈 ${v.st} 방보다 1년에 월세를 ${manwon(-v.won)} 아끼고, ${hour(v.hours)}.` : `${v.st} 방이 ${v.won ? '더 싸고' : '월세는 같은데'} 덜 붐벼요. 한 번 더 비교해 보세요!`;
  $('wics').textContent = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 8:00, ${yk(x.st)} 출근 체험을 캘린더에 추가`;
  $('wtold2').textContent = '';
  $('wfind').href = agentUrl(yk(x.st)); $('wfind').textContent = `${yk(x.st)} 근처 부동산 찾기`;
  const own = WEEK.page.includes(x.st) && WEEK.offices.includes(five.to);
  $('wpage').hidden = !own;
  $('wpage').href = own ? `${BASE}from/${WEEK.slug[x.st]}/${WEEK.slug[five.to]}/` : BASE;
  $('wpage').textContent = `${x.st}에서 ${five.to}까지 구간별 인원 보기`;
}
$('wlist').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  deal5 = +b.dataset.i;
  sfx.play('stamp');
  keep5();
  sign5();
  reask();
  $('wdeal').scrollIntoView({ block: 'nearest', behavior: calmMotion ? 'auto' : 'smooth' });
};
$('wmsg').onclick = async () => {
  const x = five.days[deal5].trio[picks5[deal5]], text = agentText(yk(x.st), x.cost, yk(five.to), Math.round(tripOf(x.st, five.to, 1).ride));
  try { await navigator.clipboard.writeText(text); $('wtold2').textContent = '문자를 복사했어요! 마음에 드는 부동산에 붙여 넣어 보내세요.'; } catch { $('wtold2').textContent = text; }
};
$('wics').onclick = () => {
  rideIcs(five.days[deal5].trio[picks5[deal5]].st, five.to, 1);
  $('wtold2').textContent = ICS_SAID;
};
$('wsend').onclick = async () => {
  const url = new URL(dareLink(), location.href).href, text = dareText();
  if (navigator.share) { try { await navigator.share({ text: text + '\n' + url }); } catch { /* 보내기를 그만둠 */ } return; }
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    $('wtold').textContent = '결과와 링크를 복사했어요! 친구에게 붙여 넣어 보내세요.';
  } catch { $('wtold').textContent = '이 링크를 보내세요: ' + url; }
};
/* 이번 주 추천 동네 가운데 내 회사까지 가장 덜 붐비는 셋. 누르면 그 열차를 탄다 */
const rowsTo = (b, sl, more = []) => {
  const free = byAI(WEEK.ais, b, sl, tripOf).filter(r => r.best).map(r => ID(r.best.st));
  return [...new Set([...more, ...TOP.keys(), ...free])].filter(i => nm(i) !== b).map(i => ({ i, ...tripOf(nm(i), b, sl) })).sort((x, y) => x.over - y.over || x.peak - y.peak || x.ride - y.ride);
};
function office() {
  const b = five.to, l3 = rowsTo(b, 1).slice(0, 3); $('otitle').textContent = `${b}까지 가장 덜 붐비는 추천 동네`;
  $('offres').innerHTML = mapOf(l3.map(x => ({ st: nm(x.i), seg: rides.get(nm(x.i) + '>' + b).seg, over: x.over, text: `월 ${NET.st[x.i][3][1]}만`, note: `열차 ${Math.round(x.ride)}분<u>타 보기</u>`, attrs: `data-i="${x.i}"` })), b) + `<p class="small">동네를 누르면 아침 8시 열차를 타 볼 수 있어요. 숫자는 혼잡 시간이에요. 월세는 16~24㎡ 방의 중간값이에요.</p><p class="small gen">${genList(l3.map(x => nm(x.i)))}</p>`;
}
$('offres').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  run = false;
  made = null;
  src = +b.dataset.i;
  slot = 1;
  route = makeRoute(src, dst);
  ownRide();
};
$('mywork').onclick = () => { home0(); openFind('work'); };
$('whome').onclick = () => home0();
$('one3').onclick = () => { home0(); setKind('blind'); plan(); };
// 달리는 동안 이번 길에서 지금까지 끼인 시간
const soFar = () => s.legs.reduce((n, l, i) => n + (l.load > 100 && (i < s.i || s.done) ? l.min : l.load > 100 && i === s.i && s.phase === 'ride' ? l.min * clamp(s.t / phaseLen(s), 0, 1) : 0), 0);
const cardFile = () => new Promise(ok => $('card').toBlob(b => ok(new File([b], `고친말_${nm(src)}_${nm(dst)}.png`, { type: 'image/png' })), 'image/png'));
$('cshare').onclick = async () => {
  const f = await cardFile(), url = new URL(run ? dareLink() : linkOf(), location.href).href, text = run ? dareText() : made.ok ? `${word.ai}의 말이 맞는지 ${nm(src)}에서 ${nm(dst)}까지 게임으로 확인해 봤어요!` : `${josa(word.ai, '이', '가')} ${nm(src)}을 추천하며 한 말, 게임을 해 보고 바꿔 봤어요!`.replace(nm(src) + '을', josa(nm(src), '을', '를'));
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], text: text + '\n' + url }); } catch { /* 보내기를 그만둠 */ } return;
  }
  saveFile(f);
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    $('ctold').textContent = '이미지를 저장하고 링크를 복사했어요! 친구에게 함께 보내세요.';
  } catch { $('ctold').textContent = '이미지를 저장했어요. 링크: ' + url; }
};
const saveFile = f => {
  const u = URL.createObjectURL(f), x = document.createElement('a');
  x.href = u;
  x.download = f.name;
  x.click();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
};
$('csave').onclick = async () => { saveFile(await cardFile()); $('ctold').textContent = '이미지를 저장했어요!'; };
$('next3').onclick = () => { if (run) { picks5 = []; shook5 = -1; save5(); openDay(); } else choose(); };
$('hold').onclick = () => start(slot);
// 직접 버텨 보기
function start(sl) {
  run = false;
  setWay('hold');
  made = null;
  slot = sl;
  root.classList.add('riding');
  cv.style.transform = '';
  scrollTo({ top: 0, behavior: 'instant' });
  touch.clear();
  keys.clear();
  only('');
  layout();
  fresh(sl);
  $('skip').hidden = false;
  mode = 'ready';
  document.activeElement && document.activeElement.blur();
  $('armtxt').textContent = '체력'; toast($('one').checked ? '꾹 누르면 출발!' : '양쪽을 꾹 누르면 출발!', true, 99);
}
function finish() {
  mode = 'end'; root.classList.remove('riding'); toastT = 0; $('toast').className = '';
  const a = nm(src), b = nm(dst), c = tally(route, slot), cap = c.top[0] === '9' ? 154 : RULE.seats, n = people(c.peak, cap), out = s.done === 'missed' && passed(route, s.i);
  const watched = way === 'look';
  $('stamp').hidden = true;
  $('wkend').hidden = $('wkmore').hidden = $('office').hidden = $('reask').hidden = !run;
  $('duel').hidden = $('fixit').hidden = true;
  $('trio').after($('more3')); $('end').classList.remove('lost');
  $('cshare').textContent = run ? '도전장 보내기' : '친구에게 공유하기';
  $('oneway').hidden = run;
  if (run) return endWeek();
  $('myrooms').hidden = $('onebox').hidden = watched;
  $('mycard').hidden = $('trio').hidden = $('more3').hidden = !watched;
  $('pack').hidden = watched && !!word;
  $('send').hidden = watched && !!made;
  $('etitle').textContent = out ? (out.next ? `${out.last ? '하차' : '환승'} 실패! ${yk(out.next)}까지 갔어요` : `${yk(out.at)}에서 가장 늦게 내렸어요`) : s.done ? `${yk(b)} 도착!` : `${a}에서 ${b}까지`;
  $('eline').textContent = `${CLOCK[slot]}에 ${yk(a)}에서 타면 열차로 ${mins(c.ride)}, ` + (c.over ? mins(c.ride) === mins(c.over) ? '이동하는 내내 정원 초과예요.' : `그중 혼잡 시간은 ${mins(c.over)}이에요.` : '정원을 한 번도 넘지 않아요.');
  packOf($('pack'), n, cap); if (watched) endLook();
  $('epack').textContent = `가장 붐비는 구간은 ${lineName(c.top[7])} ${c.top[1]}에서 ${c.top[2]} 사이예요. ` + (n > cap ? watched && word ? `정원 ${cap}명인 칸에 ${n}명이 타요.` : `점 하나가 한 명이에요. 검은 점이 정원을 넘긴 ${n - cap}명이에요.` : n === cap ? '정원만큼 탔어요.' : `정원 ${cap}명보다 ${cap - n}명 적어요.`);
  const area = NET.st[src][1], line = r => `<b>월 ${comma(r[3])}만 원</b> 보증금 ${comma(r[2])}만<span>${[r[0] + ' ' + NET.kind[r[5]] + floorOf(r), size(r).replace('(', '\u2060('), r[7] ? r[7] + '년\u00a0지음' : '', day(r[1])].filter(Boolean).join(', ')}</span>`;
  const lost = s.done === 'missed' ? s.liked[s.liked.length - 1] : undefined, picks = s.done ? s.liked.filter(k => k !== lost) : [0, 1, 2, 3, 4, 5], seen = seenOf(s);
  $('rtitle').textContent = picks.length ? '어느 방을 계약할까요?' : s.liked.length ? '찜한 방을 놓쳤어요' : seen ? `찜하지 않은 방 ${seen}곳` : '방을 하나도 못 봤어요';
  if (!watched) $('rooms').innerHTML = picks.map(k => `<button type="button" class="room" data-k="${k}" aria-pressed="false">${line(s.rooms[k])}</button>`).join('')
    + (lost !== undefined ? `<div class="room lost">${line(s.rooms[lost])}<span>늦게 내린 사이 다른 사람이 먼저 계약했어요.</span></div>` : '')
    + (!s.liked.length && s.done ? s.rooms.slice(0, seen).map(r => `<div class="room">${line(r)}</div>`).join('') : '');
  $('deal').hidden = true;
  $('rnote').textContent = (!picks.length ? '여유가 있을 때 한 손을 떼고 하트를 꾹 누르면 찜할 수 있어요. ' : '') + `${area}에서 실제 계약된 방이라 지금은 구할 수 없어요. 보증금 3천만 원, 33㎡ 이하의 최근 월세 계약에서 고르고, 탈 때마다 바뀌어요.`;
  $('times').innerHTML = CLOCK.map((t, i) => {
    const o = tally(route, i).over;
    return `<button type="button" data-t="${i}" aria-pressed="${i === slot}">${t}<small>${o ? '혼잡 ' + mins(o) : '혼잡 없음'}</small></button>`;
  }).join('');
  saidOf(a); aiPart(b); next(a, b);
  // 네 주 동안 자주 나온 동네에, 이번 주 답마다 가장 덜 끼는 동네를 더한다
  const many = i => (WEEK.by[nm(i)] || { n: 0 }).n;
  const rows = rowsTo(b, slot, [src]);
  rowsNow = rows; $('knote').hidden = failed; $('ktitle').textContent = failed ? '' : `AI 추천 동네에서 ${b}까지`;
  $('rank').innerHTML = failed ? '' : mapOf(rows.map(x => ({ st: nm(x.i), seg: segOf(nm(x.i), b), over: x.over, me: x.i === src, text: `월 ${NET.st[x.i][3][1]}만`, note: many(x.i) ? genA(nm(x.i), `답변 ${many(x.i)}개`) : '내 선택' })), b, slot);
  only('end'); scrollTo({ top: 0, behavior: 'instant' });
}
// AI가 이 동네를 권하며 한 말
function saidOf(a) {
  const b = WEEK.by[a], q = b && b.said[0], L = linesAt(src); $('said').hidden = failed; if (failed) return;
  $('said').innerHTML = (way === 'look' && word ? '' : q ? `<h3>AI는 ${josa(a, '을', '를')} 이렇게 추천했어요</h3><blockquote>${esc(q.text)}</blockquote><p class="small">${esc(q.ai)}, ${day2(q.week)} 측정, <a href="${E_URL(b.slug)}">GenRank.com에서 ${a} 보기</a></p>` : `<h3>AI 답변 속 ${a}</h3>`)
    + `<p>${crowdLine(a, b ? b.n : 0, b ? b.crowd : 0, L, WEEK.weeks)}</p>` + (way === 'look' && word && b ? `<p class="small">AI의 말은 ${day2(word.week)}에 측정한 답변에서 한 문장을 가져왔어요. <a href="${E_URL(b.slug)}">GenRank.com에서 ${a} 보기</a></p>` : '');
}
// 이번 주 AI 답 여섯을 내 회사까지의 열차로 견준다
function aiPart(b) {
  const rows = byAI(WEEK.ais, b, slot, tripOf), go = (p, ai) => `<button type="button" data-ai="${esc(ai)}" data-st="${p.st}"${p.st === nm(src) ? ' class="me"' : ''}>${p.st}</button><b${p.over < 1 ? ' class="free"' : ''}>${mins(p.over)}</b><small>${genA(p.st, 'GenRank.com')}</small>`;
  $('atitle').textContent = failed ? '이번 주 AI 답변을 불러오지 못했어요' : '어느 AI의 추천이 가장 덜 붐빌까요?';
  $('aitable').innerHTML = failed ? `<p>역을 직접 골라 플레이할 수 있어요. AI 답변까지 비교하려면 다시 시도해 주세요.</p><button type="button" class="line" data-reload>다시 시도</button>` : `<p>${verdict(rows, b)}</p><table class="aitab"><thead><tr><th scope="col">AI</th><th scope="col">첫 번째 추천</th><th scope="col">추천 중 가장 덜 붐비는 동네</th></tr></thead><tbody>`
    + rows.map(r => `<tr><th scope="row">${esc(r.ai)}</th>` + (r.first ? `<td>${go(r.first, r.ai)}</td><td>${r.best.i ? go(r.best, r.ai) : '첫 번째 추천과 같아요'}</td>` : `<td colspan="2">${r.n ? '회사 동네만 추천했어요' : '이번 주에는 추천한 동네가 없어요'}</td>`) + '</tr>').join('')
    + `</tbody></table><p class="small">숫자는 혼잡 시간이에요. 동네를 누르면 그 열차를 탈 수 있어요. 출처: <a href="${Q_URL + WEEK.question.slug}">GenRank.com</a>, ${day2(WEEK.week)} 측정</p>`;
}
$('aitable').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('reload' in b.dataset) return location.reload();
  src = ID(b.dataset.st);
  route = makeRoute(src, dst);
  ownRide(b.dataset.ai);
};
// 결과 뒤에 할 일
const linkOf = () => {
  const a = nm(src), b = nm(dst), own = WEEK.page.includes(a) && WEEK.offices.includes(b), t = slot === 1 ? '' : 't=' + slot;
  return own ? `${BASE}from/${WEEK.slug[a]}/${WEEK.slug[b]}/${t && '?' + t}` : `${BASE}?from=${encodeURIComponent(a)}&to=${encodeURIComponent(b)}${t && '&' + t}`;
};
function workday() {
  const d = new Date(Date.now() + 9 * 36e5);
  do d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() % 6 === 0 || d.getUTCMonth() + d.getUTCDate() === 1); // 주말과 1월 1일은 건너뛴다
  return d;
}
function next(a, b) {
  const d = workday(), own = WEEK.page.includes(a) && WEEK.offices.includes(b);
  $('ics').classList.toggle('main', way === 'look' && !mine);
  $('todoline').textContent = `${a} 방을 보러 가기 전에, 아침 ${CLOCK[slot]} 열차를 한 번 타 보세요.`;
  $('ics').textContent = `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${CLOCK[slot]}, ${yk(a)} 출근 체험을 캘린더에 추가`;
  $('told').textContent = '';
  $('page').hidden = !own; $('page').href = linkOf(); $('page').textContent = `${a}에서 ${b}까지 구간별 인원 보기`;
}
const ICS_SAID = '캘린더 파일을 저장했어요. 파일을 열면 일정이 추가돼요. 쉬는 날이면 날짜를 바꿔 주세요.';
function rideIcs(a, b, sl) {
  const r = makeRoute(ID(a), ID(b)), d = workday().toISOString().slice(0, 10).replace(/-/g, ''), p = n => String(n).padStart(2, '0'), [h, m] = CLOCK[sl].split(':').map(Number), e = h * 60 + m + Math.ceil(r.total / 60), at = (x, y) => `TZID=Asia/Seoul:${d}T${p(x)}${p(y)}00`, c = tally(r, sl);
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//commute-train//KO', 'BEGIN:VEVENT', `UID:${d}-${ID(a)}-${ID(b)}-${sl}@commute-train`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;${at(h, m)}`, `DTEND;${at(Math.floor(e / 60), e % 60)}`, `SUMMARY:${a}에서 ${b}까지 출근 체험`, `LOCATION:${yk(a)}`, `DESCRIPTION:평균으로는 ${c.top[1]}${batchim(c.top[1]) ? '과' : '와'} ${c.top[2]} 사이가 가장 붐벼요. 방을 보러 가기 전에 한 번 이용해 보세요.`, 'END:VEVENT', 'END:VCALENDAR'];
  saveFile(new File([L.join('\r\n')], `출근열차_${a}_${b}.ics`, { type: 'text/calendar' }));
}
$('ics').onclick = () => { rideIcs(nm(src), nm(dst), slot); $('told').textContent = ICS_SAID; };
$('wcal').onclick = () => {
  const d = nextOn(WEEK.week).replace(/-/g, ''), url = new URL(weekLink(), location.href).href;
  saveFile(new File([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//commute-train//KO', 'BEGIN:VEVENT', `UID:${d}-week@commute-train`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=Asia/Seoul:${d}T090000`, `DTEND;TZID=Asia/Seoul:${d}T091000`, 'SUMMARY:자취방 계약 전에 출근부터: 새 문제', `DESCRIPTION:이번 주 AI 추천으로 만든 새 문제예요. ${url}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], '출근부터_새문제.ics', { type: 'text/calendar' }));
  $('wcaltold').textContent = '캘린더 파일을 저장했어요. 파일을 열면 알림 일정이 추가돼요.';
};
$('send').onclick = async () => {
  const c = tally(route, slot), url = new URL(linkOf(), location.href).href, text = `${nm(src)}에서 ${nm(dst)}까지 ${CLOCK[slot]} 열차, ${c.top[1]}에서 ${c.top[2]} 사이에는 한 칸에 ${people(c.peak, seatsOf(c.top[0]))}명이 타요. 끝까지 갈 수 있나요?`;
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* 보내기를 그만둠 */ } return; }
  try {
    await navigator.clipboard.writeText(text + '\n' + url);
    $('told').textContent = '링크를 복사했어요! 친구에게 붙여 넣어 보내세요.';
  } catch { $('told').textContent = '이 링크를 보내세요: ' + url; }
};
// 고른 방을, 회사까지 덜 붐비는 AI 추천 동네(내가 가장 덜 붐비면 더 붐비는 동네)의 비슷한 크기 방과 견준다
let rowsNow = [];
function deal(r) {
  const b = band(r), me = rowsNow.find(x => x.i === src), others = rowsNow.filter(x => x.i !== src), low = others[0], here = Math.round(level(r) - NET.st[src][3][b]);
  const more = low && me.over - low.over >= 1, T = more ? low : [...TOP.keys()].map(i => others.find(x => x.i === i)).find(x => x && x.over - me.over >= 1);
  const own = here ? `${nm(src)} 쪽 비슷한 크기의 방보다 월 ${Math.abs(here)}만 원 ${here < 0 ? '싸요' : '비싸요'}.` : `${nm(src)} 쪽 비슷한 크기의 방과 월세가 같아요.`;
  let a, c, say;
  if (T) {
    const save = Math.round((NET.st[T.i][3][b] - level(r)) * 12), h = Math.round(Math.abs(me.over - T.over) * YEAR / 60), t = nm(T.i), each = won(Math.abs(save) / h);
    a = [save < 0 ? '1년에 더 내는 월세' : '1년에 아끼는 월세', comma(Math.abs(save)) + '만 원'];
    c = [more ? '1년에 늘어나는 혼잡 시간' : '1년에 줄어드는 혼잡 시간', h + '시간'];
    say = `${t}의 비슷한 크기 방과 비교했어요. ` + (more ? (save > 0 ? `붐비는 열차를 1시간 이용할 때마다 ${each}을 아끼는 셈이에요.` : save ? '그쪽이 더 싸고 덜 붐벼요. 다른 방도 확인해 보세요!' : '월세는 같은데 그쪽이 덜 붐벼요.') : save < 0 ? `혼잡 시간을 1시간 줄이는 데 ${each}을 쓰는 셈이에요.` : save ? '최고의 선택! 더 싸고 덜 붐비는 방이에요.' : '좋은 선택! 월세는 같은데 덜 붐비는 방이에요.');
  } else {
    a = ['1년 월세', comma(r[3] * 12) + '만 원'];
    c = ['1년 혼잡 시간', Math.round(me.over * YEAR / 60) + '시간'];
    say = 'AI가 추천한 다른 동네와 혼잡 시간이 비슷해서, 월세만 보고 골라도 돼요.';
  }
  $('deal').innerHTML = `<dl><dt>${a[0]}</dt><dd>${a[1]}</dd><dt>${c[0]}</dt><dd>${c[1]}</dd></dl><p>${say}</p><p>${own}</p>`;
  $('deal').hidden = false;
  $('deal').scrollIntoView({ block: 'nearest', behavior: calmMotion ? 'auto' : 'smooth' });
}
$('rooms').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const x of $('rooms').querySelectorAll('button')) x.setAttribute('aria-pressed', x === b);
  deal(s.rooms[+b.dataset.k]);
};
const kindOf = () => failed || own ? 'own' : inWeek && five ? 'week' : 'blind';
function home0() {
  if (run) { run = false; src = base5; } mode = 'title';
  setWay('look');
  only('start');
  layout();
  plan();
}
/* 역 고르기 */
function plan() {
  if (helloOn()) return hello();
  for (const [id, i, t] of [['ph', src, '집 근처 역'], ['pw', dst, kindOf() === 'own' ? '회사 근처 역' : '내 회사에서 가까운 역']]) {
    $(id).innerHTML = `<small>${t}</small>${nm(i)}`;
    $(id).className = nm(i).length > 6 ? 'sm' : '';
  }
  const same = src === dst, kind = kindOf();
  $('alt').disabled = false;
  const blind = kind !== 'own', wk = kind === 'week';
  const going = wk && picks5.length > 0;
  $('wkbox').hidden = !going;
  $('ends').hidden = going;
  $('back5').hidden = wk || !five;
  $('rule').innerHTML = wk && !going ? how5(five) : '';
  // 처음 온 사람에게는 시작 단추 하나만 권한다. 다른 방식은 한 번 해 본 뒤에 보인다
  const first = wk && !going && !Object.keys(log).length;
  if (wk) {
    const t = stateOf(five, picks5);
    tiles('wtiles', t, t.done ? -1 : picks5.length);
    gauges('wgauge', t);
    $('wgauge').hidden = t.done;
    $('lead').textContent = lead5();
  } else if (inWeek && !own) $('lead').textContent = failed ? LEAD.own : LEAD.none;
  $('ph').hidden = $('via').hidden = blind; $('ends').className = 'pick' + (blind ? ' one' : '');
  $('ride').dataset.to = wk ? five.to : '';
  $('ride').disabled = same && !blind;
  $('ride').textContent = wk ? stateOf(five, picks5).done ? '월요일부터 다시 도전' : `${DAYS[picks5.length]}요일 출근 시작` : blind ? '게임 시작' : `${nm(src)}에서 ${CLOCK[slot]} 열차 타기`;
  $('alt').hidden = failed || first;
  // 다시 온 사람에게는 적어 둔 방을 먼저 보여 준다
  const rows = wk ? visitRows(visits, five.to, (st, to) => tripOf(st, to, 1)) : [];
  $('seen').hidden = $('vgo').hidden = false;
  if (rows.length) $('seen').innerHTML = `<small>${rows.length > 1 ? `보러 갈 방 ${rows.length}곳 중 가장 덜 붐비는 곳` : '보러 갈 방 1곳'}</small>${rows[0].st}, 혼잡 시간 ${mins(rows[0].over)}`;
  $(rows.length ? 'vgo' : 'seen').hidden = true;
  $('fresh').hidden = !first || late;
  $('alt').textContent = going ? '회사 바꾸기' : wk ? '한 문제만 풀기' : blind ? '동네 직접 고르기' : '한 문제만 풀기';
  if (same && blind) { src = WORK.concat([...TOP.keys()]).find(i => i !== dst); }
  else if (same) { $('via').textContent = '집과 회사 역이 같아요. 다른 역을 골라 주세요.'; return; }
  route = makeRoute(src, dst);
  const c = tally(route, slot), ks = route.seg.map(x => x[7]).filter((k, i, l) => k !== l[i - 1]);
  $('via').innerHTML = ks.map(k => badge(k[0]) + (k === '9급' ? '급행' : '')).join('') + `<span>열차 ${Math.round(c.ride)}분, 가장 붐빌 때 한 칸에 ${people(c.peak, c.top[0] === '9' ? 154 : RULE.seats)}명</span>`;
  if (W) busy(); lift0();
}
// 첫 화면에서는 아래 판에 가리지 않게 그림을 올려, 노란 패딩을 입은 내가 보이게 한다
let liftAt = '';
function lift0() {
  const a = $('stage').getBoundingClientRect(), b = $({ day: 'day', shake: 'shake' }[mode] || 'start').getBoundingClientRect();
  // 가로로 돌리면 판이 옆에 오므로 올리지 않는다
  liftAt = cv.style.transform = (mode === 'title' || mode === 'day' || mode === 'shake' || mode === 'hello') && b.height && b.top > a.top ? `translateY(${-Math.max(0, Math.round((a.bottom - b.top) / 2))}px)` : '';
}
let who = 'home', tab = '';
function list() {
  const q = $('q').value.replace(/\s|역$/g, ''), row = (i, L, note) => `<button type="button" data-i="${i}">${stName(i, L)}${note ? `<small>${note}</small>` : ''}</button>`, ln = i => linesAt(i).join(', ') + '호선';
  $('tabs').innerHTML = `<button type="button" data-t="" aria-pressed="${!q && !tab}">${who !== 'work' && TOP.size ? 'AI 추천' : '빠른 선택'}</button>` + Object.keys(NET.order).map(L => `<button type="button" data-t="${L}" aria-label="${L}호선" aria-pressed="${!q && tab === L}">${badge(L)}</button>`).join('');
  let h;
  if (q) {
    const all = [...new Set(Object.values(NET.order).flat())], at = i => Math.min(...[nm(i), stName(i, '4')].map(n => (n.indexOf(q) + 99) % 99));
    h = all.filter(i => nm(i).includes(q) || stName(i, '4').includes(q)).sort((a, b) => at(a) - at(b) || nm(a).length - nm(b).length).map(i => row(i, nm(i).includes(q) ? '' : '4', ln(i))).join('') || `<p>「${q.replace(/[<&]/g, '')}」 역을 찾을 수 없어요. 서울 1~9호선 역만 고를 수 있어요.</p>`;
  }
  else if (tab) h = NET.order[tab].map(i => {
    const o = linesAt(i).filter(x => x !== tab);
    return row(i, tab, o.length ? o.join(', ') + '호선 환승' : '');
  }).join('');
  else h = who !== 'work' ? [...TOP].map(([i, k]) => row(i, '', `최근 4주 답변 ${k}개`)).join('') || '<p>역 이름을 입력하거나 위에서 호선을 골라 주세요.</p>' : WORK.map(i => row(i, '', ln(i))).join('');
  $('list').innerHTML = h; $('list').scrollTop = 0;
}
function openFind(w) {
  who = w;
  tab = '';
  $('q').value = '';
  $('ftitle').textContent = { home: '집에서 가까운 역', work: '내 회사에서 가까운 역', visit: '보러 갈 방에서 가까운 역' }[w];
  only('find');
  list();
  if (matchMedia('(pointer:fine)').matches) $('q').focus();
}
function closeFind() {
  if (who === 'visit') { showVisit(); $('vst').focus({ preventScroll: true }); return; }
  only('start');
  const b = $(who === 'home' ? 'ph' : 'pw');
  (b.hidden || b.closest('[hidden]') ? $('alt') : b).focus({ preventScroll: true });
}
// 보러 갈 방 적어 두기. 연 자리(첫 화면이나 결과)로 돌아간다
let vAt = -1, vBack = 'start';
function drawVisit(told = '') {
  const b = nm(dst), rows = visitRows(visits, b, (st, to) => tripOf(st, to, 1)), full = visits.length >= VISITS;
  $('vtitle').textContent = `보러 갈 방, ${b}까지`;
  $('vline').textContent = visitLine(rows);
  $('vlist').innerHTML = rows.map(x => {
    const mid = NET.st[ID(x.st)][3]?.[1], n = WEEK.by[x.st]?.n;
    return `<li><b>${x.st}<em>${mins(x.over)}</em></b><p>월세 ${manwon(x.won)}, ${x.here ? '회사와 같은 역' : `열차 ${Math.round(x.ride)}분`}</p>${mid ? `<p>이 동네 월세 중간값 ${manwon(mid)}</p>` : ''}<div>${n ? genA(x.st, `GenRank.com 답변 ${n}개`) : ''}<a href="${agentUrl(yk(x.st))}" target="_blank" rel="noopener">부동산 찾기</a>${x.here ? '' : `<button type="button" data-go="${x.i}" aria-label="${x.st}에서 ${b}까지 타 보기">타 보기</button>`}<button type="button" data-del="${x.i}" aria-label="${x.st} 월세 ${x.won}만 원 방 지우기">지우기</button></div></li>`;
  }).join('');
  $('vst').innerHTML = `<small>가까운 역</small>${vAt < 0 ? '역 고르기' : nm(vAt)}`;
  $('vform').hidden = full;
  $('vtold').textContent = told;
}
function showVisit() { drawVisit(); only('visit'); }
function openVisit(at = -1) { vBack = mode === 'end' ? 'end' : 'start'; vAt = at; $('vwon').value = ''; showVisit(); }
const countVisits = () => { $('vgo').textContent = visits.length ? `보러 갈 방 ${visits.length}곳` : '보러 갈 방 비교'; };
const saveVisits = l => { visits = l; store.set({ ...store.get(), visits }); countVisits(); };
$('seen').onclick = $('vgo').onclick = $('vgo5').onclick = () => openVisit();
$('vkeep').onclick = () => openVisit(src);
$('vclose').onclick = () => { if (vBack === 'end') only('end'); else home0(); };
$('vst').onclick = () => openFind('visit');
$('vform').onsubmit = e => {
  e.preventDefault();
  const n = wonOf($('vwon').value);
  if (vAt < 0) return drawVisit('방에서 가까운 역을 골라 주세요.');
  if (!n) { drawVisit('월세를 숫자로 적어 주세요. 예: 55'); return $('vwon').focus(); }
  const l = addVisit(visits, { st: nm(vAt), won: n });
  if (l === visits) return drawVisit('이미 적어 둔 방이에요.');
  saveVisits(l); vAt = -1; $('vwon').value = ''; drawVisit(); $('visit').scrollTop = 0;
};
$('vlist').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.del) { saveVisits(visits.filter((_, i) => i !== +b.dataset.del)); drawVisit(); return $('vtitle').parentElement.querySelector('button').focus(); }
  src = ID(visits[+b.dataset.go].st); route = makeRoute(src, dst); run = false; setKind('own'); ownRide();
};
countVisits();
$('ph').onclick = () => openFind('home');
$('pw').onclick = () => openFind('work');
$('fclose').onclick = closeFind;
$('q').oninput = list;
$('find').addEventListener('keydown', e => {
  if (e.key === 'Escape') closeFind();
  if (e.key === 'Enter' && e.target === $('q')) {
    const b = $('q').value && $('list').querySelector('button');
    if (b) b.click();
  }
});
$('tabs').onclick = e => {
  const b = e.target.closest('button');
  if (b) {
    tab = b.dataset.t;
    $('q').value = '';
    const x = $('tabs').scrollLeft;
    list();
    $('tabs').scrollLeft = x;
  }
};
$('list').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (who === 'visit') { vAt = +b.dataset.i; return closeFind(); }
  if (who === 'home') { src = +b.dataset.i; setKind('own'); } else {
    setOffice(+b.dataset.i);
    used.clear();
    store.set({ ...store.get(), to: nm(dst) });
  }
  plan();
  closeFind();
};
$('ride').onclick = () => mode === 'hello' ? helloNext() : ({ week: go5, own: ownRide, blind: choose })[kindOf()]();
// 고르는 방식이 바뀌면 첫 화면의 설명도 맞춘다
// 새 답변을 두 주째 못 받았는지. 그때는 「매주 월요일 새 문제」라고 말하지 않는다
const late = !!WEEK.week && Date.now() - Date.parse(WEEK.week) > 11 * 864e5;
const LEAD = { blind: 'AI 추천만 보고 가장 덜 붐비는 방을 맞혀 보세요! 방을 고르면 아침 8시 열차가 출발해요.', own: '살고 싶은 동네에서 회사까지 아침 8시 열차를 타 보세요!', none: '이 역은 이번 주 5일 문제가 없어요. AI 추천만 보고 가장 덜 붐비는 방을 맞혀 보세요!' };
// 도전 링크로 들어왔으면 친구의 기록. 같은 주, 같은 회사일 때만 비교한다
let VS = readCode(ask.get('vs')); const vsTo = nm(dst);
const rival = () => {
  if (!VS || !five || five.to !== vsTo || VS.week !== WEEK.week) return null;
  const c = readCode(ask.get('vs'), five);
  return c && { picks: c.picks, ...stateOf(five, c.picks) };
};
function lead5() {
  const r = log[logKey()], past = Object.keys(log).filter(w => w.slice(11) === five.to && w.slice(0, 10) < WEEK.week).pop();
  const f = rival(); if (f) return `친구 기록은 ${brief(f)}! 같은 문제로 도전해 보세요.${r ? ` 내 최고 기록은 ${brief(r.best)}.` : ''}`;
  if (VS && VS.week < WEEK.week && five.to === vsTo && !r && !picks5.length) return '지난 문제로 보낸 도전장이에요. 이번 주 새 문제에 도전해 보세요!';
  if (r && !(picks5.length && !stateOf(five, picks5).done)) return `이번 주 ${r.best.why ? '기록은' : '최고 기록은'} ${brief(r.best)}! ${nextLine()}`;
  if (!r && !picks5.length && past) return `새 문제가 나왔어요! 지난 최고 기록은 ${brief(log[past].best)}.`;
  return !r && !picks5.length && old && old.week && old.week < WEEK.week ? `새 문제가 나왔어요! ${pitch5(five)}` : pitch5(five);
}
function setKind(k) {
  if (kindOf() !== k && LEAD[k]) $('lead').textContent = LEAD[k];
  own = k === 'own';
  inWeek = k === 'week';
}
$('alt').onclick = () => {
  const k = kindOf();
  if (k === 'blind') return openFind('home');
  if (k === 'week' && picks5.length) return openFind('work');
  setKind('blind');
  plan();
};
$('back5').onclick = () => { setKind('week'); plan(); };
$('times').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (way === 'hold') start(+b.dataset.t);
  else { made = null; slot = +b.dataset.t; trio = mine = null; look(slot); }
};
$('again').onclick = () => way === 'hold' ? start(slot) : look(slot);
$('other').onclick = home0;
$('skip').onclick = () => {
  if (mode === 'shake') return endShake();
  if (mode === 'ride' || mode === 'ready') way === 'look' ? arrive() : finish();
};
// 첫 화면 뒤에서 혼자 타고 가는 사람
const demo = () => s.phase === 'door' || (s.gap < .6 && s.arm > .4) ? 1 : 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now;
  sfx.air(mode === 'ride' && s.phase === 'ride' ? 1 : 0, s && (mode === 'ride' || mode === 'hello') ? load() / s.legs[s.i].cap * 100 : 0);
  sfx.music(!document.hidden && mode !== 'ride' && mode !== 'hello' && mode !== 'shake' && mode !== 'ready' && mode !== 'out');
  if (!W || !s || mode === 'pick' || mode === 'open' || mode === 'fix' || mode === 'end') return;
  clock += dt;
  let p = press();
  if (mode === 'ready' && p) {
    mode = 'ride';
    toast(tally(route, slot).peak < RULE.calm ? '한산해요! 방을 둘러보세요' : '사람들이 몰려와요! 꾹 누르세요', true, 1.2);
  }
  const live = mode === 'ride' || mode === 'title';
  if (mode === 'title') p = demo();
  if (live) {
    const i = s.i, ph = s.phase; acc += dt;
    while (acc >= 1 / 120) {
      acc -= 1 / 120;
      if (s.look) glide(s, 1 / 120);
      else step(s, p, 1 / 120, like);
      if (s.done) break;
    }
    if (s.i !== i || s.phase !== ph) {
      sign();
      if (s.look && s.i === peakAt && s.phase === 'ride') toast(`최고 혼잡 구간! ${load()}명`, load() <= s.legs[s.i].cap, 1.3);
      if (s.phase === 'swap') {
        toast(`${s.legs[s.i].key.length > 1 && s.legs[s.i].line === '2' ? '2호선 지선' : lineName(s.legs[s.i].key)}으로 환승!`, true, 1.4);
        if (mode === 'ride') sfx.change();
        crowd = [];
        leaving = [];
        cnt = already(.6);
      } else if (s.phase === 'door' && ph === 'ride') { swapSome(); if (mode === 'ride') sfx.play('door'); }
    }
    if (s.got) {
      s.got = 0;
      if (mode === 'ride') toast(`찜 완료! ${s.liked.length < RULE.likes ? `${RULE.likes - s.liked.length}곳 더 찜할 수 있어요` : '세 곳을 모두 골랐어요'}`, true, 1);
    }
    if (s.event) {
      s.event = 0;
      if (mode === 'ride') toast(s.shoved < 3 ? `밀려났어요! 남은 기회 ${3 - s.shoved}번` : '기회를 모두 썼어요!');
      me.tx -= W * .07;
    }
    if (s.phase !== 'swap') {
      boardT += dt;
      const n = load(), every = s.look ? .006 : s.phase === 'door' ? Math.max(.012, .5 / Math.max(1, Math.abs(wantOf(n) - crowd.length))) : .03;
      cnt += (n - cnt) * Math.min(1, dt * 7);
      while (boardT > every) { boardT -= every; if (!board(n)) { boardT = 0; break; } }
    }
    if (run && mode === 'ride') {
      const v = Math.round((before + soFar()) * 10) / 10;
      quota('tquota', v);
      if (v > five.limit && !crossed) { crossed = true; toast(`혼잡 시간 ${five.limit}분 초과!`, false, 1.4); }
    }
    if (s.done) {
      if (mode === 'title') busy();
      else {
        mode = 'out';
        setTimeout(() => mode === 'out' && (s.look ? arrive : finish)(), s.done === 'missed' ? 900 : 700);
        if (s.done === 'arrived') toast(`${yk(nm(dst))} 도착!`, true, 2);
      }
    }
  }
  if (mode === 'shake') shakeStep(dt);
  if (mode === 'hello') helloStep(dt);
  me.x += (me.tx - me.x) * Math.min(1, dt * (grip ? 14 : mode === 'hello' ? 3 : 6));
  const moving = live && s.phase === 'ride', sway = calmMotion || !moving ? 0 : Math.sin(clock * 3.1) * .22;
  crowdStep(s.gap, dt, sway, s.phase !== 'door'); draw(s, dt, s.holding > 0 && live);
  if (mode === 'shake') roofOver(roof, grip.push);
  const l = s.legs[s.i]; $('count').textContent = mode === 'shake' ? '?명' : Math.round(cnt) + '명';
  $('dot').style.left = (s.phase === 'ride' ? clamp(s.t / phaseLen(s), 0, 1) * 100 : 0) + '%';
  $('fill').style.transform = `scaleX(${s.arm})`;
  $('arm').classList.toggle('out', s.spent);
  $('armtxt').textContent = s.spent ? '손을 떼고 회복!' : '체력';
  [...$('lives').children].forEach((x, i) => x.classList.toggle('off', i >= 3 - s.shoved));
  $('pads').classList.toggle('lift', mode === 'ride' && s.spent && p > 0);
  $('pads').classList.toggle('now', mode === 'ready' || (mode === 'ride' && !s.spent && (s.phase === 'door' || (s.phase === 'ride' && phaseLen(s) - s.t < .35))));
  const full = s.liked.length >= RULE.likes, has = s.liked.includes(roomAt(s)), b = $('like');
  b.style.setProperty('--p', has || full ? 1 : s.like); b.classList.toggle('done', full || has);
  b.classList.toggle('now', mode === 'ride' && !full && !has && s.phase === 'ride' && s.gap > .62 && s.arm > .3);
  const t = has ? '찜함' : `찜 ${s.liked.length}/${RULE.likes}`;
  if ($('liked').textContent !== t) $('liked').textContent = t;
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
}
new ResizeObserver(() => {
  layout();
  if (!s) plan();
  lift0();
  me.y = H / 2;
  if (s) me.tx = me.x = W / 2 + 14 - s.shoved * W * .07;
  if (s && grip) settle();
}).observe($('stage'));
if (late) $('old').textContent = '. 새 답변을 아직 받지 못해 지난 답변을 보여 줘요';
$('meter').classList.remove('wait');
setOffice(dst);
if (VS && first5 && picks5.join('') === VS.picks.join('')) VS = null; /* 내가 보낸 링크를 내가 연 때 */ if (s) plan();
if (failed) $('src').textContent = '이번 주 AI 답변을 불러오지 못했어요. 역을 직접 골라 플레이할 수 있어요.';
requestAnimationFrame(frame);
if (ask.has('debug')) window.__ride = { get s() { return s; }, get mode() { return mode; }, get route() { return route; }, get trio() { return trio; }, get five() { return five; }, get picks() { return picks5; }, get crowd() { return crowd; }, get shook() { return shook5; }, finish };
}
})();
