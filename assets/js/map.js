// Weather map: the shared base map (assets/js/basemap.js: IGN relief, 3D, lifts, buildings, runs) plus the snow layers
// (fresh snow, snow depth by elevation × slope × aspect, snow line) and the Sentinel-2 image.
import { SITE } from './config.js';
import { fmt, L } from './i18n.js';
import { dataUrl, pageUrl } from './site.js';
import { createBaseMap, getDem, tileBBox3857, addProtocol, BASE_STOPS, reliefExpr } from './basemap.js';

const maplibregl = window.maplibregl;

// ---------- snow depth by elevation, slope and aspect, drawn pixel by pixel ----------
// The snowpack model gives a depth for each 100 m band × slope (0/15/30/45°) × aspect (8 directions); each pixel
// takes its elevation, slope and aspect from the IGN terrain and is coloured with the interpolated depth.
const snowState = { grid: null, stamp: 0 };
async function snowTile(params) {
  const [z, x, y] = params.url.replace('snowgrid://', '').split('/').map(Number);
  const g = snowState.grid; const { W, H, data } = await getDem(z, x, y);
  const out = new ImageData(W, H); const px = out.data;
  if (!g) return { data: await toPng(out) };
  const b = tileBBox3857(z, x, y);
  const lat = Math.atan(Math.sinh(((b[1] + b[3]) / 2) / 6378137)); // tile centre latitude
  const pix = ((b[2] - b[0]) / W) * Math.cos(lat); // ground metres per pixel
  const { bands, slopes, aspects, data: G } = g; const nc = 1 + (slopes.length - 1) * aspects.length; const nb = bands.length;
  const hs = new Float32Array(W * H);
  const at = (i, j) => data[Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const h = data[j * W + i]; if (!(h > -100 && h < 6000)) { hs[j * W + i] = -1; continue; }
    const dzdx = (at(i + 1, j) - at(i - 1, j)) / (2 * pix), dzdn = (at(i, j - 1) - at(i, j + 1)) / (2 * pix);
    const slope = Math.atan(Math.hypot(dzdx, dzdn)) * 180 / Math.PI;
    let aspect = Math.atan2(-dzdx, -dzdn) * 180 / Math.PI; if (aspect < 0) aspect += 360;
    // elevation
    const fb = Math.max(0, Math.min(nb - 1.001, (h - bands[0]) / 100)); const b0 = Math.floor(fb), wb = fb - b0;
    // slope
    const fs = Math.min(slopes.length - 1.001, slope / 15); const s0 = Math.floor(fs), ws = fs - s0;
    // aspect (circular)
    const fa = aspect / 45; const a0 = Math.floor(fa) % 8, a1 = (a0 + 1) % 8, wa = fa - Math.floor(fa);
    const cls = (si, ai) => (si === 0 ? 0 : 1 + (si - 1) * 8 + ai);
    const val = bi => {
      const v = (si, ai) => G[bi * nc + cls(si, ai)];
      const lo = s0 === 0 ? v(0, 0) : v(s0, a0) * (1 - wa) + v(s0, a1) * wa;
      const hi = v(s0 + 1, a0) * (1 - wa) + v(s0 + 1, a1) * wa;
      return lo * (1 - ws) + hi * ws;
    };
    hs[j * W + i] = val(b0) * (1 - wb) + val(b0 + 1) * wb;
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, v = hs[k]; if (v < 0) continue;
    let c;
    if (v >= 1) {
      const edge = (i > 0 && hs[k - 1] >= 0 && hs[k - 1] < 1) || (i < W - 1 && hs[k + 1] >= 0 && hs[k + 1] < 1) || (j > 0 && hs[k - W] >= 0 && hs[k - W] < 1) || (j < H - 1 && hs[k + W] >= 0 && hs[k + W] < 1);
      c = edge ? EDGE_RGB : DEPTH_LUT[Math.min(DEPTH_LUT.length - 1, Math.round(v))];
    } else c = BARE_LUT[Math.max(0, Math.min(BARE_LUT.length - 1, Math.round((data[k] - 400) / 10)))];
    px[k * 4] = c[0]; px[k * 4 + 1] = c[1]; px[k * 4 + 2] = c[2]; px[k * 4 + 3] = 255;
  }
  return { data: await toPng(out) };
}
async function toPng(img) {
  const canvas = new OffscreenCanvas(img.width, img.height); canvas.getContext('2d').putImageData(img, 0, 0);
  return (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer();
}
const rgbOf = c => { const o = window.d3.rgb(c); return [o.r, o.g, o.b]; };
let DEPTH_LUT, BARE_LUT; const EDGE_RGB = [191, 239, 255];
function buildLuts() {
  DEPTH_LUT = Array.from({ length: 401 }, (_, cm) => rgbOf(depthColor(Math.max(1, cm), 1500)));
  BARE_LUT = Array.from({ length: 321 }, (_, k) => rgbOf(bareAt(400 + k * 10)));
}

// ---------- palettes ----------
// Fresh snow ramp (cm): from the terrain tint to glacier blue to white
export const SNOW_RAMP = [[0, null], [1, '#1d3a5f'], [5, '#2370cd'], [10, '#519ced'], [20, '#84b9f3'], [35, '#b6d5f8'], [60, '#dff3ff'], [100, '#ffffff']];
// Fresh snow classes (cm, lower bound → colour): sharp steps so amounts read at a glance; big dumps turn lavender
export const SNOW_CLASSES = [[1, '#1f4a80'], [5, '#2c6fc2'], [10, '#4a98ec'], [20, '#82bff6'], [30, '#bfe0fb'], [50, '#f4f9ff'], [80, '#c7b5ff']];
const snowClass = cm => { let k = -1; SNOW_CLASSES.forEach(([lo], i) => { if (cm >= lo) k = i; }); return k; };

// Snow depth ramp (cm): any snow is already a clear cold blue, deepening to white; bare ground is a warm earth
// tone, so the snow line reads at a glance
export const DEPTH_RAMP = [[0, null], [1, '#4f7fbf'], [10, '#6f9bd6'], [25, '#98bce9'], [50, '#c4dbf5'], [100, '#e9f3fd'], [200, '#ffffff']];
const BARE_STOPS = [[400, '#2a2a20'], [1000, '#323026'], [1600, '#3b372b'], [2200, '#454033'], [3000, '#4f4a3e'], [3600, '#58534a']];
export const BARE_COLOR = '#3b372b';

function baseAt(z) {
  for (let i = 1; i < BASE_STOPS.length; i++) if (z <= BASE_STOPS[i][0]) {
    const [z0, c0] = BASE_STOPS[i - 1], [z1, c1] = BASE_STOPS[i];
    return window.d3.interpolateRgb(c0, c1)((z - z0) / (z1 - z0));
  }
  return BASE_STOPS[BASE_STOPS.length - 1][1];
}
function bareAt(z) {
  for (let i = 1; i < BARE_STOPS.length; i++) if (z <= BARE_STOPS[i][0]) {
    const [z0, c0] = BARE_STOPS[i - 1], [z1, c1] = BARE_STOPS[i];
    return window.d3.interpolateRgb(c0, c1)(Math.max(0, (z - z0) / (z1 - z0)));
  }
  return BARE_STOPS[BARE_STOPS.length - 1][1];
}
function snowColor(cm, z) {
  if (!(cm > 0.5)) return baseAt(z);
  if (cm <= SNOW_RAMP[1][0]) return window.d3.interpolateRgb(baseAt(z), SNOW_RAMP[1][1])(cm / SNOW_RAMP[1][0]);
  return rampColor(cm, SNOW_RAMP.slice(1));
}
function rampColor(v, ramp) { // ramp: [[value, colour], ...] ascending
  if (v <= ramp[0][0]) return ramp[0][1];
  for (let i = 1; i < ramp.length; i++) if (v <= ramp[i][0]) return window.d3.interpolateRgb(ramp[i - 1][1], ramp[i][1])((v - ramp[i - 1][0]) / (ramp[i][0] - ramp[i - 1][0]));
  return ramp[ramp.length - 1][1];
}
// Snow on the ground: from 1 cm the terrain turns snow-blue to white; below, bare earth
const depthColor = (cm, z) => (cm >= 1 ? rampColor(cm, DEPTH_RAMP.slice(1)) : bareAt(z));

// ---------- map ----------
export function createMap(container, { onReady, onRunClick } = {}) {
  addProtocol('snowgrid', snowTile); buildLuts();
  const bounds = SITE.map.bounds.flat();
  // a run's name under the pointer; a click opens its page
  const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'run-tip', offset: 10 });
  const base = createBaseMap(container, {
    center: SITE.map.center, zoom: SITE.map.zoom, bounds, lidar: 'toggle',
    gestures: {
      'CooperativeGesturesHandler.WindowsHelpText': L('Ctrl + molette pour zoomer sur la carte', 'Ctrl + scroll to zoom the map'),
      'CooperativeGesturesHandler.MacHelpText': L('⌘ + molette pour zoomer sur la carte', '⌘ + scroll to zoom the map'),
      'CooperativeGesturesHandler.MobileHelpText': L('Deux doigts pour déplacer la carte', 'Use two fingers to move the map'),
    },
    sources: { snowgrid: { type: 'raster', tiles: ['snowgrid://{z}/{x}/{y}/0'], tileSize: 256, minzoom: 10, maxzoom: 14, bounds } },
    under: [{ id: 'snowgrid', type: 'raster', source: 'snowgrid', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }],
    onRunClick: onRunClick || (id => { location.href = pageUrl('pistes', id); }),
    onRunHover: (p, at) => { if (!p || !p.name) return tip.remove(); tip.setLngLat(at).setHTML(`<b></b>`).addTo(map); tip.getElement().querySelector('b').textContent = p.name; },
  });
  const map = base.map;

  const state = { mode: 'fresh', markers: [], labels: [] };

  map.on('load', () => {
    addLabels(map, state);
    const hide = () => { const el = document.getElementById('map-loading'); if (el) el.style.opacity = 0; };
    map.once('idle', hide); setTimeout(hide, 6000);
    loadSentinel2(map, state).finally(() => { if (onReady) onReady(); });
  });

  return {
    map, base,
    // Paint the terrain by fresh snow amount as a function of elevation: amounts = [[z, cm], ...]
    setFreshSnow(amounts) {
      state.mode = 'fresh'; map.setLayoutProperty('snowgrid', 'visibility', 'none');
      // classes: walk up in 5 m steps; each class boundary becomes a 5 m-wide colour step, below 1 cm the terrain tint
      const colorAt = z => { const k = snowClass(interp(amounts, z)); return k < 0 ? baseAt(z) : SNOW_CLASSES[k][1]; };
      const stops = []; let kPrev = null;
      for (let z = 400; z <= 3600; z += 5) {
        const k = snowClass(interp(amounts, z));
        if (k === kPrev) { if (k < 0 && z % 100 === 0) stops.push([z, baseAt(z)]); }
        else { if (kPrev !== null && stops.length && stops[stops.length - 1][0] !== z - 5) stops.push([z - 5, colorAt(z - 5)]); stops.push([z, colorAt(z)]); }
        kPrev = k;
      }
      if (stops[stops.length - 1][0] !== 3600) stops.push([3600, colorAt(3600)]);
      map.setPaintProperty('relief', 'color-relief-color', reliefExpr(stops));
      updateLabelValues(state, z => `${fmt(interp(amounts, z), 0)} cm`);
    },
    // Snow on the ground (cm) as a function of elevation: amounts = [[z, cm], ...]
    // grid (optional): depth by band × slope × aspect from the snowpack model, drawn pixel by pixel
    setSnowDepth(amounts, grid) {
      state.mode = 'depth';
      if (grid) {
        snowState.grid = grid; snowState.stamp++;
        map.getSource('snowgrid').setTiles([`snowgrid://{z}/{x}/{y}/${snowState.stamp}`]);
        map.setLayoutProperty('snowgrid', 'visibility', 'visible');
      } else map.setLayoutProperty('snowgrid', 'visibility', 'none');
      const stops = []; for (let z = 400; z <= 3600; z += 50) stops.push([z, depthColor(interp(amounts, z), z)]);
      // a thin glacier-blue line where the snow cover starts (1 cm)
      let zl = null; for (let z = 400; z < 3600; z += 5) if (interp(amounts, z) < 1 && interp(amounts, z + 5) >= 1) zl = z + 5;
      if (zl !== null) {
        const keep = stops.filter(([z]) => z < zl - 14 || z > zl + 14);
        keep.push([zl - 12, depthColor(0, zl)], [zl - 7, '#bfefff'], [zl + 7, '#bfefff'], [zl + 12, depthColor(Math.max(1, interp(amounts, zl + 12)), zl)]);
        stops.length = 0; keep.sort((a, b) => a[0] - b[0]).forEach(s => stops.push(s));
      }
      map.setPaintProperty('relief', 'color-relief-color', reliefExpr(stops));
      updateLabelValues(state, z => { const v = interp(amounts, z); return v < 0.5 ? (L('sans neige', 'no snow')) : `${fmt(v, 0)} cm`; });
    },
    // Snow line: terrain above the line in snow white, below in rain blue
    setSnowLine(lineZ) {
      state.mode = 'line'; map.setLayoutProperty('snowgrid', 'visibility', 'none');
      if (lineZ === null || lineZ === undefined) return;
      const stops = []; for (let z = 600; z <= 3400; z += 25) {
        const d = z - lineZ; const c = d < -60 ? window.d3.interpolateRgb(baseAt(z), '#1b4f8f')(0.55) : d > 60 ? window.d3.interpolateRgb(baseAt(z), '#dff3ff')(0.78) : '#ffd27a';
        stops.push([z, c]);
      }
      map.setPaintProperty('relief', 'color-relief-color', reliefExpr(stops));
      updateLabelValues(state, z => (z >= lineZ ? (L('neige', 'snow')) : (L('pluie', 'rain'))));
    },
    // Latest clear Sentinel-2 image (true colour), as an overlay on top of any snow layer
    setSatellite(on) {
      if (state.s2) map.setLayoutProperty('s2-rgb', 'visibility', on ? 'visible' : 'none');
    },
    get s2() { return state.s2; },
    setVisible: base.setVisible,
    set3D(on) { base.set3D(on, on ? SITE.map.view3d : {}); },
    orbit(on) {
      if (state.raf) cancelAnimationFrame(state.raf), state.raf = null;
      if (!on) return;
      const step = () => { map.setBearing(map.getBearing() + 0.08); state.raf = requestAnimationFrame(step); };
      step();
    },
  };
}


