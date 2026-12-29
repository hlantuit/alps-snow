// "Compare up to three resorts" (/comparer/, every language, owner's brief 28 Dec 2026): one page, its figures baked with every publication
// from the same source as the ranking and the finder (snowRows, finderRows); assets/js/compare.js shows the chosen ones side by side. The
// choice is in the address (?r=la-clusaz,zermatt), so a comparison can be sent. No score and no winner.
import fs from 'node:fs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';
import { finderRows } from './ski-finder.mjs';
import { versusNormal } from './baked-now.mjs';
export const CMP_PATH = 'comparer/';
const read = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };

export function buildCompare({ esc, V, BASE, OGIMG, pages, stats, snow, pagePath }) {
  const F = Object.fromEntries(finderRows(snow).map(r => [r.d.id, r]));
  const areas = snow.rows.map(r => {
    const f = F[r.d.id], runs = (read(`${r.d.id}/pistes/data/runs.json`)?.runs || []).filter(x => !x.liaison), v = versusNormal({ ...r.d.villages[0], domain: r.d.id });
    return { r, f, o: { cm: r.cm.map(Math.round), h: r.h.map(x => Math.round(x / 10) * 10), fresh: r.fresh === null ? null : Math.round(r.fresh), days: (f?.days || []).map(x => (f.tops[x[0]] ? [...x, f.tops[x[0]]] : x)), ...(f?.week ? { week: f.week } : {}), ...(r.measured ? {} : { model: 1 }), ...(f?.closed ? { shut: 1 } : {}),
      runs: runs.length, km: Math.round(runs.reduce((t, x) => t + x.len, 0) / 1000), alt: [Math.min(...runs.map(x => x.zmin)), Math.max(...runs.map(x => x.zmax))], ...(v ? { nrm: [Math.round(v.q * 10) * 10, new Date(v.last).toISOString().slice(0, 10)] } : {}),
      ...(f?.price ? { price: f.price.cur ? [f.price.own, f.price.cur, Math.round(f.price.eur)] : [f.price.eur, 'EUR'] } : {}) } };
  });
  for (const lang of LANGS) {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), pre = l => (l === 'fr' ? '' : l + '/'), p = pre(lang) + CMP_PATH, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c), day = s => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'UTC', weekday: 'long' }).format(new Date(s + 'T12:00Z'));
    const when = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(snow.time));
    const title = L('Comparer les stations de ski : neige, météo, pistes et forfait', 'Compare ski resorts: snow, weather, runs and pass price');
    const desc = L('Jusqu’à trois stations des Alpes côte à côte : neige au sol, neige attendue, météo de demain et du week-end, kilomètres de pistes et prix du forfait.', 'Up to three Alpine resorts side by side: snow on the ground, snow to come, weather tomorrow and at the weekend, kilometres of runs and pass price.');
    const by = {}; for (const { r } of areas) (by[r.d.country || 'FR'] ??= []).push(r.d);
    const list = Object.entries(by).map(([c, ds]) => [land(c), ds.sort((a, b) => a.name.localeCompare(b.name, lang))]).sort((a, b) => a[0].localeCompare(b[0], lang));
    const opts = list.map(([c, ds]) => `<optgroup label="${esc(c)}">${ds.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</optgroup>`).join('');
    const data = { loc: LOCALE[lang], time: snow.time, areas: Object.fromEntries(areas.map(({ r, o }) => [r.d.id, { name: r.d.name, land: land(r.d.country || 'FR'), url: R + pagePath(r.d.villages[0].id, 'meteo', lang), ...o }])), t: {
      ground: L('Neige au sol (estimation)', 'Snow on the ground (estimate)'), low: L('en bas', 'bottom'), mid: L('à mi-pistes', 'half-way up'), top: L('en haut', 'top'), model: L('modèle seul, sans station proche', 'model only, no station nearby'),
      normal: L('Neige tombée depuis le 1ᵉʳ novembre (calcul)', 'Snow fallen since 1 November (calculated)'), pct: L('≈ {0} % de la normale', '≈ {0} % of normal'), upto: L('en haut, jusqu’au {0}', 'at the top, up to {0}'),
      fresh: L('Neige fraîche prévue d’ici {0} soir', 'Fresh snow forecast by {0} evening', snow.days.length ? day(snow.days.at(-1)) : ''), week: L('Neige fraîche prévue d’ici {0} soir', 'Fresh snow forecast by {0} evening', '{0}'), less: L('moins sûr', 'less certain'), atmid: L('à mi-pistes', 'half-way up'),
      today: L('Aujourd’hui (prévision)', 'Today (forecast)'), tomorrow: L('Demain (prévision)', 'Tomorrow (forecast)'), on: L('{0} (prévision)', '{0} (forecast)'), gust: L('rafales {0} km/h en haut', 'gusts {0} km/h at the top'),
      sun: L('Du soleil', 'Sunny'), part: L('Des éclaircies', 'Sunny spells'), cloud: L('Nuageux', 'Cloudy'), snow: L('Il neige', 'Snowfall'), mixed: L('Neige et pluie mêlées', 'Snow and rain mixed'), rain: L('Pluie', 'Rain'),
      runs: L('Pistes', 'Runs'), nruns: L('{0} pistes, de {1} à {2} m', '{0} runs, {1} to {2} m'), pass: L('Forfait adulte, une journée, haute saison', 'Adult day pass, high season'),
      shut: L('fermé d’après le dernier relevé', 'closed at the last check'), none: L('inconnu', 'not known'), notyet: L('pas encore calculé', 'not computed yet'), copied: L('Lien copié', 'Link copied') } };
    const langs = LANGS.map(l => `<a href="${R}${pre(l)}${CMP_PATH}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pre(l)}${CMP_PATH}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}${CMP_PATH}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/compare.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="cmp">
    <h1>${esc(L('Comparer jusqu’à trois stations', 'Compare up to three resorts'))}</h1>
    <noscript><p>${esc(L('Cette page a besoin de JavaScript.', 'This page needs JavaScript.'))}</p></noscript>
    <div class="picks" translate="no">${[1, 2, 3].map(i => `<select aria-label="${esc(L('Station {0}', 'Resort {0}', i))}"><option value="">${esc(L('Station {0}', 'Resort {0}', i))}</option>${opts}</select>`).join('')}</div>
    <table id="cmp" hidden></table>
    <p id="cmp-send" hidden><button type="button">${esc(L('Copier le lien de cette comparaison', 'Copy the link to this comparison'))}</button></p>
    <p class="hint">${esc(L('Chiffres du {0} (heure de Paris). La neige au sol est celle d’un terrain plat, sans neige de culture ; en bas, à mi-pistes et en haut de chaque domaine.', 'Figures from {0} (Paris time). Snow on the ground is that of flat ground, without snowmaking; at the bottom, half-way up and at the top of each ski area.', when))} <a href="${R}${pre(lang)}precision/">${esc(L('Précision de ces chiffres', 'Accuracy of these figures'))}</a> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>
  </main>
  <script type="application/json" id="cmp-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <script type="module" src="${R}assets/js/compare.js?v=${V}"></script>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: CMP_PATH });
  }
  console.log('compare:', areas.length, 'areas,', areas.filter(a => a.o.nrm).length, 'with a normal');
}
