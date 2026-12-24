// Checks a post must pass before it goes out without the owner's explicit ok (owner, 21 Dec 2026: posts go out on their own unless he
// answers "no"). A post that fails waits for an explicit "ok"; nothing is posted and the issue says why. Returns a list of problems.
//   p: { key, keys, title, caption, media: [file names], alt }, dir: the folder holding the media
import fs from 'node:fs'; import path from 'node:path';

const jpegSize = b => { // width and height from the first SOF marker
  for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) return null; const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; }
  return null;
};
const mp4Seconds = b => { // duration from the movie header (mvhd)
  const i = b.indexOf('mvhd'); if (i < 0) return null; const v = b[i + 4];
  return v === 1 ? Number(b.readBigUInt64BE(i + 28)) / b.readUInt32BE(i + 24) : b.readUInt32BE(i + 20) / b.readUInt32BE(i + 16);
};

export function check(p, dir, history = []) {
  const bad = [], c = p.caption;
  if (!p.title?.trim()) bad.push('no title');
  if (typeof c !== 'string' || c.length < 80) bad.push('caption missing or too short');
  else {
    if (c.length > 2200) bad.push(`caption ${c.length} characters (Instagram takes 2200)`);
    const junk = c.match(/\b(undefined|NaN|null|Infinity|\[object Object\])\b/); if (junk) bad.push(`caption contains "${junk[1]}"`);
    const parts = c.split('\n').filter(l => l.trim() === '—').length, want = p.lang ? (p.lang === 'en' ? 0 : 1) : 2; // lang: the second language ('en' = none); posts made before 24 Dec 2026 have three
    if (parts !== want) bad.push(`caption in ${parts + 1} language(s), ${want + 1} expected`);
    const tags = c.match(/#[\p{L}\p{N}_]+/gu) || []; if (tags.length > 5) bad.push(`${tags.length} hashtags (at most 5)`);
    for (const m of c.matchAll(/(-?\d[\d'’ ,.]*)\s?cm\b/g)) { const v = +m[1].replace(/[’' ,]/g, ''); if (!(v >= 0 && v <= 600)) bad.push(`snow figure out of range: ${m[0].trim()}`); }
    for (const m of c.matchAll(/(-?\d+)\s?°/g)) if (!(+m[1] >= 0 && +m[1] <= 75)) bad.push(`slope out of range: ${m[0]}`);
  }
  const media = [].concat(p.media || []);
  if (!media.length) bad.push('no media');
  const vids = media.filter(f => f.endsWith('.mp4'));
  if (vids.length && media.length > 1) bad.push('a video mixed with other media');
  for (const f of media) {
    const file = path.join(dir, f); if (!fs.existsSync(file)) { bad.push(`${f} missing`); continue; }
    const b = fs.readFileSync(file);
    if (f.endsWith('.jpg')) {
      const s = jpegSize(b); if (b.length < 20e3 || b.length > 8e6) bad.push(`${f}: ${Math.round(b.length / 1e3)} KB`);
      if (!s || s[0] !== 1080 || ![1080, 1350, 1920].includes(s[1])) bad.push(`${f}: ${s ? s.join(' × ') : 'not a JPEG'} (1080 × 1350 expected)`);
    } else if (f.endsWith('.mp4')) {
      const t = mp4Seconds(b); if (b.length < 100e3 || b.length > 100e6) bad.push(`${f}: ${Math.round(b.length / 1e3)} KB`);
      if (!(t >= 3 && t <= 90)) bad.push(`${f}: ${t == null ? 'no duration' : t.toFixed(1) + ' s'} (3–90 s)`);
    } else bad.push(`${f}: unknown kind of file`);
  }
  if (media.length > 1 && p.alt && p.alt.length !== media.length) bad.push(`${p.alt.length} alt texts for ${media.length} pictures`);
  if (history.some(h => h.key === p.key)) bad.push('already posted');
  const same = history.find(h => h.title && h.title === p.title); if (same) bad.push(`same title as an earlier post (${same.key})`);
  return bad;
}
