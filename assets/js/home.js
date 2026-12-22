// Home page: the Alps (a relief image rendered once by scripts/make-alps-relief.py, with Natural Earth borders and OSM
// lakes) and a dot per ski area, sized by the length of its runs. A dot opens the area's card (baked by
// build-pages.mjs, in the page's language): its villages' weather pages and its runs.
/* global maplibregl */
import { searchResorts, fold, recent, favs } from './resort-search.js';
import { MAJOR_PEAKS } from './major-peaks.js';
const DATA = JSON.parse(document.getElementById('home-data').textContent);
// resort search (resort-search.js): type part of a resort, town, ski area, region or country name; arrows + Enter or
// click open the page. Empty field: the resorts seen lately, then the countries; a country unfolds its resorts A-Z.
{
  const escH = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = (s, q) => { const i = q ? fold(s).indexOf(q) : -1; return i < 0 || fold(s).length !== s.length ? escH(s) : escH(s.slice(0, i)) + '<mark>' + escH(s.slice(i, i + q.length)) + '</mark>' + escH(s.slice(i + q.length)); };
  // pages built before 17 Dec 2026 hold one flat list: shown as a single group until the next build
  const GROUPS = DATA.search[0]?.items ? DATA.search : [{ c: 'x', name: 'Alps', all: '', items: DATA.search.filter(e => e.k === 'w').map(e => ({ id: e.u, n: e.n, u: e.u, r: e.r, d: e.d, sub: e.d, k: 0 })) }];
  const seen = {}, items = [];
  for (const g of GROUPS) for (const e of g.items) { if (seen[e.id]) seen[e.id].c += ' ' + g.all; else items.push(seen[e.id] = { ...e, c: g.all, land: g.name }); }
  const input = document.getElementById('pick'), list = document.getElementById('pick-list');
  let shown = [], sel = -1, open = null; // open: the unfolded country
  const row = (e, k, q = '') => { const sub = e.hit ? `${e.n} · ${e.land}` : [e.sub, e.land].filter(Boolean).join(' · ');
    return `<li role="option" id="pk${k}" aria-selected="false" data-k="${k}"><span><b>${hl(e.hit || e.n, q)}</b><small>${escH(sub)}</small></span></li>`; };
  const render = () => {
    const q = fold(input.value.trim()); let html = '';
    if (q) { shown = searchResorts(items, input.value).slice(0, 40); html = shown.map((e, k) => row(e, k, q)).join('') || `<li class="none">${escH(DATA.none)}</li>`; } else {
      const mine = favs().map(id => seen[id]).filter(Boolean), last = recent().filter(id => !favs().includes(id)).map(id => seen[id]).filter(Boolean).slice(0, 4);
      shown = [...mine, ...last];
      if (mine.length && DATA.favs) html += `<li class="head" role="presentation">${escH(DATA.favs)}</li>${mine.map((e, k) => row(e, k)).join('')}`;
      if (last.length) html += `<li class="head" role="presentation">${escH(DATA.recent)}</li>${last.map((e, k) => row(e, k + mine.length)).join('')}`;
      if (shown.length) html += '<li class="sep" role="presentation"></li>';
      for (const g of GROUPS) {
        const k = shown.push({ g }) - 1, on = open === g.c;
        html += `<li role="option" id="pk${k}" class="land${on ? ' on' : ''}" aria-selected="false" aria-expanded="${on}" data-k="${k}"><b>${escH(g.name)}</b><small>${g.items.length}</small></li>`;
        if (on) for (const e of g.items) html += row({ ...e, land: '' }, shown.push(e) - 1).replace('<li ', '<li class="in" ');
      }
    }
    sel = q && shown.length ? 0 : -1; list.innerHTML = html; list.hidden = false; input.setAttribute('aria-expanded', 'true'); mark();
  };
  const mark = (scroll = true) => {
    list.querySelectorAll('li[role=option]').forEach(li => li.setAttribute('aria-selected', String(+li.dataset.k === sel)));
    if (sel >= 0) { input.setAttribute('aria-activedescendant', `pk${sel}`); if (scroll) document.getElementById(`pk${sel}`)?.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
  const go = k => { const e = shown[k]; if (!e) return; if (!e.g) { location.href = e.u; return; }
    open = open === e.g.c ? null : e.g.c; render(); sel = shown.findIndex(x => x.g === e.g); mark(false); document.getElementById(`pk${sel}`)?.scrollIntoView({ block: open ? 'start' : 'nearest' }); };
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('click', () => { if (list.hidden) render(); });
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault(); if (list.hidden) render();
      if (shown.length) { sel = ev.key === 'ArrowDown' ? Math.min(shown.length - 1, sel + 1) : Math.max(0, sel - 1); mark(); }
    } else if (ev.key === 'Enter') { ev.preventDefault(); if (sel >= 0) go(sel); } else if (ev.key === 'Escape') { close(); input.blur(); }
  });
  list.addEventListener('mousedown', ev => { ev.preventDefault(); const li = ev.target.closest('li[role=option]'); if (li) go(+li.dataset.k); });
  list.addEventListener('mousemove', ev => { const li = ev.target.closest('li[role=option]'); if (li && +li.dataset.k !== sel) { sel = +li.dataset.k; mark(false); } });
  input.addEventListener('blur', () => setTimeout(close, 120));
}
// "My resorts" (starred on a resort page, kept in the browser): a row of links above the map
{
  const nav = document.getElementById('favs'), byId = {};
  for (const g of (DATA.search[0]?.items ? DATA.search : [])) for (const e of g.items) byId[e.id] ||= e;
  const mine = favs().map(id => byId[id]).filter(Boolean);
  if (nav && mine.length && DATA.favs) {
    nav.setAttribute('aria-label', DATA.favs);
    const h = document.createElement('span'); h.className = 'favs-h'; h.textContent = DATA.favs;
    nav.append(h, ...mine.map(e => { const a = document.createElement('a'); a.href = e.u; a.textContent = e.n; return a; }));
    nav.hidden = false;
  }
}

