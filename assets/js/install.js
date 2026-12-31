// "Install the app": adds the site to the phone's or computer's home screen. A pill button, shown only where it works:
// Chrome / Edge / Samsung (they offer an install prompt) and iPhone / iPad (no prompt there: the steps are shown).
// Hidden once the site runs as an installed app. Loaded by the weather pages and the home page (they have a manifest);
// the few strings are here, so the home page need not load a whole dictionary.
const T = {
  fr: ['Installer l’application', 'Ajouter Pistemeter à l’écran d’accueil', 'Touchez le bouton Partager du navigateur.', 'Choisissez « Sur l’écran d’accueil ».', 'Touchez « Ajouter ».', 'Fermer'],
  en: ['Install the app', 'Add Pistemeter to your home screen', 'Tap the browser’s Share button.', 'Choose “Add to Home Screen”.', 'Tap “Add”.', 'Close'],
  de: ['App installieren', 'Pistemeter zum Home-Bildschirm hinzufügen', 'Tippen Sie im Browser auf «Teilen».', 'Wählen Sie «Zum Home-Bildschirm».', 'Tippen Sie auf «Hinzufügen».', 'Schliessen'],
  it: ['Installa l’app', 'Aggiungi Pistemeter alla schermata Home', 'Tocca il pulsante Condividi del browser.', 'Scegli «Aggiungi alla schermata Home».', 'Tocca «Aggiungi».', 'Chiudi'],
  nl: ['App installeren', 'Zet Pistemeter op je beginscherm', 'Tik op de deelknop van de browser.', 'Kies ‘Zet op beginscherm’.', 'Tik op ‘Voeg toe’.', 'Sluiten'],
}[document.documentElement.lang] || null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let prompt = null, button = null;

const STYLE = `.install-app{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 16px;border-radius:4px;border:1px solid rgba(170,190,208,.32);background:rgba(15,23,38,.72);color:#dff3ff;font:600 14px/1 inherit;font-family:inherit;cursor:pointer}
.install-app:hover{border-color:#9fd0f2}.install-app:focus-visible{outline:2px solid #9fd0f2;outline-offset:2px}.install-app svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.install-row{margin:0 0 14px}.day-say .install-row{margin:12px 0 0}
.install-how{max-width:340px;border:1px solid rgba(170,190,208,.25);border-radius:6px;background:#1b2530;color:#f3f5f6;padding:22px;font:15px/1.5 inherit;font-family:inherit}.install-how::backdrop{background:rgba(3,6,12,.7)}
.install-how b{font-size:17px}.install-how ol{margin:12px 0 18px;padding-left:22px}.install-how li{margin:8px 0}`;

function how() {
  const d = document.createElement('dialog'); d.className = 'install-how'; d.setAttribute('aria-label', T[1]);
  d.innerHTML = `<b>${T[1]}</b><ol>${T.slice(2, 5).map(x => `<li>${x}</li>`).join('')}</ol><form method="dialog"><button class="install-app">${T[5]}</button></form>`;
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal();
}
function show() {
  if (button || !T) return;
  // home page: just below the map (on the map, its credits would cover the button); resort pages: under the day chosen, near the top
  // (at the foot of the page, where it used to be, nobody found it)
  const side = document.querySelector('.day-say'), at = document.querySelector('.list.reads') || side || document.querySelector('.about-resort > div'); if (!at) return;
  document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE }));
  button = document.createElement('button'); button.type = 'button'; button.className = 'install-app';
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>${T[0]}`;
  button.addEventListener('click', async () => {
    if (!prompt) return how();
    const p = prompt; prompt = null; p.prompt(); // a prompt can be used once; Chrome sends a new one if it is dismissed
    const { outcome } = await p.userChoice; if (outcome === 'accepted') hide();
  });
  const row = document.createElement('p'); row.className = 'install-row'; row.append(button); if (at === side) at.append(row); else at.prepend(row);
}
function hide() { (button?.closest('.install-row') || button)?.remove(); button = null; }

if (T && !standalone && document.querySelector('link[rel="manifest"]')) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; show(); });
  addEventListener('appinstalled', hide);
  if (ios) show();
}
