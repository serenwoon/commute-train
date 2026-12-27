// 이번 주 AI 답을 받아 data/genrank/<주>.json 으로 저장한다.
//   node scripts/fetch-genrank.mjs            새 주가 나왔을 때만 받는다
//   node scripts/fetch-genrank.mjs --back 3   지난 세 주까지 빠진 주를 채운다
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { genrank, lastWeek } from './lib/genrank.mjs';
import { digest } from './lib/answers.mjs';
export const QUESTION = 'realestate-best-general';
const at = p => new URL('../' + p, import.meta.url);
export function keyOf(env, file) {
  if (env.GENRANK_API_KEY) return env.GENRANK_API_KEY.trim();
  const m = file && file.replace(/^\ufeff/, '').match(/^\s*GENRANK_API_KEY\s*=\s*["']?([^\s"'#]+)/m); return m ? m[1] : '';
}
export async function update({ key, back = 0, dir, stations, call = genrank, log = console.log }) {
  const { runs } = await call('/runs', { weeks: 4 }, { key }), top = lastWeek(runs); if (!top) throw new Error('측정이 끝난 주가 아직 없습니다');
  let made = 0;
  for (let i = 0; i <= back; i++) {
    const week = new Date(Date.parse(top) - i * 7 * 864e5).toISOString().slice(0, 10), file = new URL(week + '.json', dir);
    if (existsSync(file)) { log(`${week} 주는 이미 있습니다`); continue; }
    const d = digest(await call(`/questions/${QUESTION}/results`, { week }, { key }), stations); if (d.week !== week) throw new Error(`${week} 주를 불렀는데 ${d.week} 주가 왔습니다`);
    // 다 받아서 살핀 뒤에만 파일을 바꾼다. 실패하면 지난 주 파일이 그대로 남는다
    mkdirSync(dir, { recursive: true }); const tmp = new URL(week + '.tmp', dir); writeFileSync(tmp, JSON.stringify(d, null, 1) + '\n'); renameSync(tmp, file); made++;
    log(`${week} 주 답 ${d.answers.length}편을 받았습니다`);
  }
  return made;
}
if (process.argv[1] === import.meta.filename) {
  const net = JSON.parse(readFileSync(at('data/net.json'))), stations = new Set(net.st.filter(s => s.length > 1).map(s => s[0])), i = process.argv.indexOf('--back');
  try { await update({ key: keyOf(process.env, existsSync(at('.env')) ? readFileSync(at('.env'), 'utf8') : ''), back: i > 0 ? Number(process.argv[i + 1]) || 0 : 0, dir: at('data/genrank/'), stations }); }
  catch (e) { console.error('받지 못했습니다. 지난 주 답을 그대로 씁니다.\n' + e.message); process.exitCode = 1; }
}
