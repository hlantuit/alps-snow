// Fresh snow measured by hand on a snow board, once a day at about 06 UTC, near our ski areas: the only measurement the
// forecast test uses. A rise of the snow depth is not one (fresh snow settles, wind moves it).
//   mf         Météo-France daily files (HNEIGEF), Licence Ouverte
//   slf        SLF study plots (HN_1D read by observers), measurement-data.slf.ch
//   geosphere  GeoSphere Austria klima-v2-1d (shneu_manu), CC BY 4.0
//   dwd        DWD daily more_precip (NSH_TAG)
// list()               -> every station with its place: [{ src, id, name, lat, lon, z }]
// readings(st, since)  -> { 'YYYYMMDD': cm } where the day is the one the 24 h ENDED on (06 UTC); 0 = no fresh snow,
//                         a missing day was not read. Both throw when a source fails: a failure is never "no snow".
import zlib from 'node:zlib';
const UA = { headers: { 'user-agent': 'alps-snow (forecast test)' } };
const MF_DEPT = ['04', '05', '06', '26', '38', '73', '74'];
const MF = 'https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/QUOT/';
const GS = 'https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1d';
const SLF = 'https://measurement-api.slf.ch/public/api/study-plot/stations';
const DWD = 'https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/more_precip/';
const day = ms => new Date(ms).toISOString().slice(0, 10).replaceAll('-', '');
const msOf = d => Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8));
async function get(url, tries = 4) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, UA); if (!r.ok) throw Object.assign(new Error(`${url}: HTTP ${r.status}`), { status: r.status }); return Buffer.from(await r.arrayBuffer()); }
    catch (e) { if (i >= tries || e.status === 404) throw e; await new Promise(k => setTimeout(k, 4000 * i)); }
  }
}
const num = s => { const t = String(s ?? '').trim().replace(',', '.'); return t === '' || !Number.isFinite(+t) ? null : +t; };

// ---------- Météo-France: one file per département and period ----------
const mfMemo = {};
// The day in these files is the one the 24 h STARTED on (06-06 UTC): shifted by one to the day they ended on.
async function mfRows(dept, since) {
  return mfMemo[dept + since] ??= (async () => {
    const files = [`Q_${dept}_latest-2025-2026_autres-parametres.csv.gz`, ...(since < '20250101' ? [`Q_${dept}_previous-1950-2024_autres-parametres.csv.gz`] : [])];
    const out = new Map();
    for (const f of files) {
      const lines = zlib.gunzipSync(await get(MF + f)).toString('utf8').split('\n'), h = lines[0].trim().split(';');
      const [iP, iN, iLa, iLo, iZ, iD, iH, iQ] = ['NUM_POSTE', 'NOM_USUEL', 'LAT', 'LON', 'ALTI', 'AAAAMMJJ', 'HNEIGEF', 'QHNEIGEF'].map(n => h.indexOf(n));
      if (iH < 0 || iD < 0) throw new Error(`${f}: unexpected columns`);
      for (let i = 1; i < lines.length; i++) {
        const v = lines[i].split(';'); if (!(v[iD] >= since)) continue;
        const cm = num(v[iH]); if (cm === null || cm < 0 || cm > 250 || (iQ >= 0 && v[iQ]?.trim() === '0' + '')) continue;
        const id = v[iP].trim(), s = out.get(id) || out.set(id, { src: 'mf', id, name: v[iN].trim(), lat: +v[iLa], lon: +v[iLo], z: +v[iZ], days: {} }).get(id);
        s.days[day(msOf(v[iD]) + 864e5)] = cm;
      }
    }
    return out;
  })();
}
// ---------- DWD ----------
async function dwdZip(id) { // the recent file (about 500 days), read from the zip without a library
  const b = await get(`${DWD}recent/tageswerte_RR_${id}_akt.zip`);
  let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  let p = b.readUInt32LE(e + 16);
  for (let i = 0, n = b.readUInt16LE(e + 10); i < n; i++) {
    const m = b.readUInt16LE(p + 10), cs = b.readUInt32LE(p + 20), nl = b.readUInt16LE(p + 28), xl = b.readUInt16LE(p + 30), cl = b.readUInt16LE(p + 32), o = b.readUInt32LE(p + 42);
    if (b.toString('latin1', p + 46, p + 46 + nl).startsWith('produkt')) {
      const s = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), d = b.subarray(s, s + cs); return (m ? zlib.inflateRawSync(d) : d).toString('latin1');
    }
    p += 46 + nl + xl + cl;
  }
  throw new Error(`DWD ${id}: no data file`);
}

