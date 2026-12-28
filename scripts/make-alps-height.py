# One-off: heights under assets/img/alps-relief.jpg for the snow reel (scripts/social/snow-reel.mjs), half its size, 8-bit, 20 m a step.
# Same tiles and corners as scripts/make-alps-relief.py (AWS Terrain Tiles, zoom 8). Usage (repo root): python scripts/make-alps-height.py
import io, json, math
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
from PIL import Image
Z = 8; (lon0, lat0), (lon1, lat1) = json.load(open('assets/data/alps-geo.json', encoding='utf8'))['corners']
def xy(lon, lat): n = 2 ** Z; r = math.radians(lat); return round((lon + 180) / 360 * n), round((1 - math.asinh(math.tan(r)) / math.pi) / 2 * n)
(x0, y0), (x1, y1) = xy(lon0, lat0), xy(lon1, lat1); dem = np.zeros(((y1 - y0) * 256, (x1 - x0) * 256))
def get(t):
    r = requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png', timeout=60); r.raise_for_status()
    a = np.asarray(Image.open(io.BytesIO(r.content)).convert('RGB'), dtype=float); y, x = (t[1] - y0) * 256, (t[0] - x0) * 256
    dem[y:y + 256, x:x + 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
with ThreadPoolExecutor(8) as p: list(p.map(get, [(x, y) for x in range(x0, x1) for y in range(y0, y1)]))
assert (dem.shape[1], dem.shape[0]) == Image.open('assets/img/alps-relief.jpg').size
h = dem.reshape(dem.shape[0] // 2, 2, -1, 2).mean((1, 3)); Image.fromarray(np.clip(h / 20, 0, 255).astype(np.uint8)).save('assets/img/alps-height.png', optimize=True); print(h.shape, h.max())
