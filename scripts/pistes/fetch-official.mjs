// Official run list of the domain: the Lumiplan interactive map the resort embeds on its site (OFFICIAL in config.mjs).
// Used as the reference for which runs exist, their
// official names and colours, and the GPS line of runs that OpenStreetMap lacks. Data © La Clusaz / Lumiplan.
// Writes data/sources/official.json (a small subset, kept in the repo so builds are reproducible).
// If the download fails, the previous snapshot is kept.
import fs from 'node:fs';

import { OFFICIAL } from './config.mjs';
// no Lumiplan map for this area (OFFICIAL: null): OpenStreetMap alone
if (!OFFICIAL) { console.log('official: no official run list for this area'); process.exit(0); }
const MAP = OFFICIAL.map;
const API = 'https://public.lumiplay.link/interactive-map/v1/map';
const OUT = 'data/sources/official.json';
const KEEP_TYPES = new Set(['DOWNHILL_SKIING', 'BOARDERCROSS', 'SNOWPARK']);
const COL = { GREEN: 'green', BLUE: 'blue', RED: 'red', BLACK: 'black' };
try {
  const meta = await (await fetch(`${API}/name/${MAP}`)).json();
  const id = meta.id || meta.uuid || meta.mapId;
  if (!id) throw new Error('no map id in ' + JSON.stringify(meta).slice(0, 200));
  const r = await fetch(`${API}/${id}/staticPoiData?lang=fr`); if (!r.ok) throw new Error('HTTP ' + r.status);
  const s = await r.json();
  const items = s.items.map(i => i.data);
  const trails = items.filter(d => d.type === 'TRAIL' && KEEP_TYPES.has(d.trailType) && COL[d.trailLevel]).map(d => ({
    id: d.id, name: d.name.trim(), colour: COL[d.trailLevel], type: d.trailType,
    paths: (d.gps?.paths || []).map(p => ({ a: p.startNodeId, b: p.endNodeId, pts: p.points.map(([lon, lat]) => [+lon.toFixed(6), +lat.toFixed(6)]) })),
  }));
  const lifts = items.filter(d => d.type === 'LIFT').map(d => ({ id: d.id, name: d.name.trim(), paths: (d.gps?.paths || []).map(p => p.points.map(([lon, lat]) => [+lon.toFixed(6), +lat.toFixed(6)])) }));
  if (trails.length < OFFICIAL.min) throw new Error('only ' + trails.length + ' trails');
  fs.mkdirSync('data/sources', { recursive: true }); fs.mkdirSync('cache', { recursive: true });
  const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : null;
  // a run the resort renamed keeps its number in the list: `was` holds its earlier names (and their colour), since OpenStreetMap still has them
  // (Praz de Lys renamed twenty runs in December 2026, which dropped six kilometres)
  for (const t of trails) { const o = old?.trails.find(x => x.id === t.id); if (!o) continue;
    const was = [...(o.was || []), ...(o.name.toLowerCase() !== t.name.toLowerCase() ? [[o.name, o.colour]] : [])].filter(([n], i, a) => n !== t.name && a.findIndex(x => x[0] === n) === i); if (was.length) t.was = was; }
  if (old && JSON.stringify([old.trails, old.lifts]) === JSON.stringify([trails, lifts])) { console.log('official: no change since', old.fetched); process.exit(0); }
  fs.writeFileSync('cache/official-changed', '1'); // the weekly run rebuilds these areas only (update-pistes.yml)
  fs.writeFileSync(OUT, JSON.stringify({ fetched: new Date().toISOString(), source: OFFICIAL.source, trails, lifts }));
  console.log('official:', trails.length, 'runs,', trails.filter(t => t.paths.length).length, 'with GPS,', lifts.length, 'lifts');
} catch (e) {
  console.log(`::warning::official run list not refreshed (${e.message}); keeping ${fs.existsSync(OUT) ? 'the previous snapshot' : 'nothing'}`);
}
