// "Where to ski tomorrow?" on the home page (owner, 26 Dec 2026): the figures of every ski area for the coming days, baked into the
// page about every hour and filtered in the browser by assets/js/ski-finder.js. No score: each resort is shown with its reasons.
// Weather, wind, temperature and snow: the villages' snowprofile.json, half-way up the runs like /enneigement/ (snowRows). Price: the
// adult day pass in high season of /forfaits/ (pass-prices.json, pass-prices-world.json), in euros at the ECB rate of that file.
import fs from 'node:fs';
import { LOCALE, Lin } from '../assets/i18n/index.js';
import { fcAt, wxAt } from '../assets/js/run-weather.js';
const read = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const mean = a => a.reduce((t, x) => t + x, 0) / a.length, HOUR = 3600e3;
// price list id → id of the area here, where they differ
export const SAME = { 'verbier-4-vallees': '4-vallees', laax: 'flims-laax', engelberg: 'engelberg-titlis', kitzbuehel: 'kitzski', serfaus: 'serfaus-fiss-ladis', garmisch: 'garmisch-classic', oberstdorf: 'oberstdorf-kleinwalsertal' };

let PRICES;
export function prices() {
  if (PRICES) return PRICES;
  const out = PRICES = {}, F = read('assets/data/pass-prices.json')?.passes || [], W = read('assets/data/pass-prices-world.json');
  for (const x of W?.passes || []) { const r = x.currency === 'EUR' ? 1 : W.fx.rates[x.currency]; if (x.amount != null && r) out[SAME[x.id] || x.id] = { eur: x.amount / r, ...(x.currency === 'EUR' ? {} : { cur: x.currency, own: x.amount }) }; }
  for (const x of F) if (x.price != null) for (const id of [x.id, ...(x.also || [])]) out[id] = { eur: x.price };
  return out;
}

// runs of each colour (green, blue, red, black), links between runs left out
const counts = id => { const c = [0, 0, 0, 0]; for (const r of read(`${id}/pistes/data/runs.json`)?.runs || []) { const k = ['green', 'blue', 'red', 'black'].indexOf(r.colour); if (!r.liaison && k >= 0) c[k]++; } return c; };
// the day's weather at height z: rain or snow by the rain-snow line of the wet hours, as the profile's own weather is the village's or the top's
const weather = (fc, d, z, whole) => { const w = wxAt(fc, d, z, whole); return !d.line || !['snow', 'mixed', 'rain'].includes(w) ? w : d.line[1] <= z ? 'snow' : d.line[0] > z ? 'rain' : 'mixed'; };
let ROWS;
export function finderRows(snow, now = Date.now()) {
  if (ROWS) return ROWS;
  const P = prices(); ROWS = [];
  for (const r of snow.rows) {
    const z = r.h[1], ps = r.ps.filter(p => p.fc?.days?.length); if (!ps.length) continue;
    const week = ps.map(p => [...p.fc.days, ...(p.fc.more || [])]), dates = week[0].map(x => x.date).filter(d => week.every(w => w.some(x => x.date === d)));
    const sum = ps.map(() => 0), days = dates.map(date => {
      const D = week.map(w => w.find(x => x.date === date)); D.forEach((d, i) => { sum[i] += fcAt(ps[i].fc, d.cm, z); });
      const wx = D.map((d, i) => (weather(ps[i].fc, d, z, true) === 'rain' ? 'rain' : weather(ps[i].fc, d, z))).filter(Boolean), often = [...new Set(wx)].sort((a, b) => wx.filter(x => x === b).length - wx.filter(x => x === a).length)[0] || null;
      // gusts at the top, to 5 km/h; when that forecast is missing, estimated from the village's (line fitted at 25 summit stations)
      return [date, often, Math.round(Math.max(...D.map(d => d.peak ?? d.gust * 1.5 + 14)) / 5) * 5, Math.round(mean(D.map((d, i) => fcAt(ps[i].fc, d.t1, z)))), Math.round(mean(sum))]; // fresh snow: from now to the end of that day
    });
    // where the strongest gusts are, above which village, when the area has several; and the snow to the end of the week (compare page)
    const tops = {}; if (ps.length > 1) for (const date of dates) { const g = week.map(w => { const d = w.find(x => x.date === date); return d.peak ?? d.gust * 1.5 + 14; }); tops[date] = ps[g.indexOf(Math.max(...g))].name; }
    // the next three days, and the first Saturday and Sunday when the week's forecast reaches both
    const sat = days.findIndex((x, i) => new Date(x[0] + 'T12:00Z').getUTCDay() === 6 && days[i + 1]), keep = days.filter((_, i) => i < 3 || (sat >= 0 && (i === sat || i === sat + 1)));
    const o = read(`${r.d.id}/data/open.json`), known = o && now - Date.parse(o.at) < 30 * HOUR, p = P[r.d.id];
    ROWS.push({ d: r.d, z: Math.round(z / 10) * 10, cm: Math.round(r.cm[1]), low: Math.round(r.cm[0]), lz: Math.round(r.h[0] / 10) * 10, at: r.d.villages.map(v => [v.lat, v.lon].map(x => Math.round(x * 100) / 100)), days: keep, tops, week: days.length > 3 ? [days.at(-1)[0], days.at(-1)[4]] : null, measured: r.measured, runs: counts(r.d.id), closed: !!known && !o.open.length && !o.part.length && !o.plan.length && o.closed.length > 0, price: p || null });
  }
  return ROWS;
}

