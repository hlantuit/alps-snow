// The blog (/analyses/, /en/analyses/, …): articles written in Markdown, one folder per post with one file per language,
//   content/analyses/<yyyy-mm-dd>-<slug>/<lang>.md
// each starting with a header block (title:, description:, optional date: and time:) between --- lines. The slug is shared by
// the five languages, so /analyses/<slug>/ and /<lang>/analyses/<slug>/ are the same post. Built into static pages by
// build-pages (buildAnalyses): an index per language (newest first) and one page per post and language.
// Markdown kept small on purpose: ## / ### headings, paragraphs, "- " lists, "> " quotes, **bold**, *italic*,
// [text](url). Live values computed at build from the site data:
//   {{root}}                     the language's site root (e.g. ../../en/), for links: [the ranking]({{root}}forfaits/)
//   {{n:<key>}}                  a number or name, e.g. {{n:slope}}, {{n:hours:les-3-vallees}} (see values())
//   {{fig:<name> | caption}}     alone on its line: a figure computed from the data (see FIGS), with its caption
//   {{app:carbon}}               alone on its line: the CO2 calculator (carbon.mjs, assets/js/carbon.js)
// An unknown key stops the build: a missing number must never print as a blank or a zero.
// photo.json next to the texts (optional): the post's photo, free of rights (CC0 / public domain), shown under the title,
// on the index card and as og:image: { file (served path), w, h, author, license, source (page of the file), site, alt: {lang} }.
import fs from 'node:fs'; import path from 'node:path';
import { zoomButton } from './chart-zoom.mjs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';
import { ALL_DOMAINS } from '../assets/js/config.js';
import { starts, startFacts, startFigs } from './starts.mjs';
import { records, recordFacts, recordFigs } from './records.mjs';
import { wildlife, wildlifeFacts, wildlifeFigs } from './wildlife.mjs';
import { holidays, holidayFacts, holidayFigs } from './holidays.mjs';
import { carbon, carbonFacts, carbonFigs, carbonApp } from './carbon.mjs';
import { CONTACT } from './contact.mjs';

const SRC = 'content/analyses';
const WEEK_H = 36; // a ski week: 6 days of 6 hours on the slopes
const QUEUE_S = 240, NO_LIFT_S = 300; // per lap: queue and boarding; lift time when no lift is linked to the run

// Time a fast skier needs to ride every run of what the pass covers once: the run itself (the runs pipeline's
// "sport" time), plus the quickest lift that serves it (ride + the glide from its top to the run, runs.json access),
// plus a queue. Moving between sectors and valleys is not counted, so it is a lower bound.
function rideAll(x, readJson) {
  const j = readJson(`${x.d.id}/pistes/data/runs.json`); if (!j) return null;
  const L = new Map((j.lifts || []).map(l => [l.id, l]));
  const runs = j.runs.filter(r => !r.liaison && (!x.sectors || x.sectors.includes(r.resort)));
  let s = 0, km = { green: 0, blue: 0, red: 0, black: 0 };
  for (const r of runs) {
    const ds = (r.access || []).map(([id, t]) => { const l = L.get(id); return l ? (l.dur || l.time || 0) + (t || 0) : null; }).filter(v => v != null);
    s += (r.time?.sport || 0) + (ds.length ? Math.min(...ds) : NO_LIFT_S) + QUEUE_S;
    if (km[r.colour] != null) km[r.colour] += (r.lenAll ?? r.len) / 1000;
  }
  const tot = km.green + km.blue + km.red + km.black;
  return { hours: s / 3600, runs: runs.length, easyKm: km.green + km.blue, hardShare: tot ? (km.red + km.black) / tot * 100 : null };
}

// The piste network of a domain from runs.json: named runs (every piece once) and links (unnamed links plus the OSM
// pistes the official map does not list), in km
function network(id, readJson) {
  const j = readJson(`${id}/pistes/data/runs.json`); if (!j) return null;
  const sum = a => a.reduce((t, x) => t + (x.lenAll ?? x.len), 0) / 1000;
  const named = sum(j.runs.filter(r => !r.liaison)), links = sum(j.runs.filter(r => r.liaison)) + (j.offMap || []).reduce((t, x) => t + x.len, 0) / 1000;
  return { named, links, net: named + links };
}

