// Records of the ski areas, for the records post (/analyses/records/). Alps: the runs and lifts of every portal domain
// (runs.json, LiDAR / national terrain models); world: assets/data/world-records.json (scripts/passes-world/records.py,
// one OpenStreetMap + 30 m terrain method for the world areas of /forfaits/).
import { rowsFig } from './figures.mjs';
import { ALL_DOMAINS } from '../assets/js/config.js';
import { longestDescent, joinAreas } from './longest-descent.mjs';

// a run shared by two portal domains (Sellaronda, Zermatt–Cervinia, Grand Massif runs inside the Chamonix box) is
// counted once, in the first domain of ALL_DOMAINS that holds all its OSM ways
export const NOT_A_RUN = /tunnel|br[üu]cke|bridge|stillgelegt|closed|projekt|proposed|zufahrt/i;
const LIFT_OK = new Set(['chair_lift', 'gondola', 'cable_car', 'mixed_lift', 'drag_lift', 't-bar', 'j-bar', 'platter']);
const COLOURS = ['green', 'blue', 'red', 'black'];

// ski routes and emergency ways among the runs: not candidates for the longest named run
const SKI_ROUTE = /ski-?ro?ute|notweg/i;
const CLOSED_RUN = /stillgelegt|closed|projekt|proposed/i;
// ski areas with a runs network each, linked on skis, where the longest descent crosses the border
const LINKED = [['zermatt', 'cervinia']];
const by = (a, k, dir = -1) => [...a].sort((p, q) => dir * (k(p) - k(q)));
// `runs`: the named runs it follows, each once, in order; pieces under 50 m (a junction) are not worth a name
function descentOf(d) {
  const runs = []; for (const l of d?.legs || []) if (!l.link && l.len >= 50 && !runs.some(r => r.name === l.name)) runs.push(l);
  return { km: (d?.len || 0) / 1000, legs: runs.length, drop: d?.drop || 0, top: d?.top, bottom: d?.bottom, names: runs.map(r => r.name), runs, time: d?.time || 0 };
}

