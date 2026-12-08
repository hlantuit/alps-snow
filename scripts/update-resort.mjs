// Resort snow report (snow depths, avalanche danger, open runs) of the domain the script runs from (<domain>/), written
// to data/resort.json. Each domain has its own source and scraper: scripts/resort-<domain>.mjs.
import { DOMAIN_INFO } from '../assets/js/config.js';
await import(`./resort-${DOMAIN_INFO.id}.mjs`);
