// 5일 출근의 판정과 결과. 문제는 five.js가 만든다
const DAYS = ['월', '화', '수', '목', '금'], tenth = n => Math.round(n * 10) / 10;
// 금요일까지 가는 길마다 끼인 시간. 적은 것부터
function waysOf(wk) {
  const out = []; (function go(i, left, total) { if (left < 0 || total > wk.limit) return; if (i === 5) return out.push(total); for (const x of wk.days[i].trio) go(i + 1, left - x.cost, tenth(total + x.over)); })(0, wk.won, 0);
  return out.sort((a, b) => a - b);
}
// 고른 방 번호들 → 쌓인 시간, 남은 월세 예산(만 원), 날마다의 등급, 끝난 까닭(time 한도를 넘음, won 다음 날 월세가 모자람)
function stateOf(wk, picks) {
  let total = 0, left = wk.won; const marks = picks.map((k, i) => { const l = wk.days[i].trio, v = l[k].over, o = l.map(x => x.over); total = tenth(total + v); left -= l[k].cost; return v - Math.min(...o) < 1 ? 'low' : Math.max(...o) - v < 1 ? 'high' : 'mid'; });
  const next = wk.days[picks.length], why = total > wk.limit ? 'time' : next && Math.min(...next.trio.map(x => x.cost)) > left ? 'won' : '';
  return { total, left, marks, last: picks.length - 1, why, done: !!why || !next };
}
const squares = marks => marks.map((m, i) => DAYS[i] + { low: '🟩', mid: '🟨', high: '⬛' }[m]).join(' ');
// 주와 회사마다 첫 도전과 최고 기록을 남긴다. 성공끼리는 혼잡 시간이 짧은 쪽, 실패끼리는 멀리 간 쪽이 낫다
const failDay = t => t.last + (t.why === 'won' ? 1 : 0);
const beats = (a, b) => !b || (!a.why !== !b.why ? !a.why : a.why ? failDay(a) > failDay(b) : a.total < b.total);
function record(log, key, t) {
  const r = { total: t.total, last: t.last, why: t.why }, w = log[key] || {};
  return Object.fromEntries(Object.entries({ ...log, [key]: { first: w.first || r, best: beats(r, w.best) ? r : w.best } }).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-12));
}
const brief = r => r.why ? `${DAYS[failDay(r)]}요일 실패` : `5일 성공, 혼잡 ${mins(r.total)}`;
// 고른 방을 추천한 그 답변에서, 회사까지 더 덜 붐비는 동네. 이미 가장 덜 붐비면 st가 비어 있다
function altOf(ais, ai, st, to, over) {
  const a = ais.find(x => x.ai === ai), l = a ? [...new Set(a.places.map(p => p.st))].filter(x => x !== to).map(x => ({ st: x, over: tenth(over(x)) })).sort((x, y) => x.over - y.over) : [], me = l.find(x => x.st === st);
  return me ? { n: l.length, st: me.over - l[0].over >= 1 ? l[0].st : '', over: l[0].over } : null;
}
// 계약한 방의 1년. 더 덜 붐빈 방이 있으면 그 방과, 내가 가장 덜 붐비면 가장 싼 방과 비교한다. won과 hours는 비교한 방보다 더 내거나 늘어나는 만큼
const YEAR = 245;
function yearOf(l, k) {
  const me = l[k], hours = m => Math.round(m * YEAR / 60) || 0, calm = [...l].sort((a, b) => a.over - b.over || a.cost - b.cost)[0], cheap = [...l].sort((a, b) => a.cost - b.cost || a.over - b.over)[0];
  const by = me.over - calm.over >= 1 ? 'calm' : me.cost > cheap.cost ? 'cheap' : '', v = { calm, cheap }[by];
  return { won: me.cost * 12, hours: hours(me.over), vs: v ? { st: v.st, by, won: (me.cost - v.cost) * 12, hours: hours(me.over - v.over) } : null };
}
