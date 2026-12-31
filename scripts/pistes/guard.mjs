// After a rebuild, run from <domain>/pistes/: if the area has lost or gained many kilometres of runs against the committed data, the old data come
// back and a warning says so. A resort that renames its runs, or a broken OpenStreetMap extract, must not empty an area without a word, nor a changed outline fill it with its neighbour's runs
// (Arabba, 31 Dec 2026: 56 -> 101 km).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { maxBuffer: 1e9 }).toString();
let old; try { old = JSON.parse(git('show', 'HEAD:./data/runs.json')); } catch { process.exit(0); } // a new area
const km = j => j.runs.reduce((t, r) => t + r.len, 0) / 1000, a = km(old), b = km(JSON.parse(fs.readFileSync('data/runs.json')));
if (((a - b > 3 && b < a * 0.93) || (b - a > 8 && b > a * 1.15)) && !process.env.ALLOW_LOSS) {
  git('checkout', '-q', 'HEAD', '--', './data');
  console.log(`::warning::${process.cwd().split(/[\\/]/).at(-2)}: ${a.toFixed(1)} km of runs would become ${b.toFixed(1)}: rebuild refused, look at it (ALLOW_LOSS=1 to accept)`);
} else console.log(`runs: ${a.toFixed(1)} -> ${b.toFixed(1)} km`);
