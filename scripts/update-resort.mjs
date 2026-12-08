// Resort snow report (snow depths, avalanche danger, open runs) of the domain the script runs from (<domain>/).
// The area file says where it comes from: DOMAIN.report.source picks scripts/resort-<source>.mjs ('lumiplan': any
// resort publishing a Lumiplan bulletin, with `station`), written to data/resort.json. Villages with their own
// `report` (Les 3 Vallées: one Lumiplan bulletin per resort) get data/<dataDir>resort.json each, from a child process
// per village (env SITE_ID picks the village in config.js).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMAIN_INFO, SITE_IDS } from '../assets/js/config.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const { RESORTS } = await import(`../assets/js/areas/${DOMAIN_INFO.id}.js`);
const own = SITE_IDS.map(id => RESORTS[id]).filter(r => r.report);
if (own.length) {
  let failed = 0;
  for (const r of own) {
    const res = spawnSync(process.execPath, [path.join(here, `resort-${r.report.source}.mjs`)], { stdio: 'inherit',
      env: { ...process.env, SITE_ID: r.id, RESORT_OUT: `data/${r.dataDir || ''}resort.json` } });
    if (res.status) { failed++; console.log(`::warning::resort report failed for ${r.id}`); }
  }
  process.exit(failed === own.length ? 1 : 0);
}
const src = DOMAIN_INFO.report?.source;
if (!src) { console.log('[resort] no report source for', DOMAIN_INFO.id); process.exit(0); }
await import(`./resort-${src}.mjs`);
