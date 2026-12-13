// 3D conifers on the map: one custom WebGL layer drawing a single two-tier cone many times (instancing), placed in the
// forest cells of the domain's tree mask (<domain>/data/trees.png, ESA WorldCover 10 m, scripts/make-tree-mask.mjs).
// Trees appear from zoom 13 only; the mask (tens of KB) is fetched the first time someone zooms in that far.
// Positions come from a fixed jittered grid (stable while panning); the spacing widens as the map zooms out, so the
// count stays bounded. In 3D, each tree stands on the decoded relief (same tiles and exaggeration as the terrain).
const MIN_Z = 13, MAX_TREES = 30000;

// colour schemes (base needle colour, darker variant, snow tint, snow amount)
export const TREE_STYLES = {
  natural: { a: [0.07, 0.15, 0.11], b: [0.11, 0.21, 0.15], snow: [0.82, 0.88, 0.94], snowAmt: 0.30 },
  night:   { a: [0.05, 0.09, 0.13], b: [0.08, 0.13, 0.17], snow: [0.66, 0.75, 0.87], snowAmt: 0.22 },   // the site's look (13 Dec 2026)
  snowy:   { a: [0.08, 0.15, 0.12], b: [0.12, 0.20, 0.16], snow: [0.90, 0.94, 0.98], snowAmt: 0.65 },
};

