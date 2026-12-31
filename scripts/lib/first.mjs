// 첫 화면을 그리는 규칙만 style.css에서 골라 첫 HTML에 넣는다. 느린 연결에서도 글꼴, 색, 배치가 먼저 잡힌다
// 규칙은 style.css 한 곳에만 쓰고 여기서는 옮겨 적기만 한다. 뒤이어 style.css가 같은 규칙을 다시 읽으므로 화면은 달라지지 않는다
const KEEP = /^(:root|\[data-line|\*|html|body|button|\.ln|\.sheet|h1|h2|\.pick|\.opt|\.small|\.crowd|#(game|sign|track|dot|meter|count|cap|stage|car|start|lead|rule|hpick|ride|call)\b)/;
const blocks = css => {
  const out = []; let depth = 0, from = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && !--depth) { out.push(css.slice(from, i + 1).trim()); from = i + 1; }
  }
  return out;
};
export function firstCss(css) {
  const pick = l => l.filter(b => KEEP.test(b));
  return blocks(css.replace(/\/\*[\s\S]*?\*\//g, '')).map(b => {
    if (!b.startsWith('@media')) return KEEP.test(b) ? b : '';
    const at = b.indexOf('{'), l = pick(blocks(b.slice(at + 1, -1)));
    return l.length ? `${b.slice(0, at)}{\n${l.join('\n')}\n}` : '';
  }).filter(Boolean).join('\n');
}
