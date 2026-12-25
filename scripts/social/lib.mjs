// Shared by the Instagram posts (scripts/social/*.mjs): the site's look "piste signs" (flat slate, Sofia Sans, white direction signs, arrow plates
// in the run's colour), the run data, the terrain engine's loader, and the film / still writers (Chromium frames + ffmpeg).
// Rules: no text ever on a map, a 3D view or a photo; Les Sybelles only where a post needs it, like any other area (owner, 21 Dec 2026).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
import { ALL_DOMAINS } from '../../assets/js/config.js';

export const FPS = 30, W = 1080;
export const COLOUR = { green: '#12934b', blue: '#1f6fe0', red: '#e02f34', black: '#000000' };
export const NAME = { green: ['green', 'verte'], blue: ['blue', 'bleue'], red: ['red', 'rouge'], black: ['black', 'noire'] };
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const num = (x, lang = 'en', d = 0) => (+x).toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'de' ? 'de-CH' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
export const tag = s => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
export const LANGS = '🌍 Available in EN · FR · DE · NL · IT';

// ── look ──
const face = (fam, file) => ['latin', 'latin-ext'].map(s => `@font-face{font-family:'${fam}';font-weight:100 1000;src:url(data:font/woff2;base64,${fs.readFileSync(`assets/fonts/${file}-${s}-wght-normal.woff2`).toString('base64')}) format('woff2');${s === 'latin-ext' ? 'unicode-range:U+0100-02BA,U+1E00-1E9F,U+2C60-2C7F' : 'unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212'}}`).join('');
export const FONTS = face('Sofia Sans', 'sofia-sans') + face('Sofia Sans Semi Condensed', 'sofia-sans-semi-condensed');
export const CSS = `${FONTS}
:root{--bg:#11181f;--panel:#1b2530;--ink:#f3f5f6;--ink-2:#b3bec8;--ink-3:#8694a1;--line:#33414e;--snow:#fff;--glacier:#9fd0f2;--rain:#3e8ef7;--sun:#ffc861;--sign:#f3f5f6;--shut:#ffd630;
 --font:'Sofia Sans',sans-serif;--head:'Sofia Sans Semi Condensed','Sofia Sans',sans-serif}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:var(--font);font-variant-numeric:tabular-nums;overflow:hidden;-webkit-font-smoothing:antialiased}
.abs{position:absolute}
.mark{display:flex;align-items:center;gap:14px;font:700 32px/1 var(--head)} .mark svg{width:46px;height:46px;flex:none}
h1{font:800 84px/1 var(--head)} h1 small,.fr{color:var(--ink-2);font-weight:600} h1 small{display:block;font-size:40px;margin-top:12px}
.place{display:inline-block;padding:10px 44px 11px 22px;background:var(--sign);color:#11181f;font:800 38px/1.15 var(--head);white-space:nowrap;clip-path:polygon(0 0,calc(100% - 24px) 0,100% 50%,calc(100% - 24px) 100%,0 100%)}
.plate{display:inline-block;position:relative;background:#fff;clip-path:polygon(0 0,calc(100% - var(--a)) 0,100% 50%,calc(100% - var(--a)) 100%,0 100%);--a:34px;color:#fff;font:800 58px/1.1 var(--head);padding:14px 62px 16px 28px;white-space:nowrap;z-index:0}
.plate::before{content:'';position:absolute;z-index:-1;inset:5px 9px 5px 5px;background:var(--s);clip-path:polygon(0 0,calc(100% - var(--a) + 3px) 0,100% 50%,calc(100% - var(--a) + 3px) 100%,0 100%)}
.plate.s{font-size:38px;padding:8px 44px 9px 18px;--a:24px} .plate.s::before{inset:4px 7px 4px 4px}
.foot{font:500 23px/1.35 var(--font);color:var(--ink-3)}.foot b{font-weight:600;color:var(--ink-2)}
.stat b{display:block;font:800 66px/1 var(--head)} .stat b i{font-style:normal;font-size:36px;font-weight:700;color:var(--ink-2);margin-left:6px} .stat span{display:block;font-size:26px;line-height:1.25;color:var(--ink-2);margin-top:8px}
`;
export const MARK = `<div class="mark"><svg viewBox="0 0 34 34"><rect width="34" height="34" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe3f8"/></svg>Pistemeter</div>`;
export const tidy = n => n.replace(/\s*\.$/, ''); // "Genepy." in OpenStreetMap
export const plate = (colour, text, small) => `<span class="plate${small ? ' s' : ''}" style="--s:${COLOUR[colour]}">${esc(tidy(text))}</span>`;
export const place = text => `<span class="place">${esc(text)}</span>`;

