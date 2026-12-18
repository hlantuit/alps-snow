// Off-season Instagram post (account Pistemeter): a 10 s vertical reel made from the next blog post (/analyses/) not yet
// posted, oldest first. The post's CC0 / public-domain photo slowly zooms above its title (never any text on the photo), then
// makes way for the post's first chart that shows Les Sybelles (else its first chart), then "link in bio". Writes social/blog-reel.mp4, social/blog-reel.jpg
// (cover) and social/blog-reel.json (caption EN then FR, `key` = the post's slug, `history` = every post already posted,
// filled in by post-instagram.mjs). Title, description and chart are read from the published pages, as people see them.
// In season too, a new post gets its reel as soon as it is published: .github/workflows/social.yml passes its slug (--slug).
// photo.json may name the part of the page to show instead of a chart: "social": "<CSS selector>" (the CO2 post: its calculator, shot in a
// narrow window so that its text is large), and "socialNote": a line under it (what the reader needs to know to read it).
// Usage: node scripts/social/blog-reel.mjs [--slug faune] [--site URL]   (env PLAYWRIGHT_DIR, FFMPEG)
// Exits with "nothing left" (code 0, no files changed, output none=1 in GITHUB_OUTPUT) once every post has been posted.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
import { FONTS, MARK } from './lib.mjs'; // the site's look (piste signs)

const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const SITE = (arg('--site') || 'https://pistemeter.com').replace(/\/$/, '');
const OUT = process.env.REEL_OUT || 'social', JSONF = 'social/blog-reel.json'; // REEL_OUT: a test, the post's record stays as it is
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };

// the queue: every post folder content/analyses/<date>-<slug>/, oldest first, minus those already posted
const prev = fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF, 'utf8')) : {};
const history = prev.history || [];
const posts = fs.readdirSync('content/analyses').filter(d => /^\d{4}-\d\d-\d\d-/.test(d)).sort()
  .map(d => ({ dir: d, slug: d.slice(11), date: d.slice(0, 10) }));
const done = new Set(history.map(h => h.key));
const post = arg('--slug') ? posts.find(p => p.slug === arg('--slug')) : posts.find(p => !done.has(p.slug));
if (arg('--slug') && !post) throw new Error(`no post called ${arg('--slug')}`);
if (post && arg('--slug') && done.has(post.slug) && !process.env.REEL_OUT) { console.log(`already posted: ${post.slug}`); out('none', 1); process.exit(0); }
if (!post) { console.log('nothing left: every blog post has been posted'); out('none', 1); process.exit(0); }
const photo = JSON.parse(fs.readFileSync(`content/analyses/${post.dir}/photo.json`, 'utf8'));

// ── read the published pages (EN and FR) and grab the chart ──
const req = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || '.', 'x.js'));
const { chromium } = req('playwright');
const b = await chromium.launch();
const read = async (lang, shot) => {
  const pg = await b.newPage({ viewport: { width: shot && photo.social ? 660 : 900, height: 1400 }, deviceScaleFactor: 2 });
  const url = `${SITE}/${lang === 'fr' ? '' : lang + '/'}analyses/${post.slug}/`;
  const r = await pg.goto(url, { waitUntil: 'networkidle' });
  if (!r.ok()) throw new Error(`${url}: ${r.status()}`);
  const meta = await pg.evaluate(() => ({ title: document.querySelector('h1')?.textContent.trim(), desc: document.querySelector('meta[property="og:description"]')?.content }));
  if (shot) {
    await pg.addStyleTag({ content: '.zx{display:none!important} body{background:#11181f!important}' });
    let svg;
    if (photo.social) svg = pg.locator(photo.social).first();
    else {
      const figs = pg.locator('figure:not(.hero)');
      const n = await figs.count(); if (!n) throw new Error(`${url}: no chart`);
      let k = 0; for (let i = 0; i < n; i++) if (/Sybelles/.test(await figs.nth(i).textContent())) { k = i; break; }
      svg = figs.nth(k).locator(':scope > svg').first(); // the chart alone, without its caption
    }
    meta.chart = await svg.screenshot({ type: 'png' });
    meta.chartBox = await svg.boundingBox();
  }
  await pg.close(); return { ...meta, url };
};
const en = await read('en', true), fr = await read('fr', false), de = await read('de', false).catch(() => null); // German: in the caption when the post has a German page
if (!en.title || !fr.title) throw new Error('title missing on the published page');

// ── texts ──
const tag = s => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
const caption = [
  `📊 ${en.title}`, '', en.desc, '', '—', '', `📊 ${fr.title}`, '', fr.desc, '', ...(de?.title ? ['—', '', `📊 ${de.title}`, '', de.desc, ''] : []),
  '🌍 Available in EN · FR · DE · NL · IT',
  'Full analysis with every ski area: link in bio · Analyse complète, toutes les stations : lien en bio · Ganze Analyse mit allen Skigebieten: Link in der Bio.',
  `Photo: ${photo.author}, ${photo.license} (${photo.site}).`,
  '', ['#ski', '#skiing', '#alps', '#alpes', '#skiresort', '#data', '#dataviz', '#neige', '#montagne', tag('Les Sybelles')].join(' '),
].join('\n');

