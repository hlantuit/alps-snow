# The usual range of the measured snow depth behind the chart "Measured snow depth" (weather pages, section archive): for
# each day from 1 November to 30 April the lowest, the middle and the highest reading of the last 30 finished winters at
# the page's own station. Written to scripts/depth-bands.json (update-climate.mjs copies it into every new climate.json)
# and into the climate.json files that are there. Once a year, in autumn:
#   python scripts/make-depth-bands.py <cache folder>
# Sources: Météo-France daily files (NEIGETOT06, 06 UTC), SLF IMIS daily snow values, GeoSphere Austria klima-v2-1d
# (sh, else the hand reading), DWD daily KL (SHK_TAG). South Tyrol, Lombardy and the other Italian services have no long
# open record: no band. A station needs MIN_W winters, and each day of the band as many readings.
import csv, datetime as D, glob, gzip, io, json, os, re, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
N = 181; MIN_W = 10; SPAN = 30
TODAY = D.date.today(); LAST = TODAY.year if TODAY.month >= 5 else TODAY.year - 1   # the last finished winter (year of its January)
FIRST = LAST - SPAN + 1
CACHE = sys.argv[1]; os.makedirs(CACHE, exist_ok=True)

def get(url, name, missing_ok=False):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'user-agent': 'alps-snow-check'}), timeout=120) as r: b = r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404 and missing_ok: return None
            raise RuntimeError(f'{url}: HTTP {e.code}')
        open(p, 'wb').write(b)
    return open(p, 'rb').read()
def num(s):
    try: return float(str(s).strip().replace(',', '.'))
    except ValueError: return None
ok = lambda v: v is not None and -5 <= v <= 900
def slot(d):                                # date -> (winter, day since 1 November)
    if 5 <= d.month <= 10: return None
    w = d.year + (d.month >= 11); i = (d - D.date(w - 1, 11, 1)).days
    return (w, i) if 0 <= i < N and FIRST <= w <= LAST else None
def put(W, day, v):
    k = slot(day)
    if k and ok(v): W.setdefault(k[0], [None] * N)[k[1]] = max(0, v)
ymd = lambda s: D.date(int(s[:4]), int(s[4:6]), int(s[6:8]))

QUOT = 'https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/QUOT/'
def mf(ids):
    out = {i: {} for i in ids}
    for dept in sorted({i[:2] for i in ids}):
        # the names change at New Year, and the year that has just left "latest" can be missing for some weeks
        for kind in (f'previous-1950-{TODAY.year - 2}', f'previous-1950-{TODAY.year - 3}', f'latest-{TODAY.year - 1}-{TODAY.year}', f'latest-{TODAY.year - 2}-{TODAY.year - 1}'):
            if kind.endswith(str(TODAY.year - 3)) and got: continue
            b = get(f'{QUOT}Q_{dept}_{kind}_autres-parametres.csv.gz', f'mf-{dept}-{kind}.csv.gz', True); got = b is not None
            if not got: continue
            f = io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(b)), 'utf8'); h = f.readline().strip().split(';')
            p, d, n, q = (h.index(x) for x in ('NUM_POSTE', 'AAAAMMJJ', 'NEIGETOT06', 'QNEIGETOT06'))
            for l in f:
                v = l.rstrip('\n').split(';')
                if v[p].strip() in out and v[n].strip() and v[q].strip() != '0': put(out[v[p].strip()], ymd(v[d]), num(v[n]))
    return out
def slf(ids):
    def one(i):
        W = {}; b = get(f'https://measurement-data.slf.ch/imis/data/daily_snow_values/daily_snow_by_station/daily_snow_{i}.csv', f'slf-{i}.csv').decode()
        for r in csv.DictReader(io.StringIO(b)): put(W, D.date.fromisoformat(r['measure_date'][:10]), num(r['HS']))
        return W
    with ThreadPoolExecutor(4) as x: return dict(zip(ids, x.map(one, ids)))
def geosphere(ids):
    out = {i: {} for i in ids}
    for a in range(0, len(ids), 10):
        p = ids[a:a + 10]; b = get('https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1d?parameters=sh,sh_manu&station_ids='
            f'{",".join(p)}&start={FIRST - 1}-11-01&end={LAST}-04-30&output_format=csv', f'gs-{FIRST}-{"-".join(p)}.csv').decode()
        for r in csv.DictReader(io.StringIO(b)):
            v = num(r['sh']); v = num(r['sh_manu']) if v is None else v
            put(out[r['station']], D.date.fromisoformat(r['time'][:10]), 0 if v == -1 else v)
    return out
def dwd(ids):
    out = {}; U = 'https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/kl/'
    for i in ids:
        W = out[i] = {}; idx = get(U + 'historical/', 'dwd-list.html').decode('latin1')
        for u in ('historical/' + re.search(rf'tageswerte_KL_{i}_\d+_\d+_hist\.zip', idx)[0], f'recent/tageswerte_KL_{i}_akt.zip'):
            z = zipfile.ZipFile(io.BytesIO(get(U + u, 'dwd-' + u.split('/')[1]))); t = z.read(next(n for n in z.namelist() if n.startswith('produkt'))).decode('latin1').splitlines()
            h = [x.strip() for x in t[0].split(';')]; d, s = h.index('MESS_DATUM'), h.index('SHK_TAG')
            for l in t[1:]:
                v = l.split(';'); x = num(v[s]) if len(v) > s else None
                if x is not None and x > -900: put(W, ymd(v[d].strip()), x)
    return out

