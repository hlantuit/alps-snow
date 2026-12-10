---
title: Facile o difficile? La vera pendenza dei comprensori sciistici
description: Abbiamo misurato la pendenza di ogni pista su modelli del terreno precisi, senza guardarne il colore. Alcuni comprensori sono difficili per due terzi, altri quasi tutti dolci, e una rossa non è ugualmente ripida ovunque.
---
## Misurare invece di fidarsi del colore

Il colore di una pista lo sceglie la stazione, secondo i propri criteri. Dice se una pista è più difficile di un’altra dello stesso comprensorio, ma non per forza che una rossa di un comprensorio sia ripida quanto una rossa di quello vicino. Abbiamo quindi misurato la pendenza di ogni pista di {{n:d-n}} comprensori delle Alpi, su modelli del terreno precisi (per lo più LiDAR), senza guardarne il colore.

Per ogni pista teniamo ciò che fa paura a uno sciatore: i **100 metri più ripidi** e la pendenza che la pista supera su un decimo della sua lunghezza. In base a questa pendenza, ogni pista rientra in una classe:

- **facile**: meno di {{n:d-lim0}}, un pendio da principianti;
- **media**: da {{n:d-lim0}} a {{n:d-lim1}}, quello che ci si aspetta da una blu;
- **difficile**: da {{n:d-lim1}} a {{n:d-lim2}}, una rossa;
- **molto difficile**: {{n:d-lim2}} e oltre, una nera.

Contano anche i collegamenti e le stradine: anche un principiante deve percorrerli. Sull’insieme dei comprensori, {{n:d-all-easy}} delle piste sono facili, {{n:d-all-mid}} medie e {{n:d-all-hard}} difficili o molto difficili.

## Dal più difficile al più facile

{{fig:difficulty | Quota dei chilometri di piste di ogni comprensorio in ciascuna classe di pendenza misurata (non il colore della mappa). In ordine di quota di piste difficili e molto difficili, indicata a destra. Codice del paese dopo il nome.}}

Le differenze sono grandi. A **{{n:d-hardest}}**, {{n:d-hardest-pct}} delle piste sono difficili o molto difficili; a **{{n:d-second}}**, {{n:d-second-pct}}. All’altro estremo, a **{{n:d-easiest}}**, solo {{n:d-easiest-pct}}. {{n:d-over50}} comprensori hanno almeno metà delle piste su pendii difficili; {{n:d-under30}} ne hanno meno del 30 %.

I comprensori più dolci sono soprattutto nelle Dolomiti e nel resto d’Italia: i grandi altipiani di **{{n:d-name:val-gardena}}** ({{n:d-hard:val-gardena}} di piste difficili) o dell’**{{n:d-name:alta-badia}}** ({{n:d-hard:alta-badia}}) sono fatti per lunghe discese facili. In testa alla classifica ci sono soprattutto comprensori austriaci e francesi.

**{{n:d-name:les-sybelles}}** è a metà classifica ({{n:d-rank:les-sybelles}}° su {{n:d-n}}): {{n:d-hard:les-sybelles}} di piste difficili e {{n:d-easymid:les-sybelles}} di piste facili o medie. Per confronto: **{{n:d-name:les-3-vallees}}** ha {{n:d-hard:les-3-vallees}} di piste difficili, **{{n:d-name:ski-arlberg}}** {{n:d-hard:ski-arlberg}}, **{{n:d-name:zermatt}}** {{n:d-hard:zermatt}}.

## Una rossa non è ugualmente ripida ovunque

Le piste dello stesso colore non hanno la stessa pendenza da un paese all’altro.

{{fig:colour-steepness | Pendenza mediana delle piste di ogni colore (ponderata per lunghezza), per paese, e per Les Sybelles. Stessa pendenza misurata di sopra: i 100 m più ripidi e la pendenza superata sul 10 % della pista. Svizzera, Austria e Italia non hanno quasi piste verdi.}}

Una rossa francese ha una pendenza mediana di **{{n:d-col:FR-red}}**, una rossa italiana di {{n:d-col:IT-red}}, una rossa svizzera di {{n:d-col:CH-red}}. Lo stesso scarto per le nere: {{n:d-col:FR-black}} in Francia, {{n:d-col:IT-black}} in Italia. E una blu italiana ({{n:d-col:IT-blue}}) è appena più ripida di una verde francese ({{n:d-col:FR-green}}). Uno sciatore a suo agio sulle rosse italiane può quindi essere sorpreso da una rossa francese dello stesso colore.

## Cosa la pendenza non dice

La pendenza è la prima cosa che rende difficile una pista, ma non l’unica. Non dice nulla:

- della **larghezza**: un pendio ripido ma largo si affronta, un passaggio ripido e stretto molto meno;
- della **neve**: ghiaccio al mattino, gobbe nel pomeriggio, neve pesante in primavera;
- dell’**esposizione**: un salto accanto alla pista fa paura anche su una pendenza media;
- dell’**affollamento**: una blu piena di gente può essere più difficile di una rossa vuota;
- del **fuoripista**: sono misurate solo le piste segnalate, non gli itinerari né la neve fresca.

## In breve

- Per i **principianti**, guardate la quota di verde nel grafico, non i chilometri totali: un grande comprensorio può avere poche piste facili, a volte lontane tra loro.
- Per i **buoni sciatori**, i comprensori in cima alla classifica offrono più pendenza.
- **Lo stesso colore non è la stessa pendenza** da un paese all’altro: in Francia rosse e nere sono più ripide che in Italia.

## Metodo

Piste: OpenStreetMap, ogni tratto contato una volta lungo l’asse della pista, collegamenti compresi. In Svizzera, Austria e Italia le piste senza nome di OpenStreetMap sono tenute come collegamenti. Terreno: IGN LiDAR HD (Francia), swissALTI3D (Svizzera), BEV ALS 1 m (Austria), il modello a 2,5 m della Provincia di Bolzano (Alto Adige) e TINITALY a 10 m per il resto d’Italia, più liscio: brevi passaggi ripidi vi risultano un po’ più dolci. Pendenza lungo la pista, su ±10 m; pendenza di una pista = 0,65 × i suoi 100 m più ripidi + 0,35 × la pendenza superata sul 10 % della sua lunghezza, l’indice di difficoltà delle pagine piste, tarato su Les Sybelles. Le classi sono nostre; nessuna norma comune fissa la pendenza di un colore in tutti i paesi. Tutti i numeri sono ricalcolati a ogni aggiornamento dei dati.
