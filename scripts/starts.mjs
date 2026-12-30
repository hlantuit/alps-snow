// The runs that start highest and finish lowest, for /analyses/departs-les-plus-hauts/. Alps: records() (runs.json of every area);
// world: assets/data/highest-runs.json (scripts/passes-world/highest.py: runs that start at the top of a lift).
import { heightFig } from './figures.mjs';
const SKIP = /sommer|summer|training|skiweg/i; // summer and race-training runs, link roads
const EN = { 'レッスン': 'Lesson', 'ファミリーコース': 'Family course' }; // Japanese names in the low chart, in English
const m1 = a => { const o = new Map(); for (const r of a) if (!o.has(r.aid)) o.set(r.aid, r); return [...o.values()]; }; // one run per area
export function starts(R, readJson) {
  const W = readJson('assets/data/highest-runs.json')?.areas; if (!W || !R.high.length) return null;
  const ok = r => r.len >= 300 && !SKIP.test(r.name);
  // Zermatt and Cervinia share the glacier: one row, the Gobba di Rollin run of both maps
  const high = m1(R.high.filter(r => ok(r) && r.aid !== 'zermatt')).map(r => r.aid === 'cervinia' ? { ...r, area: 'Zermatt – Cervinia', cc: 'CH' } : r);
  const low = m1(R.low.filter(ok)), ws = Object.entries(W).map(([id, a]) => ({ id, ...a }));
  const top = a => a.served[0] && { ...a.served[0], area: a.name, cc: a.country, aid: a.id };
  const wHigh = ws.map(top).filter(Boolean).sort((p, q) => q.top - p.top);
  const wLow = ws.filter(a => a.low[0]).map(a => ({ ...a.low[0], name: EN[a.low[0].name] || a.low[0].name, area: a.name, cc: a.country, aid: a.id, peak: a.any[0].top })).sort((p, q) => p.bottom - q.bottom);
  const over3000 = R.high.filter(r => ok(r) && r.zmax >= 3000);
  return { R, W, high, low, wHigh, wLow, nWorld: ws.filter(a => a.nRuns).length, over3000, peaks: [...wLow].sort((p, q) => p.peak - q.peak), lowTop: [...R.areas].sort((a, b) => a.top - b.top)[0],
    lowStart: R.low.filter(r => ok(r) && r.len >= 1000).sort((a, b) => a.zmax - b.zmax)[0], zermatt: R.high.find(r => r.aid === 'zermatt') };
}
// share of the sea-level air pressure at a height, standard atmosphere
const air = z => (1 - 2.25577e-5 * z) ** 5.25588 * 100;
export function startFacts(S, n) {
  const m = v => `${n(v)} m`, f = {}, H = {}, row = (k, r) => { f[`${k}-name`] = r.name || '–'; f[`${k}-area`] = r.area; f[`${k}-top`] = m(r.zmax ?? r.top); f[`${k}-low`] = m(r.zmin ?? r.bottom); f[`${k}-km`] = `${n(r.len / 1000, 1)} km`;
    if (r.id) { H[`${k}-name`] = `${r.aid}/pistes/${r.id}/`; H[`${k}-area`] = `${r.aid}/pistes/`; } };
  S.high.slice(0, 8).forEach((r, i) => row(`s-h${i + 1}`, r)); S.low.slice(0, 4).forEach((r, i) => row(`s-l${i + 1}`, r)); row('s-ls', S.lowStart); row('s-z', S.zermatt);
  const w = id => S.wHigh.find(r => r.aid === id), wl = id => S.wLow.find(r => r.aid === id), h = id => S.high.find(r => r.aid === id);
  for (const id of ['gulmarg', 'breckenridge', 'loveland', 'tochal', 'telluride']) if (w(id)) row(`s-${id}`, w(id));
  for (const id of ['saas-fee', 'les-2-alpes', 'espace-killy']) row(`s-${id}`, h(id));
  S.wLow.slice(0, 3).forEach((r, i) => row(`s-wl${i + 1}`, r));
  const lift = S.R.liftTop[0], levi = wl('levi'), t = S.high[0].zmax, b = S.low[0].zmin;
  Object.assign(f, { 's-runs': n(S.R.nRuns), 's-areas': n(S.R.nAreas), 's-world-n': n(S.nWorld), 's-3000': n(S.over3000.length), 's-3000-areas': n(new Set(S.over3000.map(r => r.aid)).size), 's-3000-pct': `${n(S.over3000.length / S.R.nRuns * 100, 1)} %`,
    's-lift-m': m(lift.zt), 's-air': `${n(air(t))} %`, 's-air-low': `${n(air(b))} %`, 's-gap': m(t - b), 's-gap-deg': `${n((t - b) * 0.0065)} °C`, 's-under': m(3883 - t), 's-breck-over': m(w('breckenridge').top - t), 's-gul-over': m(w('gulmarg').top - t),
    's-peak-area': S.lowTop.name, 's-peak-m': m(S.lowTop.top), 's-levi-top': m(levi.peak), 's-wpeak-area': S.peaks[0].area, 's-wpeak-m': m(S.peaks[0].peak), 's-senior': m(S.W.telluride.any[0].top) });
  H['s-peak-area'] = `${S.lowTop.id}/pistes/`; for (const [k, v] of Object.entries(H)) f[`${k}@href`] = v;
  return f;
}
// each run as a track on a scale of heights, from its start to its finish
export function startFigs(S, { esc, fmtN, Lin }) {
  const spans = (lang, rows, { aria, at, ...o }) => { const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), m = v => `${fmtN(v, lang)} m`, first = rows.findIndex(r => r.colour), lo = at === 'lo';
    const key = (x, y) => `<line x1="${x - 16}" x2="${x + 16}" y1="${y}" y2="${y}" class="tk"/><circle cx="${lo ? x - 16 : x + 16}" cy="${y}" r="5" class="kd"/>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" class="k-sch"/>`;
    return heightFig({ title: aria, at, ...o, tick: m, legend: [[key, lo ? L('Arrivée', 'Finish') : L('Départ', 'Start'), 42], [dot, L('Hors des Alpes', 'Outside the Alps')]],
      rows: rows.map((r, i) => { const name = r.name || L('Piste sans nom', 'Unnamed run'); return { ...r, name, best: i === first, value: m(r[at]), tip: `${name} — ${r.area}|${fmtN(r.hi, lang)} → ${m(r.lo)}` }; }) }, { esc }); };
  const o = r => ({ name: r.name, area: r.area, cc: r.cc, colour: r.colour, hi: r.zmax ?? r.top, lo: r.zmin ?? r.bottom });
  return {
    'starts-high': lang => spans(lang, [...S.high.slice(0, 14).map(o), ...S.wHigh.filter(r => r.top >= 3700).slice(0, 7).map(o)].sort((a, b) => b.hi - a.hi), { aria: Lin(lang, 'Les pistes qui partent le plus haut, de leur départ à leur arrivée', 'The runs that start highest, from start to finish'), min: 1500, max: 4000, step: 500, at: 'hi' }),
    'starts-low': lang => spans(lang, [...S.low.slice(0, 8).map(o), ...S.wLow.slice(0, 8).map(o)].sort((a, b) => a.lo - b.lo), { aria: Lin(lang, 'Les pistes qui descendent le plus bas, de leur départ à leur arrivée', 'The runs that finish lowest, from start to finish'), min: 0, max: 1500, step: 250, at: 'lo' }),
  };
}
