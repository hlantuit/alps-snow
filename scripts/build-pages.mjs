// Writes every page of the site from templates/meteo.html and templates/pistes.html, one static HTML file per
// area × mode × language, so that each has its own URL, title, description, canonical and hreflang links, Open Graph
// tags, JSON-LD and a short pre-rendered text (snow report, run list) that search engines and no-JS readers see
// before the app replaces it. Also writes the landing pages, sitemap.xml, robots.txt and manifest.webmanifest.
//   /<village>/            weather, French      /<lang>/<village>/          weather, other languages
//   /<domain>/pistes/      runs, French         /<lang>/<domain>/pistes/    runs, other languages
//   /<domain>/pistes/<run>/  one page per named run (its card)
//   /<domain>/             a domain with several villages (Les Sybelles): the list of its villages
// A domain is a ski area whose folder holds the data (<domain>/data/, <domain>/pistes/data/); La Clusaz is its own
// domain and only village. Every page gets the same header (village or domain, Weather / Runs tabs, the mode's
// sections, the domain's other villages, language links).
// Run from the repo root after any change to templates/ or assets/, and by the data workflows after new data.
// Usage: node scripts/build-pages.mjs
import { zoomButton } from './chart-zoom.mjs';
import { LOGO } from './logo.mjs';
import fs from 'node:fs';
import { holidays } from './holidays.mjs'; import path from 'node:path'; import crypto from 'node:crypto';

export const BASE = 'https://pistemeter.com/';
import { bakedNow } from './baked-now.mjs';
import { tOf } from '../assets/js/i18n.js';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin, Pin, loadDict } from '../assets/i18n/index.js';
for (const l of LANGS) await loadDict(l);
// Version stamp for cache busting: a hash of the code and templates (line endings and path separators normalised, so a
// Windows checkout and the Actions runner agree), so pages only change when code or data change
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
// The runs app's styles for the village pages, where it sits inside the weather page: every rule limited to .runs-app
const { scopeCss } = await import('./scope-css.mjs');
{ const f = 'assets/pistes/css/embed.css', css = scopeCss(fs.readFileSync('assets/pistes/css/app.css', 'utf8'));
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== css) fs.writeFileSync(f, css); }
const V = (() => { const h = crypto.createHash('sha1'); for (const f of ['assets', 'templates', 'vendor'].flatMap(walk).map(f => f.split(path.sep).join('/')).sort()) h.update(f).update(fs.readFileSync(f).toString('latin1').replace(/\r\n/g, '\n')); return h.digest('hex').slice(0, 10); })();
const today = new Date().toISOString().slice(0, 10);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const readJson = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const fmtN = (v, lang, d = 0) => new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: d, minimumFractionDigits: d }).format(v).replace(/ /g, ' ');
const pagePath = (area, mode, lang, run = null) => `${lang === 'fr' ? '' : lang + '/'}${area}/${mode === 'pistes' ? 'pistes/' : ''}${run ? encodeURIComponent(run) + '/' : ''}`;
// ', facing north' etc. as whole phrases (word order and case differ by language)
const FACING = (a, l) => ({ N: Lin(l, ', orientée nord', ', facing north'), NE: Lin(l, ', orientée nord-est', ', facing north-east'), E: Lin(l, ', orientée est', ', facing east'),
  SE: Lin(l, ', orientée sud-est', ', facing south-east'), S: Lin(l, ', orientée sud', ', facing south'), SW: Lin(l, ', orientée sud-ouest', ', facing south-west'),
  W: Lin(l, ', orientée ouest', ', facing west'), NW: Lin(l, ', orientée nord-ouest', ', facing north-west') })[a] || '';
const T = { meteo: fs.readFileSync('templates/meteo.html', 'utf8'), pistes: fs.readFileSync('templates/pistes.html', 'utf8') };
const COLOUR = (c, l) => ({ green: Lin(l, 'verte', 'green'), blue: Lin(l, 'bleue', 'blue'), red: Lin(l, 'rouge', 'red'), black: Lin(l, 'noire', 'black'), off: Lin(l, 'itinéraire', 'route') })[c] || c;
// 'piste verte' / 'green run' as one phrase
const RUN_KIND = (c, l) => ({ green: Lin(l, 'piste verte', 'green run'), blue: Lin(l, 'piste bleue', 'blue run'), red: Lin(l, 'piste rouge', 'red run'), black: Lin(l, 'piste noire', 'black run'), off: Lin(l, 'itinéraire', 'route') })[c] || c;
const RUN_KINDS = (c, l) => ({ green: Lin(l, 'pistes vertes', 'green runs'), blue: Lin(l, 'pistes bleues', 'blue runs'), red: Lin(l, 'pistes rouges', 'red runs'), black: Lin(l, 'pistes noires', 'black runs') })[c];
const pages = []; let hidden = 0; // pages written with noindex, outside the sitemaps
import { fcAt } from '../assets/js/run-weather.js'; import { snowRange } from '../assets/js/snow-range.js';
import { inSearch, runText, villageFor } from './run-text.mjs'; // the ~1 000 runs search engines may list, and their text
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null; // test builds: these domains only, no sitemap

async function areaInfo(area) {
  process.env.SITE_ID = area;
  const m = await import(`../assets/js/config.js?area=${area}`);
  return { ...m.SITE, D: m.DOMAIN_INFO, hasCams: m.CAMS.length > 0 || !!m.SITE.camsPage };
}
const { ALL_DOMAINS } = await import('../assets/js/config.js');
const { TOWNS } = await import('../assets/js/areas/towns.js');

function text(area, S, mode, lang, run = null, sector = '') {
  const l = lang; const region = Pin(l, S.region); const dof = S.D.of.fr, dn = S.D.name;
  if (run) {
    const kind = RUN_KIND(run.colour, l), col = COLOUR(run.colour, l); const n = v => fmtN(v, l);
    return {
      title: Lin(l, '{0} — {1} {2} : {3} m, {4} m de dénivelé', '{0} — {1} at {5}: {3} m long, {4} m drop', run.name, kind, dof, n(run.len), n(run.drop), dn),
      desc: ((S.D.country || 'FR') === 'FR' ? Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide à {8}° sur 100 m{9}. Mesurée sur le relief LiDAR de l’IGN.',
        'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on the IGN LiDAR terrain.',
        run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn) : S.D.country === 'AT' ? Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide à {8}° sur 100 m{9}. Mesurée sur le relief laser ALS du BEV.', 'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on the BEV’s ALS laser terrain.', run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn) : S.D.country === 'DE' ? Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide à {8}° sur 100 m{9}. Mesurée sur le relief Mapterhorn (modèles de terrain nationaux ouverts).', 'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on Mapterhorn terrain (open national terrain models).', run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn) : S.D.country === 'IT' ? Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide à {8}° sur 100 m{9}. Mesurée sur les modèles de terrain ouverts de la Province de Bolzano et de l’INGV (TINITALY).', 'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on the open terrain models of the Province of Bolzano and INGV (TINITALY).', run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn) : Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide à {8}° sur 100 m{9}. Mesurée sur le relief swissALTI3D de swisstopo.', 'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on swisstopo’s swissALTI3D terrain.', run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn)),
      name: run.name, h1: Lin(l, '{0}, {1} {2}', '{0}, {1} at {3}', run.name, kind, dof, dn),
    };
  }
  if (mode === 'meteo') return { // no danger level on the page: not promised in the description
    title: S.hasCams ? Lin(l, 'Météo {0} : enneigement, prévisions neige à 15 jours, webcams', '{0} snow report and weather: 15-day snow forecast, webcams', S.name)
      : Lin(l, 'Météo {0} : enneigement et prévisions neige à 15 jours', '{0} snow report and weather: 15-day snow forecast', S.name),
    desc: S.ava?.region && !avaOpen(S.ava.region) ? Lin(l, 'Enneigement et météo, {0} ({1}) : hauteur de neige, neige fraîche par altitude, limite pluie-neige et vent. Prévisions vérifiées sur place.',
      'Snow report and weather for {0} ({1}): snow depth, fresh snow by elevation, rain–snow line and wind. Forecasts verified on site.', S.name, region)
      : Lin(l, 'Enneigement et météo, {0} ({1}) : hauteur de neige, neige fraîche par altitude, limite pluie-neige, vent et risque d’avalanche. Prévisions vérifiées sur place.',
      'Snow report and weather for {0} ({1}): snow depth, fresh snow by elevation, rain–snow line, wind and avalanche danger. Forecasts verified on site.', S.name, region),
    h1: Lin(l, '{0} : météo et enneigement', '{0}: snow report and weather', S.name),
  };
  return {
    title: Lin(l, 'Pistes de ski {0} : carte, longueur, pente et dénivelé', '{1} ski runs: map, length, slope and vertical drop', dof, dn),
    desc: ((S.D.country || 'FR') === 'FR' ? Lin(l, 'Chaque piste {0} mesurée sur le relief LiDAR de l’IGN : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.',
      'Every ski run of {1} measured on the IGN LiDAR terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn) : S.D.country === 'AT' ? Lin(l, 'Chaque piste {0} mesurée sur le relief laser ALS du BEV : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.', 'Every ski run of {1} measured on the BEV’s ALS laser terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn) : S.D.country === 'DE' ? Lin(l, 'Chaque piste {0} mesurée sur le relief Mapterhorn (modèles de terrain nationaux ouverts) : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.', 'Every ski run of {1} measured on Mapterhorn terrain (open national terrain models): length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn) : S.D.country === 'IT' ? Lin(l, 'Chaque piste {0} mesurée sur les modèles de terrain ouverts de la Province de Bolzano et de l’INGV (TINITALY) : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.', 'Every ski run of {1} measured on the open terrain models of the Province of Bolzano and INGV (TINITALY): length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn) : Lin(l, 'Chaque piste {0} mesurée sur le relief swissALTI3D de swisstopo : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.', 'Every ski run of {1} measured on swisstopo’s swissALTI3D terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn)),
    h1: Lin(l, 'Les pistes {0} en chiffres', '{1} ski runs in numbers', dof, dn),
  };
}

// the preview picture of shared links: the relief of the Alps, no text on it
const OGIMG = `<meta property="og:site_name" content="Pistemeter"><meta property="og:image" content="${BASE}assets/img/alps-relief.jpg"><meta name="twitter:card" content="summary_large_image">`;
// resort, runs and run pages: the area's own card (relief, runs, name; scripts/make-share-cards.py), else the Alps
const ogImg = id => fs.existsSync(`assets/img/share/${id}.jpg`) ? `<meta property="og:site_name" content="Pistemeter"><meta property="og:image" content="${BASE}assets/img/share/${id}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : OGIMG;
function prerender(area, S, mode, lang, tx, run = null) {
  const l = lang; const out = [...(mode === 'meteo' ? [] : [`<h1>${esc(tx.h1)}</h1>`]), `<p>${esc(tx.desc)}</p>`]; // weather pages: the h1 is in the summary
  const dom = S.domain;
  if (run) out.push(`<p><a href="../">${esc(Lin(l, 'Toutes les pistes {0}', 'All runs of {1}', S.D.of.fr, S.D.name))}</a></p>`);
  else if (mode === 'meteo') {
    const b = readJson(`${dom}/data/${S.dataDir || ''}bulletin.json`);
    if (b && b[lang]) out.push(`<p>${esc(b[lang])}</p>`); // DE / IT / NL: the browser writes the bulletin
    const r = readJson(`${dom}/data/${S.report ? S.dataDir || '' : ''}resort.json`);
    if (r && r.stations?.length && (S.report || S.feedRuns || dom === S.id)) {
      out.push(`<h2>${esc(Lin(l, 'Hauteur de neige annoncée par la station', 'Snow depth announced by the resort'))}${r.updated ? ` (${esc(r.updated.slice(0, 10))})` : ''}</h2><ul>`
        + r.stations.map(s => `<li>${esc(Lin(l, '{0} ({1} m) : {2} cm', '{0} ({1} m): {2} cm', s.name, fmtN(s.z, l), s.total))}${typeof s.lastSnowfall === "number" ? esc(Lin(l, ', dernière chute {0} cm', ', last snowfall {0} cm', s.lastSnowfall)) : ''}</li>`).join('') + '</ul>');
    }
  } else {
    const j = readJson(`${dom}/pistes/data/runs.json`);
    if (j) {
      const runs = j.runs.filter(x => !x.liaison); const km = runs.reduce((t, x) => t + x.len, 0) / 1000;
      out.push(`<p>${esc(Lin(l, '{0} pistes, {1} km, de {2} à {3} m.', '{0} runs, {1} km, from {2} to {3} m.', runs.length, fmtN(km, l, 1), fmtN(Math.min(...runs.map(x => x.zmin)), l), fmtN(Math.max(...runs.map(x => x.zmax)), l)))}</p>`);
    }
  }
  const tag = mode === 'meteo' ? 'section id="prerender" class="wrap"' : 'div class="wrap"';
  return `  <${tag}>\n    ${out.join('\n    ')}\n  </${tag.split(' ')[0]}>`;
}

// A short section the apps leave in place at the bottom of the page (they replace the pre-rendered text above, so
// without it a rendered page had no text on the resort and no link to its runs or neighbours): the ski area in
// numbers, its longest runs (weather pages) or every run (runs pages), and the nearest resorts.
const kmBetween = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(a.lat * Math.PI / 180));
const SPOTS = {}; // domain → resort → its front de neige [lon, lat]
const runsOf = {}; // what this needs of each domain's runs.json, read once (the whole files would fill the memory)
const slimRuns = id_ => { const j = readJson(`${id_}/pistes/data/runs.json`); return { built: j?.meta?.built || '', resorts: (j?.resorts || []).map(s => ({ id: s.id, name: s.name })),
  runs: (j?.runs || []).filter(x => !x.liaison).map(({ id, name, colour, resort, len, drop, zmin, zmax, slope }) => ({ id, name, colour, resort, len, drop, zmin, zmax, s100: slope.s100, dom: id_, area: ALL_DOMAINS.find(d => d.id === id_)?.name })) }; };
let ALPS; // every measured run of the Alps, for the ranks and the comparable runs
const alpsRuns = () => ALPS ??= ALL_DOMAINS.flatMap(d => (runsOf[d.id] ??= slimRuns(d.id)).runs);
function about(area, S, mode, lang, run, R) {
  const l = lang; const dom = ALL_DOMAINS.find(d => d.id === S.domain); const out = [];
  if (run) { // only the runs in search have a text: the other ~45 000 run pages stay small (GitHub Pages limit: 1 GB)
    if (!inSearch(dom.id, run.id)) return '';
    const all = alpsRuns(), j = runsOf[dom.id], at = SPOTS[dom.id]?.[run.resort];
    return runText({ run, dom: dom.id, here: j.runs, alps: all, village: villageFor(dom.villages, at), lang, esc, fmtN, link: (d, id) => R + pagePath(d, 'pistes', l, id), weather: v => R + pagePath(v, 'meteo', l) });
  }
  const j = runsOf[dom.id] ??= slimRuns(dom.id);
  const runs = j.runs; const runsUrl = `${R}${pagePath(dom.id, 'pistes', l)}`;
  const runLink = x => `<a href="${runsUrl}${encodeURIComponent(x.id)}/">${esc(x.name)}</a>`;
  out.push(`<h2>${esc(mode === 'meteo' ? Lin(l, '{0} : la station et ses pistes', '{0}: the resort and its runs', S.name) : Lin(l, 'Les pistes {0} en bref', '{1} ski runs at a glance', S.D.of.fr, S.D.name))}</h2>`);
  const at0 = out.length;
  if (runs.length) {
    const km = runs.reduce((t, x) => t + x.len, 0) / 1000, by = k => runs.filter(x => x.colour === k).length;
    out.push(`<p>${esc(Lin(l, '{0} ({1}) : {2} pistes de ski, {3} km mesurés, entre {4} et {5} m d’altitude.', '{0} ({1}): {2} ski runs, {3} km measured, between {4} and {5} m.', S.D.name, Pin(l, S.D.region).replace(`${S.D.name}, `, ''), runs.length, fmtN(km, l), fmtN(Math.min(...runs.map(x => x.zmin)), l), fmtN(Math.max(...runs.map(x => x.zmax)), l)))} ${
      esc(['green', 'blue', 'red', 'black'].filter(by).map(k => `${RUN_KINDS(k, l)}${l === 'fr' ? ' ' : ''}: ${by(k)}`).join(' · ').replace(/^./, c => c.toUpperCase()))}.${mode === 'meteo' ? ` <a href="${runsUrl}">${esc(Lin(l, 'Carte et liste des pistes {0}', 'Map and list of {1} ski runs', S.D.of.fr, S.D.name))}</a>` : ''}</p>`);
  }
  if (mode === 'meteo') {
    const top = runs.filter(x => x.name).sort((a, b) => b.len - a.len).slice(0, 6);
    if (top.length) out.push(`<p>${esc(Lin(l, 'Les plus longues pistes :', 'The longest runs:'))} ${top.map(x => `${runLink(x)} (${fmtN(x.len, l)} m)`).join(', ')}.</p>`);
    if (out.length > at0) out.push(`<details><summary>${esc(Lin(l, 'Détails', 'Details'))}</summary>${out.splice(at0).join('')}</details>`); // folded (owner, 31 Dec 2026): the same figures stand in the runs section
  } else {
    out.push(`<p>${esc(Lin(l, 'Météo et enneigement :', 'Snow report and weather:'))} ${dom.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', l)}">${esc(v.name)}</a>`).join(', ')}.</p>`);
    out.push(`<details><summary>${esc(Lin(l, 'Liste de toutes les pistes', 'List of all the runs'))}</summary>`);
    for (const s of j.resorts) {
      const rs = runs.filter(x => x.resort === s.id).sort((a, b) => b.len - a.len); if (!rs.length) continue;
      out.push(`<h3>${esc(s.name)}</h3><ul>` + rs.map(x => `<li>${x.name ? runLink(x) : esc(Lin(l, 'Piste sans nom', 'Unnamed run'))} — ${esc(Lin(l, '{0}, {1} m, {2} m de dénivelé', '{0}, {1} m, {2} m drop', COLOUR(x.colour, l), fmtN(x.len, l), fmtN(x.drop, l)))}</li>`).join('') + '</ul>');
    }
    out.push('</details>');
  }
  // the six nearest villages of other ski areas
  const others = ALL_DOMAINS.filter(d => d.id !== dom.id).map(d => ({ d, v: d.villages.map(v => ({ v, km: kmBetween(S, v) })).sort((a, b) => a.km - b.km)[0] })).sort((a, b) => a.v.km - b.v.km);
  const near = others.slice(0, 6);
  out.push(`<p>${esc(mode === 'meteo' ? Lin(l, 'Enneigement et météo des stations voisines :', 'Snow reports and weather of nearby resorts:') : Lin(l, 'Pistes des domaines voisins :', 'Ski runs of nearby areas:'))} ${
    near.map(({ d, v }) => mode === 'meteo' ? `<a href="${R}${pagePath(v.v.id, 'meteo', l)}">${esc(v.v.name)}</a>` : `<a href="${R}${pagePath(d.id, 'pistes', l)}">${esc(d.name)}</a>`).join(', ')}.</p>`);
  if (mode === 'meteo') out.push(`<p><a href="${R}${l === 'fr' ? '' : l + '/'}${RANK_PATH}">${esc(Lin(l, 'Où y a-t-il le plus de neige ? Le classement du jour des stations des Alpes', 'Where is the most snow? Today’s ranking of the Alpine resorts'))}</a> · <a href="${R}${l === 'fr' ? '' : l + '/'}${CMP_PATH}?r=${dom.id}">${esc(Lin(l, 'Comparer avec d’autres stations', 'Compare with other resorts'))}</a> · <a href="${R}${l === 'fr' ? '' : l + '/'}${FC_PATH}">${esc(Lin(l, 'Prévisions de neige dans les Alpes', 'Snow forecast for the Alps'))}</a></p>`);
  return `  <section class="about-resort"><div>\n    ${out.join('\n    ')}\n  </div></section>`;
}

