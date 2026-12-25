# Wind gust and sunshine layers of the home page's map (menu, home.js), from MeteoSwiss's open forecast ICON-CH2-EPS
# (2.1 km grid, 21 runs of the model, CC BY: https://opendatadocs.meteoswiss.ch). Run after make-snow-map.py, whose grid, coverage
# (snowmap/cover.png) and snow-map.json it uses; it adds 'gust' and 'sun' there, so a day without MeteoSwiss still has the other layers.
#   gust-0/1/2.png  strongest gust at 10 m between 9:00 and 17:00 Paris, today and the next two days (VMAX_10M, hourly maximum)
#   sun-0/1/2.png   hours of sunshine of the day (DURSUN, summed since the start of the forecast)
# Each is the median of the 21 runs, point by point. The model's ground is smoothed to 2 km: on ridges the wind can be stronger than shown.
# Checked on 25 Dec 2026, one morning hour at 150 Swiss stations: correlation 0.82, median difference -2 to +5 km/h, mean error 17-20 km/h above 1600 m.
# Usage (repo root): python scripts/make-wind-sun-map.py [--out snowmap]      needs numpy, scipy, pillow, eccodes
import argparse, datetime as dt, json, math, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo
import eccodes, numpy as np
from PIL import Image
from scipy.interpolate import LinearNDInterpolator

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='snowmap'); a = ap.parse_args()
API, COL = 'https://data.geo.admin.ch/api/stac/v1/', 'ch.meteoschweiz.ogd-forecasting-icon-ch2'
UTC, PARIS = dt.timezone.utc, ZoneInfo('Europe/Paris')
OUTJ = f'{a.out}/snow-map.json'
meta = json.load(open(OUTJ, encoding='utf-8')); c = meta['cover']

def get(url, body=None):
    for k in range(4):
        try:
            q = urllib.request.Request(url, body and json.dumps(body).encode(), {'User-Agent': 'alps-snow', **({'Content-Type': 'application/json'} if body else {})})
            with urllib.request.urlopen(q, timeout=120) as r: return r.read()
        except Exception as e:
            if k == 3: raise
            print('again:', type(e).__name__); time.sleep(5 * (k + 1))
def messages(buf):  # GRIB file → list of (short name, values)
    out, at = [], 0
    while (at := buf.find(b'GRIB', at)) >= 0:
        n = int.from_bytes(buf[at + 8:at + 16], 'big'); h = eccodes.codes_new_from_message(buf[at:at + n])
        out.append((eccodes.codes_get(h, 'shortName'), eccodes.codes_get_values(h))); eccodes.codes_release(h); at += n
    return out
def href(var, ref, step, pert):
    r = json.loads(get(API + 'search', {'collections': [COL], 'forecast:reference_datetime': ref.strftime('%Y-%m-%dT%H:%M:%SZ'), 'forecast:variable': var,
                                        'forecast:perturbed': pert, 'forecast:horizon': f'P{step // 24}DT{step % 24:02d}H00M00S'}))['features']
    return next(iter(r[0]['assets'].values()))['href'] if r else None

