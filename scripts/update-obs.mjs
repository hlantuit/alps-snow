// Bakes the recent observations of the domain's stations whose source the browser cannot read live (no CORS, or
// files too large for a page) into data/obs.json: last 8 days hourly + 100 days of 06 UTC snow depths per station
// (assets/js/obs.js, providers with a `bake`). Météo-France stations are read live by the page: nothing to bake.
// Run from the domain folder (<domain>/), hourly in update-data.yml.
import fs from 'fs';
import { log, writeJSON } from './common.mjs';
import { DOMAIN_STATIONS } from '../assets/js/config.js';
import * as OBS from '../assets/js/obs.js';

const todo = DOMAIN_STATIONS.filter(s => OBS.PROVIDERS[OBS.srcOf(s)]?.bake);
if (!todo.length) { log('no station to bake'); process.exit(0); }
let prev = {};
try { prev = JSON.parse(fs.readFileSync('data/obs.json', 'utf8')).stations || {}; } catch (e) { /* first run */ }

const DAY = 864e5;
const stations = {}; let ok = 0;
for (const s of todo) {
  const key = `${OBS.srcOf(s)}:${s.id}`;
  try {
    const b = await OBS.PROVIDERS[OBS.srcOf(s)].bake(String(s.id), prev[key]);
    // keep the 06 UTC depths of earlier bakes that this one no longer reaches (sources serving only a few days)
    const byTime = new Map((prev[key]?.daily06 || []).map(r => [r.time, r]));
    for (const r of b.daily06) byTime.set(r.time, r);
    const daily06 = [...byTime.values()].filter(r => r.time > Date.now() - 100 * DAY).sort((a, b) => a.time - b.time);
    stations[key] = { hourly: b.hourly, daily06 };
    ok++; log(key, b.hourly.length, 'hours,', daily06.length, 'days at 06 UTC');
  } catch (e) {
    log('::warning::', key, e.message);
    if (prev[key]) stations[key] = prev[key]; // keep the last good bake
  }
}
// a run where every station failed keeps the old file (the page then shows its age)
if (!ok) { log('::warning:: no station baked: data/obs.json kept'); process.exit(0); }
writeJSON('data/obs.json', { fetched: new Date().toISOString(), stations });
