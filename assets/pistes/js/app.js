// Router and pages. On a village page (ONE) this app fills the runs section and the run panel: see routeOne(). The
// addresses of its own, /<area>/pistes/ and a page per run, are entry pages for search engines and shared links: what
// you open from there leads to the village page (FWD). Each run has its own page /<area>/pistes/<id>/ (RUN, from <html data-run>); the other views are hash
// routes of /<area>/pistes/: #/ (map), #/classements, #/itineraires, #/stations, #/comparer, #/trouver, #/methode
import { L, P, getLang, setLang, fmt, m, len, deg, pct, degPct, dur, monthName, doyDate, colourName, colourPlural, aspectName, liftType, COLOURS } from './i18n.js';
import { D, init, load, runName, unnamedNote, resortName, liftName, liftLabel, sunWord, winterSun, summary, slopeFeel, similar, runUrl } from './data.js';
import { createMap, BOUNDS } from './map.js';
import * as C from './charts.js';
import { joined, placesOf, planRoute } from './planner.js';
import { runLine, routeLineOf, pointAt } from './run-line.js';
import { RUN, ROOT, ONE, pageUrl, dataUrl } from '../../js/site.js';
import { fcAt, wxAt, depthAt, villageFor, snowProfileOf } from '../../js/run-weather.js';
import { snowRange } from '../../js/snow-range.js';
import { runStatus, statusWord, statusSource, openBoard, OPEN_PISTE } from '../../js/run-status.js';
import { DOMAIN_INFO, ALL_DOMAINS, SITE } from '../../js/config.js';
import { A, RES, COUNTRY, OFFICIAL_LIST } from './area.js';
// the terrain source named in the footer (HTML)
const TERRAIN_SRC = () => (COUNTRY === 'FR' ? L('<a href="https://geoservices.ign.fr/">IGN</a> LiDAR HD et RGE ALTI (Licence ouverte)', '<a href="https://geoservices.ign.fr/">IGN</a> LiDAR HD and RGE ALTI (Etalab Open Licence)') : COUNTRY === 'AT' ? '<a href="https://www.bev.gv.at/">BEV</a> ALS DTM (CC BY 4.0)' : COUNTRY === 'DE' ? '<a href="https://mapterhorn.com/attribution">Mapterhorn</a>' : COUNTRY === 'IT' ? L('<a href="https://geoservices.buergernetz.bz.it/">Province de Bolzano</a> DTM 2,5 m (CC0) et <a href="https://tinitaly.pi.ingv.it/">INGV TINITALY</a> 10 m (CC BY 4.0)', '<a href="https://geoservices.buergernetz.bz.it/">Province of Bolzano</a> DTM 2.5 m (CC0) and <a href="https://tinitaly.pi.ingv.it/">INGV TINITALY</a> 10 m (CC BY 4.0)') : '<a href="https://www.swisstopo.admin.ch/">swisstopo</a> swissALTI3D');
const T = o => P(o); // a { fr, en } text of the domain (area.js)
const TITLE = document.title; // the page's own title (written by scripts/build-pages.mjs for search engines)

const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// legend keys drawn like the map's lifts (basemap.js): cable + pylon ticks, cable + cabin, dashed cable; stations at the ends
const liftKey = c => `<svg class="lift" viewBox="0 0 22 10" aria-hidden="true"><line x1="3" y1="5" x2="19" y2="5" stroke="#e9f1fb" stroke-width="${c === 'gondola' ? 1.8 : 1.3}"${c === 'drag' ? ' stroke-dasharray="3 2"' : ''}/>${c === 'chair' ? '<line x1="9" y1="2.5" x2="9" y2="7.5" stroke="#e9f1fb"/><line x1="13" y1="2.5" x2="13" y2="7.5" stroke="#e9f1fb"/>' : c === 'gondola' ? '<rect x="8.5" y="2.5" width="5" height="5" rx="1" fill="#0b121c" stroke="#e9f1fb"/>' : ''}<circle cx="2.5" cy="5" r="1.8" fill="#0b121c" stroke="#e9f1fb"/><circle cx="19.5" cy="5" r="1.8" fill="#0b121c" stroke="#e9f1fb"/></svg>`;
const dot = (c, id) => `<i class="dot ${c}${id && ST?.isShut(id) ? ' shut' : ''}"${id && ST?.isShut(id) ? ` title="${statusWord('closed')}"` : ''} role="img" aria-label="${colourName(c)}"></i>`; // the plate's colour in words for screen readers
let ST = null; // the resort's last reading: a closed run's plate is crossed wherever the run is listed
const runA = r => r.name ? `<a href="${runUrl(r.id)}">${dot(r.colour, r.id)}${esc(r.name)}</a>` : `<span class="norun">${dot(r.colour)}${esc(runName(r))}</span>`; // unnamed runs have no page
const bib = (n, cls = '') => `<span class="bib ${n <= 3 ? 'p' + n : ''} ${cls}">${n}</span>`;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const RESORT_SHORT = A.short || {}; // optional in the area files
const rs = id => RESORT_SHORT[id] || resortName(id);
const liftIco = `<svg class="lift-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 5l20-3"/><path d="M12 3.5V10"/><rect x="7" y="10" width="10" height="7" rx="2"/><path d="M9 17v3M15 17v3"/></svg>`;
const flagIco = `<svg viewBox="0 0 32 32" fill="none"><path d="M9 4v25" stroke="#f3f5f6" stroke-width="2" stroke-linecap="round"/><path d="M10 5h14l-3 5 3 5H10z" fill="#f3f5f6" opacity=".92"/></svg>`;
// the header carries the site's menu: every view but this page's own lives on the village page
const FWD = !ONE, onVillage = h => pageUrl('meteo') + h;
const openRun = id => { location.href = ONE ? '#/piste/' + encodeURIComponent(id) : onVillage('#/piste/' + encodeURIComponent(id)); };
if (FWD) document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.closest('.sitebar')) return;
  const u = new URL(a.href, location.href), base = new URL(pageUrl('pistes')); if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const rest = u.pathname.slice(base.pathname.length).replace(/\/$/, ''), own = RUN && rest === encodeURIComponent(RUN);
  const to = u.hash.startsWith('#/') ? u.hash : own || rest.includes('/') ? null : rest ? '#/piste/' + rest : '#runs';
  if (to) { e.preventDefault(); location.href = onVillage(to); }
});
let mapApi = null; // the home map is kept alive between visits

// ---------- shell ----------
const NAV = [['', () => L('Carte', 'Map')], ['classements', () => L('Classements', 'Rankings')], ['itineraires', () => L('Calculateur d’itinéraire', 'Route planner')], ['stations', () => (RES ? L('Stations', 'Resorts') : L('Secteurs', 'Sectors'))], ['comparer', () => L('Comparer', 'Compare')], ['trouver', () => L('Trouver une piste', 'Find me a run')], ['methode', () => L('Méthode', 'Method')]];
function shell() {
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === getLang()));
  $('#foot').innerHTML = (OFFICIAL_LIST ? L('Données libres : liste officielle des pistes <a href="{0}">{1}</a> (Lumiplan), tracés et remontées <a href="https://www.openstreetmap.org/copyright">© contributeurs OpenStreetMap</a> (ODbL), relief <a href="https://geoservices.ign.fr/">IGN</a> LiDAR HD et RGE ALTI (Licence ouverte), neige Copernicus Sentinel-2. Site indépendant, sans lien avec les stations. Valeurs calculées : elles ne remplacent ni le plan officiel ni le balisage. <a href="{2}">{3} →</a>', 'Data: official run list <a href="{0}">{1}</a> (Lumiplan), lines and lifts <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> (ODbL), terrain <a href="https://geoservices.ign.fr/">IGN</a> LiDAR HD and RGE ALTI (Etalab Open Licence), snow Copernicus Sentinel-2. Independent site, not affiliated with the resorts. Computed values: they do not replace the official map or the markers on the slopes. <a href="{2}">{3} →</a>', A.official.url, A.official.host, pageUrl('meteo'), esc(T(A.weather))) : L('Données libres : tracés et remontées <a href="https://www.openstreetmap.org/copyright">© contributeurs OpenStreetMap</a> (ODbL), relief {0}, neige Copernicus Sentinel-2. Site indépendant, sans lien avec les stations. Valeurs calculées : elles ne remplacent ni le plan officiel ni le balisage. <a href="{1}">{2} →</a>', 'Data: lines and lifts <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> (ODbL), terrain {0}, snow Copernicus Sentinel-2. Independent site, not affiliated with the resorts. Computed values: they do not replace the official map or the markers on the slopes. <a href="{1}">{2} →</a>', TERRAIN_SRC(), pageUrl('meteo'), esc(T(A.weather))));
}

