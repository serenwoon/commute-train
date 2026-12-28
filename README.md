# 자취방 계약 전에 출근부터

AI가 추천한 동네로 방을 보러 가기 전날 밤에 해 보는 게임입니다. 내 회사에서 가까운 역을 고르고, 그 동네에서 월요일부터 금요일까지 출근합니다. 금요일이 지나면 타 본 방 중 하나를 골라 계약합니다.

> **AI 답변 24개 중 2호선이 붐빈다고 말한 답변은 0개였습니다.** 그런데 신림과 함께 AI가 가장 자주 추천한 봉천에서 강남까지 가는 아침 8시 열차는 15분 내내 정원 초과이고, 정원 160명인 칸에 232명까지 탑니다. (GenRank.com 최근 4주 답변, 2026년 12월 27일 기준. 탑승 인원은 공공데이터로 이 저장소가 따로 계산한 값)

1. **회사 고르기**: 서울 1~9호선 255개 역 중에서 고릅니다. 회사가 다르면 문제도 다르고, 같은 주에 같은 회사를 고른 사람은 모두 같은 문제를 풉니다.
2. **방 고르기**: 하루에 방 셋이 나옵니다. 동네 이름은 가리고 월세와 보증금, 건물 종류, 추천한 AI 이름, 그 AI가 한 말을 보여 줍니다. 5일에 한 번은 **흔들기 찬스**를 쓸 수 있습니다. 휴대폰을 좌우로 흔들면 열차 지붕이 열리는데, 한산한 칸은 사람들이 우르르 움직이고 꽉 찬 칸은 꿈쩍도 안 합니다. 처음 써 보는 월요일에 방마다 반응이 갈리도록 요일 순서를 정하고, 세 방의 반응이 모두 같으면 찬스를 돌려줍니다.
3. **출근하기**: 방을 고르면 이름이 드러나고, 회사까지 가는 아침 8시 열차에 실제 혼잡도만큼 사람이 탑니다. 정원을 넘긴 칸에 타고 있던 시간이 혼잡 시간으로 쌓입니다. 월세 합계와 혼잡 시간이 모두 제한 안에 들어야 합니다.
4. **하루 결과**: 세 방의 출근길을 노선도로 보여 주고(선이 길수록 오래 타고, 굵은 선은 정원을 넘긴 구간입니다), 같은 AI 답변에 더 덜 붐비는 동네가 있었는지 알려 줍니다. 그 AI가 참고한 자료의 제목에 붐빈다는 말이 있었는지, 지금까지 고른 AI들이 똑같이 참고한 사이트가 어디인지, 몇 주 연속 추천된 동네인지도 나옵니다.
5. **계약하기**: 금요일이 지나면 바로 결과가 나옵니다. 타 본 방 옆의 「계약하기」를 누르면 1년 월세와 1년 혼잡 시간을 다른 방과 비교해 줍니다. 그 방에서 회사까지 가는 실제 열차를 타 보도록 캘린더에 넣을 수 있습니다. 중간에 실패해도 타 본 방 중에서 고를 수 있습니다.
6. **AI에게 다시 묻기**: 원래 질문에 내 회사, 출근 시간, 월세를 더한 질문을 만들어 줍니다. 복사해서 자주 쓰는 AI에 묻고, 새로 추천받은 동네에서 회사까지 바로 타 볼 수 있습니다.
7. **친구에게 도전장 보내기**: 링크를 받은 친구는 같은 문제로 내 기록에 도전하고, 끝나면 요일마다 두 사람이 고른 방을 비교합니다.

싼 방만 골라도, 덜 붐비는 방만 골라도 금요일까지 가지 못하게 맞췄습니다. 결과 화면에서는 가장 붐빈 날에 AI가 한 말에서 단어 하나를 바꿔 카드로 남길 수 있습니다. 한 번 끝까지 하고 나면 한 문제만 풀거나 두 엄지로 열차를 직접 타 볼 수도 있습니다.

