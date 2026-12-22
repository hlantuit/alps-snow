// Writes audit/osm-pistes/domains.json: one line per domain (name, country, sectors, official site, our OSM km) for the audit.
import fs from 'fs';
const root = process.cwd();
const { AREA_IDS } = await import('file:///' + root + '/assets/js/areas/index.js');
const out = [];
for (const id of AREA_IDS) {
  const { DOMAIN: D } = await import('file:///' + root + '/assets/js/areas/' + id + '.js');
  const j = JSON.parse(fs.readFileSync(`${id}/pistes/data/runs.json`, 'utf8'));
  const r = j.runs.filter(x => !x.liaison);
  out.push({ id, name: D.name, country: D.country || 'FR', lumiplan: !!D.runs?.OFFICIAL,
    sectors: (D.runs?.RESORTS || []).map(s => s.name), site: D.runsApp?.official?.url || null,
    bbox: D.bbox, ourKm: Math.round(r.reduce((t, x) => t + x.len, 0) / 100) / 10, ourRuns: r.length });
}
fs.writeFileSync('audit/osm-pistes/domains.json', JSON.stringify(out, null, 1));
console.log(out.length, out.filter(x => x.lumiplan).length);