// ---------- router ----------
async function route() {
  if (ONE) return routeOne();
  if (FWD && location.hash.startsWith('#/') && location.hash.length > 2) return location.replace(onVillage(location.hash));
  const h = RUN ? `piste/${RUN}` : decodeURIComponent(location.hash.replace(/^#\/?/, '')); const [page, arg] = [h.split('/')[0].split('?')[0], h.split('/').slice(1).join('/')];
  const q = new URLSearchParams(h.split('?')[1] || '');
  shell(); $('.tip')?.setAttribute('hidden', '');
  document.title = TITLE;
  const views = { '': home, piste: () => runPage(arg), classements: () => rankings(q), itineraires: () => routesPage(q), stations: () => stations(q), comparer: () => compare(q), trouver: finder, methode: method };
  const v = views[page] || home;
  if (v !== home) { if (mapApi) { mapApi.map.remove(); mapApi = null; } window.scrollTo(0, 0); }
  try { await v(); } catch (e) { console.warn(e); app.innerHTML = `<div class="wrap empty">${L('Page introuvable.', 'Page not found.')} <a href="#/">${L('Retour à la carte', 'Back to the map')}</a></div>`; }
}

// One page (assets/js/one.js): the views show in the page's runs section, a run in the panel over the map. A hash that
// does not start with #/ is one of the page's own anchors and changes nothing here.
const ONE_NAV = ['', 'trouver', 'classements', 'itineraires', 'stations', 'comparer', 'methode'];
let shown = null;
async function routeOne() {
  const h = decodeURIComponent(location.hash), run = h.match(/^#\/piste\/(.+)$/)?.[1];
  if (run) {
    try { await runPage(run); } catch (e) { console.warn(e); $('#run-body').innerHTML = `<p class="empty">${L('Page introuvable.', 'Page not found.')}</p>`; }
    if (shown !== null) return;
  }
  const want = !run && h.startsWith('#/') ? h.slice(2) : shown ?? ''; if (want === shown) return;
  const page = want.split('?')[0].split('/')[0], move = (want !== '' || shown !== null) && !run && shown?.split('?')[0] !== page;
  const q = new URLSearchParams(want.split('?')[1] || ''); shown = want;
  $('#runs').dataset.view = page; // the lists of the day (#runs-today) belong to the first view
  $('#runs-nav').innerHTML = ONE_NAV.map(k => `<a href="#/${k}" class="${k === page ? 'on' : ''}">${k ? NAV.find(n => n[0] === k)[1]() : L('Vue d’ensemble', 'Overview')}</a>`).join('');
  const tab = $('#runs-nav .on'); if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - tab.parentNode.offsetLeft - 40; // phones: the row scrolls sideways
  if (mapApi) { mapApi.map.remove(); mapApi = null; }
  app.style.minHeight = `${app.offsetHeight}px`; // keeps the page from jumping while a view loads
  const views = { classements: () => rankings(q), itineraires: () => routesPage(q), stations: () => stations(q), comparer: () => compare(q), trouver: finder, methode: method };
  try { await (views[page] || home)(); } catch (e) { console.warn(e); app.innerHTML = `<p class="empty">${L('Page introuvable.', 'Page not found.')}</p>`; }
  app.style.minHeight = '';
  if (move) $('#runs').scrollIntoView({ block: 'start' });
}

// ---------- home: map + key figures ----------
const filt = { colours: new Set(['green', 'blue', 'red', 'black']), resort: '' };
function home() {
  if (mapApi) { mapApi.map.remove(); mapApi = null; }
  const named = D.named, counted = D.counted, unnamed = counted.length - named.length; const km = counted.reduce((t, r) => t + r.len, 0);
  const top = Math.max(...counted.map(r => r.zmax)); const bottom = Math.min(...counted.map(r => r.zmin));
  const longest = [...named].sort((a, b) => b.len - a.len), steep = [...named].filter(r => r.colour !== 'off').sort((a, b) => b.slope.s100 - a.slope.s100), sunny = [...named].filter(r => r.len >= 300).sort((a, b) => winterSun(b) - winterSun(a));
  const podium = (arr, val) => `<ol class="results">${arr.slice(0, 3).map((r, i) => `<li>${bib(i + 1)}<div class="who">${runA(r)}<small>${rs(r.resort)}</small></div><div class="val">${val(r)}</div><div class="gap"></div></li>`).join('')}</ol>`;
  const records = () => `<section class="wrap section">
    <div class="head"><div><div class="sh"><h2>${L('Les records du domaine', 'Ski-area records')}</h2><span class="kicker">${L('Podiums', 'Podiums')}</span></div></div><a class="btn" href="#/classements">${L('Tous les classements', 'All rankings')} →</a></div>
    <div class="grid g3">
      <div class="card"><h3>${L('Les plus longues', 'Longest')}</h3>${podium(longest, r => len(r.len))}</div>
      <div class="card"><h3>${L('Les plus raides', 'Steepest')}</h3>${podium(steep, r => deg(r.slope.s100))}<p class="note">${L('Pente moyenne du passage de 100 m le plus raide.', 'Mean slope of the steepest 100 m.')}</p></div>
      <div class="card"><h3>${L('Les plus ensoleillées', 'Sunniest')}</h3>${podium(sunny, r => `${fmt(winterSun(r), 1)} h`)}<p class="note">${L('Heures de soleil quotidiennes par ciel clair, de décembre à février.', 'Hours of sun on a clear day, December to February.')}</p></div>
    </div>
  </section>`;
  const sectors = () => `<section class="wrap section">
    <div class="head"><div><div class="sh"><h2>${D.resorts.length < 2 ? (RES ? L('Un domaine, un village', 'One ski area, one village') : L('Un domaine, un secteur', 'One ski area, one sector')) : RES ? L('Un domaine, {0} villages', 'One ski area, {0} villages', D.resorts.length) : L('Un domaine, {0} secteurs', 'One ski area, {0} sectors', D.resorts.length)}</h2><span class="kicker">${D.resorts.length < 2 ? (RES ? L('Stations', 'Resorts') : L('Secteurs', 'Sectors')) : RES ? L('{0} stations', '{0} resorts', D.resorts.length) : L('{0} secteurs', '{0} sectors', D.resorts.length)}</span></div></div><a class="btn" href="#/stations">${RES ? L('Détail par station', 'Resort details') : L('Détail par secteur', 'Sector details')} →</a></div>
    <div class="grid g3">${D.resorts.map(r => `<a class="card" href="#/stations?r=${r.id}" style="color:inherit;text-decoration:none"><h3>${esc(r.name)}</h3><div class="muted num" style="font-size:13px">${fmt(r.runs)} ${L('pistes', 'runs')} · ${fmt(r.km, 1)} km · ${fmt(r.bottom)}–${fmt(r.top)} m</div><div style="margin-top:10px" data-bar="${r.id}"></div></a>`).join('')}</div>
  </section>`;
  app.innerHTML = `${ONE ? '' : `
  <section class="hero"><div class="map-wrap"><div id="map"></div><div class="map-loading" id="map-loading">${L('Chargement du relief…', 'Loading terrain…')}</div>
    <div class="mapbar">
      <div class="search"><input type="search" id="q" placeholder="${L('Chercher une piste ou une remontée…', 'Search a run or a lift…')}" autocomplete="off" aria-label="${L('Chercher', 'Search')}"><div class="suggest" hidden></div></div>
      <div class="chips" id="chips">${['green', 'blue', 'red', 'black'].map(c => `<button data-c="${c}" class="${filt.colours.has(c) ? 'on' : ''}" title="${colourName(c, true)}">${dot(c)}<span class="sr-only">${colourName(c)}</span></button>`).join('')}</div>
      <select id="resort" aria-label="${RES ? L('Station', 'Resort') : L('Secteur', 'Sector')}"><option value="">${RES ? L('Toutes les stations', 'All resorts') : L('Tous les secteurs', 'All sectors')}</option>${D.resorts.map(r => `<option value="${r.id}" ${filt.resort === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>
      <button class="btn" id="b3d" type="button">3D</button>
    </div>
    <div class="legend"><span>${dot('green')}${L('verte', 'green')}</span><span>${dot('blue')}${L('bleue', 'blue')}</span><span>${dot('red')}${L('rouge', 'red')}</span><span>${dot('black')}${L('noire', 'black')}</span><span>${liftKey('chair')}${L('télésiège', 'chairlift')}</span><span>${liftKey('gondola')}${L('télécabine', 'gondola')}</span><span>${liftKey('drag')}${L('téléski', 'drag lift')}</span></div>
    <div class="mapcard" id="mapcard" hidden></div>
  </div></section>`}
${ONE ? `<section class="wrap section">
    ${$('#runs-today') ? '' : '<div id="open-now" hidden></div>'}
    <p class="in-short">${[`<b>${fmt(counted.length)}</b> ${counted.length < 2 ? L('piste', 'run') : L('pistes', 'runs')}`, `<b>${fmt(km / 1000)}</b> km`, `${fmt(bottom)} – ${fmt(top)} m`, `<b>${fmt(D.lifts.length)}</b> ${L('remontées', 'lifts')}`].join(' · ')}</p>
    <details class="how"><summary>${RES ? L('Records et villages', 'Records and villages') : L('Records et secteurs', 'Records and sectors')}</summary>${unnamed ? `<p class="note">${unnamedNote()}</p>` : ''}${records()}${sectors()}</details>
  </section>` : `<section class="wrap section">
    <div class="sh"><h1>${L('Toutes les pistes, mesurées une à une', 'Every run, measured one by one')}</h1><span class="kicker">${esc(T(A.kicker))}</span></div>
    <p class="lead">${esc(T(A.lead))}</p>
    <div class="board" style="margin-top:18px">
      <div><span>${OFFICIAL_LIST ? L('Pistes du plan officiel', 'Runs on the official map') : unnamed ? L('Pistes', 'Runs') : L('Pistes nommées', 'Named runs')}</span><b>${fmt(counted.length)}</b><em>${OFFICIAL_LIST ? L('noms et couleurs officiels', 'official names and colours') : unnamed ? L('dont {0} sans nom sur OpenStreetMap', '{0} of them unnamed in OpenStreetMap', unnamed) : L('noms et couleurs OpenStreetMap', 'OpenStreetMap names and colours')}</em></div>
      <div><span>${L('Longueur totale', 'Total length')}</span><b>${fmt(km / 1000)}<small>km</small></b><em>${L('mesurée sur les tracés', 'measured along the lines')}</em></div>
      <div><span>${L('Point le plus haut', 'Highest point')}</span><b>${fmt(top)}<small>m</small></b><em>${L('départ de piste', 'top of a run')}</em></div>
      <div><span>${L('Point le plus bas', 'Lowest point')}</span><b>${fmt(bottom)}<small>m</small></b><em>${L('arrivée de piste', 'bottom of a run')}</em></div>
      <div><span>${L('Remontées', 'Lifts')}</span><b>${fmt(D.lifts.length)}</b><em>${L('dans OSM', 'in OSM')}</em></div>
      <div><span>${RES ? L('Stations', 'Resorts') : L('Secteurs', 'Sectors')}</span><b>${D.resorts.length}</b><em>${esc(T(A.unitsNote))}</em></div>
    </div>${unnamed ? `
    <p class="note">${unnamedNote()}</p>` : ''}
    <div id="open-now" hidden></div>
  </section>
  ${records()}${sectors()}`}`;
  D.resorts.forEach(r => C.colourBar($(`[data-bar="${r.id}"]`), r.byColour, r.km));
  runStatus().then(st => {
    const p = $('#open-now'); if (!p || !st) return; p.hidden = false;
    p.innerHTML = openBoard(st, D.runs);
  });
  if (ONE) return; // the page has its own map
  // map
  mapApi = createMap($('#map'), { onClick: showCard, onReady: api => { api.map.once('idle', () => { const el = $('#map-loading'); if (el) el.style.opacity = 0; }); setTimeout(() => { const el = $('#map-loading'); if (el) el.style.opacity = 0; }, 6000); applyFilter(); runStatus().then(st => { if (st?.running) api.shut(st.isShut); }); } });
  $$('#chips button').forEach(b => b.onclick = () => { const c = b.dataset.c; filt.colours.has(c) ? filt.colours.delete(c) : filt.colours.add(c); b.classList.toggle('on'); applyFilter(); });
  $('#resort').onchange = e => { filt.resort = e.target.value; applyFilter(); const r = D.resortById.get(filt.resort); if (r && mapApi) { const rr = D.named.filter(x => x.resort === r.id); mapApi.map.flyTo({ center: r.village, zoom: 13.2 }); } };
  let on3d = false; const b3 = $('#b3d'), name3D = () => { b3.textContent = on3d ? '2D' : '3D'; b3.title = on3d ? L('Revenir à la carte à plat', 'Back to the flat map') : L('Relief en 3D : incliner et tourner la carte', '3D terrain: tilt and turn the map'); b3.setAttribute('aria-label', `${b3.textContent}. ${b3.title}`); };
  name3D(); b3.onclick = () => { on3d = !on3d; name3D(); b3.classList.toggle('primary', on3d); mapApi.set3d(on3d); };
  searchBox($('#q'), $('.suggest'), r => { showCard(r.id); });
}
function applyFilter() { if (!mapApi?.ready) return; mapApi.filter(p => { const r = D.byId.get(p.id); return r && filt.colours.has(r.colour === 'unknown' ? 'blue' : r.colour) && (!filt.resort || r.resort === filt.resort); }); }
function showCard(id) {
  const r = D.byId.get(id); if (!r || !mapApi) return; mapApi.focus(id, { top: 80, bottom: innerWidth < 640 ? 260 : 60, left: 60, right: innerWidth < 640 ? 40 : 420 });
  const c = $('#mapcard'); c.hidden = false;
  c.innerHTML = `<button class="x" aria-label="${L('Fermer', 'Close')}">×</button><h3>${dot(r.colour)}${esc(runName(r))}</h3><div class="muted" style="font-size:13px">${rs(r.resort)}${r.sector ? ' · ' + L('secteur', 'sector') + ' ' + esc(r.sector) : ''}</div>
    <div class="mini"><div><b class="t">${len(r.len)}</b><span>${L('longueur', 'length')}</span></div><div><b class="t">${fmt(r.drop)} m</b><span>${L('dénivelé', 'drop')}</span></div><div><b class="t">${deg(r.slope.s100)}</b><span>${L('max 100 m', 'steepest 100 m')}</span></div></div>
    <p style="margin:0 0 10px;font-size:14px;color:var(--ink-2)">${summary(r)}</p><a class="btn primary" href="${runUrl(r.id)}">${L('Voir la fiche', 'Open the card')} →</a>`;
  $('.x', c).onclick = () => { c.hidden = true; mapApi.select(null); };
}
function searchBox(input, box, pick) {
  let items = [], k = -1;
  const draw = () => { box.hidden = !items.length; box.innerHTML = items.map((x, i) => `<a href="${x.href}" class="${i === k ? 'on' : ''}" data-i="${i}">${x.ico}${esc(x.name)}<small>${x.sub}</small></a>`).join(''); $$('a', box).forEach(a => a.onclick = e => { const it = items[+a.dataset.i]; if (it.run && pick) { e.preventDefault(); pick(it.run); box.hidden = true; input.value = runName(it.run); } }); };
  input.oninput = () => {
    const s = norm(input.value.trim()); k = -1; if (s.length < 2) { items = []; return draw(); }
    const runs = D.named.filter(r => norm(r.name).includes(s)).sort((a, b) => norm(a.name).indexOf(s) - norm(b.name).indexOf(s)).slice(0, 8).map(r => ({ run: r, name: r.name, href: runUrl(r.id), ico: dot(r.colour), sub: rs(r.resort) }));
    const lifts = D.lifts.filter(l => l.name && norm(l.name).includes(s)).slice(0, 3).map(l => ({ name: l.name, href: '#/stations?r=' + l.resort, ico: liftIco, sub: liftType(l.type) }));
    items = [...runs, ...lifts]; draw();
  };
  input.onkeydown = e => { if (!items.length) return; if (e.key === 'ArrowDown') { k = (k + 1) % items.length; draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { k = (k - 1 + items.length) % items.length; draw(); e.preventDefault(); } else if (e.key === 'Enter') { const it = items[Math.max(0, k)]; if (it.run && pick) { pick(it.run); box.hidden = true; } else if (it.run) openRun(it.run.id); else location.href = it.href; } else if (e.key === 'Escape') { items = []; draw(); } };
  input.onblur = () => setTimeout(() => { box.hidden = true; }, 200);
}

// ---------- run page ----------
// Today's modelled snow depth along the run: the snowpack model of the nearest village (scripts/update-bulletin.mjs
// writes <domain>/data/<village>/snowprofile.json every hour: flat-ground depth per 100 m band), read at the run's
// start, split points (25, 50, 75 % of the length) and finish. Loaded after the page; a missing or stale file says so.
async function snowNow(r, prof) {
  const box = $('#snow-now'); if (!box) return;
  const fail = () => { box.innerHTML = `<p class="note">${L('Hauteur de neige modélisée indisponible pour le moment.', 'Modelled snow depth unavailable at the moment.')}</p>`; };
  const at = D.resortById.get(r.resort)?.village;
  const v = villageFor(ALL_DOMAINS.find(d => d.id === DOMAIN_INFO.id)?.villages || [], at);
  const s = v && await snowProfileOf(dataUrl('meteo'), v); if (!s) return fail();
  forecastCard(r, s, v);
  const cmAt = z => depthAt(s, z);
  const zAt = f => {
    if (!prof?.length) return r.top + (r.bottom - r.top) * f;
    const d = prof.at(-1)[0] * f, j = prof.findIndex(p => p[0] >= d);
    if (j <= 0) return prof[Math.max(0, j)][1];
    const a = prof[j - 1], b = prof[j]; return a[1] + (b[1] - a[1]) * (d - a[0]) / ((b[0] - a[0]) || 1);
  };
  const pts = [['START', 0], ['INT 1', 0.25], ['INT 2', 0.5], ['INT 3', 0.75], [L('ARRIVÉE', 'FINISH'), 1]].map(([k, f]) => { const z = zAt(f); return [k, z, cmAt(z)]; });
  const when = new Intl.DateTimeFormat(getLang(), { weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' }).format(new Date(s.time));
  box.innerHTML = `<div class="caps" style="margin:12px 0 4px">${L('Neige au sol aujourd’hui (modèle)', 'Snow on the ground today (model)')}</div>
      <dl class="kv">${pts.map(([k, z, c]) => `<dt>${k} <span class="faint">· ${fmt(z)} m</span></dt><dd>${c < 1 ? L('pas de neige', 'no snow') : `<b>${fmt(c)}</b> cm`}</dd>`).join('')}</dl>
      <p class="note">${L('Modèle de manteau neigeux du site, calé sur les postes de mesure, pour {0} : terrain plat à la même altitude, {1}. Sans neige de culture ni damage.', 'The site’s snowpack model, fitted to station measurements, for {0}: flat ground at the same elevation, {1}. Snowmaking and grooming not included.', esc(v.name), when)}</p>`;
}
// Forecast at the start and finish of the run for the next ski days: the corrected model
// average of the village's weather page, written with the snow profile every hour (run-weather.js, skiDays)
const WX_TEXT = k => ({ sun: () => L('ensoleillé', 'sunny'), part: () => L('éclaircies', 'sunny spells'), cloud: () => L('nuageux', 'cloudy'), snow: () => L('neige', 'snow'), rain: () => L('pluie', 'rain'), mixed: () => L('pluie et neige', 'rain and snow') }[k] || (() => '–'))();
function forecastCard(r, s, v) {
  const box = $('#run-fc'), f = s.fc; if (!box || !f?.wz || !f.days.length) return;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date()); const days = f.days.filter(d => d.date >= today); if (!days.length) return;
  const at = (a, z) => fcAt(f, a, z), mid = (r.top + r.bottom) / 2, rng = (d, z) => { const a = Math.round(at(d.t0, z)) || 0, b = Math.round(at(d.t1, z)) || 0; /* never '-0' */ return a === b ? `${fmt(b)}°` : `${fmt(a)}° / ${fmt(b)}°`; }, cm = (v, d) => { if (v < 0.5) return '–'; const r = snowRange(v, d.d); return `${fmt(v)} cm${r ? `<br><span class="faint">(${fmt(r[0])}–${fmt(r[1])})</span>` : ''}`; };
  const name = d => new Intl.DateTimeFormat(getLang(), { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(d.date + 'T12:00Z'));
  const row = (t, fn) => `<tr><td>${t}</td>${days.map(d => `<td class="num">${fn(d)}</td>`).join('')}</tr>`;
  const when = new Intl.DateTimeFormat(getLang(), { weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' }).format(new Date(s.time));
  box.innerHTML = `<div class="card"><h3>${L('La météo sur cette piste', 'The weather on this run')}</h3><div class="tablewrap"><table class="data fc"><thead><tr><th></th>${days.map(d => `<th>${esc(name(d))}</th>`).join('')}</tr></thead><tbody>
    ${row(L('Temps', 'Sky'), d => WX_TEXT(wxAt(f, d, mid)))}
    ${row(`${L('Température, départ', 'Temperature, top')} <span class="faint">${fmt(r.top)} m</span>`, d => rng(d, r.top))}
    ${row(`${L('Température, arrivée', 'Temperature, bottom')} <span class="faint">${fmt(r.bottom)} m</span>`, d => rng(d, r.bottom))}
    ${row(L('Neige fraîche, départ', 'Fresh snow, top'), d => cm(at(d.cm, r.top), d))}
    ${row(L('Neige fraîche, arrivée', 'Fresh snow, bottom'), d => cm(at(d.cm, r.bottom), d))}
    ${days.some(d => d.peak !== undefined) ? row(L('Rafales, haut du domaine', 'Gusts, top of the area'), d => (d.peak === undefined ? '–' : `${fmt(Math.round(d.peak / 5) * 5)} km/h`)) : ''}
    ${row(L('Rafales, village', 'Gusts, village'), d => `${fmt(Math.round(d.gust / 5) * 5)} km/h`)}
    </tbody></table></div><p class="note">${L('Températures minimale et maximale entre 9 h et 17 h ; neige fraîche sur la journée entière, avec entre parenthèses la fourchette fiable 8 fois sur 10. Moyenne des modèles, corrigée à l’aide des postes de mesure, calculée {0}.', 'Lowest and highest temperature between 9:00 and 17:00; fresh snow over the whole day, in brackets the range that holds 8 times in 10. Model average corrected with the stations, computed {0}.', when)} <a href="${ROOT}${getLang() === 'fr' ? '' : getLang() + '/'}${v.id}/">${L('Météo complète : {0}', 'Full weather: {0}', esc(v.name))} →</a></p></div>`;
  box.hidden = false;
}
const pctRank = (r, f) => { const pool = D.named.filter(x => x.colour === r.colour && x.len >= 150); return Math.round(pool.filter(x => f(x) < f(r)).length / Math.max(1, pool.length - 1) * 100); };
let runShown = null;
// a point on the map goes along with the reader on the run's profile. On a village page the map belongs to the page: one.js listens
const spotOnMap = ll => (ONE ? document.dispatchEvent(new CustomEvent('run-spot', { detail: ll })) : mapApi?.point(ll));
function followRun(r, P) {
  let line, at = null, asked = false; // the network is fetched when the reader first touches the profile
  const put = () => { if (runShown === r.id || at === null) spotOnMap(at === null || !line ? null : pointAt(line, at)); };
  return d => {
    at = d; if (line !== undefined || d === null) return put();
    if (asked) return; asked = true;
    load('graph.json').then(g => { line = runLine(g, r, P); put(); }).catch(e => { line = null; console.warn('run line', e); });
  };
}
async function runPage(id) {
  const r = D.byId.get(id); if (!r) throw new Error('no run ' + id);
  const [profiles, famous] = await Promise.all([load('profiles.json'), load('famous.json')]);
  const P = profiles[r.id]; runShown = r.id;
  const cs = D.colourStats[r.colour];
  const rng = D.meta.colourRange?.[r.colour];
  const sw = sunWord(r);
  const steeperThan = r.colour in D.colourStats && !r.liaison ? pctRank(r, x => x.slope.s100) : null;
  const pillsHtml = [
    `<span class="pill">${dot(r.colour)}${r.liaison ? L('liaison', 'link') : colourName(r.colour, true)}</span>`,
    `<span class="pill">${esc(resortName(r.resort))}</span>`,
    r.sector ? `<span class="pill">${L('secteur', 'sector')} ${esc(r.sector)}</span>` : '',
    r.flag > 0 ? `<span class="pill hard">${L('plus dure que sa couleur', 'harder than its colour')}</span>` : r.flag < 0 ? `<span class="pill easy">${L('plus facile que sa couleur', 'easier than its colour')}</span>` : '',
    r.lit ? `<span class="pill">${L('éclairée', 'floodlit')}</span>` : '', r.colour === 'off' ? `<span class="pill warn">${L('non damée, non sécurisée', 'not groomed, not patrolled')}</span>` : '',
    r.looseEnd ? `<span class="pill warn" title="${L('La fin de cette piste ne rejoint rien sur OSM (lacune probable de la carte)', 'This run’s end joins nothing on OSM (probably a map gap)')}">${L('connexion incertaine (OSM)', 'uncertain connection (OSM)')}</span>` : '',
  ].join('');
  // neither OpenStreetMap nor the resort's list says that it is a groomed, patrolled run: a black, or a run whose name says so
  const ask = r.colour !== 'off' && !r.liaison && (/sometimes groomed|parfois damée|non damée|itin[ée]raire|skiroute|freeride|ungroomed|nicht präpariert/i.test(r.name || '') || ['extreme', 'freeride'].includes(r.d) || (r.colour === 'black' && !r.groomed && !r.official));
  const linkList = (arr, kind) => arr.length ? `<ul class="links">${arr.map(([lid, d]) => `<li>${liftIco}<span>${esc(liftLabel(lid))}</span><small>${d < 30 ? L('directement', 'directly') : L('{0} de piste', '{0} of skiing', len(d))}</small></li>`).join('')}</ul>` : `<p class="note">${kind}</p>`;
  const runList = ids => ids.map(i => D.byId.get(i)).filter(Boolean).map(x => `<li>${dot(x.colour, x.id)}<a href="${runUrl(x.id)}">${esc(runName(x))}</a><small>${len(x.len)}</small></li>`).join('');
  const hard = `<div class="card"><h3>${L('Difficulté', 'Difficulty')}</h3>
      <div class="scorebar">${rng ? `<i class="rng" style="left:${rng[0] * 10}%;width:${(rng[1] - rng[0]) * 10}%"></i>` : ''}<i class="mk" style="left:${r.score * 10}%"><b class="t">${fmt(r.score, 1)}</b></i><div class="ticks"><span>0</span><span>5</span><span>10</span></div></div>
      <p style="margin:0;font-size:14px">${r.liaison ? '' : steeperThan !== null ? L('Son passage le plus raide dépasse celui de <b>{0} %</b> des {1} du domaine.', 'Its steepest pitch is steeper than that of <b>{0} %</b> of the area’s {1}.', steeperThan, colourPlural(r.colour)) : ''}</p>
      <dl class="kv" style="margin-top:12px">
        <dt>${L('Part au-dessus de 15°', 'Share above 15°')}</dt><dd>${pct(r.share[15])}</dd><dt>${L('au-dessus de 25°', 'above 25°')}</dt><dd>${pct(r.share[25])}</dd><dt>${L('au-dessus de 30°', 'above 30°')}</dt><dd>${pct(r.share[30])}</dd><dt>${L('au-dessus de 35°', 'above 35°')}</dt><dd>${pct(r.share[35])}</dd>
        <dt>${L('Régularité', 'Evenness')}</dt><dd>${r.regularity < 3 ? L('très régulière', 'very even') : r.regularity < 5 ? L('assez régulière', 'fairly even') : L('variée', 'varied')} <span class="faint">(σ ${fmt(r.regularity, 1)}°)</span></dd>
        <dt>${L('Sinuosité', 'Winding')}</dt><dd>× ${fmt(r.sinuosity, 2)}</dd>
      </dl>
      <p class="note">${L('Bande claire : plage habituelle d’une ', 'Light band: usual range for a ')}${colourName(r.colour)}. ${L('L’indice ne tient compte que de la pente, pas de la largeur, des bosses, de la glace ni de l’affluence.', 'The index only sees slope: not width, moguls, ice or crowds.')} ${slopeFeel(r.slope.s100)[0].toUpperCase() + slopeFeel(r.slope.s100).slice(1)} ${L('dans sa partie la plus raide.', 'at its steepest.')}</p></div>`; // beside the profile in the panel; on the run's own page the map stands there
  (ONE ? $('#run-body') : app).innerHTML = `<div class="wrap">
  <div class="runhead"><div class="flag ${r.colour}" style="--c:var(--${r.colour === 'unknown' ? 'ink-3' : r.colour})">${flagIco}</div>
    <div style="flex:1;min-width:240px"><div class="sh"><h1>${esc(runName(r))}</h1><span class="kicker">${L('Fiche piste', 'Run card')}</span></div><div class="meta"><span id="run-open" hidden></span>${pillsHtml}</div>${ask ? `<p class="askline">${L('Rien ne confirme que cette piste est damée et surveillée : demandez au service des pistes.', 'Not confirmed as groomed or patrolled: ask the ski patrol.')}</p>` : ''}</div>
    <div class="startfinish"><div><i>START</i><br>${fmt(r.top)} m</div><span class="faint">→</span><div><i>${L('ARRIVÉE', 'FINISH')}</i><br>${fmt(r.bottom)} m</div></div></div>
  <p class="summary">${summary(r)}</p>
  <section class="section"><div class="board">
    <div><span>${L('Longueur', 'Length')}</span><b>${r.len >= 1000 ? fmt(r.len / 1000, 2) + '<small>km</small>' : fmt(r.len) + '<small>m</small>'}</b><em>${L('le long de la pente', 'along the slope')} ${len(r.len3d)}</em></div>
    <div><span>${L('Dénivelé', 'Vertical drop')}</span><b>${fmt(r.drop)}<small>m</small></b><em>${fmt(r.top)} → ${fmt(r.bottom)} m</em></div>
    <div><span>${L('Pente moyenne', 'Mean slope')}</span><b>${deg(r.slope.mean)}</b><em>${degPct(r.slope.mean)} · ${L('médiane', 'median')} ${deg(r.slope.median)}</em></div>
    <div><span>${L('Le plus raide (100 m)', 'Steepest 100 m')}</span><b>${deg(r.slope.s100)}</b><em>${degPct(r.slope.s100)} · 50 m : ${deg(r.slope.s50)}</em></div>
    <div><span>${L('Durée', 'Time')}</span><b class="t">${dur(r.time.relax)}</b><em>${L('tranquille', 'relaxed')} · ${L('sportif', 'sporty')} ${dur(r.time.sport)}</em></div>
    <div><span>${L('Indice de difficulté', 'Difficulty index')}</span><b>${fmt(r.score, 1)}<small>/10</small></b><em>${L('calculé sur la pente', 'computed from slope')}</em></div>
  </div></section>
  <section class="section" id="run-fc" hidden></section>
  <section class="grid g21">
    <div class="card"><h3>${L('Profil de la piste', 'Run profile')}</h3><div class="chart" id="c-prof"></div><div class="scale" id="c-scale"></div>
      <p class="note">${L('Couleur = pente sur 50 m, mesurée dans le sens de la descente. INT 1–3 : points intermédiaires à 25, 50 et 75 % de la longueur ; cercle : début du passage de 100 m le plus raide.', 'Colour = slope over 50 m, measured in the direction of travel. INT 1–3: split points at 25, 50 and 75 % of the length; circle: start of the steepest 100 m.')}
      ${r.walls.length === 1 ? L(' 1 mur (≥ 25° sur au moins 30 m).', ' 1 steep pitch (≥ 25° over at least 30 m).') : r.walls.length ? L(' {0} murs (≥ 25° sur au moins 30 m).', ' {0} steep pitches (≥ 25° over at least 30 m).', r.walls.length) : ''}
      ${r.flats.length === 1 ? L(' 1 replat de plus de 60 m (moins de 2,5°) : gardez de la vitesse.', ' 1 flat stretch over 60 m (under 2.5°): keep your speed.') : r.flats.length ? L(' {0} replats de plus de 60 m (moins de 2,5°) : gardez de la vitesse.', ' {0} flat stretches over 60 m (under 2.5°): keep your speed.', r.flats.length) : ''}</p></div>
    ${ONE ? hard : `<div class="card"><h3>${L('Sur la carte', 'On the map')}</h3><div class="minimap" id="mini"></div></div>`}
  </section>
  <section class="grid g3 section">
    <div class="card"><h3>${L('Répartition des pentes', 'Slope distribution')}</h3><div class="chart" id="c-hist"></div><p class="note">${L('Part de la longueur par classe de 5°. Pointillé : la ', 'Share of the length per 5° class. Dotted: the typical ')}${colourName(r.colour)} ${L('typique du domaine.', 'of the area.')}</p></div>
    <div class="card"><h3>${L('Soleil', 'Sun')}</h3><div style="display:flex;gap:14px;align-items:center"><div id="c-comp"></div><div style="font-size:14px"><b>${L('Orientée', 'Faces')} ${aspectName(r.aspect8)}</b><br><span class="muted">${sw.t}</span><br><span class="muted">${L('matin', 'morning')} ${r.sun.am} % · ${L('après-midi', 'afternoon')} ${r.sun.pm} %</span></div></div><div class="chart" id="c-sun" style="margin-top:8px"></div><p class="note">${L('Part de la piste au soleil direct par ciel clair, le 15 du mois (heure locale), ombre des crêtes comprise.', 'Share of the run in direct sun on a clear day, the 15th of each month (local time), ridge shadows included.')}</p></div>
    <div class="card"><h3>${L('Neige', 'Snow')}</h3><div class="snowdots" aria-label="${r.snow.idx}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= r.snow.idx ? 'on' : ''}"></i>`).join('')}</div>
      <p style="font-size:14px">${[L('Enneigement fragile', 'Fragile snow cover'), L('Enneigement plutôt fragile', 'Rather fragile snow cover'), L('Enneigement moyen', 'Average snow cover'), L('Enneigement plutôt sûr', 'Rather reliable snow cover'), L('Enneigement très sûr', 'Very reliable snow cover')][r.snow.idx - 1]}.
      ${L('Compte tenu de son ensoleillement, le bas de la piste ({0} m) se comporte comme un terrain plat à <b>{1} m</b>.', 'The lower part ({0} m) behaves like flat ground at <b>{1} m</b> once its sun exposure is accounted for.', fmt(r.snow.zLow), fmt(r.snow.effZ))}</p>
      ${r.melt ? `<p style="font-size:14px">${L('Au printemps, la neige y disparaît d’habitude vers le', 'In spring the snow usually disappears around')} <b>${doyDate(r.melt.doy)}</b> <span class="muted">(${doyDate(r.melt.min)} – ${doyDate(r.melt.max)}, ${r.melt.n} ${L('printemps', 'springs')})</span>.</p>` : ''}
      <div id="snow-now"></div>
      <p class="note">${L('Indice donné à titre indicatif (altitude et soleil d’hiver) : sur le terrain, la neige de culture et le damage changent beaucoup les choses. Fonte : images Sentinel-2.', 'Indicative index (elevation and winter sun); snowmaking and grooming change a lot in reality. Melt-out: Sentinel-2 images.')}</p></div>
  </section>
  <section class="grid g2 section">
    ${ONE ? '' : hard}
    <div class="card"><h3>${L('Comment y aller, et après ?', 'How to get there, and then?')}</h3>
      <div class="caps" style="margin:6px 0 2px">${L('Pour rejoindre le départ', 'To reach the start')}</div>${linkList(r.access, L('Aucune remontée trouvée (lacune possible de la carte).', 'No lift found upstream (possible map gap).'))}
      <div class="caps" style="margin:12px 0 2px">${L('En bas de la piste', 'At the bottom')}</div>${linkList(r.below, L('Pas de remontée à proximité de l’arrivée.', 'No lift near the finish.'))}
      ${r.next.length ? `<div class="caps" style="margin:12px 0 2px">${L('Pistes qui suivent', 'Runs that follow')}</div><ul class="links">${runList(r.next)}</ul>` : ''}
      ${r.prev.length ? `<div class="caps" style="margin:12px 0 2px">${L('Pistes qui y mènent', 'Runs that lead here')}</div><ul class="links">${runList(r.prev)}</ul>` : ''}</div>
  </section>
  ${r.liaison ? '' : `<section class="grid g2 section">
    <div class="card"><h3>${L('Pistes qui lui ressemblent', 'Similar runs')}</h3><ol class="results">${similar(r).map((x, i) => `<li>${bib(i + 1)}<div class="who">${runA(x)}<small>${rs(x.resort)} · ${len(x.len)} · ${fmt(x.drop)} m</small></div><div class="val">${deg(x.slope.s100)}</div><div class="gap"></div></li>`).join('')}</ol><p class="note">${L('D’après la longueur, le dénivelé, la pente et le soleil. Valeur : pente des 100 m les plus raides.', 'By length, drop, slope and sun. Value: steepest 100 m.')}</p></div>
    <div class="card"><h3>${L('Face aux pistes mythiques', 'Against legendary runs')}</h3><div class="caps">${L('Dénivelé (m)', 'Vertical drop (m)')}</div><div class="chart" id="c-fam1"></div><div class="caps" style="margin-top:10px">${L('Le plus raide sur 100 m (°)', 'Steepest 100 m (°)')}</div><div class="chart" id="c-fam2"></div><p class="note">${L('Même calcul (OSM + relief IGN) pour les pistes célèbres, dont certaines sont incomplètes sur OSM.', 'Same computation (OSM + IGN terrain) for the famous runs; some are incomplete in OSM.')}</p></div>
  </section>`}
  <p class="note">${L('Source : ', 'Source: ')}${r.official === 'line' ? L('tracé du plan officiel {0} (Lumiplan), absent d’OpenStreetMap', 'line from the official {0} map (Lumiplan), missing from OpenStreetMap', T(A.official.of)) + (r.osm.length ? ' · ' : '') : ''}${r.osm.slice(0, 8).map(o => `<a href="https://www.openstreetmap.org/way/${o}">OSM ${o}</a>`).join(' · ')} — ${L('une erreur ? corrigez la carte OpenStreetMap, le site suivra.', 'a mistake? fix the OpenStreetMap map and the site will follow.')}</p>
  </div>`;
  snowNow(r, P);
  runStatus().then(st => {
    const p = $('#run-open'), k = st?.of(r.id); if (!p || runShown !== r.id) return;
    if (!k) { if (st?.running && r.name && !r.liaison) { p.className = 'pill warn'; p.hidden = false; p.textContent = L('État inconnu', 'State not known'); } return; }
    p.className = `pill st ${k}`; p.hidden = false; p.textContent = `${statusWord(k)[0].toUpperCase()}${statusWord(k).slice(1)} · ${st.when}`;
    p.title = L('État donné par la station à ce moment-là ; il peut changer dans la journée.', 'As reported by the resort at that time; it can change during the day.');
  });
  if (P) { C.profile($('#c-prof'), P, { walls: r.walls, s100at: r.slope.s100at, onMove: followRun(r, P) }); C.slopeScale($('#c-scale')); }
  const ref = r.colour in D.colourStats ? (() => { const pool = D.named.filter(x => x.colour === r.colour && x.len >= 150); return r.hist.map((_, i) => pool.reduce((t, x) => t + x.hist[i], 0) / pool.length); })() : null;
  C.slopeHist($('#c-hist'), r.hist, ref);
  C.compass($('#c-comp'), r.aspect, r.aspectStrength); C.sunGrid($('#c-sun'), r.sun.grid, D.meta.months, D.meta.hours);
  if (!r.liaison) {
    const fam = famous.filter(f => f.len >= 500);
    C.bars($('#c-fam1'), [{ label: runName(r), v: r.drop, hl: true }, ...fam.map(f => ({ label: `${f.name} (${f.resort})`, v: f.drop }))]);
    C.bars($('#c-fam2'), [{ label: runName(r), v: r.slope.s100, hl: true }, ...fam.map(f => ({ label: `${f.name} (${f.resort})`, v: f.slope.s100 }))], { unit: '°' });
  }
  if (ONE) return;
  const mini = createMap($('#mini'), { mini: true, onClick: openRun, onReady: api => { api.focus(r.id, 40); api.filter(p => p.id === r.id || true); } });
  mapApi = mini;
}

// ---------- rankings ----------
const RANKINGS = [
  { k: 'longest', t: () => L('Les plus longues', 'Longest'), v: r => r.len, f: r => len(r.len), gap: (a, b) => `−${len(a - b)}` },
  { k: 'drop', t: () => L('Plus grand dénivelé', 'Biggest drop'), v: r => r.drop, f: r => `${fmt(r.drop)} m`, gap: (a, b) => `−${fmt(a - b)} m` },
  { k: 'steep', t: () => L('Les plus raides', 'Steepest'), v: r => r.slope.s100, f: r => deg(r.slope.s100, 1), gap: (a, b) => `−${fmt(a - b, 1)}°`, note: () => L('Passage de 100 m le plus raide.', 'Steepest 100 m section.') },
  { k: 'beginner', t: () => L('Pour débuter', 'For beginners'), pool: r => ['green', 'blue'].includes(r.colour) && r.len >= 300 && r.flats.length <= 1, v: r => -r.score - r.slope.s100 / 10, f: r => `${fmt(r.score, 1)}/10`, gap: () => '', note: () => L('Vertes et bleues de plus de 300 m, les plus douces d’abord, sans trop de replats. Valeur : indice de difficulté.', 'Greens and blues over 300 m, gentlest first, without many flat stretches. Value: difficulty index.') },
  { k: 'sunny', t: () => L('Les plus ensoleillées', 'Sunniest'), pool: r => r.len >= 300, v: r => winterSun(r), f: r => `${fmt(winterSun(r), 1)} h`, gap: (a, b) => `−${fmt(a - b, 1)} h`, note: () => L('Heures de soleil quotidiennes par ciel clair, de décembre à février.', 'Hours of sun on a clear day, December to February.') },
  { k: 'shady', t: () => L('Les plus à l’ombre', 'Shadiest'), pool: r => r.len >= 300, v: r => -winterSun(r), f: r => `${fmt(winterSun(r), 1)} h`, gap: () => '', note: () => L('Bonne neige froide, mais il fait frais.', 'Good cold snow, but chilly.') },
  { k: 'snow', t: () => L('Neige la plus sûre', 'Most reliable snow'), pool: r => r.len >= 300, v: r => r.snow.effZ, f: r => `${'●'.repeat(r.snow.idx)} · ${L('arrivée', 'bottom')} ${fmt(r.bottom)} m`, gap: () => '', note: () => L('Pistes de plus de 300 m. Classement selon l’altitude du bas de la piste, corrigée de l’ensoleillement : une piste à l’ombre garde sa neige comme si elle était plus haut. Valeur : indice de neige (1–5) et altitude réelle d’arrivée.', 'Runs over 300 m. Ranked by the elevation of the lower part, corrected for sun: a shaded run keeps its snow as if it were higher. Value: snow index (1–5) and real bottom elevation.') },
  { k: 'even', t: () => L('Les plus régulières', 'Most even'), pool: r => r.len >= 800, v: r => -r.regularity, f: r => `σ ${fmt(r.regularity, 1)}°`, gap: () => '', note: () => L('Pistes de plus de 800 m à la pente la plus constante : idéales pour enchaîner les virages.', 'Over 800 m, slope varies least: ideal for linking turns.') },
  { k: 'melt', t: () => L('Dernières à fondre', 'Latest melt-out'), pool: r => !!r.melt, v: r => r.melt.doy, f: r => doyDate(r.melt.doy), gap: () => '', note: () => L('Date habituelle de disparition de la neige au printemps (Sentinel-2).', 'Usual date when the snow disappears in spring (Sentinel-2).') },
];
function rankings(q) {
  const k = q.get('t') || 'longest'; const col = q.get('c') || ''; const res = q.get('r') || '';
  const R = RANKINGS.find(x => x.k === k) || RANKINGS[0];
  const pool = D.named.filter(r => r.colour !== 'unknown' && (k === 'steep' || r.colour !== 'off') && (!R.pool || R.pool(r)) && (!col || r.colour === col) && (!res || r.resort === res) && r.len >= 100);
  const list = pool.sort((a, b) => R.v(b) - R.v(a)).slice(0, 25);
  const url = o => '#/classements?' + new URLSearchParams({ t: k, c: col, r: res, ...o });
  // surprises: hardest and easiest of each colour
  const surprise = COLOURS.map(c => { const p = D.named.filter(r => r.colour === c && r.len >= 250).sort((a, b) => b.score - a.score); return { c, hard: p[0], easy: p.at(-1) }; });
  app.innerHTML = `<div class="wrap section"><div class="sh"><h1>${L('Le classement des pistes', 'The run standings')}</h1><span class="kicker">${L('Classements', 'Rankings')}</span></div>
  <p class="lead">${RES ? L('Comme un tableau de résultats : quelle piste est la plus longue, la plus raide, la plus ensoleillée ? Filtrez par couleur ou par station.', 'Like a results board: which run is the longest, the steepest, the sunniest? Filter by colour or resort.') : L('Comme un tableau de résultats : quelle piste est la plus longue, la plus raide, la plus ensoleillée ? Filtrez par couleur ou par secteur.', 'Like a results board: which run is the longest, the steepest, the sunniest? Filter by colour or sector.')}</p>
  <div class="tabs" style="margin-top:16px">${RANKINGS.filter(x => x.k !== 'melt' || D.named.some(r => r.melt)).map(x => `<button data-k="${x.k}" class="${x.k === k ? 'on' : ''}">${x.t()}</button>`).join('')}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><div class="seg" id="fc"><button data-c="" class="${!col ? 'on' : ''}">${L('Toutes', 'All')}</button>${COLOURS.map(c => `<button data-c="${c}" class="${col === c ? 'on' : ''}">${dot(c)} ${colourName(c, true)}</button>`).join('')}</div>
  <select id="fr"><option value="">${RES ? L('Toutes les stations', 'All resorts') : L('Tous les secteurs', 'All sectors')}</option>${D.resorts.map(r => `<option value="${r.id}" ${res === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
  <div class="card"><ol class="results">${list.map((r, i) => `<li>${bib(i + 1)}<div class="who">${runA(r)}<small>${rs(r.resort)}${r.sector ? ' · ' + esc(r.sector) : ''}</small></div><div class="val">${R.f(r)}</div><div class="gap">${i ? R.gap(R.v(list[0]), R.v(r)) : ''}</div></li>`).join('') || `<li class="empty">${L('Aucune piste.', 'No run.')}</li>`}</ol>${R.note ? `<p class="note">${R.note()}</p>` : ''}</div>
  </div>
  <section class="wrap section"><div class="sh"><h2>${L('Plus dures, ou plus faciles, que leur couleur', 'Harder, or easier, than their colour')}</h2><span class="kicker">${L('Surprises', 'Surprises')}</span></div>
  <p class="lead">${L('L’indice de difficulté ne tient compte que de la pente. Voici les pistes qui sortent du lot dans chaque couleur.', 'The difficulty index only looks at slope. These runs stand out within each colour.')}</p>
  <div class="grid g4" style="margin-top:14px">${surprise.map(s => `<div class="card"><div class="caps">${dot(s.c)} ${colourPlural(s.c)}</div>
    ${s.hard ? `<p style="margin:10px 0 4px">${L('La {0} la plus dure', 'The hardest {0}', colourName(s.c))}</p><div style="font-weight:800">${runA(s.hard)}</div><div class="muted num" style="font-size:13px">${rs(s.hard.resort)} · ${fmt(s.hard.score, 1)}/10 · ${deg(s.hard.slope.s100)}</div>` : ''}
    ${s.easy && s.easy !== s.hard ? `<p style="margin:12px 0 4px">${L('La {0} la plus facile', 'The easiest {0}', colourName(s.c))}</p><div style="font-weight:800">${runA(s.easy)}</div><div class="muted num" style="font-size:13px">${rs(s.easy.resort)} · ${fmt(s.easy.score, 1)}/10 · ${deg(s.easy.slope.s100)}</div>` : ''}</div>`).join('')}</div></section>`;
  $$('.tabs button').forEach(b => b.onclick = () => { location.href = url({ t: b.dataset.k }); });
  $$('#fc button').forEach(b => b.onclick = () => { location.href = url({ c: b.dataset.c }); });
  $('#fr').onchange = e => { location.href = url({ r: e.target.value }); };
}

// ---------- routes ----------
let G = null;
const stepIco = s => (s.kind === 'lift' ? liftIco : dot(D.byId.get(s.ref)?.colour || 'unknown', s.ref));
function routeFeatures(rt) {
  return rt.edges.map(i => ({ type: 'Feature', properties: { k: G.edges[i][2] }, geometry: { type: 'LineString', coordinates: G.geom[i] } }));
}
const routeLine = rt => (rt.line ||= routeLineOf(G, rt.edges));
// The profile of a route: each run's own LiDAR profile between the two heights where the route takes it, stretched to the length skied, so that the
// slopes are the real ones; a run whose profile does not fit (a branch) keeps one straight line between its junctions, without a slope colour
function routeProfile(rt, profs = {}) {
  const P = [[0, G.nodes[G.edges[rt.edges[0]][0]][2], 0]], parts = []; let d = 0;
  for (const i of rt.edges) { const e = G.edges[i], last = parts.at(-1), z = G.nodes[e[1]][2]; if (last && e[2] === 0 && last.ref === e[3]) { last.len += e[4]; last.z1 = z; last.ends.push([last.len, z]); } else parts.push({ ref: e[2] === 0 ? e[3] : null, len: e[4], z0: G.nodes[e[0]][2], z1: z, ends: [[e[4], z]] }); }
  for (const s of parts) {
    const p = s.ref && profs[s.ref]; let q = null;
    if (p && s.len >= 60) {
      let a = 0, b = p.length - 1; p.forEach((x, k) => { if (Math.abs(x[1] - s.z0) < Math.abs(p[a][1] - s.z0)) a = k; }); b = a; for (let k = a; k < p.length; k++) if (Math.abs(p[k][1] - s.z1) < Math.abs(p[b][1] - s.z1)) b = k;
      const L0 = p[b][0] - p[a][0]; if (b - a >= 2 && L0 / s.len > 0.6 && L0 / s.len < 1.6 && Math.abs(p[a][1] - s.z0) < 25 && Math.abs(p[b][1] - s.z1) < 25) q = p.slice(a + 1, b + 1).map(x => [d + (x[0] - p[a][0]) * s.len / L0, x[1], x[2]]);
    }
    P.push(...(q || s.ends.map(([x, z], k) => { const [x0, z0] = k ? s.ends[k - 1] : [0, s.z0]; return [d + x, z, s.ref && x > x0 ? Math.max(0, Math.atan((z0 - z) / (x - x0)) * 180 / Math.PI) : 0]; }))); d += s.len;
  }
  return P;
}
const RUN_HEX = { green: '#1f9d5c', blue: '#2f74e0', red: '#e0383e', black: '#000' };
function routeBands(rt) { let d = 0; const out = []; for (const i of rt.edges) { const e = G.edges[i], c = e[2] === 0 ? RUN_HEX[D.byId.get(e[3])?.colour] || '#7b8894' : e[2] === 1 ? '#3a4754' : null, k = e[2] + '|' + e[3], last = out.at(-1); if (c && last?.[3] === k) last[1] += e[4]; else if (c) out.push([d, d + e[4], c, k]); d += e[4]; } return out; }
const capName = c => [null, L('verte', 'green'), L('bleue ou plus facile', 'blue or easier'), L('rouge ou plus facile', 'red or easier'), L('toutes couleurs', 'any colour')][c];
function stepsHtml(rt, max = 60) {
  const st = rt.steps; const cut = st.length > max;
  return `<ol class="splits">${st.slice(0, max).map(s => `<li class="${s.kind}"><span class="ico">${stepIco(s)}</span><span>${s.kind === 'lift' ? esc(liftLabel(s.ref)) : (() => { const r = D.byId.get(s.ref); return r ? `<a href="${runUrl(r.id)}">${esc(runName(r))}</a>` : ''; })()}</span><small>${s.kind === 'lift' ? '↑ ' + fmt(s.zTo) + ' m' : (D.byId.get(s.ref) ? colourName(D.byId.get(s.ref).colour) + ' · ' : '') + len(s.len) + ' · ' + fmt(s.zTo) + ' m'}</small></li>`).join('')}${cut ? `<li><span></span><span class="faint">… ${st.length - max} ${L('étapes de plus', 'more steps')}</span><small></small></li>` : ''}</ol>`;
}
function routeCard(id, kick, title, rt, desc) {
  if (!rt || !rt.edges?.length) return '';
  return `<div class="card routecard" id="rc-${id}"><div class="kicker ${kick}">${title[0]}</div><h3>${title[1]}</h3><p class="muted" style="margin:4px 0 0;font-size:14px">${desc}</p>
  <div class="board"><div><span>${L('Ski', 'Skiing')}</span><b>${fmt(rt.ski / 1000, 1)}<small>km</small></b></div><div><span>${L('Dénivelé', 'Drop')}</span><b>${fmt(rt.drop)}<small>m</small></b></div><div><span>${rt.lifts ? L('Durée', 'Time') : L('Durée', 'Time')}</span><b class="t">${dur(rt.time)}</b></div>${rt.lifts ? `<div><span>${L('Remontées', 'Lifts')}</span><b>${rt.lifts}</b></div>` : ''}</div>
  <div class="chart" data-prof="${id}"></div>
  ${rt.maybeLonger ? `<p class="warnline">⚠ ${L('La fin ne rejoint rien sur OpenStreetMap : la descente est peut-être plus longue (lacune de la carte, pas un cul-de-sac).', 'The end joins nothing on OpenStreetMap: the descent may well be longer (a map gap, not a dead end).')}</p>` : ''}
  <details style="margin-top:8px"><summary class="caps" style="cursor:pointer">${L('Étapes', 'Steps')} (${rt.steps.length})</summary>${stepsHtml(rt)}</details>
  <button class="btn" data-show="${id}" style="margin-top:10px">${L('Voir sur la carte', 'Show on the map')} ↑</button></div>`;
}
async function routesPage(asked) {
  const [routes, graph, profs] = await Promise.all([load('routes.json'), load('graph.json'), load('profiles.json').catch(() => ({}))]); G = joined(graph);
  const places = placesOf(G, D.lifts, routes.villages, (SITE.places || []).filter(p => p.kind === 'peak'), D.resorts);
  const placeById = new Map([...places.villages, ...places.summits, ...places.lifts].map(p => [p.id, p]));
  const options = on => [[RES ? L('Villages', 'Villages') : L('Bas des secteurs', 'Bottom of the sectors'), places.villages], [L('Sommets', 'Summits'), places.summits], [L('Haut des remontées', 'Tops of the lifts'), places.lifts]].filter(g => g[1].length)
    .map(([t, l]) => `<optgroup label="${t}">${l.map(p => `<option value="${p.id}" ${p.id === on ? 'selected' : ''}>${esc(p.name)} (${p.lift ? liftType(D.liftById.get(p.lift).type) + ', ' : ''}${m(p.z)})</option>`).join('')}</optgroup>`).join('');
  const first = places.villages.length > 1 ? places.villages : [...placeById.values()];
  const wish = k => (placeById.has(asked?.get(k)) ? asked.get(k) : null), level = +asked?.get('c');
  const pre = { from: wish('de') || first[0]?.id, to: wish('a') || (first[4] || first.at(-1))?.id, cap: level >= 1 && level <= 4 ? level : 2, asked: !!(wish('de') && wish('a')) };
  const R = {}; const reg = (id, rt) => { R[id] = rt; return id; };
  const vr = routes.villages.filter(v => !v.missing);
  const cards = [
    routeCard(reg('longest', routes.longest), '', [L('Record', 'Record'), L('La plus longue descente sans remontée', 'The longest descent without a lift')], routes.longest, L('Le plus long enchaînement de pistes qu’on puisse skier sans jamais reprendre une remontée.', 'The longest chain of runs you can ski without ever taking a lift.')),
    routeCard(reg('drop', routes.mostDrop), '', [L('Record', 'Record'), L('Le plus grand dénivelé d’une traite', 'The biggest drop in one go')], routes.mostDrop, L('De {0} m à {1} m sans remonter.', 'From {0} m down to {1} m without a lift.', fmt(routes.mostDrop.top), fmt(routes.mostDrop.bottom))),
    ...routes.byColour.map((rt, i) => routeCard(reg('cap' + (i + 1), rt), 'blue', [L('Par niveau', 'By level'), L('La plus longue descente — {0}', 'The longest descent — {0}', capName(i + 1))], rt, L('Sans jamais passer sur une piste plus difficile.', 'Never on a harder run.'))),
    routeCard(reg('tour', routes.tour), '', [L('Grand tour', 'Grand tour'), L('Le tour du domaine', 'The ski-area tour')], routes.tour, routes.tour ? (RES ? L('Départ et retour au front de neige de {0} en passant par {1}, par des pistes rouges ou plus faciles, au plus court.', 'Start and finish at the foot of the slopes in {0}, via {1}, on red or easier runs, the quickest way.', rs(routes.tour.order[0]), routes.tour.order.slice(1, -1).map(rs).join(', ')) : L('Départ et retour au bas de {0} (village) en passant par {1}, par des pistes rouges ou plus faciles, au plus court.', 'Start and finish at the bottom of {0} (village) via {1}, on red or easier runs, the quickest way.', rs(routes.tour.order[0]), routes.tour.order.slice(1, -1).map(rs).join(', '))) : ''),
    routeCard(reg('toureasy', routes.tourEasy), 'blue', [L('Grand tour', 'Grand tour'), L('Le tour en bleu', 'The blue tour')], routes.tourEasy, routes.tourEasy ? L('Le même principe sur des bleues et des vertes : {0}.', 'Same idea on blues and greens: {0}.', routes.tourEasy.order.map(rs).join(' → ')) : ''),
  ].join('');
  const vcards = vr.map(v => [routeCard(reg('vl-' + v.resort, v.longest), '', [rs(v.resort), RES ? L('La plus longue descente jusqu’au village', 'The longest descent to the village') : L('La plus longue descente jusqu’en bas du secteur', 'The longest descent to the bottom of the sector')], v.longest, RES ? L('Arrivée au front de neige ({0} m).', 'Finish at the foot of the slopes, in the village ({0} m).', fmt(v.longest?.bottom ?? v.at[2])) : L('Arrivée en bas du secteur ({0} m).', 'Finish at the bottom of the sector ({0} m).', fmt(v.longest?.bottom ?? v.at[2]))),
    v.easiest ? routeCard(reg('ve-' + v.resort, v.easiest), 'blue', [rs(v.resort), RES ? L('Redescendre au village le plus facilement', 'The easiest way back to the village') : L('Redescendre en bas le plus facilement', 'The easiest way back down')], v.easiest, L('Du haut de {0}, {1}.', 'From the top of {0}, on {1} runs.', liftLabel(v.easiest.fromLift), capName(v.easiest.cap))) : ''].join('')).join('');
  const missingTour = D.resorts.filter(r => routes.tour && !routes.tour.order.includes(r.id));
  app.innerHTML = `<div class="wrap section" style="padding-bottom:0"><div class="sh"><h1>${L('Calculateur d’itinéraire', 'Route planner')}</h1></div></div>
  <div class="wrap"><div class="card" id="planner">
    <div class="plan-form">
      <label><span>${L('De', 'From')}</span><select id="pf">${options(pre.from)}</select></label>
      <label><span>${L('Jusqu’à', 'To')}</span><select id="pt">${options(pre.to)}</select></label>
      <div class="seg" id="pc" role="group" aria-label="${L('Niveau', 'Level')}">${[1, 2, 3, 4].map(c => `<button data-c="${c}" aria-pressed="${c === pre.cap}" class="${c === pre.cap ? 'on' : ''}">${[null, dot('green'), dot('blue'), dot('red'), dot('black')][c]} ${[null, L('vert seulement', 'Green only'), L('jusqu’au bleu', 'Up to blue'), L('jusqu’au rouge', 'Up to red'), L('toutes', 'Any colour')][c]}</button>`).join('')}</div>
      <button class="btn primary" id="pgo">${L('Calculer', 'Plan')}</button></div><div id="pres" aria-live="polite"></div></div></div>
  <div class="wrap"><div class="minimap" id="rmap" style="height:min(56vh,520px)"></div><p class="note" id="rmap-note">${L('Trait plein : piste ; pointillé : remontée. Points jaunes : fins de piste qui ne rejoignent rien sur OpenStreetMap.', 'Solid: run; dotted: lift. Yellow dots: run ends that join nothing on OpenStreetMap.')}</p><div id="psteps"></div></div>
  <section class="wrap section"><div class="head"><div><div class="sh"><h2>${L('Les grandes descentes du domaine', 'The great descents of the area')}</h2></div></div></div><div class="grid g2">${cards}</div>
  ${missingTour.length ? `<p class="note">${L('Hors du tour : ', 'Not reached by the tour: ')}${missingTour.map(r => esc(r.name)).join(', ')} ${L('— sur OSM, les liaisons manquent ou ne se rejoignent pas (vérifier la carte).', '— on OSM the links are missing or do not join (map to check).')}</p>` : ''}</section>
  <section class="wrap section"><details class="card" id="vdesc"><summary><b>${RES ? L('Du sommet au front de neige', 'From the top to the village') : L('Du sommet au bas de chaque secteur', 'From the top to the bottom of each sector')}</b></summary><div class="grid g2" style="margin-top:12px">${vcards}</div></details></section>`;
  const q = await load('quality.json');
  const looseMarks = q.loose.filter(l => l.end).map(l => ({ type: 'Feature', properties: { k: 'loose' }, geometry: { type: 'Point', coordinates: l.at } }));
  const map = createMap($('#rmap'), { mini: true, onClick: openRun, onReady: api => { api.marks(looseMarks); if (R.plan) show('plan', false); } }); // no route on the map before one is asked for
  mapApi = map;
  let shown = null; // the route drawn on the map: only its own profile moves the point
  const show = (id, scroll = true) => {
    const rt = R[id]; if (!rt || !map.ready) return; shown = id; map.point(null); const f = routeFeatures(rt); const all = f.flatMap(x => x.geometry.coordinates);
    const ends = [{ type: 'Feature', properties: { k: 'start' }, geometry: { type: 'Point', coordinates: all[0] } }, { type: 'Feature', properties: { k: 'end' }, geometry: { type: 'Point', coordinates: all.at(-1) } }];
    map.route(f, [...looseMarks, ...ends]); map.fit([[Math.min(...all.map(p => p[0])), Math.min(...all.map(p => p[1]))], [Math.max(...all.map(p => p[0])), Math.max(...all.map(p => p[1]))]], 40);
    $$('.routecard').forEach(c => c.style.outline = c.id === 'rc-' + id ? '1px solid rgba(255,200,97,.5)' : '');
    if (scroll) $('#rmap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const draw = id => { const rt = R[id], el = $(`[data-prof="${id}"]`); if (el && !el.firstChild && rt?.edges?.length) C.profile(el, routeProfile(rt, profs), { splits: false, h: 200, bands: routeBands(rt), onMove: d => map.point(d === null || shown !== id ? null : pointAt(routeLine(rt), d)) }); };
  const folded = $('#vdesc'), inFold = id => folded.contains($(`[data-prof="${id}"]`)); // drawn when opened: a closed fold has no width
  Object.keys(R).filter(id => !inFold(id)).forEach(draw); folded.ontoggle = () => { if (folded.open) Object.keys(R).filter(inFold).forEach(draw); };
  $$('[data-show]').forEach(b => b.onclick = () => show(b.dataset.show));
  let cap = pre.cap;
  const setCap = c => { cap = c; $$('#pc button').forEach(x => { x.classList.toggle('on', +x.dataset.c === c); x.setAttribute('aria-pressed', String(+x.dataset.c === c)); }); };
  $$('#pc button').forEach(b => b.onclick = () => setCap(+b.dataset.c));
  const go = (scroll = true) => {
    const from = placeById.get($('#pf').value), to = placeById.get($('#pt').value), out = $('#pres'), list = $('#psteps'); list.innerHTML = '';
    history.replaceState(null, '', `#/itineraires?de=${from.id}&a=${to.id}&c=${cap}`); if (ONE) shown = location.hash.slice(2);
    const empty = text => { R.plan = null; map.point(null); map.route?.([], looseMarks); out.innerHTML = `<p class="warnline">${text}</p>`; }; // no old route left on the map
    if (from.id === to.id || from.nodes.some(n => to.nodes.includes(n))) return empty(L('Le départ et l’arrivée sont au même endroit.', 'Start and finish are the same place.'));
    // first a way on runs not reported closed, on the wished colour; else the usual way, said to be closed
    const isShut = id => !!ST?.isShut(id), usual = planRoute(G, from.nodes, to.nodes, cap), now = usual && planRoute(G, from.nodes, to.nodes, cap, isShut), rt = now || usual;
    if (!rt) return empty(L('Aucun trajet trouvé sur des pistes balisées : il n’y en a peut-être pas, ou une liaison manque sur la carte OSM.', 'No way found on marked runs: there may be none, or a link is missing on the OSM map.'));
    R.plan = rt;
    const names = l => l.map(id => { const r = D.byId.get(id); return r ? runA(r) : ''; }).join(', ');
    const runs = [...new Set(rt.steps.filter(s => s.kind === 'run').map(s => s.ref))], shut = runs.filter(isShut), unknown = ST?.running ? runs.filter(id => ST.isUnknown(id) && D.byId.get(id)?.name) : [];
    const avoided = now ? [...new Set(usual.steps.filter(s => s.kind === 'run' && isShut(s.ref)).map(s => s.ref))] : [];
    const state = shut.length ? `<p class="warnline"><b>${shut.length === 1 ? L('Impossible pour le moment : une piste de ce trajet est fermée ({0}).', 'Not possible now: one run on this route is closed ({0}).', ST.when) : L('Impossible pour le moment : {0} pistes de ce trajet sur {1} sont fermées ({2}).', 'Not possible now: {0} of the {1} runs on this route are closed ({2}).', shut.length, runs.length, ST.when)}</b> ${shut.length > 3 ? '' : names(shut) + '. '}${shut.length === 1 ? L('Voici le trajet habituel, quand elle est ouverte.', 'This is the usual route, when it is open.') : L('Voici le trajet habituel, quand elles sont ouvertes.', 'This is the usual route, when they are open.')}</p>`
      : [avoided.length ? L('Ce trajet évite des pistes fermées ({0}) : {1}.', 'This route keeps off closed runs ({0}): {1}.', ST.when, names(avoided)) : '', unknown.length ? L('État inconnu : {0}.', 'State not known: {0}.', names(unknown)) : ''].filter(Boolean).map(x => `<p class="warnline">${x}</p>`).join('');
    out.innerHTML = `${state}${rt.hard.length ? `<p class="warnline">${L('Impossible de s’en tenir à « {0} » : il faut aussi prendre {1} ({2}). Voici le trajet qui en demande le moins.', 'There is no route on “{0}” runs only: you also have to take {1} ({2}). This one has the least harder skiing.', capName(cap), names(rt.hard.map(h => h[0])), len(rt.hard.reduce((t, h) => t + h[1], 0)))}</p>` : ''}
    <div class="board"><div><span>${L('Ski', 'Skiing')}</span><b>${fmt(rt.ski / 1000, 1)}<small>km</small></b></div><div><span>${L('Dénivelé', 'Drop')}</span><b>${fmt(rt.drop)}<small>m</small></b></div><div><span>${L('Remontées', 'Lifts')}</span><b>${rt.lifts}</b></div><div><span>${L('Durée estimée', 'Estimated time')}</span><b class="t">${dur(rt.time)}</b></div></div>
    <div class="plan-acts"><button class="btn" id="pback">⇄ ${L('Voir le retour', 'See the way back')}</button><button class="btn" id="pcopy">${L('Copier le lien', 'Copy the link')}</button></div>`;
    list.innerHTML = `<div class="card"><h3>${esc(from.name)} → ${esc(to.name)}</h3><div class="chart" data-prof="plan"></div><details class="steps"><summary>${L('Piste par piste', 'Run by run')} (${rt.steps.length})</summary>${stepsHtml(rt, 80)}</details><p class="note">${L('Durée : ski à allure tranquille, remontées avec 3 min d’attente. Nous ne savons pas quelles remontées tournent : vérifiez sur place, avec l’heure des dernières montées.', 'Time: relaxed skiing, lifts with a 3-min wait. We do not know which lifts are running: check on site, with the time of the last one.')}</p></div>`;
    draw('plan');
    $('#pback').onclick = () => { $('#pf').value = to.id; $('#pt').value = from.id; go(false); };
    $('#pcopy').onclick = async e => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText(location.href); b.textContent = L('Lien copié', 'Link copied'); setTimeout(() => { b.textContent = was; }, 2000); } catch { prompt(L('Copier le lien', 'Copy the link'), location.href); } };
    show('plan', scroll);
  };
  $('#pgo').onclick = () => go(false);
  if (pre.asked) go(false);
}

// ---------- resorts ----------
function stations(q) {
  const sel = q.get('r') || D.resorts[0].id; const r = D.resortById.get(sel) || D.resorts[0];
  const rr = D.counted.filter(x => x.resort === r.id);
  const best = (f, fmtv, filter = () => true) => { const x = rr.filter(x => x.name && filter(x)).sort((a, b) => f(b) - f(a))[0]; return x ? `${runA(x)} <span class="muted num">${fmtv(x)}</span>` : '–'; };
  const sortK = q.get('s') || 'len';
  const cols = [['name', L('Piste', 'Run')], ['len', L('Longueur', 'Length')], ['drop', L('Dénivelé', 'Drop')], ['top', L('Départ', 'Top')], ['mean', L('Pente moy.', 'Mean slope')], ['s100', L('Max 100 m', 'Max 100 m')], ['score', L('Indice', 'Index')], ['sun', L('Soleil', 'Sun')], ['snow', L('Neige', 'Snow')]];
  const val = (x, k) => ({ name: x.name, len: x.len, drop: x.drop, top: x.top, mean: x.slope.mean, s100: x.slope.s100, score: x.score, sun: winterSun(x), snow: x.snow.idx }[k]);
  const sorted = [...rr].sort((a, b) => (sortK === 'name' ? a.name.localeCompare(b.name) : val(b, sortK) - val(a, sortK)));
  const ls = D.lifts.filter(l => l.resort === r.id);
  app.innerHTML = `<div class="wrap section"><div class="sh"><h1>${esc(r.name)}</h1><span class="kicker">${RES ? L('Stations', 'Resorts') : L('Secteurs', 'Sectors')}</span></div>
  <div class="tabs" style="margin-top:14px">${D.resorts.map(x => `<button data-r="${x.id}" class="${x.id === r.id ? 'on' : ''}">${esc(rs(x.id))}</button>`).join('')}</div>
  <div class="board"><div><span>${L('Pistes', 'Runs')}</span><b>${r.runs}</b></div><div><span>${L('Longueur', 'Length')}</span><b>${fmt(r.km, 1)}<small>km</small></b></div><div><span>${L('Altitudes', 'Elevations')}</span><b>${fmt(r.bottom)}–${fmt(r.top)}<small>m</small></b></div><div><span>${L('Remontées', 'Lifts')}</span><b>${r.lifts}</b></div>
    ${['green', 'blue', 'red', 'black'].map(c => `<div><span>${dot(c)} ${colourPlural(c)}</span><b>${r.byColour[c]?.n || 0}</b><em>${fmt(r.byColour[c]?.km || 0, 1)} km</em></div>`).join('')}</div>
  <div style="margin-top:12px" id="rbar"></div>
  <div class="grid g4 section">
    <div class="card"><div class="caps">${L('La plus longue', 'Longest')}</div><div style="margin-top:6px">${best(x => x.len, x => len(x.len))}</div></div>
    <div class="card"><div class="caps">${L('La plus raide', 'Steepest')}</div><div style="margin-top:6px">${best(x => x.slope.s100, x => deg(x.slope.s100), x => x.colour !== 'off')}</div></div>
    <div class="card"><div class="caps">${L('La plus ensoleillée', 'Sunniest')}</div><div style="margin-top:6px">${best(x => winterSun(x), x => fmt(winterSun(x), 1) + ' h', x => x.len >= 300)}</div></div>
    <div class="card"><div class="caps">${L('Pour débuter', 'For beginners')}</div><div style="margin-top:6px">${best(x => -x.score, x => fmt(x.score, 1) + '/10', x => ['green', 'blue'].includes(x.colour) && x.len >= 300)}</div></div>
  </div>
  <div class="card"><h3>${L('Toutes les pistes', 'All runs')}</h3><div class="tablewrap"><table class="data"><thead><tr>${cols.map(([k, t]) => `<th data-s="${k}">${t}${k === sortK ? ' ↓' : ''}</th>`).join('')}</tr></thead><tbody>
  ${sorted.map(x => `<tr><td>${runA(x)}</td><td>${len(x.len)}</td><td>${fmt(x.drop)} m</td><td>${fmt(x.top)} m</td><td>${deg(x.slope.mean)}</td><td>${deg(x.slope.s100)}</td><td>${fmt(x.score, 1)}</td><td>${fmt(winterSun(x), 1)} h</td><td>${'●'.repeat(x.snow.idx)}<span class="faint">${'●'.repeat(5 - x.snow.idx)}</span></td></tr>`).join('')}</tbody></table></div>${rr.some(x => !x.name) ? `<p class="note">${unnamedNote()}</p>` : ''}</div>
  <div class="card" style="margin-top:16px"><h3>${L('Remontées', 'Lifts')}</h3><div class="tablewrap"><table class="data"><thead><tr><th>${L('Nom', 'Name')}</th><th>${L('Type', 'Type')}</th><th>${L('Longueur', 'Length')}</th><th>${L('Dénivelé', 'Rise')}</th><th>${L('Haut', 'Top')}</th><th>${L('Durée', 'Ride')}</th></tr></thead><tbody>
  ${ls.sort((a, b) => b.zt - a.zt).map(l => `<tr><td>${liftIco} ${esc(l.name || '–')}</td><td>${liftType(l.type)}</td><td>${len(l.len)}</td><td>${fmt(l.zt - l.zb)} m</td><td>${fmt(l.zt)} m</td><td>${dur(l.time)}${l.dur ? '' : ' ≈'}</td></tr>`).join('')}</tbody></table></div><p class="note">${L('≈ : durée estimée (vitesse type), sinon durée indiquée sur OSM.', '≈: estimated ride time (typical speed), otherwise the OSM value.')}</p></div></div>`;
  C.colourBar($('#rbar'), r.byColour, r.km);
  $$('.tabs button').forEach(b => b.onclick = () => { location.href = '#/stations?r=' + b.dataset.r; });
  $$('th[data-s]').forEach(th => th.onclick = () => { location.href = `#/stations?r=${r.id}&s=${th.dataset.s}`; });
}

// ---------- compare ----------
async function compare(q) {
  const [profiles, famous] = await Promise.all([load('profiles.json'), load('famous.json')]);
  let ids = (q.get('ids') || '').split(',').filter(i => D.byId.has(i) || famous.some(f => 'f:' + f.id === i));
  if (!ids.length) { const l = [...D.named].sort((a, b) => b.len - a.len); const red = l.filter(r => r.colour === 'red').sort((a, b) => b.drop - a.drop)[0] || l[1]; ids = [l[0], red].filter(Boolean).map(r => r.id); } // areas with one named run or no red one
  const items = ids.map(i => (i.startsWith('f:') ? (() => { const f = famous.find(x => 'f:' + x.id === i); return { id: i, name: `${f.name} (${f.resort})`, colour: 'black', r: f, P: f.profile, famous: true }; })() : { id: i, name: runName(D.byId.get(i)), colour: D.byId.get(i).colour, r: D.byId.get(i), P: profiles[i] }));
  const setIds = a => { location.href = '#/comparer?ids=' + a.join(','); };
  const rows = [[L('Longueur', 'Length'), x => len(x.len)], [L('Dénivelé', 'Drop'), x => `${fmt(x.drop)} m`], [L('Départ', 'Top'), x => `${fmt(x.top)} m`], [L('Arrivée', 'Bottom'), x => `${fmt(x.bottom)} m`], [L('Pente moyenne', 'Mean slope'), x => deg(x.slope.mean)], [L('Max 100 m', 'Max 100 m'), x => deg(x.slope.s100)], [L('Max 50 m', 'Max 50 m'), x => deg(x.slope.s50)], [L('> 30°', '> 30°'), x => pct(x.share[30])], [L('Indice', 'Index'), x => `${fmt(x.score, 1)}/10`], [L('Soleil (déc.–fév.)', 'Sun (Dec–Feb)'), x => (x.sun ? `${fmt(winterSun(x), 1)} h` : '–')], [L('Orientation', 'Aspect'), x => aspectName(x.aspect8)]];
  app.innerHTML = `<div class="wrap section"><div class="sh"><h1>${L('Face à face', 'Head to head')}</h1><span class="kicker">${L('Comparer', 'Compare')}</span></div>
  <p class="lead">${L('Jusqu’à quatre pistes côte à côte, y compris des pistes célèbres d’autres stations.', 'Up to four runs side by side, including famous runs from other resorts.')}</p>
  <div class="card" style="margin-top:14px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${items.map((it, i) => `<span class="pill" style="border-color:${C.PALETTE[i]}">${dot(it.colour)}${esc(it.name)} <button data-rm="${i}" style="border:0;background:none;color:var(--ink-3);cursor:pointer">×</button></span>`).join('')}
    ${items.length < 4 ? `<div class="search" style="position:relative;flex:1 1 220px;max-width:320px"><input type="search" id="cq" placeholder="${L('Ajouter une piste…', 'Add a run…')}" style="width:100%"><div class="suggest" hidden></div></div>
    <select id="cf"><option value="">${L('+ piste célèbre', '+ famous run')}</option>${famous.map(f => `<option value="f:${f.id}">${esc(f.name)} (${esc(f.resort)})</option>`).join('')}</select>` : ''}</div>
  <div class="chart" id="c-ov" style="margin-top:14px"></div><div class="scale">${items.map((it, i) => `<span><i style="background:${C.PALETTE[i]}"></i>${esc(it.name)}</span>`).join('')}</div><p class="note">${L('Distance depuis le départ et dénivelé sous le départ.', 'Distance from the start and drop below the start.')}</p></div>
  <div class="card" style="margin-top:16px"><div class="tablewrap"><table class="data"><thead><tr><th></th>${items.map((it, i) => `<th style="color:${C.PALETTE[i]}">${esc(it.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([t, f]) => `<tr><td>${t}</td>${items.map(it => `<td>${f(it.r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
  C.overlay($('#c-ov'), items.filter(i => i.P).map((it, i) => ({ P: it.P, colour: C.PALETTE[items.indexOf(it)], dash: it.famous })));
  $$('[data-rm]').forEach(b => b.onclick = () => setIds(ids.filter((_, i) => i !== +b.dataset.rm)));
  if ($('#cq')) searchBox($('#cq'), $('#cq').nextElementSibling, r => setIds([...ids, r.id]));
  if ($('#cf')) $('#cf').onchange = e => { if (e.target.value) setIds([...ids, e.target.value]); };
}

// ---------- finder ----------
const FQ = { open: null, level: 'easy', sun: 'any', time: 'any', length: 'any', shape: 'any', resort: '' };
async function finder() {
  const st = await runStatus(), can = st?.running; FQ.open ??= can ? 'yes' : 'any'; // closed runs are left out unless asked for
  const qs = [
    ['level', L('Votre niveau', 'Your level'), [['first', L('Premiers jours', 'First days')], ['easy', L('À l’aise sur les bleues', 'Happy on blues')], ['good', L('À l’aise sur les rouges', 'Happy on reds')], ['expert', L('Rien ne me fait peur', 'Bring it on')]]],
    ['sun', L('Soleil ou ombre ?', 'Sun or shade?'), [['any', L('Peu importe', 'Either')], ['sun', L('Soleil', 'Sun')], ['shade', L('Ombre (neige froide)', 'Shade (cold snow)')]]],
    ['time', L('Quand ?', 'When?'), [['any', L('Peu importe', 'Any time')], ['am', L('Le matin', 'Morning')], ['pm', L('L’après-midi', 'Afternoon')]]],
    ['length', L('Longueur', 'Length'), [['any', L('Peu importe', 'Either')], ['long', L('Longue', 'Long')], ['short', L('Courte', 'Short')]]],
    ['shape', L('Style', 'Style'), [['any', L('Peu importe', 'Either')], ['even', L('Régulière, pour enchaîner', 'Even, to link turns')], ['varied', L('Variée, avec du relief', 'Varied, with some pitches')]]],
    ...(can ? [['open', L('Ouverte ?', 'Open?'), [['any', L('Peu importe', 'Either')], ['yes', L('Pas fermée {0}', 'Not closed {0}', st.when)]]]] : []),
  ];
  const range = { first: [0, 2.6], easy: [1.5, 4.8], good: [3.5, 7], expert: [5.5, 10] }[FQ.level];
  const cols = { first: ['green', 'blue'], easy: ['green', 'blue'], good: ['blue', 'red'], expert: ['red', 'black'] }[FQ.level];
  const scored = D.named.filter(r => r.len >= 200 && cols.includes(r.colour) && (!FQ.resort || r.resort === FQ.resort) && !(can && FQ.open === 'yes' && st.isShut(r.id))).map(r => {
    let s = 0; const why = []; if (can && st.of(r.id)) why.push(`<span class="st ${st.of(r.id)}">${statusWord(st.of(r.id))}</span>`);
    const mid = (range[0] + range[1]) / 2; s -= Math.abs(r.score - mid) * 1.2; if (r.score >= range[0] && r.score <= range[1]) why.push(L('à votre niveau', 'at your level')); else s -= 3;
    if (FQ.level === 'first' && r.flats.length) s -= 1.5 * r.flats.length;
    const ws = winterSun(r);
    if (FQ.sun === 'sun') { s += ws / 1.5; if (ws > 5) why.push(L('très ensoleillée', 'very sunny')); }
    if (FQ.sun === 'shade') { s += (8 - ws) / 1.5; if (ws < 3) why.push(L('à l’ombre', 'shaded')); }
    if (FQ.time === 'am') { s += r.sun.am / 25; if (r.sun.am > 60) why.push(L('soleil du matin', 'morning sun')); }
    if (FQ.time === 'pm') { s += r.sun.pm / 25; if (r.sun.pm > 60) why.push(L('soleil de l’après-midi', 'afternoon sun')); }
    if (FQ.length === 'long') { s += Math.log(r.len / 500) * 2; if (r.len > 1800) why.push(L('longue', 'long')); }
    if (FQ.length === 'short') s -= Math.log(r.len / 500) * 2;
    if (FQ.shape === 'even') { s -= r.regularity / 2; if (r.regularity < 3.5) why.push(L('régulière', 'even')); }
    if (FQ.shape === 'varied') { s += r.regularity / 2 + r.walls.length * 0.5; if (r.walls.length) why.push(L('quelques passages raides', 'a few steep pitches')); }
    return { r, s, why };
  }).sort((a, b) => b.s - a.s).slice(0, 8);
  app.innerHTML = `<div class="wrap section"><div class="sh"><h1>${L('Quelle piste pour vous ?', 'Which run for you?')}</h1><span class="kicker">${L('Trouver une piste', 'Find me a run')}</span></div>
  <p class="lead">${L('Répondez à quelques questions, nous cherchons parmi toutes les pistes du domaine.', 'Answer a few questions and we search every run of the area.')}</p>
  <div class="grid g12" style="margin-top:16px"><div class="card">
  ${qs.map(([k, t, opts]) => `<div class="q"><div>${t}</div><div class="seg" data-q="${k}">${opts.map(([v, lab]) => `<button data-v="${v}" class="${FQ[k] === v ? 'on' : ''}">${lab}</button>`).join('')}</div></div>`).join('')}
  <div class="q"><div>${RES ? L('Station', 'Resort') : L('Secteur', 'Sector')}</div><select id="fres"><option value="">${L('Toutes', 'All')}</option>${D.resorts.map(r => `<option value="${r.id}" ${FQ.resort === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
  <div class="q" style="margin-top:20px"><div>${L('Ou : une piste comme…', 'Or: a run like…')}</div><div class="search" style="position:relative"><input type="search" id="like" placeholder="${L('le nom d’une piste que vous aimez', 'a run you like')}" style="width:100%"><div class="suggest" hidden></div></div></div></div>
  <div class="card" id="fout"><h3>${L('Nos suggestions', 'Our picks')}</h3><ol class="results">${scored.map((x, i) => `<li>${bib(i + 1)}<div class="who">${runA(x.r)}<small>${rs(x.r.resort)} · ${len(x.r.len)} · ${fmt(x.r.score, 1)}/10</small><div class="why">${x.why.join(' · ') || summary(x.r)}</div></div><div class="val"></div><div class="gap"></div></li>`).join('') || `<li class="empty">${L('Aucune piste ne correspond.', 'No run matches.')}</li>`}</ol></div></div></div>`;
  $$('[data-q]').forEach(g => $$('button', g).forEach(b => b.onclick = () => { FQ[g.dataset.q] = b.dataset.v; finder(); }));
  $('#fres').onchange = e => { FQ.resort = e.target.value; finder(); };
  searchBox($('#like'), $('#like').nextElementSibling, r => {
    $('#fout').innerHTML = `<h3>${L('Comme', 'Like')} ${esc(runName(r))}</h3><ol class="results">${similar(r, D.named, 8).map((x, i) => `<li>${bib(i + 1)}<div class="who">${runA(x)}<small>${rs(x.resort)} · ${len(x.len)} · ${fmt(x.drop)} m · ${deg(x.slope.s100)}</small><div class="why">${summary(x)}</div></div><div class="val"></div><div class="gap"></div></li>`).join('')}</ol>`;
  });
}

// ---------- method ----------
async function method() {
  const q = await load('quality.json');
  const ex = [[8, L('piste de débutant, tapis', 'nursery slope')], [12, L('verte typique', 'typical green')], [17, L('bleue typique', 'typical blue')], [24, L('rouge typique', 'typical red')], [27, L('noire typique', 'typical black')], [35, L('très raide pour une piste', 'very steep for a run')]];
  app.innerHTML = `<div class="wrap section prose"><div class="sh"><h1>${L('D’où viennent les chiffres', 'Where the numbers come from')}</h1><span class="kicker">${L('Méthode', 'Method')}</span></div>
  <h3>${L('Degrés ou pourcentage ?', 'Degrees or percent?')}</h3>
  <p>${L('Les pentes sont données en degrés, avec le pourcentage entre parenthèses (100 % = 45°). Repères mesurés sur le domaine :', 'Slopes are given in degrees, with the percentage alongside (100 % = 45°). Benchmarks measured on the area:')}</p>
  <table class="data" style="max-width:520px"><tbody>${ex.map(([d, t]) => `<tr><td>${t}</td><td>${deg(d)}</td><td>${degPct(d)}</td></tr>`).join('')}</tbody></table>
  <h3>${L('Les pistes', 'The runs')}</h3>
  <p>${L('La référence est le plan officiel des pistes de <a href="{0}">{1}</a> (carte interactive Lumiplan) : seules les pistes qui y figurent sont gardées, avec leur nom et leur couleur officiels. Les tracés viennent d’OpenStreetMap ; une piste officielle absente d’OSM est dessinée d’après le tracé GPS du plan officiel quand il existe.', 'The reference is the official run map of <a href="{0}">{1}</a> (Lumiplan interactive map): only runs that appear on it are kept, with their official name and colour. Lines come from OpenStreetMap; an official run missing from OSM is drawn from the official map’s GPS line when there is one.', A.official.url, A.official.host)}</p>
  <p>${L('Tracés, couleurs et noms viennent d’OpenStreetMap (OSM). Les tronçons portant le même nom et la même couleur qui se touchent forment une piste ; quand une piste a des variantes, les chiffres suivent le plus long chemin de haut en bas. Les extrémités distantes de moins de 25 m sont raccordées ; les remontées sont reliées aux pistes à moins de 80 m de leurs gares. Une piste absente d’OSM n’apparaît pas ici, mais cela ne veut pas dire qu’elle n’existe pas. Les itinéraires hors-piste sont volontairement exclus.', 'Lines, colours and names come from OpenStreetMap (OSM). Touching pieces with the same name and colour form a run; when a run has variants, the numbers follow the longest top-to-bottom path. Ends less than 25 m apart are joined; lifts are linked to runs within 80 m of their stations. A run missing from OSM does not appear here, which does not mean it does not exist. Off-piste routes are left out on purpose.')}</p>
  <h3>${L('Le relief', 'The terrain')}</h3>
  <p>${(COUNTRY === 'FR' ? L('Altitudes : modèle numérique de terrain LiDAR HD de l’IGN (relevé laser, 50 cm), complété par le RGE ALTI là où il manque, échantillonné tous les ~1,8 m puis tous les 5 m le long de chaque piste. La pente est celle de la piste dans le sens de la descente, sur ±10 m : une route taillée dans un versant raide reste douce, comme pour le skieur.', 'Elevations: IGN LiDAR HD terrain model (laser survey, 50 cm), with the RGE ALTI where it is missing, sampled every ~1.8 m and then every 5 m along each run. The slope is the run’s own slope in the direction of travel, over ±10 m: a road cut into a steep hillside stays gentle, as it is for the skier.') : COUNTRY === 'AT' ? L('Altitudes : modèle numérique de terrain ALS DTM du BEV (relevé laser, 1 m), échantillonné tous les ~1,8 m puis tous les 5 m le long de chaque piste. La pente est celle de la piste dans le sens de la descente, sur ±10 m : une route taillée dans un versant raide reste douce, comme pour le skieur.', 'Elevations: the BEV’s ALS DTM terrain model (laser survey, 1 m), sampled every ~1.8 m and then every 5 m along each run. The slope is the run’s own slope in the direction of travel, over ±10 m: a road cut into a steep hillside stays gentle, as it is for the skier.') : COUNTRY === 'DE' ? L('Altitudes : tuiles de terrain Mapterhorn (modèles de terrain nationaux ouverts), échantillonnées tous les ~1,8 m puis tous les 5 m le long de chaque piste. La pente est celle de la piste dans le sens de la descente, sur ±10 m : une route taillée dans un versant raide reste douce, comme pour le skieur.', 'Elevations: Mapterhorn terrain tiles (open national terrain models), sampled every ~1.8 m and then every 5 m along each run. The slope is the run’s own slope in the direction of travel, over ±10 m: a road cut into a steep hillside stays gentle, as it is for the skier.') : COUNTRY === 'IT' ? L('Altitudes : modèle numérique de terrain laser de la Province de Bolzano (2,5 m) dans le Haut-Adige, TINITALY de l’INGV (10 m) ailleurs, échantillonné tous les ~1,8 m puis tous les 5 m le long de chaque piste. La pente est celle de la piste dans le sens de la descente, sur ±10 m : une route taillée dans un versant raide reste douce, comme pour le skieur.', 'Elevations: the Province of Bolzano’s laser terrain model (2.5 m) in South Tyrol, INGV’s TINITALY (10 m) elsewhere, sampled every ~1.8 m and then every 5 m along each run. The slope is the run’s own slope in the direction of travel, over ±10 m: a road cut into a steep hillside stays gentle, as it is for the skier.') : L('Altitudes : modèle numérique de terrain swissALTI3D de swisstopo (2 m), échantillonné tous les ~1,8 m puis tous les 5 m le long de chaque piste. La pente est celle de la piste dans le sens de la descente, sur ±10 m : une route taillée dans un versant raide reste douce, comme pour le skieur.', 'Elevations: swisstopo’s swissALTI3D terrain model (2 m), sampled every ~1.8 m and then every 5 m along each run. The slope is the run’s own slope in the direction of travel, over ±10 m: a road cut into a steep hillside stays gentle, as it is for the skier.'))}</p>
  <h3>${L('L’indice de difficulté', 'The difficulty index')}</h3>
  <p>${L('Une note de 0 à 10 qui combine le passage de 100 m le plus raide (65 %) et le 90e centile de la pente (35 %), {0} : verte typique ≈ 2, bleue ≈ 4, rouge ≈ 6, noire ≈ 7,5. Une piste est signalée « plus dure » ou « plus facile » que sa couleur quand elle sort de la plage habituelle. La largeur, les bosses, la glace, la visibilité et l’affluence ne sont pas prises en compte.', 'A 0–10 score combining the steepest 100 m (65 %) and the 90th percentile of slope (35 %), {0}: typical green ≈ 2, blue ≈ 4, red ≈ 6, black ≈ 7.5. A run is flagged “harder” or “easier” than its colour when it leaves the usual range. Width, moguls, ice, visibility and crowds are not taken into account.', T(A.calib))}</p>
  <h3>${L('Le soleil', 'The sun')}</h3>
  <p>${L('Pour un point tous les 25 m, l’horizon est calculé dans 72 directions jusqu’à 9 km (relief à ~21 m, courbure terrestre incluse). Le soleil éclaire la piste s’il est au-dessus de cet horizon et du plan de la pente. Calcul par ciel clair, le 15 de chaque mois, toutes les 15 minutes, heure locale.', 'For a point every 25 m, the horizon is computed in 72 directions out to 9 km (terrain at ~21 m, earth curvature included). The run is in the sun when the sun is above that horizon and above the slope’s own plane. Clear sky, 15th of each month, every 15 minutes, local time.')}</p>
  <h3>${L('La neige', 'Snow')}</h3>
  <p>${L('L’indice 1–5 part de l’altitude du cinquième le plus bas de la piste, corrigée selon l’ensoleillement d’hiver (une pente plein sud fond comme un terrain plat 250 à 300 m plus bas ; une pente nord se comporte comme un terrain plus haut). Indicatif : la neige de culture et le damage ne sont pas modélisés. La date de fonte vient des images Sentinel-2 (classification « neige » à 20 m) des printemps 2019 à 2026 : c’est la date médiane où moins de la moitié de la piste reste blanche — souvent après la fermeture.', 'The 1–5 index takes the elevation of the lowest fifth of the run, shifted by the winter sun it gets (a south slope melts like flat ground 250–300 m lower; a north slope behaves like higher ground). Indicative: snowmaking and grooming are not modelled. The melt-out date comes from Sentinel-2 images (20 m “snow” class) of springs 2019–2026: the median date when less than half of the run is still white — often after closing.')}</p>
  <h3>${L('Itinéraires', 'Routes')}</h3>
  <p>${L('Le domaine est traité comme un graphe : chaque tronçon de piste va du point haut au point bas, chaque remontée du bas vers le haut. Durées : ski à allure tranquille (verte 16 km/h, bleue 22, rouge et noire 25), remontées à leur durée OSM ou à une vitesse type, plus 3 minutes d’attente. Aucune information d’ouverture ou de fermeture n’est utilisée.', 'The area is a graph: each piece of run goes from its high end to its low end, each lift from bottom to top. Times: relaxed skiing (green 16 km/h, blue 22, red and black 25), lifts at their OSM duration or a typical speed, plus a 3-minute wait. No opening or closing information is used.')}</p>
  ${DOMAIN_INFO.runs?.OFFICIAL || DOMAIN_INFO.id in OPEN_PISTE ? `<h3>${L('Pistes ouvertes et fermées', 'Open and closed runs')}</h3>
  <p>${L('L’état des pistes est celui que publie la station, relevé entre 7 h et 16 h 30 et rapproché de nos pistes par le nom, la couleur et le tracé. Le soir, le dernier relevé de la journée reste affiché avec son heure ; après une journée sans relevé, plus rien n’est affiché. Une piste sans état n’a pas été trouvée dans la liste de la station. Seul l’affichage sur place fait foi.', 'The state of the runs is what the resort publishes, read between 7:00 and 16:30 and matched to our runs by name, colour and line. In the evening the day’s last reading stays, with its time; after a day without a reading nothing is shown. A run without a state was not found in the resort’s list. Only the signs on the slopes count.')}</p>` : ''}
  <h3>${L('Qualité de la carte OSM', 'OSM map quality')}</h3>
  <p>${L('Carte OSM du {0} : {1} pistes nommées, {2} liaisons sans nom, {3} pistes découpées en plusieurs tronçons. Extrémités qui ne rejoignent rien (à vérifier, ce ne sont pas forcément des culs-de-sac) :', 'OSM map of {0}: {1} named runs, {2} unnamed links, {3} runs split into several pieces. Ends that join nothing (to check, not necessarily dead ends):', q.osmTimestamp?.slice(0, 10), q.runs, q.liaisons, q.splitRuns)}</p>${q.unnamedRuns ? `
  <p>${unnamedNote()}</p>` : ''}
  <ul>${q.loose.map(l => `<li>${dot(l.colour)} ${esc(l.name || L('sans nom', 'unnamed'))} — ${l.end ? L('fin', 'end') : L('début', 'start')} · <a href="https://www.openstreetmap.org/edit?way=${l.osm}">${L('modifier sur OSM', 'edit on OSM')}</a></li>`).join('')}</ul>
  ${q.official ? `<h3>${L('Écarts avec le plan officiel', 'Differences with the official map')}</h3>
  <p>${L('Sur le plan officiel mais sans tracé (ni OSM, ni GPS officiel) : ', 'On the official map but with no line (neither OSM nor official GPS): ')}${q.official.missing.map(x => `${dot(x.colour)} ${esc(x.name)}`).join(', ') || '–'}.</p>
  <p>${L('Ajoutées d’après le tracé officiel : ', 'Added from the official line: ')}${q.official.added.map(x => `${dot(x.colour)} ${esc(x.name)}`).join(', ') || '–'}.</p>
  <p>${L('Pistes OSM écartées car absentes du plan officiel : ', 'OSM runs left out because they are not on the official map: ')}${q.official.dropped.filter(x => x.name).map(x => `${dot(x.colour)} ${esc(x.name)}`).join(', ') || '–'}.</p>` : ''}
  ${q.mixedNames.length ? `<p>${L('Noms portés par plusieurs couleurs (traités comme des pistes distinctes) : ', 'Names carried by several colours (treated as separate runs): ')}${q.mixedNames.map(([n, c]) => `${esc(n)} (${c.map(x => colourName(x)).join('/')})`).join(', ')}.</p>` : ''}
  <h3>${L('Mettre à jour', 'Updating')}</h3>
  <p>${L('Le code et les données sont publics. Une action GitHub mensuelle relance <code>node scripts/fetch-osm.mjs</code> puis <code>node scripts/build.mjs</code> ; toute correction faite sur OpenStreetMap apparaît ici le mois suivant.', 'The code and data are public. A monthly GitHub Action reruns <code>node scripts/fetch-osm.mjs</code> then <code>node scripts/build.mjs</code>; any fix made on OpenStreetMap shows up here the following month.')}</p>
  <p class="note">${L('Calculé le', 'Built on')} ${D.meta.built?.slice(0, 10)}. ${esc(D.meta.dem)}.</p></div>`;
}

// ---------- start ----------
$$('.lang button').forEach(b => b.onclick = () => { if (setLang(b.dataset.lang)) route(); });
setLang(getLang());
window.addEventListener('hashchange', route);
init().then(async () => { ST = await Promise.race([runStatus(), new Promise(r => setTimeout(r, 2500, null))]); }).then(route).catch(e => { console.error(e); app.innerHTML = `<div class="wrap empty">${L('Les données n’ont pas pu être chargées.', 'The data could not be loaded.')}</div>`; });