- 해 보기: https://serenwoon.github.io/commute-train/
- 만든 까닭: 여러 AI에게 사회초년생이 자취하기 좋은 동네를 물으면 봉천과 신림을 자주 추천합니다. 출근이 편하다는 말은 많은데 열차가 붐빈다는 말은 거의 없습니다. 방을 계약하기 전에 그 열차를 한번 타 보게 하고 싶었습니다.
- 세어 보니: 이 질문에는 회사가 어디인지 들어 있지 않습니다. 동네를 둘 이상 추천한 최근 4주 답변 20개를 회사 8곳과 짝지으면 160가지입니다. 그중 84가지는 첫 번째로 추천한 동네보다 혼잡 시간이 5분 이상 짧은 동네가 같은 답변 안에 있었습니다(2026년 12월 27일 기준, 이 저장소가 따로 계산한 값). 그래서 회사부터 고르게 했고, 끝나면 회사를 넣은 질문을 돌려줍니다.
- AI가 참고한 자료: 최근 4주 답변에 달린 참고 자료 106개 중 제목을 확인한 것은 100개이고, 붐빈다는 말이 있는 제목은 1개였습니다. gobang.kr과 mydailybyte.com은 서로 다른 AI 4곳이 함께 참고했습니다. 봉천과 신림은 10월 25일부터 10주 연속 추천됐습니다(2026년 12월 27일 기준. 제목과 사이트만 확인했고 글 내용은 읽지 않았습니다).

