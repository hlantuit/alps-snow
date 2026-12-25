// Which runs are open, for every area with a readable source, matched to the site's runs: <domain>/data/open.json
// { at, source, open: [ids], part, plan, closed }. Run from the repo's root by the "open" job of update-data.yml (hourly).
// Sources: the Lumiplan interactive map (areas with runs.OFFICIAL; GPS lines of data/sources/official.json),
// open-piste (CC BY 4.0, read four times a day: assets/js/run-status.js) and the Open Data Hub South Tyrol (CC0).
// Readings are taken from 9:00 to 16:30: in the evening every feed says "closed", which tells nothing about the
// day, so the afternoon's last reading stays. From 7:00 to 9:00 the interactive maps (Lumiplan) already announce the day's
// runs ("planned" or "open"): such an early reading counts once it names at least half as many runs as the last one did
// (before, the staff are still filling it in, or the area is shut). ANYTIME=1 skips that rule, ONLY=id1,id2 limits the areas.
// On any doubt (feed down, names that no longer match) the old file stays; the page hides it after a day.
import fs from 'node:fs';
import { ALL_DOMAINS } from '../assets/js/config.js';
import { OPEN_PISTE } from '../assets/js/run-status.js';

const UA = { headers: { 'User-Agent': 'alps-snow' }, signal: undefined };
const json = async u => { const r = await fetch(u, { ...UA, signal: AbortSignal.timeout(40000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const ONLY = process.env.ONLY?.split(','), ANYTIME = !!process.env.ANYTIME;
const paris = d => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, h: +p.hour + p.minute / 60 }; };
const inHours = d => { const p = paris(d); return p.day === paris(new Date()).day && p.h >= 9 && p.h <= 16.5; };
const early = paris(new Date()).h >= 7 && paris(new Date()).h < 9;
if (!ANYTIME && !early && !inHours(new Date())) { console.log('[open] outside ski hours, last readings kept'); process.exit(0); }

// names: no accents, articles, "piste" or punctuation; "haut"/"bas" aside, because OpenStreetMap often draws both halves as one run
const strip = s => (s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’ʼ.\-–/()]/g, ' ').replace(/\b(le|la|les|l|de|des|du|d|piste|pista|abfahrt)\b/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\biii\b/g, '3').replace(/\bii\b/g, '2').replace(/\bi\b/g, '1').replace(/\bste\b/g, 'sainte').replace(/\s+/g, ' ').trim();
const base = s => strip(s).replace(/\b(haut|haute|bas|basse|inferieur|superieur)\b/g, '').replace(/^\d+ (?=[a-z])/, '').replace(/\b([a-z]{3,})s\b/g, '$1').replace(/(.)\1/g, '$1').replace(/\s+/g, '');
const full = s => strip(s).replace(/\s+/g, '');
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (a[1] - b[1]) * 110540);

