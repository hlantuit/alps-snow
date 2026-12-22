"""Compare our OSM runs (as the site counts them) with the official run data in audit/osm-pistes/official/.

Run from the repo root:  python audit/osm-pistes/compare.py <osm-tags.json>
<osm-tags.json>: tags of every OSM way in runs.json, {way_id: {tag: value}}, fetched from the OSM API (see README).
Writes audit/osm-pistes/results/summary.csv, runs-<domain>.csv and results.json.
"""
import csv, difflib, json, math, os, re, sys, unicodedata
from collections import Counter

ROOT = os.getcwd()
AUD = os.path.join(ROOT, 'audit', 'osm-pistes')
OUT = os.environ.get('OUTDIR', os.path.join(AUD, 'results'))
os.makedirs(OUT, exist_ok=True)
TAGS = json.load(open(sys.argv[1], encoding='utf-8'))
DOMAINS = json.load(open(os.path.join(AUD, 'domains.json'), encoding='utf-8'))
COLS = ['green', 'blue', 'red', 'black']

# --- thresholds (one per decision; see README) ---
# km ratio ours/official divided by the typical (median) ratio of all resorts
KM_LOW_OK, KM_HIGH_OK, KM_LOW_WRONG, KM_HIGH_WRONG = 0.8, 1.25, 0.65, 1.5
SHARE_OK, SHARE_WRONG = 0.10, 0.30    # share of official runs missing, or of our named runs not official
COLOUR_OK, COLOUR_WRONG = 0.05, 0.15  # colour mismatches / matched runs
NONPISTE_OK, NONPISTE_WRONG = 0.05, 0.15  # share of our km on ski routes or abandoned runs (OSM tags or names)
# official km cover a different area than our domain (read from official_km.scope): the km test can only say 'check'
SCOPE_DIFFERS = {'via-lattea', 'zermatt', 'gstaad', 'gastein', 'la-rosiere', 'la-thuile', 'val-di-fassa', 'adelboden-lenk',
                 'villars-diablerets', 'hochzillertal', 'saas-fee', 'hirmentaz', 'grand-massif'}
MIN_N = 8                             # no share is computed on fewer runs


def tag_class(t):
    if t.get('abandoned') == 'yes' or t.get('disused') == 'yes' or t.get('piste:abandoned') == 'yes' or t.get('access') == 'no':
        return 'abandoned'
    if t.get('piste:grooming') in ('backcountry', 'no'):
        return 'skiroute'
    if not t.get('piste:difficulty'):
        return 'no-difficulty'
    return ''


STOP = {'la', 'le', 'les', 'l', 'de', 'du', 'des', 'd', 'et', 'piste', 'pista', 'abfahrt', 'talabfahrt', 'der', 'die', 'das',
        'di', 'del', 'della', 'il', 'lo', 'run', 'n', 'nr', 'no', 'st', 'ste',
        'skiroute', 'skirouten', 'route', 'itineraire', 'itinerario', 'variante', 'variant'}


def norm(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r"[^a-z0-9]+", ' ', s)
    return ' '.join(w for w in s.split() if w not in STOP)


def official_runs(dom, off):
    if off.get('runs_source') == 'lumiplan-cache':
        p = os.path.join(ROOT, dom, 'pistes', 'data', 'sources', 'official.json')
        if os.path.exists(p):
            j = json.load(open(p, encoding='utf-8'))
            return [{'ref': None, 'name': t['name'], 'colour': t['colour'], 'length_m': None, 'conf': 'high', 'source': j.get('source')}
                    for t in j['trails'] if t.get('type') == 'DOWNHILL_SKIING'], j.get('fetched', '')[:10]
        return [], ''
    return [r for r in off.get('runs') or [] if r.get('colour') not in ('freeride',)], ''


PARTS = {'oben', 'unten', 'ober', 'unter', 'obere', 'untere', 'haut', 'bas', 'sup', 'inf', 'superieure', 'inferieure', 'alta', 'bassa',
         'nord', 'sud', 'ost', 'west', 'est', 'ouest', 'i', 'ii', 'iii', '1', '2', '3', 'a', 'b', 'c', 'teil', 'part', 'familie', 'family',
         'abfahrt', 'talabfahrt', 'piste', 'run', 'bis', 'liaison', 'retour', 'superiore', 'inferiore', 'haute', 'basse', 'upper', 'lower'}


def same_sector(r, o):
    a, b = (r.get('resort') or '').replace('-', ' '), norm(o.get('sector') or '')
    if not a or not b:
        return True
    return difflib.SequenceMatcher(None, a, b).ratio() >= 0.6 or a in b or b in a


