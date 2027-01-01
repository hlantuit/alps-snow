// Home page: the Alps (a relief image rendered once by scripts/make-alps-relief.py, with Natural Earth borders and OSM
// lakes) and a dot per ski area, sized by the length of its runs. A dot opens the area's card (baked by
// build-pages.mjs, in the page's language): its villages' weather pages and its runs.
/* global maplibregl */
import { searchResorts, fold, recent, favs } from './resort-search.js';
import { MAJOR_PEAKS } from './major-peaks.js';
import { snowRange } from './snow-range.js';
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
        html += `<li role="option" id="pk${k}" class="land${on ? ' on' : ''}" aria-selected="false" aria-expanded="${on}" data-k="${k}"><b>${escH(g.name)}</b><small>${escH(g.n || String(g.items.length))}</small></li>`;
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
// "My resorts" (starred on a resort page, kept in the browser): tomorrow's fresh snow with its range, the strongest gusts and the open runs,
// three resorts first (owner, 1 Jan 2027). Without a star the invitation written in the page stays
{
  const box = document.getElementById('favs'), M = DATA.mine, byId = {}, MAX = 3;
  for (const g of (DATA.search[0]?.items ? DATA.search : [])) for (const e of g.items) byId[e.id] ||= e;
  const mine = favs().map(id => byId[id]).filter(Boolean), pick = ev => { ev.preventDefault(); const i = document.getElementById('pick'); i.focus(); i.scrollIntoView({ block: 'center' }); };
  if (box && M) {
    const T = M.t, day = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(ms), now = Date.now(), today = day(now), next = day(Date.parse(today + 'T12:00Z') + 864e5);
    const nf = v => new Intl.NumberFormat(M.loc).format(v), fill = (t, x) => t.replace('{0}', x), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const runs = o => { if (!o || now - o[2] > 26 * 36e5) return ['–', T.unknown]; const h = new Intl.DateTimeFormat(M.loc, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(o[2]); return [`${nf(o[0])}/${nf(o[1])}`, (o[3] ? T.due + ', ' : '') + fill(day(o[2]) === today ? T.now : T.was, h)]; };
    const row = e => { const v = M.v[e.id], d = v?.[1].find(x => x[0] === next), r = d && snowRange(d[1], 1), o = runs(M.open[v?.[0]]);
      return `<tr><th scope="row"><a href="${esc(e.u)}" translate="no">${esc(e.n)}</a></th><td>${d ? `<b class="sn">${nf(Math.round(d[1]))}\u00a0cm</b>${r ? `<small>${r.join('–')}</small>` : ''}` : '–'}</td><td>${d && d[2] != null ? `<span class="${d[2] >= 60 ? 'warn-n' : ''}">${nf(d[2])}\u00a0km/h</span>` : '–'}</td><td>${o[0]}<small>${esc(o[1])}</small></td></tr>`; };
    const draw = all => {
      const list = all ? mine : mine.slice(0, MAX);
      box.innerHTML = `<div class="box"><h2>★ ${esc(DATA.favs)} <small>${esc(T.when)}</small></h2><table><thead><tr><td></td><th scope="col">${esc(T.snow)}</th><th scope="col">${esc(T.gust)}</th><th scope="col">${esc(T.runs)}</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table><p class="ft"><small>${esc(T.range)}</small>${mine.length > list.length ? `<button type="button">${esc(fill(T.all, mine.length))}</button>` : ''}<a href="#pick">${esc(T.add)}</a></p></div>`;
      box.querySelector('button')?.addEventListener('click', () => draw(true)); box.querySelector('a[href="#pick"]').onclick = pick;
    };
    if (mine.length) draw(false); else { const a = box.querySelector('a[href="#pick"]'); if (a) a.onclick = pick; else box.hidden = true; }
  }
}

const geo = await (await fetch(DATA.geo)).json();
const [nw, se] = geo.corners;
const PHONE = matchMedia('(max-width: 640px)').matches, ALPS = PHONE ? [[5.2, 43.85], [14.75, 48]] : [[4.9, 43.6], [15.6, 48.2]]; // opening view: the whole arc, closer on a phone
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
  bounds: ALPS, fitBoundsOptions: { padding: PHONE ? 6 : 10 },
  // on a phone the map is taller than the Alps are: limits as narrow as the arc would zoom in until its ends (28 areas
  // at its two ends) fall off the screen
  maxBounds: matchMedia('(max-width: 640px)').matches ? [[nw[0], 38], [se[0], 53]] : [[nw[0], se[1]], [se[0], nw[1]]], minZoom: 4, maxZoom: 14, maxPitch: 75,
  dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: matchMedia('(pointer: coarse)').matches, locale: DATA.gest ? { 'CooperativeGesturesHandler.MobileHelpText': DATA.gest } : {},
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

// The map's layers, one at a time, chosen in the panel top left: snow on the ground (shown first unless a lot of snow is coming), new snow, rain or snow, and
// wind gusts, sunshine, avalanche danger and the radar. All but the last two are pictures made once a day by scripts/make-snow-map.py
// and make-wind-sun-map.py (snowmap/*.png, zoom-9 terrain grid) and share
// one image source: each is up to a 4608 × 2816 texture, too heavy for a phone to keep them all. Mountains too far from any
// village (snow-map.json nodata: rectangles of the ≈ 3.4 km grid) are hatched, so a blank range reads "no data", not "no snow"
const LANG = document.documentElement.lang || 'fr';
const escT = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const fmtT = (o, d) => new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { timeZone: 'Europe/Paris', ...o }).format(d);
const parisDay = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
const HATCH = 'hatch-nodata';
function hatchImage() { // diagonal lines, 2× pixels, seamless when tiled
  const n = 24, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(185, 198, 216, 0.8)'; g.lineWidth = 2.6;
  for (const o of [-n, 0, n]) { g.beginPath(); g.moveTo(o, n); g.lineTo(o + n, 0); g.stroke(); }
  return g.getImageData(0, 0, n, n);
}
const SNOW_OPACITY = ['interpolate', ['linear'], ['zoom'], 6, 0.62, 10, 0.42, 12, 0.25];
const RAIN_OPACITY = ['interpolate', ['linear'], ['zoom'], 6, 0.5, 10, 0.38, 12, 0.25];
const MODEL_OPACITY = ['interpolate', ['linear'], ['zoom'], 6, 0.68, 10, 0.45, 12, 0.28];
class LayerMenu {
  onAdd(m) {
    this.m = m; const c = this.el = document.createElement('div'); c.className = 'maplibregl-ctrl snow-legend'; c.hidden = true;
    c.innerHTML = '<div class="lay-tabs" role="group"></div><div class="lay-body" aria-live="polite"></div>';
    c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lay) this.pick(b.dataset.lay === this.lay ? null : b.dataset.lay); else if (b.dataset.t) this.pick(this.lay, +b.dataset.t); });
    return c;
  }
  onRemove() {}
  start(s) {
    this.s = s; const D = DATA.layers, now = Date.now(), base = DATA.snow.json.replace(/[^/]*$/, ''), url = f => `${base}${f}?d=${encodeURIComponent(s.generated)}`;
    const ramp = (cl, unit = 'cm') => `<div class="ramp">${cl.map(k => `<span><i style="background:${escT(k.color)}"></i>${k.cm ?? k.v}</span>`).join('')}<em>${escT(unit)}</em></div>`;
    const more = (how, note) => `<details><summary>${escT(how)}</summary><p>${escT(note)}</p></details>`;
    const nod = s.nodata?.length ? `<div class="nod"><i></i>${escT(DATA.snow.nodata)}</div>` : '';
    this.defs = { depth: { name: D.depth, times: [{ url: url('snow-map.png'), when: fmtT({ weekday: 'short', day: 'numeric', month: 'short' }, new Date(s.date + 'T12:00:00Z')) }],
      title: DATA.snow.title, key: ramp(s.classes) + nod, more: more(DATA.snow.how, DATA.snow.note.replace('{0}', s.villages)) } };
    // forecasts whose time is over are not offered: a map made yesterday morning still has its next days
    const fresh = (s.fresh?.maps || []).filter(x => Date.parse(x.end) > now + 3 * 3600e3);
    if (fresh.length) this.defs.fresh = { name: D.fresh, title: D.freshTitle, key: ramp(s.fresh.classes) + nod, more: more(DATA.snow.how, D.freshNote),
      times: fresh.map(x => ({ url: url(x.png), days: x.days, tab: D.spans[x.days], when: D.until.replace('{0}', fmtT({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }, new Date(x.end))) })) };
    const today = parisDay(now), tomorrow = parisDay(now + 864e5), rain = (s.rain?.maps || []).filter(x => x.date >= today);
    const days = (maps, dry) => maps.map(x => { const d = new Date(x.date + 'T12:00:00Z'); return { url: url(x.png), dry: dry(x), tab: x.date === today ? D.today : x.date === tomorrow ? D.tomorrow : fmtT({ weekday: 'long' }, d), when: fmtT({ weekday: 'short', day: 'numeric', month: 'short' }, d) }; });
    if (rain.length) this.defs.rain = { name: D.rain, title: D.rainTitle, opacity: RAIN_OPACITY, more: more(DATA.snow.how, D.rainNote),
      key: `<div class="keys">${s.rain.classes.map(k => `<span><i style="background:${escT(k.color)}"></i>${escT(D.kinds[k.k])}</span>`).join('')}</div>` + nod,
      times: days(rain, x => !x.wet && D.dry) };
    // wind gusts and sunshine: MeteoSwiss's forecast (scripts/make-wind-sun-map.py), absent on a day it could not be read
    for (const k of ['gust', 'sun']) {
      const maps = (s[k]?.maps || []).filter(x => x.date >= today), T = D[k];
      if (maps.length) this.defs[k] = { name: T.name, title: T.title, opacity: MODEL_OPACITY, key: ramp(s[k].classes, T.unit) + nod + `<div class="cr">${T.credit}</div>`, more: more(DATA.snow.how, T.note), times: days(maps, x => !x.some && T.none) };
    }
    if (DATA.ava) { this.defs.ava = { name: DATA.ava.name, own: true }; this.ava = new Avalanche(this.m, html => { if (this.lay === 'ava') this.body.innerHTML = html; }); }
    if (s.cover && DATA.radar) { this.defs.radar = { name: DATA.radar.btn, own: true }; this.radar = new Radar(this.m, s, html => { if (this.lay === 'radar') this.body.innerHTML = html; }); }
    this.body = this.el.querySelector('.lay-body'); const tabs = this.el.querySelector('.lay-tabs'); tabs.setAttribute('aria-label', D.menu);
    tabs.innerHTML = Object.entries(this.defs).map(([k, d]) => `<button type="button" data-lay="${k}" aria-pressed="false">${escT(d.name)}</button>`).join('');
    if (s.nodata?.length) {
      this.m.addSource('snow-nodata', { type: 'geojson', data: { type: 'FeatureCollection', features: s.nodata.map(([w, so, e, n]) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[w, so], [e, so], [e, n], [w, n], [w, so]]] } })) } });
      if (!this.m.hasImage(HATCH)) this.m.addImage(HATCH, hatchImage(), { pixelRatio: 2 });
      this.m.addLayer({ id: 'snow-nodata', type: 'fill', source: 'snow-nodata', paint: { 'fill-pattern': HATCH, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.8, 10, 0.5], 'fill-antialias': false } }, 'lakes');
    }
    this.el.hidden = false;
    // opens on the new snow of three days when a lot is coming (the week's headline says so too), else on the snow on the ground
    const k = DATA.big && this.defs.fresh ? this.defs.fresh.times.findIndex(x => x.days === 3) : -1; if (k >= 0) this.pick('fresh', k); else this.pick('depth');
  }
  see(id, on) { if (this.m.getLayer(id)) this.m.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); }
  async pick(lay, t = 0) { // lay null: no layer
    this.lay = lay; const d = this.defs[lay], turn = this.turn = (this.turn || 0) + 1;
    for (const b of this.el.querySelectorAll('[data-lay]')) b.setAttribute('aria-pressed', String(b.dataset.lay === lay));
    this.radar?.stop(); this.ava?.stop();
    if (!d || d.own) { this.see('snow', false); this.see('snow-nodata', false); this.body.innerHTML = ''; if (d) this[lay].start(); return; }
    const x = d.times[t], tabs = d.times.length > 1 || x.tab ? `<div class="lay-times" role="group">${d.times.map((y, k) => `<button type="button" data-t="${k}" aria-pressed="${k === t}">${escT(y.tab)}</button>`).join('')}</div>` : '';
    this.body.innerHTML = `${tabs}<div class="lay-t"><b>${escT(d.title)}</b> · ${escT(x.when)}</div>${x.dry ? `<div>${escT(x.dry)}</div>` : ''}${d.key}${d.more}`;
    // the old picture must not stand under the new legend: hidden until the new one is there
    if (this.url !== x.url) {
      this.see('snow', false);
      try { const im = new Image(); im.src = x.url; await im.decode(); } catch { if (turn === this.turn) this.body.insertAdjacentHTML('beforeend', `<div>${escT(DATA.layers.fail)}</div>`); return; }
      if (turn !== this.turn) return;
      const [a, b] = this.s.corners, src = this.m.getSource('snow');
      if (src) src.updateImage({ url: x.url }); else {
        this.m.addSource('snow', { type: 'image', url: x.url, coordinates: [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]] });
        this.m.addLayer({ id: 'snow', type: 'raster', source: 'snow', paint: { 'raster-opacity': SNOW_OPACITY, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, 'lakes');
      }
      this.url = x.url;
    }
    this.m.setPaintProperty('snow', 'raster-opacity', d.opacity || SNOW_OPACITY);
    this.see('snow', true); this.see('snow-nodata', true);
  }
}

