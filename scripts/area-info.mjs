// Prints the domain's settings the Python scripts need, as JSON: id, bbox, snowAoi (W, S, E, N), and the first village's
// position. The domain is the folder this runs from (<domain>/), or env DOMAIN. Usage: node scripts/area-info.mjs
const { DOMAIN_INFO: D, SITE } = await import('../assets/js/config.js');
const b = D.bbox;
console.log(JSON.stringify({ id: D.id, bbox: b, snowAoi: D.snowAoi || [b.w, b.s, b.e, b.n], lat: SITE.lat, lon: SITE.lon }));
