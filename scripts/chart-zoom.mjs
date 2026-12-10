// The "enlarge" button baked into every chart figure of /forfaits/ and /analyses/ (assets/js/chartzoom.js wires it:
// full-screen view, pinch / wheel zoom, drag to pan). Its texts are baked here so they go through the i18n catalogue.
export const zoomButton = (L, esc) => `<button type="button" class="zx" aria-label="${esc(L('Agrandir le graphique', 'Enlarge the chart'))}" title="${esc(L('Agrandir le graphique', 'Enlarge the chart'))}"`
  + ` data-close="${esc(L('Fermer', 'Close'))}" data-reset="${esc(L('Vue d’ensemble', 'Reset view'))}"`
  + ` data-hint="${esc(L('Pincez ou faites défiler pour zoomer, glissez pour vous déplacer.', 'Pinch or scroll to zoom, drag to move.'))}">`
  + '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6"/></svg></button>';