// How hard each ski area is, from the measured slope of its runs, not from the colours of the piste map. Each run's
// steepness is 0.65 × its steepest 100 m + 0.35 × the 90th percentile of its slope (the blend behind the runs pages'
// difficulty index, runs.json score), in degrees; the classes follow that index's typical green / blue / red / black runs
// (calibrated on Les Sybelles): easy < 14°, intermediate 14–20°, difficult 20–26°, very difficult ≥ 26°. Every piece of the
// network counts with its length (links and catwalks too: they are part of what a skier must ride).
export const DIFF_LIMITS = [14, 20, 26];
const steep = r => 0.65 * r.slope.s100 + 0.35 * r.slope.p90;
const diffClass = x => x < DIFF_LIMITS[0] ? 0 : x < DIFF_LIMITS[1] ? 1 : x < DIFF_LIMITS[2] ? 2 : 3;
const wMedian = a => { if (!a?.length) return null; const b = a.slice().sort((p, q) => p[0] - q[0]); const T = b.reduce((t, x) => t + x[1], 0); let c = 0; for (const [v, w] of b) { c += w; if (c >= T / 2) return v; } return b.at(-1)[0]; };
export function difficulty(readJson) {
  const areas = [], byCol = {};
  for (const d of ALL_DOMAINS) {
    const j = readJson(`${d.id}/pistes/data/runs.json`); if (!j?.runs?.length) continue;
    const km = [0, 0, 0, 0], cc = d.country || 'FR', own = {}; let tot = 0;
    for (const r of j.runs) {
      if (!r.slope) continue; const L = (r.lenAll ?? r.len) / 1000, x = steep(r);
      km[diffClass(x)] += L; tot += L;
      if (!r.liaison && ['green', 'blue', 'red', 'black'].includes(r.colour)) { ((byCol[cc] ||= {})[r.colour] ||= []).push([x, L]); (own[r.colour] ||= []).push([x, L]); }
    }
    if (tot < 5) continue;
    const sh = km.map(v => v / tot * 100);
    areas.push({ id: d.id, name: d.name, cc, km: tot, sh, hard: sh[2] + sh[3], col: Object.fromEntries(Object.entries(own).map(([k, a]) => [k, wMedian(a)])) });
  }
  areas.forEach(a => { a.hkm = a.km * a.hard / 100; a.ekm = a.km * (a.sh[0] + a.sh[1]) / 100; });
  [...areas].sort((a, b) => b.hkm - a.hkm).forEach((a, i) => { a.rankKm = i + 1; });
  [...areas].sort((a, b) => b.ekm - a.ekm).forEach((a, i) => { a.rankEkm = i + 1; });
  areas.sort((a, b) => b.hard - a.hard); areas.forEach((a, i) => { a.rank = i + 1; });
  const cols = Object.fromEntries(Object.entries(byCol).map(([cc, o]) => [cc, Object.fromEntries(Object.entries(o).map(([k, a]) => [k, { deg: wMedian(a), km: a.reduce((t, x) => t + x[1], 0) }]))]));
  const T = areas.reduce((t, a) => t + a.km, 0), all = [0, 1, 2, 3].map(k => areas.reduce((t, a) => t + a.sh[k] * a.km / 100, 0) / T * 100);
  return { areas, cols, all };
}

// Least-squares fit of the pass price on log2(km of runs), passes that cover exactly the measured area only: the
// slope is the price of one doubling in size; the residual is each area's price above (+) or below (−) the trend
function sizeFit(rows) {
  const fit = rows.filter(x => x.covers !== 'wider'); if (fit.length < 5) return null;
  const xs = fit.map(x => Math.log2(x.km)), mx = xs.reduce((a, b) => a + b) / xs.length, my = fit.reduce((a, x) => a + x.price, 0) / fit.length;
  const b = fit.reduce((a, x, i) => a + (xs[i] - mx) * (x.price - my), 0) / xs.reduce((a, v) => a + (v - mx) ** 2, 0), a0 = my - b * mx;
  return { b, a0, res: fit.map((x, i) => ({ x, r: x.price - (a0 + b * xs[i]) })).sort((p, q) => p.r - q.r) };
}

