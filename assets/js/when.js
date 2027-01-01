// "When to go" and "Is the snow reliable?" in the past-winters section: weeks of the season with enough natural snow half-way up and at the
// bottom, beside the school holidays; mean number of days with enough snow at three heights. Figures: `rel` in climate.json
// (snow-days.js); holidays: data-crowd, baked by build-pages.mjs from the crowd index of scripts/holidays.mjs. No score, no "best".
import { firstDay } from './first-day.js';
import { L, fmt, zm, locale } from './i18n.js';
import { SKI_CM } from './snow-days.js';
import { whenLine, daysLine } from './when-text.js';
import { SITE } from './config.js';
const DAY = 864e5;
const date = ms => firstDay(new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms), locale());
const heights = () => [L('Bas des pistes', 'Bottom of the runs'), L('Mi-hauteur', 'Halfway up'), L('Haut du domaine', 'Top of the area')];

export function renderWhen(box, rel) {
  if (!box) return; if (!rel?.wk?.length) { box.hidden = true; return; } box.hidden = false;
  const c = JSON.parse(box.dataset.crowd || 'null'), from = Date.parse(c.from), n = rel.wk[1].length;
  const all = [...Array(n).keys()], line = whenLine(L, locale(), rel, c);
  // snow: five plain steps and the number of winters in the box (a continuous tint made 7 to 10 winters look alike; owner, 1 Jan 2027). Rounded down: "8" is 8 or more, as in the sentence
  const win = x => Math.floor(x / 10), step = n => n >= 10 ? 5 : n >= 8 ? 4 : n >= 5 ? 3 : n >= 3 ? 2 : 1;
  const row = (name, v, cls, word, k0 = 1) => `<div class="wh-row ${cls}"><span class="wh-n">${name}</span><span class="wh-c">${v.map((x, k) => `<i ${cls === 'snow' ? `class="w${step(win(x))}"` : `style="--v:${Math.min(1, x * k0 / 100)}"`} title="${date(from + k * 7 * DAY)} : ${word(x)}">${cls === 'snow' ? win(x) : ''}</i>`).join('')}</span></div>`;
  const ten = x => L('{0} hivers sur 10', '{0} winters out of 10', fmt(win(x), 0)), H = heights();
  // month names above the first week that starts in them
  const months = all.map(k => { const d = new Date(from + k * 7 * DAY); return k === 0 || d.getUTCMonth() !== new Date(from + (k - 1) * 7 * DAY).getUTCMonth() ? new Intl.DateTimeFormat(locale(), { month: 'short', timeZone: 'UTC' }).format(d) : ''; });
  box.innerHTML = `<h3>${L('Quand partir ?', 'When to go?')}</h3><p class="wh-line">${line}</p>
    <div class="wh" aria-hidden="true"><div class="wh-row wh-m"><span class="wh-n"></span><span class="wh-c">${months.map(m => `<em>${m}</em>`).join('')}</span></div>
    ${row(`${H[1]}<small>${zm(rel.z[1])}</small>`, rel.wk[1], 'snow', ten)}${row(`${H[0]}<small>${zm(rel.z[0])}</small>`, rel.wk[0], 'snow', ten)}
    ${row(L('Vacances scolaires', 'School holidays'), c.v, 'crowd', x => L('{0} % des visiteurs en vacances', '{0}% of visitors on holiday', fmt(x, 0)), 1.6)}</div>
    <p class="note">${L('Une case par semaine, du samedi au vendredi. Le chiffre : sur 10 hivers, combien ont eu cette semaine-là au moins {0} cm de neige naturelle au sol ; plus le bleu est clair, plus c’est fréquent. Calculé pour les {1} derniers hivers, sans neige de culture ni damage. Orange : part des visiteurs habituels dont les écoles sont fermées, saison {2}.', 'One box per week, Saturday to Friday. The figure: out of 10 winters, how many had at least {0} cm of natural snow on the ground that week; the lighter the blue, the more often. Calculated for the last {1} winters, without snowmaking or grooming. Orange: share of the usual visitors whose schools are closed, season {2}.', SKI_CM, rel.n, c.season)}</p>`;
}

export const daysText = rel => daysLine(L, locale(), rel);
