---
title: Wie viele Pistenkilometer? Die Skigebiete, Christoph Schrahe und wir
description: Skigebiete werben mit Pistenkilometern, die ein deutscher Berater als Erster nachgemessen hat. Wir wiederholen die Übung mit OpenStreetMap: die Abweichungen, die +30-%-Regel und ein Fehler, den uns dieser Vergleich korrigieren liess.
---
## Drei Arten zu zählen

Die Pistenkilometer sind die erste Zahl in jedem Skigebietsprospekt, und sie hängen stark davon ab, wie man zählt:

- **die Pistenmitte**: die Länge entlang der Mitte der Piste, jeder Abschnitt nur einmal gezählt. Das ist die Methode unabhängiger Messungen, und unsere;
- **die Pistenmitte plus 30 %**: Domaines Skiables de France, der Verband der französischen Bergbahnen, empfiehlt, zur Länge der Pistenmitte 30 % für die Schwünge der Skifahrer hinzuzurechnen. [La Clusaz schreibt das auf seinen Pistenplan](https://www.laclusaz.com/en/ski/trail-map/);
- **freies Zählen**: Abschnitte doppelt gezählt, wo sich zwei Pisten eine Strecke teilen, Skirouten eingeschlossen, «gefahrene» statt gemessene Längen.

## Christoph Schrahe, der Pistenvermesser

Von 2013 bis 2019 veröffentlichte der deutsche Berater Christoph Schrahe (Montenius Consult) jedes Jahr [eine Liste der grössten Skigebiete der Welt](https://www.pistelength.com/the-100-biggest-ski-resorts.html), selbst entlang der Pistenmitte gemessen ([seine Methode](https://www.pistelength.com/method.html)). 2016 ergab seine Studie, dass 38 der 56 grössten französischen Skigebiete über 30 % mehr Pisten angaben, als sie haben ([The Local](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size)). Seine Liste ist nicht mehr herunterladbar; eine neue Ausgabe hängt von einem Crowdfunding ab. Wir zitieren hier nur seine Zahlen, die in der Presse veröffentlicht wurden.

## Was wir messen

Unsere Längen stammen von den in OpenStreetMap gezeichneten Pisten, horizontal entlang der Pistenmitte gemessen, jeder Abschnitt einmal gezählt, Verbindungswege eingeschlossen. **Dieser Vergleich hat uns einen Fehler finden lassen**: Bis zum 8. Dezember 2026 zählten wir für jede Piste nur ihre längste Abfahrt (ohne Varianten), und wir liessen Pisten aus OpenStreetMap weg, die auf dem offiziellen Plan des Skigebiets fehlen (Verbindungen, Ziehwege, Parks). Les 3 Vallées kam so auf 384 km. Das ist korrigiert, und der [Preis pro Kilometer]({{root}}forfaits/) wurde neu berechnet.

{{fig:km-claims | Pistenkilometer laut Skigebiet (offizielle Website), laut Christoph Schrahe (letzte veröffentlichte Zahl) und laut uns, ohne und mit der +30-%-Regel. Für Les Sybelles: Gesamtlänge der früheren offiziellen Website (2008) und 2015 veröffentlichte Messung von Christoph Schrahe.}}

- **{{n:name:les-3-vallees}}** gibt {{n:adv:les-3-vallees}} km an. Christoph Schrahe mass {{n:schrahe-year:les-3-vallees}} {{n:schrahe:les-3-vallees}} km, wir messen {{n:net:les-3-vallees}} ({{n:sch-share:les-3-vallees}} % seiner Messung). Mit der +30-%-Regel werden aus unseren {{n:net:les-3-vallees}} km {{n:x13:les-3-vallees}} km, nur {{n:gap13:les-3-vallees}} % neben der angegebenen Zahl.
- **{{n:name:paradiski}}** gibt {{n:adv:paradiski}} km an; Christoph Schrahe {{n:schrahe:paradiski}}, wir {{n:net:paradiski}} ({{n:sch-share:paradiski}} % seiner Messung). Mit +30 % kämen {{n:x13:paradiski}} km heraus: Paradiski gibt weniger an, als die Regel erlauben würde.
- **{{n:name:la-clusaz}}** gibt {{n:adv:la-clusaz}} km an und nennt die +30-%-Regel. Wir messen {{n:net:la-clusaz}} km Pistenmitte, also {{n:x13:la-clusaz}} km mit der Regel: bis auf {{n:gap13:la-clusaz}} % dieselbe Zahl.
- **{{n:name:les-sybelles}}** warb auf seiner früheren offiziellen Website (2008) mit {{n:adv:les-sybelles}} km; die heutige Website nennt keine Gesamtlänge mehr. Christoph Schrahe mass {{n:schrahe:les-sybelles}} km im Jahr {{n:schrahe-year:les-sybelles}} ([The Telegraph](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/)), wir messen {{n:net:les-sybelles}} ({{n:sch-share:les-sybelles}} % seiner Messung). Selbst mit der +30-%-Regel sind das nur {{n:x13:les-sybelles}} km, {{n:gap13:les-sybelles}} % unter der angegebenen Zahl.

Warum liegen wir in Les 3 Vallées und Paradiski noch etwas unter Christoph Schrahe? OpenStreetMap ist nicht vollständig; wir lassen Skirouten weg; wir messen horizontal (die Länge entlang des Hangs ist rund 3 % grösser); und seine Zahlen stammen von 2015 (Les Sybelles) oder 2019.

## Verbindungen zählen mit

Ein Teil der Kilometer sind keine Pisten mit Namen, sondern Verbindungen, Rückwege und Pisten, die der offizielle Plan nicht aufführt.

{{fig:km-network | Kilometer Pistenmitte pro Skigebiet: benannte Pisten des offiziellen Plans sowie Verbindungen oder OpenStreetMap-Pisten ausserhalb des offiziellen Plans. Grenzüberschreitende Gebiete: nur die französische Seite.}}

Über die {{n:nets}} Gebiete liegt der mittlere Anteil der Verbindungen bei {{n:net-median}} %; er erreicht {{n:links-share:paradiski}} % in Paradiski und {{n:links-share:les-3-vallees}} % in Les 3 Vallées.

## Was bleibt

- Eine Prospektzahl lässt sich nur mit einer gleich gezählten Zahl vergleichen. **Durch 1,3 geteilt** ergibt die Zahl eines Skigebiets, das der Empfehlung folgt, ungefähr die Länge der Pistenmitte.
- Unabhängige Messungen, die von Christoph Schrahe wie unsere, liegen unter den angegebenen Zahlen, und das ist normal: Sie zählen weder Schwünge noch doppelte Durchfahrten.
- Um Skigebiete zu vergleichen, zählt vor allem **überall dasselbe Mass**: Das macht unsere [Rangliste der Skipässe]({{root}}forfaits/).

## Quellen

Angegebene Zahlen: offizielle Websites von [Les 3 Vallées](https://www.les3vallees.com/en/), [Paradiski](https://www.paradiski.com/en/) und [La Clusaz](https://www.laclusaz.com/en/ski/trail-map/), abgerufen am 8. Dezember 2026. Messungen von Christoph Schrahe: [The Local, 2016](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size) und [InTheSnow, 2019](https://inthesnow.com/list-of-worlds-biggest-ski-areas-uses-new-measuring-formula-but-3-valleys-still-the-biggest). Unsere Messungen: OpenStreetMap und LiDAR-Gelände der IGN, bei jeder Datenaktualisierung neu berechnet.

Les Sybelles: [frühere offizielle Website sybelles.com, 2008](https://web.archive.org/web/20080509133931/http://www.sybelles.com/) (Internet Archive); Messung von Christoph Schrahe: [The Telegraph, 9. September 2015](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/).
