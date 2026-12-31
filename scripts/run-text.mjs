// The text under the card of the runs that search engines may list (scripts/search-runs.json): what the run's own figures say, in words, with its
// ranks here and in the Alps, today's snow, and links to its neighbours and to comparable runs. A sentence is written only when it says something
// about this run. The app leaves this section in place (build-pages.mjs, about()).
import fs from 'node:fs';
import { Lin } from '../assets/i18n/index.js';
import { villageFor, depthAt } from '../assets/js/run-weather.js';
const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const LIST = read('scripts/search-runs.json') || { runs: {} };
// a run that got another id since (joined, or another colour) keeps its place: data/moved.json
const listed = Object.fromEntries(Object.entries(LIST.runs).map(([d, r]) => { const m = read(`${d}/pistes/data/moved.json`) || {}; return [d, new Set(r.map(id => m[id] || id))]; }));
export const inSearch = (dom, id) => !!listed[dom]?.has(id);

const snows = {}, lifts = {};
const snowOf = (dom, v) => snows[`${dom}/${v.dataDir}`] ??= (s => (s?.cm?.length && Date.now() - Date.parse(s.time) < 48 * 36e5 ? s : false))(read(`${dom}/data/${v.dataDir}snowprofile.json`));
const liftNames = dom => lifts[dom] ??= Object.fromEntries((read(`${dom}/pistes/data/lifts.geojson`)?.features || []).filter(f => f.properties.name).map(f => [f.properties.id, f.properties.name]));
// ranks: how many runs have a larger value, plus one (sorted once per list)
const sorted = new WeakMap();
function rank(list, k, v) {
  let m = sorted.get(list); if (!m) sorted.set(list, m = {});
  const a = m[k] ??= list.map(r => r[k]).sort((x, y) => y - x); let lo = 0, hi = a.length;
  while (lo < hi) { const i = (lo + hi) >> 1; if (a[i] > v) lo = i + 1; else hi = i; }
  return lo + 1;
}

