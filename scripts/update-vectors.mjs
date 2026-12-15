// Monthly: buildings and lifts -> data/buildings.geojson, data/lifts.geojson, and pistes -> data/pistes.geojson.
// France: IGN BD TOPO (WFS). Elsewhere: OpenStreetMap (Overpass): aerialway ways and building outlines.
// Lifts { n: name, k: kind (BD TOPO "nature" words, OSM aerialway mapped to them) }; buildings { h: height m, u: use }.
import { getJSON, log, writeJSON, sleep } from './common.mjs';
import { DOMAIN_INFO, COUNTRY } from '../assets/js/config.js';
const BBOX = DOMAIN_INFO.bbox; // the domain's box (assets/js/areas/<domain>.js)
const B = `${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e}`;
const round = c => (Array.isArray(c[0]) ? c.map(round) : [+c[0].toFixed(5), +c[1].toFixed(5)]);

async function wfsAll(type, props) {
  const feats = []; let start = 0;
  for (;;) {
    const u = `https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${type}&SRSNAME=EPSG:4326&BBOX=${B},urn:ogc:def:crs:EPSG::4326&OUTPUTFORMAT=application/json&COUNT=5000&STARTINDEX=${start}${props ? '&PROPERTYNAME=' + props : ''}`;
    const j = await getJSON(u); feats.push(...j.features);
    if (j.features.length < 5000) break; start += 5000; await sleep(1000);
  }
  return feats;
}

// Public Overpass servers (often overloaded; overpass-api.de may refuse an IP that downloaded a lot): each in turn,
// a few rounds with pauses. null when all fail (the previous files are then kept).
const EP = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
async function overpass(q, rounds = 3) {
  for (let k = 0; k < rounds; k++) {
    for (const ep of EP) {
      try {
        const r = await fetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'alps-snow (open data pipeline)' }, signal: AbortSignal.timeout(240000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json(); log('overpass', ep, j.elements.length, 'elements'); return j;
      } catch (e) { log('overpass failed at', ep, e.message); }
    }
    if (k < rounds - 1) await sleep(30000 * (k + 1));
  }
  return null;
}
const line = e => e.geometry.map(g => [+g.lon.toFixed(5), +g.lat.toFixed(5)]);
const KIND = { chair_lift: 'Télésiège', mixed_lift: 'Télémix', gondola: 'Télécabine', cable_car: 'Téléphérique', funicular: 'Funiculaire',
  drag_lift: 'Téléski', 't-bar': 'Téléski', 'j-bar': 'Téléski', platter: 'Téléski', rope_tow: 'Téléski', magic_carpet: 'Tapis', zip_line: 'Tyrolienne' };

if (COUNTRY === 'FR') {
  try {
    const b = await wfsAll('BDTOPO_V3:batiment', 'geometrie,hauteur,nombre_d_etages,usage_1');
    writeJSON('data/buildings.geojson', { type: 'FeatureCollection', features: b.filter(f => f.geometry).map(f => ({ type: 'Feature', geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) }, properties: { h: f.properties.hauteur || (f.properties.nombre_d_etages ? f.properties.nombre_d_etages * 3 : 6), u: f.properties.usage_1 || null } })) });
  } catch (e) { log('buildings failed', e); }
  try {
    const l = await wfsAll('BDTOPO_V3:transport_par_cable');
    writeJSON('data/lifts.geojson', { type: 'FeatureCollection', features: l.filter(f => f.geometry).map(f => ({ type: 'Feature', geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) }, properties: { n: f.properties.toponyme || null, k: f.properties.nature || null } })) });
  } catch (e) { log('lifts failed', e); }
} else {
  const j = await overpass(`[out:json][timeout:180];(way["aerialway"]["aerialway"!~"^(pylon|station|goods|explosive|avalanche|service|proposed|planned|construction|abandoned|disused|demolished|dismantled|razed|removed|no)$"](${B});way["building"](${B}););out tags geom;`);
  if (!j) log('::warning:: Overpass unavailable: lifts and buildings kept');
  else {
    const ways = j.elements.filter(e => e.type === 'way' && e.geometry?.length > 1);
    const lifts = ways.filter(e => e.tags?.aerialway).map(e => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: line(e) },
      properties: { n: e.tags.name || null, k: KIND[e.tags.aerialway] || e.tags.aerialway } }));
    const h = t => { const m = parseFloat(t.height); if (m > 0 && m < 300) return Math.round(m); const lv = parseFloat(t['building:levels']); return lv > 0 ? Math.round(lv * 3 + 2) : 6; };
    const buildings = ways.filter(e => e.tags?.building && !e.tags.aerialway).map(e => {
      const c = line(e); if (c.length < 4) return null;
      if (c[0][0] !== c.at(-1)[0] || c[0][1] !== c.at(-1)[1]) c.push(c[0]);
      return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [c] }, properties: { h: h(e.tags), u: e.tags.building === 'yes' ? null : e.tags.building } };
    }).filter(Boolean);
    if (lifts.length) writeJSON('data/lifts.geojson', { type: 'FeatureCollection', features: lifts }); else log('::warning:: no lift in OSM here: lifts kept');
    if (buildings.length) writeJSON('data/buildings.geojson', { type: 'FeatureCollection', features: buildings });
  }
}

const p = await overpass(`[out:json][timeout:90];way["piste:type"="downhill"](${B});out geom tags;`, 2);
const feats = (p?.elements || []).filter(e => e.geometry).map(e => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: e.geometry.map(g => [+g.lon.toFixed(6), +g.lat.toFixed(6)]) }, properties: { d: e.tags['piste:difficulty'] || '', n: e.tags.name || '' } }));
if (feats.length) writeJSON('data/pistes.geojson', { type: 'FeatureCollection', features: feats });
