// The next two weeks, one source per week everywhere on the page: days 0 to 6 are our own forecast (the blend of models, the same figures
// as the days under the map), days 7 to 13 the 51 ECMWF scenarios. Beyond day 6 the blend is three runs at most: tested on 33 forecasts of
// Dec 2025 - Dec 2026 against snow measured by hand at 236 stations, the scenarios were off by 15.0 cm over days 8 to 14, three runs by
// 15.5, the usual snowfall by 18.7. No figure per day there, only the week.
// The scenarios are too sure of themselves: their middle 80 % held 6 times in 10. Spread stretched around the median until it held 8 times
// in 10 (the two halves of the dates: 7 and 9).
import { quantile } from './data.js';
import { snowRange } from './snow-range.js';
import { parisHour } from './run-weather.js';
export const OWN_DAYS = 7, TO = 14; // days 0..6, then 7..13
const STRETCH = [2, 1.3];
// The first week takes the range learned from our own forecasts (snow-range.js, as in the bulletin): on the same 33 forecasts it held 81 % of the
// time (84 % above 1200 m), the stretched scenarios 71 % (78 %), and it is narrower. The scenarios keep their order within it.
const KIND = d => (d < 1 ? 0 : d === 1 ? '2d' : d < 5 ? 'near' : 'mid');
function ranked(members, mid, r) {
  const o = members.map((x, m) => [x, m]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), out = [];
  o.forEach(([, m], i) => { const p = i / (o.length - 1) - 0.5; out[m] = Math.max(0, mid + (p < 0 ? mid - r[0] : r[1] - mid) * p / 0.4); });
  return out;
}
const med = a => quantile([...a].sort((x, y) => x - y), 0.5);
const qs = (a, mid) => {
  const s = [...a].sort((x, y) => x - y), q = p => quantile(s, p);
  return { p10: Math.min(q(0.1), mid), p25: Math.min(q(0.25), mid), p50: mid, p75: Math.max(q(0.75), mid), p90: Math.max(q(0.9), mid) };
};
// Snow of each scenario over the days d0..d1, stretched: { mid, members }
function sum(st, days, d0, d1, k) {
  const at = days.slice(d0, d1 + 1).map(w => st.days.indexOf(w.key)).filter(i => i >= 0);
  const raw = st.memberDaily.map(m => at.reduce((a, i) => a + (m[i] || 0), 0)), mid = med(raw);
  return { mid, members: raw.map(v => mid + k * (v - mid)) };
}
// st = ensembleStats() at the village; own(d) = our fresh snow (cm) there on day d; days = dayWindows(). Same shape as st, with the two joined.
export function twoWeeks(st, days, own) {
  const zero = v => Math.max(0, v), none = st.days.map(() => null), dq = [...none], cq = [...none], cum = st.memberDaily.map(() => [...none]);
  let ours = 0, first = null;
  days.forEach((w, d) => {
    const i = st.days.indexOf(w.key); if (i < 0 || !st.dq[i]) return;
    const v = st.memberDaily.map(m => m[i] || 0), mine = d < OWN_DAYS ? own(d) : null, shift = mine === null ? 0 : mine - med(v), one = v.map(x => zero(x + shift));
    dq[i] = { ...qs(one, mine ?? med(v)), pAny: one.filter(x => x >= 1).length / one.length, n: one.length };
    let mid, tot;
    if (d < OWN_DAYS) { ours += mine; const s = sum(st, days, 0, d, STRETCH[0]), r = snowRange(ours, KIND(d)); mid = ours; tot = first = r ? ranked(s.members, ours, r) : s.members.map(x => zero(x - s.mid + ours)); }
    else { const s = sum(st, days, OWN_DAYS, d, STRETCH[1]); mid = ours + s.mid; tot = s.members.map((x, m) => (first ? first[m] : 0) + zero(x)); }
    cq[i] = qs(tot, mid); tot.forEach((x, m) => { cum[m][i] = x; });
  });
  const prob = (n, thr) => { const i = st.days.indexOf(days[n - 1]?.key); const v = i < 0 ? [] : cum.map(c => c[i]).filter(x => x !== null); return v.length ? v.filter(x => x >= thr).length / v.length : null; };
  return { ...st, dq, cq, cum, prob, joined: true };
}
export const DAY_CM = 5;
// Chance (0..1) of DAY_CM of fresh snow or more at z metres on each day of the second week; null without scenarios. The share of the scenarios
// is too sure of itself and hardly knows the height: on 33 past forecasts it said 16 % below 800 m (5 % measured by hand) and 22 % above 1600 m
// (21 %). Corrected by a line in the share, the day (the further, the less it counts) and the height; dates left out in turn, it holds:
// 7 / 14 / 21 % said, 7 / 14 / 21 % measured below 1000 m, up to 1600 m and above; 41 % said came true 40 times in 100.
const corrected = (p, n, z) => Math.max(0, 0.014 + p * (0.664 - 0.061 * n) + 0.105 * (Math.min(z, 2400) / 1000 - 1.5) + 0.017 * n);
export const dayChances = (st, days, z) => days.slice(OWN_DAYS, TO).map((w, n) => {
  const i = st.days.indexOf(w.key), v = i < 0 ? [] : st.memberDaily.map(m => m[i]).filter(x => x !== null);
  return v.length ? corrected(v.filter(x => x >= DAY_CM).length / v.length, n, z) : null;
});
export const shown = p => Math.round(p * 20) * 5; // %, to 5
// Icon of each of those days from the same scenarios, so that it never contradicts the chance beside it: snow from 40 % (as shown),
// else the mean daytime cloud cover (9:00-17:00, all scenarios); sun only under 30 %. ens = fetchEnsemble(); p = dayChances() at the top
export const dayIcons = (ens, days, p) => days.slice(OWN_DAYS, TO).map((w, n) => {
  if (p[n] === null) return null;
  const c = shown(p[n]); if (c >= 40) return 'snow';
  const at = ens.time.map((t, i) => (t > w.from && t <= w.end && parisHour(t) >= 9 && parisHour(t) <= 17 ? i : -1)).filter(i => i >= 0);
  const v = ens.members.flatMap(m => at.map(i => m.cloud_cover?.[i])).filter(x => x !== null && x !== undefined); if (!v.length) return 'cloud';
  const mean = v.reduce((a, x) => a + x, 0) / v.length; return mean >= 70 ? 'cloud' : mean < 30 && c < 30 ? 'sun' : 'part';
});
// The second week alone: { p10, p50, p90 } in cm; null when the scenarios do not reach its end
export function secondWeek(st, days) {
  if (!days[TO - 1] || !st.days.includes(days[TO - 1].key)) return null;
  const s = sum(st, days, OWN_DAYS, TO - 1, STRETCH[1]); return qs(s.members.map(x => Math.max(0, x)), s.mid);
}