function head(area, S, mode, lang, tx, run = null) {
  const url = BASE + pagePath(area, mode, lang, run);
  const alt = LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pagePath(area, mode, l, run)}">`).join('\n');
  const crumb = (name, p, i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + p });
  const trail = [['Pistemeter', lang === 'fr' ? '' : lang + '/'], ...(mode === 'meteo' ? [[S.name, pagePath(area, 'meteo', lang)]] : [[Lin(lang, 'Pistes {0}', '{1} ski runs', S.D.of.fr, S.D.name), pagePath(area, 'pistes', lang)]]), ...(run ? [[tx.name, pagePath(area, mode, lang, run)]] : [])];
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: trail.map(([n, p], i) => crumb(n, p, i)) };
  // run pages: the breadcrumb alone (48 000 pages, kept small)
  const ld = run ? { '@context': 'https://schema.org', ...crumbs } : { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name: tx.title, description: tx.desc, url, inLanguage: lang, isPartOf: { '@type': 'WebSite', name: 'Pistemeter', url: BASE },
    about: { '@type': 'SkiResort', name: mode === 'pistes' ? S.D.name : S.name, address: { '@type': 'PostalAddress', addressRegion: Pin(lang, S.region), addressCountry: S.D.country || 'FR' },
      geo: { '@type': 'GeoCoordinates', latitude: S.lat, longitude: S.lon, elevation: S.base.z } } }, crumbs] };
  return [
    ...(run && !inSearch(area, run) ? ['  <meta name="robots" content="noindex, follow">'] : []), `  <link rel="canonical" href="${url}">`, alt, `  <link rel="alternate" hreflang="x-default" href="${BASE}${pagePath(area, mode, 'fr', run)}">`,
    `  <meta property="og:type" content="website">`, `  <meta property="og:title" content="${esc(tx.title)}">`, `  <meta property="og:description" content="${esc(tx.desc)}">`,
    `  <meta property="og:url" content="${url}">`, `  <meta property="og:locale" content="${OG_LOCALE[lang]}">${ogImg(S.domain)}`,
    `  <script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  ].join('\n');
}

// The header every page shares; R is the relative path back to the site root. `area` is the page's folder: the village
// (weather) or the domain (runs). On runs pages the Weather links lead to the first village; site.js swaps in the
// village last visited (data-weather).
function header(area, S, mode, lang, run, R) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const here = l => R + pagePath(area, mode, l, run);
  const dom = ALL_DOMAINS.find(d => d.id === S.domain); const many = dom.villages.length > 1;
  const weather = `${R}${pagePath(mode === 'meteo' ? area : dom.villages[0].id, 'meteo', lang)}`; const wAttr = mode === 'pistes' ? ' data-weather' : '';
  // one menu for both kinds of page; on a runs or run page its links lead to the village page (data-weather, see site.js)
  const at = mode === 'meteo' ? '' : weather;
  const sections = [['now', L('Aujourd’hui', 'Today'), 'now'], ['fc', L('Prévisions', 'Forecast'), 'fc charts'], ['runs', L('Pistes', 'Runs'), 'map-sec runs-today runs'], ...(S.hasCams ? [['cams', 'Webcams']] : []), ['season', L('Saison', 'Season'), 'models season'], ['archive', L('Quand partir', 'When to go')]]
    .map(([id, t, ids]) => `<a href="${at}#${id}"${ids && !at ? ` data-ids="${ids}"` : ''}${at ? wAttr : ''}${at && id === 'runs' ? ' class="on"' : ''}>${esc(t)}</a>`).join('');
  const name = mode === 'meteo' ? S.name : S.D.name; const sub = mode === 'meteo' && many ? S.D.name : Pin(lang, S.region);
  // every resort, grouped by domain (weather pages: the villages; runs pages: each domain's runs), and the map of the
  // Alps: a small menu of plain links, so search engines follow them too
  // the list itself (130 domains) is not in the page: menuList() bakes it once per language and mode into
  // menu/<lang>-<mode>.html, which site.js loads when the menu first opens (in every one of the ~47 000 pages it
  // made the site 1.16 GB, over the 1 GB GitHub Pages limit: deploys timed out, 10 Dec 2026). A search box on top,
  // the pass and analyses pages at the bottom
  const LANG_R = `${R}${lang === 'fr' ? '' : lang + '/'}`;
  const villages = `
    <details class="villages" data-menu="${R}menu/${lang}-meteo.html?v=${V}"><summary aria-label="${esc(L('Stations', 'Resorts'))}">${esc(L('Stations', 'Resorts'))}</summary><div>`
    + `<input type="search" class="vq" autocomplete="off" spellcheck="false" placeholder="${esc(L('Chercher une station…', 'Search for a resort…'))}" aria-label="${esc(L('Chercher une station', 'Search for a resort'))}">`
    + `<a class="all" href="${LANG_R}">${esc(L('Toutes les stations (carte)', 'All resorts (map)'))}</a>`
    + `<p class="none" hidden>${esc(L('Aucune station trouvée', 'No resort found'))}</p>`
    + `<span class="dom" translate="no">Pistemeter</span><a class="own" href="${LANG_R}analyses/">${esc(L('Analyses', 'Analyses'))}</a>`
    + '</div></details>';
  // the logo leads to the home page (map of every resort); the resort's name next to it to its weather page
  return `  <header class="sitebar">
    <a class="home" href="${R}${lang === 'fr' ? '' : lang + '/'}" aria-label="${esc(L('Pistemeter : toutes les stations', 'Pistemeter: all resorts'))}" title="${esc(L('Toutes les stations', 'All resorts'))}">
      ${LOGO}<span class="home-t">Pistemeter</span></a>
    <a class="brand" id="brand" href="${weather}"${wAttr} aria-label="${esc(name)}">
      <span><b id="brand-name" translate="no">${esc(name)}</b><small>${esc(sub)}</small></span>
    </a>${villages}
    <nav class="nav" id="nav" aria-label="${esc(L('Dans cette page', 'On this page'))}">${sections}</nav>
    <nav class="site" aria-label="Pistemeter"><a href="${LANG_R}analyses/">${esc(L('Analyses', 'Analyses'))}</a></nav>
    <details class="langs" translate="no"><summary aria-label="Langue / Language: ${LANG_NAME[lang]}">${lang.toUpperCase()}</summary><div>${LANGS.map(l => `<a href="${here(l)}" hreflang="${l}" lang="${l}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${LANG_NAME[l]}</a>`).join('')}</div></details>
  </header>`;
}

// visit counts: GoatCounter (no cookies, no personal data; public counter, no key) on every generated page
const { rankable, MIN_RANKED } = await import('../assets/js/run-weather.js');
// share of the area's usual visitors on school holidays, per ski week ("When to go", when.js); null for an area without a region
let HOL; const crowdOf = id => { HOL ??= holidays(readJson); const a = HOL.areas.find(x => x.id === id); return a ? JSON.stringify({ from: HOL.weeks[0], season: `${HOL.weeks[0].slice(0, 4)}-${HOL.weeks.at(-1).slice(2, 4)}`, v: a.ix.map(x => Math.round(100 * x)) }) : ''; };
const ranked = {}; const rankedRuns = id => (ranked[id] ??= (readJson(`${id}/pistes/data/runs.json`)?.runs || []).filter(rankable).length); // "runs today" block: enough named runs?
const { footLine, buildContact } = await import('./contact.mjs');
const { RANK_PATH, buildSnowRanking, snowRows } = await import('./snow-ranking.mjs');
const { FC_PATH, buildForecast, forecastRows, weekHead } = await import('./forecast-page.mjs');
const { finderSection } = await import('./ski-finder.mjs');
const { CMP_PATH, buildCompare } = await import('./compare.mjs');
const { avaOpen } = await import('../assets/js/ava-open.js');
// today's typical error of the modelled snow on the runs (the /precision/ test, scripts/accuracy.mjs), for the quiet method
// lines on the resort pages and under the home page's "Today in the Alps". Today's tests when there are enough, else the last
// saved day if it is at most 2 days old, else nothing (the lines then say how it is tested, without a number).
const ACC = await (async () => {
  const { accuracyNow } = await import('./accuracy.mjs'), { ACC_PATH } = await import('./accuracy-page.mjs');
  let a = null; try { a = (await accuracyNow(ALL_DOMAINS)).all; } catch { }
  if (!a || a.n < 30) { const d = (readJson('snowmap/accuracy.json')?.days || []).at(-1); a = d && Date.now() - Date.parse(d.date + 'T12:00Z') < 2.5 * 864e5 ? d : null; }
  return { path: ACC_PATH, medAbs: a?.medAbs ?? null, stations: a?.stations ?? null, n: a?.n ?? null, p10: a?.p10 ?? null, p90: a?.p90 ?? null };
})();
const accN = (lang, v) => new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: 0 }).format(v);
function methodLine(lang, R) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), p = lang === 'fr' ? '' : lang + '/';
  const t = ACC.medAbs != null ? L('Neige au sol : écart typique de {0} cm avec les postes de mesure.', 'Snow on the ground: typically {0} cm off what the measuring stations report.', accN(lang, ACC.medAbs))
    : L('Neige au sol : calcul comparé chaque jour aux postes de mesure.', 'Snow on the ground: a calculation tested every day against measuring stations.');
  return `<p class="method">${esc(t)} <a href="${R}${p}${ACC.path}">${esc(L('Le test du jour', 'Today’s test'))} →</a></p>`;
}
// every page: GoatCounter tag + the one-line footer (personal project · contact and legal notice, scripts/contact.mjs)
const stats = html => footLine(html.replace('</head>', '  <script data-goatcounter="https://alps-snow.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n</head>'), BASE);

// A village page holds the weather and the runs: oneRuns() is the section the runs app mounts in, onePanel() the run card
// over the map (assets/js/one.js). In areas with several villages a row of links under the header leads from one to the other.
const villageRow = (area, S, lang, R) => {
  const vs = ALL_DOMAINS.find(d => d.id === S.domain).villages; if (vs.length < 2) return '';
  return `\n  <nav class="one-villages" aria-label="${esc(S.D.name)}"><b>${esc(S.D.name)}</b>${vs.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}"${v.id === area ? ' aria-current="page"' : ''}>${esc(v.name)}</a>`).join('')}</nav>`;
};
const oneRuns = (S, lang) => `    <!-- ======================= Runs: assets/js/one.js mounts the runs app here ======================= -->
    <section class="block" id="runs">
      <div class="sh"><h2>${esc(Lin(lang, 'Pistes', 'Runs'))}</h2><span class="overline">${esc(S.D.name)}</span></div>
      <nav class="runs-nav" id="runs-nav" aria-label="${esc(Lin(lang, 'Pistes', 'Runs'))}"></nav>${rankedRuns(S.domain) >= MIN_RANKED ? '\n      <div id="runs-today"></div><!-- the open runs and the lists of the day, first tab: assets/js/runs-today.js -->' : ''}
      <div class="runs-app" id="app"><p class="empty">${esc(Lin(lang, 'Chargement…', 'Loading…'))}</p></div>
    </section>

`;
const onePanel = lang => `  <aside class="run-panel" id="run-panel" role="dialog" aria-label="${esc(Lin(lang, 'Fiche piste', 'Run card'))}" tabindex="-1" hidden>
    <div class="run-bar"><a id="run-full" href="#">${esc(Lin(lang, 'Ouvrir la page de la piste', 'Open the run’s page'))} ↗</a><button type="button" id="run-close" aria-label="${esc(Lin(lang, 'Fermer', 'Close'))}">×</button></div>
    <div class="runs-app" id="run-body"></div>
  </aside>
`;
const ONE_JS = ['assets/js/one.js', ...['app', 'area', 'charts', 'data', 'i18n', 'map'].map(f => `assets/pistes/js/${f}.js`)];

