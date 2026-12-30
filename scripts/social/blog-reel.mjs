// Off-season Instagram post (account Pistemeter): a 10 s vertical reel made from the next blog post (/analyses/) not yet
// posted, oldest first. The post's CC0 / public-domain photo slowly zooms above its title (never any text on the photo), then
// makes way for the post's first chart, then "link in bio". Writes social/blog-reel.mp4, social/blog-reel.jpg
// (cover) and social/blog-reel.json (caption in English, `key` = the post's slug, `history` = every post already posted,
// filled in by post-instagram.mjs). Title, description and chart are read from the published pages, as people see them.
// In season too, a new post gets its reel as soon as it is published: .github/workflows/social.yml passes its slug (--slug).
// photo.json may name the part of the page to show instead of a chart: "social": "<CSS selector>" (the CO2 post: its calculator, shot in a
// narrow window so that its text is large), and "socialNote": a line under it (what the reader needs to know to read it).
// Better than the page's chart, which is small print on a phone: "reel": { fig, head, note, ... } in photo.json draws a few rows of the article's figure
// number `fig` (0 = the first) again in large type. Everything is read from the published figure, so the numbers are the article's: `first` / `last` n rows,
// or `only`: [labels]; `skip`: regex of labels left out; `value`: regex, the part of the value shown; `groups`: [labels] for a chart whose bars are grouped
// (the rows are then the legend's entries, `names` renames them); in `note`, {0} is what `cap` (regex) finds in the figure's caption. `colour`: one colour for all bars. Fewer than 4 rows: no reel.
// Usage: node scripts/social/blog-reel.mjs [--slug faune] [--site URL]   (env PLAYWRIGHT_DIR, FFMPEG)
// Exits with "nothing left" (code 0, no files changed, output none=1 in GITHUB_OUTPUT) once every post has been posted.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
import { FONTS, MARK } from './lib.mjs'; // the site's look (piste signs)

