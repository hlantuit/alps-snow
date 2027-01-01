// How far the snowfall forecast can be off: the range the measured snow fell in 8 times in 10, learned from the page's own
// forecasts of the past winters at 143 stations where fresh snow is measured by hand (scripts/forecast/ranges.py,
// 29 Dec 2026). Learned on one winter and tested on the other, it held 84-88 % of the time for 3 cm or more (day 5: halves of one
// winter, 86-92 %); less often in storms of 30 cm or more. For a forecast of F cm: the 10 % and 90 % quantiles.
const F = [0, 0.5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 45, 60, 80]; // 60 and 80: totals only
const Q = { // by day ahead (1 = tomorrow); '2d' = the next 48 hours together; 'near' = totals of 3 to 6 days from now; 'mid' = totals over days 2 to 6
  1: [[0, 0], [0, 1], [0, 3.1], [0, 5.3], [0, 7], [0, 10.3], [0.9, 14.1], [1.8, 17.3], [4.1, 23.9], [6.3, 30.1], [10.7, 39.8], [17, 50.4]],
  3: [[0, 0], [0, 1.4], [0, 4.2], [0, 6.4], [0, 8.4], [0, 11.9], [0, 15.4], [0, 18.6], [2.2, 25.3], [4.6, 31.6], [8, 40], [12.3, 49.6]],
  5: [[0, 0], [0, 1.1], [0, 3.3], [0, 5.8], [0, 8.4], [0, 12.4], [0, 17.5], [0, 21.9], [0, 30.4], [1.8, 37.1], [7.4, 48.3], [14.9, 50.4]],
  // day 6 (1 Jan 2027): 184 past runs of ECMWF's IFS and AIFS, their snow 150-174 h ahead against 143 stations; held 85 and 94 % of the time in the half of the winter it was not learned from
  6: [[0, 0], [0, 2.6], [0, 5.1], [0, 8.8], [0, 11.8], [0, 12.4], [0, 17.5], [0, 21.9], [0, 31], [0, 37.1], [0, 48.3], [0, 50.4]],
  '2d': [[0, 0], [0, 1.1], [0, 3.1], [0, 5.2], [0, 6.7], [0, 10.5], [0.9, 14.3], [1.8, 17.7], [4.3, 24.5], [6.7, 30.4], [11.5, 41.4], [17.9, 57.3]],
  near: [[0, 0], [0, 1.4], [0, 3.3], [0, 6], [0, 7.9], [0, 11.8], [0, 15.3], [1, 18.8], [3.1, 26.1], [5.5, 33.4], [10.2, 47], [18.1, 63.9], [24.9, 81.5], [33.9, 97]],
  mid: [[0, 0], [0, 1.5], [0, 3.5], [0, 6.4], [0, 8.5], [0, 12.4], [0, 16.1], [0, 19.9], [1.8, 28.7], [3.9, 35.6], [8.6, 51.7], [15.9, 68.6], [23, 82.2], [31.4, 97]],
};
export const RANGE_DAYS = 5; // after it an amount is called very uncertain; day 6 still has its range, further ahead there is none
const at = (T, cm, j) => {
  const last = T.length - 1; if (cm >= F[last]) return T[last][j] * cm / F[last];
  const i = Math.max(0, F.findIndex(x => x > cm) - 1); return T[i][j] + (T[i + 1][j] - T[i][j]) * (cm - F[i]) / (F[i + 1] - F[i]);
};
// [low, high] in whole cm for cm forecast on day d (0 = today, or '2d' / 'near' / 'mid' for a total); null for hardly any snow or beyond day 6
export function snowRange(cm, d) {
  if (cm === null || cm === undefined || !(cm >= 0.5)) return null;
  if (typeof d === 'string') return [0, 1].map(j => Math.round(at(Q[d], cm, j)));
  if (!(d >= 0 && d <= 6)) return null;
  if (d === 6) return [0, 1].map(j => Math.round(at(Q[6], cm, j)));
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