const geo = await (await fetch(DATA.geo)).json();
const [nw, se] = geo.corners;
const ALPS = [[4.9, 43.6], [15.6, 48.2]]; // opening view: the whole arc
// a few cities, for bearings (names as on the spot)
const CITIES = [['Genève', 6.143, 46.204], ['Lyon', 4.835, 45.764], ['Grenoble', 5.724, 45.188], ['Annecy', 6.129, 45.899], ['Nice', 7.262, 43.71],
  ['Torino', 7.686, 45.07], ['Milano', 9.19, 45.464], ['Bern', 7.447, 46.948], ['Zürich', 8.541, 47.377], ['Innsbruck', 11.404, 47.269],
  ['München', 11.582, 48.135], ['Salzburg', 13.055, 47.809], ['Bolzano', 11.354, 46.498], ['Venezia', 12.316, 45.441], ['Ljubljana', 14.506, 46.056], ['Wien', 16.373, 48.208]];

const map = new maplibregl.Map({
  container: 'alps-map',
  style: {
    version: 8,
    sources: {
      relief: { type: 'image', url: DATA.relief, coordinates: [[nw[0], nw[1]], [se[0], nw[1]], [se[0], se[1]], [nw[0], se[1]]] },
      geo: { type: 'geojson', data: geo },
      // live relief, sharper at every zoom: Mapterhorn terrain tiles (open data: Copernicus GLO-30, swissALTI3D, IGN
      // RGE ALTI and others; Terrarium-encoded, CORS open), coloured and shaded in the browser like the image above
      dem: { type: 'raster-dem', tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, maxzoom: 13,
        attribution: '<a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">© Mapterhorn</a>' },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#11181f' } },
      // the pre-rendered image: instant first paint while the tiles load
      { id: 'relief', type: 'raster', source: 'relief', paint: { 'raster-fade-duration': 0 } },
      // same colours as scripts/make-alps-relief.py: blue-black lowlands, slate mid-mountains, pale ice above ~2,600 m
      { id: 'colour', type: 'color-relief', source: 'dem', paint: { 'color-relief-color': ['interpolate', ['linear'], ['elevation'],
        0, '#11181f', 1, '#111827', 600, '#1c273e', 1500, '#344566', 2100, '#5a7096', 2600, '#93a9c8', 3000, '#c3d3e8', 4000, '#eef4fc'] } },
      { id: 'shade', type: 'hillshade', source: 'dem', paint: { 'hillshade-method': 'combined', 'hillshade-illumination-direction': 315,
        'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 5, 0.75, 10, 0.55, 13, 0.4],
        'hillshade-shadow-color': 'rgba(3,6,14,0.7)', 'hillshade-highlight-color': 'rgba(240,247,255,0.5)', 'hillshade-accent-color': 'rgba(3,6,14,0.25)' } },
      { id: 'lakes', type: 'fill', source: 'geo', filter: ['==', ['get', 'k'], 'lake'], paint: { 'fill-color': '#0b1a33', 'fill-outline-color': 'rgba(127,212,255,0.35)' } },
      { id: 'borders', type: 'line', source: 'geo', filter: ['==', ['get', 'k'], 'border'], paint: { 'line-color': 'rgba(210,225,250,0.38)', 'line-width': 1, 'line-dasharray': [3, 2] } },
    ],
  },
  bounds: ALPS, fitBoundsOptions: { padding: 10 },
  // on a phone the map is taller than the Alps are: limits as narrow as the arc would zoom in until its ends (28 areas
  // at its two ends) fall off the screen
  maxBounds: matchMedia('(max-width: 640px)').matches ? [[nw[0], 38], [se[0], 53]] : [[nw[0], se[1]], [se[0], nw[1]]], minZoom: 4, maxZoom: 14, maxPitch: 75,
  dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: matchMedia('(pointer: coarse)').matches,
  attributionControl: { compact: true, customAttribution: DATA.attrib },
});
map.touchZoomRotate.disableRotation();
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

