// The longest descent of a ski area: the longest way down on its runs and links without taking a lift (owner, 31 Dec 2026). A run's name
// often stops where the skiing does not (Sarenne, then Gua), so this, and not the longest named run, is what the records compare.
// Computed on the split network (graph.json: every run cut at each junction), so a run joined half-way counts from there only: until 31 Dec 2026
// whole runs were added up (Paradiski 22.7 km instead of 13). Length along the centre line, like the runs'.
import { shortJoins, JOIN_FLAT_M, JOIN_FLAT_DZ } from '../assets/pistes/js/joins.js';

// strongly connected parts: the circles of the network (a flat link climbs back to a junction)
function parts(E) {
  const out = new Map(), inn = new Map(), put = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
  for (const e of E) { put(out, e.a, e); put(inn, e.b, e.a); }
  const V = new Set(E.flatMap(e => [e.a, e.b])), seen = new Set(), order = [], comp = new Map();
  for (const s of V) { if (seen.has(s)) continue; seen.add(s); const st = [[s, 0]];
    while (st.length) { const t = st.at(-1), nx = out.get(t[0]) || []; if (t[1] < nx.length) { const w = nx[t[1]++].b; if (!seen.has(w)) { seen.add(w); st.push([w, 0]); } } else { order.push(t[0]); st.pop(); } } }
  for (const s of order.reverse()) { if (comp.has(s)) continue; comp.set(s, s); const st = [s]; while (st.length) for (const w of inn.get(st.pop()) || []) if (!comp.has(w)) { comp.set(w, s); st.push(w); } }
  return { out, comp, topo: [...new Set(order.map(v => comp.get(v)))] }; // topo: from the top down
}

// A run's piece that is almost level is skied the way it is drawn, whatever the terrain model makes of a metre or two: it may be passed both ways
// (Innamorati at San Pellegrino, the way to Ischgl and the run to Küblis were cut in two there).
const LEVEL_DZ = 3, LEVEL_M = 300;

const STEPS = 60000; // ways tried from one junction of a circle before keeping the best so far
// `cap`: no run harder than this rank; `score`: 'len' the longest way, 'drop' the one that loses most height (then the longest); `to`: junctions it must end at
function search(G, use, join, { cap = Infinity, score = 'len', to = null } = {}) {
  const N = G.nodes, parent = N.map((_, i) => i), f = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  if (join) { for (const [a, b] of shortJoins(N, G.edges)) parent[f(a)] = f(b);
    for (const e of G.edges) if (e[2] === 2 && e[4] <= JOIN_FLAT_M && Math.abs(N[e[0]][2] - N[e[1]][2]) <= JOIN_FLAT_DZ) parent[f(e[0])] = f(e[1]); }
  const E = G.edges.map((e, i) => ({ i, a: f(e[0]), b: f(e[1]), kind: e[2], run: e[3], len: e[4] })).filter(e => e.kind === 0 && e.a !== e.b && G.edges[e.i][6] <= cap && use(e.run));
  for (const e of [...E]) if (e.len <= LEVEL_M && Math.abs(N[G.edges[e.i][0]][2] - N[G.edges[e.i][1]][2]) <= LEVEL_DZ) E.push({ ...e, a: e.b, b: e.a });
  const { out, comp, topo } = parts(E), members = new Map(); for (const [v, c] of comp) (members.get(c) || members.set(c, []).get(c)).push(v);
  // the value of stopping at junction v after `len` metres; a longer way always wins between equal values
  const goal = to && new Set(to.map(f)), stop = (v, len) => (goal && !goal.has(v) ? -Infinity : score === 'drop' ? -N[v][2] : len);
  const better = (val, len, t) => val > t.val || (val === t.val && len > t.len);
  // best way down from every junction, from the bottom up; inside a circle no junction is passed twice
  const best = new Map();
  for (const c of topo.reverse()) for (const s of members.get(c)) {
    let top = { val: -Infinity, len: 0, path: [] }, steps = 0; const on = new Set([s]), path = [];
    const go = (v, len) => {
      const w = stop(v, len); if (better(w, len, top)) top = { val: w, len, path: [...path] };
      for (const e of out.get(v) || []) {
        if (comp.get(e.b) !== c) { const B = best.get(e.b), r = len + e.len + B.len, w = score === 'drop' ? B.val : B.val + len + e.len; if (better(w, r, top)) top = { val: w, len: r, path: [...path, e] }; continue; }
        if (on.has(e.b) || ++steps > STEPS) continue;
        on.add(e.b); path.push(e); go(e.b, len + e.len); path.pop(); on.delete(e.b);
      }
    };
    go(s, 0); best.set(s, top);
  }
  const worth = v => best.get(v).val + (score === 'drop' ? N[v][2] : 0);
  let s = null; for (const [v, b] of best) if (b.val > -Infinity && (s == null || worth(v) > worth(s) || (worth(v) === worth(s) && b.len > best.get(s).len))) s = v;
  const edges = []; for (let v = s; v != null && best.get(v)?.path.length;) { const p = best.get(v).path, l = p.at(-1); edges.push(...p); if (comp.get(l.b) === comp.get(v)) break; v = l.b; }
  return { len: s == null ? 0 : best.get(s).len, val: s == null ? 0 : worth(s), edges, circle: Math.max(0, ...[...members.values()].map(m => m.length)) };
}

