# 주소와 쪽마다 다른 제목

[README로 돌아가기](../README.md)

## 따로 열어 공유할 수 있는 주소

질문, 동네, 회사, 동네와 회사의 짝, 호선, AI, 지난 주마다 주소가 따로 있습니다. 모두 정적으로 만든 HTML이라 자바스크립트 없이도 표와 글을 읽을 수 있고, 쪽마다 제목과 설명이 다릅니다. 2026년 12월 27일 답변으로는 583쪽입니다.

| 내용 | 주소 예시 |
|---|---|
| 게임 | https://serenwoon.github.io/commute-train/ |
| GenRank.com의 질문. 답변 하나하나의 출근길 | https://serenwoon.github.io/commute-train/q/realestate-best-general/ |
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

## 쪽마다 제목, 설명, 공유 그림이 다릅니다

583쪽은 저마다 따로 있는 HTML 파일이고, 제목, 설명, 공유 그림이 겹치는 쪽이 없습니다. 아래는 2026년 12월 27일 답변으로 만든 쪽의 실제 값입니다. 모든 쪽의 주소와 제목은 [docs/pages.md](pages.md)에 있습니다. 쪽마다 제목과 설명을 정하는 코드는 `scripts/lib/meta.mjs`, 겹치지 않는지 보는 시험은 `test/site.test.mjs`입니다.

쪽 위에는 첫 쪽부터 그 쪽까지의 위치가 나오고, 같은 내용을 검색엔진이 읽는 형식(JSON-LD `BreadcrumbList`)으로도 넣었습니다. 첫 쪽에는 게임 정보(`VideoGame`)가 있습니다. 공유 그림에는 그림 설명(`og:image:alt`)을 붙였습니다. 새 주에 처음 나온 동네는 그림을 찍기 전까지 첫 쪽의 그림을 씁니다.

| 쪽 | 개수 | 주소 | 제목 | 설명 | 공유 그림 |
|---|---|---|---|---|---|
| 게임 | 1 | https://serenwoon.github.io/commute-train/ | 자취방 계약 전에 출근부터: AI가 추천한 동네에서 타 보는 아침 8시 지하철 | 방을 보러 가기 전날 밤에 해 보세요! 내 회사 역을 고르고, AI가 사회초년생에게 추천한 동네에서 5일만 출근하는 게임이에요. 매주 새 문제가 나와요. 서울 1~9호선 255개 역, 실제 혼잡도와 실제 계약된 방으로 만들었어요. | [home.jpg](https://serenwoon.github.io/commute-train/og/home.jpg) |
| 동네 모두 | 1 | https://serenwoon.github.io/commute-train/from/ | AI가 추천한 자취 동네 62곳, 동네별 출근길 | AI가 사회초년생에게 추천한 동네 62곳의 아침 8시 출근길을 모았어요. 강남까지 혼잡 시간, 월세 중간값, GenRank.com 답변 수를 비교해 보세요. | [from.jpg](https://serenwoon.github.io/commute-train/og/from.jpg) |
| 동네 하나 | 62 | https://serenwoon.github.io/commute-train/from/bongcheon/ | 봉천에서 자취하면 출근길은 얼마나 붐빌까 | 봉천에서 강남까지 혼잡 시간 15분, 여의도까지 혼잡 시간 9.4분이에요. 월세 중간값 55만 원. 최근 AI 답변 17개가 봉천을 추천했어요. 아침 8시 지하철 한 칸에 몇 명이 타는지 직접 타 보세요. | [from-bongcheon.jpg](https://serenwoon.github.io/commute-train/og/from-bongcheon.jpg) |
| 동네에서 회사까지 | 492 | https://serenwoon.github.io/commute-train/from/bongcheon/gangnam/ | 봉천에서 강남까지 아침 8시 지하철, 한 칸에 최대 232명 | 봉천에서 강남까지 열차 15분. 이동하는 내내 정원 초과예요. 7:30, 8:00, 8:30의 구간별 탑승 인원을 확인하고 직접 타 보세요. | [bongcheon-gangnam.jpg](https://serenwoon.github.io/commute-train/og/bongcheon-gangnam.jpg) |
| 회사 하나 | 8 | https://serenwoon.github.io/commute-train/to/gangnam/ | 강남으로 출근하는 자취 동네, 덜 붐비는 순서 | AI가 추천한 동네에서 강남까지 아침 8시 지하철을 비교했어요. 역삼은 혼잡 시간이 0분이에요. AI 6곳의 답변과 월세도 함께 봐요. | [to-gangnam.jpg](https://serenwoon.github.io/commute-train/og/to-gangnam.jpg) |
| 호선 하나 | 8 | https://serenwoon.github.io/commute-train/line/2/ | 2호선 자취 동네 18곳, 아침 8시 출근길 비교 | AI가 추천한 동네 중 2호선이 지나는 곳이에요. 강남까지는 역삼이 혼잡 시간 0분으로 가장 짧아요. AI 답변 24개 중 2호선이 붐빈다고 말한 답변은 0개였어요. | [line-2.jpg](https://serenwoon.github.io/commute-train/og/line-2.jpg) |
| 질문 하나 | 1 | https://serenwoon.github.io/commute-train/q/realestate-best-general/ | 「사회초년생이 자취하기 좋은 동네 추천해 줘」 AI 답변 24개의 출근길 | 최근 4주 답변 24개 중 열차나 출근길이 붐빈다고 말한 답변은 3개예요. 답변마다 첫 번째로 추천한 동네에서 강남까지, 정원을 넘긴 칸에 몇 분 타는지 적었어요. | [q-realestate-best-general.jpg](https://serenwoon.github.io/commute-train/og/q-realestate-best-general.jpg) |
| 이번 주 AI 답변 | 1 | https://serenwoon.github.io/commute-train/week/ | 12월 27일, AI 5곳이 추천한 자취 동네 | 「사회초년생이 자취하기 좋은 동네 추천해 줘」에 AI 6곳이 12월 27일에 답한 내용이에요. 어느 동네를 추천했고 출근길을 어떻게 설명했는지 모았어요. | [week.jpg](https://serenwoon.github.io/commute-train/og/week.jpg) |
| AI 하나 | 5 | https://serenwoon.github.io/commute-train/ai/claude/ | Claude가 추천한 자취 동네 29곳, 덜 붐비는 순서 | Claude가 최근 4주 동안 사회초년생에게 추천한 동네예요. 강남까지는 역삼이 혼잡 시간 0분으로 가장 짧아요. 추천 문장과 월세도 함께 봐요. | [ai-claude.jpg](https://serenwoon.github.io/commute-train/og/ai-claude.jpg) |
| 지난 주 하나 | 3 | https://serenwoon.github.io/commute-train/week/2026-12-20/ | 2026년 12월 20일 AI가 추천한 자취 동네 | 「사회초년생이 자취하기 좋은 동네 추천해 줘」에 AI 6곳이 2026년 12월 20일에 답한 내용이에요. 신림, 화곡, 응암 등을 추천했고, 강남까지 혼잡 시간도 함께 적었어요. | [week-2026-12-20.jpg](https://serenwoon.github.io/commute-train/og/week-2026-12-20.jpg) |
| 계산 방법 | 1 | https://serenwoon.github.io/commute-train/how/ | 계산 방법과 출처 | AI 답변에서 동네를 고르는 방법, 아침 지하철 한 칸의 탑승 인원을 계산하는 방법, 휴대폰에 나오는 방의 출처를 정리했어요. | [how.jpg](https://serenwoon.github.io/commute-train/og/how.jpg) |
