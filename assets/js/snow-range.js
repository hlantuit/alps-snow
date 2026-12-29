// How far the snowfall forecast can be off: the range the measured snow fell in 8 times in 10, learned from the page's own
// forecasts of the past two winters at 40 stations where fresh snow is measured by hand (scripts/forecast/ranges.py,
// 23 Dec 2026). Learned on one winter and tested on the other, it held 84-87 % of the time for 3 cm or more (day 5: halves of one
// winter, 85-91 %); less often in storms of 30 cm or more. For a forecast of F cm: the 10 % and 90 % quantiles.
const F = [0, 0.5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 45, 60, 80]; // 60 and 80: totals only
const Q = { // by day ahead (1 = tomorrow); '2d' = the next 48 hours together; 'near' = totals of 3 to 6 days from now; 'mid' = totals over days 2 to 6
  1: [[0, 0], [0, 1], [0, 2.9], [0, 5.1], [0, 6.7], [0, 10.8], [0.8, 13.9], [1.6, 16], [4, 24.2], [5.5, 29.9], [10, 40.4], [15.7, 51.9]],
  3: [[0, 0], [0, 1.1], [0, 3.2], [0, 5.3], [0, 7.6], [0, 12.1], [0, 15.5], [0, 17.9], [2.1, 26.2], [3.3, 30], [3.7, 38.7], [6, 50]],
  5: [[0, 0], [0, 1.3], [0, 3.5], [0, 5.9], [0, 8.8], [0, 13.2], [0, 18.4], [0, 21.8], [1, 29.8], [2.3, 35.8], [8.6, 50.1], [14.9, 50.4]],
  '2d': [[0, 0], [0, 1], [0, 2.9], [0, 5], [0, 6.6], [0, 10.8], [1.1, 14.6], [2.1, 17.1], [4.5, 24.1], [6.4, 29.6], [10.1, 42.6], [17.5, 57.9]],
  near: [[0, 0], [0, 1.3], [0, 2.9], [0, 5.2], [0, 7.1], [0, 11.4], [0, 14.8], [1, 18.5], [2.9, 25.4], [5.4, 32.8], [9.5, 48.6], [17.5, 65.7], [24.1, 82.7], [29.4, 95.9]],
  mid: [[0, 0], [0, 1.4], [0, 3.3], [0, 5.5], [0, 7.4], [0, 11.9], [0, 16.3], [0, 19.9], [1.9, 28.4], [4.1, 36.8], [7.6, 52.9], [15.9, 69.1], [23.2, 84.3], [26.8, 94.1]],
};
export const RANGE_DAYS = 5; // no range further ahead: not tested
const at = (T, cm, j) => {
  const last = T.length - 1; if (cm >= F[last]) return T[last][j] * cm / F[last];
  const i = Math.max(0, F.findIndex(x => x > cm) - 1); return T[i][j] + (T[i + 1][j] - T[i][j]) * (cm - F[i]) / (F[i + 1] - F[i]);
};
// [low, high] in whole cm for cm forecast on day d (0 = today, or '2d' / 'near' / 'mid' for a total); null for hardly any snow or beyond day 5
export function snowRange(cm, d) {
  if (cm === null || cm === undefined || !(cm >= 0.5)) return null;
  if (typeof d === 'string') return [0, 1].map(j => Math.round(at(Q[d], cm, j)));
  if (!(d >= 0 && d <= RANGE_DAYS)) return null;
  const k = Math.max(1, d), a = k % 2 ? k : k - 1, b = k % 2 ? k : k + 1; // days 2 and 4: half-way between their neighbours
  return [0, 1].map(j => Math.round((at(Q[a], cm, j) + at(Q[b], cm, j)) / 2));
}
// The kind of range for one snowfall lasting from h0 to h1 (hours from now); null when it reaches too far ahead
export function eventKind(h0, h1) {
  if (h1 <= 24) return 0;
  if (h1 <= 48) return '2d';
  if (h0 < 48) return h1 <= 144 ? 'near' : h1 <= 168 ? 'mid' : null; // the week's total: held 81-86 % of the time (lead-times.json)
  if (h1 - h0 <= 24 && h1 <= 24 * (RANGE_DAYS + 1)) return Math.floor(h0 / 24);
  return h1 <= 168 ? 'mid' : null;
}
