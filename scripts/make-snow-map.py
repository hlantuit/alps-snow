# Daily map of snow on the ground across the Alps, for the home page (snowmap/snow-map.png + snow-map.json).
#
# Each village's weather page runs a snowpack model (assets/js/snowpack.js) driven by its own weather history and
# nudged to the measured snow depths nearby; update-bulletin.mjs saves its flat-ground depth per 100 m band every hour
# (<domain>/data/<dataDir>snowprofile.json). Here:
#   1. the common curve H(z) is the median of all village profiles, band by band;
#   2. each village's departure from it, R_v(z) = profile_v(z) - H(z), is spread across the map with a Gaussian
#      weight (30 km scale) that shrinks to 0 away from the villages;
#   3. depth = H(z) + R(x, z) on a terrain grid (AWS Terrain Tiles, zoom 9, ≈ 215 m: twice as fine as the home relief image),
#      so the snow line follows the valleys. Cells more than ~60 km from any village are left blank.
# Then the forecast layers of the same map (menu of the home page), same grid, same coverage:
#   new-1/3/7.png   fresh snow of the next 24 h, 3 and 7 days from 06 UTC today: the forecast each village page shows (`rec.us` in
#                   snowprofile.json, cm per 200 m of height), spread between villages;
#   line-0/1/2.png  rain, snow or both, today and the next two days: the height where rain turns to snow (`fc.days[].line`), only
#                   where the page's weather of the day is wet (`wx` rain / snow / mixed: 1 mm or more).
# Not modelled: wind drift, avalanches, slope and aspect (the profiles are for flat open ground), glaciers.
# Usage (repo root): python scripts/make-snow-map.py [--profiles GLOB] [--force]
# Without --force it does nothing when today's map (Paris date) is already made, or before 06:00 Paris time.
import argparse, datetime as dt, glob, io, json, math, os
import numpy as np, requests
from PIL import Image
from zoneinfo import ZoneInfo

ap = argparse.ArgumentParser()
ap.add_argument('--profiles', default='*/data/**/snowprofile.json')
ap.add_argument('--force', action='store_true')
ap.add_argument('--out', default='snowmap')
a = ap.parse_args()

Z = 9  # 8 = the relief image's grid (≈ 430 m); 9 costs 4× the pixels, about 1 min
W, S, E, N = 4.9, 43.45, 16.6, 48.35  # same box as scripts/make-alps-relief.py
CACHE = '.work/terrarium'; os.makedirs(CACHE, exist_ok=True)
OUTJ = f'{a.out}/snow-map.json'
paris = dt.datetime.now(ZoneInfo('Europe/Paris'))
today = paris.date().isoformat()
if not a.force:
    old = json.load(open(OUTJ, encoding='utf-8')) if os.path.exists(OUTJ) else None
    if old and old.get('date') == today: print('snow map: today\'s is done'); raise SystemExit(0)
    if paris.hour < 6: print('snow map: before 06:00 Paris'); raise SystemExit(0)

# 1. village profiles, fresh ones only (36 h)
now = dt.datetime.now(dt.timezone.utc)
profs = []
for p in glob.glob(a.profiles, recursive=True):
    try: j = json.load(open(p, encoding='utf-8'))
    except Exception as e: print('skip', p, e); continue
    t = dt.datetime.fromisoformat(j['time'].replace('Z', '+00:00'))
    if (now - t).total_seconds() > 36 * 3600 or not j.get('cm'): continue
    profs.append(j)
seen = set(); profs = [p for p in profs if not (p['id'] in seen or seen.add(p['id']))]
if len(profs) < 10: print('snow map: only', len(profs), 'fresh profiles, map left unchanged'); raise SystemExit(0)
z0, dz = profs[0]['z0'], profs[0]['dz']; nb = min(len(p['cm']) for p in profs)
P = np.array([p['cm'][:nb] for p in profs], dtype=np.float64)          # villages × bands
H = np.median(P, axis=0)
R = P - H

# 2. terrain grid (Web Mercator pixels of zoom Z tiles)
def tile_xy(lon, lat):
    n = 2 ** Z; x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y
