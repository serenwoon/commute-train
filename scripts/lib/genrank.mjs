// GenRank.com API v2를 부르는 곳. 키는 환경 변수 GENRANK_API_KEY에서만 읽고 어디에도 적지 않는다.
export const API = 'https://www.genrank.com/api/v2';
export class GenRankError extends Error { constructor(m, code) { super(m); this.code = code; } }
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function genrank(path, params, { key, fetcher = fetch, sleep = wait, tries = 4, timeout = 30000 } = {}) {
  if (!key) throw new GenRankError('GENRANK_API_KEY가 없습니다. .env나 저장소 비밀 값에 넣어 주세요.', 'NO_KEY');
  const url = `${API}${path}?${new URLSearchParams({ language: 'ko', ...params })}`; let last;
  for (let i = 0; i < tries; i++) {
    let r, body;
    try {
      r = await fetcher(url, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(timeout) });
      body = await r.json();
    }
    catch (e) {
      last = new GenRankError(r ? 'GenRank가 읽을 수 없는 답을 보냈습니다' : 'GenRank에 연결하지 못했습니다', 'NETWORK');
      if (i < tries - 1) await sleep(2000 * 2 ** i);
      continue;
    }
    if (r.status === 200) return body;
    last = new GenRankError(`GenRank ${r.status} ${body?.code || ''}: ${body?.error || ''}`.trim(), body?.code);
    // 하루나 한 달 한도를 다 쓴 때와 잘못 부른 때는 다시 불러도 같다
    if (![429, 500, 503].includes(r.status) || body?.code === 'QUOTA_EXCEEDED') break;
    if (i < tries - 1) await sleep(Math.min(90, Number(r.headers.get('retry-after')) || 5 * 2 ** i) * 1000);
  }
  throw last;
}
// 그 주의 측정이 모두 끝난 가장 새로운 주
export function lastWeek(runs) {
  const by = new Map();
  for (const r of runs || []) if (r.scope === 'national') by.set(r.week_start, [...(by.get(r.week_start) || []), r.status]);
  return [...by].filter(([, s]) => s.every(x => x === 'completed')).map(([w]) => w).sort().pop() || '';
}
