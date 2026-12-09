---
title: Hoeveel kilometer piste? De skigebieden, Christoph Schrahe en wij
description: Skigebieden adverteren met kilometers piste die een Duitse consultant als eerste opnieuw heeft gemeten. Wij doen het over met OpenStreetMap: de verschillen, de +30 %-regel en een fout die deze vergelijking ons liet corrigeren.
---
## Drie manieren van tellen

Het aantal kilometers piste is het eerste getal in elke folder van een skigebied, en het hangt sterk af van hoe je telt:

- **de middellijn**: de lengte gemeten langs het midden van de piste, elk stuk één keer geteld. Dat is de methode van onafhankelijke metingen, en de onze;
- **de middellijn plus 30 %**: Domaines Skiables de France, de Franse vereniging van liftbedrijven, raadt aan 30 % bij de lengte van de middellijn op te tellen voor de bochten van de skiërs. [La Clusaz zet dat op zijn pistekaart](https://www.laclusaz.com/en/ski/trail-map/);
- **vrij tellen**: stukken dubbel geteld waar twee pistes een traject delen, offpisteroutes inbegrepen, “geskiede” in plaats van gemeten lengtes.

## Christoph Schrahe, de pistelandmeter

Van 2013 tot 2019 publiceerde de Duitse consultant Christoph Schrahe (Montenius Consult) elk jaar [een lijst van de grootste skigebieden ter wereld](https://www.pistelength.com/the-100-biggest-ski-resorts.html), door hemzelf gemeten langs de middellijn van de pistes ([zijn methode](https://www.pistelength.com/method.html)). In 2016 concludeerde zijn studie dat 38 van de 56 grootste Franse skigebieden meer dan 30 % meer piste opgaven dan ze hebben ([The Local](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size)). Zijn lijst is niet meer te downloaden; een nieuwe editie hangt af van crowdfunding. We citeren hier alleen zijn cijfers die de pers openbaar heeft gemaakt.

## Wat wij meten

Onze lengtes komen van de pistes die in OpenStreetMap zijn getekend, horizontaal gemeten langs hun middellijn, elk stuk één keer geteld, verbindingen inbegrepen. **Deze vergelijking liet ons een fout vinden**: tot 8 december 2026 telden we voor elke piste alleen de langste afdaling (zonder varianten) en lieten we OpenStreetMap-pistes weg die op de officiële kaart van het gebied ontbreken (verbindingen, paadjes, parken). Les 3 Vallées kwam zo uit op 384 km. Dat is gecorrigeerd, en de [prijs per kilometer]({{root}}forfaits/) is opnieuw berekend.

{{fig:km-claims | Kilometers piste volgens het skigebied (zijn officiële website), volgens Christoph Schrahe (laatst gepubliceerde cijfer) en volgens ons, zonder en met de +30 %-regel. Voor Les Sybelles: totaal van de vroegere officiële website (2008) en de in 2015 gepubliceerde meting van Christoph Schrahe.}}

- **{{n:name:les-3-vallees}}** adverteert met {{n:adv:les-3-vallees}} km. Christoph Schrahe mat er {{n:schrahe:les-3-vallees}} in {{n:schrahe-year:les-3-vallees}}, wij meten er {{n:net:les-3-vallees}} ({{n:sch-share:les-3-vallees}} % van zijn meting). Met de +30 %-regel worden onze {{n:net:les-3-vallees}} km {{n:x13:les-3-vallees}} km, op {{n:gap13:les-3-vallees}} % van het geadverteerde cijfer.
- **{{n:name:paradiski}}** adverteert met {{n:adv:paradiski}} km; Christoph Schrahe {{n:schrahe:paradiski}}, wij {{n:net:paradiski}} ({{n:sch-share:paradiski}} % van zijn meting). Met +30 % zou het {{n:x13:paradiski}} km worden: Paradiski geeft minder op dan de regel zou toestaan.
- **{{n:name:la-clusaz}}** adverteert met {{n:adv:la-clusaz}} km en vermeldt de +30 %-regel. Wij meten {{n:net:la-clusaz}} km middellijn, dus {{n:x13:la-clusaz}} km met de regel: op {{n:gap13:la-clusaz}} % na hetzelfde cijfer.
- **{{n:name:les-sybelles}}** adverteerde {{n:adv:les-sybelles}} km op zijn vroegere officiële website (2008); de huidige site vermeldt geen totaal meer. Christoph Schrahe mat {{n:schrahe:les-sybelles}} km in {{n:schrahe-year:les-sybelles}} ([The Telegraph](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/)), wij meten {{n:net:les-sybelles}} ({{n:sch-share:les-sybelles}} % van zijn meting). Zelfs met de +30 %-regel is dat maar {{n:x13:les-sybelles}} km, {{n:gap13:les-sybelles}} % onder het geadverteerde cijfer.

Waarom zitten we in Les 3 Vallées en Paradiski nog iets onder Christoph Schrahe? OpenStreetMap is niet volledig; we laten offpisteroutes weg; we meten horizontaal (de lengte langs de helling is zo’n 3 % groter); en zijn cijfers dateren van 2015 (Les Sybelles) of 2019.

## Verbindingen tellen mee

Een deel van de kilometers bestaat niet uit pistes met een naam, maar uit verbindingen, terugwegen en pistes die de officiële kaart niet vermeldt.

{{fig:km-network | Kilometers middellijn van pistes per skigebied: pistes met een naam op de officiële kaart, en verbindingen of OpenStreetMap-pistes buiten de officiële kaart. Grensoverschrijdende gebieden: alleen de Franse kant.}}

Over de {{n:nets}} gebieden is het mediane aandeel verbindingen {{n:net-median}} %; het loopt op tot {{n:links-share:paradiski}} % in Paradiski en {{n:links-share:les-3-vallees}} % in Les 3 Vallées.

## Wat je moet onthouden

- Een foldercijfer is alleen te vergelijken met een cijfer dat op dezelfde manier is geteld. **Gedeeld door 1,3** geeft het cijfer van een gebied dat de aanbeveling volgt ongeveer de lengte van de middellijn.
- Onafhankelijke metingen, die van Christoph Schrahe en de onze, liggen lager dan de geadverteerde cijfers, en dat is normaal: ze tellen geen bochten en geen dubbele passages.
- Om skigebieden te vergelijken telt vooral **overal dezelfde maat**: dat doet onze [ranglijst van skipassen]({{root}}forfaits/).

## Bronnen

Geadverteerde cijfers: officiële websites van [Les 3 Vallées](https://www.les3vallees.com/en/), [Paradiski](https://www.paradiski.com/en/) en [La Clusaz](https://www.laclusaz.com/en/ski/trail-map/), geraadpleegd op 8 december 2026. Metingen van Christoph Schrahe: [The Local, 2016](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size) en [InTheSnow, 2019](https://inthesnow.com/list-of-worlds-biggest-ski-areas-uses-new-measuring-formula-but-3-valleys-still-the-biggest). Onze metingen: OpenStreetMap en LiDAR-terrein van het IGN, bij elke data-update opnieuw berekend.

Les Sybelles: [vroegere officiële website sybelles.com, 2008](https://web.archive.org/web/20080509133931/http://www.sybelles.com/) (Internet Archive); meting van Christoph Schrahe: [The Telegraph, 9 september 2015](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/).