def lonlat(x, y):
    n = 2 ** Z; return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
x0, y0 = map(int, tile_xy(W, N)); x1, y1 = map(int, tile_xy(E, S))
nx, ny = x1 - x0 + 1, y1 - y0 + 1
dem = np.zeros((ny * 256, nx * 256))
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        p = f'{CACHE}/{Z}-{x}-{y}.png'
        if not os.path.exists(p):
            r = requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=60); r.raise_for_status()
            open(p, 'wb').write(r.content)
        t = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
        dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
Hpx, Wpx = dem.shape

# village positions in grid pixels; pixel size in km at each village's latitude
vx = np.array([(tile_xy(p['lon'], p['lat'])[0] - x0) * 256 for p in profs])
vy = np.array([(tile_xy(p['lon'], p['lat'])[1] - y0) * 256 for p in profs])
pxkm = 40075.0167 / (256 * 2 ** Z) * math.cos(math.radians((S + N) / 2))

# residual fields on a coarse grid (≈ 3.4 km whatever Z), bilinear to full resolution
STEP, L, W0, FAR0, FAR1 = 8 * 2 ** (Z - 8), 30.0, 0.05, 40.0, 65.0
cy = np.arange(0, Hpx + STEP, STEP, dtype=np.float64); cx = np.arange(0, Wpx + STEP, STEP, dtype=np.float64)
gy, gx = np.meshgrid(cy, cx, indexing='ij')
d = np.hypot(gx[..., None] - vx, gy[..., None] - vy) * pxkm          # coarse cells × villages, km
w = np.exp(-(d / L) ** 2)
F = (w @ R) / (w.sum(axis=-1, keepdims=True) + W0)                   # coarse cells × bands
near = d.min(axis=-1)
cover = np.clip((FAR1 - near) / (FAR1 - FAR0), 0, 1)

fy = np.arange(Hpx) / STEP; fx = np.arange(Wpx) / STEP
iy = np.floor(fy).astype(int); ix = np.floor(fx).astype(int); ty = (fy - iy)[:, None]; tx = (fx - ix)[None, :]
def up(c):  # coarse (ny, nx) → full (Hpx, Wpx), bilinear
    a00 = c[iy][:, ix]; a01 = c[iy][:, ix + 1]; a10 = c[iy + 1][:, ix]; a11 = c[iy + 1][:, ix + 1]
    return (a00 * (1 - tx) + a01 * tx) * (1 - ty) + (a10 * (1 - tx) + a11 * tx) * ty

fb = np.clip((dem - z0) / dz, 0, nb - 1 - 1e-6); bi = np.floor(fb).astype(int); tb = fb - bi
depth = np.zeros_like(dem)
for b in range(nb):
    m0, m1 = bi == b, bi == b - 1
    if not (m0.any() or m1.any()): continue
    Fb = up(F[..., b]) + H[b]
    depth[m0] += Fb[m0] * (1 - tb[m0]); depth[m1] += Fb[m1] * tb[m1]
depth = np.maximum(depth, 0)
alpha = up(cover)
alpha[dem <= 0] = 0