출처: [GenRank.com](https://www.genrank.com/ko-kr/q/realestate-best-general)

## 휴대폰 화면

| 방 고르기 | 출근 열차 | 하루 결과 | 계약하기 |
|---|---|---|---|
| <img src="docs/1-choose.jpg" width="200" alt="월요일 강남 출근. 월세 70만, 62만, 47만 원인 방 셋과 AI가 추천한 문장이 전단지 석 장에 적혀 있다. 동네 이름은 테이프로 가려져 있다"> | <img src="docs/2-ride.jpg" width="200" alt="위에서 내려다본 2호선 열차. 정원 160명인 칸에 232명이 타고, 노란 패딩을 입은 내가 가운데에 있다"> | <img src="docs/3-day.jpg" width="200" alt="화요일, 서울대입구에서 강남까지 혼잡 시간 13.5분. 같은 Claude 답변에 나온 성수는 0분이라고 적혀 있다. 세 방에서 강남까지 가는 길이 노선도로 그려져 있고, 붐비는 구간은 굵은 선이다. 지금까지 고른 AI 2곳이 똑같이 참고한 사이트가 적혀 있다. 아래에 요일 다섯 역과 남은 예산이 있다"> | <img src="docs/4-office.jpg" width="200" alt="5일 동안 고른 방 다섯 개마다 계약하기 단추가 있고, 서울대입구 방에 빨간 계약 도장이 찍혀 있다. 1년 월세 720만 원, 1년 혼잡 시간 55시간이고, 가장 덜 붐빈 삼전 방보다 월세는 24만 원 아끼고 혼잡 시간은 55시간 늘어난다고 적혀 있다"> |

| 흔들기 찬스 | AI에게 다시 묻기 | 친구와 비교 |
|---|---|---|
| <img src="docs/7-shake.jpg" width="200" alt="우르르 움직여요. 위에서 내려다본 열차에서 사람들이 한쪽으로 쏠려 있고, 사람들이 39cm 움직였고 가장 붐빌 때도 정원을 넘지 않는다고 적혀 있다. 방 셋 중 월세 50만 원인 방이 골라져 있다"> | <img src="docs/5-ask.jpg" width="200" alt="AI에게 다시 물어보세요. 이번 주 참고 자료 25개 중 제목을 확인한 24개에 붐빈다는 말은 없었다고 적혀 있다. 사회초년생이 자취하기 좋은 동네 추천해 줘라는 원래 질문에 아침 8시, 강남역, 월세 60만 원 이하를 더한 글이 말풍선에 있고, 더한 부분에 노란 칠이 되어 있다. 아래에 질문 복사하기 단추가 있다"> | <img src="docs/6-duel.jpg" width="200" alt="5일 출근 성공. 친구보다 혼잡 시간이 27.8분 짧아요, 이겼어요라고 적혀 있고, 월요일부터 금요일까지 나와 친구가 고른 동네와 혼잡 시간이 표로 나란히 있다"> |

- **화면 모양**: 지하철역과 전봇대에서 보는 물건으로 만들었습니다. 방 셋은 테이프로 붙인 전단지이고, 뜯어 가는 종이에는 추천한 AI 이름이 적혀 있습니다. 결과는 노선도입니다. 붐비는 구간은 선이 굵어지고, 요일 다섯은 역 다섯으로 이어집니다.
- **둥근 곳과 각진 곳**: 모서리도 물건을 따릅니다. 역명판은 양 끝이 둥근 흰 판에 호선 색 테를 두른 모양이고, 단추도 거기에 맞췄습니다. 전단지, 테이프, 뜯어 가는 종이는 잘라 붙인 종이라서 각을 그대로 두었습니다.
- **색**: 바탕은 역 안내판처럼 먹색과 흰색이고, 색은 뜻이 있을 때만 씁니다. 호선 색은 호선 번호, 역명판 테, 노선도에만 나와서 초록이 보이면 2호선, 갈색이 보이면 9호선입니다. 노란색은 나와 다음에 누를 단추, 빨간색은 제한을 넘긴 숫자, 계약 도장, 고쳐 쓴 글씨입니다. 전단지만 실제 색지처럼 분홍, 노랑, 하늘, 연두 종이를 씁니다. 초록을 2호선과 전단지 종이에만 쓰는지는 `test/phone.test.mjs`가 확인합니다.
- **글꼴**: 제목과 숫자는 간판처럼 굵은 Black Han Sans, 읽는 글은 역 안내판처럼 Gothic A1입니다. 사람이 바꾼 단어만 손글씨(Nanum Pen Script)로 보여 줍니다.
- **순서**: 한 화면에서 할 일은 하나입니다. 첫 화면에는 한 줄 규칙, 회사 고르는 칸, 시작 단추만 있고, 다른 방식은 한 번 해 본 뒤에 보입니다. 혼잡 시간이 무엇인지는 방을 고르는 화면 맨 위에서 알려 줍니다. 월세와 AI의 말을 읽고, 열차를 보고, 결과를 확인하고, 다음 날로 넘어갑니다. 금요일이 지나면 결과가 먼저 나오고, 단어 바꾸기는 그 안에서 고릅니다. 실패하면 「다시 도전하기」가 맨 위로 올라옵니다. 결과 화면 위쪽에는 가장 붐빈 구간의 열차가 그대로 남습니다.
- **크기**: 화면 크기 여섯 가지에서 회사 고르기부터 5일 결과까지 플레이하고 딸린 쪽도 열어 쟀습니다. 결과는 아래 표에 있습니다. 넓은 화면에서는 왼쪽에 게임, 오른쪽에 자료가 나란히 나옵니다.
- **뒤로 가기**: 게임 중에 휴대폰의 뒤로 가기를 누르면 사이트를 나가지 않고 첫 화면으로 돌아갑니다. 역 고르기에서는 그 칸만 닫힙니다. 5일 출근은 멈춘 요일부터 이어집니다.
- **홈 화면에 추가**: 추가하면 역명판 모양 아이콘이 생기고, 주소 칸 없이 게임만 열립니다.
- **흔들기**: 휴대폰을 흔들 수 없으면 열차를 손가락으로 밀거나, 화살표 키를 누르거나, 「버튼으로 흔들기」를 누릅니다. 어느 쪽이든 결과는 같습니다. 아이폰은 처음 한 번 허락을 묻습니다. 움직임은 이 화면에서만 읽고 저장하거나 보내지 않습니다.
- **배려**: 「움직임 줄이기」 설정을 따르고, 색으로 구분한 곳에는 글도 함께 적습니다. 자료가 4초 안에 오지 않으면 「연결이 느려요」라고 알리고, 20초가 지나거나 끊기면 다시 시도하는 단추를 보여 줍니다. AI 답변만 받지 못했을 때는 역을 직접 골라 열차를 탈 수 있습니다.

### 화면에서 잰 값

`node scripts/phone.mjs`가 크롬을 띄워 320×568, 360×640, 390×844, 430×932, 844×390(가로), 1280×800에서 화면 126개를 열고 잽니다. 하나라도 어긋나면 실패로 끝납니다. 2026년 12월 28일에 잰 값입니다.

| 잰 것 | 기준 | 어긋난 곳 |
|---|---|---|
| 화면 밖으로 넘친 글자와 단추 | 0px | 0 |
| 단추와 메뉴의 크기 | 가로세로 44px 이상 | 0 |
| 문장과 표 안의 링크, 고쳐 쓸 단어의 높이 | 24px 이상 | 0 |
| 글자 크기 | 12px 이상 | 0 |
| 글자와 배경의 대비 | 4.5 이상, 큰 글자는 3 이상 | 0 |

누르는 칸 약 10,400개와 글자 약 26,300곳을 쟀습니다(크기마다 다시 센 수이고, 나오는 방에 따라 조금 달라집니다). 열차 그림 위의 글자처럼 배경이 그림이거나 비치는 곳은 대비를 정할 수 없어 뺐습니다. 크롬에서 잰 값이고, 실제 아이폰의 사파리에서는 재지 않았습니다.

### 화면 크기마다 바뀌는 배치

규칙은 모두 `src/style.css`에 있습니다. 파일 맨 위에 크기마다 바뀌는 것을 적었고, 규칙마다 어떤 화면을 위한 것인지 설명을 붙였습니다.

| 화면 | 바뀌는 곳 | 규칙 |
|---|---|---|
| 너비 359px 이하 | 단추와 방 고르는 칸의 안쪽 여백과 글자를 줄입니다 | `@media (max-width:359px)` |
| 높이 700px 이하인 휴대폰 | 첫 화면의 제목과 간격을 줄여 시작 단추까지 한 화면에 넣습니다 | `@media (max-height:700px) and (max-width:999px)` |
| 가로로 돌린 휴대폰 | 열차는 왼쪽, 시작 단추와 AI의 말, 혼잡 시간은 오른쪽에 놓습니다 | `@media (max-height:539px) and (min-width:560px)` |
| 너비 1000px 이상 | 왼쪽 480px에 게임을 고정하고 오른쪽에 자료를 펼칩니다 | `@media (min-width:1000px)` |
| 움직임 줄이기 설정 | 도장, 청테이프, 숫자의 움직임을 끕니다 | `@media (prefers-reduced-motion:reduce)` |

### 자료가 없거나 늦을 때 나오는 문구

| 때 | 문구 |
|---|---|
| 4초가 지나도 자료가 오지 않음 | 연결이 느려요. 잠시만 기다려 주세요 |
| 인터넷이 끊김 | 인터넷 연결이 끊겼어요. 연결을 확인하고 다시 시도해 주세요. |
| 열차 자료를 받지 못함(20초) | 열차 정보를 불러오지 못했어요. 구간별 인원은 아래에서 볼 수 있어요. |
| 찾는 역이 없음 | 역을 찾을 수 없어요. 서울 1~9호선 역만 고를 수 있어요. |
| 그 주에 동네를 추천하지 않은 AI가 있음 | 이번 주에는 추천한 동네가 없어요 |
| 새 주의 답을 아직 받지 못함 | 새 답변을 아직 받지 못해 지난 답변을 보여 줘요 |

## 기능마다 볼 화면과 코드

| 기능 | 볼 화면 | 코드 | 시험 |
|---|---|---|---|
| 회사마다 다른 5일 문제 | 첫 화면의 「내 회사에서 가까운 역」 | `src/five.js` | `test/week5.test.mjs` |
| 흔들기 찬스 | 방 고르기 화면의 「흔들기 찬스」 | `src/shake.js`, `src/car.js`의 `roofOver` | `test/shake.test.mjs` |
| 월세 합계와 혼잡 시간 판정, 1년 비교 | 하루 결과, 계약하기 | `src/week5.js` | `test/week5.test.mjs` |
| 내 회사를 넣은 질문 만들기 | 결과 화면의 「AI에게 다시 물어보세요」, [회사 쪽](https://serenwoon.github.io/commute-train/to/gangnam/#ask) | `src/words.js`의 `askOf` | `test/words.test.mjs`, `test/site.test.mjs` |
| 도전장 링크와 친구 기록 비교 | 결과 화면의 「친구에게 도전장 보내기」, 「친구와 비교」 | `src/week5.js`의 `codeOf`, `readCode`, `duel` | `test/week5.test.mjs` |
| 가장 빠른 길과 구간마다 탑승 인원 | 열차, 노선도 | `src/net.js`, `src/map.js` | `test/look.test.mjs`, `test/map.test.mjs` |
| 같은 답변 안의 차이 세기 | 첫 쪽 아래 「같은 답변도 회사에 따라 결과가 달라요」 | `scripts/lib/week.mjs`의 `gapOf` | `test/week.test.mjs` |
| 붐빈다고 말한 답변 세기 | 첫 쪽 아래 맨 앞 | `scripts/lib/week.mjs`, `scripts/build.mjs`의 `crowdHead` | `test/week.test.mjs`, `test/site.test.mjs` |
| AI가 참고한 자료, 겹치는 사이트 | 하루 결과의 노선도 아래, 첫 쪽 아래 「AI는 무엇을 보고 추천했을까요?」 | `scripts/lib/sources.mjs`, `src/words.js`의 `srcLine`, `bothSite` | `test/sources.test.mjs`, `test/site.test.mjs` |
| 몇 주 연속 추천된 동네인지 | 하루 결과, [이번 주 AI 답변](https://serenwoon.github.io/commute-train/week/)의 10주 표 | `scripts/lib/history.mjs` | `test/sources.test.mjs` |
| 호선마다, AI마다, 지난 주마다 보기 | [2호선](https://serenwoon.github.io/commute-train/line/2/), [Claude](https://serenwoon.github.io/commute-train/ai/claude/), [12월 20일](https://serenwoon.github.io/commute-train/week/2026-12-20/) | `scripts/build.mjs`, `scripts/lib/meta.mjs` | `test/site.test.mjs` |
| 뒤로 가기, 글자 대비, 색 규칙 | 게임 화면 모두 | `src/trail.js`, `src/style.css` | `test/phone.test.mjs`, `scripts/phone.mjs` |
| 매주 새 답변 받기 | [이번 주 AI 답변](https://serenwoon.github.io/commute-train/week/) | `scripts/lib/genrank.mjs`, `.github/workflows/weekly.yml` | `test/genrank.test.mjs`, `test/answers.test.mjs` |

## 따로 열어 공유할 수 있는 주소

동네, 회사, 동네와 회사의 짝, 호선, AI, 지난 주마다 주소가 따로 있습니다. 모두 정적으로 만든 HTML이라 자바스크립트 없이도 표와 글을 읽을 수 있고, 쪽마다 제목과 설명이 다릅니다. 2026년 12월 27일 답변으로는 582쪽입니다.

| 내용 | 주소 예시 |
|---|---|
| 게임 | https://serenwoon.github.io/commute-train/ |
| AI가 추천한 동네 모두 | https://serenwoon.github.io/commute-train/from/ |
| 동네 하나 | https://serenwoon.github.io/commute-train/from/bongcheon/ |
| 동네에서 회사까지 | https://serenwoon.github.io/commute-train/from/bongcheon/gangnam/ |
| 회사 하나. 그 회사의 5일 출근이 바로 열림 | https://serenwoon.github.io/commute-train/to/gangnam/ |
| 다른 회사 역으로 바로 열기 | https://serenwoon.github.io/commute-train/?to=성수 |
| 친구가 보낸 도전장. 회사 주소 뒤에 그 주와 고른 방 번호가 붙음 | `https://serenwoon.github.io/commute-train/to/gangnam/?vs=20261227-01102` |
| 호선 하나. AI가 추천한 동네 중 그 호선이 지나는 곳 | https://serenwoon.github.io/commute-train/line/2/ |
| 이번 주 AI 답변 | https://serenwoon.github.io/commute-train/week/ |
| 지난 주 답변. 새 주가 나와도 남음 | https://serenwoon.github.io/commute-train/week/2026-12-20/ |
| AI 하나. 그 AI의 추천을 덜 붐비는 순서로 | https://serenwoon.github.io/commute-train/ai/claude/ |
| 계산 방법 | https://serenwoon.github.io/commute-train/how/ |
| 전체 목록 | https://serenwoon.github.io/commute-train/sitemap.xml |

### 쪽마다 제목, 설명, 공유 그림이 다릅니다

582쪽은 저마다 따로 있는 HTML 파일이고, 제목, 설명, 공유 그림이 겹치는 쪽이 없습니다. 아래는 2026년 12월 27일 답변으로 만든 쪽의 실제 값입니다. 모든 쪽의 주소와 제목은 [docs/pages.md](docs/pages.md)에 있습니다. 쪽마다 제목과 설명을 정하는 코드는 `scripts/lib/meta.mjs`, 겹치지 않는지 보는 시험은 `test/site.test.mjs`입니다.

쪽 위에는 첫 쪽부터 그 쪽까지의 위치가 나오고, 같은 내용을 검색엔진이 읽는 형식(JSON-LD `BreadcrumbList`)으로도 넣었습니다. 첫 쪽에는 게임 정보(`VideoGame`)가 있습니다. 공유 그림에는 그림 설명(`og:image:alt`)을 붙였습니다. 새 주에 처음 나온 동네는 그림을 찍기 전까지 첫 쪽의 그림을 씁니다.

| 쪽 | 개수 | 주소 | 제목 | 설명 | 공유 그림 |
|---|---|---|---|---|---|
| 게임 | 1 | https://serenwoon.github.io/commute-train/ | 자취방 계약 전에 출근부터: AI가 추천한 동네에서 타 보는 아침 8시 지하철 | 방을 보러 가기 전날 밤에 해 보세요! 내 회사 역을 고르고, AI가 사회초년생에게 추천한 동네에서 5일만 출근하는 게임이에요. 매주 새 문제가 나와요. 서울 1~9호선 255개 역, 실제 혼잡도와 실제 계약된 방으로 만들었어요. | [home.jpg](https://serenwoon.github.io/commute-train/og/home.jpg) |
| 동네 모두 | 1 | https://serenwoon.github.io/commute-train/from/ | AI가 추천한 자취 동네 62곳, 동네별 출근길 | AI가 사회초년생에게 추천한 동네 62곳의 아침 8시 출근길을 모았어요. 강남까지 혼잡 시간, 월세 중간값, GenRank.com 답변 수를 비교해 보세요. | [from.jpg](https://serenwoon.github.io/commute-train/og/from.jpg) |
| 동네 하나 | 62 | https://serenwoon.github.io/commute-train/from/bongcheon/ | 봉천에서 자취하면 출근길은 얼마나 붐빌까 | 봉천에서 강남까지 혼잡 시간 15분, 여의도까지 혼잡 시간 9.4분이에요. 월세 중간값 55만 원. 최근 AI 답변 17개가 봉천을 추천했어요. 아침 8시 지하철 한 칸에 몇 명이 타는지 직접 타 보세요. | [from-bongcheon.jpg](https://serenwoon.github.io/commute-train/og/from-bongcheon.jpg) |
| 동네에서 회사까지 | 492 | https://serenwoon.github.io/commute-train/from/bongcheon/gangnam/ | 봉천에서 강남까지 아침 8시 지하철, 한 칸에 최대 232명 | 봉천에서 강남까지 열차 15분. 이동하는 내내 정원 초과예요. 7:30, 8:00, 8:30의 구간별 탑승 인원을 확인하고 직접 타 보세요. | [bongcheon-gangnam.jpg](https://serenwoon.github.io/commute-train/og/bongcheon-gangnam.jpg) |
| 회사 하나 | 8 | https://serenwoon.github.io/commute-train/to/gangnam/ | 강남으로 출근하는 자취 동네, 덜 붐비는 순서 | AI가 추천한 동네에서 강남까지 아침 8시 지하철을 비교했어요. 역삼은 혼잡 시간이 0분이에요. AI 6곳의 답변과 월세도 함께 봐요. | [to-gangnam.jpg](https://serenwoon.github.io/commute-train/og/to-gangnam.jpg) |
| 호선 하나 | 8 | https://serenwoon.github.io/commute-train/line/2/ | 2호선 자취 동네 18곳, 아침 8시 출근길 비교 | AI가 추천한 동네 중 2호선이 지나는 곳이에요. 강남까지는 역삼이 혼잡 시간 0분으로 가장 짧아요. AI 답변 24개 중 2호선이 붐빈다고 말한 답변은 0개였어요. | [line-2.jpg](https://serenwoon.github.io/commute-train/og/line-2.jpg) |
| 이번 주 AI 답변 | 1 | https://serenwoon.github.io/commute-train/week/ | 12월 27일, AI 5곳이 추천한 자취 동네 | 「사회초년생이 자취하기 좋은 동네 추천해 줘」에 AI 6곳이 12월 27일에 답한 내용이에요. 어느 동네를 추천했고 출근길을 어떻게 설명했는지 모았어요. | [week.jpg](https://serenwoon.github.io/commute-train/og/week.jpg) |
| AI 하나 | 5 | https://serenwoon.github.io/commute-train/ai/claude/ | Claude가 추천한 자취 동네 29곳, 덜 붐비는 순서 | Claude가 최근 4주 동안 사회초년생에게 추천한 동네예요. 강남까지는 역삼이 혼잡 시간 0분으로 가장 짧아요. 추천 문장과 월세도 함께 봐요. | [ai-claude.jpg](https://serenwoon.github.io/commute-train/og/ai-claude.jpg) |
| 지난 주 하나 | 3 | https://serenwoon.github.io/commute-train/week/2026-12-20/ | 2026년 12월 20일 AI가 추천한 자취 동네 | 「사회초년생이 자취하기 좋은 동네 추천해 줘」에 AI 6곳이 2026년 12월 20일에 답한 내용이에요. 신림, 화곡, 응암 등을 추천했고, 강남까지 혼잡 시간도 함께 적었어요. | [week-2026-12-20.jpg](https://serenwoon.github.io/commute-train/og/week-2026-12-20.jpg) |
| 계산 방법 | 1 | https://serenwoon.github.io/commute-train/how/ | 계산 방법과 출처 | AI 답변에서 동네를 고르는 방법, 아침 지하철 한 칸의 탑승 인원을 계산하는 방법, 휴대폰에 나오는 방의 출처를 정리했어요. | [how.jpg](https://serenwoon.github.io/commute-train/og/how.jpg) |

## GenRank.com API를 쓰는 곳

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/runs` | 측정이 모두 끝난 가장 새로운 주를 찾습니다 |
| `GET /api/v2/questions/realestate-best-general/results?week=` | 그 주에 AI마다 꼽은 동네, 답 글, 참고 자료(`citations`)를 받습니다 |
| `GET /api/v2/questions/realestate-best-general/history?weeks=10` | 최근 10주 동안 주마다 어느 AI가 그 동네를 추천했는지 받습니다. 새 주가 나왔을 때 한 번만 부릅니다 |

부르는 코드는 `scripts/lib/genrank.mjs`, 답에서 동네와 문장을 고르는 코드는 `scripts/lib/answers.mjs`입니다. 답 전체는 저장하지 않습니다. 동네마다 한 문장과 출근을 말했는지, 붐빈다고 말했는지, 참고한 사이트와 그 제목에 붐빈다는 말이 있었는지만 `data/genrank/<주>.json`에 남깁니다. 참고 자료의 제목과 글 주소는 저장하지 않습니다. 10주 기록은 동네마다 추천한 AI 수로 줄여 `data/genrank/history.json`에 둡니다. GenRank.com의 점수와 순위는 쓰지 않으며, 덜 붐비는 순서는 이 저장소가 공공데이터로 계산합니다.

답변을 보여 주는 곳에는 그 답변이 나온 GenRank.com 페이지로 가는 링크와 측정한 날을 적습니다. 동네 이름과 답변 수는 `/ko-kr/e/<동네>`로, 답변 전체를 센 숫자는 `/ko-kr/q/realestate-best-general`로 이어집니다.

키는 환경 변수 `GENRANK_API_KEY`에서만 읽습니다. 쪽을 만들 때만 쓰고 브라우저로 보내지 않습니다.

`.github/workflows/weekly.yml`이 매주 월, 화, 수요일 아침 8시 17분(한국 시간)에 돌며 새 답을 받아 저장하고 쪽을 다시 만듭니다. 주가 바뀌면 회사마다 문제도 새로 나오고, 게임은 다음 문제가 나오는 날과 주마다, 회사마다의 기록을 보여 줍니다. 고른 회사와 기록은 브라우저 안에만 저장합니다. 도전장을 보낼 때만 그 주와 고른 방 번호가 링크에 들어가고, 이름은 넣지 않습니다. 받은 링크는 규칙대로 끝까지 간 기록인지 확인한 뒤에 쓰고, 지난 주 도전장이면 새 문제를 안내합니다. 답을 받지 못하면 지난 답과 측정한 날을 그대로 보여 줍니다.

### 매주 자동으로 갱신합니다

[`.github/workflows/weekly.yml`](.github/workflows/weekly.yml)의 일정입니다. 시각은 UTC이고, 한국 시간으로는 월, 화, 수요일 아침 8시 17분입니다. GitHub 사정에 따라 몇 시간 늦게 돌 수 있습니다.

```yaml
schedule:
  - cron: '17 23 * * 0'
  - cron: '17 23 * * 1'
  - cron: '17 23 * * 2'
```

시험 → 새 주의 답 받기 → 쪽 만들기 → 받은 답 저장 → 배포 순서로 돌고, 돌아간 기록은 [Actions](https://github.com/serenwoon/commute-train/actions/workflows/weekly.yml)에 남습니다. 일정에 따른 첫 실행은 2026년 12월 28일에 끝났습니다. 그때는 새로 나온 주가 없어 12월 27일 답변을 그대로 썼습니다.

## 내 컴퓨터에서 돌리기

Node.js 22 이상이면 됩니다. 따로 깔 것은 없습니다.

```bash
npm run build
npm run serve
npm test
```

새 답을 받으려면 `.env.example`을 `.env`로 복사해 키를 넣고 `npm run fetch`를 실행합니다. 키가 없어도 저장해 둔 답으로 쪽을 만들 수 있습니다.

## 폴더

| 폴더 | 내용 |
|---|---|
| `src/` | 게임. `pick.js`는 방 셋을 고르고 단어를 바꾸는 규칙, `five.js`는 회사마다 5일 문제를 만드는 규칙, `week5.js`는 5일 출근의 판정과 1년 비교, `shake.js`는 흔들기 찬스의 규칙, `trail.js`는 뒤로 가기, `net.js`는 길 찾기, `core.js`는 열차 규칙, `car.js`는 열차 그림, `card.js`는 고친 말 카드, `app.js`는 놀이와 결과, `words.js`는 화면과 쪽이 함께 쓰는 문장 |
| `scripts/` | 답 받기, 쪽 만들기, 공유 그림 찍기, 화면 크기마다 재기 |
| `docs/` | 이 문서에 쓴 화면 그림과 모든 쪽의 목록 |
| `count/` | 공공데이터에서 `data/net.json`을 만드는 계산(Python 기본 라이브러리만 씀) |
| `data/` | 계산한 결과와 주마다 받은 답변 |
| `test/` | 시험 |

## 공공데이터

원자료는 크기 때문에 넣지 않았습니다. 아래에서 받아 `data/` 아래 폴더에 두고 `python3 count/export_all.py`를 실행하면 `data/net.json`이 다시 만들어집니다.

| 폴더 | 자료 |
|---|---|
| `congestion` | [서울교통공사 지하철혼잡도정보](https://data.seoul.go.kr/dataList/OA-12928/F/1/datasetView.do), 2026년 9월 30일 |
| `congestion9` | [9호선 역별 시간별 혼잡도](https://data.seoul.go.kr/dataList/OA-22197/F/1/datasetView.do), 2026년 7월 |
| `rent` | [서울시 부동산 전월세가 정보](https://data.seoul.go.kr/dataList/OA-21276/S/1/datasetView.do), 2026년 |
| `distance`, `transfer` | 서울교통공사 역간거리 및 소요시간, 환승역거리 소요시간 |
| `distance9` | [국가철도공단 수도권9호선 역간거리](https://www.data.go.kr/data/15041298/fileData.do) |
| `address`, `address9` | 국가철도공단 서울교통공사, 수도권9호선 주소데이터 |

혼잡도는 평일 30분 평균이라 열차와 칸에 따라 더 붐빌 수 있습니다. 길은 1~9호선만 다룹니다. 휴대폰에 나오는 방은 이미 계약된 방이고 건물 이름과 번지는 싣지 않습니다. 자세한 계산은 사이트의 「계산 방법」에 있습니다.

## 쓴 AI 도구

Claude Code를 자료 계산, 코드, 화면, 글, 시험에 썼습니다. 소재와 넣을 기능은 사람이 정했고, 시험판을 보며 고칠 곳을 골랐습니다. 열차와 사람 그림은 모두 코드로 그렸고, 그림을 만드는 AI는 쓰지 않았습니다.
