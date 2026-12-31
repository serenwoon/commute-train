// 보러 갈 방. 실제로 보러 갈 동네와 월세를 적어 두고 회사까지의 혼잡 시간으로 비교한다. 이 브라우저에만 저장한다
const VISITS = 8, okWon = n => Number.isInteger(n) && n > 0 && n < 1000;
// 「60」, 「60만 원」처럼 적은 월세(만 원). 쓸 수 없으면 0
const wonOf = t => { const m = /^\s*(\d{1,3})\s*(?:만\s*원?)?\s*$/.exec(t); return m ? +m[1] : 0; };
const cleanVisits = (v, known) => (Array.isArray(v) ? v : []).filter(x => x && known(x.st) && okWon(x.won)).map(({ st, won }) => ({ st, won })).slice(0, VISITS);
const addVisit = (l, { st, won }) => l.length >= VISITS || l.some(x => x.st === st && x.won === won) ? l : [...l, { st, won }];
// 혼잡 시간이 짧은 순서, 같으면 싼 순서. i는 적은 순서, here는 회사 동네라 열차를 타지 않는 방
const visitRows = (l, to, trip) => l.map(({ st, won }, i) => {
  const here = st === to, t = here ? { over: 0, ride: 0 } : trip(st, to);
  return { st, won, i, over: tenth(t.over), ride: t.ride, here };
}).sort((a, b) => a.over - b.over || a.won - b.won);
// 카카오맵에서 그 역 둘레의 부동산을 찾는 주소
const agentUrl = yk => 'https://map.kakao.com/link/search/' + encodeURIComponent(yk + ' 부동산');
// 부동산에 보낼 문자. 월세와 역만 적고 내 이름이나 연락처는 넣지 않는다
const agentText = (yk, won, work, ride) => `안녕하세요. ${yk} 근처에서 보증금 1,000만 원 이하, 월세 ${comma(won)}만 원 이하 원룸을 찾고 있어요. ${work}까지 지하철로 출근해요(열차 약 ${ride}분). 볼 수 있는 방이 있을까요?`;
// 가장 덜 붐비는 방과 가장 싼 방의 1년 차이. 혼잡 시간 1분 안쪽은 같다고 본다
function visitLine(rows) {
  if (!rows.length) return '보러 갈 동네와 월세를 적어 두면 출근길을 비교해 드려요.';
  if (rows.length === 1) return '한 곳 더 적으면 비교할 수 있어요!';
  const low = rows[0].over, cheap = [...rows].sort((a, b) => a.won - b.won || a.over - b.over)[0], calm = rows.filter(x => x.over - low < 1).sort((a, b) => a.won - b.won)[0];
  if (rows[rows.length - 1].over - low < 1) return rows.every(x => x.won === cheap.won) ? '혼잡 시간도 월세도 비슷해요. 직접 타 보고 비교해 보세요!' : `혼잡 시간은 비슷해요. 월세는 ${cheap.st} 방이 가장 싸요.`;
  if (calm.won === cheap.won) return `${calm.st} 방이 월세도 가장 싸고 혼잡 시간도 가장 짧아요!`;
  return `${calm.st} 방은 가장 싼 ${cheap.st} 방보다 1년에 월세를 ${comma((calm.won - cheap.won) * 12)}만 원 더 내고, 혼잡 시간은 ${Math.round((cheap.over - calm.over) * YEAR / 60)}시간 줄어요.`;
}
