// Off-season Instagram post (account Pistemeter): a 10 s vertical reel made from the next blog post (/analyses/) not yet
// posted, oldest first. The post's CC0 / public-domain photo slowly zooms under its title, then the post's first chart that
// shows Les Sybelles (else its first chart) slides in, then "link in bio". Writes social/blog-reel.mp4, social/blog-reel.jpg
// (cover) and social/blog-reel.json (caption EN then FR, `key` = the post's slug, `history` = every post already posted,
// filled in by post-instagram.mjs). Title, description and chart are read from the published pages, as people see them.
// Usage: node scripts/social/blog-reel.mjs [--slug faune] [--site URL]   (env PLAYWRIGHT_DIR, FFMPEG)
// Exits with "nothing left" (code 0, no files changed, output none=1 in GITHUB_OUTPUT) once every post has been posted.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';

const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const SITE = (arg('--site') || 'https://hlantuit.github.io/alps-snow').replace(/\/$/, '');
const OUT = 'social', JSONF = path.join(OUT, 'blog-reel.json');
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };

// the queue: every post folder content/analyses/<date>-<slug>/, oldest first, minus those already posted
const prev = fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF, 'utf8')) : {};
const history = prev.history || [];
const posts = fs.readdirSync('content/analyses').filter(d => /^\d{4}-\d\d-\d\d-/.test(d)).sort()
  .map(d => ({ dir: d, slug: d.slice(11), date: d.slice(0, 10) }));
const done = new Set(history.map(h => h.key));
const post = arg('--slug') ? posts.find(p => p.slug === arg('--slug')) : posts.find(p => !done.has(p.slug));
if (!post) { console.log('nothing left: every blog post has been posted'); out('none', 1); process.exit(0); }
const photo = JSON.parse(fs.readFileSync(`content/analyses/${post.dir}/photo.json`, 'utf8'));

// ── read the published pages (EN and FR) and grab the chart ──
const req = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || '.', 'x.js'));
const { chromium } = req('playwright');
const b = await chromium.launch();
const read = async (lang, shot) => {
  const pg = await b.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2 });
  const url = `${SITE}/${lang === 'fr' ? '' : lang + '/'}analyses/${post.slug}/`;
  const r = await pg.goto(url, { waitUntil: 'networkidle' });
  if (!r.ok()) throw new Error(`${url}: ${r.status()}`);
  const meta = await pg.evaluate(() => ({ title: document.querySelector('h1')?.textContent.trim(), desc: document.querySelector('meta[property="og:description"]')?.content }));
  if (shot) {
    await pg.addStyleTag({ content: '.zx{display:none!important} body{background:#0b1120}' });
    const figs = pg.locator('figure:not(.hero)');
    const n = await figs.count(); if (!n) throw new Error(`${url}: no chart`);
    let k = 0; for (let i = 0; i < n; i++) if (/Sybelles/.test(await figs.nth(i).textContent())) { k = i; break; }
    const svg = figs.nth(k).locator(':scope > svg').first(); // the chart alone, without its caption
    meta.chart = await svg.screenshot({ type: 'png' });
    meta.chartBox = await svg.boundingBox();
  }
  await pg.close(); return { ...meta, url };
};
const en = await read('en', true), fr = await read('fr', false);
if (!en.title || !fr.title) throw new Error('title missing on the published page');

// ── texts ──
const tag = s => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
const caption = [
  `📊 ${en.title}`, '', en.desc, '', '—', '', `📊 ${fr.title}`, '', fr.desc, '',
  'Full analysis with every ski area, in 5 languages · Analyse complète, toutes les stations, en 5 langues: link in bio / lien en bio.',
  `Photo: ${photo.author}, ${photo.license} (${photo.site}).`,
  '', ['#ski', '#skiing', '#alps', '#alpes', '#skiresort', '#data', '#dataviz', '#neige', '#montagne', tag('Les Sybelles')].join(' '),
].join('\n');

