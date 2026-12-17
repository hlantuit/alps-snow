// Offline render test: serves the site, answers IGN requests with fixtures, visits every page (FR and EN)
// and reports console errors. Usage: node tests/run.mjs [root=.] [outdir=shots]   env: VW, VH, LIVE=<url> (test a live site),
// TEXT=1 (also write each page's text to <outdir>/<lang>-<page>.txt, to diff a refactor)
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(require('node:child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import * as F from './fixtures.mjs';
import { terrariumPng } from '../meteo/fixtures.mjs';
const root = path.resolve(process.argv[2] || '.');
const out = process.argv[3] || 'shots'; fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.geojson': 'application/json', '.png': 'image/png' };
const live = process.env.LIVE;
const srv = live ? null : http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(8766);
const AREA = process.env.AREA || 'la-clusaz';
// pages are built by scripts/build-pages.mjs: /<area>/pistes/ (FR), /en/<area>/pistes/ (EN); LIVE = the site root URL
const base = (lang = 'fr') => `${live || 'http://localhost:8766/'}${lang === 'fr' ? '' : lang + '/'}${AREA}/pistes/`;
// the village page holds the runs tools (#/classements ...) and the run panel (#/piste/<id>); env VILLAGE, default the area's first
const VILLAGE = process.env.VILLAGE || (await import('../../assets/js/config.js')).ALL_DOMAINS.find(d => d.id === AREA).villages[0].id;
const village = (lang = 'fr') => `${live || 'http://localhost:8766/'}${lang === 'fr' ? '' : lang + '/'}${VILLAGE}/`;
const dataDir = path.join(root, AREA, 'pistes', 'data');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// fake GPS fix in the middle of the longest run, to test the "locate me" pill
const longest = JSON.parse(fs.readFileSync(path.join(dataDir, 'runs.json'))).runs.filter(r => !r.liaison && r.name).sort((a, b) => b.len - a.len)[0];
const lf = JSON.parse(fs.readFileSync(path.join(dataDir, 'pistes.geojson'))).features.find(f => f.properties.id === longest.id);
const lline = lf.geometry.coordinates.sort((a, b) => b.length - a.length)[0]; const [glon, glat] = lline[Math.floor(lline.length / 2)];
const ctx = await browser.newContext({ viewport: { width: +(process.env.VW || 1400), height: +(process.env.VH || 900) }, geolocation: { longitude: glon, latitude: glat, accuracy: 15 }, permissions: ['geolocation'] });
const page = await ctx.newPage();
const errors = []; const misses = new Set();
// BLOCK=all|id1,id2: those ski areas' files (assets/js/areas/<id>.js) answer 503, 'all' = every area but the page's own; BLOCK_ONCE=id: 503 on the first request only
const areaFiles = []; const block = (process.env.BLOCK || '').split(',').filter(Boolean), once = new Set((process.env.BLOCK_ONCE || '').split(',').filter(Boolean));
const blocked = async id => once.delete(id) || block.includes(id) || (block[0] === 'all' && id !== await page.evaluate(() => document.documentElement.dataset.domain));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', e => errors.push('[pageerror] ' + e.message));
page.on('response', r => { if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url().slice(0, 140)}`); });
if (!live) await page.route('**/*', async route => {
  const url = route.request().url();
  const area = url.match(/\/assets\/js\/areas\/(.+)\.js/)?.[1];
  if (area && area !== 'index') { areaFiles.push(area); if (await blocked(area)) return route.fulfill({ status: 503, body: '' }); }
  if (url.startsWith('http://localhost:8766')) return route.continue();
  if (url.includes('data.geopf.fr/wms-r')) return route.fulfill({ status: 200, contentType: 'image/geotiff', headers: { 'access-control-allow-origin': '*' }, body: F.geotiff(url) });
  if (url.includes('tiles.mapterhorn.com')) return route.fulfill({ status: 200, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: terrariumPng });
  if (url.includes('data.geopf.fr/wmts') || url.includes('wmts.geo.admin.ch') || url.includes('maps.wien.gv.at')) return route.fulfill({ status: 200, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: F.transparentPng });
  if (url.includes('gc.zgo.at') || url.includes('goatcounter.com')) return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); // visit counter: not part of the test
  misses.add(url.slice(0, 120)); return route.fulfill({ status: 404, body: '' });
});
const run = JSON.parse(fs.readFileSync(path.join(dataDir, 'runs.json'))).runs.filter(r => !r.liaison && r.name).sort((a, b) => b.len - a.len)[0];
// a run has its own page (/<area>/pistes/<id>/); old links #/piste/<id> and #/<view> of the runs page lead to the village page
const pages = [['home', ''], ['run', encodeURIComponent(run.id) + '/'], ['run-old', '#/piste/' + run.id], ['rankings', '#/classements'], ['rankings-sun', '#/classements?t=sunny&c=blue'], ['routes', '#/itineraires'], ['resorts', '#/stations?r=balme'], ['compare', '#/comparer'], ['finder', '#/trouver'], ['method', '#/methode']];
for (const lang of (process.env.LANGS || 'fr,en').split(',')) { // env LANGS=fr,en,de,it,nl
  for (const [name, hash] of pages) {
    await page.goto((hash.startsWith('#') && name !== 'run-old' ? village(lang) : base(lang)) + hash, { waitUntil: 'load' });
    await page.waitForTimeout(+(process.env.WAIT || (name === 'home' || name === 'routes' || name.startsWith('run') ? 5000 : 1500)));
    const h1 = await page.evaluate(() => (document.querySelector('#run-panel:not([hidden]) h1') || document.querySelector('#app h1, #app h2'))?.textContent || '(no heading)');
    console.log(lang, name.padEnd(13), h1.slice(0, 70).padEnd(50), page.url().replace(/^https?:\/\/[^/]+/, ''));
    if (process.env.TEXT) fs.writeFileSync(`${out}/${lang}-${name}.txt`, await page.evaluate(() => [document.title, document.body.innerText].join('\n')));
    if ((lang === 'fr' || name === 'run') && page.url().includes('/pistes/')) await page.screenshot({ path: `${out}/${lang}-${name}.png`, fullPage: true, timeout: 60000 });
  }
}
// from a run page, the menu must open the village page's section, and EN must keep the run
await page.goto(base() + encodeURIComponent(run.id) + '/', { waitUntil: 'load' }); await page.waitForTimeout(2500);
await page.click('#nav a[href$="#runs"]'); await page.waitForTimeout(6000);
console.log('NAV from run ->', page.url().replace(/^https?:\/\/[^/]+/, ''), '| runs section at', await page.evaluate(() => Math.round(document.querySelector('#runs').getBoundingClientRect().top)), 'px');
await page.goto(base() + encodeURIComponent(run.id) + '/', { waitUntil: 'load' }); await page.waitForTimeout(1500);
await page.click('.langs summary'); await page.click('.langs a[data-lang="en"]'); await page.waitForTimeout(3000);
console.log('LANG from run ->', page.url().replace(/^https?:\/\/[^/]+/, ''), '|', await page.$eval('h1', e => e.textContent).catch(() => '(no h1)'));
await page.goto(base(), { waitUntil: 'load' }); await page.waitForTimeout(4000);
await page.click('.maplibregl-ctrl-geolocate').catch(e => errors.push('[locate] no button: ' + e.message)); await page.waitForTimeout(2500);
console.log('LOCATE expected', longest.name, '->', await page.$eval('.here', e => (e.hidden ? '(hidden) ' : '') + e.textContent).catch(() => '(no pill)'));
await page.screenshot({ path: `${out}/locate.png` });
if (process.env.PROBE) console.log('PROBE', await page.evaluate(process.env.PROBE));
console.log(`AREA FILES: ${areaFiles.length} requests, ${new Set(areaFiles).size} files`);
console.log('ERRORS:\n' + [...new Set(errors)].slice(0, 40).join('\n')); console.log('MISSES:\n' + [...misses].join('\n'));
await browser.close(); srv?.close();
