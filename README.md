# 자취방 계약 전에 출근부터

AI가 동네를 추천하며 한 말만 보고 방을 골라 월요일부터 금요일까지 출근하는 게임입니다. 날마다 회사가 바뀌고, 동네 이름을 가린 방 셋이 나옵니다. 하나를 고르면 이름이 드러나고, 회사까지 가는 아침 8시 열차에 실제 혼잡도만큼 사람이 탑니다. 5일 동안 고른 방의 월세를 더해 정해진 예산 안에 들어야 하고, 정원을 넘긴 칸에 타고 있던 혼잡 시간도 날마다 쌓입니다. 예산이 떨어지거나 혼잡 시간이 제한을 넘으면 그날 끝납니다. 싼 방만 골라도, 덜 붐비는 방만 골라도 금요일까지 가지 못하게 맞췄습니다. 그 주에는 모두 같은 문제를 풉니다. 끝나면 가장 붐빈 날에 AI가 한 말에서 단어 하나를 바꿔 카드로 남깁니다. 내 회사로 플레이하거나, 두 엄지로 열차를 직접 타 볼 수도 있습니다.

- 해 보기: https://serenwoon.github.io/commute-train/
- 만든 까닭: 여러 AI에게 사회초년생이 자취하기 좋은 동네를 물으면 봉천과 신림을 자주 추천합니다. 출근이 편하다는 말은 많은데 열차가 붐빈다는 말은 거의 없습니다. 방을 계약하기 전에 그 열차를 한번 타 보게 하고 싶었습니다.

출처: [GenRank.com](https://www.genrank.com/ko-kr/q/realestate-best-general)

## GenRank.com API를 쓰는 곳

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/runs` | 측정이 모두 끝난 가장 새로운 주를 찾습니다 |
| `GET /api/v2/questions/realestate-best-general/results?week=` | 그 주에 AI마다 꼽은 동네와 답 글을 받습니다 |

부르는 코드는 `scripts/lib/genrank.mjs`, 답에서 동네와 문장을 고르는 코드는 `scripts/lib/answers.mjs`입니다. 답 전체는 저장하지 않습니다. 동네마다 한 문장과 출근을 말했는지, 붐빈다고 말했는지만 `data/genrank/<주>.json`에 남깁니다. GenRank.com의 점수와 순위는 쓰지 않으며, 덜 붐비는 순서는 이 저장소가 공공데이터로 계산합니다.

키는 환경 변수 `GENRANK_API_KEY`에서만 읽습니다. 쪽을 만들 때만 쓰고 브라우저로 보내지 않습니다.

`.github/workflows/weekly.yml`이 매주 새 답을 받아 저장하고 쪽을 다시 만듭니다. 답을 받지 못하면 지난 답과 측정한 날을 그대로 보여 줍니다.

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
| `src/` | 게임. `pick.js`는 방 셋을 고르고 단어를 바꾸는 규칙, `week5.js`는 5일 출근의 판정, `net.js`는 길 찾기, `core.js`는 열차 규칙, `car.js`는 열차 그림, `card.js`는 고친 말 카드, `app.js`는 놀이와 결과, `words.js`는 화면과 쪽이 함께 쓰는 문장 |
| `scripts/` | 답 받기, 쪽 만들기, 공유 그림 찍기 |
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
