// 5일 출근의 문제 만들기. 회사 하나를 받아 날마다 방 셋, 5일 동안 쓸 월세 예산과 혼잡 시간 제한을 정한다.
// 쪽을 만들 때도, 화면에서 회사를 고른 순간에도 이 코드를 쓴다. 같은 주, 같은 회사면 어느 기기에서나 같은 문제가 나온다
const { weekOf, luckOf } = (() => {
  // 같은 글자를 넣으면 언제나 같은 차례로 나오는 난수
  const seeded = text => {
    let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return () => {
      h = h + 0x6d2b79f5 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  // 방값은 실제로 계약된 월세(만 원) 그대로 쓴다. 보증금은 예산에 넣지 않으므로 1,000만 원 이하인 방끼리만 비교한다
  const fair = r => r[2] <= 1000 && r[3] >= 25 && r[3] <= 130;
  const CHEAP = (a, b) => a.cost - b.cost || a.over - b.over, CALM = (a, b) => a.over - b.over || a.cost - b.cost;
  // 덜 붐비는 방이 가장 싼 방이 아닌 날
  const dilemma = d => {
    const c = Math.min(...d.trio.map(x => x.cost)), lo = Math.min(...d.trio.map(x => x.over));
    return d.trio.filter(x => x.over - lo < 1).every(x => x.cost > c);
  };
  // 예산이 되는 방 가운데 덜 붐비는 방만 고르다가 금요일 전에 예산이 떨어지나
  const broke = wk => {
    let left = wk.won, total = 0;
    for (const d of wk.days) {
      const l = d.trio.filter(x => x.cost <= left).sort(CALM);
      if (!l.length) return total <= wk.limit;
      left -= l[0].cost;
      total = tenth(total + l[0].over);
    }
    return false;
  };
  // 예산이 되는 방 가운데 아무렇게나 골랐을 때 금요일까지 갈 확률
  function luckOf(wk, i = 0, left = wk.won, total = 0) {
    if (total > wk.limit) return 0; if (i === 5) return 1;
    const l = wk.days[i].trio.filter(x => x.cost <= left);
    return l.length ? l.reduce((n, x) => n + luckOf(wk, i + 1, left - x.cost, tenth(total + x.over)), 0) / l.length : 0;
  }
  // 예산과 제한 맞추기: 그 동네에서 실제로 계약된 방을 뽑되, 싼 방만 고르면 제한을 넘고 덜 붐비는 방만 고르면 주중에 예산이 떨어지게 한다.
  // 그러면서 아무렇게나 골랐을 때 열에 넷쯤 금요일까지 가는 값을 찾는다
  function priced(days, rooms, rnd) {
    let best = null, gap = 9;
    for (let n = 0; n < 1500 && gap > .03; n++) {
      const d = days.map(t => ({ trio: t.map(y => {
        const l = rooms(y.st), room = l[Math.floor(rnd() * l.length)];
        return { ...y, room, cost: room[3] };
      }) }));
      if (d.filter(dilemma).length < 3 || d.some(x => {
        const c = x.trio.map(y => y.cost);
        return Math.max(...c) - Math.min(...c) < 10;
      })) continue;
      const sum = by => d.reduce((n, x) => {
        const y = [...x.trio].sort(by)[0];
        return [n[0] + y.cost, tenth(n[1] + y.over)];
      }, [0, 0]), cheap = sum(CHEAP), calm = sum(CALM);
      for (let won = 10 * Math.ceil(calm[0] / 10) - 10; won >= cheap[0]; won -= 10) for (let limit = 5 * Math.ceil(cheap[1] / 5) - 5; limit > calm[1]; limit -= 5) {
        const wk = { won, limit, days: d }; if (!broke(wk)) continue;
        const g = Math.abs(luckOf(wk) - .4); if (g < gap - .001) { gap = g; best = wk; }
      }
    }
    return gap < .1 ? best : null;
  }
  // 한 번 본 동네와 말은 그 주에 다시 내지 않는다
  function once(deck, to, over, rooms, rnd) {
    const days = [], seen = new Set();
    while (days.length < 5) {
      const l = three(deck.filter(x => !seen.has(x.st) && !seen.has(x.said)), over, new Set(), rnd);
      if (!l) return null;
      for (const x of l) seen.add(x.st).add(x.said); days.push(l.map(x => ({ ...x, over: tenth(over(x.st)) })));
    }
    const wk = priced(days, rooms, rnd); return wk && { to, ...wk };
  }
  // 흔들기 찬스는 대개 첫날에 눌러 본다. 반응이 뚜렷이 갈리는 날을 월요일로 옮기되, 난이도가 그대로일 때만 옮긴다
  function lively(wk, wide) {
    if (wide(wk.days[0])) return wk;
    let best = null, gap = .1;
    for (const d of wk.days.filter(wide)) for (const rest of orders(wk.days.filter(x => x !== d))) {
      const w = { ...wk, days: [d, ...rest] }, g = Math.abs(luckOf(w) - .4);
      if (g < gap - .001 && broke(w)) { gap = g; best = w; }
    }
    return best;
  }
  const orders = l => l.length < 2 ? [l] : l.flatMap((x, i) => orders(l.filter((_, k) => k !== i)).map(o => [x, ...o]));
  // 뽑은 동네로 예산을 맞출 수 없으면 동네를 다시 뽑는다. peak를 주면 월요일에 방마다 반응이 갈리는 문제를 고른다.
  // 회사까지 한산한 추천 동네가 하나도 없는 주도 있어서, 우르르와 꿈쩍 안 함이 함께 있는 날(2)이 없으면 조금이라도 갈리는 날(1)을 찾는다
  function weekOf(ais, to, over, lines, rooms, key, peak = null) {
    const list = new Map(), fit = st => {
      if (!list.has(st)) list.set(st, rooms(st).filter(fair));
      return list.get(st);
    }, deck = deckOf(ais, to, lines).filter(x => fit(x.st).length), kept = [];
    const least = n => d => spreadOf(d.trio.map(x => peak(x.st, to))) >= n;
    for (let turn = 0; turn < 12; turn++) {
      const w = once(deck, to, st => over(st, to), fit, seeded(`5일 ${key} ${to} ${turn}`)); if (!w) continue;
      const v = peak ? lively(w, least(2)) : w; if (v) return v;
      kept.push(w);
    }
    for (const w of kept) { const v = lively(w, least(1)); if (v) return v; }
    return kept[0] || null;
  }
  return { weekOf, luckOf };
})();