export function records(readJson) {
  const seen = new Set(), seenLift = new Set(), runs = [], lifts = [], areas = [], nets = [], notPistes = readJson('scripts/pistes/not-pistes.json') || {};
  for (const d of ALL_DOMAINS) {
    const j = readJson(`${d.id}/pistes/data/runs.json`); if (!j?.runs?.length) continue;
    const cc = d.country || 'FR', A = { id: d.id, name: d.name, cc };
    const own = j.runs.filter(r => { const k = r.osm || []; const dup = k.length && k.some(o => seen.has(o)); k.forEach(o => seen.add(o)); return !dup; });
    for (const r of own) if (r.name && !r.liaison && !NOT_A_RUN.test(r.name) && r.slope) runs.push({ ...r, area: d.name, aid: d.id, cc });
    for (const l of j.lifts || []) {
      if (!LIFT_OK.has(l.type) || NOT_A_RUN.test(l.name || '') || seenLift.has(l.osm) || l.zt == null || l.zb == null) continue;
      seenLift.add(l.osm); lifts.push({ ...l, rise: Math.abs(l.zt - l.zb), len3: Math.round(Math.hypot(l.len, l.zt - l.zb)), area: d.name, aid: d.id, cc });
    }
    const G = readJson(`${d.id}/pistes/data/graph.json`), np = notPistes[d.id] || {}, use = r => !CLOSED_RUN.test(r.name || '') && !((r.osm || []).length && r.osm.every(w => np[w]));
    nets.push({ id: d.id, G, runs: j.runs.filter(use) }); A.descent = descentOf(G ? longestDescent(G, nets.at(-1).runs) : null);
    const zs = own.filter(r => r.zmax != null && !r.liaison && !NOT_A_RUN.test(r.name || "")); A.top = Math.max(...zs.map(r => r.zmax)); A.bottom = Math.min(...zs.map(r => r.zmin)); A.vert = A.top - A.bottom;
    areas.push(A);
  }
  // ski areas linked on skis (Zermatt and Cervinia): the way down may cross from one to the other
  const descents = by(areas.map(a => ({ ...a })), a => a.descent.km);
  for (const ids of LINKED) {
    const N = ids.map(id => nets.find(x => x.id === id)).filter(x => x?.G), own = ids.map(id => descents.find(a => a.id === id)).filter(Boolean); if (N.length < 2) continue;
    const { G, runs: R } = joinAreas(N), D = descentOf(longestDescent(G, R)), best = own[0].descent.km > own[1].descent.km ? own[0] : own[1];
    if (D.km <= best.descent.km + 0.2) continue; // nothing gained by crossing over
    for (const a of own) descents.splice(descents.indexOf(a), 1);
    descents.push({ ...best, id: D.runs[0].area, cc: own.map(a => a.cc).join(' / '), name: own.map(a => a.name.replace(/^Breuil-/, '')).join(' – '), linked: ids, descent: D });
  }
  descents.sort((p, q) => q.descent.km - p.descent.km);
  const named = runs.filter(r => !SKI_ROUTE.test(r.name)), long = runs.filter(r => r.len >= 300); // short pieces carry DEM edge effects
  const W = readJson('assets/data/world-records.json')?.areas || {}, WS = readJson('assets/data/pass-world-size.json')?.areas || {};
  const ALPS = new Set(['CH', 'AT', 'IT', 'FR', 'DE', 'LI', 'SI']);
  const world = Object.entries(W).map(([id, a]) => ({ id, ...a, alps: ALPS.has(a.country), vert: WS[id]?.vert }));
  const wRuns = world.filter(a => !a.alps).flatMap(a => a.runs.map(r => ({ ...r, area: a.name, cc: a.country })));
  // world-records.json holds each area's longest runs only: the highest starts come from highest.py, which looks at every named run
  const HI = readJson('assets/data/highest-runs.json')?.areas || {}, wHigh = by(world.filter(a => !a.alps && HI[a.id]).flatMap(a => HI[a.id].served.map(r => ({ ...r, area: a.name, cc: a.country }))), r => r.top);
  const wLifts = world.filter(a => !a.alps).flatMap(a => a.lifts.map(l => ({ ...l, area: a.name, cc: a.country })));
  return {
    nAreas: areas.length, nRuns: runs.length, nLifts: lifts.length, nWorld: world.filter(a => !a.alps && a.runs.length).length,
    longest: by(named, r => r.len), drop: by(runs, r => r.drop),
    // the longest of each colour after the overall record (which has its own paragraph)
    longestBy: (() => { const top = by(named, r => r.len)[0]; return Object.fromEntries(COLOURS.map(c => [c, by(named.filter(r => r.colour === c && r !== top), r => r.len)[0]])); })(),
    steepest: by(long, r => r.slope.s100),
    steepestBy: Object.fromEntries(COLOURS.map(c => [c, by(long.filter(r => r.colour === c), r => r.slope.s100)[0]])),
    gentlestBlack: by(runs.filter(r => r.colour === 'black' && r.len >= 500), r => r.slope.s100, 1)[0],
    wall: by(runs.map(r => ({ ...r, w: Math.max(0, ...(r.walls || []).map(([a, b]) => b - a)) })), r => r.w),
    flat: by(runs.map(r => ({ ...r, w: Math.max(0, ...(r.flats || []).map(([a, b]) => b - a)) })), r => r.w),
    high: by(runs, r => r.zmax), low: by(runs, r => r.zmin, 1),
    slow: by(runs, r => r.time?.relax || 0),
    sunny: by(runs.filter(r => r.sun?.hours && r.len >= 500), r => r.sun.hours[0]),
    dark: runs.filter(r => r.sun?.hours && r.len >= 500 && r.sun.hours[0] === 0),
    runsOf: id => runs.filter(r => r.aid === id),
    descents, verts: by(areas, a => a.vert), areas,
    lifts: by(lifts, l => l.len3), rise: by(lifts, l => l.rise), liftTop: by(lifts, l => l.zt),
    world: { runs: by(wRuns, r => r.len), drop: by(wRuns, r => r.drop), high: wHigh.length ? wHigh : by(wRuns, r => r.top), lifts: by(wLifts, l => l.len), rise: by(wLifts, l => l.rise),
      verts: by(world.filter(a => !a.alps && a.vert), a => a.vert), areas: world },
    syb: (() => { const R = runs.filter(r => r.aid === 'les-sybelles'), L = by(R.filter(r => r.len >= 300), r => r.slope.s100);
      return { longest: by(R, r => r.len)[0], steepest: L[0], drop: by(R, r => r.drop)[0], area: areas.find(a => a.id === 'les-sybelles'),
        greenRank: by(long.filter(r => r.colour === 'green'), r => r.slope.s100).findIndex(r => r.aid === 'les-sybelles') + 1,
        greenSteep: by(R.filter(r => r.colour === 'green' && r.len >= 300), r => r.slope.s100)[0],
        dark: R.filter(r => r.sun?.hours && r.len >= 500 && r.sun.hours[0] === 0), lift: by(lifts.filter(l => l.aid === 'les-sybelles'), l => l.len3)[0] }; })(),
  };
}

