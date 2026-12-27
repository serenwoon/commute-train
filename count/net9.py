"""count.py의 1~8호선에 9호선(완행 '9일', 급행 '9급')을 더하고, 이름이 다른 같은 역(4호선 총신대입구 = 7호선 이수)을 잇는다.
9호선은 역 사이 시간 자료가 없어 1~8호선에서 얻은 식(초 = a + b*km)으로 어림한다."""
import sys, os, glob, csv, re, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import count as C, readers
from readers import read_csv, D

base = lambda s: re.sub(r'\(.*?\)', '', s).strip()
one = lambda n: '이수' if n == '총신대입구' else n
C.E = {(k, one(n)): [(k2, one(b), t, r) for k2, b, t, r in l] for (k, n), l in C.E.items()}

P = [(float(x[4]), C.sec(x[3])) for x in read_csv('distance')[1:] if C.sec(x[3]) and float(x[4])]
mx, my = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P)
B = sum((x - mx) * (y - my) for x, y in P) / sum((x - mx) ** 2 for x, y in P); A = my - B * mx
S9 = [(base(x[2]), float(x[3] or 0)) for x in read_csv('distance9')[1:]] if glob.glob(D + 'distance9/*.csv') else \
     [(base(x[2]), float(x[3] or 0)) for x in csv.reader(open(glob.glob(D + 'distance9/*.CSV')[0], encoding='cp949')) if x[1] == '9호선']
names9 = [n for n, _ in S9]
km = lambda a, b: sum(d for _, d in S9[names9.index(a):names9.index(b)])

def sheets9():
    keep = glob.glob; readers.glob.glob = lambda p: keep(D + 'congestion9/*.xlsx') if p.endswith('congestion/*.xlsx') else keep(p)
    try: return readers.read_xlsx()
    finally: readers.glob.glob = keep
X9 = sheets9(); H9 = X9['상선일반(평일)'][1]
def table9(name):
    return {base(r[0]): [float(v or 0) for v in r[1:]] for r in X9[name][2:] if r and r[0]}
assert H9[1].startswith('05:30')
for kind, key in (('일반', '9일'), ('급행', '9급')):
    up, dn = table9('상선%s(평일)' % kind), table9('하선%s(평일)' % kind)
    st = [n for n in names9 if n in up]; assert len(st) == len(up) == len(dn), (kind, set(up) ^ set(st))
    for a, b in zip(st, st[1:]):
        t = round(A + B * km(a, b)); C.edge(key, a, b, t, up[a]); C.edge(key, b, a, t, dn[b])
C.LINES = {}
for (k, n) in C.E: C.LINES.setdefault(n, []).append(k)
C.DWELL = 30

if __name__ == '__main__':
    print('초 = %.1f + %.1f*km' % (A, B), '역', len(C.LINES), '9호선', len(names9))
    r = lambda ks, a, b: next(t for t, _ in [C.path(a, b, 300)])
    ex = [n for n in names9 if n in table9('상선급행(평일)')]
    T = lambda a, b: sum(A + B * km(u, v) + 30 for u, v in zip(ex[ex.index(a):ex.index(b)], ex[ex.index(a) + 1:])) / 60
    print('급행 김포공항→종합운동장 %.0f분(서울시 발표 38분), →올림픽공원 %.0f분(발표 50분)' % (T('김포공항', '종합운동장'), T('김포공항', '올림픽공원')))
    for w in [('노량진', '강남'), ('가양', '강남'), ('방화', '마천'), ('이수', '명동'), ('염창', '신논현')]:
        x = C.ride(*w, 28800, 300); print(w, '%.1f분' % x['total'], x['lines'], '넘긴 %.1f' % x['over'], '최고 %.1f' % x['peak'], x['where'])
    t = C.table(28800, 300); n, q, same = C.judge(t); print('49가지 다시(9호선 넣고):', n, '안 넘는 길', q, {k: v[0] for k, v in same.items()}, '표에 없는 환승', C.MISSING)
    for w in ('여의도', '강남'):
        print(w, [(h, round(x['over'], 1), round(x['peak'], 1), x['lines']) for h, x in sorted(t[w], key=lambda z: (z[1]['over'], z[1]['peak'], z[1]['total']))])
    print({w: sorted(rows, key=lambda z: (z[1]['over'], z[1]['peak'], z[1]['total']))[0][0] for w, rows in t.items()})
