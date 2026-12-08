// Resort snow report from the Lumiplan bulletin a resort publishes (DOMAIN.report.station in its area file; La Clusaz) (server-rendered HTML, no robots.txt on
// bulletinv3.lumiplan.pro; laclusaz.com's own widgets are built from the same feed). Per measuring point (Col Balme
// 2,500 m, Bergerie 1,800 m, La Clusaz 1,040 m): snow depth, snow quality, last snowfall and its date, and the
// avalanche danger level (European scale, copied from Météo-France's BERA, massif Aravis).
// Written to data/resort.json; on any parsing doubt the old file is kept.
// Open runs are not parsed yet: the run list is empty until the resort opens (12 Dec 2026), so its layout is unknown.
import fs from 'node:fs';
import { DOMAIN_INFO, SITE } from '../assets/js/config.js';
const OUT = process.env.RESORT_OUT || 'data/resort.json';

const URL = `https://bulletinv3.lumiplan.pro/bulletin.php?station=${encodeURIComponent((SITE.report || DOMAIN_INFO.report).station)}&lang=fr&isSoir=false`;
const log = (...a) => console.log('[resort]', ...a);

const r = await fetch(URL, { headers: { 'User-Agent': 'alps-snow (personal snow dashboard)' } });
if (!r.ok) { log('HTTP', r.status); process.exit(1); }
const html = await r.text();
const ent = s => s.replace(/&#0?39;|&rsquo;|&#8217;/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;|&#160;/g, ' ').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à');
const lines = ent(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '\n'))
  .split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);

const updated = (() => { const l = lines.find(x => /^Mis à jour le/.test(x)); const m = l && l.match(/(\d\d)\/(\d\d)\/(\d{4}) à (\d\d):(\d\d)/); return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}` : null; })();

// Measuring points: "<name>", "- <z> m", [weather], "<depth> cm", "<quality>", "<last snowfall> cm", "<dd/mm/yyyy>", "<risk>", "/5"
const stations = [];
for (let i = 0; i < lines.length - 1; i++) {
  const z = lines[i + 1].match(/^-\s*(\d{3,4})\s*m$/); if (!z) continue;
  const name = lines[i]; let j = i + 2;
  while (j < lines.length && !/^\d+\s*cm$/.test(lines[j]) && !/^-\s*\d{3,4}\s*m$/.test(lines[j]) && j < i + 14) j++;
  if (!/^\d+\s*cm$/.test(lines[j] || '')) continue;
  const total = parseInt(lines[j], 10); const quality = lines[j + 1] && !/cm$/.test(lines[j + 1]) ? lines[j + 1] : null;
  let k = quality ? j + 2 : j + 1;
  const fresh = /^\d+\s*cm$/.test(lines[k] || '') ? parseInt(lines[k++], 10) : null;
  const date = /^\d\d\/\d\d\/\d{4}$/.test(lines[k] || '') ? lines[k++] : null;
  const level = /^[1-5]$/.test(lines[k] || '') && lines[k + 1] === '/5' ? +lines[k] : null;
  stations.push({ name, z: +z[1], total, quality, lastSnowfall: fresh, lastSnowfallDate: date, avalancheLevel: level });
}

const ok = stations.length >= 1 && stations.some(s => s.total !== null || s.avalancheLevel !== null);
if (!ok) { log(`could not parse the report: ${OUT} left unchanged`); log(lines.slice(0, 60).join(' | ')); process.exit(1); }
const out = { fetched: new Date().toISOString(), updated, source: URL, stations, pistes: {} };
fs.mkdirSync(OUT.replace(/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
log(JSON.stringify(out));
