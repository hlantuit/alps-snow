// "How far off are the snow figures?" (/precision/, /en/precision/, …), rebuilt with the site (about every hour): the
// snow on the ground of every village tested against each nearby station, with that station left out of the model's
// correction (scripts/accuracy.mjs). Today's tests, the same by country, the largest misses, and the typical error of
// every day since 20 December 2026 (snowmap/accuracy.json, one line a day, written by snow-map.yml). Only how it was
// measured and how far off it is: no claim, no comparison with other sites (owner, 17 Dec 2026). Les Sybelles always shown.
import fs from 'node:fs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';
import { accuracyNow, MIN_CM } from './accuracy.mjs';
import { RANK_PATH } from './snow-ranking.mjs';
export const ACC_PATH = 'precision/';
const HOME = 'les-sybelles', MIN_TESTS = Number(process.env.ACC_MIN_TESTS || 30); // ACC_MIN_TESTS: lower it for a local test

export async function buildAccuracy({ esc, V, BASE, OGIMG, pages, stats, domains }) {
  const a = await accuracyNow(domains), s = a.all, ok = s.n >= MIN_TESTS;
  const hist = (() => { try { return JSON.parse(fs.readFileSync('snowmap/accuracy.json', 'utf8')).days || []; } catch { return []; } })();
  const home = a.tests.filter(t => t.domain === HOME);
  const misses = [...a.tests].sort((x, y) => Math.abs(y.est - y.hs) - Math.abs(x.est - x.hs)).slice(0, 10);
  for (const lang of LANGS) {
    const L = (fr, en, ...x) => Lin(lang, fr, en, ...x), pre = l => (l === 'fr' ? '' : l + '/'), p = pre(lang) + ACC_PATH, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const n = (v, d = 0) => v == null ? '–' : new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d }).format(v).replace(/ /g, ' ');
    const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c);
    const fmt = (o, t) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t));
    const title = L('Quelle est la précision de nos hauteurs de neige ? Le test du jour', 'How accurate are our snow depths? Today’s test');
    const desc = L('Chaque jour, la neige au sol calculée pour chaque station est comparée aux mesures des stations météo voisines, chacune retirée du modèle à son tour : écart typique, écart par pays et plus grands écarts.', 'Every day, the snow on the ground computed for each resort is compared with the measurements of nearby weather stations, each one taken out of the model in turn: typical error, error by country and largest misses.');
    const row = (name, x, keep) => `<tr${keep ? ' class="keep"' : ''}><th scope="row">${esc(name)}</th><td class="n">${n(x.n)}</td><td class="n">${n(x.medAbs)} cm</td><td class="n">${x.nRatio ? n(x.median, 2) : '–'}</td><td class="n">${x.nRatio >= 5 ? `${n(x.p10, 2)} – ${n(x.p90, 2)}` : '–'}</td></tr>`;
    const homeRow = home.length ? (() => { const x = { n: home.length, medAbs: null, nRatio: 0 }; const e = home.map(t => Math.abs(t.est - t.hs)).sort((u, v) => u - v), r = home.filter(t => t.hs >= MIN_CM).map(t => t.est / t.hs).sort((u, v) => u - v);
      x.medAbs = e[(e.length - 1) >> 1] / 2 + e[e.length >> 1] / 2; x.nRatio = r.length; if (r.length) { x.median = r[(r.length - 1) >> 1] / 2 + r[r.length >> 1] / 2; x.p10 = r[0]; x.p90 = r.at(-1); }
      return row('Les Sybelles', x, true); })() : '';
    // the typical error of each day (from the second day on)
    let chart = '';
    if (hist.length >= 2) {
      const W = 900, H = 220, P = { l: 44, r: 12, t: 12, b: 28 }, ys = hist.map(d => d.medAbs), top = Math.max(10, Math.ceil(Math.max(...ys) / 5) * 5);
      const X = i => P.l + (W - P.l - P.r) * (hist.length === 1 ? 0.5 : i / (hist.length - 1)), Y = v => P.t + (H - P.t - P.b) * (1 - v / top);
      const grid = [0, top / 2, top].map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(170,190,208,.18)"/><text x="${P.l - 8}" y="${Y(v) + 4}" text-anchor="end" fill="#8a97ab" font-size="13">${n(v)} cm</text>`).join('');
      const ticks = [0, hist.length - 1].map(i => `<text x="${X(i)}" y="${H - 8}" text-anchor="${i ? 'end' : 'start'}" fill="#8a97ab" font-size="13">${esc(fmt({ day: 'numeric', month: 'short' }, hist[i].date + 'T12:00Z'))}</text>`).join('');
      chart = `<h2>${esc(L('Jour après jour', 'Day after day'))}</h2>
    <figure><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Écart typique de chaque jour', 'Typical error of each day'))}">${grid}<polyline fill="none" stroke="#bfe6ff" stroke-width="2.5" points="${hist.map((d, i) => `${X(i).toFixed(1)},${Y(d.medAbs).toFixed(1)}`).join(' ')}"/>${hist.map((d, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(d.medAbs).toFixed(1)}" r="3" fill="#bfe6ff"><title>${esc(fmt({ day: 'numeric', month: 'short' }, d.date + 'T12:00Z'))} · ${n(d.medAbs)} cm · ${n(d.n)}</title></circle>`).join('')}${ticks}</svg>
    <figcaption>${esc(L('Écart typique (médiane des écarts, en cm) des tests de chaque matin.', 'Typical error (median of the differences, in cm) of each morning’s tests.'))}</figcaption></figure>`;
    } else chart = `<p class="hint">${esc(L('Le relevé jour après jour commence le 20 décembre 2026 ; sa courbe apparaîtra ici dès le deuxième jour.', 'The day-by-day record starts on 20 December 2026; its curve will appear here from the second day.'))}</p>`;
    const langs = LANGS.map(l => `<a href="${R}${pre(l)}${ACC_PATH}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const body = ok ? `
    <p class="lede">${esc(L('Aujourd’hui, {0} mesures de {1} stations ont été comparées au modèle calculé sans elles. Écart typique : {2} cm.', 'Today {0} readings at {1} stations were compared with the model computed without them. Typical error: {2} cm.', n(s.n), n(s.stations), n(s.medAbs)))}</p>
    <p class="when">${esc(L('Calculé le {0} (heure de Paris)', 'Computed on {0} (Paris time)', fmt({ day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, a.time)))}</p>
    <div class="figs">
      <div><b>${n(s.medAbs)} cm</b><span>${esc(L('écart typique (la moitié des tests font mieux)', 'typical error (half the tests do better)'))}</span></div>
      <div><b>${n(s.p90Abs)} cm</b><span>${esc(L('neuf tests sur dix font mieux', 'nine tests in ten do better'))}</span></div>
      ${s.nRatio >= 5 ? `<div><b>${n(s.p10, 2)} – ${n(s.p90, 2)}</b><span>${esc(L('estimation ÷ mesure, huit tests sur dix (mesures de {0} cm et plus)', 'estimate ÷ measurement, eight tests in ten (readings of {0} cm or more)', MIN_CM))}</span></div>` : ''}
    </div>
    <h2>${esc(L('Par pays', 'By country'))}</h2>
    <div class="wrap"><table><thead><tr><th scope="col"></th><th scope="col" class="n">${esc(L('Tests', 'Tests'))}</th><th scope="col" class="n">${esc(L('Écart typique', 'Typical error'))}</th><th scope="col" class="n">${esc(L('Estimation ÷ mesure', 'Estimate ÷ measurement'))}<small>${esc(L('médiane', 'median'))}</small></th><th scope="col" class="n">${esc(L('Huit tests sur dix', 'Eight tests in ten'))}</th></tr></thead><tbody>
${row(L('Toutes les Alpes', 'All the Alps'), s)}
${Object.entries(a.byCountry).sort((x, y) => y[1].n - x[1].n).map(([c, x]) => row(land(c), x)).join('\n')}
${homeRow}
    </tbody></table></div>
    <h2>${esc(L('Les plus grands écarts du jour', 'Today’s largest misses'))}</h2>
    <div class="wrap"><table><thead><tr><th scope="col">${esc(L('Station de mesure', 'Measuring station'))}</th><th scope="col" class="n">${esc(L('Altitude', 'Elevation'))}</th><th scope="col" class="n">${esc(L('Mesuré', 'Measured'))}</th><th scope="col" class="n">${esc(L('Modèle sans elle', 'Model without it'))}</th></tr></thead><tbody>
${misses.map(t => `<tr><th scope="row">${esc(t.name)}<small>${esc(L('test pour {0}', 'test for {0}', t.villageName))}</small></th><td class="n">${n(t.z)} m</td><td class="n">${n(t.hs)} cm</td><td class="n">${n(t.est)} cm</td></tr>`).join('\n')}
    </tbody></table></div>
    <p class="hint">${esc(L('Les grands écarts viennent souvent d’une station isolée à une autre altitude que ses voisines, d’une station ventée ou d’une mesure manquante notée zéro.', 'Large misses often come from a station alone at a different height from its neighbours, a windswept station or a missing reading logged as zero.'))}</p>`
      : `
    <p class="lede">${esc(L('Les tests du jour ne sont pas encore prêts : ils arrivent avec la mise à jour horaire des stations.', 'Today’s tests are not ready yet: they come with the hourly update of the resorts.'))}</p>`;
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pre(l)}${ACC_PATH}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}${ACC_PATH}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/accuracy.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="acc">
    <h1>${esc(L('Quelle est la précision de nos hauteurs de neige ?', 'How accurate are our snow depths?'))}</h1>${body}
    ${chart}
    <h2>${esc(L('Comment le test est fait', 'How the test is done'))}</h2>
    <p>${esc(L('Pour chaque station, un modèle de manteau neigeux (chutes, fonte, tassement) calcule la neige au sol sur terrain plat, puis il est corrigé par les hauteurs mesurées aux stations météo voisines. Pour le test, chaque station est retirée à son tour de cette correction (avec toute autre station à moins de 1,5 km), et la hauteur que le modèle donne alors à son altitude est comparée à sa mesure. Le facteur de précipitations et le décalage de température du modèle restent ajustés avec toutes les stations : le test est donc partiel, et un peu optimiste.', 'For every resort, a snowpack model (snowfall, melt, settling) computes the snow on flat ground, then it is corrected by the depths measured at nearby weather stations. For the test, each station in turn is taken out of that correction (with any other station within 1.5 km), and the depth the model then gives at its height is compared with its reading. The model’s precipitation factor and temperature offset are still fitted with all stations: the test is therefore partial, and slightly optimistic.'))}</p>
    <p>${esc(L('Une même station peut servir à plusieurs stations de ski voisines : chaque cas compte pour un test. Le rapport estimation ÷ mesure n’est donné que pour les mesures d’au moins {0} cm.', 'One station can serve several nearby resorts: each case counts as one test. The estimate ÷ measurement ratio is only given for readings of at least {0} cm.', MIN_CM))}</p>
    <p class="src">${esc(L('Mesures de neige : Météo-France, MétéoSuisse, SLF, GeoSphere Austria, DWD, provinces de Bolzano et de Trente, Land Tirol, Arpa Piémont, Arpal, Arpav', 'Snow measurements: Météo-France, MeteoSwiss, SLF, GeoSphere Austria, DWD, provinces of Bolzano and Trento, Land Tirol, Arpa Piemonte, Arpal, Arpav'))} · ${esc(L('prévisions', 'forecasts'))} <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)</p>
    <p><a href="${R}${pre(lang)}${RANK_PATH}">${esc(L('Où y a-t-il de la neige dans les Alpes ?', 'Where is the snow in the Alps?'))} →</a></p>
  </main>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: ACC_PATH });
  }
  console.log('accuracy:', s.n, 'tests', ok ? '' : '(too few: page says not ready)');
}
