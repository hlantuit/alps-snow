---
title: Le CO₂ d’une semaine de ski : c’est le trajet qui compte, pas les remontées
description: De 26 villes d’Europe à 143 domaines skiables des Alpes : ce qu’émet une semaine de ski en train, en voiture ou en avion, à côté d’une semaine à la plage. Avec un calculateur.
time: 21:00
---
## Moins qu’une semaine de plage en avion

Le ski a mauvaise réputation pour le climat : canons à neige, dameuses, remontées qui tournent toute la journée. Nous avons donc fait le compte d’une semaine entière pour une personne : le trajet, sept nuits et les remontées. De Paris aux Sybelles en voiture, à trois, on arrive à environ **{{n:c-paris-car}} kg de CO₂e**. En train, environ **{{n:c-paris-train}} kg**. Une semaine à Majorque en avion : environ **{{n:c-paris-mallorca}} kg**, soit {{n:c-ratio-car}} semaines de ski en voiture.

Choisissez votre ville et votre domaine :

{{app:carbon}}

Nous avons fait le calcul pour {{n:c-cities}} villes et {{n:c-areas}} domaines skiables, soit {{n:c-pairs}} trajets. À trois dans la voiture, la semaine de ski émet moins que Majorque en avion dans **{{n:c-win-car3}}** des cas. En train, toujours.

## C’est l’avion, pas le ski

Les remontées, le damage et la neige de culture représentent environ {{n:c-play}} kg pour la semaine, {{n:c-play-share}} du total depuis Paris en voiture. Le trajet pèse trois fois plus.

La plage n’est pas coupable non plus. Une semaine au bord de la Méditerranée, en voiture depuis Paris, revient à environ {{n:c-paris-sea-car}} kg, à peu près autant que la semaine de ski en voiture. Ce qui change tout, c’est l’avion : {{n:c-paris-mallorca-travel}} kg pour les vols vers Majorque, {{n:c-paris-canaries-travel}} kg pour les Canaries, {{n:c-paris-maldives-travel}} kg pour les Maldives. Une semaine aux Maldives équivaut à environ {{n:c-ratio-maldives}} semaines de ski en voiture.

C’est vrai aussi pour ceux qui prennent l’avion pour aller skier. De Londres aux Sybelles, la semaine passe de {{n:c-london-train}} kg en train à {{n:c-london-plane}} kg en avion.

{{fig:co2-cities | Une semaine pour une personne, au départ de chaque ville, à trois dans la voiture. Barre bleue : le ski en voiture, du domaine qui émet le moins à celui qui émet le plus parmi les 143. Valeurs moyennes, avec une marge d’environ un tiers dans les deux sens en voiture et en avion, davantage en train.}}

## Trois choses qui comptent

- **Remplir la voiture.** Si vous partez seul de Paris, la semaine passe de {{n:c-paris-car}} à {{n:c-paris-alone}} kg. L’avantage sur Majorque ne tient alors plus que dans {{n:c-win-car1}} des cas, au lieu de presque tous.
- **Prendre le train ou le car.** Depuis Paris, le trajet passe de {{n:c-paris-car-travel}} kg en voiture à environ {{n:c-paris-train-travel}} kg en train, ou {{n:c-paris-coach-travel}} kg en car.
- **Rester plus longtemps, partir moins souvent.** Le trajet ne compte qu’une fois, pour un week-end comme pour quinze jours.

## Un autre calcul, le même classement

En 2018, l’agence autrichienne de l’environnement a comparé sept types de vacances pour des vacanciers autrichiens. Elle trouve 20 kg par jour pour le ski en train, 33 en voiture, et 159 pour des vacances en Espagne en avion. L’étude a été commandée par l’association des remontées mécaniques autrichiennes, mais un été en Autriche en voiture y arrive au même niveau que le ski en voiture. Nous reprenons ses chiffres d’hébergement et d’activités pour une partie de nos valeurs basses et hautes : ce n’est donc pas une vérification tout à fait indépendante.

