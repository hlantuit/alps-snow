// The two lasting sentences of the past winters: the weeks with enough natural snow, the days per winter. Shared by the page (when.js) and by
// the text written into the HTML for search engines (about() in build-pages.mjs). L: the page's language function; loc: its locale.
import { firstDay } from './first-day.js';
import { SKI_CM } from './snow-days.js';
const DAY = 864e5, SURE = 80, QUIET = 10;
// runs of consecutive weeks: [[first, last], …]
const spans = ks => ks.reduce((a, k) => { const l = a.at(-1); if (l && k === l[1] + 1) l[1] = k; else a.push([k, k]); return a; }, []);

// rel: climate.json; c: the school-holiday index { from, v }
export function whenLine(L, loc, rel, c) {
  const from = Date.parse(c.from), date = ms => firstDay(new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms), loc);
  const list = s => new Intl.ListFormat(loc, { type: 'conjunction' }).format(s.map(([a, b]) => L('du {0} au {1}', '{0} to {1}', date(from + a * 7 * DAY), date(from + b * 7 * DAY + 6 * DAY))));
  const sure = [...Array(rel.wk[1].length).keys()].filter(k => rel.wk[1][k] >= SURE), calm = sure.filter(k => c.v[k] <= QUIET);
  return calm.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10, hors des grandes vacances scolaires : <b>{0}</b>.', 'Enough natural snow halfway up in at least 8 winters out of 10, outside the main school holidays: <b>{0}</b>.', list(spans(calm)))
    : sure.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10 : <b>{0}</b>, mais pendant des vacances scolaires.', 'Enough natural snow halfway up in at least 8 winters out of 10: <b>{0}</b>, but during school holidays.', list(spans(sure)))
    : L('Aucune semaine n’a assez de neige naturelle à mi-hauteur 8 hivers sur 10 : la neige naturelle seule y suffit rarement.', 'No week has enough natural snow halfway up in 8 winters out of 10: natural snow alone is rarely enough here.');
}

// days with enough snow, mean of the last thirty winters. Its own chart was dropped (owner, 1 Jan 2027): at the top nearly every winter had all 136 days
export function daysLine(L, loc, rel) {
  const f = v => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(v).replace(/\u202f/g, '\u00a0'), mean = a => a.reduce((s, v) => s + v, 0) / a.length, n = rel.days.map(d => f(mean(d.slice(-30)))), z = rel.z.map(v => `${f(v)} m`);
  return L('Entre le 1er décembre et le 15 avril (136 jours), on compte en moyenne {1} jours avec au moins {0} cm de neige naturelle au sol en bas des pistes ({2}), {3} à mi-hauteur ({4}) et {5} en haut ({6}). Calcul sur les 30 derniers hivers.', 'Between 1 December and 15 April (136 days), there are on average {1} days with at least {0} cm of natural snow on the ground at the bottom of the runs ({2}), {3} halfway up ({4}) and {5} at the top ({6}). Calculated over the last 30 winters.', SKI_CM, n[0], z[0], n[1], z[1], n[2], z[2]);
}
