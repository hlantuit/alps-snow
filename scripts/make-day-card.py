# The picture that goes with a shared link to the home page, the forecast of the Alps and the ranking (og:image, 1200 x 630; owner, 1 Jan 2027):
# the map of the fresh snow of three days, its key under it, and beside them the week's headline and the date. One per language, every morning,
# by snow-map.yml after the snow map: snowmap/day-<lang>.jpg (branch live), then snowmap/day.json with the date. No text over the map.
# Usage (repo root): node scripts/day-heads.mjs > heads.json; python scripts/make-day-card.py heads.json
import importlib.util, json, math, sys
from PIL import Image, ImageDraw
spec = importlib.util.spec_from_file_location('cards', 'scripts/make-share-cards.py'); C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
W, H, MW = 1200, 630, 760
Y = lambda la: math.log(math.tan(math.pi / 4 + math.radians(la) / 2))
geo = json.load(open('assets/data/alps-geo.json', encoding='utf-8')); snow = json.load(open('snowmap/snow-map.json', encoding='utf-8')); heads = json.load(open(sys.argv[1], encoding='utf-8'))
(w, n), (e, s) = geo['corners']; MH = round(MW * (Y(n) - Y(s)) / math.radians(e - w))
px = lambda lo, la: ((lo - w) / (e - w) * MW, (Y(n) - Y(la)) / (Y(n) - Y(s)) * MH)
base = Image.open('assets/img/alps-relief.jpg').convert('RGB').resize((MW, MH), Image.LANCZOS)
m = next(x for x in snow['fresh']['maps'] if x['days'] == 3)
(sw, sn), (se, ss) = snow['corners']; x0, y0 = px(sw, sn); x1, y1 = px(se, ss)
lay = Image.open(f"snowmap/{m['png']}").convert('RGBA').resize((round(x1 - x0), round(y1 - y0)), Image.BOX)
lay.putalpha(lay.getchannel('A').point(lambda a: int(a * .85))); base.paste(lay, (round(x0), round(y0)), lay)
d = ImageDraw.Draw(base)
for f in geo['features']:
    if f['properties'].get('k') == 'border' and f['geometry']['type'] == 'LineString': d.line([px(*c[:2]) for c in f['geometry']['coordinates']], fill=(150, 165, 182), width=1)
for lang, t in heads.items():
    img = Image.new('RGB', (W, H), C.BG); img.paste(base, (0, 0)); g = ImageDraw.Draw(img); g.rectangle([MW, 0, W, H], fill=C.PANEL)
    small, word = C.font(C.FONT, 24, 500), C.font(C.HEAD, 34, 800)
    # the key: one flat step per class
    ky = MH + 24; g.text((28, ky), t['key'], font=C.font(C.FONT, 22, 500), fill=C.MUTED); cl = snow['fresh']['classes']; bw = (MW - 56) / len(cl)
    for i, c in enumerate(cl):
        g.rectangle([28 + i * bw, ky + 36, 28 + (i + 1) * bw - 3, ky + 50], fill=c['color']); g.text((28 + i * bw, ky + 54), f"{c['cm']}{'+' if i == len(cl) - 1 else ''}", font=C.font(C.FONT, 20, 600), fill=C.SIGN)
    # the headline, as large as it fits in six lines
    X, maxw = MW + 38, W - MW - 38 - 30
    for size in range(50, 27, -2):
        f = C.font(C.HEAD, size, 800); rows = ['']
        for x in t['head'].split(' '):
            new = (rows[-1] + ' ' + x).strip()
            if rows[-1] and g.textlength(new, font=f) > maxw: rows.append(x)
            else: rows[-1] = new
        if len(rows) <= 6 and all(g.textlength(r, font=f) <= maxw for r in rows): break
    y = 60
    for r in rows: g.text((X, y), r, font=f, fill=C.SIGN); y += round(size * 1.16)
    g.text((X, y + 18), t['date'], font=small, fill=C.MUTED)
    C.logo(img, X, H - 92); g.text((X + 60, H - 69), 'pistemeter.com', font=word, fill=C.SIGN, anchor='lm')
    img.save(f'snowmap/day-{lang}.jpg', quality=86, optimize=True, progressive=True)
json.dump({'date': snow['date'], 'langs': list(heads)}, open('snowmap/day.json', 'w')); print('day cards', snow['date'])
