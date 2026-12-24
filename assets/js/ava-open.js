// Warning regions whose avalanche service does not publish its levels under an open licence known to us (checked 24 Dec
// 2026; same list as CLOSED in scripts/make-avalanche-regions.py): Lower and Upper Austria, Styria, Vorarlberg, Bavaria
// and Livigno's own bulletin. Their level is neither fetched nor shown (owner, 24 Dec 2026): the page links to the bulletin.
export const avaOpen = region => !/^(AT-0[3468]|DE-BY|IT-25-SO-LI)(-|$)/.test(region || '');
