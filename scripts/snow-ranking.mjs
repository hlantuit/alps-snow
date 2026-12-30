// "Where is the snow?" (/enneigement/, /en/enneigement/, …): every ski area ranked by the snow on the ground half-way up
// its runs, rebuilt with the site (about every hour). One static page per language: the table, sorted and filtered by
// assets/js/snow-ranking.js. Figures: each village's snow profile (snowprofile.json, flat open ground, model adjusted to
// the stations) read at three heights of the area's runs. Half-way = as many km of run above as below; bottom / top leave
// out the lowest / highest 5 % of the km. An area with several villages takes the mean of their profiles.
// Profiles over 48 h old are left out.
import fs from 'node:fs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin, Pin } from '../assets/i18n/index.js';
import { depthAt, fcAt } from '../assets/js/run-weather.js';
export const RANK_PATH = 'enneigement/';
const HOUR = 3600e3, FIRST = 30;
const read = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const mean = a => a.reduce((t, x) => t + x, 0) / a.length;

export function snowRows(domains, now = Date.now()) {
  const rows = [];
  for (const d of domains) {
    const ps = d.villages.map(v => read(`${d.id}/data/${v.dataDir}snowprofile.json`)).filter(p => p?.cm?.length && now - Date.parse(p.time) < 48 * HOUR);
    const bits = (read(`${d.id}/pistes/data/runs.json`)?.runs || []).filter(r => !r.liaison && r.top > r.bottom)
      .flatMap(r => Array.from({ length: 10 }, (_, k) => [r.bottom + (r.top - r.bottom) * (k + 0.5) / 10, r.len / 10])).sort((a, b) => a[0] - b[0]);
    if (!ps.length || !bits.length) continue;
    const all = bits.reduce((t, b) => t + b[1], 0), z = f => { let s = 0; for (const b of bits) if ((s += b[1]) >= f * all) return b[0]; return bits.at(-1)[0]; };
    const h = [0.05, 0.5, 0.95].map(z), cm = h.map(x => mean(ps.map(p => depthAt(p, x))));
    rows.push({ d, h, cm, ps, time: Math.max(...ps.map(p => Date.parse(p.time))), measured: ps.some(p => p.stations > 0) });
  }
  // fresh snow half-way up over the same three days for all: those of the newest forecast
  const last = rows.reduce((a, r) => (!a || r.time > a.time ? r : a), null), days = (last?.ps.find(p => Date.parse(p.time) === last.time)?.fc?.days || []).map(x => x.date);
  for (const r of rows) {
    const full = r.ps.filter(p => days.every(x => p.fc?.days?.some(y => y.date === x)));
    r.fresh = full.length && days.length ? mean(full.map(p => p.fc.days.filter(x => days.includes(x.date)).reduce((t, x) => t + fcAt(p.fc, x.cm, r.h[1]), 0))) : null;
  }
  rows.sort((a, b) => b.cm[1] - a.cm[1]);
  return { rows, days, time: last?.time || null };
}

