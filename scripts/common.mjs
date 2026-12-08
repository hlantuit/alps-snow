// Helpers shared by the data-update scripts (Node ≥ 20, no dependencies).
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = process.cwd(); // the area folder (e.g. la-clusaz/), which holds data/; the workflows run the scripts from there
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

export async function getJSON(url, { tries = 4, wait = 5000 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'alps-snow (GitHub Actions)' } });
      const txt = await r.text();
      let j; try { j = JSON.parse(txt); } catch (e) { throw new Error(`HTTP ${r.status}: ${txt.slice(0, 160)}`); }
      if (j && j.error) {
        // Open-Meteo rate limits: wait a minute and retry
        if (/limit/i.test(j.reason || '')) { log('rate limited, waiting 65 s'); await sleep(65000); continue; }
        throw new Error(j.reason);
      }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return j;
    } catch (e) { last = e; log('retry', i + 1, String(e).slice(0, 160)); await sleep(wait * (i + 1)); }
  }
  throw last;
}

export function writeJSON(rel, obj) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj));
  log('wrote', rel, (fs.statSync(p).size / 1024).toFixed(1), 'kB');
}

// Hourly station observations ({ 'YYYYMMDDHH': [T, RR1, HS, HN] }): the station's provider in assets/js/obs.js
// (station = { id, src } or a bare Météo-France id)
export { MF_RESOURCES as MF } from '../assets/js/config.js';
import * as OBS from '../assets/js/obs.js';
export async function fetchStationHourly(station, sinceKey /* 'YYYYMMDDHH' */) {
  return OBS.provider(station).hourly(getJSON, OBS.idOf(station), sinceKey, log);
}
