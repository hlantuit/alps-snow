// Posts social/snow-radar.mp4 (or, with SOCIAL_JSON=social/blog-reel.json, the off-season blog reel) as a Reel (shared to the feed, cover social/snow-radar.jpg) with its caption to Instagram (account
// Pistemeter) through the Instagram API with Instagram Login. Env: IG_TOKEN (long-lived Instagram user token, repo secret),
// VIDEO_URL and COVER_URL (public URLs, set by the workflow to the raw.githubusercontent.com addresses of the commit that holds
// them). Without IG_TOKEN it only prints what it would post.
// When the .json lists `slides` (file names next to it) and SLIDES_URL is set (public folder URL), they go out as one carousel,
// videos in the given order; if Instagram refuses the carousel before publishing, the single Reel is posted instead.
// The token is never printed. After posting, the token is refreshed (keeps it valid 60 more days); if Instagram ever returns a
// different token string, the run summary says to paste the new one into the secret.
import fs from 'node:fs';

// Two kinds of token work: an Instagram user token (IGAA…, Instagram API with Instagram login, 60 days, refreshed below) or a
// Meta system-user token (EAA…, Instagram API with Unified login, never expires) that acts on the Instagram account by id.
const IG_ID = process.env.IG_USER_ID || '17841417105756087'; // @pistemeter's Instagram account id (public, not a secret)
const FILE = process.env.SOCIAL_JSON || 'social/snow-radar.json'; // or social/blog-reel.json (off season)
const j = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const key = j.key ?? j.days?.[0]; // what this post is: the radar's first day, or the blog post's slug
const token = process.env.IG_TOKEN, video = process.env.VIDEO_URL, cover = process.env.COVER_URL, summary = process.env.GITHUB_STEP_SUMMARY;
const note = s => { console.log(s); if (summary) fs.appendFileSync(summary, s + '\n'); };

const FB = token && !token.startsWith('IG'); // a Facebook-style token
const API = FB ? 'https://graph.facebook.com/v22.0' : 'https://graph.instagram.com/v22.0';
if (!token) { note('IG_TOKEN not set: dry run, nothing posted.'); note('```\n' + j.caption + '\n```'); process.exit(0); }
if (!video) throw new Error('VIDEO_URL missing');
const before = [j.posted, ...(j.history || [])].find(p => p && (p.key ?? p.days?.[0]) === key);
if (before) { note(`Already posted: ${key} (${before.id}): skipped.`); process.exit(0); }

const call = async (method, url, params) => {
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(method === 'GET' ? `${url}?${body}` : url, method === 'GET' ? {} : { method, body });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || t.error) throw new Error(`${url.replace(API, '')}: ${r.status} ${t.error?.message || ''}`);
  return t;
};

const me = FB ? { user_id: IG_ID, ...(await call('GET', `${API}/${IG_ID}`, { fields: 'username' })) } : await call('GET', `${API}/me`, { fields: 'user_id,username' });
// only ever the project's own account: a token made while signed in to a personal account must not post anything
const ACCOUNT = 'pistemeter';
if (me.username !== ACCOUNT) { note(`IG_TOKEN belongs to @${me.username}, not @${ACCOUNT}: nothing posted. Make a new token for @${ACCOUNT} and paste it into the secret.`); process.exit(1); }
note(`Posting as @${me.username}`);
const ready = async id => { // a container is ready once Instagram has fetched and processed the file (up to a few minutes)
  for (let i = 0; i < 60; i++) {
    const s = await call('GET', `${API}/${id}`, { fields: 'status_code' });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`media container ${s.status_code}`);
    await new Promise(r => setTimeout(r, 10000));
  }
  throw new Error('media container still not ready after 10 minutes');
};
const media = params => call('POST', `${API}/${me.user_id}/media`, params);
let c = null, kind = 'reel';
if (j.slides?.length > 1 && process.env.SLIDES_URL) try {
  const kids = [];
  for (const f of j.slides) kids.push((await media({ media_type: 'VIDEO', is_carousel_item: 'true', video_url: `${process.env.SLIDES_URL}/${f}?v=${process.env.SHA || ''}` })).id);
  for (const id of kids) await ready(id);
  const m = await media({ media_type: 'CAROUSEL', children: kids.join(','), caption: j.caption });
  await ready(m.id); c = m; kind = `carousel of ${kids.length}`;
} catch (e) { note(`Carousel refused (${e.message}): posting the single Reel instead.`); }
if (!c) {
  c = await media({ media_type: 'REELS', video_url: video, ...(cover ? { cover_url: cover } : {}), share_to_feed: 'true', caption: j.slides ? j.caption.replace(/\n\n👉[^\n]*/g, '') : j.caption });
  await ready(c.id);
}
// nothing falls back after this point: a publish call that fails may still have gone out
const p = await call('POST', `${API}/${me.user_id}/media_publish`, { creation_id: c.id });
note(`Posted (${kind}): media ${p.id}`);
j.posted = { id: p.id, at: new Date().toISOString(), kind, key, ...(j.days ? { days: j.days } : {}) };
if (Array.isArray(j.history)) j.history.push(j.posted);
fs.writeFileSync(FILE, JSON.stringify(j, null, 1));

if (!FB) try { // system-user tokens never expire; Instagram user tokens are refreshed for 60 more days
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`).then(r => r.json());
  if (r.access_token) note(`Token refreshed, valid ${Math.round(r.expires_in / 86400)} more days.${r.access_token !== token ? ' Instagram returned a NEW token: paste it into the IG_TOKEN secret (Settings → Secrets → Actions) before the old one expires.' : ''}`);
  else note(`Token refresh failed: ${r.error?.message || 'no token returned'} (the post itself went out).`);
} catch (e) { note(`Token refresh failed: ${e.message}`); }
