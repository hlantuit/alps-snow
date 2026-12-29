// Contact and legal notice (/contact/, /en/contact/, …): who runs the site, how to reach them, privacy, data credits.
// One page per language; the footer line written into every page by stats() in build-pages links here.
// CONTACT.user / domain: the email address (null: the page points to Instagram). contact@ is forwarded by Cloudflare Email Routing (20 Dec 2026).
// CONTACT.address: postal address under the § 18 MStV line; removed at the owner's request (22 Dec 2026): keep null.
// CONTACT.donate: the owner's donation page (Liberapay or GitHub Sponsors). Null: no donation link anywhere. When set, the
// footer of every page and the contact page show one quiet link; the site stays non-commercial (donations only, 20 Dec 2026).
import fs from 'node:fs'; import path from 'node:path';
import { LANGS, OG_LOCALE, LANG_NAME, Lin } from '../assets/i18n/index.js';

export const CONTACT = { name: 'Hugues Lantuit', user: 'contact', domain: 'pistemeter.com', address: null, instagram: 'pistemeter', donate: null };
const IG = `https://www.instagram.com/${CONTACT.instagram}/`;

export function buildContact({ esc, V, BASE, pages, stats }) {
  const pre = l => l === 'fr' ? '' : l + '/';
  for (const lang of LANGS) {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
    const p = `${pre(lang)}contact/`, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const title = L('Contact et mentions légales', 'Contact and legal notice');
    const desc = L('Qui fait Pistemeter, comment nous écrire, données personnelles et sources des données.', 'Who makes Pistemeter, how to write to us, personal data and data sources.');
    // the address is put together in the browser, so simple scrapers reading the HTML do not find it
    const mail = `<a class="mail" data-u="${CONTACT.user}" data-d="${CONTACT.domain}" href="#">${CONTACT.user} [at] ${CONTACT.domain}</a>`;
    const src = [
      ['https://www.openstreetmap.org/copyright', L('© contributeurs OpenStreetMap', '© OpenStreetMap contributors'), L('pistes, remontées, bâtiments (ODbL)', 'runs, lifts, buildings (ODbL)')],
      ['https://geoservices.ign.fr/', 'IGN', L('relief LiDAR HD et RGE ALTI, fonds de carte (Licence ouverte Etalab)', 'LiDAR HD and RGE ALTI terrain, base maps (Etalab Open Licence)')],
      ['https://www.swisstopo.admin.ch/', 'swisstopo', L('relief swissALTI3D (données ouvertes)', 'swissALTI3D terrain (open data)')],
      ['https://mapterhorn.com/', 'Mapterhorn', L('relief hors de France et de Suisse', 'terrain outside France and Switzerland')],
      ['https://open-meteo.com/', 'Open-Meteo', L('prévisions et archives météo (CC BY 4.0)', 'weather forecasts and archives (CC BY 4.0)')],
      ['https://meteo.data.gouv.fr/', 'Météo-France', L('observations et bulletins (Licence ouverte Etalab)', 'observations and bulletins (Etalab Open Licence)')],
      ['https://opendata.swiss/', L('MétéoSuisse, SLF', 'MeteoSwiss, SLF'), L('stations et bulletin d’avalanches (données ouvertes)', 'stations and avalanche bulletin (open data)')],
      ['https://dataspace.copernicus.eu/', 'Copernicus', L('neige Sentinel-2, ERA5-Land, prévisions saisonnières C3S', 'Sentinel-2 snow, ERA5-Land, C3S seasonal forecasts')],
      ['https://esa-worldcover.org/', 'ESA WorldCover', L('couverture forestière 10 m des arbres en 3D de la carte (CC BY 4.0)', '10 m tree cover for the map’s 3D trees (CC BY 4.0)')],
      ['https://www.naturalearthdata.com/', 'Natural Earth', L('frontières et lacs (domaine public)', 'borders and lakes (public domain)')],
    ].map(([u, n, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a> — ${esc(t)}</li>`).join('');
    const body = `    <h1>${esc(title)}</h1>
    <h2>${esc(L('Qui fait ce site', 'Who makes this site'))}</h2>
    <p>${esc(L('Pistemeter est un projet personnel et non commercial de {0}. Il n’est lié à aucune station, à aucun exploitant de remontées mécaniques ni à aucun employeur, et ne contient pas de publicité.', 'Pistemeter is a personal, non-commercial project by {0}. It is not linked to any resort, lift operator or employer, and carries no advertising.', CONTACT.name))}</p>
    <p>${esc(L('Responsable du contenu (§ 18 al. 2 MStV) : {0}', 'Responsible for the content (§ 18 (2) MStV): {0}', CONTACT.name))}${CONTACT.address ? `<br>${esc(CONTACT.address)}` : ''}</p>
    <h2>${esc(L('Contact', 'Contact'))}</h2>
    <p>${CONTACT.user ? `${esc(L('Une erreur, une station à ajouter, une idée ? Écrivez à :', 'An error, a resort to add, an idea? Write to:'))} ${mail}`
      : `${esc(L('Une erreur, une station à ajouter, une idée ? Écrivez-nous sur Instagram :', 'An error, a resort to add, an idea? Message us on Instagram:'))} <a href="${IG}" target="_blank" rel="noopener">@${CONTACT.instagram}</a>`}</p>
    <p>${esc(L('Le radar neige de la semaine et nos analyses en vidéo : Instagram', 'The weekly snow radar and our analyses as videos: Instagram'))} <a href="${IG}" target="_blank" rel="noopener me">@${CONTACT.instagram}</a></p>
    ${CONTACT.donate ? `<h2>${esc(L('Soutenir Pistemeter', 'Support Pistemeter'))}</h2>
    <p>${esc(L('Le site est gratuit, sans publicité ni abonnement, et le restera. Les dons volontaires aident à couvrir ses frais.', 'The site is free, with no advertising or subscription, and will stay that way. Voluntary donations help cover its costs.'))} <a href="${CONTACT.donate}" target="_blank" rel="noopener">${esc(L('Faire un don', 'Make a donation'))}</a></p>
` : ''}    <p>${esc(L('La neige de votre station sur votre site, gratuitement :', 'Your resort’s snow on your website, free of charge:'))} <a href="${R}widget/">${esc(L('le widget', 'the widget'))}</a></p>
    <h2>${esc(L('Données personnelles', 'Personal data'))}</h2>
    <p>${esc(L('Le site est hébergé par GitHub Pages (GitHub Inc.), qui enregistre l’adresse IP des visiteurs pour la sécurité de son service. Les visites sont comptées par GoatCounter, sans cookie et sans données personnelles : seuls des totaux par page sont conservés.', 'The site is hosted on GitHub Pages (GitHub Inc.), which logs visitors’ IP addresses to keep its service secure. Visits are counted by GoatCounter, without cookies and without personal data: only totals per page are kept.'))}</p>
    <p>${esc(L('Cartes, relief et météo sont chargés directement par votre navigateur depuis les services cités plus bas, qui voient donc votre adresse IP. Le site n’utilise pas de cookie ; votre choix de langue, vos réglages et les dernières stations vues restent dans votre navigateur (stockage local).', 'Maps, terrain and weather are loaded by your browser directly from the services listed below, which therefore see your IP address. The site uses no cookies; your language choice, settings and recently viewed resorts stay in your browser (local storage).'))}</p>
    <h2>${esc(L('Sources des données', 'Data sources'))}</h2>
    <ul class="reads">${src}</ul>
    <p>${esc(L('Les prix des forfaits sont relevés sur le site de chaque station ; les autres chiffres sont calculés à partir de ces données. Ils sont donnés sans garantie et ne remplacent ni le plan officiel des pistes, ni le balisage, ni le bulletin d’avalanches.', 'Pass prices are read on each resort’s own website; the other figures are computed from these data. They come without warranty and replace neither the official piste map, nor the markers on the slopes, nor the avalanche bulletin.'))}</p>
    <h2>${esc(L('Licence', 'Licence'))}</h2>
    <p>${esc(L('© {0}. Le code du site est sous licence PolyForm Noncommercial 1.0.0, les textes et figures des analyses sous licence CC BY-NC 4.0 : libres pour un usage personnel, de recherche, d’enseignement ou autre usage non commercial, en citant l’auteur. Tout usage commercial demande son accord écrit. Les données et les photos gardent la licence de leur source.', '© {0}. The site’s code is under the PolyForm Noncommercial 1.0.0 licence, the texts and figures of the analyses under CC BY-NC 4.0: free for personal, research, teaching or other noncommercial use, crediting the author. Any commercial use needs his written permission. Data and photos keep the licence of their source.', CONTACT.name))} <a href="https://github.com/hlantuit/alps-snow/blob/main/LICENSE.md" target="_blank" rel="noopener">LICENSE.md</a></p>
    <h2>${esc(L('Liens externes', 'External links'))}</h2>
    <p>${esc(L('Les sites liés sont sous la responsabilité de leurs auteurs.', 'Linked sites are the responsibility of their authors.'))}</p>`;
    const langs = LANGS.map(l => `<a href="${R}${pre(l)}contact/" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} — Pistemeter</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pre(l)}contact/">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}contact/">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}"><meta property="og:site_name" content="Pistemeter">
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/analyses.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="post">
${body}
  </main>
  <script>document.querySelectorAll('a.mail').forEach(a => { const m = a.dataset.u + '@' + a.dataset.d; a.href = 'mailto:' + m; a.textContent = m; });</script>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(path.join(p, 'index.html'), stats(html));
    pages.push({ p, lang, landing: 'contact/' });
  }
}

