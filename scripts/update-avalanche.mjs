// Avalanche danger per warning region, from the national services' open CAAML bulletins, into data/avalanche.json:
// { fetched, regions: { '<regionID>': { level, sub, levelHigh, bound, validFrom, validTo, provider } } }.
// The villages name their region in `ava: { region, provider }` (assets/js/areas/*.js). France has no open CAAML
// feed here: its pages keep the Météo-France level relayed by the resort's Lumiplan report (resort.json).
// Providers: slf (Switzerland, WSL Institute for Snow and Avalanche Research SLF, CC BY 4.0); eaws (the EAWS members'
// CAAMLv6 bulletins mirrored by avalanche.report, one file per region prefix and day, e.g. AT-07 = Tirol, CC BY 4.0).
// Run from the domain folder (<domain>/), hourly in update-data.yml.
import { getJSON, log, writeJSON } from './common.mjs';
import { DOMAIN_INFO } from '../assets/js/config.js';
import { AREA_IDS } from '../assets/js/areas/index.js';
import { avaOpen } from '../assets/js/ava-open.js';
import fs from 'node:fs';

const LEVEL = { low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5 };
// one CAAML bulletin -> the region entries it covers
function fromCaaml(b, provider) {
  const r = (b.dangerRatings || []).map(d => ({ level: LEVEL[d.mainValue] || null, sub: d.customData?.CH?.subdivision || null,
    bound: d.elevation?.lowerBound ?? d.elevation?.upperBound ?? null, above: d.elevation?.lowerBound !== undefined, period: d.validTimePeriod }))
    .filter(d => d.level && (!d.period || d.period === 'all_day' || d.period === 'earlier'));
  if (!r.length) return [];
  const high = r.find(d => d.bound !== null && d.above), low = r.find(d => d.bound !== null && !d.above);
  const level = high && low ? low.level : Math.max(...r.map(d => d.level));
  const e = { level, sub: (r.find(d => d.level === level) || {}).sub, levelHigh: high && low ? high.level : null, bound: high && low ? +high.bound || null : null,
    validFrom: b.validTime?.startTime || null, validTo: b.validTime?.endTime || null, provider };
  return (b.regions || []).map(x => [x.regionID, e]);
}
const PROVIDERS = {
  slf: async () => (await getJSON('https://aws.slf.ch/api/bulletin/caaml/en/json')).bulletins.flatMap(b => fromCaaml(b, 'slf')),
  // a day's file is valid from 16 UTC the day before to 16 UTC that day; the next day's appears around 16 UTC:
  // take the newest file already in force
  async eaws(regions) {
    const out = [];
    // file per region prefix: AT-07, IT-23 …; South Tyrol and Trentino have three parts (IT-32-BZ, IT-32-TN)
    for (const prefix of new Set(regions.map(r => (r.match(/^IT-32-(BZ|TN)/) || [r.split('-').slice(0, 2).join('-')])[0]))) {
      for (const dd of [1, 0, -1]) {
        const day = new Date(Date.now() + dd * 864e5).toISOString().slice(0, 10);
        const j = await getJSON(`https://static.avalanche.report/eaws_bulletins/${day}/${day}-${prefix}.json`, { tries: 1 }).catch(() => null);
        const bs = (j?.bulletins || []).filter(b => !b.validTime?.startTime || Date.parse(b.validTime.startTime) <= Date.now());
        if (bs.length) { out.push(...bs.flatMap(b => fromCaaml(b, 'eaws'))); log(prefix, 'bulletin of', day); break; }
      }
    }
    return out;
  },
};

// the regions this domain's villages need
const mod = await import(`../assets/js/areas/${DOMAIN_INFO.id}.js`);
if (!AREA_IDS.includes(DOMAIN_INFO.id)) throw new Error(`unknown domain ${DOMAIN_INFO.id}`);
const named = Object.values(mod.RESORTS).map(r => r.ava).filter(a => a?.region && PROVIDERS[a.provider]), want = named.filter(a => avaOpen(a.region));
// services without an open licence: no level is kept, and one saved earlier is emptied
if (named.length && !want.length) { if (fs.existsSync('data/avalanche.json')) writeJSON('data/avalanche.json', { fetched: new Date().toISOString(), regions: {} }); log('no open licence for', named[0].region, ': no level kept'); process.exit(0); }
if (!want.length) { log('no avalanche region with an open bulletin here'); process.exit(0); }
const regions = {};
for (const p of new Set(want.map(a => a.provider))) {
  const all = Object.fromEntries(await PROVIDERS[p](want.filter(a => a.provider === p).map(a => a.region)));
  for (const a of want.filter(a => a.provider === p)) {
    if (all[a.region]) { regions[a.region] = all[a.region]; log(a.region, JSON.stringify(all[a.region])); } else log('::warning::', p, 'has no bulletin for', a.region);
  }
}
if (!Object.keys(regions).length) { log('::warning:: no region found: data/avalanche.json kept'); process.exit(0); }
writeJSON('data/avalanche.json', { fetched: new Date().toISOString(), regions });
