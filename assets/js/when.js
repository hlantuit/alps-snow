// "When to go" and "Is the snow reliable?" in the past-winters section: weeks of the season with enough natural snow half-way up and at the
// bottom, beside the school holidays; mean number of days with enough snow at three heights. Figures: `rel` in climate.json
// (snow-days.js); holidays: data-crowd, baked by build-pages.mjs from the crowd index of scripts/holidays.mjs. No score, no "best".
import { firstDay } from './first-day.js';
import { L, fmt, zm, locale } from './i18n.js';
import { SKI_CM } from './snow-days.js';
import { SITE } from './config.js';
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const DAY = 864e5;
const date = ms => firstDay(new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms), locale());
const heights = () => [L('Bas des pistes', 'Bottom of the runs'), L('Mi-hauteur', 'Halfway up'), L('Haut du domaine', 'Top of the area')];

// runs of consecutive weeks: [[first, last], …]
const spans = ks => ks.reduce((a, k) => { const l = a.at(-1); if (l && k === l[1] + 1) l[1] = k; else a.push([k, k]); return a; }, []);
const SURE = 80, SOME = 50, QUIET = 10;

export function renderWhen(box, rel) {
  if (!box) return; if (!rel?.wk?.length) { box.hidden = true; return; } box.hidden = false;
  const c = JSON.parse(box.dataset.crowd || 'null'), from = Date.parse(c.from), n = rel.wk[1].length;
  const list = s => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(s.map(([a, b]) => L('du {0} au {1}', '{0} to {1}', date(from + a * 7 * DAY), date(from + b * 7 * DAY + 6 * DAY))));
  const all = [...Array(n).keys()], sure = all.filter(k => rel.wk[1][k] >= SURE), calm = sure.filter(k => c.v[k] <= QUIET);
  const line = calm.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10, hors des grandes vacances scolaires : <b>{0}</b>.', 'Enough natural snow halfway up in at least 8 winters out of 10, outside the main school holidays: <b>{0}</b>.', list(spans(calm)))
    : sure.length ? L('Assez de neige naturelle à mi-hauteur au moins 8 hivers sur 10 : <b>{0}</b>, mais pendant des vacances scolaires.', 'Enough natural snow halfway up in at least 8 winters out of 10: <b>{0}</b>, but during school holidays.', list(spans(sure)))
    : L('Aucune semaine n’a assez de neige naturelle à mi-hauteur 8 hivers sur 10 : la neige naturelle seule y suffit rarement.', 'No week has enough natural snow halfway up in 8 winters out of 10: natural snow alone is rarely enough here.');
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

// one line under the snowfall per winter: days with enough snow, mean of the last thirty winters. Its own chart was dropped (owner, 1 Jan 2027): at the top nearly every winter had all 136 days
export function daysText(rel) {
  const n = rel.days.map(d => fmt(Math.round(mean(d.slice(-30))), 0)), z = rel.z.map(zm);
  return L('Entre le 1er décembre et le 15 avril (136 jours), on compte en moyenne {1} jours avec au moins {0} cm de neige naturelle au sol en bas des pistes ({2}), {3} à mi-hauteur ({4}) et {5} en haut ({6}). Calcul sur les 30 derniers hivers.', 'Between 1 December and 15 April (136 days), there are on average {1} days with at least {0} cm of natural snow on the ground at the bottom of the runs ({2}), {3} halfway up ({4}) and {5} at the top ({6}). Calculated over the last 30 winters.', SKI_CM, n[0], z[0], n[1], z[1], n[2], z[2]);
}
