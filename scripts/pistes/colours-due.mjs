// The areas where a colour of colours.json is not in the runs data yet, one line of ids: update-pistes.yml rebuilds only these when the list or this file changes (to start it again without a new colour, change this line: 31 Dec 2026, second time).
import fs from 'node:fs';
const all = JSON.parse(fs.readFileSync(new URL('./colours.json', import.meta.url), 'utf8'));
console.log(Object.entries(all).filter(([d, fixes]) => {
  const runs = JSON.parse(fs.readFileSync(new URL(`../../${d}/pistes/data/runs.json`, import.meta.url), 'utf8')).runs;
  return fixes.some(f => runs.some(r => r.colour === f.was && f.ways.every(w => (r.osm || []).includes(w))));
}).map(([d]) => d).join(' '));
