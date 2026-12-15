// The CO2 of a ski week (/analyses/co2-semaine-de-ski/): distances and emission factors -> assets/data/carbon.json.
// Road distances: OSRM demo server on OpenStreetMap (summer network: a closed pass in winter can add a little); flights:
// great circle between airports. Run once, from the repo root, when ski areas are added: node scripts/carbon/build.mjs
import fs from 'node:fs';
import { ALL_DOMAINS } from '../../assets/js/config.js';

// cities: id, country, lat, lon, airport [lat, lon], names where they differ by language (fr, en, de, it, nl)
const C = [
  ['paris', 'FR', 48.857, 2.352, [49.01, 2.55], ['Paris', 'Paris', 'Paris', 'Parigi', 'Parijs']], ['lyon', 'FR', 45.76, 4.836, [45.726, 5.081], ['Lyon', 'Lyon', 'Lyon', 'Lione', 'Lyon']],
  ['marseille', 'FR', 43.297, 5.37, [43.437, 5.215], ['Marseille', 'Marseille', 'Marseille', 'Marsiglia', 'Marseille']], ['lille', 'FR', 50.633, 3.066, [50.57, 3.107], ['Lille', 'Lille', 'Lille', 'Lilla', 'Rijsel']],
  ['nantes', 'FR', 47.218, -1.554, [47.157, -1.608], ['Nantes']], ['bordeaux', 'FR', 44.838, -0.579, [44.828, -0.715], ['Bordeaux']],
  ['toulouse', 'FR', 43.605, 1.444, [43.629, 1.364], ['Toulouse', 'Toulouse', 'Toulouse', 'Tolosa', 'Toulouse']], ['strasbourg', 'FR', 48.573, 7.752, [48.538, 7.628], ['Strasbourg', 'Strasbourg', 'Strassburg', 'Strasburgo', 'Straatsburg']],
  ['geneva', 'CH', 46.204, 6.143, [46.238, 6.109], ['Genève', 'Geneva', 'Genf', 'Ginevra', 'Genève']], ['zurich', 'CH', 47.377, 8.54, [47.458, 8.548], ['Zurich', 'Zurich', 'Zürich', 'Zurigo', 'Zürich']],
  ['munich', 'DE', 48.137, 11.575, [48.354, 11.786], ['Munich', 'Munich', 'München', 'Monaco di Baviera', 'München']], ['stuttgart', 'DE', 48.776, 9.183, [48.69, 9.222], ['Stuttgart', 'Stuttgart', 'Stuttgart', 'Stoccarda', 'Stuttgart']],
  ['frankfurt', 'DE', 50.11, 8.682, [50.033, 8.57], ['Francfort', 'Frankfurt', 'Frankfurt', 'Francoforte', 'Frankfurt']], ['cologne', 'DE', 50.938, 6.96, [50.866, 7.143], ['Cologne', 'Cologne', 'Köln', 'Colonia', 'Keulen']],
  ['hamburg', 'DE', 53.551, 9.994, [53.63, 9.988], ['Hambourg', 'Hamburg', 'Hamburg', 'Amburgo', 'Hamburg']], ['berlin', 'DE', 52.52, 13.405, [52.362, 13.501], ['Berlin', 'Berlin', 'Berlin', 'Berlino', 'Berlijn']],
  ['vienna', 'AT', 48.208, 16.373, [48.11, 16.57], ['Vienne', 'Vienna', 'Wien', 'Vienna', 'Wenen']], ['milan', 'IT', 45.464, 9.19, [45.63, 8.728], ['Milan', 'Milan', 'Mailand', 'Milano', 'Milaan']],
  ['rome', 'IT', 41.893, 12.483, [41.8, 12.239], ['Rome', 'Rome', 'Rom', 'Roma', 'Rome']], ['brussels', 'BE', 50.847, 4.352, [50.901, 4.484], ['Bruxelles', 'Brussels', 'Brüssel', 'Bruxelles', 'Brussel']],
  ['amsterdam', 'NL', 52.373, 4.892, [52.309, 4.764], ['Amsterdam']], ['luxembourg', 'LU', 49.612, 6.13, [49.627, 6.212], ['Luxembourg', 'Luxembourg', 'Luxemburg', 'Lussemburgo', 'Luxemburg']],
  ['london', 'GB', 51.507, -0.128, [51.148, -0.19], ['Londres', 'London', 'London', 'Londra', 'Londen']], ['manchester', 'GB', 53.48, -2.242, [53.354, -2.275], ['Manchester']],
  ['copenhagen', 'DK', 55.676, 12.568, [55.618, 12.656], ['Copenhague', 'Copenhagen', 'Kopenhagen', 'Copenaghen', 'Kopenhagen']], ['prague', 'CZ', 50.075, 14.438, [50.101, 14.26], ['Prague', 'Prague', 'Prag', 'Praga', 'Praag']],
];
// airports serving the Alps
const A = { GVA: [46.238, 6.109], LYS: [45.726, 5.081], GNB: [45.363, 5.329], NCE: [43.658, 7.216], TRN: [45.2, 7.65], MXP: [45.63, 8.728], BGY: [45.674, 9.704], VRN: [45.396, 10.888], VCE: [45.505, 12.352], ZRH: [47.458, 8.548], INN: [47.26, 11.344], SZG: [47.793, 13.004], MUC: [48.354, 11.786], FMM: [47.989, 10.239] };
// beach weeks: by plane (airport) and by car (the nearest by road of these Mediterranean resorts)
const FLY = { mallorca: [39.552, 2.739], canaries: [28.044, -16.572], maldives: [4.192, 73.529] };
const SEA = { 'Argelès-sur-Mer': [42.546, 3.023], 'La Grande-Motte': [43.561, 4.085], Fréjus: [43.433, 6.737], Alassio: [44.004, 8.172], Viareggio: [43.867, 10.25], Rimini: [44.06, 12.566], Jesolo: [45.503, 12.64] };

