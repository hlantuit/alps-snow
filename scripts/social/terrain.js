// Terrain engine of the Instagram posts, run inside the page (Chromium): elevation tiles (Mapterhorn, open national terrain models), a painted
// relief with the runs on it, a WebGL perspective view, and the shadow the mountains cast for a given sun. No text is ever drawn on it.
/* global window, document, fetch, createImageBitmap */
const TE = window.TE = {};
const RAD = Math.PI / 180, C = 40075016.686;
TE.merc = (lon, lat) => [(lon + 180) / 360, (1 - Math.asinh(Math.tan(lat * RAD)) / Math.PI) / 2]; // 0–1, y down
// square of `side` metres around (lon, lat), n × n heights (bilinear), row 0 = north
TE.load = async (lon, lat, side, n, zmax = 14) => {
  const k = C * Math.cos(lat * RAD), w = side / k, [cx, cy] = TE.merc(lon, lat), x0 = cx - w / 2, y0 = cy - w / 2;
  let z = Math.min(zmax, Math.ceil(Math.log2(n / w / 512))); z = Math.max(5, z);
  const S = 512 * 2 ** z, t0 = Math.floor((x0 * S - 1) / 512), t1 = Math.floor(((x0 + w) * S + 1) / 512), u0 = Math.floor((y0 * S - 1) / 512), u1 = Math.floor(((y0 + w) * S + 1) / 512);
  const nx = t1 - t0 + 1, ny = u1 - u0 + 1, cv = new OffscreenCanvas(512, 512), cx2 = cv.getContext('2d', { willReadFrequently: true }), big = new Float32Array(nx * ny * 512 * 512), BW = nx * 512;
  const one = async (tx, ty) => {
    for (let i = 0; ; i++) try { const r = await fetch(`https://tiles.mapterhorn.com/${z}/${tx}/${ty}.webp`); if (!r.ok) throw new Error(`terrain tile ${z}/${tx}/${ty}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { if (i > 3) throw e; await new Promise(s => setTimeout(s, 1500 * (i + 1))); }
  };
  const jobs = []; for (let ty = u0; ty <= u1; ty++) for (let tx = t0; tx <= t1; tx++) jobs.push([tx, ty]);
  for (let i = 0; i < jobs.length; i += 6) { const part = jobs.slice(i, i + 6), im = await Promise.all(part.map(j => one(...j)));
    part.forEach(([tx, ty], q) => { cx2.drawImage(im[q], 0, 0, 512, 512); const d = cx2.getImageData(0, 0, 512, 512).data; const ox = (tx - t0) * 512, oy = (ty - u0) * 512;
      for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const p = (y * 512 + x) * 4; big[(oy + y) * BW + ox + x] = d[p] * 256 + d[p + 1] + d[p + 2] / 256 - 32768; } }); }
  const h = new Float32Array(n * n), BH = ny * 512;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = Math.min(BW - 1.001, Math.max(0, (x0 + (i + 0.5) / n * w) * S - t0 * 512 - 0.5)), py = Math.min(BH - 1.001, Math.max(0, (y0 + (j + 0.5) / n * w) * S - u0 * 512 - 0.5)), a = px | 0, b = py | 0, f = px - a, g = py - b, q = b * BW + a;
    h[j * n + i] = (big[q] * (1 - f) + big[q + 1] * f) * (1 - g) + (big[q + BW] * (1 - f) + big[q + BW + 1] * f) * g;
  }
  return { h, n, side, cell: side / n, uv: (lo, la) => { const [x, y] = TE.merc(lo, la); return [(x - x0) / w, (y - y0) / w]; }, at(u, v) { const x = Math.min(n - 1.001, Math.max(0, u * n - 0.5)), y = Math.min(n - 1.001, Math.max(0, v * n - 0.5)), a = x | 0, b = y | 0, f = x - a, g = y - b, q = b * n + a; return (h[q] * (1 - f) + h[q + 1] * f) * (1 - g) + (h[q + n] * (1 - f) + h[q + n + 1] * f) * g; } };
};
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
// relief: light from the north-west, slate to pale snow; returns a canvas n × n
TE.relief = (T, { lo = '#1c2833', hi = '#c3cfd9', az = 315, alt = 42, ex = 1.15 } = {}) => {
  const { h, n, cell } = T, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), im = g.createImageData(n, n), A = hex(lo), B = hex(hi);
  const lx = Math.sin(az * RAD) * Math.cos(alt * RAD), ly = -Math.cos(az * RAD) * Math.cos(alt * RAD), lz = Math.sin(alt * RAD);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), c = Math.max(0, j - 1), d = Math.min(n - 1, j + 1);
    const dx = (h[j * n + b] - h[j * n + a]) / ((b - a) * cell) * ex, dy = (h[d * n + i] - h[c * n + i]) / ((d - c) * cell) * ex, q = 1 / Math.hypot(dx, dy, 1);
    let s = Math.max(0, (-dx * lx - dy * ly + lz) * q); s = Math.pow(Math.min(1, s * 1.02), 1.25) * 0.94 + 0.06;
    const p = (j * n + i) * 4; for (let k = 0; k < 3; k++) im.data[p + k] = A[k] + (B[k] - A[k]) * s; im.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0); return cv;
};
// larger copy of a canvas, to paint sharp lines on
TE.canvas = (src, size) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, size, size); return c; };
TE.line = (g, T, pts, size) => { g.beginPath(); pts.forEach(([lo, la], i) => { const [u, v] = T.uv(lo, la); g[i ? 'lineTo' : 'moveTo'](u * size, v * size); }); g.stroke(); };
// runs: casing then colour, as on the site's map (black runs get a white casing)
TE.runs = (cv, T, runs, w = 4, dim = 1, casing = 1.75) => {
  const g = cv.getContext('2d'), s = cv.width; g.lineJoin = g.lineCap = 'round'; g.globalAlpha = dim;
  for (const pass of [0, 1]) for (const r of runs) { g.lineWidth = pass ? w : w * casing; g.strokeStyle = pass ? r.hex : '#ffffff'; for (const l of r.lines) TE.line(g, T, l, s); }
  g.globalAlpha = 1;
};
// sunlit share of every cell for a sun at azimuth az (° from N) and altitude alt (°): marches towards the sun over T
TE.shadow = (T, az, alt, zmax, a0 = 0, a1 = T.n) => { // only the window a0…a1 (both ways) is worked out; the terrain around it still casts shadow
  const { h, n, cell } = T, w = a1 - a0, out = new Uint8Array(w * w), dx = Math.sin(az * RAD), dy = -Math.cos(az * RAD), tg = Math.tan(alt * RAD);
  for (let j = a0; j < a1; j++) for (let i = a0; i < a1; i++) {
    const z0 = h[j * n + i]; let lit = 1;
    for (let s = 1.5, st = 1; ; s += st) { const x = i + dx * s, y = j + dy * s; if (x < 0 || y < 0 || x > n - 1.01 || y > n - 1.01) break; const zr = z0 + s * cell * tg + 1; if (zr > zmax) break;
      const a = x | 0, b = y | 0, f = x - a, g = y - b, q = b * n + a; if ((h[q] * (1 - f) + h[q + 1] * f) * (1 - g) + (h[q + n] * (1 - f) + h[q + n + 1] * f) * g > zr) { lit = 0; break; } st = 1 + s * 0.012; }
    out[(j - a0) * w + i - a0] = lit;
  }
  return out;
};
// sun position (NOAA approximation): UTC ms -> { az, alt } in degrees
TE.sun = (ms, lat, lon) => {
  const d = ms / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d, L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), ha = ((280.46061837 + 360.98564736629 * d + lon) * RAD - ra), f = lat * RAD;
  const alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(ha)), az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(f) - Math.sin(f) * Math.cos(ha));
  return { az: (az / RAD + 360) % 360, alt: alt / RAD };
};

// ── perspective view ── world: x east, y north, z up, metres from the square's centre
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
TE.view = (canvas, T, tex, { bg = '#11181f', fog = [0.6, 1], step = 1, zx = 1 } = {}) => {
  const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
in vec3 a;uniform mat4 m;uniform float side;out vec2 uv;out float r;void main(){uv=vec2(a.x/side+.5,.5-a.y/side);r=length(a.xy)/(side*.5);gl_Position=m*vec4(a,1.);}`));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 uv;in float r;uniform sampler2D t;uniform vec3 bg;uniform vec2 fog;out vec4 o;void main(){o=vec4(mix(texture(t,uv).rgb,bg,smoothstep(fog.x,fog.y,r)),1.);}`));
  gl.linkProgram(p); gl.useProgram(p);
  const N = Math.floor((T.n - 1) / step) + 1, v = new Float32Array(N * N * 3), ix = new Uint32Array((N - 1) * (N - 1) * 6);
  for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++) { v[q++] = ((i * step + 0.5) / T.n - 0.5) * T.side; v[q++] = (0.5 - (j * step + 0.5) / T.n) * T.side; v[q++] = T.h[j * step * T.n + i * step] * zx; }
  for (let j = 0, q = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; ix[q++] = a; ix[q++] = a + N; ix[q++] = a + 1; ix[q++] = a + 1; ix[q++] = a + N; ix[q++] = a + N + 1; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const up = c => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); }; up(tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const b = hex(bg).map(x => x / 255), u = k => gl.getUniformLocation(p, k); gl.enable(gl.DEPTH_TEST); gl.uniform3fv(u('bg'), b); gl.uniform2fv(u('fog'), fog); gl.uniform1f(u('side'), T.side);
  let M = null;
  return {
    texture: up,
    draw(eye, to, fov = 42) {
      const f = norm([to[0] - eye[0], to[1] - eye[1], to[2] * zx - eye[2] * zx]), s = norm(cross(f, [0, 0, 1])), w = cross(s, f), e = [eye[0], eye[1], eye[2] * zx], near = 20, far = T.side * 3, q = 1 / Math.tan(fov * RAD / 2), asp = canvas.width / canvas.height;
      const V = new Float32Array([s[0], w[0], -f[0], 0, s[1], w[1], -f[1], 0, s[2], w[2], -f[2], 0, -dot(s, e), -dot(w, e), dot(f, e), 1]), P = new Float32Array([q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
      M = mul(P, V); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...b, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u('m'), false, M); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0);
    },
    project([x, y, z]) { z *= zx; const r = [0, 1, 3].map(i => M[i] * x + M[4 + i] * y + M[8 + i] * z + M[12 + i]); return [(r[0] / r[2] * 0.5 + 0.5) * canvas.width, (0.5 - r[1] / r[2] * 0.5) * canvas.height, r[2]]; },
  };
};
TE.xyz = (T, lon, lat) => { const [u, v] = T.uv(lon, lat); return [(u - 0.5) * T.side, (0.5 - v) * T.side, T.at(u, v)]; };
