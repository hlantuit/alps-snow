---
title: Ce que coûte un kilomètre de piste, et ce que les kilomètres ne disent pas
description: Plus un domaine est grand, moins son kilomètre de piste coûte cher. C’est un bon indicateur, mais pas tout : paysage, garderie, neige… et encore faut-il pouvoir skier tous ces kilomètres.
---
## Le prix de la taille

Nous avons relevé le prix du forfait adulte 1 jour de {{n:areas}} domaines skiables français, sur le site de chaque station, et nous l’avons rapporté aux kilomètres de pistes mesurés sur ce site. L’écart est énorme : le kilomètre le moins cher est à **{{n:best}}** ({{n:best-perkm}} €/km), le plus cher à **{{n:worst}}** ({{n:worst-perkm}} €/km).

La raison est simple : le prix du forfait suit très mal la taille du domaine. **Chaque fois qu’un domaine double, son forfait ne coûte qu’environ {{n:slope}} € de plus.** Un domaine quatre fois plus grand ne coûte donc qu’environ 2 × {{n:slope}} € de plus, et le kilomètre de piste y revient bien moins cher. Le classement complet, triable, est sur la page [Forfaits]({{root}}forfaits/).

## Plus cher ou moins cher que sa taille

Une fois la taille prise en compte, il reste l’écart de chaque domaine à la tendance : ce qu’il coûte de plus ou de moins qu’un domaine de même taille.

{{fig:size-trend | Écart du forfait 1 jour à la tendance prix–taille (prix selon le logarithme des km de pistes). Bleu : moins cher qu’attendu pour sa taille ; orange : plus cher. Seuls les forfaits qui couvrent exactement le domaine mesuré sont comparés.}}

{{n:within5}} domaines sur {{n:fitted}} restent à moins de 5 € de la tendance : les prix sont serrés. Pour sa taille, **{{n:under}}** est le plus avantageux ({{n:under-eur}} sous la tendance) et **{{n:over}}** le plus cher ({{n:over-eur}} au-dessus).

## Ce que les kilomètres ne disent pas

Le prix du kilomètre est un bon indicateur pour comparer des domaines, mais une journée de ski ne se résume pas à une longueur de pistes. Les kilomètres ne disent rien de :

- **le paysage** : skier face au Mont-Blanc ou à la Meije n’a pas de prix au kilomètre ;
- **les enfants** : garderie, jardin des neiges, école de ski, forfaits famille, gratuité des plus petits ;
- **la neige** : altitude, orientation et neige de culture font qu’un domaine reste skiable en mars ou non ;
- **le confort** : remontées rapides ou vieux téléskis, attente aux heures de pointe ;
- **le village** : ski aux pieds, prix des logements et des repas, ambiance.

## Peut-on vraiment skier tous ces kilomètres ?

Un grand domaine n’est une bonne affaire que si l’on profite de sa taille. Nous avons estimé, avec les données du site, le temps qu’il faut à un **skieur rapide** pour descendre chaque piste une seule fois : le temps de descente de chaque piste sans arrêt, plus la remontée la plus rapide qui y mène, plus {{n:queue-min}} minutes d’attente et d’embarquement par montée. Les trajets d’un secteur ou d’une vallée à l’autre ne sont pas comptés : c’est un minimum.

{{fig:ride-all | Heures nécessaires pour descendre chaque piste du domaine une fois, pour un skieur rapide. Une semaine de ski : 6 jours de 6 heures sur les pistes.}}

Dans le domaine **{{n:name:les-3-vallees}}**, avec {{n:runs:les-3-vallees}} pistes et {{n:km:les-3-vallees}} km, il faut environ **{{n:hours:les-3-vallees}} heures**, soit {{n:weeks:les-3-vallees}} semaines de ski, sans compter les traversées entre les vallées. Et {{n:hard:les-3-vallees}} % de ces kilomètres sont des pistes rouges ou noires : seul un bon skieur peut profiter de tout le domaine en une semaine, et il ne le peut pas vraiment non plus. Un skieur débutant ou moyen dispose « seulement » de {{n:easykm:les-3-vallees}} km de vertes et de bleues.

À l’autre bout, un domaine de taille moyenne comme **{{n:name:les-sybelles}}** ({{n:km:les-sybelles}} km) se parcourt en environ {{n:hours:les-sybelles}} heures : à peu près une semaine. Au total, {{n:over-week}} domaines demandent plus d’une semaine pour être skiés entièrement.

## Deux limites de ces chiffres

**Seulement les grands domaines.** Ces {{n:areas}} domaines sont les plus grands de France, sur plusieurs centaines de stations françaises ; le plus petit, {{n:min-name}}, fait {{n:min-km}} km. Les petites stations de village, souvent bien moins chères et parfois gérées par la commune, n’y sont pas. La tendance prix–taille ne vaut donc que pour les domaines moyens et grands ; elle ne dit rien d’une station de 10 km.

**Des échantillons de tailles différentes selon les pays.** Sur la page [Forfaits]({{root}}forfaits/), la France compte {{n:fr-n}} domaines, la Suisse {{n:ch-n}} et l’Autriche {{n:at-n}}. Le domaine médian fait {{n:fr-median}} km en France, {{n:ch-median}} km en Suisse et {{n:at-median}} km en Autriche. Chaque pays mélange grands et petits domaines dans des proportions différentes, selon les stations que nous avons relevées : une moyenne « France », « Suisse » ou « Autriche » dépend donc surtout de cet échantillon, ce qui fausse toute comparaison de moyennes entre pays. Comparez des domaines de taille semblable, pas des moyennes nationales.

**Un forfait d’un jour, pas d’une semaine.** Tous les prix sont ceux du forfait adulte 1 jour. Un forfait 6 jours ne coûte pas six fois ce prix, et la remise varie beaucoup d’une station à l’autre ; s’y ajoutent les prix en ligne, les réductions de début ou de fin de saison, les forfaits famille et les forfaits saison. Pour une semaine de ski, le classement peut donc être différent. Nous n’avons pas encore relevé les forfaits 6 jours.

## En résumé

- Le prix au kilomètre est un **bon indicateur** : les grands domaines offrent beaucoup plus de pistes pour un forfait à peine plus cher.
- Mais pour une semaine, **un domaine que l’on peut skier en entier** vaut souvent mieux qu’un très grand domaine dont on ne verra qu’une partie, surtout en famille ou avec des débutants.
- Les très grands domaines sont faits pour les bons skieurs rapides, ou pour ceux qui reviennent plusieurs fois.

## Méthode

Prix : forfait adulte 1 jour plein tarif, haute saison 2026-27, lu sur le site de chaque station (lien « tarifs » sur la page [Forfaits]({{root}}forfaits/)). Pistes : OpenStreetMap, chaque tronçon compté une fois le long de l’axe de la piste, liaisons comprises ; longueurs et pentes mesurées sur le relief LiDAR de l’IGN ; pour les domaines transfrontaliers, seul le côté français est mesuré. Temps de descente : longueur de la piste parcourue à 13 m/s (47 km/h) de moyenne, un rythme de bon skieur sans arrêt ; remontées : durée de trajet indiquée dans OpenStreetMap, sinon estimée d’après leur longueur et leur type. Tous les chiffres de cet article sont recalculés à chaque mise à jour des données.
