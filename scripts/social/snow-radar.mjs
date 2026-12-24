// Weekly "Snow radar" post (Instagram, account Pistemeter): fresh snow forecast for the next 7 days in every ski area of the
// site, at the top and at the bottom of the area. Writes social/snow-radar.jpg (cover, 1080 × 1920), social/snow-radar.json
// (caption EN then FR, numbers) and social/snow-radar.mp4 (a 10 s vertical reel, the chart building up). Posted by scripts/social/post-instagram.mjs from .github/workflows/social.yml.
//
// Since 24 Dec 2026 (owner: reels instead of carousels) the post is the vertical reel alone. RADAR_CAROUSEL=1 brings back the form used before:
// a carousel of four 10 s videos, 1080 × 1350 (social/snow-radar-1.mp4 … -4.mp4, listed in `slides`):
// the whole Alps, France, Switzerland + Germany, Austria + Italy, each with the same figures. Instagram takes no Reels in a
// carousel; the vertical reel is still made, as the fallback post-instagram.mjs uses when the carousel is refused.
//
// Forecast: Open-Meteo (best-match models), hourly temperature and precipitation, one request for all points; each point gets
// the area's height (top: highest village's top lift, base: lowest village's bottom) so Open-Meteo downscales the temperature.
// Snow: precipitation × snow fraction (1 at ≤ 0 °C, 0 at ≥ 2 °C, linear between), 1 mm of water = 1 cm of new snow.
// Les Sybelles: like any other area, shown only when it makes the list (owner, 21 Dec 2026); the video opens on the finished chart.
// Usage: node scripts/social/snow-radar.mjs [--fixture file.json]   (env PLAYWRIGHT_DIR: where the playwright package is; FFMPEG: ffmpeg binary)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
import { ALL_DOMAINS } from '../../assets/js/config.js';
import { FONTS, short } from './lib.mjs'; // the site's look (piste signs): flat slate, Sofia Sans, a direction sign for the place

const HOME = 'les-sybelles', TOPN = 10, DAYS = 7, TZ = 'Europe/Zurich';
const OUT = 'social', CAROUSEL = process.env.RADAR_CAROUSEL === '1';
const fixture = process.argv.includes('--fixture') ? process.argv[process.argv.indexOf('--fixture') + 1] : null;

// points: top and base of every domain
const doms = ALL_DOMAINS.map(d => {
  const vs = d.villages.filter(v => v.lat != null && v.top != null);
  const top = vs.reduce((a, v) => (v.top > a.top ? v : a), vs[0]), base = vs.reduce((a, v) => (v.base < a.base ? v : a), vs[0]);
  return { id: d.id, name: short(d.name), country: d.country || 'FR', top: { lat: top.lat, lon: top.lon, z: top.top }, base: { lat: base.lat, lon: base.lon, z: base.base } };
});
const pts = doms.flatMap(d => [d.top, d.base]);

async function fetchForecast() {
  if (fixture) return JSON.parse(fs.readFileSync(fixture, 'utf8'));
  const all = []; // 100 points a time: one request for every area is too long an address (error 414)
  for (let k = 0; k < pts.length; k += 100) {
    const part = pts.slice(k, k + 100), q = new URLSearchParams({
      latitude: part.map(p => p.lat).join(','), longitude: part.map(p => p.lon).join(','), elevation: part.map(p => p.z).join(','),
      hourly: 'temperature_2m,precipitation', forecast_days: String(DAYS + 2), timezone: TZ,
    });
    let got;
    for (let i = 0; i < 4 && !got; i++) {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
      if (r.ok) got = [].concat(await r.json()); else { console.error(`Open-Meteo ${r.status}, retry`); await new Promise(s => setTimeout(s, 20000 * (i + 1))); }
    }
    if (!got) throw new Error('Open-Meteo forecast unavailable');
    all.push(...got);
  }
  return all;
}

const raw = await fetchForecast(); const arr = Array.isArray(raw) ? raw : [raw];
if (arr.length !== pts.length) throw new Error(`expected ${pts.length} locations, got ${arr.length}`);
if (process.env.SAVE_FIXTURE) fs.writeFileSync(process.env.SAVE_FIXTURE, JSON.stringify(arr));