# 3. colours: classes in cm, a cold sequential ramp readable on the dark relief
CLASSES = [(1, '#b9e3ff'), (10, '#86c8ff'), (30, '#4fa3ff'), (60, '#3d6fe6'), (100, '#6b4fd8'), (150, '#a24fcf'), (250, '#e05fb0')]
edges = [c[0] for c in CLASSES]
k = np.digitize(depth, edges)                                        # 0 = under 1 cm
show = (k > 0) & (alpha > 0.02)
pal = [0, 0, 0] + [int(c[1][i:i + 2], 16) for c in CLASSES for i in (1, 3, 5)]
img = np.where(show, k, 0).astype(np.uint8)
# coverage fade: dither the edge cells instead of an alpha channel per pixel (keeps a small palette PNG)
rng = np.random.default_rng(0)
img[(alpha < 1) & (rng.random(alpha.shape) > alpha)] = 0
im = Image.fromarray(img, 'P'); im.putpalette(pal + [0] * (768 - len(pal)))
os.makedirs(a.out, exist_ok=True)
im.save(f'{a.out}/snow-map.png', optimize=True, transparency=0)
# the same coverage (1 within 40 km of a village, 0 beyond 65 km) on the coarse grid, as a grey PNG: home.js clips the
# precipitation radar to it, so the radar covers exactly the snow map's area. Node (i, j) is the zoom-Z Web Mercator pixel
# (x0·256 + j·STEP, y0·256 + i·STEP); snow-map.json 'cover' holds these numbers.
Image.fromarray(np.round(cover * 255).astype(np.uint8), 'L').save(f'{a.out}/cover.png', optimize=True)
nw = lonlat(x0, y0); se = lonlat(x1 + 1, y1 + 1)
# no data: mountain cells (a quarter of the ground above 1000 m) where the map fades out (coverage under one half),
# on the coarse grid (≈ 3.4 km), merged into one rectangle per run along each row; home.js hatches them so that a
# blank mountain range reads "no village near enough", not "no snow"
nodata = []
cmid = (cover[:-1, :-1] + cover[1:, :-1] + cover[:-1, 1:] + cover[1:, 1:]) / 4    # cell (i, j) spans nodes i..i+1, j..j+1
for i in range(cmid.shape[0]):
    blk = dem[i * STEP:(i + 1) * STEP]
    if not blk.size: break
    run = None
    for j in range(cmid.shape[1] + 1):
        on = False
        if j < cmid.shape[1] and cmid[i, j] < 0.5:
            b2 = blk[:, j * STEP:(j + 1) * STEP]
            on = b2.size > 0 and (b2 > 1000).mean() >= 0.25
        if on and run is None: run = j
        if not on and run is not None:
            w_, n_ = lonlat(x0 + run * STEP / 256, y0 + i * STEP / 256); e_, s_ = lonlat(x0 + min(j * STEP, Wpx) / 256, y0 + min((i + 1) * STEP, Hpx) / 256)
            nodata.append([round(w_, 4), round(s_, 4), round(e_, 4), round(n_, 4)]); run = None
# 4. forecast layers. The forecast is spread over 15 km, not 30: leaving each village out in turn (24 Dec 2026) that gave the
# smallest error (2.2 cm for 24 h, against 2.6 with 30 km and 14.9 with one curve for the whole Alps)
wf = np.exp(-(d / 15.0) ** 2) + 1e-12 / (1 + d)                      # the tiny term: nearest villages far from all of them
def spread(V, ok):  # villages × n → coarse cells × n, weighted mean of the villages that have a value
    w1 = wf[..., ok]
    return (w1 @ V[ok]) / w1.sum(axis=-1, keepdims=True)
dither = np.random.default_rng(0).random(alpha.shape)
gone = (alpha <= 0.02) | ((alpha < 1) & (dither > alpha))
def save_png(img, colors, name):
    img = np.where(gone, 0, img).astype(np.uint8)
    im = Image.fromarray(img, 'P'); pl = [0, 0, 0] + [int(c[i:i + 2], 16) for c in colors for i in (1, 3, 5)]
    im.putpalette(pl + [0] * (768 - len(pl))); im.save(f'{a.out}/{name}', optimize=True, transparency=0)
ENOUGH = 0.8 * len(profs)                                            # fewer villages than this: no layer rather than a patchy one

