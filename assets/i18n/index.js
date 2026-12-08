// The site's languages. Strings live in the code as L('fr', 'en', ...args): French and English inline, the other
// languages looked up by the French text in assets/i18n/<lang>.json (gettext style), falling back to English.
// Placeholders {0}, {1}… are filled from args; translations use the English string's placeholders (the French one may
// take French-only arguments such as "des Sybelles"). Config texts are { fr, en } objects: Pin() looks up their French
// text the same way. Used by the browser (one language per page) and by Node (build-pages, bulletin).
export const LANGS = ['fr', 'en', 'de', 'it', 'nl'];
export const LOCALE = { fr: 'fr-FR', en: 'en-GB', de: 'de-CH', it: 'it-IT', nl: 'nl-NL' };
export const OG_LOCALE = { fr: 'fr_FR', en: 'en_GB', de: 'de_CH', it: 'it_IT', nl: 'nl_NL' };
export const LANG_NAME = { fr: 'Français', en: 'English', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands' };
const DICT = {};

// Loads the dictionary of language l (nothing for fr / en). In the browser the file carries the page's version stamp.
export async function loadDict(l) {
  if (l === 'fr' || l === 'en' || DICT[l] || !LANGS.includes(l)) return;
  try {
    if (typeof window !== 'undefined') {
      const v = new URL(import.meta.url).search;
      DICT[l] = await (await fetch(new URL(`./${l}.json${v}`, import.meta.url))).json();
    } else {
      const fs = await import('node:fs');
      DICT[l] = JSON.parse(fs.readFileSync(new URL(`./${l}.json`, import.meta.url), 'utf8'));
    }
  } catch (e) { DICT[l] = {}; console.error(`dictionary ${l}:`, e.message); }
}

const fill = (s, args) => (args.length ? s.replace(/\{(\d+)\}/g, (_, i) => args[i]) : s);
export const Lin = (l, fr, en, ...args) => fill(l === 'fr' ? fr : l === 'en' ? en : DICT[l]?.[fr] ?? en, args);
// A { fr, en, … } config text in language l
export const Pin = (l, o) => {
  if (o == null || typeof o !== 'object') return o;
  if (o[l] != null) return o[l];
  if (l !== 'fr' && l !== 'en' && o.fr != null && DICT[l]?.[o.fr] != null) return DICT[l][o.fr];
  return o.en ?? o.fr;
};
// Looks up a French text alone (keyed strings of the weather app)
export const Tin = (l, fr) => (l === 'fr' ? fr : DICT[l]?.[fr]);
