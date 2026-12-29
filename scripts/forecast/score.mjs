// Scores of a snowfall forecast on rows { o: measured cm in 24 h, [k]: forecast cm }.
//   n, wet      rows; rows where 1 cm or more was measured or forecast (dry days nobody missed would flatter the error)
//   mae, bias   mean error and mean difference on the wet rows, cm
//   miss        all misses added up / days with 1 cm or more measured: the same days for every forecast, so the only one that compares two forecasts
//   m5          mean error on the days with 5 cm or more measured, cm
//   ratio       total forecast / total measured
//   e5, e10     days of 5 / 10 cm or more: share caught (pod), share of false alarms (far), equitable threat score (ets, 0-1), measured days
const r = (v, d = 3) => (Number.isFinite(v) ? +v.toFixed(d) : null);
export function event(rows, k, thr) {
  let a = 0, b = 0, c = 0; const n = rows.length;
  for (const x of rows) { const f = x[k] >= thr, o = x.o >= thr; if (f && o) a++; else if (f) b++; else if (o) c++; }
  const ch = n ? (a + b) * (a + c) / n : 0;
  return { days: a + c, pod: a + c ? r(a / (a + c)) : null, far: a + b ? r(b / (a + b)) : null, ets: a + b + c - ch > 0 ? r((a - ch) / (a + b + c - ch)) : null };
}
export function score(rows, k) {
  const wet = rows.filter(x => x.o >= 1 || x[k] >= 1), sum = (a, f) => a.reduce((s, x) => s + f(x), 0), so = sum(rows, x => x.o), snow = rows.filter(x => x.o >= 1), big = rows.filter(x => x.o >= 5);
  return { n: rows.length, wet: wet.length, mae: wet.length ? r(sum(wet, x => Math.abs(x[k] - x.o)) / wet.length, 2) : null, bias: wet.length ? r(sum(wet, x => x[k] - x.o) / wet.length, 2) : null,
    miss: snow.length ? r(sum(rows, x => Math.abs(x[k] - x.o)) / snow.length, 2) : null, m5: big.length ? r(sum(big, x => Math.abs(x[k] - x.o)) / big.length, 2) : null,
    ratio: so ? r(sum(rows, x => x[k]) / so, 2) : null, e5: event(rows, k, 5), e10: event(rows, k, 10) };
}