// the numbers the post quotes, formatted: key -> string (n = fmtN bound to the language)
export function recordFacts(R, n) {
  const km = m => `${n(m / 1000, 1)} km`, m = v => `${n(v)} m`, deg = v => `${n(v, 1)}°`, min = s => `${n(s / 60)} min`, h = v => `${n(v, 1)} h`;
  // '<key>@href': the page a name links to, relative to the language root (run page, or the area's runs map)
  const area = a => `${a}/pistes/`, run = (p, r) => ({ [`${p}-name`]: r.name, [`${p}-area`]: r.area,
    ...(r.aid ? { [`${p}-name@href`]: `${area(r.aid)}${r.id}/`, [`${p}-area@href`]: area(r.aid) } : {}) });
  const byName = (a, name) => { const x = a.descent.runs.find(x => x.name === name); return x ? `${area(x.area || a.id)}${x.id}/` : area(a.id); };
  const [d1, d2, d3] = R.descents, sar = R.areas.find(a => a.id === 'grand-domaine-alpe-d-huez'), S = R.syb, W = R.world, f = {
    'r-areas': n(R.nAreas), 'r-runs': n(R.nRuns), 'r-lifts': n(R.nLifts), 'r-world-n': n(R.nWorld),
    ...run('r-long', R.longest[0]), 'r-long-km': km(R.longest[0].len), 'r-long-drop': m(R.longest[0].drop), 'r-long-min': min(R.longest[0].time.relax),
    ...run('r-long2', R.longest[1]), 'r-long2-km': km(R.longest[1].len),
    ...run('r-green', R.longestBy.green), 'r-green-km': km(R.longestBy.green.len), 'r-green-min': min(R.longestBy.green.time.relax),
    ...run('r-blue', R.longestBy.blue), 'r-blue-km': km(R.longestBy.blue.len),
    'r-long-top': m(R.longest[0].zmax), 'r-long-bottom': m(R.longest[0].zmin),
    ...(a => ({ 'r-long-chain-km': km(a.descent.km * 1000), 'r-long-chain-drop': m(a.descent.drop), 'r-long-chain-first': a.descent.names[0] }))(R.areas.find(a => a.id === R.longest[0].aid)),
    'r-black-top': m(R.longestBy.black.zmax), 'r-black-bottom': m(R.longestBy.black.zmin),
    ...run('r-red', R.longestBy.red), 'r-red-km': km(R.longestBy.red.len), 'r-long-col': R.longest[0].colour,
    ...run('r-black', R.longestBy.black), 'r-black-km': km(R.longestBy.black.len), 'r-black-drop': m(R.longestBy.black.drop),
    'r-sar-km': km(sar.descent.km * 1000), 'r-sar-last': sar.descent.names.at(-1), 'r-sar-top': m(sar.descent.top), 'r-sar-bottom': m(sar.descent.bottom),
    'r-desc1-area': d1.name, 'r-desc1-km': km(d1.descent.km * 1000), 'r-desc1-drop': m(d1.descent.drop), 'r-desc1-legs': n(d1.descent.legs), 'r-desc1-min': min(d1.descent.time),
    'r-desc1-first': d1.descent.names[0], 'r-desc1-last': d1.descent.names.at(-1),
    'r-desc2-area': d2.name, 'r-desc2-km': km(d2.descent.km * 1000), 'r-desc2-drop': m(d2.descent.drop), 'r-desc3-area': d3.name, 'r-desc3-km': km(d3.descent.km * 1000),
    ...run('r-drop1', R.drop[0]), 'r-drop1-m': m(R.drop[0].drop), ...run('r-drop2', R.drop[1]), 'r-drop2-m': m(R.drop[1].drop), 'r-drop2-km': km(R.drop[1].len), ...run('r-drop3', R.drop[2]), 'r-drop3-m': m(R.drop[2].drop),
    ...run('r-steep1', R.steepest[0]), 'r-steep1-deg': deg(R.steepest[0].slope.s100), 'r-steep1-col': R.steepest[0].colour,
    ...(r => ({ ...run('r-steepfr', r), 'r-steepfr-deg': deg(r.slope.s100) }))(R.steepest.find(r => r.cc === 'FR')),
    ...(r => ({ ...run('r-steepch', r), 'r-steepch-deg': deg(r.slope.s100) }))(R.steepest.find(r => r.cc === 'CH')),
    ...(r => ({ ...run('r-steepit', r), 'r-steepit-deg': deg(r.slope.s100) }))(R.steepest.find(r => r.cc === 'IT')),
    'r-over35': n(R.steepest.filter(r => r.slope.s100 >= 35).length),
    ...run('r-sg', R.steepestBy.green), 'r-sg-deg': deg(R.steepestBy.green.slope.s100),
    ...run('r-sb', R.steepestBy.blue), 'r-sb-deg': deg(R.steepestBy.blue.slope.s100),
    ...run('r-gb', R.gentlestBlack), 'r-gb-deg': deg(R.gentlestBlack.slope.s100), 'r-gb-km': km(R.gentlestBlack.len),
    ...run('r-wall', R.wall[0]), 'r-wall-m': m(R.wall[0].w), ...run('r-flat', R.flat[0]), 'r-flat-m': m(R.flat[0].w),
    ...run('r-high', R.high[0]), 'r-high-m': m(R.high[0].zmax), 'r-lifttop-name': R.liftTop[0].name, 'r-lifttop-area': R.liftTop[0].area, 'r-lifttop-m': m(R.liftTop[0].zt),
    ...run('r-low', R.low[0]), 'r-low-m': m(R.low[0].zmin),
    'r-vert1-area': R.verts[0].name, 'r-vert1-m': m(R.verts[0].vert), 'r-vert2-area': R.verts[1].name, 'r-vert2-m': m(R.verts[1].vert),
    ...run('r-sun', R.sunny[0]), 'r-sun-h': h(R.sunny[0].sun.hours[0]), 'r-dark-n': n(R.dark.length),
    'r-lift1-name': R.lifts[0].name, 'r-lift1-area': R.lifts[0].area, 'r-lift1-km': km(R.lifts[0].len3), 'r-lift1-rise': m(R.lifts[0].rise),
    'r-rise1-name': R.rise[0].name, 'r-rise1-area': R.rise[0].area, 'r-rise1-m': m(R.rise[0].rise),
    'r-syb-long-name': S.longest.name, 'r-syb-long-km': km(S.longest.len), 'r-syb-steep-name': S.steepest.name, 'r-syb-steep-deg': deg(S.steepest.slope.s100),
    'r-syb-drop-name': S.drop.name, 'r-syb-drop-m': m(S.drop.drop),
    'r-syb-desc-km': km(S.area.descent.km * 1000), 'r-syb-desc-drop': m(S.area.descent.drop), 'r-syb-desc-legs': n(S.area.descent.legs), 'r-syb-desc-min': min(S.area.descent.time),
    'r-syb-desc-first': S.area.descent.names[0], 'r-syb-desc-last': S.area.descent.names.at(-1), 'r-syb-vert': m(S.area.vert),
    'r-syb-desc-rank': n(R.descents.findIndex(a => a.id === 'les-sybelles') + 1),
    'r-syb-green-name': S.greenSteep.name, 'r-syb-green-deg': deg(S.greenSteep.slope.s100), 'r-syb-green-rank': n(S.greenRank),
    'r-syb-dark': S.dark.map(r => r.name).join(', '), 'r-syb-lift-name': S.lift.name, 'r-syb-lift-km': km(S.lift.len3),
  };
  const H = { 'r-desc1-area': area(d1.id), 'r-desc2-area': area(d2.id), 'r-desc3-area': area(d3.id), 'r-vert1-area': area(R.verts[0].id), 'r-vert2-area': area(R.verts[1].id),
    'r-desc1-first': byName(d1, d1.descent.names[0]), 'r-desc1-last': byName(d1, d1.descent.names.at(-1)),
    'r-long-chain-first': (a => byName(a, a.descent.names[0]))(R.areas.find(a => a.id === R.longest[0].aid)),
    'r-lifttop-area': area(R.liftTop[0].aid), 'r-lift1-area': area(R.lifts[0].aid), 'r-rise1-area': area(R.rise[0].aid),
    'r-syb-long-name': `${area('les-sybelles')}${S.longest.id}/`, 'r-syb-steep-name': `${area('les-sybelles')}${S.steepest.id}/`, 'r-syb-drop-name': `${area('les-sybelles')}${S.drop.id}/`,
    'r-syb-green-name': `${area('les-sybelles')}${S.greenSteep.id}/`, 'r-syb-desc-first': byName(S.area, S.area.descent.names[0]), 'r-syb-desc-last': byName(S.area, S.area.descent.names.at(-1)) };
  for (const [k, v] of Object.entries(H)) f[`${k}@href`] = v;
  if (W.runs.length) Object.assign(f, {
    ...run('r-w-long', W.runs[0]), 'r-w-long-km': km(W.runs[0].len), 'r-w-long-cc': W.runs[0].cc, 'r-w-long-drop': m(W.runs[0].drop), 'r-w-long2-cc': W.runs[1].cc, ...run('r-w-long2', W.runs[1]), 'r-w-long2-km': km(W.runs[1].len),
    ...run('r-w-drop', W.drop[0]), 'r-w-drop-m': m(W.drop[0].drop), ...run('r-w-high', W.high[0]), 'r-w-high-m': m(W.high[0].top),
    'r-w-vert-area': W.verts[0].name, 'r-w-vert-m': m(W.verts[0].vert), 'r-w-vert2-area': W.verts[1].name, 'r-w-vert2-m': m(W.verts[1].vert),
    'r-w-lift-name': W.lifts[0].name, 'r-w-lift-area': W.lifts[0].area, 'r-w-lift-km': km(W.lifts[0].len),
    'r-w-high-cc': W.high[0].cc, 'r-w-rise-name': W.rise[0].name, 'r-w-rise-area': W.rise[0].area, 'r-w-rise-m': m(W.rise[0].rise),
    'r-w-over-alps': n(W.runs.filter(r => r.len > R.longest[0].len).length),
  });
  return f;
}

