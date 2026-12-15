// The CO2 of a holiday week per person (kg CO2e): journey there and back + 7 nights + activities. Shared by the page build
// (scripts/carbon.mjs) and the calculator of /analyses/co2-semaine-de-ski/ (carbon.js). Data: assets/data/carbon.json.
// Every part has a low and a high value (the lowest and highest official factor); the bars show the middle.
// Same things left out for every holiday: food, equipment, building of cars, roads and planes.
export const NIGHTS = 7, LAST_KM = 40; // the train trip ends with 40 km of coach
export const SKI = ['train', 'coach', 'ev', 'car', 'plane'], SEA = ['sea-train', 'sea-car', 'mallorca', 'canaries', 'maldives'];
const mid = (lo, hi) => ({ lo, hi, mid: (lo + hi) / 2 }), add = (...a) => ({ lo: a.reduce((t, x) => t + x.lo, 0), hi: a.reduce((t, x) => t + x.hi, 0), mid: a.reduce((t, x) => t + x.mid, 0) });
const g = (f, km, n = 1) => mid(2 * km * f.lo / 1000 / n, 2 * km * f.hi / 1000 / n);
export function trip(D, city, a, mode, people) {
  const F = D.factors, c = D.cities[city], rail = cc => F.rail.by[cc] ?? F.rail.by['*'];
  const fly = km => { const b = F.fly.bands.find(x => km <= x[0]); return g({ lo: b[1], hi: b[2] }, km); };
  const train = (km, cc) => { const m = (rail(c.cc) + rail(cc)) / 2, o = add(g(F.rail, km), g(F.coach, LAST_KM)); o.mid = 2 * (km * m + LAST_KM * (F.coach.lo + F.coach.hi) / 2) / 1000; return o; };
  const sea = { 'Argelès-sur-Mer': 'FR', 'La Grande-Motte': 'FR', 'Fréjus': 'FR' }[c.sea[0]] || 'IT', cc = a >= 0 ? D.areas[a][2] : sea;
  let t = null, place = 'ski', km = a >= 0 ? c.km[a] : 0;
  if (mode === 'car' || mode === 'ev') t = g(F[mode], km, people);
  else if (mode === 'coach') t = g(F.coach, km);
  else if (mode === 'train') t = train(km, cc);
  else if (mode === 'plane') { const v = c.via[a]; if (v < 0) return null; km = c.air[v]; t = add(fly(km), g(F.coach, D.transfer[v][a])); }
  else if (mode === 'sea-car') { place = 'sea'; km = c.sea[1]; t = g(F.car, km, people); }
  else if (mode === 'sea-train') { place = 'sea'; km = c.sea[1]; t = train(km, sea); }
  else { place = mode === 'maldives' ? 'maldives' : 'sea'; km = c.beach[mode]; t = fly(km); }
  const S = D.stay[place], P = D.play[place], stay = mid(NIGHTS * S.lo, NIGHTS * S.hi), play = mid(NIGHTS * P.lo, NIGHTS * P.hi);
  return { mode, km, travel: t, stay, play, total: add(t, stay, play) };
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const r10 = v => Math.round(v / 10) * 10; // the factors are not better than that
export const SHOWN = [...SKI, 'sea-train', 'sea-car', 'mallorca'];
// The calculator's result as HTML (baked for the default choice, redrawn by carbon.js): T = texts, n = number format
export function result(D, T, n, lang, city, a, people) {
  const name = c => c.names[['fr', 'en', 'de', 'it', 'nl'].indexOf(lang)] ?? c.names[0], c = D.cities[city];
  const R = Object.fromEntries(SHOWN.map(m => [m, trip(D, city, a, m, people)])), kg = v => `${n(r10(v))} kg`;
  const max = Math.max(...Object.values(R).filter(Boolean).map(t => t.total.hi)), w = v => (v / max * 100).toFixed(1);
  const fill = (s, ...x) => s.replace(/\{(\d)\}/g, (_, i) => x[i]);
  const row = m => { const t = R[m]; if (!t) return '';
    const lbl = m === 'sea-car' || m === 'sea-train' ? fill(T[m], c.sea[0]) : T[m];
    return `<li><span class="cl">${esc(lbl)}</span><span class="cb"><i class="ct" style="width:${w(t.travel.mid)}%"></i><i class="cs" style="width:${w(t.stay.mid)}%"></i><i class="cp" style="width:${w(t.play.mid)}%"></i><em style="left:${w(t.total.lo)}%;width:${w(t.total.hi - t.total.lo)}%"></em></span><span class="cv"><b>${esc(kg(t.total.mid))}</b> <small>${esc(`${n(r10(t.total.lo))}–${n(r10(t.total.hi))}`)}</small></span></li>`; };
  return `<p class="csum">${esc(fill(T.sum, name(c), D.areas[a][1], n(c.km[a]), kg(R.train.total.mid), kg(R.car.total.mid), kg(R.mallorca.total.mid)))}</p>
<p class="ckey"><span><i class="ct"></i>${esc(T.travel)}</span><span><i class="cs"></i>${esc(T.stay)}</span><span><i class="cp"></i>${esc(T.play)}</span><span><em></em>${esc(T.range)}</span></p>
<h4>${esc(fill(T.hSki, D.areas[a][1]))}</h4><ul class="crows">${SKI.map(row).join('')}</ul>
<h4>${esc(T.hSea)}</h4><ul class="crows">${SHOWN.slice(SKI.length).map(row).join('')}</ul>`;
}
