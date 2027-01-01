// Runs map: the shared base map (assets/js/basemap.js: IGN relief, 3D, lifts, buildings, runs) plus the selected run's
// route and marks, and "locate me".
import { L, getLang, locale } from './i18n.js';
import { createBaseMap, PISTE_COLOUR } from '../../js/basemap.js';
import { A, COUNTRY } from './area.js';
import { SITE, DOMAIN_INFO } from '../../js/config.js';

export { PISTE_COLOUR };
const maplibregl = window.maplibregl;
export const BOUNDS = A.bounds;
const EMPTY = () => ({ type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

export function createMap(container, { mini = false, center = A.center, zoom = A.zoom, onReady, onClick } = {}) {
  const api = createBaseMap(container, {
    mini, center, zoom, bounds: BOUNDS, pad: [0.12, 0.08], maxPitch: 75, lidar: 'auto',
    gestures: getLang() === 'en' ? {} : { 'CooperativeGesturesHandler.WindowsHelpText': L('Ctrl + molette pour zoomer', 'Use Ctrl + scroll to zoom the map'), 'CooperativeGesturesHandler.MacHelpText': L('⌘ + molette pour zoomer', 'Use ⌘ + scroll to zoom the map'), 'CooperativeGesturesHandler.MobileHelpText': L('Deux doigts pour déplacer la carte', 'Use two fingers to move the map') },
    sources: { route: EMPTY(), marks: EMPTY() },
    over: [
      { id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#11181f', 'line-width': 8, 'line-opacity': 0.8 } },
      { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['==', ['get', 'k'], 1], '#ffffff', '#ffc861'], 'line-width': 4, 'line-dasharray': ['case', ['==', ['get', 'k'], 1], ['literal', [1, 1.5]], ['literal', [1, 0]]] } },
      { id: 'marks', type: 'circle', source: 'marks', paint: { 'circle-radius': ['case', ['==', ['get', 'k'], 'loose'], 5, 6], 'circle-color': ['match', ['get', 'k'], 'loose', '#ffc861', 'start', '#2fc46b', 'end', '#e5333f', '#f3f5f6'], 'circle-stroke-color': '#11181f', 'circle-stroke-width': 2 } },
    ],
    onRunClick: onClick,
  });
  const map = api.map;
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: (COUNTRY === 'FR' ? '© IGN · © Mapterhorn · © OpenStreetMap' : COUNTRY === 'AT' ? '© basemap.at · © Mapterhorn · © OpenStreetMap' : COUNTRY === 'IT' || COUNTRY === 'DE' ? '© Mapterhorn · © OpenStreetMap' : '© swisstopo · © Mapterhorn · © OpenStreetMap') + (DOMAIN_INFO.trees !== false ? ' · © ESA WorldCover' : '') }), 'bottom-right');
  locate(map, api, container, onClick);
  // place names (villages, summits, lift tops), as on the weather map; not on mini maps
  if (!mini) for (const p of SITE.places || []) {
    const el = document.createElement('div'); el.className = `map-label ${p.kind}`; el.setAttribute('aria-hidden', 'true');
    const n = document.createElement('div'); n.className = 'n'; n.textContent = p.name;
    const z = document.createElement('div'); z.className = 'z'; z.textContent = `${Math.round(p.z).toLocaleString(locale())} m`;
    el.append(n, z);
    new maplibregl.Marker({ element: el, anchor: p.kind === 'peak' ? 'bottom' : 'center' }).setLngLat([p.lon, p.lat]).addTo(map);
  }
  api.loaded.then(() => { if (onReady) onReady(api); });
  api.route = (feats, marks = []) => { map.getSource('route').setData({ type: 'FeatureCollection', features: feats }); map.getSource('marks').setData({ type: 'FeatureCollection', features: marks }); };
  api.marks = marks => map.getSource('marks').setData({ type: 'FeatureCollection', features: marks });
  api.set3d = on => api.set3D(on, { duration: 900 });
  return api;
}
// "Locate me": the phone's position stays in the browser (nothing is sent or stored). A pill under the map names the
// nearest run; when two runs are about as close (GPS is ±10–30 m in the valleys) it says "probably" and names both.
function nearestRuns(pistes, [lon, lat]) {
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110540; const best = new Map();
  for (const f of pistes.features) {
    const p = f.properties; if (!p.name) continue; let d = Infinity;
    for (const line of f.geometry.coordinates) for (let i = 1; i < line.length; i++) {
      const ax = (line[i - 1][0] - lon) * kx, ay = (line[i - 1][1] - lat) * ky, bx = (line[i][0] - lon) * kx, by = (line[i][1] - lat) * ky;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; const t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
      d = Math.min(d, Math.hypot(ax + t * dx, ay + t * dy));
    }
    if (d < (best.get(p.id)?.d ?? Infinity)) best.set(p.id, { ...p, d });
  }
  return [...best.values()].sort((a, b) => a.d - b.d);
}
function locate(map, api, container, onClick) {
  const geo = new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true, timeout: 20000 }, trackUserLocation: true, showAccuracyCircle: true, fitBoundsOptions: { maxZoom: 15 } });
  map.addControl(geo, 'bottom-left');
  const pill = document.createElement('button'); pill.type = 'button'; pill.className = 'here'; pill.hidden = true; container.appendChild(pill);
  const dotOf = c => `<i class="d ${c}"></i>`; const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); const m = v => `${Math.round(v).toLocaleString(locale())} m`;
  let target = null;
  pill.onclick = () => { if (target && onClick) onClick(target); };
  const show = (html, id = null) => { pill.innerHTML = html; pill.hidden = false; target = id; pill.classList.toggle('link', !!id); };
  geo.on('geolocate', e => {
    const pos = [e.coords.longitude, e.coords.latitude], acc = e.coords.accuracy || 0;
    if (pos[0] < BOUNDS[0] || pos[0] > BOUNDS[2] || pos[1] < BOUNDS[1] || pos[1] > BOUNDS[3]) return show(L('Vous êtes hors du domaine', 'You are outside the ski area'));
    if (!api.pistes) return;
    const [a, b] = nearestRuns(api.pistes, pos); if (!a) return;
    const near = Math.max(30, Math.min(acc, 80)); const accTxt = acc > 60 ? ` <small>±${m(acc)}</small>` : '';
    if (a.d <= near) {
      const unsure = b && b.d <= near && b.d - a.d < 20;
      return show(unsure ? `${L('Probablement sur', 'Probably on')} ${dotOf(a.c)}<b>${esc(a.name)}</b> ${L('ou', 'or')} ${dotOf(b.c)}${esc(b.name)}${accTxt}` : `${L('Vous êtes sur', 'You are on')} ${dotOf(a.c)}<b>${esc(a.name)}</b>${accTxt}`, a.id);
    }
    show(`${a.d <= 300 ? L('Près de', 'Near') : L('Piste la plus proche :', 'Nearest run:')} ${dotOf(a.c)}<b>${esc(a.name)}</b> <small>${m(a.d)}</small>`, a.id);
  });
  geo.on('trackuserlocationend', () => setTimeout(() => { if (geo._watchState === 'OFF') pill.hidden = true; }, 0));
  geo.on('outofmaxbounds', () => show(L('Vous êtes hors du domaine', 'You are outside the ski area')));
  geo.on('error', () => show(L('Position indisponible (autorisez la localisation)', 'Position unavailable (allow location access)')));
}
export const mapNote = () => (COUNTRY === 'FR' ? L('Carte : relief IGN (RGE ALTI, LiDAR HD), remontées et bâtiments IGN (BD TOPO), pistes OpenStreetMap.', 'Map: IGN relief (RGE ALTI, LiDAR HD), lifts and buildings from IGN (BD TOPO), runs from OpenStreetMap.') : COUNTRY === 'AT' ? L('Carte : relief Mapterhorn et ombrage basemap.at, remontées, bâtiments et pistes OpenStreetMap.', 'Map: Mapterhorn terrain and basemap.at shading, lifts, buildings and runs from OpenStreetMap.') : COUNTRY === 'IT' || COUNTRY === 'DE' ? L('Carte : relief Mapterhorn, remontées, bâtiments et pistes OpenStreetMap.', 'Map: Mapterhorn terrain, lifts, buildings and runs from OpenStreetMap.') : L('Carte : relief Mapterhorn et ombrage swisstopo, remontées, bâtiments et pistes OpenStreetMap.', 'Map: Mapterhorn terrain and swisstopo shading, lifts, buildings and runs from OpenStreetMap.'));
