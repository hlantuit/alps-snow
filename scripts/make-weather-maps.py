# Weather maps of the snow forecast page (/previsions-neige/, scripts/forecast-page.mjs): the seven days after today, at 12 UTC, from
# ECMWF's open forecast (IFS 0.25 degrees, CC BY 4.0, https://www.ecmwf.int/en/forecasts/datasets/open-data). Drawn here, in the site's colours:
#   p-1..7.svg  sea-level pressure (lines every 5 hPa), temperature at 850 hPa (about 1500 m, colours), rain and snow of the 12 hours around (dots)
#   j-1..7.svg  wind at 300 hPa (about 9 km, the jet stream): colour = speed, strokes = direction, thicker when faster
# No words in the pictures: letters, values and their places are in wx.json (the page writes them in its language), with what the text needs: the
# lows and highs, and for the Alps the wind at 700 and 500 hPa, the temperature at 850 hPa.
# Runs of 00 and 12 UTC; a run already drawn is not drawn again (--force). Usage (repo root): python scripts/make-weather-maps.py [--out snowmap/wx]
# needs numpy scipy contourpy eccodes shapely. --base <dir with ne_50m_land / ne_50m_admin_0_boundary_lines_land .geojson> remakes the coastlines
# (Natural Earth, public domain) and the outline of the site's villages in the Alps: assets/data/weather-map-base.json.
import argparse, datetime as dt, json, math, os, subprocess, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
import contourpy, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter, minimum_filter
from shapely.geometry import LineString

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='snowmap/wx'); ap.add_argument('--force', action='store_true'); ap.add_argument('--base'); ap.add_argument('--run'); a = ap.parse_args()
W, H, GX, GY, BASE, DAYS = 1600, 1000, 400, 250, 'assets/data/weather-map-base.json', 7

# Lambert conformal conic projection, true at 35 and 62 N
r_ = math.radians; P1, P2, P0, L0 = r_(35), r_(62), r_(52), r_(-3)
N = math.log(math.cos(P1) / math.cos(P2)) / math.log(math.tan(math.pi / 4 + P2 / 2) / math.tan(math.pi / 4 + P1 / 2)); F = math.cos(P1) * math.tan(math.pi / 4 + P1 / 2) ** N / N
rho = lambda p: F / np.tan(np.pi / 4 + p / 2) ** N
K, CX, CY, R0 = W / 1.02, W * .5, H * .47, rho(P0)
def fwd(lon, lat):
    lo, q = np.radians(lon) - L0, rho(np.radians(np.clip(lat, -60, 89.9))); return CX + K * q * np.sin(N * lo), CY - K * (R0 - q * np.cos(N * lo))
def inv(x, y):
    X, Y = (x - CX) / K, R0 - (CY - y) / K; return np.degrees(np.arctan2(X, Y) / N + L0), np.degrees(2 * np.arctan((F / np.hypot(X, Y)) ** (1 / N)) - np.pi / 2)
gx, gy = np.meshgrid(np.linspace(0, W, GX + 1), np.linspace(0, H, GY + 1)); LON, LAT = inv(gx, gy)
ring = lambda c: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in c)
def curve(c, tol):  # a line through fewer points, smooth again (Catmull-Rom as Bezier curves)
    p = np.array(LineString(c).simplify(tol).coords)
    if len(p) < 4: return ring(p)
    shut = np.allclose(p[0], p[-1]); q = np.vstack([p[-2] if shut else p[0], p, p[1] if shut else p[-1]]); o = []
    for i in range(1, len(q) - 2):
        c1, c2 = q[i] + (q[i + 1] - q[i - 1]) / 6, q[i + 1] - (q[i + 2] - q[i]) / 6; o.append(' '.join(f'{v:.0f}' for v in (*c1, *c2, *q[i + 1])))
    return f'M{p[0][0]:.0f} {p[0][1]:.0f}C' + ' '.join(o)

