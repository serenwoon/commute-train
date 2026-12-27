// 말만 보고 방 고르기. 화면을 모르는 규칙만 둔다
// 가릴 이름: 「마포구 서교동」은 서교동과 서교를 가린다
const bareOf = n => { const w = n.replace(/\(.*?\)/g, '').trim().split(/\s+/).pop(); return [w, w.replace(/[동역]$/, '')]; };
// 글을 [조각, 가렸나]로 나눈다. 낱말 앞에 다른 한글이 붙어 있으면(마포구의) 이름으로 보지 않는다
function hide(text, names) {
  const l = [...new Set(names.flatMap(bareOf))].filter(n => n.length > 1).sort((a, b) => b.length - a.length), out = []; if (!l.length) return [[text, false]];
  const re = new RegExp(`(^|[^가-힣])((?:${l.map(n => n.replace(/[^\w가-힣]/g, '\\$&')).join('|')})[동역]?)`, 'g'); let at = 0;
  for (const m of text.matchAll(re)) { const i = m.index + m[1].length; if (i > at) out.push([text.slice(at, i), false]); out.push([m[2], true]); at = i + m[2].length; }
  if (at < text.length) out.push([text.slice(at), false]);
  return out;
}
// 이번 주 답에서 말이 붙은 동네를 모두 모은다. 회사 동네는 살 곳으로 내지 않는다
// 「9호선 급행을 타면」 같은 말은 그 호선이 서는 역에만 맞는다
const sameLine = (t, own) => { const l = [...t.matchAll(/(\d(?:\s*[·,]\s*\d)*)\s*호선/g)].flatMap(m => m[1].match(/\d/g)); return !l.length || !own || l.some(x => own.includes(x)); };
function deckOf(ais, dst, lines = () => null) {
  return ais.flatMap(a => a.places.filter(p => p.said && p.st !== dst && sameLine(p.said, lines(p.st))).map(p => ({ ai: a.ai, st: p.st, said: p.said, names: a.places.filter(q => q.st !== dst).flatMap(q => [q.name, q.st]) })))
    .filter(x => { const h = hide(x.said, x.names); return h.filter(y => y[1]).length < 5 && h.filter(y => !y[1]).map(y => y[0]).join('').replace(/[^가-힣]/g, '').length > 7; });
}
const PRAISE = /수월|편리|편하|접근성|출퇴근|유리|환승 없이|이동할 수|\d+분/;
// 방 셋: 동네와 말이 서로 다르고, 출근이 좋다고 한 방과 그보다 5분 넘게 덜 끼는 방이 함께 나온다
function three(deck, over, used, rnd) {
  const id = x => x.st + '|' + x.said, clash = (x, l) => l.some(y => y.st === x.st || y.said === x.said), one = l => l[Math.floor(rnd() * l.length)];
  const go = (pool, gaps) => {
    for (const gap of gaps) {
      const pairs = []; for (const x of pool) for (const y of pool) if (over(x.st) - over(y.st) >= gap && !clash(x, [y])) pairs.push([x, y]);
      const nice = pairs.filter(([x]) => PRAISE.test(x.said)), pr = one(nice.length ? nice : pairs); if (!pr) continue;
      const rest = pool.filter(x => !clash(x, pr)), low = over(pr[1].st), clear = rest.filter(x => Math.abs(over(x.st) - low) >= 1), other = (clear.length ? clear : rest), ai = other.filter(x => pr.every(y => y.ai !== x.ai)), z = one(ai.length ? ai : other);
      if (z) return [...pr, z];
    }
    return null;
  };
  let l = go(deck.filter(x => !used.has(id(x))), [5]); if (!l) { used.clear(); l = go(deck, [5, 1, 0]); }
  if (!l) return null;
  for (const x of l) used.add(id(x));
  for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
// 낱말로 자른다. 앞뒤에 붙은 문장 부호는 따로 둔다
const cut = t => t.split(/\s+/).filter(Boolean).map(x => { const m = x.match(/^([("'“‘]*)(.*?)([.,!?)"'”’]*)$/); return { head: m[1], w: m[2], tail: m[3] }; });
// 맨 먼저 고쳐 보라고 내미는 낱말. 출근을 칭찬한 말, 걸린다는 시간, 다른 칭찬, 끝 낱말의 차례다
const WORTH = [/수월|편리|편하/, /유리|뛰어나|빠르|빨라/, /^약?\d+[~∼-]?\d*분/, /좋/, /가능합|가능해/, /탄탄|적고|합리|강점|장점|균형|양호|높/, /저렴|거론|추천|언급|만해|대표|적합/];
const dear = (l, i) => /^높/.test(l[i].w) && l.slice(Math.max(0, i - 3), i).some(x => /월세|시세|가격|보증금/.test(x.w)); // 「월세가 높은 편」은 칭찬이 아니다
function target(l) { for (const re of WORTH) { const i = l.findIndex((x, k) => re.test(x.w) && !dear(l, k)); if (i >= 0) return i; } return l.length - 1; }
// 말끝을 맞춘 본보기 낱말 셋. 덜 끼는 길이면 한산한 쪽 낱말을 낸다
const ENDS = [
  [/^약?\d+[~∼-]?\d*분/, m => [`끼여서 ${m}분`, `꼼짝없이 ${m}분`, `숨 참고 ${m}분`], m => [`앉아서 ${m}분`, `느긋하게 ${m}분`, `책 읽으며 ${m}분`]],
  [/[가-힣]입니다$/, ['만원입니다', '인내심입니다', '숨 참기입니다'], ['여유입니다', '빈자리입니다', '숨통입니다']],
  [/니다$/, ['빽빽합니다', '납작해집니다', '숨이 막힙니다'], ['한산합니다', '널널합니다', '숨이 트입니다']],
  [/다는$/, ['빽빽하다는', '납작해진다는', '숨이 막힌다는'], ['한산하다는', '널널하다는', '숨이 트인다는']],
  [/요$/, ['빽빽해요', '납작해져요', '숨이 막혀요'], ['한산해요', '널널해요', '숨이 트여요']],
  [/고$/, ['빽빽하고', '납작해지고', '숨이 막히고'], ['한산하고', '널널하고', '숨이 트이고']],
  [/지만$/, ['빽빽하지만', '납작해지지만', '숨이 막히지만'], ['한산하지만', '널널하지만', '숨이 트이지만']],
  [/(면서|[아어]서)$/, ['빽빽하면서', '납작해지면서', '숨이 막히면서'], ['한산하면서', '널널하면서', '숨이 트이면서']],
  [/^(좋아|높아|많아|있어)$/, ['빽빽해', '납작해져', '숨이 막혀'], ['한산해', '널널해', '숨이 트여']],
  [/으로$/, ['인내심으로', '팔 힘으로', '숨 참기로'], ['여유로', '빈자리로', '숨통으로']],
  [/며$/, ['빽빽하며', '납작해지며', '숨이 막히며'], ['한산하며', '널널하며', '숨이 트이며']],
  [/([함음임됨]|높음)$/, ['빽빽함', '납작해짐', '숨 막힘'], ['한산함', '널널함', '숨 트임']],
  [/([한은는]|적인|[을를]만한)$/, ['빽빽한', '납작해지는', '숨 막히는'], ['한산한', '널널한', '숨 트이는']],
  [/(이|가)$/, ['인내심이', '팔 힘이', '숨 쉴 틈이'], ['앉을 틈이', '숨 쉴 틈이', '빈자리가']],
  [/(을|를)$/, ['인내심을', '팔 힘을', '숨 쉴 틈을'], ['앉을 틈을', '숨 쉴 틈을', '빈자리를']]
];
function hints(word, c) {
  const bad = c.over >= 1, min = Math.round(c.ride), e = ENDS.find(([re]) => re.test(word)); if (!e) return bad ? ['인내심', '숨 참기', '만원'] : ['여유', '빈자리', '숨통'];
  const l = e[bad ? 1 : 2]; return typeof l === 'function' ? l(min) : l;
}
