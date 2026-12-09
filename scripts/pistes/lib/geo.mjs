// Geometry helpers and the IGN RGE ALTI reader shared by the pipeline scripts.
import fs from 'node:fs';
import path from 'node:path';

export const R_EARTH = 6378137;
export const D2R = Math.PI / 180, R2D = 180 / Math.PI;

// Web Mercator (EPSG:3857). Local ground distances = mercator distance × cos(lat).
export const toMerc = (lon, lat) => [lon * D2R * R_EARTH, Math.log(Math.tan(Math.PI / 4 + lat * D2R / 2)) * R_EARTH];
export const fromMerc = (x, y) => [x / R_EARTH * R2D, (2 * Math.atan(Math.exp(y / R_EARTH)) - Math.PI / 2) * R2D];

// Local metric frame (equirectangular around a reference latitude): precise to < 0.1 % over 30 km
export function localFrame(lon0, lat0) {
  const kx = Math.cos(lat0 * D2R) * D2R * 6371008.8, ky = D2R * 6371008.8;
  return { fwd: (lon, lat) => [(lon - lon0) * kx, (lat - lat0) * ky], inv: (x, y) => [lon0 + x / kx, lat0 + y / ky] };
}

export function hav(a, b) { // [lon, lat] pairs, metres
  const dl = (b[1] - a[1]) * D2R, dn = (b[0] - a[0]) * D2R;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * D2R) * Math.cos(b[1] * D2R) * Math.sin(dn / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.sqrt(x));
}

// Minimal TIFF reader for IGN's uncompressed float32 GeoTIFF (copied from corbier-meteo/assets/js/map.js)
export function readTiffFloat32(buf) {
  const dv = new DataView(buf.buffer ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : buf);
  const le = dv.getUint16(0) === 0x4949;
  const u16 = o => dv.getUint16(o, le), u32 = o => dv.getUint32(o, le);
  const ifd = u32(4); const n = u16(ifd);
  const tags = {};
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12; const tag = u16(e), type = u16(e + 2), count = u32(e + 4);
    if (type !== 3 && type !== 4) continue;
    const sz = type === 3 ? 2 : 4;
    const off = count * sz > 4 ? u32(e + 8) : e + 8;
    const vals = [];
    for (let k = 0; k < Math.min(count, 65536); k++) vals.push(type === 3 ? u16(off + k * 2) : u32(off + k * 4));
    tags[tag] = vals;
  }
  const W = tags[256][0], H = tags[257][0];
  if ((tags[259] || [1])[0] !== 1) throw new Error('compressed TIFF');
  const out = new Float32Array(W * H);
  const rd = o => dv.getFloat32(o, le);
  if (tags[324]) {
    const tw = tags[322][0], th = tags[323][0]; const offs = tags[324]; const across = Math.ceil(W / tw);
    offs.forEach((o, ti) => {
      const tx = (ti % across) * tw, ty = Math.floor(ti / across) * th;
      for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) { const X = tx + c, Y = ty + r; if (X < W && Y < H) out[Y * W + X] = rd(o + (r * tw + c) * 4); }
    });
  } else {
    const offs = tags[273]; const rps = (tags[278] || [H])[0];
    offs.forEach((o, si) => { const r0 = si * rps; for (let r = 0; r < rps && r0 + r < H; r++) for (let c = 0; c < W; c++) out[(r0 + r) * W + c] = rd(o + (r * W + c) * 4); });
  }
  return { W, H, data: out };
}

const WMS = 'https://data.geopf.fr/wms-r';
const sleep = ms => new Promise(r => setTimeout(r, ms));

export const LIDAR = 'IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93', RGEALTI = 'ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES';
async function fetchTiff(bbox, W, H, cacheFile, layer = RGEALTI) {
  if (fs.existsSync(cacheFile)) return readTiffFloat32(fs.readFileSync(cacheFile));
  const url = `${WMS}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${layer}&STYLES=&FORMAT=image/geotiff&CRS=EPSG:3857&BBOX=${bbox.join(',')}&WIDTH=${W}&HEIGHT=${H}`;
  for (let k = 0; k < 5; k++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'alps-snow (open data pipeline)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const b = Buffer.from(await r.arrayBuffer());
      const t = readTiffFloat32(b);
      fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, b);
      return t;
    } catch (e) { console.log('  DEM retry', k + 1, e.message); await sleep(2000 * (k + 1)); }
  }
  throw new Error('DEM failed ' + bbox.join(','));
}

