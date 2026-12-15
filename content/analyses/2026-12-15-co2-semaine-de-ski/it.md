---
title: La CO₂ di una settimana di sci: conta il viaggio, non gli impianti
description: Da 26 città d’Europa a 143 comprensori delle Alpi: quanto emette una settimana di sci in treno, in auto o in aereo, accanto a una settimana al mare. Con un calcolatore.
time: 21:00
---
## Meno di una settimana al mare in aereo

Lo sci ha una cattiva fama per il clima: cannoni da neve, battipista, impianti che girano tutto il giorno. Abbiamo quindi sommato un’intera settimana per una persona, con il viaggio, sette notti e gli impianti. Da Parigi a Les Sybelles in auto, in tre, si arriva a circa **{{n:c-paris-car}} kg di CO₂e**. In treno, circa **{{n:c-paris-train}} kg**. Una settimana a Maiorca in aereo: circa **{{n:c-paris-mallorca}} kg**, cioè {{n:c-ratio-car}} settimane di sci in auto.

Scegliete la vostra città e il vostro comprensorio:

{{app:carbon}}

Abbiamo fatto il calcolo per {{n:c-cities}} città e {{n:c-areas}} comprensori, {{n:c-pairs}} viaggi in tutto. In tre in auto, la settimana di sci emette meno di Maiorca in aereo nel **{{n:c-win-car3}}** dei casi. In treno, sempre.

## È l’aereo, non lo sci

Gli impianti, la battitura e l’innevamento fanno circa {{n:c-play}} kg per la settimana, il {{n:c-play-share}} del totale da Parigi in auto. Il viaggio pesa tre volte tanto.

Nemmeno il mare è colpevole. Andare da Parigi al Mediterraneo in auto dà circa {{n:c-paris-sea-car}} kg per la settimana, quasi come la settimana di sci in auto. A cambiare tutto è l’aereo: {{n:c-paris-mallorca-travel}} kg per i voli verso Maiorca, {{n:c-paris-canaries-travel}} kg per le Canarie, {{n:c-paris-maldives-travel}} kg per le Maldive. Una settimana alle Maldive vale circa {{n:c-ratio-maldives}} settimane di sci in auto.

Vale anche per chi prende l’aereo per andare a sciare. Da Londra a Les Sybelles, la settimana passa da {{n:c-london-train}} kg in treno a {{n:c-london-plane}} kg in aereo.

{{fig:co2-cities | Una settimana per una persona, da ogni città, in tre in auto. Barra blu: lo sci in auto, dal comprensorio che emette meno a quello che emette di più tra i 143. Valori medi, con un margine di circa un terzo in più o in meno per auto e aereo, maggiore per il treno.}}

## Tre cose che contano

- **Riempire l’auto.** Da soli al volante da Parigi, la settimana passa da {{n:c-paris-car}} a {{n:c-paris-alone}} kg. Il vantaggio su Maiorca vale allora solo nell’{{n:c-win-car1}} dei casi, invece che in quasi tutti.
- **Prendere il treno o il pullman.** Da Parigi, il viaggio scende da {{n:c-paris-car-travel}} kg in auto a circa {{n:c-paris-train-travel}} kg in treno, o {{n:c-paris-coach-travel}} kg in pullman.
- **Restare di più, partire meno spesso.** Il viaggio conta una volta sola, per un fine settimana come per quindici giorni.

## Un altro calcolo, lo stesso ordine

Nel 2018 l’agenzia austriaca per l’ambiente ha confrontato sette tipi di vacanza per viaggiatori austriaci. Trova 20 kg al giorno per lo sci in treno, 33 in auto e 159 per una vacanza in Spagna in aereo. Lo studio è stato commissionato dall’associazione austriaca degli impianti a fune, ma un’estate in Austria in auto vi risulta allo stesso livello dello sci in auto. Usiamo i suoi dati su alloggio e attività per una parte dei nostri valori bassi e alti: non è quindi una verifica del tutto indipendente.

