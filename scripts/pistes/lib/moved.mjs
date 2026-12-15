// Pages of runs that were joined to another run or got a new id: data/moved.json { "<old id>": "<id now>" }, read by
// scripts/build-pages.mjs, which leaves a page forwarding to the run at the old address. A lost run is matched with the
// named run that now holds most of its OpenStreetMap ways, else with the one run of the same name and colour; a run that
// is really gone gets no entry.
import fs from 'node:fs';
export function updateMoved(oldRuns, newRuns, file = 'data/moved.json') {
  const moved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const named = newRuns.filter(r => r.name), ids = new Set(named.map(r => r.id)), gone = [];
  for (const o of oldRuns.filter(r => r.name && !ids.has(r.id))) {
    const ways = new Set(o.osm || []); let best = null, n = 0;
    for (const r of named) { const k = (r.osm || []).filter(w => ways.has(w)).length; if (k > n) { n = k; best = r; } }
    if (!best) { const same = named.filter(r => r.name.toLowerCase() === o.name.toLowerCase() && r.colour === o.colour); if (same.length === 1) best = same[0]; }
    if (best) moved[o.id] = best.id; else gone.push(o.id);
  }
  // follow chains (a -> b -> c) and drop ids that exist again or lead nowhere
  for (const k of Object.keys(moved)) { let t = moved[k], i = 0; while (!ids.has(t) && moved[t] && i++ < 20) t = moved[t]; if (ids.has(k) || !ids.has(t)) delete moved[k]; else moved[k] = t; }
  if (Object.keys(moved).length) fs.writeFileSync(file, JSON.stringify(moved, null, 1) + '\n'); else if (fs.existsSync(file)) fs.rmSync(file);
  return { moved, gone };
}
