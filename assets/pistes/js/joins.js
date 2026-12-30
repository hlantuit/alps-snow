// Short gaps in the runs network. Two junctions a few metres apart on flat ground are one place for a skier, but runs
// drawn one by one do not always share a point there: a run could then not be followed by the next (Col de Bellard, Les
// Sybelles: 12 m kept Saint-Colomban out of every route). Such pairs get a short walk both ways. Used by the route
// planner (every area) and by scripts/pistes/build.mjs (records and tours).
export const JOIN_FLAT_M = 25, JOIN_FLAT_DZ = 3;
export function shortJoins(nodes, edges) { // [a, b, metres], one per missing direction
  const has = new Set(edges.map(e => e[0] + ',' + e[1])), cells = new Map(), out = [], D = 111320;
  const kx = D * Math.cos((nodes[0]?.[1] || 0) * Math.PI / 180), P = nodes.map(n => [n[0] * kx, n[1] * D, n[2]]);
  const cx = i => Math.floor(P[i][0] / JOIN_FLAT_M), cy = i => Math.floor(P[i][1] / JOIN_FLAT_M);
  P.forEach((p, i) => { const k = cx(i) + ',' + cy(i); (cells.get(k) || cells.set(k, []).get(k)).push(i); });
  P.forEach((p, i) => { for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (const j of cells.get((cx(i) + x) + ',' + (cy(i) + y)) || []) {
    if (i === j || has.has(i + ',' + j) || Math.abs(p[2] - P[j][2]) > JOIN_FLAT_DZ) continue;
    const m = Math.hypot(p[0] - P[j][0], p[1] - P[j][1]); if (m <= JOIN_FLAT_M) out.push([i, j, Math.round(m)]);
  } });
  return out;
}
export const walkTime = m => Math.round(m / 1.2 + 10); // seconds, as between a run and a lift
