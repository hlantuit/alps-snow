// The major mountains: always named on every map whose view they fall in (owner, 17 Dec 2026: "don't overdo it", so do
// not add any). Same list as the printed ski atlas (ski-atlas-book/data/major_peaks.json), positions and heights
// checked against OpenStreetMap. `also`: the second name, on the other side of the border.
export const MAJOR_PEAKS = [
  { name: 'Mont Blanc', also: 'Monte Bianco', lon: 6.8652, lat: 45.8326, z: 4806 },
  { name: 'Grandes Jorasses', lon: 6.9886, lat: 45.8689, z: 4208 },
  { name: 'Matterhorn', also: 'Cervino', lon: 7.6586, lat: 45.9764, z: 4478 },
  { name: 'Monte Rosa', lon: 7.8669, lat: 45.9369, z: 4634 },
  { name: 'Eiger', lon: 8.0053, lat: 46.5776, z: 3967 },
  { name: 'Jungfrau', lon: 7.9625, lat: 46.5369, z: 4158 },
  { name: 'Barre des Écrins', lon: 6.3597, lat: 44.9222, z: 4102 },
  { name: 'La Meije', lon: 6.3083, lat: 45.0047, z: 3983 },
  { name: 'Monviso', lon: 7.0917, lat: 44.6675, z: 3841 },
  { name: 'Gran Paradiso', lon: 7.2669, lat: 45.5178, z: 4061 },
  { name: 'Piz Bernina', lon: 9.9081, lat: 46.3822, z: 4049 },
  { name: 'Ortler', also: 'Ortles', lon: 10.5447, lat: 46.5089, z: 3905 },
  { name: 'Marmolada', lon: 11.8506, lat: 46.4344, z: 3343 },
  { name: 'Tre Cime', also: 'Drei Zinnen', lon: 12.3028, lat: 46.6186, z: 2999 },
  { name: 'Grossglockner', lon: 12.6939, lat: 47.0742, z: 3798 },
  { name: 'Zugspitze', lon: 10.9853, lat: 47.4211, z: 2962 },
  { name: 'Dachstein', lon: 13.6061, lat: 47.4753, z: 2995 },
];

// Labels on a resort map (basemap.js). `bounds` = [w, s, e, n] the map can show, `fmt` formats the height. A major
// peak's label is never hidden: a summit or lift-top label it collides with goes instead (a neighbouring top such as
// Punta Rocca on the Marmolada) and comes back when zooming in makes room; village names stay. When the summit is in
// view but its name would be cut by the map's edge or by a side panel or the map's buttons, the name moves into the open.
export function labelMajorPeaks(map, [w, s, e, n], fmt) {
  const peaks = MAJOR_PEAKS.filter(p => p.lon > w && p.lon < e && p.lat > s && p.lat < n);
  if (!peaks.length) return () => {};
  const marks = peaks.map(p => {
    const el = document.createElement('div'); el.className = 'map-label peak major'; el.setAttribute('aria-hidden', 'true');
    const t = document.createElement('div'), name = document.createElement('div'), z = document.createElement('div');
    name.className = 'n'; name.textContent = p.also ? `${p.name} · ${p.also}` : p.name; z.className = 'z'; z.textContent = `${fmt(p.z)} m`;
    t.append(name, z); el.append(t);
    new window.maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(map);
    return { p, t };
  });
  const EDGE = 6, hit = (a, b) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
  const place = () => {
    const box = map.getContainer().getBoundingClientRect(); if (!box.width) return;
    const panels = [...(map.getContainer().closest('.hero')?.querySelectorAll('.map-panel, .map-btns .btn, .maplibregl-ctrl-group') || [])].map(x => x.getBoundingClientRect());
    const taken = marks.map(({ p, t }) => {
      t.style.transform = '';
      const at = map.project([p.lon, p.lat]), r = t.getBoundingClientRect();
      if (at.x < 0 || at.x > box.width || at.y < 0 || at.y > box.height) return r;
      const X = box.left + at.x, Y = box.top + at.y; let left = box.left, right = box.right;
      for (const q of panels) if (hit(q, r) && !(X > q.left && X < q.right && Y > q.top && Y < q.bottom)) { if (q.right <= X) left = Math.max(left, q.right); else if (q.left >= X) right = Math.min(right, q.left); }
      const dx = Math.max(0, left + EDGE - r.left) - Math.max(0, r.right - right + EDGE), dy = Math.max(0, box.top + EDGE - r.top);
      if (dx || dy) t.style.transform = `translate(${dx}px, ${dy}px)`;
      return t.getBoundingClientRect();
    });
    for (const el of map.getContainer().querySelectorAll('.map-label:not(.major):not(.village)'))
      el.style.visibility = taken.some(r => hit(r, el.getBoundingClientRect())) ? 'hidden' : '';
  };
  map.on('zoomend', place); map.on('moveend', place); map.on('idle', place);
  return place;
}
