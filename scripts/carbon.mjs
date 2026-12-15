// The CO2 of a ski week (/analyses/co2-semaine-de-ski/): values c-*, figures co2-*, and the calculator {{app:carbon}}.
// Model in assets/js/carbon-model.js; distances and emission factors in assets/data/carbon.json (scripts/carbon/build.mjs).
import { trip, result, r10, SHOWN } from '../assets/js/carbon-model.js';
import { ALL_DOMAINS } from '../assets/js/config.js';
const SYB = 'les-sybelles', PEOPLE = 3, LX = ['fr', 'en', 'de', 'it', 'nl'];
const cname = (c, lang) => c.names[LX.indexOf(lang)] ?? c.names[0];

export function carbon(readJson) {
  const D = readJson('assets/data/carbon.json'); if (!D) throw new Error('carbon: assets/data/carbon.json missing');
  const miss = ALL_DOMAINS.filter(d => !D.areas.some(a => a[0] === d.id)).map(d => d.id); if (miss.length) console.warn(`carbon: not in carbon.json (run scripts/carbon/build.mjs): ${miss.join(', ')}`);
  const nA = D.areas.length, syb = D.areas.findIndex(a => a[0] === SYB), par = D.cities.findIndex(c => c.id === 'paris');
  // every city x ski area: share of the pairs where the ski week stays below a week in Mallorca / at the sea by car
  const gear = 6 * D.utopies.total * (D.utopies.shares.local + D.utopies.shares.gear + D.utopies.shares.food) / 100;
  const share = (m, p, f) => { let k = 0, n = 0; D.cities.forEach((_, i) => { const ma = trip(D, i, -1, 'mallorca', p).total, se = trip(D, i, -1, 'sea-car', p).total; for (let a = 0; a < nA; a++) { const t = trip(D, i, a, m, p); if (!t) continue; n++; if (f(t.total, ma, se)) k++; } }); return k / n * 100; };
  const rows = D.cities.map((c, i) => { const q = m => { const v = D.areas.map((_, a) => trip(D, i, a, m, PEOPLE)).filter(Boolean).map(t => t.total.mid).sort((x, y) => x - y); return { lo: v[0], med: v[v.length >> 1], hi: v.at(-1) }; };
    return { c, car: q('car'), train: q('train'), mal: trip(D, i, -1, 'mallorca', PEOPLE).total.mid, sea: trip(D, i, -1, 'sea-car', PEOPLE).total.mid }; }).sort((x, y) => x.car.med - y.car.med);
  return { D, nA, syb, par, gear, rows,
    win: { car3: share('car', 3, (t, m) => t.mid < m.mid), car1: share('car', 1, (t, m) => t.mid < m.mid), car3worst: share('car', 3, (t, m) => t.hi < m.lo), car3gear: share('car', 3, (t, m) => t.mid + gear < m.mid), train: share('train', 3, (t, m) => t.mid < m.mid), car3sea: share('car', 3, (t, m, s) => t.mid < s.mid) } };
}

export function carbonFacts(K, n) {
  const { D } = K, f = {}, kg = v => n(r10(v)), pc = v => `${v > 99 && v < 100 ? n(v, 1) : n(v)} %`;
  f['c-cities'] = n(D.cities.length); f['c-areas'] = n(K.nA); f['c-pairs'] = n(D.cities.length * K.nA); f['c-people'] = n(PEOPLE); f['c-gear'] = kg(K.gear); f['c-gear-day'] = n(K.gear / 6);
  for (const [k, v] of Object.entries(K.win)) f[`c-win-${k}`] = pc(v);
  D.cities.forEach((c, i) => { f[`c-${c.id}-km`] = n(c.km[K.syb]);
    for (const m of [...SHOWN, 'canaries', 'maldives']) { const t = trip(D, i, K.syb, m, PEOPLE); if (t) { f[`c-${c.id}-${m}`] = kg(t.total.mid); f[`c-${c.id}-${m}-travel`] = kg(t.travel.mid); } } });
  const p = m => trip(D, K.par, K.syb, m, PEOPLE), alone = trip(D, K.par, K.syb, 'car', 1);
  f['c-paris-alone'] = kg(alone.total.mid); f['c-ratio-car'] = n(p('mallorca').total.mid / p('car').total.mid); f['c-ratio-train'] = n(p('mallorca').total.mid / p('train').total.mid);
  f['c-ratio-maldives'] = n(p('maldives').total.mid / p('car').total.mid);
  f['c-play'] = kg(p('car').play.mid); f['c-stay'] = kg(p('car').stay.mid); f['c-play-share'] = `${n(p('car').play.mid / p('car').total.mid * 100)} %`;
  f['c-utopies'] = n(D.utopies.total, 1);
  return f;
}

