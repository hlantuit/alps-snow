// The first of the month as it is written in French (1er janvier) and Italian (1º gennaio): the browser's date format gives a bare 1 (1 Jan 2027). Other languages unchanged.
const MONTH = { fr: [/(^| )1 (?=janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)/, '$11er '], it: [/(^| )1 (?=gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)/, '$11º '] };
export const firstDay = (text, lang) => { const m = MONTH[String(lang).slice(0, 2)]; return m ? text.replace(...m) : text; };