export function buildAnalyses({ passFacts, readJson, esc, fmtN, stats, V, BASE, pages, pagePath }) {
  if (!fs.existsSync(SRC)) return;
  const posts = fs.readdirSync(SRC).filter(d => /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(d)).sort().reverse().map(dir => {
    const langs = {};
    for (const l of LANGS) {
      const f = path.join(SRC, dir, `${l}.md`); if (!fs.existsSync(f)) continue;
      const src = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'); const m = src.match(/^---\n([\s\S]*?)\n---\n/);
      if (!m) throw new Error(`${f}: no header block`);
      const meta = Object.fromEntries(m[1].split('\n').map(s => s.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map(x => [x[1], x[2].trim()]));
      if (!meta.title || !meta.description) throw new Error(`${f}: title and description are required`);
      langs[l] = { ...meta, body: src.slice(m[0].length) };
    }
    const pf = path.join(SRC, dir, 'photo.json'), photo = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, 'utf8')) : null;
    if (photo && (!fs.existsSync(photo.file) || !photo.author || !photo.license || !photo.source || !photo.alt?.fr)) throw new Error(`${pf}: file, author, license, source and alt.fr are required`);
    return { dir, slug: dir.slice(11), date: langs.fr?.date || dir.slice(0, 10), time: langs.fr?.time || '', langs, photo };
  }).sort((p, q) => (q.date + q.time).localeCompare(p.date + p.time)); // newest first; time: (hh:mm) orders posts of one day

  // the data every post may quote
  const all = passFacts(); const rows = all.filter(x => x.perKm != null).sort((a, b) => a.perKm - b.perKm);
  const fit = sizeFit(rows); const ride = new Map(rows.map(x => [x.id, rideAll(x, readJson)]));
  const AUD = readJson('assets/data/piste-audits.json'); const F13 = AUD?.rule?.factor ?? 1.3;
  const audits = (AUD?.areas || []).map(a => ({ ...a, net: network(a.id, readJson), d: rows.find(r => r.id === a.id)?.d || { name: a.id }, sch: a.schrahe?.at(-1) || null })).filter(a => a.net);
  const nets = rows.map(x => ({ x, n: network(x.id, readJson) })).filter(o => o.n);
  const DF = difficulty(readJson);
  const RC = records(readJson), RF = new Map();
  const ST = starts(RC, readJson), SF = new Map();
  const WL = wildlife(readJson), WF = new Map();
  const HL = holidays(readJson), HF = new Map();
  const CB = carbon(readJson), CF = new Map();
  // the world comparison on /forfaits/ (one OSM method): the size of each country sample (how many areas, median km),
  // to warn that averages should not be compared across countries
  const WS = readJson('assets/data/pass-world-size.json'), WP = readJson('assets/data/pass-prices-world.json');
  const kms = c => (c === 'FR' ? Object.values(WS?.fr || {}) : (WP?.passes || []).filter(r => r.country === c).map(r => WS?.areas?.[r.id])).map(o => o?.km).filter(v => v != null).sort((p, q) => p - q);
  const med = a => a.length ? a[a.length >> 1] : null;
  const world = { 'fr-n': kms('FR').length, 'fr-median': med(kms('FR')), 'ch-n': kms('CH').length, 'ch-median': med(kms('CH')), 'at-n': kms('AT').length, 'at-median': med(kms('AT')),
    'min-km': Math.min(...rows.map(x => x.km)), 'min-name': rows.reduce((m, x) => x.km < m.km ? x : m).d.name };
  const byId = id => { const x = rows.find(r => r.id === id); if (!x) throw new Error(`analyses: no compared area ${id}`); return x; };

  const values = (lang, key) => {
    const n = (v, k = 0) => fmtN(v, lang, k); const e = v => `${n(v, 0)} €`;
    const [k, id] = key.split(':');
    if (k.startsWith('w-')) { // the wildlife post
      if (!WF.has(lang)) WF.set(lang, wildlifeFacts(WL, n)); const v = WF.get(lang)[k];
      if (v == null || /NaN|undefined/.test(v)) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (k.startsWith('h-')) { // the school holidays post
      if (!HF.has(lang)) HF.set(lang, holidayFacts(HL, n, lang)); const v = HF.get(lang)[k];
      if (v == null || /NaN|undefined/.test(v)) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (k.startsWith('c-')) { // the CO2 post
      if (!CF.has(lang)) CF.set(lang, carbonFacts(CB, n)); const v = CF.get(lang)[k];
      if (v == null || /NaN|undefined/.test(v)) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (k.startsWith('s-')) { // the highest and lowest starts
      if (!SF.has(lang)) SF.set(lang, startFacts(ST, n)); const v = SF.get(lang)[k];
      if (v == null || /NaN|undefined/.test(v)) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (k.startsWith('r-')) { // the records post
      if (!RF.has(lang)) RF.set(lang, recordFacts(RC, n)); const v = RF.get(lang)[k];
      if (v == null || /NaN|undefined/.test(v)) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (k.startsWith('d-')) { // the difficulty post: d-<what>[:<area id> or :<country>-<colour>]
      const pc = v => `${n(v)} %`, deg = v => `${n(v, 1)}°`;
      if (id && k === 'd-col') { const [cc, col] = id.split('-'); const v = DF.cols[cc]?.[col]?.deg; if (v == null) throw new Error(`analyses: no value ${key}`); return deg(v); }
      if (id) { const a = DF.areas.find(o => o.id === id); if (!a) throw new Error(`analyses: no difficulty for ${id}`);
        const v = { 'd-name': a.name, 'd-hard': a.hard, 'd-easy': a.sh[0], 'd-easymid': a.sh[0] + a.sh[1], 'd-vhard': a.sh[3], 'd-rank': a.rank, 'd-km': a.km, 'd-hkm': a.hkm, 'd-ekm': a.ekm, 'd-rank-km': a.rankKm, 'd-rank-ekm': a.rankEkm, 'd-blue': a.col.blue, 'd-red': a.col.red }[k];
        if (v == null) throw new Error(`analyses: no value ${key}`); return typeof v === 'string' ? v : ['d-rank', 'd-km', 'd-hkm', 'd-ekm', 'd-rank-km', 'd-rank-ekm'].includes(k) ? n(v) : ['d-blue', 'd-red'].includes(k) ? deg(v) : pc(v); }
      const A = DF.areas, v = { 'd-n': n(A.length), 'd-hardest': A[0].name, 'd-hardest-pct': pc(A[0].hard), 'd-second': A[1].name, 'd-second-pct': pc(A[1].hard),
        'd-easiest': A.at(-1).name, 'd-easiest-pct': pc(A.at(-1).hard), 'd-all-easy': pc(DF.all[0]), 'd-all-mid': pc(DF.all[1]), 'd-all-hard': pc(DF.all[2] + DF.all[3]), 'd-all-vhard': pc(DF.all[3]),
        'd-lim0': `${n(DIFF_LIMITS[0])}°`, 'd-lim1': `${n(DIFF_LIMITS[1])}°`, 'd-lim2': `${n(DIFF_LIMITS[2])}°`,
        ...(K => ({ 'd-km1': K[0].name, 'd-km1-km': n(K[0].hkm), 'd-km1-pct': pc(K[0].hard), 'd-km2': K[1].name, 'd-km2-km': n(K[1].hkm), 'd-km3': K[2].name, 'd-km3-km': n(K[2].hkm) }))([...A].sort((p, q) => q.hkm - p.hkm)),
        ...(K => ({ 'd-ekm1': K[0].name, 'd-ekm1-km': n(K[0].ekm), 'd-ekm1-pct': pc(100 - K[0].hard) }))([...A].sort((p, q) => q.ekm - p.ekm)),
        'd-hardest-km': n(A[0].hkm), 'd-hardest-tot': n(A[0].km),
        'd-over50': n(A.filter(a => a.hard >= 50).length), 'd-under30': n(A.filter(a => a.hard < 30).length) }[k];
      if (v == null) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (id && ['adv', 'schrahe', 'schrahe-year', 'net', 'named', 'links', 'x13', 'adv-ratio', 'sch-share', 'links-share', 'gap13'].includes(k)) {
      const a = audits.find(o => o.id === id); const nt = a?.net || network(id, readJson); if (!nt) throw new Error(`analyses: no network ${id}`);
      const v = { adv: a?.advertised && n(a.advertised.km), schrahe: a?.sch && n(a.sch.km), 'schrahe-year': a?.sch && String(a.sch.year), net: n(nt.net), named: n(nt.named), links: n(nt.links),
        x13: n(nt.net * F13), 'adv-ratio': a?.advertised && n(a.advertised.km / nt.net, 2), 'sch-share': a?.sch && n(nt.net / a.sch.km * 100), 'links-share': n(nt.links / nt.net * 100),
        gap13: a?.advertised && n(Math.abs(a.advertised.km - nt.net * F13) / a.advertised.km * 100) }[k];
      if (v == null) throw new Error(`analyses: no value ${key}`); return v;
    }
    if (id) {
      const x = byId(id), h = ride.get(id);
      const f = { name: x.d.name, km: n(x.km), price: e(x.price), perkm: n(x.perKm, 2), vert: n(x.vert), runs: n(h.runs), hours: n(h.hours), weeks: n(h.hours / WEEK_H, 1),
        hard: n(h.hardShare), easykm: n(h.easyKm), trend: (r => r == null ? null : `${r < 0 ? '−' : '+'}${e(Math.abs(r))}`)(fit.res.find(o => o.x.id === id)?.r) }[k];
      if (f == null || /NaN/.test(f)) throw new Error(`analyses: no value ${key}`); return f;
    }
    const lo = fit.res[0], hi = fit.res[fit.res.length - 1];
    const g = { areas: n(rows.length), best: rows[0].d.name, 'best-perkm': n(rows[0].perKm, 2), worst: rows.at(-1).d.name, 'worst-perkm': n(rows.at(-1).perKm, 2),
      slope: n(fit.b), under: lo.x.d.name, 'under-eur': e(-lo.r), over: hi.x.d.name, 'over-eur': e(hi.r), 'week-h': n(WEEK_H),
      within5: n(fit.res.filter(o => Math.abs(o.r) <= 5).length), fitted: n(fit.res.length), 'over-week': n([...ride.values()].filter(h => h && h.hours > WEEK_H).length), 'queue-min': n(QUEUE_S / 60) }[k];
    if (g == null && k === 'net-median') { const v = nets.map(o => o.n.links / o.n.net).sort((p, q) => p - q); return n(v[Math.floor(v.length / 2)] * 100); }
    if (g == null && k === 'nets') return n(nets.length);
    if (g == null && k in world) { const w = world[k]; if (w == null || w === '' || Number.isNaN(w)) throw new Error(`analyses: no value ${key}`); return typeof w === 'number' ? n(w) : w; }
    if (g == null) throw new Error(`analyses: no value ${key}`); return g;
  };

  const FIGS = {
    // each area's price above / below the size trend, all labelled (Les Sybelles among them, same style)
    'size-trend': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const r = fit.res, W = 760, lw = 190, rw = 70, row = 19, top = 8, H = top + r.length * row + 34;
      const lim = Math.ceil(Math.max(...r.map(o => Math.abs(o.r))) / 5) * 5, X = v => lw + (v + lim) / (2 * lim) * (W - lw - rw);
      const ticks = []; for (let v = -lim; v <= lim; v += lim / 2) ticks.push(v);
      return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Prix du forfait au-dessus ou au-dessous de la tendance selon la taille', 'Pass price above or below the size trend'))}">
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${H - 26}" class="${v ? 'g' : 'z'}"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${v > 0 ? '+' : v < 0 ? '−' : ''}${fmtN(Math.abs(v), lang)} €</text>`).join('')}
${r.map((o, i) => { const y = top + i * row; const a = X(Math.min(0, o.r)), b = X(Math.max(0, o.r));
        return `<text x="${lw - 8}" y="${y + 13}" class="l" text-anchor="end">${esc(o.x.d.name)}</text><rect x="${a.toFixed(1)}" y="${y + 3}" width="${Math.max(1, b - a).toFixed(1)}" height="${row - 6}" rx="3" class="${o.r < 0 ? 'lo' : 'hi'}"><title>${esc(`${o.x.d.name}: ${fmtN(o.x.price, lang)} € · ${fmtN(o.x.km, lang)} km`)}</title></rect><text x="${(o.r < 0 ? a - 5 : b + 5).toFixed(1)}" y="${y + 13}" class="v"${o.r < 0 ? ' text-anchor="end"' : ''}>${o.r > 0 ? '+' : '−'}${fmtN(Math.abs(o.r), lang)} €</text>`; }).join('\n')}
</svg>`;
    },
    // hours to ride every run once, against one and two ski weeks
    'ride-all': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const r = rows.map(x => ({ x, h: ride.get(x.id) })).filter(o => o.h).sort((a, b) => b.h.hours - a.h.hours);
      const W = 760, lw = 190, rw = 50, row = 19, top = 26, H = top + r.length * row + 30;
      const max = Math.ceil(Math.max(...r.map(o => o.h.hours), 2 * WEEK_H) / 10) * 10, X = v => lw + v / max * (W - lw - rw);
      const ticks = []; for (let v = 0; v <= max; v += 10) ticks.push(v);
      const wk = [[WEEK_H, L('1 semaine', '1 week')], [2 * WEEK_H, L('2 semaines', '2 weeks')]];
      return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Heures pour parcourir chaque piste une fois', 'Hours to ride every run once'))}">
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} h</text>`).join('')}
${wk.map(([v, t]) => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 6}" y2="${H - 26}" class="w"/><text x="${X(v)}" y="${top - 10}" class="wt" text-anchor="middle">${esc(t)}</text>`).join('')}
${r.map((o, i) => { const y = top + i * row;
        return `<text x="${lw - 8}" y="${y + 13}" class="l" text-anchor="end">${esc(o.x.d.name)}</text><rect x="${lw}" y="${y + 3}" width="${(X(o.h.hours) - lw).toFixed(1)}" height="${row - 6}" rx="3" class="h"><title>${esc(`${o.x.d.name}: ${fmtN(o.h.runs, lang)} ${L('pistes', 'runs')} · ${fmtN(o.x.km, lang)} km`)}</title></rect><text x="${(X(o.h.hours) + 5).toFixed(1)}" y="${y + 13}" class="v">${fmtN(o.h.hours, lang)} h</text>`; }).join('\n')}
</svg>`;
    },
  };

  // advertised km, Schrahe's measurement and ours (and ours with the +30 % rule), per area of piste-audits.json
  FIGS['km-claims'] = lang => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const W = 760, lw = 150, rw = 60, bh = 11, gap = 3, top = 48;
    const S = [['ours', L('Notre mesure (axe des pistes)', 'Our measurement (centre line)'), a => a.net.net], ['x13', L('Notre mesure + 30 %', 'Our measurement + 30 %'), a => a.net.net * F13],
      ['sch', L('Christoph Schrahe (dernier chiffre publié)', 'Christoph Schrahe (latest published figure)'), a => a.sch?.km, a => a.sch?.year], ['adv', L('Annoncé par la station', 'Advertised by the resort'), a => a.advertised?.km, a => a.advertised?.year]];
    const blk = S.length * (bh + gap) + 14, H = top + audits.length * blk + 26;
    const max = Math.ceil(Math.max(...audits.flatMap(a => S.map(s => s[2](a) || 0))) / 100) * 100, X = v => lw + v / max * (W - lw - rw);
    const ticks = []; for (let v = 0; v <= max; v += 100) ticks.push(v);
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Kilomètres de pistes : annoncés, mesurés par Christoph Schrahe et par nous', 'Kilometres of runs: advertised, measured by Christoph Schrahe and by us'))}">
${S.map((s, i) => `<rect x="${lw + (i % 2) * 290}" y="${4 + Math.floor(i / 2) * 17}" width="10" height="10" rx="2" class="k-${s[0]}"/><text x="${lw + (i % 2) * 290 + 14}" y="${13 + Math.floor(i / 2) * 17}" class="t">${esc(s[1])}</text>`).join('')}
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} km</text>`).join('')}
${audits.map((a, i) => { const y0 = top + i * blk; return `<text x="${lw - 8}" y="${y0 + 2 * (bh + gap)}" class="l" text-anchor="end">${esc(a.d.name)}</text>` + S.map((s, k) => { const v = s[2](a); const y = y0 + k * (bh + gap);
      return v ? `<rect x="${lw}" y="${y}" width="${(X(v) - lw).toFixed(1)}" height="${bh}" rx="2" class="k-${s[0]}"/><text x="${(X(v) + 5).toFixed(1)}" y="${y + 10}" class="v">${fmtN(v, lang)}${s[3]?.(a) ? ` (${s[3](a)})` : ''}</text>` : `<text x="${lw + 4}" y="${y + 10}" class="v">—</text>`; }).join(''); }).join('\n')}
</svg>`;
  };
  // every compared area: named runs and links, stacked
  FIGS['km-network'] = lang => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const r = [...nets].sort((p, q) => q.n.net - p.n.net);
    const W = 760, lw = 190, rw = 50, row = 19, top = 26, H = top + r.length * row + 30;
    const max = Math.ceil(Math.max(...r.map(o => o.n.net)) / 50) * 50, X = v => lw + v / max * (W - lw - rw);
    const ticks = []; for (let v = 0; v <= max; v += 50) ticks.push(v);
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Kilomètres de pistes et de liaisons par domaine', 'Kilometres of runs and links per ski area'))}">
<rect x="${lw}" y="6" width="10" height="10" rx="2" class="k-ours"/><text x="${lw + 14}" y="15" class="t">${esc(L('Pistes nommées', 'Named runs'))}</text><rect x="${lw + 150}" y="6" width="10" height="10" rx="2" class="k-link"/><text x="${lw + 164}" y="15" class="t">${esc(L('Liaisons et pistes hors plan officiel', 'Links and pistes off the official map'))}</text>
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)}</text>`).join('')}
${r.map((o, i) => { const y = top + i * row; return `<text x="${lw - 8}" y="${y + 13}" class="l" text-anchor="end">${esc(o.x.d.name)}</text><rect x="${lw}" y="${y + 3}" width="${(X(o.n.named) - lw).toFixed(1)}" height="${row - 6}" rx="2" class="k-ours"/><rect x="${X(o.n.named).toFixed(1)}" y="${y + 3}" width="${(X(o.n.net) - X(o.n.named)).toFixed(1)}" height="${row - 6}" rx="2" class="k-link"/><text x="${(X(o.n.net) + 5).toFixed(1)}" y="${y + 13}" class="v">${fmtN(o.n.net, lang)}</text>`; }).join('\n')}
</svg>`;
  };

  // every area of the site: share of its network in each measured class, hardest first (country after the name)
  Object.assign(FIGS, recordFigs(RC, { esc, fmtN, Lin }));
  if (ST) Object.assign(FIGS, startFigs(ST, { esc, fmtN, Lin }));
  Object.assign(FIGS, wildlifeFigs(WL, { esc, fmtN, Lin }));
  Object.assign(FIGS, holidayFigs(HL, { esc, fmtN, Lin }));
  Object.assign(FIGS, carbonFigs(CB, { esc, fmtN, Lin }));
  FIGS['difficulty'] = lang => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const r = DF.areas, W = 760, lw = 250, rw = 44, row = 15, top = 52, H = top + r.length * row + 30;
    const X = v => lw + v / 100 * (W - lw - rw), lim = DIFF_LIMITS.map(v => fmtN(v, lang));
    const K = [L('Facile (< {0}°)', 'Easy (< {0}°)', lim[0]), L('Moyen ({0}–{1}°)', 'Intermediate ({0}–{1}°)', lim[0], lim[1]), L('Difficile ({0}–{1}°)', 'Difficult ({0}–{1}°)', lim[1], lim[2]), L('Très difficile (≥ {0}°)', 'Very difficult (≥ {0}°)', lim[2])];
    const cut = s => s.length > 34 ? s.slice(0, 33).trimEnd() + '…' : s;
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Part des pistes de chaque domaine selon leur pente mesurée', 'Share of each ski area’s runs by measured steepness'))}">
${[3, 2, 1, 0].map((k, i) => `<rect x="${lw + (i % 2) * 210}" y="${6 + Math.floor(i / 2) * 18}" width="10" height="10" rx="2" class="d${k}"/><text x="${lw + (i % 2) * 210 + 14}" y="${15 + Math.floor(i / 2) * 18}" class="t">${esc(K[k])}</text>`).join('')}
${[0, 25, 50, 75, 100].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 4}" y2="${H - 26}" class="${v === 50 ? 'z' : 'g'}"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} %</text>`).join('')}
${r.map((a, i) => { const y = top + i * row; let x = lw;
      return `<text x="${lw - 8}" y="${y + 11}" class="l s" text-anchor="end">${esc(cut(a.name))} <tspan class="cc">${a.cc}</tspan><title>${esc(a.name)}</title></text>` +
        [3, 2, 1, 0].map(k => { const w = a.sh[k] / 100 * (W - lw - rw); const out = `<rect x="${x.toFixed(1)}" y="${y + 2}" width="${Math.max(0, w).toFixed(1)}" height="${row - 4}" class="d${k}"><title>${esc(`${a.name}: ${K[k]} ${fmtN(a.sh[k], lang)} %`)}</title></rect>`; x += w; return out; }).join('') +
        `<text x="${(W - rw + 5).toFixed(1)}" y="${y + 11}" class="v">${fmtN(a.hard, lang)} %</text>`; }).join('\n')}
