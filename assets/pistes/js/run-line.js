// The line a run's profile follows, with the distance at each point: [[lon, lat, d], ...]. A run on the map can have branches; its
// profile is its longest way down (longestPath in scripts/pistes/build.mjs). It is found again here from the area's network
// (graph.json): the way from the run's start to its end whose length is the profile's, and, between equals, whose junctions stand at
// the profile's altitudes. Returns null when nothing fits: better no point on the map than one on the wrong branch.
const R = 6371008.8, K = Math.PI / 180;
const GAP = 150;
const dist = (a, b) => { const s = Math.sin((b[1] - a[1]) * K / 2) ** 2 + Math.cos(a[1] * K) * Math.cos(b[1] * K) * Math.sin((b[0] - a[0]) * K / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };

export function runLine(G, run, P) {
  const len = P.at(-1)[0], tol = Math.max(20, len * 0.02), step = P.length > 1 ? P[1][0] - P[0][0] : 5;
  const zAt = d => P[Math.min(P.length - 1, Math.max(0, Math.round(d / step)))][1];
  const zOff = (n, d) => (G.nodes[n][2] == null ? 0 : Math.abs(G.nodes[n][2] - zAt(d)));
  const out = new Map(); const add = (n, e) => (out.get(n) || out.set(n, []).get(n)).push(e);
  G.edges.forEach((e, i) => { if (e[3] === run.id) { add(e[0], { i, to: e[1], len: e[4] }); add(e[1], { i, to: e[0], len: e[4], rev: true }); } });
  // runs drawn with a gap, or whose pieces do not touch: a straight jump between two loose points of the same run
  const ns = [...out.keys()], at = n => G.nodes[n];
  for (const a of ns) for (const b of ns) if (a !== b && !out.get(a).some(e => e.to === b)) { const g = dist(at(a), at(b)); if (g <= GAP) add(a, { to: b, len: g, jump: true }); }
  let best = null, steps = 0; const path = [], seen = new Set([run.start]);
  const go = (n, d, off) => {
    if (++steps > 2e5 || d > len + tol) return;
    if (n === run.end && Math.abs(d - len) <= tol) { const c = off / (path.length + 1) + Math.abs(d - len) / 4 + path.filter(e => e.jump).length; if (!best || c < best.c) best = { c, path: path.slice() }; return; }
    for (const e of out.get(n) || []) {
      if (seen.has(e.to) || zOff(e.to, d + e.len) > 60) continue;
      seen.add(e.to); path.push(e); go(e.to, d + e.len, off + zOff(e.to, d + e.len)); path.pop(); seen.delete(e.to);
    }
  };
  go(run.start, 0, 0);
  if (!best || best.c > 8) return null;
  const c = [at(run.start)]; for (const e of best.path) { if (e.jump) c.push(at(e.to)); else c.push(...(e.rev ? G.geom[e.i].slice().reverse() : G.geom[e.i]).slice(1)); }
  let d = 0; const line = c.map((p, i) => { if (i) d += dist(c[i - 1], p); return [p[0], p[1], d]; });
  const k = len / (d || 1); line.forEach(p => { p[2] *= k; }); // the stored line is slightly simplified
  return line;
}
// the same for a route of the network: runs, lifts and links one after the other, at the distances of its profile
export function routeLineOf(G, edges) {
  let d = 0; const line = [];
  for (const i of edges) {
    const len = G.edges[i][4], g = G.geom[i]?.length > 1 ? G.geom[i] : [G.nodes[G.edges[i][0]], G.nodes[G.edges[i][1]]];
    const s = [0]; for (let k = 1; k < g.length; k++) s.push(s[k - 1] + dist(g[k - 1], g[k]));
    g.forEach((p, k) => line.push([p[0], p[1], d + len * s[k] / (s.at(-1) || 1)])); d += len;
  }
  return line;
}
// the point at distance d
export function pointAt(line, d) {
  let i = 1; while (i < line.length - 1 && line[i][2] < d) i++;
  const a = line[i - 1], b = line[i], t = b[2] > a[2] ? Math.max(0, Math.min(1, (d - a[2]) / (b[2] - a[2]))) : 0;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
