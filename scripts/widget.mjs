// The snow widget (/widget/): one static page (assets/js/widget.js does the rest) and widget/resorts.json, the villages it
// can show: { id: [domain, dataDir, name, bottom m, top m, { lang: page path }] }. Other sites embed it as an iframe:
// /widget/?r=<village>&l=<lang>. Without ?r the page is a picker that writes that code. Free, no cookies, no ads.
import fs from 'node:fs';
import { LANGS } from '../assets/i18n/index.js';

export function buildWidget({ V, BASE, domains, pagePath }) {
  const resorts = {};
  for (const d of domains) for (const v of d.villages) resorts[v.id] = [d.id, v.dataDir || '', v.name, v.base, v.top, Object.fromEntries(LANGS.map(l => [l, pagePath(v.id, 'meteo', l)]))];
  fs.mkdirSync('widget', { recursive: true });
  fs.writeFileSync('widget/resorts.json', JSON.stringify(resorts));
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pistemeter · widget</title>
  <meta name="description" content="La neige de votre station sur votre site : un cadre gratuit, sans publicité ni cookie, mis à jour toutes les heures. · Your resort’s snow on your website: a free frame, without ads or cookies, updated every hour.">
  <link rel="canonical" href="${BASE}widget/">
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="../assets/img/favicon.svg?v=2" type="image/svg+xml">
  <style>
    @font-face { font-family: 'Sofia Sans'; src: url(../assets/fonts/sofia-sans-latin-wght-normal.woff2) format('woff2'); font-weight: 100 900; font-display: swap; }
    :root { color-scheme: dark; --ink: #f3f5f6; --ink-2: #c3cfdb; --ink-3: #8a97ab; }
    body { margin: 0; background: #11181f; color: var(--ink); font: 16px/1.45 'Sofia Sans', system-ui, sans-serif; }
    main { max-width: 760px; margin: 0 auto; padding: 32px 20px 60px; }
    h1 { font-size: 32px; line-height: 1.1; margin: 0 0 10px; } .lede { color: var(--ink-2); font-size: 18px; }
    .w-pick { display: flex; flex-wrap: wrap; gap: 16px; margin: 20px 0; } label { color: var(--ink-2); }
    select, textarea, button { font: inherit; color: var(--ink); background: #1b2530; border: 1px solid rgba(170,190,208,.3); border-radius: 4px; padding: 6px 10px; }
    textarea { width: 100%; box-sizing: border-box; font: 13px/1.4 ui-monospace, monospace; } button { cursor: pointer; font-weight: 700; }
    .w-lab { color: var(--ink-2); margin: 18px 0 6px; }
    /* the card itself (also in the picker's preview) */
    .w-embed body { background: #1b2530; } .w-embed main { padding: 12px 14px; max-width: none; }
    .w-name { display: inline-block; padding: 3px 20px 3px 10px; background: #f3f5f6; color: #11181f; font-weight: 800; font-size: 17px; text-decoration: none; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%); }
    .w-sub { margin: 8px 0 2px; color: var(--ink-3); font-size: 13px; }
    .w-figs { display: flex; gap: 12px; } .w-figs b { display: block; font-size: 22px; line-height: 1.15; } .w-figs span { display: block; color: var(--ink-2); font-size: 12px; white-space: nowrap; }
    .w-when, .w-foot, .w-none { margin: 8px 0 0; color: var(--ink-3); font-size: 12px; } .w-foot { margin-top: 2px; } .w-foot a { color: #9fc9ff; }
  </style>
</head>
<body>
  <main id="w"></main>
  <script type="module" src="../assets/js/widget.js?v=${V}"></script>
</body>
</html>
`;
  // no visit counter (every view on other sites would count: GoatCounter's free quota) and not in the sitemap (one
  // language-neutral page, no /en/widget/)
  fs.writeFileSync('widget/index.html', html);
}