// three bar charts; Les Sybelles always has its row, in the same style as the others
export function recordFigs(R, { esc, fmtN, Lin }) {
  const bars = (lang, rows, { aria, unit, max, step, value, legend }) => rowsFig({ title: aria, legend, max, step, tick: v => `${fmtN(v, lang)}${unit}`, lw: 300, rw: 40,
    rows: rows.map((o, i) => ({ name: o.name, area: o.area, cc: o.cc, segs: [[0, o.v, o.cls]], value: value(o), tip: `${o.label}|${o.tip || value(o)}`, best: legend && i === rows.findIndex(q => q.cls !== 'k-sch') })) }, { esc });
  const add = (rows, x) => rows.some(o => o.id === x.id) ? rows : [...rows, x];
  const rl = r => ({ id: r.id + r.aid, name: r.name, area: r.area, label: `${r.name} — ${r.area}`, cc: r.cc, cls: `c-${r.colour}`, r });
  return {
    'records-longest': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      let rows = R.longest.slice(0, 12).map(r => ({ ...rl(r), v: r.len / 1000 }));
      rows = add(rows, { ...rl(R.syb.longest), v: R.syb.longest.len / 1000 });
      rows = [...rows, ...R.world.runs.slice(0, 5).map(r => ({ id: 'w' + r.osm[0], name: r.name, area: r.area, label: `${r.name} — ${r.area}`, cc: r.cc, cls: 'k-sch', v: r.len / 1000 }))].sort((a, b) => b.v - a.v);
      const legend = [['k-sch', L('Hors des Alpes (OpenStreetMap, même méthode pour tous)', 'Outside the Alps (OpenStreetMap, one method for all)')]];
      return bars(lang, rows, { aria: L('Les plus longues pistes mesurées', 'The longest runs, measured'), unit: ' km', max: Math.ceil(rows[0].v * 1.2 / 2) * 2, step: 2, legend, value: o => `${fmtN(o.v, lang, 1)} km` });
    },
    'records-steepest': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      let rows = R.steepest.slice(0, 14).map(r => ({ ...rl(r), v: r.slope.s100 }));
      rows = add(rows, { ...rl(R.syb.steepest), v: R.syb.steepest.slope.s100 });
      return bars(lang, rows, { aria: L('Les 100 mètres les plus raides des pistes des Alpes', 'The steepest 100 metres of the Alpine runs'), unit: '°', max: 45, step: 5, value: o => `${fmtN(o.v, lang, 1)}°` });
    },
    'records-descent': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      let rows = R.descents.slice(0, 14).map(a => ({ id: a.id, name: a.name, label: a.name, cc: a.cc, cls: 'h', v: a.descent.km, a }));
      rows = add(rows, (a => ({ id: a.id, name: a.name, label: a.name, cc: a.cc, cls: 'h', v: a.descent.km, a }))(R.syb.area));
      return bars(lang, rows, { aria: L('La plus longue descente de chaque domaine, pistes enchaînées', 'The longest descent of each ski area, runs chained'), unit: ' km', max: Math.ceil(rows[0].v * 1.3 / 5) * 5, step: 5,
        value: o => `${fmtN(o.v, lang, 1)} km · ${fmtN(o.a.descent.drop, lang)} m` });
    },
  };
}
