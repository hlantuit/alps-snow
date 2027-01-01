// The map both modes share: IGN relief (RGE ALTI decoded in the browser), hillshade, LiDAR shading, 3D terrain,
// lifts and buildings (IGN BD TOPO) and the runs (OpenStreetMap, from the runs data). The weather page adds its snow
// layers below the hillshade; the runs pages add the selected run, routes and marks on top.
import { dataUrl } from './site.js';
import { COUNTRY, DOMAIN_INFO } from './config.js';
import { L, fmt } from './i18n.js';
import { labelMajorPeaks } from './major-peaks.js';

const maplibregl = window.maplibregl;
const WMS = 'https://data.geopf.fr/wms-r', WMTS = 'https://data.geopf.fr/wmts';
export const DEM_SIZE = 256;
// elevation source: IGN RGE ALTI in France; elsewhere Mapterhorn (open terrain tiles from national models,
// Terrarium-encoded WebP, CORS open). ?dem=terrarium / ?dem=ign overrides it (testing).
const DEM_SRC = new URLSearchParams(location.search).get('dem') || (COUNTRY === 'FR' ? 'ign' : 'terrarium');
// relief shading: IGN LiDAR HD (France), swisstopo swissALTI3D hillshade (Switzerland), basemap.at (Austria); none elsewhere
const SHADE = {
  FR: `${WMTS}?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/png`,
  CH: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissalti3d-reliefschattierung/default/current/3857/{z}/{x}/{y}.png',
  LI: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissalti3d-reliefschattierung/default/current/3857/{z}/{x}/{y}.png',
  // basemap.at terrain hillshade (Austrian Länder and partners, CC BY 4.0), grey JPEG, z ≤ 17
  AT: 'https://maps.wien.gv.at/basemap/bmapgelaende/grau/google3857/{z}/{y}/{x}.jpeg',
}[COUNTRY] || null;
export const HAS_SHADE = !!SHADE;
const EMPTY = () => ({ type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

// ---------- lifts ----------
// lifts.geojson gives each lift's kind `k` in IGN BD TOPO words (OSM aerialway values are mapped to the same words by
// update-vectors.mjs; anything else is the raw OSM value). They fall into four drawn classes; zip lines, avalanche
// cables, goods lifts, stations and planned or abandoned lifts are not drawn.
const LIFT_INK = '#e9f1fb';
const LIFT_CLASS = { 'Télésiège': 'chair', 'Télémix': 'gondola', 'Télécabine': 'gondola', 'Téléphérique': 'gondola', 'Télécabine, téléphérique': 'gondola',
  'Funiculaire': 'gondola', 'Téléski': 'drag', 'Tapis': 'carpet', 'Tapis roulant de stations de montagne': 'carpet', 'Autre remontée mécanique': 'other', yes: 'other' };
export const liftClass = k => LIFT_CLASS[k] || null;
const liftKind = c => ({ chair: L('Télésiège', 'Chairlift'), gondola: L('Télécabine ou téléphérique', 'Gondola or cable car'), drag: L('Téléski', 'Drag lift'),
  carpet: L('Tapis roulant', 'Magic carpet') }[c] || L('Remontée mécanique', 'Lift'));
function liftData(fc) {
  return { type: 'FeatureCollection', features: fc.features.filter(f => f.geometry?.type === 'LineString' && liftClass(f.properties.k))
    .map(f => ({ ...f, properties: { n: f.properties.n || null, c: f.properties.k === 'Télémix' ? 'gondola' : liftClass(f.properties.k) } })) };
}
// a station at each end of the chairlifts, gondolas and drag lifts
function liftEnds(fc) {
  return { type: 'FeatureCollection', features: fc.features.filter(f => f.properties.c !== 'carpet' && f.properties.c !== 'other')
    .flatMap(f => [f.geometry.coordinates[0], f.geometry.coordinates.at(-1)].map(c => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: {} }))) };
}

