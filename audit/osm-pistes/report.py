"""Builds audit/osm-pistes/REPORT-tables.md from results/ (run compare.py first). Run from the repo root."""
import csv, json, os
from collections import Counter, defaultdict

AUD = os.path.join('audit', 'osm-pistes')
RES = os.path.join(AUD, 'results')
S = json.load(open(os.path.join(RES, 'results.json'), encoding='utf-8'))
COLS = ['green', 'blue', 'red', 'black']


def f(v, d=1):
    if v is None or v == '':
        return '–'
    if isinstance(v, float):
        return f'{v:.{d}f}'
    return str(v)


def pct(v):
    return '–' if v is None else f'{round(100 * v)} %'


out = []
w = out.append
flags = Counter(r['flag'] for r in S)
w(f"Flags: {flags.get('wrong', 0)} wrong, {flags.get('check', 0)} check, {flags.get('OK', 0)} OK, {flags.get('not checked', 0)} not checked (of {len(S)}).\n")

# --- by country ---
w('## By country\n')
w('| Country | Domains | wrong / check / OK / not checked | median km ratio ours / official | ski routes counted as pistes (km) | abandoned (km) |')
w('|---|---|---|---|---|---|')
by = defaultdict(list)
for r in S:
    by[r['country']].append(r)
for c, rs in sorted(by.items(), key=lambda x: -len(x[1])):
    fl = Counter(r['flag'] for r in rs)
    ks = sorted(r['km_ratio'] for r in rs if r.get('km_ratio'))
    sk = sum((r.get('our_skiroute_km') or 0) for r in rs)
    w(f"| {c} | {len(rs)} | {fl.get('wrong', 0)} / {fl.get('check', 0)} / {fl.get('OK', 0)} / {fl.get('not checked', 0)} | {f(ks[len(ks) // 2], 2) if ks else '–'} | {sk:.0f} | {sum((r.get('our_abandoned_km') or 0) for r in rs):.0f} |")
w('')

# --- colour matrix per country (our colour vs official colour, matched runs) ---
w('## Colour of matched runs: ours (rows) against the official source (columns), by country\n')
mat = defaultdict(Counter)
for r in S:
    p = os.path.join(RES, f"runs-{r['domain']}.csv")
    if not os.path.exists(p):
        continue
    for x in csv.DictReader(open(p, encoding='utf-8')):
        if x['matched_by']:
            mat[r['country']][(x['our_colour'], x['official_colour'])] += 1
OC = ['green', 'blue', 'red', 'black', 'skiroute']
for c in sorted(mat, key=lambda c: -sum(mat[c].values())):
    w(f'**{c}**\n')
    w('| ours \\ official | ' + ' | '.join(OC) + ' |')
    w('|---|' + '---|' * len(OC))
    for a in COLS + ['unknown']:
        row = [mat[c][(a, b)] for b in OC]
        if sum(row):
            w(f'| {a} | ' + ' | '.join(str(v) for v in row) + ' |')
    w('')

# --- main table ---
w('## All domains, ranked (wrong, then check, OK, not checked; inside each by size of discrepancy)\n')
w('Columns: km = ours (OSM, as the site counts) / official; ×typ = (ours/official) ÷ the median ratio of all resorts; '
  'runs = official runs (pistes only) / ours matched; miss = official pistes not found in our data; extra = our named runs not on the official source; '
  'col = colour differs or official ski route counted as a piste, share of matched runs; SR km = our km on runs that are ski routes (official list, or OSM tag/name where no official source lists the run as a piste); '
  'ab km = abandoned/closed in OSM.\n')