const arg = k => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null;
const SITE = (arg('--site') || 'https://pistemeter.com').replace(/\/$/, '');
const OUT = process.env.REEL_OUT || 'social', NAME = process.env.REEL_NAME || 'blog-reel', JSONF = 'social/blog-reel.json'; // REEL_OUT: a test or Tuesday's slot (week.mjs), the post's record stays as it is; STILLS=0,3: frames only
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
// in the page: the rows of a figure, from its drawing
const rows = o => {
  const fig = [...document.querySelectorAll('figure:not(.hero)')][o.fig || 0], v = fig.querySelector(':scope > svg'), q = v.getBoundingClientRect();
  const text = e => { const c = e.cloneNode(true); c.querySelectorAll('title').forEach(t => t.remove()); return c.textContent.trim(); }, box = e => { const r = e.getBoundingClientRect(); return { x: r.x - q.x, y: r.y - q.y + r.height / 2, w: r.width, h: r.height }; };
  const T = [...v.querySelectorAll('text')].map(e => ({ s: text(e), ...box(e) })), all = [...v.querySelectorAll('rect')].map(e => ({ f: getComputedStyle(e).fill, k: !!e.closest('.key'), ...box(e) })).filter(b => b.w > 0 && b.h < 20), key = all.filter(b => v.querySelector('.key') ? b.k : Math.abs(b.w - b.h) < 1 && T.some(t => t.x > b.x && t.x - b.x < 20 && Math.abs(t.y - b.y) < 6)), bars = all.filter(b => !key.includes(b));
  const x0 = Math.min(...bars.map(b => b.x)), near = b => T.filter(t => Math.abs(t.y - b.y) < 6), lines = [];
  for (const b of bars) { const l = lines.find(l => Math.abs(l.y - b.y) < 3); if (l) l.b.push(b); else lines.push({ y: b.y, b: [b] }); }
  const out = lines.map(l => { const L = Math.min(...l.b.map(b => b.x)), R = Math.max(...l.b.map(b => b.x + b.w)), n = near(l), lab = n.filter(t => t.x + t.w <= x0 + 1).sort((a, b) => a.x - b.x)[0], val = n.filter(t => t !== lab && (t.x >= R - 1 || t.x + t.w <= L + 1)).sort((a, b) => b.x - a.x)[0]; return { y: l.y, label: lab?.s, value: val?.s, b: l.b.sort((a, b) => a.x - b.x).map(b => ({ f: b.f, x: b.x, w: b.w })) }; });
  let pick;
  if (o.groups) { // the group's label stands at the middle of its bars
    const labs = T.filter(t => t.x + t.w <= x0 + 1 && t.s.length > 3), of = l => labs.reduce((a, t) => (Math.abs(t.y - l.y) < Math.abs(a.y - l.y) ? t : a)).s;
    pick = o.groups.flatMap(g => out.filter(l => of(l) === g && l.value).map((l, i) => { const k = key.find(k => k.f === l.b[0].f), name = T.filter(t => t.x > k.x && Math.abs(t.y - k.y) < 6).sort((a, b) => a.x - b.x)[0].s; return { ...l, label: name, group: i ? null : g }; }).filter(l => o.names?.[l.label] !== null)).map(l => ({ ...l, label: o.names?.[l.label] || l.label }));
  } else { const ok = out.filter(l => l.label && l.value && !(o.skip && new RegExp(o.skip).test(l.label))); pick = o.only ? o.only.map(n => ok.find(l => l.label === n)).filter(Boolean) : [...ok.slice(0, o.first || 0), ...(o.last ? ok.slice(-o.last) : [])]; }
  return { pick: pick.map(l => ({ ...l, label: l.label.replace(/ (FR|CH|AT|IT|DE|LI|US|CA|AD|ES|JP|NO|SE|IN|IR|AR|FI)$/, ''), value: o.value ? l.value.match(new RegExp(o.value))[0] : l.value })), all: out.map(l => l.label + ': ' + l.value), cap: o.cap ? fig.querySelector('figcaption').textContent.match(new RegExp(o.cap))[1] : '' };
};
const read = async (lang, shot) => {
  const pg = await b.newPage({ viewport: { width: shot && photo.social ? 660 : 900, height: 1400 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); // the figures at rest: assets/js/figures.js animates them
  const url = `${SITE}/${lang === 'fr' ? '' : lang + '/'}analyses/${post.slug}/`;
  const r = await pg.goto(url, { waitUntil: 'networkidle' });
  if (!r.ok()) throw new Error(`${url}: ${r.status()}`);
  const meta = await pg.evaluate(() => ({ title: document.querySelector('h1')?.textContent.trim(), desc: document.querySelector('meta[property="og:description"]')?.content }));
  if (shot) {
    await pg.addStyleTag({ content: '.zx{display:none!important} body{background:#11181f!important}' });
    let svg;
    if (photo.reel) meta.rows = await pg.evaluate(rows, photo.reel);
    if (!photo.reel) {
    if (photo.social) svg = pg.locator(photo.social).first();
    else {
      const figs = pg.locator('figure:not(.hero)');
      const n = await figs.count(); if (!n) throw new Error(`${url}: no chart`);
      const k = 0; // the post's first chart
      svg = figs.nth(k).locator(':scope > svg').first(); // the chart alone, without its caption
    }
    meta.chart = await svg.screenshot({ type: 'png' });
    meta.chartBox = await svg.boundingBox();
    }
  }
  await pg.close(); return { ...meta, url };
};
const en = await read('en', true), fr = await read('fr', false);
if (process.env.ROWS) console.log(en.rows?.all.join('\n'));
if (photo.reel && en.rows.pick.length < 4) throw new Error(`${post.slug}: ${en.rows.pick.length} rows for the reel`);
if (!en.title || !fr.title) throw new Error('title missing on the published page');

// ── texts ──
const tag = s => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
const caption = [
  `📊 ${en.title}`, '', en.desc, '', // the posts are about the whole Alps: English only (owner, 24 Dec 2026)
  '🌍 Available in EN · FR · DE · NL · IT',
  'Full analysis with every ski area: link in bio',
  `Photo: ${photo.author}, ${photo.license} (${photo.site}).`,
  '', ['#skialpes', '#pistemeter', '#dataviz'].join(' '),
].join('\n');

// ── reel: 1080 × 1920, 10 s at 30 fps; Instagram covers the top ~220 px, the bottom ~380 px and a column on the right ──
const W = 1080, H = 1920, FPS = 30, DUR = 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = FONTS;
const img = `data:image/jpeg;base64,${fs.readFileSync(photo.file).toString('base64')}`;
const chart = en.chart && `data:image/png;base64,${en.chart.toString('base64')}`;
const big = () => { // the rows in large type: label and value over a bar as wide as in the figure
  const P = en.rows.pick, A = Math.min(...P.flatMap(r => r.b.map(b => b.x))), B = Math.max(...P.flatMap(r => r.b.map(b => b.x + b.w))), X = x => (x - A) / (B - A) * 100, gap = P.length > 7 ? 14 : 20;
  return `<style>#c{left:80px;width:880px;padding:0}#c h2{font:700 42px/1.15 'Sofia Sans Semi Condensed'}.r{margin-top:${gap}px;opacity:0}.r p{display:flex;justify-content:space-between;align-items:baseline;gap:24px;font:600 33px/1.15 'Sofia Sans'}.r p span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r p b{font:800 40px/1 'Sofia Sans Semi Condensed';white-space:nowrap}.r i{display:block;position:relative;height:20px;margin-top:5px}.r i u{position:absolute;top:0;bottom:0;transform-origin:0 50%}.g{font:800 38px/1 'Sofia Sans Semi Condensed';margin-top:32px;color:#ffc861}</style><h2>${esc(photo.reel.head)}</h2>` +
    P.map((r, i) => `${r.group ? `<div class="g">${esc(r.group)}</div>` : ''}${photo.reel.last && i === photo.reel.first ? '<div style="font:700 36px/0.6 sans-serif;color:#8694a1;margin-top:16px">…</div>' : ''}<div class="r"><p><span>${esc(r.label)}</span><b>${esc(r.value)}</b></p><i>${r.b.map(b => `<u style="left:${X(b.x)}%;width:${b.w / (B - A) * 100}%;background:${photo.reel.colour || b.f};${b.f === 'rgb(11, 14, 20)' ? 'box-shadow:inset 0 0 0 2px #dfe5ea' : ''}"></u>`).join('')}</i></div>`).join('');
};
const noteText = photo.reel ? (photo.reel.note || '').replace('{0}', en.rows.cap) : photo.socialNote || '';
// two scenes: photo on top with the titles under it (0 – 3 s; the cover), then the titles move up and the chart fills the middle
const PH = 900, MAXH = 780; // photo height; the chart's greatest height
const box = en.chartBox || { width: 900, height: 700 };
const ch = Math.min(MAXH, Math.round(900 * box.height / box.width)), cw = Math.round(ch * box.width / box.height);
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
<div class="an" id="t">${MARK}${esc(en.title)}</div>
<div id="c">${photo.reel ? big() : `<img src="${chart}">`}</div>
<div class="an" id="n">${esc(noteText)}</div>
<div class="an" id="e">Link in bio<small>Available in EN · FR · DE · NL · IT</small><small>pistemeter.com</small></div>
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
  fade($('c'), (t - 3.9) / 0.9, null, 80); document.querySelectorAll('.r').forEach((r, i) => { const p = ease((t - 4.2 - i * 0.28) / 0.8); r.style.opacity = p; r.querySelector('i').style.clipPath = 'inset(0 ' + (1 - p) * 100 + '% 0 0)'; }); fade($('n'), (t - 4.5) / 0.7, null, 20); fade($('e'), (t - 6.5) / 0.7, null, 20);
};
</script></body></html>`;

fs.mkdirSync(OUT, { recursive: true });
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'blogreel-'));
const pg = await b.newPage({ viewport: { width: W, height: H } });
await pg.setContent(html); await pg.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
// everything must end above the part Instagram covers (bottom ~380 px): a long title makes the chart smaller
if (photo.reel) { const y = await pg.evaluate(() => window.layout()); if (y > 1570) throw new Error(`${post.slug}: the reel is ${y} px high`); }
else for (let w = cw; await pg.evaluate(() => window.layout()) > 1560 && w > 400; w -= 20) await pg.evaluate(([w, W]) => {
  const c = document.getElementById('c'); c.style.width = `${w + 28}px`; c.style.left = `${(W - w - 28) / 2}px`; c.firstElementChild.style.width = `${w - 22}px`;
}, [w, W]);
// the first second shows the finished chart (owner, 21 Dec 2026: the answer first, never a title card), then the reel plays from the photo
const HK = FPS, N = FPS * DUR + HK;
const only = process.env.STILLS?.split(',').map(s => Math.min(N - 1, Math.round(+s * FPS)));
for (let f = 0; f < N; f++) {
  if (only && !only.includes(f) && f !== HK + Math.round(2.8 * FPS)) continue;
  await pg.evaluate(t => window.render(t), f < HK ? DUR - 0.05 : (f - HK) / FPS);
  await pg.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
await b.close();
fs.copyFileSync(path.join(frames, `f${String(HK + Math.round(2.8 * FPS)).padStart(4, '0')}.jpg`), path.join(OUT, `${NAME}.jpg`));
if (only) for (const f of only) fs.copyFileSync(path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), path.join(OUT, `${NAME}-t${(f / FPS).toFixed(1)}.jpg`));
const ff = only ? { status: 0 } : spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg'),
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '20',
  '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', path.join(OUT, `${NAME}.mp4`)], { stdio: 'inherit' });
fs.rmSync(frames, { recursive: true, force: true });
if (ff.status !== 0) throw new Error('ffmpeg failed');
fs.writeFileSync(path.join(OUT, `${NAME}.json`), JSON.stringify({ generated: new Date().toISOString(), key: post.slug, url: en.url, title: { en: en.title, fr: fr.title }, posted: null, history, caption }, null, 1));
console.log(`blog reel: ${post.slug} (${posts.length - done.size - 1} more after this one)`);
