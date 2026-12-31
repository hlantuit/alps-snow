// The day chosen in the strip, right under it (owner, 31 Dec 2026): its snow and warnings in words, then morning / midday / afternoon, at the top and in the village: weather, temperature,
// new snow, gusts in both places (owner, 26-27 Dec 2026; peak = the gusts at the top, summit-wind.js). Same blended forecast as the rest of the page; the hours of a slot are those ending in it.
import { L, fmt, zm, locale } from './i18n.js';
import { snowRange, RANGE_DAYS } from './snow-range.js';
import { dayWx, rainOf, SKI_FROM, SKI_TO, peakGust, STRONG, STORM } from './run-weather.js';

const HOUR = 3600e3, DAYS = 7, SLOTS = [[SKI_FROM, 12], [12, 14], [14, SKI_TO]];
const sum = (rows, k) => rows.reduce((a, x) => a + (x[k] || 0), 0);
const round5 = v => Math.round(v / 5) * 5;
const deg = v => `${fmt(Math.round(v) || 0, 0)} °C`; // || 0: no '-0'

// The day opened: the visitor's (key 'YYYY-MM-DD'), else today while three hours of skiing are left, else tomorrow. The strip and the map open on the same one.
export const skiDay = (days, now, key) => { const l = days.slice(0, DAYS); return l.find(x => x.key === key) || l.find(w => now < w.start + (SKI_TO - 3) * HOUR) || l[0]; };
// cons = { z: hourly rows }, days = dayWindows(); fresh(day) = { top, base } in cm, the strip's own figures; icon(k), name(k) of a weather; cloudNote(day) = sentence or ''; key = the day chosen
export function renderDayTable(el, say, { now, cons, days, top, base, icon, name, cloudNote, seaTop = () => null, key, peak, fresh }) {
  const w = el && skiDay(days, now, key); if (!w) return;
  const rows = (z, from, to) => (cons[z] || []).filter(x => x.n && x.time > w.start + from * HOUR && x.time <= w.start + to * HOUR);
  const past = ([, b]) => w.d === 0 && now >= w.start + b * HOUR, cls = (...c) => { const t = c.filter(Boolean).join(' '); return t ? ` class="${t}"` : ''; }; // a slot that is over is shown pale
  const grey = (seaTop(w) ?? 0) > base; // the village lies in the sea of clouds
  const cell = (z, [a, b]) => {
    const r = rows(z, a, b); if (!r.length) return `<td${cls(past([a, b]) && 'past')}>–</td>`;
    const cm = Math.round(sum(r, 'cm')), wx = (v => (grey && z === base && (v === 'sun' || v === 'part') ? 'cloud' : v))(dayWx(r, 0.5)), k = cm < 1 || wx === 'snow' ? wx : wx === 'rain' || wx === 'mixed' ? 'mixed' : 'snow'; // never 'cloudy, +1 cm'
    return `<td${cls(past([a, b]) && 'past')}>${k ? `<svg class="wx" viewBox="0 0 16 16" aria-hidden="true">${icon(k)}</svg>` : ''}<b>${deg(sum(r, 't') / r.length)}</b><small>${[k ? name(k) : '', cm >= 1 ? `<span class="cm">+${fmt(cm, 0)} cm</span>` : ''].filter(Boolean).join(' ')}</small></td>`;
  };
  const gust = s => { const v = rows(base, ...s).map(x => x.gust).filter(x => x !== null && x !== undefined); return v.length ? Math.max(...v) : null; }, gusts = SLOTS.map(gust);
  const high = SLOTS.map(s => peakGust(peak, rows(top, ...s))), hs = SLOTS.map((s, i) => (past(s) ? null : high[i])).filter(v => v !== null), blow = hs.length ? round5(Math.max(...hs)) : 0;
  const gustRow = (place, v, hard) => `<tr class="w"><th scope="row">${L('Rafales', 'Gusts')}<small>${place}</small></th>${v.map((x, i) => `<td${cls(x !== null && round5(x) >= hard && 'hard', past(SLOTS[i]) && 'past')}>${x === null ? '–' : L('{0} km/h', '{0} km/h', fmt(round5(x), 0))}</td>`).join('')}</tr>`;
  const cmOf = (z, a, b) => Math.round(sum(rows(z, a, b), 'cm')), nT = cmOf(top, SKI_TO - 24, SKI_FROM), nB = cmOf(base, SKI_TO - 24, SKI_FROM), eT = cmOf(top, SKI_TO, 24), eB = cmOf(base, SKI_TO, 24);
  const f = fresh(w), dT = Math.round(f.top), dB = Math.round(f.base), wday = ms => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(ms));
  const range = v => { const r = snowRange(v, w.d); return r ? ` (${fmt(r[0], 0)}–${fmt(r[1], 0)})` : ''; }; // 8 times in 10
  const long = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(w.label)).replace(/ 1 (?=janvier|février|mars|avril|mai|novembre|décembre)/, ' 1er ');
  const wetH = (cons[base] || []).filter(x => x.n && x.time > w.from && x.time <= w.end && (x.p || 0) > 0.2 && x.line !== null), sp = wetH.reduce((t, x) => t + x.p, 0), line = sp ? wetH.reduce((t, x) => t + x.p * x.line, 0) / sp : null;
  // rain that no box shows: too little in each of them, or outside ski hours
  const wet = (a, b) => rows(base, a, b).filter(x => x.time > w.from).reduce((t, x) => t + rainOf(x), 0), parts = [wet(0, SKI_FROM), wet(SKI_FROM, SKI_TO), wet(SKI_TO, 24)], most = parts.indexOf(Math.max(...parts));
  const boxed = SLOTS.some(s => rows(base, ...s).length && ['rain', 'mixed'].includes(dayWx(rows(base, ...s), 0.5))), drops = Math.round(parts[0] + parts[1] + parts[2]) >= 1 && !boxed;
  const cloud = cloudNote(w), some = dT >= 1 || dB >= 1;
  const amount = !some ? (w.d === 0 ? L('Pas de neige fraîche à venir aujourd’hui.', 'No fresh snow to come today.') : Math.max(f.top, f.base) >= 0.2 ? L('Presque pas de neige fraîche.', 'Hardly any fresh snow.') : L('Pas de neige fraîche.', 'No fresh snow.'))
    : (w.d === 0 ? L('Encore à venir aujourd’hui : <b>{0} cm</b>{2} en haut, <b>{1} cm</b>{3} au village', 'Still to come today: <b>{0} cm</b>{2} at the top, <b>{1} cm</b>{3} in the village', fmt(dT, 0), fmt(dB, 0), range(f.top), range(f.base))
      : L('<b>{0} cm</b>{2} de neige fraîche en haut, <b>{1} cm</b>{3} au village', '<b>{0} cm</b>{2} of fresh snow at the top, <b>{1} cm</b>{3} in the village', fmt(dT, 0), fmt(dB, 0), range(f.top), range(f.base)));
  const lines = [
    blow >= STORM ? `<b>${L('Vent très fort en haut : des remontées peuvent fermer.', 'Very strong wind at the top: lifts may close.')}</b>` : blow >= STRONG ? `<b>${L('Vent fort en haut : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top: the highest lifts may close.')}</b>` : '',
    // a day's snow often falls outside the hours of the table
    [nT < (some ? 1 : 2) ? '' : w.d === 0 && now >= w.start + SKI_FROM * HOUR ? L('Tombé avant l’ouverture ({0} {1} h – {2} h) : environ {3} cm en haut, {4} cm au village.', 'Fell before the lifts opened ({0} {1}:00 to {2}:00): about {3} cm at the top, {4} cm in the village.', wday(w.label - 24 * HOUR), SKI_TO, SKI_FROM, fmt(nT, 0), fmt(nB, 0)) : L('Avant l’ouverture ({0} {1} h – {2} h) : {3} cm en haut, {4} cm au village.', 'Before the lifts open ({0} {1}:00 to {2}:00): {3} cm at the top, {4} cm in the village.', wday(w.label - 24 * HOUR), SKI_TO, SKI_FROM, fmt(nT, 0), fmt(nB, 0)),
      eT >= 1 ? L('Après {0} h : {1} cm en haut, {2} cm au village.', 'After {0}:00: {1} cm at the top, {2} cm in the village.', SKI_TO, fmt(eT, 0), fmt(eB, 0)) : ''].filter(Boolean).join(' '),
    [!drops ? '' : most === 0 ? L('Pluie au village avant 9 h.', 'Rain in the village before 9:00.') : most === 1 ? L('Un peu de pluie par moments au village.', 'A little rain at times in the village.') : L('Pluie au village le soir, après 17 h.', 'Rain in the village in the evening, after 17:00.'),
      line !== null ? L('Limite pluie-neige vers {0} m.', 'Rain–snow line at about {0} m.', fmt(Math.round(line / 100) * 100)) : '', cloud ? `${cloud.charAt(0).toUpperCase()}${cloud.slice(1)}.` : ''].filter(Boolean).join(' '),
    w.d > RANGE_DAYS && some ? L('Quantité encore très incertaine.', 'The amount is still very uncertain.') : w.d >= 3 ? L('À cette échéance, les heures peuvent encore changer.', 'This far ahead, the hours can still change.') : ''].filter(Boolean);
  say.innerHTML = `<h3>${long}</h3><p class="big">${amount}</p>${lines.map(x => `<p>${x}</p>`).join('')}`;
  el.innerHTML = `<table><caption>${w.d === 0 ? L('Aujourd’hui, du matin au soir', 'Today, by time of day') : L('{0}, du matin au soir', '{0}, by time of day', wday(w.label))}</caption><thead><tr><td></td>${[L('Matin', 'Morning'), L('Midi', 'Midday'), L('Après-midi', 'Afternoon')].map((x, i) => `<th scope="col">${x}<small>${L('{0}–{1} h', '{0}:00–{1}:00', ...SLOTS[i])}</small></th>`).join('')}</tr></thead>
    <tbody><tr><th scope="row">${L('En haut', 'At the top')}<small>${zm(top)}</small></th>${SLOTS.map(s => cell(top, s)).join('')}</tr>
    <tr><th scope="row">${L('Au village', 'In the village')}<small>${zm(base)}</small></th>${SLOTS.map(s => cell(base, s)).join('')}</tr>
    ${high.some(v => v !== null) ? gustRow(L('en haut', 'at the top'), high, STRONG) : ''}${gustRow(L('au village', 'in the village'), gusts, 50)}</tbody></table>`;
}