export function carbonFigs(K, { esc, fmtN, Lin }) {
  const { D } = K, C = { travel: '#ff9f7f', stay: '#8aa0c8', play: '#7fd4ff' };
  return {
    // every city: the ski week by car over all ski areas (range and median), by train, and two beach weeks
    'co2-cities': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), W = 760, lw = 130, rw = 20, row = 21, top = 62, H = top + K.rows.length * row + 30, max = 1000, X = v => lw + v / max * (W - lw - rw);
      const key = [['line', L('Ski en voiture : du domaine le plus proche au plus lointain (trait : médiane)', 'Skiing by car: from the nearest ski area to the farthest (bar: median)'), 0, 0], ['train', L('Ski en train (médiane)', 'Skiing by train (median)'), 0, 1], ['sea', L('Plage en voiture', 'Beach by car'), 190, 1], ['mal', L('Majorque en avion', 'Mallorca by plane'), 340, 1]];
      const mark = (k, x, y) => k === 'train' ? `<circle cx="${x}" cy="${y}" r="4.5" fill="#3fae6e"/>` : k === 'sea' ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})" fill="#ffd27f"/>` : k === 'mal' ? `<circle cx="${x}" cy="${y}" r="5" fill="#ff9f7f"/>` : `<line x1="${x - 8}" x2="${x + 8}" y1="${y}" y2="${y}" stroke="#7fd4ff" stroke-width="6" stroke-linecap="round" opacity=".55"/><rect x="${x - 1.5}" y="${y - 7}" width="3" height="14" fill="#e6f0ff"/>`;
      return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('CO₂ d’une semaine de ski et d’une semaine à la plage au départ de chaque ville', 'CO₂ of a ski week and of a beach week from each city'))}">
${key.map(([k, t, dx, l]) => mark(k, lw + 8 + dx, 12 + l * 20) + `<text x="${lw + 22 + dx}" y="${16 + l * 20}" class="t">${esc(t)}</text>`).join('')}
${[0, 200, 400, 600, 800, 1000].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 8}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="${v === max ? 'end' : 'middle'}">${fmtN(v, lang)} kg</text>`).join('')}
${K.rows.map((r, i) => { const y = top + i * row + 8, f = v => X(v).toFixed(1), kg = v => fmtN(r10(v), lang);
        return `<g><title>${esc(`${cname(r.c, lang)} · ${L('ski en voiture', 'skiing by car')}: ${kg(r.car.lo)}–${kg(r.car.hi)} kg · ${L('ski en train', 'skiing by train')}: ${kg(r.train.med)} kg · ${L('plage en voiture', 'beach by car')}: ${kg(r.sea)} kg · ${L('Majorque', 'Mallorca')}: ${kg(r.mal)} kg`)}</title><text x="${lw - 8}" y="${y + 4}" class="l" text-anchor="end">${esc(cname(r.c, lang))}</text><line x1="${f(r.car.lo)}" x2="${f(r.car.hi)}" y1="${y}" y2="${y}" stroke="#7fd4ff" stroke-width="6" stroke-linecap="round" opacity=".55"/><rect x="${(X(r.car.med) - 1.5).toFixed(1)}" y="${y - 7}" width="3" height="14" fill="#e6f0ff"/>${mark('train', +f(r.train.med), y)}${mark('sea', +f(r.sea), y)}${mark('mal', +f(r.mal), y)}</g>`; }).join('\n')}
</svg>`;
    },
    // the published check: Umweltbundesamt (Austria) 2018, kg per person and day
    'co2-uba': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), N = { 'ski-train': L('Ski en Autriche, train', 'Skiing in Austria, train'), 'ski-car': L('Ski en Autriche, voiture', 'Skiing in Austria, car'), 'summer-train': L('Été en Autriche, train', 'Summer in Austria, train'), 'summer-car': L('Été en Autriche, voiture', 'Summer in Austria, car'), 'italy-car': L('Été en Italie, voiture', 'Summer in Italy, car'), 'spain-plane': L('Été en Espagne, avion', 'Summer in Spain, plane'), 'maldives-plane': L('Maldives, avion', 'Maldives, plane') };
      const W = 760, lw = 200, rw = 60, row = 24, top = 34, H = top + D.uba2018.length * row + 30, max = 500, X = v => lw + v / max * (W - lw - rw);
      const S = [['travel', L('Trajet', 'Journey')], ['stay', L('Hébergement', 'Accommodation')], ['play', L('Activités', 'Activities')]];
      return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('CO₂ par personne et par jour de sept types de vacances', 'CO₂ per person and day of seven types of holiday'))}">