function writePage(area, S, mode, lang, run = null, sector = '') {
  const one = mode === 'meteo', p = pagePath(area, mode, lang, run?.id); const R = '../'.repeat(p.split('/').filter(Boolean).length);
  const tx = text(area, S, mode, lang, run, sector);
  const now = one ? { ...bakedNow(S, lang), H1: esc(tx.h1), MORE: esc(Lin(lang, 'Détails', 'Details')), MAPH: esc(Lin(lang, 'Carte', 'Map')),
    NOJS: esc(Lin(lang, 'Les graphiques et la carte nécessitent JavaScript.', 'The charts and the map need JavaScript.')) } : {};
  // the fixed labels in the page's language, also without JavaScript
  const src = one ? T.meteo.replace(/(data-i18n="([\w.]+)"[^>]*>)[^<{]*(?=<)/g, (_, tag, k) => tag + esc(tOf(lang, S, S.D.country || 'FR', k))) : T[mode];
  const html = src.replace(/\{\{(\w+)\}\}/g, (_, k) => ({
    R, V, LANG: lang, AREA: area, TITLE: esc(tx.title), DESC: esc(tx.desc), HEAD: head(area, S, mode, lang, tx, run?.id),
    ONEATTR: one ? ' data-one' : '', NOCAMS: S.hasCams ? '' : ' hidden', ONERUNS: one ? oneRuns(S, lang) : '', ONEPANEL: one ? onePanel(lang) : '',
    ONEMAP: one ? ONE_JS.map(f => `\n      "${R}${f}": "${R}${f}?v=${V}",`).join('') : '',
    ONECSS: one ? ['assets/pistes/css/embed.css', 'assets/css/one.css'].map(f => `\n  <link rel="stylesheet" href="${R}${f}?v=${V}">`).join('') : '',
    PRE: prerender(area, S, mode, lang, tx, run), HEADER: header(area, S, mode, lang, run?.id, R) + (one ? villageRow(area, S, lang, R) : ''), ABOUT: about(area, S, mode, lang, run, R),
    METHOD: one ? methodLine(lang, R) : '',
    RUNATTR: run ? ` data-run="${esc(run.id)}"` : '',
    DOMATTR: ((d) => ` data-domain="${d.id}" data-village="${d.villages[0].id}" data-villages="${d.villages.map(v => v.id).join(' ')}"`)(ALL_DOMAINS.find(d => d.id === S.domain)),
    APPNAME: esc(S.app || S.name), TOPLABEL: esc(`${S.top.name} ${fmtN(S.top.z, lang)} m`), BASEZ: `${fmtN(S.base.z, lang)} m`, SITENAME: esc(S.name), MAPLABEL: esc(S.D.mapLabel || ''), CREDITS: Pin(lang, S.D.credits) || '',
    WEATHERATTRIB: Lin(lang, ' · météo <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)', ' · weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)'),
    TREEATTRIB: S.D.trees !== false ? Lin(lang, ' · arbres <a href="https://esa-worldcover.org/" target="_blank" rel="noopener">ESA WorldCover</a> (CC BY 4.0)', ' · trees <a href="https://esa-worldcover.org/" target="_blank" rel="noopener">ESA WorldCover</a> (CC BY 4.0)') : '',
    LOADREL: Lin(lang, 'Chargement du relief…', 'Loading terrain…'),
    CROWD: mode === 'meteo' ? crowdOf(S.domain) : '',
    MAPATTRIB: ((S.D.country || 'FR') === 'FR' ? Lin(lang, 'Relief, bâtiments, remontées © <a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN</a> · pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>',
      'Terrain, buildings, lifts © <a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN</a> · runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>') : S.D.country === 'AT' ? Lin(lang, 'Relief © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, ombrage © <a href="https://basemap.at/" target="_blank" rel="noopener">basemap.at</a> · remontées, bâtiments, pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>', 'Terrain © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, shading © <a href="https://basemap.at/" target="_blank" rel="noopener">basemap.at</a> · lifts, buildings, runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>') : S.D.country === 'IT' || S.D.country === 'DE' ? Lin(lang, 'Relief © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a> · remontées, bâtiments, pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>', 'Terrain © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a> · lifts, buildings, runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>') : Lin(lang, 'Relief © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, ombrage © <a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> · remontées, bâtiments, pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>', 'Terrain © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, shading © <a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> · lifts, buildings, runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>')),
    SRCNATIONAL: (S.D.country || 'FR') === 'FR'
      ? `<li><a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">${esc(Lin(lang, 'Météo-France, données climatologiques', 'Météo-France, climate records'))}</a> via data.gouv.fr (Licence Ouverte 2.0)</li>
          <li><a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN Géoplateforme</a> — RGE ALTI, LiDAR HD, BD TOPO (Licence Ouverte 2.0)</li>`
      : S.D.country === 'IT'
      ? `<li>${esc(Lin(lang, 'Stations météorologiques', 'Weather stations'))} — <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">${esc(Lin(lang, 'Province de Bolzano', 'Province of Bolzano'))}</a> (CC0), <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> (CC BY 4.0), <a href="https://www.dati.lombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> (CC0); ${esc(Lin(lang, 'en Vallée d’Aoste, stations suisses voisines (MétéoSuisse, SLF)', 'in the Aosta Valley, nearby Swiss stations (MeteoSwiss, SLF)'))}</li>
          <li><a href="https://avalanche.report/" target="_blank" rel="noopener">EAWS / avalanche.report</a> — ${esc(Lin(lang, 'bulletins d’avalanches des services italiens (AINEVA, Bolzano, Trentin)', 'avalanche bulletins of the Italian services (AINEVA, Bolzano, Trentino)'))} (CC BY 4.0)</li>
          <li>${esc(Lin(lang, 'Relief', 'Terrain'))} — <a href="https://geoservices.buergernetz.bz.it/" target="_blank" rel="noopener">${esc(Lin(lang, 'Province de Bolzano', 'Province of Bolzano'))}</a> DTM 2.5 m (CC0) · <a href="https://tinitaly.pi.ingv.it/" target="_blank" rel="noopener">INGV TINITALY</a> 10 m (CC BY 4.0) · <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a></li>`
      : S.D.country === 'DE'
      ? `<li><a href="https://opendata.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a> — ${esc(Lin(lang, 'stations météorologiques', 'weather stations'))} (CC BY 4.0)</li>
          ${avaOpen(S.ava?.region) ? `<li><a href="https://avalanche.report/" target="_blank" rel="noopener">EAWS / avalanche.report</a> — ${esc(Lin(lang, 'bulletin d’avalanches du Lawinenwarndienst Bayern', 'avalanche bulletin of the Lawinenwarndienst Bayern'))} (CC BY 4.0)</li>` : ''}
          <li><a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a> — ${esc(Lin(lang, 'relief', 'terrain'))}</li>`
      : S.D.country === 'AT'
      ? `<li><a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> — ${esc(Lin(lang, 'stations météorologiques', 'weather stations'))} (CC BY 4.0)</li>
          ${avaOpen(S.ava?.region) ? `<li><a href="https://avalanche.report/" target="_blank" rel="noopener">EAWS / avalanche.report</a> — ${esc(Lin(lang, 'bulletins d’avalanches des services autrichiens', 'avalanche bulletins of the Austrian services'))} (CC BY 4.0)</li>` : ''}
          <li><a href="https://www.bev.gv.at/" target="_blank" rel="noopener">BEV</a> — ALS DTM · <a href="https://basemap.at/" target="_blank" rel="noopener">basemap.at</a> — ${esc(Lin(lang, 'ombrage', 'hillshade'))} · <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a></li>`
      : `<li><a href="https://opendata.swiss/" target="_blank" rel="noopener">${esc(Lin(lang, 'MétéoSuisse', 'MeteoSwiss'))}</a> — SwissMetNet (CC BY 4.0)</li>
          <li><a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> — ${esc(Lin(lang, 'stations IMIS, bulletin d’avalanches', 'IMIS stations, avalanche bulletin'))} (CC BY 4.0)</li>
          <li><a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> — swissALTI3D, ${esc(Lin(lang, 'ombrage', 'hillshade'))} · <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a></li>`, SRCRUNS: esc(Lin(lang, 'pistes', 'runs')),
    ...now })[k] ?? `{{${k}}}`);
  if (/\{\{\w+\}\}/.test(html)) throw new Error(`unfilled placeholder in ${p}: ${html.match(/\{\{\w+\}\}/)[0]}`);
  fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'index.html'), stats(html));
  if (!run || inSearch(area, run.id)) pages.push({ p, area, mode, lang, run: run?.id }); else hidden++;
}

// The old address of a run: forwards at once to its page now (search engines read this as a move). Not in the sitemap.
function forward(p, to, canonical, lang, name) {
  fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p, 'index.html'), `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${esc(name)}</title><link rel="canonical" href="${canonical}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><a href="${to}">${esc(name)}</a></body></html>
`);
}

for (const dom of ALL_DOMAINS) {
  if (ONLY && !ONLY.includes(dom.id)) continue;
  for (const v of dom.villages) { const S = await areaInfo(v.id); for (const lang of LANGS) writePage(v.id, S, 'meteo', lang); }
  const S = await areaInfo(dom.villages[0].id); // the runs pages: the domain, with its first village for coordinates
  for (const lang of LANGS) writePage(dom.id, S, 'pistes', lang);
  // the test addresses of 16 Dec 2026 (/test/<village>/) lead to the village pages
  if (dom.id === 'les-sybelles') for (const v of dom.villages) for (const lang of LANGS) { const u = pagePath(v.id, 'meteo', lang); forward(`${lang === 'fr' ? '' : lang + '/'}test/${v.id}`, `${lang === 'fr' ? '../../' : '../../../'}${u}`, BASE + u, lang, v.name); }
  // one page per named run; pages of runs that no longer exist are removed, or forward to the run they were joined to
  const j = readJson(`${dom.id}/pistes/data/runs.json`);
  const runs = (j?.runs || []).filter(r => r.name);
  const sectors = Object.fromEntries((j?.resorts || []).map(s => [s.id, s.name])); SPOTS[dom.id] = Object.fromEntries((j?.resorts || []).map(s => [s.id, s.village]));
  for (const lang of LANGS) {
    const dir = pagePath(dom.id, 'pistes', lang); const ids = new Set(runs.map(r => r.id)), moved = Object.entries(readJson(`${dom.id}/pistes/data/moved.json`) || {}).filter(([o, n]) => !ids.has(o) && ids.has(n)); const keep = new Set([...ids, ...moved.map(m => m[0])]);
    if (fs.existsSync(dir)) for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'index.html')) && !keep.has(decodeURIComponent(e.name))) fs.rmSync(path.join(dir, e.name), { recursive: true });
    for (const r of runs) writePage(dom.id, S, 'pistes', lang, r, sectors[r.resort] || '');
    for (const [o, n] of moved) forward(path.join(dir, o), `../${encodeURIComponent(n)}/`, `${BASE}${dir.replace(/\\/g, '/').replace(/\/?$/, '/')}${encodeURIComponent(n)}/`, lang, runs.find(r => r.id === n).name);
  }
  if (dom.villages.length > 1) for (const lang of LANGS) landing(lang, dom);
}

// Landing pages: the site's (/, /en/: every domain and village) and a multi-village domain's (/les-sybelles/)
function landing(lang, dom = null) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const p = `${lang === 'fr' ? '' : lang + '/'}${dom ? dom.id + '/' : ''}`; const R = '../'.repeat(p.split('/').filter(Boolean).length);
  const block = d => {
    const runs = `<a href="${R}${pagePath(d.id, 'pistes', lang)}">${esc(L('les pistes {0} en chiffres', '{1} ski runs in numbers', d.of.fr, d.name))}</a>`;
    if (d.villages.length === 1) return `<li><b>${esc(d.name)}</b> (${esc(Pin(lang, d.region))}) — <a href="${R}${pagePath(d.villages[0].id, 'meteo', lang)}">${esc(L('neige et météo', 'snow and weather'))}</a> · ${runs}</li>`;
    return `<li><b>${esc(d.name)}</b> (${esc(Pin(lang, d.region))}) — ${esc(L('neige et météo :', 'snow and weather:'))} ${d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(v.name)}</a>`).join(', ')} · ${runs}</li>`;
  };
  const vn = dom ? dom.villages.map(v => v.name).join(', ') : '';
  const title = dom ? L('{0} : météo, enneigement et pistes ({1})', '{0}: snow report, weather and ski runs ({1})', dom.name, vn)
    : L('Météo, enneigement et pistes des stations de ski des Alpes — Pistemeter', 'Snow reports, weather and ski runs of Alpine ski resorts — Pistemeter');
  const desc = dom ? L('Prévisions de neige et météo vérifiées sur place pour chaque village {0}, et statistiques de chaque piste, à partir de données ouvertes.', 'Snow and weather forecasts verified on site for each village of {1}, and statistics for every one of their ski runs, from open data.', dom.of.fr, dom.name)
    : L('Enneigement, prévisions de neige à 15 jours et pistes mesurées une à une dans {0} domaines skiables des Alpes : France, Suisse, Autriche, Italie, Allemagne.', 'Snow reports, 15-day snow forecasts and every ski run measured in {0} ski areas of the Alps: France, Switzerland, Austria, Italy, Germany.', ALL_DOMAINS.length);
  const items = dom ? [...dom.villages.map(v => `<li><a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(v.name)}</a> — ${esc(L('neige et météo', 'snow and weather'))}</li>`), `<li><a href="${R}${pagePath(dom.id, 'pistes', lang)}">${esc(L('Les pistes {0} en chiffres', '{1} ski runs in numbers', dom.of.fr, dom.name))}</a></li>`]
    : ALL_DOMAINS.map(block);
  const alt = l => `${BASE}${l === 'fr' ? '' : l + '/'}${dom ? dom.id + '/' : ''}`;
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${alt(lang)}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${alt(l)}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${alt('fr')}">
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png?v=2" sizes="96x96" type="image/png">
${!dom && lang === 'fr' ? `  <script>(function(){try{if(/bot|crawl|spider|slurp|preview|facebookexternalhit/i.test(navigator.userAgent))return;var L=${JSON.stringify(LANGS)},s=localStorage.getItem('alps-snow.lang'),n=(navigator.languages||[navigator.language||''])[0].slice(0,2).toLowerCase(),l=L.indexOf(s)>=0?s:L.indexOf(n)>=0?n:'fr';if(l!=='fr')location.replace(l+'/');}catch(e){}})();</script>
` : ''}  <style>body{margin:0;background:#11181f;color:#f3f5f6;font:16px/1.6 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:48px 20px}a{color:#7fd4ff}h1{font-size:28px;margin:0 0 8px}p{color:#b9c6d8}li{margin:8px 0}.lang a{margin-right:10px}</style>
</head>
<body><main>
  <p class="lang" translate="no">${LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}${dom ? dom.id + '/' : ''}" hreflang="${l}" title="${LANG_NAME[l]}" onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('')}${dom ? ` · <a href="${R}${lang === 'fr' ? '' : lang + '/'}">Pistemeter</a>` : ''}</p>
  <h1 translate="no">${esc(dom ? dom.name : 'Pistemeter')}</h1>
  <p>${esc(desc)}</p>
  <ul>${items.join('')}</ul>
</main></body>
</html>
`;
  if (p) fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p || '.', 'index.html'), stats(html));
  pages.push({ p, lang, landing: dom ? dom.id + '/' : '' });
}
// Every resort page by country, countries and resorts in the alphabetical order of the page's language: the order of the
// header menu, the home search and the home list. An area with one page is listed under its own name, with the towns
// people know it by (assets/js/areas/towns.js); the villages of a larger one by their names, with the area's beside.
const areaKm = {};
for (const d of ALL_DOMAINS) areaKm[d.id] = Math.round((readJson(`${d.id}/pistes/data/runs.json`)?.runs || []).filter(x => !x.liaison).reduce((t, x) => t + x.len, 0) / 1000);
function resortsByCountry(lang) {
  const cmp = new Intl.Collator(LOCALE[lang], { numeric: true, ignorePunctuation: true }).compare, name = (c, l = lang) => new Intl.DisplayNames([LOCALE[l]], { type: 'region' }).of(c);
  const by = {};
  for (const d of ALL_DOMAINS) for (const c of [d.country || 'FR', TOWNS[d.id]?.also].filter(Boolean)) {
    const g = by[c] ||= { c, name: name(c), all: LANGS.map(l => name(c, l)).join(' '), areas: [], items: [] }; g.areas.push(d);
    for (const v of d.villages) {
      const t = TOWNS[v.id]?.t || [], x = TOWNS[v.id]?.x || [], area = v.name === d.name ? '' : d.name;
      g.items.push({ id: v.id, n: v.name, d: area, r: Pin(lang, d.region), t, x, k: areaKm[d.id], u: pagePath(v.id, 'meteo', lang), sub: area || t.slice(0, 4).join(', ') });
    }
  }
  for (const g of Object.values(by)) { g.areas.sort((a, b) => cmp(a.name, b.name)); g.items.sort((a, b) => cmp(a.n, b.n)); }
  return Object.values(by).sort((a, b) => cmp(a.name, b.name));
}
// how many ski areas a country has here, and villages when some areas have several: the same words in the menu, the search and the home list
function howMany(lang, g) {
  const a = g.areas.length, v = g.items.length, L = (fr, en, ...x) => Lin(lang, fr, en, ...x);
  return (a === 1 ? L('1 domaine', '1 area') : L('{0} domaines', '{0} areas', a)) + (v === a ? '' : ' · ' + L('{0} villages', '{0} villages', v));
}
for (const lang of LANGS) home(lang);