const R = 6371, rad = Math.PI / 180;
const gc = ([a, b], [c, d]) => { const h = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const areas = ALL_DOMAINS.map(d => { const v = d.villages.find(x => x.lat != null); return { id: d.id, name: d.name, cc: d.country || 'FR', p: [v.lat, v.lon] }; });
async function table(src, dst) {
  const out = src.map(() => []);
  for (let i = 0; i < dst.length; i += 50) {
    const part = dst.slice(i, i + 50), pts = [...src, ...part].map(([a, b]) => `${b},${a}`).join(';');
    const u = `https://router.project-osrm.org/table/v1/driving/${pts}?annotations=distance&sources=${src.map((_, k) => k).join(';')}&destinations=${part.map((_, k) => k + src.length).join(';')}`;
    const r = await fetch(u); const j = await r.json(); if (j.code !== 'Ok') throw new Error(`OSRM: ${j.code} ${j.message || ''}`);
    const far = [...j.sources, ...j.destinations].map((x, k) => [x.distance, k]).filter(x => x[0] > 1500); if (far.length) console.log('snapped > 1.5 km:', far.map(([m, k]) => `${k < src.length ? 's' + k : areas[i + k - src.length]?.id || k} ${Math.round(m)} m`).join(', '));
    j.distances.forEach((row, k) => row.forEach(v => { if (v == null) throw new Error('OSRM: no route'); out[k].push(Math.round(v / 1000)); }));
    await new Promise(s => setTimeout(s, 1500));
  }
  return out;
}
const kmC = await table(C.map(c => [c[2], c[3]]), areas.map(a => a.p));
const ak = Object.keys(A), kmA = await table(ak.map(k => A[k]), areas.map(a => a.p));
const sk = Object.keys(SEA), kmS = await table(C.map(c => [c[2], c[3]]), sk.map(k => SEA[k]));
// the airport each area is reached from, per city: least flight + 1/3 of the road leg as seen by the emissions, flights ≥ 250 km only
const cities = C.map((c, i) => {
  const g = ak.map(k => Math.round(gc(c[4], A[k])));
  const fly = areas.map((_, j) => { let b = null; ak.forEach((k, n) => { if (g[n] < 250) return; const s = g[n] + kmA[n][j] / 3; if (!b || s < b.s) b = { s, n }; }); return b ? b.n : -1; });
  const s = kmS[i].indexOf(Math.min(...kmS[i]));
  return { id: c[0], cc: c[1], names: c[5], km: kmC[i], air: g, via: fly, sea: [sk[s], kmS[i][s]], beach: Object.fromEntries(Object.entries(FLY).map(([k, p]) => [k, Math.round(gc(c[4], p))])) };
});
const src = JSON.parse(fs.readFileSync('scripts/carbon/factors.json', 'utf8'));
fs.writeFileSync('assets/data/carbon.json', JSON.stringify({ built: new Date().toISOString().slice(0, 10), ...src, airports: ak, transfer: kmA, areas: areas.map(a => [a.id, a.name, a.cc]), cities }));
console.log(areas.length, 'areas', cities.length, 'cities', fs.statSync('assets/data/carbon.json').size, 'bytes');
