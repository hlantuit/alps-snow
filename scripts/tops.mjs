// Writes the position of the top station (top.at = [lat, lon]) into the area files: where the gusts at the top are read (assets/js/summit-wind.js).
// The map label or lift top nearest in height to top.z (the label of the same name first). Run it after adding an area: node scripts/tops.mjs
import fs from 'node:fs';
import { AREA_IDS } from '../assets/js/areas/index.js';
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 77);
let n = 0;
for (const id of AREA_IDS) {
  const file = `assets/js/areas/${id}.js`, A = await import(`../${file}`), runs = `${id}/pistes/data/runs.json`; let s = fs.readFileSync(file, 'utf8');
  const lifts = fs.existsSync(runs) ? JSON.parse(fs.readFileSync(runs, 'utf8')).lifts || [] : [];
  const C = [...(A.COMMON.places || []).map(p => ({ n: p.name, lat: p.lat, lon: p.lon, z: p.z })),
    ...lifts.filter(l => l.top && l.zt).map(l => (l.zb > l.zt ? { n: l.name, lat: l.bottom[1], lon: l.bottom[0], z: l.zb } : { n: l.name, lat: l.top[1], lon: l.top[0], z: l.zt }))];
  for (const v of Object.values(A.RESORTS)) {
    if (v.top.at) continue;
    const cost = c => Math.abs(c.z - v.top.z) + km(c, v) * 3 - (c.n === v.top.name ? 60 : 0), q = C.sort((a, b) => cost(a) - cost(b))[0];
    if (!q || Math.abs(q.z - v.top.z) > 60) { console.warn(`${id}: no place found for ${v.top.name} (${v.top.z} m)`); continue; }
    const from = s.search(new RegExp(`\\bid: '${v.id}', name:`)), i = from < 0 ? -1 : s.indexOf(`top: { z: ${v.top.z},`, from);
    if (i < 0) { console.warn(`${id}/${v.id}: top not found in the file`); continue; }
    const k = i + `top: { z: ${v.top.z},`.length; s = `${s.slice(0, k)} at: [${q.lat.toFixed(4)}, ${q.lon.toFixed(4)}],${s.slice(k)}`; n++;
  }
  fs.writeFileSync(file, s);
}
console.log(`${n} tops placed`);
