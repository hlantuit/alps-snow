// The outlook above the day strip (owner, 31 Dec 2026): the week in a few sentences and no centimetre, since each amount is said once, in the strip
// or with the day chosen. When it snows and when most of it falls, rain in the village, the dry days, the wind that may close lifts, milder or colder.
// Each language has its own sentences here, written and not translated. g = buildDigest() of bulletin.js; '' when there is nothing to go by. HTML: b.sn = snow, b.warn = wind that may close lifts.
import { LOCALE } from './i18n.js';
import { STRONG, STORM } from './run-weather.js';
import { OWN_DAYS } from './two-weeks.js';
import { RANGE_DAYS } from './snow-range.js';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1), round5 = v => Math.round(v / 5) * 5;
const P = {
  fr: { near: ['aujourd’hui', 'demain'], on: '', and: 'et', then: ', puis ', span: (a, b) => `de ${a} à ${b}`, until: b => `jusqu’à ${b}`,
    snow: (n, w, m) => `${['Un peu de neige', 'De la neige', 'Beaucoup de neige'][n]} ${w}${m && `, surtout ${m}`}.`, none: u => `Pas de neige notable ${u}.`,
    bit: (w, n) => `${n ? 'Encore de la neige' : 'Un peu aussi'} ${w}.`, maybe: (w, again, much) => `Peut-être ${again ? 'encore ' : ''}de la neige ${w}${much ? ', voire beaucoup' : ''}, mais c’est très incertain.`, rain: 'Pluie par moments au village.', few: 'Presque rien au village.',
    all: ['Du soleil le plus souvent.', 'Du soleil et des nuages.', 'Un ciel souvent gris.'], dry: (n, w) => `${['Du soleil', 'Des éclaircies', 'Temps gris mais sec'][n]} ${w}.`,
    storm: w => `Vent très fort en haut ${w} : des remontées peuvent fermer.`, strong: w => `Vent fort en haut ${w} : les remontées les plus hautes peuvent fermer.`, also: w => `Vent fort aussi ${w}.`,
    turn: (warm, d) => `Plus ${warm ? 'doux' : 'froid'} à partir de ${d}.` },
  en: { near: ['today', 'tomorrow'], on: 'on ', and: 'and', then: ', then ', span: (a, b) => `from ${a} to ${b}`, until: b => `until ${b}`,
    snow: (n, w, m) => `${['A little snow', 'Snow', 'A lot of snow'][n]} ${w}${m && `, most of it ${m}`}.`, none: u => `No real snowfall ${u}.`,
    bit: (w, n) => (n ? `More snow ${w}.` : `A little ${w} too.`), maybe: (w, again, much) => `Perhaps ${again ? 'more ' : ''}snow ${w}, ${much ? 'possibly a lot' : ''}${much ? ', ' : ''}but that is very uncertain.`, rain: 'Rain at times in the village.', few: 'Hardly any in the village.',
    all: ['Mostly sunny.', 'Sun and cloud by turns.', 'Often grey.'], dry: (n, w) => `${['Sunny', 'Sunny spells', 'Grey but dry'][n]} ${w}.`,
    storm: w => `Very strong wind at the top ${w}: lifts may close.`, strong: w => `Strong wind at the top ${w}: the highest lifts may close.`, also: w => `Strong wind ${w} too.`,
    turn: (warm, d) => `${warm ? 'Milder' : 'Colder'} from ${d}.` },
  de: { near: ['heute', 'morgen'], on: 'am ', and: 'und', then: ', dann ', span: (a, b) => `von ${a} bis ${b}`, until: b => `bis ${b}`,
    snow: (n, w, m) => `${['Ein wenig Schnee', 'Schnee', 'Viel Schnee'][n]} ${w}${m && `, vor allem ${m}`}.`, none: u => `${cap(u)} kein nennenswerter Schneefall.`,
    bit: (w, n) => (n ? `${cap(w)} noch einmal Schnee.` : `Ein wenig auch ${w}.`), maybe: (w, again, much) => `Vielleicht ${again ? 'noch einmal ' : ''}Schnee ${w}${much ? ', möglicherweise viel' : ''}, das ist aber sehr unsicher.`, rain: 'Im Ort regnet es zeitweise.', few: 'Im Ort fällt kaum etwas.',
    all: ['Meist sonnig.', 'Sonne und Wolken im Wechsel.', 'Oft grau.'], dry: (n, w) => `${cap(w)} ${['sonnig', 'teils sonnig', 'grau, aber trocken'][n]}.`,
    storm: w => `${cap(w)} sehr starker Wind oben: Bahnen können schliessen.`, strong: w => `${cap(w)} starker Wind oben: Die obersten Bahnen können schliessen.`, also: w => `Auch ${w} starker Wind.`,
    turn: (warm, d) => `Ab ${d} ${warm ? 'milder' : 'kälter'}.` },
  it: { near: ['oggi', 'domani'], on: '', and: 'e', then: ', poi ', span: (a, b) => `da ${a} a ${b}`, until: b => `fino a ${b}`,
    snow: (n, w, m) => `${['Un po’ di neve', 'Neve', 'Molta neve'][n]} ${w}${m && `, soprattutto ${m}`}.`, none: u => `Nessuna nevicata di rilievo ${u}.`,
    bit: (w, n) => `${n ? 'Ancora neve' : 'Un po’ anche'} ${w}.`, maybe: (w, again, much) => `Forse ${again ? 'ancora ' : ''}neve ${w}${much ? ', magari molta' : ''}, ma è molto incerto.`, rain: 'A tratti pioggia in paese.', few: 'Quasi niente in paese.',
    all: ['Per lo più sole.', 'Sole e nuvole si alternano.', 'Cielo spesso grigio.'], dry: (n, w) => `${['Sole', 'Schiarite', 'Grigio ma asciutto'][n]} ${w}.`,
    storm: w => `Vento molto forte in alto ${w}: alcuni impianti potrebbero chiudere.`, strong: w => `Vento forte in alto ${w}: gli impianti più alti potrebbero chiudere.`, also: w => `Vento forte anche ${w}.`,
    turn: (warm, d) => `Più ${warm ? 'mite' : 'freddo'} da ${d}.` },
  nl: { near: ['vandaag', 'morgen'], on: 'op ', and: 'en', then: ', daarna ', span: (a, b) => `van ${a} tot en met ${b}`, until: b => `tot en met ${b}`,
    snow: (n, w, m) => `${['Een beetje sneeuw', 'Sneeuw', 'Veel sneeuw'][n]} ${w}${m && `, vooral ${m}`}.`, none: u => `${cap(u)} geen sneeuw van betekenis.`,
    bit: (w, n) => (n ? `${cap(w)} opnieuw sneeuw.` : `Ook ${w} een beetje.`), maybe: (w, again, much) => `Misschien ${again ? 'opnieuw ' : ''}sneeuw ${w}${much ? ', mogelijk veel' : ''}, maar dat is heel onzeker.`, rain: 'Af en toe regen in het dorp.', few: 'Bijna niets in het dorp.',
    all: ['Meestal zon.', 'Zon en wolken wisselen elkaar af.', 'Vaak grijs.'], dry: (n, w) => `${cap(w)} ${['zonnig', 'opklaringen', 'grijs maar droog'][n]}.`,
    storm: w => `${cap(w)} zeer harde wind boven: liften kunnen sluiten.`, strong: w => `${cap(w)} harde wind boven: de hoogste liften kunnen sluiten.`, also: w => `Ook ${w} harde wind.`,
    turn: (warm, d) => `Vanaf ${d} ${warm ? 'zachter' : 'kouder'}.` },
};

