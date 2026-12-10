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
// An unknown key stops the build: a missing number must never print as a blank or a zero.
import fs from 'node:fs'; import path from 'node:path';
import { zoomButton } from './chart-zoom.mjs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';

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
    return { dir, slug: dir.slice(11), date: langs.fr?.date || dir.slice(0, 10), time: langs.fr?.time || '', langs };
  }).sort((p, q) => (q.date + q.time).localeCompare(p.date + p.time)); // newest first; time: (hh:mm) orders posts of one day

  // the data every post may quote
  const all = passFacts(); const rows = all.filter(x => x.perKm != null).sort((a, b) => a.perKm - b.perKm);
  const fit = sizeFit(rows); const ride = new Map(rows.map(x => [x.id, rideAll(x, readJson)]));
  const AUD = readJson('assets/data/piste-audits.json'); const F13 = AUD?.rule?.factor ?? 1.3;
  const audits = (AUD?.areas || []).map(a => ({ ...a, net: network(a.id, readJson), d: rows.find(r => r.id === a.id)?.d || { name: a.id }, sch: a.schrahe?.at(-1) || null })).filter(a => a.net);
  const nets = rows.map(x => ({ x, n: network(x.id, readJson) })).filter(o => o.n);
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

  const md = (src, lang, R) => {
    const sub = k => k === 'root' ? R + (lang === 'fr' ? '' : lang + '/') : k.startsWith('n:') ? esc(values(lang, k.slice(2))) : (() => { throw new Error(`analyses: unknown {{${k}}}`); })();
    const inline = s => esc(s).replace(/\{\{([^}|]+)\}\}/g, (_, k) => sub(k.trim()))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
    return src.trim().split(/\n\s*\n/).map(b => {
      b = b.trim(); let m;
      if ((m = b.match(/^\{\{fig:([\w-]+)\s*(?:\|\s*([\s\S]+))?\}\}$/))) {
        if (!FIGS[m[1]]) throw new Error(`analyses: unknown figure ${m[1]}`);
        return `<figure>${zoomButton((fr, en, ...a) => Lin(lang, fr, en, ...a), esc)}${FIGS[m[1]](lang)}${m[2] ? `<figcaption>${inline(m[2].replace(/\s+/g, ' '))}</figcaption>` : ''}</figure>`;
      }
      if ((m = b.match(/^(#{2,3}) (.+)$/))) return `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
      const lines = b.split('\n');
      if (lines.every(s => /^- /.test(s))) return `<ul>${lines.map(s => `<li>${inline(s.slice(2))}</li>`).join('')}</ul>`;
      if (lines.every(s => /^> ?/.test(s))) return `<blockquote><p>${inline(lines.map(s => s.replace(/^> ?/, '')).join(' '))}</p></blockquote>`;
      return `<p>${inline(lines.join(' '))}</p>`;
    }).join('\n');
  };

  const page = (lang, p, rel, { title, desc, body, type, ld }) => {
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
  <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}"><meta property="og:site_name" content="Alps Snow">
  <meta name="theme-color" content="#05080f">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/analyses.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/chartzoom.css?v=${V}">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
  <header class="top">
    <a class="brand" href="${R}${lang === 'fr' ? '' : lang + '/'}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="10" fill="#0f1726" stroke="rgba(148,180,255,.25)"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Alps Snow</b></a>
    <a class="pick blog" href="${R}${lang === 'fr' ? '' : lang + '/'}analyses/">${esc(L('Analyses', 'Analyses'))}</a>
    <nav class="langs" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="post">
${body}
  </main>
  <script type="module" src="${R}assets/js/chartzoom.js?v=${V}"></script>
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
${md(t.body, lang, R)}
    </article>
${others.length ? `    <h2>${esc(L('Autres analyses', 'More analyses'))}</h2><ul class="posts">${others.map(o => `<li><a href="${R}${pre(lang)}analyses/${o.slug}/">${esc(o.langs[lang].title)}</a></li>`).join('')}</ul>` : ''}`;
      page(lang, p, l => x.langs[l] ? `${pre(l)}analyses/${x.slug}/` : null, { title: `${t.title} — Alps Snow`, desc: t.description, body, type: 'article',
        ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: t.title, description: t.description, datePublished: x.date, dateModified: new Date().toISOString().slice(0, 10), inLanguage: lang, url: `${BASE}${p}`, publisher: { '@type': 'Organization', name: 'Alps Snow', url: BASE }, mainEntityOfPage: `${BASE}${p}` } });
      pages.push({ p, lang, landing: `analyses/${x.slug}/` });
    }
    // the index
    const p = `${pre(lang)}analyses/`, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const title = L('Analyses — ce que disent les données des stations', 'Analyses — what the resort data say');
    const desc = L('Des articles appuyés sur les données ouvertes du site : prix des forfaits, pistes, neige, climat. Les chiffres et les figures sont recalculés à chaque mise à jour.', 'Articles built on the site\'s open data: pass prices, runs, snow, climate. Figures and numbers are recomputed with every update.');
    const body = `    <h1>${esc(L('Analyses', 'Analyses'))}</h1>
    <p class="lede">${esc(desc)}</p>
    <ul class="cards">${mine.map(x => `<li><a href="${R}${pre(lang)}analyses/${x.slug}/"><time datetime="${x.date}">${esc(dfmt(x.date, lang))}</time><b>${esc(x.langs[lang].title)}</b><span>${esc(x.langs[lang].description)}</span></a></li>`).join('')}</ul>
    <p><a href="${R}${pre(lang)}">← Alps Snow</a></p>`;
    page(lang, p, l => `${pre(l)}analyses/`, { title, desc, body, type: 'website',
      ld: { '@context': 'https://schema.org', '@type': 'Blog', name: title, description: desc, inLanguage: lang, url: `${BASE}${p}`, blogPost: mine.map(x => ({ '@type': 'BlogPosting', headline: x.langs[lang].title, datePublished: x.date, url: `${BASE}${pre(lang)}analyses/${x.slug}/` })) } });
    pages.push({ p, lang, landing: 'analyses/' });
  }
  return posts;
}
