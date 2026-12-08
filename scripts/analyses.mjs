// The blog (/analyses/, /en/analyses/, …): articles written in Markdown, one folder per post with one file per language,
//   content/analyses/<yyyy-mm-dd>-<slug>/<lang>.md
// each starting with a header block (title:, description:, optional date:) between --- lines. The slug is shared by
// the five languages, so /analyses/<slug>/ and /<lang>/analyses/<slug>/ are the same post. Built into static pages by
// build-pages (buildAnalyses): an index per language (newest first) and one page per post and language.
// Markdown kept small on purpose: ## / ### headings, paragraphs, "- " lists, "> " quotes, **bold**, *italic*,
// [text](url). Live values computed at build from the site data:
//   {{root}}                     the language's site root (e.g. ../../en/), for links: [the ranking]({{root}}forfaits/)
//   {{n:<key>}}                  a number or name, e.g. {{n:slope}}, {{n:hours:les-3-vallees}} (see values())
//   {{fig:<name> | caption}}     alone on its line: a figure computed from the data (see FIGS), with its caption
// An unknown key stops the build: a missing number must never print as a blank or a zero.
import fs from 'node:fs'; import path from 'node:path';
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
    return { dir, slug: dir.slice(11), date: langs.fr?.date || dir.slice(0, 10), langs };
  });

  // the data every post may quote
  const all = passFacts(); const rows = all.filter(x => x.perKm != null).sort((a, b) => a.perKm - b.perKm);
  const fit = sizeFit(rows); const ride = new Map(rows.map(x => [x.id, rideAll(x, readJson)]));
  const byId = id => { const x = rows.find(r => r.id === id); if (!x) throw new Error(`analyses: no compared area ${id}`); return x; };

  const values = (lang, key) => {
    const n = (v, k = 0) => fmtN(v, lang, k); const e = v => `${n(v, 0)} €`;
    const [k, id] = key.split(':');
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

  const md = (src, lang, R) => {
    const sub = k => k === 'root' ? R + (lang === 'fr' ? '' : lang + '/') : k.startsWith('n:') ? esc(values(lang, k.slice(2))) : (() => { throw new Error(`analyses: unknown {{${k}}}`); })();
    const inline = s => esc(s).replace(/\{\{([^}|]+)\}\}/g, (_, k) => sub(k.trim()))
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
    return src.trim().split(/\n\s*\n/).map(b => {
      b = b.trim(); let m;
      if ((m = b.match(/^\{\{fig:([\w-]+)\s*(?:\|\s*([\s\S]+))?\}\}$/))) {
        if (!FIGS[m[1]]) throw new Error(`analyses: unknown figure ${m[1]}`);
        return `<figure>${FIGS[m[1]](lang)}${m[2] ? `<figcaption>${inline(m[2].replace(/\s+/g, ' '))}</figcaption>` : ''}</figure>`;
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
