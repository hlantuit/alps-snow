"""How much more or less snow falls at a place than the forecast says there: assets/js/snow-local.js, one factor per village.
python scripts/forecast/local.py <rows.json> [villages.json] ; rows of backtest.mjs: [{id, lat, lon, L (days ahead), day, o (cm measured by hand), us (cm forecast)}].
Factor of a station = measured / forecast there, against the same for all stations: the total over the Alps stays as it is (gauges miss snow, so
no general cut). Carried to other places by kriging: likeness .6 between stations under 6 km apart, .3 at 6 to 12 km, none beyond 35 km, whatever the
height difference. Used to three days ahead only. Without [villages.json] only the test is made: each station from the others, learned in the other winter."""
import json, sys
import numpy as np, pandas as pd
RANGE, NUG, VAR, PRIOR = 20., .5, .05, 60.   # km; share of a factor that is the station's own; variance of log factor; cm added to both sums
P = {}  # station: (lat, lon)
km = lambda a, b: np.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 77)
def factors(t):  # log factor of each station, days 1 and 3 ahead together; their number of cm decides how sure it is
    t = t[t.L < 5]; g = t.groupby('L').apply(lambda x: x.o.sum() / x.us.sum()); u = t.us * t.L.map(g); a = pd.DataFrame(dict(id=t.id, o=t.o, u=u)).groupby('id').sum()
    n = t.groupby('id').L.nunique(); a = a.div(n, axis=0); a = a[a.u > 60]; return np.log((a.o + PRIOR) / (a.u + PRIOR))
def carry(k, places, skip=()):  # log factor at each place {name: (lat, lon)}; a station named like the place is not used when in skip
    I = list(k.index); C = lambda a, b: (1 - NUG) * VAR * np.exp(-km(a, b) / RANGE); M = np.array([[C(P[i], P[j]) for j in I] for i in I]) + np.eye(len(I)) * NUG * VAR; out = {}
    for n, p in places.items():
        q = [m for m, j in enumerate(I) if not (n in skip and j == n)]; out[n] = float(np.array([C(p, P[I[m]]) for m in q]) @ np.linalg.solve(M[np.ix_(q, q)], k.values[q]))
    return out
def ets(o, f, T):
    h = ((f >= T) & (o >= T)).sum(); m = ((f < T) & (o >= T)).sum(); a = ((f >= T) & (o < T)).sum(); e = (h + m) * (h + a) / len(o); return (h - e) / (h + m + a - e)
if __name__ == '__main__':
    R = pd.DataFrame(json.load(open(sys.argv[1]))); P.update({r.id: (r.lat, r.lon) for r in R.drop_duplicates('id').itertuples()}); R = R[['id', 'L', 'day', 'o', 'us', 'z']].copy(); R['day'] = R.day.astype(str); R['w'] = np.where(R.day < '20250801', 1, 2); R['f'] = R.us
    for w in (1, 2):
        c = carry(factors(R[R.w != w]), {i: P[i] for i in R.id.unique()}, skip=set(P)); m = R.w == w; R.loc[m, 'f'] = R.us[m] * np.exp(R.id[m].map(c))
    R['wk'] = pd.to_datetime(R.day).dt.strftime('%G%V'); rng = np.random.default_rng(0)
    for L in (1, 3, 5):
        x = R[R.L == L]; s = (x.o >= 1).sum(); print(f'{L} day(s) ahead, {x.id.nunique()} stations, each from the others and the other winter')
        for c in ('us', 'f'): print(f'  {dict(us="before", f="local ")[c]} error {(x[c] - x.o).abs().sum() / s:.2f} total {x[c].sum() / x.o.sum():.2f}', ' '.join(f'{T} cm {ets(x.o, x[c], T):.3f}' for T in (5, 10, 20, 30)))
        q = pd.DataFrame(dict(k=x.wk, d=(x.f - x.o).abs() - (x.us - x.o).abs(), n=x.o >= 1)).groupby('k').sum().values; b = [q[j, 0].sum() / q[j, 1].sum() for j in rng.integers(0, len(q), (2000, len(q)))]
        e = x.groupby('id').apply(lambda g: (g.f - g.o).abs().sum() - (g.us - g.o).abs().sum()); print(f'  change {q[:, 0].sum() / q[:, 1].sum():.2f}, 95 % of weeks drawn again', np.percentile(b, [2.5, 97.5]).round(2), 'by winter', {int(w): round(float(((g.f - g.o).abs() - (g.us - g.o).abs()).sum() / (g.o >= 1).sum()), 2) for w, g in x.groupby('w')}, f'better at {int((e < 0).sum())}, worse at {int((e > 0).sum())}')
    R.loc[R.L == 5, 'f'] = R.us  # not used so far ahead: no better there
    json.dump([dict(id=r.id, L=int(r.L), day=r.day, w=int(r.w), o=float(r.o), f=round(float(r.f), 2), us=float(r.us), z=float(r.z), m=None) for r in R.itertuples()], open(sys.argv[1].replace('.json', '-local.json'), 'w'))
    if len(sys.argv) > 2:
        V = json.load(open(sys.argv[2])); c = carry(factors(R), {k: tuple(v) for k, v in V.items()}); F = {k: round(float(np.exp(v)), 2) for k, v in c.items()}
        F = {k: v for k, v in sorted(F.items()) if abs(v - 1) >= .02}; v = np.array(list(F.values())); print(len(F), 'of', len(V), 'villages have a factor, from', v.min(), 'to', v.max())
        open('assets/js/snow-local.js', 'w', encoding='utf8', newline='\n').write('// Made by scripts/forecast/local.py: fresh snow measured against forecast around each village, learned from hand-measured stations nearby\n// (29 Dec 2026, 148 stations, three winters). A village that is not here has 1.\nexport const SNOW_LOCAL = ' + json.dumps(F, separators=(',', ':')) + ';\n')
