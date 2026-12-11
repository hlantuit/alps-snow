"""Wildlife around the ski areas, from GBIF occurrence records (free, open API, no key), for /analyses/faune/.

Area: the box around each domain's runs (pistes.geojson) widened by 1 km; the same rule for all 130 areas.
Records: GBIF occurrences with coordinates and no geospatial issue, years 2000-2026, status PRESENT.
Per area: number of records; number of species (facet speciesKey, paged); records per class (birds, mammals,
plants, insects...); records per month; records of a list of Alpine signature species.
Counts measure where people recorded nature, not only what lives there: they follow observers (hikers, naturalists'
apps, survey programmes) as much as wildlife.
Usage: python scripts/gbif/fetch.py [ids...]  (from the repo root) -> assets/data/wildlife.json; cache .work/gbif/<id>.json
"""
import json, math, os, subprocess, sys, time, urllib.parse, urllib.request
H = {'User-Agent': 'alps-snow (open data pipeline)'}
SIG = {'Capra ibex': 2441055, 'Rupicapra rupicapra': 5220170, 'Marmota marmota': 2437377, 'Lepus timidus': 2436756,
       'Cervus elaphus': 2440958, 'Mustela erminea': 5219019, 'Canis lupus': 5219173, 'Lynx lynx': 2435240, 'Ursus arctos': 2433433,
       'Aquila chrysaetos': 2480506, 'Gypaetus barbatus': 2480649, 'Lyrurus tetrix': 2473682, 'Lagopus muta': 5227679,
       'Pyrrhocorax graculus': 2482553, 'Montifringilla nivalis': 2492371, 'Tichodroma muraria': 2484918,
       'Salamandra atra': 2431781, 'Parnassius apollo': 1938810, 'Leontopodium nivale': 3140685, 'Gentiana acaulis': 6366597}
CLASS = {'212': 'birds', '359': 'mammals', '216': 'insects', '220': 'dicots', '196': 'monocots', '194': 'conifers', '358': 'reptiles', '131': 'amphibians'}
BASE = {'hasCoordinate': 'true', 'hasGeospatialIssue': 'false', 'year': '2000,2026', 'occurrenceStatus': 'PRESENT', 'limit': 0}
os.makedirs('.work/gbif', exist_ok=True)
# runs of other areas inside a domain's data (as in scripts/records.mjs): Flaine / Sixt / Plaine-Joux in the Chamonix file
FOREIGN = {'vallee-de-chamonix': lambda xs, ys: max(xs) < 6.80 and min(ys) > 45.93}


def q(poly, **p):
    u = 'https://api.gbif.org/v1/occurrence/search?' + urllib.parse.urlencode({'geometry': poly, **BASE, **p}, doseq=True)
    for k in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=90))
        except Exception as e:
            print("   gbif", e, u[:300], flush=True); time.sleep(5 * (k + 1))
    raise RuntimeError('GBIF unreachable')


def facet(r, f):
    return {c['name']: c['count'] for x in r.get('facets', []) if x['field'] == f for c in x['counts']}


def area(id_):
    f = f'.work/gbif/{id_}.json'
    if os.path.exists(f):
        return json.load(open(f, encoding='utf8'))
    g = json.load(open(f'{id_}/pistes/data/pistes.geojson', encoding='utf8'))
    feats = [ft for ft in g['features'] if not FOREIGN.get(id_, lambda xs, ys: False)(
        [p[0] for l in ft['geometry']['coordinates'] for p in l], [p[1] for l in ft['geometry']['coordinates'] for p in l])]
    pts = [p for ft in feats for line in ft['geometry']['coordinates'] for p in line]
    w, e = min(p[0] for p in pts), max(p[0] for p in pts); s, n = min(p[1] for p in pts), max(p[1] for p in pts)
    dy = 1 / 111.2; dx = 1 / (111.2 * math.cos(math.radians((s + n) / 2)))
    w, e, s, n = w - dx, e + dx, s - dy, n + dy
    km2 = (e - w) * 111.2 * math.cos(math.radians((s + n) / 2)) * (n - s) * 111.2
    poly = f'POLYGON(({w:.5f} {s:.5f},{e:.5f} {s:.5f},{e:.5f} {n:.5f},{w:.5f} {n:.5f},{w:.5f} {s:.5f}))'
    r = q(poly, facet=['classKey', 'month'], facetLimit=40)
    species, off = 0, 0
    while True:
        c = facet(q(poly, facet='speciesKey', facetLimit=1000, facetOffset=off), 'SPECIES_KEY')
        species += len(c); off += 1000
        if len(c) < 1000: break
    sig = facet(q(poly, taxonKey=list(SIG.values()), facet='speciesKey', facetLimit=50), 'SPECIES_KEY')
    winter = sum(q(poly, month=m)['count'] for m in (12, 1, 2, 3))
    out = {'box': [round(w, 5), round(s, 5), round(e, 5), round(n, 5)], 'km2': round(km2, 1), 'records': r['count'], 'species': species,
           'classes': {CLASS.get(k, k): v for k, v in facet(r, 'CLASS_KEY').items()}, 'months': facet(r, 'MONTH'), 'winter': winter,
           'signature': {name: sig.get(str(k), 0) for name, k in SIG.items()}}
    json.dump(out, open(f, 'w', encoding='utf8'))
    return out


if __name__ == '__main__':
    D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {ALL_DOMAINS} from './assets/js/config.js'; console.log(JSON.stringify(ALL_DOMAINS.map(d => ({id: d.id, name: d.name, cc: d.country || 'FR'}))))"],
                                  capture_output=True, text=True, encoding='utf8').stdout)
    only = set(sys.argv[1:]); res = {}
    outf = 'assets/data/wildlife.json'
    if os.path.exists(outf): res = json.load(open(outf, encoding='utf8'))['areas']
    for d in D:
        if only and d['id'] not in only: continue
        if not os.path.exists(f"{d['id']}/pistes/data/pistes.geojson"): continue
        a = area(d['id']); res[d['id']] = {'name': d['name'], 'cc': d['cc'], **a}
        print(d['id'], a['records'], 'records', a['species'], 'species', flush=True)
    json.dump({'about': __doc__.strip().split('\n\n')[0], 'source': 'GBIF.org occurrence search API', 'fetched': time.strftime('%Y-%m-%d'),
               'species': list(SIG), 'areas': res}, open(outf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
