"""Writes scripts/pistes/not-pistes.json: per domain, the OSM ways the runs pipeline leaves out because they are not pistes.

Rule (owner's go-ahead, 22 Dec 2026; roads / race courses / snowparks by name, see NONPISTE_NAME): a way is left out when it is a ski route or an abandoned / closed run, by
  - the official source (the run matches an official ski route), or
  - its OSM tags (piste:grooming=backcountry|no; abandoned / disused / piste:abandoned=yes; access=no), or
  - its name ("Skiroute", "itinéraire", "itinerario", "freeride"),
and no official source lists the run as a piste. Runs matched to an official piste are always kept (e.g. Mont-Fort,
an official ungroomed black at Verbier tagged backcountry in OSM).

Run from the repo root after compare.py:  python audit/osm-pistes/make-not-pistes.py audit/osm-pistes/osm-way-tags.json
"""
import csv, json, os, re, sys

TAGS = json.load(open(sys.argv[1], encoding='utf-8'))
RES = os.path.join('audit', 'osm-pistes', 'results')
S = json.load(open(os.path.join(RES, 'results.json'), encoding='utf-8'))


def tag_bad(t):
    if t.get('abandoned') == 'yes' or t.get('disused') == 'yes' or t.get('piste:abandoned') == 'yes' or t.get('access') == 'no':
        return 'abandoned'
    if t.get('piste:grooming') in ('backcountry', 'no'):
        return 'ski route (OSM tag)'
    return None


# Named non-pistes, left out only when no official source lists them (owner's go-ahead, 22 Dec 2026):
# roads, race / speed / slalom courses, snowparks. Beginner areas (Übungshang, Kinderland, Baby) stay: they are pistes.
NONPISTE_NAME = [
    ('road', re.compile(r'^(strada|stra(ss|ß)e)\b', re.I)),
    ('race course', re.compile(r'(rennstrecke|speedstrecke|speed ?slalom|\brace\b|^stade\b|\bslalom\b|skicross|boardercross)', re.I)),
    ('snowpark', re.compile(r'(snow ?park|fun ?park)', re.I)),
]
DOM = json.load(open(os.path.join('audit', 'osm-pistes', 'domains.json'), encoding='utf-8'))
country = {d['id']: d['country'] for d in (DOM if isinstance(DOM, list) else DOM.values())}
wname = lambda w: TAGS.get(w, {}).get('name') or TAGS.get(w, {}).get('piste:name') or ''
out, km = {}, {}
for r in S:
    d = r['domain']
    full = json.load(open(os.path.join('audit', 'osm-pistes', 'official', d + '.json'), encoding='utf-8')).get('checked') == 'full'
    fr = country[d] == 'FR'  # France: backcountry = official ungroomed pistes; a ski-route word may be a run's own name
    keep, drop = set(), {}
    for x in csv.DictReader(open(os.path.join(RES, f'runs-{d}.csv'), encoding='utf-8')):
        ways = [w for w in x['osm_ways'].split() if w]
        if not ways:
            continue
        st, issue = x['status'], x['osm_tag_issue']
        if st in ('match', 'colour differs'):
            keep.update(ways)  # an official piste: never left out
            continue
        if st == 'official ski route, we count a piste':
            for w in ways:
                drop[w] = 'official ski route'
        elif issue == 'skiroute-by-name' and not fr:
            for w in ways:
                drop[w] = 'ski route (name)'
        elif st.startswith('not on official') and any(p.search(x['our_name']) for _, p in NONPISTE_NAME):
            why = next(k for k, p in NONPISTE_NAME if p.search(x['our_name']))
            for w in ways:
                if any(p.search(wname(w)) for _, p in NONPISTE_NAME):  # the way's own name, not only the joined run's
                    drop[w] = 'not a piste (' + why + ')'
        elif issue in ('skiroute', 'abandoned'):
            for w in ways:
                why = tag_bad(TAGS.get(w, {}))
                if why and (why == 'abandoned' or (full and not fr)):  # a tag alone counts only against a complete official list
                    drop[w] = why
    drop = {w: why for w, why in drop.items() if w not in keep}
    if drop:
        out[d] = dict(sorted(drop.items(), key=lambda kv: int(kv[0])))
json.dump({'_about': 'OSM ways left out of the runs as ski routes or abandoned runs; made by audit/osm-pistes/make-not-pistes.py '
                     'from the official-source audit of 22 Dec 2026 (see audit/osm-pistes/REPORT.md)', **out},
          open(os.path.join('scripts', 'pistes', 'not-pistes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'domains,', sum(len(v) for v in out.values()), 'ways')