// The site's home page (/, /en/, …): the Alps with a dot per ski area (assets/js/home.js), a menu of every resort, and
// the same list as plain links for search engines and no-JS readers. Figures are baked from each domain's data.
function areaFacts(d, lang) {
  const n = (v, k = 0) => fmtN(v, lang, k);
  const j = readJson(`${d.id}/pistes/data/runs.json`); const runs = (j?.runs || []).filter(x => !x.liaison);
  const km = runs.reduce((t, x) => t + x.len, 0) / 1000;
  const zmin = Math.min(...d.villages.map(v => v.base)), zmax = Math.max(...d.villages.map(v => v.top));
  // the resort report: the domain's, else every village's own (Les 3 Vallées), merged
  const reps = d.villages.some(v => v.report) ? d.villages.filter(v => v.report).map(v => readJson(`${d.id}/data/${v.dataDir}resort.json`)).filter(Boolean) : [readJson(`${d.id}/data/resort.json`)].filter(Boolean);
  const r = reps.sort((a, b) => String(b.updated || b.fetched).localeCompare(String(a.updated || a.fetched)))[0];
  const st = reps.flatMap(x => x.stations || []).filter(x => typeof x.total === 'number').sort((a, b) => b.z - a.z);
  const when = r?.updated || r?.fetched;
  const snow = st.length ? Lin(lang, 'Neige : {0} cm en haut, {1} cm en bas ({2})', 'Snow: {0} cm at the top, {1} cm at the bottom ({2})', st[0].total, st[st.length - 1].total,
    when ? new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short' }).format(new Date(when)) : '') : '';
  return { km, runs: runs.length, line: runs.length ? Lin(lang, '{0} pistes · {1} km · {2}–{3} m', '{0} runs · {1} km · {2}–{3} m', runs.length, n(km), n(zmin), n(zmax)) : `${n(zmin)}–${n(zmax)} m`, snow };
}
// every analysis for the home page list: the posts of content/analyses (newest first, title in the page's language,
// French if missing) and the /forfaits/ ranking, which is one of them
function analysisLinks(lang) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), out = [], dir = 'content/analyses';
  if (fs.existsSync(dir)) for (const d of fs.readdirSync(dir).filter(x => /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(x)).sort().reverse()) {
    const f = [lang, 'fr'].map(l => path.join(dir, d, `${l}.md`)).find(x => fs.existsSync(x)); if (!f) continue;
    const t = fs.readFileSync(f, 'utf8').match(/^---\r?\n[\s\S]*?^title:\s*(.+?)\s*$/m)?.[1]; if (!t) continue;
    const pf = path.join(dir, d, 'photo.json'); out.push([`analyses/${d.slice(11)}/`, t, fs.existsSync(pf) ? thumb(JSON.parse(fs.readFileSync(pf, 'utf8')).file) : null]);
  }
  if (fs.existsSync('assets/data/pass-prices.json')) out.push(['forfaits/', L('Forfaits : combien coûte un kilomètre de piste ? Le rapport qualité-prix des domaines', 'Ski passes: what does one kilometre of run cost? Value for money of the ski areas'), thumb('assets/img/analyses/forfaits.jpg')]);
  return out;
}
// the small version of an article photo (scripts/make-thumbs.py), else the photo itself
function thumb(f) { const t = f.replace(/([^/]+)$/, 'thumb/$1'); return fs.existsSync(t) ? t : f; }
// the articles under the home map as a mosaic: today's snow ranking large (the day's snow map and the first five areas; owner, 25 Dec
// 2026: it changes every day), then the articles, newest first; without enough fresh profiles the newest article is large. Nine tiles, the rest behind "All analyses"
function readsMosaic(lang, R, p) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), [first, ...rest] = analysisLinks(lang);
  const pic = f => f ? `<img src="${R}${f}?v=${V}" alt="" loading="lazy">` : '';
  const tile = ([u, t, f], c = '') => `<li${c}><a href="${R}${p}${u}"><span class="pic">${pic(f)}</span><b>${esc(t)}</b></a></li>`;
  let snow = null; try { snow = JSON.parse(fs.readFileSync('snowmap/snow-map.json', 'utf8')).generated; } catch { /* no snow map: the relief alone */ } // same address as home.js, loaded once
  const t = todayRows(), n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)), top = t && t.rows[0].cm[1] >= 1 ? t.rows.slice(0, 5) : null;
  const five = top ? `<ol>${top.map(r => `<li><span>${esc(r.d.name)}${r.measured ? '' : ' *'}</span><i><i style="width:${Math.round(100 * r.cm[1] / top[0].cm[1])}%"></i></i><em>${n(r.cm[1])} cm</em></li>`).join('')}</ol><small>${esc(L('Neige au sol à mi-pistes, {0}', 'Snow on the ground halfway up the runs, {0}', new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(t.time))))}${top.some(r => !r.measured) ? ` · * ${esc(L('modèle seul, aucun poste proche', 'model only, no station nearby'))}` : ''}</small>` : '';
  const rank = `<li${top ? ' class="big rk"' : ''}><a href="${R}${p}${RANK_PATH}"><span class="pic map"><span>${pic('assets/img/alps-relief.jpg')}${snow ? `<img class="sn" src="${R}snowmap/snow-map.png?d=${encodeURIComponent(snow)}" alt="" loading="lazy">` : ''}</span></span><b>${esc(L('Où y a-t-il de la neige ? Le classement des stations aujourd’hui', 'Where is the snow? Today’s ranking of the resorts'))}</b>${five}</a></li>`;
  return `<section class="list reads"><div class="rh"><h2>${esc(L('Analyses et comparaisons', 'Analyses and comparisons'))}</h2>${fs.existsSync('content/analyses') ? `<a href="${R}${p}analyses/">${esc(L('Toutes les analyses', 'All analyses'))} →</a>` : ''}</div><ul>${top ? rank : ''}${first ? tile(first, top ? '' : ' class="big"') : ''}${top ? '' : rank}${rest.slice(0, 7).map(x => tile(x)).join('')}</ul></section>`;
}
// The top of the home page (owner, 1 Jan 2027): the week's headline, from the same rules as /previsions-neige/, then "My resorts"
// (filled by home.js from the stars kept in the browser; an invitation until there are some). The three records of the day stand under the map.
// Nothing when fewer than 20 areas have fresh profiles.
var TODAY, WEEK, MINE; // var: home() runs above this line
function todayRows() { if (TODAY === undefined) { const t = snowRows(ALL_DOMAINS); TODAY = t.rows.length >= 20 ? t : null; } return TODAY; }
function week() { if (WEEK === undefined) { const w = todayRows() && forecastRows(TODAY); WEEK = w && w.rows.length >= 20 && w.dates.length >= 6 ? w : null; } return WEEK; }
// tomorrow at the top of every village, for "My resorts": [date, fresh snow, strongest gust in ski hours], and the runs open at the last reading
function mineData() {
  if (MINE) return MINE;
  MINE = { v: {}, open: {} };
  for (const d of ALL_DOMAINS) {
    for (const v of d.villages) { const p = readJson(`${d.id}/data/${v.dataDir}snowprofile.json`); if (p?.fc?.days?.length && Date.now() - Date.parse(p.time) < 48 * 36e5) MINE.v[v.id] = [d.id, p.fc.days.map(x => [x.date, Math.round(fcAt(p.fc, x.cm, v.top) * 10) / 10, x.peak == null ? null : Math.round(x.peak / 5) * 5])]; }
    const o = readJson(`${d.id}/data/open.json`), k = x => (o[x] || []).length; if (!o || o.held) continue;
    const early = k('plan') > k('open') + k('part'), on = k('open') + k('part') + (early ? k('plan') : 0), all = k('open') + k('part') + k('plan') + k('closed'); // as openSum() in run-status.js
    if (all) MINE.open[d.id] = [on, all, Date.parse(o.at), early ? 1 : 0];
  }
  return MINE;
}
function homeTop(lang, R, p) {
  if (!todayRows()) return '';
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), w = week(), h = w && weekHead(w, lang);
  const when = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(TODAY.time));
  const text = h ? esc(h.lines[0]).replace(/(\d+)[ \u00a0]cm/g, '<b class="sn">$1\u00a0cm</b>') : '';
  return `<section class="lead"><div class="story"><h2>${esc(h ? h.head : L('Où y a-t-il de la neige dans les Alpes ?', 'Where is the snow in the Alps?'))}</h2>${text ? `<p>${text}</p>` : ''}<div class="row"><a class="go-ski" id="go-ski" href="#ski" hidden>${esc(L('Où skier demain ?', 'Where to ski tomorrow?'))} ↓</a><a href="${R}${p}${FC_PATH}">${esc(L('Prévisions et cartes météo', 'Forecast and weather maps'))} →</a><small>${esc(L('mis à jour {0}', 'updated {0}', when))}</small></div></div>
      <div class="mine" id="favs"><p class="invite"><b>${esc(L('☆ Vos stations, ici chaque matin.', '☆ Your resorts, here every morning.'))}</b> ${esc(L('Touchez l’étoile sur la page d’une station : sa neige fraîche, son vent et ses pistes ouvertes s’afficheront ici.', 'Tap the star on a resort’s page: its fresh snow, wind and open runs will appear here.'))} <a href="#pick">${esc(L('Choisir une station', 'Choose a resort'))}</a></p></div><script>try{var f=JSON.parse(localStorage.getItem('alps-snow.favs')||'[]').length;if(f)document.getElementById('favs').innerHTML='<div class="box" style="min-height:'+(138+68*Math.min(f,3))+'px"></div>'}catch(e){}</script></section>`;
}
// the area with the most snow half-way up, the most fresh snow over three days, and the most snow at the bottom of the runs (another area than the first)
function records(lang, R, p) {
  if (!todayRows()) return '';
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), { rows, days } = TODAY;
  const n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)).replace(/\u202f/g, '\u00a0'), m = z => n(Math.round(z / 10) * 10);
  const deep = rows[0], fresh = rows.filter(r => r.fresh != null).sort((a, b) => b.fresh - a.fresh)[0], low = [...rows].sort((a, b) => b.cm[0] - a.cm[0]).find(r => r !== deep);
  const until = days.length ? new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', weekday: 'long' }).format(new Date(days.at(-1) + 'T12:00Z')) : '';
  const line = (k, r, cm, where, range) => `<li><span>${esc(k)}<br><a href="${R}${pagePath(r.d.villages[0].id, 'meteo', lang)}" translate="no">${esc(r.d.name)}</a>, ${esc(where)}${r.measured ? '' : ` · ${esc(L('modèle seul, aucun poste proche', 'model only, no station nearby'))}`}</span><b class="sn">${n(cm)}\u00a0cm${range ? ` <small>(${range.map(n).join('–')})</small>` : ''}</b></li>`;
  const mid = r => L('à mi-pistes, {0} m', 'halfway up, {0} m', m(r.h[1]));
  const list = [line(L('Le plus de neige au sol', 'Most snow on the ground'), deep, deep.cm[1], mid(deep)),
    fresh && fresh.fresh >= 1 ? line(L('Le plus de neige fraîche d’ici {0}', 'Most fresh snow by {0}', until), fresh, fresh.fresh, mid(fresh), snowRange(fresh.fresh, 'near')) : `<li><span>${esc(L('Neige fraîche d’ici {0}', 'Fresh snow by {0}', until))}<br>${esc(L('Pas de neige prévue', 'No snowfall forecast'))}</span><b class="sn">0\u00a0cm</b></li>`,
    low ? line(L('Le plus de neige en bas des pistes', 'Most snow at the bottom of the runs'), low, low.cm[0], `${m(low.h[0])}\u00a0m`) : ''].join('');
  return `<section class="high"><h2>${esc(L('Les records du jour', 'Highest today'))}</h2><ul>${list}</ul><p><a href="${R}${p}${RANK_PATH}">${esc(L('Le classement de l’enneigement', 'The snow ranking'))} →</a></p>${ACC.medAbs != null && ACC.stations ? `<p>${esc(L('Ces hauteurs sont comparées chaque jour à {0} postes de mesure : écart typique de {1} cm.', 'These depths are tested every day against {0} measuring stations: typical error {1} cm.', accN(lang, ACC.stations), accN(lang, ACC.medAbs)))} <a href="${R}${p}${ACC.path}">${esc(L('Le test du jour', 'Today’s test'))} →</a></p>` : ''}</section>`;
}
// "Where to ski tomorrow?" under the home map (scripts/ski-finder.mjs)
function finder(lang, R, p) { return todayRows() ? finderSection({ esc, lang, snow: TODAY, compare: `${R}${p}${CMP_PATH}`, link: d => d.villages.map(v => R + pagePath(v.id, 'meteo', lang)) }) : ''; }
function notFound() {
  const T = Object.fromEntries(LANGS.map(l => { const L = (fr, en, ...a) => Lin(l, fr, en, ...a); return [l, {
    t: L('Cette page n’existe pas', 'This page does not exist'), p: L('L’adresse a peut-être changé, ou la page a été retirée.', 'The address may have changed, or the page was removed.'),
    rt: L('Cette piste n’est plus dans nos listes', 'This run is no longer in our lists'), rp: L('La piste a changé de nom, ou nous l’avons retirée (itinéraire ou piste abandonnée).', 'We removed ski routes and abandoned runs, or the run has changed its name.'),
    r: L('Toutes les pistes : {0}', 'All runs: {0}', '{0}'), h: L('Carte des stations', 'Map of the resorts') }]; }));
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Pistemeter</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;box-sizing:border-box;background:#11181f;color:#e8eef5;font:17px/1.5 system-ui,sans-serif}main{max-width:520px}h1{font-size:28px;line-height:1.2;margin:0 0 10px}p{margin:0 0 22px;color:#b9c6d8}a{display:inline-block;margin:0 8px 8px 0;padding:8px 14px;border-radius:4px;background:#fff;color:#11181f;text-decoration:none;font-weight:600}a+a{background:#1b2530;color:#e8eef5}</style></head>
<body><main><h1>${esc(T.en.t)}</h1><p>${esc(T.en.p)}</p><a href="/en/">${esc(T.en.h)}</a></main>
<script>
var T = ${JSON.stringify(T)}, A = ${JSON.stringify(Object.fromEntries(ALL_DOMAINS.map(d => [d.id, d.name])))};
var s = location.pathname.split('/').filter(Boolean), l = T.hasOwnProperty(s[0]) ? s.shift() : 'fr', x = T[l], root = l === 'fr' ? '/' : '/' + l + '/', run = A.hasOwnProperty(s[0]) && s[1] === 'pistes' && s[2];
document.documentElement.lang = l;
var m = document.querySelector('main'), link = function (u, t) { var a = document.createElement('a'); a.href = u; a.textContent = t; m.append(a); };
m.querySelector('a').remove(); m.querySelector('h1').textContent = document.title = run ? x.rt : x.t; m.querySelector('p').textContent = run ? x.rp : x.p;
if (run) link(root + s[0] + '/pistes/', x.r.replace('{0}', A[s[0]]));
link(root, x.h);
</script></body></html>
`;
}
function home(lang) {
  const METEOSWISS = '<a href="https://www.meteoswiss.admin.ch/services-and-publications/service/open-data.html" target="_blank" rel="noopener">MeteoSwiss ICON-CH2-EPS</a>';
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const p = lang === 'fr' ? '' : lang + '/'; const R = lang === 'fr' ? '' : '../';
  const title = L('Météo, enneigement et pistes des stations de ski des Alpes — Pistemeter', 'Snow reports, weather and ski runs of Alpine ski resorts — Pistemeter');
  const desc = L('Enneigement, prévisions de neige à 15 jours et pistes mesurées une à une dans {0} domaines skiables des Alpes : France, Suisse, Autriche, Italie, Allemagne.', 'Snow reports, 15-day snow forecasts and every ski run measured in {0} ski areas of the Alps: France, Switzerland, Austria, Italy, Germany.', ALL_DOMAINS.length);
  // the map's dots (home.js labels them by size, with a slight boost for Les Sybelles); the menus go by country, A-Z
  const areas = [...ALL_DOMAINS].map(d => {
    const f = areaFacts(d, lang);
    // card: one button per village page, which holds the snow, the weather and the runs
    const all = L('Neige, météo et pistes', 'Snow, weather and runs'), one = d.villages.length < 2;
    const vill = d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(one ? all : v.name)}</a>`).join('');
    const card = `<div class="card"><b>${esc(d.name)}</b><small>${esc(Pin(lang, d.region))}</small><p>${esc(f.line)}</p>${f.snow ? `<p class="snow">${esc(f.snow)}</p>` : ''}${one ? '' : `<div class="k">${esc(all)}</div>`}<div class="v">${vill}</div></div>`;
    const lat = d.villages.reduce((t, v) => t + v.lat, 0) / d.villages.length, lon = d.villages.reduce((t, v) => t + v.lon, 0) / d.villages.length;
    return { d, f, card, lat, lon };
  });
  // resort search (home.js) and the list under the map: by country, A-Z
  const countries = resortsByCountry(lang);
  const search = countries.map(g => ({ c: g.c, name: g.name, all: g.all, n: howMany(lang, g), items: g.items.map(({ u, ...e }) => ({ ...e, u: R + u })) }));
  const data = { relief: `${R}assets/img/alps-relief.jpg?v=${V}`, geo: `${R}assets/data/alps-geo.json?v=${V}`,
    attrib: L('Relief : AWS Terrain Tiles (SRTM, EU-DEM…) · frontières : Natural Earth · lacs © OpenStreetMap', 'Terrain: AWS Terrain Tiles (SRTM, EU-DEM…) · borders: Natural Earth · lakes © OpenStreetMap'),
    t3d: L('Relief en 3D : incliner et tourner la carte', '3D terrain: tilt and turn the map'), t2d: L('Revenir à la carte à plat', 'Back to the flat map'),
    areas: areas.map(({ d, f, card, lat, lon }) => ({ id: d.id, name: d.name, lat, lon, km: f.km, card })), search,
    snow: { json: `${R}snowmap/snow-map.json`, png: `${R}snowmap/snow-map.png`, title: L('Neige au sol', 'Snow on the ground'), how: L('Comment est faite cette carte ?', 'How is this map made?'), nodata: L('Pas de données : aucun village assez proche', 'No data: no village close enough'),
      note: L('Pour chaque village du site, un modèle calcule le manteau neigeux (chutes, fonte, tassement), recalé sur les hauteurs mesurées par les postes voisins. Entre les {0} villages, la neige est interpolée altitude par altitude, sur un relief à maille de 430 m. Terrain supposé plat et dégagé, sans effet du vent, des avalanches, de l’orientation ni des glaciers. Zones blanches : trop loin d’un village.',
        'Every village on the site runs a snowpack model (snowfall, melt, settling) adjusted to the snow depths measured at nearby stations. The altitude profiles of {0} villages are interpolated between them, altitude by altitude, on 430 m terrain. Flat open ground: no wind drift, avalanches, aspect or glaciers. Blank areas: too far from a village.') },
    // the map's layer menu (home.js LayerMenu)
    layers: { menu: L('Couche affichée sur la carte', 'Layer shown on the map'), depth: L('Hauteur de neige', 'Snow depth'), fresh: L('Neige à venir', 'New snow'), rain: L('Pluie ou neige', 'Rain or snow'),
      freshTitle: L('Neige fraîche prévue', 'New snow forecast'), until: L('jusqu’au {0}', 'until {0}'), spans: { 1: L('24 h', '24 h'), 3: L('3 jours', '3 days'), 7: L('7 jours', '7 days') },
      freshNote: L('La même prévision que sur les pages des stations : la moyenne pondérée de plusieurs modèles météo, calculée tous les 200 m d’altitude pour chaque village, puis étendue entre les villages en suivant le relief. Elle additionne la neige qui tombe à partir de 7 h ce matin (8 h en été), avant tassement. La carte est mise à jour chaque matin. Au-delà de trois jours, elle indique où la neige est probable plutôt que la quantité attendue.',
        'The same forecast as on the resort pages: the weighted mean of several weather models, worked out every 200 m of altitude in each village, then spread between the villages along the terrain. It counts the snow falling from 7:00 this morning (8:00 in summer), before it settles. The map is remade every morning. Beyond three days it shows where snow is likely rather than how much will fall.'),
      rainTitle: L('Pluie ou neige selon l’altitude', 'What falls, by altitude'), kinds: { rain: L('Pluie', 'Rain'), both: L('Les deux', 'Both'), snow: L('Neige', 'Snow') },
      today: L('Aujourd’hui', 'Today'), tomorrow: L('Demain', 'Tomorrow'), dry: L('Temps sec prévu partout.', 'Dry weather expected everywhere.'), fail: L('Cette carte n’a pas pu être chargée.', 'This map could not be loaded.'),
      rainNote: L('Pour chaque jour, la limite pluie-neige des pages des stations, étendue entre les villages. « Les deux » : cette limite monte ou descend dans la journée, il peut donc pleuvoir puis neiger, ou l’inverse. Sans couleur : moins de 1 mm d’eau prévu dans la journée. La carte est mise à jour chaque matin et n’indique pas les quantités.',
        'For each day, the altitude where rain turns to snow, taken from the resort pages and spread between the villages. “Both”: this limit moves up or down during the day, so it may rain and then snow, or the other way round. No colour: less than 1 mm of water forecast that day. The map is remade every morning and does not say how much will fall.'),
      gust: { name: L('Vent', 'Wind'), title: L('Rafales de 9 h à 17 h', 'Gusts from 9:00 to 17:00'), unit: 'km/h', none: L('Aucune rafale de plus de 30 km/h prévue.', 'No gust above 30 km/h expected.'),
        credit: L('Prévision : {0} (CC BY)', 'Forecast: {0} (CC BY)', METEOSWISS),
        note: L('La plus forte rafale prévue à 10 m du sol entre 9 h et 17 h, selon le modèle suisse ICON-CH2 (maille de 2 km) : la carte montre la médiane de ses 21 scénarios. Le relief du modèle est lissé : sur les crêtes et aux gares d’arrivée exposées, le vent peut être plus fort. Sans couleur : moins de 30 km/h. La carte est mise à jour chaque matin. Elle ne dit pas quelles remontées fermeront.',
          'The strongest gust forecast 10 m above the ground between 9:00 and 17:00. Forecast of the Swiss model ICON-CH2 on a 2 km grid: the map shows the median of its 21 runs. The model’s terrain is smoothed: on ridges and at exposed top stations the wind can be stronger. No colour: less than 30 km/h. The map is remade every morning. It does not say which lifts will close.') },
      sun: { name: L('Soleil', 'Sun'), title: L('Heures de soleil prévues', 'Hours of sunshine forecast'), unit: 'h', none: L('Moins d’une heure de soleil prévue partout.', 'Less than an hour of sunshine expected everywhere.'),
        credit: L('Prévision : {0} (CC BY)', 'Forecast: {0} (CC BY)', METEOSWISS),
        note: L('Le nombre d’heures de soleil prévues dans la journée, selon le modèle suisse ICON-CH2 (maille de 2 km) : la carte montre la médiane de ses 21 scénarios. Une pente à l’ombre d’une montagne proche en reçoit moins. En décembre, le maximum possible est d’environ huit heures et demie. Sans couleur : moins d’une heure. La carte est mise à jour chaque matin.',
          'The number of hours of sunshine forecast for the day. Forecast of the Swiss model ICON-CH2 on a 2 km grid: the map shows the median of its 21 runs. A slope in the shade of a nearby mountain gets less. In December the most possible is about eight and a half hours. No colour: less than an hour. The map is remade every morning.') } },
    ava: { regions: `${R}assets/data/avalanche-regions.json?v=${V}`, name: L('Avalanches', 'Avalanches'), title: L('Risque d’avalanche', 'Avalanche danger'),
      levels: [L('faible', 'low'), L('limité', 'moderate'), L('marqué', 'considerable'), L('fort', 'high'), L('très fort', 'very high')],
      none: L('Niveau non affiché : voir le bulletin officiel', 'Level not shown: see the official bulletin'), tap: L('Touchez une région pour ouvrir son bulletin.', 'Tap a region to open its bulletin.'),
      how: L('Comment lire cette carte ?', 'How to read this map?'), upper: L('En haut :', 'Upper part:'), lower: L('Plus bas :', 'Lower down:'),
      official: L('Bulletin officiel', 'Official bulletin'), noLevel: L('Pas de niveau publié pour ce jour.', 'No level published for this day.'),
      closed: L('À notre connaissance, ce service ne publie pas ses niveaux sous une licence ouverte.', 'This service does not publish its levels under an open licence that we know of.'),
      note: L('Le niveau de risque publié chaque jour par les services d’avalanches, sur l’échelle européenne de 1 à 5. La carte montre, pour chaque région, le niveau le plus élevé de la journée ; il est souvent plus bas à basse altitude. Il concerne les terrains hors des pistes ouvertes. Un niveau ne suffit pas pour décider d’une sortie : lisez le bulletin officiel, qui décrit les pentes et les altitudes dangereuses.',
        'The danger level published every day by the avalanche services, on the European scale from 1 to 5. Each region takes its highest level of the day here; it is often lower at low altitude. It is about terrain away from the open runs. A level is not enough to decide on a tour: read the official bulletin, which describes the dangerous slopes and altitudes.'),
      src: L('Sources :', 'Sources:'), via: L('Niveaux réunis par avalanche.report ; contours : EAWS (CC0).', 'Levels gathered by avalanche.report; outlines: EAWS (CC0).') },
    radar: { btn: L('Radar', 'Radar'),
      title: L('Précipitations au radar', 'Precipitation radar'), loading: L('chargement…', 'loading…'), none: L('pas d’image radar récente', 'no recent radar picture'),
      how: L('D’où vient cette image ?', 'Where does this picture come from?'),
      note: L('Carte européenne des radars météo EUMETNET OPERA (pluie ou neige en mm/h d’eau, maille de 2 km, toutes les 15 minutes) : la dernière heure en boucle, sur la même zone que la carte de neige. L’image est lissée entre les mailles. Aucun radar autrichien ni italien n’y contribue : le Tyrol et une partie des Dolomites sont vus de loin et apparaissent plus pâles. Les faibles chutes de neige échappent souvent au radar.',
        'The EUMETNET OPERA European weather-radar map (rain or snow in mm/h of water, 2 km grid, every 15 minutes), the last hour as a loop, over the same area as the snow map. The picture is smoothed between the grid cells. No Austrian or Italian radar feeds it: Tyrol and part of the Dolomites are seen from far away, and paler on the map. Light snowfall often escapes the radar.'),
      credit: L('Radar : <a href="https://www.eumetnet.eu/observations/opera-radar-animation/" target="_blank" rel="noopener">EUMETNET OPERA</a> (CC BY 4.0)', 'Radar: <a href="https://www.eumetnet.eu/observations/opera-radar-animation/" target="_blank" rel="noopener">EUMETNET OPERA</a> (CC BY 4.0)') },
    recent: L('Vues récemment', 'Recently viewed'), gest: L('Deux doigts pour déplacer la carte', 'Use two fingers to move the map'), favs: L('Mes stations', 'My resorts'), big: !!week() && weekHead(WEEK, lang).A.s3 >= 25, mine: { ...mineData(), loc: LOCALE[lang], t: {
      when: L('demain, au sommet', 'tomorrow, at the top'), snow: L('Neige fraîche', 'Fresh snow'), gust: L('Rafales', 'Gusts'), runs: L('Pistes ouvertes', 'Runs open'), due: L('annoncées', 'due to open'),
      now: L('aujourd’hui à {0}', 'today at {0}'), was: L('hier à {0}', 'yesterday at {0}'), unknown: L('non connu', 'not known'), range: L('Sous la neige : la fourchette, fiable 8 fois sur 10.', 'Under the snow: the likely range, right 8 times in 10.'), add: L('Ajouter une station', 'Add a resort'), all: L('Tout afficher ({0})', 'Show all ({0})') } }, none: L('Aucune station trouvée', 'No resort found') };
  const langs = LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
  const facts = Object.fromEntries(areas.map(a => [a.d.id, a]));
  const list = countries.map(g => `<details class="ctry"><summary><h3>${esc(g.name)}</h3> <small>${esc(howMany(lang, g))}</small></summary><ul>${g.areas.map(d => { const { f } = facts[d.id], t = d.villages.length < 2 ? (TOWNS[d.villages[0].id]?.t || []).join(', ') : '';
    return `<li><b>${esc(d.name)}</b>${t ? ` <span>${esc(t)}</span>` : ''}<small>${esc(Pin(lang, d.region))} · ${esc(f.line)}</small><p>${d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(d.villages.length < 2 ? L('Neige, météo et pistes', 'Snow, weather and runs') : v.name)}</a>`).join(', ')}</p></li>`; }).join('')}</ul></details>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="google-site-verification" content="JR-B6bRf4m0-M_vEoDncvDWIu41KQIpASa3T31KAXto">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${l === 'fr' ? '' : l + '/'}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png?v=2" sizes="96x96" type="image/png">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Pistemeter', url: `${BASE}${p}`, description: desc, inLanguage: lang })}</script>
  <link rel="manifest" href="${R}manifest.webmanifest">
  <link rel="apple-touch-icon" href="${R}assets/img/apple-touch-icon.png?v=2">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Pistemeter">
