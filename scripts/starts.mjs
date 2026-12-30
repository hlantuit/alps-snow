// The runs that start highest and finish lowest, for /analyses/departs-les-plus-hauts/. Alps: records() (runs.json of every area);
// world: assets/data/highest-runs.json (scripts/passes-world/highest.py: runs that start at the top of a lift).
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
// each run as a track on a scale of heights, with a dot at the end that is compared (start or finish). Drawn twice: for wide screens and for phones
// (`nar`, shown under 640 px: the name above its track, in letters that can be read). assets/js/figures.js animates it: every track runs from start to finish.
export function startFigs(S, { esc, fmtN, Lin }) {
  let uid = 0;
  const draw = (lang, rows, { aria, min, max, step, at }, nar) => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), id = `alt${++uid}`, lo = at === 'lo', W = nar ? 360 : 760, x0 = nar ? 8 : 300, x1 = nar ? W - 8 : W - 74, row = nar ? 47 : 28, top = nar ? 42 : 46, H = top + rows.length * row + 34;
    const pad = lo && !nar ? 52 : 0, X = v => x0 + pad + (v - min) / (max - min) * (x1 - x0 - pad), ticks = []; for (let v = min; v <= max; v += nar ? step * 2 : step) ticks.push(v);
    const best = rows.findIndex(r => r.colour); // the first run of the Alps
    const lab = r => { const n = r.name || L('Piste sans nom', 'Unnamed run'), m = n.length > 29 ? n.slice(0, 28).trimEnd() + '…' : n, room = 40 - m.length; return [m, r.area.length > room ? r.area.slice(0, room - 1).trimEnd() + '…' : r.area]; };
    const key = (x, cls, t) => `<circle cx="${x}" cy="14" r="5" class="${cls}"/><text x="${x + 11}" y="18.5" class="t">${esc(t)}</text>`;
    const kx = nar ? 14 : x0 + pad + 6;
    return `<svg class="bars alt ${nar ? 'nar' : 'wide'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}" data-anim="run"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#9fd0f2" stop-opacity="0"/><stop offset="1" stop-color="#9fd0f2" stop-opacity="0.17"/></linearGradient></defs>
<rect x="${nar ? 0 : X(min)}" y="${top - 6}" width="${nar ? W : X(max) - X(min)}" height="${rows.length * row + 10}" fill="url(#${id})" class="sky"/>
<g class="key"><line x1="${kx + 2}" x2="${kx + 34}" y1="14" y2="14" class="tk"/><circle cx="${lo ? kx : kx + 36}" cy="14" r="5" class="kd"/><text x="${kx + 48}" y="18.5" class="t">${esc(lo ? L('Arrivée', 'Finish') : L('Départ', 'Start'))}</text>${key(kx + (nar ? 122 : 130), 'k-sch', L('Hors des Alpes', 'Outside the Alps'))}</g>
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${H - 30}" class="g"/><text x="${X(v)}" y="${H - 12}" class="t" text-anchor="${nar && v === min ? 'start' : nar && v === max ? 'end' : 'middle'}">${fmtN(v, lang)} m</text>`).join('')}
${rows.map((r, i) => { const y = top + i * row, ty = nar ? y + 32 : y + 14, a = X(Math.max(min, r.lo)), b = X(Math.min(max, r.hi)), [n, ar] = lab(r), c = r.colour ? `c-${r.colour}` : 'k-sch', d = lo ? a : b;
      const t = `${r.name || L('Piste sans nom', 'Unnamed run')} — ${r.area}|${fmtN(r.hi, lang)} → ${fmtN(r.lo, lang)} m`;
      return `<g class="r${i === best ? ' best' : ''}" data-t="${esc(t)}">${i === best ? `<rect x="0" y="${nar ? y + 1 : y}" width="${W}" height="${nar ? row - 3 : row}" rx="4" class="hl"/>` : ''}
<text x="${nar ? 8 : x0 - 12}" y="${nar ? y + 18 : y + 18.5}" class="l"${nar ? '' : ' text-anchor="end"'}>${esc(n)}<tspan class="ar"> — ${esc(ar)}</tspan><tspan class="cc"> ${r.cc}</tspan></text>
<rect x="${a.toFixed(1)}" y="${ty - 3}" width="${Math.max(3, b - a).toFixed(1)}" height="6" rx="3" class="tr ${c}"/><circle cx="${d.toFixed(1)}" cy="${ty}" r="6" class="dot ${c}"/>
<text x="${nar ? W - 8 : (lo ? a - 12 : b + 12).toFixed(1)}" y="${nar ? y + 18 : y + 18.5}" class="v"${nar || lo ? ' text-anchor="end"' : ''}>${fmtN(r[at], lang)} m</text></g>`; }).join('\n')}
</svg>`; };
  const spans = (lang, rows, o) => draw(lang, rows, o, false) + draw(lang, rows, o, true);
  const o = r => ({ name: r.name, area: r.area, cc: r.cc, colour: r.colour, hi: r.zmax ?? r.top, lo: r.zmin ?? r.bottom });
  return {
    'starts-high': lang => spans(lang, [...S.high.slice(0, 14).map(o), ...S.wHigh.filter(r => r.top >= 3700).slice(0, 7).map(o)].sort((a, b) => b.hi - a.hi), { aria: Lin(lang, 'Les pistes qui partent le plus haut, de leur départ à leur arrivée', 'The runs that start highest, from start to finish'), min: 1500, max: 4000, step: 500, at: 'hi' }),
    'starts-low': lang => spans(lang, [...S.low.slice(0, 8).map(o), ...S.wLow.slice(0, 8).map(o)].sort((a, b) => a.lo - b.lo), { aria: Lin(lang, 'Les pistes qui descendent le plus bas, de leur départ à leur arrivée', 'The runs that finish lowest, from start to finish'), min: 0, max: 1500, step: 250, at: 'lo' }),
  };
}
