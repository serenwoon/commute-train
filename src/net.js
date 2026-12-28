// 길 찾기. count/net9.py와 같은 규칙: 걸리는 시간이 가장 짧은 길, 역마다 30초, 갈아탈 때 걷는 시간 + 기다림 5분.
const WAIT = 300, STOP = 30, SLOT = [7.5, 8, 8.5];
const G = (() => {
  const go = new Map(), at = NET.st.map(() => []);
  const put = (k, a) => { const id = k + a; if (!go.has(id)) { go.set(id, []); at[a].push(k); } return go.get(id); };
  for (const [k, l] of Object.entries(NET.e)) for (const [a, b, t, r] of l) { put(k, a).push([b, t, r]); put(k, b); }
  return { go, at };
})();
const walk = (n, a, b) => a[0] === b[0] ? 60 : NET.w[n + [a[0], b[0]].sort().join('')];
function findPath(src, dst) {
  const h = [], less = (x, y) => x.t < y.t || (x.t === y.t && x.c < y.c), seen = new Set(); let c = 0;
  const push = v => {
    let i = h.push(v) - 1;
    while (i) {
      const p = (i - 1) >> 1;
      if (!less(h[i], h[p])) break;
      [h[i], h[p]] = [h[p], h[i]];
      i = p;
    }
  };
  const pop = () => {
    const top = h[0], v = h.pop();
    if (h.length) {
      h[0] = v;
      let i = 0;
      for (;;) {
        let m = i;
        for (const j of [2 * i + 1, 2 * i + 2]) if (j < h.length && less(h[j], h[m])) m = j;
        if (m === i) break;
        [h[i], h[m]] = [h[m], h[i]];
        i = m;
      }
    }
    return top;
  };
  for (const k of G.at[src]) push({ t: 0, c: 0, k, n: src, p: null });
  while (h.length) {
    const u = pop();
    if (u.n === dst) {
      const legs = [];
      for (let x = u; x.p; x = x.p) if (x.r) legs.unshift({ key: x.k, a: x.p.n, b: x.n, at: x.p.t, sec: x.t - x.p.t, r: x.r });
      return { t: u.t, legs };
    }
    const id = u.k + u.n; if (seen.has(id)) continue; seen.add(id);
    for (const [b, t, r] of G.go.get(id)) push({ t: u.t + t + STOP, c: ++c, k: u.k, n: b, p: u, r });
    for (const k of G.at[u.n]) if (k !== u.k) push({ t: u.t + walk(u.n, u.k, k) + WAIT, c: ++c, k, n: u.n, p: u });
  }
}
const lineOf = k => k[0], stName = (i, L) => NET.st[i][0] === '이수' && L === '4' ? '총신대입구' : NET.st[i][0];
// 게임이 쓰는 모양: seg [호선, 출발, 도착, 초, 7:30, 8:00, 8:30, 갈래, 출발 번호, 도착 번호]
function makeRoute(src, dst) {
  const p = findPath(src, dst);
  const load = (l, s) => l.r[Math.min(7, Math.floor((SLOT[s] * 3600 + l.at - 27000) / 1800))];
  return { src, dst, total: p.t, seg: p.legs.map(l => {
    const L = lineOf(l.key);
    return [L, stName(l.a, L), stName(l.b, L), l.sec, load(l, 0), load(l, 1), load(l, 2), l.key, l.a, l.b];
  }) };
}
// i번째 구간에서 못 내리면: 내리려던 역과 그다음 역. 종점이면 다음 역이 없다
function passed(route, i) {
  const k = route.seg[i][7]; while (route.seg[i + 1] && route.seg[i + 1][7] === k) i++;
  const [L, , to, , , , , , a, b] = route.seg[i], n = G.go.get(k + b).find(x => x[0] !== a);
  return { at: to, last: i === route.seg.length - 1, next: n ? stName(n[0], L) : null };
}
const tally = (route, slot) => {
  let over = 0, all = 0, top = null;
  for (const s of route.seg) {
    all += s[3];
    if (s[4 + slot] > 100) over += s[3];
    if (!top || s[4 + slot] > top[4 + slot]) top = s;
  }
  return { over: over / 60, ride: all / 60, peak: top[4 + slot], top };
};
