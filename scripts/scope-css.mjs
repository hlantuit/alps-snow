// Limits a stylesheet to one part of a page: every selector gets the prefix `.runs-app`, its variables (:root) move to
// that element, and what styles the page itself (fonts, html, body, header, footer, map controls and labels) is left
// out. Used for the one-page version, where the runs app sits inside the weather page (build-pages.mjs).
const SKIP = /^(html|body|main|footer|\*|\.topbar|\.brand|\.nav|\.xsite|\.lang|\.map-label|\.maplibregl|#map|\[hidden\])/;
const KEEP = /^\.tip\b/; // appended to <body> by the charts
export function scopeCss(css, root = '.runs-app') {
  css = css.replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const block = src => {
    let out = '', i = 0;
    while (i < src.length) {
      const o = src.indexOf('{', i); if (o < 0) break;
      const sel = src.slice(i, o).trim(); let d = 1, j = o + 1;
      while (d && j < src.length) { if (src[j] === '{') d++; else if (src[j] === '}') d--; j++; }
      const body = src.slice(o + 1, j - 1).trim(); i = j;
      if (sel.startsWith('@media') || sel.startsWith('@supports')) { const b = block(body); if (b) out += `${sel} {\n${b}}\n`; continue; }
      if (sel.startsWith('@font-face')) continue;
      if (sel.startsWith('@')) { out += `${sel} { ${body} }\n`; continue; }
      // commas inside :is(…) or :not(…) do not separate selectors
      const sels = sel.split(/,(?![^(]*\))/).map(s => s.trim()).filter(s => s && !SKIP.test(s)).map(s => s === ':root' ? root : KEEP.test(s) ? s : `${root} ${s}`);
      if (sels.length) out += `${sels.join(', ')} { ${body} }\n`;
    }
    return out;
  };
  return `/* Written by scripts/build-pages.mjs from app.css (scope-css.mjs): do not edit */\n${block(css)}`;
}