// Towns to start from: [name, lat, lon, names in other languages]. Straight-line distances, worked out in the browser.
const TOWNS = {
  FR: [['Annecy', 45.9, 6.13], ['Chambéry', 45.57, 5.92], ['Dijon', 47.32, 5.04], ['Gap', 44.56, 6.08], ['Grenoble', 45.19, 5.72], ['Lyon', 45.76, 4.84], ['Marseille', 43.3, 5.37], ['Nice', 43.7, 7.27, { it: 'Nizza', de: 'Nizza' }], ['Strasbourg', 48.58, 7.75, { de: 'Strassburg', it: 'Strasburgo', nl: 'Straatsburg' }], ['Valence', 44.93, 4.89]],
  CH: [['Basel', 47.56, 7.59, { fr: 'Bâle', it: 'Basilea', nl: 'Bazel' }], ['Bern', 46.95, 7.44, { fr: 'Berne', it: 'Berna' }], ['Chur', 46.85, 9.53, { fr: 'Coire', it: 'Coira' }], ['Genève', 46.2, 6.14, { en: 'Geneva', de: 'Genf', it: 'Ginevra' }], ['Lausanne', 46.52, 6.63, { it: 'Losanna' }], ['Lugano', 46.0, 8.95], ['Luzern', 47.05, 8.31, { fr: 'Lucerne', en: 'Lucerne', it: 'Lucerna' }], ['St. Gallen', 47.42, 9.38, { fr: 'Saint-Gall', it: 'San Gallo' }], ['Zürich', 47.38, 8.54, { fr: 'Zurich', en: 'Zurich', it: 'Zurigo' }]],
  DE: [['Augsburg', 48.37, 10.9], ['Freiburg', 48.0, 7.85, { fr: 'Fribourg-en-Brisgau', it: 'Friburgo in Brisgovia' }], ['Kempten', 47.73, 10.32], ['Konstanz', 47.66, 9.18, { fr: 'Constance', en: 'Constance', it: 'Costanza' }], ['München', 48.14, 11.58, { fr: 'Munich', en: 'Munich', it: 'Monaco di Baviera' }], ['Rosenheim', 47.86, 12.12], ['Stuttgart', 48.78, 9.18, { it: 'Stoccarda' }], ['Ulm', 48.4, 9.99]],
  IT: [['Aosta', 45.74, 7.32, { fr: 'Aoste' }], ['Bergamo', 45.7, 9.67, { fr: 'Bergame' }], ['Bolzano', 46.5, 11.35, { de: 'Bozen' }], ['Milano', 45.46, 9.19, { fr: 'Milan', en: 'Milan', de: 'Mailand', nl: 'Milaan' }], ['Torino', 45.07, 7.69, { fr: 'Turin', en: 'Turin', de: 'Turin', nl: 'Turijn' }], ['Trento', 46.07, 11.12, { fr: 'Trente', de: 'Trient' }], ['Udine', 46.06, 13.24], ['Venezia', 45.44, 12.33, { fr: 'Venise', en: 'Venice', de: 'Venedig', nl: 'Venetië' }], ['Verona', 45.44, 10.99, { fr: 'Vérone' }]],
  AT: [['Bregenz', 47.5, 9.75], ['Graz', 47.07, 15.44], ['Innsbruck', 47.27, 11.39], ['Klagenfurt', 46.62, 14.31], ['Linz', 48.31, 14.29], ['Salzburg', 47.8, 13.05, { fr: 'Salzbourg', it: 'Salisburgo' }], ['Wien', 48.21, 16.37, { fr: 'Vienne', en: 'Vienna', it: 'Vienna', nl: 'Wenen' }]],
};

