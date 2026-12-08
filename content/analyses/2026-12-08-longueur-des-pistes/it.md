---
title: Quanti chilometri di piste? Le stazioni, Christoph Schrahe e noi
description: Le stazioni annunciano chilometri di piste che un consulente tedesco è stato il primo a rimisurare. Rifacciamo l’esercizio con OpenStreetMap: gli scarti, la regola del +30 % e un errore che questo confronto ci ha fatto correggere.
---
## Tre modi di contare

I chilometri di piste sono il primo numero di ogni dépliant di stazione, e dipendono molto da come si conta:

- **l’asse della pista**: la lunghezza misurata al centro della pista, ogni tratto contato una sola volta. È il metodo delle misure indipendenti, e il nostro;
- **l’asse più 30 %**: Domaines Skiables de France, l’associazione degli impianti francesi, raccomanda di aggiungere il 30 % alla lunghezza dell’asse per tenere conto delle curve degli sciatori. [La Clusaz lo scrive sulla sua mappa delle piste](https://www.laclusaz.com/en/ski/trail-map/);
- **il conteggio libero**: tratti contati due volte dove due piste condividono un passaggio, itinerari fuoripista inclusi, lunghezze «sciate» invece che misurate.

## Christoph Schrahe, il misuratore di piste

Dal 2013 al 2019 il consulente tedesco Christoph Schrahe (Montenius Consult) ha pubblicato ogni anno [la lista dei più grandi comprensori del mondo](https://www.pistelength.com/the-100-biggest-ski-resorts.html), misurati da lui lungo l’asse delle piste ([il suo metodo](https://www.pistelength.com/method.html)). Nel 2016 il suo studio concludeva che 38 dei 56 maggiori comprensori francesi dichiaravano oltre il 30 % di piste in più di quante ne abbiano ([The Local](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size)). La sua lista non è più scaricabile; una nuova edizione dipende da un crowdfunding. Citiamo qui solo le sue cifre rese pubbliche dalla stampa.

## Cosa misuriamo

Le nostre lunghezze vengono dalle piste disegnate in OpenStreetMap, misurate in orizzontale lungo il loro asse, ogni tratto contato una volta, collegamenti inclusi. **Questo confronto ci ha fatto trovare un errore**: fino all’8 dicembre 2026 contavamo per ogni pista solo la sua discesa più lunga (senza varianti) e tralasciavamo le piste di OpenStreetMap assenti dalla mappa ufficiale della stazione (collegamenti, stradine, park). Les 3 Vallées risultava così di 384 km. È corretto, e il [prezzo al chilometro]({{root}}forfaits/) è stato ricalcolato.

{{fig:km-claims | Chilometri di piste secondo la stazione (il suo sito ufficiale), secondo Christoph Schrahe (ultima cifra pubblicata) e secondo noi, senza e con la regola del +30 %. Les Sybelles non indica un totale sul suo sito ufficiale.}}

- **{{n:name:les-3-vallees}}** annuncia {{n:adv:les-3-vallees}} km. Christoph Schrahe ne misurava {{n:schrahe:les-3-vallees}} nel {{n:schrahe-year:les-3-vallees}}, noi ne misuriamo {{n:net:les-3-vallees}} (il {{n:sch-share:les-3-vallees}} % della sua misura). Con la regola del +30 %, i nostri {{n:net:les-3-vallees}} km diventano {{n:x13:les-3-vallees}} km, a {{n:gap13:les-3-vallees}} % dalla cifra annunciata.
- **{{n:name:paradiski}}** annuncia {{n:adv:paradiski}} km; Christoph Schrahe {{n:schrahe:paradiski}}, noi {{n:net:paradiski}} (il {{n:sch-share:paradiski}} % della sua misura). Con il +30 % si arriverebbe a {{n:x13:paradiski}} km: Paradiski annuncia meno di quanto la regola permetterebbe.
- **{{n:name:la-clusaz}}** annuncia {{n:adv:la-clusaz}} km precisando la regola del +30 %. Misuriamo {{n:net:la-clusaz}} km d’asse, cioè {{n:x13:la-clusaz}} km con la regola: la stessa cifra a meno del {{n:gap13:la-clusaz}} %.
- **{{n:name:les-sybelles}}** non indica un totale sul suo sito ufficiale. Misuriamo {{n:net:les-sybelles}} km d’asse, cioè {{n:x13:les-sybelles}} km con la regola.

Perché restiamo un po’ sotto Christoph Schrahe? OpenStreetMap non è completo; escludiamo gli itinerari fuoripista; misuriamo in orizzontale (la lunghezza lungo il pendio è circa il 3 % maggiore); e le sue cifre risalgono al 2019.

## Anche i collegamenti contano

Una parte dei chilometri non è fatta di piste con un nome, ma di collegamenti, percorsi di rientro e piste che la mappa ufficiale non elenca.

{{fig:km-network | Chilometri d’asse di piste per comprensorio: piste con nome della mappa ufficiale, e collegamenti o piste di OpenStreetMap fuori dalla mappa ufficiale. Comprensori transfrontalieri: solo il versante francese.}}

Sui {{n:nets}} comprensori, la quota mediana di collegamenti è del {{n:net-median}} %; arriva al {{n:links-share:paradiski}} % a Paradiski e al {{n:links-share:les-3-vallees}} % a Les 3 Vallées.

## In sintesi

- Una cifra da dépliant si può confrontare solo con una cifra contata allo stesso modo. **Divisa per 1,3**, la cifra di una stazione che segue la raccomandazione dà all’incirca la lunghezza dell’asse.
- Le misure indipendenti, quelle di Christoph Schrahe come le nostre, sono più basse delle cifre annunciate, ed è normale: non contano né le curve né i doppi passaggi.
- Per confrontare i comprensori conta usare **la stessa misura ovunque**: è ciò che fa la nostra [classifica degli skipass]({{root}}forfaits/).

## Fonti

Cifre annunciate: siti ufficiali di [Les 3 Vallées](https://www.les3vallees.com/en/), [Paradiski](https://www.paradiski.com/en/) e [La Clusaz](https://www.laclusaz.com/en/ski/trail-map/), consultati l’8 dicembre 2026. Misure di Christoph Schrahe: [The Local, 2016](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size) e [InTheSnow, 2019](https://inthesnow.com/list-of-worlds-biggest-ski-areas-uses-new-measuring-formula-but-3-valleys-still-the-biggest). Le nostre misure: OpenStreetMap e rilievo LiDAR dell’IGN, ricalcolate a ogni aggiornamento dei dati.
