"""AI가 추천한 동네 열 곳에서 회사 다섯 곳까지, 아침 열차가 얼마나 붐비는지 센다.
길: 걸리는 시간이 가장 짧은 길. 환승은 걷는 시간(자료) + 기다림(가정).
혼잡도: 역을 떠나는 시각의 30분 칸 값(평일)."""
import sys, os, heapq, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from readers import read_csv, read_xlsx

ALIAS = {'신촌(지하)': '신촌', '미아사거리 ': '미아사거리', '당고개': '불암산', '올림픽공원(한국체대)': '올림픽공원',
         '신내역': '신내', '강동(하남검단산)': '강동', '자양(뚝섬한강공원)': '자양'}
nm = lambda s: ALIAS.get(s, s.strip())
sec = lambda s: int(s.split(':')[0]) * 60 + int(s.split(':')[1])
W = read_xlsx()['평일']; HEAD = W[0]
CONG = {}
for x in W[1:]:
    CONG[(x[0][0], nm(x[2]), x[3], int(x[1]))] = x[4:]
BY = {}
for (L, n, d, no), v in CONG.items():
    BY.setdefault((L, n, d), []).append((no, v))

def row(L, n, d, no=None):
    c = BY[(L, n, d)]
    if no is not None:
        c = [k for k in c if k[0] == no]
    else:
        c = [k for k in c if k[0] < 9000]
    assert len(c) == 1, (L, n, d, no, [k[0] for k in c])
    return c[0][1]

E = {}  # (갈래, 역) -> [(갈래, 다음 역, 초, 혼잡도 줄)]
def edge(k, a, b, t, r):
    E.setdefault((k, a), []).append((k, b, t, r)); E.setdefault((k, b), [])

def pair(k, L, a, b, t, down, up, na=None, nb=None):
    edge(k, a, b, t, row(L, a, down, na)); edge(k, b, a, t, row(L, b, up, nb))

dist = {}
for x in read_csv('distance')[1:]:
    dist.setdefault(x[1], []).append((nm(x[2]), sec(x[3])))

for L in '134578':
    s = dist[L]; down, up = ('상선', '하선') if L == '1' else ('하선', '상선')
    if L == '5':
        i = [n for n, _ in s].index('둔촌동')
        for (a, _), (b, t) in zip(s[:i], s[1:i]):
            pair('5', L, a, b, t, down, up)
        edge('5', '강동', '둔촌동', s[i][1], CONG[('5', '강동(마천)', '하선', 9005)])
        edge('5', '둔촌동', '강동', s[i][1], row('5', '둔촌동', '상선'))
        for (a, _), (b, t) in zip(s[i:], s[i + 1:]):
            pair('5', L, a, b, t, down, up)
    else:
        for (a, _), (b, t) in zip(s, s[1:]):
            pair(L, L, a, b, t, down, up)
s = dist['2']; main = s[:44]; assert main[-1][0] == '시청'
for (a, _), (b, t) in zip(main, main[1:]):
    # 성수에서 뚝섬 쪽(외선)은 「성수E」 줄에 있다
    edge('2', a, b, t, row('2', a, '내선'))
    edge('2', b, a, t, CONG[('2', '성수E', '외선', 9001)] if b == '성수' else row('2', b, '외선'))
b1 = [('성수', 0)] + s[44:48]; b2 = [('신도림', 0)] + s[48:]
for (a, _), (b, t) in zip(b1, b1[1:]):
    edge('2성', a, b, t, row('2', a, '외선', 9002 if a == '성수' else None)); edge('2성', b, a, t, row('2', b, '내선'))
for (a, _), (b, t) in zip(b2, b2[1:]):
    edge('2신', a, b, t, row('2', a, '내선', 9003 if a == '신도림' else None)); edge('2신', b, a, t, row('2', b, '외선'))
s = dist['6']; names = [n for n, _ in s]; assert names[:7] == ['응암', '역촌', '불광', '독바위', '연신내', '구산', '응암']
for i in range(6):  # 응암 순환은 한 방향
    a, b = s[i][0], s[i + 1][0]; edge('6', a, b, s[i + 1][1], [v for (L, n, d, no), v in CONG.items() if L == '6' and n == a and d == '하선' and no < 9000][0])
