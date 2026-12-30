// 첫 장면. 같은 AI 답변에 나온 두 동네의 열차를 차례로 흔들어 본다. 화면을 모르는 규칙만 둔다
// 첫 동네는 꿈쩍도 안 하는 열차, 둘째 동네는 월세가 같거나 싼데 우르르 움직이는 열차다. 그런 짝이 없는 주에는 이 장면을 건너뛴다
// trip(동네, 회사): 혼잡 시간과 가장 붐빌 때의 혼잡도, rentOf(동네): 월세 중간값(만 원)
// answers는 최근 4주 답변이고, 가장 새로운 주의 짝을 먼저 고른다
function helloPair(answers, to, trip, rentOf) {
  const l = [];
  for (const a of answers) {
    const st = [...new Set(a.places.map(p => p.st))].filter(s => s !== to && rentOf(s));
    st.forEach((x, i) => { for (const y of st) {
      const p = trip(x, to), q = trip(y, to), save = rentOf(x) - rentOf(y);
      if (x === y || save < 0 || shakeOf(p.peak).k !== 2 || shakeOf(q.peak).k !== 0 || p.over - q.over < 5) continue;
      l.push({ ai: a.ai, week: a.week, hard: x, easy: y, won: [rentOf(x), rentOf(y)], save, i, gap: p.over - q.over });
    } });
  }
  // 새로운 주, 월세가 같은 짝, AI가 먼저 추천한 동네, 차이가 큰 짝 순서로 고른다
  return l.sort((a, b) => (a.week < b.week ? 1 : a.week > b.week ? -1 : 0) || (a.save > 0) - (b.save > 0) || a.i - b.i || b.gap - a.gap)[0] || null;
}
// 화면에 적은 거리보다 멀리 움직이지 않게 한다. 사람마다 조금씩 다른 데서 멈춘다. far는 화면 길이(px)
function holdCrowd(crowd, far) {
  for (const p of crowd) {
    const most = far * (.7 + p.k * .618 % 1 * .3);
    if (p.x0 !== undefined && Math.abs(p.x - p.x0) > most) { p.x = p.x0 + Math.sign(p.x - p.x0) * most; p.vx = 0; }
  }
}
const yearGap = min => Math.round(min * YEAR / 60);
const helloHead = p => `${p.save ? `월세는 ${p.save}만 원 싼데` : '월세는 같은데'}, 정원 넘긴 열차는 1년에 ${yearGap(p.gap)}시간 차이`;
