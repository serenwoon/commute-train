# 자료와 갱신

[README로 돌아가기](../README.md)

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

## 매주 자동으로 갱신합니다

[`.github/workflows/weekly.yml`](../.github/workflows/weekly.yml)의 일정입니다. 시각은 UTC이고, 한국 시간으로는 월, 화, 수요일 아침 8시 17분입니다. GitHub 사정에 따라 몇 시간 늦게 돌 수 있습니다.

```yaml
schedule:
  - cron: '17 23 * * 0'
  - cron: '17 23 * * 1'
  - cron: '17 23 * * 2'
```

시험 → 새 주의 답 받기 → 쪽 만들기 → 받은 답 저장 → 배포 순서로 돌고, 돌아간 기록은 [Actions](https://github.com/serenwoon/commute-train/actions/workflows/weekly.yml)에 남습니다. 일정에 따른 첫 실행은 2026년 12월 28일에 끝났습니다. 그때는 새로 나온 주가 없어 12월 27일 답변을 그대로 썼습니다.

## 폴더

| 폴더 | 내용 |
|---|---|
| `src/` | 게임. `pick.js`는 방 셋을 고르고 단어를 바꾸는 규칙, `five.js`는 회사마다 5일 문제를 만드는 규칙, `week5.js`는 5일 출근의 판정과 1년 비교, `shake.js`는 흔들기 찬스의 규칙, `hello.js`는 첫 장면의 두 동네를 고르는 규칙, `call.js`는 소리 크기로 말한 횟수를 세는 규칙, `crowd.js`는 첫 HTML의 점 그림, `trail.js`는 뒤로 가기, `net.js`는 길 찾기, `core.js`는 열차 규칙, `car.js`는 열차 그림, `card.js`는 고친 말 카드, `app.js`는 놀이와 결과, `words.js`는 화면과 쪽이 함께 쓰는 문장 |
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

## 소리

「내릴게요!」는 사람 목소리가 아니라 AI 음성 합성 [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)으로 만든 목소리입니다(OpenRAIL-M 라이선스). 배경 음악과 환승 신호음은 Claude Code가 이 게임을 위해 새로 지어 코드로 만든 곡입니다(`scripts/music.py`). 국악의 5음음계와 굿거리장단을 쓰며, 지하철에서 실제로 쓰는 환승음악의 음원이나 선율은 쓰지 않았습니다. 다른 효과음은 브라우저가 만듭니다(`src/sound.js`).
