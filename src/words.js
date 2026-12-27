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
// AI 답 하나마다: 맨 먼저 꼽은 동네와, 같은 답에 나온 동네 가운데 정원을 넘긴 칸에 가장 짧게 서 있는 동네
function byAI(ais, dst, slot, ride) {
  return ais.map(a => {
    const l = a.places.filter(p => p.st !== dst).map((p, i) => ({ st: p.st, i, ...ride(p.st, dst, slot) }));
    return { ai: a.ai, n: a.places.length, first: l[0] || null, best: l.length ? l.slice().sort((x, y) => x.over - y.over || x.i - y.i)[0] : null };
  });
}
function verdict(rows, dst) {
  const l = rows.filter(r => r.first); if (!l.length) return '이번 주 답에는 역으로 이을 동네가 없어요.';
  const low = Math.min(...l.map(r => r.first.over)), free = [...new Set(l.filter(r => r.best.over < 1 && r.best.i).map(r => r.best.st))], w = l.find(r => r.first.over === low);
  if (low >= 3 && free.length) return `${ro(dst)} 출근하면 어느 AI든 맨 먼저 꼽은 동네에서 ${Math.floor(low)}분 넘게 정원 넘긴 칸에 서 있어요. 같은 답을 더 내려가면 안 그런 동네도 나와요. ${free.join(', ')}${batchim(free[free.length - 1]) ? '이에요' : '예요'}.`;
  if (low < 1) return `${ro(dst)} 출근하면 ${josa(w.ai, '이', '가')} 맨 먼저 꼽은 ${w.first.st}에서 정원을 거의 넘기지 않고 가요.`;
  return `${ro(dst)} 출근하면 ${josa(w.ai, '이', '가')} 맨 먼저 꼽은 ${josa(w.first.st, '이', '가')} ${ro(mins(w.first.over))} 가장 덜 끼여요.`;
}
// 네 주 동안 이 동네를 꼽은 답이 붐빔을 말했는지
function crowdLine(st, n, c, lines, weeks) {
  if (!n) return `${josa(st, '은', '는')} 최근 ${weeks}주 답에 나오지 않았어요.`;
  const L = lines.map(x => x + '호선').join('이나 ');
  return `최근 ${weeks}주 동안 ${josa(st, '을', '를')} 꼽은 답 ${n}편 가운데 ${josa(L, '이', '가')} 붐빈다고 말한 답은 ${c ? c + '편이에요' : '없어요'}.`;
}
