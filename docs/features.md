# 기능

[README로 돌아가기](../README.md)

## 게임 순서

1. **회사 고르기**: 서울 1~9호선 255개 역 중에서 고릅니다. 회사가 다르면 문제도 다르고, 같은 주에 같은 회사를 고른 사람은 모두 같은 문제를 풉니다.
2. **방 고르기**: 하루에 방 셋이 나옵니다. 동네 이름은 가리고 월세와 보증금, 건물 종류, 추천한 AI 이름, 그 AI가 한 말을 보여 줍니다. 5일에 한 번은 **흔들기 찬스**를 쓸 수 있습니다. 휴대폰을 좌우로 흔들면 열차 지붕이 열리는데, 한산한 칸은 사람들이 우르르 움직이고 꽉 찬 칸은 꿈쩍도 안 합니다. 처음 써 보는 월요일에 방마다 반응이 갈리도록 요일 순서를 정하고, 세 방의 반응이 모두 같으면 찬스를 돌려줍니다.
3. **출근하기**: 방을 고르면 이름이 드러나고, 회사까지 가는 아침 8시 열차에 실제 혼잡도만큼 사람이 탑니다. 정원을 넘긴 칸에 타고 있던 시간이 혼잡 시간으로 쌓입니다. 월세 합계와 혼잡 시간이 모두 제한 안에 들어야 합니다.
4. **하루 결과**: 세 방의 출근길을 노선도로 보여 주고(선이 길수록 오래 타고, 굵은 선은 정원을 넘긴 구간입니다), 같은 AI 답변에 더 덜 붐비는 동네가 있었는지 알려 줍니다. 그 AI가 참고한 자료의 제목에 붐빈다는 말이 있었는지, 지금까지 고른 AI들이 똑같이 참고한 사이트가 어디인지, 몇 주 연속 추천된 동네인지도 나옵니다.
5. **계약하기**: 금요일이 지나면 바로 결과가 나옵니다. 타 본 방 옆의 「계약하기」를 누르면 1년 월세와 1년 혼잡 시간을 다른 방과 비교해 줍니다. 그 방에서 회사까지 가는 실제 열차를 타 보도록 캘린더에 넣을 수 있습니다. 중간에 실패해도 타 본 방 중에서 고를 수 있습니다.
6. **AI에게 다시 묻기**: 원래 질문에 내 회사, 출근 시간, 월세를 더한 질문을 만들어 줍니다. 복사해서 자주 쓰는 AI에 묻고, 새로 추천받은 동네에서 회사까지 바로 타 볼 수 있습니다.
7. **친구에게 도전장 보내기**: 링크를 받은 친구는 같은 문제로 내 기록에 도전하고, 끝나면 요일마다 두 사람이 고른 방을 비교합니다.

8. **보러 갈 방 비교**: 실제로 보러 갈 동네와 월세를 여덟 곳까지 적어 두면, 내 회사까지의 혼잡 시간이 짧은 순서로 놓고 1년 월세와 1년 혼잡 시간의 차이를 알려 줍니다. 적은 방은 브라우저에만 저장하고, 다음에 열어도 남아 있습니다.

싼 방만 골라도, 덜 붐비는 방만 골라도 금요일까지 가지 못하게 맞췄습니다. 결과 화면에서는 가장 붐빈 날에 AI가 한 말에서 단어 하나를 바꿔 카드로 남길 수 있습니다. 한 번 끝까지 하고 나면 한 문제만 풀거나 두 엄지로 열차를 직접 타 볼 수도 있습니다.

## 왜 만들었고, 무엇을 찾았나

- 만든 까닭: 여러 AI에게 사회초년생이 자취하기 좋은 동네를 물으면 봉천과 신림을 자주 추천합니다. 출근이 편하다는 말은 많은데 열차가 붐빈다는 말은 거의 없습니다. 방을 계약하기 전에 그 열차를 한번 타 보게 하고 싶었습니다.
- 세어 보니: 이 질문에는 회사가 어디인지 들어 있지 않습니다. 동네를 둘 이상 추천한 최근 4주 답변 20개를 회사 8곳과 짝지으면 160가지입니다. 그중 84가지는 첫 번째로 추천한 동네보다 혼잡 시간이 5분 이상 짧은 동네가 같은 답변 안에 있었습니다(2026년 12월 27일 기준, 이 저장소가 따로 계산한 값). 그래서 회사부터 고르게 했고, 끝나면 회사를 넣은 질문을 돌려줍니다.
- AI가 참고한 자료: 최근 4주 답변에 달린 참고 자료 106개 중 제목을 확인한 것은 100개이고, 붐빈다는 말이 있는 제목은 1개였습니다. gobang.kr과 mydailybyte.com은 서로 다른 AI 4곳이 함께 참고했습니다. 봉천과 신림은 10월 25일부터 10주 연속 추천됐습니다(2026년 12월 27일 기준. 제목과 사이트만 확인했고 글 내용은 읽지 않았습니다).