${lang === 'fr' ? `  <script>(function(){try{if(/bot|crawl|spider|slurp|preview|facebookexternalhit/i.test(navigator.userAgent))return;var L=${JSON.stringify(LANGS)},s=localStorage.getItem('alps-snow.lang'),n=(navigator.languages||[navigator.language||''])[0].slice(0,2).toLowerCase(),l=L.indexOf(s)>=0?s:L.indexOf(n)>=0?n:'fr';if(l!=='fr')location.replace(l+'/');}catch(e){}})();</script>\n` : ''}  <link rel="stylesheet" href="${R}vendor/maplibre-gl.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${p}">${LOGO}<b>Pistemeter</b></a>
    <div class="pick" role="search"><label class="sr" for="pick">${esc(L('Chercher une station', 'Search for a resort'))}</label><input id="pick" type="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="pick-list" aria-autocomplete="list" placeholder="${esc(L('Chercher une station, un village…', 'Search for a resort, a village…'))}"><ul id="pick-list" role="listbox" hidden></ul></div>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main>
    ${homeTop(lang, R, p)}
    <section class="hero">
      <div id="alps-map" role="region" aria-label="${esc(L('Carte des stations', 'Map of the resorts'))}"></div>
      <div class="intro"><h1>${esc(L('Météo, neige et pistes des stations de ski des Alpes', 'Snow, weather and ski runs of the Alpine ski resorts'))}</h1><p>${esc(desc)}</p><p class="hint">${esc(L('Touchez un point pour ouvrir la station.', 'Tap a dot to open the resort.'))}</p></div>
    </section>
    ${records(lang, R, p)}
    ${finder(lang, R, p)}
    ${readsMosaic(lang, R, p)}
    <section class="list resorts"><h2>${esc(L('Les stations', 'The resorts'))}</h2>${list}</section>
  </main>
  <script type="application/json" id="home-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <script src="${R}vendor/maplibre-gl.js?v=${V}"></script>
  <script type="module" src="${R}assets/js/install.js?v=${V}"></script>
  <script type="module" src="${R}assets/js/ski-finder.js?v=${V}"></script>
  <script type="module" src="${R}assets/js/home.js?v=${V}"></script>
