// Loads the baked JSON and offers lookups plus the plain-language descriptions shown to skiers.
import { L, fmt, len, deg, dur, colourName, colourPlural, aspectName, liftType, getLang } from './i18n.js';

const V = document.querySelector('meta[name=data-version]')?.content || '';
import { dataUrl, pageUrl } from '../../js/site.js';
const get = f => fetch(`${dataUrl('pistes')}${f}${V ? '?v=' + V : ''}`).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const cache = {};
export const load = f => (cache[f] ??= get(f));

export const D = { runs: [], lifts: [], resorts: [], byId: new Map(), liftById: new Map(), resortById: new Map(), meta: {} };
export async function init() {
  const j = await load('runs.json');
  Object.assign(D, { runs: j.runs, lifts: j.lifts, resorts: j.resorts, meta: j.meta });
  D.byId = new Map(j.runs.map(r => [r.id, r])); D.liftById = new Map(j.lifts.map(l => [l.id, l])); D.resortById = new Map(j.resorts.map(r => [r.id, r]));
  // counted: every run; named: those with a name, the only ones ranked (in the areas where OpenStreetMap names less than
  // half of the runs, the unnamed ones are counted too, but touching pieces of one colour are joined: not one real run)
  D.counted = j.runs.filter(r => !r.liaison); D.named = D.counted.filter(r => r.name);
  // medians per colour, used to say "steeper than most blues"
  D.colourStats = {};
  for (const c of ['green', 'blue', 'red', 'black']) {
    const rs = D.named.filter(r => r.colour === c && r.len >= 150); const q = (k, f) => { const v = rs.map(f).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
    D.colourStats[c] = { n: rs.length, s100: q('s100', r => r.slope.s100), len: q('len', r => r.len), score: q('score', r => r.score), drop: q('drop', r => r.drop) };
  }
  return D;
}
export const runName = r => r.name || (r.liaison ? L('Liaison sans nom', 'Unnamed link') : L('Piste sans nom', 'Unnamed run'));
export const unnamedNote = () => L('OpenStreetMap nomme ici moins de la moitié des kilomètres de pistes. Les tronçons sans nom sont comptés comme des pistes ; ceux d’une même couleur qui se touchent n’en font qu’une. Ils n’entrent pas dans les classements.', 'OpenStreetMap names less than half of the kilometres of runs here. Unnamed stretches are counted as runs; those of one colour that touch count as one. They are left out of the rankings.');
export const resortName = id => D.resortById.get(id)?.name || id;
export const liftName = id => { const l = D.liftById.get(id); return l ? (l.name || liftType(l.type)) : id; };
export const liftLabel = id => { const l = D.liftById.get(id); return l ? `${liftType(l.type)} ${l.name || ''}`.trim() : id; };

// Sun character of a run in mid-winter (Dec–Feb)
export function sunWord(r) {
  const h = (r.sun.hours[0] + r.sun.hours[1] + r.sun.hours[2]) / 3;
  if (h < 1.5) return { k: 'shade', t: L('à l’ombre presque tout l’hiver', 'in the shade most of the winter') };
  if (r.sun.am > r.sun.pm + 20) return { k: 'am', t: L('au soleil le matin', 'sunny in the morning') };
  if (r.sun.pm > r.sun.am + 20) return { k: 'pm', t: L('au soleil l’après-midi', 'sunny in the afternoon') };
  if (h >= 5) return { k: 'sun', t: L('au soleil presque toute la journée', 'sunny almost all day') };
  return { k: 'mixed', t: L('soleil et ombre en alternance', 'a mix of sun and shade') };
}
export const winterSun = r => (r.sun.hours[0] + r.sun.hours[1] + r.sun.hours[2]) / 3;

export function difficultyWord(r) {
  if (r.flag > 0) return L('plus dure que la plupart des {0}', 'harder than most {0}', colourPlural(r.colour));
  if (r.flag < 0) return L('plus facile que la plupart des {0}', 'easier than most {0}', colourPlural(r.colour));
  return L('typique d’une {0}', 'a typical {0}', colourName(r.colour));
}
export function lengthWord(r) {
  if (r.len >= 3000) return L('très longue', 'very long'); if (r.len >= 1800) return L('longue', 'long');
  if (r.len >= 800) return L('de longueur moyenne', 'medium-length'); return L('courte', 'short');
}
export function shapeWord(r) {
  if (r.walls.length >= 2) return L('avec {0} murs raides', 'with {0} steep pitches', r.walls.length);
  if (r.walls.length === 1) return L('avec un passage raide', 'with one steep pitch');
  if (r.regularity < 3) return L('très régulière', 'very even');
  if (r.regularity < 5) return L('assez régulière', 'fairly even');
  return L('variée', 'varied');
}
// One sentence a beginner can read
export function summary(r) {
  if (r.liaison) return L('Un tronçon de liaison de {0} sans nom sur la carte OSM.', 'A {0} link with no name on the OSM map.', len(r.len));
  const parts = [
    L('Une {0} <strong>{1}</strong> ({2}, {3} m de dénivelé), {4}', 'A <strong>{1}</strong> {0} ({2}, {3} m drop), {4}', colourName(r.colour), lengthWord(r), len(r.len), fmt(r.drop), shapeWord(r)),
    L('<strong>{0}</strong>', '<strong>{0}</strong>', difficultyWord(r)),
    `${sunWord(r).t}`,
  ];
  const flat = r.flats.length > 1 ? L('; attention, {0} replats où il faut parfois pousser', '; mind {0} flat stretches where you may need to push', r.flats.length) : r.flats.length ? L('; attention, un replat où il faut parfois pousser', '; mind one flat stretch where you may need to push') : '';
  return parts.join(', ') + flat + '.';
}
// what a slope feels like, for the glossary and tooltips
export function slopeFeel(d) {
  if (d < 8) return L('presque plat', 'almost flat');
  if (d < 14) return L('doux, idéal pour débuter', 'gentle, good for a first day');
  if (d < 20) return L('soutenu pour un débutant', 'steady for a beginner');
  if (d < 25) return L('franc, typique d’une rouge', 'real slope, typical of a red');
  if (d < 30) return L('raide', 'steep');
  if (d < 35) return L('très raide, typique d’une noire', 'very steep, typical of a black');
  return L('extrême pour une piste', 'extreme for a groomed run');
}
// similarity in a normalised feature space
const FEAT = [[r => Math.log(r.len), 0.6], [r => r.drop / 300, 1], [r => r.slope.s100 / 6, 1.2], [r => r.slope.mean / 5, 1], [r => winterSun(r) / 2, 0.6], [r => r.score / 1.5, 1]];
export function similar(r, pool = D.named, k = 5) {
  const f = x => FEAT.map(([g, w]) => g(x) * w);
  const a = f(r);
  return pool.filter(x => x.id !== r.id && x.len >= 150).map(x => [x, Math.hypot(...f(x).map((v, i) => v - a[i]))]).sort((p, q) => p[1] - q[1]).slice(0, k).map(p => p[0]);
}
export const timeWord = r => `${dur(r.time.relax)}`;
// Each run has its own page (for search engines and sharing): /<area>/pistes/<id>/
export const runUrl = id => pageUrl('pistes', id);
export const lang = getLang;
export { deg, aspectName };
