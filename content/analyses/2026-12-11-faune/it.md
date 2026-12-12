---
title: Fauna e flora dei comprensori sciistici, da 6 milioni di osservazioni
description: Stambecchi, gipeti, marmotte, stelle alpine, lupi: cosa hanno osservato i naturalisti attorno a 143 comprensori delle Alpi dal 2000, e perché ne conosciamo soprattutto l’estate.
time: 18:00
---
## Cosa hanno visto i naturalisti attorno alle piste

Un comprensorio sciistico è anche un pezzo di montagna dove vivono stambecchi, gipeti, marmotte e migliaia di piante. Abbiamo contato cosa è stato osservato attorno a ciascuno dei {{n:w-areas}} comprensori del sito in [GBIF](https://www.gbif.org/), la banca dati mondiale e aperta delle osservazioni di specie: quelle dei programmi di monitoraggio, dei musei e delle app naturalistiche come iNaturalist o Observation.org. In tutto, circa **{{n:w-records}}** osservazioni dal 2000, nel rettangolo attorno alle piste di ogni comprensorio, allargato di un chilometro.

Questi numeri dicono dove la gente ha guardato tanto quanto cosa vive lì. Una località molto frequentata d’estate, accanto a un parco nazionale, ha molte più osservazioni di un piccolo comprensorio tranquillo. Ne teniamo conto più sotto.

## Le piste le conosciamo d’estate

**{{n:w-summer}}** delle osservazioni sono fatte da giugno a settembre, e solo **{{n:w-winter}}** da dicembre a marzo, durante la stagione sciistica. A luglio ce ne sono {{n:w-jul-jan}} volte più che a gennaio. Sotto la neve le piante non si vedono, e i naturalisti arrivano con gli escursionisti.

{{fig:wildlife-months | Quota delle osservazioni di ogni mese, tutti i comprensori insieme, da settembre ad agosto. In arancione, i mesi della stagione sciistica (da dicembre a marzo).}}

Metà delle osservazioni ({{n:w-plants}}) sono piante, {{n:w-birds}} uccelli, {{n:w-insects}} insetti (soprattutto farfalle) e {{n:w-mammals}} mammiferi.

## Il maggior numero di specie

Il record va a **{{n:w-sp1}}**: **{{n:w-sp1-n}}** specie diverse, su {{n:w-sp1-rec}} osservazioni. Seguono **{{n:w-sp2}}** ({{n:w-sp2-n}}) e **{{n:w-sp3}}** ({{n:w-sp3-n}}). Il numero più basso è a **{{n:w-splast}}** ({{n:w-splast-n}} specie).

Ma il numero di specie segue prima di tutto il numero di osservazioni: quando le osservazioni raddoppiano, si trovano in media il {{n:w-double}} di specie in più. Per confrontare i comprensori guardiamo quindi quante specie ha ciascuno **rispetto a quante ne fa attendere il suo numero di osservazioni** (la linea gialla).

{{fig:wildlife-effort | Ogni punto è un comprensorio: numero di specie secondo il numero di osservazioni dal 2000, su due scale logaritmiche. Linea gialla: la tendenza di tutti i comprensori. Sopra, più specie del previsto.}}

I comprensori più ricchi rispetto alle loro osservazioni sono **{{n:w-rich1}}** ({{n:w-rich1-x}} volte le specie attese), **{{n:w-rich2}}** ({{n:w-rich2-x}}) e **{{n:w-rich3}}** ({{n:w-rich3-x}}). Valberg e Limone Piemonte, anch’essi in alto, sono nelle Alpi Marittime, note per le loro numerose piante che non si trovano altrove.

## Venti specie dell’alta montagna

Abbiamo seguito venti specie simbolo. Alcune sono ovunque: il gracchio alpino, l’uccello nero che viene a beccare sulle terrazze, è osservato in {{n:w-n-pyrrhocorax-graculus}} comprensori su {{n:w-areas}}, la marmotta in {{n:w-n-marmota-marmota}}, l’aquila reale in {{n:w-n-aquila-chrysaetos}} e la stella alpina in {{n:w-n-leontopodium-nivale}}.

{{fig:wildlife-species | Numero di comprensori (su 143) dove ogni specie è stata osservata dal 2000, e numero totale di osservazioni. In blu più scuro, le specie senza osservazioni a Les Sybelles.}}

- Il **gipeto**, il grande avvoltoio reintrodotto sulle Alpi dagli anni Ottanta, è stato visto attorno a {{n:w-n-gypaetus-barbatus}} comprensori; più spesso a **{{n:w-top-gypaetus-barbatus}}**.
- Lo **stambecco** attorno a {{n:w-n-capra-ibex}} comprensori, più spesso a **{{n:w-top-capra-ibex}}**, accanto al parco della Vanoise.
- Il **lupo** ha osservazioni attorno a {{n:w-n-canis-lupus}} comprensori, la **lince** {{n:w-n-lynx-lynx}} e l’**orso bruno** {{n:w-n-ursus-arctos}}.
- Il **fagiano di monte** ({{n:w-n-lyrurus-tetrix}} comprensori) e la **pernice bianca** ({{n:w-n-lagopus-muta}}) passano l’inverno nella neve, vicino alle piste e al fuoripista.

Uno zero non vuol dire che la specie sia assente: forse nessuno l’ha segnalata, e la posizione delle specie sensibili (lupo, orso, galliformi) è spesso sfocata o trattenuta prima di arrivare in GBIF.

## Les Sybelles

- **{{n:w-syb-species}}** specie su {{n:w-syb-records}} osservazioni (posto {{n:w-syb-rank}} su {{n:w-areas}}), cioè {{n:w-syb-x}} volte le specie attese per quel numero di osservazioni: nella media.
- {{n:w-syb-pyrrhocorax-graculus}} osservazioni di gracchi alpini, {{n:w-syb-gentiana-acaulis}} di genziane di Koch, {{n:w-syb-parnassius-apollo}} di farfalle apollo, {{n:w-syb-aquila-chrysaetos}} di aquile reali, {{n:w-syb-marmota-marmota}} di marmotte, {{n:w-syb-gypaetus-barbatus}} di gipeti e {{n:w-syb-capra-ibex}} di stambecchi.
- Il {{n:w-syb-winter}} delle osservazioni è fatto da dicembre a marzo.

## Metodo

Osservazioni da [GBIF](https://www.gbif.org/) (API di ricerca, aperta e gratuita), scaricate a dicembre 2026: con coordinate, senza problemi di posizione segnalati, dal 2000 al 2026, solo presenze. Zona: il rettangolo attorno alle piste del comprensorio, allargato di un chilometro (paesi e boschi compresi). Specie: numero di specie diverse. Tendenza: regressione del logaritmo del numero di specie sul logaritmo del numero di osservazioni; «volte le specie attese» = specie osservate / specie della tendenza. I dati vengono da centinaia di dataset, ciascuno con la sua licenza (CC0, CC BY, CC BY-NC); ripubblichiamo solo dei conteggi.
