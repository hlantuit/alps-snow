// Posts social/snow-radar.jpg with its caption to Instagram (account Pistemeter) through the Instagram API with Instagram Login.
// Env: IG_TOKEN (long-lived Instagram user token, repo secret), IMAGE_URL (public URL of the JPEG, set by the workflow to the
// raw.githubusercontent.com address of the commit that holds it). Without IG_TOKEN it only prints what it would post.
// The token is never printed. After posting, the token is refreshed (keeps it valid 60 more days); if Instagram ever returns a
// different token string, the run summary says to paste the new one into the secret.
import fs from 'node:fs';

const API = 'https://graph.instagram.com/v22.0';
const j = JSON.parse(fs.readFileSync('social/snow-radar.json', 'utf8'));
const token = process.env.IG_TOKEN, image = process.env.IMAGE_URL, summary = process.env.GITHUB_STEP_SUMMARY;
const note = s => { console.log(s); if (summary) fs.appendFileSync(summary, s + '\n'); };

if (!token) { note('IG_TOKEN not set: dry run, nothing posted.'); note('```\n' + j.caption + '\n```'); process.exit(0); }
if (!image) throw new Error('IMAGE_URL missing');
if (j.posted && j.posted.days?.[0] === j.days[0]) { note(`Already posted for ${j.days[0]} (${j.posted.id}): skipped.`); process.exit(0); }

const call = async (method, url, params) => {
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(method === 'GET' ? `${url}?${body}` : url, method === 'GET' ? {} : { method, body });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || t.error) throw new Error(`${url.replace(API, '')}: ${r.status} ${t.error?.message || ''}`);
  return t;
};

const me = await call('GET', `${API}/me`, { fields: 'user_id,username' });
note(`Posting as @${me.username}`);
const c = await call('POST', `${API}/${me.user_id}/media`, { image_url: image, caption: j.caption });
for (let i = 0; i < 20; i++) { // the container is ready once Instagram has fetched the image
  const s = await call('GET', `${API}/${c.id}`, { fields: 'status_code' });
  if (s.status_code === 'FINISHED') break;
  if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`media container ${s.status_code}`);
  await new Promise(r => setTimeout(r, 6000));
}
const p = await call('POST', `${API}/${me.user_id}/media_publish`, { creation_id: c.id });
note(`Posted: media ${p.id}`);
j.posted = { id: p.id, at: new Date().toISOString(), days: j.days };
fs.writeFileSync('social/snow-radar.json', JSON.stringify(j, null, 1));

try {
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`).then(r => r.json());
  if (r.access_token) note(`Token refreshed, valid ${Math.round(r.expires_in / 86400)} more days.${r.access_token !== token ? ' Instagram returned a NEW token: paste it into the IG_TOKEN secret (Settings → Secrets → Actions) before the old one expires.' : ''}`);
  else note(`Token refresh failed: ${r.error?.message || 'no token returned'} (the post itself went out).`);
} catch (e) { note(`Token refresh failed: ${e.message}`); }
