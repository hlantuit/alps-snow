// Which run pages search engines may list (owner's yes, 30 Dec 2026). With all 9 900 run pages in five languages the site offered Google 51 600
// pages, nearly all of them one sentence long, and on 21 Dec it fell from 3 900 to 100 appearances a day. About 1 000 runs stay in search and get a
// real text (scripts/run-text.mjs); the others stay on the site with "noindex, follow" and outside the sitemaps (build-pages.mjs).
// Chosen in this order: 1. runs people found us for ("searched" in search-runs.json, read in Search Console on 30 Dec 2026: a click or 8 appearances);
// 2. race and famous runs, by name; 3. in each area the two longest, the biggest drop and the steepest; 4. the longest and the steepest of the Alps.
// The list is a file so that a page does not go in and out of search as the data change. Make it again when areas are added, or once a season:
//   node scripts/search-runs.mjs            SEARCHED=<file of "area:run,run …"> adds searched runs
import fs from 'node:fs';
const F = 'scripts/search-runs.json', N = 1000;
const old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : { searched: {} };
const searched = new Set(Object.entries(old.searched).flatMap(([d, r]) => r.map(x => `${d}/${x}`)));
if (process.env.SEARCHED) for (const p of fs.readFileSync(process.env.SEARCHED, 'utf8').split(/\s+/).filter(Boolean)) { const [d, r] = p.split(':'); for (const x of r.split(',')) searched.add(`${d}/${x}`); }
const { AREA_IDS } = await import('../assets/js/areas/index.js');
const FAMOUS = /^(la )?face$|\bstreif\b|lauberhorn|gran risa|\bstelvio\b|saslong|verte des houches|olimpia|kandahar|hara-?kiri|sarenne|chavanette|mur suisse|welt ?cup|world ?cup|coupe du monde|coppa del mondo|\bfis\b|3-?tre|canalone miramonti|la erta|franz klammer|inferno|langer zug|aiguille rouge|combe de caron|grand couloir|roc de fer|\béclipse\b|criterium|critérium|piste de l.ours|mont[- ]fort|(ancienne|piste|la) nationale|vertigine|forcella rossa|men'?s downhill|\bdh\b|schneekristall|planai.*abfahrt|glungezer|patscherkofel|olympia|olympique/i;
const DULL = /liaison|verbindung|collegamento|raccordo|skiweg|ziehweg|traverse|übungs|förderband|snow ?park|board(er)? ?cross|fun ?slope|beginner|zubringer/i;
const runs = [];
for (const d of AREA_IDS) { let j; try { j = JSON.parse(fs.readFileSync(`${d}/pistes/data/runs.json`, 'utf8')); } catch { continue; }
  for (const r of j.runs) if (r.name && !r.liaison) runs.push({ d, id: r.id, key: `${d}/${r.id}`, name: r.name, len: r.len, drop: r.drop, s: r.slope.s100 }); }
const known = new Set(runs.map(r => r.key)), pick = new Map(), seen = new Set(), count = {};
// a second page of the same name in an area ("…-2") only when people searched for it: search engines take the two for copies
const add = (r, why, force) => { const n = `${r.d}|${r.name.toLowerCase()}`; if (pick.size >= N || pick.has(r.key) || !force && seen.has(n)) return; seen.add(n); pick.set(r.key, why); count[why] = (count[why] || 0) + 1; };
const by = k => (a, b) => b[k] - a[k], good = runs.filter(r => r.len >= 600 && !DULL.test(r.name) && /[a-zà-ÿ]{3}/i.test(r.name));
for (const r of runs) if (searched.has(r.key)) add(r, 'searched', true);
for (const r of runs.filter(r => FAMOUS.test(r.name) && !DULL.test(r.name) && r.len >= 500).sort(by('len'))) add(r, 'famous');
for (const d of AREA_IDS) { const a = good.filter(r => r.d === d); for (const r of [...a.sort(by('len')).slice(0, 2), ...a.sort(by('drop')).slice(0, 1), ...a.sort(by('s')).slice(0, 1)]) add(r, 'area'); }
const L = [...good].sort(by('drop')), S = [...good].sort(by('s')); for (let i = 0; i < good.length && pick.size < N; i++) { add(L[i], 'alps'); add(S[i], 'alps'); }
const group = keys => { const o = {}; for (const k of [...keys].filter(k => known.has(k)).sort()) { const [d, r] = k.split('/'); (o[d] ??= []).push(r); } return o; };
const out = { made: new Date().toISOString().slice(0, 10), searched: group(searched), runs: group(pick.keys()) };
fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n');
console.log(pick.size, 'runs of', runs.length, JSON.stringify(count), '· areas', Object.keys(out.runs).length, '· searched but gone:', [...searched].filter(k => !known.has(k)).length);
