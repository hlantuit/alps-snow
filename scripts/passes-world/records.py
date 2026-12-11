"""World box of the records post (/analyses/records/): the longest runs, biggest drops, highest runs and longest lifts of the
world areas of /forfaits/, with one method for all (OpenStreetMap + Mapterhorn terrain, as measure.py).

Runs: the downhill ways measure.py keeps for the area (inside its landuse=winter_sports outlines; no piste areas,
freeride, connections), named ones only. Ways of the same name are joined into one run when an end of one lies within
40 m of a node of another; a run's length is the 2-D length counted once (measure.dedup), its drop the highest minus
the lowest terrain point along it (25 m steps, zoom-12 terrarium, about 30 m cells). No steepness: 30 m terrain smooths
short steep pitches away, so the steepness records stay with the Alpine LiDAR runs.

Lifts: OSM aerialway ways (chair, gondola, cable car, mixed, drag / T-bar / platter) with at least one node inside a kept
outline or within 300 m of a kept run; length along the line = sqrt(horizontal^2 + rise^2), rise from the terrain at both ends.

Usage: python scripts/passes-world/records.py [ids...]   (from the repo root; caches .work/world-osm, .work/world-lifts,
.work/world-dem) -> assets/data/world-records.json
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import measure as M

os.makedirs('.work/world-lifts', exist_ok=True)
LIFT_TYPES = {'chair_lift', 'gondola', 'cable_car', 'mixed_lift', 'drag_lift', 't-bar', 'j-bar', 'platter'}


def lifts_osm(id_, s, w, n, e):
    f = f'.work/world-lifts/{id_}.json'
    if os.path.exists(f):
        return json.load(open(f, encoding='utf8'))
    j = M.overpass(f'[out:json][timeout:180];way["aerialway"]({s},{w},{n},{e});out body geom;')
    if j:
        json.dump(j, open(f, 'w', encoding='utf8'))
    return j


def xy(p):
    return p[0] * 111320 * math.cos(math.radians(p[1])), p[1] * 110574


def join(runs, tol=40):
    """Ways of one name -> groups (lists of ways) whose ends touch another way of the group."""
    by = {}
    for r in runs:
        if r['name']:
            by.setdefault(r['name'].strip().lower(), []).append(r)
    out = []
    for ways in by.values():
        pts = [[xy(p) for p in w['c']] for w in ways]
        parent = list(range(len(ways)))
        def f(i):
            while parent[i] != i:
                parent[i] = parent[parent[i]]; i = parent[i]
            return i
        for i in range(len(ways)):
            for k in (0, -1):
                ex, ey = pts[i][k]
                for j in range(len(ways)):
                    if j != i and f(j) != f(i) and any(math.hypot(px - ex, py - ey) < tol for px, py in pts[j]):
                        parent[f(i)] = f(j)
        g = {}
        for i in range(len(ways)):
            g.setdefault(f(i), []).append(ways[i])
        out += list(g.values())
    return out


def profile(c):
    zs = [M.elev(*p) for p in M.densify(c)]
    return [z for z in zs if z is not None and z > -500]


def area_records(a):
    j = M.osm(a['id'], *M.box(a['c'], a['r']))
    if not j:
        return None
    kept, sel, _ = M.select(a, j)
    runs = []
    for g in join(kept):
        L = M.dedup(g, None)
        zs = [z for w in g for z in profile(w['c'])]
        if not zs or L < 200:
            continue
        runs.append({'name': g[0]['name'], 'len': round(L), 'top': round(max(zs)), 'bottom': round(min(zs)),
                     'drop': round(max(zs) - min(zs)), 'ways': len(g), 'osm': [w['osm'] for w in g],
                     'difficulty': sorted({w['difficulty'] for w in g if w['difficulty']})})
    # lifts
    lj = lifts_osm(a['id'], *M.box(a['c'], a['r'])) or {'elements': []}
    rings = [r for o in sel for r in o['rings']]
    runpts = {(int(x // 300), int(y // 300)) for w in kept for x, y in (xy(p) for p in M.densify(w['c'], 100))}
    lifts = []
    for e in lj['elements']:
        t = e.get('tags', {})
        if e['type'] != 'way' or t.get('aerialway') not in LIFT_TYPES or not e.get('geometry'):
            continue
        c = [(p['lon'], p['lat']) for p in e['geometry']]
        inside = any(M.in_ring(p, r) for p in c for r in rings)
        near = any((int(x // 300) + dx, int(y // 300) + dy) in runpts for x, y in (xy(p) for p in c) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
        if not (inside or near):
            continue
        h = sum(M.hav(c[i], c[i + 1]) for i in range(len(c) - 1))
        z0, z1 = M.elev(*c[0]), M.elev(*c[-1])
        if z0 is None or z1 is None:
            continue
        lifts.append({'name': t.get('name', ''), 'type': t['aerialway'], 'len': round(math.hypot(h, z1 - z0)), 'horiz': round(h),
                      'rise': round(abs(z1 - z0)), 'top': round(max(z0, z1)), 'osm': e['id']})
    allz = [r['top'] for r in runs] + [r['bottom'] for r in runs]
    return {'name': a['name'], 'country': a['country'],
            'runs': sorted(runs, key=lambda r: -r['len'])[:25], 'runsByDrop': sorted(runs, key=lambda r: -r['drop'])[:5],
            'lifts': sorted(lifts, key=lambda l: -l['len'])[:8], 'liftsByRise': sorted(lifts, key=lambda l: -l['rise'])[:3],
            'top': max(allz) if allz else None, 'bottom': min(allz) if allz else None, 'nRuns': len(runs), 'nLifts': len(lifts)}


if __name__ == '__main__':
    only = set(sys.argv[1:])
    A = json.load(open('scripts/passes-world/resorts.json', encoding='utf8'))['areas']
    outf = os.environ.get('OUT', 'assets/data/world-records.json')
    res = json.load(open(outf, encoding='utf8'))['areas'] if os.path.exists(outf) else {}
    ALPS = {'FR', 'CH', 'AT', 'IT', 'DE', 'LI', 'SI'}  # the Alps have their LiDAR runs; the world box is the rest
    for a in A:
        if (only and a['id'] not in only) or (not only and a['country'] in ALPS):
            continue
        print(a['id'], flush=True)
        r = area_records(a)
        if not r:
            print('   no OSM answer', flush=True); continue
        res[a['id']] = r
        top = r['runs'][0] if r['runs'] else {}
        print(f"   {r['nRuns']} runs, {r['nLifts']} lifts | longest {top.get('name')} {top.get('len')} m drop {top.get('drop')}", flush=True)
        json.dump({'about': __doc__.strip().split('\n\n')[0], 'areas': res}, open(outf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
