# One-off: the dark relief image of the Alps under the home page map, and the country borders and lakes drawn on it.
# Elevation: AWS Terrain Tiles (Terrarium, open data; Mapzen / SRTM / EU-DEM and others), zoom 8, rendered here as a
# hillshade because the tiles have no CORS headers (a browser map cannot read them). Borders and lakes: Natural Earth
# 1:10m (public domain). Writes assets/img/alps-relief.jpg and assets/data/alps-geo.json; prints the image's corners
# (lon/lat) for assets/js/home.js. Usage (repo root): python scripts/make-alps-relief.py
import io, json, math, os
import numpy as np, requests
from PIL import Image

Z = 8
W, S, E, N = 4.9, 43.45, 16.6, 48.35  # the Alps, Nice to Vienna's edge, Lyon to Munich
CACHE = '.work/terrarium'; os.makedirs(CACHE, exist_ok=True)

def tile_xy(lon, lat):
    n = 2 ** Z; x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y
def lonlat(x, y):
    n = 2 ** Z; lon = x / n * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))); return lon, lat

x0, y0 = map(int, tile_xy(W, N)); x1, y1 = map(int, tile_xy(E, S))
tiles = {}
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        p = f'{CACHE}/{Z}-{x}-{y}.png'
        if not os.path.exists(p):
            r = requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=60); r.raise_for_status()
            open(p, 'wb').write(r.content)
        a = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
        tiles[(x, y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
nx, ny = x1 - x0 + 1, y1 - y0 + 1
dem = np.zeros((ny * 256, nx * 256))
for (x, y), a in tiles.items(): dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a

# hillshade (sun from the north-west, 40° high), slopes exaggerated a little: at zoom 8 a pixel is ≈ 430 m here
lat_c = math.radians((S + N) / 2); px = 40075016.7 / (256 * 2 ** Z) * math.cos(lat_c)
gy, gx = np.gradient(dem * 2.2, px)
slope = np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
az, alt = math.radians(315), math.radians(40)
shade = np.clip(np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect), 0, 1)

# colours of the site (dark alpine): deep blue-black lowlands, slate mid-mountains, pale ice above ~2,600 m
e = np.clip(dem, 0, 4800)
stops = [(0, (14, 20, 34)), (600, (22, 31, 50)), (1500, (40, 54, 80)), (2400, (88, 108, 140)), (3000, (170, 190, 215)), (4000, (225, 235, 248))]
col = np.zeros(dem.shape + (3,))
for c in range(3):
    col[..., c] = np.interp(e, [s[0] for s in stops], [s[1][c] for s in stops])
light = 0.35 + 0.85 * shade
img = np.clip(col * light[..., None], 0, 255)
img[dem <= 0] = (5, 8, 15)  # sea
Image.fromarray(img.astype(np.uint8)).save('assets/img/alps-relief.jpg', quality=82, optimize=True, progressive=True)
nw = lonlat(x0, y0); se = lonlat(x1 + 1, y1 + 1)
print('image', img.shape[1], 'x', img.shape[0], 'corners NW', nw, 'SE', se, os.path.getsize('assets/img/alps-relief.jpg') // 1024, 'KB')

# borders and lakes, clipped to the image and rounded (≈ 100 m)
def get(name):
    p = f'{CACHE}/{name}.geojson'
    if not os.path.exists(p):
        r = requests.get(f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{name}.geojson', timeout=120); r.raise_for_status()
        open(p, 'wb').write(r.content)
    return json.load(open(p, encoding='utf-8'))
inside = lambda c: nw[0] - 0.5 <= c[0] <= se[0] + 0.5 and se[1] - 0.5 <= c[1] <= nw[1] + 0.5
rnd = lambda ring: [[round(c[0], 3), round(c[1], 3)] for c in ring]
def lines(geom):
    if geom['type'] == 'LineString': return [geom['coordinates']]
    if geom['type'] == 'MultiLineString': return geom['coordinates']
    if geom['type'] == 'Polygon': return geom['coordinates']
    if geom['type'] == 'MultiPolygon': return [r for p in geom['coordinates'] for r in p]
    return []
feats = []
for f in get('ne_10m_admin_0_boundary_lines_land')['features']:
    for l in lines(f['geometry']):
        seg = [c for c in l if inside(c)]
        if len(seg) > 1: feats.append({'type': 'Feature', 'properties': {'k': 'border'}, 'geometry': {'type': 'LineString', 'coordinates': rnd(seg)}})
for f in get('ne_10m_lakes')['features']:
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for p in polys:
        if any(inside(c) for c in p[0]) and len(p[0]) > 8:
            feats.append({'type': 'Feature', 'properties': {'k': 'lake'}, 'geometry': {'type': 'Polygon', 'coordinates': [rnd(r) for r in p]}})
os.makedirs('assets/data', exist_ok=True)
json.dump({'type': 'FeatureCollection', 'corners': [list(nw), list(se)], 'features': feats}, open('assets/data/alps-geo.json', 'w'), separators=(',', ':'))
print(len(feats), 'features,', os.path.getsize('assets/data/alps-geo.json') // 1024, 'KB')