// ── reel: 1080 × 1920, 10 s at 30 fps; Instagram covers the top ~220 px, the bottom ~380 px and a column on the right ──
const W = 1080, H = 1920, FPS = 30, DUR = 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = ['manrope-latin-wght-normal', 'manrope-latin-ext-wght-normal'].map(f => `@font-face{font-family:M;font-weight:200 800;src:url(data:font/woff2;base64,${fs.readFileSync(`assets/fonts/${f}.woff2`).toString('base64')}) format('woff2')}`).join('');
const img = `data:image/jpeg;base64,${fs.readFileSync(photo.file).toString('base64')}`;
const chart = `data:image/png;base64,${en.chart.toString('base64')}`;
// chart between the titles and the end line, inside the safe zone (y 700 … 1540)
const CT = 700, ch = Math.min(680, Math.round(920 * en.chartBox.height / en.chartBox.width)), cw = Math.round(ch * en.chartBox.width / en.chartBox.height);
const html = `<html><head><style>${font}
*{margin:0;box-sizing:border-box} body{width:${W}px;height:${H}px;overflow:hidden;background:#05080f;font-family:M,system-ui,sans-serif;color:#eaf4ff}
#ph{position:absolute;inset:0;background:url(${img}) center/cover;transform-origin:50% 40%}
#sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,15,.55) 0%,rgba(5,8,15,.25) 30%,rgba(5,8,15,.85) 62%,#05080f 100%)}
.an{position:absolute;left:80px;right:140px}
#k{top:250px;font-size:28px;font-weight:700;letter-spacing:.28em;color:#8fb6ff}
#t{top:310px;font-size:${en.title.length > 60 ? 62 : 74}px;font-weight:800;line-height:1.08;text-shadow:0 2px 18px rgba(0,0,0,.6)}
#ft{font-size:32px;font-weight:500;color:#cfe0f7;line-height:1.25;margin-top:24px;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#c{position:absolute;left:${(W - cw) / 2 - 30}px;top:${CT}px;width:${cw + 20}px;height:${ch + 20}px;padding:10px;background-origin:content-box;border-radius:18px;overflow:hidden;background:#0b1120 url(${chart}) top center/contain no-repeat;box-shadow:0 20px 60px rgba(0,0,0,.6);border:1px solid #23324f}
#e{top:${CT + ch + 60}px;font-size:40px;font-weight:800}
#e small{display:block;font-size:26px;font-weight:500;color:#a9bddb;margin-top:10px}
#cr{position:absolute;left:80px;top:${CT + ch + 170}px;font-size:20px;color:#8090a8}
</style></head><body>
<div id="ph"></div><div id="sh"></div>
<div class="an" id="k">PISTEMETER · ANALYSE</div>
<div class="an" id="t">${esc(en.title)}<div id="ft">${esc(fr.title)}</div></div>
<div id="c"></div>
<div class="an" id="e">Link in bio · lien en bio<small>hlantuit.github.io/alps-snow · 5 languages</small></div>
<div id="cr">Photo: ${esc(photo.author)}, ${esc(photo.license)}</div>
<script>
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3), $ = id => document.getElementById(id);
const fade = (el, a, d, dy) => { const p = ease(a), q = d == null ? 1 : 1 - ease(d); el.style.opacity = Math.min(p, q); el.style.transform = 'translateY(' + ((1 - p) * dy) + 'px)'; };
window.render = t => {
  $('ph').style.transform = 'scale(' + (1.04 + 0.10 * t / ${DUR}) + ')';
  $('ph').style.filter = 'brightness(' + (1 - 0.35 * ease((t - 3) / 0.8)) + ')';
  fade($('k'), t / 0.6, null, 20); fade($('t'), (t - 0.3) / 0.8, null, 30); fade($('cr'), (t - 0.5) / 0.6, null, 0);
  fade($('c'), (t - 3) / 0.9, null, 80); $('c').style.transform += ' scale(' + (0.94 + 0.06 * ease((t - 3) / 0.9)) + ')';
  fade($('e'), (t - 7.6) / 0.7, null, 20);
};
</script></body></html>`;

fs.mkdirSync(OUT, { recursive: true });
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'blogreel-'));
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
const N = FPS * DUR;
for (let f = 0; f < N; f++) {
  await pg.evaluate(t => window.render(t), f / FPS);
  await pg.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
await b.close();
fs.copyFileSync(path.join(frames, `f${String(N - 1).padStart(4, '0')}.jpg`), path.join(OUT, 'blog-reel.jpg'));
const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg'),
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '20',
  '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', path.join(OUT, 'blog-reel.mp4')], { stdio: 'inherit' });
fs.rmSync(frames, { recursive: true, force: true });
if (ff.status !== 0) throw new Error('ffmpeg failed');
fs.writeFileSync(JSONF, JSON.stringify({ generated: new Date().toISOString(), key: post.slug, url: en.url, title: { en: en.title, fr: fr.title }, posted: null, history, caption }, null, 1));
console.log(`blog reel: ${post.slug} (${posts.length - done.size - 1} more after this one)`);