// ── reel: 1080 × 1920, 10 s at 30 fps; Instagram covers the top ~220 px, the bottom ~380 px and a column on the right ──
const W = 1080, H = 1920, FPS = 30, DUR = 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = FONTS;
const img = `data:image/jpeg;base64,${fs.readFileSync(photo.file).toString('base64')}`;
const chart = `data:image/png;base64,${en.chart.toString('base64')}`;
// two scenes: photo on top with the titles under it (0 – 3 s; the cover), then the titles move up and the chart fills the middle
const PH = 900, MAXH = 780; // photo height; the chart's greatest height
const ch = Math.min(MAXH, Math.round(900 * en.chartBox.height / en.chartBox.width)), cw = Math.round(ch * en.chartBox.width / en.chartBox.height);
const html = `<html><head><style>${font}
*{margin:0;box-sizing:border-box} body{width:${W}px;height:${H}px;overflow:hidden;background:#11181f;font-family:'Sofia Sans',sans-serif;color:#f3f5f6}
#pw{position:absolute;left:0;top:0;width:100%;height:${PH}px;overflow:hidden}
#ph{position:absolute;inset:0;background:url(${img}) center/cover;transform-origin:50% 40%}
.an{position:absolute;left:80px;right:140px}
.mark{display:flex;align-items:center;gap:16px;font:700 34px/1 'Sofia Sans Semi Condensed';margin-bottom:26px}.mark svg{width:46px;height:46px}
#t{top:0;font:800 ${en.title.length > 60 ? 68 : en.title.length > 45 ? 76 : 88}px/1.06 'Sofia Sans Semi Condensed'}
#ft{font:600 36px/1.25 'Sofia Sans';color:#b3bec8;margin-top:20px}
#c{position:absolute;left:${Math.round((W - cw) / 2) - 24}px;width:${cw + 48}px;padding:24px;background:#11181f}
#c img{display:block;width:${cw - 2}px;height:auto}
#n{font-size:28px;color:#b3bec8}
#e{font:700 46px/1.1 'Sofia Sans Semi Condensed'}
#e small{display:block;font:600 28px/1.2 'Sofia Sans';color:#b3bec8;margin-top:8px}
#cr{position:absolute;left:80px;top:${PH + 14}px;font-size:20px;color:#8694a1}
</style></head><body>
<div id="pw"><div id="ph"></div></div>
<div class="an" id="t">${MARK}${esc(en.title)}<div id="ft">${esc(fr.title)}</div></div>
<div id="c"><img src="${chart}"></div>
<div class="an" id="n">${esc(photo.socialNote || '')}</div>
<div class="an" id="e">Link in bio · lien en bio<small>Available in EN · FR · DE · NL · IT</small><small>pistemeter.com</small></div>
<div id="cr">Photo: ${esc(photo.author)}, ${esc(photo.license)}</div>
<script>
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3), $ = id => document.getElementById(id);
const fade = (el, a, d, dy) => { const p = ease(a), q = d == null ? 1 : 1 - ease(d); el.style.opacity = Math.min(p, q); el.style.transform = 'translateY(' + ((1 - p) * dy) + 'px)'; };
const T0 = ${PH + 64}, T1 = 240; // top of the titles, scene 1 and 2
window.layout = () => { // stack scene 2 under the titles; returns the lowest point used
  const y = T1 + $('t').offsetHeight + 34; $('c').style.top = y + 'px';
  const y2 = y + $('c').offsetHeight + 20; $('n').style.top = y2 + 'px';
  const y3 = y2 + ($('n').textContent ? $('n').offsetHeight + 22 : 8); $('e').style.top = y3 + 'px';
  return y3 + $('e').offsetHeight;
};
window.render = t => {
  $('ph').style.transform = 'scale(' + (1.02 + 0.02 * t) + ')';
  $('pw').style.opacity = 1 - ease((t - 3) / 0.5);
  const up = ease((t - 3.5) / 0.8), a = ease((t + 0.25) / 0.8);
  $('t').style.opacity = a; $('t').style.transform = 'translateY(' + (T0 + (T1 - T0) * up + (1 - a) * 30) + 'px)';
  fade($('cr'), (t + 0.2) / 0.5, (t - 3) / 0.5, 0);
  fade($('c'), (t - 3.9) / 0.9, null, 80); fade($('n'), (t - 4.5) / 0.7, null, 20); fade($('e'), (t - 6.5) / 0.7, null, 20);
};
</script></body></html>`;

fs.mkdirSync(OUT, { recursive: true });
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'blogreel-'));
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.setContent(html); await pg.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
// everything must end above the part Instagram covers (bottom ~380 px): a long title makes the chart smaller
for (let w = cw; await pg.evaluate(() => window.layout()) > 1560 && w > 400; w -= 20) await pg.evaluate(([w, W]) => {
  const c = document.getElementById('c'); c.style.width = `${w + 28}px`; c.style.left = `${(W - w - 28) / 2}px`; c.firstElementChild.style.width = `${w - 22}px`;
}, [w, W]);
const N = FPS * DUR;
for (let f = 0; f < N; f++) {
  await pg.evaluate(t => window.render(t), f / FPS);
  await pg.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
await b.close();
fs.copyFileSync(path.join(frames, `f${String(Math.round(2.8 * FPS)).padStart(4, '0')}.jpg`), path.join(OUT, 'blog-reel.jpg'));
const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg'),
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '20',
  '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', path.join(OUT, 'blog-reel.mp4')], { stdio: 'inherit' });
fs.rmSync(frames, { recursive: true, force: true });
if (ff.status !== 0) throw new Error('ffmpeg failed');
fs.writeFileSync(path.join(OUT, 'blog-reel.json'), JSON.stringify({ generated: new Date().toISOString(), key: post.slug, url: en.url, title: { en: en.title, fr: fr.title }, posted: null, history, caption }, null, 1));
console.log(`blog reel: ${post.slug} (${posts.length - done.size - 1} more after this one)`);
