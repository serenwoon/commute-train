/* 고쳐 쓴 말 카드. 전봇대에 붙은 전단지에 빨간 펜으로 고친 모양. 원문은 지우지 않고 빨간 줄만 긋고, 새 낱말은 손글씨로 얹는다 */
const LINE = { 1: '#0052a4', 2: '#00a84d', 3: '#ef7c1c', 4: '#00a5de', 5: '#996cac', 6: '#cd7c2f', 7: '#747f00', 8: '#e6186c', 9: '#bdb092' };
const SANS = '"Gothic A1","Apple SD Gothic Neo",sans-serif', PEN = '"Nanum Pen Script","Gothic A1",cursive', RED = '#d8261c', BIG = '"Black Han Sans","Gothic A1","Apple SD Gothic Neo",sans-serif', SHEET = { white: '#fdfdf9', pink: '#ffb7ca', lemon: '#fff06e', sky: '#b3def6', green: '#c4ec9e' };
let cardNo = 0;
async function drawCard(c, d) {
  const no = ++cardNo; paintCard(c, d); // 글꼴이 오기 전에도 빈 카드가 아니게 먼저 한 번 그린다
  const t = d.parts.map(x => x.head + x.w + x.tail).join(' ') + d.a + d.b + d.ai + '0123456789';
  try {
    await Promise.all([document.fonts.load(`40px ${PEN}`, d.to || '맞'), document.fonts.load(`40px ${BIG}`, t + '명자취방계약전에출근부터'), document.fonts.load(`900 40px ${SANS}`, t), document.fonts.load(`700 40px ${SANS}`, t), document.fonts.load(`500 40px ${SANS}`, t)]);
  } catch { /* 글꼴을 못 받으면 기기 글꼴로 둔다 */ }
  if (no === cardNo) paintCard(c, d);
}
function paintCard(c, d) {
  const S = 1080;
  c.width = c.height = S;
  const x = c.getContext('2d'), txt = (t, a, b, font, f, al) => {
    x.font = font;
    x.fillStyle = f;
    x.textAlign = al || 'left';
    x.fillText(t, a, b);
  };
  x.textBaseline = 'alphabetic';
  // 전봇대
  x.fillStyle = '#c2c4bd';
  x.fillRect(0, 0, S, S);
  const g = x.createLinearGradient(0, 0, S, 0);
  for (const [k, v] of [[0, 'rgba(0,0,0,.3)'], [.06, 'rgba(0,0,0,.07)'], [.3, 'rgba(255,255,255,.2)'], [.64, 'rgba(255,255,255,0)'], [.93, 'rgba(0,0,0,.09)'], [1, 'rgba(0,0,0,.3)']]) g.addColorStop(k, v);
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  const shade = on => {
    x.shadowColor = on ? 'rgba(0,0,0,.3)' : 'transparent';
    x.shadowBlur = on ? 10 : 0;
    x.shadowOffsetY = on ? 5 : 0;
  };
  // 역명판. 양 끝이 둥근 흰 판에 호선 색 테를 두른다
  const plate = (w, f) => {
    x.lineCap = 'round';
    x.lineWidth = w;
    x.strokeStyle = f;
    x.beginPath();
    x.moveTo(109, 105);
    x.lineTo(971, 105);
    x.stroke();
  };
  shade(true);
  plate(122, LINE[d.line]);
  shade(false);
  plate(98, '#fff');
  const nf = Math.min(50, 610 / (d.a.length + d.b.length));
  txt(d.a, 106, 123, `${nf}px ${BIG}`, '#1c1d1f');
  const aw = x.measureText(d.a).width;
  txt(d.b, 974, 123, `${nf}px ${BIG}`, '#1c1d1f', 'right');
  const bw = x.measureText(d.b).width, mid = (106 + aw + 974 - bw) / 2;
  x.fillStyle = LINE[d.line];
  x.fillRect(106 + aw + 28, 100, 974 - bw - 28 - (106 + aw + 28), 10);
  x.beginPath();
  x.arc(mid, 105, 27, 0, 7);
  x.fill();
  txt(d.line, mid, 117, `900 34px ${SANS}`, '349'.includes(d.line) ? '#1c1d1f' : '#fff', 'center');
  // 전단지와 아래에 달린 쪽지
  const P = { x: 48, y: 206, w: 984, h: 500 }, pad = 48, paper = SHEET[d.paper] || SHEET.white, tabs = d.ai.length > 6 ? 3 : d.ai.length > 5 ? 4 : 5, tw = P.w / tabs;
  shade(true); x.fillStyle = paper; x.fillRect(P.x, P.y, P.w, P.h);
  for (let i = 0; i < tabs; i++) {
    if (i === tabs - 2) continue;
    x.save();
    x.translate(P.x + tw * (i + .5), P.y + P.h);
    x.rotate([0, .012, -.014][i % 3]);
    shade(true);
    x.fillStyle = paper;
    x.fillRect(-tw / 2 + 2, 0, tw - 4, 60);
    shade(false);
    txt(d.ai, 0, 40, `700 27px ${SANS}`, '#1c1d1f', 'center');
    x.restore();
  }
  shade(false);
  x.fillStyle = paper;
  x.fillRect(P.x, P.y + P.h - 14, P.w, 14);
  x.setLineDash([9, 7]);
  x.lineWidth = 2;
  x.strokeStyle = 'rgba(28,29,31,.45)';
  x.beginPath();
  x.moveTo(P.x, P.y + P.h);
  x.lineTo(P.x + P.w, P.y + P.h);
  x.stroke();
  x.setLineDash([]);
  x.save();
  x.translate(S / 2, P.y);
  x.rotate(-.03);
  x.globalAlpha = .93;
  x.fillStyle = '#2f6299';
  x.fillRect(-84, -24, 168, 46);
  x.restore();
  txt(`${d.ai}${batchim(d.ai) ? '이' : '가'} ${josa(d.a, '을', '를')} 추천하며 한 말`, P.x + pad, P.y + 74, `700 32px ${SANS}`, '#3b3f43');
  let f = 62, rows; const lay = () => {
    const font = `900 ${f}px ${SANS}`, pen = `${f * 1.36}px ${PEN}`, gap = f * .27, l = [[]]; let px = 0;
    d.parts.forEach((p, i) => {
      x.font = font;
      const h = x.measureText(p.head).width, w = x.measureText(p.w).width, t = x.measureText(p.tail).width;
      let ink = 0;
      if (i === d.at && d.to) { x.font = pen; ink = x.measureText(d.to).width; }
      const all = h + Math.max(w, ink) + t;
      if (px && px + all > P.w - pad * 2) { l.push([]); px = 0; } l[l.length - 1].push({ p, i, x: px, h, w, ink, wide: Math.max(w, ink) });
      px += all + gap;
    });
    return l;
  };
  const high = l => l.reduce((n, r) => n + f * (r.some(q => q.i === d.at) && d.to ? 2.35 : 1.42), 0), broad = l => Math.max(...l.map(r => { const q = r[r.length - 1]; return q.x + q.h + q.wide; }));
  while (f > 30) {
    rows = lay();
    if (high(rows) <= P.h - 156 && broad(rows) <= P.w - pad * 2 + 4) break;
    f -= 2;
  }
  if (!rows) rows = lay();
  txt(d.to ? '빨간 글씨는 게임을 해 본 사람이 바꾼 말이에요' : '동그라미는 게임을 해 본 사람이 그렸어요', P.x + pad, P.y + P.h - 36, `500 26px ${SANS}`, '#a8201a');
  let y = P.y + 98 + Math.max(0, (P.h - 156 - high(rows)) / 2);
  for (const r of rows) {
    const on = r.some(q => q.i === d.at) && d.to; y += f * (on ? 2.35 : 1.42); const base = y - f * .32;
    for (const q of r) {
      const X = P.x + pad + q.x, word = X + q.h + (q.wide - q.w) / 2;
      x.font = `900 ${f}px ${SANS}`;
      x.textAlign = 'left';
      x.fillStyle = '#1c1d1f';
      x.fillText(q.p.head, X, base);
      x.fillStyle = q.i === d.at && d.to ? 'rgba(28,29,31,.55)' : '#1c1d1f';
      x.fillText(q.p.w, word, base);
      x.fillStyle = '#1c1d1f';
      x.fillText(q.p.tail, word + q.w, base);
      if (q.i !== d.at) continue;
      x.strokeStyle = RED; x.lineCap = 'round'; x.lineWidth = f * .09;
      if (d.to) {
        for (const k of [-.05, .07]) {
          x.beginPath();
          x.moveTo(word - f * .1, base - f * (.33 + k));
          x.quadraticCurveTo(word + q.w / 2, base - f * (.44 - k), word + q.w + f * .1, base - f * (.36 + k * .6));
          x.stroke();
        }
        x.save();
        x.translate(X + q.h + q.wide / 2, base - f * 1.0);
        x.rotate(-.025);
        txt(d.to, 0, 0, `${f * 1.36}px ${PEN}`, RED, 'center');
        x.restore();
      }
      else {
        x.lineWidth = f * .1;
        x.beginPath();
        x.ellipse(word + q.w / 2, base - f * .34, q.w / 2 + f * .17, f * .66, -.03, -1.9, 4.7);
        x.stroke();
      }
    }
  }
  // 실제 열차. 점 하나가 한 명이고, 노란 점이 정원을 넘긴 사람
  x.fillStyle = '#33363a'; x.fillRect(0, 800, S, S - 800); txt(`${d.n}명`, 46, 906, `100px ${BIG}`, '#fff');
  const L = 46 + x.measureText(`${d.n}명`).width + 34, cols = Math.max(49, Math.ceil(d.n / 6)), step = (1032 - L) / cols;
  for (let i = 0; i < d.n; i++) {
    x.fillStyle = i < d.cap ? '#fff' : '#ffd21f';
    x.beginPath();
    x.arc(L + (Math.floor(i / 6) + .5) * step, 830 + (i % 6 + .5) * step, step * .38, 0, 7);
    x.fill();
  }
  txt(`아침 ${d.at8}, 정원 ${d.cap}명인 한 칸에 탄 사람. ${d.time}`, 48, 960, `700 31px ${SANS}`, '#fff');
  txt(`AI의 말: GenRank.com, ${d.when} 측정`, 48, 1012, `500 24px ${SANS}`, '#fff');
  txt('사람 수: 지하철 혼잡도 공공데이터로 계산', 48, 1046, `500 24px ${SANS}`, '#fff');
  txt('자취방 계약 전에 출근부터', 1032, 1046, `30px ${BIG}`, '#fff', 'right');
}