// ── language ── (owner, 24 Dec 2026) English first, then the language of the country the post is about: Italy Italian, France French, Austria and
// Germany German, Switzerland the resort's own. A post about several countries: English only.
const ROMANDY = new Set(['4-vallees', 'crans-montana', 'villars-diablerets', 'grimentz-zinal', 'saint-luc-chandolin', 'leysin', 'anzere']); // French-speaking Swiss areas; the others German, Ticino (none yet) Italian
const country = id => ALL_DOMAINS.find(d => d.id === id)?.country || 'FR';
const southTyrol = id => ALL_DOMAINS.find(d => d.id === id)?.region?.en?.startsWith('South Tyrol'); // German there, Italian in the rest of Italy (owner, 24 Dec 2026)
export const langOf = id => ({ FR: 'fr', IT: southTyrol(id) ? 'de' : 'it', AT: 'de', DE: 'de', LI: 'de', CH: ROMANDY.has(id) ? 'fr' : 'de' })[country(id)] || 'en'; // a country without a rule: English only
export const second = ids => (new Set(ids.map(country)).size === 1 && new Set(ids.map(langOf)).size === 1 ? langOf(ids[0]) : ids.every(id => country(id) === 'IT') ? 'it' : 'en'); // Italian areas in and out of South Tyrol: Italian
export const say = (lang, t, sep = ' · ') => (lang === 'en' ? t.en : `${t.en}${sep}${need(lang, t)}`); // both languages on one line
export const need = (lang, t) => { if (t[lang] == null) throw new Error(`no ${lang} text for: ${t.en}`); return t[lang]; };
export const caption = (lang, t, end) => [...t.en, '', ...(lang === 'en' ? [] : ['—', '', ...need(lang, t), '']), ...end].join('\n');
export const LOCALE = { en: 'en-GB', fr: 'fr-FR', de: 'de-CH', it: 'it-IT' };
export const MEASURED = { en: 'Every run, measured: pistemeter.com, link in bio', fr: 'Toutes les pistes, mesurées : lien en bio', de: 'Alle Pisten, vermessen: Link in der Bio.', it: 'Tutte le piste, misurate: link in bio' };

// ── the resorts' own Instagram accounts ── (owner, 25 Dec 2026) handles.json: area id -> official account(s), taken from the resort's own website or
// its profile, checked 25 Dec 2026; an area without an entry has none we could confirm and is not mentioned. One line above LANGS; `one`: only the first account of each area.
const HANDLES = JSON.parse(fs.readFileSync(new URL('./handles.json', import.meta.url), 'utf8'));
export const handles = (ids, one = false) => [...new Set(ids.flatMap(id => (HANDLES[id.split('/')[0]] || []).slice(0, one ? 1 : 9)))].map(h => `@${h}`);
export const mention = (text, ids, one) => { const h = handles(ids, one); return !h.length || text.includes('\n📍 @') ? text : text.replace(LANGS, `📍 ${h.join(' ')}\n${LANGS}`); };

// ── runs ──
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const DOMS = ALL_DOMAINS;
const SHORT = { 'Skiarea Campiglio Dolomiti di Brenta': 'Skiarea Campiglio', 'Obersaxen Mundaun Val Lumnezia': 'Obersaxen Mundaun', 'Wildkogel-Arena Neukirchen & Bramberg': 'Wildkogel-Arena', 'Ski Juwel Alpbachtal Wildschönau': 'Ski Juwel Alpbachtal', 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn': 'Saalbach-Hinterglemm' };
// short enough for a sign: "Ski Gastein – Schlossalm, Stubnerkogel, Graukogel" -> "Ski Gastein"
export const short = n => SHORT[n] || (n.length > 26 && / [–-] /.test(n) ? n.split(/ [–-] /)[0] : n.length > 26 ? n.replace(/ \(.*\)$/, '') : n);
export const domName = id => short(ALL_DOMAINS.find(x => x.id === id).name);
const cache = {};
export const area = id => (cache[id] ??= (() => {
  const j = read(`${id}/pistes/data/runs.json`), g = read(`${id}/pistes/data/pistes.geojson`), p = read(`${id}/pistes/data/profiles.json`);
  const geo = new Map(); for (const f of g.features) if (f.geometry) geo.set(f.properties.id, { c: f.properties.c, lines: f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates });
  return { id, name: domName(id), runs: j.runs.map(r => ({ ...r, area: id })), resorts: Object.fromEntries(j.resorts.map(r => [r.id, r.name])), geo, profiles: p, lifts: j.lifts, meta: j.meta };
})());
// areas whose run names and colours were matched to the resort's own map: the only ones used where a post names a run and its colour
export const checkedAreas = () => DOMS.map(d => d.id).filter(id => { const r = read(`${id}/pistes/data/runs.json`).runs; return r.length && r.filter(x => x.official).length / r.length > 0.9; });
const R = 6371008.8, rad = Math.PI / 180;
export const dist = (a, b) => { const x = (b[0] - a[0]) * rad * Math.cos((a[1] + b[1]) / 2 * rad), y = (b[1] - a[1]) * rad; return Math.hypot(x, y) * R; };
// the run's line from top to bottom, or null when the pieces do not join into one line of the measured length
export function lineOf(a, r) {
  const g = a.geo.get(r.id); if (!g) return null;
  let out = null;
  for (const l of g.lines) { if (!out) { out = [...l]; continue; } if (dist(out.at(-1), l[0]) > 30) return null; out.push(...l.slice(dist(out.at(-1), l[0]) < 0.5 ? 1 : 0)); }
  let len = 0; for (let i = 1; i < out.length; i++) len += dist(out[i - 1], out[i]);
  return Math.abs(len - r.len) / r.len < 0.04 ? out : null;
}
export const usable = r => r.official && !r.liaison && r.name && r.colour && r.slope?.s100 && !/^\d|park|whoops|boarder|stade|liaison|acc[eè]s/i.test(r.name);

// ── what has been posted or prepared before (never the same run or area twice in a year) ──
export const HISTORY = 'social/history.json';
export const pending = []; // posts of the week being prepared: not yet posted, but not to be repeated either
export const history = () => [...(fs.existsSync(HISTORY) ? read(HISTORY) : []), ...pending];
export const used = kind => new Set(history().filter(h => !kind || h.kind === kind).flatMap(h => h.keys));
export const lately = () => new Set(history().slice(-12).flatMap(h => h.keys).map(k => k.split('/')[0])); // areas shown in the last two weeks or so
// repeatable choice for a date: the same week prepared twice gives the same posts; `salt` gives another one
export function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ── Chromium and ffmpeg ──
export async function browser() {
  const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || '.', 'x.js'))('playwright');
  return chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}
