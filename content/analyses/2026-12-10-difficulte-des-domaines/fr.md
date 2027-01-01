---
title: Facile ou difficile ? La vraie pente des domaines skiables
description: Nous avons mesuré la pente de chaque piste sur des modèles de terrain précis, sans regarder sa couleur. Certains domaines sont aux deux tiers difficiles, d’autres presque tout en pentes douces, et une rouge n’a pas la même pente partout.
---
## Mesurer plutôt que se fier à la couleur

La couleur d’une piste est choisie par la station, selon ses propres critères. Elle dit si une piste est plus difficile qu’une autre du même domaine, mais pas forcément qu’une rouge d’un domaine est aussi raide qu’une rouge du voisin. Nous avons donc mesuré la pente de chaque piste de {{n:d-n}} domaines des Alpes, sur des modèles de terrain précis (LiDAR pour la plupart), sans regarder sa couleur.

Pour chaque piste, nous retenons ce qui fait peur à un skieur : les **100 mètres les plus raides**, et la pente que la piste dépasse sur un dixième de sa longueur. Cette pente range chaque piste dans une classe :

- **facile** : moins de {{n:d-lim0}}, une pente de débutant ;
- **moyen** : de {{n:d-lim0}} à {{n:d-lim1}}, ce que l’on attend d’une bleue ;
- **difficile** : de {{n:d-lim1}} à {{n:d-lim2}}, une rouge ;
- **très difficile** : {{n:d-lim2}} et plus, une noire.

Les liaisons et les chemins comptent aussi : un débutant doit bien les emprunter. Sur l’ensemble des domaines, {{n:d-all-easy}} des pistes sont faciles, {{n:d-all-mid}} moyennes et {{n:d-all-hard}} difficiles ou très difficiles.

## Du plus difficile au plus facile

{{fig:difficulty | Part des kilomètres de pistes de chaque domaine dans chaque classe de pente mesurée (pas la couleur du plan). Domaines classés selon la part de pistes difficiles et très difficiles, indiquée à droite. Code du pays après le nom.}}

L’écart est grand. À **{{n:d-hardest}}**, {{n:d-hardest-pct}} des pistes sont difficiles ou très difficiles ; à **{{n:d-second}}**, {{n:d-second-pct}}. À l’opposé, à **{{n:d-easiest}}**, c’est seulement {{n:d-easiest-pct}}. {{n:d-over50}} domaines ont au moins la moitié de leurs pistes en pente difficile ; {{n:d-under30}} en ont moins de 30 %.

Les domaines les plus doux se trouvent surtout dans les Dolomites et ailleurs en Italie : les grands plateaux de **{{n:d-name:val-gardena}}** ({{n:d-hard:val-gardena}} de pistes difficiles) ou d’**{{n:d-name:alta-badia}}** ({{n:d-hard:alta-badia}}) sont faits pour les longues descentes faciles. En tête du classement, on trouve surtout des domaines autrichiens et français.

**{{n:d-name:les-sybelles}}** sont au milieu du classement ({{n:d-rank:les-sybelles}}ᵉ sur {{n:d-n}}) : {{n:d-hard:les-sybelles}} de pistes difficiles, et {{n:d-easymid:les-sybelles}} de pistes faciles ou moyennes. Pour comparer : **{{n:d-name:les-3-vallees}}** ont {{n:d-hard:les-3-vallees}} de pistes difficiles, **{{n:d-name:ski-arlberg}}** {{n:d-hard:ski-arlberg}}, **{{n:d-name:zermatt}}** {{n:d-hard:zermatt}}.

## En kilomètres, le classement change

Un pourcentage ne dit pas combien de pistes il y a. À **{{n:d-hardest}}**, {{n:d-hardest-pct}} des pistes sont difficiles, mais sur {{n:d-hardest-tot}} km au total, soit {{n:d-hardest-km}} km de pistes difficiles. Si l’on compte les kilomètres de pistes difficiles, les grands domaines passent devant.

{{fig:difficulty-km | Kilomètres de pistes de chaque domaine dans chaque classe de pente mesurée. La longueur de la barre est la longueur totale des pistes. Domaines classés selon les kilomètres de pistes difficiles et très difficiles, indiqués à droite.}}