</svg>`;
  };
  // the same classes in kilometres: what a skier actually has to ride, largest network of difficult runs first
  FIGS['difficulty-km'] = lang => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const r = [...DF.areas].sort((p, q) => q.hkm - p.hkm), W = 760, lw = 250, rw = 50, row = 15, top = 52, H = top + r.length * row + 30;
    const max = Math.ceil(Math.max(...r.map(a => a.km)) / 100) * 100, X = v => lw + v / max * (W - lw - rw), lim = DIFF_LIMITS.map(v => fmtN(v, lang));
    const K = [L('Facile (< {0}°)', 'Easy (< {0}°)', lim[0]), L('Moyen ({0}–{1}°)', 'Intermediate ({0}–{1}°)', lim[0], lim[1]), L('Difficile ({0}–{1}°)', 'Difficult ({0}–{1}°)', lim[1], lim[2]), L('Très difficile (≥ {0}°)', 'Very difficult (≥ {0}°)', lim[2])];
    const cut = s => s.length > 34 ? s.slice(0, 33).trimEnd() + '…' : s, ticks = []; for (let v = 0; v <= max; v += max > 400 ? 100 : 50) ticks.push(v);
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Kilomètres de pistes de chaque domaine selon leur pente mesurée', 'Kilometres of each ski area’s runs by measured steepness'))}">
${[3, 2, 1, 0].map((k, i) => `<rect x="${lw + (i % 2) * 210}" y="${6 + Math.floor(i / 2) * 18}" width="10" height="10" rx="2" class="d${k}"/><text x="${lw + (i % 2) * 210 + 14}" y="${15 + Math.floor(i / 2) * 18}" class="t">${esc(K[k])}</text>`).join('')}
${ticks.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top - 4}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} km</text>`).join('')}
${r.map((a, i) => { const y = top + i * row; let x = lw;
      return `<text x="${lw - 8}" y="${y + 11}" class="l s" text-anchor="end">${esc(cut(a.name))} <tspan class="cc">${a.cc}</tspan><title>${esc(a.name)}</title></text>` +
        [3, 2, 1, 0].map(k => { const w = a.sh[k] / 100 * a.km / max * (W - lw - rw); const out = `<rect x="${x.toFixed(1)}" y="${y + 2}" width="${Math.max(0, w).toFixed(1)}" height="${row - 4}" class="d${k}"><title>${esc(`${a.name}: ${K[k]} ${fmtN(a.sh[k] * a.km / 100, lang)} km`)}</title></rect>`; x += w; return out; }).join('') +
        `<text x="${(x + 5).toFixed(1)}" y="${y + 11}" class="v">${fmtN(a.hkm, lang)}</text>`; }).join('\n')}