// window: the next 7 full days, from tomorrow 00:00 local time
const times = arr[0].hourly.time; const day0 = times[0].slice(0, 10);
const days = [...new Set(times.map(t => t.slice(0, 10)))].filter(d => d > day0).slice(0, DAYS);
if (days.length < DAYS) throw new Error(`forecast covers only ${days.length} days`);
const frac = t => t <= 0 ? 1 : t >= 2 ? 0 : 1 - t / 2;
const snowOf = o => { // cm per day for the window
  const per = Object.fromEntries(days.map(d => [d, 0]));
  o.hourly.time.forEach((t, i) => { const d = t.slice(0, 10); if (d in per) { const p = o.hourly.precipitation[i], T = o.hourly.temperature_2m[i]; if (p != null && T != null) per[d] += p * frac(T); } });
  return days.map(d => per[d]);
};
const rows = doms.map((d, k) => {
  const top = snowOf(arr[2 * k]), base = snowOf(arr[2 * k + 1]);
  const sum = a => a.reduce((s, x) => s + x, 0);
  const best = top.indexOf(Math.max(...top));
  return { ...d, topCm: sum(top), baseCm: sum(base), bestDay: days[best], bestCm: top[best] };
}).sort((a, b) => b.topCm - a.topCm);
rows.forEach((r, i) => { r.rank = i + 1; });

// the whole Alps: the day with the most snow summed over all areas
const allDays = days.map((d, j) => rows.reduce((s, r, k) => s + snowOf(arr[2 * doms.findIndex(x => x.id === r.id)])[j], 0));
const peakDay = days[allDays.indexOf(Math.max(...allDays))];

const shown = rows.slice(0, TOPN); const home = rows.find(r => r.id === HOME);
// Les Sybelles is treated like every other area (owner, 21 Dec 2026: shown only if absolutely needed); NEAR = 0 keeps the old near-miss line off
const NEAR = 0, extra = // no boost any more: Les Sybelles only when it makes the list itself (owner, 21 Dec 2026: "only if absolutely needed")
  home && home.rank > TOPN && home.rank <= TOPN + NEAR ? home : null;
const max = rows[0].topCm, dry = max < 5;