def match(ours, offs):
    """Greedy one-to-one-ish matching: exact normalised name, then ref, then fuzzy name. An official run may match
    several of our runs (OSM splits one run by colour or in pieces), each of ours matches at most one official run."""
    lead = re.compile(r'^\s*([0-9]+[a-z]?)\b[\s.:-]*', re.I)
    by_name = {}
    for i, o in enumerate(offs):
        if o.get('name') and norm(o['name']):
            by_name.setdefault(norm(o['name']), []).append(i)
            bare = norm(lead.sub('', o['name']))  # "12 Wetterkreuz" -> "wetterkreuz"
            if bare and bare != norm(o['name']):
                by_name.setdefault(bare, []).append(i)
    by_ref = {}
    for i, o in enumerate(offs):
        ref = o.get('ref') or (lead.match(o.get('name') or '') or [None, None])[1]
        if ref:
            by_ref.setdefault(str(ref).strip().lower(), []).append(i)
    res = {}
    for k, r in enumerate(ours):
        n = norm(r['name'])
        cand = by_name.get(n) if n and not n.replace(' ', '').isdigit() else None  # a bare number is a ref, not a name
        if not cand and n and lead.match(r['name']) and norm(lead.sub('', r['name'])):
            cand = by_name.get(norm(lead.sub('', r['name'])))
        how = 'name'
        ref = r['ref'] or (lead.match(r['name'] or '') or [None, None])[1]
        if not cand and ref:
            # a run number is only unique inside a sector: same colour and, where both are known, same sector
            want = 'skiroute' if r['cls'].startswith('skiroute') else r['colour']
            cand = [i for i in by_ref.get(str(ref).strip().lower(), []) if offs[i]['colour'] == want and same_sector(r, offs[i])] or None
            how = 'ref'
        if not cand and len(n) >= 3 and not n.replace(' ', '').isdigit():
            best, bi = 0, None
            for key, idx in by_name.items():
                q = difflib.SequenceMatcher(None, n, key).ratio()
                short, long_ = sorted((n, key), key=len)
                rest = set(long_.split()) - set(short.split())
                if len(short) >= 4 and set(short.split()) <= set(long_.split()) and rest <= PARTS:
                    q = max(q, 0.9)  # "Mattun" ~ "Mattun oben", not "Wetterkreuz" ~ "Wetterkreuz Couloir"
                if q > best:
                    best, bi = q, idx
            if best >= 0.86:
                cand, how = bi, 'fuzzy'
        if cand:
            # prefer the candidate with the same colour
            c = next((i for i in cand if offs[i]['colour'] == r['colour']), cand[0])
            res[k] = (c, how)
    return res