</body>
</html>
`;
  if (p) fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p || '.', 'index.html'), stats(html));
  pages.push({ p, lang, landing: '' });
}

// Value for money (/forfaits/, /en/forfaits/, …): the adult 1-day pass price of each domain (assets/data/pass-prices.json,
// read by hand on each resort's own tariff page) against the size of what the pass covers, measured by the runs
// pipeline: km of pistes (every piece once, links included) and vertical drop (highest run top − lowest run bottom) of the sectors the
// pass covers. A static page: the table (sorted by assets/js/passes.js) and an SVG scatter, baked here.
// The world (same page, region filter): assets/data/pass-prices-world.json holds the passes of the other countries
// (local price, converted to EUR with the ECB reference rate of fx.date; ARS / CLP, not in the ECB list, through the
// BCRA rates of fx.altDate), assets/data/pass-world-size.json their size measured from OpenStreetMap + Mapterhorn by
// scripts/passes-world/measure.py, and the French domains measured the same way ('fr' block, with the LiDAR values
// for the comparison). The France view keeps the LiDAR sizes; every other view uses the OSM method for all.
const PASS_REGIONS = [
  { id: 'fr', c: ['FR'] }, { id: 'alpes', c: ['FR', 'CH', 'AT', 'IT', 'DE'] }, { id: 'europe', c: ['AD', 'ES', 'SE', 'NO', 'FI'] },
  { id: 'amerique', c: ['US', 'CA'] }, { id: 'japon', c: ['JP'] }, { id: 'sud', c: ['CL', 'AR', 'AU', 'NZ'] }, { id: 'monde', c: null }];
function passWorld() {
  const W = readJson('assets/data/pass-prices-world.json'), S = readJson('assets/data/pass-world-size.json');
  if (!W || !S) return null;
  W.passes = W.passes.filter(e => !e.finder); // prices for the finder only: no size measured yet
  const fx = W.fx; const eur = (cur, v) => cur === 'EUR' ? v : v / fx.rates[cur];
  const wIds = new Set(W.passes.map(e => e.id));
  // a portal domain with its own price wins over the world entry of the same id; an unpriced one gives way to it
  const dom = passFacts().filter(x => x.price != null || !wIds.has(x.id)); const has = new Set(dom.map(x => x.id));
  // the portal's domains (France, then Zermatt …) with their OSM size; the France view keeps the LiDAR one
  const doms = dom.map(x => {
    const ss = [x.id, ...(x.also || [])].map(id => S.fr?.[id]), s = ss.every(Boolean) ? ss[0] : null;
    const km = x.sectors || !s ? null : ss.reduce((t, s) => t + s.km, 0) || null, vert = x.sectors || !s ? null : Math.max(...ss.map(s => s.vert_max || 0)) || null;
    return { ...x, name: x.dname, country: x.d.country || 'FR', local: null, km, vert, kmLidar: x.km, perKm: x.price != null && km ? x.price / km : null, per100: x.price != null && vert ? x.price / vert * 100 : null, method: 'osm' };
  });
  // the other resorts (a resort that has become a portal domain with its own price is taken from the domains)
  const world = W.passes.filter(e => !has.has(e.id)).map(e => {
    const s = S.areas?.[e.id]; const price = e.amount != null && (e.currency === 'EUR' || fx.rates[e.currency]) ? eur(e.currency, e.amount) : null;
    const km = s?.km || null, vert = s?.vert_max || null; const d = ALL_DOMAINS.find(x => x.id === e.id);
    return { ...e, d, noOutline: !!s && !s.km, price, local: e.currency === 'EUR' ? null : { cur: e.currency, v: e.amount }, km, vert, perKm: price != null && km ? price / km : null, per100: price != null && vert ? price / vert * 100 : null, method: 'osm' };
  });
  // validation: OSM method / runs pipeline (LiDAR) over the domains measured both ways, both computed now
  const both = doms.filter(x => x.km && x.kmLidar);
  const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null; };
  const lid = Object.fromEntries(dom.map(x => [x.id, x]));
  const rv = doms.filter(x => x.vert && lid[x.id].vert).map(x => x.vert / lid[x.id].vert);
  const rk = both.map(x => x.km / x.kmLidar);
  const val = { n: both.length, km: med(rk), vert: med(rv), kmLo: Math.min(...rk), kmHi: Math.max(...rk) };
  return { rows: [...doms, ...world], fx, val, measured: S.measured };
}
// A 10 × 7 flag at (x, y), for the value-for-money scatter (any country without a drawing: a grey box)
function flagSvg(c, x, y) {
  const v = (a, b, d) => `<rect width="3.34" height="7" fill="${a}"/><rect x="3.33" width="3.34" height="7" fill="${b}"/><rect x="6.66" width="3.34" height="7" fill="${d}"/>`;
  const h = (a, b, d) => `<rect width="10" height="2.34" fill="${a}"/><rect y="2.33" width="10" height="2.34" fill="${b}"/><rect y="4.66" width="10" height="2.34" fill="${d}"/>`;
  const nordic = (bg, cr, inner) => `<rect width="10" height="7" fill="${bg}"/><rect x="2.6" width="1.8" height="7" fill="${cr}"/><rect y="2.6" width="10" height="1.8" fill="${cr}"/>${inner ? `<rect x="3.05" width="0.9" height="7" fill="${inner}"/><rect y="3.05" width="10" height="0.9" fill="${inner}"/>` : ''}`;
  const star = (cx, cy, r, fill) => { const p = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; return `${(cx + q * Math.cos(a)).toFixed(2)},${(cy - q * Math.sin(a)).toFixed(2)}`; }); return `<polygon points="${p.join(' ')}" fill="${fill}"/>`; };
  const F = { FR: v('#0055a4', '#fff', '#ef4135'), IT: v('#009246', '#fff', '#ce2b37'), DE: h('#000', '#dd0000', '#ffce00'), AT: h('#c8102e', '#fff', '#c8102e'),
    SI: h('#fff', '#0000ff', '#ff0000'), LI: '<rect width="10" height="3.5" fill="#002b7f"/><rect y="3.5" width="10" height="3.5" fill="#ce1126"/>',
    CH: '<rect x="1.5" width="7" height="7" fill="#da291c"/><rect x="4.4" y="1.4" width="1.2" height="4.2" fill="#fff"/><rect x="2.9" y="2.9" width="4.2" height="1.2" fill="#fff"/>',
    AD: v('#10069f', '#fedd00', '#d50032'), ES: '<rect width="10" height="7" fill="#aa151b"/><rect y="1.75" width="10" height="3.5" fill="#f1bf00"/>',
    SE: nordic('#006aa7', '#fecc00'), NO: nordic('#ba0c2f', '#fff', '#00205b'), FI: nordic('#fff', '#002f6c'),
    US: `${Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 7 / 13).toFixed(2)}" width="10" height="0.56" fill="${i % 2 ? '#fff' : '#b22234'}"/>`).join('')}<rect width="4.4" height="3.77" fill="#3c3b6e"/>`,
    CA: '<rect width="10" height="7" fill="#fff"/><rect width="2.5" height="7" fill="#d80621"/><rect x="7.5" width="2.5" height="7" fill="#d80621"/>' + star(5, 3.6, 1.9, '#d80621'),
    JP: '<rect width="10" height="7" fill="#fff"/><circle cx="5" cy="3.5" r="2.1" fill="#bc002d"/>',
    CL: '<rect width="10" height="7" fill="#d52b1e"/><rect width="10" height="3.5" fill="#fff"/><rect width="3.5" height="3.5" fill="#0039a6"/>' + star(1.75, 1.75, 1.1, '#fff'),
    AR: h('#74acdf', '#fff', '#74acdf') + '<circle cx="5" cy="3.5" r="0.8" fill="#f6b40e"/>',
    AU: '<rect width="10" height="7" fill="#012169"/><rect width="5" height="3.5" fill="#012169"/><path d="M0 0L5 3.5M5 0L0 3.5" stroke="#fff" stroke-width="0.7"/><path d="M2.5 0V3.5M0 1.75H5" stroke="#fff" stroke-width="1"/><path d="M2.5 0V3.5M0 1.75H5" stroke="#c8102e" stroke-width="0.5"/>' + star(2.5, 5.3, 0.9, '#fff') + star(7.6, 2, 0.55, '#fff') + star(7.6, 5.6, 0.55, '#fff') + star(8.8, 3.5, 0.5, '#fff'),
    NZ: '<rect width="10" height="7" fill="#012169"/><path d="M0 0L5 3.5M5 0L0 3.5" stroke="#fff" stroke-width="0.7"/><path d="M2.5 0V3.5M0 1.75H5" stroke="#fff" stroke-width="1"/><path d="M2.5 0V3.5M0 1.75H5" stroke="#c8102e" stroke-width="0.5"/>' + star(7.5, 1.6, 0.6, '#c8102e') + star(6.6, 3.4, 0.6, '#c8102e') + star(8.5, 3.2, 0.5, '#c8102e') + star(7.5, 5.6, 0.7, '#c8102e') };
  return `<g class="flag" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>${c}</title>${F[c] || '<rect width="10" height="7" fill="#7f8da3"/>'}<rect width="10" height="7" fill="none" stroke="#11181f" stroke-width="0.8"/></g>`;
}
function passFacts() {
  const P = readJson('assets/data/pass-prices.json');
  return (P?.passes || []).map(e => {
    const d = ALL_DOMAINS.find(x => x.id === e.id); if (!d) return null;
    // also: other portal domains the same pass covers, not linked by lifts (La Norma – Valfréjus, one pass and a bus):
    // their runs are added to this entry's, and they get no entry of their own
    const js = [d.id, ...(e.also || [])].map(id => readJson(`${id}/pistes/data/runs.json`)), j = js[0];
    const inSec = x => !e.sectors || e.sectors.includes(x.resort);
    const all = js.flatMap(j => (j?.runs || []).filter(inSec)), runs = all.filter(x => !x.liaison);
    const ok = runs.length && !e.noSize && js.every(j => j?.runs?.length);
    // the whole piste network once (named runs with their side branches, links, OSM pistes off the official map), as
    // independent audits measure it; lenAll / offMap come from the runs pipeline (len alone in older runs.json)
    const km = ok ? (all.reduce((t, x) => t + (x.lenAll ?? x.len), 0) + js.flatMap(j => j.offMap || []).filter(inSec).reduce((t, x) => t + x.len, 0)) / 1000 : null;
    const vert = ok ? Math.max(...runs.map(x => x.zmax)) - Math.min(...runs.map(x => x.zmin)) : null;
    const secNames = e.sectors ? e.sectors.map(s => (j?.resorts || []).find(r => r.id === s)?.name || s) : null;
    return { ...e, d, dname: e.name || d.name, km, vert, secNames, perKm: e.price != null && km ? e.price / km : null, per100: e.price != null && vert ? e.price / vert * 100 : null };
  }).filter(Boolean);
}
// Blog posts linked from /forfaits/ (title in the page language, else French).
const PASS_POSTS = ['prix-du-kilometre', 'longueur-des-pistes'];
function passPosts(lang) {
  const dir = 'content/analyses'; if (!fs.existsSync(dir)) return [];
  return PASS_POSTS.map(slug => {
    const d = fs.readdirSync(dir).find(x => x.replace(/^\d{4}-\d{2}-\d{2}-/, '') === slug); if (!d) return null;
    const f = [lang, 'fr'].map(l => path.join(dir, d, l + '.md')).find(x => fs.existsSync(x)); if (!f) return null;
    const m = fs.readFileSync(f, 'utf8').match(/^title:\s*(.+)$/m);
    return m ? { slug, title: m[1].trim() } : null;
  }).filter(Boolean);
}
function passes(lang) {
  const posts = passPosts(lang);
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const p = `${lang === 'fr' ? '' : lang + '/'}forfaits/`; const R = '../'.repeat(p.split('/').filter(Boolean).length);
  const n = (v, k = 0) => fmtN(v, lang, k);
  const title = L('Prix des forfaits de ski : le comparatif des stations, au kilomètre de piste', 'Ski pass prices compared: what a kilometre of run costs at each resort');
  const desc = L('Le prix du forfait adulte 1 jour de chaque domaine, rapporté aux kilomètres de pistes et au dénivelé mesurés : combien coûte un kilomètre de piste, station par station.',
    'The adult 1-day pass price of each ski area against its measured km of runs and vertical drop: what one kilometre of run costs, resort by resort.');
  const NOTE = { dynamic: L('prix variable selon la date', 'price varies by date'), prev: L('tarifs de la saison précédente', 'last season\'s prices'),
    online: L('prix en ligne', 'online price'), nosize: L('pistes pas encore mesurées', 'runs not measured yet'), noprice: L('pas de prix public', 'no public price') };
  const dfmt = s => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(s));
  // how the price was read (world passes): the rule is the ticket-office / list price, else the highest price the resort's
  // own shop shows for a peak day
  const BASIS = x => ({ window: L('prix guichet', 'ticket-office price'), list: L('grille tarifaire', 'price list'),
    'online-max': L('prix en ligne le plus élevé d’un jour de pointe ({0})', 'highest online price on a peak day ({0})', x.on ? dfmt(x.on) : ''),
    'same-day': L('prix du jour même, jour de pointe ({0})', 'same-day price on a peak day ({0})', x.on ? dfmt(x.on) : ''),
    undiscounted: L('plein tarif avant remise en ligne, jour de pointe ({0})', 'full price before the online discount, peak day ({0})', x.on ? dfmt(x.on) : ''),
    'range-max': L('haut de la fourchette publiée', 'top of the published range') })[x.basis];
  const notes = x => [...(x.basis ? [BASIS(x)] : []), ...(x.notes || []).map(k => NOTE[k]), ...(x.dynamic && !(x.notes || []).includes('dynamic') ? [NOTE.dynamic] : [])].filter(Boolean);
  const runsUrl = x => x.d ? `${R}${pagePath(x.d.villages[0].id, 'meteo', lang)}#runs` : null;
  const W = passWorld();
  const RN = { fr: L('France', 'France'), alpes: L('Alpes', 'Alps'), europe: L('Reste de l’Europe', 'Rest of Europe'), amerique: L('Amérique du Nord', 'North America'),
    japon: L('Japon', 'Japan'), sud: L('Hémisphère sud', 'Southern hemisphere'), monde: L('Monde', 'World') };
  const frRows = passFacts().filter(x => (x.d.country || 'FR') === 'FR').map(x => ({ ...x, name: x.dname, country: 'FR', method: 'lidar' }));
  const regions = PASS_REGIONS.filter(g => g.id === 'fr' || W).map(g => ({ ...g, all: g.id === 'fr' ? frRows : W.rows.filter(x => !g.c || g.c.includes(x.country)) })).filter(g => g.all.some(x => x.perKm != null));
  const HOME = 'les-sybelles';

  function block(g) {
    const all = g.all; const rows = all.filter(x => x.perKm != null).sort((a, b) => a.perKm - b.perKm); const missing = all.filter(x => x.perKm == null);
    const pts = rows;
    const COVER = x => x.covers === 'full' ? L('tout le domaine', 'whole area') : x.covers === 'local' ? (x.secNames ? L('secteur : {0}', 'sector: {0}', x.secNames.join(', ')) : L('une partie du domaine mesuré', 'part of the measured area'))
      : x.country === 'FR' ? L('domaine plus grand (côté français seul mesuré)', 'larger area (French side only measured)') : L('le forfait couvre aussi d’autres domaines', 'the pass also covers other areas');
    // scatter: km of runs (log scale) against price
    const W_ = 760, H = 460, m = { l: 52, r: 16, t: 16, b: 44 };
    const kmMax = Math.max(400, ...pts.map(x => x.km)), kmMin = Math.min(15, ...pts.map(x => Math.floor(x.km * 0.8)));
    const pMax = Math.ceil(Math.max(...pts.map(x => x.price), 60) / 10) * 10 + 5, pMin = Math.max(0, Math.floor(Math.min(...pts.map(x => x.price)) / 10) * 10 - 5);
    const X = v => m.l + (Math.log(v / kmMin) / Math.log(kmMax / kmMin)) * (W_ - m.l - m.r), Y = v => H - m.b - (v - pMin) / (pMax - pMin) * (H - m.t - m.b);
    const xt = [5, 10, 20, 30, 50, 100, 200, 300, 500, 1000].filter(v => v >= kmMin && v <= kmMax), yt = []; const ys = pMax - pMin > 120 ? 20 : 10; for (let v = Math.ceil(pMin / ys) * ys; v <= pMax; v += ys) yt.push(v);
    // labels, placed greedily so that none covers a dot or another label (right of the dot, else left, else none): the
    // five best and five worst value, the five largest, Les Sybelles when it is on the chart (a slight boost, owner
    // 20 Dec 2026: no longer forced), then any other that still fits
    const order = [...rows.slice(0, 5), ...rows.slice(-5), ...[...rows].sort((a, b) => b.km - a.km).slice(0, 5), ...rows.filter(x => x.id === HOME), ...rows];
    // country flags: once the ranking holds more than one country, a small flag at each dot's top right (owner: subtle)
    const countries = [...new Set(pts.map(x => x.country))]; const flags = countries.length > 1;
    const boxes = pts.flatMap(x => [[X(x.km) - 7, Y(x.price) - 7, X(x.km) + 7, Y(x.price) + 7], ...(flags ? [[X(x.km) + 4, Y(x.price) - 12, X(x.km) + 14, Y(x.price) - 5]] : [])]); const lab = new Map();
    const clash = b => b[0] < m.l || b[2] > W_ - m.r || boxes.some(o => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]));
    for (const x of order) {
      if (lab.has(x.id)) continue;
      const cx = X(x.km), cy = Y(x.price), w = x.name.length * 6.6 + 4;
      for (const side of [1, -1]) {
        const b = side > 0 ? [cx + 8, cy - 8, cx + 9 + w, cy + 7] : [cx - 9 - w, cy - 8, cx - 8, cy + 7];
        if (!clash(b)) { lab.set(x.id, side); boxes.push(b); break; }
      }
    }
    const a0 = (x, inner) => runsUrl(x) ? `<a href="${runsUrl(x)}">${inner}</a>` : `<g>${inner}</g>`;
    const svg = `<svg class="scatter" viewBox="0 0 ${W_} ${H}" data-zoom="scatter" data-ax="${kmMin},${kmMax},${pMin},${pMax}" data-home="${HOME}" role="img" aria-label="${esc(L('Prix du forfait selon les km de pistes', 'Pass price against km of runs'))} (${esc(RN[g.id])})">
${yt.map(v => `<line x1="${m.l}" x2="${W_ - m.r}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${m.l - 8}" y="${Y(v) + 4}" class="t" text-anchor="end">${v} €</text>`).join('')}
${xt.map(v => `<line y1="${m.t}" y2="${H - m.b}" x1="${X(v)}" x2="${X(v)}" class="g"/><text x="${X(v)}" y="${H - m.b + 18}" class="t" text-anchor="middle">${n(v)}</text>`).join('')}
${(() => { // 1 €/km reference: price = km, a curve on the log-km axis; above it a km of run costs more than 1 €
      const a = Math.max(kmMin, pMin), b = Math.min(kmMax, pMax); if (b <= a) return '';
      const pts = Array.from({ length: 41 }, (_, i) => a * (b / a) ** (i / 40)).map(v => `${X(v).toFixed(1)},${Y(v).toFixed(1)}`);
      return `<path d="M${pts.join('L')}" class="ref"/><text ${X(b) + 52 > W_ - m.r ? `x="${X(b).toFixed(1)}" y="${(Y(b) - 8).toFixed(1)}" text-anchor="end"` : `x="${(X(b) + 6).toFixed(1)}" y="${(Y(b) + 4).toFixed(1)}"`} class="t ref-l">1 €/km</text>`;
    })()}
<text x="${(m.l + W_ - m.r) / 2}" y="${H - 6}" class="a" text-anchor="middle">${esc(L('km de pistes (échelle log)', 'km of runs (log scale)'))}</text>
${pts.map(x => a0(x, `<circle cx="${X(x.km).toFixed(1)}" cy="${Y(x.price).toFixed(1)}" r="6" class="${x.covers === 'full' ? 'f' : 'o'}" data-id="${x.id}" data-km="${x.km}" data-p="${x.price}" data-n="${esc(x.name)}"${lab.has(x.id) ? ' data-lab' : ''}><title>${esc(`${x.name} — ${n(Math.round(x.price))} € · ${n(x.km)} km · ${n(x.perKm, 2)} €/km`)}</title></circle>${flags ? flagSvg(x.country, X(x.km) + 4, Y(x.price) - 12) : ''}`)).join('\n')}
${pts.filter(x => lab.has(x.id)).map(x => a0(x, `<text x="${(X(x.km) + lab.get(x.id) * 9).toFixed(1)}" y="${(Y(x.price) + 4).toFixed(1)}" class="l"${lab.get(x.id) < 0 ? ' text-anchor="end"' : ''}>${esc(x.name)}</text>`)).join('\n')}
</svg>`;
    // World view: the same chart with one dot per country (owner, 9 Dec 2026): median price against median km of the
    // priced and measured passes, dot area by the number of passes, interquartile whiskers on both axes; Les Sybelles
    // stays as a plain reference dot, labelled like the others
    let byCountry = '';
    if (g.id === 'monde' && countries.length > 1) {
      const q = (v, p) => { const s = [...v].sort((a, b) => a - b), i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
      const C = countries.map(c => {
        const r = rows.filter(x => x.country === c), P = r.map(x => x.price), K = r.map(x => x.km);
        return { c, n: r.length, p: q(P, 0.5), p1: q(P, 0.25), p3: q(P, 0.75), k: q(K, 0.5), k1: q(K, 0.25), k3: q(K, 0.75), pk: q(r.map(x => x.perKm), 0.5) };
      }).sort((a, b) => a.pk - b.pk);
      const syb = null; // no Les Sybelles reference dot (owner, 20 Dec 2026)
      const kA = Math.min(...C.map(x => x.k1), syb ? syb.km : Infinity) * 0.8, kB = Math.max(...C.map(x => x.k3), syb ? syb.km : 0) * 1.15;
      const pA = Math.floor(Math.min(...C.map(x => x.p1), syb ? syb.price : Infinity) / 10) * 10 - 5, pB = Math.ceil(Math.max(...C.map(x => x.p3), syb ? syb.price : 0) / 10) * 10 + 5;
      const XC = v => m.l + (Math.log(v / kA) / Math.log(kB / kA)) * (W_ - m.l - m.r), YC = v => H - m.b - (v - pA) / (pB - pA) * (H - m.t - m.b);
      const rad = k => 4 + 2.2 * Math.sqrt(k);
      const xtc = [5, 10, 20, 30, 50, 100, 150, 200, 300, 500, 1000].filter(v => v >= kA && v <= kB), ytc = [], ysc = pB - pA > 120 ? 20 : 10;
      for (let v = Math.ceil(pA / ysc) * ysc; v <= pB; v += ysc) ytc.push(v);
      const tip = x => `${x.c} — n = ${x.n} · ${n(Math.round(x.p))} € · ${n(Math.round(x.k))} km · ${n(x.pk, 2)} €/km`;
      // labels (flag, code, n): right of the dot, else left, above or below, whichever covers no dot or label (else the
      // one covering fewest)
      const pts2 = [...(syb ? [{ id: HOME, X: XC(syb.km), Y: YC(syb.price), r: 5, t: syb.name, w: syb.name.length * 6.6 + 4, fl: 0 }] : []),
        ...C.map(x => ({ id: x.c, X: XC(x.k), Y: YC(x.p), r: rad(x.n), t: `${x.c} · ${x.n}`, w: (x.c.length + 3 + String(x.n).length) * 6.6 + 13, fl: 13 }))];
      const bx = pts2.map(o => [o.X - o.r, o.Y - o.r, o.X + o.r, o.Y + o.r]), at = new Map();
      const hits = b => (b[0] < m.l || b[2] > W_ - m.r || b[1] < m.t || b[3] > H - m.b ? 10 : 0) + bx.filter(z => !(b[2] < z[0] || b[0] > z[2] || b[3] < z[1] || b[1] > z[3])).length;
      for (const o of pts2) {
        const cand = [[o.X + o.r + 3, o.Y], [o.X - o.r - 3 - o.w, o.Y], [o.X - o.w / 2, o.Y - o.r - 10], [o.X - o.w / 2, o.Y + o.r + 10]]
          .map(([x0, yc]) => ({ x0, yc, b: [x0, yc - 8, x0 + o.w, yc + 7] })).map(c => ({ ...c, h: hits(c.b) }));
        const own = bx[pts2.indexOf(o)]; const best = cand.map(c => ({ ...c, h: c.h - (!(c.b[2] < own[0] || c.b[0] > own[2] || c.b[3] < own[1] || c.b[1] > own[3]) ? 1 : 0) }))
          .reduce((p, c) => c.h < p.h ? c : p);
        at.set(o.id, best); bx.push(best.b);
      }
      const lbl = o => { const { x0, yc } = at.get(o.id);
        return `${o.fl ? flagSvg(o.id, x0, yc - 4) : ''}<text x="${(x0 + o.fl).toFixed(1)}" y="${(yc + 4).toFixed(1)}" class="l">${esc(o.t)}</text>`; };
      const svg2 = `<svg class="scatter" viewBox="0 0 ${W_} ${H}" role="img" aria-label="${esc(L('Prix médian du forfait selon les km de pistes médians, par pays', 'Median pass price against median km of runs, by country'))}">
${ytc.map(v => `<line x1="${m.l}" x2="${W_ - m.r}" y1="${YC(v)}" y2="${YC(v)}" class="g"/><text x="${m.l - 8}" y="${YC(v) + 4}" class="t" text-anchor="end">${v} €</text>`).join('')}
${xtc.map(v => `<line y1="${m.t}" y2="${H - m.b}" x1="${XC(v)}" x2="${XC(v)}" class="g"/><text x="${XC(v)}" y="${H - m.b + 18}" class="t" text-anchor="middle">${n(v)}</text>`).join('')}
${(() => {
        const a = Math.max(kA, pA), b = Math.min(kB, pB); if (b <= a) return '';
        const pp = Array.from({ length: 41 }, (_, i) => a * (b / a) ** (i / 40)).map(v => `${XC(v).toFixed(1)},${YC(v).toFixed(1)}`);
        return `<path d="M${pp.join('L')}" class="ref"/><text ${XC(b) + 52 > W_ - m.r ? `x="${XC(b).toFixed(1)}" y="${(YC(b) - 8).toFixed(1)}" text-anchor="end"` : `x="${(XC(b) + 6).toFixed(1)}" y="${(YC(b) + 4).toFixed(1)}"`} class="t ref-l">1 €/km</text>`;
      })()}
<text x="${(m.l + W_ - m.r) / 2}" y="${H - 6}" class="a" text-anchor="middle">${esc(L('km de pistes, médiane du pays (échelle log)', 'km of runs, country median (log scale)'))}</text>
${C.filter(x => x.n > 1).map(x => `<path d="M${XC(x.k1).toFixed(1)},${YC(x.p).toFixed(1)}H${XC(x.k3).toFixed(1)}M${XC(x.k).toFixed(1)},${YC(x.p1).toFixed(1)}V${YC(x.p3).toFixed(1)}" class="wh"/>`).join('')}
${C.map(x => `<circle cx="${XC(x.k).toFixed(1)}" cy="${YC(x.p).toFixed(1)}" r="${rad(x.n).toFixed(1)}" class="f cty"><title>${esc(tip(x))}</title></circle>`).join('\n')}
${syb ? a0(syb, `<circle cx="${XC(syb.km).toFixed(1)}" cy="${YC(syb.price).toFixed(1)}" r="5" class="o"><title>${esc(`${syb.name} — ${n(Math.round(syb.price))} € · ${n(syb.km)} km · ${n(syb.perKm, 2)} €/km`)}</title></circle>`) : ''}
${pts2.map(lbl).join('\n')}
</svg>`;
      const qr = (a, b) => `<small>${n(Math.round(a))}–${n(Math.round(b))}</small>`;
      const tbl = `<table class="rank cty"><thead><tr><th>${esc(L('Pays', 'Country'))}</th><th class="n">n</th><th class="n">${esc(L('Forfait 1 jour, médiane', '1-day pass, median'))}</th><th class="n">${esc(L('km de pistes, médiane', 'km of runs, median'))}</th><th class="n">${esc(L('€/km, médiane', '€/km, median'))}</th></tr></thead><tbody>
${C.map(x => `<tr><td><svg class="fl" viewBox="0 0 10 7" aria-hidden="true">${flagSvg(x.c, 0, 0)}</svg> ${x.c}</td><td class="n">${x.n}</td><td class="n">${n(Math.round(x.p))} €${x.n > 1 ? qr(x.p1, x.p3) : ''}</td><td class="n">${n(Math.round(x.k))}${x.n > 1 ? qr(x.k1, x.k3) : ''}</td><td class="n">${n(x.pk, 2)}</td></tr>`).join('\n')}
</tbody></table>`;
      byCountry = `<h2>${esc(L('Par pays', 'By country'))}</h2>
    <figure>${zoomButton(L, esc)}${svg2}<figcaption>${esc(L('Un point par pays : prix médian du forfait 1 jour selon les km de pistes médians, pour les {0} forfaits classés ci-dessous ; plus ils sont nombreux (n), plus le point est gros ; les traits vont du premier au troisième quartile. Les {1} forfaits sans prix ou sans taille mesurée sont laissés de côté.', 'One dot per country: median 1-day pass price against median km of runs of the {0} passes ranked below; dot size follows their number (n), the whiskers run from the first to the third quartile. The {1} passes without a price or a measured size are left out.', rows.length, all.length - rows.length))} ${esc(L('Ligne pointillée : 1 € par kilomètre de piste.', 'Dashed line: 1 € per kilometre of run.'))}</figcaption></figure>
    <p class="hint">${esc(L('Médianes par pays, arrondies à l’euro ; en petits caractères, le premier et le troisième quartile. Un pays à un ou deux forfaits n’est qu’un exemple, pas une moyenne nationale.', 'Medians by country, rounded to the euro; in small type, first to third quartile. A country with one or two passes is an example, not a national average.'))}</p>
    <div class="wrap">${tbl}</div>`;
    }
    const flagKey = flags ? ` <span class="flagkey">${countries.map(c => `<svg viewBox="0 0 10 7" aria-hidden="true">${flagSvg(c, 0, 0)}</svg> ${c}`).join(' · ')}</span>` : '';
    const td = (v, s) => `<td class="n" data-v="${v ?? ''}">${s}</td>`;
    const nameCell = x => `${flags ? `<svg class="fl" viewBox="0 0 10 7" aria-label="${x.country}">${flagSvg(x.country, 0, 0)}</svg> ` : ''}${runsUrl(x) ? `<a href="${runsUrl(x)}">${esc(x.name)}</a>` : `<b>${esc(x.name)}</b>`}`;
    const priceCell = x => `${n(Math.round(x.price))} €${x.local ? `<small>${n(x.local.v, x.local.v % 1 ? 2 : 0)} ${esc(x.local.cur)}</small>` : ''}`;
    const table = `<table class="rank"><thead><tr><th class="n" data-k="0" data-num>#</th><th data-k="1">${esc(L('Domaine', 'Ski area'))}</th><th class="n" data-k="2" data-num>${esc(L('Forfait 1 jour', '1-day pass'))}</th><th class="n" data-k="3" data-num>${esc(L('km de pistes', 'km of runs'))}</th><th class="n" data-k="4" data-num aria-sort="ascending">€/km</th><th class="n" data-k="5" data-num>${esc(L('Dénivelé', 'Vertical'))}</th><th class="n" data-k="6" data-num>${esc(L('€ / 100 m', '€ / 100 m'))}</th></tr></thead><tbody>
${rows.map((x, i) => `<tr data-id="${x.id}">${td(i + 1, i + 1)}<td data-v="${esc(x.name)}">${nameCell(x)}<small>${esc(x.pass)} · ${esc(COVER(x))}${notes(x).map(t => ` · ${esc(t)}`).join('')} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L('tarifs', 'prices'))}</a> ${esc(x.season)}, ${esc(L('vu le {0}', 'checked {0}', dfmt(x.checked)))}</small></td>${td(x.price, priceCell(x))}${td(x.km.toFixed(1), n(x.km))}${td(x.perKm.toFixed(3), n(x.perKm, 2))}${td(x.vert, `${n(x.vert)} m`)}${td(x.per100.toFixed(3), n(x.per100, 2))}</tr>`).join('\n')}
</tbody></table>`;
    const miss = missing.length ? `<h3>${esc(L('Non comparés', 'Not compared'))}</h3><ul class="miss">${missing.map(x => `<li>${runsUrl(x) ? `<a href="${runsUrl(x)}">${esc(x.name)}</a>` : esc(x.name)} — ${esc([...(x.price != null ? [`${n(Math.round(x.price))} € (${x.pass})`] : []), ...(x.price != null && !x.km ? [x.sectors ? L('le forfait ne couvre qu’un secteur', 'the pass covers one sector only') : x.noOutline ? L('pas de contour de domaine skiable dans OpenStreetMap', 'no ski-area outline in OpenStreetMap') : NOTE.nosize] : []), ...notes(x)].join(' · ') || NOTE.noprice)}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L('tarifs', 'prices'))}</a>` : ''}</li>`).join('')}</ul>` : '';
    // headline findings, computed so they follow the data: best and worst €/km, the price of size (least-squares fit of
    // price on log2 km, passes matching the measured area only) and the areas furthest below / above that line
    const e = v => `${n(Math.round(v))} €`; // prices to the nearest euro
    const best = rows[0], worst = rows[rows.length - 1]; let find = '';
    if (rows.length >= 2) find += `<li>${esc(L('Le moins cher au kilomètre : {0}, {1} pour {2} km de pistes, soit {3} €/km.', 'Cheapest per kilometre: {0}, {1} for {2} km of runs, i.e. {3} €/km.', best.name, e(best.price), n(best.km), n(best.perKm, 2)))}</li>
