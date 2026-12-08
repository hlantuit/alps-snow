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
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';

export const BASE = 'https://hlantuit.github.io/alps-snow/';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin, Pin, loadDict } from '../assets/i18n/index.js';
for (const l of LANGS) await loadDict(l);
// Version stamp for cache busting: a hash of the code and templates (line endings and path separators normalised, so a
// Windows checkout and the Actions runner agree), so pages only change when code or data change
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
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
const pages = [];

async function areaInfo(area) {
  process.env.SITE_ID = area;
  const m = await import(`../assets/js/config.js?area=${area}`);
  return { ...m.SITE, D: m.DOMAIN_INFO };
}
const { ALL_DOMAINS } = await import('../assets/js/config.js');

function text(area, S, mode, lang, run = null, sector = '') {
  const l = lang; const region = Pin(l, S.region); const dof = S.D.of.fr, dn = S.D.name;
  if (run) {
    const kind = RUN_KIND(run.colour, l), col = COLOUR(run.colour, l); const n = v => fmtN(v, l);
    return {
      title: Lin(l, '{0} — {1} {2} : {3} m, {4} m de dénivelé', '{0} — {1} at {5}: {3} m long, {4} m drop', run.name, kind, dof, n(run.len), n(run.drop), dn),
      desc: ((S.D.country || 'FR') === 'FR' ? Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide {8}° sur 100 m{9}. Mesurée sur le relief LiDAR de l’IGN.',
        'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on the IGN LiDAR terrain.',
        run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn) : Lin(l, 'La piste {0} ({1}, {2}) {3} : {4} m de long, {5} m de dénivelé de {6} à {7} m, passage le plus raide {8}° sur 100 m{9}. Mesurée sur le relief swissALTI3D de swisstopo.', 'The {0} run ({1}, {2}) at {10}: {4} m long, {5} m drop from {6} to {7} m, steepest 100 m at {8}°{9}. Measured on swisstopo’s swissALTI3D terrain.', run.name, col, sector, S.D.at.fr, n(run.len), n(run.drop), n(run.zmax), n(run.zmin), fmtN(run.slope.s100, l), FACING(run.aspect8, l), dn)),
      h1: Lin(l, '{0}, {1} {2}', '{0}, {1} at {3}', run.name, kind, dof, dn),
    };
  }
  if (mode === 'meteo') return {
    title: Lin(l, '{0} — neige et météo : prévisions vérifiées, hauteur de neige, webcams', '{0} snow and weather: verified forecasts, snow depth, webcams', S.name),
    desc: Lin(l, 'Prévisions neige et météo pour {0} ({1}) : dix modèles corrigés et vérifiés sur place, neige fraîche par altitude, limite pluie-neige, hauteur de neige, risque d’avalanche, webcams et archives depuis 1950.',
      'Snow and weather forecast for {0} ({1}): ten models bias-corrected and verified on site, fresh snow by elevation, rain–snow line, snow depth, avalanche danger, webcams and records since 1950.', S.name, region),
    h1: Lin(l, '{0} : neige et météo', '{0}: snow and weather', S.name),
  };
  return {
    title: Lin(l, 'Pistes {0} en chiffres : longueur, pente, dénivelé, soleil', '{1} ski runs in numbers: length, slope, drop, sun', dof, dn),
    desc: ((S.D.country || 'FR') === 'FR' ? Lin(l, 'Chaque piste {0} mesurée sur le relief LiDAR de l’IGN : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.',
      'Every ski run of {1} measured on the IGN LiDAR terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn) : Lin(l, 'Chaque piste {0} mesurée sur le relief swissALTI3D de swisstopo : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.', 'Every ski run of {1} measured on swisstopo’s swissALTI3D terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.', dof, dn)),
    h1: Lin(l, 'Les pistes {0} en chiffres', '{1} ski runs in numbers', dof, dn),
  };
}

function prerender(area, S, mode, lang, tx, run = null) {
  const l = lang; const out = [`<h1>${esc(tx.h1)}</h1>`, `<p>${esc(tx.desc)}</p>`];
  const dom = S.domain;
  if (run) out.push(`<p><a href="../">${esc(Lin(l, 'Toutes les pistes {0}', 'All runs of {1}', S.D.of.fr, S.D.name))}</a></p>`);
  else if (mode === 'meteo') {
    const b = readJson(`${dom}/data/${S.dataDir || ''}bulletin.json`);
    if (b && b[lang]) out.push(`<p>${esc(b[lang])}</p>`); // DE / IT / NL: the browser writes the bulletin
    const r = readJson(`${dom}/data/${S.report ? S.dataDir || '' : ''}resort.json`);
    if (r && r.stations?.length && (S.report || S.feedRuns || dom === S.id)) {
      out.push(`<h2>${esc(Lin(l, 'Hauteur de neige', 'Snow depth'))}${r.updated ? ` (${esc(r.updated.slice(0, 10))})` : ''}</h2><ul>`
        + r.stations.map(s => `<li>${esc(Lin(l, '{0} ({1} m) : {2} cm', '{0} ({1} m): {2} cm', s.name, fmtN(s.z, l), s.total))}${typeof s.lastSnowfall === "number" ? esc(Lin(l, ', dernière chute {0} cm', ', last snowfall {0} cm', s.lastSnowfall)) : ''}</li>`).join('') + '</ul>');
      const lvl = r.stations.find(s => s.avalancheLevel)?.avalancheLevel;
      if (lvl && S.avaMassif) out.push(`<p>${esc(Lin(l, 'Risque d’avalanche : {0}/5 ({1}).', 'Avalanche danger: {0}/5 ({1}).', lvl, Pin(l, S.ava)))}</p>`);
    }
  } else {
    const j = readJson(`${dom}/pistes/data/runs.json`);
    if (j) {
      const runs = j.runs.filter(x => !x.liaison); const km = runs.reduce((t, x) => t + x.len, 0) / 1000;
      out.push(`<p>${esc(Lin(l, '{0} pistes, {1} km, de {2} à {3} m.', '{0} runs, {1} km, from {2} to {3} m.', runs.length, fmtN(km, l, 1), fmtN(Math.min(...runs.map(x => x.zmin)), l), fmtN(Math.max(...runs.map(x => x.zmax)), l)))}</p>`);
      for (const s of j.resorts) {
        const rs = runs.filter(x => x.resort === s.id).sort((a, b) => b.len - a.len);
        if (!rs.length) continue;
        out.push(`<h2>${esc(s.name)}</h2><ul>` + rs.map(x => `<li>${x.name ? `<a href="${encodeURIComponent(x.id)}/">${esc(x.name)}</a>` : esc(x.name)} — ${esc(Lin(l, '{0}, {1} m, {2} m de dénivelé', '{0}, {1} m, {2} m drop', COLOUR(x.colour, l), fmtN(x.len, l), fmtN(x.drop, l)))}</li>`).join('') + '</ul>');
      }
    }
  }
  const tag = mode === 'meteo' ? 'section id="prerender" class="wrap"' : 'div class="wrap"';
  return `  <${tag}>\n    ${out.join('\n    ')}\n  </${tag.split(' ')[0]}>`;
}

function head(area, S, mode, lang, tx, run = null) {
  const url = BASE + pagePath(area, mode, lang, run);
  const alt = LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pagePath(area, mode, l, run)}">`).join('\n');
  const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: tx.title, description: tx.desc, url, inLanguage: lang,
    about: { '@type': 'SkiResort', name: mode === 'pistes' ? S.D.name : S.name, address: { '@type': 'PostalAddress', addressRegion: S.region.fr, addressCountry: 'FR' },
      geo: { '@type': 'GeoCoordinates', latitude: S.lat, longitude: S.lon, elevation: S.base.z } } };
  return [
    `  <link rel="canonical" href="${url}">`, alt, `  <link rel="alternate" hreflang="x-default" href="${BASE}${pagePath(area, mode, 'fr', run)}">`,
    `  <meta property="og:type" content="website">`, `  <meta property="og:title" content="${esc(tx.title)}">`, `  <meta property="og:description" content="${esc(tx.desc)}">`,
    `  <meta property="og:url" content="${url}">`, `  <meta property="og:locale" content="${OG_LOCALE[lang]}">`,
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
  const sections = mode === 'meteo'
    ? [['now', L('Maintenant', 'Now')], ['h48', '48 h'], ['d15', L('15 jours', '15 days')], ['models', L('Modèles', 'Models')], ['season', L('Saison', 'Season')], ['cams', 'Webcams'], ['archive', L('Archives', 'Archive')]]
      .map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')
    : ''; // the runs app writes its own sections
  const name = mode === 'meteo' ? S.name : S.D.name; const sub = mode === 'meteo' && many ? S.D.name : Pin(lang, S.region);
  // every resort, grouped by domain (weather pages: the villages; runs pages: each domain's runs), and the map of the
  // Alps: a small menu of plain links, so search engines follow them too
  const cur = ' aria-current="page"';
  const villages = `
    <details class="villages"><summary aria-label="${esc(L('Stations', 'Resorts'))}">${esc(L('Stations', 'Resorts'))}</summary><div>`
    + `<a class="all" href="${R}${lang === 'fr' ? '' : lang + '/'}">${esc(L('Toutes les stations (carte)', 'All resorts (map)'))}</a>`
    + (mode === 'meteo'
      ? ALL_DOMAINS.map(d => (d.villages.length > 1 ? `<span class="dom">${esc(d.name)}</span>` : '') + d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}"${v.id === area ? cur : ''}${d.villages.length > 1 ? ' class="in"' : ''}>${esc(v.name)}</a>`).join('')).join('')
      : ALL_DOMAINS.map(d => `<a href="${R}${pagePath(d.id, 'pistes', lang)}"${d.id === S.domain ? cur : ''}>${esc(d.name)}</a>`).join(''))
    + '</div></details>';
  // the logo leads to the home page (map of every resort); the resort's name next to it to its weather page
  return `  <header class="sitebar">
    <a class="home" href="${R}${lang === 'fr' ? '' : lang + '/'}" aria-label="${esc(L('Alps Snow : toutes les stations', 'Alps Snow: all resorts'))}" title="${esc(L('Toutes les stations', 'All resorts'))}">
      <svg viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff3ff"/><stop offset="1" stop-color="#7fd4ff"/></linearGradient></defs><rect x="0.5" y="0.5" width="33" height="33" rx="10" fill="#0f1726" stroke="rgba(148,180,255,.25)"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="url(#lg)" opacity=".95"/></svg></a>
    <a class="brand" id="brand" href="${weather}"${wAttr} aria-label="${esc(name)}">
      <span><b id="brand-name">${esc(name)}</b><small>${esc(sub)}</small></span>
    </a>${villages}
    <nav class="modes" aria-label="${esc(L('Rubriques', 'Sections'))}">
      <a href="${weather}"${wAttr}${mode === 'meteo' ? ' aria-current="page"' : ''}>${esc(L('Neige & météo', 'Snow & weather'))}</a>
      <a href="${R}${pagePath(S.domain, 'pistes', lang)}"${mode === 'pistes' ? ' aria-current="page"' : ''}>${esc(L('Pistes', 'Runs'))}</a>
    </nav>
    <nav class="nav" id="nav" aria-label="${esc(L('Dans cette page', 'On this page'))}">${sections}</nav>
    <details class="langs"><summary aria-label="Langue / Language: ${LANG_NAME[lang]}">${lang.toUpperCase()}</summary><div>${LANGS.map(l => `<a href="${here(l)}" hreflang="${l}" lang="${l}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}><b>${l.toUpperCase()}</b> ${LANG_NAME[l]}</a>`).join('')}</div></details>
  </header>`;
}

// visit counts: GoatCounter (no cookies, no personal data; public counter, no key) on every generated page
const stats = html => html.replace('</head>', '  <script data-goatcounter="https://alps-snow.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n</head>');

function writePage(area, S, mode, lang, run = null, sector = '') {
  const p = pagePath(area, mode, lang, run?.id); const R = '../'.repeat(p.split('/').filter(Boolean).length);
  const tx = text(area, S, mode, lang, run, sector);
  const html = T[mode].replace(/\{\{(\w+)\}\}/g, (_, k) => ({
    R, V, LANG: lang, AREA: area, TITLE: esc(tx.title), DESC: esc(tx.desc), HEAD: head(area, S, mode, lang, tx, run?.id),
    PRE: prerender(area, S, mode, lang, tx, run), HEADER: header(area, S, mode, lang, run?.id, R),
    RUNATTR: run ? ` data-run="${esc(run.id)}"` : '',
    DOMATTR: ((d) => ` data-domain="${d.id}" data-village="${d.villages[0].id}" data-villages="${d.villages.map(v => v.id).join(' ')}"`)(ALL_DOMAINS.find(d => d.id === S.domain)),
    APPNAME: esc(S.app || S.name), TOPLABEL: esc(`${S.top.name} ${fmtN(S.top.z, lang)} m`), BASEZ: `${fmtN(S.base.z, lang)} m`, SITENAME: esc(S.name), MAPLABEL: esc(S.D.mapLabel || ''), CREDITS: Pin(lang, S.D.credits) || '',
    MAPATTRIB: ((S.D.country || 'FR') === 'FR' ? Lin(lang, 'Relief, bâtiments, remontées © <a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN</a> · pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>',
      'Terrain, buildings, lifts © <a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN</a> · runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>') : Lin(lang, 'Relief © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, ombrage © <a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> · remontées, bâtiments, pistes © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>', 'Terrain © <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>, shading © <a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> · lifts, buildings, runs © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · image <a href="https://dataspace.copernicus.eu/" target="_blank" rel="noopener">Copernicus Sentinel-2</a>')),
    SRCNATIONAL: (S.D.country || 'FR') === 'FR'
      ? `<li><a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">${esc(Lin(lang, 'Météo-France, données climatologiques', 'Météo-France, climate records'))}</a> via data.gouv.fr (Licence Ouverte 2.0)</li>
          <li><a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN Géoplateforme</a> — RGE ALTI, LiDAR HD, BD TOPO (Licence Ouverte 2.0)</li>`
      : `<li><a href="https://opendata.swiss/" target="_blank" rel="noopener">${esc(Lin(lang, 'MétéoSuisse', 'MeteoSwiss'))}</a> — SwissMetNet (CC BY 4.0)</li>
          <li><a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> — ${esc(Lin(lang, 'stations IMIS, bulletin d’avalanches', 'IMIS stations, avalanche bulletin'))} (CC BY 4.0)</li>
          <li><a href="https://www.swisstopo.admin.ch/" target="_blank" rel="noopener">swisstopo</a> — swissALTI3D, ${esc(Lin(lang, 'ombrage', 'hillshade'))} · <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a></li>`, SRCRUNS: esc(Lin(lang, 'pistes', 'runs')),
  })[k] ?? `{{${k}}}`);
  if (/\{\{\w+\}\}/.test(html)) throw new Error(`unfilled placeholder in ${p}: ${html.match(/\{\{\w+\}\}/)[0]}`);
  fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'index.html'), stats(html));
  pages.push({ p, area, mode, lang, run: run?.id });
}

for (const dom of ALL_DOMAINS) {
  for (const v of dom.villages) { const S = await areaInfo(v.id); for (const lang of LANGS) writePage(v.id, S, 'meteo', lang); }
  const S = await areaInfo(dom.villages[0].id); // the runs pages: the domain, with its first village for coordinates
  for (const lang of LANGS) writePage(dom.id, S, 'pistes', lang);
  // one page per named run; pages of runs that no longer exist are removed
  const j = readJson(`${dom.id}/pistes/data/runs.json`);
  const runs = (j?.runs || []).filter(r => r.name);
  const sectors = Object.fromEntries((j?.resorts || []).map(s => [s.id, s.name]));
  for (const lang of LANGS) {
    const dir = pagePath(dom.id, 'pistes', lang); const keep = new Set(runs.map(r => r.id));
    if (fs.existsSync(dir)) for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'index.html')) && !keep.has(decodeURIComponent(e.name))) fs.rmSync(path.join(dir, e.name), { recursive: true });
    for (const r of runs) writePage(dom.id, S, 'pistes', lang, r, sectors[r.resort] || '');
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
  const title = dom ? L('{0} — neige, météo et pistes de {1}', '{0} — snow, weather and ski runs of {1}', dom.name, vn)
    : L('Alps Snow — neige, météo et pistes des stations des Alpes', 'Alps Snow — snow, weather and ski runs of Alpine resorts');
  const desc = dom ? L('Prévisions neige et météo vérifiées sur place pour chaque village {0}, et les statistiques de chacune de leurs pistes, à partir de données ouvertes.', 'Snow and weather forecasts verified on site for each village of {1}, and statistics for every one of their ski runs, from open data.', dom.of.fr, dom.name)
    : L('Prévisions neige et météo vérifiées sur place et statistiques de chaque piste, station par station, à partir de données ouvertes.', 'Snow and weather forecasts verified on site and statistics for every ski run, resort by resort, from open data.');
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
  <meta name="theme-color" content="#05080f">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
${!dom && lang === 'fr' ? `  <script>(function(){try{var L=${JSON.stringify(LANGS)},s=localStorage.getItem('alps-snow.lang'),n=(navigator.languages||[navigator.language||''])[0].slice(0,2).toLowerCase(),l=L.indexOf(s)>=0?s:L.indexOf(n)>=0?n:'fr';if(l!=='fr')location.replace(l+'/');}catch(e){}})();</script>
` : ''}  <style>body{margin:0;background:#05080f;color:#eaf1fb;font:16px/1.6 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:48px 20px}a{color:#7fd4ff}h1{font-size:28px;margin:0 0 8px}p{color:#b9c6d8}li{margin:8px 0}.lang a{margin-right:10px}</style>
</head>
<body><main>
  <p class="lang">${LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}${dom ? dom.id + '/' : ''}" hreflang="${l}" title="${LANG_NAME[l]}" onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('')}${dom ? ` · <a href="${R}${lang === 'fr' ? '' : lang + '/'}">Alps Snow</a>` : ''}</p>
  <h1>${esc(dom ? dom.name : 'Alps Snow')}</h1>
  <p>${esc(desc)}</p>
  <ul>${items.join('')}</ul>
</main></body>
</html>
`;
  if (p) fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p || '.', 'index.html'), stats(html));
  pages.push({ p, lang, landing: dom ? dom.id + '/' : '' });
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
function home(lang) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const p = lang === 'fr' ? '' : lang + '/'; const R = lang === 'fr' ? '' : '../';
  const title = L('Alps Snow — neige, météo et pistes des stations des Alpes', 'Alps Snow — snow, weather and ski runs of Alpine resorts');
  const desc = L('Prévisions neige et météo vérifiées sur place et statistiques de chaque piste, station par station, à partir de données ouvertes.', 'Snow and weather forecasts verified on site and statistics for every ski run, resort by resort, from open data.');
  // Les Sybelles heads the home list and the drop-down (the owner's choice); the others in AREA_IDS order
  const FIRST = 'les-sybelles';
  const areas = [...ALL_DOMAINS].sort((a, b) => (b.id === FIRST) - (a.id === FIRST)).map(d => {
    const f = areaFacts(d, lang); const runsUrl = `${R}${pagePath(d.id, 'pistes', lang)}`;
    const vill = d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(v.name)}</a>`).join('');
    const card = `<div class="card"><b>${esc(d.name)}</b><small>${esc(Pin(lang, d.region))}</small><p>${esc(f.line)}</p>${f.snow ? `<p class="snow">${esc(f.snow)}</p>` : ''}`
      + `<div class="k">${esc(L('Neige et météo', 'Snow and weather'))}</div><div class="v">${vill}</div><a class="runs" href="${runsUrl}">${esc(L('Les pistes en chiffres', 'The runs in numbers'))} →</a></div>`;
    const lat = d.villages.reduce((t, v) => t + v.lat, 0) / d.villages.length, lon = d.villages.reduce((t, v) => t + v.lon, 0) / d.villages.length;
    return { d, f, runsUrl, card, lat, lon };
  });
  const options = areas.map(({ d, runsUrl }) => `<optgroup label="${esc(d.name)}">${d.villages.map(v => `<option value="${R}${pagePath(v.id, 'meteo', lang)}">${esc(v.name)} — ${esc(L('neige et météo', 'snow and weather'))}</option>`).join('')}<option value="${runsUrl}">${esc(d.name)} — ${esc(L('pistes', 'runs'))}</option></optgroup>`).join('');
  const data = { relief: `${R}assets/img/alps-relief.jpg?v=${V}`, geo: `${R}assets/data/alps-geo.json?v=${V}`,
    attrib: L('Relief : AWS Terrain Tiles (SRTM, EU-DEM…) · frontières et lacs : Natural Earth', 'Terrain: AWS Terrain Tiles (SRTM, EU-DEM…) · borders and lakes: Natural Earth'),
    areas: areas.map(({ d, f, card, lat, lon }) => ({ id: d.id, name: d.name, lat, lon, km: f.km, card })) };
  const langs = LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
  const list = areas.map(({ d, f, runsUrl }) => `<li><b>${esc(d.name)}</b> <small>${esc(Pin(lang, d.region))} · ${esc(f.line)}</small><br>${esc(L('Neige et météo :', 'Snow and weather:'))} ${d.villages.map(v => `<a href="${R}${pagePath(v.id, 'meteo', lang)}">${esc(v.name)}</a>`).join(', ')} · <a href="${runsUrl}">${esc(L('Les pistes en chiffres', 'The runs in numbers'))}</a></li>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${l === 'fr' ? '' : l + '/'}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">
  <meta name="theme-color" content="#05080f">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="${R}manifest.webmanifest">
${lang === 'fr' ? `  <script>(function(){try{var L=${JSON.stringify(LANGS)},s=localStorage.getItem('alps-snow.lang'),n=(navigator.languages||[navigator.language||''])[0].slice(0,2).toLowerCase(),l=L.indexOf(s)>=0?s:L.indexOf(n)>=0?n:'fr';if(l!=='fr')location.replace(l+'/');}catch(e){}})();</script>\n` : ''}  <link rel="stylesheet" href="${R}vendor/maplibre-gl.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" href="${R}${p}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="10" fill="#0f1726" stroke="rgba(148,180,255,.25)"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Alps Snow</b></a>
    <label class="pick"><span class="sr">${esc(L('Choisir une station…', 'Choose a resort…'))}</span><select id="pick" onchange="if(this.value)location.href=this.value"><option value="">${esc(L('Choisir une station…', 'Choose a resort…'))}</option>${options}</select></label>
    <nav class="langs" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main>
    <section class="hero">
      <div id="alps-map" role="region" aria-label="${esc(L('Carte des stations', 'Map of the resorts'))}"></div>
      <div class="intro"><h1>${esc(L('Neige, météo et pistes des Alpes', 'Snow, weather and ski runs of the Alps'))}</h1><p>${esc(desc)}</p><p class="hint">${esc(L('Touchez un point pour ouvrir la station.', 'Tap a dot to open the resort.'))}</p></div>
    </section>
    <section class="list"><h2>${esc(L('Les stations', 'The resorts'))}</h2>${fs.existsSync('assets/data/pass-prices.json') ? `<p class="vfm"><a href="${R}${p}forfaits/">${esc(L('Forfaits : combien coûte un kilomètre de piste ? Le rapport qualité-prix des domaines', 'Ski passes: what does one kilometre of run cost? Value for money of the ski areas'))} →</a></p>` : ''}${fs.existsSync('content/analyses') ? `<p class="vfm"><a href="${R}${p}analyses/">${esc(L('Analyses : ce que disent les données des stations', 'Analyses: what the resort data say'))} →</a></p>` : ''}<ul>${list}</ul></section>
  </main>
  <script type="application/json" id="home-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <script src="${R}vendor/maplibre-gl.js?v=${V}"></script>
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
// A 10 × 7 flag at (x, y), for the value-for-money scatter (Alpine countries; any other: a grey box)
function flagSvg(c, x, y) {
  const v = (a, b, d) => `<rect width="3.34" height="7" fill="${a}"/><rect x="3.33" width="3.34" height="7" fill="${b}"/><rect x="6.66" width="3.34" height="7" fill="${d}"/>`;
  const h = (a, b, d) => `<rect width="10" height="2.34" fill="${a}"/><rect y="2.33" width="10" height="2.34" fill="${b}"/><rect y="4.66" width="10" height="2.34" fill="${d}"/>`;
  const F = { FR: v('#0055a4', '#fff', '#ef4135'), IT: v('#009246', '#fff', '#ce2b37'), DE: h('#000', '#dd0000', '#ffce00'), AT: h('#c8102e', '#fff', '#c8102e'),
    SI: h('#fff', '#0000ff', '#ff0000'), LI: '<rect width="10" height="3.5" fill="#002b7f"/><rect y="3.5" width="10" height="3.5" fill="#ce1126"/>',
    CH: '<rect x="1.5" width="7" height="7" fill="#da291c"/><rect x="4.4" y="1.4" width="1.2" height="4.2" fill="#fff"/><rect x="2.9" y="2.9" width="4.2" height="1.2" fill="#fff"/>' };
  return `<g class="flag" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>${c}</title>${F[c] || '<rect width="10" height="7" fill="#7f8da3"/>'}<rect width="10" height="7" fill="none" stroke="#05080f" stroke-width="0.8"/></g>`;
}
function passFacts() {
  const P = readJson('assets/data/pass-prices.json');
  return (P?.passes || []).map(e => {
    const d = ALL_DOMAINS.find(x => x.id === e.id); if (!d) return null;
    const j = readJson(`${d.id}/pistes/data/runs.json`);
    const inSec = x => !e.sectors || e.sectors.includes(x.resort);
    const all = (j?.runs || []).filter(inSec), runs = all.filter(x => !x.liaison);
    const ok = runs.length && !e.noSize;
    // the whole piste network once (named runs with their side branches, links, OSM pistes off the official map), as
    // independent audits measure it; lenAll / offMap come from the runs pipeline (len alone in older runs.json)
    const km = ok ? (all.reduce((t, x) => t + (x.lenAll ?? x.len), 0) + (j.offMap || []).filter(inSec).reduce((t, x) => t + x.len, 0)) / 1000 : null;
    const vert = ok ? Math.max(...runs.map(x => x.zmax)) - Math.min(...runs.map(x => x.zmin)) : null;
    const secNames = e.sectors ? e.sectors.map(s => (j?.resorts || []).find(r => r.id === s)?.name || s) : null;
    return { ...e, d, km, vert, secNames, perKm: e.price != null && km ? e.price / km : null, per100: e.price != null && vert ? e.price / vert * 100 : null };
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
  const all = passFacts(); const rows = all.filter(x => x.perKm != null).sort((a, b) => a.perKm - b.perKm); const missing = all.filter(x => x.perKm == null);
  const title = L('Forfaits de ski : le rapport qualité-prix des stations', 'Ski passes: value for money of the resorts');
  const desc = L('Le prix du forfait adulte 1 jour de chaque domaine, rapporté aux kilomètres de pistes et au dénivelé mesurés : combien coûte un kilomètre de piste, station par station.',
    'The adult 1-day pass price of each ski area against its measured km of runs and vertical drop: what one kilometre of run costs, resort by resort.');
  const COVER = x => x.covers === 'full' ? L('tout le domaine', 'whole area') : x.covers === 'local' ? L('secteur : {0}', 'sector: {0}', (x.secNames || []).join(', ')) : L('domaine plus grand (côté français seul mesuré)', 'larger area (French side only measured)');
  const NOTE = { dynamic: L('prix variable selon la date', 'price varies by date'), prev: L('tarifs de la saison précédente', 'last season\'s prices'),
    online: L('prix en ligne', 'online price'), nosize: L('pistes pas encore mesurées', 'runs not measured yet'), noprice: L('pas de prix public', 'no public price') };
  const notes = x => (x.notes || []).map(k => NOTE[k]).filter(Boolean);
  const dfmt = s => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(s));
  const runsUrl = x => `${R}${pagePath(x.d.id, 'pistes', lang)}`;
  // scatter: km of runs (log scale) against price
  const W = 760, H = 440, m = { l: 52, r: 16, t: 16, b: 44 };
  const kmMax = Math.max(400, ...rows.map(x => x.km)), kmMin = 15;
  const pMax = Math.ceil(Math.max(...rows.map(x => x.price), 60) / 10) * 10 + 5, pMin = Math.max(0, Math.floor(Math.min(...rows.map(x => x.price)) / 10) * 10 - 5);
  const X = v => m.l + (Math.log(v / kmMin) / Math.log(kmMax / kmMin)) * (W - m.l - m.r), Y = v => H - m.b - (v - pMin) / (pMax - pMin) * (H - m.t - m.b);
  const xt = [20, 30, 50, 100, 200, 300, 400].filter(v => v >= kmMin && v <= kmMax), yt = []; for (let v = Math.ceil(pMin / 10) * 10; v <= pMax; v += 10) yt.push(v);
  // labels, placed greedily so that none covers a dot or another label (right of the dot, else left, else none): Les
  // Sybelles first, so it is always labelled, in the same style as the others (the owner's rule for every chart and
  // map); then the five best and five worst value, the five largest, then any other that still fits
  const HOME = 'les-sybelles';
  const order = [...rows.filter(x => x.id === HOME), ...rows.slice(0, 5), ...rows.slice(-5), ...[...rows].sort((a, b) => b.km - a.km).slice(0, 5), ...rows];
  // country flags: once the ranking holds more than one country, a small flag at each dot's top right (owner: subtle)
  const cc = x => x.d.country || 'FR'; const countries = [...new Set(rows.map(cc))]; const flags = countries.length > 1;
  const boxes = rows.flatMap(x => [[X(x.km) - 7, Y(x.price) - 7, X(x.km) + 7, Y(x.price) + 7], ...(flags ? [[X(x.km) + 4, Y(x.price) - 12, X(x.km) + 14, Y(x.price) - 5]] : [])]); const lab = new Map();
  const clash = b => b[0] < m.l || b[2] > W - m.r || boxes.some(o => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]));
  for (const x of order) {
    if (lab.has(x.id)) continue;
    const cx = X(x.km), cy = Y(x.price), w = x.d.name.length * 6.6 + 4;
    for (const side of [1, -1]) {
      const b = side > 0 ? [cx + 8, cy - 8, cx + 9 + w, cy + 7] : [cx - 9 - w, cy - 8, cx - 8, cy + 7];
      if (!clash(b) || (x.id === HOME && side < 0)) { lab.set(x.id, side); boxes.push(b); break; }
    }
  }
  const svg = `<svg class="scatter" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Prix du forfait selon les km de pistes', 'Pass price against km of runs'))}">
${yt.map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="${m.l - 8}" y="${Y(v) + 4}" class="t" text-anchor="end">${v} €</text>`).join('')}
${xt.map(v => `<line y1="${m.t}" y2="${H - m.b}" x1="${X(v)}" x2="${X(v)}" class="g"/><text x="${X(v)}" y="${H - m.b + 18}" class="t" text-anchor="middle">${n(v)}</text>`).join('')}
${(() => { // 1 €/km reference: price = km, a curve on the log-km axis; above it a km of run costs more than 1 €
    const a = Math.max(kmMin, pMin), b = Math.min(kmMax, pMax); if (b <= a) return '';
    const pts = Array.from({ length: 41 }, (_, i) => a * (b / a) ** (i / 40)).map(v => `${X(v).toFixed(1)},${Y(v).toFixed(1)}`);
    return `<path d="M${pts.join('L')}" class="ref"/><text x="${(X(b) + 6).toFixed(1)}" y="${(Y(b) + 4).toFixed(1)}" class="t ref-l">1 €/km</text>`;
  })()}