${S.map(([k, t], i) => `<rect x="${lw + i * 140}" y="6" width="10" height="10" rx="2" fill="${C[k]}"/><text x="${lw + 14 + i * 140}" y="15" class="t">${esc(t)}</text>`).join('')}
${[0, 100, 200, 300, 400, 500].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} kg</text>`).join('')}
${D.uba2018.map(([k, t, b, p, T], i) => { const v = [t, b, p], y = top + i * row; let x = lw; // T: the published total, not the sum of the rounded parts
        return `<text x="${lw - 8}" y="${y + 14}" class="l" text-anchor="end">${esc(N[k])}</text>` + v.map((q, j) => { const w = q / max * (W - lw - rw), o = `<rect x="${x.toFixed(1)}" y="${y + 3}" width="${w.toFixed(1)}" height="${row - 8}" fill="${C[S[j][0]]}"><title>${esc(`${N[k]} · ${S[j][1]}: ${fmtN(q, lang)} kg`)}</title></rect>`; x += w; return o; }).join('') + `<text x="${(x + 6).toFixed(1)}" y="${y + 15}" class="v">${fmtN(T, lang)} kg</text>`; }).join('\n')}
</svg>`;
    },
  };
}

// the calculator, baked with Paris – Les Sybelles and three people in the car; works without script for that choice
export function carbonApp(K, lang, { esc, fmtN, Lin }) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), { D } = K;
  const T = { sum: L('{0} → {1}, {2} km par la route. Par personne pour la semaine : environ {3} en train, {4} en voiture. Une semaine à Majorque en avion : {5}.', '{0} → {1}, {2} km by road. Per person for the week: about {3} by train, {4} by car. A week in Mallorca by plane: {5}.', '{0}', '{1}', '{2}', '{3}', '{4}', '{5}'),
    travel: L('Trajet aller-retour', 'Journey there and back'), stay: L('7 nuits', '7 nights'), play: L('Remontées, neige, activités', 'Lifts, snow, activities'), range: L('du plus bas au plus haut', 'lowest to highest'),
    hSki: L('Une semaine de ski : {0}', 'A week’s skiing: {0}', '{0}'), hSea: L('Une semaine à la mer', 'A week by the sea'),
    train: L('Train (puis car)', 'Train (then coach)'), coach: L('Car', 'Coach'), ev: L('Voiture électrique', 'Electric car'), car: L('Voiture essence ou diesel', 'Petrol or diesel car'), plane: L('Avion (puis car)', 'Plane (then coach)'),
    'sea-train': L('{0}, en train', '{0}, by train', '{0}'), 'sea-car': L('{0}, en voiture', '{0}, by car', '{0}'), mallorca: L('Majorque, en avion', 'Mallorca, by plane') };
  const byName = (a, b) => a[1].localeCompare(b[1], lang), opt = (l, cur) => l.map(([i, t]) => `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const cities = D.cities.map((c, i) => [i, cname(c, lang)]).sort(byName), areas = D.areas.map((a, i) => [i, a[1]]).sort(byName);
  return `<div class="ccalc" data-city="${K.par}" data-area="${K.syb}" data-t="${esc(JSON.stringify(T))}"><div class="cform">
<label>${esc(L('Je pars de', 'I leave from'))}<select name="city" disabled>${opt(cities, K.par)}</select></label>
<label>${esc(L('Je skie à', 'I ski at'))}<select name="area" disabled>${opt(areas, K.syb)}</select></label>
<label>${esc(L('Personnes dans la voiture', 'People in the car'))}<select name="people" disabled>${opt([1, 2, 3, 4, 5].map(i => [i, fmtN(i, lang)]), PEOPLE)}</select></label></div>
<div class="cout" aria-live="polite">${result(D, T, v => fmtN(v, lang), lang, K.par, K.syb, PEOPLE)}</div></div>`;
}
