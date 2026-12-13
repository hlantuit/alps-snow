// Tree mask of a ski area for the 3D conifers of the map (assets/js/trees.js):
// ESA WorldCover 2021 v200 (10 m, class 10 "tree cover", CC BY 4.0, public COGs on AWS) over the domain bbox,
// resampled to ~20 m cells (a cell is forest when at least half of its 10 m pixels are trees), written as a
// 1-bit PNG (<domain>/data/trees.png, tens of KB) plus its extent (<domain>/data/trees.json).
// Usage: node scripts/make-tree-mask.mjs <domain> [cell_m=20]
import fs from 'node:fs'; import zlib from 'node:zlib';
import { fromUrl } from 'geotiff';

const id = process.argv[2], CELL = +(process.argv[3] || 20);
if (!id) { console.error('usage: node scripts/make-tree-mask.mjs <domain> [cell_m]'); process.exit(1); }
const { DOMAIN } = await import(`../assets/js/areas/${id}.js`);
const b = DOMAIN.bbox, pad = 0.01;
const W0 = b.w - pad, E0 = b.e + pad, S0 = b.s - pad, N0 = b.n + pad, lat0 = (S0 + N0) / 2;
const dLat = CELL / 111320, dLon = CELL / (111320 * Math.cos(lat0 * Math.PI / 180));
const nx = Math.ceil((E0 - W0) / dLon), ny = Math.ceil((N0 - S0) / dLat);
const E = W0 + nx * dLon, S = N0 - ny * dLat;

// WorldCover tiles are 3° × 3°, named by their south-west corner
const tiles = [];
for (let la = Math.floor(S / 3) * 3; la < N0; la += 3) for (let lo = Math.floor(W0 / 3) * 3; lo < E; lo += 3) tiles.push([la, lo]);
const hits = new Uint16Array(nx * ny), tot = new Uint16Array(nx * ny);
for (const [la, lo] of tiles) {
  const name = `${la >= 0 ? 'N' : 'S'}${String(Math.abs(la)).padStart(2, '0')}${lo >= 0 ? 'E' : 'W'}${String(Math.abs(lo)).padStart(3, '0')}`;
  const tif = await fromUrl(`https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_${name}_Map.tif`);
  const img = await tif.getImage(); const [ox, oy] = img.getOrigin(); const [rx, ry] = img.getResolution(); // ry < 0
  const x0 = Math.max(0, Math.floor((W0 - ox) / rx)), x1 = Math.min(img.getWidth(), Math.ceil((E - ox) / rx));
  const y0 = Math.max(0, Math.floor((N0 - oy) / ry)), y1 = Math.min(img.getHeight(), Math.ceil((S - oy) / ry));
  if (x1 <= x0 || y1 <= y0) continue;
  const [r] = await img.readRasters({ window: [x0, y0, x1, y1], samples: [0] });
  const w = x1 - x0;
  for (let j = y0; j < y1; j++) {
    const lat = oy + (j + 0.5) * ry, cy = Math.floor((N0 - lat) / dLat); if (cy < 0 || cy >= ny) continue;
    for (let i = x0; i < x1; i++) {
      const lon = ox + (i + 0.5) * rx, cx = Math.floor((lon - W0) / dLon); if (cx < 0 || cx >= nx) continue;
      const k = cy * nx + cx; tot[k]++; if (r[(j - y0) * w + (i - x0)] === 10) hits[k]++;
    }
  }
  console.log(name, `${w} × ${y1 - y0} px read`);
}

// 1-bit greyscale PNG, rows north to south, 1 = forest
const rowBytes = Math.ceil(nx / 8), raw = Buffer.alloc((rowBytes + 1) * ny);
let forest = 0;
for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
  const k = y * nx + x; if (tot[k] && hits[k] * 2 >= tot[k]) { raw[y * (rowBytes + 1) + 1 + (x >> 3)] |= 0x80 >> (x & 7); forest++; }
}
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td)); return Buffer.concat([len, td, crc]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(nx, 0); ihdr.writeUInt32BE(ny, 4); ihdr[8] = 1; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.mkdirSync(`${id}/data`, { recursive: true });
fs.writeFileSync(`${id}/data/trees.png`, png);
fs.writeFileSync(`${id}/data/trees.json`, JSON.stringify({ w: +W0.toFixed(6), s: +S.toFixed(6), e: +E.toFixed(6), n: +N0.toFixed(6), width: nx, height: ny, cell: CELL,
  source: 'ESA WorldCover 2021 v200 (10 m, tree cover), CC BY 4.0', made: new Date().toISOString().slice(0, 10) }) + '\n');
console.log(`${id}/data/trees.png ${nx} × ${ny} cells of ${CELL} m, ${(100 * forest / (nx * ny)).toFixed(1)} % forest, ${(png.length / 1024).toFixed(0)} KB`);
