// The snow widget other sites can show (/widget/, scripts/widget.mjs). With ?r=<village> (and &l=<lang>): a small card for
// an iframe, the snow on the ground at the bottom and the top of the resort and the snow expected over three days, from
// the village's snowprofile.json (written hourly), with a link to its page. Without ?r: a picker that shows the card and
// the code to paste. The strings are here (as in install.js): the page loads no dictionary.
import { depthAt, fcAt } from './run-weather.js';

const LANGS = ['fr', 'en', 'de', 'it', 'nl'];
const q = new URLSearchParams(location.search);
const lang = LANGS.includes(q.get('l')) ? q.get('l') : LANGS.find(l => (navigator.language || '').toLowerCase().startsWith(l)) || 'en';
const T = {
  fr: { bottom: 'En bas', top: 'En haut', fresh: 'Attendu sur 3 jours', ground: 'Neige au sol', none: 'Données indisponibles pour le moment.', old: 'Données de plus de deux jours.', at: 'Calculé {0}', pick: 'Station', code: 'Code à coller dans votre page', copy: 'Copier', copied: 'Copié', title: 'La neige de votre station sur votre site', lede: 'Un petit cadre gratuit, sans publicité ni cookie, mis à jour toutes les heures. Choisissez la station et la langue, puis collez le code dans votre page.', lang: 'Langue', model: 'Neige sur terrain plat, modèle recalé sur les stations de mesure voisines.' },
  en: { bottom: 'Bottom', top: 'Top', fresh: 'Expected over 3 days', ground: 'Snow on the ground', none: 'Data not available at the moment.', old: 'Data more than two days old.', at: 'Computed {0}', pick: 'Resort', code: 'Code to paste into your page', copy: 'Copy', copied: 'Copied', title: 'Your resort’s snow on your website', lede: 'A small free frame, without ads or cookies, updated every hour. Choose the resort and the language, then paste the code into your page.', lang: 'Language', model: 'Snow on flat ground, model adjusted to nearby measuring stations.' },
  de: { bottom: 'Unten', top: 'Oben', fresh: 'Erwartet in 3 Tagen', ground: 'Schneehöhe', none: 'Daten zurzeit nicht verfügbar.', old: 'Daten älter als zwei Tage.', at: 'Berechnet {0}', pick: 'Skigebiet', code: 'Code zum Einfügen in Ihre Seite', copy: 'Kopieren', copied: 'Kopiert', title: 'Der Schnee Ihres Skigebiets auf Ihrer Website', lede: 'Ein kleiner, kostenloser Rahmen ohne Werbung und Cookies, stündlich aktualisiert. Skigebiet und Sprache wählen, dann den Code in Ihre Seite einfügen.', lang: 'Sprache', model: 'Schnee auf flachem Gelände, Modell an Messstationen in der Nähe angepasst.' },
  it: { bottom: 'In basso', top: 'In alto', fresh: 'Attesa in 3 giorni', ground: 'Neve al suolo', none: 'Dati non disponibili al momento.', old: 'Dati di oltre due giorni fa.', at: 'Calcolato {0}', pick: 'Stazione', code: 'Codice da incollare nella tua pagina', copy: 'Copia', copied: 'Copiato', title: 'La neve della tua stazione sul tuo sito', lede: 'Un piccolo riquadro gratuito, senza pubblicità né cookie, aggiornato ogni ora. Scegli la stazione e la lingua, poi incolla il codice nella tua pagina.', lang: 'Lingua', model: 'Neve su terreno piano, modello adattato alle stazioni di misura vicine.' },
  nl: { bottom: 'Onder', top: 'Boven', fresh: 'Verwacht in 3 dagen', ground: 'Sneeuw op de grond', none: 'Gegevens nu niet beschikbaar.', old: 'Gegevens ouder dan twee dagen.', at: 'Berekend {0}', pick: 'Skigebied', code: 'Code om in je pagina te plakken', copy: 'Kopiëren', copied: 'Gekopieerd', title: 'De sneeuw van je skigebied op je website', lede: 'Een klein gratis kader, zonder reclame of cookies, elk uur bijgewerkt. Kies het skigebied en de taal en plak de code in je pagina.', lang: 'Taal', model: 'Sneeuw op vlak terrein, model bijgesteld met meetstations in de buurt.' },
}[lang];
const LOCALE = ['fr-FR', 'en-GB', 'de-CH', 'it-IT', 'nl-NL'][LANGS.indexOf(lang)]; // (an { fr, en } object would read as a text to translate)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ROOT = new URL('../', location.href);
const resorts = await fetch(new URL('widget/resorts.json', ROOT)).then(r => r.json()).catch(() => ({}));

