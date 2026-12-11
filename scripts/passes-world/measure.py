"""Size of ski areas without the LiDAR runs pipeline, for the world comparison of /forfaits/.

Method (the same everywhere, so it can be checked on the French domains against runs.json):
  1. OpenStreetMap via Overpass: every landuse=winter_sports outline (way or multipolygon) and every
     piste:type=downhill way within the search box.
  2. Outlines kept: those holding at least 1 km of runs near the area's centre whose name matches `outline` (the areas
     the pass covers), minus those matching `drop`; without `outline`, the largest such outline only.
  3. Runs kept: downhill ways whose midpoint lies inside a kept outline; piste areas (area=yes / closed polygons),
     difficulty freeride / extreme, and ways tagged or named as connections (piste:type=connection is not downhill;
     names "liaison", "Verbindung", "collegamento", "connection", "skiweg", "traverse", "cat track") are left out.
  4. km of runs: 2-D length of the kept ways. km_named: the same, named ways only (the French pipeline counts unnamed
     runs as liaisons).
  5. Vertical drop: highest minus lowest point of the kept ways, read on the Mapterhorn terrain (terrarium tiles,
     zoom 12, built from Copernicus GLO-30 and national LiDAR where open), sampled every 25 m along each way;
     the 0.5 and 99.5 percentiles are used, so one stray node does not set it.

Usage: python -I scripts/passes-world/measure.py world|fr [ids…]   (from the repo root)
  world: areas of scripts/passes-world/resorts.json -> assets/data/pass-world-size.json
  fr:    French domains (node scripts/passes-world/fr-areas.mjs), same method, with their bbox / KEEP / OTHER_AREAS
         -> the 'fr' block of the same file, with the LiDAR km / vertical of runs.json (validation)
Caches: .work/world-osm/<id>.json, .work/world-dem/<z>-<x>-<y>.webp
"""
import io, json, math, os, re, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image

EP = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']
UA = {'user-agent': 'alps-snow (open data pipeline)'}
os.makedirs('.work/world-osm', exist_ok=True); os.makedirs('.work/world-dem', exist_ok=True)
CONN = re.compile(r'liaison|verbindung|collegamento|connection|connector|skiweg|ski road|traverse|cat ?track|catwalk|retour|rückweg|rientro', re.I)
R_EARTH = 6371008.8


def overpass(q):
    for k in range(4):
        for ep in EP:
            try:
                req = urllib.request.Request(ep, data=('data=' + urllib.parse.quote(q)).encode(), headers=UA)
                j = json.load(urllib.request.urlopen(req, timeout=200))
                if j.get('elements'):
                    return j
                raise RuntimeError('empty')
            except Exception as e:
                print('   overpass', ep.split('/')[2], e, flush=True)
        time.sleep(20 * (k + 1))
    return None


def osm(id_, s, w, n, e):
    f = f'.work/world-osm/{id_}.json'
    if os.path.exists(f):
        return json.load(open(f, encoding='utf8'))
    b = f'{s},{w},{n},{e}'
    j = overpass(f'[out:json][timeout:180];(way["piste:type"="downhill"]({b});way["landuse"="winter_sports"]({b});relation["landuse"="winter_sports"]({b}););out body geom;')
    if j:
        json.dump(j, open(f, 'w', encoding='utf8'))
    return j


def hav(a, b):
    p1, p2 = math.radians(a[1]), math.radians(b[1]); dp = p2 - p1; dl = math.radians(b[0] - a[0])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R_EARTH * math.asin(math.sqrt(h))


def in_ring(p, r):
    c = False; k = len(r) - 1
    for i in range(len(r)):
        a, b = r[i], r[k]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]:
            c = not c
        k = i
    return c