// avalanche danger of the day by warning region. Levels: the services' bulletins as gathered by avalanche.report (one small file a day, read
// when the layer is opened); outlines and services: assets/data/avalanche-regions.json (scripts/make-avalanche-regions.py). A region
// takes its highest level of the day; its card gives the upper and lower parts and leads to the official bulletin. Services
// without an open licence are hatched, without a level. Colours: the European scale's own (EAWS)
const AVA_COLORS = ['#ccff66', '#ffff00', '#ff9900', '#ff0000', '#8a0000'];
class Avalanche {
  constructor(m, say) { this.m = m; this.say = say; this.on = false; }
  see(on) { this.m.getContainer().classList.toggle('ava-on', on); for (const id of ['ava', 'ava-none', 'ava-line', 'ava-num']) if (this.m.getLayer(id)) this.m.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); }
  stop() { this.on = false; this.see(false); this.pop?.remove(); }
  async start() {
    const A = DATA.ava, line = t => this.say(`<div class="lay-t"><b>${escT(A.title)}</b> · ${escT(t)}</div>`); this.on = true;
    // read again after half an hour: bulletins are renewed at 17:00, some at 8:00
    if (this.html && Date.now() - this.at < 18e5) { this.see(true); this.say(this.html); return; }
    line(DATA.radar?.loading || '…'); if (this.loading) return;
    this.loading = true;
    try {
      this.geo ||= await (await fetch(A.regions)).json();
      const S = this.geo.services, open = this.geo.features.filter(f => S[f.properties.s].open);
      const day = async ms => { const d = parisDay(ms), r = await fetch(`https://static.avalanche.report/eaws_bulletins/${d}/${d}.ratings.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error(`avalanche ${r.status}`);
        const l = (await r.json()).maxDangerRatings; return { d, l, n: open.filter(f => l[f.properties.id] > 0).length }; };
      // the bulletin of a day holds from 17:00 the evening before; until most services have issued it, today's stays
      let b = null; const now = Date.now(), evening = +fmtT({ hour: '2-digit', hourCycle: 'h23' }, now).replace(/\D/g, '') >= 17;
      if (evening) b = await day(now + 864e5).catch(() => null);
      if (!b || b.n < 0.7 * open.length) b = await day(now);
      if (!b.n) throw new Error('no level');
      this.b = b; this.at = now;
      for (const f of this.geo.features) f.properties.l = S[f.properties.s].open ? b.l[f.properties.id] || 0 : 0;
      this.draw();
      this.html = `<div class="lay-t"><b>${escT(A.title)}</b> · ${escT(fmtT({ weekday: 'short', day: 'numeric', month: 'short' }, new Date(b.d + 'T12:00:00Z')))}</div>`
        + `<div class="keys">${AVA_COLORS.map((c, i) => `<span><i style="background:${c}"></i>${i + 1} ${escT(A.levels[i])}</span>`).join('')}</div>`
        + `<div class="nod"><i></i>${escT(A.none)}</div><div>${escT(A.tap)}</div>`
        + `<details><summary>${escT(A.how)}</summary><p>${escT(A.note)}</p><p>${escT(A.src)} ${Object.values(S).filter(x => x.open).map(x => escT(x.name)).join(', ')}. ${escT(A.via)}</p></details>`;
      if (this.on) this.say(this.html);
    } catch (e) { console.warn('avalanche:', e.message); line(DATA.layers.fail); this.see(false); } finally { this.loading = false; }
  }
  draw() {
    const src = this.m.getSource('ava'), vis = { visibility: this.on ? 'visible' : 'none' };
    // the level in figures, for those who do not tell the colours apart: on the largest piece of a region, the highest levels first, where there is room
    const mid = f => { const g = f.geometry, P = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(p => { let a = 0, x = 0, y = 0; const c = p[0]; for (let i = 1; i < c.length; i++) { const k = c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1]; a += k; x += (c[i - 1][0] + c[i][0]) * k; y += (c[i - 1][1] + c[i][1]) * k; } return [Math.abs(a), x / (3 * a), y / (3 * a)]; }).sort((a, b) => b[0] - a[0])[0]; return { type: 'Feature', properties: { l: f.properties.l, o: -f.properties.l * 100 - P[0] * 10 }, geometry: { type: 'Point', coordinates: [P[1], P[2]] } }; };
    const nums = { type: 'FeatureCollection', features: this.geo.features.filter(f => f.properties.l > 0).map(mid) };
    if (src) { src.setData(this.geo); this.m.getSource('ava-num')?.setData(nums); this.see(this.on); return; }
    if (!this.m.hasImage(HATCH)) this.m.addImage(HATCH, hatchImage(), { pixelRatio: 2 });
    this.m.addSource('ava', { type: 'geojson', data: this.geo });
    this.m.addLayer({ id: 'ava', type: 'fill', source: 'ava', filter: ['>', ['get', 'l'], 0], layout: vis, paint: { 'fill-color': ['match', ['get', 'l'], ...AVA_COLORS.flatMap((c, i) => [i + 1, c]), '#888'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.68, 10, 0.42, 12, 0.25], 'fill-antialias': false } }, 'lakes');
    this.m.addLayer({ id: 'ava-none', type: 'fill', source: 'ava', filter: ['==', ['get', 'l'], 0], layout: vis, paint: { 'fill-pattern': HATCH, 'fill-opacity': 0.6, 'fill-antialias': false } }, 'lakes');
    this.m.addLayer({ id: 'ava-line', type: 'line', source: 'ava', layout: vis, paint: { 'line-color': '#11181f', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.4, 9, 1.4], 'line-opacity': 0.7 } }, 'lakes');
    for (let l = 1; l <= 5; l++) { // drawn here: the map has no text font of its own
      const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '800 30px "Sofia Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText(l, 20, 31); g.fillStyle = '#11181f'; g.fillText(l, 20, 31);
      if (!this.m.hasImage(`lev${l}`)) this.m.addImage(`lev${l}`, g.getImageData(0, 0, 40, 40), { pixelRatio: 2 });
    }
    this.m.addSource('ava-num', { type: 'geojson', data: nums });
    this.m.addLayer({ id: 'ava-num', type: 'symbol', source: 'ava-num', layout: { ...vis, 'icon-image': ['concat', 'lev', ['get', 'l']], 'icon-padding': ['interpolate', ['linear'], ['zoom'], 5, 7, 9, 12], 'symbol-sort-key': ['get', 'o'] } });
    for (const id of ['ava', 'ava-none']) {
      this.m.on('click', id, e => this.card(e));
      this.m.on('mouseenter', id, () => { this.m.getCanvas().style.cursor = 'pointer'; }); this.m.on('mouseleave', id, () => { this.m.getCanvas().style.cursor = ''; });
    }
  }
  card(e) {
    const A = DATA.ava, f = this.geo.features.find(x => x.properties.id === e.features[0].properties.id); if (!f) return;
    const { id, n, s, l } = f.properties, S = this.geo.services[s], L = this.b.l, hi = L[`${id}:high`], lo = L[`${id}:low`], lang = LANG in S.url ? LANG : 'en' in S.url ? 'en' : Object.keys(S.url)[0];
    const lev = k => `${k} · ${A.levels[k - 1]}`;
    const text = !l ? (S.open ? A.noLevel : A.closed) : hi && lo && hi !== lo ? `${A.upper} ${lev(hi)}<br>${A.lower} ${lev(lo)}` : lev(l);
    this.pop?.remove(); // a new card each time: the open one closes itself on the same click
    this.pop = new maplibregl.Popup({ closeButton: true, maxWidth: '270px', className: 'area-pop ava-pop' });
    this.pop.setLngLat(e.lngLat).setHTML(`<b>${escT(typeof n === 'string' ? n : n[LANG] || n.en)}</b><p>${l ? `<i style="background:${AVA_COLORS[l - 1]}"></i>` : ''}<span>${text}</span></p><a href="${escT(S.url[lang])}" target="_blank" rel="noopener">${escT(A.official)} →</a><small>${escT(S.name.replace(/ \(.*\)$/, ''))}</small>`).addTo(this.m);
  }
}

// precipitation radar (assets/js/radar.js: EUMETNET OPERA, last hour every 15 min), on the snow map's area only; loaded
// when it is chosen, then played as a loop that rests on the newest picture. say(html) writes in the panel
class Radar {
  constructor(m, s, say) { this.m = m; this.s = s; this.say = say; this.frames = []; this.k = 0; this.timer = 0; this.on = false; }
  see(on) { if (this.m.getLayer('radar')) this.m.setLayoutProperty('radar', 'visibility', on ? 'visible' : 'none'); }
  stop() { this.on = false; clearTimeout(this.timer); this.see(false); }
  async start() {
    const R = DATA.radar, line = t => this.say(`<div class="lay-t"><b>${escT(R.title)}</b> · ${escT(t)}</div>`); this.on = true;
    if (this.frames.length) { this.see(true); this.show(); if (!this.still) this.play(); return; }
    line(R.loading); if (this.loading) return;
    this.loading = true;
    try {
      const { loadGrid, loadFrames, CLASSES } = await import('./radar.js');
      this.classes = CLASSES;
      const base = DATA.snow.json.replace(/[^/]*$/, '');
      const grid = await loadGrid(this.s.cover, `${base}${this.s.cover.png}?d=${encodeURIComponent(this.s.generated)}`);
      const fr = await loadFrames(grid, fr => { if (!this.m.getSource('radar') && fr.length) this.add(grid, fr[0]); });
      if (!fr.length) { line(R.none); return; }
      this.frames = fr; this.k = fr.length - 1; this.still ??= matchMedia('(prefers-reduced-motion: reduce)').matches; if (this.on) { this.show(); if (!this.still) this.play(); } // less movement asked for: the newest picture, still
    } catch (e) { console.warn('radar:', e.message); line(R.none); } finally { this.loading = false; }
  }
  add(grid, f) {
    this.m.addSource('radar', { type: 'image', url: f.url, coordinates: grid.corners });
    this.m.addLayer({ id: 'radar', type: 'raster', source: 'radar', layout: { visibility: this.on ? 'visible' : 'none' }, paint: { 'raster-opacity': 1, 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, 'lakes');
  }
  show() {
    const f = this.frames[this.k], R = DATA.radar, last = this.k === this.frames.length - 1;
    this.m.getSource('radar')?.updateImage({ url: f.url });
    const time = document.querySelector('.lay-body .rt'), hhmm = fmtT({ hour: '2-digit', minute: '2-digit' }, f.time);
    if (time) { time.textContent = hhmm; time.classList.toggle('old', !last); return; } // only the time changes: the note stays open
    const sw = this.classes.map(([v, c]) => `<span><i style="background:${c}"></i>${v.toLocaleString(LANG)}</span>`).join('');
    this.say(`<div class="lay-t"><b>${escT(R.title)}</b> · <span class="rt${last ? '' : ' old'}" aria-live="off">${escT(hhmm)}</span>${this.frames.length > 1 ? ` <button type="button" class="rt-play" aria-label="${escT(this.still ? R.play : R.pause)}">${this.still ? '▶' : '❚❚'}</button>` : ''}</div>`
      + `<div class="ramp">${sw}<em>mm/h</em></div><div class="cr">${R.credit}</div>`
      + `<details><summary>${escT(R.how)}</summary><p>${escT(R.note)}</p></details>`);
    const b = document.querySelector('.lay-body .rt-play'); if (b) b.onclick = () => { this.still = !this.still; b.textContent = this.still ? '▶' : '❚❚'; b.setAttribute('aria-label', this.still ? R.play : R.pause); if (this.still) { clearTimeout(this.timer); this.k = this.frames.length - 1; this.show(); } else this.play(); };
  }
  play() {
    clearTimeout(this.timer);
    const step = () => { if (!this.on) return;
      this.k = (this.k + 1) % this.frames.length; this.show();
      this.timer = setTimeout(step, this.k === this.frames.length - 1 ? 2600 : 650); };
    if (this.frames.length > 1) this.timer = setTimeout(step, 2600);
  }
}
const menu = new LayerMenu();
// on a phone the panel would cover half of the Alps: it stands above the map instead
if (matchMedia('(max-width: 640px)').matches) { const el = menu.onAdd(map); el.classList.add('strip'); map.getContainer().before(el); } else map.addControl(menu, 'top-left');
map.on('load', async () => {
  try {
    const r = await fetch(DATA.snow.json, { cache: 'no-cache' }); if (!r.ok) return;
    const s = await r.json();
    if (Date.now() - Date.parse(s.date + 'T12:00:00Z') > 4 * 86400e3) return; // stale: show nothing rather than an old map
    menu.start(s);
  } catch (e) { console.warn('snow map:', e.message); }
});

for (const [name, lon, lat] of CITIES) {
  const el = document.createElement('div'); el.className = 'city'; el.textContent = name; el.setAttribute('aria-hidden', 'true');
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lon, lat]).addTo(map);
}

// the major mountains: a small triangle on the summit and its name, always shown (declutter() only picks the side); the
// height from zoom 8, where there is room for it
const summits = MAJOR_PEAKS.map(p => {
  const el = document.createElement('div'); el.className = 'summit'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<i></i><span>${p.name}<small> ${new Intl.NumberFormat(document.documentElement.lang || 'fr').format(p.z)} m</small></span>`;
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lon, p.lat]).addTo(map);
  return el;
});

let open = null; const marks = []; const HOME = 'les-sybelles';
const popup = new maplibregl.Popup({ closeButton: true, maxWidth: '300px', offset: 14, className: 'area-pop' });
popup.on('close', () => { open?.classList.remove('on'); open = null; });
for (const a of DATA.areas) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'area'; el.tabIndex = -1; // 160 stops for the keyboard: the search and the lists lead to the same pages
  const r = Math.round(7 + Math.min(4, Math.sqrt(a.km || 20) * 0.26)); el.style.setProperty('--r', `${r}px`);
  el.innerHTML = `<i></i><span>${a.name.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`;
  el.setAttribute('aria-label', a.name);
  el.addEventListener('click', e => {
    e.stopPropagation(); menu.ava?.pop?.remove(); open?.classList.remove('on'); open = el; el.classList.add('on');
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
