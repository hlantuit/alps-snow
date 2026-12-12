# School holidays of winter 2026-27 in the countries that ski in the Alps, per region, as the share of each ski week
# (Saturday to Friday) whose school days (Mon-Fri) are off. Writes assets/data/holidays.json for the crowd post
# (/analyses/vacances/, scripts/holidays.mjs), with the origin of each region's winter guests.
#   python -P scripts/holidays/build.py [cache dir, default .work/holidays]
# Sources: OpenHolidays API (openholidaysapi.org, ODbL) for FR, DE, AT, BE, LU, CZ, SK, PL and NL; official calendars
# collected by hand in scripts/holidays/manual.json for what OpenHolidays lacks or gets wrong (CH, IT, NL, GB, DK, PL
# Christmas and Easter); population and a point per region from Wikidata (CC0), cached in the cache dir.
import json, os, sys, datetime as dt, urllib.request, urllib.parse

CACHE = sys.argv[1] if len(sys.argv) > 1 else '.work/holidays'
OUT = 'assets/data/holidays.json'
MANUAL = json.load(open('scripts/holidays/manual.json', encoding='utf8'))
FIRST, NWEEKS = dt.date(2026, 12, 19), 17           # Saturday 19 Dec 2026 ... week of Saturday 10 Apr 2027
WEEKS = [FIRST + dt.timedelta(days=7 * i) for i in range(NWEEKS)]
UA = {'User-Agent': 'alps-snow-holidays/0.1 (open-data blog)'}

