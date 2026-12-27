// 닷새 출근의 문제 만들기. 회사 다섯, 날마다 방 셋, 닷새 동안 쓸 월세 예산과 끼이는 시간의 한도
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const { three, deckOf, tenth } = new Function(read('src/words.js') + read('src/pick.js') + read('src/week5.js') + ';return { three, deckOf, tenth };')();
// 같은 글자를 넣으면 언제나 같은 차례로 나오는 난수. 그 주에는 모두가 같은 문제를 받는다
function seeded(text) {
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// 방값은 실제로 계약된 월세(만 원) 그대로 쓴다. 보증금은 예산에 넣지 않으므로 1,000만 원 이하인 방끼리만 견준다
const fair = r => r[2] <= 1000 && r[3] >= 25 && r[3] <= 130;
// 월요일은 첫 회사(강남), 나머지 나흘은 그 주의 차례대로. 한 번 본 동네와 말은 그 주에 다시 내지 않는다
export function weekOf(ais, offices, over, lines, rooms, key) {
  const rnd = seeded('닷새 ' + key), rest = offices.slice(1); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  const days = [], seen = new Set();
  for (const to of [offices[0], ...rest]) {
    if (days.length === 5) break;
    const l = three(deckOf(ais, to, lines).filter(x => !seen.has(x.st) && !seen.has(x.said) && rooms(x.st).some(fair)), st => over(st, to), new Set(), rnd); if (!l) continue;
    for (const x of l) seen.add(x.st).add(x.said); days.push({ to, trio: l.map(x => ({ ...x, over: tenth(over(x.st, to)) })) });
  }
  return days.length < 5 ? null : priced(days, st => rooms(st).filter(fair), rnd);
}
// 예산과 한도 맞추기: 그 동네에서 실제로 계약된 방을 뽑되, 싼 방만 고르면 한도를 넘고 덜 끼는 방만 고르면 주중에 예산이 떨어지게 한다.
// 그러면서 아무렇게나 골랐을 때 열에 넷쯤 금요일까지 가는 값을 찾는다
const CHEAP = (a, b) => a.cost - b.cost || a.over - b.over, CALM = (a, b) => a.over - b.over || a.cost - b.cost;
const dilemma = d => { const c = Math.min(...d.trio.map(x => x.cost)), lo = Math.min(...d.trio.map(x => x.over)); return d.trio.filter(x => x.over - lo < 1).every(x => x.cost > c); };
function priced(days, rooms, rnd) {
  let best = null, gap = 9;
  for (let n = 0; n < 6000 && gap > .03; n++) {
    const d = days.map(x => ({ to: x.to, trio: x.trio.map(y => { const l = rooms(y.st), room = l[Math.floor(rnd() * l.length)]; return { ...y, room, cost: room[3] }; }) }));
    if (d.filter(dilemma).length < 3 || d.some(x => { const c = x.trio.map(y => y.cost); return Math.max(...c) - Math.min(...c) < 10; })) continue;
    const sum = by => d.reduce((n, x) => { const y = [...x.trio].sort(by)[0]; return [n[0] + y.cost, tenth(n[1] + y.over)]; }, [0, 0]), cheap = sum(CHEAP), calm = sum(CALM);
    for (let won = 10 * Math.ceil(calm[0] / 10) - 10; won >= cheap[0]; won -= 10) for (let limit = 5 * Math.ceil(cheap[1] / 5) - 5; limit > calm[1]; limit -= 5) {
      const wk = { won, limit, days: d }; if (!broke(wk)) continue;
      const g = Math.abs(luck(wk) - .4); if (g < gap - .001) { gap = g; best = wk; }
    }
  }
  return best;
}
// 돈이 되는 방 가운데 덜 끼는 방만 고르다가 금요일 전에 예산이 떨어지나
function broke(wk) { let left = wk.won, total = 0; for (const d of wk.days) { const l = d.trio.filter(x => x.cost <= left).sort(CALM); if (!l.length) return total <= wk.limit; left -= l[0].cost; total = tenth(total + l[0].over); } return false; }
// 돈이 되는 방 가운데 아무렇게나 골랐을 때 금요일까지 갈 확률
export function luck(wk, i = 0, left = wk.won, total = 0) {
  if (total > wk.limit) return 0; if (i === 5) return 1;
  const l = wk.days[i].trio.filter(x => x.cost <= left); return l.length ? l.reduce((n, x) => n + luck(wk, i + 1, left - x.cost, tenth(total + x.over)), 0) / l.length : 0;
}