if a.base:
    from shapely import transform
    from shapely.geometry import box, shape
    from shapely.ops import unary_union
    to = lambda c: np.stack(fwd(c[:, 0], c[:, 1]), 1)
    def geo(name, area=0):
        out = []
        for f in json.load(open(f'{a.base}/{name}.geojson', encoding='utf-8'))['features']:
            g = shape(f['geometry']).intersection(box(-90, 20, 75, 84))
            if g.is_empty: continue
            g = transform(g.segmentize(1), to); g = (g.buffer(0) if 'Polygon' in g.geom_type else g).intersection(box(-20, -20, W + 20, H + 20)).simplify(.6)
            for q in getattr(g, 'geoms', [g]):
                if q.is_empty or (area and q.area < area): continue
                if q.geom_type == 'Polygon': out += [ring(q.exterior.coords) + 'Z'] + [ring(i.coords) + 'Z' for i in q.interiors]
                elif q.geom_type == 'LineString': out.append(ring(q.coords))
        return ''.join(out)
    js = "import('./assets/js/config.js').then(m=>console.log(JSON.stringify(m.ALL_DOMAINS.flatMap(d=>d.villages.map(v=>[v.lon,v.lat])))))"
    v = np.array(json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)); x, y = fwd(v[:, 0], v[:, 1])
    g = unary_union([LineString([(p, q), (p + .1, q)]).buffer(17) for p, q in zip(x, y)]).buffer(16).buffer(-20); g = max(getattr(g, 'geoms', [g]), key=lambda z: z.area)
    grat = ''.join(ring(np.stack(fwd(np.full(40, lo), np.linspace(20, 84, 40)), 1)) for lo in range(-90, 81, 10)) + ''.join(ring(np.stack(fwd(np.linspace(-90, 80, 60), np.full(60, la)), 1)) for la in range(30, 81, 10))
    json.dump({'land': geo('ne_50m_land', 12), 'borders': geo('ne_50m_admin_0_boundary_lines_land'), 'grid': grat, 'alps': curve(list(g.exterior.coords), 1) + 'Z'}, open(BASE, 'w'), separators=(',', ':'))
    print(BASE, os.path.getsize(BASE) // 1024, 'KB'); raise SystemExit

import eccodes
HOSTS = ['https://data.ecmwf.int/forecasts', 'https://storage.googleapis.com/ecmwf-open-data']
def get(url, rng=None):
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'alps-snow', **({'Range': f'bytes={rng}'} if rng else {})}), timeout=60) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404 or k == 3: raise
        except Exception:
            if k == 3: raise
        time.sleep(3 * (k + 1))
def url(run, step, host): return f'{host}/{run:%Y%m%d}/{run:%H}z/ifs/0p25/oper/{run:%Y%m%d%H}0000-{step}h-oper-fc'

