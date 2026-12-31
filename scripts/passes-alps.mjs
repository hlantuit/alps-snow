// The day pass of every ski area of the Alps against the kilometres of runs it opens, for /analyses/prix-du-kilometre/. Prices: assets/data/pass-prices.json
// (France) and pass-prices-world.json (elsewhere, in euros at the ECB rate of that file), all read on the resorts' own websites. Size: the runs of this site
// (runs.json: every piece once along its centre line, links included), the same method in every country.
import fs from 'node:fs';
import { ALL_DOMAINS } from '../assets/js/config.js';
import { SAME } from './ski-finder.mjs';
import { rowsFig, wrap } from './figures.mjs';
const WEEK_H = 36, QUEUE_S = 240, SPEED = 13, MIN_KM = 20, SIZE = 60; // a ski week: 6 days of 6 hours; queue and boarding per ride; m/s downhill; smallest area compared; the size at which countries are compared
// a day pass that opens only some sectors of the area measured here (the price file's comments), and the one that opens two areas
const PART = { 'hochoetz-kuehtai': { name: 'Hochoetz', sectors: ['hochoetz'] }, 'axamer-lizum': { name: 'Axamer Lizum', sectors: ['axamer-lizum'] }, toggenburg: { name: 'Chäserrugg', sectors: ['chaeserrugg', 'alt-st-johann'] },
  'unterbaech-eischoll': { name: 'Unterbäch – Eischoll', sectors: ['unterbaech', 'eischoll'] }, zermatt: { name: 'Zermatt – Cervinia', also: ['cervinia'] } };