// 3D: the same Mapterhorn tiles as terrain (own source: MapLibre advises not to share one raster-dem source between
// hillshade and terrain); tilt and rotation only while it is on, back to the flat north-up map when off
class Toggle3D {
  onAdd(m) {
    const c = document.createElement('div'); c.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-3d'; b.textContent = '3D';
    b.title = DATA.t3d; b.setAttribute('aria-label', DATA.t3d); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '2D' : '3D';
      b.title = on ? DATA.t2d : DATA.t3d; b.setAttribute('aria-label', b.title);
      if (!m.getSource('dem3d')) m.addSource('dem3d', { type: 'raster-dem', tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, maxzoom: 13 });
      for (const h of [m.dragRotate, m.touchPitch]) h[on ? 'enable' : 'disable']();
      if (on) { m.touchZoomRotate.enableRotation(); m.setTerrain({ source: 'dem3d', exaggeration: 1.6 }); m.easeTo({ pitch: 60, bearing: -12, zoom: Math.max(m.getZoom(), 6.2), duration: 1600 }); }
      else { m.touchZoomRotate.disableRotation(); m.setTerrain(null); m.easeTo({ pitch: 0, bearing: 0, duration: 900 }); }
    });
    c.appendChild(b); return c;
  }
  onRemove() {}
}
map.addControl(new Toggle3D(), 'bottom-right');

