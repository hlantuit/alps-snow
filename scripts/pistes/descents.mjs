// Works out the descents of the "Routes" tab again from an area's own network (graph.json, runs.json), without a new build of its runs:
// node scripts/pistes/descents.mjs [--dry] [id,id…] (all areas by default). build.mjs does the same at each refresh.
import fs from 'node:fs';
import { AREA_IDS } from '../../assets/js/areas/index.js';
import { descentRoutes } from '../longest-descent.mjs';
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8')), dry = process.argv.includes('--dry'), ids = process.argv.slice(2).find(a => !a.startsWith('--'))?.split(',') || AREA_IDS;
const NP = rd('scripts/pistes/not-pistes.json'), km = r => (r?.ski || 0) / 1000;
for (const id of ids) {
  const dir = `${id}/pistes/data/`; if (!fs.existsSync(dir + 'graph.json') || !fs.existsSync(dir + 'routes.json')) { console.log(id, 'no network'); continue; }
  const J = rd(dir + 'runs.json'), R = rd(dir + 'routes.json'), N = { ...R, ...descentRoutes(rd(dir + 'graph.json'), J.runs, R.villages || [], Object.fromEntries(J.resorts.map(r => [r.id, r.village])), NP[id]) };
  console.log([id, km(R.longest).toFixed(2), km(N.longest).toFixed(2), R.mostDrop.drop, N.mostDrop.drop, R.byColour.map(km).map(x => x.toFixed(1)).join('/'), N.byColour.map(km).map(x => x.toFixed(1)).join('/'), R.villages.map(v => km(v.longest).toFixed(1)).join('/'), N.villages.map(v => km(v.longest).toFixed(1)).join('/')].join('\t'));
  if (!dry) fs.writeFileSync(dir + 'routes.json', JSON.stringify(N));
}
