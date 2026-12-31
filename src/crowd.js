// 열차 한 칸에 탄 사람을 점으로 그린다. 점 하나가 한 명이고, 정원을 넘긴 사람은 빨갛다. 첫 HTML에 들어가므로 자바스크립트가 없어도 보인다
// 자리는 실제 위치가 아니라 같은 크기의 칸에 고르게 놓은 것이다
const DOTS = { wide: 390, high: 62, rows: 5 };
function dotsOf(n) {
  const cols = Math.ceil(n / DOTS.rows), gap = (DOTS.wide - 16) / cols;
  return Array.from({ length: n }, (_, i) => {
    const r = i % DOTS.rows, c = Math.floor(i / DOTS.rows);
    return [Math.round((8 + gap * (c + (r % 2 ? .72 : .28))) * 10) / 10, 9 + r * 11];
  });
}
// 정원을 넘긴 몫은 칸 전체에 흩어 놓는다
const overAt = (i, n, seats) => n > seats && Math.floor((i + 1) * (n - seats) / n) > Math.floor(i * (n - seats) / n);
function crowdSvg(st, n, seats) {
  const l = dotsOf(n), path = pick => l.filter((_, i) => overAt(i, n, seats) === pick).map(([x, y]) => `M${x} ${y}h0`).join(''), more = n - seats;
  return `<figure class="crowd"><figcaption><b>${st}</b> 한 칸에 ${n}명${more > 0 ? `, 정원보다 ${more}명 많아요` : ', 정원 안이에요'}</figcaption><svg viewBox="0 0 ${DOTS.wide} ${DOTS.high}" role="img" aria-label="${st} 열차 한 칸을 위에서 본 그림. 점 ${n}개가 사람 ${n}명이다"><rect x="1.5" y="1.5" width="${DOTS.wide - 3}" height="${DOTS.high - 3}" rx="9"/><path d="${path(false)}"/>${more > 0 ? `<path class="more" d="${path(true)}"/>` : ''}</svg></figure>`;
}
