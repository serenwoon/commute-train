// 질문 하나의 지난 기록(API의 history)을 동네마다 「주마다 추천한 AI 수」로 줄인다
import { toStation } from './places.mjs';
export function historyOf(res, stations) {
  if (!Array.isArray(res?.entities) || !res.points?.length) throw new Error('GenRank 기록의 모양이 다릅니다');
  const weeks = [...new Set(res.points.map(p => p.week_start))].sort(), st = Object.fromEntries(res.entities.map(e => [e.id, toStation(e.name, stations)])), who = new Map();
  for (const p of res.points) {
    const s = st[p.entity_id];
    if (!s || !p.mentioned) continue;
    if (!who.has(s)) who.set(s, weeks.map(() => new Set()));
    who.get(s)[weeks.indexOf(p.week_start)].add(p.model_id);
  }
  return { weeks, asked: weeks.map(w => new Set(res.points.filter(p => p.week_start === w).map(p => p.model_id)).size), places: Object.fromEntries([...who].map(([s, l]) => [s, l.map(x => x.size)])) };
}
// 가장 새로운 주부터 거꾸로, 끊기지 않고 추천된 주의 수
export function streakOf(h, st) {
  const l = h?.places[st] || [];
  let n = 0;
  while (n < l.length && l[l.length - 1 - n]) n++;
  return n;
}
