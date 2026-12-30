// "How far off are the snow figures?" (/precision/, /en/precision/, …), rebuilt with the site (about every hour): the
// snow on the ground of every village tested against each nearby station, with that station left out of the model's
// correction (scripts/accuracy.mjs). Today's tests, the same by country, the largest misses, and the typical error of
// every day since 21 December 2026 (snowmap/accuracy.json, one line a day, written by snow-map.yml). Only how it was
// measured and how far off it is, then the snowfall forecast by days ahead and its ranges (forecast/lead-times.json, and the live record snowmap/forecasts/scores.json): no claim, no comparison with other sites (owner, 17 Dec 2026).
import { CONTACT } from './contact.mjs';
import fs from 'node:fs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';
import { accuracyNow, MIN_CM } from './accuracy.mjs';
import { RANK_PATH } from './snow-ranking.mjs';
export const ACC_PATH = 'precision/';
const MIN_TESTS = Number(process.env.ACC_MIN_TESTS || 30); // ACC_MIN_TESTS: lower it for a local test

export async function buildAccuracy({ esc, V, BASE, OGIMG, pages, stats, domains }) {
  const a = await accuracyNow(domains), s = a.all, ok = s.n >= MIN_TESTS;
  const hist = (() => { try { return JSON.parse(fs.readFileSync('snowmap/accuracy.json', 'utf8')).days || []; } catch { return []; } })();
  const misses = [...a.tests].sort((x, y) => Math.abs(y.est - y.hs) - Math.abs(x.est - x.hs)).slice(0, 10);
  for (const lang of LANGS) {
    const L = (fr, en, ...x) => Lin(lang, fr, en, ...x), pre = l => (l === 'fr' ? '' : l + '/'), p = pre(lang) + ACC_PATH, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const n = (v, d = 0) => v == null ? '–' : new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d }).format(v).replace(/ /g, ' ');
    const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c);
    const fmt = (o, t) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t));
    const title = L('Prévisions de neige dans les Alpes : quelle précision ? Le test du jour', 'How accurate are snow forecasts for the Alps? Today’s test');
    const LT = JSON.parse(fs.readFileSync('scripts/forecast/lead-times.json', 'utf8')), L1 = LT.leads.find(x => x.d === 1), L5 = LT.leads.find(x => x.d === 5);
    const desc = L('Nos prévisions de neige comparées à la neige mesurée à la main dans {0} stations des Alpes : {1} % des journées de 5 cm et plus prévues la veille. Et chaque jour, le test de la neige au sol.', 'Our snow forecasts compared with snow measured by hand at {0} stations in the Alps: {1}% of the days with 5 cm or more foreseen a day ahead. And every day, the test of the snow on the ground.', LT.stations, Math.round(L1.seen * 100));
    const row = (name, x, keep) => `<tr${keep ? ' class="keep"' : ''}><th scope="row">${esc(name)}</th><td class="n">${n(x.n)}</td><td class="n">${n(x.medAbs)} cm</td><td class="n">${x.nRatio ? n(x.median, 2) : '–'}</td><td class="n">${x.nRatio >= 5 ? `${n(x.p10, 2)} – ${n(x.p90, 2)}` : '–'}</td></tr>`;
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
    } else chart = `<p class="hint">${esc(L('Le relevé jour après jour commence le 21 décembre 2026 ; sa courbe apparaîtra ici dès le deuxième jour.', 'The day-by-day record starts on 21 December 2026; its curve will appear here from the second day.'))}</p>`;
    // the snowfall forecast by days ahead: bars = error, dots = bias, dashed = always saying the usual snowfall
    const F = JSON.parse(fs.readFileSync('scripts/forecast/lead-times.json', 'utf8')), H = F.held, pc = v => n(v * 100) + ' %', sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(v), 1);
    const fcChart = (() => {
      const W = 460, h = 300, l = 40, rr = 10, Y = v => 20 + (h - 62) * (1 - v / 15), bw = (W - l - rr) / F.leads.length, X = i => l + bw * (i + 0.5);
      return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(L('Écart et biais de la prévision de neige selon le nombre de jours à l’avance', 'Error and bias of the snowfall forecast by days ahead'))}">${[0, 5, 10, 15].map(v => `<line x1="${l}" x2="${W - rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(170,190,208,.18)"/><text x="${l - 7}" y="${Y(v) + 5}" text-anchor="end" fill="#8a97ab" font-size="14">${v}</text>`).join('')}<text x="2" y="12" fill="#8a97ab" font-size="14">cm</text>${
        F.leads.map((x, i) => `<rect x="${X(i) - bw * .28}" y="${Y(x.err)}" width="${bw * .56}" height="${Y(0) - Y(x.err)}" fill="#5f8fb3"/><text x="${X(i)}" y="${Y(x.err) - 7}" text-anchor="middle" fill="#f3f5f6" font-size="17" font-weight="700">${n(x.err, 1)}</text><circle cx="${X(i)}" cy="${Y(x.bias)}" r="6" fill="#f3f5f6" stroke="#11181f" stroke-width="1.5"/><text x="${X(i)}" y="${Y(0) + 22}" text-anchor="middle" fill="#c4cfdb" font-size="15">${esc(x.d === 1 ? L('1 jour', '1 day') : L('{0} jours', '{0} days', x.d))}</text>`).join('')
      }<line x1="${l}" x2="${W - rr}" y1="${Y(F.usual)}" y2="${Y(F.usual)}" stroke="#e8c98a" stroke-width="2" stroke-dasharray="6 5"/></svg>`;
    })();
    const live = (() => { try { const s = JSON.parse(fs.readFileSync('snowmap/forecasts/scores.json', 'utf8')), x = s.leads?.[1]; return x?.held?.n >= 30 ? { n: x.held.n, share: x.held.share, first: s.first } : null; } catch { return null; } })();
    const rg = (name, v) => `<tr><th scope="row">${esc(name)}</th><td class="n">${Array.isArray(v) && v[0] !== v[1] ? `${n(v[0] * 100)} – ${pc(v[1])}` : pc([v].flat()[0])}</td></tr>`;
    const forecast = `<h2 id="fc">${esc(L('Et la prévision de neige fraîche ?', 'And the forecast of fresh snow?'))}</h2>
    <p>${esc(L('Demain, nous nous trompons de {0} cm par jour de neige ; à cinq jours, de {1} cm. Un jour de neige apporte {2} cm en moyenne.', 'For tomorrow we are {0} cm off per day of snow; five days ahead, {1} cm. A day of snow brings {2} cm on average.', n(F.leads[0].err, 1), n(F.leads[2].err, 1), n(F.mean, 1)))} ${esc(L('À dix jours, notre quantité pour un jour donné ne vaut pas mieux que de toujours annoncer la neige habituelle du mois : au-delà du septième jour, les pages des stations ne donnent donc qu’une chance de neige par jour, et un total pour la semaine.', 'Ten days ahead, our amount for a given day is no better than always announcing the usual snowfall of the month: beyond the seventh day the resort pages therefore only give a chance of snow for each day, and a total for the week.'))}</p>
    <figure class="lead">${fcChart}<figcaption><span><i style="background:#5f8fb3"></i>${esc(L('écart moyen, en cm par jour de neige', 'average error, in cm per day of snow'))}</span><span><i class="dot"></i>${esc(L('biais : au-dessus de zéro, nous annonçons trop de neige', 'bias: above zero, we announce too much snow'))}</span><span><i class="dash"></i>${esc(L('écart en annonçant toujours la neige habituelle du mois', 'error when always announcing the usual snowfall of the month'))}</span></figcaption></figure>
    <div class="wrap"><table><thead><tr><th scope="col">${esc(L('Prévision', 'Forecast'))}</th><th scope="col" class="n">${esc(L('Biais', 'Bias'))}</th><th scope="col" class="n">${esc(L('Jours de 5 cm et plus prévus', 'Days of 5 cm or more foreseen'))}</th><th scope="col" class="n">${esc(L('Annoncés pour rien', 'Announced for nothing'))}</th></tr></thead><tbody>
${F.leads.map(x => `<tr><th scope="row">${esc(x.d === 1 ? L('1 jour à l’avance', '1 day ahead') : L('{0} jours à l’avance', '{0} days ahead', x.d))}</th><td class="n">${sg(x.bias)} cm</td><td class="n">${pc(x.seen)}</td><td class="n">${pc(x.false)}</td></tr>`).join('\n')}
    </tbody></table></div>
    <h2>${esc(L('La fourchette probable tient-elle ?', 'Does the likely range hold?'))}</h2>
    <p>${esc(L('Nos pages donnent une fourchette, par exemple « 8 à 24 cm », qui doit contenir la neige mesurée 8 fois sur 10. Voici ce qu’elle a fait sur des hivers qui n’ont pas servi à la régler (la deuxième semaine : sur les prévisions qui ont servi à son réglage).', 'Our pages give a range, for example “8 to 24 cm”, which should contain the measured snow 8 times in 10. This is how it did on winters that were not used to set it (the second week: on the forecasts that were used to set it).'))}</p>
    <div class="wrap"><table><thead><tr><th scope="col">${esc(L('Fourchette', 'Range'))}</th><th scope="col" class="n">${esc(L('Neige mesurée dans la fourchette', 'Measured snow within the range'))}</th></tr></thead><tbody>
${rg(L('Demain', 'Tomorrow'), H.d1)}
${rg(L('Dans 3 jours', 'In 3 days'), H.d3)}
${rg(L('Dans 5 jours', 'In 5 days'), H.d5)}
${rg(L('Total de 3 à 6 jours', 'Total of 3 to 6 days'), H.week1)}
${rg(L('Total de la deuxième semaine', 'Total of the second week'), H.week2)}
    </tbody></table></div>
    ${live ? `<p class="hint">${esc(L('Prévisions publiées depuis le {0} : {1} cas de 3 cm et plus annoncés pour les 24 heures suivantes, {2} dans la fourchette. C’est encore peu ; ce chiffre est recalculé chaque jour.', 'Forecasts published since {0}: {1} cases of 3 cm or more announced for the next 24 hours, {2} within the range. That is still few; this figure is computed again every day.', fmt({ day: 'numeric', month: 'long' }, `${live.first.slice(0, 4)}-${live.first.slice(4, 6)}-${live.first.slice(6)}T12:00Z`), n(live.n), pc(live.share)))}</p>` : ''}
    <details class="m"><summary>${esc(L('D’où viennent ces chiffres', 'Where these figures come from'))}</summary><p>${esc(L('Neige fraîche mesurée à la main chaque matin à {0} stations, de décembre 2025 à décembre 2026 : {1} mesures, les mêmes pour chaque échéance, dont {2} avec au moins 1 cm. Nos prévisions ont été recalculées sur les archives des modèles, avec la méthode des pages ; ses réglages viennent en partie du même hiver, ce qui nous flatte un peu. À dix jours : moyenne de 12 scénarios d’ECMWF (les pages en utilisent 51), jours 9 à 11 de 33 prévisions. Écart et biais : somme de tous les jours, secs compris, divisée par le nombre de jours avec neige.', 'Fresh snow measured by hand every morning at {0} stations, December 2025 to December 2026: {1} readings, the same for every lead time, {2} of them with at least 1 cm. Our forecasts were computed again from the archives of the models, with the method of the pages; some of its settings come from the same winter, which flatters us a little. Ten days ahead: mean of 12 ECMWF scenarios (the pages use 51), days 9 to 11 of 33 forecasts. Error and bias: sum over all days, dry ones included, divided by the number of days with snow.', F.stations, n(F.days), F.snowy))}</p></details>`;
    const tidy = s => (lang === 'fr' ? s.replace(/ (?=[?:;!»%])/g, '\u00a0').replace(/« /g, '«\u00a0') : s); // no line may start with a question mark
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
    <a class="brand" translate="no" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="acc">
    <h1>${esc(tidy(L('Quelle est la précision de nos prévisions de neige ?', 'How accurate are our snow forecasts?')))}</h1>
    <p class="lede">${esc(tidy(L('Un jour à l’avance, nous avons vu venir {0} % des journées de 5 cm de neige et plus dans les Alpes ; {1} % de celles que nous annoncions n’ont pas eu lieu. À cinq jours : {2} % et {3} %. Mesuré à la main dans {4} stations.', 'One day ahead, we saw {0}% of the days with 5 cm of snow or more in the Alps coming; {1}% of those we announced did not happen. Five days ahead: {2}% and {3}%. Measured by hand at {4} stations.', ...[L1, L5].flatMap(x => [Math.round(x.seen * 100), Math.round(x.false * 100)]), LT.stations)))}</p>
    <p class="hint"><a href="#fc">${esc(L('La précision des prévisions de neige', 'The accuracy of the snowfall forecasts'))} ↓</a> · <a href="${R}${pre(lang)}previsions-neige/">${esc(L('Prévisions de neige dans les Alpes', 'Snow forecast for the Alps'))} →</a></p>
    <h2>${esc(L('Et la neige déjà au sol ?', 'And the snow already on the ground?'))}</h2>${body}
    ${chart}
    <h2>${esc(L('Comment ce test est fait', 'How this test is done'))}</h2>
    <p>${esc(L('Pour chaque station, un modèle de manteau neigeux (chutes, fonte, tassement) calcule la neige au sol sur terrain plat, puis il est corrigé par les hauteurs mesurées aux stations météo voisines. Pour le test, chaque station est retirée à son tour de cette correction (avec toute autre station à moins de 1,5 km), et la hauteur que le modèle donne alors à son altitude est comparée à sa mesure. Le facteur de précipitations et le décalage de température du modèle restent ajustés avec toutes les stations : le test est donc partiel, et un peu optimiste.', 'For every resort, a snowpack model (snowfall, melt, settling) computes the snow on flat ground, then it is corrected by the depths measured at nearby weather stations. For the test, each station in turn is taken out of that correction (with any other station within 1.5 km), and the depth the model then gives at its height is compared with its reading. The model’s precipitation factor and temperature offset are still fitted with all stations: the test is therefore partial, and slightly optimistic.'))}</p>
    <p>${esc(L('Une même station peut servir à plusieurs stations de ski voisines : chaque cas compte pour un test. Le rapport estimation ÷ mesure n’est donné que pour les mesures d’au moins {0} cm.', 'One station can serve several nearby resorts: each case counts as one test. The estimate ÷ measurement ratio is only given for readings of at least {0} cm.', MIN_CM))}</p>
    ${tidy(forecast)}
    <p class="src">${esc(L('Mesures de neige : Météo-France, MétéoSuisse, SLF, GeoSphere Austria, DWD, provinces de Bolzano et de Trente, Land Tirol, Arpa Piémont, Arpal, Arpav', 'Snow measurements: Météo-France, MeteoSwiss, SLF, GeoSphere Austria, DWD, provinces of Bolzano and Trento, Land Tirol, Arpa Piemonte, Arpal, Arpav'))} · ${esc(L('prévisions', 'forecasts'))} <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)</p>
    <p><a href="${R}${pre(lang)}${RANK_PATH}">${esc(L('Où y a-t-il de la neige dans les Alpes ?', 'Where is the snow in the Alps?'))} →</a></p>
    <p>${esc(L('Les mesures de {0} pistes (longueur, dénivelé, pente, orientation) sont en libre téléchargement, avec leur méthode et leurs limites :', 'The measurements of {0} runs (length, drop, slope, aspect) are free to download, with their method and their limits:', n(11175)))} <a href="https://doi.org/10.5281/zenodo.25796009" target="_blank" rel="noopener">doi.org/10.5281/zenodo.25796009</a></p>
    <h2 id="who">${esc(L('Qui fait Pistemeter', 'Who makes Pistemeter'))}</h2>
    <p>${esc(L('Mon nom est {0} et je suis professeur à l’université de Potsdam, ainsi qu’à l’institut Alfred Wegener, l’institut polaire allemand. J’étudie le pergélisol, ce sol qui reste gelé toute l’année, et l’érosion des côtes dans l’Arctique canadien.', 'My name is {0} and I am a professor at the University of Potsdam and at the Alfred Wegener Institute, Germany’s polar research institute. I study permafrost, the ground that stays frozen all year, and coastal erosion in the Canadian Arctic.', CONTACT.name))}</p>
    <p>${esc(L('Dans mon métier, une prévision ne vaut quelque chose qu’une fois vérifiée. Chaque matin, nos prévisions de neige sont donc comparées à la neige fraîche mesurée à la main dans les Alpes. Cette page montre les résultats, erreurs comprises.', 'In my work, a forecast is only worth something once it has been checked. So every morning, our snowfall forecasts are compared with fresh snow measured by hand in the Alps. This page shows the results, including our mistakes.'))}</p>
    <p>${esc(L('Pistemeter est un projet personnel, indépendant de mon travail à l’université et à l’institut. Il est gratuit, sans publicité, et repose sur des données ouvertes.', 'Pistemeter is a personal project, separate from my work at the university and the institute. It is free, has no ads, and uses open data.'))}</p>
  </main>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: ACC_PATH });
  }
  console.log('accuracy:', s.n, 'tests', ok ? '' : '(too few: page says not ready)');
}
