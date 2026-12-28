// 결과는 지하철 노선도로 보여 준다. 길이는 열차 시간이고, 굵은 곳이 정원을 넘긴 구간이다
const stripOf = (seg, slot, max) => {
  const all = seg.reduce((n, s) => n + s[3], 0) / 60, over = seg.reduce((n, s) => n + (s[4 + slot] > 100 ? s[3] : 0), 0) / 60;
  return `<span class="strip" role="img" aria-label="열차 ${mins(all)}, 그중 정원 초과 ${mins(over)}" style="width:${(all / max * 100).toFixed(1)}%">` + seg.map((s, i) => `<i data-line="${s[0]}" class="${[s[4 + slot] > 100 ? 'jam' : '', i && s[7] !== seg[i - 1][7] ? 'swap' : ''].filter(Boolean).join(' ')}" style="flex-grow:${s[3]}"></i>`).join('') + '</span>';
};
// 여러 동네에서 떠난 선이 회사 역 하나에서 만난다. 줄: { st, seg, over, text, note, me, attrs, slot }
function mapOf(rows, to, slot = 1) {
  const max = Math.max(...rows.map(r => r.seg.reduce((n, s) => n + s[3], 0))) / 60, L = rows[0].seg[rows[0].seg.length - 1][0];
  return '<div class="map">' + rows.map(r => {
    const tag = r.attrs ? 'button' : 'div';
    return `<${tag}${r.attrs ? ` type="button" ${r.attrs}` : ''} class="way${r.me ? ' me' : ''}${r.attrs ? ' town' : ''}"><span class="head"><b>${r.st}</b><span>${r.text || ''}</span><em>${mins(r.over)}</em></span>${r.note ? `<span class="note">${r.note}</span>` : ''}${stripOf(r.seg, r.slot ?? slot, max)}</${tag}>`;
  }).join('') + `<p class="arr"><span class="ln" data-line="${L}">${L}</span>${to}</p></div>`;
}
// 한 칸에 탄 사람을 한 명에 점 하나로 찍는다. 정원까지는 호선 색, 넘긴 사람은 검정
const DOT_ROWS = 6, dotAt = i => `M${Math.floor(i / DOT_ROWS) * 10 + 5} ${i % DOT_ROWS * 10 + 5}h0`;
function dotsOf(n, cap) {
  const cols = Math.max(49, Math.ceil(n / DOT_ROWS)), run = (a, b) => { let d = ''; for (let i = a; i < b; i++) d += dotAt(i); return d; }, in1 = Math.min(n, cap), at = Math.min(68, cap / DOT_ROWS / cols * 100);
  return `<svg viewBox="0 0 ${cols * 10} ${DOT_ROWS * 10}" aria-hidden="true"><path class="in" d="${run(0, in1)}"/><path class="out" d="${run(in1, n)}"/></svg><p><span>${n > cap ? `정원 ${cap}명` : `${n}명, 정원 ${cap}명`}</span>${n > cap ? `<b style="left:${at.toFixed(1)}%">${n - cap}명 초과</b>` : ''}</p>`;
}