OUT = []
def clean(a, tag):                          # one reading far above or far below both its neighbours is an error, not snow
    a = a[:]; last = None; off = False      # 40 cm or more do not melt in three days: such zeros, to the next reading above 0, mean "not read"
    for i, v in enumerate(a):
        if v is None: continue
        if v == 0 and (off or (last and i - last[0] <= 3 and last[1] >= 40)): OUT.append((*tag, i, last[1], 0, None)); a[i] = None; off = True; continue
        off = False; last = (i, v)
    k = [i for i, v in enumerate(a) if v is not None]; b = a[:]
    for p, i, n in zip(k, k[1:], k[2:]):
        if n - p > 8: continue
        up, down = a[i] - max(a[p], a[n]), min(a[p], a[n]) - a[i]
        if up > 80 or down > max(40, .5 * min(a[p], a[n])): b[i] = None; OUT.append((*tag, i, a[p], a[i], a[n]))
    return b
def fill(a, gap=4):                         # short gaps between two readings, in a straight line (the chart does the same)
    a = a[:]; last = None
    for i, v in enumerate(a):
        if v is None: continue
        if last is not None and 1 < i - last <= gap + 1:
            for k in range(last + 1, i): a[k] = a[last] + (v - a[last]) * (k - last) / (i - last)
        last = i
    return a
def band(W):
    W = {w: a for w, a in W.items() if sum(v is not None for v in a) >= 40 and max(v or 0 for v in a) > 0}
    if len(W) < MIN_W: return None, W
    F = [fill(a) for _, a in sorted(W.items())]; lo, mid, hi = [], [], []
    for i in range(N):
        v = sorted(a[i] for a in F if a[i] is not None)
        if len(v) < max(MIN_W, len(W) * .5): lo.append(None); mid.append(None); hi.append(None); continue
        m = len(v) // 2; lo.append(round(v[0])); hi.append(round(v[-1])); mid.append(round(v[m] if len(v) % 2 else (v[m - 1] + v[m]) / 2))
    if sum(v is not None for v in mid) < 30: return None, W
    near = [[v for v in mid[max(0, i - 3):i + 4] if v is not None] for i in range(N)]; mid = [None if v is None else round(sum(q) / len(q)) for v, q in zip(mid, near)]   # a week's mean: the middle winter changes from day to day
    return dict(n=len(W), **{'from': min(W), 'to': max(W)}, lo=lo, mid=mid, hi=hi), W

files = [f.replace('\\', '/') for f in glob.glob('*/data/climate.json') + glob.glob('*/data/*/climate.json')]; C = {f: json.load(open(f, encoding='utf8')) for f in files}
SRC = dict(mf={}, slf={}, geosphere={}, dwd={})
for f, c in C.items():
    s = c.get('station')
    if not s: continue
    i, t = str(s['id']), open(f'assets/js/areas/{f.split("/")[0]}.js', encoding='utf8').read()
    src = next((m[1] for m in re.finditer(r"\{[^{}]*src: '(\w+)'[^{}]*\}", t) if re.search(rf"\bid: '{re.escape(i)}'", m[0])), 'mf')
    s['_'] = (src, i)
    if src in SRC: SRC[src].setdefault(i, {})
for src, fn in (('mf', mf), ('slf', slf), ('geosphere', geosphere), ('dwd', dwd)): SRC[src] = fn(sorted(SRC[src]))
B, full = {}, {}
for c in C.values():
    if not c.get('station'): continue
    src, i = c['station'].pop('_')
    if src not in SRC: continue
    W = SRC[src][i]
    for s in c['station']['seasons']:       # and the chart's own readings: the long files can lack the last year
        if s['source'] == 'nivo' and FIRST <= s['winter'] <= LAST:
            a = W.setdefault(s['winter'], [None] * N)
            for k, v in enumerate(s['values']): a[k] = v if a[k] is None else a[k] if v is None else max(a[k], v)   # the chart draws the day's highest reading
    W = {w: clean(a, (src, i, w)) for w, a in W.items()}
    b, full[f'{src}:{i}'] = band(W)
    if b: B[f'{src}:{i}'] = b; c['station']['band'] = b
    else: c['station'].pop('band', None)
json.dump(full, open(os.path.join(CACHE, 'winters.json'), 'w'))
with open('scripts/depth-bands.json', 'w', encoding='utf8', newline='\n') as o: o.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, separators=(",", ":"))}' for k, v in sorted(B.items())) + '\n}\n')
for f, c in C.items():                       # put in as text: the rest of the file stays as the site wrote it
    t = open(f, encoding='utf8').read(); u = re.sub(r'"band":\{[^{}]*\},', '', t); b = (c.get('station') or {}).get('band')
    if b: u = u.replace('"seasons":[', f'"band":{json.dumps(b, separators=(",", ":"))},"seasons":[', 1)
    if u != t: open(f, 'w', encoding='utf8', newline='\n').write(u)
print(len(set(OUT)), 'single readings left out (station, winter, day, before, reading, after):', *sorted(set(OUT), key=str), sep='\n  ')
print(len(B), 'stations with a band,', len(full) - len(B), 'with too few winters:', *[f'{k} ({len(w)})' for k, w in full.items() if k not in B])