// ---------- IGN float32 DEM -> Terrain-RGB, on the fly ----------
// IGN's WMS-R serves the RGE ALTI as float32 GeoTIFF. We decode it in the browser and
// re-encode it as Mapbox Terrain-RGB so MapLibre can use it for hillshading and 3D.
export function tileBBox3857(z, x, y) {
  const R = 20037508.342789244; const size = (2 * R) / 2 ** z;
  return [-R + x * size, R - (y + 1) * size, -R + (x + 1) * size, R - y * size];
}

function readTiffFloat32(buf) {
  const dv = new DataView(buf);
  const le = dv.getUint16(0) === 0x4949;
  const u16 = o => dv.getUint16(o, le), u32 = o => dv.getUint32(o, le);
  const ifd = u32(4); const n = u16(ifd);
  const tags = {};
  const WANT = new Set([256, 257, 258, 259, 273, 277, 278, 279, 322, 323, 324, 325, 339]);
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12; const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
    if (!WANT.has(tag) || (type !== 3 && type !== 4)) continue;
    const sz = type === 3 ? 2 : 4;
    const off = count * sz > 4 ? u32(e + 8) : e + 8;
    const vals = [];
    for (let k = 0; k < Math.min(count, 4096); k++) vals.push(type === 3 ? u16(off + k * 2) : u32(off + k * 4));
    tags[tag] = vals;
  }
  const W = tags[256][0], H = tags[257][0];
  if ((tags[259] || [1])[0] !== 1) throw new Error('compressed TIFF');
  const out = new Float32Array(W * H);
  const rd = o => dv.getFloat32(o, le);
  if (tags[324]) { // tiled
    const tw = tags[322][0], th = tags[323][0]; const offs = tags[324];
    const across = Math.ceil(W / tw);
    offs.forEach((o, ti) => {
      const tx = (ti % across) * tw, ty = Math.floor(ti / across) * th;
      for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) {
        const X = tx + c, Y = ty + r; if (X < W && Y < H) out[Y * W + X] = rd(o + (r * tw + c) * 4);
      }
    });
  } else {
    const offs = tags[273]; const rps = (tags[278] || [H])[0];
    offs.forEach((o, si) => { const r0 = si * rps; for (let r = 0; r < rps && r0 + r < H; r++) for (let c = 0; c < W; c++) out[(r0 + r) * W + c] = rd(o + (r * W + c) * 4); });
  }
  return { W, H, data: out };
}

// The WMS resamples with nearest neighbour, so about one row in three is a copy of the row above
// (Mercator stretches y). Copied rows make stripes in the hillshade; we interpolate across them.
function dedupe(a, W, H) {
  const same = (r1, r2) => { for (let x = 0; x < W; x += 7) if (a[r1 * W + x] !== a[r2 * W + x]) return false; return true; };
  const anchors = [0];
  for (let y = 1; y < H; y++) if (!same(y, y - 1)) anchors.push(y);
  // place each distinct row at the centre of its run, then interpolate every row between centres
  const runs = anchors.map((y0, i) => { const y1 = (i + 1 < anchors.length ? anchors[i + 1] : H) - 1; return { src: y0, c: (y0 + y1) / 2 }; });
  if (runs.length === H) return;
  const copy = new Float32Array(a);
  let k = 0;
  for (let y = 0; y < H; y++) {
    while (k + 1 < runs.length && runs[k + 1].c <= y) k++;
    const A = runs[k], B = runs[Math.min(k + 1, runs.length - 1)];
    const t = B.c === A.c ? 0 : Math.max(0, Math.min(1, (y - A.c) / (B.c - A.c)));
    for (let x = 0; x < W; x++) a[y * W + x] = copy[A.src * W + x] * (1 - t) + copy[B.src * W + x] * t;
  }
}

// Light [1 2 1] smoothing removes the remaining banding left by the server's nearest-neighbour resampling
function blur(a, W, H, passesY, passesX) {
  const t = new Float32Array(a.length);
  for (let p = 0; p < passesY; p++) { t.set(a); for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) a[y * W + x] = (t[(y - 1) * W + x] + 2 * t[y * W + x] + t[(y + 1) * W + x]) / 4; }
  for (let p = 0; p < passesX; p++) { t.set(a); for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) a[y * W + x] = (t[y * W + x - 1] + 2 * t[y * W + x] + t[y * W + x + 1]) / 4; }
}

