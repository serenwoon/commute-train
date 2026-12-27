// 닷새 출근의 판정. 문제는 scripts/lib/five.mjs가 주마다 만들어 data/week.json에 싣는다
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
