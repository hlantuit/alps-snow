// "Share": the button beside the resort's name on its page. It opens a picture of the day (share-card.js: snow on the ground,
// next days, date) to send or keep, and the link. The address is the page's canonical one (no #… view); its preview picture is
// the area's card (og:image, scripts/make-share-cards.py). Without live figures, or with a run open in the panel (#/piste/<id>,
// its own page is shared), the link alone goes out: the device's share sheet, else copied, and the button says so for two seconds.
// The few strings are here, as in install.js.
const T = {
  fr: ['Partager', 'Lien copié', 'Envoyer l’image', 'Enregistrer l’image', 'Copier le lien', 'Fermer'], en: ['Share', 'Link copied', 'Send the picture', 'Save the picture', 'Copy the link', 'Close'],
  de: ['Teilen', 'Link kopiert', 'Bild senden', 'Bild speichern', 'Link kopieren', 'Schliessen'], it: ['Condividi', 'Link copiato', 'Invia l’immagine', 'Salva l’immagine', 'Copia il link', 'Chiudi'],
  nl: ['Delen', 'Link gekopieerd', 'Afbeelding sturen', 'Afbeelding opslaan', 'Link kopiëren', 'Sluiten'],
}[document.documentElement.lang] || ['Share', 'Link copied', 'Send the picture', 'Save the picture', 'Copy the link', 'Close'];

// the picture and its three buttons, in a dialog
async function picture(d, url, title) { // d.src: a picture that is ready (the day's)
  const blob = d.src ? await (await fetch(d.src)).blob() : await (await import('./share-card.js')).shareCard(d), file = new File([blob], d.file, { type: 'image/jpeg' }), src = URL.createObjectURL(blob);
  const box = document.createElement('dialog'); box.className = 'share-box'; box.setAttribute('aria-label', T[0]);
  const btn = (label, go, main) => { const x = document.createElement('button'); x.type = 'button'; x.className = main ? 'btn main' : 'btn'; x.textContent = label; x.onclick = () => go(x); return x; };
  const img = new Image(); img.src = src; img.alt = d.alt; img.width = 1200; img.height = 630;
  const row = document.createElement('div'); row.className = 'share-row'; let can = false; try { can = !!navigator.canShare?.({ files: [file] }); } catch { }
  if (can) row.append(btn(T[2], async () => { try { await navigator.share({ files: [file], title, text: `${title}\n${url}` }); box.close(); } catch { } }, true));
  row.append(btn(T[3], () => { const a = document.createElement('a'); a.href = src; a.download = d.file; a.click(); }, !can),
    btn(T[4], async x => { try { await navigator.clipboard.writeText(url); x.textContent = T[1]; } catch { } }), btn(T[5], () => box.close()));
  box.append(img, row); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => { URL.revokeObjectURL(src); box.remove(); };
  document.body.append(box); box.showModal();
}

const b = document.getElementById('share-btn');
if (b) {
  b.setAttribute('aria-label', T[0]); b.title = T[0]; b.hidden = false;
  b.addEventListener('click', async () => {
    const run = document.getElementById('run-panel');
    const full = run && !run.hidden ? document.getElementById('run-full')?.href : null;
    const url = full || document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0];
    const title = full ? `${document.querySelector('#run-body h1, #run-body h2')?.textContent?.trim() || ''} · Pistemeter` : document.title;
    if (!full) { const e = new CustomEvent('share-data', { detail: {} }); document.dispatchEvent(e); if (e.detail.days) { b.disabled = true; try { await picture(e.detail, url, title); return; } catch (x) { console.warn('share picture', x); } finally { b.disabled = false; } } }
    if (b.dataset.img) { b.disabled = true; try { await picture({ src: b.dataset.img, file: 'pistemeter.jpg', alt: document.title }, url, title); return; } catch (x) { console.warn('share picture', x); } finally { b.disabled = false; } }
    if (navigator.share) { try { await navigator.share({ title, url }); } catch { } return; }
    try { await navigator.clipboard.writeText(url); } catch { return; }
    b.classList.add('done'); b.title = T[1]; b.setAttribute('aria-label', T[1]);
    setTimeout(() => { b.classList.remove('done'); b.title = T[0]; b.setAttribute('aria-label', T[0]); }, 2000);
  });
}
