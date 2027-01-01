// The day chosen in the strip, right under it (owner, 31 Dec 2026): its snow and warnings in words, then morning / midday / afternoon, at the top and in the village: weather, temperature,
// new snow, gusts in both places (owner, 26-27 Dec 2026; peak = the gusts at the top, summit-wind.js). Same blended forecast as the rest of the page; the hours of a slot are those ending in it.
import { L, fmt, zm, locale } from './i18n.js';
import { snowRange, RANGE_DAYS } from './snow-range.js';
import { dayWx, parisHour, rainOf, SKI_FROM, SKI_TO, peakGust, chill, FROST, STRONG, STORM } from './run-weather.js';

const HOUR = 3600e3, DAYS = 7, SLOTS = [[SKI_FROM, 12], [12, 14], [14, SKI_TO]];
const sum = (rows, k) => rows.reduce((a, x) => a + (x[k] || 0), 0);
const round5 = v => Math.round(v / 5) * 5;

// The day opened: the visitor's (key 'YYYY-MM-DD'), else today while three hours of skiing are left, else tomorrow. The strip and the map open on the same one.
export const skiDay = (days, now, key) => { const l = days.slice(0, DAYS); return l.find(x => x.key === key) || l.find(w => now < w.start + (SKI_TO - 3) * HOUR) || l[0]; };
// cons = { z: hourly rows }, days = dayWindows(); fresh(day) = { top, base } in cm, the strip's own figures; icon(k), name(k) of a weather; cloudNote(day) = sentence or ''; key = the day chosen
export function renderDayTable(say, { now, cons, days, top, base, icon, name, cloudNote, seaTop = () => null, key, peak, fresh }) {
  const w = say && skiDay(days, now, key); if (!w) return;
  const rows = (z, from, to) => (cons[z] || []).filter(x => x.n && x.time > w.start + from * HOUR && x.time <= w.start + to * HOUR);
  const past = ([, b]) => w.d === 0 && now >= w.start + b * HOUR, cls = (...c) => { const t = c.filter(Boolean).join(' '); return t ? ` class="${t}"` : ''; }; // a slot that is over is shown pale
  const grey = (seaTop(w) ?? 0) > base; // the village lies in the sea of clouds
  const gust = s => { const v = rows(base, ...s).map(x => x.gust).filter(x => x !== null && x !== undefined); return v.length ? Math.max(...v) : null; }, gusts = SLOTS.map(gust);
  const high = SLOTS.map(s => peakGust(peak, rows(top, ...s))), hs = SLOTS.map((s, i) => (past(s) ? null : high[i])).filter(v => v !== null), blow = hs.length ? round5(Math.max(...hs)) : 0;
  const cmOf = (z, a, b) => Math.round(sum(rows(z, a, b), 'cm'));
  const f = fresh(w), dT = Math.round(f.top), dB = Math.round(f.base);
  const range = v => { const r = snowRange(v, w.d); return r ? ` <span class="rg">${fmt(r[0], 0)}–${fmt(r[1], 0)}</span>` : ''; }; // 8 times in 10
  const long = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(w.label)).replace(/ 1 (?=janvier|février|mars|avril|mai|novembre|décembre)/, ' 1er ');
  const wetH = (cons[base] || []).filter(x => x.n && x.time > w.from && x.time <= w.end && (x.p || 0) > 0.2 && x.line !== null), sp = wetH.reduce((t, x) => t + x.p, 0), h100 = v => Math.round(v / 100) * 100, [lo, hi] = sp ? [Math.min, Math.max].map(f => h100(f(...wetH.map(x => x.line)))) : [null, null], top1 = hi !== null && wetH.reduce((a, x) => (x.line > a.line ? x : a));
  // rain that no box shows: too little in each of them, or outside ski hours
  const wet = (a, b) => rows(base, a, b).filter(x => x.time > w.from).reduce((t, x) => t + rainOf(x), 0), parts = [wet(0, SKI_FROM), wet(SKI_FROM, SKI_TO), wet(SKI_TO, 24)], most = parts.indexOf(Math.max(...parts));
  const boxed = SLOTS.some(s => rows(base, ...s).length && ['rain', 'mixed'].includes(dayWx(rows(base, ...s), 0.5))), drops = Math.round(parts[0] + parts[1] + parts[2]) >= 1 && !boxed;
  const cloud = cloudNote(w), some = dT >= 1 || dB >= 1;
  const share = (v, total) => { // whole centimetres with the right sum
    const all = v.reduce((x, y) => x + y, 0) || 1, q = v.map(x => x / all * total), n = q.map(Math.floor);
    for (let miss = total - n.reduce((x, y) => x + y, 0); miss > 0; miss--) { const i = q.map((x, k) => x - n[k]).reduce((m, x, k, r) => (x > r[m] ? k : m), 0); n[i]++; q[i] = n[i]; }
    return n;
  };
  const part = ([a, b]) => (a === 0 ? L('Avant {0} h', 'Before {0}:00', b) : L('Après {0} h', 'After {0}:00', a));
  const none = `<p>${w.d === 0 ? L('Aucune neige fraîche attendue d’ici minuit.', 'No fresh snow to come today.') : Math.max(f.top, f.base) >= 0.2 ? L('Presque pas de neige fraîche.', 'Hardly any fresh snow.') : L('Pas de neige fraîche.', 'No fresh snow.')}</p>`;
  // one table in the order of the day, a place per column (owner, 1 Jan 2027: first on phones, then, from the mockups, on every screen); gusts once, the strongest of the ski hours
  const spread = (z, total) => { const part = ([a, b]) => sum(rows(z, a, b).filter(x => x.time > w.from), 'cm'); return share([[0, SKI_FROM], ...SLOTS, [SKI_TO, 24]].map(part), total); }, aT = spread(top, dT), aB = spread(base, dB);
  const small = (z, s, i, n) => {
    const r = rows(z, ...s), over = past(s); if (!r.length) return `<td${cls(over && 'past')}>–</td>`;
    const c = over ? Math.round(sum(r, 'cm')) : n[i + 1], v = dayWx(r, 0.5), sky = grey && z === base && (v === 'sun' || v === 'part') ? 'cloud' : v, k = c < 1 || sky === 'snow' ? sky : sky === 'rain' || sky === 'mixed' ? 'mixed' : 'snow'; // never 'cloudy, +1 cm'
    return `<td${cls(over && 'past')}><span class="wl">${k ? `<svg class="wx" viewBox="0 0 16 16" role="img" aria-label="${name(k)}">${icon(k)}</svg>` : ''}<b>${fmt(Math.round(sum(r, 't') / r.length) || 0, 0)}°</b>${c >= 1 ? ` <span class="cm">+${fmt(c, 0)}</span>` : ''}</span></td>`;
  };
  const most7 = v => { const q = v.filter((x, i) => x !== null && !past(SLOTS[i])); return q.length ? round5(Math.max(...q)) : null; }, gT = most7(high), gB = most7(gusts);
  const edge = (i, label) => (aT[i] || aB[i] ? `<tr><th scope="row">${label}</th>${[aT[i], aB[i]].map(v => `<td>${v ? `<span class="cm">+${fmt(v, 0)}</span>` : '–'}</td>`).join('')}</tr>` : '');
  const table = `${some ? '' : none}<table><thead><tr><td></td><th scope="col">${L('En haut', 'At the top')}<small>${zm(top)}</small></th><th scope="col">${L('Au village', 'In the village')}<small>${zm(base)}</small></th></tr></thead><tbody>${edge(0, part([0, SKI_FROM]))}
    ${SLOTS.map((s, i) => `<tr><th scope="row"${cls(past(s) && 'past')}>${L('{0}–{1} h', '{0}:00–{1}:00', ...s)}</th>${small(top, s, i, aT)}${small(base, s, i, aB)}</tr>`).join('')}${edge(4, part([SKI_TO, 24]))}
    ${some ? `<tr class="all"><th scope="row">${w.d === 0 ? L('Neige d’ici minuit, cm', 'Snow by midnight, cm') : L('Neige du jour, cm', 'Snow that day, cm')}</th><td><b class="sn">${fmt(dT, 0)}</b>${range(f.top)}</td><td><b class="sn">${fmt(dB, 0)}</b>${range(f.base)}</td></tr>` : ''}
    ${gT === null && gB === null ? '' : `<tr><th scope="row">${L('Rafales, km/h', 'Gusts, km/h')}</th><td${cls(gT >= STRONG && 'warn-n')}>${gT === null ? '–' : fmt(gT, 0)}</td><td${cls(gB >= 50 && 'hard')}>${gB === null ? '–' : fmt(gB, 0)}</td></tr>`}</tbody></table>`;
  const nT = cmOf(top, SKI_TO - 24, SKI_FROM), nB = cmOf(base, SKI_TO - 24, SKI_FROM);
  const wind = blow >= STORM ? L('Vent très fort en haut : des remontées peuvent fermer.', 'Very strong wind at the top: lifts may close.') : blow >= STRONG ? L('Vent fort en haut : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top: the highest lifts may close.') : '';
  // what makes a storm day dangerous up there: no visibility, and the cold with the wind
  const up = SLOTS.filter(s => !past(s)).flatMap(s => rows(top, ...s)), cold = chill(peak, up), white = up.some(x => (x.cm || 0) >= 0.3 && (peak?.get(x.time) ?? 0) >= 50);
  const risk = [white ? L('Très mauvaise visibilité par moments en haut', 'Very poor visibility at times at the top') : '',
    cold !== null && cold <= FROST ? L('Ressenti {0} °C en haut : risque de gelures', 'Feels like {0} °C at the top: risk of frostbite', fmt(round5(cold), 0)) : ''].filter(Boolean);
  const lines = [...risk,
    w.d === 0 && now >= w.start + SKI_FROM * HOUR && nT >= 1 ? L('Nuit dernière : environ {0} cm en haut, {1} cm au village (calculé)', 'Last night: about {0} cm at the top, {1} cm in the village (calculated)', fmt(nT, 0), fmt(nB, 0)) : '',
    !drops ? '' : most === 0 ? L('Pluie au village avant 9 h', 'Rain in the village before 9:00') : most === 1 ? L('Un peu de pluie par moments au village', 'A little rain at times in the village') : L('Pluie au village après 17 h', 'Rain in the village after 17:00'),
    // over the day, not one mean: the line of 9:00 and that of the evening can be 600 m apart
    hi === null ? '' : hi - lo < 300 ? L('Limite pluie-neige vers {0} m', 'Rain–snow line at about {0} m', fmt(h100((lo + hi) / 2))) : L('Limite pluie-neige : de {0} à {1} m, au plus haut vers {2} h', 'Rain–snow line: {0} to {1} m, highest around {2}:00', fmt(lo), fmt(hi), parisHour(top1.time) || 24), cloud ? `${cloud.charAt(0).toUpperCase()}${cloud.slice(1)}` : '',
    w.d > RANGE_DAYS && some ? L('Quantité encore très incertaine', 'The amount is still very uncertain') : w.d >= 3 ? L('Les horaires peuvent encore changer', 'The hours can still change') : ''].filter(Boolean);
  say.innerHTML = `<h3>${long}</h3><div class="day-table">${table}</div>${wind ? `<p class="warn">${wind}</p>` : ''}${lines.length ? `<ul class="tags">${lines.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
}