// ---------- swissALTI3D (swisstopo, open government data): 1 km × 1 km cloud-optimised GeoTIFFs at 2 m in LV95,
// listed by the STAC API. A Web-Mercator tile is filled by sampling them (bilinear) at its pixel centres.
export const SWISSALTI3D = 'swissalti3d';
// WGS84 -> LV95 (swisstopo's approximate formulas, about 1 m)
export function toLV95(lon, lat) {
  const p = (lat * 3600 - 169028.66) / 10000, l = (lon * 3600 - 26782.5) / 10000;
  return [2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3,
    1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3];
}
const STAC = 'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items';
let saltiIdx = null; const saltiTiles = new Map();
async function saltiIndex(wgs /* [w, s, e, n] */, log) {
  const idx = new Map(); let url = `${STAC}?bbox=${wgs.join(',')}&limit=100`;
  while (url) {
    const r = await fetch(url, { headers: { 'user-agent': 'alps-snow (open data pipeline)' } }); if (!r.ok) throw new Error('STAC HTTP ' + r.status);
    const j = await r.json();
    for (const f of j.features) {
      const m = f.id.match(/_(\d{4})_(\d{4})-(\d{4})$/); if (!m) continue;
      const a = Object.values(f.assets).find(x => x['eo:gsd'] === 2 && /geotiff/.test(x.type)); if (!a) continue;
      const k = `${m[2]}-${m[3]}`; if (!idx.has(k) || idx.get(k).year < +m[1]) idx.set(k, { year: +m[1], href: a.href });
    }
    url = j.links.find(l => l.rel === 'next')?.href || null;
  }
  log(`  swissALTI3D: ${idx.size} km² tiles listed`);
  return idx;
}
function saltiTile(k, cacheDir) {
  if (!saltiTiles.has(k)) saltiTiles.set(k, (async () => {
    const e = saltiIdx.get(k); if (!e) return null;
    const f = path.join(cacheDir, 'swissalti3d', path.basename(e.href)); let buf;
    if (fs.existsSync(f)) buf = fs.readFileSync(f);
    else {
      for (let t = 0; t < 4 && !buf; t++) {
        try { const r = await fetch(e.href); if (!r.ok) throw new Error('HTTP ' + r.status); buf = Buffer.from(await r.arrayBuffer()); }
        catch (err) { console.log('  swissALTI3D retry', k, err.message); await sleep(2000 * (t + 1)); }
      }
      if (!buf) throw new Error('swissALTI3D failed ' + k);
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf);
    }
    const { fromArrayBuffer } = await import('geotiff');
    const img = await (await fromArrayBuffer(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))).getImage();
    const [data] = await img.readRasters(); const [E0, , , N1] = img.getBoundingBox();
    return { W: img.getWidth(), H: img.getHeight(), data, E0, N1, res: (img.getBoundingBox()[2] - E0) / img.getWidth() };
  })());
  return saltiTiles.get(k);
}
async function saltiAt(E, N, cacheDir) {
  const t = await saltiTile(`${Math.floor(E / 1000)}-${Math.floor(N / 1000)}`, cacheDir); if (!t) return NaN;
  const px = (E - t.E0) / t.res - 0.5, py = (t.N1 - N) / t.res - 0.5;
  const x0 = Math.max(0, Math.min(t.W - 2, Math.floor(px))), y0 = Math.max(0, Math.min(t.H - 2, Math.floor(py)));
  const fx = Math.max(0, Math.min(1, px - x0)), fy = Math.max(0, Math.min(1, py - y0)); const d = t.data, W = t.W;
  const v = (d[y0 * W + x0] * (1 - fx) + d[y0 * W + x0 + 1] * fx) * (1 - fy) + (d[(y0 + 1) * W + x0] * (1 - fx) + d[(y0 + 1) * W + x0 + 1] * fx) * fy;
  return v > -100 && v < 6000 ? v : NaN;
}
// a size × size grid over the mercator bbox, cached as raw float32 (row 0 = north)
async function saltiGrid(bbox, size, cacheFile, log) {
  if (fs.existsSync(cacheFile)) return { W: size, H: size, data: new Float32Array(new Uint8Array(fs.readFileSync(cacheFile)).buffer) };
  if (!saltiIdx) {
    const [w, s] = fromMerc(bbox[0], bbox[1]), [e, n] = fromMerc(bbox[2], bbox[3]);
    saltiIdx = await saltiIndex([w, s, e, n].map(v => +v.toFixed(5)), log);
  } else {
    // tiles outside the first index: list them too
    const [w, s] = fromMerc(bbox[0], bbox[1]), [e, n] = fromMerc(bbox[2], bbox[3]);
    const [E1, N1] = toLV95(w, s), [E2, N2] = toLV95(e, n);
    const miss = []; for (let x = Math.floor(Math.min(E1, E2) / 1000); x <= Math.floor(Math.max(E1, E2) / 1000); x++) for (let y = Math.floor(Math.min(N1, N2) / 1000); y <= Math.floor(Math.max(N1, N2) / 1000); y++) if (!saltiIdx.has(`${x}-${y}`)) miss.push(1);
    if (miss.length) for (const [k, v] of await saltiIndex([w, s, e, n].map(v => +v.toFixed(5)), log)) saltiIdx.set(k, v);
  }
  const res = (bbox[2] - bbox[0]) / size; const data = new Float32Array(size * size);
  for (let j = 0; j < size; j++) {
    const y = bbox[3] - (j + 0.5) * res;
    for (let i = 0; i < size; i++) { const [lon, lat] = fromMerc(bbox[0] + (i + 0.5) * res, y); const [E, N] = toLV95(lon, lat); data[j * size + i] = await saltiAt(E, N, path.dirname(path.dirname(cacheFile))); }
  }
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, Buffer.from(data.buffer));
  return { W: size, H: size, data };
}

