"""data/net.json을 만든다: 1~9호선 길, 아침 혼잡도, 서울 안 역마다 실제로 계약된 방 열둘과 넓이별 월세 가운데값."""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import net9, rooms
from readers import read_csv, D
C = net9.C; one = net9.one; ad = rooms.addresses(); by, gu, n = rooms.contracts()
names = sorted(C.LINES); ix = {s: i for i, s in enumerate(names)}
B0 = C.bucket(7.5 * 3600); K = list(rooms.KIND.values()); st = []; wide = []
for s in names:
    g, d = ad.get(s, ('', ''))
    if not g: st.append([s]); continue
    cs = by[(g, d)]; full = len(cs) >= 6
    if not full: cs = gu[g]; wide.append(s)
    st.append([s, d if full else g, [[c[7], c[0][2:], c[1], c[2], c[3], K.index(c[4]), c[5], c[6]] for c in rooms.pick(cs)], rooms.middles(cs, gu[g])])
E = {}
for (k, a), l in C.E.items():
    for k2, b, t, r in l: E.setdefault(k, []).append([ix[a], ix[b], t, [round(v, 1) for v in r[B0:B0 + 8]]])
W = {}
for s, ks in C.LINES.items():
    for i, a in enumerate(ks):
        for b in ks[i + 1:]:
            if a[0] != b[0]: W['%d%s%s' % (ix[s], *sorted((a[0], b[0])))] = C.walk(s, a, b); assert C.walk(s, a, b) == C.walk(s, b, a), (s, a, b)
order = {}
for L in '12345678':
    seen = []
    for x in read_csv('distance')[1:]:
        s = one(C.nm(x[2]))
        if x[1] == L and s in ix and s not in seen and len(st[ix[s]]) > 1: seen.append(s)
    order[L] = [ix[s] for s in seen]
order['9'] = [ix[s] for s in net9.names9]
out = dict(st=st, e=E, w=W, order=order, kind=K, count=n)
p = D + 'net.json'; json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print('파일', os.path.getsize(p) // 1024, 'KB, 역', len(st), '서울 안', sum(len(s) > 1 for s in st), '구 전체에서 고른 역', len(wide), wide); print({L: len(v) for L, v in order.items()}, '방', n, '환승', len(W), '환승표에 없음', C.MISSING)
# 화면의 길 찾기와 맞춰 볼 답. 파일 이름을 주면 적는다
if len(sys.argv) < 2: sys.exit()
home = [i for i, s in enumerate(st) if len(s) > 1]; ans = []
for a in home:
    for b in home:
        if a != b:
            r = C.ride(names[a], names[b], 28800, 300); ans.append([a, b, round(r['total'] * 60), round(r['over'], 3), round(r['peak'], 1)])
json.dump(ans, open(sys.argv[1], 'w')); print('짝', len(ans))