export async function page(b, html, h) {
  const pg = await b.newPage({ viewport: { width: W, height: h } });
  pg.on('pageerror', e => { throw e; }); pg.on('console', m => { if (m.type() === 'error') console.error('page:', m.text()); });
  await pg.route('https://pistemeter.local/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html })); // a real origin: the terrain tiles need CORS
  await pg.goto('https://pistemeter.local/'); await pg.evaluate(() => document.fonts.ready);
  if (await pg.evaluate(() => 'ready' in window)) await pg.waitForFunction(() => window.ready === true || window.ready instanceof Error || typeof window.ready === 'string', null, { timeout: 300000 });
  const err = await pg.evaluate(() => (typeof window.ready === 'string' ? window.ready : null)); if (err) throw new Error(err);
  await overflow(pg); return pg;
}
// text cut by the edge or running out of its box stops the post instead of going online
async function overflow(pg) {
  const bad = await pg.evaluate(() => [...document.querySelectorAll('[data-fit]')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth - 20).concat([...document.querySelectorAll('.foot')].filter(e => e.getBoundingClientRect().bottom > innerHeight - 10)).map(e => e.textContent.trim().slice(0, 60)));
  if (bad.length) throw new Error(`text does not fit: ${bad.join(' | ')}`);
}
export async function still(pg, file, h) {
  for (let i = 0; ; i++) try { await pg.screenshot({ path: file, timeout: 180000, type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: W, height: h } }); return; } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 5000)); }
}
// a silent MP4 from window.render(t); the cover is the frame at `cover` seconds
// hook: a time whose frame holds the answer (the number, the finished map): the reel opens on it for 1 s, then plays from the start
// (owner, 21 Dec 2026: the first second shows the answer, never a title card)
export async function film(pg, file, h, dur, cover, hook = null) {
  const HK = hook == null ? 0 : FPS, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), N = Math.round(dur * FPS) + HK, only = process.env.STILLS ? new Set(process.env.STILLS.split(',').map(s => Math.min(N - 1, Math.round(+s * FPS)))) : null;
  for (let f = 0; f < N; f++) {
    if (only && !only.has(f)) continue;
    await pg.evaluate(t => window.render(t), f < HK ? hook : (f - HK) / FPS);
    const out = only ? file.replace(/\.mp4$/, `-t${(f / FPS).toFixed(1)}.jpg`) : path.join(dir, `f${String(f).padStart(4, '0')}.jpg`);
    await pg.screenshot({ path: out, timeout: 180000, type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: W, height: h } });
  }
  if (cover != null) { await pg.evaluate(t => window.render(t), cover); await still(pg, file.replace(/\.mp4$/, '.jpg'), h); }
  if (!only) {
    const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
      '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '21', '-maxrate', '6M', '-bufsize', '12M', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', file], { stdio: 'inherit' });
    if (ff.status !== 0) throw new Error(`ffmpeg failed: ${file}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
