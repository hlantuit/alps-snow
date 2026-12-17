// Test one series: node scripts/social/try.mjs <kind> <out> [seed] [date] [area or area/run]
// (env PLAYWRIGHT_DIR, FFMPEG; STILLS=0,5,13 writes those seconds as pictures instead of a film)
import fs from 'node:fs'; import * as L from './lib.mjs'; import * as S from './series.mjs';
const [kind, out, seed = 'a', date = new Date().toISOString().slice(0, 10), force] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await L.browser(), t = Date.now();
try { const r = await S[kind](b, out, L.rng(seed), date, force); console.log(JSON.stringify({ ...r, caption: undefined }), `${((Date.now() - t) / 1000).toFixed(0)} s\n${r.caption}`); } finally { await b.close(); }
