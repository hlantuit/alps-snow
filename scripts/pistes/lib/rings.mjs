// The closed outer rings [[lon, lat], ...] of an OSM way or multipolygon relation. The outline of a relation is often drawn as several lines:
// they are joined end to end. (Until 31 Dec 2026 each line was taken for a ring of its own, and half of Alta Badia counted as Arabba.)
export function ringsOf(e) {
  const pts = g => g.filter(Boolean).map(p => [p.lon, p.lat]), same = (a, b) => a[0] === b[0] && a[1] === b[1];
  if (e.type === 'way') return [pts(e.geometry)];
  const left = (e.members || []).filter(m => m.type === 'way' && m.geometry && (m.role === 'outer' || !m.role)).map(m => pts(m.geometry)).filter(l => l.length > 1), rings = [];
  while (left.length) {
    let r = left.shift();
    for (let i; !same(r[0], r.at(-1)) && (i = left.findIndex(l => same(l[0], r.at(-1)) || same(l.at(-1), r.at(-1)))) >= 0;) {
      const l = left.splice(i, 1)[0]; r = r.concat((same(l[0], r.at(-1)) ? l : l.reverse()).slice(1));
    }
    if (r.length > 3) rings.push(r); // a ring with a gap is closed by a straight line
  }
  return rings;
}