{{fig:co2-uba | Sept vacances de vacanciers autrichiens, en kg de CO₂e par personne et par jour. Source : Umweltbundesamt, décembre 2018.}}

## Ce que le calcul laisse de côté

La nourriture, les skis et les vêtements, et les services de la station (routes, déchets, bâtiments publics) ne sont pas comptés, ni pour le ski ni pour la plage. Ce n’est pas rien. Une étude française pour La Clusaz, Le Grand-Bornand et Tignes chiffre une journée de ski à {{n:c-utopies}} kg tout compris, dont environ {{n:c-gear-day}} kg pour ces trois postes. Nous avons lu ces chiffres sur l’infographie de l’étude, [reproduite par La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone), et [cités par makesense](https://chiche.makesense.org/media/environnement/8-actions-pour-reduire-son-impact-ecologique-aux-sports-dhiver), pas dans le rapport complet. Cela ajouterait environ {{n:c-gear}} kg à la semaine. Même en les ajoutant au ski sans rien ajouter à la plage, la semaine de ski en voiture reste sous Majorque dans {{n:c-win-car3gear}} des cas.

## Limites

- **Les facteurs changent selon le pays.** Nous prenons le plus bas et le plus haut des chiffres officiels français, allemands, autrichiens et britanniques, et affichons la valeur du milieu. Avec le plus haut pour le ski et le plus bas pour Majorque, le résultat tient encore dans {{n:c-win-car3worst}} des cas, à trois dans la voiture.
- **L’avion réchauffe aussi le climat autrement que par le CO₂**, avec ses traînées et ses oxydes d’azote. Les chiffres officiels en tiennent compte, avec des multiplicateurs différents et encore incertains.
- **Le train** est supposé parcourir la même distance que la route, avec 40 km de car à la fin. Nous n’avons pas vérifié que chaque trajet en train ou chaque vol existe.
- **L’hébergement** varie beaucoup : de 3 à 11 kg par nuit et par personne à la montagne, selon le chauffage et l’hôtel.
- Une semaine de ski n’est pas sobre en elle-même. Elle émet seulement moins que des vacances en avion.

## Méthode

Par personne : trajet aller-retour, sept nuits, remontées et activités. Émissions de l’usage des carburants et de l’électricité, production comprise, mais pas celles de la construction des voitures, des avions et des voies ferrées.

Distances par la route : [OSRM](https://project-osrm.org/) sur OpenStreetMap, jusqu’au premier village de chaque domaine. Vols : ligne droite entre aéroports, puis car depuis l’aéroport. Plage en voiture : la plus proche par la route de sept stations de la Méditerranée.

Facteurs : [Base Empreinte de l’ADEME](https://impactco2.fr/) (France), [Umweltbundesamt](https://www.umweltbundesamt.de/themen/verkehr/emissionsdaten) (Allemagne, 2024), [Umweltbundesamt](https://www.umweltbundesamt.at/fileadmin/site/themen/mobilitaet/daten/ekz_pkm_verkehrsmittel.pdf) (Autriche, mai 2026), [DESNZ 2026](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026) (Royaume-Uni). Hébergement : agence autrichienne et DESNZ, deux personnes par chambre. Remontées : 4,03 kg par journée-skieur à [La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone) (2022-2023, sans le trajet des skieurs) et 6 kg par jour dans l’[étude autrichienne](https://wko.at/ooe/transport-verkehr/seilbahnen/treibhausgasbilanz-urlaubsreisevergleich-factsheet.pdf). Journée de ski tout compris : Utopies pour l’ADEME, février 2022, infographie [reproduite par La Rosière](https://www.larosiere.ski/fr/page/empreinte-carbone) ; mêmes parts [citées par makesense](https://chiche.makesense.org/media/environnement/8-actions-pour-reduire-son-impact-ecologique-aux-sports-dhiver). Les totaux sont arrondis à 10 kg près.