w('| # | Domain | C | Flag | km ours / off. | ×typ | runs off. / matched | miss | extra | col | SR km | ab km | source (checked) | note |')
w('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for i, r in enumerate(S, 1):
    src = f"{r.get('runs_source') or '–'} ({r.get('checked') or 'missing'})"
    cn = r.get('compare_note') or ''
    note = ', '.join(x for x, k in (('OSM mostly unnamed', 'unnamed in OSM'), ('official: numbers only', 'numbers, not names'), ('few matched', 'runs matched'), ('official km: other area', 'different area')) if k in cn)
    if r.get('runs_source') == 'lumiplan-cache':
        note = (note + ', ' if note else '') + 'colours set from Lumiplan by our pipeline'
    w(f"| {i} | {r['name']} | {r['country']} | **{r['flag']}** | {f(r['our_km'])} / {f(r.get('off_km'))} | {f(r.get('km_vs_typical'), 2)} | "
      f"{f(r.get('off_runs'))} / {f(r.get('matched'))} | {pct(r.get('share_missing'))} | {pct(r.get('share_extra'))} | {pct(r.get('share_colour'))} | "
      f"{f(r.get('our_skiroute_km'))} | {f(r.get('our_abandoned_km'))} | {src} | {note} |")
w('')
# --- km by colour, where the resort publishes it: shares, so the overall length gap drops out ---
w('## Km by colour, the 23 resorts that publish it\n')
w('Shares of blue / red / black in each total (ski routes left out on both sides), then km. A share off by more than 15 points is in bold.\n')
w('| Domain | ours % B / R / K | official % B / R / K | ours km B / R / K | official km B / R / K (+ ski routes) |')
w('|---|---|---|---|---|')
for r in sorted([r for r in S if r.get('off_blue') and r.get('off_red')], key=lambda r: r['name']):
    o = [r['our_blue'], r['our_red'], r['our_black']]; q = [r['off_blue'] or 0, r['off_red'] or 0, r['off_black'] or 0]
    po = [100 * v / sum(o) for v in o]; pq = [100 * v / sum(q) for v in q]
    cell = lambda a, b: f'**{a:.0f}**' if abs(a - b) > 15 else f'{a:.0f}'
    w(f"| {r['name']} | {' / '.join(cell(a, b) for a, b in zip(po, pq))} | {' / '.join(f'{b:.0f}' for b in pq)} | "
      f"{' / '.join(f(v) for v in o)} | {' / '.join(f(v) for v in q)}{' (+' + f(r['off_skiroute_km']) + ')' if r.get('off_skiroute_km') else ''} |")
w('')

# --- worst resorts, run by run ---
w('## Worst resorts, run by run\n')
w('The 20 largest discrepancies among the resorts flagged wrong, weighted by size (score × our km). Full lists: `results/runs-<domain>.csv`.\n')
worst = sorted([r for r in S if r['flag'] == 'wrong'], key=lambda r: -(r.get('score') or 0) * r['our_km'])[:20]
for r in worst:
    rows = list(csv.DictReader(open(os.path.join(RES, f"runs-{r['domain']}.csv"), encoding='utf-8')))
    w(f"### {r['name']} ({r['country']}): {f(r['our_km'])} km ours, {f(r.get('off_km'))} km official\n")
    sr = [x for x in rows if x['status'] == 'official ski route, we count a piste' or (x['osm_tag_issue'] and x['status'] not in ('official, missing in our data', 'match', 'colour differs'))]
    if sr:
        w('- **Counted as pistes but ski routes / abandoned:** ' + '; '.join(
            f"{x['our_name'] or '(unnamed)'} ({x['our_colour']}, {x['our_len_m']} m, {x['osm_tag_issue'] or 'official ski route'})" for x in sorted(sr, key=lambda x: -int(x['our_len_m'] or 0))[:15]))
    cd = [x for x in rows if x['status'] == 'colour differs']
    if cd:
        w('- **Colour differs (ours → official):** ' + '; '.join(
            f"{x['our_name']} {x['our_colour']} → {x['official_colour']}{' (low conf.)' if x['official_conf'] == 'low' else ''}" for x in cd[:20]))
    ex = [x for x in rows if x['status'].startswith('not on official')]
    if ex:
        w('- **In our data, not on the official source:** ' + '; '.join(
            f"{x['our_name']} ({x['our_colour']}, {x['our_len_m']} m)" for x in sorted(ex, key=lambda x: -int(x['our_len_m'] or 0))[:15]))
    ms = [x for x in rows if x['status'] == 'official, missing in our data' and x['official_colour'] != 'skiroute']
    if ms:
        w('- **Official, missing in our data:** ' + '; '.join(
            f"{(x['official_ref'] + ' ') if x['official_ref'] else ''}{x['official_name'] or ''} ({x['official_colour']})".strip() for x in ms[:20]))
    w('')

open(os.path.join(AUD, 'REPORT-tables.md'), 'w', encoding='utf-8').write('\n'.join(out))
print('\n'.join(out[:40]))