<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" class="a" text-anchor="middle">${esc(L('km de pistes (échelle log)', 'km of runs (log scale)'))}</text>
${rows.map(x => `<a href="${runsUrl(x)}"><circle cx="${X(x.km).toFixed(1)}" cy="${Y(x.price).toFixed(1)}" r="6" class="${x.covers === 'full' ? 'f' : 'o'}" data-id="${x.id}"><title>${esc(`${x.d.name} — ${n(Math.round(x.price))} € · ${n(x.km)} km · ${n(x.perKm, 2)} €/km`)}</title></circle>${flags ? flagSvg(cc(x), X(x.km) + 4, Y(x.price) - 12) : ''}</a>`).join('\n')}
${rows.filter(x => lab.has(x.id)).map(x => `<a href="${runsUrl(x)}"><text x="${(X(x.km) + lab.get(x.id) * 9).toFixed(1)}" y="${(Y(x.price) + 4).toFixed(1)}" class="l"${lab.get(x.id) < 0 ? ' text-anchor="end"' : ''}>${esc(x.d.name)}</text></a>`).join('\n')}
</svg>`;
  const flagKey = flags ? ` <span class="flagkey">${countries.map(c => `<svg viewBox="0 0 10 7" aria-hidden="true">${flagSvg(c, 0, 0)}</svg> ${c}`).join(' · ')}</span>` : '';
  const td = (v, s) => `<td class="n" data-v="${v ?? ''}">${s}</td>`;
  const table = `<table class="rank"><thead><tr><th class="n" data-k="0" data-num>#</th><th data-k="1">${esc(L('Domaine', 'Ski area'))}</th><th class="n" data-k="2" data-num>${esc(L('Forfait 1 jour', '1-day pass'))}</th><th class="n" data-k="3" data-num>${esc(L('km de pistes', 'km of runs'))}</th><th class="n" data-k="4" data-num aria-sort="ascending">€/km</th><th class="n" data-k="5" data-num>${esc(L('Dénivelé', 'Vertical'))}</th><th class="n" data-k="6" data-num>${esc(L('€ / 100 m', '€ / 100 m'))}</th></tr></thead><tbody>