<li>${esc(L('Le plus cher au kilomètre : {0}, {1} pour {2} km, soit {3} €/km.', 'Most expensive per kilometre: {0}, {1} for {2} km, i.e. {3} €/km.', worst.name, e(worst.price), n(worst.km), n(worst.perKm, 2)))}</li>`;
    const fit = rows.filter(x => x.covers !== 'wider');
    if (fit.length >= 5) {
      const xs = fit.map(x => Math.log2(x.km)), mx = xs.reduce((a, b) => a + b) / xs.length, my = fit.reduce((a, x) => a + x.price, 0) / fit.length;
      const b = fit.reduce((a, x, i) => a + (xs[i] - mx) * (x.price - my), 0) / xs.reduce((a, v) => a + (v - mx) ** 2, 0), a0_ = my - b * mx;
      const res = fit.map((x, i) => ({ x, r: x.price - (a0_ + b * xs[i]) })).sort((p, q) => p.r - q.r);
      const lo = res[0], hi = res[res.length - 1];
      find += `
<li>${esc(L('Le prix de la taille : quand le domaine est deux fois plus grand, le forfait coûte en moyenne {0} € de plus. Les grands domaines sont donc bien moins chers au kilomètre.', 'The price of size: each time the area doubles, the pass costs on average {0} € more. Large areas are therefore much cheaper per kilometre.', n(b, 1)))}</li>
<li>${esc(L('Par rapport à sa taille, {0} est le moins cher ({1} sous la tendance) et {2} le plus cher ({3} au-dessus).', 'For its size, {0} is the cheapest ({1} below the trend) and {2} the most expensive ({3} above).', lo.x.name, e(-lo.r), hi.x.name, e(hi.r)))}</li>`;
    }
    if (g.c?.length !== 1 && countries.length > 1) { // median price per country, two countries at least two passes each
      const by = countries.map(c => { const v = rows.filter(x => x.country === c).map(x => x.price).sort((p, q) => p - q); return { c, n: v.length, med: (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2 }; }).filter(x => x.n >= 2).sort((p, q) => p.med - q.med);
      if (by.length >= 2) find += `
