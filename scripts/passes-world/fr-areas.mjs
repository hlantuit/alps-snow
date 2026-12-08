// Prints, as JSON, what scripts/passes-world/measure.py needs to measure the French domains with the world method
// (validation against the LiDAR runs pipeline): id, name, bbox, KEEP box and OTHER_AREAS outline names to leave out,
// and the km / vertical drop of runs.json (liaisons excluded), as on /forfaits/. Usage: node scripts/passes-world/fr-areas.mjs
import fs from 'node:fs';
const { ALL_DOMAINS } = await import('../../assets/js/config.js');
const out = ALL_DOMAINS.map(d => {
  let runs = []; try { runs = JSON.parse(fs.readFileSync(`${d.id}/pistes/data/runs.json`, 'utf8')).runs.filter(x => !x.liaison); } catch { }
  return { id: d.id, name: d.name, country: d.country || 'FR', bbox: d.bbox, keep: d.runs?.KEEP || {}, drop: d.runs?.OTHER_AREAS?.source || null,
    lidar: runs.length ? { km: runs.reduce((t, x) => t + x.len, 0) / 1000, vert: Math.max(...runs.map(x => x.zmax)) - Math.min(...runs.map(x => x.zmin)), n: runs.length } : null };
});
console.log(JSON.stringify(out));