def get(url, name):
    f = os.path.join(CACHE, name)
    if not os.path.exists(f):
        os.makedirs(CACHE, exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(f, 'wb') as o: o.write(r.read())
    return json.load(open(f, encoding='utf8'))

def ohol(c):
    return get(f'https://openholidaysapi.org/SchoolHolidays?countryIsoCode={c}&validFrom=2026-12-01&validTo=2027-05-15&languageIsoCode=EN', f'sh_{c}.json')

LANG = {'DE': 'DE', 'AT': 'DE', 'PL': 'PL', 'CZ': 'CS', 'SK': 'SK', 'FR': 'FR'}  # region names in the country's language
def subs(c):
    def flat(x):
        for a in x:
            yield a; yield from flat(a.get('children') or [])
    return list(flat(get(f'https://openholidaysapi.org/Subdivisions?countryIsoCode={c}&languageIsoCode={LANG.get(c, "EN")}', f'sub_{c}_{LANG.get(c, "EN")}.json')))

D = lambda s: dt.date.fromisoformat(s[:10])

def frac(spans):
    """share of the 5 school days of each week that fall in one of the spans [(start, end)] (inclusive)"""
    out = []
    for w in WEEKS:
        days = [w + dt.timedelta(days=k) for k in range(2, 7)]  # Mon .. Fri after the Saturday
        out.append(sum(any(a <= d <= b for a, b in spans) for d in days) / 5)
    return out

regions = []  # {id, country, name, pop, lat, lon, spans}
def add(rid, country, name, iso, spans, share=1.0):
    regions.append({'id': rid, 'country': country, 'name': name, 'iso': iso, 'share': share, 'spans': spans})

def manual_spans(c, k):
    return [(D(h['start']), D(h['end'])) for h in MANUAL.get(c, {}).get(k, [])]

FR_ZONE = {'AR': 'ZA', 'BF': 'ZA', 'NA': 'ZA', 'BT': 'ZB', 'CV': 'ZB', 'GE': 'ZB', 'HF': 'ZB', 'NO': 'ZB', 'PL': 'ZB', 'PC': 'ZB', 'IF': 'ZC', 'OC': 'ZC'}
# France: metropolitan regions (each region lies in one holiday zone); Corsica (own calendar) and overseas left out
for a in subs('FR'):
    if '-' in a['shortName'] or not a['isoCode'] or a['shortName'] in ('CO',) or not a['isoCode'][3:].isalpha() or a['isoCode'] in ('FR-BL', 'FR-MF', 'FR-PM'): continue
    # an entry counts for a region if it lists the region or its zone (OpenHolidays' zone C winter entry omits Occitanie)
    z = FR_ZONE[a['shortName']]
    sp = [(D(h['startDate']), D(h['endDate'])) for h in ohol('FR') if any(s['shortName'] in (a['shortName'], z) for s in h.get('subdivisions', []))]
    add('FR-' + a['shortName'], 'FR', a['name'][0]['text'], a['isoCode'], sp)

# Germany, Austria, Slovakia, Poland: one level of states / regions; nationwide entries apply to all.
# Mecklenburg-Vorpommern lists general (ABS) and vocational (BBS) schools apart: general schools kept.
for c in ('DE', 'AT', 'SK', 'PL'):
    for a in subs(c):
        if '-' in a['shortName']: continue
        sp = [(D(h['startDate']), D(h['endDate'])) for h in ohol(c)
              if (h.get('nationwide') or any(s['shortName'] == a['shortName'] for s in h.get('subdivisions', [])))
              and not any(g['shortName'].endswith('BBS') for g in (h.get('groups') or []))]
        sp += manual_spans(c, a['shortName']) + manual_spans(c, 'all')
        add(f'{c}-' + a['shortName'], c, a['name'][0]['text'], a['isoCode'], sp)

# Czechia: districts (spring holidays rotate by district) and Prague
for a in subs('CZ'):
    if a['shortName'].count('-') != 1 and a['shortName'] != 'PR': continue
    sp = [(D(h['startDate']), D(h['endDate'])) for h in ohol('CZ') if h.get('nationwide') or any(s['shortName'] == a['shortName'] for s in h.get('subdivisions', []))]
    add('CZ-' + a['shortName'], 'CZ', a['name'][0]['text'], a['isoCode'] if a['shortName'] != 'PR' else 'CZ-10', sp)

# Belgium: Flemish and French communities; Brussels counted 80 % French-speaking schools, 20 % Dutch-speaking
be = lambda g: [(D(h['startDate']), D(h['endDate'])) for h in ohol('BE') if any(x['shortName'] == g for x in (h.get('groups') or []))]
add('BE-VLG', 'BE', 'Vlaanderen', 'BE-VLG', be('NL'))
add('BE-WAL', 'BE', 'Wallonie', 'BE-WAL', be('FR'))
add('BE-BRU-FR', 'BE', 'Bruxelles (FR)', 'BE-BRU', be('FR'), 0.8)
add('BE-BRU-NL', 'BE', 'Brussel (NL)', 'BE-BRU', be('NL'), 0.2)
add('LU', 'LU', 'Luxembourg', 'LU-L', [(D(h['startDate']), D(h['endDate'])) for h in ohol('LU')])

# Netherlands: three holiday regions, official dates (manual.json, rijksoverheid); population from municipalities
NL = json.load(open(os.path.join(CACHE, 'nl_regions.json')))
for k, name in (('noord', 'Noord'), ('midden', 'Midden'), ('zuid', 'Zuid')):
    add('NL-' + k, 'NL', name, None, manual_spans('NL', k))
    regions[-1].update(pop=NL[k], lat=MANUAL['NL_POINTS'][k][1], lon=MANUAL['NL_POINTS'][k][0])

# Switzerland, Italy, UK, Denmark: official dates in manual.json, keyed by ISO 3166-2 code (or country for DK)
NAMES = {'IT-65': 'Abruzzo', 'IT-77': 'Basilicata', 'IT-78': 'Calabria', 'IT-72': 'Campania', 'IT-45': 'Emilia-Romagna', 'IT-36': 'Friuli-Venezia Giulia',
         'IT-62': 'Lazio', 'IT-42': 'Liguria', 'IT-25': 'Lombardia', 'IT-57': 'Marche', 'IT-67': 'Molise', 'IT-21': 'Piemonte', 'IT-75': 'Puglia',
         'IT-88': 'Sardegna', 'IT-82': 'Sicilia', 'IT-52': 'Toscana', 'IT-55': 'Umbria', 'IT-23': "Valle d'Aosta", 'IT-34': 'Veneto',
         'IT-BZ': 'Alto Adige / Südtirol', 'IT-TN': 'Trentino', 'GB-ENG': 'England', 'GB-SCT': 'Scotland', 'GB-WLS': 'Wales', 'DK': 'Danmark',
         'CH-VS@romand': 'Valais romand', 'CH-VS@oberwallis': 'Oberwallis',
         'CH-ZH': 'Zürich', 'CH-BE': 'Bern', 'CH-LU': 'Luzern', 'CH-UR': 'Uri', 'CH-SZ': 'Schwyz', 'CH-OW': 'Obwalden', 'CH-NW': 'Nidwalden', 'CH-GL': 'Glarus',
         'CH-ZG': 'Zug', 'CH-FR': 'Fribourg', 'CH-SO': 'Solothurn', 'CH-BS': 'Basel-Stadt', 'CH-BL': 'Basel-Landschaft', 'CH-SH': 'Schaffhausen',
         'CH-AR': 'Appenzell Ausserrhoden', 'CH-AI': 'Appenzell Innerrhoden', 'CH-SG': 'St. Gallen', 'CH-GR': 'Graubünden', 'CH-AG': 'Aargau',
         'CH-TG': 'Thurgau', 'CH-TI': 'Ticino', 'CH-VD': 'Vaud', 'CH-NE': 'Neuchâtel', 'CH-GE': 'Genève', 'CH-JU': 'Jura'}
for c in ('CH', 'IT', 'GB', 'DK'):
    for k, v in MANUAL.get(c, {}).items():
        rid = c if k == c else f'{c}-{k}'; iso = rid.split('@')[0]   # 'VS@romand': part of a canton, its share in SHARES
        add(rid, c, NAMES.get(rid, k), iso if c != 'DK' else None, manual_spans(c, k), MANUAL['SHARES'].get(rid, 1.0))
        if c == 'DK': regions[-1].update(pop=MANUAL['DK_POP'], lat=56.0, lon=10.0)

# population and point from Wikidata (P300 ISO 3166-2 code, latest P1082, P625)
need = sorted({r['iso'] for r in regions if r['iso'] and 'pop' not in r})
cf = os.path.join(CACHE, 'wikidata.json'); WD = json.load(open(cf)) if os.path.exists(cf) else {}
todo = [c for c in need if c not in WD]
if todo:
    q = 'SELECT ?iso ?pop ?coord ?date WHERE { VALUES ?iso { %s } ?it wdt:P300 ?iso. OPTIONAL { ?it p:P1082 ?ps. ?ps ps:P1082 ?pop. OPTIONAL { ?ps pq:P585 ?date } } OPTIONAL { ?it wdt:P625 ?coord } }' % ' '.join(f'"{c}"' for c in todo)
    rows = json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json&query=' + urllib.parse.quote(q), headers=UA), timeout=120))['results']['bindings']
    for r in rows:
        c = r['iso']['value']; o = WD.setdefault(c, {'pop': None, 'date': '', 'coord': None}); d = r.get('date', {}).get('value', '')
        if 'pop' in r and d >= o['date']: o['pop'], o['date'] = float(r['pop']['value']), d
        if 'coord' in r and not o['coord']: o['coord'] = r['coord']['value']
    json.dump(WD, open(cf, 'w'), indent=1)
for r in regions:
    if 'pop' in r: continue
    w = WD.get(r['iso']) or {}
    if not w.get('pop') or not w.get('coord'): raise SystemExit(f'no population or point for {r["iso"]}')
    lon, lat = map(float, w['coord'][6:-1].split()); r.update(pop=w['pop'], lat=lat, lon=lon)

# who stays where: winter nights by country of origin per tourism region (official statistics, scripts/holidays/origins.json)
# and the region of each ski area (scripts/holidays/area-region.json)
ORI = json.load(open('scripts/holidays/origins.json', encoding='utf8')); ORI.pop('notes', None)
origins = {k: {'name': v['name'], 'period': v['period'], 'scope': v['scope'], 'source': v['source'], 'shares': v['shares'], 'sub': v.get('sub_shares') or {}} for k, v in ORI.items()}
out = {'weeks': [w.isoformat() for w in WEEKS], 'built': dt.date.today().isoformat(), 'regions': [], 'origins': origins,
       'areas': json.load(open('scripts/holidays/area-region.json'))['areas']}
nohol = []
for r in regions:
    f = frac(r['spans'])
    if not r['spans']: nohol.append(r['id'])
    out['regions'].append({'id': r['id'], 'iso': r['iso'], 'country': r['country'], 'name': r['name'], 'pop': round(r['pop'] * r['share']),
                           'lat': round(r['lat'], 3), 'lon': round(r['lon'], 3), 'off': [round(x, 2) for x in f]})
if nohol: raise SystemExit(f'regions without any holiday: {nohol}')
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
tot = {}
for r in out['regions']: tot[r['country']] = tot.get(r['country'], 0) + r['pop']
print(OUT, len(out['regions']), 'regions', {k: round(v / 1e6, 1) for k, v in tot.items()})