${rows.map((x, i) => `<tr data-id="${x.id}">${td(i + 1, i + 1)}<td data-v="${esc(x.d.name)}"><a href="${runsUrl(x)}">${esc(x.d.name)}</a><small>${esc(x.pass)} · ${esc(COVER(x))}${notes(x).map(t => ` · ${esc(t)}`).join('')} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L('tarifs', 'prices'))}</a> ${esc(x.season)}, ${esc(L('vu le {0}', 'checked {0}', dfmt(x.checked)))}</small></td>${td(x.price, `${n(Math.round(x.price))} €`)}${td(x.km.toFixed(1), n(x.km))}${td(x.perKm.toFixed(3), n(x.perKm, 2))}${td(x.vert, `${n(x.vert)} m`)}${td(x.per100.toFixed(3), n(x.per100, 2))}</tr>`).join('\n')}
</tbody></table>`;
  const miss = missing.length ? `<h2>${esc(L('Sans comparaison', 'Not compared'))}</h2><ul class="miss">${missing.map(x => `<li><a href="${runsUrl(x)}">${esc(x.d.name)}</a> — ${esc([...(x.price != null ? [`${n(Math.round(x.price))} € (${x.pass})`] : []), ...notes(x)].join(' · ') || NOTE.noprice)}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L('tarifs', 'prices'))}</a>` : ''}</li>`).join('')}</ul>` : '';
  // headline findings, computed so they follow the data: best and worst €/km, the price of size (least-squares fit of
  // price on log2 km, passes matching the measured area only) and the areas furthest below / above that line
  const fit = rows.filter(x => x.covers !== 'wider'); let find = '';
  if (fit.length >= 5) {
    const xs = fit.map(x => Math.log2(x.km)), mx = xs.reduce((a, b) => a + b) / xs.length, my = fit.reduce((a, x) => a + x.price, 0) / fit.length;
    const b = fit.reduce((a, x, i) => a + (xs[i] - mx) * (x.price - my), 0) / xs.reduce((a, v) => a + (v - mx) ** 2, 0), a0 = my - b * mx;
    const res = fit.map((x, i) => ({ x, r: x.price - (a0 + b * xs[i]) })).sort((p, q) => p.r - q.r);
    const lo = res[0], hi = res[res.length - 1]; const best = rows[0], worst = rows[rows.length - 1];
    const e = v => `${n(Math.round(v))} €`; // prices to the nearest euro
    find = `<ul class="find">
<li>${esc(L('Le moins cher au kilomètre : {0}, {1} pour {2} km de pistes, soit {3} €/km.', 'Cheapest per kilometre: {0}, {1} for {2} km of runs, i.e. {3} €/km.', best.d.name, e(best.price), n(best.km), n(best.perKm, 2)))}</li>
<li>${esc(L('Le plus cher au kilomètre : {0}, {1} pour {2} km, soit {3} €/km.', 'Most expensive per kilometre: {0}, {1} for {2} km, i.e. {3} €/km.', worst.d.name, e(worst.price), n(worst.km), n(worst.perKm, 2)))}</li>
<li>${esc(L('Le prix de la taille : chaque fois que le domaine double, le forfait coûte en moyenne {0} € de plus. Les grands domaines sont donc bien moins chers au kilomètre.', 'The price of size: each time the area doubles, the pass costs on average {0} € more. Large areas are therefore much cheaper per kilometre.', n(b, 1)))}</li>
<li>${esc(L('Par rapport à sa taille, {0} est le moins cher ({1} sous la tendance) et {2} le plus cher ({3} au-dessus).', 'For its size, {0} is the cheapest ({1} below the trend) and {2} the most expensive ({3} above).', lo.x.d.name, e(-lo.r), hi.x.d.name, e(hi.r)))}</li>
</ul>`;
  }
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
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">
  <meta name="theme-color" content="#05080f">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/passes.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" href="${R}${lang === 'fr' ? '' : lang + '/'}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="10" fill="#0f1726" stroke="rgba(148,180,255,.25)"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Alps Snow</b></a>
    <span class="pick"></span>
    <nav class="langs" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="passes">
    <h1>${esc(title)}</h1>
    <p class="lede">${esc(desc)}</p>
    ${find}
    <figure>${svg}<figcaption>${esc(L('Chaque point est un domaine ; plus il est bas et à droite, plus on a de pistes pour son argent. Point creux : le forfait ne couvre pas exactement le domaine mesuré.', 'Each dot is a ski area; the lower and further right, the more runs for the money. Hollow dot: the pass does not cover exactly the measured area.'))} ${esc(L('Ligne pointillée : 1 € par kilomètre de piste.', 'Dashed line: 1 € per kilometre of run.'))}${flagKey}</figcaption></figure>
    <h2>${esc(L('Classement', 'Ranking'))}</h2>
    <p class="hint">${esc(L('Prix arrondis à l’euro près.', 'Prices rounded to the nearest euro.'))} ${esc(L('Cliquez sur un en-tête pour trier.', 'Click a heading to sort.'))}</p>
    <div class="wrap">${table}</div>
    ${miss}
    <h2>${esc(L('Méthode', 'Method'))}</h2>
    <p>${esc(L('Prix : forfait adulte 1 jour plein tarif, haute saison, lu sur le site de chaque station ou de son exploitant (lien « tarifs »), à la date indiquée. Les prix en ligne varient parfois selon la date et la réservation à l’avance. Taille : longueur des pistes cartographiées dans OpenStreetMap (chaque tronçon compté une fois le long de l’axe de la piste, liaisons comprises) et dénivelé entre le haut de la piste la plus haute et le bas de la plus basse, mesurés sur le relief LiDAR de l’IGN, pour les secteurs couverts par le forfait. Pour les domaines transfrontaliers seul le côté français est mesuré.',
      'Price: full-price adult 1-day pass, high season, read on each resort’s or lift operator’s own website (“prices” link) on the date shown. Online prices sometimes vary with the date and advance booking. Size: length of the runs mapped in OpenStreetMap (every section counted once along the centre line of the run, links included) and vertical drop from the top of the highest run to the bottom of the lowest, measured on the IGN LiDAR terrain, for the sectors the pass covers. For cross-border areas only the French side is measured.'))}</p>
    ${posts.length ? `<h2>${esc(L('À lire aussi', 'Further reading'))}</h2>
    <ul class="reads">${posts.map(x => `<li><a href="${R}${lang === 'fr' ? '' : lang + '/'}analyses/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul>` : ''}
    <p><a href="${R}${lang === 'fr' ? '' : lang + '/'}">← Alps Snow</a></p>
  </main>
  <script type="module" src="${R}assets/js/passes.js?v=${V}"></script>
</body>
</html>
`;
  fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p, 'index.html'), stats(html));
  pages.push({ p, lang, landing: 'forfaits/' });
}
if (fs.existsSync('assets/data/pass-prices.json')) for (const lang of LANGS) passes(lang);
// the blog /analyses/ (scripts/analyses.mjs, posts in content/analyses/)
await import('./analyses.mjs').then(m => m.buildAnalyses({ passFacts, readJson, esc, fmtN, stats, V, BASE, pages, pagePath }));

fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(x => `  <url><loc>${BASE}${x.p}</loc><lastmod>${today}</lastmod>${LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${BASE}${x.area ? pagePath(x.area, x.mode, l, x.run) : `${l === 'fr' ? '' : l + '/'}${x.landing}`}"/>`).join('')}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
const man = JSON.parse(fs.readFileSync('templates/manifest.webmanifest', 'utf8'));
Object.assign(man, { name: 'Alps Snow', short_name: 'Alps Snow', description: 'Neige, météo et pistes des Alpes', start_url: `./${ALL_DOMAINS[0].villages[0].id}/`, scope: './', id: './' });
fs.writeFileSync('manifest.webmanifest', JSON.stringify(man, null, 2) + '\n');
console.log(`${pages.length} pages, version ${V}`);
