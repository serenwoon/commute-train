// 화면과 쪽 만들기가 함께 쓰는 말과 셈
const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 ? c % 28 : 0; };
const josa = (w, a, b) => w + (batchim(w) ? a : b);
const ro = w => w + (batchim(w) && batchim(w) !== 8 ? '으로' : '로');
const mins = m => (Math.round(m * 10) / 10) + '분';
const yk = n => n.endsWith('역') ? n : n + '역';
const comma = n => n.toLocaleString('ko-KR');
const CLOCK = ['7:30', '8:00', '8:30'];
const seatsOf = L => L === '9' ? 154 : 160;
const lineName = k => k[0] + '호선' + (k === '9급' ? ' 급행' : '');
const day2 = w => `${+w.slice(5, 7)}월 ${+w.slice(8, 10)}일`;
const Q_URL = 'https://www.genrank.com/ko-kr/q/';
const E_URL = slug => 'https://www.genrank.com/ko-kr/e/' + encodeURIComponent(slug);
// 다음 문제가 나오는 날. GenRank가 일요일에 재고, 이 사이트는 그다음 주 월요일 아침에 새 답을 받는다
const nextOn = w => new Date(Date.parse(w) + 8 * 864e5).toISOString().slice(0, 10);
// AI 답 하나마다: 맨 먼저 꼽은 동네와, 같은 답에 나온 동네 가운데 정원을 넘긴 칸에 가장 짧게 서 있는 동네
function byAI(ais, dst, slot, ride) {
  return ais.map(a => {
    const l = a.places.filter(p => p.st !== dst).map((p, i) => ({ st: p.st, i, ...ride(p.st, dst, slot) }));
    return { ai: a.ai, n: a.places.length, first: l[0] || null, best: l.length ? l.slice().sort((x, y) => x.over - y.over || x.i - y.i)[0] : null };
  });
}
function verdict(rows, dst) {
  const l = rows.filter(r => r.first); if (!l.length) return '이번 주 답변에는 역과 연결할 동네가 없어요.';
  const low = Math.min(...l.map(r => r.first.over)), free = [...new Set(l.filter(r => r.best.over < 1 && r.best.i).map(r => r.best.st))], w = l.find(r => r.first.over === low);
  if (low >= 3 && free.length) return `${ro(dst)} 출근하면 어느 AI든 첫 번째로 추천한 동네는 혼잡 시간이 ${Math.floor(low)}분 이상이에요. 같은 답변에서 혼잡 시간이 1분도 안 되는 동네는 ${free.join(', ')}${batchim(free[free.length - 1]) ? '이에요' : '예요'}.`;
  if (low < 1) return `${ro(dst)} 출근하면 ${josa(w.ai, '이', '가')} 첫 번째로 추천한 ${w.first.st}에서는 정원을 거의 넘지 않아요.`;
  return `${ro(dst)} 출근하면 혼잡 시간은 ${josa(w.ai, '이', '가')} 첫 번째로 추천한 ${josa(w.first.st, '이', '가')} ${ro(mins(w.first.over))} 가장 짧아요.`;
}
// AI가 참고한 자료의 제목에 붐빈다는 말이 있었는지. 제목을 하나도 모르면 말하지 않는다
function srcLine(ai, s) {
  if (!s?.known) return '';
  if (s.crowd) return `${ai}의 참고 자료 ${s.n}개 중 ${s.crowd}개는 제목에 붐빈다는 말이 있어요.`;
  return s.known < s.n ? `${ai}의 참고 자료 ${s.n}개 중 제목을 확인한 ${s.known}개에 붐빈다는 말은 없었어요.` : `${ai}의 참고 자료 ${s.n}개, 제목에 붐빈다는 말은 없었어요.`;
}
// 지금까지 고른 AI들(방금 고른 AI가 맨 뒤)이 똑같이 참고한 사이트. 둘 넘게 겹치는 것 가운데 가장 많이 겹치는 것
function bothSite(ais, picked) {
  const of = ai => ais.find(a => a.ai === ai)?.src?.sites || [], l = [...new Set(picked)];
  const r = of(l[l.length - 1]).map(site => ({ site, n: l.filter(ai => of(ai).includes(site)).length })).filter(x => x.n > 1).sort((a, b) => b.n - a.n);
  return r[0] || null;
}
const bothLine = s => s ? `내가 고른 AI ${s.n}곳이 똑같이 참고한 사이트: ${s.site}` : '';
// 여러 주 이어서 추천된 동네
const longLine = (st, n) => n >= 5 ? `${josa(st, '은', '는')} ${n}주 연속 AI 추천 동네예요!` : '';
// 네 주 동안 이 동네를 꼽은 답이 붐빔을 말했는지
function crowdLine(st, n, c, lines, weeks) {
  if (!n) return `${josa(st, '은', '는')} 최근 ${weeks}주 답변에 나오지 않았어요.`;
  const L = lines.map(x => x + '호선').join('이나 ');
  return `최근 ${weeks}주 동안 ${josa(st, '을', '를')} 추천한 답변 ${n}개 중 ${josa(L, '이', '가')} 붐빈다고 말한 답변은 ${c ? c + '개예요' : '없어요'}.`;
}
// AI에게 다시 물어볼 질문. 원래 질문은 그대로 두고 내 회사, 출근 시간, 월세를 더한다. me는 더한 말
const askOf = (q, to, won) => [{ t: `아침 8시에 지하철을 타고 ${ro(yk(to))} 출근하는`, me: 1 }, { t: q.replace(/[.?!]$/, '') + '.' }, { t: (won ? `월세는 ${comma(won)}만 원 이하로 찾고 있어. ` : '') + '동네마다 출근길에 어느 구간이 얼마나 붐비는지도 알려 줘.', me: 1 }];
const askText = l => l.map(x => x.t).join(' ');
const askHtml = l => l.map(x => {
  const t = x.t.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`);
  return x.me ? `<mark>${t}</mark>` : t;
}).join(' ');
// 5일 출근의 첫 줄. 첫 HTML과 화면이 같은 말을 쓴다
const rule5 = wk => `월세 합계 ${comma(wk.won)}만 원, 붐비는 칸은 ${wk.limit}분까지!`;
const pitch5 = wk => `AI가 추천한 동네에서 ${wk.to}까지, 5일만 출근해 보세요!`;
const how5 = wk => `<b>${rule5(wk)}</b>`;
