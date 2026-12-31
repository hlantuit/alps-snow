// "Your ski day": one day at a glance beside the bulletin, morning / midday / afternoon, at the top and in the village: weather, temperature,
// new snow, gusts in both places (owner, 26-27 Dec 2026; peak = the gusts at the top, summit-wind.js). Same blended forecast as the rest of the page; the hours of a slot are those ending in it.
import { L, fmt, zm, locale } from './i18n.js';
import { snowRange } from './snow-range.js';
import { dayWx, rainOf, SKI_FROM, SKI_TO, peakGust, STRONG, STORM } from './run-weather.js';

const HOUR = 3600e3, DAYS = 6, SLOTS = [[SKI_FROM, 12], [12, 14], [14, SKI_TO]];
const sum = (rows, k) => rows.reduce((a, x) => a + (x[k] || 0), 0);
const round5 = v => Math.round(v / 5) * 5;
const deg = v => `${fmt(Math.round(v) || 0, 0)} °C`; // || 0: no '-0'

// The days shown, and the one opened: the visitor's (key 'YYYY-MM-DD'), else today while three hours of skiing are left, else tomorrow. The map opens on the same one.
const shown = (days, now, key) => days.slice(0, DAYS).filter(w => now < w.start + (SKI_TO - 3) * HOUR || w.key === key && w.d > 0);
export const skiDay = (days, now, key) => { const l = shown(days, now, key); return l.find(x => x.key === key) || l[0]; };
// cons = { z: hourly rows }, days = dayWindows(); icon(k), name(k) of a weather; cloudNote(day) = sentence or ''; key = the day chosen; onDay(day) when one is tapped
export function renderDayTable(el, { now, cons, days, top, base, icon, name, cloudNote, seaTop = () => null, key, onDay, peak }) {
  if (!el) return;
  const list = shown(days, now, key), w = skiDay(days, now, key); if (!w) { el.hidden = true; return; }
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
  const label = x => (x.d === 0 ? L('Aujourd’hui', 'Today') : x.d === 1 ? L('Demain', 'Tomorrow') : new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(x.label)).replace('.', ''));
  const night = z => sum(rows(z, SKI_TO - 24, SKI_FROM), 'cm'), nT = Math.round(night(top)), nB = Math.round(night(base)), eve = z => Math.round(sum(rows(z, SKI_TO, 24), 'cm')), eT = eve(top);
  const raw = z => sum(rows(z, 0, 24), 'cm'), whole = z => Math.round(raw(z)), dT = whole(top), left = z => Math.round(sum(rows(z, 0, 24).filter(x => x.time > w.from), 'cm')), lT = left(top), lB = left(base), wday = ms => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(ms));
  const range = z => { const v = raw(z), r = snowRange(v, w.d); return r && Math.round(v) >= 3 ? ` (${fmt(r[0], 0)}–${fmt(r[1], 0)})` : ''; }; // 8 times in 10, as in the strip's read-out
  const long = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(w.label));
  // rain the bulletin speaks of but no box shows: too little in each of them, or outside ski hours
  const wet = (a, b) => rows(base, a, b).filter(x => x.time > w.from).reduce((t, x) => t + rainOf(x), 0), parts = [wet(0, SKI_FROM), wet(SKI_FROM, SKI_TO), wet(SKI_TO, 24)], most = parts.indexOf(Math.max(...parts));
  const boxed = SLOTS.some(s => rows(base, ...s).length && ['rain', 'mixed'].includes(dayWx(rows(base, ...s), 0.5))), drops = Math.round(parts[0] + parts[1] + parts[2]) >= 1 && !boxed;
  const cloud = cloudNote(w), notes = [
    !drops ? '' : most === 0 ? L('Pluie au village avant 9 h.', 'Rain in the village before 9:00.') : most === 1 ? L('Un peu de pluie par moments au village.', 'A little rain at times in the village.') : L('Pluie au village le soir, après 17 h.', 'Rain in the village in the evening, after 17:00.'),
    nT >= 1 ? `<b>${L('De {0} {1} h à {2} h : {3} cm de neige fraîche en haut, {4} cm au village.', 'From {0} {1}:00 to {2}:00: {3} cm of fresh snow at the top, {4} cm in the village.', wday(w.label - 24 * HOUR), SKI_TO, SKI_FROM, fmt(nT, 0), fmt(nB, 0))}</b>` : '',
    w.d > 0 ? (dT >= 1 ? `${L('En tout {0}, de minuit à minuit : {1} cm{3} en haut, {2} cm{4} au village.', 'In all on {0}, midnight to midnight: {1} cm{3} at the top, {2} cm{4} in the village.', wday(w.label), fmt(dT, 0), fmt(whole(base), 0), range(top), range(base))}${eT >= 1 ? ` ${L('Dont {0} cm en haut après {1} h.', 'Of which {0} cm at the top after {1}:00.', fmt(eT, 0), SKI_TO)}` : ''}` : '')
      : lT >= 1 ? `<b>${L('Encore à venir aujourd’hui : {0} cm en haut, {1} cm au village.', 'Still to come today: {0} cm at the top, {1} cm in the village.', fmt(lT, 0), fmt(lB, 0))}</b>${eT >= 1 ? ` ${L('Dont {0} cm en haut après {1} h.', 'Of which {0} cm at the top after {1}:00.', fmt(eT, 0), SKI_TO)}` : ''}` : '',
    cloud ? `${cloud.charAt(0).toUpperCase()}${cloud.slice(1)}.` : '',
    blow >= STORM ? `<b>${L('Vent très fort en haut : des remontées peuvent fermer.', 'Very strong wind at the top: lifts may close.')}</b>` : blow >= STRONG ? `<b>${L('Vent fort en haut : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top: the highest lifts may close.')}</b>` : '',
    w.d >= 3 ? L('À cette échéance, les heures peuvent encore changer.', 'This far ahead, the hours can still change.') : ''].filter(Boolean);
  el.innerHTML = `<div class="dt-head"><h2>${L('Votre journée de ski', 'Your ski day')}</h2><div class="seg" role="group" aria-label="${L('Jours', 'Days')}">${list.map(x => `<button type="button" data-k="${x.key}" aria-pressed="${x === w}">${label(x)}</button>`).join('')}</div></div>
    <table><caption>${long}</caption><thead><tr><td></td>${[L('Matin', 'Morning'), L('Midi', 'Midday'), L('Après-midi', 'Afternoon')].map((x, i) => `<th scope="col">${x}<small>${L('{0}–{1} h', '{0}:00–{1}:00', ...SLOTS[i])}</small></th>`).join('')}</tr></thead>
    <tbody><tr><th scope="row">${L('En haut', 'At the top')}<small>${zm(top)}</small></th>${SLOTS.map(s => cell(top, s)).join('')}</tr>
    <tr><th scope="row">${L('Au village', 'In the village')}<small>${zm(base)}</small></th>${SLOTS.map(s => cell(base, s)).join('')}</tr>
    ${high.some(v => v !== null) ? gustRow(L('en haut', 'at the top'), high, STRONG) : ''}${gustRow(L('au village', 'in the village'), gusts, 50)}</tbody></table>
    ${notes.length ? `<p>${notes.join(' ')}</p>` : ''}`;
  el.querySelectorAll('.seg button').forEach(b => { b.onclick = () => { onDay(list.find(x => x.key === b.dataset.k)); el.querySelector(`[data-k="${b.dataset.k}"]`)?.focus({ preventScroll: true }); }; });
  el.hidden = false;
}
