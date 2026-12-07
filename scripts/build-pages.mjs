// Writes every page of the site from templates/meteo.html and templates/pistes.html, one static HTML file per
// area × mode × language, so that each has its own URL, title, description, canonical and hreflang links, Open Graph
// tags, JSON-LD and a short pre-rendered text (snow report, run list) that search engines and no-JS readers see
// before the app replaces it. Also writes the landing pages, sitemap.xml, robots.txt and manifest.webmanifest.
//   /<area>/            weather, French        /<lang>/<area>/          weather, other languages
//   /<area>/pistes/     runs, French           /<lang>/<area>/pistes/   runs, other languages
// Run from the repo root after any change to templates/ or assets/, and by the data workflows after new data.
// Usage: node scripts/build-pages.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';

export const BASE = 'https://hlantuit.github.io/alps-snow/';
const LANGS = ['fr', 'en']; // DE / IT / NL join here once translated (phase 4)
const AREAS = ['la-clusaz'];
// Version stamp for cache busting: a hash of the code and templates (line endings and path separators normalised, so a
// Windows checkout and the Actions runner agree), so pages only change when code or data change
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const V = (() => { const h = crypto.createHash('sha1'); for (const f of ['assets', 'templates', 'vendor'].flatMap(walk).map(f => f.split(path.sep).join('/')).sort()) h.update(f).update(fs.readFileSync(f).toString('latin1').replace(/\r\n/g, '\n')); return h.digest('hex').slice(0, 10); })();
const today = new Date().toISOString().slice(0, 10);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const readJson = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const fmtN = (v, lang, d = 0) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(v).replace(/ /g, ' ');
const pagePath = (area, mode, lang) => `${lang === 'fr' ? '' : lang + '/'}${area}/${mode === 'pistes' ? 'pistes/' : ''}`;
const T = { meteo: fs.readFileSync('templates/meteo.html', 'utf8'), pistes: fs.readFileSync('templates/pistes.html', 'utf8') };
const COLOUR = { fr: { green: 'verte', blue: 'bleue', red: 'rouge', black: 'noire', off: 'itinéraire' }, en: { green: 'green', blue: 'blue', red: 'red', black: 'black', off: 'route' } };
const pages = [];

async function areaInfo(area) {
  process.env.SITE_ID = area;
  const { SITE } = await import(`../assets/js/config.js?area=${area}`);
  return SITE;
}

function text(area, S, mode, lang) {
  const fr = lang === 'fr'; const region = S.region[lang] || S.region.fr;
  if (mode === 'meteo') return {
    title: fr ? `${S.name} — neige et météo : prévisions vérifiées, hauteur de neige, webcams` : `${S.name} snow and weather: verified forecasts, snow depth, webcams`,
    desc: fr ? `Prévisions neige et météo pour ${S.name} (${region}) : dix modèles corrigés et vérifiés sur place, neige fraîche par altitude, limite pluie-neige, hauteur de neige, risque d’avalanche, webcams et archives depuis 1950.`
      : `Snow and weather forecast for ${S.name} (${region}): ten models bias-corrected and verified on site, fresh snow by elevation, rain–snow line, snow depth, avalanche danger, webcams and records since 1950.`,
    h1: fr ? `${S.name} : neige et météo` : `${S.name}: snow and weather`,
  };
  return {
    title: fr ? `Pistes de ${S.name} en chiffres : longueur, pente, dénivelé, soleil` : `${S.name} ski runs in numbers: length, slope, drop, sun`,
    desc: fr ? `Chaque piste de ${S.name} mesurée sur le relief LiDAR de l’IGN : longueur, dénivelé, pente la plus raide, ensoleillement, neige, classements et itinéraires.`
      : `Every ski run of ${S.name} measured on the IGN LiDAR terrain: length, drop, steepest pitch, sunshine, snow, rankings and routes.`,
    h1: fr ? `Les pistes de ${S.name} en chiffres` : `${S.name} ski runs in numbers`,
  };
}