// Decoded elevation tiles, shared by the terrain and the weather page's snow-depth layer (most recent ~150 kept)
const demCache = new Map();
export function getDem(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (demCache.has(key)) { const v = demCache.get(key); demCache.delete(key); demCache.set(key, v); return v; }
  if (DEM_SRC === 'terrarium') {
    const p = terrarium(z, x, y); p.catch(() => demCache.delete(key)); demCache.set(key, p);
    if (demCache.size > 150) demCache.delete(demCache.keys().next().value);
    return p;
  }
  const b = tileBBox3857(z, x, y);
  const url = `${WMS}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&FORMAT=image/geotiff&CRS=EPSG:3857&BBOX=${b.join(',')}&WIDTH=${DEM_SIZE}&HEIGHT=${DEM_SIZE}`;
  const p = fetch(url, { signal: AbortSignal.timeout?.(8000) }).then(async r => {
    if (!r.ok) throw new Error('DEM ' + r.status);
    const { W, H, data } = readTiffFloat32(await r.arrayBuffer());
    dedupe(data, W, H); blur(data, W, H, 2, 1);
    return { W, H, data };
  }).catch(() => terrarium(z, x, y)); // IGN refuses or is too slow: the terrain used outside France
  p.catch(() => demCache.delete(key));
  demCache.set(key, p);
  if (demCache.size > 150) demCache.delete(demCache.keys().next().value);
  return p;
}

// Mapterhorn tile z/x/y (512 px, same extent as our 256 px tile z/x/y) -> 256 × 256 float elevations (2 × 2 mean)
async function terrarium(z, x, y) {
  const r = await fetch(`https://tiles.mapterhorn.com/${z}/${x}/${y}.webp`); if (!r.ok) throw new Error('DEM ' + r.status);
  const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const S = bmp.width, c = new OffscreenCanvas(S, S).getContext('2d', { willReadFrequently: true });
  c.drawImage(bmp, 0, 0); const px = c.getImageData(0, 0, S, S).data; bmp.close?.();
  const W = DEM_SIZE, H = DEM_SIZE, f = S / W, data = new Float32Array(W * H);
  const h = i => px[i * 4] * 256 + px[i * 4 + 1] + px[i * 4 + 2] / 256 - 32768;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let s = 0, n = 0;
    for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) { s += h((j * f + b) * S + i * f + a); n++; }
    data[j * W + i] = s / n;
  }
  return { W, H, data };
}

async function demTile(params) {
  const [z, x, y] = params.url.replace('igndem://', '').split('/').map(Number);
  const { W, H, data } = await getDem(z, x, y);
  const img = new ImageData(W, H); const px = img.data;
  for (let i = 0; i < data.length; i++) {
    let h = data[i]; if (!(h > -500 && h < 9000)) h = 0;
    const v = Math.round((h + 10000) * 10);
    px[i * 4] = (v >> 16) & 255; px[i * 4 + 1] = (v >> 8) & 255; px[i * 4 + 2] = v & 255; px[i * 4 + 3] = 255;
  }
  const canvas = new OffscreenCanvas(W, H); canvas.getContext('2d').putImageData(img, 0, 0);
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return { data: await blob.arrayBuffer() };
}

const protocols = new Set();
export function addProtocol(name, fn) { if (!protocols.has(name)) { maplibregl.addProtocol(name, fn); protocols.add(name); } }

// Base terrain tint by elevation (night-alpine), used when no snow information is drawn
export const BASE_STOPS = [[700, '#0c1424'], [1100, '#111c31'], [1500, '#16233b'], [1900, '#1c2c47'], [2300, '#253855'], [2800, '#2f4565'], [3400, '#3a5275']];
export const reliefExpr = stops => ['interpolate', ['linear'], ['elevation'], ...stops.flatMap(([z, c]) => [z, c])];
// French piste colours (green, blue, red, black; off-piste orange); unknown grey
export const PISTE_COLOUR = ['match', ['get', 'c'], 'green', '#2fc46b', 'blue', '#3d8bff', 'red', '#ff4b4b', 'black', '#0a0a0a', 'off', '#ffb547', '#8a97ab'];

