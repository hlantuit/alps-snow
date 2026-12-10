// Which domains the backfill workflow (.github/workflows/backfill.yml) should bake next for one slow task: the N whose
// file is missing or oldest. "Oldest" is the later of the file's own "generated" time and the last attempt recorded in
// backfill-state.json, so a domain whose script fails (no station, a source down) waits its turn instead of being
// picked every hour. Prints the domain ids, one line, space separated.
// node scripts/backfill-pick.mjs <climate|verification|snowcal> <N>     (repo root)
// node scripts/backfill-pick.mjs --mark <task> <ids...>                  records the attempt time of those domains
import fs from 'node:fs'; import path from 'node:path';
const STATE = 'backfill-state.json';
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
if (process.argv[2] === '--mark') {
  const [task, ...ids] = process.argv.slice(3); const now = new Date().toISOString();
  state[task] ??= {}; for (const id of ids) state[task][id] = now;
  fs.writeFileSync(STATE, JSON.stringify(state, null, 1) + '\n'); process.exit(0);
}
const [task, n] = [process.argv[2], +process.argv[3] || 1];
const FILE = { climate: 'climate.json', verification: 'verification.json', snowcal: 'snowcal.json' }[task];
if (!FILE) { console.error('backfill-pick: unknown task', task); process.exit(1); }
import { pathToFileURL } from 'node:url';
const { ALL_DOMAINS } = await import(pathToFileURL(path.resolve('assets/js/config.js')).href);
const find = (dir, out = []) => { if (!fs.existsSync(dir)) return out; for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
  const p = path.join(dir, e.name); if (e.isDirectory()) find(p, out); else if (e.name === FILE) out.push(p); } return out; };
const age = d => {
  const files = find(path.join(d.id, 'data'));
  // climate.json is per village (data/<dataDir>), the other two per domain
  const want = task === 'climate' ? d.villages.length : 1;
  let t = files.length < want ? 0 : Math.min(...files.map(f => { try { return Date.parse(JSON.parse(fs.readFileSync(f, 'utf8')).generated) || 0; } catch { return 0; } }));
  const tried = Date.parse(state[task]?.[d.id] || '') || 0;
  return Math.max(t, tried);
};
console.log(ALL_DOMAINS.map(d => ({ id: d.id, t: age(d) })).sort((a, b) => a.t - b.t).slice(0, n).map(x => x.id).join(' '));
