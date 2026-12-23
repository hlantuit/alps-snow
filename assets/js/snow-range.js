// How far the snowfall forecast can be off: the range the measured snow fell in 8 times in 10, learned from the page's own
// forecasts of the past two winters at 40 stations where fresh snow is measured by hand (scripts/forecast/ranges.py,
// 23 Dec 2026). Learned on one winter and tested on the other, it held 84-87 % of the time for 3 cm or more (day 5: halves of one
// winter, 85-91 %); less often in storms of 30 cm or more. For a forecast of F cm: the 10 % and 90 % quantiles.
const F = [0, 0.5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 45];
const Q = { // by day ahead (1 = tomorrow); '2d' = the next 48 hours together
  1: [[0, 0], [0, 1], [0, 2.9], [0, 5.1], [0, 6.7], [0, 10.8], [0.8, 13.9], [1.6, 16], [4, 24.2], [5.5, 29.9], [10, 40.4], [15.7, 51.9]],
  3: [[0, 0], [0, 1.1], [0, 3.2], [0, 5.3], [0, 7.6], [0, 12.1], [0, 15.5], [0, 17.9], [2.1, 26.2], [3.3, 30], [3.7, 38.7], [6, 50]],
  5: [[0, 0], [0, 1.3], [0, 3.5], [0, 5.9], [0, 8.8], [0, 13.2], [0, 18.4], [0, 21.8], [1, 29.8], [2.3, 35.8], [8.6, 50.1], [14.9, 50.4]],
  '2d': [[0, 0], [0, 1], [0, 2.9], [0, 5], [0, 6.6], [0, 10.8], [1.1, 14.6], [2.1, 17.1], [4.5, 24.1], [6.4, 29.6], [10.1, 42.6], [17.5, 57.9]],
};
export const RANGE_DAYS = 5; // no range further ahead: not tested
const at = (T, cm, j) => {
  const last = F.length - 1; if (cm >= F[last]) return T[last][j] * cm / F[last];
  const i = Math.max(0, F.findIndex(x => x > cm) - 1); return T[i][j] + (T[i + 1][j] - T[i][j]) * (cm - F[i]) / (F[i + 1] - F[i]);
};
// [low, high] in whole cm for cm forecast on day d (0 = today, or '2d'); null for hardly any snow or beyond day 5
export function snowRange(cm, d) {
  if (cm === null || cm === undefined || !(cm >= 0.5)) return null;
  if (d === '2d') return [0, 1].map(j => Math.round(at(Q['2d'], cm, j)));
  if (!(d >= 0 && d <= RANGE_DAYS)) return null;
  const k = Math.max(1, d), a = k % 2 ? k : k - 1, b = k % 2 ? k : k + 1; // days 2 and 4: half-way between their neighbours
  return [0, 1].map(j => Math.round((at(Q[a], cm, j) + at(Q[b], cm, j)) / 2));
}
