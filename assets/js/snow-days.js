// Natural snow on the ground of every winter since 1950-51, from daily precipitation and temperature (ERA5): how many days had SKI_CM or
// more between 1 December and 15 April, and in how many of the last 30 winters each ski week had it. Written into climate.json (`rel`) by
// scripts/update-climate.mjs, shown by when.js. Pure functions.
// Snow below 0 °C, rain above 2 °C (day's mean), in proportion between; melt 4 mm per degree above -1 °C; settling towards 350 kg/m³ over
// ten days. The five constants were chosen on 11 French stations (18-34 winters each); every station left out in turn, the days per winter
// are 17 off on average, where the station's own mean is 28 off. Flat open ground, no snowmaking, no grooming.
// Against 12 series of 34-65 winters the good and bad winters come out (correlation 0.5-0.85 below 2,500 m), but the decline is too strong
// in three dry inner or southern valleys (Bessans, Les Orres, Arvieux: 5-8 days a decade too much).
export const SKI_CM = 30, FIRST_WEEK = 48, WEEKS = 17; // week 0 starts on 19 December, day 48 after 1 November
const FROM = 30, TO = 166, RHO = 0.35; // 1 December to 15 April
export function snowDepth(P, T) {
  let swe = 0, dep = 0; const k = 1 - Math.exp(-1 / 10), H = new Array(P.length);
  for (let i = 0; i < P.length; i++) {
    const p = P[i] || 0, t = T[i] ?? T[i - 1] ?? 0, s = p * Math.min(1, Math.max(0, (2 - t) / 2));
    if (swe > 0) {
      let r = swe / dep; if (r < RHO) r += (RHO - r) * k;
      dep = swe / r; const m = Math.min(swe, Math.max(0, 4 * (t + 1)) + 0.0125 * (p - s) * Math.max(0, t));
      dep *= (swe - m) / swe; swe -= m;
    }
    if (s > 0) { swe += s; dep += s / (Math.min(200, Math.max(70, 120 + 6 * t)) / 1000); }
    if (swe < 0.5) swe = dep = 0;
    H[i] = dep / 10;
  }
  return H;
}
// days: { time, P, T: [per height] }, z = heights -> { z, y0, days: [[per winter] per height], wk: [[% of the last 30 winters] per height], n }
export function reliability({ time, P, T }, z) {
  const at = new Map(time.map((d, i) => [d, i])), last = +time.at(-1).slice(0, 4), y0 = +time[0].slice(0, 4) + 1;
  const winters = []; for (let y = y0; y <= last; y++) if (at.has(`${y - 1}-11-01`) && at.has(`${y}-04-30`)) winters.push(y);
  const out = { z, y0: winters[0], days: [], wk: [], n: Math.min(30, winters.length) };
  for (const [j, Tj] of T.entries()) {
    const H = snowDepth(P[j], Tj), W = winters.map(y => H.slice(at.get(`${y - 1}-11-01`), at.get(`${y - 1}-11-01`) + 181));
    out.days.push(W.map(h => h.slice(FROM, TO).filter(v => v >= SKI_CM).length));
    // a week counts for a winter when most of its days have the snow
    out.wk.push(Array.from({ length: WEEKS }, (_, w) => Math.round(100 * W.slice(-30).filter(h => h.slice(FIRST_WEEK + 7 * w, FIRST_WEEK + 7 * w + 7).filter(v => v >= SKI_CM).length >= 4).length / out.n)));
  }
  return out;
}
