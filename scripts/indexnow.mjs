// IndexNow (Bing, Yandex, Seznam, Naver…; Google does not use it): tells search engines which pages changed, so they
// visit them within hours instead of days. Run by publish.yml after the site is online; never fails the workflow.
// Sent: the blog posts a push added or changed (env COMMITS = the push's commit list), and once a day the pages whose
// figures change daily (first publication after 06 UTC: env HOUR). The key is public by design: the engines read it
// from https://pistemeter.com/<KEY>.txt to check that the site owner sent the list.
import { LANGS } from '../assets/i18n/index.js';
import { RANK_PATH } from './snow-ranking.mjs';

const KEY = '259224f52079b516737c667cb8cde442', HOST = 'pistemeter.com', BASE = `https://${HOST}/`;
const pre = l => l === 'fr' ? '' : l + '/';
const urls = new Set();

// blog posts touched by the push: content/analyses/<yyyy-mm-dd>-<slug>/<lang>.md
let commits = [];
try { commits = JSON.parse(process.env.COMMITS || '[]') || []; } catch { }
for (const c of commits) for (const f of [...(c.added || []), ...(c.modified || [])]) {
  const m = f.match(/^content\/analyses\/\d{4}-\d{2}-\d{2}-([a-z0-9-]+)\/([a-z]{2})\.md$/);
  if (m && LANGS.includes(m[2])) { urls.add(`${BASE}${pre(m[2])}analyses/${m[1]}/`); urls.add(`${BASE}${pre(m[2])}analyses/`); }
}
// daily pages
const hour = Number(process.env.HOUR ?? new Date().getUTCHours());
if (hour === 6 || process.env.DAILY) for (const l of LANGS) for (const p of ['', RANK_PATH, 'previsions-neige/', 'precision/']) urls.add(`${BASE}${pre(l)}${p}`);

if (!urls.size) { console.log('IndexNow: nothing to send'); process.exit(0); }
try {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${BASE}${KEY}.txt`, urlList: [...urls] }),
  });
  console.log(`IndexNow: ${urls.size} addresses, answer ${r.status}`);
} catch (e) { console.log(`IndexNow: not sent (${e.message})`); }