// one state for a run from the entries that stand for it (a run in several pieces may be partly open)
function combine(states) {
  const s = new Set(states); if (!s.size) return null;
  if (s.size === 1) return [...s][0];
  return s.has('open') || s.has('part') ? 'part' : 'plan';
}
// entries: { name, colour?, state, at?: [[lon, lat]...], zone? }
function match(runs, lines, entries) {
  const idx = new Map(); const put = (k, e) => { if (k) (idx.get(k) || idx.set(k, []).get(k)).push(e); };
  for (const e of entries) for (const n of e.names) { put('f' + full(n), e); put('b' + base(n), e); }
  const twins = new Map(); for (const r of runs) { const k = base(r.name); twins.set(k, (twins.get(k) || 0) + 1); }
  const out = { open: [], part: [], plan: [], closed: [] }; let unsure = 0;
  // two runs of one name and colour more than a kilometre apart (Glacier at Solaise and on the Grande Motte), but fewer such runs in the
  // feed: nothing tells which one it means, so neither gets its state
  const alike = (r, name, colour) => base(name) === base(r.name) && (!colour || colour === r.colour);
  const apart = (p, q) => p && q && !p.some(a => q.some(b => dist(a, b) < 1000));
  const lost = r => { const far = runs.filter(o => o !== r && alike(r, o.name, o.colour) && apart(lines.get(r.id), lines.get(o.id))).length; return far > 0 && entries.filter(e => e.names.some(n => alike(r, n, e.colour))).length < far + 1; };
  for (const r of runs) {
    let c = []; for (const n of [r.name, ...r.name.split(/\s[-–/]\s/)]) { c = idx.get('f' + full(n)) || idx.get('b' + base(n)) || []; if (c.length) break; }
    c = [...new Set(c)]; if (!c.length) continue;
    if (c.length > 1 && c.some(e => e.colour === r.colour)) c = c.filter(e => !e.colour || e.colour === r.colour);
    const pts = lines.get(r.id);
    if (c.some(e => e.at?.length) && pts) c = c.filter(e => !e.at?.length || e.at.some(p => pts.some(q => dist(p, q) < e.near)));
    else if (lost(r)) { unsure++; continue; }
    else if (new Set(c.map(e => e.zone)).size > 1 || twins.get(base(r.name)) > 1) { if (new Set(c.map(e => e.state)).size > 1) { unsure++; continue; } } // two namesakes that disagree
    const s = combine(c.map(e => e.state).filter(Boolean)); if (s) out[s].push(r.id);
  }
  return { out, unsure };
}

const LUMI = { OPEN: 'open', FORECAST: 'plan', CLOSED: 'closed', CLOSED_CONTEST: 'closed', STOPPED: 'closed', OUT_OF_PERIOD: 'closed', OUT_OF_PERIOD_SEASON_ENDING: 'closed' };
async function lumiplan(d) {
  const API = 'https://public.lumiplay.link/interactive-map/v1/map', o = JSON.parse(fs.readFileSync(`${d.id}/pistes/data/sources/official.json`));
  const m = await json(`${API}/name/${d.runs.OFFICIAL.map}`), live = await json(`${API}/${m.id || m.uuid || m.mapId}/dynamicPoiData?lang=fr`);
  const st = new Map(live.items.map(i => [i.id, LUMI[i.openingStatus]]));
  return { source: 'lumiplan', at: new Date(), entries: o.trails.filter(t => t.type === 'DOWNHILL_SKIING').map(t => ({ names: [t.name], colour: t.colour, state: st.get(t.id), at: t.paths.map(p => p.pts[Math.floor(p.pts.length / 2)]).filter(Boolean), near: 120 })) };
}
const OP = { open: 'open', scheduled: 'plan', on_hold: 'closed', 'on hold': 'closed', closed: 'closed', out_of_period: 'closed' };
async function openPiste(d) {
  const entries = []; let at = null;
  for (const slug of OPEN_PISTE[d.id]) {
    const j = await json(`https://open-piste.raed.dev/resorts/${slug}`); if (!j.pistes?.length || !j.pistes_updated_at) continue;
    const t = new Date(j.pistes_updated_at); if (!ANYTIME && !inHours(t)) continue;
    if (!at || t < at) at = t;
    for (const p of j.pistes) if (p.activity_type === 'downhill') entries.push({ names: [p.name], colour: p.difficulty, state: OP[p.status], zone: slug });
  }
  return { source: 'open-piste', at, entries };
}
// Dolomiti Superski and the South Tyrol resorts: kept for checking only ("held": the page ignores the file) until the
// open flag is shown to follow the resorts' daily closures
const HELD = ['alta-badia', 'val-gardena', 'cortina', 'kronplatz', 'tre-cime', 'val-di-fassa', 'civetta', 'san-pellegrino', 'klausberg', 'arabba', 'latemar', 'san-martino', 'gitschberg-jochtal'];
let tyrol = null;
async function odh(d) {
  tyrol ||= (async () => { const all = []; for (let p = 1; p < 20; p++) { const j = await json(`https://tourism.api.opendatahub.com/v1/ODHActivityPoi?pagenumber=${p}&pagesize=200&tagfilter=slopes`); all.push(...j.Items); if (!j.NextPage) break; } return all; })();
  const b = d.bbox;
  const entries = (await tyrol).filter(a => a.Active).map(a => { const g = (a.GpsInfo || []).find(x => x.Latitude); return { names: [...new Set(Object.values(a.Detail || {}).flatMap(x => [x?.Title || '', ...(x?.Title || '').split(/\s[-–/]\s/)]).filter(Boolean))], state: a.IsOpen ? 'open' : 'closed', at: g ? [[g.Longitude, g.Latitude]] : [], near: 600 }; })
    .filter(e => e.at[0] && e.at[0][0] > b.w && e.at[0][0] < b.e && e.at[0][1] > b.s && e.at[0][1] < b.n);
  return { source: 'opendatahub', at: new Date(), held: true, entries };
}

