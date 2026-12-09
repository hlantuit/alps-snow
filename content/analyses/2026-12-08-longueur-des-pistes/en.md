---
title: How many kilometres of runs? The resorts, Christoph Schrahe and us
description: Ski resorts advertise kilometres of runs that a German consultant was the first to measure again. We redo the exercise with OpenStreetMap: the gaps, the +30 % rule, and a mistake this comparison made us fix.
---
## Three ways of counting

The kilometres of runs are the first number in any resort brochure, and they depend a lot on how you count:

- **the centre line**: the length measured along the middle of the run, each section counted once. This is the method of independent measurements, and ours;
- **the centre line plus 30 %**: Domaines Skiables de France, the French lift operators’ association, recommends adding 30 % to the centre-line length to account for skiers’ turns. [La Clusaz says so on its trail map](https://www.laclusaz.com/en/ski/trail-map/);
- **free counting**: sections counted twice where two runs share a stretch, off-piste routes included, lengths “as skied” rather than measured.

## Christoph Schrahe, the piste surveyor

Between 2013 and 2019 the German consultant Christoph Schrahe (Montenius Consult) published every year [a list of the world’s largest ski areas](https://www.pistelength.com/the-100-biggest-ski-resorts.html), measured by himself along the centre line of the runs ([his method](https://www.pistelength.com/method.html)). In 2016 his study found that 38 of the 56 largest French ski areas advertised over 30 % more runs than they have ([The Local](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size)). His list can no longer be downloaded; a new edition depends on crowdfunding. We only quote here the figures of his that the press made public.

## What we measure

Our lengths come from the runs drawn in OpenStreetMap, measured horizontally along their centre line, each section counted once, links included. **This comparison made us find a mistake**: until 8 December 2026 we counted for each run only its longest descent (without its variants), and we left out OpenStreetMap pistes missing from the resort’s official map (links, catwalks, parks). Les 3 Vallées thus came out at 384 km. This is fixed, and the [price per kilometre]({{root}}forfaits/) has been recomputed.

{{fig:km-claims | Kilometres of runs according to the resort (its official website), to Christoph Schrahe (latest published figure) and to us, without and with the +30 % rule. For Les Sybelles: total from its former official website (2008) and Christoph Schrahe’s measurement published in 2015.}}

- **{{n:name:les-3-vallees}}** advertises {{n:adv:les-3-vallees}} km. Christoph Schrahe measured {{n:schrahe:les-3-vallees}} in {{n:schrahe-year:les-3-vallees}}; we measure {{n:net:les-3-vallees}} ({{n:sch-share:les-3-vallees}} % of his figure). With the +30 % rule, our {{n:net:les-3-vallees}} km become {{n:x13:les-3-vallees}} km, within {{n:gap13:les-3-vallees}} % of the advertised figure.
- **{{n:name:paradiski}}** advertises {{n:adv:paradiski}} km; Christoph Schrahe {{n:schrahe:paradiski}}, us {{n:net:paradiski}} ({{n:sch-share:paradiski}} % of his figure). With +30 % it would reach {{n:x13:paradiski}} km: Paradiski advertises less than the rule would allow.
- **{{n:name:la-clusaz}}** advertises {{n:adv:la-clusaz}} km and states the +30 % rule. We measure {{n:net:la-clusaz}} km of centre line, i.e. {{n:x13:la-clusaz}} km with the rule: the same figure within {{n:gap13:la-clusaz}} %.
- **{{n:name:les-sybelles}}** advertised {{n:adv:les-sybelles}} km on its former official website (2008); today’s site shows no total. Christoph Schrahe measured {{n:schrahe:les-sybelles}} in {{n:schrahe-year:les-sybelles}} ([The Telegraph](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/)), we measure {{n:net:les-sybelles}} ({{n:sch-share:les-sybelles}} % of his measurement). Even with the +30 % rule that is only {{n:x13:les-sybelles}} km, {{n:gap13:les-sybelles}} % below the advertised figure.

Why are we still a little below Christoph Schrahe in Les 3 Vallées and Paradiski? OpenStreetMap is not complete; we leave out off-piste routes; we measure horizontally (the length along the slope is about 3 % longer); and his figures date from 2015 (Les Sybelles) or 2019.

## Links count

Part of the kilometres are not named runs but links, return paths and pistes that the official map does not list.

{{fig:km-network | Kilometres of run centre line per ski area: named runs of the official map, and links or OpenStreetMap pistes off the official map. Cross-border areas: French side only.}}

Across the {{n:nets}} areas, the median share of links is {{n:net-median}} %; it reaches {{n:links-share:paradiski}} % in Paradiski and {{n:links-share:les-3-vallees}} % in Les 3 Vallées.

## Takeaways

- A brochure figure can only be compared with a figure counted the same way. **Divided by 1.3**, the figure of a resort that follows the recommendation gives roughly the centre-line length.
- Independent measurements, Christoph Schrahe’s and ours, are lower than advertised figures, and that is normal: they count neither turns nor double passes.
- What matters when comparing ski areas is to use **the same measure everywhere**: that is what our [ski pass ranking]({{root}}forfaits/) does.

## Sources

Advertised figures: official websites of [Les 3 Vallées](https://www.les3vallees.com/en/), [Paradiski](https://www.paradiski.com/en/) and [La Clusaz](https://www.laclusaz.com/en/ski/trail-map/), checked on 8 December 2026. Christoph Schrahe’s measurements: [The Local, 2016](https://www.thelocal.fr/20160209/are-french-ski-resorts-lying-about-their-size) and [InTheSnow, 2019](https://inthesnow.com/list-of-worlds-biggest-ski-areas-uses-new-measuring-formula-but-3-valleys-still-the-biggest). Our measurements: OpenStreetMap and IGN LiDAR terrain, recomputed with every data update.

Les Sybelles: [former official website sybelles.com, 2008](https://web.archive.org/web/20080509133931/http://www.sybelles.com/) (Internet Archive); Christoph Schrahe’s measurement: [The Telegraph, 9 September 2015](https://www.telegraph.co.uk/travel/ski/news/Revealed-the-ski-resorts-that-exaggerate-piste-lengths/).