// Sentinel-2 snow map (20 m) and true-colour image, baked daily by the GitHub Action
async function loadSentinel2(map, state) {
  try {
    const r = await fetch(`${dataUrl()}snow/s2.json`, { cache: 'no-cache' }); if (!r.ok) return;
    const meta = await r.json(); const v = encodeURIComponent(meta.generated || '');
    map.addSource('s2rgb', { type: 'image', url: `${dataUrl()}snow/s2-rgb.jpg?v=${v}`, coordinates: meta.coordinates });
    // drawn above the map's hillshade: a snow-covered scene under a low sun already carries its own relief shading
    map.addLayer({ id: 's2-rgb', type: 'raster', source: 's2rgb', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.95, 'raster-fade-duration': 0 } }, 'lidar');
    state.s2 = meta;
  } catch (e) { /* no Sentinel-2 product yet */ }
}

function interp(pairs, z) {
  if (!pairs.length) return 0;
  if (z <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) if (z <= pairs[i][0]) { const [z0, v0] = pairs[i - 1], [z1, v1] = pairs[i]; return v0 + (v1 - v0) * (z - z0) / (z1 - z0); }
  return pairs[pairs.length - 1][1];
}

function addLabels(map, state) {
  for (const p of SITE.places) {
    const el = document.createElement('div');
    el.className = `map-label ${p.kind}`;
    el.innerHTML = `<div class="n">${p.name}</div><div class="z">${fmt(p.z)} m</div><div class="v" hidden></div>`;
    const mk = new maplibregl.Marker({ element: el, anchor: p.kind === 'peak' ? 'bottom' : 'center' }).setLngLat([p.lon, p.lat]).addTo(map);
    state.labels.push({ p, el, mk });
  }
}
function updateLabelValues(state, fn) {
  state.labels.forEach(({ p, el }) => {
    // values are modelled at the label's elevation, never measurements: shown with ≈, and not at all where flagged
    const v = el.querySelector('.v'); const txt = p.noValue ? null : fn(p.z);
    if (txt === null || txt === undefined) { v.hidden = true; return; }
    v.hidden = false; v.textContent = /^\d/.test(txt) ? `≈ ${txt}` : txt;
  });
}
