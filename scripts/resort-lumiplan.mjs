// Resort snow report from the Lumiplan bulletin a resort publishes (DOMAIN.report.station in its area file; La Clusaz) (server-rendered HTML, no robots.txt on
// bulletinv3.lumiplan.pro; laclusaz.com's own widgets are built from the same feed). Per measuring point (Col Balme
// 2,500 m, Bergerie 1,800 m, La Clusaz 1,040 m): snow depth, snow quality, last snowfall and its date, and the
// avalanche danger level (European scale, copied from Météo-France's BERA, massif Aravis).
// Written to data/resort.json; on any parsing doubt the old file is kept.
// Open runs are not parsed yet: the run list is empty until the resort opens (12 Dec 2026), so its layout is unknown.
import fs from 'node:fs';
import { DOMAIN_INFO, SITE } from '../assets/js/config.js';
const OUT = process.env.RESORT_OUT || 'data/resort.json';

const URL = `https://bulletinv3.lumiplan.pro/bulletin.php?station=${encodeURIComponent(process.env.LUMIPLAN_STATION || (SITE.report || DOMAIN_INFO.report).station)}&lang=fr&isSoir=false`;
const log = (...a) => console.log('[resort]', ...a);

const r = await fetch(URL, { headers: { 'User-Agent': 'alps-snow (personal snow dashboard)' } });
if (!r.ok) { log('HTTP', r.status); process.exit(1); }
const html = await r.text();
const ent = s => s.replace(/&#0?39;|&rsquo;|&#8217;/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;|&#160;/g, ' ').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è').replace(/&agrave;/g, 'à');
const lines = ent(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '\n'))
  .split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);

const updated = (() => { const l = lines.find(x => /^Mis à jour le/.test(x)); const m = l && l.match(/(\d\d)\/(\d\d)\/(\d{4}) à (\d\d):(\d\d)/); return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}` : null; })();

// Measuring points: "<name>", "- <z> m", [weather lines], ["<depth> cm", "<quality>"], ["<freezing level> m"],
// ["<last snowfall> cm", "<dd/mm/yyyy>"], ["<risk>", "/5"]. Each point is read as one segment up to the next "- <z> m"
// line. The snowfall date anchors the last snowfall (the "cm" just before it); a depth is a "cm" before that one. A
// point that shows only a last snowfall (Chamonix village) has no depth; it never takes the snowfall as its depth.
const CM = /^(\d+)\s*cm$/, DATE = /^\d\d\/\d\d\/\d{4}$/, POINT = /^-\s*(\d{3,4})\s*m$/;
const stations = [];
for (let i = 0; i < lines.length - 1; i++) {
  const z = lines[i + 1].match(POINT); if (!z) continue;
  let end = i + 2; while (end < lines.length && end < i + 24 && !POINT.test(lines[end + 1] || '') && !/^Prévisions/.test(lines[end])) end++;
  // the segment ends before the next point's name (the line just above its "- z m"): an empty point must not take
  // that name as its snow quality (Praz de Lys: "Centre station")
  const seg = lines.slice(i + 2, POINT.test(lines[end + 1] || '') ? end : end + 1); const stop = seg.findIndex(x => /^(Prévisions|Bulletin)/.test(x)); if (stop >= 0) seg.length = stop;
  const cms = seg.map((x, k) => CM.test(x) ? k : -1).filter(k => k >= 0);
  const d = seg.findIndex(x => DATE.test(x));
  let total = null, fresh = null, tk = -1;
  if (d >= 0) {
    const before = cms.filter(k => k < d);
    if (before.length) fresh = +seg[before.at(-1)].match(CM)[1];
    if (before.length > 1) { tk = before[0]; total = +seg[tk].match(CM)[1]; }
  } else if (cms.length) { tk = cms[0]; total = +seg[tk].match(CM)[1]; }
  const q = tk >= 0 ? seg[tk + 1] : null;
  const quality = q && /^[A-Za-zÀ-ÿ' ]{3,30}$/.test(q) ? q : null; // a snow quality word (Fraîche, Dure, Absence de neige…), not the next line's text
  const r = seg.findIndex((x, k) => /^[1-5]$/.test(x) && seg[k + 1] === '/5');
  if (total === null && fresh === null && r < 0) continue;
  // an empty placeholder (Méribel's "Altitude 2952 m": 0 cm, no quality, no snowfall date, no danger level) is no reading
  if (!total && !quality && d < 0 && r < 0) continue;
  stations.push({ name: lines[i], z: +z[1], total, quality, lastSnowfall: fresh, lastSnowfallDate: d >= 0 ? seg[d] : null, avalancheLevel: r >= 0 ? +seg[r] : null });
}

// a point whose last snowfall is over 150 days old is last season's figure, left in the bulletin before opening
// (Vars: November 2024, Les 2 Alpes: June 2026, in December 2026): dropped. With no current point the old file is kept (and goes stale).
const DAY = 86400000;
const age = s => { const m = s.lastSnowfallDate && s.lastSnowfallDate.match(/(\d\d)\/(\d\d)\/(\d{4})/); return m ? (Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1])) / DAY : 0; };
const stale = stations.filter(s => age(s) > 150);
if (stale.length) { log('last season’s figures dropped:', stale.map(s => `${s.name} (${s.lastSnowfallDate})`).join(', ')); stations.splice(0, stations.length, ...stations.filter(s => age(s) <= 150)); }
const ok = stations.length >= 1 && stations.some(s => s.total !== null || s.avalancheLevel !== null);
if (!ok) { log(`could not parse the report: ${OUT} left unchanged`); log(lines.slice(0, 60).join(' | ')); process.exit(1); }
const out = { fetched: new Date().toISOString(), updated, source: URL, stations, pistes: {} };
fs.mkdirSync(OUT.replace(/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
log(JSON.stringify(out));