function prerender(area, S, mode, lang, tx) {
  const fr = lang === 'fr'; const out = [`<h1>${esc(tx.h1)}</h1>`, `<p>${esc(tx.desc)}</p>`];
  if (mode === 'meteo') {
    const b = readJson(`${area}/data/bulletin.json`);
    if (b && b[lang]) out.push(`<p>${esc(b[lang])}</p>`);
    const r = readJson(`${area}/data/resort.json`);
    if (r && r.stations?.length) {
      out.push(`<h2>${fr ? 'Hauteur de neige' : 'Snow depth'}${r.updated ? ` (${esc(r.updated.slice(0, 10))})` : ''}</h2><ul>`
        + r.stations.map(s => `<li>${esc(s.name)} (${fmtN(s.z, lang)} m)${fr ? ' : ' : ': '}${s.total} cm${s.lastSnowfall ? (fr ? `, dernière chute ${s.lastSnowfall} cm` : `, last snowfall ${s.lastSnowfall} cm`) : ''}</li>`).join('') + '</ul>');
      const lvl = r.stations.find(s => s.avalancheLevel)?.avalancheLevel;
      if (lvl) out.push(`<p>${fr ? `Risque d’avalanche : ${lvl}/5 (${esc(S.ava.fr)}).` : `Avalanche danger: ${lvl}/5 (${esc(S.ava.en)}).`}</p>`);
    }
  } else {
    const j = readJson(`${area}/pistes/data/runs.json`);
    if (j) {
      const runs = j.runs.filter(x => !x.liaison); const km = runs.reduce((t, x) => t + x.len, 0) / 1000;
      out.push(`<p>${fr ? `${runs.length} pistes, ${fmtN(km, lang, 1)} km, de ${fmtN(Math.min(...runs.map(x => x.zmin)), lang)} à ${fmtN(Math.max(...runs.map(x => x.zmax)), lang)} m.`
        : `${runs.length} runs, ${fmtN(km, lang, 1)} km, from ${fmtN(Math.min(...runs.map(x => x.zmin)), lang)} to ${fmtN(Math.max(...runs.map(x => x.zmax)), lang)} m.`}</p>`);
      for (const s of j.resorts) {
        const rs = runs.filter(x => x.resort === s.id).sort((a, b) => b.len - a.len);
        if (!rs.length) continue;
        out.push(`<h2>${esc(s.name)}</h2><ul>` + rs.map(x => `<li>${esc(x.name)} — ${COLOUR[lang][x.colour] || x.colour}, ${fmtN(x.len, lang)} m, ${fmtN(x.drop, lang)} m ${fr ? 'de dénivelé' : 'drop'}</li>`).join('') + '</ul>');
      }
    }
  }
  const tag = mode === 'meteo' ? 'section id="prerender" class="wrap"' : 'div class="wrap"';
  return `  <${tag}>\n    ${out.join('\n    ')}\n  </${tag.split(' ')[0]}>`;
}