def rings(e):
    if e['type'] == 'way':
        return [[(p['lon'], p['lat']) for p in e['geometry']]] if e.get('geometry') else []
    # multipolygon: join the outer members into rings
    segs = [[(p['lon'], p['lat']) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'outer' and m.get('geometry')]
    out = []
    while segs:
        r = segs.pop(0)
        while r[0] != r[-1]:
            for i, s in enumerate(segs):
                if s[0] == r[-1]: r = r + s[1:]; segs.pop(i); break
                if s[-1] == r[-1]: r = r + s[::-1][1:]; segs.pop(i); break
            else:
                break
        if len(r) > 3: out.append(r)
    return out


def midpoint(c):
    L = sum(hav(c[i], c[i + 1]) for i in range(len(c) - 1)); h = L / 2; t = 0
    for i in range(len(c) - 1):
        d = hav(c[i], c[i + 1])
        if t + d >= h and d > 0:
            f = (h - t) / d; return (c[i][0] + f * (c[i + 1][0] - c[i][0]), c[i][1] + f * (c[i + 1][1] - c[i][1]))
        t += d
    return c[0]


TILES = {}
def tile(z, x, y):
    k = (z, x, y)
    if k not in TILES:
        f = f'.work/world-dem/{z}-{x}-{y}.webp'
        if not os.path.exists(f):
            for t in range(3):
                try:
                    data = urllib.request.urlopen(urllib.request.Request(f'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp', headers=UA), timeout=60).read(); break
                except Exception as e:
                    print('   dem', k, e); data = None; time.sleep(3)
            if data is None:
                TILES[k] = None; return None
            open(f, 'wb').write(data)
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
        TILES[k] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return TILES[k]


def elev(lon, lat, z=12):
    n = 2 ** z; xf = (lon + 180) / 360 * n
    yf = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    x, y = int(xf), int(yf); t = tile(z, x, y)
    if t is None: return None
    S = t.shape[0]; px = min(S - 1, int((xf - x) * S)); py = min(S - 1, int((yf - y) * S))
    return float(t[py, px])


def densify(c, step=25):
    out = [c[0]]
    for i in range(len(c) - 1):
        d = hav(c[i], c[i + 1]); k = max(1, int(d // step))
        for j in range(1, k + 1):
            f = j / k; out.append((c[i][0] + f * (c[i + 1][0] - c[i][0]), c[i][1] + f * (c[i + 1][1] - c[i][1])))
    return out


def dedup(kept, named, step=10, tol=20):
    """Length of the runs counted once where ways overlap: each way is walked in 10 m steps and a step counts only if no
    step already counted lies within 20 m (two ways drawn for one run, a run split into parallel variants)."""
    grid = {}; tot = 0.0
    for r in sorted(kept, key=lambda r: -r['len']):
        if named and not r['name']: continue
        pts = densify(r['c'], step); new = []
        for i in range(1, len(pts)):
            a, b = pts[i - 1], pts[i]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            x = m[0] * 111320 * math.cos(math.radians(m[1])); y = m[1] * 110574
            gx, gy = int(x // tol), int(y // tol)
            if any(math.hypot(px - x, py - y) < tol for dx in (-1, 0, 1) for dy in (-1, 0, 1) for (px, py) in grid.get((gx + dx, gy + dy), ())):
                continue
            tot += hav(a, b); new.append((gx, gy, x, y))
        for gx, gy, x, y in new: grid.setdefault((gx, gy), []).append((x, y))
    return tot


def select(a, j, keep=None):
    """The area's runs: (kept runs [{name, c, m, len, tags}], kept outlines, all outlines). Same arguments as measure()."""
    outl, runs = [], []
    for e in j['elements']:
        t = e.get('tags', {})
        if t.get('landuse') == 'winter_sports':
            rr = rings(e)
            if rr: outl.append({'name': t.get('name', ''), 'osm': f"{e['type'][0]}{e['id']}", 'rings': rr})
        elif e['type'] == 'way' and t.get('piste:type') == 'downhill' and e.get('geometry'):
            c = [(p['lon'], p['lat']) for p in e['geometry']]
            closed = e['nodes'][0] == e['nodes'][-1]
            if t.get('area') == 'yes' or (closed and t.get('area') != 'no' and len(c) > 4 and not t.get('oneway')): continue
            if t.get('piste:difficulty') in ('freeride', 'extreme'): continue
            name = (t.get('name') or t.get('piste:name') or '').strip()
            if CONN.search(name) or t.get('piste:type:connection'): continue
            m = midpoint(c)
            if keep and ((keep.get('s') and m[1] < keep['s']) or (keep.get('n') and m[1] > keep['n']) or (keep.get('w') and m[0] < keep['w']) or (keep.get('e') and m[0] > keep['e'])): continue
            runs.append({'name': name, 'c': c, 'm': m, 'len': sum(hav(c[i], c[i + 1]) for i in range(len(c) - 1)), 'osm': e['id'], 'difficulty': t.get('piste:difficulty')})
    for o in outl:
        o['runs'] = [i for i, r in enumerate(runs) if any(in_ring(r['m'], g) for g in o['rings'])]
        o['km'] = sum(runs[i]['len'] for i in o['runs']) / 1000
    want = re.compile(a['outline'], re.I) if a.get('outline') else None
    drop = re.compile(a['drop'], re.I) if a.get('drop') else None
    sel = [o for o in outl if o['km'] >= 1 and (not want or want.search(o['name'])) and not (drop and drop.search(o['name']))]
    # the outline must hold runs near the area's centre: an outline wholly in the search box's margin is a neighbour
    if a.get('c'):
        lat0, lon0 = a['c']
        def near(o):
            return any(hav((runs[i]['m'][0], runs[i]['m'][1]), (lon0, lat0)) < a['r'] * 1000 * 0.75 for i in o['runs'])
        sel = [o for o in sel if near(o)]
        # without an explicit list of outlines: the largest one near the centre only (neighbouring areas have their own)
        if not want and sel:
            sel = [max(sel, key=lambda o: o['km'])]
    idx = sorted({i for o in sel for i in o['runs']})
    return [runs[i] for i in idx], sel, outl


def measure(a, j, keep=None):
    """a: {id, outline?, drop?}; keep: optional (s, n, w, e) box for the run midpoint (French KEEP)."""
    kept, sel, outl = select(a, j, keep)
    km_raw = sum(r['len'] for r in kept) / 1000
    km, km_named = dedup(kept, None) / 1000, dedup(kept, True) / 1000
    zs = []
    for r in kept:
        for p in densify(r['c']):
            v = elev(*p)
            if v is not None and v > -500: zs.append(v)
    vert = float(np.percentile(zs, 99.5) - np.percentile(zs, 0.5)) if zs else None
    top = float(np.percentile(zs, 99.5)) if zs else None
    vmax = float(max(zs) - min(zs)) if zs else None
    return {'km': round(km, 1), 'km_raw': round(km_raw, 1), 'km_named': round(km_named, 1), 'vert': round(vert) if vert is not None else None, 'vert_max': round(vmax) if vmax is not None else None, 'top': round(top) if top else None,
            'ways': len(kept), 'outlines': [f"{o['name'] or '(no name)'} [{o['osm']}] {o['km']:.1f} km" for o in sel],
            'other_outlines': [f"{o['name'] or '(no name)'} [{o['osm']}] {o['km']:.1f} km" for o in outl if o not in sel and o['km'] >= 1]}


def box(c, r):
    dlat = r / 111.2; dlon = r / (111.2 * math.cos(math.radians(c[0])))
    return c[0] - dlat, c[1] - dlon, c[0] + dlat, c[1] + dlon


if __name__ == '__main__':
    mode = sys.argv[1]; only = set(sys.argv[2:])
    if mode == 'world':
        A = json.load(open('scripts/passes-world/resorts.json', encoding='utf8'))['areas']
        outf = 'assets/data/pass-world-size.json'
        J = json.load(open(outf, encoding='utf8')) if os.path.exists(outf) else {}
        res = J.get('areas', {})
        for a in A:
            if only and a['id'] not in only: continue
            print(a['id'], flush=True)
            j = osm(a['id'], *box(a['c'], a['r']))
            if not j: print('   no OSM answer'); continue
            m = measure(a, j); res[a['id']] = m
            print('  ', m['km'], 'km', m['km_named'], 'named', m['vert'], 'm', '|', '; '.join(m['outlines']), '| not kept:', '; '.join(m['other_outlines']), flush=True)
        json.dump({'about': 'Written by scripts/passes-world/measure.py (method in its docstring). km = 2-D length of OSM downhill ways inside the kept landuse=winter_sports outlines; vert = 99.5th - 0.5th percentile of the Mapterhorn terrain along them.',
                   'measured': time.strftime('%Y-%m-%d'), 'areas': res, 'fr': J.get('fr', {})}, open(outf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    else:
        F = json.loads(subprocess.run(['node', 'scripts/passes-world/fr-areas.mjs'], capture_output=True, text=True, encoding='utf8').stdout)
        out = []
        for a in F:
            if only and a['id'] not in only: continue
            if not a['lidar']: continue
            b = a['bbox']; print(a['id'], flush=True)
            j = osm('fr-' + a['id'], b['s'], b['w'], b['n'], b['e'])
            if not j: continue
            m = measure({'drop': a['drop']}, j, keep=a['keep'])
            out.append({'id': a['id'], 'name': a['name'], 'lidar': a['lidar'], 'osm': m})
            print('  ', m['km'], 'km (named', m['km_named'], ') vs LiDAR', round(a['lidar']['km'], 1), 'raw', m['km_raw'], '| vert', m['vert'], m['vert_max'], 'vs', a['lidar']['vert'], flush=True)
        outf = 'assets/data/pass-world-size.json'
        J = json.load(open(outf, encoding='utf8')) if os.path.exists(outf) else {'areas': {}}
        J.setdefault('fr', {}).update({x['id']: {**x['osm'], 'lidar_km': round(x['lidar']['km'], 1), 'lidar_vert': x['lidar']['vert']} for x in out})
        json.dump(J, open(outf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