// snow on the ground today, made once a day by scripts/make-snow-map.py from every village's snowpack model
// (snowmap/snow-map.png, zoom-9 terrain grid); shown under the lakes and borders, with its legend top left. Mountains
// too far from any village for the map (snow-map.json nodata: rectangles of the ≈ 3.4 km grid) are hatched, so a blank
// range reads "no data", not "no snow"
const HATCH = 'hatch-nodata';
function hatchImage() { // diagonal lines, 2× pixels, seamless when tiled
  const n = 24, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(185, 198, 216, 0.8)'; g.lineWidth = 2.6;
  for (const o of [-n, 0, n]) { g.beginPath(); g.moveTo(o, n); g.lineTo(o + n, 0); g.stroke(); }
  return g.getImageData(0, 0, n, n);
}
class SnowLegend {
  constructor(m) { this.m = m; }
  onAdd() {
    const c = this.el = document.createElement('div'); c.className = 'maplibregl-ctrl snow-legend'; c.hidden = true;
    return c;
  }
  show(s) {
    const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const day = new Intl.DateTimeFormat(document.documentElement.lang || 'fr', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Paris' }).format(new Date(s.date + 'T12:00:00Z'));
    const sw = s.classes.map(k => `<span><i style="background:${esc(k.color)}"></i>${k.cm}</span>`).join('');
    this.el.innerHTML = `<label><input type="checkbox" checked> <b>${esc(DATA.snow.title)}</b> · ${esc(day)}</label>`
      + `<div class="ramp">${sw}<em>cm</em></div>`
      + (s.nodata?.length ? `<div class="nod"><i></i>${esc(DATA.snow.nodata)}</div>` : '')
      + `<details><summary>${esc(DATA.snow.how)}</summary><p>${esc(DATA.snow.note.replace('{0}', s.villages))}</p></details>`;
    this.el.querySelector('input').addEventListener('change', e => { for (const id of ['snow', 'snow-nodata']) if (this.m.getLayer(id)) this.m.setLayoutProperty(id, 'visibility', e.target.checked ? 'visible' : 'none'); });
    this.el.hidden = false;
  }
  onRemove() {}
}
const legend = new SnowLegend(map); map.addControl(legend, 'top-left');
map.on('load', async () => {
  try {
    const r = await fetch(DATA.snow.json, { cache: 'no-cache' }); if (!r.ok) return;
    const s = await r.json();
    if (Date.now() - Date.parse(s.date + 'T12:00:00Z') > 4 * 86400e3) return; // stale: show nothing rather than an old map
    const [a, b] = s.corners;
    map.addSource('snow', { type: 'image', url: `${DATA.snow.png}?d=${encodeURIComponent(s.generated)}`, coordinates: [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]] });
    map.addLayer({ id: 'snow', type: 'raster', source: 'snow', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.62, 10, 0.42, 12, 0.25], 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, 'lakes');
    if (s.nodata?.length) {
      map.addSource('snow-nodata', { type: 'geojson', data: { type: 'FeatureCollection', features: s.nodata.map(([w, so, e, n]) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[w, so], [e, so], [e, n], [w, n], [w, so]]] } })) } });
      if (!map.hasImage(HATCH)) map.addImage(HATCH, hatchImage(), { pixelRatio: 2 });
      map.addLayer({ id: 'snow-nodata', type: 'fill', source: 'snow-nodata', paint: { 'fill-pattern': HATCH, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.8, 10, 0.5], 'fill-antialias': false } }, 'lakes');
    }
    legend.show(s);
    if (s.cover && DATA.radar) map.addControl(new RadarControl(s), 'bottom-right');
  } catch (e) { console.warn('snow map:', e.message); }
});

