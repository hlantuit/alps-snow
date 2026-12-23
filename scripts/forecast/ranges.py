"""Ranges of the snowfall forecast (assets/js/snow-range.js), learned from its own past errors.
python scripts/forecast/ranges.py <rows.json> [out.json]
rows: [{id, L (lead, days), day, w (1 = winter 2024-25, 2 = later), o (cm measured by hand), f (cm forecast by the page's
blend), z, m: [cm of each model]}]. For a forecast of f cm the range holds the measured snow 8 times in 10: the 10 % and
90 % quantiles of what was measured when about f cm were forecast (Gaussian kernel in log(1 + f)). Kind '2d' = two days
added up. Printed: how often the range held on the winter it was NOT learned from."""
import json, sys, datetime
import numpy as np
R = json.load(open(sys.argv[1]))
KN = [0, .5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 45]
def wq(o, w, p):
    k = np.argsort(o); o, w = o[k], w[k]; c = np.cumsum(w) - w / 2; return np.interp(p, c / w.sum(), o)
def fit(f, o, ps=(.1, .9)):
    o = o + np.random.default_rng(0).uniform(-.5, .5, len(o)) * (o > 0)  # readings are whole cm
    lf = np.log1p(f); out = []
    for k in KN:
        w = np.exp(-.5 * ((lf - np.log1p(k)) / .18) ** 2) + 1e-12
        out.append([wq(o, w, p) for p in ps])
    return np.maximum.accumulate(np.maximum(0, np.array(out)), axis=0)
def at(T, f): # above the last knot: in proportion
    s = np.maximum(1, f / KN[-1])[:, None]
    return np.stack([np.interp(np.minimum(f, KN[-1]), KN, T[:, j]) for j in range(2)], 1) * s
S = {}
for L in (1, 3, 5): S[str(L)] = [r for r in R if r['L'] == L]
by = {(r['id'], r['day']): r for r in S['1']}
nxt = lambda d: (datetime.date(int(d[:4]), int(d[4:6]), int(d[6:])) + datetime.timedelta(1)).strftime('%Y%m%d')
S['2d'] = [{**r, 'o': r['o'] + q['o'], 'f': r['f'] + q['f'], 'm': None} for r in S['1'] if (q := by.get((r['id'], nxt(r['day']))))]
pin = lambda o, q, p: np.maximum(p * (o - q), (p - 1) * (o - q))
if __name__ == '__main__':
    out = {}
    for k, rows in S.items():
        f, o, w, z = (np.array([r[c] for r in rows], float) for c in ('f', 'o', 'w', 'z'))
        if k == '5':  # hardly any archive before 2025: the later winter cut in two instead, 1 = to 31 January, 2 = after
            print('  (day 5: halves of the later winter, not two winters)'); w = np.array([1 if r['day'] < '20260201' else 2 for r in rows])
        print(f'\n{k}: held the measured snow (range as shown, whole cm), by forecast amount')
        for tr, te in ((1, 2), (2, 1)):
            if (w == tr).sum() < 3000 or (w == te).sum() < 3000: print('  too few rows to learn from winter', tr, 'or test on', te); continue
            q = np.round(at(fit(f[w == tr], o[w == tr]), f[w == te])); a, b, ot, zt = q[:, 0], q[:, 1], o[w == te], z[w == te]; ft = f[w == te]
            ok = (ot >= a) & (ot <= b); s = f'  learned on {tr}, tested on {te}:'
            for lo, hi in ((1, 3), (3, 7), (7, 15), (15, 30), (30, 999)):
                j = (ft >= lo) & (ft < hi); s += f' {lo}-{hi} cm {ok[j].mean():.2f} (below {(ot[j] < a[j]).mean():.2f}, above {(ot[j] > b[j]).mean():.2f}, n {j.sum()});'
            j = ft >= 3; print(s); print(f'    3 cm or more: {ok[j].mean():.3f}; under 1200 m {ok[j & (zt < 1200)].mean():.2f}, 1200-2000 {ok[j & (zt >= 1200) & (zt < 2000)].mean():.2f}, 2000+ {ok[j & (zt >= 2000)].mean():.2f}; when under 0.5 cm forecast, 3 cm or more fell {(ot[ft < .5] >= 3).mean():.3f}')
        T = fit(f, o); out[k] = [[round(float(v), 1) for v in x] for x in T]
        print('  table', dict(zip(KN, out[k])))
    if len(sys.argv) > 2: json.dump({'f': KN, 'q': out}, open(sys.argv[2], 'w'))