async function card(id) {
  const r = resorts[id]; if (!r) return `<p class="w-none">${T.none}</p>`;
  const [dom, dir, name, base, top, paths] = r;
  const page = new URL(paths[lang] || paths.fr, ROOT).href;
  const p = await fetch(new URL(`${dom}/data/${dir}snowprofile.json`, ROOT), { cache: 'no-cache' }).then(x => x.ok ? x.json() : null).catch(() => null);
  const head = `<a class="w-name" href="${page}" target="_blank" rel="noopener">${esc(name)}</a>`;
  const foot = `<p class="w-foot"><a href="${page}" target="_blank" rel="noopener">Pistemeter</a> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a></p>`;
  if (!p?.cm?.length) return `${head}<p class="w-none">${T.none}</p>${foot}`;
  const n = v => new Intl.NumberFormat(LOCALE).format(Math.max(0, Math.round(v)));
  const days = (p.fc?.days || []).slice(0, 3), mid = (base + top) / 2;
  const fresh = days.length ? days.reduce((t, d) => t + fcAt(p.fc, d.cm, mid), 0) : null;
  const when = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(p.time));
  const old = Date.now() - Date.parse(p.time) > 48 * 3600e3;
  return `${head}<p class="w-sub">${T.ground}</p>
  <div class="w-figs"><div><b>${n(depthAt(p, base))} cm</b><span>${T.bottom} · ${n(base)} m</span></div><div><b>${n(depthAt(p, top))} cm</b><span>${T.top} · ${n(top)} m</span></div>${fresh === null ? '' : `<div><b>${fresh < 1 ? '0' : '+' + n(fresh)} cm</b><span>${T.fresh}</span></div>`}</div>
  <p class="w-when" title="${T.model}">${old ? T.old : T.at.replace('{0}', when)}</p>${foot}`;
}

const main = document.getElementById('w');
if (q.get('r')) {
  document.documentElement.classList.add('w-embed'); document.documentElement.lang = lang;
  main.innerHTML = await card(q.get('r'));
} else {
  // the picker: resort, language, preview and code
  document.documentElement.lang = lang; document.title = `${T.title} · Pistemeter`;
  const ids = Object.keys(resorts).sort((a, b) => resorts[a][2].localeCompare(resorts[b][2], LOCALE));
  const start = ids.includes(q.get('pick')) ? q.get('pick') : ids.includes('le-corbier') ? 'le-corbier' : ids[0];
  main.innerHTML = `<h1>${T.title}</h1><p class="lede">${T.lede}</p>
  <div class="w-pick"><label>${T.pick} <select id="w-r">${ids.map(i => `<option value="${i}"${i === start ? ' selected' : ''}>${esc(resorts[i][2])}</option>`).join('')}</select></label>
  <label>${T.lang} <select id="w-l">${LANGS.map(l => `<option${l === lang ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
  <iframe id="w-f" title="Pistemeter" width="360" height="190" loading="lazy" style="border:0"></iframe>
  <p class="w-lab">${T.code}</p><textarea id="w-c" rows="3" readonly></textarea><p><button type="button" id="w-copy">${T.copy}</button></p>`;
  const sr = document.getElementById('w-r'), sl = document.getElementById('w-l'), f = document.getElementById('w-f'), c = document.getElementById('w-c');
  const show = () => {
    const src = new URL(`widget/?r=${sr.value}&l=${sl.value}`, ROOT).href;
    f.src = src; c.value = `<iframe src="${src}" title="Pistemeter" width="360" height="190" style="border:0" loading="lazy"></iframe>`;
  };
  sr.addEventListener('change', show); sl.addEventListener('change', show); show();
  document.getElementById('w-copy').addEventListener('click', async e => { try { await navigator.clipboard.writeText(c.value); e.target.textContent = T.copied; setTimeout(() => { e.target.textContent = T.copy; }, 2000); } catch { c.select(); } });
}