export function writeOutlook(g, lang = 'fr') {
  const p = P[lang] || P.en, week = g.days.filter(x => x.d < OWN_DAYS), D = week.filter(x => x.d <= RANGE_DAYS), far = week.filter(x => x.d > RANGE_DAYS); if (!D.length) return '';
  const wd = new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', timeZone: 'UTC' });
  const bare = x => p.near[x.d] ?? wd.format(new Date(x.date + 'T12:00:00Z')), day = x => (x.d > 1 ? p.on : '') + bare(x);
  const and = a => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} ${p.and} ${a.at(-1)}`);
  // 'tomorrow', 'on Friday and Sunday', 'from Friday to Sunday', 'until Sunday' (when it starts today)
  const when = ds => {
    const runs = []; for (const x of ds) { const r = runs.at(-1); if (r && x.d === r.at(-1).d + 1) r.push(x); else runs.push([x]); }
    if (runs.every(r => r.length < 3)) return ds.every(x => x.d > 1) ? p.on + and(ds.map(bare)) : and(ds.map(day));
    const parts = runs.flatMap(r => (r.length < 3 ? r.map(day) : [r[0].d === 0 ? p.until(bare(r.at(-1))) : p.span(bare(r[0]), bare(r.at(-1)))])); // 'until Sunday, then on Wednesday': with 'and' the days between seemed to count too
    return parts.length < 2 ? parts[0] : parts.slice(0, -1).join(', ') + p.then + parts.at(-1);
  };
  const top = x => x.fresh_cm.top, sum = (ds, f) => ds.reduce((a, x) => a + f(x), 0), snow = D.filter(x => top(x) >= 3), out = [], rain = sum(D, x => x.rain_mm_base) >= 3;
  if (snow.length) {
    const t = sum(snow, top), big = [...snow].sort((a, b) => top(b) - top(a)), n = top(big[0]);
    const most = snow.length > 1 && n >= 0.55 * t ? [big[0]] : snow.length > 2 && n + top(big[1]) >= 0.75 * t ? big.slice(0, 2).sort((a, b) => a.d - b.d) : null;
    const k = n >= 25 ? 2 : n >= 8 ? 1 : 0, heavy = snow.filter(x => top(x) >= n / 2), a = k === 2 ? snow.filter(x => x.d >= heavy[0].d && x.d <= heavy.at(-1).d || snow.some(y => Math.abs(y.d - x.d) === 1 && heavy.includes(y))) : snow, b = snow.filter(x => !a.includes(x)), m = most?.length && most.length < a.length ? when(most) : ''; // 'a lot' names only the spell it is true of
    const lead = p.snow(k, when(a), '').slice(0, -1); out.push(`<b class="sn">${lead}</b>${p.snow(k, when(a), m).slice(lead.length)}`); if (b.length) out.push(p.bit(when(b), b.some(x => top(x) >= 8)));
  } else out.push(p.none(p.until(bare(D.at(-1)))));
  if (rain) out.push(p.rain); else if (snow.length && sum(snow, x => x.fresh_cm.base) < 1) out.push(p.few);
  const blow = v => D.filter(x => x.ski?.gust_top != null && v(round5(x.ski.gust_top))), storm = blow(x => x >= STORM), strong = blow(x => x >= STRONG && x < STORM);
  const warn = s => `<b class="warn">${s}</b>`;
  if (storm.length) { out.push(warn(p.storm(when(storm)))); if (strong.length) out.push(p.also(when(strong))); } else if (strong.length) out.push(warn(p.strong(when(strong))));
  // the sky of the dry days: 0 sun, 1 sun and cloud, 2 grey
  const dry = D.filter(x => x.ski && top(x) < 1 && x.rain_mm_base < 1), m = sum(dry, x => ({ sun: 0, part: 1 })[x.ski.wx] ?? 2) / dry.length, n = m < 0.5 ? 0 : m <= 1.3 ? 1 : 2;
  if (dry.length) out.push(!snow.length && dry.length >= D.length - 1 ? p.all[n] : p.dry(n, when(dry)));
  const later = far.filter(x => top(x) >= 3); if (later.length) out.push(p.maybe(when(later), snow.some(x => x.d > 1) || snow.length > 1, later.some(x => top(x) >= 25)));
  const near = D.filter(x => x.d < 2), rest = D.filter(x => x.d >= 2), mean = ds => sum(ds, x => x.t_max) / ds.length, dT = near.length && rest.length ? mean(rest) - mean(near) : 0;
  if (Math.abs(dT) > 2.5) out.push(p.turn(dT > 0, bare(rest[0])));
  return out.join(' ');
}