function head(area, S, mode, lang, tx) {
  const url = BASE + pagePath(area, mode, lang);
  const alt = LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pagePath(area, mode, l)}">`).join('\n');
  const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: tx.title, description: tx.desc, url, inLanguage: lang,
    about: { '@type': 'SkiResort', name: S.name, address: { '@type': 'PostalAddress', addressRegion: S.region.fr, addressCountry: 'FR' },
      geo: { '@type': 'GeoCoordinates', latitude: S.lat, longitude: S.lon, elevation: S.base.z } } };
  return [
    `  <link rel="canonical" href="${url}">`, alt, `  <link rel="alternate" hreflang="x-default" href="${BASE}${pagePath(area, mode, 'fr')}">`,
    `  <meta property="og:type" content="website">`, `  <meta property="og:title" content="${esc(tx.title)}">`, `  <meta property="og:description" content="${esc(tx.desc)}">`,
    `  <meta property="og:url" content="${url}">`, `  <meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">`,
    `  <script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  ].join('\n');
}

for (const area of AREAS) {
  const S = await areaInfo(area);
  for (const mode of ['meteo', 'pistes']) for (const lang of LANGS) {
    const p = pagePath(area, mode, lang); const R = '../'.repeat(p.split('/').filter(Boolean).length);
    const tx = text(area, S, mode, lang);
    const other = pagePath(area, mode === 'meteo' ? 'pistes' : 'meteo', lang);
    const html = T[mode].replace(/\{\{(\w+)\}\}/g, (_, k) => ({
      R, V, LANG: lang, AREA: area, TITLE: esc(tx.title), DESC: esc(tx.desc), HEAD: head(area, S, mode, lang, tx),
      PRE: prerender(area, S, mode, lang, tx), OTHER: R + other, HOME: R + pagePath(area, 'meteo', lang),
    })[k] ?? `{{${k}}}`);
    if (/\{\{\w+\}\}/.test(html)) throw new Error(`unfilled placeholder in ${p}: ${html.match(/\{\{\w+\}\}/)[0]}`);
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'index.html'), html);
    pages.push({ p, area, mode, lang });
  }
}

// Landing pages: the list of areas (one for now), in each language
for (const lang of LANGS) {
  const fr = lang === 'fr'; const p = lang === 'fr' ? '' : `${lang}/`; const R = '../'.repeat(p.split('/').filter(Boolean).length);
  const items = [];
  for (const area of AREAS) {
    const S = await areaInfo(area);
    items.push(`<li><b>${esc(S.name)}</b> (${esc(S.region[lang] || S.region.fr)}) — <a href="${R}${pagePath(area, 'meteo', lang)}">${fr ? 'neige et météo' : 'snow and weather'}</a> · <a href="${R}${pagePath(area, 'pistes', lang)}">${fr ? 'les pistes en chiffres' : 'ski runs in numbers'}</a></li>`);
  }
  const title = fr ? 'Alps Snow — neige, météo et pistes des stations des Alpes' : 'Alps Snow — snow, weather and ski runs of Alpine resorts';
  const desc = fr ? 'Prévisions neige et météo vérifiées sur place et statistiques de chaque piste, station par station, à partir de données ouvertes.' : 'Snow and weather forecasts verified on site and statistics for every ski run, resort by resort, from open data.';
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
  <meta name="theme-color" content="#05080f">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <style>body{margin:0;background:#05080f;color:#eaf1fb;font:16px/1.6 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:48px 20px}a{color:#7fd4ff}h1{font-size:28px;margin:0 0 8px}p{color:#b9c6d8}li{margin:8px 0}.lang a{margin-right:10px}</style>
</head>
<body><main>
  <p class="lang">${LANGS.map(l => `<a href="${R}${l === 'fr' ? '' : l + '/'}" hreflang="${l}">${l.toUpperCase()}</a>`).join('')}</p>
  <h1>Alps Snow</h1>
  <p>${esc(desc)}</p>
  <ul>${items.join('')}</ul>
</main></body>
</html>
`;
  if (p) fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p || '.', 'index.html'), html);
  pages.push({ p, lang });
}

fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(x => `  <url><loc>${BASE}${x.p}</loc><lastmod>${today}</lastmod>${x.area ? LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${BASE}${pagePath(x.area, x.mode, l)}"/>`).join('') : ''}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
const man = JSON.parse(fs.readFileSync('templates/manifest.webmanifest', 'utf8'));
Object.assign(man, { name: 'Alps Snow', short_name: 'Alps Snow', description: 'Neige, météo et pistes des Alpes', start_url: `./${AREAS[0]}/`, scope: './', id: './' });
fs.writeFileSync('manifest.webmanifest', JSON.stringify(man, null, 2) + '\n');
console.log(`${pages.length} pages, version ${V}`);