// run: the whole record of runs.json; here / alps: the slim records of the area's and of all runs; link(dom, id): address of a run's page
export function runText({ run: r, dom, here, alps, village, lang, esc, fmtN, link, weather, facing }) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), n = (v, d = 0) => fmtN(v, lang, d), colon = lang === 'fr' ? ' :' : ':', out = [];
  const p = s => { if (s.length) out.push(`<p>${s.join(' ')}</p>`); }, h = t => out.push(`<h3>${esc(t)}</h3>`);
  out.push(`<h2>${esc(L('{0} en détail', '{0} in detail', r.name))}</h2>`);
  const row = (t, k, v, u) => `<tr><th scope="row">${esc(t)}</th><td>${n(v)}${u}</td><td>${n(rank(here, k, v))}</td><td>${n(rank(alps, k, v))}</td></tr>`;
  out.push(`<div class="ranks"><table><thead><tr><th></th><th scope="col">${esc(L('Mesure', 'Measured'))}</th><th scope="col">${esc(L('Rang ici, sur {0} pistes', 'Rank here, of {0} runs', n(here.length)))}</th><th scope="col">${esc(L('Rang dans les Alpes, sur {0} pistes', 'Rank in the Alps, of {0} runs', n(alps.length)))}</th></tr></thead><tbody>${
    row(L('Longueur', 'Length'), 'len', r.len, ' m')}${row(L('Dénivelé', 'Vertical drop'), 'drop', r.drop, ' m')}${row(L('Le plus raide (100 m)', 'Steepest 100 m'), 's100', r.slope.s100, '°')}</tbody></table></div>`);

  h(L('La pente', 'The slope'));
  const s = [], w = r.walls.map(x => x[1] - x[0]);
  s.push(L('Les 100 m les plus raides font {0}° en moyenne et commencent à {1} m du départ.', 'The steepest 100 m average {0}° and begin {1} m from the start.', n(r.slope.s100), n(r.slope.s100at)));
  if (r.share[30] >= 1) s.push(L('La pente dépasse 25° sur {0} % de la longueur et 30° sur {1} %.', 'The slope exceeds 25° over {0}% of the length and 30° over {1}%.', n(r.share[25]), n(r.share[30])));
  else if (r.share[25] >= 1) s.push(L('La pente dépasse 25° sur {0} % de la longueur.', 'The slope exceeds 25° over {0}% of the length.', n(r.share[25])));
  else s.push(L('La pente dépasse 15° sur {0} % de la longueur.', 'The slope exceeds 15° over {0}% of the length.', n(r.share[15])));
  if (w.length > 1) s.push(L('{0} passages restent au-dessus de 25° sur au moins 30 m ; le plus long fait {1} m.', '{0} pitches stay above 25° for at least 30 m; the longest is {1} m.', w.length, n(Math.max(...w))));
  if (r.flats.length === 1) s.push(L('Un replat de {0} m demande de garder de la vitesse.', 'One flat stretch of {0} m calls for keeping your speed.', n(r.flats[0][1] - r.flats[0][0])));
  else if (r.flats.length) s.push(L('{0} replats de plus de 60 m demandent de garder de la vitesse.', '{0} flat stretches of over 60 m call for keeping your speed.', r.flats.length));
  else if (r.len >= 1000) s.push(L('Elle n’a aucun replat de plus de 60 m.', 'It has no flat stretch of over 60 m.'));
  if (r.flag > 0) s.push(L('D’après la pente seule, elle est plus difficile que sa couleur.', 'Judging by slope alone, it is harder than its colour.'));
  else if (r.flag < 0) s.push(L('D’après la pente seule, elle est plus facile que sa couleur.', 'Judging by slope alone, it is easier than its colour.'));
  const min = v => Math.max(0.5, Math.round(v / 30) / 2), a = min(r.time.relax), b = min(r.time.sport), m = v => n(v, v % 1 ? 1 : 0);
  if (a > b) s.push(L('Sans arrêt, comptez environ {0} min à allure tranquille et {1} min à allure sportive.', 'Without stopping, allow about {0} min at a relaxed pace and {1} min at a sporty one.', m(a), m(b)));
  p(s.map(esc));

  if (r.sun?.hours?.length === 5) {
    h(L('Le soleil', 'The sun')); const t = [], g = r.sun.grid[1] || [], on = g.map((v, i) => (v >= 50 ? i + 8 : 0)).filter(Boolean); // hours 8 to 17
    t.push(L('Par ciel clair, la piste reçoit environ {0} h de soleil par jour à la mi-décembre, {1} h à la mi-février et {2} h à la mi-avril.', 'Under a clear sky the run gets about {0} h of sun a day in mid-December, {1} h in mid-February and {2} h in mid-April.', n(r.sun.hours[0]), n(r.sun.hours[2]), n(r.sun.hours[4])));
    if (on.length > 1 && on.at(-1) - on[0] === on.length - 1) t.push(L('À la mi-janvier, plus de la moitié de la piste est au soleil de {0} h à {1} h.', 'In mid-January more than half of the run is in the sun from {0}:00 to {1}:00.', on[0], on.at(-1)));
    else if (!on.length) t.push(L('À la mi-janvier, plus de la moitié de la piste reste à l’ombre toute la journée.', 'In mid-January more than half of the run stays in the shade all day.'));
    p(t.map(esc));
  }

  h(L('La neige', 'Snow')); const q = [];
  q.push(`${[L('Enneigement fragile', 'Fragile snow cover'), L('Enneigement plutôt fragile', 'Rather fragile snow cover'), L('Enneigement moyen', 'Average snow cover'), L('Enneigement plutôt sûr', 'Rather reliable snow cover'), L('Enneigement très sûr', 'Very reliable snow cover')][r.snow.idx - 1]}.`);
  q.push(L('Le bas de la piste ({0} m) se comporte comme un terrain plat à <b>{1} m</b> une fois son exposition au soleil prise en compte.', 'The lower part ({0} m) behaves like flat ground at <b>{1} m</b> once its sun exposure is accounted for.', n(r.snow.zLow), n(r.snow.effZ)));
  const sp = village && snowOf(dom, village), c5 = z => { const v = depthAt(sp, z); return n(v < 10 ? Math.round(v) : Math.round(v / 5) * 5); };
  if (sp) q.push(esc(L('Notre modèle donne, le {0}, environ {1} cm de neige au sol à {2} m et {3} cm à {4} m, sur terrain plat et sans neige de culture.', 'Our model gives about {1} cm of snow on the ground at {2} m and {3} cm at {4} m on {0}, on flat ground and without snowmaking.',
    new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-CH' : lang, { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).format(new Date(sp.time)), c5(r.top), n(r.top), c5(r.bottom), n(r.bottom))));
  p(q);

  h(L('Autour de cette piste', 'Around this run'));
  const byId = new Map(here.filter(x => x.name).map(x => [x.id, x])), A = x => `<a href="${link(x.dom, x.id)}">${esc(x.name)}</a>`;
  const line = (t, xs) => { if (xs.length) out.push(`<p>${esc(t)}${colon} ${xs.join(', ')}.</p>`); }, near = ids => [...new Set(ids)].map(i => byId.get(i)).filter(x => x && x.id !== r.id).slice(0, 6).map(A);
  line(L('Pour rejoindre le départ', 'To reach the start'), [...new Set(r.access.map(x => liftNames(dom)[x[0]]).filter(Boolean))].slice(0, 4).map(esc));
  line(L('Pistes qui y mènent', 'Runs that lead here'), near(r.prev)); line(L('Pistes qui suivent', 'Runs that follow'), near(r.next));
  // like this one: length, drop and steepest 100 m; other areas, the same colour, one run per area
  const far = x => Math.abs(Math.log(x.len / r.len)) + Math.abs(Math.log(Math.max(1, x.drop) / Math.max(1, r.drop))) + Math.abs(x.s100 - r.slope.s100) / 10;
  const used = new Set([dom]), like = alps.filter(x => x.colour === r.colour && x.dom !== dom && inSearch(x.dom, x.id)).map(x => [far(x), x]).sort((x, y) => x[0] - y[0]).filter(([d, x]) => d < 0.8 && !used.has(x.dom) && used.add(x.dom)).slice(0, 5);
  line(L('Pistes comparables ailleurs dans les Alpes', 'Comparable runs elsewhere in the Alps'), like.map(([, x]) => `${A(x)} (${esc(x.area)}, ${n(x.len)} m)`));
  line(L('À voir aussi dans le domaine', 'Also worth a look in this area'), here.filter(x => x.id !== r.id && inSearch(dom, x.id)).sort((x, y) => Math.abs(x.zmax - r.zmax) - Math.abs(y.zmax - r.zmax)).slice(0, 6).map(A));
  if (village) out.push(`<p>${esc(L('Météo et enneigement :', 'Snow report and weather:'))} <a href="${weather(village.id)}">${esc(village.name)}</a>.</p>`);
  return `  <section class="about-resort"><div>\n    ${out.join('\n    ')}\n  </div></section>`;
}
export { villageFor };