let failed = 0, areas = 0; const sum = { open: 0, part: 0, plan: 0, closed: 0, runs: 0 };
for (const d of ALL_DOMAINS) {
  if (ONLY && !ONLY.includes(d.id)) continue;
  const read = d.runs.OFFICIAL ? lumiplan : OPEN_PISTE[d.id] ? openPiste : HELD.includes(d.id) ? odh : null; if (!read || early && !ANYTIME && read !== lumiplan) continue;
  try {
    const s = await read(d); if (!s.entries.length) { console.log(`[open] ${d.id}: no reading for today yet`); continue; }
    const runs = JSON.parse(fs.readFileSync(`${d.id}/pistes/data/runs.json`)).runs.filter(r => r.name && !r.liaison);
    const lines = new Map(); for (const f of JSON.parse(fs.readFileSync(`${d.id}/pistes/data/pistes.geojson`)).features) lines.set(f.properties.id, (lines.get(f.properties.id) || []).concat(f.geometry.coordinates.flat()));
    const { out, unsure } = match(runs, lines, s.entries), n = Object.values(out).reduce((t, v) => t + v.length, 0);
    console.log(`[open] ${d.id}: ${n}/${runs.length} runs known, ${out.open.length} open, ${out.part.length} partly, ${out.plan.length} planned, ${out.closed.length} closed${unsure ? `, ${unsure} unsure` : ''}${s.held ? ' (held)' : ''}`);
    if (process.env.MISS) console.log('   no status:', runs.filter(r => !Object.values(out).some(v => v.includes(r.id))).map(r => `${r.name} (${r.colour})`).join(', '), '\n   feed:', s.entries.map(e => e.names[0]).join(', '));
    if (n < runs.length * 0.2) throw new Error(`only ${n} of ${runs.length} runs matched`);
    if (early && !ANYTIME) {
      let old = {}; try { old = JSON.parse(fs.readFileSync(`${d.id}/data/open.json`)); } catch { /* first reading */ }
      const on = o => ['open', 'part', 'plan'].reduce((t, k) => t + (o[k]?.length || 0), 0);
      if (on(out) < Math.max(1, on(old) / 2)) { console.log(`[open] ${d.id}: too early, last reading kept`); continue; }
    }
    fs.mkdirSync(`${d.id}/data`, { recursive: true });
    fs.writeFileSync(`${d.id}/data/open.json`, JSON.stringify({ at: s.at.toISOString(), source: s.source, ...(s.held ? { held: true } : {}), ...out }));
    areas++; if (!s.held) { sum.runs += runs.length; for (const k in out) sum[k] += out[k].length; }
  } catch (e) { failed++; console.log(`::warning::open runs not read for ${d.id} (${e.message}); last reading kept`); }
}
console.log('[open]', areas, 'areas,', JSON.stringify(sum));
if (failed && !areas) process.exit(1);
