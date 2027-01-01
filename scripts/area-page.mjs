// The page of a ski area with several villages (/les-3-vallees/, owner 1 Jan 2027; it was one sentence and a list of links): one row per village
// (snow on the ground, fresh snow of the next ski day, gusts at the top), open runs, day pass, the area in numbers folded. Written at every
// publication from the same files as the resort pages, always dated; figures older than 48 h are left out.
import fs from 'node:fs';
import { Lin, Pin, LANGS, LANG_NAME, LOCALE, OG_LOCALE } from '../assets/i18n/index.js';
import { depthAt, fcAt, STRONG } from '../assets/js/run-weather.js';
import { firstDay } from '../assets/js/first-day.js';
import { prices } from './ski-finder.mjs';
import { LOGO } from './logo.mjs';

const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }, HOUR = 36e5;
const pre = l => (l === 'fr' ? '' : l + '/');

// dom: the area; open: [runs open, all, time, due to open] or null; about(R): the folded text; ogImg: its preview card
export function buildArea({ esc, V, BASE, ogImg, pages, stats, pagePath, dom, open, about, lang }) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), p = `${pre(lang)}${dom.id}/`, R = '../'.repeat(p.split('/').filter(Boolean).length);
  const n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)).replace(/\u202f/g, '\u00a0'), r5 = v => n(v < 10 ? v : Math.round(v / 5) * 5);
  const fmt = (t, o) => firstDay(new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t)), lang);
  const rows = dom.villages.map(v => { const s = json(`${dom.id}/data/${v.dataDir || ''}snowprofile.json`), ok = s?.cm?.length && Date.now() - Date.parse(s.time) < 48 * HOUR; return { v, s: ok ? s : null, d: ok ? (s.fc?.days || []).find(d => Date.parse(`${d.date}T17:00Z`) > Date.now()) : null }; });
  const any = rows.filter(r => r.s), day = rows.find(r => r.d)?.d.date, time = any.length ? Math.min(...any.map(r => Date.parse(r.s.time))) : null;
  const dayName = day ? fmt(`${day}T12:00Z`, { weekday: 'long' }) : '';
  const tr = ({ v, s, d }) => { const k = d?.peak == null ? null : Math.round(d.peak / 5) * 5; return `<tr><th scope="row"><a href="${R}${pagePath(v.id, 'meteo', lang)}" translate="no">${esc(v.name)}</a><small>${n(v.base)}–${n(v.top)} m</small></th>`
    + (s ? `<td class="n"><b class="sn">${r5(depthAt(s, v.top))}</b> / ${r5(depthAt(s, v.base))}</td><td class="n"><b class="sn">${d ? n(fcAt(s.fc, d.cm, v.top)) : '–'}</b></td><td class="n${k >= STRONG ? ' warn-n' : ''}"><b>${k ?? '–'}</b></td>` : `<td class="n">–</td><td class="n">–</td><td class="n">–</td>`) + '</tr>'; };
  const x = prices()[dom.id], val = x && (x.cur ? x.own : x.eur), price = x ? new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: x.cur || 'EUR', minimumFractionDigits: val % 1 ? 2 : 0 }).format(val) : '';
  const fresh = open && Date.now() - open[2] < 26 * HOUR, today = fresh && fmt(open[2], { day: 'numeric' }) === fmt(Date.now(), { day: 'numeric' });
  const tiles = [fresh ? `<div><b>${n(open[0])}<small>/${n(open[1])}</small></b><span>${esc(open[3] ? L('pistes annoncées ouvertes', 'runs due to open') : L('pistes ouvertes', 'runs open'))}, ${esc(today ? fmt(open[2], { hour: '2-digit', minute: '2-digit' }) : fmt(open[2], { weekday: 'long', hour: '2-digit', minute: '2-digit' }))}</span></div>` : '',
    price ? `<div><b>${esc(price)}</b><span>${esc(L('forfait adulte, 1 jour en haute saison', 'adult day pass, high season'))}</span></div>` : ''].join('');
  const warn = rows.filter(r => r.d?.peak != null && Math.round(r.d.peak / 5) * 5 >= STRONG).length;
  const names = dom.villages.map(v => v.name).join(', ');
  const title = L('{0} : enneigement, météo et pistes ({1})', '{0}: snow report, weather and ski runs ({1})', dom.name, names);
  const top = any.length ? [...any].sort((a, b) => depthAt(b.s, b.v.top) - depthAt(a.s, a.v.top))[0] : null;
  const desc = top ? L('{0} village par village, le {1} : jusqu’à {2} cm de neige au sol en haut ({3}, estimation), neige fraîche, vent, pistes ouvertes et forfait.', '{0} village by village, {1}: up to {2} cm of snow on the ground at the top ({3}, estimate), fresh snow, wind, open runs and day pass.', dom.name, fmt(time, { day: 'numeric', month: 'long' }), r5(depthAt(top.s, top.v.top)), top.v.name)
    : L('{0} village par village : neige au sol, neige fraîche, vent, pistes ouvertes et forfait.', '{0} village by village: snow on the ground, fresh snow, wind, open runs and day pass.', dom.name);
  const url = l => `${BASE}${pre(l)}${dom.id}/`, runs = `${R}${pagePath(dom.id, 'pistes', lang)}`;
  const langs = LANGS.map(l => `<a href="${R}${pre(l)}${dom.id}/" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url(lang)}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${url('fr')}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url(lang)}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${ogImg}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png?v=2" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/area.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${pre(lang)}">${LOGO}<b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="dom-page">
    <h1 translate="no">${esc(dom.name)}</h1>
    <p class="when">${esc(Pin(lang, dom.region) || '')}${time ? ` · ${esc(L('chiffres du {0}', 'figures from {0}', fmt(time, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })))}` : ''}</p>
    <table><thead><tr><th scope="col"><span class="sr">${esc(L('Village', 'Village'))}</span></th><th scope="col" class="n">${esc(L('Au sol,', 'On the ground,'))}<br>${esc(L('haut / village', 'top / village'))}</th><th scope="col" class="n">${esc(L('Neige fraîche', 'Fresh snow'))}${day ? `<br>${esc(dayName)}` : ''}</th><th scope="col" class="n">${esc(L('Rafales', 'Gusts'))}<br>${esc(L('en haut', 'at the top'))}</th></tr></thead><tbody>
${rows.map(tr).join('\n')}
    </tbody></table>
    <p class="when">${esc(L('Neige en cm (estimation), vent en km/h.', 'Snow in cm (estimate), wind in km/h.'))}${warn ? ` <span class="warn-n">${esc(L('À partir de {0} km/h, des remontées peuvent fermer.', 'From {0} km/h, lifts may close.', STRONG))}</span>` : ''}</p>
    ${tiles ? `<div class="figs">${tiles}</div>` : ''}
    <p class="go"><a href="${runs}">${esc(L('Carte et liste des pistes', 'Map and list of the runs'))} →</a></p>
    <details><summary>${esc(L('Le domaine en chiffres', 'The area in numbers'))}</summary>${about(R)}</details>
  </main>
</body>
</html>
`;
  fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: dom.id + '/' });
}
