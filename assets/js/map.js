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
// ---------- sun and shade, drawn pixel by pixel ----------
// For a chosen time of day: the sun's position (NOAA approximation), then for each pixel the light on the slope
// (angle between the sun and the ground) and whether a mountain stands between the pixel and the sun (cast shadow).
// The horizon is searched along the sun's direction up to 25 km, in growing steps, on the same tile's terrain near the
// pixel and on coarser tiles (zoom ≤ 11) beyond. Clear sky: clouds are not taken into account.
const RAD = Math.PI / 180;
export function sunPos(ms, lat, lon) {
  const d = ms / 864e5 - 10957.5; // days since 1 Jan 2000, 12:00 UTC
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD, e = (23.439 - 3.6e-7 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = ((18.697374558 + 24.06570982441908 * d) % 24) * 15 * RAD;
  const H = gmst + lon * RAD - ra, la = lat * RAD;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H));
  let az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(H)); if (az < 0) az += 2 * Math.PI;
  return { alt, az }; // radians; azimuth clockwise from north
}
const sunState = { pos: null, stamp: 0 };
const R3857 = 20037508.342789244;
async function sunTile(params) {
  const [z, x, y] = params.url.replace('sungrid://', '').split('/').map(Number);
  const { W, H, data } = await getDem(z, x, y);
  const out = new ImageData(W, H); const px = out.data; const sp = sunState.pos;
  if (!sp) return { data: await toPng(out) };
  const b = tileBBox3857(z, x, y), tsz = b[2] - b[0];
  const lat = Math.atan(Math.sinh(((b[1] + b[3]) / 2) / 6378137)), cl = Math.cos(lat);
  const pix = (tsz / W) * cl; // ground metres per pixel
  const day = sp.alt > 0.005, tanA = Math.tan(Math.max(sp.alt, 0.005));
  const ux = Math.sin(sp.az), uy = Math.cos(sp.az); // towards the sun: east, north
  const sx = [Math.cos(sp.alt) * ux, Math.cos(sp.alt) * uy, Math.sin(sp.alt)];
  // coarse tiles on the sun's side, for the far horizon
  const zc = Math.min(z, 11), csz = (2 * R3857) / 2 ** zc, reach = 25000 / cl;
  const coarse = new Map();
  if (day) {
    const x0 = Math.min(b[0], b[0] + ux * reach), x1 = Math.max(b[2], b[2] + ux * reach), y0 = Math.min(b[1], b[1] + uy * reach), y1 = Math.max(b[3], b[3] + uy * reach);
    const tx0 = Math.floor((x0 + R3857) / csz), tx1 = Math.floor((x1 + R3857) / csz), ty0 = Math.floor((R3857 - y1) / csz), ty1 = Math.floor((R3857 - y0) / csz);
    const jobs = [];
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) jobs.push(getDem(zc, tx, ty).then(t => coarse.set(`${tx}/${ty}`, t), () => {}));
    await Promise.all(jobs);
  }
  const at = (i, j) => data[Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
  const bil = (a, w, hh, fx, fy) => { // bilinear, clamped to the tile
    fx = Math.min(w - 1.001, Math.max(0, fx - 0.5)); fy = Math.min(hh - 1.001, Math.max(0, fy - 0.5));
    const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * w + i;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + w] * (1 - u) + a[k + w + 1] * u) * v;
  };
  const elev = (mx, my) => { // fine tile when inside it, else coarse
    const fi = (mx - b[0]) / tsz * W, fj = (b[3] - my) / tsz * H;
    if (fi >= 0 && fi < W && fj >= 0 && fj < H) return bil(data, W, H, fi, fj);
    const tx = Math.floor((mx + R3857) / csz), ty = Math.floor((R3857 - my) / csz), t = coarse.get(`${tx}/${ty}`); if (!t) return -1e4;
    return bil(t.data, t.W, t.H, ((mx + R3857) / csz - tx) * t.W, ((R3857 - my) / csz - ty) * t.H);
  };
  // cast shadows, one ray per Q × Q pixels (from the block's lowest point): any terrain above the sun's line towards it.
  // Q = 1 when zoomed out (few tiles, coarse pixels), 2 from zoom 12
  // Soft edge: how far the horizon rises above the sun's line, over a few metres to a few tens of metres (grows with the
  // pixel size), so shadow borders blend instead of stepping along the terrain's pixels
  const Q = z < 12 ? 1 : 2, WQ = W / Q, HQ = H / Q, shadow = new Float32Array(WQ * HQ), soft = 6 + pix * Q * tanA * 1.5;
  if (day) for (let jb = 0; jb < HQ; jb++) for (let ib = 0; ib < WQ; ib++) {
    let h = Infinity; for (let b2 = 0; b2 < Q; b2++) for (let a2 = 0; a2 < Q; a2++) h = Math.min(h, data[(jb * Q + b2) * W + ib * Q + a2]);
    if (!(h > -100 && h < 6000)) continue;
    const mx = b[0] + (ib + 0.5) * Q / W * tsz, my = b[3] - (jb + 0.5) * Q / H * tsz;
    const dmax = Math.min(25000, (4850 - h) / tanA);
    let top = -Infinity;
    for (let dd = Q * pix; dd < dmax; dd = dd * 1.08 + 0.5 * Q * pix) {
      top = Math.max(top, elev(mx + ux * dd / cl, my + uy * dd / cl) - h - dd * tanA - 3); if (top > soft) break;
    }
    shadow[jb * WQ + ib] = Math.max(0, Math.min(1, (top + soft) / (2 * soft)));
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, h = data[k]; if (!(h > -100 && h < 6000)) continue;
    const dzdx = (at(i + 1, j) - at(i - 1, j)) / (2 * pix), dzdn = (at(i, j - 1) - at(i, j + 1)) / (2 * pix);
    const nl = Math.hypot(dzdx, dzdn, 1), inc = (-dzdx * sx[0] - dzdn * sx[1] + sx[2]) / nl; // cos of the sun's angle to the ground
    const lit = day && inc > 0 ? inc * (1 - shadow[((j / Q) | 0) * WQ + ((i / Q) | 0)]) : 0;
    const c = SUN_LUT[Math.round(lit * 100)];
    const m = (a, bb, t) => Math.round(a + (bb - a) * t);
    const br = SUN_BASE(h); // the terrain tint of that elevation
    px[k * 4] = m(br[0], c[0], c[3]); px[k * 4 + 1] = m(br[1], c[1], c[3]); px[k * 4 + 2] = m(br[2], c[2], c[3]); px[k * 4 + 3] = 255;
  }
  return { data: await toPng(out) };
}
// shade: deep blue; light: from cold grey-blue (grazing sun) to warm snow-white (sun square on the slope)
let SUN_LUT, SUN_BASE_LUT;
const SUN_BASE = h => SUN_BASE_LUT[Math.max(0, Math.min(SUN_BASE_LUT.length - 1, Math.round((h - 400) / 10)))];
function buildSunLuts() {
  SUN_BASE_LUT = Array.from({ length: 401 }, (_, k) => rgbOf(baseAt(400 + k * 10)));
  SUN_LUT = Array.from({ length: 101 }, (_, k) => {
    if (k === 0) return [...rgbOf('#07101f'), 0.55];
    const t = k / 100, c = rgbOf(window.d3.interpolateRgb('#8fa6c4', '#fff3d6')(Math.min(1, t * 1.15)));
    return [...c, 0.55 + 0.4 * t];
  });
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
  addProtocol('snowgrid', snowTile); addProtocol('sungrid', sunTile); buildLuts(); buildSunLuts();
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
    sources: { snowgrid: { type: 'raster', tiles: ['snowgrid://{z}/{x}/{y}/0'], tileSize: 256, minzoom: 10, maxzoom: 14, bounds },
      // the sun layer covers the whole pannable area, like the relief (no unshaded band at the edges)
      sungrid: { type: 'raster', tiles: ['sungrid://{z}/{x}/{y}/0'], tileSize: 256, minzoom: 10, maxzoom: 14, bounds: [bounds[0] - 0.05, bounds[1] - 0.04, bounds[2] + 0.05, bounds[3] + 0.04] } },
    under: [{ id: 'snowgrid', type: 'raster', source: 'snowgrid', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
      { id: 'sungrid', type: 'raster', source: 'sungrid', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }],
    onRunClick: onRunClick || (id => { location.href = pageUrl('pistes', id); }),
    onRunHover: (p, at) => { if (!p || !p.name) return tip.remove(); tip.setLngLat(at).setHTML(`<b></b>`).addTo(map); tip.getElement().querySelector('b').textContent = p.name; },
  });
  const map = base.map;

  const state = { mode: 'fresh', markers: [], labels: [] };
  // the sun layer replaces the usual north-west light of the hillshade; other layers put it back
  const leaveSun = () => {
    if (state.mode !== 'sun') return;
    map.setLayoutProperty('sungrid', 'visibility', 'none');
    map.setPaintProperty('hillshade', 'hillshade-illumination-direction', 315); map.setPaintProperty('hillshade', 'hillshade-exaggeration', 0.75);
  };

  let loaded = false, pending = null; // the last colouring asked for before the map was ready
  map.on('load', () => {
    addLabels(map, state);
    loaded = true; if (pending) pending();
    const hide = () => { const el = document.getElementById('map-loading'); if (el) el.style.opacity = 0; };
    map.once('idle', hide); setTimeout(hide, 6000);
    loadSentinel2(map, state).finally(() => { if (onReady) onReady(); });
  });

  const api = {
    map, base,
    // Paint the terrain by fresh snow amount as a function of elevation: amounts = [[z, cm], ...]
    setFreshSnow(amounts, near = () => null) { // near(place): the amount from the village nearest to it, null = from `amounts`
      leaveSun(); state.mode = 'fresh'; map.setLayoutProperty('snowgrid', 'visibility', 'none');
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
      updateLabelValues(state, (z, p) => `+${fmt(near(p) ?? interp(amounts, z), 0)} cm`); // '+': new snow, not the depth ('≈')
    },
    // Snow on the ground (cm) as a function of elevation: amounts = [[z, cm], ...]
    // grid (optional): depth by band × slope × aspect from the snowpack model, drawn pixel by pixel
    setSnowDepth(amounts, grid) {
      leaveSun(); state.mode = 'depth';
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
      leaveSun(); state.mode = 'line'; map.setLayoutProperty('snowgrid', 'visibility', 'none');
      if (lineZ === null || lineZ === undefined) return;
      const stops = []; for (let z = 600; z <= 3400; z += 25) {
        const d = z - lineZ; const c = d < -60 ? window.d3.interpolateRgb(baseAt(z), '#1b4f8f')(0.55) : d > 60 ? window.d3.interpolateRgb(baseAt(z), '#dff3ff')(0.78) : '#ffd27a';
        stops.push([z, c]);
      }
      map.setPaintProperty('relief', 'color-relief-color', reliefExpr(stops));
      updateLabelValues(state, z => (z >= lineZ ? (L('neige', 'snow')) : (L('pluie', 'rain'))));
    },
    // Sun and shade at a moment (ms): light on each slope and the mountains' shadows, clear sky. Returns the sun's position.
    setSun(ms) {
      const [lon, lat] = SITE.map.center; const pos = sunPos(ms, lat, lon);
      state.mode = 'sun'; map.setLayoutProperty('snowgrid', 'visibility', 'none');
      map.setPaintProperty('relief', 'color-relief-color', reliefExpr(BASE_STOPS));
      sunState.pos = pos; sunState.stamp++;
      map.getSource('sungrid').setTiles([`sungrid://{z}/{x}/{y}/${sunState.stamp}`]);
      map.setLayoutProperty('sungrid', 'visibility', 'visible');
      map.setPaintProperty('hillshade', 'hillshade-illumination-direction', (pos.az / RAD) % 360); map.setPaintProperty('hillshade', 'hillshade-exaggeration', 0.25);
      updateLabelValues(state, () => null);
      return pos;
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
  for (const k of ['setFreshSnow', 'setSnowDepth', 'setSnowLine', 'setSun']) {
    const paint = api[k]; api[k] = (...a) => { if (loaded) paint(...a); else pending = () => paint(...a); };
  }
  return api;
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
    el.className = `map-label ${p.kind}`; el.setAttribute('aria-hidden', 'true'); // drawn names: no 'Map marker' buttons for screen readers
    el.innerHTML = `<div class="n">${p.name}</div><div class="z">${fmt(p.z)} m</div><div class="v" hidden></div>`;
    const mk = new maplibregl.Marker({ element: el, anchor: p.kind === 'peak' ? 'bottom' : 'center' }).setLngLat([p.lon, p.lat]).addTo(map);
    state.labels.push({ p, el, mk });
  }
}
function updateLabelValues(state, fn) {
  state.labels.forEach(({ p, el }) => {
    // values are modelled at the label's elevation, never measurements: shown with ≈, and not at all where flagged
    const v = el.querySelector('.v'); const txt = p.noValue ? null : fn(p.z, p);
    if (txt === null || txt === undefined) { v.hidden = true; return; }
    v.hidden = false; v.textContent = /^\d/.test(txt) ? `≈ ${txt}` : txt;
  });
}