{{fig:co2-uba | Sette vacanze di viaggiatori austriaci, in kg di CO₂e per persona e al giorno. Fonte: Umweltbundesamt, dicembre 2018.}}

## Che cosa resta fuori

Il cibo, gli sci e i vestiti, e i servizi della località (strade, rifiuti, edifici pubblici) non sono contati, né per lo sci né per il mare. Non è poco. Uno studio francese per La Clusaz, Le Grand-Bornand e Tignes stima una giornata di sci a {{n:c-utopies}} kg tutto compreso, di cui circa {{n:c-gear-day}} kg per queste tre voci. Abbiamo letto queste cifre nell’infografica dello studio, [riprodotta da La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone), e [citate da makesense](https://chiche.makesense.org/media/environnement/8-actions-pour-reduire-son-impact-ecologique-aux-sports-dhiver), non nel rapporto completo. Aggiungerebbe circa {{n:c-gear}} kg alla settimana. Anche aggiungendoli allo sci e niente al mare, la settimana di sci in auto resta sotto Maiorca nel {{n:c-win-car3gear}} dei casi.

## Limiti

- **I fattori cambiano da un paese all’altro.** Prendiamo il più basso e il più alto dei valori ufficiali francesi, tedeschi, austriaci e britannici e mostriamo il valore di mezzo. Con il più alto per lo sci e il più basso per Maiorca, il risultato vale ancora nell’{{n:c-win-car3worst}} dei casi, in tre in auto.
- **Gli aerei non scaldano il clima solo con la CO₂**, ma anche con le scie e gli ossidi di azoto. I valori ufficiali ne tengono conto, con moltiplicatori diversi e ancora incerti.
- **Il treno** si suppone percorra la stessa distanza della strada, con 40 km di pullman alla fine. Non abbiamo verificato che ogni viaggio in treno o ogni volo esista.
- **L’alloggio** varia molto: da 3 a 11 kg per notte e per persona in montagna, secondo il riscaldamento e l’albergo.
- Una settimana di sci non è di per sé a basse emissioni. Emette solo meno di una vacanza in aereo.

## Metodo

Per persona: viaggio di andata e ritorno, sette notti, impianti e attività. Emissioni dell’uso di carburanti ed elettricità, produzione compresa, ma non quelle della costruzione di auto, aerei e ferrovie.

Distanze su strada: [OSRM](https://project-osrm.org/) su OpenStreetMap, fino al primo paese di ogni comprensorio. Voli: linea retta tra aeroporti, poi pullman dall’aeroporto. Mare in auto: la più vicina su strada di sette località del Mediterraneo.

Fattori: [Base Empreinte dell’ADEME](https://impactco2.fr/) (Francia), [Umweltbundesamt](https://www.umweltbundesamt.de/themen/verkehr/emissionsdaten) (Germania, 2024), [Umweltbundesamt](https://www.umweltbundesamt.at/fileadmin/site/themen/mobilitaet/daten/ekz_pkm_verkehrsmittel.pdf) (Austria, maggio 2026), [DESNZ 2026](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026) (Regno Unito). Alloggio: agenzia austriaca e DESNZ, due persone per camera. Impianti: 4,03 kg per giornata-sciatore a [La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone) (2022-23, senza il viaggio degli sciatori) e 6 kg al giorno nello [studio austriaco](https://wko.at/ooe/transport-verkehr/seilbahnen/treibhausgasbilanz-urlaubsreisevergleich-factsheet.pdf). Giornata di sci tutto compreso: Utopies per l’ADEME, febbraio 2022, infografica [riprodotta da La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone); stesse quote [citate da makesense](https://chiche.makesense.org/media/environnement/8-actions-pour-reduire-son-impact-ecologique-aux-sports-dhiver). Totali arrotondati a 10 kg.
