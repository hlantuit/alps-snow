---
title: Quanto costa un chilometro di pista, e cosa i chilometri non dicono
description: Più il comprensorio è grande, meno costa ogni chilometro di pista. Un buon indicatore, ma non tutto: paesaggio, servizi per i bambini, neve… e bisogna anche riuscire a sciare tutti quei chilometri.
---
## Il prezzo della grandezza

Abbiamo rilevato il prezzo dello skipass giornaliero adulti di {{n:areas}} comprensori francesi sul sito di ciascuna stazione e lo abbiamo diviso per i chilometri di piste misurati su questo sito. La differenza è enorme: il chilometro più economico è a **{{n:best}}** ({{n:best-perkm}} €/km), il più caro a **{{n:worst}}** ({{n:worst-perkm}} €/km).

Il motivo è semplice: il prezzo dello skipass segue molto poco la grandezza del comprensorio. **Ogni volta che un comprensorio raddoppia, il suo skipass costa solo circa {{n:slope}} € in più.** Un comprensorio quattro volte più grande costa quindi solo circa 2 × {{n:slope}} € in più, e lì ogni chilometro di pista costa molto meno. La classifica completa, ordinabile, è nella pagina [Skipass]({{root}}forfaits/).

## Più caro o più economico della sua grandezza

Tenuto conto della grandezza, resta la distanza di ogni comprensorio dalla tendenza: quanto costa in più o in meno di un comprensorio della stessa grandezza.

{{fig:size-trend | Scarto dello skipass giornaliero dalla tendenza prezzo–grandezza (prezzo rispetto al logaritmo dei km di piste). Blu: più economico del previsto per la sua grandezza; arancione: più caro. Sono confrontati solo gli skipass che coprono esattamente il comprensorio misurato.}}

{{n:within5}} comprensori su {{n:fitted}} restano entro 5 € dalla tendenza: i prezzi sono vicini. Per la sua grandezza, **{{n:under}}** è il più conveniente ({{n:under-eur}} sotto la tendenza) e **{{n:over}}** il più caro ({{n:over-eur}} sopra).

## Cosa i chilometri non dicono

Il prezzo al chilometro è un buon modo per confrontare i comprensori, ma una giornata sugli sci non si riduce a una lunghezza di piste. I chilometri non dicono nulla su:

- **il paesaggio**: sciare davanti al Monte Bianco o alla Meije non ha un prezzo al chilometro;
- **i bambini**: asilo, giardino della neve, scuola di sci, skipass famiglia, gratuità per i più piccoli;
- **la neve**: quota, esposizione e innevamento programmato decidono se un comprensorio è ancora sciabile a marzo;
- **il comfort**: impianti veloci o vecchi skilift, code nelle ore di punta;
- **il paese**: sci ai piedi, prezzi di alloggi e pasti, atmosfera.

## Si possono davvero sciare tutti quei chilometri?

Un grande comprensorio è un buon affare solo se si sfrutta la sua grandezza. Con i dati del sito abbiamo stimato quanto tempo serve a uno **sciatore veloce** per percorrere ogni pista una volta: ogni pista sciata senza fermarsi, più l’impianto più rapido che vi conduce, più {{n:queue-min}} minuti di coda e imbarco per risalita. Gli spostamenti da un settore o da una valle all’altra non sono contati: è un minimo.

{{fig:ride-all | Ore necessarie per percorrere una volta ogni pista del comprensorio, per uno sciatore veloce. Una settimana bianca: 6 giorni di 6 ore sulle piste.}}

Nel comprensorio **{{n:name:les-3-vallees}}**, con {{n:runs:les-3-vallees}} piste e {{n:km:les-3-vallees}} km, servono circa **{{n:hours:les-3-vallees}} ore**, cioè {{n:weeks:les-3-vallees}} settimane di sci, senza contare i passaggi tra le valli. E il {{n:hard:les-3-vallees}} % di quei chilometri sono piste rosse o nere: solo un buon sciatore può sfruttare tutto il comprensorio in una settimana, e nemmeno lui ci riesce davvero. Uno sciatore principiante o medio ha «solo» {{n:easykm:les-3-vallees}} km di piste verdi e blu.

All’altro estremo, un comprensorio di media grandezza come **{{n:name:les-sybelles}}** ({{n:km:les-sybelles}} km) si percorre in circa {{n:hours:les-sybelles}} ore: più o meno una settimana. In tutto, {{n:over-week}} comprensori richiedono più di una settimana per essere sciati interamente.

## Due limiti di questi numeri

**Solo i grandi comprensori.** Questi {{n:areas}} comprensori sono i più grandi della Francia, su diverse centinaia di stazioni francesi; il più piccolo, {{n:min-name}}, ha {{n:min-km}} km. Le piccole stazioni di paese, spesso molto più economiche e a volte gestite dal comune, non ci sono. La tendenza prezzo–grandezza vale quindi solo per i comprensori medi e grandi; non dice nulla di una stazione di 10 km.

**Campioni di grandezza diversa da un paese all’altro.** Nella pagina [Skipass]({{root}}forfaits/) la Francia conta {{n:fr-n}} comprensori, la Svizzera {{n:ch-n}} e l’Austria {{n:at-n}}. Il comprensorio mediano ha {{n:fr-median}} km in Francia, {{n:ch-median}} km in Svizzera e {{n:at-median}} km in Austria. Ogni paese mescola comprensori grandi e piccoli in proporzioni diverse, a seconda delle stazioni che abbiamo rilevato: una media «Francia», «Svizzera» o «Austria» dipende quindi soprattutto da questo campione, il che falsa ogni confronto tra medie nazionali. Confrontate comprensori di grandezza simile, non medie nazionali.

**Uno skipass di un giorno, non di una settimana.** Tutti i prezzi sono quelli dello skipass giornaliero adulti. Uno skipass di 6 giorni non costa sei volte tanto, e lo sconto varia molto da una stazione all’altra; a questo si aggiungono prezzi online, offerte di inizio e fine stagione, skipass famiglia e stagionali. Per una settimana di sci la classifica può quindi essere diversa. Non abbiamo ancora raccolto i prezzi degli skipass di 6 giorni.

## In breve

- Il prezzo al chilometro è un **buon indicatore**: i grandi comprensori offrono molte più piste per uno skipass di poco più caro.
- Ma per una settimana, **un comprensorio che si può sciare per intero** vale spesso più di uno enorme di cui si vedrà solo una parte, soprattutto in famiglia o con principianti.
- I comprensori molto grandi sono fatti per sciatori bravi e veloci, o per chi ci torna più volte.

## Metodo

Prezzo: skipass giornaliero adulti a tariffa piena, alta stagione 2026-27, letto sul sito di ciascuna stazione (link «prezzi» nella pagina [Skipass]({{root}}forfaits/)). Piste: OpenStreetMap, ogni tratto contato una volta lungo l’asse della pista, collegamenti inclusi; lunghezze e pendenze misurate sul rilievo LiDAR dell’IGN; per i comprensori transfrontalieri è misurato solo il versante francese. Tempo di discesa: la lunghezza della pista a una media di 13 m/s (47 km/h), il ritmo di un buon sciatore senza soste; impianti: durata del tragitto da OpenStreetMap, altrimenti stimata dalla lunghezza e dal tipo. Tutte le cifre di questo articolo vengono ricalcolate a ogni aggiornamento dei dati.