// The one-line footer of every page: written by stats() from the page's <html lang> and canonical URL.
export function footLine(html, BASE) {
  const lang = html.match(/<html lang="([a-z]{2})"/)?.[1], can = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!lang || !can || !can.startsWith(BASE) || !LANGS.includes(lang)) return html;
  const R = '../'.repeat(can.slice(BASE.length).split('/').filter(Boolean).length);
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
  const line = `<p class="site-legal" style="margin:0;padding:18px 16px 26px;text-align:center;font:13px/1.5 system-ui,sans-serif;color:#7f8ba3;background:#11181f"><span translate="no">Pistemeter</span> · © ${CONTACT.name} · ${L('projet personnel', 'personal project')} · <a href="${R}${lang === 'fr' ? '' : lang + '/'}precision/#who" style="color:#9fc9ff">${L('Qui fait Pistemeter', 'Who makes Pistemeter')}</a> · <a href="${R}${lang === 'fr' ? '' : lang + '/'}contact/" style="color:#9fc9ff">${L('Contact et mentions légales', 'Contact and legal notice')}</a> · <a href="${IG}" target="_blank" rel="noopener me" style="color:#9fc9ff">Instagram @${CONTACT.instagram}</a>${CONTACT.donate ? ` · <a href="${CONTACT.donate}" target="_blank" rel="noopener" style="color:#9fc9ff">${L('Soutenir Pistemeter', 'Support Pistemeter')}</a>` : ''}</p>\n`;
  const i = html.lastIndexOf('</body>'); return i < 0 ? html : html.slice(0, i) + line + html.slice(i);
}
