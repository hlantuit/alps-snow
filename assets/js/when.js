// "When to go" and "Is the snow reliable?" in the past-winters section: weeks of the season with enough natural snow half-way up and at the
// bottom, beside the school holidays; days with enough snow per winter since 1950-51 at three heights. Figures: `rel` in climate.json
// (snow-days.js); holidays: data-crowd, baked by build-pages.mjs from the crowd index of scripts/holidays.mjs. No score, no "best".
import { firstDay } from './first-day.js';
import { L, fmt, zm, locale } from './i18n.js';
import { SKI_CM } from './snow-days.js';
import { SITE } from './config.js';
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const DAY = 864e5;
const date = ms => firstDay(new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms), locale());
export const heights = () => [L('Bas des pistes', 'Bottom of the runs'), L('Mi-hauteur', 'Half-way up'), L('Haut du domaine', 'Top of the area')];

// runs of consecutive weeks: [[first, last], …]
const spans = ks => ks.reduce((a, k) => { const l = a.at(-1); if (l && k === l[1] + 1) l[1] = k; else a.push([k, k]); return a; }, []);
const SURE = 80, SOME = 50, QUIET = 10;

export function renderWhen(box, rel) {
  if (!box) return; if (!rel?.wk?.length) { box.hidden = true; return; } box.hidden = false;
  const c = JSON.parse(box.dataset.crowd || 'null'), from = Date.parse(c.from), n = rel.wk[1].length;
  const list = s => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(s.map(([a, b]) => L('du {0} au {1}', '{0} to {1}', date(from + a * 7 * DAY), date(from + b * 7 * DAY + 6 * DAY))));
  const all = [...Array(n).keys()], sure = all.filter(k => rel.wk[1][k] >= SURE), calm = sure.filter(k => c.v[k] <= QUIET);
  const line = calm.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10, hors des grandes vacances scolaires : <b>{0}</b>.', 'Enough natural snow half-way up in at least 8 winters out of 10, outside the main school holidays: <b>{0}</b>.', list(spans(calm)))
    : sure.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10 : <b>{0}</b>, mais pendant des vacances scolaires.', 'Enough natural snow half-way up in at least 8 winters out of 10: <b>{0}</b>, but during school holidays.', list(spans(sure)))
    : L('Aucune semaine n’a assez de neige naturelle à mi-hauteur 8 hivers sur 10 : la neige naturelle seule y suffit rarement.', 'No week has enough natural snow half-way up in 8 winters out of 10: natural snow alone is rarely enough here.');
  const row = (name, v, cls, word, k0 = 1) => `<div class="wh-row ${cls}"><span class="wh-n">${name}</span><span class="wh-c">${v.map((x, k) => `<i style="--v:${Math.min(1, x * k0 / 100)}" title="${date(from + k * 7 * DAY)} : ${word(x)}"></i>`).join('')}</span></div>`;
  const ten = x => L('{0} hivers sur 10', '{0} winters out of 10', fmt(x / 10, 0)), H = heights();
  // month names above the first week that starts in them
  const months = all.map(k => { const d = new Date(from + k * 7 * DAY); return k === 0 || d.getUTCMonth() !== new Date(from + (k - 1) * 7 * DAY).getUTCMonth() ? new Intl.DateTimeFormat(locale(), { month: 'short', timeZone: 'UTC' }).format(d) : ''; });
  box.innerHTML = `<h3>${L('Quand partir ?', 'When to go?')}</h3><p class="wh-line">${line}</p>
    <div class="wh" aria-hidden="true"><div class="wh-row wh-m"><span class="wh-n"></span><span class="wh-c">${months.map(m => `<em>${m}</em>`).join('')}</span></div>
    ${row(`${H[1]}<small>${zm(rel.z[1])}</small>`, rel.wk[1], 'snow', ten)}${row(`${H[0]}<small>${zm(rel.z[0])}</small>`, rel.wk[0], 'snow', ten)}
    ${row(L('Vacances scolaires', 'School holidays'), c.v, 'crowd', x => L('{0} % des visiteurs en vacances', '{0}% of visitors on holiday', fmt(x, 0)), 1.6)}</div>
    <p class="note">${L('Une case par semaine, du samedi au vendredi. Bleu clair : {0} cm de neige naturelle ou plus au sol presque tous les hivers ; sombre : rarement. Calculé pour les {1} derniers hivers, sans neige de culture ni damage. Orange : part des visiteurs habituels dont les écoles sont fermées, saison {2}.', 'One box per week, Saturday to Friday. Light blue: {0} cm of natural snow or more on the ground almost every winter; dark: rarely. Calculated for the last {1} winters, without snowmaking or grooming. Orange: share of the usual visitors whose schools are closed, season {2}.', SKI_CM, rel.n, c.season)}</p>`;
}

// text under the chart of days per winter: first thirty winters that could be tested (1961-90) against the last thirty
export function daysText(rel, i) {
  const d = rel.days[i], a = mean(d.slice(1961 - rel.y0, 1991 - rel.y0)), b = mean(d.slice(-30)), y = rel.y0 + d.length - 1, r = v => Math.round(v / 5) * 5, diff = r(a) - r(b);
  const word = Math.abs(diff) < 10 ? L('à peu près autant qu’entre 1961 et 1990', 'about the same as in 1961–1990') : diff > 0 ? L('environ {0} de moins qu’entre 1961 et 1990', 'about {0} fewer than in 1961–1990', diff) : L('environ {0} de plus qu’entre 1961 et 1990', 'about {0} more than in 1961–1990', -diff);
  return L('Jours par hiver avec {0} cm de neige naturelle ou plus, du 1ᵉʳ décembre au 15 avril (136 jours). En moyenne {1} jours de {2} à {3}, {4}.', 'Days per winter with {0} cm of natural snow or more, 1 December to 15 April (136 days). On average {1} days from {2} to {3}, {4}.', SKI_CM, r(b), y - 29, y, word);
}