export function finderSection({ esc, lang, link, snow, compare }) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), rows = finderRows(snow); if (rows.length < 20) return '';
  const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c), c = r => r.d.country || 'FR';
  const byName = (a, b) => a[1].localeCompare(b[1], lang), towns = Object.entries(TOWNS).map(([k, v]) => [k, land(k), v.map(x => [x[0], x[3]?.[lang] || x[0], x[1], x[2]]).sort(byName)]).sort(byName);
  const data = { loc: LOCALE[lang], land: Object.fromEntries(rows.map(r => [c(r), land(c(r))])), towns: Object.fromEntries(towns.flatMap(x => x[2].map(v => [v[0], v.slice(1)]))),
    cmp: compare, rows: rows.map(r => ({ id: r.d.id, name: r.d.name, land: c(r), urls: link(r.d), ...(r.d.villages.length > 1 ? { v: r.d.villages.map(x => x.name) } : {}), pl: r.runs, at: r.at, cm: r.cm, low: r.low, lz: r.lz, shut: r.closed ? 1 : 0, ...(r.measured ? {} : { model: 1 }), eur: r.price ? Math.round(r.price.eur * 10) / 10 : null, ...(r.price?.cur ? { own: [r.price.cur, r.price.own] } : {}), days: r.days })), t: {
    today: L('Aujourd’hui', 'Today'), tomorrow: L('Demain', 'Tomorrow'),
    sun: L('Du soleil', 'Sunny'), part: L('Des éclaircies', 'Sunny spells'), cloud: L('Nuageux', 'Cloudy'), snow: L('Il neige', 'Snowfall'), mixed: L('Neige et pluie mêlées', 'Snow and rain mixed'),
    calm: L('peu de vent', 'little wind'), windy: L('du vent en haut, rafales à {0} km/h', 'windy at the top, gusts of {0} km/h'), storm: L('vent très fort en haut, rafales à {0} km/h : des remontées peuvent fermer', 'very strong wind at the top, gusts of {0} km/h: lifts may close'),
    strong: L('vent fort en haut, rafales à {0} km/h : les remontées les plus hautes peuvent fermer', 'strong wind at the top, gusts of {0} km/h: the highest lifts may close'),
    ground: L('Au sol : {0} cm à mi-pistes, {1} cm en bas ({2} m)', 'On the ground: {0} cm halfway up, {1} cm at the bottom ({2} m)'), fresh: L('d’ici {0} soir', 'by {0} evening'), fresh0: L('d’ici ce soir', 'by this evening'), fresh1: L('d’ici demain soir', 'by tomorrow evening'),
    gust: L('rafales à {0} km/h en haut', 'gusts of {0} km/h at the top'), opens: L('page de {0}', 'page of {0}'),
    pl: [L('{0} vertes', '{0} green'), L('{0} bleues', '{0} blue'), L('{0} rouges', '{0} red'), L('{0} noires', '{0} black')], pl1: [L('{0} verte', '{0} green run'), L('{0} bleue', '{0} blue run'), L('{0} rouge', '{0} red run'), L('{0} noire', '{0} black run')],
    // when nothing matches: why, then what comes closest (owner, 1 Jan 2027)
    on: { today: L('aujourd’hui', 'today'), tomorrow: L('demain', 'tomorrow'), we: L('ce week-end', 'this weekend'), day: L('{0}', 'on {0}') },
    near: L('à moins de {0} km {1}', 'within {0} km of {1}'), nearMe: L('à moins de {0} km de vous', 'within {0} km of you'), alps: L('dans les Alpes', 'anywhere in the Alps'),
    noSun: L('Pas de soleil {0} {1}.', 'No sun {0} {1}.'), noFresh: L('Aucune station ne recevra 5 cm de neige fraîche {0} {1}.', 'No resort gets 5 cm of fresh snow {0} {1}.'), noCalm: L('Pas de sommet à l’abri du vent {0} {1} : rafales de {2} km/h au moins.', 'No resort has little wind at the top {0} {1}: gusts of at least {2} km/h.'), noLow: L('Aucune station n’a 10 cm de neige naturelle en bas des pistes {0}.', 'No resort has 10 cm of natural snow at the bottom of the runs {0}.'),
    allSnow: L('Il neige dans les {0} stations.', 'Snow is forecast at all {0} resorts.'), noneAll: L('Aucune station ne réunit tout cela {0}.', 'No resort has all of this {0}.'),
    fits: L('Un jour qui convient : {0}', 'A day that fits: {0}'), fitsFar: L('Plus loin, la plus proche qui convient : {0}', 'Farther away, the nearest that fits: {0}'),
    orCalm: L('Ou {0}, avec le moins de vent', 'Or {0}, with the least wind'), orDeep: L('Ou {0}, avec le plus de neige au sol', 'Or {0}, with the most snow on the ground'),
    price: L('forfait {0}', 'day pass {0}'), noprice: L('prix du forfait inconnu', 'pass price not known'),
    byFresh: L('Le plus de neige fraîche d’abord.', 'Most fresh snow first.'), byDepth: L('Le plus de neige au sol d’abord.', 'Most snow on the ground first.'), bySun: L('Les plus ensoleillées d’abord, puis selon la neige.', 'The sunniest first, then by snow.'),
    count: L('{0} stations correspondent.', '{0} resorts match.'), one: L('Une station correspond.', 'One resort matches.'), none: L('Aucune station ne réunit tout cela ce jour-là. Retirez un critère, ou essayez un autre jour.', 'No resort has all of this on that day. Remove a wish, or try another day.'),
    model: L('modèle seul, aucun poste proche', 'model only, no station nearby'),
    line: L('{0} km à vol d’oiseau', '{0} km in a straight line'),
    within: L('À moins de {0} km', 'Within {0} km'), wait: L('Recherche de votre position…', 'Finding your position…'), nopos: L('Position non disponible : choisissez une ville.', 'Position not available: choose a town.'),
    more: L('En voir plus', 'Show more'), we: L('Ce week-end', 'This weekend'), far: L('{0} est dans {1} jours : la prévision peut encore changer.', '{0} is {1} days away: the forecast can still change.'), compare: L('Comparer ces stations', 'Compare these resorts') } };
  const chip = (k, t) => `<button type="button" data-k="${k}" aria-pressed="false">${esc(t)}</button>`;
  return `<section class="finder" id="ski" hidden><h2>${esc(L('Où skier demain ou ce week-end ?', 'Where to ski tomorrow or this weekend?'))}</h2>
      <div class="fd-c"><div class="fd-g" id="fd-day" role="group" aria-label="${esc(L('Le jour', 'The day'))}"></div>
      <div class="fd-g" id="fd-want" role="group" aria-label="${esc(L('Ce qui compte pour vous', 'What matters to you'))}">${chip('fresh', L('Neige fraîche', 'Fresh snow'))}${chip('sun', L('Soleil', 'Sun'))}${chip('calm', L('Peu de vent', 'Little wind'))}${chip('low', L('Neige jusqu’en bas', 'Snow to the bottom'))}</div>
      <label>${esc(L('Au départ de', 'From'))} <select id="fd-from"><option value="">${esc(L('Toutes les Alpes', 'All the Alps'))}</option><option value="me">${esc(L('Ma position', 'My position'))}</option>${towns.map(x => `<optgroup label="${esc(x[1])}">${x[2].map(v => `<option value="${esc(v[0])}">${esc(v[1])}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
      <details class="fd-x"><summary>${esc(L('Plus de filtres', 'More filters'))}</summary><div class="fd-c">
      <label>${esc(L('Distance', 'Distance'))} <select id="fd-km">${[50, 100, 150, 200, 300].map(v => `<option value="${v}">${esc(L('jusqu’à {0} km', 'up to {0} km', v))}</option>`).join('')}</select></label>
      <label>${esc(L('Forfait', 'Day pass'))} <select id="fd-max"><option value="">${esc(L('Tous les prix', 'Any price'))}</option>${[50, 60, 70, 80].map(v => `<option value="${v}">${esc(L('jusqu’à {0} €', 'up to €{0}', v))}</option>`).join('')}</select></label>
      <label>${esc(L('Pays', 'Country'))} <select id="fd-land"><option value="">${esc(L('Tous', 'All'))}</option>${[...new Set(rows.map(c))].map(k => [k, land(k)]).sort(byName).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
      <label>${esc(L('Bas des pistes', 'Bottom of the runs'))} <select id="fd-alt"><option value="">${esc(L('Toutes les altitudes', 'Any altitude'))}</option>${[1000, 1200, 1500, 1800].map(v => `<option value="${v}">${esc(L('à {0} m ou plus', 'at {0} m or more', new Intl.NumberFormat(LOCALE[lang]).format(v)))}</option>`).join('')}</select></label></div></details>
      <p class="fd-n" id="fd-n" aria-live="polite"></p><ol class="fd-r" id="fd-r"></ol><button type="button" class="fd-m" id="fd-m" hidden></button> <a class="fd-cmp" id="fd-cmp" hidden></a>
      <details class="fd-x"><summary>${esc(L('À propos de ces chiffres', 'About these figures'))}</summary>
      <p class="fd-h">${esc(L('Météo prévue à mi-pistes. La neige au sol est une estimation de la neige naturelle, sans la neige de culture : en bas, les pistes enneigées artificiellement peuvent être ouvertes même à 0 cm. Neige fraîche : de maintenant au soir du jour choisi. « Neige jusqu’en bas » : au moins 10 cm en bas des pistes.', 'Weather forecast halfway up the runs. Snow on the ground is an estimate of natural snow, without artificial snow: at the bottom, runs with snowmaking can be open even at 0 cm. Fresh snow: from now to the evening of the chosen day. “Snow to the bottom”: at least 10 cm at the foot of the runs.'))}</p>
      <p class="fd-h">${esc(L('N’apparaissent pas : les stations où il pleut à mi-pistes, celles qui y ont moins de 10 cm de neige et celles que nous savons fermées. Prix : forfait adulte d’une journée en haute saison. Distances à vol d’oiseau : la route est plus longue. Votre position reste sur votre appareil.', 'Not shown: resorts with rain or less than 10 cm of snow halfway up, and those we know to be closed. Prices: adult day pass in high season. Distances are in a straight line: the road is longer. Your position stays on your device.'))}</p></details>
      <script type="application/json" id="fd-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script></section>`;
}