export async function list(since) {
  const mf = (await Promise.all(MF_DEPT.map(d => mfRows(d, since)))).flatMap(m => [...m.values()].map(({ days, ...s }) => s));
  const slf = JSON.parse(await get(SLF)).map(s => ({ src: 'slf', id: s.code, name: s.label, lat: s.lat, lon: s.lon, z: s.elevation }));
  const gs = JSON.parse(await get(`${GS}/metadata`)).stations.filter(s => s.is_active && s.altitude).map(s => ({ src: 'geosphere', id: String(s.id), name: s.name, lat: s.lat, lon: s.lon, z: s.altitude }));
  const lim = day(Date.now() - 40 * 864e5);
  const dwd = (await get(`${DWD}recent/RR_Tageswerte_Beschreibung_Stationen.txt`)).toString('latin1').split('\n').slice(2).map(l => l.match(/^(\d{5})\s+(\d{8})\s+(\d{8})\s+(-?\d+)\s+([\d.]+)\s+([\d.]+)\s+(.+?)\s{2,}/)).filter(m => m && m[3] >= lim && +m[5] < 47.8)
    .map(m => ({ src: 'dwd', id: m[1], name: m[7], lat: +m[5], lon: +m[6], z: +m[4] }));
  return [...mf, ...slf, ...gs, ...dwd];
}

// GeoSphere refuses many small requests: one request for many stations
async function gsAll(ids, since) {
  const iso = d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, out = new Map();
  const lines = (await get(`${GS}?parameters=shneu_manu&station_ids=${ids.join(',')}&start=${iso(since)}&end=${iso(day(Date.now()))}&output_format=csv`)).toString('utf8').trim().split('\n'), h = lines[0].trim().split(',');
  const iH = h.indexOf('shneu_manu'), iS = h.indexOf('station'); if (iH < 0 || iS < 0) throw new Error('GeoSphere: unexpected columns');
  for (const l of lines.slice(1)) { const v = l.trim().split(','), cm = num(v[iH]); if (cm !== null) (out.get(v[iS]) || out.set(v[iS], {}).get(v[iS]))[v[0].slice(0, 10).replaceAll('-', '')] = Math.max(0, cm); } // -1 = none
  return out;
}
// Readings of many stations: { obs: { 'src:id': days }, failed: ['src:id reason'] }
export async function readingsAll(list, since) {
  const obs = {}, failed = [], gs = list.filter(s => s.src === 'geosphere'), q = list.filter(s => s.src !== 'geosphere'), k = s => `${s.src}:${s.id}`;
  for (let i = 0; i < gs.length; i += 30) { const p = gs.slice(i, i + 30); try { const m = await gsAll(p.map(s => s.id), since); for (const s of p) obs[k(s)] = m.get(s.id) || {}; } catch (e) { failed.push(...p.map(s => `${k(s)} ${e.message}`)); } }
  await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) { const s = q.shift(); try { obs[k(s)] = await readings(s, since); } catch (e) { failed.push(`${k(s)} ${e.message}`); } } }));
  return { obs, failed };
}

export async function readings(st, since) {
  if (st.src === 'mf') return (await mfRows(st.id.slice(0, 2), since)).get(st.id)?.days || {};
  const out = {};
  if (st.src === 'slf') {
    const lines = (await get(`https://measurement-data.slf.ch/study-plot/data/by_station/${st.id}.csv`)).toString('utf8').split('\n'), h = lines[0].trim().split(',');
    const iD = h.indexOf('measure_date'), iH = h.indexOf('HN_1D'); if (iH < 0) throw new Error('SLF: unexpected columns');
    for (const l of lines.slice(1)) { const v = l.split(','); const d = (v[iD] || '').slice(0, 10).replaceAll('-', ''), cm = num(v[iH]); if (d >= since && cm !== null) out[d] = cm; }
  } else if (st.src === 'geosphere') { return (await gsAll([st.id], since)).get(st.id) || {};
  } else if (st.src === 'dwd') {
    const lines = (await dwdZip(st.id)).split('\n'), h = lines[0].split(';').map(x => x.trim()), iD = h.indexOf('MESS_DATUM'), iH = h.indexOf('NSH_TAG');
    if (iH < 0) throw new Error('DWD: unexpected columns');
    for (const l of lines.slice(1)) { const v = l.split(';').map(x => x.trim()), cm = num(v[iH]); if (v[iD] >= since && cm !== null && cm >= 0) out[v[iD]] = cm; }
  } else throw new Error(`unknown source ${st.src}`);
  return out;
}