// precipitation radar (assets/js/radar.js: EUMETNET OPERA, last hour every 15 min), on the snow map's area only; loaded
// when the button is pressed, then played as a loop that rests on the newest picture
class RadarLegend {
  onAdd() { const c = this.el = document.createElement('div'); c.className = 'maplibregl-ctrl snow-legend radar-legend'; c.hidden = true; return c; }
  onRemove() {}
}
class RadarControl {
  constructor(s) { this.s = s; this.frames = []; this.k = 0; this.timer = 0; }
  onAdd(m) {
    this.m = m; const R = DATA.radar;
    const c = document.createElement('div'); c.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    const b = this.b = document.createElement('button'); b.type = 'button'; b.className = 'btn-3d btn-radar'; b.textContent = R.btn;
    b.title = R.tip; b.setAttribute('aria-label', R.tip); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => this.toggle());
    this.legend = new RadarLegend(); m.addControl(this.legend, 'top-left');
    c.appendChild(b); return c;
  }
  onRemove() {}
  esc(t) { return String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
  hhmm(d) { return new Intl.DateTimeFormat(document.documentElement.lang || 'fr', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(d); }
  say(html) { this.legend.el.innerHTML = html; this.legend.el.hidden = false; }
  async toggle() {
    const on = this.b.getAttribute('aria-pressed') !== 'true', R = DATA.radar;
    this.b.setAttribute('aria-pressed', String(on));
    if (!on) { clearTimeout(this.timer); if (this.m.getLayer('radar')) this.m.setLayoutProperty('radar', 'visibility', 'none'); this.legend.el.hidden = true; return; }
    if (this.m.getLayer('radar')) { this.m.setLayoutProperty('radar', 'visibility', 'visible'); this.legend.el.hidden = false; this.play(); return; }
    this.say(`<b>${this.esc(R.title)}</b> · ${this.esc(R.loading)}`);
    try {
      const { loadGrid, loadFrames, CLASSES } = await import('./radar.js');
      this.classes = CLASSES;
      const base = DATA.snow.json.replace(/[^/]*$/, '');
      const grid = await loadGrid(this.s.cover, `${base}${this.s.cover.png}?d=${encodeURIComponent(this.s.generated)}`);
      this.frames = await loadFrames(grid, fr => { if (!this.m.getSource('radar') && fr.length) this.add(grid, fr[0]); });
      if (!this.frames.length) { this.say(`<b>${this.esc(R.title)}</b> · ${this.esc(R.none)}`); return; }
      this.k = this.frames.length - 1; this.show(); this.play();
    } catch (e) { console.warn('radar:', e.message); this.say(`<b>${this.esc(R.title)}</b> · ${this.esc(R.none)}`); }
  }
  add(grid, f) {
    this.m.addSource('radar', { type: 'image', url: f.url, coordinates: grid.corners });
    this.m.addLayer({ id: 'radar', type: 'raster', source: 'radar', paint: { 'raster-opacity': 1, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, 'lakes');
  }
  show() {
    const f = this.frames[this.k], R = DATA.radar, last = this.k === this.frames.length - 1;
    if (this.m.getSource('radar')) this.m.getSource('radar').updateImage({ url: f.url });
    const sw = this.classes.map(([v, c]) => `<span><i style="background:${c}"></i>${v.toLocaleString(document.documentElement.lang || 'fr')}</span>`).join('');
    this.say(`<b>${this.esc(R.title)}</b> · <span class="rt${last ? '' : ' old'}">${this.esc(this.hhmm(f.time))}</span>`
      + `<div class="ramp">${sw}<em>mm/h</em></div>`
      + `<div class="cr">${R.credit}</div>`
      + `<details><summary>${this.esc(R.how)}</summary><p>${this.esc(R.note)}</p></details>`);
  }
  play() {
    clearTimeout(this.timer);
    const step = () => { if (this.b.getAttribute('aria-pressed') !== 'true') return;
      this.k = (this.k + 1) % this.frames.length; this.show();
      this.timer = setTimeout(step, this.k === this.frames.length - 1 ? 2600 : 650); };
    if (this.frames.length > 1) this.timer = setTimeout(step, 2600);
  }
}

for (const [name, lon, lat] of CITIES) {
  const el = document.createElement('div'); el.className = 'city'; el.textContent = name;
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lon, lat]).addTo(map);
}

// the major mountains: a small triangle on the summit and its name, always shown (declutter() only picks the side); the
// height from zoom 8, where there is room for it
const summits = MAJOR_PEAKS.map(p => {
  const el = document.createElement('div'); el.className = 'summit';
  el.innerHTML = `<i></i><span>${p.name}<small> ${new Intl.NumberFormat(document.documentElement.lang || 'fr').format(p.z)} m</small></span>`;
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lon, p.lat]).addTo(map);
  return el;
});