// ── texts ──
const loc = lang => (lang === 'fr' ? 'fr-FR' : lang === 'de' ? 'de-CH' : 'en-GB');
const fmtD = (d, lang, o) => new Intl.DateTimeFormat(loc(lang), { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00:00Z'));
const span = lang => `${fmtD(days[0], lang, { day: 'numeric', month: 'short' })} – ${fmtD(days.at(-1), lang, { day: 'numeric', month: 'short' })}`;
const cm = x => `${Math.round(x)} cm`;
const n0 = (x, lang) => Math.round(x).toLocaleString(loc(lang));
const tag = s => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
const top5 = rows.slice(0, 5);
// the country pages. Oberstdorf-Kleinwalsertal spans the border and counts as Germany here; Malbun (Liechtenstein) goes with Switzerland
const land = r => r.id.startsWith('oberstdorf') ? 'DE' : r.country === 'LI' ? 'CH' : r.country;
const of = (c, n) => rows.filter(r => land(r) === c).map((r, i) => ({ ...r, rank: i + 1 })).filter((r, i) => i < n);
const nDE = Math.min(3, rows.filter(r => land(r) === 'DE').length);
const PAGES = [
  { title: 'Snow radar', fr: 'Radar neige', groups: [{ rows: [...shown, ...(extra ? [extra] : [])] }] },
  { title: 'France', fr: 'France', groups: [{ rows: of('FR', TOPN) }] },
  { title: 'Switzerland & Germany', fr: 'Suisse et Allemagne', groups: [{ name: 'Switzerland / Suisse', rows: of('CH', TOPN - nDE) }, { name: 'Germany / Allemagne', rows: of('DE', nDE) }] },
  { title: 'Austria & Italy', fr: 'Autriche et Italie', groups: [{ name: 'Austria / Autriche', rows: of('AT', 5) }, { name: 'Italy / Italie', rows: of('IT', 5) }] },
];
const caption = (() => {
  const en = dry
    ? [`☀️ ${rows[0].name}: a dry week in the Alps. Where to ski anyway?`, '', `❄️ Snow radar · ${span('en')}`, `A dry week across the Alps: at most ${cm(max)} at the top of ${rows[0].name}. Good week for groomers and sunshine.`]
    : [`${cm(max)} of fresh snow coming to ${rows[0].name} ❄️ Where are you skiing this week?`, '', `❄️ Snow radar · ${span('en')}`, `Up to ${cm(max)} of fresh snow forecast at the top of ${rows[0].name} (${n0(rows[0].top.z, 'en')} m), most of it on ${fmtD(rows[0].bestDay, 'en', { weekday: 'long' })}.`,
       '', ...top5.map((r, i) => `${i + 1}. ${r.name}: ${cm(r.topCm)} top · ${cm(r.baseCm)} base`),
       ...(home && home.rank > 5 && home.rank <= 5 + NEAR ? [`… ${home.name}: ${cm(home.topCm)} top · ${cm(home.baseCm)} base`] : []),
       '', `Heaviest day across the Alps: ${fmtD(peakDay, 'en', { weekday: 'long', day: 'numeric', month: 'long' })}.`];
  const fr = dry
    ? [`❄️ Radar neige · ${span('fr')}`, `Semaine sèche sur les Alpes : au plus ${cm(max)} au sommet de ${rows[0].name}. Bonne semaine pour les pistes damées et le soleil.`]
    : [`❄️ Radar neige · ${span('fr')}`, `Jusqu’à ${cm(max)} de neige fraîche prévus au sommet de ${rows[0].name} (${n0(rows[0].top.z, 'fr')} m), surtout ${fmtD(rows[0].bestDay, 'fr', { weekday: 'long' })}.`,
       '', ...top5.map((r, i) => `${i + 1}. ${r.name} : ${cm(r.topCm)} en haut · ${cm(r.baseCm)} en bas`),
       ...(home && home.rank > 5 && home.rank <= 5 + NEAR ? [`… ${home.name} : ${cm(home.topCm)} en haut · ${cm(home.baseCm)} en bas`] : []),
       '', `Plus grosse journée sur les Alpes : ${fmtD(peakDay, 'fr', { weekday: 'long', day: 'numeric', month: 'long' })}.`];
  const de = dry
    ? [`❄️ Schneeradar · ${span('de')}`, `Trockene Woche in den Alpen: höchstens ${cm(max)} am Gipfel von ${rows[0].name}. Eine gute Woche für präparierte Pisten und Sonne.`]
    : [`❄️ Schneeradar · ${span('de')}`, `Bis zu ${cm(max)} Neuschnee am Gipfel von ${rows[0].name} (${n0(rows[0].top.z, 'de')} m) erwartet, das meiste am ${fmtD(rows[0].bestDay, 'de', { weekday: 'long' })}.`,
       '', ...top5.map((r, i) => `${i + 1}. ${r.name}: ${cm(r.topCm)} oben · ${cm(r.baseCm)} unten`),
       ...(home && home.rank > 5 && home.rank <= 5 + NEAR ? [`… ${home.name}: ${cm(home.topCm)} oben · ${cm(home.baseCm)} unten`] : []),
       '', `Stärkster Tag in den Alpen: ${fmtD(peakDay, 'de', { weekday: 'long', day: 'numeric', month: 'long' })}.`];
  const foot = ['', 'On Sunday we publish how far off this forecast was, against the snow stations. · Dimanche, nous publions l’écart entre cette prévision et les stations de mesure. · Am Sonntag zeigen wir, wie weit diese Prognose von den Schneestationen abwich.', 'Forecast: Open-Meteo (ECMWF, Météo-France, MeteoSwiss, DWD…), snow computed at the top and the base of each area. Every resort, every day: link in bio.', '🌍 Available in EN · FR · DE · NL · IT',
    '', [...top5.slice(0, 3).map(r => tag(r.name)), '#enneigement', '#skialpes'].filter((x, i, a) => a.indexOf(x) === i).slice(0, 5).join(' ')];
  if (CAROUSEL) {
  en.push('', '👉 Swipe: France · Switzerland & Germany · Austria & Italy');
  fr.push('', '👉 Balayez : France · Suisse et Allemagne · Autriche et Italie');
  de.push('', '👉 Wischen: Frankreich · Schweiz und Deutschland · Österreich und Italien');
  }
  return [...en, '', '—', '', ...fr, '', '—', '', ...de, ...foot].join('\n');
})();

// ── reel: vertical video 1080 × 1920, 10 s at 30 fps, drawn frame by frame in Chromium and encoded by ffmpeg ──
// Instagram covers the top ~220 px, the bottom ~380 px and a column on the right with its buttons: the chart stays clear of them.
// Output: social/snow-radar.mp4 (H.264 + silent AAC track) and social/snow-radar.jpg (last frame, the cover).
const W = 1080, H = 1920, FPS = 30, DUR = 10, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = FONTS;
const list = [...shown, ...(extra ? [null, extra] : [])];
const x0 = 80, lw = 340, bx = x0 + lw, bw = 380, rowH = 58, y0 = 862;
const sc = v => Math.max(0, v) / Math.max(max, 10) * bw;
let k = 0; const T0 = 2.2, STEP = 0.18;
const bars = list.map((r, i) => {
  const y = y0 + i * rowH;
  if (!r) return `<line x1="${x0}" x2="${bx + bw + 120}" y1="${y + rowH / 2 - 6}" y2="${y + rowH / 2 - 6}" stroke="#33414e" stroke-width="2" stroke-dasharray="4 8" class="an" data-s="${T0 + STEP * k + 0.3}"/>`;
  const s = T0 + STEP * k++ + (r === extra ? 0.6 : 0);
  const fit = r.name.length > 24 ? ` textLength="${lw - 64}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<g transform="translate(0 ${y})" class="row" data-s="${s}" data-t="${Math.max(sc(r.topCm), 3).toFixed(1)}" data-b="${Math.max(sc(r.baseCm), r.baseCm >= 0.5 ? 3 : 0).toFixed(1)}" data-v="${Math.round(r.topCm)}">
  <text x="${x0}" y="30" class="rk">${r.rank}</text>
  <text x="${x0 + 44}" y="30" class="nm"${fit}>${esc(r.name)}</text>
  <rect x="${bx}" y="8" width="0" height="30" fill="#f3f5f6" class="bt"/>
  <rect x="${bx}" y="8" width="0" height="30" fill="#3e8ef7" class="bb"/>
  <text x="${bx + 14}" y="32" class="v"><tspan class="vn">0</tspan><tspan class="u"> cm</tspan></text>
</g>`;
}).join('\n');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <style>${font} text{font-family:'Sofia Sans',sans-serif;fill:#f3f5f6;font-variant-numeric:tabular-nums}
  .k{font:700 32px 'Sofia Sans Semi Condensed'}.t{font:800 100px 'Sofia Sans Semi Condensed'}.s{font-size:34px;font-weight:600;fill:#b3bec8}
  .big{font:800 220px 'Sofia Sans Semi Condensed'}.bu{font-size:80px;font-weight:700;fill:#b3bec8}.bl{font:800 42px 'Sofia Sans Semi Condensed';fill:#11181f}
  .rk{font-size:27px;font-weight:600;fill:#8694a1}.nm{font:700 33px 'Sofia Sans Semi Condensed'}.v{font:800 35px 'Sofia Sans Semi Condensed'}.u{font-size:25px;font-weight:600;fill:#b3bec8}
  .lg{font-size:27px;font-weight:600;fill:#b3bec8}.f{font-size:24px;font-weight:500;fill:#8694a1}</style>
</defs>
<rect width="${W}" height="${H}" fill="#11181f"/>
<g class="an" data-s="0" data-dy="24">
  <g transform="translate(${x0} 250)"><rect width="46" height="46" rx="6" fill="#1b2530"/><path transform="scale(1.353)" d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe3f8"/></g><text x="${x0 + 60}" y="284" class="k">Pistemeter</text>
  <text x="${x0}" y="390" class="t">Snow radar</text>
</g>
<g class="an" data-s="0.35" data-dy="16">
  <text x="${x0}" y="445" class="s">Radar neige · ${esc(span('en'))} · ${DAYS} days / jours</text>
  <g transform="translate(${x0} 482)"><rect width="34" height="18" fill="#f3f5f6"/><text x="46" y="16" class="lg">top / sommet</text>
  <rect x="250" width="34" height="18" fill="#3e8ef7"/><text x="296" y="16" class="lg">base / bas</text></g>
</g>
<text x="${x0}" y="700" class="big an" data-s="0.8" data-dy="0"><tspan id="num" data-v="${dry ? -1 : Math.round(max)}">${dry ? '☀' : '0'}</tspan><tspan class="bu">${dry ? '' : ' cm'}</tspan></text>
<g class="an" data-s="1.7" data-dy="14">
  <g class="sign" transform="translate(${x0} 718)"><path fill="#f3f5f6"/><text x="20" y="43" class="bl">${esc(rows[0].name)}</text></g>
  <text x="${x0}" y="822" class="s">${dry ? 'dry week · semaine sèche' : `${n0(rows[0].top.z, 'en')} m · ${esc(fmtD(rows[0].bestDay, 'en', { weekday: 'long' }))}`}</text>
</g>
${bars}
<g class="an" data-s="${T0 + STEP * k + 1.2}" data-dy="10">
  <text x="${x0}" y="1585" class="f">${doms.length} ski areas · checked at snow stations every Sunday · Open-Meteo · pistemeter.com</text>
</g>
</svg>`;
// one frame: every element eases in from its start time (data-s); the headline and the bar values count up
const script = `
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
window.render = t => {
  document.querySelectorAll('.an').forEach(e => { const p = ease((t - +e.dataset.s) / 0.6), dy = +(e.dataset.dy || 0);
    e.style.opacity = p; e.setAttribute('transform', 'translate(0 ' + ((1 - p) * dy).toFixed(1) + ')'); });
  const n = document.getElementById('num'), v = +n.dataset.v; if (v >= 0) n.textContent = Math.round(v * ease((t - 0.8) / 1.5));
  document.querySelectorAll('.row').forEach(g => { const p = ease((t - +g.dataset.s) / 0.9);
    g.style.opacity = Math.min(1, Math.max(0, (t - +g.dataset.s) / 0.25));
    const wt = +g.dataset.t * p; g.querySelector('.bt').setAttribute('width', wt.toFixed(1)); g.querySelector('.bb').setAttribute('width', (+g.dataset.b * p).toFixed(1));
    const tx = g.querySelector('.v'); tx.setAttribute('x', ((+g.dataset.x || ${bx}) + Math.max(wt, +g.dataset.b * p) + 14).toFixed(1)); g.querySelector('.vn').textContent = Math.round(+g.dataset.v * p); });
};`;

// ── carousel pages: 1080 × 1350 (4:5, the tallest format Instagram takes in a carousel), same look and figures as the reel ──
const SH = 1350, HOLD = 1.0; // each video opens on its finished chart (its first frame is the thumbnail), then builds it up again
const pageSvg = pg => {
  const all = pg.groups.flatMap(g => g.rows), best = all.reduce((a, r) => (r.topCm > a.topCm ? r : a), all[0]);
  const mx = best.topCm, isDry = mx < 5, nw = 450, px = x0 + nw, pw = 350, rh = 56;
  const w = v => Math.max(0, v) / Math.max(mx, ...all.map(r => r.baseCm), 10) * pw;
  let y = 594, n = 0, body = '';
  for (const g of pg.groups) {
    if (g.name) { body += `<text x="${x0}" y="${y + 26}" class="gh an" data-s="${(T0 + STEP * n).toFixed(2)}">${esc(g.name)}</text>`; y += 48; }
    g.rows.forEach((r, i) => {
      if (i && r.rank > g.rows[i - 1].rank + 1) { body += `<line x1="${x0}" x2="1000" y1="${y + 14}" y2="${y + 14}" stroke="#33414e" stroke-width="2" stroke-dasharray="4 8" class="an" data-s="${(T0 + STEP * n).toFixed(2)}"/>`; y += 32; }
      const name = r.name, fit = name.length > 30 ? ` textLength="${nw - 64}" lengthAdjust="spacingAndGlyphs"` : '';
      body += `<g transform="translate(0 ${y})" class="row" data-s="${(T0 + STEP * n++).toFixed(2)}" data-t="${Math.max(w(r.topCm), 3).toFixed(1)}" data-b="${Math.max(w(r.baseCm), r.baseCm >= 0.5 ? 3 : 0).toFixed(1)}" data-v="${Math.round(r.topCm)}" data-x="${px}">
  <text x="${x0}" y="30" class="rk">${r.rank}</text><text x="${x0 + 44}" y="30" class="nm"${fit}>${esc(name)}</text>
  <rect x="${px}" y="8" width="0" height="30" fill="#f3f5f6" class="bt"/><rect x="${px}" y="8" width="0" height="30" fill="#3e8ef7" class="bb"/>
  <text x="${px + 14}" y="32" class="v"><tspan class="vn">0</tspan><tspan class="u"> cm</tspan></text></g>`;
      y += rh;
    });
    y += 10;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${SH}" viewBox="0 0 ${W} ${SH}">
${svg.match(/<defs>[\s\S]*?<\/defs>/)[0].replace('</style>', `.gh{font:700 30px 'Sofia Sans Semi Condensed';fill:#b3bec8}</style>`)}
<rect width="${W}" height="${SH}" fill="#11181f"/>
<g class="an" data-s="0" data-dy="24"><g transform="translate(${x0} 56)"><rect width="46" height="46" rx="6" fill="#1b2530"/><path transform="scale(1.353)" d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe3f8"/></g><text x="${x0 + 60}" y="90" class="k">Pistemeter${pg.title === 'Snow radar' ? '' : ' · Snow radar'}</text>
  <text x="${x0}" y="190" class="t" style="font-size:80px">${esc(pg.title)}</text></g>
<g class="an" data-s="0.35" data-dy="16"><text x="${x0}" y="242" class="s">${esc(pg.fr)} · ${esc(span('en'))} · ${DAYS} days / jours</text>
  <g transform="translate(${x0} 272)"><rect width="34" height="18" fill="#f3f5f6"/><text x="46" y="16" class="lg">top / sommet</text>
  <rect x="250" width="34" height="18" fill="#3e8ef7"/><text x="296" y="16" class="lg">base / bas</text></g></g>
<text x="${x0}" y="450" class="big an" style="font-size:170px" data-s="0.8" data-dy="0"><tspan id="num" data-v="${isDry ? -1 : Math.round(mx)}">${isDry ? '☀' : '0'}</tspan><tspan class="bu">${isDry ? '' : ' cm'}</tspan></text>
<g class="an" data-s="1.7" data-dy="14"><g class="sign" transform="translate(${x0} 466)"><path fill="#f3f5f6"/><text x="20" y="43" class="bl">${esc(best.name)}</text></g>
  <text x="${x0}" y="568" class="s">${isDry ? 'dry week · semaine sèche' : `${n0(best.top.z, 'en')} m · ${esc(fmtD(best.bestDay, 'en', { weekday: 'long' }))}`}</text></g>
${body}
<g class="an" data-s="${(T0 + STEP * n + 0.6).toFixed(2)}" data-dy="10"><text x="${x0}" y="1316" class="f">${doms.length} ski areas · checked at snow stations every Sunday · Open-Meteo · pistemeter.com</text></g>
</svg>`;
};

fs.mkdirSync(OUT, { recursive: true });
const req = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || '.', 'x.js'));
const { chromium } = req('playwright');
const b = await chromium.launch(); const N = FPS * DUR;
// draws one video: every frame in Chromium, then ffmpeg. `poster`: also keep the last frame as a .jpg
async function film(markup, h, name, { hold = 0, poster = false } = {}) {
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'radar-'));
  const pg = await b.newPage({ viewport: { width: W, height: h } });
  await pg.setContent(`<html><body style="margin:0;background:#11181f">${markup}<script>${script}</script></body></html>`); await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => { // a long name is narrowed to stop short of its bar
    const bars = [...document.querySelectorAll('rect')].map(r => r.getBoundingClientRect());
    for (const n of document.querySelectorAll('.nm')) { const b = n.getBoundingClientRect(), y = (b.top + b.bottom) / 2, bar = bars.filter(r => r.top < y && r.bottom > y && r.height < 60 && r.left > b.left + 100).sort((p, q) => p.left - q.left)[0]; if (bar && b.right > bar.left - 12) { n.setAttribute('textLength', Math.round(bar.left - 12 - b.left)); n.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } }
    for (const n of document.querySelectorAll('.f')) if (n.getBoundingClientRect().right > innerWidth - 40) throw new Error('the footer is too long');
  });
  await pg.evaluate(() => document.querySelectorAll('.sign').forEach(g => { const w = g.querySelector('text').getBBox().width + 40; g.querySelector('path').setAttribute('d', `M0,0H${w}L${w + 24},30L${w},60H0Z`); }));
  for (let f = 0; f < N; f++) {
    const t = f / FPS; // during the hold the finished chart shows, fading out over its last 0.3 s
    await pg.evaluate(([t, hold]) => { window.render(t < hold ? 99 : t - hold); document.querySelector('svg').style.opacity = t < hold ? Math.min(1, (hold - t) / 0.3) : 1; }, [t, hold]);
    await pg.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: h } });
  }
  await pg.close();
  if (poster) fs.copyFileSync(path.join(frames, `f${String(N - 1).padStart(4, '0')}.jpg`), path.join(OUT, `${name}.jpg`));
  if (process.env.STILLS) { fs.mkdirSync(process.env.STILLS, { recursive: true }); for (const f of [0, 60, N - 1]) fs.copyFileSync(path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), path.join(process.env.STILLS, `${name}-${f}.jpg`)); }
  const ff = process.env.NO_VIDEO ? { status: 0 } : spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg'),
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '20',
    '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', path.join(OUT, `${name}.mp4`)], { stdio: 'inherit' });
  fs.rmSync(frames, { recursive: true, force: true });
  if (ff.status !== 0) throw new Error(`ffmpeg failed: ${name}`);
}
await film(svg, H, 'snow-radar', { hold: HOLD, poster: true }); // opens on the finished chart too
const slides = [];
if (CAROUSEL) try { for (const [i, pg] of PAGES.entries()) { const name = `snow-radar-${i + 1}`; await film(pageSvg(pg), SH, name, { hold: HOLD }); slides.push(`${name}.mp4`); }
} catch (e) { console.error(`country pages failed (${e.message}): the single reel goes out`); slides.length = 0; }
await b.close();
const prev = fs.existsSync(path.join(OUT, 'snow-radar.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'snow-radar.json'), 'utf8')) : {};
fs.writeFileSync(path.join(OUT, 'snow-radar.json'), JSON.stringify({
  generated: new Date().toISOString(), days, peakDay, dry, posted: prev.posted || null, slides,
  rows: rows.map(r => ({ id: r.id, name: r.name, rank: r.rank, top: Math.round(r.topCm), base: Math.round(r.baseCm), zTop: r.top.z, zBase: r.base.z, bestDay: r.bestDay })),
  caption,
}, null, 1));
console.log(`snow radar ${days[0]}…${days.at(-1)}: max ${Math.round(max)} cm (${rows[0].name}), ${home ? `${home.name} #${home.rank} ${Math.round(home.topCm)} cm` : 'no home'}; reel ${N} frames`);