# the newest complete run: 12 UTC is online about 19:30 UTC, 00 UTC about 7:30 UTC
now = dt.datetime.now(dt.timezone.utc); OUTJ = f'{a.out}/wx.json'
old = json.load(open(OUTJ, encoding='utf-8')).get('run') if os.path.exists(OUTJ) else None
runs = [dt.datetime.fromisoformat(a.run + '+00:00')] if a.run else [now.replace(hour=0, minute=0, second=0, microsecond=0) + dt.timedelta(hours=h) for h in (12, 0, -12)]
run = host = None
for q in runs:
    if q > now: continue
    if f'{q:%Y-%m-%dT%H}' == old and not a.force: print('weather maps: up to date, run', old); raise SystemExit
    noon = dt.datetime(q.year, q.month, q.day, 12, tzinfo=dt.timezone.utc) + dt.timedelta(days=1); s0 = int((noon - q).total_seconds() // 3600)
    for h in HOSTS:
        try: get(url(q, s0 + 24 * (DAYS - 1) + 6, h) + '.index'); run, host = q, h; break
        except Exception: pass
    if run: break
if not run: raise SystemExit('ECMWF: no complete forecast online')

def fields(step, want):  # (short name, level or None) of one step, only these parts of the file
    ix = [json.loads(l) for l in get(url(run, step, host) + '.index').decode().splitlines()]; out = {}
    for p, l in want:
        d = next(x for x in ix if x['param'] == p and x.get('levelist') == l); h = eccodes.codes_new_from_message(get(url(run, step, host) + '.grib2', f"{d['_offset']}-{d['_offset'] + d['_length'] - 1}"))
        out[p + (l or '')] = eccodes.codes_get_values(h).reshape(eccodes.codes_get(h, 'Nj'), eccodes.codes_get(h, 'Ni')); out['lon0'] = eccodes.codes_get(h, 'longitudeOfFirstGridPointInDegrees'); eccodes.codes_release(h)
    return out
def grid(z, lon0, blur):
    return gaussian_filter(map_coordinates(np.pad(z, ((0, 0), (0, 1)), mode='wrap'), [(90 - LAT) / .25, ((LON - lon0) % 360) / .25], order=1), blur)
def ramp(A, vals):
    ks, out = sorted(A), []
    for v in vals:
        v = min(max(v, ks[0]), ks[-1]); hi = next(k for k in ks if k >= v); lo = max(k for k in ks if k <= v); f = 0 if hi == lo else (v - lo) / (hi - lo)
        out.append('#' + ''.join(f'{round(int(A[lo][i:i + 2], 16) * (1 - f) + int(A[hi][i:i + 2], 16) * f):02x}' for i in (1, 3, 5)))
    return out
def fills(z, lv, cols):
    g, out = contourpy.contour_generator(gx, gy, z, fill_type='OuterOffset'), ''
    for lo, hi, c in zip([-1e9] + lv, lv + [1e9], cols):
        d = ''.join(curve(p[o[i]:o[i + 1]], .8) + 'Z' for p, o in zip(*g.filled(lo, hi)) for i in range(len(o) - 1))
        if d: out += f'<path fill="{c}" stroke="{c}" d="{d}"/>'
    return out
at = lambda z, x, y: map_coordinates(z, [np.atleast_1d(y) / H * GY, np.atleast_1d(x) / W * GX], order=1)

B = json.load(open(BASE)); TLV = list(range(-26, 21, 2)); JLV = list(range(40, 300, 20))
TCOL = ramp({-28: '#a9c8ee', -20: '#7fb2e3', -13: '#478abf', -7: '#2f678e', -2: '#264a63', 2: '#303f4d', 6: '#6b5148', 10: '#a66a4a', 15: '#d68c54', 21: '#f2c384'}, [v - 1 for v in TLV] + [21])
JCOL = ramp({20: '#141d26', 70: '#1c2f3f', 120: '#245672', 170: '#3a86a3', 220: '#8cc3c9', 290: '#f4ecd2'}, [30] + [v + 10 for v in JLV])
sy, sx = np.array([(y, x) for k, y in enumerate(range(5, H, 11)) for x in np.arange(5 + 5.5 * (k % 2), W, 11)]).T
alps = (LON > 5.6) & (LON < 14) & (LAT > 44.2) & (LAT < 47.7) & ((LAT > 45.8) | (LON < 8))  # over the range, not the Po plain

def pressure(o, a0, a1):
    P, T = grid(o['msl'], o['lon0'], 3) / 100, grid(o['t850'], o['lon0'], 3) - 273.15
    mm = lambda k: np.maximum(grid(a1[k] - a0[k], o['lon0'], 1.2) * 1000, 0); wet, sn = at(mm('tp'), sx, sy), at(mm('sf'), sx, sy); size = np.clip(np.round(1.8 + .84 * np.sqrt(np.maximum(wet - 1, 0)), 0), 2, 6); dots = ''
    for s in (0, 1):
        for k in range(2, 7):
            m = (wet > 1.2) & ((sn > wet / 2) == bool(s)) & (size == k)
            if m.any(): dots += f'<path stroke="{"#fff" if s else "#7fd0e6"}" stroke-width="{k}" d="' + ''.join(f'M{x:.0f} {y:.0f}h0' for x, y in zip(sx[m], sy[m])) + '"/>'
    g, thin, bold, lab, marks = contourpy.contour_generator(gx, gy, P), '', '', [], []
    for l in range(930, 1070, 5):
        cs = [c for c in g.lines(l) if len(c) > 12]; d = ''.join(curve(c, .7) for c in cs)
        if l % 20: thin += d
        else: bold += d
        cs = [c for c in cs if len(c) > 50]
        if cs and l % 10 == 0:  # its value, on the longest line, at the flattest place away from the edges
            c = max(cs, key=len); best = min(range(6, len(c) - 6), key=lambda i: abs(math.sin(math.atan2(c[i + 4][1] - c[i - 4][1], c[i + 4][0] - c[i - 4][0]))) + (9 if not (90 < c[i][0] < W - 90 and 60 < c[i][1] < H - 60) else 0) + (3 if any(math.hypot(c[i][0] - q[0], c[i][1] - q[1]) < 90 for q in lab) else 0))
            an = math.degrees(math.atan2(c[best + 4][1] - c[best - 4][1], c[best + 4][0] - c[best - 4][0])); lab.append([round(c[best][0]), round(c[best][1]), round(an - 180 if an > 90 else an + 180 if an < -90 else an), l])
    for f, k in ((minimum_filter, 'L'), (maximum_filter, 'H')):
        for i, j in zip(*np.where(P == f(P, 61))):
            if 10 < i < GY - 12 and 12 < j < GX - 12: marks.append([k, round(gx[i, j]), round(gy[i, j]), round(float(P[i, j])), round(float(LON[i, j]), 1), round(float(LAT[i, j]), 1)])
    lab = [l for l in lab if all(math.hypot(l[0] - m[1], l[1] - m[2]) > 70 for m in marks)]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{fills(T, TLV, TCOL)}<path d="{B["grid"]}" fill="none" stroke="#fff" stroke-opacity=".07"/><path d="{B["land"]}" fill="#0c1217" fill-opacity=".26" fill-rule="evenodd" stroke="#0c1217" stroke-width="1.6" stroke-opacity=".85"/><path d="{B["borders"]}" fill="none" stroke="#0c1217" stroke-opacity=".5"/><g fill="none" stroke-linecap="round" stroke-opacity=".9">{dots}</g><path d="{B["alps"]}" fill="none" stroke="#ffd630" stroke-width="3"/><g fill="none" stroke="#fff" stroke-linejoin="round"><path stroke-width="1.6" stroke-opacity=".65" d="{thin}"/><path stroke-width="2.7" d="{bold}"/></g></svg>'
    return svg, marks, lab, T

def jet(o):
    u, v = grid(o['u300'], o['lon0'], 1.5), grid(o['v300'], o['lon0'], 1.5); g = N * (np.radians(LON) - L0); ug, vg, sp = u * np.cos(g) - v * np.sin(g), v * np.cos(g) + u * np.sin(g), np.hypot(u, v) * 3.6
    cell = 12; occ = np.zeros((H // cell + 1, W // cell + 1), bool); seeds = np.array([(x, y) for x in range(6, W, 16) for y in range(6, H, 16)]); np.random.default_rng(1).shuffle(seeds)
    seeds = seeds[np.argsort(-(at(sp, seeds[:, 0], seeds[:, 1]) // 40), kind='stable')]; G = lambda z, x, y: z[min(int(y / H * GY + .5), GY), min(int(x / W * GX + .5), GX)]; out = ''
    def go(x, y, d, m):
        P = []
        for _ in range(m):
            p, q = G(ug, x, y), G(vg, x, y); w = math.hypot(p, q) + 1e-6; x += d * 4 * p / w; y -= d * 4 * q / w
            if not (0 <= x < W and 0 <= y < H) or occ[int(y / cell), int(x / cell)]: break
            P.append((x, y))
        return P
    for x, y in seeds:
        if occ[int(y / cell), int(x / cell)]: continue
        w = G(sp, x, y); m = int(9 + w / 5); P = go(x, y, -1, m)[::-1] + [(x, y)] + go(x, y, 1, m)
        if len(P) < 9: continue
        for p, q in P: occ[int(q / cell), int(p / cell)] = True
        P = gaussian_filter(np.array(P, float), (2, 0), mode='nearest')[::4]; T = np.gradient(P, axis=0); T /= np.hypot(*T.T)[:, None] + 1e-9; wd = (.4 + w / 70) * np.linspace(.08, 1, len(P)) ** .8
        E = np.stack([-T[:, 1], T[:, 0]], 1) * wd[:, None]; out += 'M' + 'L'.join(f'{p:.1f} {q:.1f}' for p, q in np.vstack([P + E, (P - E)[::-1]])) + 'Z'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{fills(sp, JLV, JCOL)}<path d="{B["land"]}" fill="#fff" fill-opacity=".05" fill-rule="evenodd" stroke="#0c1217" stroke-width="1.6" stroke-opacity=".8"/><path d="{out}" fill="#fff" fill-opacity=".74"/><path d="{B["alps"]}" fill="#11181f" fill-opacity=".3" stroke="#ffd630" stroke-width="3"/></svg>'
    return svg, sp

def day(k):
    s = s0 + 24 * k; o = fields(s, [('msl', None), ('t', '850'), ('u', '300'), ('v', '300'), ('u', '700'), ('v', '700'), ('u', '500'), ('v', '500')]); a0, a1 = (fields(s + d, [('tp', None), ('sf', None)]) for d in (-6, 6))
    return k, o, a0, a1
os.makedirs(a.out, exist_ok=True); frames = [None] * DAYS
with ThreadPoolExecutor(4) as ex: data = list(ex.map(day, range(DAYS)))
for k, o, a0, a1 in data:
    p, marks, lab, T = pressure(o, a0, a1); j, sp = jet(o); m = lambda key: float(grid(o[key], o['lon0'], 1)[alps].mean())
    wind = lambda l: [round((math.degrees(math.atan2(-m('u' + l), -m('v' + l)))) % 360), round(math.hypot(m('u' + l), m('v' + l)) * 3.6)]  # where it comes from, km/h
    for n_, t in (('p', p), ('j', j)): open(f'{a.out}/{n_}-{k + 1}.svg', 'w', encoding='utf-8', newline='\n').write(t)
    frames[k] = {'date': f'{(run + dt.timedelta(hours=s0 + 24 * k)):%Y-%m-%d}', 'marks': marks, 'iso': lab, 't850': round(float(T[alps].mean()), 1), 'w700': wind('700'), 'w500': wind('500'), 'jet': round(float(sp[alps].max()))}
    print(frames[k]['date'], len(p) // 1024, len(j) // 1024, 'KB', frames[k]['t850'], frames[k]['w700'], frames[k]['w500'], frames[k]['jet'], [x[:1] + x[3:] for x in marks])
json.dump({'run': f'{run:%Y-%m-%dT%H}', 'made': now.isoformat(timespec='seconds'), 'w': W, 'h': H, 'frames': frames}, open(OUTJ, 'w'), separators=(',', ':'))
