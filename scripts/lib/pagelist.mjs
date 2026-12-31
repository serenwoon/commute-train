// 만든 쪽을 모두 적은 목록(docs/pages.md). 쪽마다 주소, 제목, 설명, 공유 그림이 다른 것을 저장소에서도 볼 수 있다
const KINDS = [
  ['첫 쪽', p => p === ''],
  ['회사마다', p => p.startsWith('to/')],
  ['추천 동네마다', p => /^from\/[^/]+\/$/.test(p)],
  ['동네와 회사의 짝마다', p => /^from\/[^/]+\/[^/]+\/$/.test(p)],
  ['추천 동네 모음', p => p === 'from/'],
  ['호선마다', p => p.startsWith('line/')],
  ['이번 주 AI 답변', p => p === 'week/'],
  ['질문마다', p => p.startsWith('q/')],
  ['AI마다', p => p.startsWith('ai/')],
  ['지난 주마다', p => /^week\/[^/]+\/$/.test(p)],
  ['계산 방법과 출처', p => p === 'how/'],
];

/** rows: { path, title, desc, image }의 배열. root: 배포 주소 */
export function pageList(rows, { root, when }) {
  const row = r => `| [/${r.path}](${root}${r.path}) | ${r.title} |`;
  const kinds = KINDS.map(([name, is]) => ({ name, l: rows.filter(r => is(r.path)) }));
  return `# 쪽 목록

\`node scripts/build.mjs\`가 쪽과 함께 만드는 파일입니다. 손으로 고치지 않습니다. ${when}에 측정한 답으로 만들었습니다.

주소 ${rows.length}개가 저마다 따로 된 HTML 파일이고, 제목, 설명, 공유 그림, 대표 주소(canonical)가 첫 HTML에 들어 있습니다. 게임 안에서 링크를 누르지 않고 주소로 바로 열 수 있습니다. 제목과 설명을 정하는 코드는 [scripts/lib/meta.mjs](../scripts/lib/meta.mjs), 566쪽을 모두 열어 확인하는 시험은 [test/site.test.mjs](../test/site.test.mjs)입니다.

## 종류마다 한 쪽씩

${kinds.map(({ name, l: [r, ...more] }) => `### ${name}${more.length ? ` ${more.length + 1}쪽` : ''}

- 주소: ${root}${r.path}
- 제목: ${r.title}
- 설명: ${r.desc}
- 공유 그림: ${r.image}
`).join('\n')}
## 모든 쪽

${kinds.map(({ name, l }) => `### ${name}

| 주소 | 제목 |
|---|---|
${l.map(row).join('\n')}
`).join('\n')}`.replace(/566쪽/g, `${rows.length}쪽`);
}
