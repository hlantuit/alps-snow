---
title: What a kilometre of run costs, and what kilometres don’t tell you
description: The larger the ski area, the cheaper each kilometre of run. A good indication, but not everything: scenery, childcare, snow… and you still have to be able to ski all those kilometres.
---
## The price of size

We read the adult 1-day pass price of {{n:areas}} French ski areas on each resort’s own website and divided it by the kilometres of runs measured on this site. The spread is huge: the cheapest kilometre is at **{{n:best}}** ({{n:best-perkm}} €/km), the most expensive at **{{n:worst}}** ({{n:worst-perkm}} €/km).

The reason is simple: pass prices follow the size of the area very loosely. **Each time an area doubles, its pass costs only about {{n:slope}} € more.** An area four times larger therefore costs only around 2 × {{n:slope}} € more, and each kilometre of run is much cheaper there. The full, sortable ranking is on the [Ski passes]({{root}}forfaits/) page.

## Dearer or cheaper than its size

Once size is accounted for, what remains is each area’s distance from the trend: how much more or less it costs than an area of the same size.

{{fig:size-trend | Gap between the 1-day pass and the price–size trend (price against the logarithm of km of runs). Blue: cheaper than expected for its size; orange: dearer. Only passes covering exactly the measured area are compared.}}

{{n:within5}} of {{n:fitted}} areas stay within 5 € of the trend: prices are tight. For its size, **{{n:under}}** is the best deal ({{n:under-eur}} below the trend) and **{{n:over}}** the dearest ({{n:over-eur}} above).

## What kilometres don’t tell you

The price per kilometre is a good way to compare ski areas, but a day on the slopes is more than a length of runs. Kilometres say nothing about:

- **scenery**: skiing in front of Mont Blanc or La Meije has no price per kilometre;
- **children**: childcare, snow garden, ski school, family passes, free passes for the youngest;
- **snow**: altitude, aspect and snowmaking decide whether an area is still skiable in March;
- **comfort**: fast lifts or old drag lifts, queues at peak times;
- **the village**: ski-in ski-out, prices of lodging and meals, atmosphere.

## Can you actually ski all those kilometres?

A large area is only a good deal if you make use of its size. Using the site’s data, we estimated how long a **fast skier** needs to ride every run once: each run skied without stopping, plus the quickest lift that leads to it, plus {{n:queue-min}} minutes of queueing and boarding per ride. Moving from one sector or valley to another is not counted: this is a minimum.

{{fig:ride-all | Hours needed to ride every run of the area once, for a fast skier. A ski week: 6 days of 6 hours on the slopes.}}

In **{{n:name:les-3-vallees}}**, with {{n:runs:les-3-vallees}} runs and {{n:km:les-3-vallees}} km, it takes about **{{n:hours:les-3-vallees}} hours**, i.e. {{n:weeks:les-3-vallees}} weeks of skiing, before counting the crossings between valleys. And {{n:hard:les-3-vallees}} % of those kilometres are red or black runs: only a good skier can make use of the whole area in a week, and even they can’t really. A beginner or intermediate skier has “only” {{n:easykm:les-3-vallees}} km of green and blue runs.

At the other end, a mid-size area such as **{{n:name:les-sybelles}}** ({{n:km:les-sybelles}} km) can be covered in about {{n:hours:les-sybelles}} hours: roughly one week. In all, {{n:over-week}} areas take more than a week to ski in full.

## Two limits of these figures

**Only the large areas.** These {{n:areas}} areas are the largest in France, out of several hundred French resorts; the smallest, {{n:min-name}}, has {{n:min-km}} km. Small village resorts, often much cheaper and sometimes run by the municipality, are not included. The price–size trend therefore only holds for mid-size and large areas; it says nothing about a 10 km resort.

**Samples of different sizes by country.** On the [Ski passes]({{root}}forfaits/) page, France has {{n:fr-n}} areas, Switzerland {{n:ch-n}} and Austria {{n:at-n}}. The median area has {{n:fr-median}} km in France, {{n:ch-median}} km in Switzerland and {{n:at-median}} km in Austria. Each country mixes large and small areas in different proportions, depending on which resorts we surveyed: a “France”, “Switzerland” or “Austria” average thus depends mostly on that sample, which skews any comparison of averages between countries. Compare areas of similar size, not national averages.

**A 1-day pass, not a week.** All prices are for the adult 1-day pass. A 6-day pass does not cost six times that, and the discount varies a lot from one resort to the next; on top come online prices, early- and late-season deals, family passes and season passes. For a week of skiing, the ranking may therefore differ. We have not yet collected 6-day pass prices.

## In short

- Price per kilometre is a **good indication**: large areas offer far more runs for a pass that costs only a little more.
- But for one week, **an area you can ski in full** is often worth more than a huge one you will only see part of, especially with family or beginners.
- Very large areas are made for good, fast skiers, or for those who come back several times.

## Method

Price: full-price adult 1-day pass, high season 2026-27, read on each resort’s own website (“prices” link on the [Ski passes]({{root}}forfaits/) page). Runs: OpenStreetMap, every section counted once along the centre line of the run, links included; lengths and slopes measured on the IGN LiDAR terrain; for cross-border areas, only the French side is measured. Run time: the run’s length at an average 13 m/s (47 km/h), a good skier’s pace without stopping; lifts: ride time from OpenStreetMap, otherwise estimated from their length and type. Every figure in this article is recomputed with each data update.
