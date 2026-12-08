// Home page: the Alps (a relief image rendered once by scripts/make-alps-relief.py, with Natural Earth borders and
// lakes) and a dot per ski area, sized by the length of its runs. A dot opens the area's card (baked by
// build-pages.mjs, in the page's language): its villages' weather pages and its runs.
/* global maplibregl */
const DATA = JSON.parse(document.getElementById('home-data').textContent);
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
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#05080f' } },
      { id: 'relief', type: 'raster', source: 'relief', paint: { 'raster-fade-duration': 0 } },
      { id: 'lakes', type: 'fill', source: 'geo', filter: ['==', ['get', 'k'], 'lake'], paint: { 'fill-color': '#0b1a33', 'fill-outline-color': 'rgba(127,212,255,0.35)' } },
      { id: 'borders', type: 'line', source: 'geo', filter: ['==', ['get', 'k'], 'border'], paint: { 'line-color': 'rgba(210,225,250,0.38)', 'line-width': 1, 'line-dasharray': [3, 2] } },
    ],
  },
  bounds: ALPS, fitBoundsOptions: { padding: 10 },
  maxBounds: [[nw[0], se[1]], [se[0], nw[1]]], minZoom: 4.5, maxZoom: 10,
  dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: matchMedia('(pointer: coarse)').matches,
  attributionControl: { compact: true, customAttribution: DATA.attrib },
});
map.touchZoomRotate.disableRotation();
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

for (const [name, lon, lat] of CITIES) {
  const el = document.createElement('div'); el.className = 'city'; el.textContent = name;
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lon, lat]).addTo(map);
}

let open = null;
const popup = new maplibregl.Popup({ closeButton: true, maxWidth: '300px', offset: 14, className: 'area-pop' });
popup.on('close', () => { open?.classList.remove('on'); open = null; });
for (const a of DATA.areas) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'area';
  const r = Math.round(9 + Math.min(16, Math.sqrt(a.km || 20) * 1.4)); el.style.setProperty('--r', `${r}px`);
  el.innerHTML = `<i></i><span>${a.name.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`;
  el.setAttribute('aria-label', a.name);
  el.addEventListener('click', e => {
    e.stopPropagation(); open?.classList.remove('on'); open = el; el.classList.add('on');
    popup.setLngLat([a.lon, a.lat]).setHTML(a.card).addTo(map);
  });
  new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([a.lon, a.lat]).addTo(map);
}
