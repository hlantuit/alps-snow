// The calculator of /analyses/co2-semaine-de-ski/: redraws the baked result when the city, the ski area or the number of
// people in the car changes. Texts come baked in data-t; the numbers from assets/data/carbon.json.
import { result } from './carbon-model.js'; import { LOCALE } from '../i18n/index.js';
const box = document.querySelector('.ccalc'), lang = document.documentElement.lang;
if (box) {
  const v = new URL(import.meta.url).search, T = JSON.parse(box.dataset.t), out = box.querySelector('.cout');
  const nf = new Intl.NumberFormat(LOCALE[lang] || lang);
  const sel = k => box.querySelector(`[name="${k}"]`);
  try {
    const D = await (await fetch(new URL(`../data/carbon.json${v}`, import.meta.url))).json();
    const draw = () => { out.innerHTML = result(D, T, x => nf.format(x), lang, +sel('city').value, +sel('area').value, +sel('people').value); };
    for (const k of ['city', 'area', 'people']) { sel(k).disabled = false; sel(k).addEventListener('change', draw); }
    if (sel('city').value !== box.dataset.city || sel('area').value !== box.dataset.area || sel('people').value !== '3') draw(); // choices kept by the browser on reload
  } catch (e) { console.error('carbon data:', e.message); }
}
