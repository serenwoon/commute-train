// 쪽 종류마다 다른 제목, 설명, 공유 그림, 주소. scripts/build.mjs가 쪽 하나를 쓸 때마다 부른다.
// 겹치는 제목이 없는지, 공유 그림이 있는지는 test/site.test.mjs가 모든 쪽을 열어 본다.

/** 쪽 종류 열과 404. crumbs는 첫 쪽 다음부터 이 쪽까지의 자리. words는 src/words.js의 조사와 시간 표기 */
export const metaFor = ({ josa, ro, mins }) => ({
  // /
  home: ({ site, stations }) => ({
    path: '',
    og: 'og/home.jpg',
    crumbs: [],
    title: `${site}: AI가 추천한 동네에서 타 보는 아침 8시 지하철`,
    desc: `방을 보러 가기 전날 밤에 해 보세요! 내 회사 역을 고르고, AI가 사회초년생에게 추천한 동네에서 5일만 출근하는 게임이에요. 매주 새 문제가 나와요. 서울 1~9호선 ${stations}개 역, 실제 혼잡도와 실제 계약된 방으로 만들었어요.`,
  }),

  // /to/gangnam/ 처럼 회사마다
  office: ({ slug, to, low, ais }) => ({
    path: `to/${slug}/`,
    og: `og/to-${slug}.jpg`,
    crumbs: [[`${to} 출근`, `to/${slug}/`]],
    title: `${ro(to)} 출근하는 자취 동네, 덜 붐비는 순서`,
    desc: `AI가 추천한 동네에서 ${to}까지 아침 8시 지하철을 비교했어요. ${josa(low.st, '은', '는')} 혼잡 시간이 ${mins(low.over)}이에요. AI ${ais}곳의 답변과 월세도 함께 봐요.`,
  }),

  // /from/bongcheon/ 처럼 추천 동네마다
  place: ({ slug, from, trips, rent, n }) => ({
    path: `from/${slug}/`,
    og: `og/from-${slug}.jpg`,
    crumbs: [['동네별 출근길', 'from/'], [from, `from/${slug}/`]],
    title: `${from}에서 자취하면 출근길은 얼마나 붐빌까`,
    desc: `${from}에서 ${trips.map(([to, over]) => `${to}까지 혼잡 시간 ${mins(over)}`).join(', ')}이에요. 월세 중간값 ${rent}만 원. ${n ? `최근 AI 답변 ${n}개가 ${josa(from, '을', '를')} 추천했어요. ` : ''}아침 8시 지하철 한 칸에 몇 명이 타는지 직접 타 보세요.`,
  }),

  // /from/bongcheon/gangnam/ 처럼 동네와 회사의 짝마다
  pair: ({ slug, slugTo, from, to, most, trip }) => {
    const crowd = !trip.over ? '정원을 한 번도 넘지 않아요.'
      : mins(trip.ride) === mins(trip.over) ? '이동하는 내내 정원 초과예요.'
      : `그중 혼잡 시간은 ${mins(trip.over)}이에요.`;
    return {
      path: `from/${slug}/${slugTo}/`,
      og: `og/${slug}-${slugTo}.jpg`,
      crumbs: [['동네별 출근길', 'from/'], [from, `from/${slug}/`], [`${to} 출근`, `from/${slug}/${slugTo}/`]],
      title: `${from}에서 ${to}까지 아침 8시 지하철, 한 칸에 최대 ${most}명`,
      desc: `${from}에서 ${to}까지 열차 ${Math.round(trip.ride)}분. ${crowd} 7:30, 8:00, 8:30의 구간별 탑승 인원을 확인하고 직접 타 보세요.`,
    };
  },

  // /from/
  places: ({ count }) => ({
    path: 'from/',
    og: 'og/from.jpg',
    crumbs: [['동네별 출근길', 'from/']],
    title: `AI가 추천한 자취 동네 ${count}곳, 동네별 출근길`,
    desc: `AI가 사회초년생에게 추천한 동네 ${count}곳의 아침 8시 출근길을 모았어요. 강남까지 혼잡 시간, 월세 중간값, GenRank.com 답변 수를 비교해 보세요.`,
  }),

  // /week/
  week: ({ when, ais, named, question }) => ({
    path: 'week/',
    og: 'og/week.jpg',
    crumbs: [['이번 주 AI 답변', 'week/']],
    title: `${when}, AI ${named}곳이 추천한 자취 동네`,
    desc: `「${question}」에 AI ${ais}곳이 ${when}에 답한 내용이에요. 어느 동네를 추천했고 출근길을 어떻게 설명했는지 모았어요.`,
  }),

  // /q/realestate-best-general/ 처럼 GenRank.com의 질문마다. 끝 이름은 GenRank.com의 질문 주소와 같다
  question: ({ slug, question, total, weeks, crowd }) => ({
    path: `q/${slug}/`,
    og: `og/q-${slug}.jpg`,
    crumbs: [['이번 주 AI 답변', 'week/'], ['질문', `q/${slug}/`]],
    title: `「${question}」 AI 답변 ${total}개의 출근길`,
    desc: `최근 ${weeks}주 답변 ${total}개 중 열차나 출근길이 붐빈다고 말한 답변은 ${crowd}개예요. 답변마다 첫 번째로 추천한 동네에서 강남까지, 정원을 넘긴 칸에 몇 분 타는지 적었어요.`,
  }),

  // /week/2026-12-20/ 처럼 지난 주마다. 새 주가 나오면 앞 주가 여기로 옮겨 와서, 공유한 답변을 나중에도 볼 수 있다
  past: ({ week, when, ais, question, top }) => ({
    path: `week/${week}/`,
    og: `og/week-${week}.jpg`,
    crumbs: [['이번 주 AI 답변', 'week/'], [when, `week/${week}/`]],
    title: `${week.slice(0, 4)}년 ${when} AI가 추천한 자취 동네`,
    desc: `「${question}」에 AI ${ais}곳이 ${week.slice(0, 4)}년 ${when}에 답한 내용이에요. ${top.join(', ')} 등을 추천했고, 강남까지 혼잡 시간도 함께 적었어요.`,
  }),

  // /ai/claude/ 처럼 AI마다
  ai: ({ slug, ai, count, low, weeks }) => ({
    path: `ai/${slug}/`,
    og: `og/ai-${slug}.jpg`,
    crumbs: [['이번 주 AI 답변', 'week/'], [ai, `ai/${slug}/`]],
    title: `${josa(ai, '이', '가')} 추천한 자취 동네 ${count}곳, 덜 붐비는 순서`,
    desc: `${josa(ai, '이', '가')} 최근 ${weeks}주 동안 사회초년생에게 추천한 동네예요. 강남까지는 ${josa(low.st, '이', '가')} 혼잡 시간 ${mins(low.over)}으로 가장 짧아요. 추천 문장과 월세도 함께 봐요.`,
  }),

  // /line/2/ 처럼 호선마다
  line: ({ line, count, low, crowd, total }) => ({
    path: `line/${line}/`,
    og: `og/line-${line}.jpg`,
    crumbs: [['동네별 출근길', 'from/'], [`${line}호선`, `line/${line}/`]],
    title: `${line}호선 자취 동네 ${count}곳, 아침 8시 출근길 비교`,
    desc: `AI가 추천한 동네 중 ${line}호선이 지나는 곳이에요. 강남까지는 ${josa(low.st, '이', '가')} 혼잡 시간 ${mins(low.over)}으로 가장 짧아요. AI 답변 ${total}개 중 ${line}호선이 붐빈다고 말한 답변은 ${crowd}개였어요.`,
  }),

  // /how/
  how: () => ({
    path: 'how/',
    og: 'og/how.jpg',
    crumbs: [['계산 방법', 'how/']],
    title: '계산 방법과 출처',
    desc: 'AI 답변에서 동네를 고르는 방법, 아침 지하철 한 칸의 탑승 인원을 계산하는 방법, 휴대폰에 나오는 방의 출처를 정리했어요.',
  }),

  missing: () => ({
    path: '404.html',
    og: 'og/home.jpg',
    crumbs: [],
    title: '페이지를 찾을 수 없어요',
    desc: '찾는 페이지가 없어요.',
  }),
});