summary, allres = [], {}
for D in DOMAINS:
    dom = D['id']
    rj = json.load(open(os.path.join(ROOT, dom, 'pistes', 'data', 'runs.json'), encoding='utf-8'))
    ours = []
    for r in rj['runs']:
        if r.get('liaison'):
            continue
        tg = [TAGS.get(str(i), {}) for i in r.get('osm') or [] if i]
        cls = next((c for c in (tag_class(t) for t in tg) if c), '')
        if not cls and re.search(r'ski ?route|itin[ée]raire|itinerario|freeride', r['name'] or '', re.I):
            cls = 'skiroute-by-name'
        ref = next((t.get('ref') for t in tg if t.get('ref')), None)
        ours.append({'name': r['name'], 'colour': r['colour'], 'len': r['len'], 'osm': r.get('osm') or [], 'cls': cls, 'ref': ref, 'id': r['id'], 'resort': r.get('resort')})
    km = lambda rs, c=None: round(sum(x['len'] for x in rs if c is None or x['colour'] == c) / 1000, 1)
    row = {'domain': dom, 'name': D['name'], 'country': D['country'], 'our_km': km(ours), **{f'our_{c}': km(ours, c) for c in COLS},
           'osm_tagged_skiroute_km': round(sum(x['len'] for x in ours if x['cls'].startswith('skiroute')) / 1000, 1),
           'our_abandoned_km': round(sum(x['len'] for x in ours if x['cls'] == 'abandoned') / 1000, 1),
           'our_unnamed_km': round(sum(x['len'] for x in ours if not x['name']) / 1000, 1),
           'our_runs': len(ours), 'our_named': sum(1 for x in ours if x['name'])}
    p = os.path.join(os.environ.get('OFFDIR', os.path.join(AUD, 'official')), dom + '.json')
    off = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None
    if not off:
        row.update(checked='missing', flag='not checked', why='no official file written')
        summary.append(row); continue
    offs, lumi_date = official_runs(dom, off)
    ok = dict(off.get('official_km') or {})
    for kk in ['total', 'skiroute'] + COLS:
        if not isinstance(ok.get(kk), (int, float)) or isinstance(ok.get(kk), bool):
            ok[kk] = None
    row.update(checked=off.get('checked'), runs_source=off.get('runs_source'), why=off.get('why_not_full', ''),
               off_km=ok.get('total'), **{f'off_{c}': ok.get(c) for c in COLS}, off_skiroute_km=ok.get('skiroute'), off_km_scope=ok.get('scope'),
               off_count_total=(sum(v for k, v in (off.get('official_counts') or {}).items() if k in COLS and isinstance(v, (int, float))) or None),
               off_runs=len(offs), off_skiroutes=sum(1 for o in offs if o['colour'] == 'skiroute'))
    m = match(ours, offs)
    rows = []
    hit = Counter()
    colour_bad = 0
    for k, r in enumerate(ours):
        if k in m:
            i, how = m[k]; o = offs[i]; hit[i] += 1
            st = 'match'
            if o['colour'] == 'skiroute' and r['colour'] in COLS:
                st = 'official ski route, we count a piste'
            elif o['colour'] in COLS and r['colour'] != o['colour']:
                st = 'colour differs'
            if st != 'match':
                colour_bad += 1
            rows.append([r['name'], r['colour'], r['len'], r['cls'], o.get('name') or '', o.get('ref') or '', o['colour'], o.get('length_m') or '', how, o.get('conf', ''), st, ' '.join(map(str, r['osm']))])
        else:
            st = 'unnamed in OSM' if not r['name'] else 'not on official source'
            if r['cls']:
                st += f' ({r["cls"]} in OSM)'
            rows.append([r['name'], r['colour'], r['len'], r['cls'], '', '', '', '', '', '', st, ' '.join(map(str, r['osm']))])
    # an official run split in parts ("Mataru supérieure / inférieure") is covered by one OSM run of the base name
    base = lambda t: ' '.join(w for w in norm(t).split() if w not in PARTS)
    ours_bases = {base(r['name']) for r in ours if r['name'] and base(r['name'])}
    for i, o in enumerate(offs):
        if not hit[i] and o.get('name') and base(o['name']) and base(o['name']) in ours_bases:
            hit[i] = 1
            rows.append(['', '', '', '', o.get('name'), o.get('ref') or '', o['colour'], o.get('length_m') or '', 'base name', o.get('conf', ''), 'official part, covered by one OSM run', ''])
    for i, o in enumerate(offs):
        if not hit[i]:
            rows.append(['', '', '', '', o.get('name') or '', o.get('ref') or '', o['colour'], o.get('length_m') or '', '', o.get('conf', ''), 'official, missing in our data', ''])
    with open(os.path.join(OUT, f'runs-{dom}.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['our_name', 'our_colour', 'our_len_m', 'osm_tag_issue', 'official_name', 'official_ref', 'official_colour', 'official_len_m', 'matched_by', 'official_conf', 'status', 'osm_ways'])
        w.writerows(rows)
    # not a piste: ski-route / abandoned in OSM and not matched to an official piste, or matched to an official ski route
    def official_piste(k):
        return k in m and offs[m[k][0]]['colour'] != 'skiroute'
    np_sr = [k for k, x in enumerate(ours) if (x['cls'].startswith('skiroute') and not official_piste(k)) or (k in m and offs[m[k][0]]['colour'] == 'skiroute')]
    np_ab = [k for k, x in enumerate(ours) if x['cls'] == 'abandoned' and not official_piste(k) and k not in np_sr]
    row['our_skiroute_km'] = round(sum(ours[k]['len'] for k in np_sr) / 1000, 1)
    row['our_abandoned_km'] = round(sum(ours[k]['len'] for k in np_ab) / 1000, 1)
    row['ungroomed_official_piste_km'] = round(sum(x['len'] for k, x in enumerate(ours) if x['cls'].startswith('skiroute') and official_piste(k)) / 1000, 1)
    matched = len(m)
    named = row['our_named']
    # official ski routes are not runs we should count: they are left out of the 'missing' share
    pist = [i for i in range(len(offs)) if offs[i]['colour'] != 'skiroute']
    n_off = len(pist)
    miss = sum(1 for i in pist if not hit[i])
    extra = sum(1 for x in rows if x[10].startswith('not on official'))
    sr = [x for x in rows if x[10] == 'official ski route, we count a piste']
    colour_true = sum(1 for x in rows if x[10] == 'colour differs')
    # per-run lengths: our pieces matched to one official run, against its published length
    agg = Counter()
    for k, (i, how) in m.items():
        agg[i] += ours[k]['len']
    ratios = sorted(agg[i] / float(offs[i]['length_m']) for i in agg
                    if isinstance(offs[i].get('length_m'), (int, float)) and offs[i]['length_m'] >= 200)
    row.update(matched=matched, colour_mismatch=colour_true, skiroute_counted_as_piste=len(sr),
               skiroute_counted_km=round(sum(int(x[2]) for x in sr) / 1000, 1),
               official_missing_in_ours=miss, ours_not_official=extra,
               share_missing=round(miss / n_off, 3) if n_off >= MIN_N else None,
               share_extra=round(extra / named, 3) if named >= MIN_N and n_off >= MIN_N else None,
               share_colour=round((colour_true + len(sr)) / matched, 3) if matched >= MIN_N else None,
               km_ratio=round(row['our_km'] / ok['total'], 3) if ok.get('total') else None,
               run_len_ratio=round(ratios[len(ratios) // 2], 2) if len(ratios) >= 5 else None, run_len_n=len(ratios),
               lumiplan_cache_date=lumi_date, _checked=off.get('checked'), _n_off=n_off)
    unnamed_share = row['our_unnamed_km'] / row['our_km'] if row['our_km'] else 0
    off_named = sum(1 for i in pist if offs[i].get('name')) / n_off if n_off else 1
    notes = []
    if unnamed_share > 0.5:
        notes.append(f'{round(100 * unnamed_share)} % of our km is unnamed in OSM: names cannot be checked')
        row['share_missing'] = row['share_extra'] = None
    if off_named < 0.5:
        notes.append('official list gives numbers, not names: names checked only through OSM ref tags')
        row['share_extra'] = row['share_missing'] = None
    if n_off and matched < MIN_N:
        notes.append(f'only {matched} runs matched')
    row['compare_note'] = '; '.join(notes)
    summary.append(row)

# km: our OSM length is shorter than advertised almost everywhere (plan length along the run axis, each piece once,
# against the resorts' own counting). A resort is flagged on km only when its ratio is far from the typical one.
rs = sorted(r['km_ratio'] for r in summary if r.get('km_ratio'))
R = rs[len(rs) // 2] if rs else 1
for r in summary:
    if 'flag' in r:
        continue
    parts = []
    if r.get('km_ratio'):
        q = r['km_ratio'] / R
        r['km_vs_typical'] = round(q, 2)
        k = 'wrong' if q < KM_LOW_WRONG or q > KM_HIGH_WRONG else 'check' if q < KM_LOW_OK or q > KM_HIGH_OK else 'ok'
        if r['domain'] in SCOPE_DIFFERS:
            k = 'check'
            r['compare_note'] = ((r.get('compare_note') or '') + '; ' if r.get('compare_note') else '') + 'official km cover a different area'
        parts.append(k)
    for v, a, b in ((r['share_missing'], SHARE_OK, SHARE_WRONG), (r['share_extra'], SHARE_OK, SHARE_WRONG), (r['share_colour'], COLOUR_OK, COLOUR_WRONG)):
        if v is not None:
            parts.append('wrong' if v > b else 'check' if v > a else 'ok')
    nonpiste = ((r.get('our_skiroute_km') or 0) + (r.get('our_abandoned_km') or 0)) / r['our_km'] if r['our_km'] else 0
    r['share_not_piste_km'] = round(nonpiste, 3)
    parts.append('wrong' if nonpiste > NONPISTE_WRONG else 'check' if nonpiste > NONPISTE_OK else 'ok')
    if r.get('compare_note') and 'cannot be checked' in r['compare_note'] or 'numbers, not names' in (r.get('compare_note') or ''):
        parts.append('check')
    if len(parts) == 1 or r['_checked'] == 'none':
        r['flag'] = 'not checked'
    elif 'wrong' in parts:
        r['flag'] = 'wrong'
    elif 'check' in parts or r['_checked'] == 'partial' or r['_n_off'] == 0 or not r.get('km_ratio'):
        r['flag'] = 'check'
    else:
        r['flag'] = 'OK'
    km_dev = abs(math.log(r['km_vs_typical'])) if r.get('km_vs_typical') and r['domain'] not in SCOPE_DIFFERS else 0
    r['score'] = round(max([km_dev, r['share_missing'] or 0, r['share_extra'] or 0, 2 * (r['share_colour'] or 0)]), 3)
    del r['_checked'], r['_n_off']
print('typical km ratio ours/official', R, 'from', len(rs), 'resorts')

order = {'wrong': 0, 'check': 1, 'OK': 2, 'not checked': 3}
summary.sort(key=lambda r: (order[r['flag']], -(r.get('score') or 0)))
keys = []
for r in summary:
    for k in r:
        if k not in keys:
            keys.append(k)
with open(os.path.join(OUT, 'summary.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=keys); w.writeheader(); w.writerows(summary)
json.dump(summary, open(os.path.join(OUT, 'results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(Counter(r['flag'] for r in summary))