export const LANDS = ['FR', 'CH', 'AT', 'IT'];
const med = a => { const s = [...a].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// everything about one area: the km its pass opens, and the time a fast skier needs to ride each of those runs once. Every metre of descent has to be ridden up
// first: a run costs its share of the lift that serves it (quickest per metre, queue included), whatever the number of pieces the map cuts the run into. Moving
// between sectors and runs skied twice are not counted: a lower bound.
function measure(ids, sectors, readJson) {
  let km = 0, down = 0, up = 0, runs = 0, easy = 0, hard = 0;
  for (const id of ids) {
    const j = readJson(`${id}/pistes/data/runs.json`); if (!j?.runs?.length) return null;
    const inS = x => !sectors || sectors.includes(x.resort), rate = new Map((j.lifts || []).map(l => [l.id, ((l.dur || l.time || 0) + QUEUE_S) / (l.zt - l.zb)]).filter(([, v]) => v > 0 && v < 10)); // seconds per metre climbed
    const R = j.runs.filter(inS).map(r => ({ r, L: (r.lenAll ?? r.len) / 1000, s: Math.min(...(r.access || []).map(([i]) => rate.get(i)).filter(Boolean)) })), usual = med(R.map(o => o.s).filter(Number.isFinite));
    for (const { r, L, s } of R) { km += L; if (r.liaison) continue; runs++; down += L * 1000 / SPEED; up += (r.zmax - r.zmin) * L * 1000 / r.len * (Number.isFinite(s) ? s : usual);
      if (['green', 'blue'].includes(r.colour)) easy += L; else if (['red', 'black'].includes(r.colour)) hard += L; }
    for (const x of (j.offMap || []).filter(inS)) km += x.len / 1000;
  }
  return { km, hours: (down + up) / 3600, runs, easy, hard: hard / (easy + hard) * 100 };
}

export function passAlps(readJson) {
  const F = readJson('assets/data/pass-prices.json')?.passes || [], W = readJson('assets/data/pass-prices-world.json'); if (!W) return null;
  const P = new Map();
  for (const x of W.passes) { const r = x.currency === 'EUR' ? 1 : W.fx.rates[x.currency]; if (x.amount != null && r) { const id = SAME[x.id] || x.id, o = { price: x.amount / r, own: x.amount, cur: x.currency, covers: x.covers, checked: x.checked, basis: x.basis }; if (!P.has(id) || (P.get(id).checked || '') < x.checked) P.set(id, o); } }
  for (const x of F) if (x.price != null) P.set(x.id, { price: x.price, own: x.price, cur: 'EUR', covers: x.covers, sectors: x.sectors, also: x.also, name: x.name });
  const all = [];
  for (const d of ALL_DOMAINS) { const p = P.get(d.id), k = PART[d.id] || {}; if (!p) continue;
    const m = measure([d.id, ...(k.also || p.also || [])], k.sectors || p.sectors, readJson); if (!m || m.km < MIN_KM) continue; // smaller ones: too few, and a missing run on the map weighs too much
    all.push({ ...p, ...m, id: d.id, name: k.name || p.name || d.name, cc: d.country || 'FR', perKm: p.price / m.km }); }
  const rows = all.filter(x => x.covers !== 'wider'); // the pass opens exactly what is measured (Cervinia: its own pass, beside the one shared with Zermatt)
  // one trend per country, all with the same slope: price = level of the country (at SIZE km) + b × number of doublings
  const F0 = fit(rows), at = x => F0.level[x.cc] + F0.b * Math.log2(x.km / SIZE);
  const main = rows.filter(x => LANDS.includes(x.cc)); for (const x of main) x.gap = x.price - at(x);
  // how far the levels move when the areas of each country are drawn again at random (seeded: the same figures at every build)
  let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const by = Object.fromEntries(LANDS.map(c => [c, main.filter(x => x.cc === c)])), draws = Array.from({ length: 1000 }, () => fit(LANDS.flatMap(c => by[c].map(() => by[c][Math.floor(rnd() * by[c].length)]))).level);
  const lands = LANDS.map(cc => { const v = draws.map(d => d[cc]).sort((p, q) => p - q), g = [...by[cc]].sort((p, q) => p.gap - q.gap); return { cc, n: g.length, level: F0.level[cc], lo: v[25], hi: v[974], areas: g }; }).sort((p, q) => p.level - q.level);
  const fixed = fit(main.filter(x => !['online-max', 'range-max'].includes(x.basis))); // without the prices that change with the day
  return { rows, main, b: F0.b, lands, fixed, n: Object.fromEntries(rows.map(x => [x.id, x])), byKm: [...rows].sort((p, q) => p.perKm - q.perKm), rides: [...rows].sort((p, q) => q.hours - p.hours), fx: W.fx };
}
function fit(rows) {
  let n = 0, d = 0; const G = LANDS.map(c => { const g = rows.filter(x => x.cc === c), l = g.map(x => Math.log2(x.km / SIZE)), mx = l.reduce((a, b) => a + b, 0) / g.length, my = g.reduce((t, x) => t + x.price, 0) / g.length;
    g.forEach((x, i) => { n += (l[i] - mx) * (x.price - my); d += (l[i] - mx) ** 2; }); return [c, mx, my]; });
  return { b: n / d, level: Object.fromEntries(G.map(([c, mx, my]) => [c, my - n / d * mx])) };
}

const DAY_H = WEEK_H / 6;
export function passAlpsFacts(A, n) {
  const e = v => `${n(v)} €`, L = Object.fromEntries(A.lands.map(l => [l.cc, l])), v = { 'p-n': n(A.rows.length), 'p-slope': e(A.b), 'p-size': n(SIZE), 'p-min': n(MIN_KM), 'p-queue': n(QUEUE_S / 60), 'p-dayh': n(DAY_H), 'p-weekh': n(WEEK_H),
    'p-ratio': n((L.CH.level / L.FR.level - 1) * 100), 'p-diff': e(L.CH.level - L.FR.level), 'p-times': n(2 ** ((L.CH.level - L.FR.level) / A.b)), 'p-ch-fixed': e(A.fixed.level.CH), 'p-chf': n(1 / A.fx.rates.CHF, 2),
    'p-in10': n(A.main.filter(x => Math.abs(x.gap) <= 10).length), 'p-main': n(A.main.length), 'p-daykm': n(Math.round(med(A.rows.map(x => x.km / x.hours)) * DAY_H / 5) * 5),
    'p-oneday': n(A.rows.filter(x => x.hours <= DAY_H).length), 'p-moreday': n(A.rows.filter(x => x.hours > DAY_H).length), 'p-overweek': n(A.rows.filter(x => x.hours > WEEK_H).length), 'p-err': e(A.b * Math.log2(1 / 0.8)) };
  for (const l of A.lands) Object.assign(v, { [`p-n:${l.cc}`]: n(l.n), [`p-at:${l.cc}`]: e(l.level), [`p-lo:${l.cc}`]: n(l.lo), [`p-hi:${l.cc}`]: e(l.hi) });
  return key => { if (v[key] != null) return v[key]; const [k, id] = key.split(':'), x = A.n[id]; if (!x) return null;
    return { 'p-name': x.name, 'p-km': n(x.km), 'p-price': e(x.price), 'p-perkm': n(x.perKm, 2), 'p-gap': x.gap == null ? null : e(Math.abs(x.gap)), 'p-hours': n(x.hours), 'p-days': n(x.hours / DAY_H, 1), 'p-easy': n(x.easy), 'p-hard': n(x.hard), 'p-runs': n(x.runs) }[k]; };
}

const LABELS = { FR: ['vallee-de-chamonix', 'les-3-vallees'], IT: ['paganella', 'via-lattea'], AT: ['obergurgl', 'skiwelt'], CH: ['mythenregion', 'zermatt'] }; // the points named in the clouds (phones: the second)
export function passAlpsFigs(A, { esc, fmtN, Lin }) {
  const T = lang => { const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), n = (v, k = 0) => fmtN(v, lang, k); return { L, n, e: v => `${n(v)} €`, sg: v => `${v < -0.5 ? '−' : v > 0.5 ? '+' : ''}${n(Math.abs(v))} €`,
    CN: { FR: L('France', 'France'), CH: L('Suisse', 'Switzerland'), AT: L('Autriche', 'Austria'), IT: L('Italie', 'Italy') } }; };
  const price = (x, t) => `${t.e(x.price)}${x.cur === 'CHF' ? ` (${t.n(x.own)} CHF)` : ''} · ${t.n(x.km)} km`;
  return {
    // one bar per country: a day on SIZE km of runs
    'alps-60': lang => { const t = T(lang), { L } = t;
      return rowsFig({ title: L('Prix d’un forfait 1 jour pour {0} km de pistes', 'Price of a 1-day pass for {0} km of runs', t.n(SIZE)), max: 100, step: 20, tick: t.e, lw: 100,
        rows: A.lands.map(l => ({ name: t.CN[l.cc], segs: [[0, l.level, 'h']], value: t.e(l.level), tip: `${t.CN[l.cc]}|${t.e(l.level)}|${L('fourchette probable : {0} à {1}', 'likely range: {0} to {1}', t.n(l.lo), t.e(l.hi))}|${L('{0} domaines', '{0} ski areas', t.n(l.n))}` })) }, { esc }); },
    // every area: price against km (each doubling is one step to the right), one panel per country over the grey cloud of all
    'alps-cloud': lang => { const t = T(lang), { L } = t, title = L('Prix du forfait 1 jour selon les kilomètres de pistes, pays par pays', '1-day pass price against kilometres of runs, country by country');
      const f = v => +v.toFixed(1), X0 = Math.log2(20), X1 = Math.log2(560), Y0 = 20, Y1 = 140;
      return [false, true].map(nar => { const W = nar ? 360 : 760, gap = nar ? 14 : 28, ax = nar ? 42 : 46, pw = (W - ax - gap) / 2, ph = nar ? 150 : 200, lines = wrap(title, nar ? 38 : 84), top = 18 + lines.length * 20, ch = ph + (nar ? 30 : 34), H = top + 2 * ch + 22;
        const panel = (l, i) => { const ox = ax + (i % 2) * (pw + gap), oy = top + (i >> 1) * ch + 16, X = km => ox + (Math.log2(km) - X0) / (X1 - X0) * pw, Y = v => oy + (Y1 - v) / (Y1 - Y0) * (ph - 16), fs = nar ? 12 : 13, name = LABELS[l.cc];
          return `<text x="${f(ox)}" y="${oy - 3}" class="l">${esc(t.CN[l.cc])}</text>` + [20, 60, 100, 140].map(v => `<line x1="${f(ox)}" x2="${f(ox + pw)}" y1="${f(Y(v))}" y2="${f(Y(v))}" class="g"/>` + (i % 2 ? '' : `<text x="${ax - 6}" y="${f(Y(v) + 4)}" class="t" text-anchor="end">${v} €</text>`)).join('')
            + (i > 1 ? [25, 50, 100, 200, 400] : []).map(v => `<text x="${f(X(v))}" y="${f(oy + ph + 2)}" class="t" text-anchor="middle">${v}</text>`).join('')
            + `<path d="${A.rows.filter(x => x.cc !== l.cc).map(x => `M${f(X(x.km))} ${f(Y(x.price))}h0`).join('')}" stroke="#aabed0" stroke-opacity="0.24" stroke-width="${nar ? 5 : 6.5}" stroke-linecap="round" fill="none"/>`
            + (a => `<line x1="${f(X(a))}" x2="${f(X(500))}" y1="${f(Y(l.level + A.b * Math.log2(a / SIZE)))}" y2="${f(Y(l.level + A.b * Math.log2(500 / SIZE)))}" class="w"/>`)(22)
            + l.areas.map(x => `<circle cx="${f(X(x.km))}" cy="${f(Y(x.price))}" r="${nar ? 3.4 : 4.6}" class="h" stroke="#1b2530" stroke-width="1"><title>${esc(`${x.name}|${price(x, t)}|${L('{0} par rapport à la tendance du pays', '{0} against the trend of its country', t.sg(x.gap))}`)}</title></circle>`).join('')
            + name.slice(nar ? -1 : 0).map(id => A.n[id]).map(x => { const right = X(x.km) > ox + pw * 0.3, s = x.name.split(/ – | \(/)[0].replace(/ Wilder.*/, ''), up = x.gap > 0, beside = x.id === 'zermatt'; return `<text x="${f(beside ? X(x.km) - 9 : right ? Math.min(X(x.km) + 6, ox + pw) : X(x.km) - 4)}" y="${f(Y(x.price) + (beside ? 4 : up ? -9 : 18))}" class="l sub" style="font-size:${fs}px" text-anchor="${right ? 'end' : 'start'}">${esc(s)}</text>`; }).join(''); };
        return `<svg class="bars fg ${nar ? 'nar' : 'wide'}" viewBox="0 0 ${W} ${f(H)}" role="img" aria-label="${esc(title)}" data-anim="dots">${lines.map((s, i) => `<text x="0" y="${18 + i * 20}" class="ttl">${esc(s)}</text>`).join('')}${A.lands.map(panel).join('\n')}<text x="${W}" y="${f(H - 3)}" class="t" text-anchor="end">${esc(L('km de pistes (échelle qui double)', 'km of runs (doubling scale)'))}</text></svg>`; }).join(''); },
    // the three cheapest and the three dearest of each country for their size
    'alps-gap': lang => { const t = T(lang), { L } = t, lim = Math.ceil(Math.max(...A.main.map(x => Math.abs(x.gap))) / 20) * 20;
      return rowsFig({ title: L('Les moins chers et les plus chers de chaque pays pour leur taille', 'The cheapest and dearest of each country for their size'), legend: [['lo', L('Moins cher que la tendance du pays', 'Below the trend of its country')], ['hi', L('Plus cher', 'Above it')]], min: -lim, max: lim, step: lim / 2, tick: t.sg, lw: 290, rw: 20,
        rows: A.lands.flatMap(l => [{ head: t.CN[l.cc] }, ...[...l.areas.slice(0, 3), ...l.areas.slice(-3)].map(x => ({ name: x.name, sub: 1, segs: [[Math.min(0, x.gap), Math.max(0, x.gap), x.gap < 0 ? 'lo' : 'hi']], value: t.sg(x.gap), tip: `${x.name}|${t.sg(x.gap)}|${price(x, t)}` }))]) }, { esc }); },
    // hours to ride every run once, at the very least
    'alps-hours': lang => { const t = T(lang), { L } = t, r = A.rides;
      return rowsFig({ title: L('Heures qu’il faut au moins pour descendre chaque piste une fois', 'Hours needed, at the least, to ride every run once'), lw: 290, rw: 50, max: Math.ceil(r[0].hours / 6) * 6 + 6, step: DAY_H, tick: v => `${t.n(v)} h`, refs: [[DAY_H, L('1 jour', '1 day')], [WEEK_H, L('1 semaine', '1 week')]],
        crop: { rows: 25, text: L('Afficher les {0} domaines', 'Show all {0} ski areas', t.n(r.length)) },
        rows: r.map(x => ({ name: x.name, cc: x.cc, segs: [[0, x.hours, 'h']], value: `${t.n(x.hours)} h`, tip: `${x.name}|${t.n(x.hours)} h|${t.n(x.runs)} ${L('pistes', 'runs')} · ${t.n(x.km)} km` })) }, { esc }); },
  };
}