function cone() {
  // two stacked cones (lower wide tier, upper narrow tier), 8 sides, per-vertex normals; unit height (48 vertices)
  const tiers = [[0.12, 0.66, 1.0], [0.42, 1.0, 0.68]], N = 8, v = [];
  for (const [z0, z1, r] of tiers) {
    const h = z1 - z0;
    for (let i = 0; i < N; i++) {
      const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI, am = (a0 + a1) / 2;
      const nrm = a => { const x = Math.cos(a) * h, y = Math.sin(a) * h, z = r, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
      v.push(Math.cos(a0) * r, Math.sin(a0) * r, z0, ...nrm(a0), Math.cos(a1) * r, Math.sin(a1) * r, z0, ...nrm(a1), 0, 0, z1, ...nrm(am));
    }
  }
  return new Float32Array(v);
}

const VS = `#version 300 es
precision highp float;
uniform mat4 u_matrix; uniform float u_scale; uniform float u_exag;
layout(location = 0) in vec3 a_pos; layout(location = 1) in vec3 a_nrm;
layout(location = 2) in vec4 a_inst; layout(location = 3) in float a_var;
out vec3 v_nrm; out float v_var; out float v_z;
void main() {
  float r = a_inst.w * u_scale, h = r * 2.7;
  vec3 p = vec3(a_inst.xy + a_pos.xy * r, a_inst.z * u_exag + a_pos.z * h);
  v_nrm = normalize(vec3(a_nrm.xy, a_nrm.z / 2.7)); v_var = a_var; v_z = a_pos.z;   // normals of the stretched cone
  gl_Position = u_matrix * vec4(p, 1.0);
}`;
const FS = `#version 300 es
precision mediump float;
uniform vec3 u_a; uniform vec3 u_b; uniform vec3 u_snow; uniform float u_snowAmt;
in vec3 v_nrm; in float v_var; in float v_z; out vec4 o;
void main() {
  vec3 n = normalize(v_nrm), L = normalize(vec3(-0.55, -0.55, 0.65));   // light from the north-west, like the hillshade
  float d = max(dot(n, L), 0.0), shade = 0.42 + 0.7 * d;
  vec3 c = mix(u_a, u_b, v_var) * shade;
  float s = smoothstep(0.25, 0.6, n.z) * u_snowAmt * (0.6 + 0.4 * d);   // snow on the upward-facing needles
  c = mix(c, u_snow * (0.75 + 0.25 * d), s);
  o = vec4(c, 1.0);
}`;

export function addTrees(map, { url, getDem, lines = () => [], beforeIds = [], style = 'night', sizeScale = 0.9 } = {}) {
  let clear = null, mask = null, maskP = null, gl = null, prog, vao, instBuf, count = 0, origin = [0, 0], busy = 0, S = TREE_STYLES[style] || TREE_STYLES.natural;
  const loadMask = () => maskP || (maskP = (async () => {
    const meta = await (await fetch(`${url}trees.json`)).json();
    const bmp = await createImageBitmap(await (await fetch(`${url}trees.png`)).blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d', { willReadFrequently: true }); c.drawImage(bmp, 0, 0);
    const px = c.getImageData(0, 0, bmp.width, bmp.height).data, bits = new Uint8Array(bmp.width * bmp.height);
    for (let i = 0; i < bits.length; i++) bits[i] = px[i * 4] > 127 ? 1 : 0;
    mask = { ...meta, bits }; return mask;
  })());
  const merc = (lon, lat) => [(lon + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / Math.PI) / 2];
  const hash = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const isTree = (lon, lat) => {
    const x = Math.floor((lon - mask.w) / (mask.e - mask.w) * mask.width), y = Math.floor((mask.n - lat) / (mask.n - mask.s) * mask.height);
    return x >= 0 && y >= 0 && x < mask.width && y < mask.height && mask.bits[y * mask.width + x] === 1 && !(clear && clear[y * mask.width + x]);
  };
  // runs and lifts cut through the forest: the mask cells along them (one cell either side, ~20-30 m) get no tree.
  // Built once both the mask and the line data are there.
  const buildClear = () => {
    const fcs = lines().filter(Boolean); if (!fcs.length) return;
    const W = mask.width, H = mask.height, c = new Uint8Array(W * H);
    const sx = W / (mask.e - mask.w), sy = H / (mask.n - mask.s);
    const mark = (lon, lat) => { const x = Math.floor((lon - mask.w) * sx), y = Math.floor((mask.n - lat) * sy);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H) c[Y * W + X] = 1; } };
    const line = cs => { for (let k = 1; k < cs.length; k++) { const [x0, y0] = cs[k - 1], [x1, y1] = cs[k];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0) * sx, Math.abs(y1 - y0) * sy) * 2));
      for (let t = 0; t <= n; t++) mark(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n); } };
    const geom = g => { if (!g) return; const T = g.type, C = g.coordinates;
      if (T === 'LineString') line(C); else if (T === 'MultiLineString' || T === 'Polygon') C.forEach(line);
      else if (T === 'MultiPolygon') C.forEach(p => p.forEach(line)); else if (T === 'GeometryCollection') g.geometries.forEach(geom); };
    for (const fc of fcs) for (const f of fc.features || []) geom(f.geometry);
    clear = c;
  };
  // elevation (m) at lon/lat from the decoded DEM tiles (bilinear), the same tiles the terrain is drawn from
  const elevation = async (pts, DEM_Z) => {
    const n = 2 ** DEM_Z, tiles = new Map(), out = new Float32Array(pts.length / 2);
    const tileOf = (lon, lat) => { const [mx, my] = merc(lon, lat); return [Math.floor(mx * n), Math.floor(my * n), mx * n, my * n]; };
    for (let i = 0; i < pts.length; i += 2) { const [x, y] = tileOf(pts[i], pts[i + 1]); const k = `${x}/${y}`; if (!tiles.has(k)) tiles.set(k, getDem(DEM_Z, x, y).catch(() => null)); }
    const got = new Map(); await Promise.all([...tiles].map(async ([k, p]) => got.set(k, await p)));
    for (let i = 0, j = 0; i < pts.length; i += 2, j++) {
      const [x, y, fx, fy] = tileOf(pts[i], pts[i + 1]), t = got.get(`${x}/${y}`); if (!t) continue;
      const u = Math.min(t.W - 1.001, Math.max(0, (fx - x) * t.W - 0.5)), v = Math.min(t.H - 1.001, Math.max(0, (fy - y) * t.H - 0.5));
      const i0 = Math.floor(u), j0 = Math.floor(v), a = u - i0, b = v - j0, d = t.data, W = t.W;
      out[j] = (d[j0 * W + i0] * (1 - a) + d[j0 * W + i0 + 1] * a) * (1 - b) + (d[(j0 + 1) * W + i0] * (1 - a) + d[(j0 + 1) * W + i0 + 1] * a) * b;
    }
    return out;
  };

  async function rebuild() {
    const z = map.getZoom(); if (z < MIN_Z - 0.01) { count = 0; map.triggerRepaint(); return; }
    const my = ++busy; await loadMask(); if (my !== busy) return;
    if (!clear) buildClear();
    const zb = Math.min(16, Math.max(MIN_Z, Math.floor(z * 2) / 2)), sp = 16 * 2 ** ((15 - zb) * 0.75); // spacing, m
    const lat0 = (mask.s + mask.n) / 2, dLat = sp / 111320, dLon = sp / (111320 * Math.cos(lat0 * Math.PI / 180));
    // candidate area: a disc around the view centre (wider when the map is tilted), clipped to the mask; nearest first,
    // so the cap drops the far trees (in a tilted view the bounds reach kilometres away)
    const c0 = map.getCenter(), cosL = Math.cos(c0.lat * Math.PI / 180), cv = map.getCanvas();
    const mpp = 40075016.686 * cosL / (512 * 2 ** z), half = Math.hypot(cv.clientWidth, cv.clientHeight) / 2;
    const R = mpp * half * (1.15 + 2.2 * Math.sin(map.getPitch() * Math.PI / 180));
    const rLat = R / 111320, rLon = R / (111320 * cosL);
    const W = Math.max(mask.w, c0.lng - rLon), E = Math.min(mask.e, c0.lng + rLon), Sx = Math.max(mask.s, c0.lat - rLat), N = Math.min(mask.n, c0.lat + rLat);
    let cand = [];
    if (W < E && Sx < N) {
      for (let j = Math.floor(Sx / dLat); j <= Math.ceil(N / dLat); j++)
        for (let i = Math.floor(W / dLon); i <= Math.ceil(E / dLon); i++) {
          const lon = (i + 0.15 + 0.7 * hash(i, j, 1)) * dLon, lat = (j + 0.15 + 0.7 * hash(i, j, 2)) * dLat;
          const dx = (lon - c0.lng) / rLon, dy = (lat - c0.lat) / rLat, d2 = dx * dx + dy * dy;
          if (d2 > 1 || !isTree(lon, lat)) continue;
          cand.push([d2, lon, lat, 0.75 + 0.5 * hash(i, j, 3), hash(i, j, 4)]);
        }
    }
    if (cand.length > MAX_TREES) { cand.sort((p, q) => p[0] - q[0]); cand = cand.slice(0, MAX_TREES); }
    const pts = [], extra = [];
    for (const t of cand) { pts.push(t[1], t[2]); extra.push(t[3], t[4]); }
    const terrain = !!map.getTerrain();
    const el = terrain ? await elevation(pts, Math.min(14, Math.max(11, Math.floor(z) - 1))) : null;   // coarser relief tiles when zoomed out
    if (my !== busy) return;
    const c = map.getCenter(); origin = merc(c.lng, c.lat);
    const data = new Float32Array(pts.length / 2 * 5);
    for (let k = 0, q = 0; k < pts.length; k += 2, q++) {
      const [mx, myy] = merc(pts[k], pts[k + 1]), mu = 1 / (40075016.686 * Math.cos(pts[k + 1] * Math.PI / 180));
      data.set([mx - origin[0], myy - origin[1], el ? el[q] * mu : 0, sp * 0.42 * extra[2 * q] * mu * sizeScale, extra[2 * q + 1]], q * 5);
    }
    count = pts.length / 2;
    if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, instBuf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); }
    map.triggerRepaint();
  }

  const layer = {
    id: 'trees', type: 'custom', renderingMode: '3d',
    onAdd(m, g) {
      gl = g;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const geo = cone(); this.nv = geo.length / 6;
      const gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gb); gl.bufferData(gl.ARRAY_BUFFER, geo, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      instBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(2, 1);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(3, 1);
      gl.bindVertexArray(null);
      this.u = Object.fromEntries(['u_matrix', 'u_scale', 'u_exag', 'u_a', 'u_b', 'u_snow', 'u_snowAmt'].map(n => [n, gl.getUniformLocation(prog, n)]));
      rebuild();
    },
    render(g, args) {
      if (!count) return;
      const M = args?.defaultProjectionData?.mainMatrix || args?.modelViewProjectionMatrix || args;
      // matrix × translate(origin): positions are stored relative to the origin (float32 precision)
      const T = new Float64Array(M); for (let r = 0; r < 4; r++) T[12 + r] = M[r] * origin[0] + M[4 + r] * origin[1] + M[12 + r];
      const z = map.getZoom(), grow = Math.min(1, Math.max(0, (z - MIN_Z) / 0.6)); if (!grow) return;
      gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(this.u.u_matrix, false, new Float32Array(T));
      gl.uniform1f(this.u.u_scale, grow); gl.uniform1f(this.u.u_exag, map.getTerrain()?.exaggeration ?? 1);
      gl.uniform3fv(this.u.u_a, S.a); gl.uniform3fv(this.u.u_b, S.b); gl.uniform3fv(this.u.u_snow, S.snow); gl.uniform1f(this.u.u_snowAmt, S.snowAmt);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, this.nv, count);
      gl.bindVertexArray(null);
    },
  };
  const before = map.getStyle().layers.map(l => l.id).find(id => beforeIds.includes(id));
  map.addLayer(layer, before);
  let t = null; const later = () => { clearTimeout(t); t = setTimeout(rebuild, 120); };
  map.on('moveend', later); map.on('terrain', later);
  return { setStyle(k) { S = TREE_STYLES[k] || S; map.triggerRepaint(); }, rebuild, get count() { return count; } };
}
