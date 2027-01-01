---
title: La faune et la flore des domaines skiables, d’après 6 millions d’observations
description: Bouquetins, gypaètes, marmottes, edelweiss, loups : ce que les naturalistes ont observé autour de 143 domaines des Alpes depuis 2000, et pourquoi on connaît surtout leur été.
time: 18:00
---
## Ce que les naturalistes ont vu autour des pistes

Un domaine skiable est aussi un morceau de montagne où vivent des bouquetins, des gypaètes, des marmottes et des milliers de plantes. Nous avons compté ce qui a été observé autour de chacun des {{n:w-areas}} domaines du site, dans le [GBIF](https://www.gbif.org/), la base mondiale et ouverte des observations d’espèces : celles des programmes de suivi, des musées et des applications naturalistes comme iNaturalist ou Observation.org. Au total, environ **{{n:w-records}}** observations depuis 2000, dans le rectangle qui entoure les pistes de chaque domaine, élargi d’un kilomètre.

Ces chiffres montrent où l’on a regardé, autant que ce qui vit là. Une station très fréquentée l’été et voisine d’un parc national compte beaucoup plus d’observations qu’une petite station tranquille. Nous en tenons compte plus bas.

## Les pistes, on les connaît l’été

**{{n:w-summer}}** des observations sont faites de juin à septembre, et seulement **{{n:w-winter}}** de décembre à mars, pendant la saison de ski. Il y en a {{n:w-jul-jan}} fois plus en juillet qu’en janvier. Sous la neige, les plantes ne se voient pas, et les naturalistes viennent avec les randonneurs.

{{fig:wildlife-months | Part des observations de chaque mois, tous domaines réunis, de septembre à août. En orange, les mois de la saison de ski (décembre à mars).}}

La moitié des observations ({{n:w-plants}}) concernent des plantes, {{n:w-birds}} des oiseaux, {{n:w-insects}} des insectes (surtout des papillons) et {{n:w-mammals}} des mammifères.

## Où observe-t-on le plus d’espèces ?

Le record est détenu par **{{n:w-sp1}}** : **{{n:w-sp1-n}}** espèces différentes, sur {{n:w-sp1-rec}} observations. Suivent **{{n:w-sp2}}** ({{n:w-sp2-n}}) et **{{n:w-sp3}}** ({{n:w-sp3-n}}). Le chiffre le plus bas est celui de **{{n:w-splast}}** ({{n:w-splast-n}} espèces).

Mais le nombre d’espèces dépend d’abord du nombre d’observations : quand les observations doublent, on trouve en moyenne {{n:w-double}} d’espèces en plus. Pour comparer les domaines, nous regardons donc combien d’espèces chacun a **par rapport à ce que son nombre d’observations laisse attendre** (la ligne jaune).

{{fig:wildlife-effort | Chaque point est un domaine : nombre d’espèces selon le nombre d’observations depuis 2000, sur deux échelles logarithmiques. Ligne jaune : la tendance de tous les domaines. Au-dessus, plus d’espèces que prévu.}}

Les domaines les plus riches par rapport à leurs observations sont **{{n:w-rich1}}** ({{n:w-rich1-x}} fois le nombre d’espèces attendu), **{{n:w-rich2}}** ({{n:w-rich2-x}}) et **{{n:w-rich3}}** ({{n:w-rich3-x}}). Valberg et Limone Piemonte, eux aussi bien placés, sont dans les Alpes maritimes, réputées pour leurs nombreuses plantes qu’on ne trouve nulle part ailleurs.

## Vingt espèces de haute montagne

Nous avons suivi vingt espèces emblématiques. Certaines sont partout : le chocard à bec jaune, l’oiseau noir qui vient picorer sur les terrasses, est observé dans {{n:w-n-pyrrhocorax-graculus}} domaines sur {{n:w-areas}}, la marmotte dans {{n:w-n-marmota-marmota}}, l’aigle royal dans {{n:w-n-aquila-chrysaetos}} et l’edelweiss dans {{n:w-n-leontopodium-nivale}}.

{{fig:wildlife-species | Nombre de domaines (sur 143) où chaque espèce a été observée depuis 2000, et nombre total d’observations. En bleu plus sombre, les espèces sans observation dans le domaine des Sybelles.}}

- Le **gypaète barbu**, le grand vautour réintroduit dans les Alpes depuis les années 1980, a été vu autour de {{n:w-n-gypaetus-barbatus}} domaines ; le plus souvent à **{{n:w-top-gypaetus-barbatus}}**.
- Le **bouquetin** a été vu autour de {{n:w-n-capra-ibex}} domaines, le plus souvent à **{{n:w-top-capra-ibex}}**, à côté du parc de la Vanoise.
- Le **loup** a été signalé autour de {{n:w-n-canis-lupus}} domaines, le **lynx** autour de {{n:w-n-lynx-lynx}} et l’**ours brun** autour de {{n:w-n-ursus-arctos}}.
- Le **tétras lyre** ({{n:w-n-lyrurus-tetrix}} domaines) et le **lagopède alpin** ({{n:w-n-lagopus-muta}}) passent l’hiver dans la neige, près des pistes et du hors-piste.

Un zéro ne veut pas dire que l’espèce est absente : peut-être que personne ne l’a signalée, et la position d’une espèce sensible (loup, ours, tétras) est souvent floutée ou masquée avant d’arriver dans le GBIF.

## Les Sybelles

- **{{n:w-syb-species}}** espèces sur {{n:w-syb-records}} observations (rang {{n:w-syb-rank}} sur {{n:w-areas}}), soit {{n:w-syb-x}} fois le nombre d’espèces attendu pour autant d’observations : dans la moyenne.
- {{n:w-syb-pyrrhocorax-graculus}} observations de chocards, {{n:w-syb-gentiana-acaulis}} de gentianes de Koch, {{n:w-syb-parnassius-apollo}} d’apollons, {{n:w-syb-aquila-chrysaetos}} d’aigles royaux, {{n:w-syb-marmota-marmota}} de marmottes, {{n:w-syb-gypaetus-barbatus}} de gypaètes et {{n:w-syb-capra-ibex}} de bouquetins.
- {{n:w-syb-winter}} des observations sont faites de décembre à mars.

## Méthode

Observations du [GBIF](https://www.gbif.org/) (API de recherche, ouverte et gratuite), téléchargées en décembre 2026 : avec coordonnées, sans problème de position signalé, de 2000 à 2026, présences seulement. Zone : le rectangle qui entoure les pistes du domaine, élargi d’un kilomètre (villages et forêts compris). Espèces : nombre d’espèces différentes. Tendance : régression du logarithme du nombre d’espèces sur le logarithme du nombre d’observations ; « fois le nombre d’espèces attendu » = espèces observées / espèces de la tendance. Les données viennent de centaines de jeux de données, chacun sous sa licence (CC0, CC BY, CC BY-NC) ; nous ne republions que des comptages.
