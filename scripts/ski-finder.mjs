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
const SAME = { 'verbier-4-vallees': '4-vallees', laax: 'flims-laax', engelberg: 'engelberg-titlis', kitzbuehel: 'kitzski', serfaus: 'serfaus-fiss-ladis', garmisch: 'garmisch-classic', oberstdorf: 'oberstdorf-kleinwalsertal' };

function prices() {
  const out = {}, F = read('assets/data/pass-prices.json')?.passes || [], W = read('assets/data/pass-prices-world.json');
  for (const x of W?.passes || []) { const r = x.currency === 'EUR' ? 1 : W.fx.rates[x.currency]; if (x.amount != null && r) out[SAME[x.id] || x.id] = { eur: x.amount / r, ...(x.currency === 'EUR' ? {} : { cur: x.currency, own: x.amount }) }; }
  for (const x of F) if (x.price != null) for (const id of [x.id, ...(x.also || [])]) out[id] = { eur: x.price };
  return out;
}

// the day's weather at height z: rain or snow by the rain-snow line of the wet hours, as the profile's own weather is the village's or the top's
const weather = (fc, d, z) => { const w = wxAt(fc, d, z); return !d.line || !['snow', 'mixed', 'rain'].includes(w) ? w : d.line[1] <= z ? 'snow' : d.line[0] > z ? 'rain' : 'mixed'; };
let ROWS;
export function finderRows(snow, now = Date.now()) {
  if (ROWS) return ROWS;
  const P = prices(); ROWS = [];
  for (const r of snow.rows) {
    const z = r.h[1], ps = r.ps.filter(p => p.fc?.days?.length); if (!ps.length) continue;
    const dates = ps[0].fc.days.map(x => x.date).filter(d => ps.every(p => p.fc.days.some(x => x.date === d)));
    const sum = ps.map(() => 0), days = dates.map(date => {
      const D = ps.map(p => p.fc.days.find(x => x.date === date)); D.forEach((d, i) => { sum[i] += fcAt(ps[i].fc, d.cm, z); });
      const wx = D.map((d, i) => weather(ps[i].fc, d, z)).filter(Boolean), often = [...new Set(wx)].sort((a, b) => wx.filter(x => x === b).length - wx.filter(x => x === a).length)[0] || null;
      return [date, often, Math.max(...D.map(d => d.gust)), Math.round(mean(D.map((d, i) => fcAt(ps[i].fc, d.t1, z)))), Math.round(mean(sum))]; // fresh snow: from now to the end of that day
    });
    const o = read(`${r.d.id}/data/open.json`), known = o && now - Date.parse(o.at) < 30 * HOUR, p = P[r.d.id];
    ROWS.push({ d: r.d, z: Math.round(z / 10) * 10, cm: Math.round(r.cm[1]), days, closed: !!known && !o.open.length && !o.part.length && !o.plan.length && o.closed.length > 0, price: p || null });
  }
  return ROWS;
}

export function finderSection({ esc, lang, link, snow }) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), rows = finderRows(snow); if (rows.length < 20) return '';
  const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c), c = r => r.d.country || 'FR';
  const cs = [...new Set(rows.map(c))].map(x => [x, land(x)]).sort((a, b) => a[1].localeCompare(b[1], lang));
  const data = { loc: LOCALE[lang], land: Object.fromEntries(cs), rows: rows.map(r => [r.d.name, c(r), link(r.d), r.z, r.cm, r.closed ? 1 : 0, r.price ? Math.round(r.price.eur * 10) / 10 : null, r.price?.cur ? [r.price.cur, r.price.own] : 0, r.days]), t: {
    today: L('Aujourd’hui', 'Today'), tomorrow: L('Demain', 'Tomorrow'),
    sun: L('Du soleil', 'Sunny'), part: L('Des éclaircies', 'Sunny spells'), cloud: L('Nuageux', 'Cloudy'), snow: L('Il neige', 'Snowfall'), mixed: L('Neige et pluie mêlées', 'Snow and rain mixed'),
    calm: L('peu de vent', 'little wind'), windy: L('du vent, rafales à {0} km/h', 'windy, gusts of {0} km/h'), storm: L('vent très fort, rafales à {0} km/h', 'very strong wind, gusts of {0} km/h'),
    ground: L('{0} cm de neige à mi-pistes ({1} m)', '{0} cm of snow half-way up ({1} m)'), fresh: L('+{0} cm d’ici {1} soir', '+{0} cm by {1} evening'),
    price: L('Forfait journée {0}', 'Day pass {0}'), noprice: L('Prix du forfait inconnu', 'Pass price not known'),
    byFresh: L('Le plus de neige fraîche d’abord.', 'Most fresh snow first.'), byDepth: L('Le plus de neige au sol d’abord.', 'Most snow on the ground first.'), bySun: L('Les plus ensoleillées d’abord, puis selon la neige.', 'The sunniest first, then by snow.'),
    count: L('{0} stations correspondent.', '{0} resorts match.'), one: L('Une station correspond.', 'One resort matches.'), none: L('Aucune station ne réunit tout cela ce jour-là. Retirez un critère, ou essayez un autre jour.', 'No resort has all of this on that day. Remove a wish, or try another day.'),
    more: L('En voir plus', 'Show more') } };
  const chip = (k, t) => `<button type="button" data-k="${k}" aria-pressed="false">${esc(t)}</button>`;
  return `<section class="finder" id="ski" hidden><h2>${esc(L('Où skier demain ?', 'Where to ski tomorrow?'))}</h2>
      <div class="fd-c"><div class="fd-g" id="fd-day" role="group" aria-label="${esc(L('Le jour', 'The day'))}"></div>
      <div class="fd-g" id="fd-want" role="group" aria-label="${esc(L('Ce qui compte pour vous', 'What matters to you'))}">${chip('fresh', L('Neige fraîche', 'Fresh snow'))}${chip('sun', L('Soleil', 'Sun'))}${chip('calm', L('Peu de vent', 'Little wind'))}</div>
      <label>${esc(L('Pays', 'Country'))} <select id="fd-land"><option value="">${esc(L('Tous', 'All'))}</option>${cs.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('')}</select></label>
      <label>${esc(L('Forfait', 'Day pass'))} <select id="fd-max"><option value="">${esc(L('Tous les prix', 'Any price'))}</option>${[50, 60, 70, 80].map(v => `<option value="${v}">${esc(L('jusqu’à {0} €', 'up to €{0}', v))}</option>`).join('')}</select></label></div>
      <p class="fd-n" id="fd-n" aria-live="polite"></p><ol class="fd-r" id="fd-r"></ol><button type="button" class="fd-m" id="fd-m" hidden></button>
      <p class="fd-h">${esc(L('Météo et neige prévues à mi-pistes. Ne sont pas montrées : les stations où il pleut à mi-pistes, celles qui y ont moins de 10 cm de neige et celles que nous savons fermées. Prix : forfait adulte d’une journée en haute saison.', 'Forecast weather and snow half-way up the runs. Not shown: resorts with rain or less than 10 cm of snow half-way up, and those we know to be closed. Prices: adult day pass in high season.'))}</p>
      <script type="application/json" id="fd-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script></section>`;
}
