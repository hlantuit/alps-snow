// "Share": the button beside the resort's name on its page. Phones (and Safari, Edge) open their own share sheet
// (navigator.share); elsewhere the address is copied and the button says so for two seconds. The address shared is the
// page's canonical one (no #… view); its preview picture is the area's card (og:image, scripts/make-share-cards.py).
// A run open in the panel (#/piste/<id>) shares that run's own page. The few strings are here, as in install.js.
const T = {
  fr: ['Partager', 'Lien copié'], en: ['Share', 'Link copied'], de: ['Teilen', 'Link kopiert'],
  it: ['Condividi', 'Link copiato'], nl: ['Delen', 'Link gekopieerd'],
}[document.documentElement.lang] || ['Share', 'Link copied'];

const b = document.getElementById('share-btn');
if (b) {
  b.setAttribute('aria-label', T[0]); b.title = T[0]; b.hidden = false;
  b.addEventListener('click', async () => {
    const run = document.getElementById('run-panel');
    const full = run && !run.hidden ? document.getElementById('run-full')?.href : null;
    const url = full || document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0];
    const title = full ? `${document.querySelector('#run-body h1, #run-body h2')?.textContent?.trim() || ''} · Pistemeter` : document.title;
    if (navigator.share) { try { await navigator.share({ title, url }); } catch { } return; }
    try { await navigator.clipboard.writeText(url); } catch { return; }
    b.classList.add('done'); b.title = T[1]; b.setAttribute('aria-label', T[1]);
    setTimeout(() => { b.classList.remove('done'); b.title = T[0]; b.setAttribute('aria-label', T[0]); }, 2000);
  });
}