edge('6', '응암', '새절', s[7][1], CONG[('6', '응암S', '하선', 9006)]); edge('6', '새절', '응암', s[7][1], row('6', '새절', '상선'))
for (a, _), (b, t) in zip(s[7:], s[8:]):
    pair('6', '6', a, b, t, '하선', '상선')

WALK = {}
for x in read_csv('transfer')[1:]:
    m = re.match(r'(\d)호선', x[3])
    if m:
        WALK[(nm(x[2]), x[1], m.group(1))] = sec(x[5])
LINES = {}
for (k, n) in E:
    LINES.setdefault(n, []).append(k)
MISSING = set()
def walk(n, a, b):
    if a[0] == b[0]:
        return 60  # 같은 2호선 본선과 지선(가정)
    w = WALK.get((n, a[0], b[0]), WALK.get((n, b[0], a[0])))
    if w is None:
        MISSING.add((n, a[0], b[0])); return 180
    return w

DWELL = 0  # 역마다 서 있는 시간(가정, 초). 자료의 소요시간에 들어 있지 않아 보여 바꿔 가며 본다
def path(src, dst, wait):
    q = [(0, 0, k, src, ()) for k in LINES[src]]; heapq.heapify(q); seen = set(); c = 0
    while q:
        t, _, k, n, p = heapq.heappop(q)
        if n == dst: return t, p
        if (k, n) in seen: continue
        seen.add((k, n))
        for (k2, b, s_, r) in E[(k, n)]:
            c += 1; heapq.heappush(q, (t + s_ + DWELL, c, k2, b, p + ((k, n, b, t, s_ + DWELL, r),)))
        for k2 in LINES[n]:
            if k2 != k:
                c += 1; heapq.heappush(q, (t + walk(n, k, k2) + wait, c, k2, n, p))

def bucket(clock):  # 자정부터 초
    return int((clock - (5 * 3600 + 1800)) // 1800)

def ride(src, dst, start=8 * 3600, wait=180):
    t, p = path(src, dst, wait)
    seg = [(k, a, b, s_, r[bucket(start + at)], HEAD[4 + bucket(start + at)]) for k, a, b, at, s_, r in p]
    over = sum(s_ for *_, s_, c, h in seg if c > 100) / 60
    m = max(seg, key=lambda x: x[4])
    return dict(total=t / 60, over=over, peak=m[4], where=m[1] + '→' + m[2], line=m[0], at=m[5], seg=seg,
                lines='-'.join(dict.fromkeys(x[0] for x in seg)))

HOME = [('신림', '신림'), ('봉천', '봉천'), ('구로디지털단지', '구로디지털단지'), ('낙성대', '낙성대'), ('망원', '망원'),
        ('신정동', '신정'), ('화곡동', '화곡'), ('합정', '합정'), ('성수동', '성수'), ('서울대입구', '서울대입구')]
WORK = ['강남', '여의도', '광화문', '구로디지털단지', '잠실']

def table(start=8 * 3600, wait=180):
    return {w: [(h, ride(st, w, start, wait)) for h, st in HOME if st != w] for w in WORK}

def judge(T):
    pairs = [r for w in T for _, r in T[w]]
    quiet = sum(r['over'] == 0 for r in pairs)
    same = {}
    for w, rows in T.items():
        ai = [h for h, _ in rows][:5]
        calm = [h for h, r in sorted(rows, key=lambda x: (x[1]['over'], x[1]['peak']))][:5]
        same[w] = (len(set(ai) & set(calm)), calm)
    return len(pairs), quiet, same

if __name__ == '__main__':
    T = table()
    for w, rows in T.items():
        print('##', w)
        for h, r in rows:
            print('  %-8s %4.0f분  넘긴 %4.1f분  최고 %5.1f%% %s(%s, %s)  %s' % (h, r['total'], r['over'], r['peak'], r['where'], r['line'], r['at'], r['lines']))
    n, q, same = judge(T); print('\n길', n, '정원을 안 넘는 길', q)
    for w, (k, calm) in same.items(): print(w, '겹침', k, '덜 붐비는 순', calm)
    print('표에 없는 환승', MISSING)
    print('\n출발 시각과 기다림을 바꿔 보기')
    for st in (7, 7.5, 8, 8.5):
        for wait in (0, 180, 300):
            n, q, same = judge(table(int(st * 3600), wait)); print('  %.1f시 기다림 %d분: 안 넘는 길 %d/%d, 겹침 %s' % (st, wait // 60, q, n, [v[0] for v in same.values()]))