<li>${esc(L('Prix médian du forfait par pays : {0}.', 'Median pass price by country: {0}.', by.map(x => `${x.c} ${e(x.med)}`).join(', ')))}</li>`;
    }
    const sizeNote = g.id === 'fr' ? '' : `<p class="hint">${esc(L('Taille mesurée sur OpenStreetMap pour toutes les stations, françaises comprises (voir la méthode) : les km diffèrent de ceux de la vue France.', 'Size measured on OpenStreetMap for every resort, French ones included (see the method): the km differ from the France view.'))}</p>`;
    return `<section class="reg" id="${g.id}" data-reg="${g.id}"${g.id === 'fr' ? '' : ' hidden'}>
    ${find ? `<ul class="find">${find}</ul>` : ''}
    <figure>${zoomButton(L, esc)}${svg}<figcaption>${esc(L('Chaque point est un domaine ; plus il est bas et à droite, plus on a de pistes pour son argent. Point creux : le forfait ne couvre pas exactement le domaine mesuré.', 'Each dot is a ski area; the lower and further right, the more runs for the money. Hollow dot: the pass does not cover exactly the measured area.'))} ${esc(L('Ligne pointillée : 1 € par kilomètre de piste.', 'Dashed line: 1 € per kilometre of run.'))}${flagKey}</figcaption></figure>
    ${byCountry}
    <h2>${esc(L('Classement', 'Ranking'))} · ${esc(RN[g.id])}</h2>
    <p class="hint">${esc(L('Prix arrondis à l’euro près.', 'Prices rounded to the nearest euro.'))} ${esc(L('Cliquez sur un en-tête pour trier.', 'Click a heading to sort.'))}</p>${sizeNote}
    <div class="wrap">${table}</div>
    ${miss}
  </section>`;
  }
  const chips = regions.length > 1 ? `<nav class="regs" aria-label="${esc(L('Région', 'Region'))}">${regions.map(g => `<a href="#${g.id}" data-reg="${g.id}"${g.id === 'fr' ? ' aria-current="true"' : ''}>${esc(RN[g.id])} <small>${g.all.filter(x => x.perKm != null).length}</small></a>`).join('')}</nav>` : '';
  const fxNames = W ? Object.keys(W.fx.rates).filter(c => W.rows.some(x => x.local?.cur === c)) : [];
  const method = `<p>${esc(L('Prix : forfait adulte 1 jour, plein tarif, haute saison, relevé sur le site de chaque station ou de son exploitant (lien « tarifs ») à la date indiquée. Les prix en ligne varient parfois selon la date et la réservation à l’avance. Taille : longueur des pistes cartographiées dans OpenStreetMap (chaque tronçon compté une fois le long de l’axe de la piste, liaisons comprises) et dénivelé entre le haut de la piste la plus haute et le bas de la plus basse, mesurés sur le relief LiDAR de l’IGN, pour les secteurs couverts par le forfait. Pour les domaines transfrontaliers, seul le côté français est mesuré.',
      'Price: full-price adult 1-day pass, high season, read on each resort’s or lift operator’s own website (“prices” link) on the date shown. Online prices sometimes vary with the date and advance booking. Size: length of the runs mapped in OpenStreetMap (every section counted once along the centre line of the run, links included) and vertical drop from the top of the highest run to the bottom of the lowest, measured on the IGN LiDAR terrain, for the sectors the pass covers. For cross-border areas only the French side is measured.'))}</p>
${W ? `    <p>${esc(L('Hors de la vue France, la méthode est la même pour toutes les stations, françaises comprises (ailleurs, pas de mesure LiDAR) : les pistes de descente d’OpenStreetMap (piste:type=downhill) situées dans les contours de domaine skiable (landuse=winter_sports) de la station, sans les zones de piste, le hors-piste (freeride) ni les liaisons nommées comme telles ; longueur à l’horizontale, comptée une seule fois là où plusieurs tracés se superposent (à 20 m près) ; dénivelé entre le point le plus haut et le plus bas de ces pistes sur le relief Mapterhorn (Copernicus GLO-30 et LiDAR nationaux ouverts). Mesuré le {0}.',
      'Outside the France view, one method for every resort, French ones included (there is no LiDAR pipeline elsewhere): OpenStreetMap downhill runs (piste:type=downhill) inside the resort’s ski-area outlines (landuse=winter_sports), without piste areas, freeride runs or ways named as connections; plan length, counted once where several ways overlap (within 20 m); vertical drop between the highest and lowest point of those runs on the Mapterhorn terrain (Copernicus GLO-30 and open national LiDAR). Measured on {0}.', W.measured ? dfmt(W.measured) : '?'))}</p>
    <p>${esc(L('Vérification sur les {0} domaines du site mesurés des deux façons : en médiane, la méthode OpenStreetMap donne {1} fois les km de la mesure LiDAR (de {2} à {3} fois selon le domaine) et {4} fois le dénivelé. Les tailles de la vue Monde sont donc comparables à celles de la vue France, à cet écart près.',
      'Check on the {0} areas of this site measured both ways: the OpenStreetMap method gives a median {1} times the km of the LiDAR pipeline ({2} to {3} depending on the area) and {4} times the vertical drop. Sizes in the World view are therefore comparable with those of the France view, within that spread.', W.val.n, n(W.val.km, 2), n(W.val.kmLo, 2), n(W.val.kmHi, 2), n(W.val.vert, 2)))}</p>
    <p>${esc(L('Prix étrangers convertis en euros au taux de référence de la BCE du {0} ({1}).', 'Foreign prices converted to euros at the ECB reference rate of {0} ({1}).', dfmt(W.fx.date), fxNames.filter(c => !W.fx.alt?.[c]).map(c => `1 € = ${n(W.fx.rates[c], W.fx.rates[c] >= 100 ? 2 : 4)} ${c}`).join(', ')))}${fxNames.some(c => W.fx.alt?.[c]) ? ` ${esc(L('Pesos argentin et chilien, absents de la liste de la BCE : taux de la Banque centrale d’Argentine (BCRA) du {0} ({1}).', 'Argentine and Chilean pesos, not in the ECB list: Central Bank of Argentina (BCRA) rates of {0} ({1}).', dfmt(W.fx.altDate), fxNames.filter(c => W.fx.alt?.[c]).map(c => `1 € = ${n(W.fx.rates[c], 2)} ${c}`).join(', ')))}` : ''} ${esc(L('Prix variables (surtout en Amérique du Nord) : nous prenons le prix au guichet s’il est publié, sinon le plus élevé que la boutique en ligne de la station affiche pour un jour de pointe (prix du jour même ou plein tarif barré, quand elle les montre), avec sa date ; jamais celui d’un revendeur.', 'Rule for variable prices (North America above all): the ticket-office price if published, otherwise the highest price the resort’s own shop shows for a peak day (the same-day or struck-through full price where it shows one), date given; never a reseller.'))}</p>` : ''}`;
  const langs = LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}forfaits/" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${l === 'fr' ? '' : l + '/'}forfaits/">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}forfaits/">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png?v=2" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/passes.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/chartzoom.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${lang === 'fr' ? '' : lang + '/'}">${LOGO}<b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="passes">
    <h1>${esc(title)}</h1>
    <p class="lede">${esc(desc)}${chips ? ` ${esc(L('La France d’abord ; les boutons montrent les grandes stations des Alpes et du monde.', 'France first; the buttons show the major resorts of the Alps and the world.'))}` : ''}</p>
    ${chips}
    ${regions.map(block).join('\n    ')}
    <h2>${esc(L('Méthode', 'Method'))}</h2>
    ${method}
    ${posts.length ? `<h2>${esc(L('À lire aussi', 'Further reading'))}</h2>
    <ul class="reads">${posts.map(x => `<li><a href="${R}${lang === 'fr' ? '' : lang + '/'}analyses/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul>` : ''}
    <p><a href="${R}${lang === 'fr' ? '' : lang + '/'}">← Pistemeter</a></p>
  </main>
  <script type="module" src="${R}assets/js/passes.js?v=${V}"></script>
  <script type="module" src="${R}assets/js/chartzoom.js?v=${V}"></script>
</body>
</html>
`;
  fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p, 'index.html'), stats(html));
  pages.push({ p, lang, landing: 'forfaits/' });
}
if (fs.existsSync('assets/data/pass-prices.json')) for (const lang of LANGS) passes(lang);
// "Where is the snow?": the ski areas ranked by snow on the ground
buildSnowRanking({ esc, V, BASE, OGIMG, pages, stats, domains: ALL_DOMAINS, pagePath, acc: ACC });
if (todayRows()) { const [nw, se] = readJson('assets/data/alps-geo.json').corners; buildForecast({ esc, V, BASE, OGIMG, pages, stats, snow: TODAY, pagePath, relief: [nw[0], nw[1], se[0], se[1]] }); }
// "How accurate are our snow depths?": each station left out of the model in turn (scripts/accuracy-page.mjs)
if (todayRows()) buildCompare({ esc, V, BASE, OGIMG, pages, stats, snow: TODAY, pagePath });
await import('./accuracy-page.mjs').then(m => m.buildAccuracy({ esc, V, BASE, OGIMG, pages, stats, domains: ALL_DOMAINS }));
// the blog /analyses/ (scripts/analyses.mjs, posts in content/analyses/)
await import('./analyses.mjs').then(m => m.buildAnalyses({ passFacts, readJson, esc, fmtN, stats, V, BASE, pages, pagePath }));
// the snow widget other sites embed /widget/ (scripts/widget.mjs, assets/js/widget.js)
await import('./widget.mjs').then(m => m.buildWidget({ V, BASE, domains: ALL_DOMAINS, pagePath }));
// contact and legal notice /contact/ (scripts/contact.mjs)
buildContact({ esc, V, BASE, pages, stats });

// the resorts menu of the page header (see header()): every country, then its resorts A-Z (resortsByCountry()); site.js
// adds the resorts seen lately and searches (data-*: what the search reads); hrefs
// relative to the site root (site.js prefixes the page's root)
fs.mkdirSync('menu', { recursive: true });
for (const lang of LANGS) {
  const at = (k, v) => v ? ` data-${k}="${esc(v)}"` : '';
  fs.writeFileSync(`menu/${lang}-meteo.html`, resortsByCountry(lang).map(g => `<details class="ctry" name="ctry" data-c="${esc(g.all)}"><summary>${esc(g.name)} <small>${esc(howMany(lang, g))}</small></summary>`
    + g.items.map(e => `<a href="${e.u}" data-id="${e.id}"${at('d', e.d)}${at('r', e.r)}${at('t', e.t.join('|'))}${at('x', e.x.join('|'))}${at('k', e.k)}><b translate="no">${esc(e.n)}</b>${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</a>`).join('') + '</details>').join('\n'));
}
// Sitemaps: one file may hold 50 000 addresses at most, so sitemap.xml is an index: the main pages with their language
// versions, then the run pages, one file per language (their language versions are in the pages themselves). A run
// page's date is that of its area's run data, so crawlers see what really changed (30 Dec 2026: the day the run pages got their text).
// Only the runs of scripts/search-runs.json are there; the others are noindex.
if (!ONLY) {
  const set = (f, xs) => fs.writeFileSync(f, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xs.join('\n')}\n</urlset>\n`);
  set('sitemap-pages.xml', pages.filter(x => !x.run).map(x => `  <url><loc>${BASE}${x.p}</loc><lastmod>${today}</lastmod>${LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${BASE}${x.area ? pagePath(x.area, x.mode, l) : `${l === 'fr' ? '' : l + '/'}${x.landing}`}"/>`).join('')}</url>`));
  const built = Object.fromEntries(ALL_DOMAINS.map(d => [d.id, (runsOf[d.id]?.built || '').slice(0, 10)]));
  for (const l of LANGS) set(`sitemap-runs-${l}.xml`, pages.filter(x => x.run && x.lang === l).map(x => `  <url><loc>${BASE}${x.p}</loc>${built[x.area] ? `<lastmod>${built[x.area] > '2026-12-30' ? built[x.area] : '2026-12-30'}</lastmod>` : ''}</url>`));
  fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['sitemap-pages', ...LANGS.map(l => `sitemap-runs-${l}`)].map(f => `  <sitemap><loc>${BASE}${f}.xml</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`);
}
// 404.html: GitHub Pages shows it, with the status 404, at every address without a page. Runs taken out of our lists on purpose (ski
// routes, abandoned runs) end here: the page leads to the area's runs. Its links start at the root, as it is shown at any depth
fs.writeFileSync('404.html', notFound());
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
const man = JSON.parse(fs.readFileSync('templates/manifest.webmanifest', 'utf8'));
Object.assign(man, { name: 'Pistemeter', short_name: 'Pistemeter', description: 'Neige, météo et pistes des Alpes', start_url: './', scope: './', id: './' });
fs.writeFileSync('manifest.webmanifest', JSON.stringify(man, null, 2) + '\n');
console.log(`${pages.length} pages and ${hidden} run pages outside search, version ${V}`);
