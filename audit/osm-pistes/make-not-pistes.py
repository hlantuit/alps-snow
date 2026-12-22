"""Writes scripts/pistes/not-pistes.json: per domain, the OSM ways the runs pipeline leaves out because they are not pistes.

One rule for the site and the ski-atlas book (ski-atlas-book/scripts/osm_audit_filter.py, agreed 22 Dec 2026; owner: "Yes, apply both").
A run (one or more OSM ways, liaisons excepted) goes when
  - its name says ski route ("Skiroute", "ski route", "itinéraire"), even with a race word in it ("Skiroute 6 FIS K70"); or
  - its name does not mark a race course (Rennstrecke, Weltcup, World Cup, DH, FIS: these always stay, like the Streif), and every one
    of its ways is
      - tagged abandoned / disused / piste:abandoned = yes or access = no, or
      - outside France, tagged piste:grooming=backcountry and not matched by the audit to an official piste; or
  - site only: its name starts with "Strada" / "Strasse" / "Straße" (a road) and no official source lists it.
Its ways are then left out, except a way that a kept run also uses.

Run from the repo root (needs the audit's results/):  python audit/osm-pistes/make-not-pistes.py audit/osm-pistes/osm-way-tags.json [base commit]
The runs are read from the base commit (default 0ef88b9, the last one before the filter), so the list does not depend on itself.
"""
import csv, json, os, re, subprocess, sys

TAGS = json.load(open(sys.argv[1], encoding='utf-8'))
BASE = sys.argv[2] if len(sys.argv) > 2 else '0ef88b9'
AUD = os.path.join('audit', 'osm-pistes')
DOM = json.load(open(os.path.join(AUD, 'domains.json'), encoding='utf-8'))
DOM = DOM if isinstance(DOM, list) else list(DOM.values())
NAME = re.compile(r'skiroute|ski route|itin[ée]raire', re.I)
RACE = re.compile(r'rennstrecke|weltcup|world cup|\bDH\b|\bFIS\b', re.I)
ROAD = re.compile(r'^(strada|stra(ss|ß)e)\b', re.I)


def audit_rows(d):
    p = os.path.join(AUD, 'results', f'runs-{d}.csv')
    return list(csv.DictReader(open(p, encoding='utf-8'))) if os.path.exists(p) else []


def official_piste_ways(rows):
    ok = set()
    for row in rows:
        if row['official_name'] or row['official_ref']:
            if 'ski route' in row['status'] or row['official_colour'] == 'skiroute':
                continue
            ok |= set(row['osm_ways'].split())
    return ok


def way_dropped(w, france, offi):
    t = TAGS.get(str(w))
    if t is None:
        return None
    if any(t.get(k) == 'yes' for k in ('abandoned', 'disused', 'piste:abandoned')) or t.get('access') == 'no':
        return 'abandoned'
    if not france and t.get('piste:grooming') == 'backcountry' and str(w) not in offi:
        return 'ski route (backcountry)'
    return None


out, removed = {}, {}
for dom in DOM:
    d, france = dom['id'], dom['country'] == 'FR'
    runs = json.loads(subprocess.check_output(['git', 'show', f'{BASE}:{d}/pistes/data/runs.json']))['runs']
    rows = audit_rows(d)
    offi = official_piste_ways(rows)
    unofficial = {w for r in rows if r['status'].startswith('not on official') for w in r['osm_ways'].split()}
    drop, keep = {}, set()
    for r in runs:
        name, ways = r.get('name') or '', [str(w) for w in (r.get('osm') or [])]
        why = None
        if not r.get('liaison'):
            if NAME.search(name):
                why = 'ski route (name)'
            elif not RACE.search(name):
                ws = [way_dropped(w, france, offi) for w in ways]
                if ws and all(ws):
                    why = ws[0]
                elif ROAD.search(name) and ways and all(w in unofficial for w in ways):
                    why = 'road'
        if why:
            for w in ways:
                drop[w] = why
            removed.setdefault(dom['country'], [0, 0.0])
            removed[dom['country']][0] += 1
            removed[dom['country']][1] += r.get('len', 0) / 1000
        else:
            keep.update(ways)
    drop = {w: why for w, why in drop.items() if w not in keep}
    if drop:
        out[d] = dict(sorted(drop.items(), key=lambda kv: int(kv[0])))
json.dump({'_about': 'OSM ways left out of the runs as ski routes, abandoned runs or roads; made by audit/osm-pistes/make-not-pistes.py '
                     '(same rule as the ski-atlas book; see audit/osm-pistes/REPORT.md)', **out},
          open(os.path.join('scripts', 'pistes', 'not-pistes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'domains,', sum(len(v) for v in out.values()), 'ways; runs removed per country:',
      {k: (v[0], round(v[1], 1)) for k, v in sorted(removed.items())})
