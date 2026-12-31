// The logo (owner, 31 Dec 2026): a run marker, the round disc on its pole that stands beside every French run, which is also the letter P;
// the gaps in the pole are the marks of a snow stake. The one drawing for the headers, the posts and the icon files.
// `node scripts/logo.mjs` writes the icon files again (needs playwright; favicon.ico with python and Pillow). Copies by hand: share-card.js, make-share-cards.py.
import fs from 'node:fs';
const RED = '#e2231a', INK = '#11181f';
const disc = (cx, cy, r, h) => `<path fill="${RED}" fill-rule="evenodd" d="M${cx} ${cy - r}a${r} ${r} 0 1 0 .01 0ZM${cx} ${cy - h}a${h} ${h} 0 1 1-.01 0Z"/>`;
// small sizes: a larger disc and one mark
export const SMALL = `<path fill="${INK}" d="M20 38H38V70H20ZM20 80H38V94H20Z"/>${disc(51, 37, 31, 12)}`;
// from about 80 px
export const LARGE = `<path fill="${INK}" d="M24 38H39V64H24ZM24 70H39V76H24ZM24 82H39V88H24Z"/>${disc(51, 39, 27, 11)}`;
export const tile = (mark = SMALL, rx = 14) => `<rect width="100" height="100" rx="${rx}" fill="#fff"/>${mark}`;
export const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true">${tile()}</svg>`;

if (process.argv[1]?.endsWith('logo.mjs')) {
  const { createRequire } = await import('node:module');
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
  const NS = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"';
  const fav = `<svg ${NS}>${tile()}</svg>\n`;
  // full square: the phone cuts the corners; the mark stays inside the middle 80 % (Android's round crop, Instagram's circle)
  const icon = `<svg ${NS}>${tile(`<g transform="translate(9 10) scale(.8)">${LARGE}</g>`, 0)}</svg>\n`;
  fs.writeFileSync('assets/img/favicon.svg', fav); fs.writeFileSync('assets/pistes/img/icon.svg', fav); fs.writeFileSync('assets/img/icon.svg', icon);
  const b = await chromium.launch(), p = await b.newPage();
  for (const [file, svg, n] of [['assets/img/favicon-96.png', fav, 96], ['assets/img/apple-touch-icon.png', icon, 180], ['assets/img/icon-192.png', icon, 192], ['assets/img/icon-512.png', icon, 512],
    ...(process.argv[2] ? [[process.argv[2] + '/instagram-profile.png', icon, 1080], ...[16, 32, 48].map(n => [`${process.argv[2]}/ico-${n}.png`, fav, n])] : [])]) {
    await p.setViewportSize({ width: n, height: n });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);
    await p.screenshot({ path: file, omitBackground: true });
  }
  await b.close();
}
