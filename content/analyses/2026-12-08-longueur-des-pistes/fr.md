---
time: 23:00
title: Combien de kilomètres de pistes ? Les stations, Christoph Schrahe et nous
description: Les stations annoncent des kilomètres de pistes qu’un consultant allemand a été le premier à remesurer. Nous refaisons l’exercice avec OpenStreetMap : les écarts, la règle des +30 %, et une erreur que cette comparaison nous a fait corriger.
---
## Trois façons de compter

Le nombre de kilomètres de pistes est le premier chiffre d’une brochure de station, et il dépend beaucoup de la façon de compter :

- **l’axe de la piste** : la longueur mesurée au milieu de la piste, chaque tronçon compté une seule fois. C’est la méthode des mesures indépendantes, et la nôtre ;
- **l’axe plus 30 %** : Domaines Skiables de France recommande d’ajouter 30 % à la longueur de l’axe, pour tenir compte des virages des skieurs. [La Clusaz l’écrit sur son plan des pistes](https://www.laclusaz.com/en/ski/trail-map/) ;
- **le comptage libre** : tronçons comptés deux fois quand deux pistes se partagent un passage, itinéraires hors-piste inclus, longueurs « skiées » plutôt que mesurées.

## Christoph Schrahe, l’arpenteur des pistes

Entre 2013 et 2019, le consultant allemand Christoph Schrahe (Montenius Consult) a publié chaque année [la liste des plus grands domaines skiables du monde](https://www.pistelength.com/the-100-biggest-ski-resorts.html), mesurés par lui-même le long de l’axe des pistes ([sa méthode](https://www.pistelength.com/method.html)). En 2016, son étude concluait que 38 des 56 plus grands domaines français annonçaient un kilométrage supérieur de plus de 30 % à la réalité ([The Local](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size)). Sa liste n’est plus téléchargeable ; une nouvelle édition dépend d’un financement participatif. Nous ne citons ici que ceux de ses chiffres que la presse a publiés.

## Ce que nous mesurons

Nos longueurs viennent des pistes dessinées dans OpenStreetMap, mesurées à l’horizontale le long de leur axe, chaque tronçon compté une fois, liaisons comprises. **Cette comparaison nous a permis de trouver une erreur** : jusqu’au 8 décembre 2026, nous ne comptions pour chaque piste que sa plus longue descente (sans ses variantes) et nous écartions les pistes d’OpenStreetMap absentes du plan officiel de la station (liaisons, « boulevards », parcs). Nous ne donnions ainsi que 384 km aux 3 Vallées. C’est corrigé, et le [prix du kilomètre]({{root}}forfaits/) a été recalculé.

{{fig:km-claims | Kilomètres de pistes selon la station (son site officiel), selon Christoph Schrahe (dernier chiffre publié) et selon nous, sans et avec la règle des +30 %. Pour Les Sybelles : total de leur ancien site officiel (2008) et mesure de Christoph Schrahe publiée en 2015.}}

- **{{n:name:les-3-vallees}}** annoncent {{n:adv:les-3-vallees}} km. Christoph Schrahe en mesurait {{n:schrahe:les-3-vallees}} en {{n:schrahe-year:les-3-vallees}}, nous en mesurons {{n:net:les-3-vallees}} ({{n:sch-share:les-3-vallees}} % de sa mesure). Avec la règle des +30 %, nos {{n:net:les-3-vallees}} km deviennent {{n:x13:les-3-vallees}} km, soit le chiffre annoncé à {{n:gap13:les-3-vallees}} % près.
- **{{n:name:paradiski}}** annonce {{n:adv:paradiski}} km ; Christoph Schrahe en mesurait {{n:schrahe:paradiski}}, nous en mesurons {{n:net:paradiski}} ({{n:sch-share:paradiski}} % de sa mesure). Avec les +30 %, on arriverait à {{n:x13:paradiski}} km : Paradiski annonce moins que la règle ne le permettrait.
- **{{n:name:la-clusaz}}** annonce {{n:adv:la-clusaz}} km en précisant la règle des +30 %. Nous mesurons {{n:net:la-clusaz}} km d’axe, soit {{n:x13:la-clusaz}} km avec la règle : à {{n:gap13:la-clusaz}} % près, le même chiffre.
- **{{n:name:les-sybelles}}** annonçaient {{n:adv:les-sybelles}} km sur leur ancien site officiel (2008) ; leur site actuel n’affiche plus de total. Christoph Schrahe en mesurait {{n:schrahe:les-sybelles}} en {{n:schrahe-year:les-sybelles}} ([The Telegraph](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/)), nous en mesurons {{n:net:les-sybelles}} ({{n:sch-share:les-sybelles}} % de sa mesure). Même avec la règle des +30 %, cela ne fait que {{n:x13:les-sybelles}} km, {{n:gap13:les-sybelles}} % sous le chiffre annoncé.

Pourquoi trouvons-nous un peu moins que Christoph Schrahe aux 3 Vallées et à Paradiski ? OpenStreetMap n’est pas complet ; nous laissons de côté les itinéraires hors-piste ; nous mesurons à l’horizontale (la longueur le long de la pente est environ 3 % plus grande) ; et ses chiffres datent de 2015 (Les Sybelles) ou de 2019.

## Les liaisons comptent

Une partie des kilomètres ne vient pas de pistes nommées, mais de liaisons, de chemins de retour et de pistes absentes du plan officiel.

{{fig:km-network | Kilomètres d’axe de pistes par domaine : pistes nommées du plan officiel, et liaisons ou pistes d’OpenStreetMap hors plan officiel. Domaines transfrontaliers : côté français seulement.}}

Sur les {{n:nets}} domaines, la part médiane de liaisons est de {{n:net-median}} % ; elle atteint {{n:links-share:paradiski}} % à Paradiski et {{n:links-share:les-3-vallees}} % aux 3 Vallées.

## Ce qu’il faut retenir

- Un chiffre de brochure n’est comparable qu’à un chiffre compté de la même façon. **Divisé par 1,3**, le chiffre d’une station qui suit la recommandation donne à peu près la longueur de l’axe.
- Les mesures indépendantes, celles de Christoph Schrahe comme les nôtres, sont plus basses que les chiffres annoncés, et c’est normal : elles ne comptent ni les virages ni les doubles passages.
- Pour comparer les domaines, il faut utiliser **la même mesure partout** : c’est ce que fait notre [classement des forfaits]({{root}}forfaits/).

## Sources

Chiffres annoncés : sites officiels de [Les 3 Vallées](https://www.les3vallees.com/en/), [Paradiski](https://www.paradiski.com/en/) et [La Clusaz](https://www.laclusaz.com/en/ski/trail-map/), consultés le 8 décembre 2026. Mesures de Christoph Schrahe : [The Local, 2016](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size) et [InTheSnow, 2019](https://inthesnow.com/list-of-worlds-biggest-ski-areas-uses-new-measuring-formula-but-3-valleys-still-the-biggest). Nos mesures : OpenStreetMap et relief LiDAR de l’IGN, recalculées à chaque mise à jour des données.

Les Sybelles : [ancien site officiel sybelles.com, 2008](https://web.archive.org/web/20080509133931/http://www.sybelles.com/) (Internet Archive) ; mesure de Christoph Schrahe : [The Telegraph, 9 septembre 2015](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/).
