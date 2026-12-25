# Outlines of the avalanche warning regions for the home map's avalanche layer: assets/data/avalanche-regions.json.
# Source: EAWS Regions (https://gitlab.com/eaws/eaws-regions, CC0), regions in force today, only those inside the snow map's
# coverage (snowmap/cover.png: at least 30 % of the region), simplified together so that neighbours still share their edges.
# Properties: id, n (names {en, fr, de, it}; one string when all are the same), s (warning service, key of `services`).
# The danger levels are not stored: home.js reads the day's file in the browser when the layer is opened. Levels are shown only where the service
# puts its bulletin under an open licence (`open`, checked 25 Dec 2026); elsewhere the region is hatched and links to the official
# bulletin. Styria: lawine-steiermark.at/content/api/open_data_stmk.html; Upper Austria: oberoesterreich.avalanche-warnings.eu/open_data.html; Bavaria: lawinenwarndienst.bayern.de/presse (names
# the source, links to the bulletin, shows its validity). Not open or not stated: Lower Austria, Vorarlberg (nothing found; avalanche.report's licence leaves it out), Livigno (own bulletin by a private
# firm, not part of AINEVA's).
# Rerun each autumn (regions change between winters): python scripts/make-avalanche-regions.py   (needs shapely ≥ 2.1, snowmap/ from live.sh load)
import datetime as dt, json, math, re, requests, numpy as np, shapely
from shapely.geometry import shape, mapping
from PIL import Image
B = 'https://gitlab.com/eaws/eaws-regions/-/raw/master/public/'
get = lambda u: requests.get(u, headers={'User-Agent': 'alps-snow'}, timeout=120).json()
geo = get('https://regions.avalanches.org/micro-regions.geojson'); names = {l: get(f'{B}micro-regions_names/{l}.json') for l in ('en', 'fr', 'de', 'it')}
outl = {x['id']: x for x in get(B + 'outline_properties/index.json')}
OPEN = {'CH': 'WSL-Institut SLF (CC BY 4.0)', 'FR': 'Météo-France (Licence Ouverte)', 'AT-02': 'Lawinenwarndienst Kärnten (CC BY 4.0)', 'AT-05': 'Land Salzburg, Lawinenwarndienst Salzburg (CC BY 4.0)',
        'AT-04': 'Lawinenwarndienst Oberösterreich, Amt der Oö. Landesregierung (CC BY 4.0)',
        'AT-06': 'Lawinenwarndienst Steiermark, Amt der Steiermärkischen Landesregierung (CC BY 4.0)', 'DE-BY': 'Lawinenwarndienst Bayern (CC BY 4.0)',
        'AT-07': 'Lawinenwarndienst Tirol (CC BY 4.0)', 'IT-32-BZ': 'Lawinenwarndienst Südtirol (CC BY 4.0)', 'IT-32-TN': 'Servizio valanghe Trentino (CC BY 4.0)',
        'IT-21': 'AINEVA, Arpa Piemonte (CC BY 4.0)', 'IT-23': 'AINEVA, Valle d’Aosta (CC BY 4.0)', 'IT-25': 'AINEVA, ARPA Lombardia (CC BY 4.0)', 'IT-34': 'AINEVA, ARPAV (CC BY 4.0)',
        'IT-36': 'AINEVA, Friuli Venezia Giulia (CC BY 4.0)', 'SI': 'ARSO'}
# same list as assets/js/ava-open.js (resort pages)
CLOSED = {'IT-25-SO-LI': 'Livigno (Alpsolut)', 'AT-03': 'Lawinenwarndienst Niederösterreich', 'AT-08': 'Lawinenwarndienst Vorarlberg'}
KEYS = sorted([*OPEN, *CLOSED], key=len, reverse=True)
svc = lambda i: 'CH' if i.startswith('LI') else next((k for k in KEYS if i == k or i.startswith(k + '-')), None)
c = json.load(open('snowmap/snow-map.json', encoding='utf-8'))['cover']; cov = np.asarray(Image.open('snowmap/cover.png'), float) / 255
def cover_at(lon, lat):
    n = 256 * 2 ** c['z']; la = math.radians(lat)
    j = ((lon + 180) / 360 * n - c['x0']) / c['step']; i = ((1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2 * n - c['y0']) / c['step']
    return cov[int(i), int(j)] if 0 <= i < c['h'] and 0 <= j < c['w'] else 0
today = dt.date.today().isoformat(); ids, geoms = [], []
for f in geo['features']:
    p = f['properties']; i = p['id']
    if (p.get('end_date') or '9999') <= today or (p.get('start_date') or '0') > today or 'MeteoMont' in i or not svc(i): continue
    g = shapely.make_valid(shape(f['geometry'])); x0, y0, x1, y1 = g.bounds
    pts = [(x, y) for x in np.linspace(x0, x1, 25) for y in np.linspace(y0, y1, 25) if g.contains(shapely.Point(x, y))]
    if pts and np.mean([cover_at(*q) >= 0.5 for q in pts]) >= 0.3: ids.append(i); geoms.append(g)
simp = shapely.coverage_simplify(geoms, 0.0035)
rnd = lambda x: [rnd(y) for y in x] if isinstance(x, (list, tuple)) else round(x, 4)
feats = []
for i, g in zip(ids, simp):
    n = {l: names[l].get(i) or names['en'].get(i) or i for l in names}
    if g.geom_type == 'GeometryCollection': g = shapely.union_all([x for x in g.geoms if 'Polygon' in x.geom_type])
    feats.append({'type': 'Feature', 'properties': {'id': i, 'n': n['en'] if len(set(n.values())) == 1 else n, 's': svc(i)}, 'geometry': {'type': g.geom_type, 'coordinates': rnd(mapping(g)['coordinates'])}})
serv = {}
for k in sorted({f['properties']['s'] for f in feats}):
    u = (outl.get(k) or next(v for i, v in outl.items() if i.startswith(k)))['aws'][0]['url']; u = {l: u[l] for l in ('en', 'fr', 'de', 'it', 'sl') if l in u}
    serv[k] = {'name': OPEN.get(k) or CLOSED[k], 'open': k in OPEN, 'url': u}
json.dump({'type': 'FeatureCollection', 'made': today, 'services': serv, 'features': feats}, open('assets/data/avalanche-regions.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
print(len(feats), 'regions', {k: sum(f['properties']['s'] == k for f in feats) for k in serv})
