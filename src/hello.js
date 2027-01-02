// 첫 장면. 같은 AI 답변에 나온 두 동네의 열차에서 차례로 내려 본다. 화면을 모르는 규칙만 둔다
// 첫 동네는 여러 번 말해야 내리는 열차, 둘째 동네는 월세가 같거나 싼데 금방 내리는 열차다. 그런 짝이 없는 주에는 이 장면을 건너뛴다
// trip(동네, 회사): 혼잡 시간과 가장 붐빌 때의 혼잡도, rentOf(동네): 월세 중간값(만 원), endOf(동네, 회사): 회사 역에 도착할 때의 혼잡도
// answers는 최근 4주 답변이고, 가장 새로운 주의 짝을 먼저 고른다
function helloPair(answers, to, trip, rentOf, endOf) {
  const l = [];
  for (const a of answers) {
    const st = [...new Set(a.places.map(p => p.st))].filter(s => s !== to && rentOf(s));
    st.forEach((x, i) => { for (const y of st) {
      const p = trip(x, to), q = trip(y, to), save = rentOf(x) - rentOf(y);
      if (x === y || save < 0 || shakeOf(p.peak).k !== 2 || shakeOf(q.peak).k !== 0 || p.over - q.over < 5 || callsOf(endOf(x, to)) - callsOf(endOf(y, to)) < 2) continue;
      l.push({ ai: a.ai, week: a.week, hard: x, easy: y, won: [rentOf(x), rentOf(y)], save, i, gap: p.over - q.over });
    } });
  }
  // 새로운 주, 월세가 같은 짝, AI가 먼저 추천한 동네, 차이가 큰 짝 순서로 고른다
  return l.sort((a, b) => (a.week < b.week ? 1 : a.week > b.week ? -1 : 0) || (a.save > 0) - (b.save > 0) || a.i - b.i || b.gap - a.gap)[0] || null;
}
// 첫 말풍선과 두 열차. 첫 HTML과 게임이 같은 글을 쓴다
const HELLO_CALL = ['강남역이에요. 내리세요!', '노란 단추를 누르거나 마이크로 말해 보세요'];
const helloPick = (p, at, note = () => '') => [p.hard, p.easy].map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${i === at}"><b>${x}</b><small>월세 ${p.won[i]}만${note(i)}</small></button>`).join('');
const yearGap = min => Math.round(min * YEAR / 60);
// 그 시간을 이어 붙이면 며칠인지. 반나절 단위로 내려 적고, 하루가 안 되면 적지 않는다
const gapDays = h => h < 24 ? '' : `꼬박 ${Math.floor(h / 12) / 2}일이에요`;
const helloHead = p => `${p.save ? `월세는 ${p.save}만 원 싼데` : '월세는 같은데'}, 정원 넘긴 열차는 1년에 ${yearGap(p.gap)}시간 차이`;
