# The picture shown when a resort page is shared (og:image, 1200 x 630): the ski area's relief with its runs in their
# colours on the left, the area's name as a white direction sign and its figures on a dark panel on the right (no text
# over the map). One per domain, the same in every language (only names and numbers). Elevation: AWS Terrain Tiles
# (Terrarium, open data), cached in .work/terrarium. Runs: <domain>/pistes/data/pistes.geojson.
# Writes assets/img/share/<domain>.jpg. Rerun when ski areas are added or their runs change a lot.
# Usage (repo root): python scripts/make-share-cards.py [--panel] [domain ...]
import io, json, math, os, subprocess, sys
import numpy as np, requests
from PIL import Image, ImageDraw, ImageFont

W, H, MAPW = 1200, 630, 690
BG, PANEL, SIGN, INK, MUTED = (17, 24, 31), (27, 37, 48), (243, 245, 246), (17, 24, 31), (159, 176, 196)
COL = {'green': (47, 196, 107), 'blue': (61, 139, 255), 'red': (255, 75, 75), 'black': (10, 10, 10), 'off': (255, 181, 71)}
FONT = 'assets/fonts/sofia-sans-latin-wght-normal.woff2'
HEAD = 'assets/fonts/sofia-sans-semi-condensed-latin-wght-normal.woff2'
CACHE = '.work/terrarium'; OUT = 'assets/img/share'
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

def font(path, size, weight):
    f = ImageFont.truetype(path, size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f

def domains():
    js = "const {ALL_DOMAINS}=await import('./assets/js/config.js');console.log(JSON.stringify(ALL_DOMAINS.map(d=>({id:d.id,name:d.name,country:d.country||'FR',bbox:d.bbox,base:Math.min(...d.villages.map(v=>v.base)),top:Math.max(...d.villages.map(v=>v.top)),villages:d.villages.length}))))"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, encoding='utf-8', check=True).stdout)

def merc(lon, lat, z):
    n = 256 * 2 ** z
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n

def tile(z, x, y):
    p = f'{CACHE}/{z}-{x}-{y}.png'
    if not os.path.exists(p):
        r = requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=60); r.raise_for_status()
        open(p, 'wb').write(r.content)
    a = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def lines(d):
    g = json.load(open(f"{d['id']}/pistes/data/pistes.geojson", encoding='utf-8'))
    for f in g['features']:
        geo = f.get('geometry') or {}
        parts = geo.get('coordinates', []) if geo.get('type') == 'MultiLineString' else [geo.get('coordinates', [])] if geo.get('type') == 'LineString' else []
        for p in parts:
            if len(p) > 1: yield f['properties'].get('c', 'off'), p

def figures(d):
    """Length, lowest and highest point of the runs: those of the page's text (about() in build-pages.mjs)."""
    try: rs = json.load(open(f"{d['id']}/pistes/data/runs.json", encoding='utf-8')).get('runs', [])
    except FileNotFoundError: return None
    return (round(sum(r.get('len', 0) for r in rs) / 1000), round(min(r['zmin'] for r in rs)), round(max(r['zmax'] for r in rs))) if rs else None

def logo(img, x, y, n=46):
    """The logo of scripts/logo.mjs (small version), n pixels wide."""
    k = 8; im = Image.new('RGBA', (n * k, n * k)); d = ImageDraw.Draw(im); u = n * k / 100
    d.rounded_rectangle([0, 0, n * k - 1, n * k - 1], radius=14 * u, fill='#ffffff')
    for y0, y1 in ((38, 70), (80, 94)): d.rectangle([20 * u, y0 * u, 38 * u, y1 * u], fill='#11181f')
    for r, c in ((31, '#e2231a'), (12, '#ffffff')): d.ellipse([(51 - r) * u, (37 - r) * u, (51 + r) * u, (37 + r) * u], fill=c)
    im = im.resize((n, n), Image.LANCZOS); img.paste(im, (int(x), int(y)), im)

