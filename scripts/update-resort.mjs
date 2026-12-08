// Resort snow report (snow depths, avalanche danger, open runs) of the domain the script runs from (<domain>/), written
// to data/resort.json. The domain's area file says where it comes from: DOMAIN.report.source picks
// scripts/resort-<source>.mjs ('lumiplan': any resort publishing a Lumiplan bulletin, with `station`).
import { DOMAIN_INFO } from '../assets/js/config.js';
const src = DOMAIN_INFO.report?.source;
if (!src) { console.log('[resort] no report source for', DOMAIN_INFO.id); process.exit(0); }
await import(`./resort-${src}.mjs`);
