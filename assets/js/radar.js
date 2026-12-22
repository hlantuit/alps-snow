// Precipitation radar on the home map: the EUMETNET OPERA European rain-rate composite (NIMBUS product: surface rain
// rate in mm/h, 2 km, every 15 min, CC BY 4.0), read in the browser straight from OPERA's open bucket (no key; CORS
// open). The files are cloud-optimised GeoTIFFs: one small read for the header, then only the 512 × 512 tiles over the
// Alps (4 of the 20). Drawn on the snow map's grid and clipped to the snow map's coverage (snowmap/cover.png from
// scripts/make-snow-map.py: full within 40 km of a village, nothing beyond 65 km), so both layers cover the same area.
// No Austrian or Italian radar feeds the composite (Dec 2026): Tyrol and parts of the Dolomites are seen from far away,
// low, by Swiss, German and Slovenian radars. The composite's own quality index (band 2, 0-1) is used to draw those
// places paler instead of pretending they are seen as well as the rest.
const BUCKET = 'https://s3.r1.cloud.eumetsat.int/openradar-24h/';
const FRAMES = 5;          // the last hour, every 15 min
const STALE = 75 * 60e3;   // newest frame older than this: show nothing

// Lambert azimuthal equal-area on the WGS84 ellipsoid (Snyder 1987, p. 187), the composite's projection:
// +proj=laea +lat_0=55 +lon_0=10 +x_0=1950000 +y_0=-2100000 +ellps=WGS84
const A = 6378137, F = 1 / 298.257223563, E2 = 2 * F - F * F, E = Math.sqrt(E2), RAD = Math.PI / 180;
const qf = s => (1 - E2) * (s / (1 - E2 * s * s) - Math.log((1 - E * s) / (1 + E * s)) / (2 * E));
const QP = qf(1), RQ = A * Math.sqrt(QP / 2), LAT0 = 55 * RAD, LON0 = 10 * RAD, FE = 1950000, FN = -2100000;
const B0 = Math.asin(qf(Math.sin(LAT0)) / QP), SB0 = Math.sin(B0), CB0 = Math.cos(B0);
const DD = A * (Math.cos(LAT0) / Math.sqrt(1 - E2 * Math.sin(LAT0) ** 2)) / (RQ * CB0);
export function laea(lon, lat) {
  const b = Math.asin(qf(Math.sin(lat * RAD)) / QP), sb = Math.sin(b), cb = Math.cos(b), dl = lon * RAD - LON0;
  const B = RQ * Math.sqrt(2 / (1 + SB0 * sb + CB0 * cb * Math.cos(dl)));
  return [FE + B * DD * cb * Math.sin(dl), FN + (B / DD) * (CB0 * sb - SB0 * cb * Math.cos(dl))];
}

// ---------- the bucket: which frames exist ----------
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;
const dayDir = d => `${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/OPERA/COMP/`;
async function listFrames(now = new Date()) {
  const from = new Date(now - 100 * 60e3), days = [from];
  if (dayDir(from) !== dayDir(now)) days.push(now);
  const keys = [];
  for (const d of days) {
    const pre = dayDir(d), after = d === from ? `&start-after=${encodeURIComponent(pre + 'OPERA@' + stamp(from))}` : '';
    const r = await fetch(`${BUCKET}?list-type=2&max-keys=1000&prefix=${encodeURIComponent(pre)}${after}`, { cache: 'no-store' });
    if (!r.ok) throw new Error(`listing ${r.status}`);
    const xml = await r.text();
    for (const m of xml.matchAll(/<Key>([^<]*@RATE\.tiff)<\/Key>/g)) keys.push(m[1]);
  }
  return keys.sort().slice(-FRAMES).map(k => {
    const t = k.match(/@(\d{8}T\d{4})@/)[1];
    return { key: k, time: new Date(Date.UTC(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(9, 11), +t.slice(11, 13))) };
  });
}

// ---------- a minimal cloud-optimised GeoTIFF reader (what these files use: classic little-endian TIFF, tiled,
// deflate, no predictor, float32, 2 samples per pixel interleaved) ----------
async function range(url, a, b) {
  const r = await fetch(url, { headers: { Range: `bytes=${a}-${b}` } });
  if (r.status !== 206 && r.status !== 200) throw new Error(`radar ${r.status}`);
  return new DataView(await r.arrayBuffer());
}
async function header(url) {
  const v = await range(url, 0, 32767);
  if (v.getUint16(0) !== 0x4949 || v.getUint16(2, true) !== 42) throw new Error('radar: not a little-endian classic TIFF');
  const off = v.getUint32(4, true), n = v.getUint16(off, true), t = {};
  const SZ = { 3: 2, 4: 4, 12: 8, 16: 8 };
  for (let i = 0; i < n; i++) {
    const p = off + 2 + i * 12, tag = v.getUint16(p, true), type = v.getUint16(p + 2, true), cnt = v.getUint32(p + 4, true);
    const sz = SZ[type]; if (!sz) continue;
    const at = sz * cnt <= 4 ? p + 8 : v.getUint32(p + 8, true);
    if (at + sz * cnt > v.byteLength) throw new Error('radar: header longer than expected');
    const get = k => type === 3 ? v.getUint16(at + k * 2, true) : type === 4 ? v.getUint32(at + k * 4, true) : type === 12 ? v.getFloat64(at + k * 8, true) : Number(v.getBigUint64(at + k * 8, true));
    t[tag] = Array.from({ length: cnt }, (_, k) => get(k));
  }
  const h = { w: t[256][0], h: t[257][0], tw: t[322][0], th: t[323][0], off: t[324], len: t[325], spp: t[277]?.[0] || 1,
    scale: t[33550], tie: t[33922] };
  if (t[259]?.[0] !== 8 || (t[317]?.[0] || 1) !== 1 || t[258]?.[0] !== 32 || t[339]?.[0] !== 3 || (t[284]?.[0] || 1) !== 1) throw new Error('radar: unexpected TIFF encoding');
  return h;
}
async function tile(url, h, i) {
  const v = await range(url, h.off[i], h.off[i] + h.len[i] - 1);
  const s = new Blob([v.buffer]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Float32Array(await new Response(s).arrayBuffer());
}

// ---------- one frame drawn on the output grid ----------
// classes in mm/h; greens to reds, so they never mix with the snow map's blues and purples
export const CLASSES = [[0.1, '#7fd7a0'], [0.5, '#3fb45f'], [1, '#c7d84a'], [2, '#f2c230'], [5, '#f08a2c'], [10, '#e0453a'], [20, '#c2307e']];
const RGB = CLASSES.map(([, c]) => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)));

