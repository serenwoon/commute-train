// GenRank가 답에서 뽑은 동네 이름을 역 하나로 잇는다. 구 이름(관악구)은 역 하나로 이을 수 없어 뺀다.
const ALIAS = {
  '가산': '가산디지털단지', '구디': '구로디지털단지', '구로': '구로디지털단지', '상암': '디지털미디어시티', '홍대': '홍대입구', '연남': '홍대입구', '서교': '홍대입구',
  '능': '어린이대공원', '성산': '마포구청', '석관': '돌곶이', '홍은': '홍제', '문래예술창작촌': '문래', '장안': '장한평', '행당': '행당', '갈현': '연신내', '대조': '불광',
  '수색': '디지털미디어시티', '방학': '도봉산', '건대': '건대입구', '성신여대': '성신여대입구', '숙대': '숙대입구', '서울대': '서울대입구', '한성대': '한성대입구', '총신대입구': '이수',
};
// 이름 하나를 역 이름으로. 이을 역이 없으면 ''
export function toStation(name, stations) {
  const words = String(name).replace(/\(.*?\)/g, ' ').replace(/서울(특별시|시)?(?=\s|$)/g, ' ').trim().split(/\s+/);
  const last = words[words.length - 1] || '';
  const tries = [last, last.replace(/역$/, ''), last.replace(/\d*(가)?동$/, ''), last.replace(/\d+동$/, '')];
  for (const t of tries) if (t && stations.has(t)) return t;
  for (const t of tries) if (ALIAS[t]) return ALIAS[t];
  return '';
}
// 답 하나에 나온 동네를 나온 순서대로. [{ st, name, slug }]
export function placesOf(entities, stations) {
  const out = [], rest = [];
  for (const e of [...(entities || [])].sort((a, b) => a.rank - b.rank)) {
    const st = toStation(e.name, stations);
    if (!st) rest.push(e.name); else if (!out.some(p => p.st === st)) out.push({ st, name: e.name, slug: e.slug });
  }
  return { places: out, rest };
}

/* AI마다 쪽 주소에 쓸 이름. 새 AI가 나오면 이름의 영문과 로마자로 만든다 */
const AI_SLUG = { 'ChatGPT': 'chatgpt', 'Claude': 'claude', 'Gemini': 'gemini', '구글 AI 개요': 'google-ai-overview', '구글 AI 모드': 'google-ai-mode', '네이버 AI 브리핑': 'naver-ai-briefing', '네이버 AI탭': 'naver-ai-tab', '코파일럿': 'copilot' };
export const aiSlug = ai => AI_SLUG[ai] || roman(ai).replace(/-+/g, '-').replace(/^-|-$/g, '');

/* 주소에 쓸 로마자. 소리가 바뀌는 이름은 따로 적었다 */
const SOUND = { '신림': 'sillim', '왕십리': 'wangsimni', '상왕십리': 'sangwangsimni', '낙성대': 'nakseongdae', '신논현': 'sinnonhyeon', '을지로입구': 'euljiro-1-ga', '홍대입구': 'hongdae', '서울대입구': 'seouldae', '건대입구': 'kondae', '구로디지털단지': 'guro-digital', '가산디지털단지': 'gasan-digital', '디지털미디어시티': 'dmc', '노량진': 'noryangjin', '공릉': 'gongneung', '선릉': 'seolleung', '대림': 'daerim', '충무로': 'chungmuro', '종로3가': 'jongno-3-ga', '종각': 'jonggak', '합정': 'hapjeong', '압구정': 'apgujeong', '독립문': 'dongnimmun', '동묘앞': 'dongmyo' };
const A = 'g kk n d tt r m b pp s ss  j jj ch k t p h'.split(' '), B = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' '), C = ' k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ');
export const roman = s => SOUND[s] || [...s].map(c => {
  const n = c.charCodeAt(0) - 0xac00;
  return n < 0 || n > 11171 ? (/[a-z0-9]/i.test(c) ? c.toLowerCase() : '-') : A[Math.floor(n / 588)] + B[Math.floor(n % 588 / 28)] + C[n % 28];
}).join('');