/**
 * The shared map. opts:
 *  center, zoom, bounds ([w, s, e, n], the data extent), pad ([dx, dy] around it for panning), maxPitch,
 *  mini (no controls, no buildings), gestures (cooperative gestures and their help text),
 *  lidar ('toggle': off until switched on; 'auto': fades in from zoom 13),
 *  under (extra layers between relief and hillshade), sources (extra sources), over (extra layers on top),
 *  onRunClick(id), onRunHover(props | null).
 * Lifts and buildings come from the weather data folder (IGN BD TOPO); runs from the runs data folder.
 */
export function createBaseMap(container, opts = {}) {
  const { center, zoom, bounds, pad = [0.05, 0.04], mini = false, lidar = 'auto', under = [], over = [], sources = {}, gestures = null } = opts;
  addProtocol('igndem', demTile);
  // terrain tiles cover the whole pannable area, not just the data extent (else wide screens show a cut-out box)
  const tileBounds = [bounds[0] - pad[0], bounds[1] - pad[1], bounds[2] + pad[0], bounds[3] + pad[1]];
  const lidarLayer = !SHADE ? { id: 'lidar', type: 'background', paint: { 'background-opacity': 0 } } // placeholder: no shading service here
    : lidar === 'toggle'
    // IGN LiDAR HD shading is served from zoom 10; limited to zoom ≥ 13 it was invisible at the opening view
    ? { id: 'lidar', type: 'raster', source: 'lidar', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.75, 'raster-brightness-max': 0.85, 'raster-contrast': 0.3 } }
    : { id: 'lidar', type: 'raster', source: 'lidar', minzoom: 13, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, 0.45], 'raster-brightness-max': 0.8, 'raster-contrast': 0.25 } };
  const map = new maplibregl.Map({
    container, attributionControl: false, maxPitch: opts.maxPitch || 78,
    // The map spans the full width: page scrolling must not zoom it (Ctrl + wheel, or two fingers, does)
    cooperativeGestures: !!gestures && !mini, locale: gestures || {},
    center, zoom, minZoom: 10.5, maxZoom: 17,
    maxBounds: [[bounds[0] - pad[0], bounds[1] - pad[1]], [bounds[2] + pad[0], bounds[3] + pad[1]]],
    style: {
      version: 8,
      sources: {
        dem: { type: 'raster-dem', tiles: ['igndem://{z}/{x}/{y}'], tileSize: DEM_SIZE, encoding: 'mapbox', minzoom: 10, maxzoom: 14, bounds: tileBounds },
        ...(SHADE ? { lidar: { type: 'raster', tiles: [SHADE], tileSize: 256, minzoom: 10, maxzoom: 17, bounds: tileBounds } } : {}),
        buildings: EMPTY(), lifts: EMPTY(), 'lift-ends': EMPTY(), pistes: EMPTY(),
        ...sources,
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#11181f' } },
        { id: 'relief', type: 'color-relief', source: 'dem', paint: { 'color-relief-color': reliefExpr(BASE_STOPS), 'color-relief-opacity': 1 } },
        ...under,
        { id: 'hillshade', type: 'hillshade', source: 'dem', paint: {
          'hillshade-method': 'igor', 'hillshade-exaggeration': 0.75, 'hillshade-illumination-direction': 315, 'hillshade-illumination-anchor': 'map',
          'hillshade-shadow-color': 'rgba(2,5,12,0.85)', 'hillshade-highlight-color': 'rgba(220,235,255,0.42)', 'hillshade-accent-color': 'rgba(0,0,0,0.25)' } },
        lidarLayer,
        // A dark edge keeps the run colours apart from the snow layers (1 Jan 2027: contrast 1 to 1.6 without it); black runs get a light one. The halo marks the hovered or selected run
        { id: 'pistes-edge', type: 'line', source: 'pistes', filter: ['!=', ['get', 'c'], 'black'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
          'line-color': '#11181f', 'line-width': ['interpolate', ['linear'], ['zoom'], 11, ['case', ['==', ['get', 'l'], 1], 1.2, 2.5], 14, ['case', ['==', ['get', 'l'], 1], 2.6, 4.6], 17, 7.5],
          'line-opacity': ['case', ['boolean', ['feature-state', 'dim'], false], 0, ['boolean', ['feature-state', 'shut'], false], 0.1, 0.8] } },
        { id: 'pistes-casing', type: 'line', source: 'pistes', filter: ['==', ['get', 'c'], 'black'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
          'line-color': 'rgba(235,242,255,.75)', 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 14, 4, 17, 7],
          'line-opacity': ['case', ['boolean', ['feature-state', 'dim'], false], 0.12, ['boolean', ['feature-state', 'shut'], false], 0.25, 1] } },
        { id: 'pistes-halo', type: 'line', source: 'pistes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff',
          'line-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], 0.95, ['boolean', ['feature-state', 'hover'], false], 0.45, 0],
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 5, 14, 9, 17, 13] } },
        { id: 'pistes', type: 'line', source: 'pistes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': PISTE_COLOUR,
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, ['case', ['==', ['get', 'l'], 1], 0.6, 1.3], 14, ['case', ['==', ['get', 'l'], 1], 1.4, 2.6], 17, 4.5],
          'line-opacity': ['case', ['boolean', ['feature-state', 'dim'], false], 0.12, ['boolean', ['feature-state', 'shut'], false], 0.25, 0.92] } },
        // a run whose state the resort does not give is cut into dashes: it must not look open
        { id: 'pistes-unknown', type: 'line', source: 'pistes', paint: { 'line-color': '#11181f', 'line-dasharray': [0.7, 1.1],
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.5, 14, 4.6, 17, 7.5], 'line-opacity': ['case', ['boolean', ['feature-state', 'dim'], false], 0, ['boolean', ['feature-state', 'unknown'], false], 1, 0] } },
        { id: 'pistes-hit', type: 'line', source: 'pistes', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 16 } },
        // lifts as on a piste map: a pale cable with a tick per pylon and a block at each station. The type shows in the
        // pattern: chairlift = cable + pylon ticks; gondola / cable car = thicker cable + cabins; drag lift = dashed
        // cable; carpet = short dots. Hover (or tap) gives the name and type. Classes are set on load (liftClass).
        { id: 'lifts-hit', type: 'line', source: 'lifts', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 14 } },
        { id: 'lifts', type: 'line', source: 'lifts', filter: ['!=', ['get', 'c'], 'drag'], layout: { 'line-cap': 'round' }, paint: { 'line-color': LIFT_INK,
          'line-opacity': ['match', ['get', 'c'], 'carpet', 0.8, 0.92],
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, ['match', ['get', 'c'], 'gondola', 1.4, 'carpet', 0.8, 1], 16, ['match', ['get', 'c'], 'gondola', 2.8, 'carpet', 1.6, 1.8]],
          'line-dasharray': ['match', ['get', 'c'], 'carpet', ['literal', [0.5, 1.6]], ['literal', [1, 0]]] } },
        { id: 'lifts-drag', type: 'line', source: 'lifts', filter: ['==', ['get', 'c'], 'drag'], paint: { 'line-color': LIFT_INK, 'line-opacity': 0.9,
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.9, 16, 1.7], 'line-dasharray': [3, 2] } },
        { id: 'lifts-marks', type: 'symbol', source: 'lifts', minzoom: 12.5, filter: ['match', ['get', 'c'], ['chair', 'gondola'], true, false], layout: {
          'symbol-placement': 'line', 'symbol-spacing': ['interpolate', ['linear'], ['zoom'], 12.5, 22, 16, 46], 'icon-image': ['match', ['get', 'c'], 'gondola', 'lift-cabin', 'lift-pylon'],
          'icon-size': ['interpolate', ['linear'], ['zoom'], 12.5, 0.6, 16, 1], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
        { id: 'lifts-ends', type: 'circle', source: 'lift-ends', minzoom: 12, paint: { 'circle-color': '#0b121c', 'circle-stroke-color': LIFT_INK, 'circle-stroke-width': 1.3,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 2, 16, 3.6], 'circle-pitch-alignment': 'map' } },
        { id: 'buildings', type: 'fill-extrusion', source: 'buildings', minzoom: 12.5, paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 3, '#6b6359', 20, '#82786b', 45, '#978c7e'],
          'fill-extrusion-height': ['coalesce', ['get', 'h'], 6], 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.92, 'fill-extrusion-vertical-gradient': true } },
        ...over,
      ],
      sky: { 'sky-color': '#141d26', 'horizon-color': '#31414f', 'fog-color': '#11181f', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.5, 'fog-ground-blend': 0.75, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 12, 0] },
    },
  });
  if (!mini) map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }), 'bottom-left');
  // keep the canvas the size of its frame (layout can settle after the map is created)
  if (window.ResizeObserver) new ResizeObserver(() => map.resize()).observe(typeof container === 'string' ? document.getElementById(container) : container);

  const api = { map, ready: false };
  if (!mini) labelMajorPeaks(map, tileBounds, fmt); // no names on mini maps
  const get = async (url, opt) => { try { const r = await fetch(url, opt); return r.ok ? r.json() : null; } catch (e) { return null; } };
  // runs and lifts first (small); buildings (several MB) only once someone zooms in far enough to see them
  api.loaded = new Promise(resolve => map.once('style.load', async () => { // not 'load': that one waits for every terrain tile, and a slow server left the map without runs
    const [p, l] = await Promise.all([get(`${dataUrl('pistes')}pistes.geojson`), get(`${dataUrl()}lifts.geojson`)]);
    if (p) { api.pistes = p; map.getSource('pistes').setData(p); }
    if (l) { const fc = liftData(l); api.lifts = fc; map.getSource('lifts').setData(fc); map.getSource('lift-ends').setData(liftEnds(fc)); }
    api.ready = true; resolve(api);
  }));
  if (!mini) {
    let asked = false;
    const maybeBuildings = async () => {
      if (asked || map.getZoom() < 12.5 || map.getLayoutProperty('buildings', 'visibility') === 'none') return;
      asked = true; const fc = await get(`${dataUrl()}buildings.geojson`);
      if (fc) map.getSource('buildings').setData(fc); else asked = false;
    };
    map.on('zoomend', maybeBuildings); map.on('load', maybeBuildings); api.loadBuildings = () => { maybeBuildings(); };
    // 3D conifers (assets/js/trees.js), for every domain (tree mask <domain>/data/trees.png; DOMAIN.trees: false turns them off): module and mask fetched from zoom 12.8
    let treesAsked = false;
    const maybeTrees = () => {
      if (treesAsked || DOMAIN_INFO.trees === false || map.getZoom() < 12.8) return;
      treesAsked = true; import('./trees.js').then(m => { api.loaded.then(() => api.trees?.rebuild()); api.trees = m.addTrees(map, { url: dataUrl(), getDem, lines: () => [api.pistes, api.lifts], beforeIds: ['buildings', 'pistes-edge'] }); })
        .catch(e => { console.warn('trees', e); treesAsked = false; });
    };
    map.on('zoomend', maybeTrees); map.on('load', maybeTrees);
  } // mini maps never load buildings

  // lift icons (pylon tick across the cable, cabin on it), drawn once; the line placement turns them with the cable
  const icon = (name, w, h, draw) => { if (map.hasImage(name)) return; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); map.addImage(name, c.getContext('2d').getImageData(0, 0, w, h), { pixelRatio: 2 }); };
  map.once('style.load', () => {
    icon('lift-pylon', 6, 22, g => { g.fillStyle = LIFT_INK; g.fillRect(1.5, 1, 3, 20); });
    icon('lift-cabin', 14, 14, g => { g.fillStyle = '#0b121c'; g.strokeStyle = LIFT_INK; g.lineWidth = 2; g.beginPath(); g.roundRect(2, 2, 10, 10, 2.5); g.fill(); g.stroke(); });
  });
  // a lift's name and type under the pointer (tap on touch screens)
  if (!mini) {
    const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: true, className: 'run-tip', offset: 10 });
    const show = e => { const p = e.features[0].properties; const el = document.createElement('span'); const b = document.createElement('b'); b.textContent = p.n || liftKind(p.c); el.append(b);
      if (p.n) el.append(` · ${liftKind(p.c)}`); tip.setLngLat(e.lngLat).setDOMContent(el).addTo(map); };
    map.on('mousemove', 'lifts-hit', e => { if (!map.queryRenderedFeatures(e.point, { layers: ['pistes-hit'] }).length) show(e); });
    map.on('mouseleave', 'lifts-hit', () => tip.remove());
    map.on('click', 'lifts-hit', e => { if (!map.queryRenderedFeatures(e.point, { layers: ['pistes-hit'] }).length) show(e); });
  }

  // hover halo and click on a run
  let hoverId = null, selId = null;
  const setHover = id => { if (hoverId !== null) map.setFeatureState({ source: 'pistes', id: hoverId }, { hover: false }); hoverId = id; if (id !== null) map.setFeatureState({ source: 'pistes', id }, { hover: true }); };
  map.on('mousemove', 'pistes-hit', e => { const f = e.features[0]; setHover(f.id); map.getCanvas().style.cursor = f.properties.name && opts.onRunClick ? 'pointer' : ''; if (opts.onRunHover) opts.onRunHover(f.properties, e.lngLat); });
  map.on('mouseleave', 'pistes-hit', () => { setHover(null); map.getCanvas().style.cursor = ''; if (opts.onRunHover) opts.onRunHover(null); });
  map.on('click', 'pistes-hit', e => { const p = e.features[0].properties; if (opts.onRunClick && p.name) opts.onRunClick(p.id); });

  const fidOf = id => api.pistes ? api.pistes.features.findIndex(f => f.properties.id === id) : -1;
  api.select = id => { if (selId !== null && selId >= 0) map.setFeatureState({ source: 'pistes', id: selId }, { sel: false }); selId = id ? fidOf(id) : null; if (selId !== null && selId >= 0) map.setFeatureState({ source: 'pistes', id: selId }, { sel: true }); };
  api.bboxOf = id => { const f = api.pistes.features[fidOf(id)]; const c = f.geometry.coordinates.flat(); return [[Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1]))], [Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))]]; };
  // the point that follows the reader along a run's profile; null takes it away
  let spot = null;
  api.point = ll => {
    if (!ll) { spot?.remove(); spot = null; return; }
    if (spot) { spot.setLngLat(ll); return; }
    const el = document.createElement('div'); el.className = 'run-spot'; el.setAttribute('aria-hidden', 'true');
    spot = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(map);
  };
  api.fit = (b, padding = 60) => map.fitBounds(b, { padding, duration: 700, maxZoom: 15.2 });
  api.focus = (id, padding) => { api.select(id); api.fit(api.bboxOf(id), padding); };
  // dim every run that does not pass the filter
  // closed runs stay on the map, pale (assets/js/run-status.js)
  api.shut = (is, unknown = () => false) => { if (api.pistes) api.pistes.features.forEach((f, i) => map.setFeatureState({ source: 'pistes', id: i }, { shut: is(f.properties.id), unknown: f.properties.l !== 1 && unknown(f.properties.id) })); };
  api.filter = keep => { if (api.pistes) api.pistes.features.forEach((f, i) => map.setFeatureState({ source: 'pistes', id: i }, { dim: !keep(f.properties) })); };
  api.setVisible = (layer, on) => {
    const ids = { buildings: ['buildings'], lifts: ['lifts', 'lifts-drag', 'lifts-marks', 'lifts-ends', 'lifts-hit'], pistes: ['pistes', 'pistes-edge', 'pistes-casing', 'pistes-unknown', 'pistes-halo', 'pistes-hit'], lidar: ['lidar'] }[layer] || [layer];
    ids.forEach(id => map.getLayer(id) && map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'));
    if (layer === 'buildings' && on && api.loadBuildings) api.loadBuildings();
  };
  api.set3D = (on, view = {}) => {
    if (on) { map.setTerrain({ source: 'dem', exaggeration: 1.2 }); map.easeTo({ pitch: 62, duration: 1600, ...view }); }
    else { map.setTerrain(null); map.easeTo({ pitch: 0, bearing: 0, duration: 900 }); }
  };
  return api;
}
