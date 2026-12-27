"""역마다 그 동에서 실제로 계약된 작은 방을 고른다(서울시 부동산 전월세가 정보 2026년).
고르는 법: 월세, 새 계약, 10~33제곱미터, 보증금 3천만 원 이하, 최근 계약 순으로 60건까지 모아 월세 순으로 줄 세운 뒤 고르게 열둘. 탈 때마다 그 가운데 여섯을 보여 준다.
건물 이름과 번지는 뽑지 않는다."""
import csv, glob, sys, os, re, collections, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from readers import D
KIND = {'단독다가구': '단독/다가구', '연립다세대': '빌라', '오피스텔': '오피스텔', '아파트': '아파트'}
base = lambda s: re.sub(r'\(.*?\)', '', s).strip()

def addresses():
    out = {}
    for f in ('address', 'address9'):
        for x in list(csv.reader(open(glob.glob(D + f + '/*.CSV')[0], encoding='cp949')))[1:]:
            m = re.match(r'(서울\S*)\s+(\S+구)\s+(\S+)', re.sub(r'동(\d+-\d+)', r'동 \1', x[3]))
            n = base(x[2]); n = '이수' if n == '총신대입구' else n
            out.setdefault(n, []).append((m.group(2), m.group(3)) if m else None)
            if not m: out[n][-1] = ('', ' '.join(x[3].split()[:3]))
    return {n: collections.Counter(v).most_common(1)[0][0] for n, v in out.items()}

def contracts():
    by, gu = collections.defaultdict(list), collections.defaultdict(list); n = 0
    with open(glob.glob(D + 'rent/*.csv')[0], encoding='cp949', errors='replace', newline='') as f:
        r = csv.reader(f); h = next(r); i = {k: h.index(k) for k in h}
        for x in r:
            if x[i['전월세 구분']] != '월세' or x[i['신규갱신여부']] != '신규': continue
            try: area = float(x[i['임대면적(㎡)']]); dep = int(x[i['보증금(만원)']]); rent = int(x[i['임대료(만원)']])
            except ValueError: continue
            if not 10 <= area <= 33 or rent < 5 or dep > 3000: continue
            fl, yr = x[i['층']], x[i['건축년도']]
            c = (x[i['계약일']], dep, rent, round(area, 1), KIND.get(x[i['건물용도']], x[i['건물용도']]), int(fl) if re.fullmatch(r'-?\d+', fl or '') else 0, int(yr) if re.fullmatch(r'\d{4}', yr or '') else 0, x[i['법정동명']])
            by[(x[i['자치구명']], x[i['법정동명']])].append(c); gu[x[i['자치구명']]].append(c); n += 1
    return by, gu, n

# 보증금이 다른 방끼리 견주려고 보증금 1,000만 원에 맞춘 월세. 같은 건물 계약끼리 견준 가운데값이 1,000만 원에 월 5만 원이다
KEY = 5
level = lambda c: c[2] + KEY * (c[1] - 1000) / 1000
BAND = ((10, 16), (16, 24), (24, 33.01))
def middles(cs, wider): # 넓이 세 칸마다 맞춘 월세의 가운데값. 한 건물에 쏠리지 않게 쉰 건이 안 되면 구 전체에서
    out = []
    for a, b in BAND:
        v = [level(c) for c in cs if a <= c[3] < b]
        if len(v) < 50: v = [level(c) for c in wider if a <= c[3] < b]
        out.append(round(statistics.median(v)))
    return out

def pick(cs, k=12):
    cs = sorted(cs, key=lambda c: c[0], reverse=True)[:60]; cs.sort(key=lambda c: (c[2], c[1]))
    n = len(cs); k = min(k, n); got = [cs[round((j + .5) * n / k - .5)] for j in range(k)]
    return sorted(got, key=lambda c: c[0], reverse=True)

if __name__ == '__main__':
    import net9; C = net9.C
    ad = addresses(); by, gu, n = contracts(); print('작은 방 새 월세 계약', n)
    print('주소 없는 역', [s for s in C.LINES if s not in ad]); out = [s for s in C.LINES if s in ad and not ad[s][0]]; print('서울 밖', len(out), [(s, ad[s][1]) for s in out])
    seoul = [s for s in C.LINES if s in ad and ad[s][0]]; print('서울 안', len(seoul))
    few = [(s, ad[s], len(by[ad[s]])) for s in seoul if len(by[ad[s]]) < 6]; print('동에 여섯 건이 안 되는 역', len(few), few)
    nog = [s for s in seoul if ad[s][0] not in gu]; print('구가 없는 역', nog)
    for s in ('신림', '화곡', '성수', '서울대입구', '강남', '가양'):
        print(s, ad[s], len(by[ad[s]])); [print('   ', c) for c in pick(by[ad[s]])]
    print(collections.Counter(c[4] for v in by.values() for c in v)); print('층 0', sum(c[5] == 0 for v in by.values() for c in v), '지은 해 없음', sum(c[6] == 0 for v in by.values() for c in v))