def card(d):
    runs = list(lines(d))
    if not runs: print(d['id'], 'no runs'); return
    lo = [c[0] for _, p in runs for c in p]; la = [c[1] for _, p in runs for c in p]
    w, e, s, n = min(lo), max(lo), min(la), max(la)
    # zoom: the largest at which the runs span at most 1100 px, then scaled (k) so they fill about 560 x 520 px of the frame
    z = 15
    while z > 8:
        x0, y0 = merc(w, n, z); x1, y1 = merc(e, s, z)
        if x1 - x0 <= 1100 and y1 - y0 <= 1100: break
        z -= 1
    k = min(560 / max(1, x1 - x0), 520 / max(1, y1 - y0), 2.0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    FW, FH = MAPW / k, H / k
    fx0, fy0 = cx - FW / 2, cy - FH / 2
    tx0, ty0, tx1, ty1 = int(fx0 // 256), int(fy0 // 256), int((fx0 + FW) // 256), int((fy0 + FH) // 256)
    dem = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1): dem[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = tile(z, tx, ty)
    ox, oy = int(fx0 - tx0 * 256), int(fy0 - ty0 * 256)
    dem = dem[oy:oy + int(FH), ox:ox + int(FW)]
    dem = np.asarray(Image.fromarray(dem.astype(np.float32), mode='F').resize((MAPW, H), Image.BICUBIC), dtype=np.float64)
    # hillshade, sun from the north-west; dark slate, valleys darker
    px = 40075016.7 / (256 * 2 ** z) / k * math.cos(math.radians((s + n) / 2))
    gy, gx = np.gradient(dem * 1.6, px)
    slope = np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
    az, alt = math.radians(315), math.radians(40)
    sh = np.clip(np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect), 0, 1)
    hgt = np.clip((dem - np.percentile(dem, 2)) / max(1, np.percentile(dem, 98) - np.percentile(dem, 2)), 0, 1)
    v = 0.25 + 0.75 * sh
    base = np.array(BG, float); hi = np.array([96, 118, 140], float)
    rgb = base + (hi - base) * (v * (0.55 + 0.45 * hgt))[..., None]
    img = Image.new('RGB', (W, H), BG)
    img.paste(Image.fromarray(rgb.astype(np.uint8)), (0, 0))
    dr = ImageDraw.Draw(img)
    pts = lambda p: [((merc(lon, lat, z)[0] - fx0) * k, (merc(lon, lat, z)[1] - fy0) * k) for lon, lat in p]
    lw = 3
    for c, p in runs:  # casing under the black runs so they read on the dark relief
        if c == 'black': dr.line(pts(p), fill=(200, 210, 222), width=lw + 2, joint='curve')
    for order in ('off', 'green', 'blue', 'red', 'black'):
        for c, p in runs:
            if c == order: dr.line(pts(p), fill=COL.get(c, COL['off']), width=lw, joint='curve')
    panel(d, img)

def panel(d, img):
    """The right half: name, heights, kilometres, country, logo."""
    dr = ImageDraw.Draw(img)
    dr.rectangle([MAPW, 0, W, H], fill=PANEL)
    X = MAPW + 44; maxw = W - X - 40
    size = 54
    while size > 30:
        f = font(HEAD, size, 800)
        if dr.textlength(d['name'], font=f) + 44 <= maxw: break
        size -= 2
    words, rows = d['name'].split(), []
    if dr.textlength(d['name'], font=f) + 44 > maxw:  # two lines
        for i in range(1, len(words)):
            a, b = ' '.join(words[:i]), ' '.join(words[i:])
            if max(dr.textlength(a, font=f), dr.textlength(b, font=f)) + 44 <= maxw: rows = [a, b]; break
    rows = rows or [d['name']]
    y = 120
    for r in rows:  # white direction sign, pointed on the right like the page header
        tw = dr.textlength(r, font=f); hh = int(size * 1.35)
        dr.polygon([(X, y), (X + tw + 24, y), (X + tw + 24 + hh // 2, y + hh // 2), (X + tw + 24, y + hh), (X, y + hh)], fill=SIGN)
        dr.text((X + 14, y + hh / 2), r, font=f, fill=INK, anchor='lm')
        y += hh + 10
    y += 26
    small, big = font(FONT, 26, 500), font(HEAD, 40, 700)
    k = figures(d); lo, hi = (k[1], k[2]) if k else (d['base'], d['top'])
    facts = [(f"{lo:,} – {hi:,} m".replace(',', ' '), None)]
    if k: facts.append((f'{k[0]:,} km'.replace(',', ' '), None))
    for t, _ in facts:
        dr.text((X, y), t, font=big, fill=SIGN); y += 56
    dr.text((X, y + 4), {'FR': 'France', 'CH': 'Schweiz · Suisse · Svizzera', 'AT': 'Österreich', 'IT': 'Italia', 'DE': 'Deutschland', 'LI': 'Liechtenstein'}.get(d['country'], d['country']), font=small, fill=MUTED)
    # the logo and name at the bottom
    lx, ly = X, H - 92
    logo(img, lx, ly)
    dr.text((lx + 60, ly + 23), 'Pistemeter', font=font(HEAD, 34, 800), fill=SIGN, anchor='lm')
    img.save(f"{OUT}/{d['id']}.jpg", quality=84, optimize=True, progressive=True)
    print(d['id'], f"{os.path.getsize(f'{OUT}/' + d['id'] + '.jpg') // 1024} KB")

if __name__ == '__main__':
    args = sys.argv[1:]; text_only = '--panel' in args  # --panel: keep the map of the card, write its figures again
    want = {a for a in args if a != '--panel'}
    for d in domains():
        if want and d['id'] not in want: continue
        try:
            if text_only: panel(d, Image.open(f"{OUT}/{d['id']}.jpg").convert('RGB'))
            else: card(d)
        except Exception as ex: print(d['id'], 'failed:', ex)