// → { len (m), drop, top, bottom, legs: [{ id, name, colour, len }], edges: [index in graph.edges] }; `use(run)` leaves runs out
export function longestDescent(G, runs, use = () => true) {
  const byId = new Map(runs.map(r => [r.id, r])), ok = id => { const r = byId.get(id); return !!r && use(r); };
  const [p, q] = [search(G, ok, false), search(G, ok, true)], d = q.len >= p.len ? q : p;
  const legs = []; for (const e of d.edges) { const r = byId.get(e.run); if (legs.at(-1)?.key !== r.id) legs.push({ key: r.id, id: r.own || r.id, area: r.area, name: r.name || '', link: !r.name || !!r.liaison, colour: r.colour, len: 0 }); legs.at(-1).len += e.len; }
  const hs = d.edges.flatMap(e => [G.nodes[G.edges[e.i][0]][2], G.nodes[G.edges[e.i][1]][2]]), top = Math.max(...hs), bottom = Math.min(...hs);
  return { circle: q.circle, len: d.len, top, bottom, drop: d.len ? top - bottom : 0, time: d.edges.reduce((t, e) => t + G.edges[e.i][5], 0), legs, edges: d.edges.map(e => e.i) };
}

// several areas in one network: [{ id, G, runs }] → { G, runs }; a leg then tells its own area
export function joinAreas(list) {
  const G = { nodes: [], edges: [] }, runs = [];
  for (const { id, G: g, runs: R } of list) { const o = G.nodes.length; G.nodes.push(...g.nodes); G.edges.push(...g.edges.map(e => [e[0] + o, e[1] + o, e[2], `${id}|${e[3]}`, ...e.slice(4)])); runs.push(...R.map(r => ({ ...r, own: r.id, area: id, id: `${id}|${r.id}` }))); }
  return { G, runs };
}
// The descents of the "Routes" tab (routes.json), with the same search: until 31 Dec 2026 they had one of their own, which followed only pieces that
// go down and share a point, and gave 6.8 km at Les Sybelles where 7.9 can be skied. Runs left out as in the records: closed ones and those of not-pistes.json.
export const CLOSED_RUN = /stillgelegt|closed|projekt|proposed/i;
export const usable = np => r => !CLOSED_RUN.test(r.name || '') && !((r.osm || []).length && r.osm.every(w => np[w]));
export function descentRoutes(G, runs, villages, spots = {}, np = {}) { // spots: { village id: [lon, lat] of its front de neige }
  const byId = new Map(runs.map(r => [r.id, r])), fine = usable(np), ok = id => { const r = byId.get(id); return !!r && fine(r); }, r0 = Math.round;
  const make = (opt, extra) => {
    const [p, q] = [search(G, ok, false, opt), search(G, ok, true, opt)], D = q.val >= p.val ? q : p, steps = [], z = n => G.nodes[n][2];
    let time = 0, ski = 0; for (const e of D.edges) { time += G.edges[e.i][5]; ski += e.len; const [a, b] = G.edges[e.i], l = steps.at(-1); if (l?.ref === e.run) { l.len += e.len; l.to = b; } else steps.push({ kind: 'run', ref: e.run, len: e.len, from: a, to: b }); }
    steps.forEach(s => { s.zFrom = z(s.from); s.zTo = z(s.to); s.len = r0(s.len); });
    const hs = D.edges.flatMap(e => [z(G.edges[e.i][0]), z(G.edges[e.i][1])]), top = hs.length ? Math.max(...hs) : null, bottom = hs.length ? Math.min(...hs) : null, last = steps.at(-1), R = last && byId.get(last.ref);
    return { edges: D.edges.map(e => e.i), steps, ski: r0(ski), drop: hs.length ? top - bottom : 0, time: r0(time), lifts: 0, top, bottom, resorts: [...new Set(steps.map(s => byId.get(s.ref)?.resort))],
      maybeLonger: !!R?.looseEnd && R.end === last.to, maxRank: Math.max(0, ...D.edges.map(e => G.edges[e.i][6])), ...extra };
  };
  // a village's descent ends within 450 m of its front de neige; under 300 m it is no descent worth a card
  const near = v => { const p = spots[v.resort] || v.at, kx = 111320 * Math.cos(p[1] * Math.PI / 180), n = []; G.nodes.forEach((q, i) => { if (Math.hypot((q[0] - p[0]) * kx, (q[1] - p[1]) * 111320) <= 450) n.push(i); }); return n; };
  const home = v => { const d = make({ to: near(v) }, { kind: 'village' }); return d.ski < 300 ? null : d; };
  return { longest: make({}, { kind: 'longest', cap: 4 }), mostDrop: make({ score: 'drop' }, { kind: 'drop', cap: 4 }), byColour: [1, 2, 3].map(cap => make({ cap }, { kind: 'longest', cap })),
    villages: villages.map(v => (v.missing ? v : { ...v, longest: home(v) })) };
}