/** 검색엔진이 읽는 자료. 첫 쪽은 게임, 나머지는 첫 쪽부터 그 쪽까지의 자리 */
export const graphOf = ({ site, root, url, title, desc, image, crumbs }) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: site, url: root, inLanguage: 'ko' },
    crumbs.length
      ? { '@type': 'BreadcrumbList', itemListElement: [[site, ''], ...crumbs].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: root + path })) }
      : { '@type': 'VideoGame', name: site, url, description: desc, image, inLanguage: 'ko', gamePlatform: '웹 브라우저', playMode: 'SinglePlayer', isAccessibleForFree: true },
    { '@type': 'WebPage', name: title, url, description: desc, inLanguage: 'ko', primaryImageOfPage: image },
  ],
});

/** 쪽마다 다른 <head>. 검색엔진과 메신저가 읽는 값이 모두 첫 HTML에 들어간다 */
export const headTags = ({ esc, site, title, desc, url, image, index, graph }) => `<title>${esc(title.includes(site) ? title : `${title} | ${site}`)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="${index ? 'index,follow' : 'noindex'}">
<meta name="theme-color" content="#33363a">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${site}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="800"><meta property="og:image:height" content="420"><meta property="og:image:alt" content="${esc(title)}. 위에서 내려다본 지하철 칸 그림"><meta name="twitter:card" content="summary_large_image">${graph ? `\n<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>` : ''}`;
