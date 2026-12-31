"""Our own list of run colours that differ from OpenStreetMap (owner, 31 Dec 2026) -> scripts/pistes/colours.json, read by build.mjs.

    python scripts/pistes/make-colours.py <readings.json> [more readings...]

A reading is one run looked up on the resort's official map: {area, id, colour, sure, source, note}. Only sure ones whose colour is not the
one we show are kept. Never take a colour from a list by the run's name alone: of 317 such differences 210 were another piece of the same
name, whose colour was right. An entry names the OSM ways and the colour OSM had: once OSM is corrected or redrawn it no longer applies.
These colours are for this site only: do not copy them into OpenStreetMap or the Zenodo dataset (the maps are the resorts').
"""
import datetime, json, os, sys

OUT = 'scripts/pistes/colours.json'
fixes = json.load(open(OUT, encoding='utf8')) if os.path.exists(OUT) else {}
runs = {}
for path in sys.argv[1:]:
    for r in json.load(open(path, encoding='utf8')):
        d = r['area']
        if not r['sure'] or r['colour'] not in ('green', 'blue', 'red', 'black'):
            continue
        if d not in runs:
            runs[d] = {x['id']: x for x in json.load(open(f'{d}/pistes/data/runs.json', encoding='utf8'))['runs']}
        run = runs[d].get(r['id'])
        if not run or run['colour'] == r['colour'] or not run.get('osm'):
            continue
        ways = sorted(run['osm'])
        fixes[d] = [f for f in fixes.get(d, []) if f['ways'] != ways] + [dict(
            ways=ways, name=run['name'], was=run['colour'], colour=r['colour'], source=r['source'],
            note=r['note'], read=datetime.date.today().isoformat())]
with open(OUT, 'w', encoding='utf8', newline='\n') as f:
    json.dump(dict(sorted(fixes.items())), f, ensure_ascii=False, indent=1)
    f.write('\n')
print(sum(map(len, fixes.values())), 'corrections in', len(fixes), 'areas')