## 기능마다 볼 화면과 코드

| 기능 | 볼 화면 | 코드 | 시험 |
|---|---|---|---|
| 회사마다 다른 5일 문제 | 첫 화면의 「내 회사에서 가까운 역」 | `src/five.js` | `test/week5.test.mjs` |
| 흔들기 찬스 | 방 고르기 화면의 「흔들기 찬스」 | `src/shake.js`, `src/car.js`의 `roofOver` | `test/shake.test.mjs` |
| 월세 합계와 혼잡 시간 판정, 1년 비교 | 하루 결과, 계약하기 | `src/week5.js` | `test/week5.test.mjs` |
| 내 회사를 넣은 질문 만들기 | 결과 화면의 「AI에게 다시 물어보세요」, [회사 쪽](https://serenwoon.github.io/commute-train/to/gangnam/#ask) | `src/words.js`의 `askOf` | `test/words.test.mjs`, `test/site.test.mjs` |
| 보러 갈 방을 적어 두고 비교 | 첫 화면의 「보러 갈 방 비교」, 5일 결과의 「보러 갈 방 비교하기」, 동네 하나를 타 본 결과의 「보러 갈 방에 추가」 | `src/visit.js` | `test/visit.test.mjs` |
| 도전장 링크와 친구 기록 비교 | 결과 화면의 「친구에게 도전장 보내기」, 「친구와 비교」 | `src/week5.js`의 `codeOf`, `readCode`, `duel` | `test/week5.test.mjs` |
| 가장 빠른 길과 구간마다 탑승 인원 | 열차, 노선도 | `src/net.js`, `src/map.js` | `test/look.test.mjs`, `test/map.test.mjs` |
| 같은 답변 안의 차이 세기 | 첫 쪽 아래 「같은 답변도 회사에 따라 결과가 달라요」 | `scripts/lib/week.mjs`의 `gapOf` | `test/week.test.mjs` |
| 붐빈다고 말한 답변 세기 | 첫 쪽 아래 맨 앞 | `scripts/lib/week.mjs`, `scripts/build.mjs`의 `crowdHead` | `test/week.test.mjs`, `test/site.test.mjs` |
| AI가 참고한 자료, 겹치는 사이트 | 하루 결과의 노선도 아래, 첫 쪽 아래 「AI는 무엇을 보고 추천했을까요?」 | `scripts/lib/sources.mjs`, `src/words.js`의 `srcLine`, `bothSite` | `test/sources.test.mjs`, `test/site.test.mjs` |
| 몇 주 연속 추천된 동네인지 | 하루 결과, [이번 주 AI 답변](https://serenwoon.github.io/commute-train/week/)의 10주 표 | `scripts/lib/history.mjs` | `test/sources.test.mjs` |
| 호선마다, AI마다, 지난 주마다 보기 | [2호선](https://serenwoon.github.io/commute-train/line/2/), [Claude](https://serenwoon.github.io/commute-train/ai/claude/), [12월 20일](https://serenwoon.github.io/commute-train/week/2026-12-20/) | `scripts/build.mjs`, `scripts/lib/meta.mjs` | `test/site.test.mjs` |
| 뒤로 가기, 글자 대비, 색 규칙 | 게임 화면 모두 | `src/trail.js`, `src/style.css` | `test/phone.test.mjs`, `scripts/phone.mjs` |
| 매주 새 답변 받기 | [이번 주 AI 답변](https://serenwoon.github.io/commute-train/week/) | `scripts/lib/genrank.mjs`, `.github/workflows/weekly.yml` | `test/genrank.test.mjs`, `test/answers.test.mjs` |
