// 저장해 둔 주간 답으로 화면에 쓸 사실을 센다
import { readdirSync, readFileSync } from 'node:fs';
import { lineOf } from './answers.mjs';
export const WINDOW = 4; // GenRank가 질문 하나를 볼 때 쓰는 네 주와 같게
export const ORDER = ['ChatGPT', '네이버 AI 브리핑', 'Claude', 'Gemini', '구글 AI 개요', '네이버 AI탭'];
export const loadWeeks = dir => readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().map(f => JSON.parse(readFileSync(new URL(f, dir))));
const rank = a => (ORDER.indexOf(a) + 1) || 99;
// 참고 자료 묶음에서 전체, 제목을 확인한 것, 제목에 붐빈다는 말이 있는 것을 센다
const tallySrc = l => ({ n: l.length, known: l.filter(s => s.crowd !== null).length, crowd: l.filter(s => s.crowd).length });
// 예전에 저장한 주에는 crowdLines가 없다. 그때는 인용한 문장에서 찾는다
const fullLines = a => a.crowdLines || lineOf(a.crowded);
export function summary(weeks) {
  if (!weeks.length) throw new Error('저장해 둔 주간 답이 없습니다');
  const now = weeks[weeks.length - 1], win = weeks.filter(w => Date.parse(now.week) - Date.parse(w.week) < WINDOW * 7 * 864e5), before = win.length > 1 ? win[win.length - 2] : null;
  const all = win.flatMap(w => w.answers.map(a => ({ ...a, week: w.week }))), has = w => new Set((w?.answers || []).flatMap(a => a.places.map(p => p.st)));
  const count = new Map(); for (const a of all) for (const p of a.places) count.set(p.st, (count.get(p.st) || 0) + 1);
  const firstAt = new Map();
  now.answers.forEach(a => a.places.forEach((p, i) => {
    if (!firstAt.has(p.st) || firstAt.get(p.st) > i) firstAt.set(p.st, i);
  }));
  const top = [...count].map(([st, n]) => ({ st, n, now: has(now).has(st) })).sort((a, b) => b.n - a.n || (firstAt.get(a.st) ?? 99) - (firstAt.get(b.st) ?? 99) || a.st.localeCompare(b.st, 'ko'));
  const ais = [...now.answers].sort((a, b) => rank(a.ai) - rank(b.ai)).map(a => ({ ai: a.ai, places: a.places.map(p => ({ st: p.st, name: p.name, said: p.said })), src: { ...tallySrc(a.sources || []), sites: [...new Set((a.sources || []).map(s => s.site))] } }));
  const crowd = all.filter(a => a.crowded).map(a => ({ ai: a.ai, week: a.week, text: a.crowded, lines: fullLines(a) }));
  const site = new Map();
  for (const a of all) for (const s of a.sources || []) { const x = site.get(s.site) || { site: s.site, n: 0, ais: [] }; x.n++; if (!x.ais.includes(a.ai)) x.ais.push(a.ai); site.set(s.site, x); }
  const src = { ...tallySrc(all.flatMap(a => a.sources || [])), sites: [...site.values()].sort((a, b) => b.ais.length - a.ais.length || b.n - a.n) };
  const h = has(now), b = has(before);
  return { week: now.week, question: now.question, weeks: win.map(w => w.week), total: all.length, commute: all.filter(a => a.commute).length, crowd, top, ais, before: before?.week || null, fresh: before ? [...h].filter(x => !b.has(x)) : [], gone: before ? [...b].filter(x => !h.has(x)) : [], src, all };
}
// 이번 주에 한 말을 앞에 두되, 출퇴근을 말한 문장은 지난주 것이라도 먼저 보여 준다
const worth = q => (/출근|출퇴근|강남|여의도|광화문|\d+분/.test(q.text) ? 2 : 0) + (/호선|지하철|교통|급행/.test(q.text) ? 1 : 0);
// 동네 하나를 꼽은 답과, 그 동네를 지나는 호선이 붐빈다고 말한 답
export function about(sum, st, lines) {
  const who = sum.all.filter(a => a.places.some(p => p.st === st));
  const said = who.slice().reverse().flatMap(a => a.places.filter(p => p.st === st && p.said).map(p => ({ ai: a.ai, week: a.week, text: p.said }))).filter((q, i, l) => l.findIndex(x => x.text === q.text) === i)
    .sort((x, y) => worth(y) - worth(x) || (x.week < y.week ? 1 : -1));
  return { n: who.length, now: sum.ais.filter(a => a.places.some(p => p.st === st)).map(a => a.ai), said, crowd: who.filter(a => a.crowded && fullLines(a).some(l => lines.includes(l))).length };
}
// 답변마다 회사를 하나씩 대 본다. 첫 번째로 추천한 동네가 그 답변에서 가장 덜 붐비는 경우(same, 1분 안쪽)와, 5분 이상 덜 붐비는 동네가 같은 답변에 따로 있는 경우(far)
export function gapOf(answers, offices, over) {
  let n = 0, same = 0, far = 0;
  const used = answers.map(a => [...new Set(a.places.map(p => p.st))]).filter(l => l.length > 1);
  for (const l of used) for (const b of offices) {
    const c = l.filter(s => s !== b).map(s => over(s, b));
    if (c.length < 2) continue;
    const d = c[0] - Math.min(...c);
    n++;
    if (d < 1) same++;
    if (d >= 5) far++;
  }
  return { answers: used.length, n, same, far };
}
