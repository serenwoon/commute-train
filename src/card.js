/* 고쳐 쓴 말 카드. 원문은 지우지 않고 빨간 줄만 긋고, 새 낱말은 손글씨로 얹는다 */
const LINE = { 1: '#0052a4', 2: '#00a84d', 3: '#ef7c1c', 4: '#00a5de', 5: '#996cac', 6: '#cd7c2f', 7: '#747f00', 8: '#e6186c', 9: '#bdb092' }, DEEP = { 1: '#003a75', 2: '#00663a', 3: '#8f4200', 4: '#00587a', 5: '#5d3b70', 6: '#74430f', 7: '#474e00', 8: '#8a0f41', 9: '#6b5f3f' };
const SANS = '"Gothic A1","Apple SD Gothic Neo",sans-serif', PEN = '"Nanum Pen Script","Gothic A1",cursive', RED = '#d8261c';
let cardNo = 0;
async function drawCard(c, d) {
  const no = ++cardNo; paintCard(c, d); // 글꼴이 오기 전에도 빈 카드가 아니게 먼저 한 번 그린다
  const t = d.parts.map(x => x.head + x.w + x.tail).join(' ') + d.a + d.b + d.ai + '0123456789';
  try { await Promise.all([document.fonts.load(`40px ${PEN}`, d.to || '맞'), document.fonts.load(`900 40px ${SANS}`, t), document.fonts.load(`700 40px ${SANS}`, t), document.fonts.load(`500 40px ${SANS}`, t)]); } catch { /* 글꼴을 못 받으면 기기 글꼴로 둔다 */ }
  if (no === cardNo) paintCard(c, d);
}
function paintCard(c, d) {
  const S = 1080; c.width = c.height = S; const x = c.getContext('2d'), box = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }, txt = (t, a, b, font, f, al) => { x.font = font; x.fillStyle = f; x.textAlign = al || 'left'; x.fillText(t, a, b); };
  x.textBaseline = 'alphabetic'; x.fillStyle = DEEP[d.line]; x.fillRect(0, 0, S, S);
  // 역 이름판
  box(48, 48, 984, 126, 18, '#fff'); x.save(); x.beginPath(); x.roundRect(48, 48, 984, 126, 18); x.clip(); x.fillStyle = LINE[d.line]; x.fillRect(48, 152, 984, 22); x.restore();
  const nf = Math.min(50, 640 / (d.a.length + d.b.length)); txt(d.a, 84, 118, `900 ${nf}px ${SANS}`, '#10241a'); const aw = x.measureText(d.a).width; txt(d.b, 996, 118, `900 ${nf}px ${SANS}`, '#10241a', 'right'); const bw = x.measureText(d.b).width;
  box(84 + aw + 28, 94, 996 - bw - 28 - (84 + aw + 28), 12, 6, '#d5ddd8'); x.fillStyle = LINE[d.line]; x.beginPath(); x.arc((84 + aw + 996 - bw) / 2, 100, 27, 0, 7); x.fill(); txt(d.line, (84 + aw + 996 - bw) / 2, 112, `900 34px ${SANS}`, '349'.includes(d.line) ? '#10241a' : '#fff', 'center');
  // 종이
  const P = { x: 48, y: 206, w: 984, h: 560 }, pad = 48; box(P.x, P.y, P.w, P.h, 10, '#fff');
  txt(`${d.ai}${batchim(d.ai) ? '이' : '가'} ${josa(d.a, '을', '를')} 추천하며 한 말`, P.x + pad, P.y + 72, `700 32px ${SANS}`, '#4b5f54');
  let f = 62, rows; const lay = () => {
    const font = `900 ${f}px ${SANS}`, pen = `${f * 1.36}px ${PEN}`, gap = f * .27, l = [[]]; let px = 0;
    d.parts.forEach((p, i) => {
      x.font = font; const h = x.measureText(p.head).width, w = x.measureText(p.w).width, t = x.measureText(p.tail).width; let ink = 0; if (i === d.at && d.to) { x.font = pen; ink = x.measureText(d.to).width; }
      const all = h + Math.max(w, ink) + t; if (px && px + all > P.w - pad * 2) { l.push([]); px = 0; } l[l.length - 1].push({ p, i, x: px, h, w, ink, wide: Math.max(w, ink) }); px += all + gap;
    });
    return l;
  };
  const high = l => l.reduce((n, r) => n + f * (r.some(q => q.i === d.at) && d.to ? 2.35 : 1.42), 0), broad = l => Math.max(...l.map(r => { const q = r[r.length - 1]; return q.x + q.h + q.wide; }));
  while (f > 30) { rows = lay(); if (high(rows) <= P.h - 166 && broad(rows) <= P.w - pad * 2 + 4) break; f -= 2; } if (!rows) rows = lay();
  txt(d.to ? '빨간 글씨는 게임을 해 본 사람이 바꾼 말이에요' : '동그라미는 게임을 해 본 사람이 그렸어요', P.x + pad, P.y + P.h - 36, `500 26px ${SANS}`, '#a8201a');
  let y = P.y + 98 + Math.max(0, (P.h - 166 - high(rows)) / 2);
  for (const r of rows) {
    const on = r.some(q => q.i === d.at) && d.to; y += f * (on ? 2.35 : 1.42); const base = y - f * .32;
    for (const q of r) {
      const X = P.x + pad + q.x, word = X + q.h + (q.wide - q.w) / 2; x.font = `900 ${f}px ${SANS}`; x.textAlign = 'left'; x.fillStyle = '#10241a'; x.fillText(q.p.head, X, base); x.fillStyle = q.i === d.at && d.to ? '#7b8a82' : '#10241a'; x.fillText(q.p.w, word, base); x.fillStyle = '#10241a'; x.fillText(q.p.tail, word + q.w, base);
      if (q.i !== d.at) continue;
      x.strokeStyle = RED; x.lineCap = 'round'; x.lineWidth = f * .09;
      if (d.to) { for (const k of [-.05, .07]) { x.beginPath(); x.moveTo(word - f * .1, base - f * (.33 + k)); x.quadraticCurveTo(word + q.w / 2, base - f * (.44 - k), word + q.w + f * .1, base - f * (.36 + k * .6)); x.stroke(); } x.save(); x.translate(X + q.h + q.wide / 2, base - f * 1.0); x.rotate(-.025); txt(d.to, 0, 0, `${f * 1.36}px ${PEN}`, RED, 'center'); x.restore(); }
      else { x.lineWidth = f * .1; x.beginPath(); x.ellipse(word + q.w / 2, base - f * .34, q.w / 2 + f * .17, f * .66, -.03, -1.9, 4.7); x.stroke(); }
    }
  }
  // 실제 열차
  const big = `900 118px ${SANS}`; txt(`${d.n}명`, 48, 900, big, '#fff'); const nw = x.measureText(`${d.n}명`).width;
  txt(`아침 ${d.at8}, 정원 ${d.cap}명인 한 칸에`, 48 + nw + 34, 846, `700 34px ${SANS}`, '#fff'); txt(d.time, 48 + nw + 34, 896, `700 34px ${SANS}`, '#fff');
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(48, 944, 984, 2);
  txt(`AI의 말: GenRank.com, ${d.when} 측정`, 48, 990, `500 25px ${SANS}`, '#fff'); txt('사람 수: 지하철 혼잡도 공공데이터로 계산', 48, 1028, `500 25px ${SANS}`, '#fff'); txt('자취방 계약 전에 출근부터', 1032, 1028, `900 27px ${SANS}`, '#fff', 'right');
}
