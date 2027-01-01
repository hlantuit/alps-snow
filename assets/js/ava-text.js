// The avalanche danger in words, for the page in the browser (app.js) and for the values written into it (scripts/baked-now.mjs).
// L, P and zm are those of the page's language.
export const riskName = (L, lvl) => [() => '', () => L('faible', 'low'), () => L('limité', 'moderate'), () => L('marqué', 'considerable'), () => L('fort', 'high'), () => L('très fort', 'very high')][lvl]?.() ?? ''; // European avalanche danger scale
// a = one region of avalanche.json. The badge shows the day's highest level, like the title; a limit without metres is the tree line (EAWS "treeline")
export function avaText(L, zm, a) {
  const sub = { minus: '−', plus: '+' }[a.sub] || '', top = Math.max(a.level, a.levelHigh || 0), R = lvl => riskName(L, lvl);
  return { top, badge: top + (top === a.level ? sub : ''), title: a.levelHigh && a.levelHigh !== a.level
    ? !a.bound ? (a.levelHigh > a.level ? L('Risque d’avalanche {0}/5 · {1} au-dessus de la limite de la forêt', 'Avalanche danger {0}/5 · {1} above the tree line', a.levelHigh, R(a.levelHigh))
        : L('Risque d’avalanche {0}/5 · {1} sous la limite de la forêt', 'Avalanche danger {0}/5 · {1} below the tree line', a.level, R(a.level)))
      : a.levelHigh < a.level ? L('Risque d’avalanche {0}/5 · {1} en dessous de {2}', 'Avalanche danger {0}/5 · {1} below {2}', a.level, R(a.level), zm(a.bound))
      : L('Risque d’avalanche {0}/5 · {1} au-dessus de {2}', 'Avalanche danger {0}/5 · {1} above {2}', a.levelHigh, R(a.levelHigh), zm(a.bound))
    : L('Risque d’avalanche {0}/5 · {1}', 'Avalanche danger {0}/5 · {1}', a.level + sub, R(a.level)) };
}
// who publishes the bulletin, for a page that shows no level
export const avaWho = (L, P, ava) => `${ava.provider === 'slf' ? 'SLF' : ava.region ? ava.service : 'Météo-France'}, ${P(ava)}`;
// where the level comes from
export const avaSource = (L, P, ava) => (ava.provider === 'slf' ? L('Bulletin d’avalanches SLF, {0}', 'SLF avalanche bulletin, {0}', P(ava))
  : ava.region ? L('Bulletin d’avalanches {0}, {1}', 'Avalanche bulletin {0}, {1}', ava.service, P(ava)) : L('Bulletin Météo-France, {0}, relayé par la station', 'Météo-France bulletin, {0}, via the resort', P(ava)));
// what the level is about: the slopes beside the runs, not the runs the resort has opened
export const avaOff = L => L('Hors des pistes ouvertes', 'Away from the open runs');
