// AI 답 하나에서 쓸 것만 뽑는다. 답 원문은 저장소에 남기지 않고, 여기서 뽑은 이름과 짧은 발췌만 남긴다.
import { placesOf } from './places.mjs';
import { FULL, titlesOf, sourcesOf } from './sources.mjs';

const NAMES = [['serpapi/naver-ai-overview', '네이버 AI 브리핑'], ['serpapi/naver-ai-mode', '네이버 AI탭'], ['serpapi/google-ai-overview', '구글 AI 개요'], ['serpapi/google-ai-mode', '구글 AI 모드'], ['serpapi/bing-copilot', '코파일럿'], ['openai/', 'ChatGPT'], ['anthropic/', 'Claude'], ['google/', 'Gemini']];
export const aiName = (id, fallback) => (NAMES.find(([k]) => id.startsWith(k)) || [0, fallback || id])[1];

const clean = t => t.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s*\[\d+\]/g, '').replace(/\(\s*\)/g, '').replace(/\\([^\s\w])/g, '$1').replace(/\*\*|__|`|~~/g, '').replace(/\s+/g, ' ').trim();
const WAY = /지하철|열차|전철|급행|호선|노선|출근|출퇴근/;
export const lines = text => String(text || '').split('\n').map(l => ({ pad: l.length - l.trimStart().length, raw: l.trim() })).filter(l => l.raw && !/^\|?[\s:|-]+\|?$/.test(l.raw));
const sentences = t => t.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean);
const unmark = t => clean(t.replace(/^(#{1,6}|[-*•]|\d+[.)])\s+/, ''));

// 열차나 출근길이 붐빈다고 말한 문장들. 인용은 첫 문장 하나만 하고, 호선은 답 전체에서 찾는다
const fullOnes = text => lines(text).flatMap(l => sentences(unmark(l.raw))).filter(s => FULL.test(s) && WAY.test(s)).map(s => s.replace(/^[^:]{1,12}:\s*/, ''));
export const lineOf = s => [...new Set([...s.matchAll(/(\d)\s?호선/g)].map(m => m[1]))];
export const crowded = text => fullOnes(text)[0] || '';
export const crowdedLines = text => lineOf(fullOnes(text).join(' '));
export const commutes = text => /출근|출퇴근/.test(text || '');

// 동네를 권하며 한 말 한 문장. 출퇴근을 말한 문장을 먼저 고르고, 알맞은 문장이 없으면 ''
const MIN = 14, MAX = 96;
export function said(text, names, others = []) {
  const ls = lines(text), found = [], cut1 = n => n.replace(/\(.*?\)/g, '').trim().split(/\s+/).pop().replace(/동$/, ''), bare = names.flatMap(n => [n, n.replace(/동$/, '')]).filter(n => n.length > 1), has = t => bare.some(n => t.includes(n)), else1 = others.map(cut1).filter(n => n.length > 1 && !bare.includes(n)), other = t => else1.some(n => t.includes(n));
  // 「강남 출퇴근」처럼 이름이 가는 곳으로만 나온 문장과 「마곡 중심부보다」처럼 견주기만 한 문장은 그 동네를 권한 말이 아니다
  const goal = t => {
    const n = bare.filter(b => t.includes(b)).sort((a, b) => b.length - a.length)[0];
    return !!n && t.split(n).slice(1).every(r => /^(권|역|지구|단지)?(으로|로|까지의?)?[\s·,]*(방면|쪽|출퇴근|출근|통근|직장|접근|이동|업무)|^[가-힣]{0,3}(\s[가-힣]{1,4})?(보다|\s?대신|\s?대비)/.test(r));
  };
  const aside = t => has(t) ? goal(t) : other(t);
  const add = (t, near) => {
    t = clean(t).replace(/^[^:]{1,12}:\s*/, '').replace(/^[-—–:,]\s*/, '');
    if (t.length >= MIN && t.length <= MAX && !FULL.test(t) && !aside(t) && !/[|#<>{}]|https?:|주세요|알려주|살펴보|확인|^다만|^\d+위|^\S*구\s?\(|\($/.test(t) && !(t.match(/[·,]/g)?.length >= 3 && !/[다요음함]\.?$/.test(t))) found.push([t, near]);
  };
  ls.forEach((l, i) => {
    if (!has(l.raw)) return;
    if (l.raw.includes('|')) { // 표: 동네 칸 다음의 가장 긴 칸
      const cells = l.raw.split('|').map(clean).filter(Boolean), at = cells.findIndex(has);
      if (at < 0 || cells[at].length > 40) return;
      const next = cells.slice(at + 1).find(c => c.length >= MIN); if (next) add(next, 2); return;
    }
    const t = unmark(l.raw), cut = t.search(/\s[—–]\s|:\s|\)\.\s/), head = cut > 0 && cut < 44 ? t.slice(0, cut) : '', body = head ? t.slice(cut).replace(/^\)?[.\s—–:]+/, '') : t;
    if (head && !has(head) && !has(body)) return;
    const ss = sentences(body), tag = has(ss[0] || '') && ss[0].length < 46 && ss.length > 1 && !/[다요]\.$/.test(ss[0]); // 「관악구 봉천동.」처럼 이름만 앞세운 줄
    for (const s of tag ? ss.slice(1) : ss) add(s, tag || has(head) || has(s) ? 2 : -9);
    // 제목 줄이면 아래에 딸린 줄까지 본다
    if (!/[.다요]$/.test(t) || head === t) for (let j = i + 1; j < ls.length && ls[j].pad > l.pad; j++) for (const s of sentences(unmark(ls[j].raw))) add(s, 1);
  });
  const score = ([t, near]) => near + (/출근|출퇴근|강남|여의도|광화문|\d+분/.test(t) ? 3 : 0) + (WAY.test(t) || /교통/.test(t) ? 1.5 : 0) + (/월세/.test(t) ? 1 : 0);
  return found.filter(f => f[1] > 0).map(f => [f[0], score(f)]).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}

// API 응답(질문 하나의 한 주)을 저장할 꼴로 줄인다. 모양이 다르면 던진다.
export function digest(res, stations) {
  if (!res || !/^\d{4}-\d\d-\d\d$/.test(res.week_start || '') || !res.question?.slug || !Array.isArray(res.responses)) throw new Error('GenRank 응답의 모양이 다릅니다');
  const label = Object.fromEntries((res.models || []).map(m => [m.model_id, m.name])), titles = titlesOf(res.responses.flatMap(r => r.citations || []));
  const answers = res.responses.filter(r => r.status === 'ok' && r.response_text).map(r => {
    const { places, rest } = placesOf(r.entities, stations);
    return { id: r.model_id, ai: aiName(r.model_id, label[r.model_id]), places: places.map(p => ({ ...p, said: said(r.response_text, [p.name.replace(/\(.*?\)/g, '').trim().split(/\s+/).pop(), p.st], places.map(q => q.name)) })), rest, commute: commutes(r.response_text), crowded: crowded(r.response_text), crowdLines: crowdedLines(r.response_text), sources: sourcesOf(r.citations, titles) };
  });
  if (!answers.length) throw new Error('이 주에는 답이 하나도 없습니다');
  if (!answers.some(a => a.places.length)) throw new Error('이 주의 답에서 역으로 이을 동네를 하나도 찾지 못했습니다');
  return { week: res.week_start, question: { slug: res.question.slug, text: res.question.text }, methodology: res.methodology_version, measured: res.responses.map(r => r.measured_at).filter(Boolean).sort()[0] || null, answers };
}