// ---------- BEV ALS DTM (Austria, Bundesamt für Eich- und Vermessungswesen, CC BY 4.0): 1 m terrain model from airborne
// laser scanning, one cloud-optimised GeoTIFF per 50 km tile in ETRS89-LAEA (EPSG:3035), read by HTTP range: a grid
// reads only the window it needs from each tile it touches. Outside Austria the tiles are nodata (-9999) or absent.
export const BEVALS = 'bev-als';
const BEV = 'https://data.bev.gv.at/download/ALS/DTM/20250915/';
// WGS84 (GRS80) -> ETRS89-LAEA (EPSG:3035), Snyder's ellipsoidal formulas (mm-level)
export function to3035(lon, lat) {
  const a = 6378137, e2 = 0.00669438002290, e = Math.sqrt(e2);
  const q = p => { const s = Math.sin(p); return (1 - e2) * (s / (1 - e2 * s * s) - Math.log((1 - e * s) / (1 + e * s)) / (2 * e)); };
  const lat0 = 52 * D2R, lon0 = 10 * D2R, qp = q(Math.PI / 2), q0 = q(lat0), q1 = q(lat * D2R);
  const b0 = Math.asin(q0 / qp), b = Math.asin(q1 / qp), Rq = a * Math.sqrt(qp / 2);
  const m0 = Math.cos(lat0) / Math.sqrt(1 - e2 * Math.sin(lat0) ** 2), Dd = a * m0 / (Rq * Math.cos(b0));
  const dl = lon * D2R - lon0, B = Rq * Math.sqrt(2 / (1 + Math.sin(b0) * Math.sin(b) + Math.cos(b0) * Math.cos(b) * Math.cos(dl)));
  return [4321000 + B * Dd * Math.cos(b) * Math.sin(dl), 3210000 + (B / Dd) * (Math.cos(b0) * Math.sin(b) - Math.sin(b0) * Math.cos(b) * Math.cos(dl))];
}
const bevImgs = new Map();
function bevImage(E0, N0) { // the tile's first image (full resolution), or null where BEV has no tile
  const k = `${N0}E${E0}`;
  if (!bevImgs.has(k)) bevImgs.set(k, (async () => {
    const { fromUrl } = await import('geotiff');
    for (let t = 0; t < 4; t++) {
      try {
        const head = await fetch(`${BEV}ALS_DTM_CRS3035RES50000mN${N0}E${E0}.tif`, { method: 'HEAD' });
        if (head.status === 404) return null;
        const img = await (await fromUrl(`${BEV}ALS_DTM_CRS3035RES50000mN${N0}E${E0}.tif`, { allowFullFile: false })).getImage();
        const [x0, , x1, y1] = img.getBoundingBox();
        return { img, x0, y1, res: (x1 - x0) / img.getWidth(), W: img.getWidth(), H: img.getHeight() };
      } catch (e) { console.log('  BEV retry', k, e.message); await sleep(2000 * (t + 1)); }
    }
    throw new Error('BEV tile failed ' + k);
  })());
  return bevImgs.get(k);
}
async function bevGrid(bbox, size, cacheFile) {
  if (fs.existsSync(cacheFile)) return { W: size, H: size, data: new Float32Array(new Uint8Array(fs.readFileSync(cacheFile)).buffer) };
  const res = (bbox[2] - bbox[0]) / size; const n = size * size;
  const E = new Float64Array(n), N = new Float64Array(n);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const [lon, lat] = fromMerc(bbox[0] + (i + 0.5) * res, bbox[3] - (j + 0.5) * res); const [e, nn] = to3035(lon, lat);
    E[j * size + i] = e; N[j * size + i] = nn;
  }
  const data = new Float32Array(n).fill(NaN);
  // group the pixels by 50 km tile, read each tile's window once (2 px margin), sample bilinear
  const groups = new Map();
  for (let q = 0; q < n; q++) { const k = `${Math.floor(N[q] / 50000) * 50000}_${Math.floor(E[q] / 50000) * 50000}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
  for (const [k, qs] of groups) {
    const [N0, E0] = k.split('_').map(Number); const t = await bevImage(E0, N0); if (!t) continue;
    let ex0 = Infinity, ex1 = -Infinity, ny0 = Infinity, ny1 = -Infinity;
    for (const q of qs) { ex0 = Math.min(ex0, E[q]); ex1 = Math.max(ex1, E[q]); ny0 = Math.min(ny0, N[q]); ny1 = Math.max(ny1, N[q]); }
    const c0 = Math.max(0, Math.floor((ex0 - t.x0) / t.res) - 2), c1 = Math.min(t.W, Math.ceil((ex1 - t.x0) / t.res) + 3);
    const r0 = Math.max(0, Math.floor((t.y1 - ny1) / t.res) - 2), r1 = Math.min(t.H, Math.ceil((t.y1 - ny0) / t.res) + 3);
    let win = null;
    for (let a = 0; a < 4 && !win; a++) { try { [win] = await t.img.readRasters({ window: [c0, r0, c1, r1] }); } catch (e) { console.log('  BEV window retry', k, e.message); await sleep(2000 * (a + 1)); } }
    if (!win) throw new Error('BEV window failed ' + k);
    const W = c1 - c0, H = r1 - r0;
    for (const q of qs) {
      const px = (E[q] - t.x0) / t.res - 0.5 - c0, py = (t.y1 - N[q]) / t.res - 0.5 - r0;
      const x0 = Math.max(0, Math.min(W - 2, Math.floor(px))), y0 = Math.max(0, Math.min(H - 2, Math.floor(py)));
      const fx = Math.max(0, Math.min(1, px - x0)), fy = Math.max(0, Math.min(1, py - y0));
      const a = win[y0 * W + x0], b = win[y0 * W + x0 + 1], c = win[(y0 + 1) * W + x0], d = win[(y0 + 1) * W + x0 + 1];
      if ([a, b, c, d].some(v => !(v > -100 && v < 6000))) continue; // nodata at the edge of the survey
      data[q] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
    }
  }
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, Buffer.from(data.buffer));
  return { W: size, H: size, data };
}

// ---------- Italy: terrain models served by WCS in UTM zone 32N (GeoTIFF windows), resampled bilinear onto the tile.
// South Tyrol: Provincia di Bolzano DTM 2.5 m (laser, CC0, EPSG:25832); all of Italy: INGV TINITALY 10 m (CC BY 4.0,
// EPSG:32632; ETRS89 and WGS84 differ by < 1 m here).
export const BZDTM = 'bz-dtm', TINITALY = 'tinitaly';
const ITWCS = {
  [BZDTM]: { res: 2.5, url: (e0, n0, e1, n1) => `https://geoservices9.civis.bz.it/geoserver/ows?service=WCS&version=2.0.1&request=GetCoverage&coverageId=p_bz-Elevation__DigitalTerrainModel-2.5m&subset=E(${e0},${e1})&subset=N(${n0},${n1})&format=image/tiff` },
  [TINITALY]: { res: 10, url: (e0, n0, e1, n1) => `https://tinitaly.pi.ingv.it/TINItaly_1_1/wms?service=WCS&version=2.0.1&request=GetCoverage&coverageId=TINItaly_1_1__tinitaly_dem&subset=E(${e0},${e1})&subset=N(${n0},${n1})&format=image/tiff` },
};
// WGS84 -> UTM 32N (Krüger series, mm-level)
export function toUTM32(lon, lat) {
  const a = 6378137, f = 1 / 298.257223563, n = f / (2 - f), k0 = 0.9996, A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64);
  const al = [n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240];
  const p = lat * D2R, l = (lon - 9) * D2R, e = 2 * Math.sqrt(n) / (1 + n);
  const t = Math.sinh(Math.atanh(Math.sin(p)) - e * Math.atanh(e * Math.sin(p)));
  const xi = Math.atan2(t, Math.cos(l)), eta = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t));
  let E = eta, N = xi; al.forEach((c, j) => { const k = 2 * (j + 1); E += c * Math.cos(k * xi) * Math.sinh(k * eta); N += c * Math.sin(k * xi) * Math.cosh(k * eta); });
  return [500000 + k0 * A * E, k0 * A * N];
}
async function itGrid(layer, bbox, size, cacheFile) {
  if (fs.existsSync(cacheFile)) return { W: size, H: size, data: new Float32Array(new Uint8Array(fs.readFileSync(cacheFile)).buffer) };
  const L = ITWCS[layer], res = (bbox[2] - bbox[0]) / size, n = size * size;
  const E = new Float64Array(n), N = new Float64Array(n); let e0 = Infinity, e1 = -Infinity, n0 = Infinity, n1 = -Infinity;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const [lon, lat] = fromMerc(bbox[0] + (i + 0.5) * res, bbox[3] - (j + 0.5) * res); const [e, nn] = toUTM32(lon, lat);
    const q = j * size + i; E[q] = e; N[q] = nn; e0 = Math.min(e0, e); e1 = Math.max(e1, e); n0 = Math.min(n0, nn); n1 = Math.max(n1, nn);
  }
  // window on the source grid, 3 pixels of margin, snapped to its pixel edges
  const s = L.res, E0 = Math.floor(e0 / s - 3) * s, E1 = Math.ceil(e1 / s + 3) * s, N0 = Math.floor(n0 / s - 3) * s, N1 = Math.ceil(n1 / s + 3) * s;
  let buf = null;
  for (let a = 0; a < 4 && !buf; a++) {
    try { const r = await fetch(L.url(E0, N0, E1, N1), { signal: AbortSignal.timeout(120000) }); const b = Buffer.from(await r.arrayBuffer());
      if (!r.ok || !/tiff/.test(r.headers.get('content-type') || '')) { if (/outside|extent|empty/i.test(b.toString('utf8', 0, 2000))) return null; throw new Error(`${layer} HTTP ${r.status}`); } buf = b; }
    catch (e) { console.log('  ' + layer + ' retry', e.message); await sleep(3000 * (a + 1)); }
  }
  if (!buf) throw new Error(layer + ' failed');
  const { fromArrayBuffer } = await import('geotiff');
  const img = await (await fromArrayBuffer(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))).getImage();
  const [x0, , x1, y1] = img.getBoundingBox(); const W = img.getWidth(), H = img.getHeight(), rs = (x1 - x0) / W;
  const [win] = await img.readRasters();
  const data = new Float32Array(n).fill(NaN);
  for (let q = 0; q < n; q++) {
    const px = (E[q] - x0) / rs - 0.5, py = (y1 - N[q]) / rs - 0.5;
    const X = Math.max(0, Math.min(W - 2, Math.floor(px))), Y = Math.max(0, Math.min(H - 2, Math.floor(py)));
    const fx = Math.max(0, Math.min(1, px - X)), fy = Math.max(0, Math.min(1, py - Y));
    const a = win[Y * W + X], b = win[Y * W + X + 1], c = win[(Y + 1) * W + X], d = win[(Y + 1) * W + X + 1];
    if ([a, b, c, d].some(v => !(v > -100 && v < 6000))) continue; // outside the survey
    data[q] = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, Buffer.from(data.buffer));
  return { W: size, H: size, data };
}