</svg>`;
  };
  // the same colour is not the same slope everywhere: median steepness of the green / blue / red / black runs per country
  FIGS['colour-steepness'] = lang => {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const CN = { FR: L('France', 'France'), CH: L('Suisse', 'Switzerland'), AT: L('Autriche', 'Austria'), IT: L('Italie', 'Italy') };
    const COL = [['green', L('Vertes', 'Green runs')], ['blue', L('Bleues', 'Blue runs')], ['red', L('Rouges', 'Red runs')], ['black', L('Noires', 'Black runs')]];
    const syb = DF.areas.find(a => a.id === 'les-sybelles');
    const groups = COL.map(([c, t]) => ({ c, t, bars: [...Object.keys(CN).filter(cc => DF.cols[cc]?.[c]).map(cc => [CN[cc], DF.cols[cc][c].deg]), ...(syb?.col[c] != null ? [['Les Sybelles', syb.col[c]]] : [])] }));
    const W = 760, lw = 190, rw = 50, row = 17, gh = 26, top = 8; let H = top + groups.reduce((t, g) => t + gh + g.bars.length * row, 0) + 30;
    const max = 35, X = v => lw + v / max * (W - lw - rw); let y = top, out = '';
    for (const g of groups) {
      out += `<text x="${lw - 8}" y="${y + 17}" class="l" text-anchor="end">${esc(g.t)}</text>`; y += gh;
      for (const [name, v] of g.bars) { out += `<text x="${lw - 8}" y="${y + 12}" class="t" text-anchor="end">${esc(name)}</text><rect x="${lw}" y="${y + 2}" width="${(X(v) - lw).toFixed(1)}" height="${row - 5}" rx="2" class="c-${g.c}"/><text x="${(X(v) + 5).toFixed(1)}" y="${y + 12}" class="v">${fmtN(v, lang, 1)}°</text>`; y += row; }
    }
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Pente médiane des pistes de chaque couleur, par pays', 'Median steepness of the runs of each colour, by country'))}">
${[0, 5, 10, 15, 20, 25, 30, 35].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${H - 26}" class="g"/><text x="${X(v)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)}°</text>`).join('')}
${out}
</svg>`;
  };

  const md = (src, lang, R) => {
    const root = R + (lang === 'fr' ? '' : lang + '/');
    // a name with a page (records post: run page or the area's runs map) becomes a link
    const href = k => k.startsWith('r-') ? (RF.has(lang) || values(lang, k), RF.get(lang)[`${k}@href`]) : k.startsWith('s-') ? (SF.has(lang) || values(lang, k), SF.get(lang)[`${k}@href`]) : null;
    const sub = k => k === 'root' ? root : k.startsWith('n:') ? (v => (h => h ? `<a href="${root}${h}">${v}</a>` : v)(href(k.slice(2))))(esc(values(lang, k.slice(2)))) : (() => { throw new Error(`analyses: unknown {{${k}}}`); })();
    const inline = s => esc(s).replace(/\{\{([^}|]+)\}\}/g, (_, k) => sub(k.trim()))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
    return src.trim().split(/\n\s*\n/).map(b => {
      b = b.trim(); let m;
      if ((m = b.match(/^\{\{fig:([\w-]+)\s*(?:\|\s*([\s\S]+))?\}\}$/))) {
        if (!FIGS[m[1]]) throw new Error(`analyses: unknown figure ${m[1]}`);
        return `<figure>${zoomButton((fr, en, ...a) => Lin(lang, fr, en, ...a), esc)}${FIGS[m[1]](lang)}${m[2] ? `<figcaption>${inline(m[2].replace(/\s+/g, ' '))}</figcaption>` : ''}</figure>`;
      }
      if (b === '{{app:carbon}}') return carbonApp(CB, lang, { esc, fmtN, Lin });
      if ((m = b.match(/^(#{2,3}) (.+)$/))) return `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
      const lines = b.split('\n');
      if (lines.every(s => /^- /.test(s))) return `<ul>${lines.map(s => `<li>${inline(s.slice(2))}</li>`).join('')}</ul>`;
      if (lines.every(s => /^> ?/.test(s))) return `<blockquote><p>${inline(lines.map(s => s.replace(/^> ?/, '')).join(' '))}</p></blockquote>`;
      return `<p>${inline(lines.join(' '))}</p>`;
    }).join('\n');
  };

  const page = (lang, p, rel, { title, desc, body, type, ld, image }) => {
    const R = '../'.repeat(p.split('/').filter(Boolean).length); const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
    const langs = LANGS.filter(l => rel(l)).map(l => `<a href="${R}${rel(l)}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.filter(l => rel(l)).map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${rel(l)}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}${rel('fr') || p}">
  <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}"><meta property="og:site_name" content="Pistemeter">${image ? `\n  <meta property="og:image" content="${BASE}${image}"><meta name="twitter:card" content="summary_large_image">` : ''}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/analyses.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/chartzoom.css?v=${V}">
  <link rel="alternate" type="application/rss+xml" title="Pistemeter · ${esc(L('Analyses', 'Analyses'))}" href="${BASE}${lang === 'fr' ? '' : lang + '/'}analyses/feed.xml">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${lang === 'fr' ? '' : lang + '/'}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <a class="pick blog" href="${R}${lang === 'fr' ? '' : lang + '/'}analyses/">${esc(L('Analyses', 'Analyses'))}</a>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="post">
${body}
  </main>
  <script type="module" src="${R}assets/js/chartzoom.js?v=${V}"></script>\n  <script type="module" src="${R}assets/js/figures.js?v=${V}"></script>${body.includes('class="ccalc"') ? `\n  <script type="module" src="${R}assets/js/carbon.js?v=${V}"></script>` : ''}
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'index.html'), stats(html));
  };
  const dfmt = (s, lang) => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(s));
  const pre = l => l === 'fr' ? '' : l + '/';

  for (const lang of LANGS) {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const mine = posts.filter(x => x.langs[lang]);
    // one page per post
    for (const x of mine) {
      const t = x.langs[lang], p = `${pre(lang)}analyses/${x.slug}/`, R = '../'.repeat(p.split('/').filter(Boolean).length);
      const others = mine.filter(o => o !== x).slice(0, 5);
      const body = `    <p class="crumb"><a href="${R}${pre(lang)}analyses/">← ${esc(L('Toutes les analyses', 'All analyses'))}</a></p>
    <article>
    <h1>${esc(t.title)}</h1>
    <p class="meta"><time datetime="${x.date}">${esc(dfmt(x.date, lang))}</time> · ${esc(L('chiffres recalculés à chaque mise à jour des données', 'figures recomputed with every data update'))}</p>
    <p class="lede">${esc(t.description)}</p>
${x.photo ? `    <figure class="hero"><img src="${R}${x.photo.file}?v=${V}" width="${x.photo.w}" height="${x.photo.h}" alt="${esc(x.photo.alt[lang] || x.photo.alt.fr)}"><figcaption>${esc(L('Photo :', 'Photo:'))} <a href="${esc(x.photo.source)}" target="_blank" rel="noopener">${esc(x.photo.author)}</a>, ${esc(x.photo.license)}, ${esc(x.photo.site)}</figcaption></figure>\n` : ''}${md(t.body, lang, R)}
    <p class="meta">${esc(L('Texte et figures : © {0}, sous licence', 'Text and figures: © {0}, licensed under', CONTACT.name))} <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.${lang}" target="_blank" rel="license noopener">CC BY-NC 4.0</a>${esc(L(' : réutilisation libre hors usage commercial, en citant l’auteur et Pistemeter.', ': free to reuse for noncommercial purposes, crediting the author and Pistemeter.'))}</p>
    </article>
${others.length ? `    <h2>${esc(L('Autres analyses', 'More analyses'))}</h2><ul class="posts">${others.map(o => `<li><a href="${R}${pre(lang)}analyses/${o.slug}/">${esc(o.langs[lang].title)}</a></li>`).join('')}</ul>` : ''}`;
      page(lang, p, l => x.langs[l] ? `${pre(l)}analyses/${x.slug}/` : null, { title: `${t.title} — Pistemeter`, desc: t.description, body, type: 'article', image: x.photo?.file,
        ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: t.title, description: t.description, datePublished: x.date, dateModified: new Date().toISOString().slice(0, 10), inLanguage: lang, url: `${BASE}${p}`, publisher: { '@type': 'Organization', name: 'Pistemeter', url: BASE }, mainEntityOfPage: `${BASE}${p}`, ...(x.photo ? { image: `${BASE}${x.photo.file}` } : {}) } });
      pages.push({ p, lang, landing: `analyses/${x.slug}/` });
    }
    // the index
    const p = `${pre(lang)}analyses/`, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const title = L('Analyses — ce que disent les données des stations', 'Analyses — what the resort data say');
    const desc = L('Des articles appuyés sur les données ouvertes du site : prix des forfaits, pistes, neige, climat. Les chiffres et les figures sont recalculés à chaque mise à jour.', 'Articles built on the site\'s open data: pass prices, runs, snow, climate. Figures and numbers are recomputed with every update.');
    const body = `    <h1>${esc(L('Analyses', 'Analyses'))}</h1>
    <p class="lede">${esc(desc)}</p>
    <ul class="cards">${fs.existsSync('assets/data/pass-prices.json') ? `<li><a href="${R}${pre(lang)}forfaits/"><img class="thumb" src="${R}assets/img/analyses/forfaits.jpg?v=${V}" width="1400" height="930" alt="" loading="lazy"><b>${esc(L('Forfaits : combien coûte un kilomètre de piste ? Le rapport qualité-prix des domaines', 'Ski passes: what does one kilometre of run cost? Value for money of the ski areas'))}</b><span>${esc(L('Le classement complet et triable : prix du forfait, kilomètres de pistes et prix au kilomètre de chaque domaine, en France et dans le monde.', 'The full, sortable ranking: pass price, kilometres of runs and price per kilometre of every ski area, in France and around the world.'))}</span></a></li>` : ''}${mine.map(x => `<li><a href="${R}${pre(lang)}analyses/${x.slug}/">${x.photo ? `<img class="thumb" src="${R}${x.photo.file}?v=${V}" width="${x.photo.w}" height="${x.photo.h}" alt="" loading="lazy">` : ''}<time datetime="${x.date}">${esc(dfmt(x.date, lang))}</time><b>${esc(x.langs[lang].title)}</b><span>${esc(x.langs[lang].description)}</span></a></li>`).join('')}</ul>
    <p><a href="${R}${pre(lang)}">← Pistemeter</a></p>`;
    page(lang, p, l => `${pre(l)}analyses/`, { title, desc, body, type: 'website',
      ld: { '@context': 'https://schema.org', '@type': 'Blog', name: title, description: desc, inLanguage: lang, url: `${BASE}${p}`, blogPost: mine.map(x => ({ '@type': 'BlogPosting', headline: x.langs[lang].title, datePublished: x.date, url: `${BASE}${pre(lang)}analyses/${x.slug}/` })) } });
    pages.push({ p, lang, landing: 'analyses/' });
    // RSS feed of the language's posts (newest first), linked from every blog page: readers and aggregators pick up new posts
    const x8 = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rfc = x => new Date(`${x.date}T${x.time || '12:00'}:00Z`).toUTCString();
    fs.writeFileSync(path.join(p, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${x8(`Pistemeter · ${L('Analyses', 'Analyses')}`)}</title>
  <link>${BASE}${p}</link>
  <atom:link href="${BASE}${p}feed.xml" rel="self" type="application/rss+xml"/>
  <description>${x8(desc)}</description>
  <language>${lang}</language>
${mine.slice(0, 30).map(x => `  <item>
    <title>${x8(x.langs[lang].title)}</title>
    <link>${BASE}${pre(lang)}analyses/${x.slug}/</link>
    <guid isPermaLink="true">${BASE}${pre(lang)}analyses/${x.slug}/</guid>
    <pubDate>${rfc(x)}</pubDate>
    <description>${x8(x.langs[lang].description)}</description>${x.photo ? `
    <enclosure url="${BASE}${x.photo.file}" type="image/jpeg" length="${fs.statSync(x.photo.file).size}"/>` : ''}
  </item>`).join('\n')}
</channel>
</rss>
`);
  }
  return posts;
}