En tête : **{{n:d-km1}}**, avec {{n:d-km1-km}} km de pistes difficiles, soit {{n:d-km1-pct}} du total ; suivent **{{n:d-km2}}** ({{n:d-km2-km}} km) et **{{n:d-km3}}** ({{n:d-km3-km}} km). Pour les pistes faciles ou moyennes, le premier est **{{n:d-ekm1}}**, avec {{n:d-ekm1-km}} km. Un grand domaine « plutôt facile » en pourcentage offre donc souvent plus de pistes raides qu’un petit domaine « difficile ».

**{{n:d-name:les-sybelles}}** passent de la {{n:d-rank:les-sybelles}}ᵉ place en pourcentage à la {{n:d-rank-km:les-sybelles}}ᵉ en kilomètres : {{n:d-hkm:les-sybelles}} km de pistes difficiles, et {{n:d-ekm:les-sybelles}} km de pistes faciles ou moyennes ({{n:d-rank-ekm:les-sybelles}}ᵉ).

## Une rouge n’a pas la même pente partout

Les pistes d’une même couleur n’ont pas la même pente d’un pays à l’autre.

{{fig:colour-steepness | Pente médiane des pistes de chaque couleur (pondérée par la longueur), par pays, et pour Les Sybelles. Mêmes pentes mesurées que plus haut : 100 m les plus raides et pente dépassée sur 10 % de la piste. La Suisse, l’Autriche et l’Italie n’ont presque pas de pistes vertes.}}

Une rouge française a une pente médiane de **{{n:d-col:FR-red}}**, une rouge italienne de {{n:d-col:IT-red}}, une rouge suisse de {{n:d-col:CH-red}}. Même écart pour les noires : {{n:d-col:FR-black}} en France, {{n:d-col:IT-black}} en Italie. Et une bleue italienne ({{n:d-col:IT-blue}}) n’est guère plus raide qu’une verte française ({{n:d-col:FR-green}}). Un skieur à l’aise sur les rouges italiennes peut donc être surpris par une rouge française.

## Ce que la pente ne dit pas

La pente est la première chose qui rend une piste difficile, mais pas la seule. Elle ne dit rien :

- de la **largeur** : une pente raide mais large se négocie, un passage étroit et raide beaucoup moins ;
- de la **neige** : glace le matin, bosses l’après-midi, neige lourde au printemps ;
- de l’**exposition** : un vide à côté de la piste fait peur même en pente moyenne ;
- de l’**affluence** : une bleue pleine de monde peut être plus difficile qu’une rouge vide ;
- du **hors-piste** : seules les pistes balisées sont mesurées, pas les itinéraires ni la poudreuse.

## En résumé

- Pour des **débutants**, regardez la part de pistes faciles, mais aussi leur longueur totale : un grand domaine avec une faible part de pistes faciles peut en avoir plus, en kilomètres, qu’un petit domaine tout en pentes douces.
- Pour de **bons skieurs**, le haut du premier classement donne les domaines les plus raides, le haut du second ceux qui offrent le plus de kilomètres de pistes raides.
- Une **même couleur n’a pas la même pente** d’un pays à l’autre : en France, les rouges et les noires sont plus raides qu’en Italie.

## Méthode

Pistes : OpenStreetMap, chaque tronçon compté une fois le long de l’axe de la piste, liaisons comprises. En Suisse, en Autriche, en Italie et en Allemagne, les pistes sans nom d’OpenStreetMap sont gardées comme liaisons, sauf dans cinq domaines où OpenStreetMap nomme moins de la moitié des kilomètres de pistes (Brandnertal, Kals-Matrei, Kreischberg, Meiringen-Hasliberg, Steinplatte) : elles y sont comptées comme des pistes. Relief : IGN LiDAR HD (France), swissALTI3D (Suisse), BEV ALS 1 m (Autriche), modèle de la province de Bolzano à 2,5 m (Tyrol du Sud) et TINITALY à 10 m pour le reste de l’Italie, tuiles Mapterhorn (Allemagne), plus lisse : de courts passages raides y sont un peu adoucis. Pente le long de la piste, sur ±10 m ; pente d’une piste = 0,65 × ses 100 m les plus raides + 0,35 × la pente qu’elle dépasse sur 10 % de sa longueur, l’indice de difficulté des pages pistes, étalonné sur Les Sybelles. Les classes sont les nôtres ; aucune norme commune ne fixe la pente d’une couleur dans tous les pays. Tous les chiffres sont recalculés à chaque mise à jour des données.
