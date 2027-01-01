// What the picture of the day says (scripts/make-day-card.py): the week's headline and the date in five languages, as JSON; the same rules as /previsions-neige/.
import { LANGS, LOCALE, Lin, loadDict } from '../assets/i18n/index.js';
import { firstDay } from '../assets/js/first-day.js';
for (const l of LANGS) await loadDict(l);
const { ALL_DOMAINS } = await import('../assets/js/config.js');
const { snowRows } = await import('./snow-ranking.mjs'), { forecastRows, weekHead } = await import('./forecast-page.mjs');
const snow = snowRows(ALL_DOMAINS), w = snow.rows.length >= 20 ? forecastRows(snow) : null;
if (!w || w.rows.length < 20 || w.dates.length < 6) { console.error('not enough fresh figures'); process.exit(1); }
const out = {}; for (const lang of LANGS) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), fmt = o => firstDay(new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(snow.time)), lang);
  out[lang] = { head: weekHead(w, lang).head, date: fmt({ weekday: 'long', day: 'numeric', month: 'long' }), key: L('Neige fraîche sur 3 jours, en cm', 'Fresh snow over 3 days, in cm') };
}
console.log(JSON.stringify(out));