let open = null; const marks = []; const HOME = 'les-sybelles';
const popup = new maplibregl.Popup({ closeButton: true, maxWidth: '300px', offset: 14, className: 'area-pop' });
popup.on('close', () => { open?.classList.remove('on'); open = null; });
for (const a of DATA.areas) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'area';
  const r = Math.round(9 + Math.min(7, Math.sqrt(a.km || 20) * 0.45)); el.style.setProperty('--r', `${r}px`);
  el.innerHTML = `<i></i><span>${a.name.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`;
  el.setAttribute('aria-label', a.name);
  el.addEventListener('click', e => {
    e.stopPropagation(); open?.classList.remove('on'); open = el; el.classList.add('on');
    popup.setLngLat([a.lon, a.lat]).setHTML(a.card).addTo(map);
  });
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([a.lon, a.lat]).addTo(map);
  marks.push({ el, km: a.km || 0, home: a.id === HOME });
}
// labels never cover a dot or another label: Les Sybelles places its name first and always keeps it (the owner's
// rule: always visible on a map, in the same style as the others); then the larger area first, to the right of its
// dot, else to the left; with no room the name shows on hover only (until zoomed in). The major mountains come right
// after Les Sybelles and are never dropped: the side where the name covers least
const SIDES = ['r', 'l', 't', 'b', 'tr', 'tl', 'br', 'bl'];
function declutter() {
  const box = (el) => el.getBoundingClientRect();
  const hits = (r, list) => list.some(s => !(r.right + 4 < s.left || r.left - 4 > s.right || r.bottom + 2 < s.top || r.top - 2 > s.bottom));
  const edge = box(map.getContainer()), cut = r => r.left < edge.left + 4 && r.right > edge.left || r.right > edge.right - 4 && r.left < edge.right; // a name cut by the map's edge
  const taken = marks.map(m => box(m.el.querySelector('i')));
  const over = (r, list, pad) => list.reduce((t, s) => t + Math.max(0, Math.min(r.right, s.right) - Math.max(r.left, s.left) + pad) * Math.max(0, Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) + pad), 0);
  const nameSummits = () => {
    map.getContainer().classList.toggle('near', map.getZoom() >= 8); map.getContainer().classList.toggle('mid', map.getZoom() >= 5.5);
    const dots = taken.slice(0, marks.length), names = [...taken.slice(marks.length), ...[...map.getContainer().querySelectorAll('.maplibregl-ctrl-group')].map(box)], tris = summits.map(el => box(el.querySelector('i')));
    summits.forEach((el, k) => {
      const span = el.querySelector('span'); let best = null;
      for (const side of SIDES) {
        el.dataset.side = side; const r = box(span);
        // another name (or a map button) is worst to cover, then the map's edge, then a dot or a triangle
        const cost = over(r, names, 2) * 50 + (cut(r) ? 2000 : 0) + over(r, dots, 1) + over(r, tris.filter((t, j) => j !== k), 1) * 3;
        if (!best || cost < best.cost) best = { side, r, cost };
        if (!cost) break;
      }
      el.dataset.side = best.side; names.push(best.r); taken.push(best.r);
    });
    taken.push(...tris);
  };
  nameSummits();
  // biggest areas first; Les Sybelles counts a little bigger than it is (a slight boost, no longer forced: owner, 20 Dec 2026)
  for (const m of [...marks].sort((a, b) => b.km * (b.home ? 1.5 : 1) - a.km * (a.home ? 1.5 : 1))) {
    const span = m.el.querySelector('span'), own = box(m.el.querySelector('i')), others = taken.filter(t => t.x !== own.x || t.y !== own.y);
    m.el.classList.remove('nolabel', 'left');
    if (!cut(box(span)) && !hits(box(span), others)) { taken.push(box(span)); continue; }
    m.el.classList.add('left');
    if (!cut(box(span)) && !hits(box(span), others)) { taken.push(box(span)); continue; }
    m.el.classList.remove('left'); m.el.classList.add('nolabel');
  }
}
declutter(); document.fonts?.ready.then(declutter); // before the terrain is there: a slow phone showed every name on top of the others
map.on('load', declutter); map.on('moveend', declutter);
