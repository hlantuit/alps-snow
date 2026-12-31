// After a rebuild, run from <domain>/pistes/: if the area has lost or gained many kilometres of runs against the committed data, the old data come
// back and a warning says so. A resort that renames its runs, or a broken OpenStreetMap extract, must not empty an area without a word, nor a changed outline fill it with its neighbour's runs
// (Arabba, 31 Dec 2026: 56 -> 101 km).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { NOT_PISTES } from './config.mjs';
const git = (...a) => execFileSync('git', a, { maxBuffer: 1e9 }).toString();
let old; try { old = JSON.parse(git('show', 'HEAD:./data/runs.json')); } catch { process.exit(0); } // a new area
// what the audit takes out on purpose (ski routes, abandoned runs) is no loss: Damüls 17 of 81 km
// nor are runs that a neighbouring area shows and this one no longer does (the Dolomites, where the outlines overlap)
const now = JSON.parse(fs.readFileSync('data/runs.json')), here = new Set(now.runs.flatMap(r => r.osm || []).map(Number)), me = process.cwd().split(/[\\/]/).at(-2), theirs = new Set();
for (const d of fs.readdirSync('../..')) { const f = `../../${d}/pistes/data/runs.json`; if (d !== me && fs.existsSync(f)) for (const r of JSON.parse(fs.readFileSync(f)).runs) for (const w of r.osm || []) theirs.add(+w); }
const kept = r => { const w = (r.osm || []).map(Number); return w.length ? w.filter(i => !NOT_PISTES.has(i) && (here.has(i) || !theirs.has(i))).length / w.length : 1; };
const km = j => j.runs.reduce((t, r) => t + r.len * kept(r), 0) / 1000, a = km(old), b = km(now);
if (((a - b > 3 && b < a * 0.93) || (b - a > 8 && b > a * 1.15)) && !process.env.ALLOW_LOSS) {
  git('checkout', '-q', 'HEAD', '--', './data');
  console.log(`::warning::${me}: ${a.toFixed(1)} km of runs would become ${b.toFixed(1)}: rebuild refused, look at it (ALLOW_LOSS=1 to accept)`);
} else console.log(`runs: ${a.toFixed(1)} -> ${b.toFixed(1)} km`);
