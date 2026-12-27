"""내려받은 파일을 기본 라이브러리만으로 읽는다."""
import csv, glob, io, os, re, zipfile
import xml.etree.ElementTree as ET
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', '')
N = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'

def read_csv(folder):
    p = glob.glob(D + folder + '/*.csv')[0]
    b = open(p, 'rb').read()
    for e in ('utf-8-sig', 'cp949'):
        try:
            return list(csv.reader(io.StringIO(b.decode(e))))
        except UnicodeDecodeError:
            pass
    raise ValueError(p)

def col(ref):
    n = 0
    for c in re.match(r'[A-Z]+', ref).group():
        n = n * 26 + ord(c) - 64
    return n - 1

def read_xlsx():
    z = zipfile.ZipFile(glob.glob(D + 'congestion/*.xlsx')[0])
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        ss = [''.join(t.text or '' for t in si.iter(N + 't')) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(N + 'si')]
    rel = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for s in ET.fromstring(z.read('xl/workbook.xml')).iter(N + 'sheet'):
        t = rel[s.get(R + 'id')].lstrip('/')
        rows = []
        for row in ET.fromstring(z.read(t if t.startswith('xl/') else 'xl/' + t)).iter(N + 'row'):
            d = {}
            for c in row.findall(N + 'c'):
                v = c.find(N + 'v')
                if c.get('t') == 'inlineStr':
                    x = ''.join(t.text or '' for t in c.iter(N + 't'))
                elif v is None:
                    continue
                elif c.get('t') == 's':
                    x = ss[int(v.text)]
                elif c.get('t') == 'str':
                    x = v.text
                else:
                    x = float(v.text)
                d[col(c.get('r'))] = x
            rows.append([d.get(i) for i in range(max(d) + 1)] if d else [])
        out[s.get('name')] = rows
    return out
