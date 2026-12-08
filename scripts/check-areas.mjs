// Checks every ski-area file (assets/js/areas/<id>.js, listed in areas/index.js): the fields each part of the site
// needs are there and consistent (positions inside the box, unique village ids, a scraper for the report source).
// Run after adding or editing an area: node scripts/check-areas.mjs   (exit 1 on any error)
import fs from 'node:fs';
// env AREAS=id1,id2 checks area files not yet listed in areas/index.js
const AREA_IDS = process.env.AREAS ? process.env.AREAS.split(',') : (await import('../assets/js/areas/index.js')).AREA_IDS;
const errors = [], warns = [];
const seenVillages = new Set();
const txt = o => o && typeof o === 'object' && typeof o.fr === 'string' && typeof o.en === 'string';
const num = v => typeof v === 'number' && Number.isFinite(v);
const inBox = (b, lon, lat, pad = 0.15) => lon >= b.w - pad && lon <= b.e + pad && lat >= b.s - pad && lat <= b.n + pad;

for (const id of AREA_IDS) {
  const E = m => errors.push(`${id}: ${m}`), W = m => warns.push(`${id}: ${m}`);
  let A; try { A = await import(`../assets/js/areas/${id}.js`); } catch (e) { E(`cannot load areas/${id}.js: ${e.message}`); continue; }
  const D = A.DOMAIN || {};
  if (D.id !== id) E(`DOMAIN.id is "${D.id}", file is ${id}.js`);
  for (const k of ['name', 'mapLabel']) if (typeof D[k] !== 'string') E(`DOMAIN.${k} missing`);
  for (const k of ['region', 'at', 'of', 'credits']) if (!txt(D[k])) E(`DOMAIN.${k} must be { fr, en }`);
  const b = D.bbox;
  if (!b || ![b.s, b.w, b.n, b.e].every(num) || b.s >= b.n || b.w >= b.e) E('DOMAIN.bbox must be { s, w, n, e } with s < n, w < e');
  else if ((b.n - b.s) * (b.e - b.w) > 0.25) W(`bbox is large (${((b.n - b.s) * 111).toFixed(0)} × ${((b.e - b.w) * 78).toFixed(0)} km): the runs pipeline and IGN vectors get slow`);
  if (D.snowAoi && !(Array.isArray(D.snowAoi) && D.snowAoi.length === 4)) E('DOMAIN.snowAoi must be [W, S, E, N]');
  if (D.report) { if (!fs.existsSync(`scripts/resort-${D.report.source}.mjs`)) E(`no scripts/resort-${D.report.source}.mjs for DOMAIN.report.source`); if (D.report.source === 'lumiplan' && !D.report.station) E('report.station (Lumiplan station slug) missing'); }
  else if (!Object.values(A.RESORTS || {}).some(r => r.report)) W('no DOMAIN.report (nor village reports): no resort snow report');
  const R = D.runs;
  if (!R) E('DOMAIN.runs missing'); else {
    if (!(R.OTHER_AREAS instanceof RegExp) || !(R.EXCLUDE_NAMES instanceof RegExp)) E('runs.OTHER_AREAS and runs.EXCLUDE_NAMES must be RegExps');
    if (!R.KEEP || typeof R.KEEP !== 'object') E('runs.KEEP missing ({} keeps the whole box)');
    if (!Array.isArray(R.RESORTS) || !R.RESORTS.length) E('runs.RESORTS (sectors) missing');
    else for (const s of R.RESORTS) { if (!s.id || !s.name || !Array.isArray(s.ref) || !Array.isArray(s.village)) E(`runs.RESORTS entry ${s.id || '?'}: id, name, ref [lon, lat], village [lon, lat]`); else if (b && !inBox(b, ...s.ref)) E(`runs.RESORTS ${s.id}: ref outside the box`); }
    if (R.OFFICIAL === null) W('runs.OFFICIAL is null: no official run list, OpenStreetMap alone');
    else if (!R.OFFICIAL || !R.OFFICIAL.map || !num(R.OFFICIAL.min) || !R.OFFICIAL.source) E('runs.OFFICIAL { map (Lumiplan map id), min, source } (or null) missing');
    if (!Array.isArray(R.MELT_POINT) || (b && !inBox(b, ...R.MELT_POINT))) E('runs.MELT_POINT [lon, lat] missing or outside the box');
  }
  const P = D.runsApp;
  if (!P) E('DOMAIN.runsApp missing'); else {
    if (!['sector', 'resort'].includes(P.unit)) E("runsApp.unit must be 'sector' or 'resort'");
    if (!Array.isArray(P.center) || !num(P.zoom) || (b && !inBox(b, ...P.center, 0))) E('runsApp.center [lon, lat] (inside the box) and zoom');
    if (!P.official || !P.official.url || !P.official.host || !txt(P.official.of)) E('runsApp.official { url, host, of: { fr, en } }');
    for (const k of ['kicker', 'lead', 'unitsNote', 'weather', 'calib']) if (!txt(P[k])) E(`runsApp.${k} must be { fr, en }`);
    if (R && Array.isArray(R.RESORTS)) for (const s of R.RESORTS) if (s.name.length > 18 && !(P.short || {})[s.id]) W(`runsApp.short has no short name for sector ${s.id} ("${s.name}")`);
  }
  // villages (one weather page each)
  const V = Object.values(A.RESORTS || {});
  if (!V.length) E('RESORTS (villages) missing');
  for (const r of V) {
    const e = m => E(`village ${r.id}: ${m}`);
    if (seenVillages.has(r.id)) e('id used twice (village ids are page URLs: unique across the site)'); seenVillages.add(r.id);
    if (AREA_IDS.includes(r.id) && !(V.length === 1 && r.id === id)) e('id equals a domain id');
    for (const k of ['name', 'app']) if (typeof r[k] !== 'string') e(`${k} missing`);
    for (const k of ['at', 'of', 'ava']) if (!txt(r[k])) e(`${k} must be { fr, en, … }`);
    if (![r.lat, r.lon, r.elev].every(num)) e('lat, lon, elev'); else if (b && !inBox(b, r.lon, r.lat)) e('position outside the box');
    if (!r.base || !num(r.base.z) || !r.top || !num(r.top.z) || !r.top.name) e('base { z, name }, top { z, name, short }');
    if (!Array.isArray(r.levels) || r.levels.length < 2) e('levels (elevations for the fresh-snow profile)');
    if (!r.map || !Array.isArray(r.map.center) || !num(r.map.zoom)) e('map { center, zoom, view3d }');
    if (!('avaMassif' in r)) e('avaMassif (Météo-France massif name, or null)');
    if (r.report && (!fs.existsSync(`scripts/resort-${r.report.source}.mjs`) || (r.report.source === 'lumiplan' && !r.report.station))) e('report { source, station }: no scraper or no Lumiplan station');
    for (const k of ['nivo', 'auto']) if (r[k] && (!r[k].id || !num(r[k].elev) || !txt(r[k].at))) e(`${k}: Météo-France station { id, name, elev, lat, lon, at, of }`);
    if (typeof r.dataDir !== 'string') e("dataDir ('' for the first village, '<name>/' for the others)");
    if (typeof r.dataDir === 'string' && !fs.existsSync(`${id}/data/${r.dataDir}`)) W(`village ${r.id}: ${id}/data/${r.dataDir} does not exist yet (the first data run creates it)`);
  }
  const C = A.COMMON || {};
  for (const k of ['nivo', 'auto']) if (!C[k] || !C[k].id || !num(C[k].elev) || !txt(C[k].at) || !txt(C[k].of)) E(`COMMON.${k}: Météo-France station { id, name, elev, lat, lon, at, of }`);
  if (!Array.isArray(C.snowStations) || !C.snowStations.length) E('COMMON.snowStations (snow-depth stations for the snowpack calibration)');
  if (!Array.isArray(C.bounds) || C.bounds.length !== 2) E('COMMON.bounds [[w, s], [e, n]] (pannable map)');
  if (!Array.isArray(C.places)) W('COMMON.places (map labels) missing');
  if ((D.country || 'FR') === 'FR' && (!A.MF || !A.MF.latest || !A.MF.previous)) E('MF { latest, previous }: data.gouv.fr hourly resource ids of the département');
  if (typeof A.cams !== 'function') E('cams(villageId) function missing (return [] for none)');
  if (!fs.existsSync(id)) W(`folder ${id}/ does not exist yet (mkdir ${id}/data ${id}/pistes/data)`);
}
for (const w of warns) console.log('warning:', w);
for (const e of errors) console.error('ERROR:', e);
console.log(`${AREA_IDS.length} areas, ${seenVillages.size} villages, ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length ? 1 : 0);
