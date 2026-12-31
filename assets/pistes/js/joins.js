// Short gaps in the runs network. Two junctions a few metres apart on flat ground are one place for a skier, but runs
// drawn one by one do not always share a point there: a run could then not be followed by the next (Col de Bellard, Les
// Sybelles: 12 m kept Saint-Colomban out of every route). Such pairs get a short walk both ways. Used by the route
// planner (every area) and by scripts/pistes/build.mjs (records and tours).
export const JOIN_FLAT_M = 25, JOIN_FLAT_DZ = 3;
// wider gaps looked at one by one (31 Dec 2026): the same run, or a connection drawn in OSM, goes on at the other side
export const GAPS = [
  [[13.07331, 47.38516], 35], // Kings Corner, Hochkönig: the run goes on
  [[6.63196, 45.85328], 35], // Calvaire, Mont d'Arbois: the run goes on across the road
  [[6.73339, 45.23755], 40], // Toutoune to Ortet, Aussois
  [[7.16645, 44.19136], 35], // Combe to Louveteau, Isola 2000
];
export function shortJoins(nodes, edges) { // [a, b, metres], one per missing direction
  const has = new Set(edges.map(e => e[0] + ',' + e[1])), cells = new Map(), out = [], D = 111320;
  const kx = D * Math.cos((nodes[0]?.[1] || 0) * Math.PI / 180), P = nodes.map(n => [n[0] * kx, n[1] * D, n[2]]);
  const cx = i => Math.floor(P[i][0] / JOIN_FLAT_M), cy = i => Math.floor(P[i][1] / JOIN_FLAT_M);
  P.forEach((p, i) => { const k = cx(i) + ',' + cy(i); (cells.get(k) || cells.set(k, []).get(k)).push(i); });
  P.forEach((p, i) => { for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (const j of cells.get((cx(i) + x) + ',' + (cy(i) + y)) || []) {
    if (i === j || has.has(i + ',' + j) || Math.abs(p[2] - P[j][2]) > JOIN_FLAT_DZ) continue;
    const m = Math.hypot(p[0] - P[j][0], p[1] - P[j][1]); if (m <= JOIN_FLAT_M) out.push([i, j, Math.round(m)]);
  } });
  for (const [[x, y], m] of GAPS) {
    if (Math.abs(x - (nodes[0]?.[0] || 0)) > 1 || Math.abs(y - (nodes[0]?.[1] || 0)) > 1) continue;
    const off = (n, m) => Math.hypot((n[0] - x) * kx, (n[1] - y) * D) <= m;
    const a = nodes.findIndex(n => off(n, 3)); if (a < 0) continue;
    // the nearest junction the runs from here do not lead to already, not higher than here
    let b = -1, best = m; const near = new Set(out.filter(o => o[0] === a).map(o => o[1])), seen = new Set([a]), st = [a];
    while (st.length) { const v = st.pop(); for (const e of edges) if (e[2] === 0 && (e[0] === v || e[1] === v)) { const w = e[0] === v ? e[1] : e[0]; if (!seen.has(w) && off(nodes[w], 2 * m)) { seen.add(w); st.push(w); } } }
    P.forEach((q, j) => { const d = Math.hypot(q[0] - P[a][0], q[1] - P[a][1]); if (j !== a && !seen.has(j) && !near.has(j) && Math.abs(q[2] - P[a][2]) <= 5 && d <= best && edges.some(e => e[2] === 0 && e[0] === j)) { b = j; best = d; } });
    if (b >= 0) out.push([a, b, Math.round(best)], [b, a, Math.round(best)]);
  }
  return out;
}
export const walkTime = m => Math.round(m / 1.2 + 10); // seconds, as between a run and a lift
