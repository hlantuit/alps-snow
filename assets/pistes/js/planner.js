// The route planner's network and search (the view is routesPage in app.js): from a village, a summit or the top of a
// lift to another. A route on the wished colour if there is one; else the one that needs the least of harder runs, said
// as such. Links: #/itineraires?de=<place>&a=<place>&c=<1-4>.
import { shortJoins, walkTime } from './joins.js';

const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (a[1] - b[1]) * 111320);
export const joined = G => { for (const [a, b, m] of shortJoins(G.nodes, G.edges)) { G.edges.push([a, b, 2, null, m, walkTime(m), 0]); G.geom.push([G.nodes[a].slice(0, 2), G.nodes[b].slice(0, 2)]); } return G; };

const PEAK_M = 500, PEAK_DZ = 150, MIN_LIFT_M = 300; // a summit is where a lift ends within 500 m of it, at most 150 m lower
// { villages, summits, lifts }: { id, name, z, nodes, lift? }; a place can have several junctions (two lifts to one top)
export function placesOf(G, lifts, villages, peaks, resorts) {
  const topNode = new Map(G.edges.filter(e => e[2] === 1).map(e => [e[3], e[1]])), used = new Set();
  const id = s => { let k = s, n = 2; while (used.has(k)) k = `${s}-${n++}`; used.add(k); return k; };
  const vs = resorts.map(r => { const at = villages.find(v => v.resort === r.id)?.at, n = at ? G.nodes.findIndex(x => x[0] === at[0] && x[1] === at[1] && x[2] === at[2]) : -1; return n < 0 ? null : { id: id(r.id), name: r.name, z: at[2], nodes: [n] }; }).filter(Boolean);
  const ls = lifts.filter(l => l.name && l.type !== 'magic_carpet' && l.len >= MIN_LIFT_M && topNode.has(l.id)).sort((a, b) => b.zt - a.zt);
  const summits = peaks.map(p => { const at = ls.filter(l => dist(l.top, [p.lon, p.lat]) <= PEAK_M && Math.abs(p.z - l.zt) <= PEAK_DZ); return at.length ? { id: id(slug(p.name)), name: p.name, z: p.z, nodes: at.map(l => topNode.get(l.id)) } : null; }).filter(Boolean);
  const tops = []; for (const l of ls) { const same = tops.find(t => t.name === l.name && dist(t.at, l.top) < 150); if (same) same.nodes.push(topNode.get(l.id)); else tops.push({ name: l.name, z: l.zt, at: l.top, lift: l.id, nodes: [topNode.get(l.id)] }); }
  // places that no marked run leaves (Aiguille du Midi, Montenvers): high mountain or a viewpoint, not somewhere to ski from or to
  const back = new Map(); G.edges.forEach(e => { (back.get(e[1]) || back.set(e[1], []).get(e[1])).push(e[0]); });
  const skis = new Set(G.edges.filter(e => e[2] === 0).map(e => e[0])); for (const q = [...skis]; q.length;) for (const n of back.get(q.pop()) || []) if (!skis.has(n)) { skis.add(n); q.push(n); }
  const served = l => l.map(p => ({ ...p, nodes: p.nodes.filter(n => skis.has(n)) })).filter(p => p.nodes.length);
  const byName = (a, b) => a.name.localeCompare(b.name) || b.z - a.z;
  return { villages: vs, summits: served(summits).sort(byName), lifts: served(tops).sort(byName).map(t => ({ ...t, id: id(slug(t.name)) })) };
}

// the quickest way on runs of colour `cap` or easier; without one, seconds are added per metre of harder run. shut(id): runs to keep off (closed at the last reading)
export function planRoute(G, from, to, cap, shut = () => false) {
  const best = hard => {
    const out = new Map(); G.edges.forEach((e, i) => { if (e[2] === 0 && (e[6] > cap && !hard || shut(e[3]))) return; (out.get(e[0]) || out.set(e[0], []).get(e[0])).push(i); });
    const cost = e => e[5] + (e[2] === 0 && e[6] > cap ? e[4] * 5 * 6 ** (e[6] - cap - 1) : 0);
    const dst = new Set(to), d0 = new Map(from.map(n => [n, 0])), prev = new Map(), seen = new Set(); const q = from.map(n => [0, n]); let end = -1;
    while (q.length) { q.sort((a, b) => a[0] - b[0]); const [d, u] = q.shift(); if (seen.has(u)) continue; seen.add(u); if (dst.has(u)) { end = u; break; } for (const i of out.get(u) || []) { const e = G.edges[i], nd = d + cost(e); if (nd < (d0.get(e[1]) ?? Infinity)) { d0.set(e[1], nd); prev.set(e[1], i); q.push([nd, e[1]]); } } }
    if (end < 0) return null;
    const edges = []; for (let v = end; prev.has(v);) { const i = prev.get(v); edges.unshift(i); v = G.edges[i][0]; }
    return edges;
  };
  const edges = best(false) || best(true); if (!edges?.length) return null;
  const steps = [], hard = new Map(); let ski = 0, time = 0, lifts = 0, drop = 0;
  for (const i of edges) {
    const e = G.edges[i], zTo = G.nodes[e[1]][2]; time += e[5]; if (e[2] === 2) continue;
    if (e[2] === 1) lifts++; else { ski += e[4]; drop += Math.max(0, G.nodes[e[0]][2] - zTo); if (e[6] > cap) hard.set(e[3], (hard.get(e[3]) || 0) + e[4]); }
    const last = steps.at(-1); if (last && last.ref === e[3]) { last.len += e[4]; last.zTo = zTo; } else steps.push({ kind: e[2] === 1 ? 'lift' : 'run', ref: e[3], len: e[4], zTo });
  }
  return { edges, steps, ski, drop, time, lifts, hard: [...hard] };
}