export function buildSnowRanking({ esc, V, BASE, OGIMG, pages, stats, domains, pagePath, acc }) {
  const { rows, days, time } = snowRows(domains); if (rows.length < 20) { console.warn('snow ranking: only', rows.length, 'areas with fresh figures, page not written'); return; }
  const max = Math.max(50, rows[0].cm[1]), deep = rows.filter(r => r.cm[1] >= 30).length, best = rows[0];
  for (const lang of LANGS) {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), pre = l => (l === 'fr' ? '' : l + '/'), p = pre(lang) + RANK_PATH, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)).replace(/\u202f/g, '\u00a0');
    const n2 = v => new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
    const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c), fmt = (o, t) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t));
    const day = s => fmt({ weekday: 'short', day: 'numeric', month: 'short' }, s + 'T12:00Z'), when = fmt({ day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, time);
    const title = L('Où y a-t-il de la neige dans les Alpes ? L’enneigement des stations aujourd’hui', 'Where is the snow in the Alps? Snow depth at every ski resort today');
    const desc = L('{0} domaines skiables des Alpes classés selon la neige au sol à mi-pistes, avec la neige en bas, en haut et celle attendue dans les trois jours. Mis à jour plusieurs fois par jour.', '{0} ski areas of the Alps ranked by the snow on the ground half-way up the runs, with the snow at the bottom, at the top and expected over the next three days. Updated several times a day.', rows.length);
    const cs = [...new Set(rows.map(r => r.d.country || 'FR'))].map(c => [c, land(c), rows.filter(r => (r.d.country || 'FR') === c).length]).sort((a, b) => b[2] - a[2]);
    const link = d => R + pagePath(d.villages[0].id, 'meteo', lang);
    const where = d => { const c = land(d.country || 'FR'), g = Pin(lang, d.region) || ''; return !g ? c : g.includes(c) ? g : `${g}, ${c}`; }; // some regions name their country
    const cell = (r, i, t) => `<td class="n" data-l="${esc(t)}" data-v="${r.cm[i].toFixed(1)}"><b>${n(r.cm[i])}</b> cm<small>${n(Math.round(r.h[i] / 10) * 10)} m</small></td>`;
    const tr = (r, i) => `<tr data-c="${r.d.country || 'FR'}"${i >= FIRST ? ' class="more"' : ''}><td class="n r">${i + 1}</td><th scope="row"><a href="${link(r.d)}">${esc(r.d.name)}</a><small>${esc(where(r.d))}${r.measured ? '' : ` · ${esc(L('modèle seul, sans station proche', 'model only, no station nearby'))}`}</small></th>`
      + `<td class="n mid" data-v="${r.cm[1].toFixed(1)}"><b>${n(r.cm[1])}</b> cm<small>${n(Math.round(r.h[1] / 10) * 10)} m</small><i style="width:${Math.round(100 * r.cm[1] / max)}%"></i></td>${cell(r, 0, L('En bas', 'Bottom'))}${cell(r, 2, L('En haut', 'Top'))}<td class="n" data-l="${esc(L('Neige attendue', 'Snow to come'))}" data-v="${r.fresh === null ? -1 : r.fresh.toFixed(1)}">${r.fresh === null ? '–' : r.fresh < 1 ? '0 cm' : `<b>+${n(r.fresh)}</b> cm`}</td></tr>`;
    const th = (k, t, s, cur) => `<th scope="col" class="n" data-k="${k}"${cur ? ' aria-sort="descending"' : ''}><button type="button">${esc(t)}</button>${s ? `<small>${esc(s)}</small>` : ''}</th>`;
    const span = days.length ? `${day(days[0])} – ${day(days.at(-1))}` : '';
    const langs = LANGS.map(l => `<a href="${R}${pre(l)}${RANK_PATH}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: title, itemListOrder: 'https://schema.org/ItemListOrderDescending', numberOfItems: rows.length,
      itemListElement: rows.slice(0, 20).map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.d.name, url: BASE + link(r.d).slice(R.length) })) }];
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pre(l)}${RANK_PATH}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}${RANK_PATH}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <script type="application/ld+json">${JSON.stringify(ld[0]).replace(/</g, '\\u003c')}</script>
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/snow-ranking.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="snowrank" data-time="${time}">
    <h1>${esc(L('Où y a-t-il de la neige dans les Alpes ?', 'Where is the snow in the Alps?'))}</h1>
    <p class="lede">${esc(best.cm[1] < 1 ? L('Aucun domaine n’a de neige à mi-pistes en ce moment.', 'No ski area has snow half-way up its runs at the moment.')
      : L('{0} est en tête : {1} cm de neige au sol à mi-pistes. {2} domaines sur {3} y ont au moins 30 cm.', '{0} comes first: {1} cm of snow on the ground half-way up the runs. {2} of {3} ski areas have at least 30 cm there.', best.d.name, n(best.cm[1]), deep, rows.length))}</p>
    <p class="when">${esc(L('Calculé le {0} (heure de Paris)', 'Computed on {0} (Paris time)', when))}</p>
    <p class="old" hidden>${esc(L('Ces chiffres ont plus de deux jours : la mise à jour est interrompue. Les pages des stations calculent la neige en direct.', 'These figures are more than two days old: updates have stopped. The resort pages compute the snow live.'))} <a href="${R}${pre(lang)}">${esc(L('Choisir une station', 'Choose a resort'))}</a></p>
    <p><a href="${R}${pre(lang)}previsions-neige/">${esc(L('Prévisions de neige et cartes météo de la semaine', 'Snow forecast and weather maps for the week'))} →</a></p>
    <p><a href="${R}${pre(lang)}comparer/">${esc(L('Comparer jusqu’à trois stations', 'Compare up to three resorts'))} →</a></p>
    <div class="now">
      <div class="chips" role="group" aria-label="${esc(L('Pays', 'Country'))}"><button type="button" data-c="" aria-pressed="true">${esc(L('Toutes les Alpes', 'All the Alps'))} <small>${rows.length}</small></button>${cs.map(([c, t, k]) => `<button type="button" data-c="${c}" aria-pressed="false">${esc(t)} <small>${k}</small></button>`).join('')}</div>
      <div class="wrap"><table data-first="${FIRST}"><thead><tr><th scope="col" class="n r">${esc(L('Rang', 'Rank'))}</th><th scope="col">${esc(L('Domaine', 'Ski area'))}</th>${th(2, L('À mi-pistes', 'Half-way up'), '', true)}${th(3, L('En bas', 'Bottom'))}${th(4, L('En haut', 'Top'))}${th(5, L('Neige attendue', 'Snow to come'), [L('à mi-pistes', 'half-way up'), span].filter(Boolean).join(', '))}</tr></thead>
      <tbody>
${rows.map(tr).join('\n')}
      </tbody></table></div>
      <p><button type="button" class="all" hidden>${esc(L('Afficher les {0} domaines', 'Show all {0} ski areas', rows.length))}</button></p>
    </div>
    <h2>${esc(L('Comment lire ce classement', 'How to read this ranking'))}</h2>
    <p>${esc(L('La hauteur est celle de la neige sur un terrain plat et dégagé, sans neige de culture ni damage. Pour chaque station, un modèle de manteau neigeux (chutes, fonte, tassement) est recalé sur les hauteurs mesurées par les stations météo voisines. Ce n’est pas la hauteur annoncée par les domaines.', 'The depth is that of snow on flat, open ground, without snowmaking or grooming. For every resort, a snowpack model (snowfall, melt, settling) is adjusted to the depths measured at nearby weather stations. It is not the depth the ski areas announce.'))}</p>
    <p>${esc(L('À mi-pistes : l’altitude qui a autant de kilomètres de pistes au-dessus qu’au-dessous. En bas et en haut : sans les 5 % de kilomètres les plus bas et les plus hauts. La neige attendue est celle des trois jours indiqués, à mi-pistes.', 'Half-way up: the height with as many kilometres of run above it as below. Bottom and top leave out the lowest and the highest 5% of the kilometres. Snow to come is for the three days shown, half-way up.'))}</p>
    ${acc?.p10 != null ? `<p>${esc(L('Précision : chaque jour, le modèle est comparé aux hauteurs mesurées par des stations qu’il n’a pas utilisées pour ce calcul. Dernier test : {0} mesures de {1} stations, écart typique {2} cm ; huit estimations sur dix tombent entre {3} et {4} fois la hauteur mesurée. Quelques centimètres d’écart entre deux domaines ne veulent donc rien dire.', 'Accuracy: every day the model is compared with the depths measured at stations it did not use for that calculation. Latest test: {0} readings at {1} stations, typical error {2} cm; eight estimates in ten fall between {3} and {4} times the measured depth. A few centimetres between two areas therefore mean nothing.', n(acc.n), n(acc.stations), n(acc.medAbs), n2(acc.p10), n2(acc.p90)))}</p>` : ''}
    <p><a href="${R}${pre(lang)}precision/">${esc(L('Le test de précision du jour', 'Today’s accuracy test'))} →</a></p>
    <p class="src">${esc(L('Sources : prévisions', 'Sources: forecasts by'))} <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0) · ${esc(L('mesures de neige : Météo-France, MétéoSuisse, SLF, GeoSphere Austria, DWD, provinces de Bolzano et de Trente, Land Tirol, Arpa Piémont, Arpal, Arpav', 'snow measurements: Météo-France, MeteoSwiss, SLF, GeoSphere Austria, DWD, provinces of Bolzano and Trento, Land Tirol, Arpa Piemonte, Arpal, Arpav'))} · ${esc(L('pistes', 'runs'))} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>
    <p><a href="${R}${pre(lang)}">${esc(L('La carte de la neige au sol dans les Alpes', 'The map of snow on the ground in the Alps'))} →</a></p>
  </main>
  <script type="module" src="${R}assets/js/snow-ranking.js?v=${V}"></script>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: RANK_PATH });
  }
  console.log('snow ranking:', rows.length, 'areas,', best.d.id, 'first');
}