// grid: { W, H, lonlat: Float64Array(2·W·H) pixel centres, cover: Float32Array(W·H) 0-1 }
async function frame(url, grid) {
  const h = await header(url);
  const px = h.scale[0], py = h.scale[1], X0 = h.tie[3], Y0 = h.tie[4];
  // radar pixel of every output pixel; which tiles that needs
  const N = grid.W * grid.H, col = new Int32Array(N), row = new Int32Array(N), need = new Set(), tx = Math.ceil(h.w / h.tw);
  for (let k = 0; k < N; k++) {
    if (!(grid.cover[k] > 0)) { col[k] = -1; continue; }
    const [x, y] = laea(grid.lonlat[2 * k], grid.lonlat[2 * k + 1]);
    const c = Math.floor((x - X0) / px), r = Math.floor((Y0 - y) / py);
    if (c < 0 || r < 0 || c >= h.w || r >= h.h) { col[k] = -1; continue; }
    col[k] = c; row[k] = r; need.add(Math.floor(r / h.th) * tx + Math.floor(c / h.tw));
  }
  const tiles = new Map(await Promise.all([...need].map(async i => [i, await tile(url, h, i)])));
  const img = new ImageData(grid.W, grid.H), d = img.data;
  for (let k = 0; k < N; k++) {
    if (col[k] < 0) continue;
    const c = col[k], r = row[k], t = tiles.get(Math.floor(r / h.th) * tx + Math.floor(c / h.tw));
    const o = ((r % h.th) * h.tw + (c % h.tw)) * h.spp, rate = t[o], q = h.spp > 1 ? t[o + 1] : 1;
    if (!(rate >= CLASSES[0][0])) continue; // NaN (no echo), nodata (-9999000), or under 0.1 mm/h
    let j = 0; while (j + 1 < CLASSES.length && rate >= CLASSES[j + 1][0]) j++;
    const qa = q >= 0 ? 0.35 + 0.65 * Math.min(1, q / 0.6) : 0.35;
    d.set(RGB[j], 4 * k); d[4 * k + 3] = Math.round(255 * 0.9 * grid.cover[k] * qa);
  }
  return img;
}

// output grid: the snow map's coverage grid, 4 output pixels per coverage cell (≈ 0.85 km), Web Mercator so that a
// MapLibre image source places it exactly; coverage interpolated bilinearly like the snow map does
export async function loadGrid(coverMeta, coverUrl) {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.src = coverUrl; await im.decode();
  const c = document.createElement('canvas'); c.width = coverMeta.w; c.height = coverMeta.h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const cv = g.getImageData(0, 0, c.width, c.height).data;
  const S = 4, W = (coverMeta.w - 1) * S, H = (coverMeta.h - 1) * S, N = W * H;
  const world = 256 * 2 ** coverMeta.z, cell = coverMeta.step / S;
  const lonlat = new Float64Array(2 * N), cover = new Float32Array(N);
  const at = (i, j) => cv[4 * (i * coverMeta.w + j)] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, gx = coverMeta.x0 + (x + 0.5) * cell, gy = coverMeta.y0 + (y + 0.5) * cell;
    lonlat[2 * k] = gx / world * 360 - 180;
    lonlat[2 * k + 1] = Math.atan(Math.sinh(Math.PI * (1 - 2 * gy / world))) / RAD;
    const fi = (y + 0.5) / S, fj = (x + 0.5) / S, i = Math.floor(fi), j = Math.floor(fj), ti = fi - i, tj = fj - j;
    cover[k] = (at(i, j) * (1 - tj) + at(i, j + 1) * tj) * (1 - ti) + (at(i + 1, j) * (1 - tj) + at(i + 1, j + 1) * tj) * ti;
  }
  const ll = (gx, gy) => [gx / world * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * gy / world))) / RAD];
  const nw = ll(coverMeta.x0, coverMeta.y0), se = ll(coverMeta.x0 + W * cell, coverMeta.y0 + H * cell);
  return { W, H, lonlat, cover, corners: [[nw[0], nw[1]], [se[0], nw[1]], [se[0], se[1]], [nw[0], se[1]]] };
}

// the last hour's frames as PNG data URLs, oldest first; [] when the newest is stale
export async function loadFrames(grid, onFrame) {
  const list = await listFrames();
  if (!list.length || Date.now() - list.at(-1).time > STALE) return [];
  const c = document.createElement('canvas'); c.width = grid.W; c.height = grid.H; const g = c.getContext('2d');
  const out = [];
  // newest first, so it shows as soon as it is ready; the older ones fill in the loop behind it
  for (const f of [...list].reverse()) {
    try { g.putImageData(await frame(BUCKET + f.key, grid), 0, 0); out.unshift({ time: f.time, url: c.toDataURL('image/png') }); onFrame?.(out); }
    catch (e) { console.warn('radar frame', f.key, e.message); }
  }
  return out;
}
