"""The runs that start highest and finish lowest outside the Alps, for /analyses/departs-les-plus-hauts/.

Same method as records.py (OpenStreetMap downhill ways inside the area's outline, Mapterhorn terrain), but every named run is looked at, not
the 25 longest, and each start is compared with the lifts: a run counts as lift-served when the top of a lift lies within 400 m of its highest
point and no more than 25 m under it. The others are reached on foot (or by snowcat). The world areas of resorts.json, plus the areas of EXTRA: very high ones and
ones close to the sea. Freeride ways are left out, as in measure.py. An area without named runs is measured on its unnamed ones.

Usage: python scripts/passes-world/highest.py [ids...]   -> assets/data/highest-runs.json
"""
import json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import measure as M, records as R

EXTRA = [
    ('gulmarg', 'Gulmarg', 'IN', 34.04, 74.37, 8), ('elbrus', 'Elbrus – Azau', 'RU', 43.28, 42.46, 8), ('tochal', 'Tochal', 'IR', 35.88, 51.41, 6), ('dizin', 'Dizin', 'IR', 36.05, 51.42, 6),
    ('arapahoe-basin', 'Arapahoe Basin', 'US', 39.63, -105.87, 5), ('loveland', 'Loveland', 'US', 39.68, -105.90, 5), ('keystone', 'Keystone', 'US', 39.58, -105.94, 8), ('copper', 'Copper Mountain', 'US', 39.49, -106.16, 6),
    ('winter-park', 'Winter Park', 'US', 39.87, -105.77, 7), ('crested-butte', 'Crested Butte', 'US', 38.89, -106.95, 5), ('taos', 'Taos', 'US', 36.58, -105.45, 5), ('monarch', 'Monarch', 'US', 38.51, -106.34, 4),
    ('alyeska', 'Alyeska', 'US', 60.96, -149.09, 5), ('narvik', 'Narvikfjellet', 'NO', 68.43, 17.44, 5), ('stranda', 'Strandafjellet', 'NO', 62.29, 6.85, 6), ('sapporo-teine', 'Sapporo Teine', 'JP', 43.09, 141.20, 5),
]
ALPS = {'FR', 'CH', 'AT', 'IT', 'DE', 'LI', 'SI'}


def area(a):
    j = M.osm(a['id'], *M.box(a['c'], a['r'])); lj = R.lifts_osm(a['id'], *M.box(a['c'], a['r'])) or {'elements': []}
    if not j: return None
    kept, sel, _ = M.select(a, j)
    ends = []
    for e in lj['elements']:
        if e['type'] == 'way' and e.get('tags', {}).get('aerialway') in R.LIFT_TYPES | {'chair_lift', 'magic_carpet'} and e.get('geometry'):
            for p in (e['geometry'][0], e['geometry'][-1]):
                z = M.elev(p['lon'], p['lat'])
                if z is not None: ends.append((*R.xy((p['lon'], p['lat'])), z, e['tags'].get('name', '')))
    runs = []
    for g in R.join(kept):
        pts = [(M.elev(*p), p) for w in g for p in M.densify(w['c'])]; pts = [q for q in pts if q[0] is not None and q[0] > -500]; L = M.dedup(g, None)
        if not pts or L < 200: continue
        z, p = max(pts); x, y = R.xy(p); near = sorted((math.hypot(ex - x, ey - y), ez, n) for ex, ey, ez, n in ends if math.hypot(ex - x, ey - y) <= 400 and ez >= z - 25)
        runs.append({'name': g[0]['name'], 'top': round(z), 'bottom': round(min(pts)[0]), 'len': round(L), 'lift': near[0][2] or '?' if near else None, 'osm': [w['osm'] for w in g][:4]})
    if not runs:  # no named run (Gulmarg, Elbrus, Dizin…): each unnamed one on its own, those tagged as freeride or not groomed (backcountry) left out
        for e in j['elements']:
            t = e.get('tags', {})
            if e['type'] != 'way' or t.get('piste:type') != 'downhill' or t.get('area') == 'yes' or t.get('landuse') or not e.get('geometry') or e['nodes'][0] == e['nodes'][-1] or t.get('piste:difficulty') in ('freeride', 'extreme') or t.get('piste:grooming') == 'backcountry': continue
            c = [(q['lon'], q['lat']) for q in e['geometry']]; pts = [(M.elev(*p), p) for p in M.densify(c)]; pts = [q for q in pts if q[0] is not None and q[0] > -500]; L = sum(M.hav(c[i], c[i + 1]) for i in range(len(c) - 1))
            if not pts or L < 300: continue
            z, p = max(pts); x, y = R.xy(p); near = sorted((math.hypot(ex - x, ey - y), ez, n) for ex, ey, ez, n in ends if math.hypot(ex - x, ey - y) <= 400 and ez >= z - 25)
            runs.append({'name': t.get('name') or None, 'top': round(z), 'bottom': round(min(pts)[0]), 'len': round(L), 'lift': near[0][2] or '?' if near else None, 'osm': [e['id']]})
    top = sorted(runs, key=lambda r: -r['top']); served = [r for r in top if r['lift']]
    return {'name': a['name'], 'country': a['country'], 'nRuns': len(runs), 'nLifts': len(ends) // 2, 'served': served[:4], 'any': top[:3], 'low': sorted(runs, key=lambda r: r['bottom'])[:2], 'unnamed': sum(1 for w in kept if not w['name'])}


if __name__ == '__main__':
    A = [a for a in json.load(open('scripts/passes-world/resorts.json', encoding='utf8'))['areas'] if a['country'] not in ALPS] + [{'id': i, 'name': n, 'country': c, 'c': [la, lo], 'r': r} for i, n, c, la, lo, r in EXTRA]
    only = set(sys.argv[1:]); A = [a for a in A if not only or a['id'] in only]
    f = 'assets/data/highest-runs.json'; res = json.load(open(f, encoding='utf8'))['areas'] if os.path.exists(f) else {}
    def one(a):
        try: return a['id'], area(a)
        except Exception as e: print('  failed', a['id'], e); return a['id'], None
    with ThreadPoolExecutor(3) as p:
        for i, r in p.map(one, A):
            if r: res[i] = r
            print(i, 'no answer' if not r else [r['nRuns'], r['nLifts'], r['unnamed'], [(x['name'], x['top'], x['lift']) for x in r['served'][:2]], [(x['name'], x['top']) for x in r['any'][:1]], [(x['name'], x['bottom']) for x in r['low'][:1]]], flush=True)
            json.dump({'about': __doc__.strip().split('\n\n')[0], 'areas': res}, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