NEW = [(1, '#b9e3ff'), (5, '#86c8ff'), (10, '#4fa3ff'), (20, '#3d6fe6'), (30, '#6b4fd8'), (50, '#a24fcf'), (80, '#e05fb0')]
utc = now.strftime('%Y%m%d'); t0 = dt.datetime(now.year, now.month, now.day, 6, tzinfo=dt.timezone.utc)
fresh = {'classes': [{'cm': c[0], 'color': c[1]} for c in NEW], 'maps': []}
recs = [p.get('rec') if (p.get('rec') or {}).get('from') == utc else None for p in profs]
for n in (1, 3, 7):
    ok = np.array([bool(r) and len(r['us']) >= n and all(v is not None for lead in r['us'][:n] for v in lead) for r in recs])
    if ok.sum() < ENOUGH: print('new snow,', n, 'days: only', int(ok.sum()), 'villages, no map'); continue
    r0 = next(r for r in recs if r); nz = len(r0['us'][0])
    V = np.zeros((len(profs), nz))
    for i, r in enumerate(recs):
        if ok[i]: V[i] = np.sum(r['us'][:n], axis=0)
    G = spread(V, ok)
    f = np.clip((dem - r0['z0']) / r0['dz'], 0, nz - 1 - 1e-6); b0 = np.floor(f).astype(int); tf = f - b0
    cm = np.zeros_like(dem)
    for b in range(nz):
        m0, m1 = b0 == b, b0 == b - 1
        if not (m0.any() or m1.any()): continue
        Gb = up(G[..., b]); cm[m0] += Gb[m0] * (1 - tf[m0]); cm[m1] += Gb[m1] * tf[m1]
    save_png(np.digitize(cm, [c[0] for c in NEW]), [c[1] for c in NEW], f'new-{n}.png')
    fresh['maps'].append({'png': f'new-{n}.png', 'days': n, 'end': (t0 + dt.timedelta(days=n)).strftime('%Y-%m-%dT%H:%MZ')})

LINE = [('rain', '#3fb58f'), ('both', '#a98be0'), ('snow', '#cfe9ff')]
rain = {'classes': [{'k': k_, 'color': c} for k_, c in LINE], 'maps': []}
for n in (0, 1, 2):
    day = (paris.date() + dt.timedelta(days=n)).isoformat()
    ds = [next((x for x in (p.get('fc') or {}).get('days', []) if x['date'] == day), None) for p in profs]
    have = np.array([x is not None for x in ds])
    if have.sum() < ENOUGH: print('rain or snow,', day, ': only', int(have.sum()), 'villages, no map'); continue
    wet = np.array([bool(x) and any(v in ('rain', 'snow', 'mixed') for v in x['wx']) for x in ds])
    lined = np.array([bool(x) and bool(x['line']) and bool(wet[i]) for i, x in enumerate(ds)])
    img = np.zeros(dem.shape, np.uint8)
    if lined.any():
        share = up(spread(wet[:, None].astype(float), have)[..., 0])
        lo_hi = spread(np.array([x['line'] if lined[i] else [0, 0] for i, x in enumerate(ds)], float), lined)
        lo, hi = up(lo_hi[..., 0]), up(lo_hi[..., 1])
        img = np.where(share < 0.5, 0, np.where(dem < lo, 1, np.where(dem < hi, 2, 3)))
    save_png(img, [c for _, c in LINE], f'line-{n}.png')
    rain['maps'].append({'png': f'line-{n}.png', 'date': day, 'wet': int(wet.sum())})

area = lambda th: float(((depth >= th) & show).sum() * pxkm ** 2)
meta = {
    'generated': now.strftime('%Y-%m-%dT%H:%MZ'), 'date': today, 'villages': len(profs),
    'stations': int(sum(p.get('stations', 0) for p in profs)),
    'corners': [list(nw), list(se)],
    'classes': [{'cm': c[0], 'color': c[1]} for c in CLASSES],
    'median': {'z0': z0, 'dz': dz, 'cm': [round(v, 1) for v in H]},
    'km2': {'1': round(area(1)), '30': round(area(30)), '100': round(area(100))},
    'nodata': nodata, 'fresh': fresh, 'rain': rain,
    'cover': {'png': 'cover.png', 'z': Z, 'x0': x0 * 256, 'y0': y0 * 256, 'step': STEP, 'w': int(cover.shape[1]), 'h': int(cover.shape[0])},
}
json.dump(meta, open(OUTJ, 'w', encoding='utf-8'), separators=(',', ':'))
print('snow map:', len(profs), 'villages,', Wpx, 'x', Hpx, 'px,', os.path.getsize(f'{a.out}/snow-map.png') // 1024, 'KB; area >1 cm', meta['km2']['1'], 'km2')