# the night's forecast (00 UTC, online before 06:00 Paris), else the evening's
today = dt.datetime.now(PARIS).date(); days = [today + dt.timedelta(days=n) for n in range(3)]
at = lambda d, h: dt.datetime(d.year, d.month, d.day, h, tzinfo=PARIS).astimezone(UTC)
midnight = dt.datetime(today.year, today.month, today.day, tzinfo=UTC)
last = at(days[-1] + dt.timedelta(days=1), 0)
for ref in (midnight, midnight - dt.timedelta(hours=6)):
    if href('DURSUN', ref, int((last - ref).total_seconds() // 3600), True): break
else: raise SystemExit('ICON-CH2: no complete forecast online')
step = lambda t: int((t - ref).total_seconds() // 3600)

# target grid: every second pixel of the snow map (≈ 430 m), clipped like it
Hp, Wp = (c['h'] - 1) * c['step'] // 2, (c['w'] - 1) * c['step'] // 2
const = dict(messages(get(json.loads(get(f'{API}collections/{COL}/assets/horizontal_constants_icon-ch2-eps.grib2'))['href'])))
lon, lat = (next(v for k, v in const.items() if k.lower() == n) for n in ('tlon', 'tlat'))
if abs(lat).max() < 2: lon, lat = np.degrees(lon), np.degrees(lat)
size = 256 * 2 ** c['z']
px = ((lon + 180) / 360 * size - c['x0']) / 2; r_ = np.radians(lat)
py = ((1 - np.log(np.tan(r_) + 1 / np.cos(r_)) / math.pi) / 2 * size - c['y0']) / 2
near = (px > -30) & (px < Wp + 30) & (py > -30) & (py < Hp + 30)
Q = 4; gy, gx = np.meshgrid(np.arange(0, Hp + Q, Q), np.arange(0, Wp + Q, Q), indexing='ij')  # ≈ 1.7 km, then bilinear
interp = LinearNDInterpolator(np.c_[px[near], py[near]], np.zeros(int(near.sum())))
def up(g, q):  # coarse nodes every q pixels → full grid, bilinear
    y, x = np.arange(Hp) / q, np.arange(Wp) / q; i, j = y.astype(int), x.astype(int); ty, tx = (y - i)[:, None], (x - j)[None, :]
    return (g[i][:, j] * (1 - tx) + g[i][:, j + 1] * tx) * (1 - ty) + (g[i + 1][:, j] * (1 - tx) + g[i + 1][:, j + 1] * tx) * ty
def on_map(v):
    interp.values = v[near][:, None].astype(float); return up(interp(gx, gy), Q)
def runs(var, s):  # 21 runs × points: the control run, then the perturbed ones in the file's order (the same for every step)
    v = np.array([m[1] for p in (False, True) for m in messages(get(href(var, ref, s, p)))], dtype=np.float32)
    if len(v) != 21: raise SystemExit(f'{var} step {s}: {len(v)} runs')
    return v

alpha = up(np.asarray(Image.open(f'{a.out}/{c["png"]}'), float) / 255, c['step'] // 2)
gone = (alpha <= 0.02) | ((alpha < 1) & (np.random.default_rng(0).random(alpha.shape) > alpha))
def save(field, classes, name):
    if not np.isfinite(field[~gone]).all(): raise SystemExit(f'{name}: holes in the field')
    img = np.where(gone, 0, np.digitize(field, [k[0] for k in classes])).astype(np.uint8)
    im = Image.fromarray(img, 'P'); pal = [0, 0, 0] + [int(k[1][i:i + 2], 16) for k in classes for i in (1, 3, 5)]
    im.putpalette(pal + [0] * (768 - len(pal))); im.save(f'{a.out}/{name}', optimize=True, transparency=0)
    return bool((img > 0).mean() > 0.001)

GUST = [(30, '#a7dccb'), (50, '#4fb3a5'), (70, '#f0c419'), (90, '#ee7f2d'), (110, '#d5302f'), (130, '#8d2a80')]  # km/h
SUN = [(1, '#6f5f3a'), (2, '#a07c2c'), (4, '#d29d1e'), (6, '#f7c325'), (8, '#ffe777')]                              # hours
gust, sun = ({'run': ref.strftime('%Y-%m-%dT%HZ'), 'classes': [{'v': v, 'color': k} for v, k in cl], 'maps': []} for cl in (GUST, SUN))
with ThreadPoolExecutor(4) as pool:
    ends = [at(d, 0) for d in days] + [last]
    total = list(pool.map(lambda t: runs('DURSUN', step(t)) if step(t) > 0 else 0.0, ends))
    for n, d in enumerate(days):
        # sunshine of the day, run by run (the evening's forecast starts before midnight: its first hours are taken off)
        s = on_map(np.median((total[n + 1] - total[n]) / 3600, axis=0))
        some = save(s, SUN, f'sun-{n}.png'); sun['maps'].append({'png': f'sun-{n}.png', 'date': d.isoformat(), 'some': some})
        # hourly maxima that end at 10:00 … 17:00
        g = None
        for v in pool.map(lambda h: runs('VMAX_10M', step(at(d, h))), range(10, 18)): g = v if g is None else np.maximum(g, v)
        w = on_map(np.median(g, axis=0) * 3.6)
        some = save(w, GUST, f'gust-{n}.png'); gust['maps'].append({'png': f'gust-{n}.png', 'date': d.isoformat(), 'some': some})
        inside = ~gone; print(d, 'gust km/h', [round(float(np.percentile(w[inside], q))) for q in (5, 50, 95, 100)], 'sun h', [round(float(np.percentile(s[inside], q)), 1) for q in (5, 50, 95, 100)])
        np.save(f'.work/gust-{n}.npy', np.median(g, axis=0) * 3.6) if os.environ.get('KEEP') else None
meta.update(gust=gust, sun=sun)
json.dump(meta, open(OUTJ, 'w', encoding='utf-8'), separators=(',', ':'))
print('wind and sun maps: ICON-CH2 of', gust['run'], Wp, 'x', Hp, 'px')
