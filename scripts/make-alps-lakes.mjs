// One-off: replace the Natural Earth lakes of the home map (assets/data/alps-geo.json, written by make-alps-relief.py)
// with OpenStreetMap outlines (© OpenStreetMap contributors, ODbL), fetched one lake at a time from Nominatim
// (polygon simplified to ≈ 30 m, 1 request per second as its usage policy asks). Cache: .work/lakes/nom-lakes.json.
// node scripts/make-alps-lakes.mjs
import fs from 'node:fs';
const LAKES = [
  ['Lac Léman', 'ch,fr'], ['Bodensee', 'de'], ['Lac de Neuchâtel', 'ch'], ['Lago Maggiore', 'it'], ['Lago di Como', 'it'], ['Lago di Garda', 'it'],
  ['Vierwaldstättersee', 'ch'], ['Zürichsee', 'ch'], ['Lago di Lugano', 'ch'], ['Lago d\'Iseo', 'it'], ['Thunersee', 'ch'], ['Brienzersee', 'ch'],
  ['Lac d\'Annecy', 'fr'], ['Lac du Bourget', 'fr'], ['Walensee', 'ch'], ['Zugersee', 'ch'], ['Bielersee', 'ch'], ['Murtensee', 'ch'],
  ['Chiemsee', 'de'], ['Starnberger See', 'de'], ['Ammersee', 'de'], ['Attersee', 'at'], ['Traunsee', 'at'], ['Mondsee', 'at'], ['Wolfgangsee', 'at'],
  ['Wörthersee', 'at'], ['Millstätter See', 'at'], ['Ossiacher See', 'at'], ['Lac de Serre-Ponçon', 'fr'], ['Lago d\'Orta', 'it'], ['Sihlsee', 'ch'],
  ['Sempachersee', 'ch'], ['Hallwilersee', 'ch'], ['Greifensee', 'ch'], ['Lac de Joux', 'ch'], ['Lago di Varese', 'it'], ['Lago di Caldonazzo', 'it'],
  ['Kochelsee', 'de'], ['Walchensee', 'de'], ['Tegernsee', 'de'], ['Forggensee', 'de'], ['Achensee', 'at'], ['Zeller See', 'at'], ['Lac de Sainte-Croix', 'fr'],
  ['Lac de Vouglans', 'fr'], ['Lago di Resia', 'it'], ['Lago di Santa Croce', 'it'], ['Lago di Molveno', 'it'], ['Bohinjsko jezero', 'si'], ['Blejsko jezero', 'si'],
  ['Lac de Roselend', 'fr'], ['Lac du Mont-Cenis', 'fr'], ['Lac de Tignes', 'fr'], ['Lago di Mezzola', 'it'], ['Silsersee', 'ch'],
  ['Lac de la Gruyère', 'ch'], ['Lac des Dix', 'ch'], ['Ägerisee', 'ch'], ['Sarnersee', 'ch'],
];
const CACHE = '.work/lakes/nom-lakes.json';
fs.mkdirSync('.work/lakes', { recursive: true });
const have = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
for (const [name, cc] of LAKES) {
  if (have[name]) continue;
  const u = `https://nominatim.openstreetmap.org/search?format=geojson&polygon_geojson=1&polygon_threshold=0.0003&limit=5&countrycodes=${cc}&q=${encodeURIComponent(name)}`;
  const j = await fetch(u, { headers: { 'User-Agent': 'alps-snow-site-build/1.0 (static open-data map)' }, signal: AbortSignal.timeout(60000) }).then(r => r.json());
  const f = (j.features || []).find(f => /^(lake|reservoir)$/.test(f.properties.type) && /Polygon/.test(f.geometry.type));
  if (f) { have[name] = f; fs.writeFileSync(CACHE, JSON.stringify(have)); } else console.log('not found:', name);
  await new Promise(r => setTimeout(r, 1200));
}
const P = 'assets/data/alps-geo.json';
const geo = JSON.parse(fs.readFileSync(P, 'utf8'));
const [[w, n], [e, s]] = geo.corners;
const rnd = r => r.map(c => [Math.round(c[0] * 1e4) / 1e4, Math.round(c[1] * 1e4) / 1e4]); // ≈ 10 m
const feats = geo.features.filter(f => f.properties.k !== 'lake');
let k = 0;
for (const [name] of LAKES) {
  const f = have[name]; if (!f) continue;
  const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const p of polys) if (p[0].some(([x, y]) => x >= w && x <= e && y >= s && y <= n)) { feats.push({ type: 'Feature', properties: { k: 'lake' }, geometry: { type: 'Polygon', coordinates: p.map(rnd) } }); k++; }
}
geo.features = feats;
fs.writeFileSync(P, JSON.stringify(geo));
console.log(k, 'lake polygons,', Math.round(fs.statSync(P).size / 1024), 'KB');