// ---------- Terrain Tiles on AWS (Tilezen/Mapzen, open data, Terrarium-encoded PNG, 256 px, global; ~10-30 m in the Alps):
// for the coarse horizon DEM outside France. Minimal PNG decoder (8-bit RGB/RGBA, non-interlaced) on node:zlib.
export const TERRARIUM = 'terrarium';
async function decodePng(buf) {
  const zlib = await import('node:zlib');
  let p = 8, W = 0, H = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); if (d[8] !== 8 || d[12]) throw new Error('PNG: unsupported'); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) throw new Error('PNG: colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)); const stride = W * bpp; const out = Buffer.alloc(H * stride);
  for (let y = 0; y < H; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - stride + x] : 0, c = x >= bpp && y ? out[o - stride + x - bpp] : 0; let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = v & 255;
    }
  }
  return { W, H, bpp, px: out };
}
const terrTiles = new Map();
function terrTile(z, x, y, cacheDir) {
  const k = `${z}/${x}/${y}`;
  if (!terrTiles.has(k)) terrTiles.set(k, (async () => {
    const f = path.join(cacheDir, 'terrarium', `${z}_${x}_${y}.png`); let buf = fs.existsSync(f) ? fs.readFileSync(f) : null;
    for (let t = 0; t < 4 && !buf; t++) {
      try { const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${k}.png`); if (!r.ok) throw new Error('HTTP ' + r.status); buf = Buffer.from(await r.arrayBuffer()); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); }
      catch (e) { console.log('  terrain tile retry', k, e.message); await sleep(2000 * (t + 1)); }
    }
    if (!buf) throw new Error('terrain tile failed ' + k);
    const { W, bpp, px } = await decodePng(buf); const h = new Float32Array(W * W);
    for (let q = 0; q < W * W; q++) h[q] = px[q * bpp] * 256 + px[q * bpp + 1] + px[q * bpp + 2] / 256 - 32768;
    return { W, h };
  })());
  return terrTiles.get(k);
}
async function terrGrid(bbox, size, cacheFile) {
  if (fs.existsSync(cacheFile)) return { W: size, H: size, data: new Float32Array(new Uint8Array(fs.readFileSync(cacheFile)).buffer) };
  const res = (bbox[2] - bbox[0]) / size, C = 2 * Math.PI * R_EARTH;
  const z = Math.min(14, Math.ceil(Math.log2(C / 256 / res))); const n = 2 ** z, tpx = C / n / 256; // tile pixel, mercator m
  const data = new Float32Array(size * size); const cacheDir = path.dirname(path.dirname(cacheFile));
  for (let j = 0; j < size; j++) {
    const my = bbox[3] - (j + 0.5) * res; const gy = (C / 2 - my) / tpx - 0.5;
    for (let i = 0; i < size; i++) {
      const gx = (bbox[0] + (i + 0.5) * res + C / 2) / tpx - 0.5;
      const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0; let v = 0;
      for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
        const X = x0 + dx, Y = y0 + dy; const t = await terrTile(z, Math.floor(X / 256), Math.floor(Y / 256), cacheDir);
        v += w * t.h[(Y % 256) * 256 + (X % 256)];
      }
      data[j * size + i] = v;
    }
  }
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true }); fs.writeFileSync(cacheFile, Buffer.from(data.buffer));
  return { W: size, H: size, data };
}

// A DEM made of square Web-Mercator tiles of `size` px at `res` mercator metres/px, fetched on demand.
// Tile (i, j) covers x ∈ [i·S, (i+1)·S), y ∈ [j·S, (j+1)·S) with S = size·res. Samples are bilinear.
// layers: first one wins, later ones fill its gaps (LiDAR HD first, RGE ALTI where LiDAR is missing)
export function tiledDem({ res, size = 1000, cacheDir, layers = [RGEALTI] }) {
  const S = size * res; const tiles = new Map();
  const key = (i, j) => `${i}_${j}`;
  const need = new Set();
  return {
    res, S,
    // remember every tile touched by a point (call before load())
    want(lon, lat, pad = 0) {
      const [x, y] = toMerc(lon, lat);
      for (const dx of [-pad, 0, pad]) for (const dy of [-pad, 0, pad]) need.add(key(Math.floor((x + dx) / S), Math.floor((y + dy) / S)));
    },
    count: () => need.size,
    async load(log = () => {}) {
      let k = 0;
      for (const kk of need) {
        if (tiles.has(kk)) continue;
        const [i, j] = kk.split('_').map(Number);
        const bbox = [i * S, j * S, (i + 1) * S, (j + 1) * S];
        let t = null;
        for (const layer of layers) {
          const tag = layer === RGEALTI ? '' : 'lidar_';
          const u = await (layer === SWISSALTI3D ? saltiGrid(bbox, size, path.join(cacheDir, 'swissalti3d', `grid_${res}_${kk}.f32`), log)
            : layer === BEVALS ? bevGrid(bbox, size, path.join(cacheDir, 'bev', `grid_${res}_${kk}.f32`))
            : ITWCS[layer] ? itGrid(layer, bbox, size, path.join(cacheDir, layer, `grid_${res}_${kk}.f32`))
            : layer === TERRARIUM ? terrGrid(bbox, size, path.join(cacheDir, 'terrarium', `grid_${res}_${kk}.f32`))
            : fetchTiff(bbox, size, size, path.join(cacheDir, `${tag}${res}_${kk}.tif`), layer)).catch(e => { log('  ' + e.message); return null; });
          if (!u) continue;
          // Clean nodata (IGN uses very negative values outside its coverage)
          let gaps = 0; for (let q = 0; q < u.data.length; q++) if (!(u.data[q] > -100 && u.data[q] < 6000)) { u.data[q] = NaN; gaps++; }
          if (!t) t = u; else for (let q = 0; q < t.data.length; q++) if (Number.isNaN(t.data[q])) t.data[q] = u.data[q];
          if (!t || !gaps) break;
          let still = 0; for (let q = 0; q < t.data.length; q++) if (Number.isNaN(t.data[q])) still++; if (!still) break;
        }
        if (!t) throw new Error('no DEM for tile ' + kk);
        tiles.set(kk, t); k++;
        if (k % 10 === 0) log(`  DEM ${res} m: ${k}/${need.size}`);
      }
    },
    // elevation at mercator (x, y), bilinear, pixel centres at (i + .5)·res
    atMerc(x, y) {
      const i = Math.floor(x / S), j = Math.floor(y / S); const t = tiles.get(key(i, j));
      if (!t) return NaN;
      const px = (x - i * S) / res - 0.5, py = ((j + 1) * S - y) / res - 0.5; // row 0 = north edge
      const x0 = Math.max(0, Math.min(size - 2, Math.floor(px))), y0 = Math.max(0, Math.min(size - 2, Math.floor(py)));
      const fx = Math.max(0, Math.min(1, px - x0)), fy = Math.max(0, Math.min(1, py - y0));
      const d = t.data, a = d[y0 * size + x0], b = d[y0 * size + x0 + 1], c = d[(y0 + 1) * size + x0], e = d[(y0 + 1) * size + x0 + 1];
      return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy;
    },
    at(lon, lat) { const [x, y] = toMerc(lon, lat); return this.atMerc(x, y); },
  };
}

// Solar position (NOAA simplified), returns { el, az } in degrees, az from north clockwise
export function sunPos(date, lon, lat) {
  const jd = date.getTime() / 864e5 + 2440587.5; const n = jd - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * D2R;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R; const eps = (23.439 - 0.0000004 * n) * D2R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24; const lst = (gmst * 15 + lon) * D2R; const H = lst - ra;
  const phi = lat * D2R;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H));
  return { el: el * R2D, az: ((az * R2D) + 360) % 360 };
}

export const writeJSON = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); console.log('wrote', f, (fs.statSync(f).size / 1024).toFixed(0), 'kB'); };
