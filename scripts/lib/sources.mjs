// AI가 답에 단 참고 자료(API의 citations)에서 사이트와, 제목에 붐빈다는 말이 있는지만 뽑는다. 제목과 글 주소는 저장하지 않는다.
export const FULL = /지옥철|지옥\s?출|혼잡|붐비|붐벼|붐빔|북적|콩나물|만원\s?(열차|지하철|전철|버스|철)/;
const SITES = { 'blog.naver.com': '네이버 블로그', 'cafe.naver.com': '네이버 카페', 'youtube.com': '유튜브', 'instagram.com': '인스타그램', 'genrank.com': 'GenRank.com' };
export const siteName = s => SITES[s] || s;
// 여러 사람이 글을 올리는 곳은 사이트가 같아도 다른 글일 수 있다
export const manyHands = s => !!SITES[s] || /tistory|a-ha\.io|weolbu/.test(s);
const siteOf = c => String(c.domain || '').replace(/^(www|m)\./, '');
// 검색 도구가 시각을 물어본 기록은 글이 아니다
const tool = c => siteOf(c) === 'google.com' && /time information/i.test(c.title || '');
const titled = c => { const t = (c.title || '').trim(); return t && !/^[\w.-]+\.[a-z]{2,}$/i.test(t) ? t : ''; };
// 제목 자리에 사이트 주소만 오면, 한글이 든 글 주소를 제목 대신 본다
const slug = u => { try { const t = decodeURIComponent(new URL(u).pathname); return /[가-힣]{2}/.test(t) ? t.replace(/[-_/]+/g, ' ').trim() : ''; } catch { return ''; } };
// 같은 글을 다른 AI가 제목과 함께 달았을 수 있어, 한 주의 자료를 모아 제목을 찾는다
export function titlesOf(all) {
  const m = new Map();
  for (const c of all) { const t = titled(c) || slug(c.url); if (t && !m.has(c.url)) m.set(c.url, t); }
  return m;
}
// crowd: 제목에 붐빈다는 말이 있으면 true, 없으면 false, 제목을 모르면 null
export function sourcesOf(citations, titles) {
  const seen = new Set();
  return (citations || []).filter(c => c.url && !tool(c) && !seen.has(c.url) && seen.add(c.url)).map(c => ({ site: siteOf(c), crowd: titles.has(c.url) ? FULL.test(titles.get(c.url)) : null }));
}
