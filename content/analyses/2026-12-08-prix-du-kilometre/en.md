---
title: What a kilometre of run costs across the Alps
description: For the same 60 km of runs, a day of skiing costs far more in Switzerland than in France, with Italy and Austria in between. The day passes of the Alps compared at equal size, and the kilometres you can really ski.
---
## Same runs, different bill

We read the adult 1-day pass price of {{n:p-n}} ski areas in France, Switzerland, Austria, Italy and Germany on each resort’s own website, and set it against the kilometres of runs we measured, in the same way everywhere. Comparing plain averages would be unfair, because a country with larger areas looks dearer. So we compare at equal size: what does a day cost where there are {{n:p-size}} km of runs?

{{fig:alps-60 | Usual price of an adult 1-day pass, high season 2026-27, for a ski area with {{n:p-size}} km of runs. Swiss prices converted from francs. {{n:p-n}} ski areas compared.}}

About **{{n:p-at:FR}} in France, {{n:p-at:IT}} in Italy, {{n:p-at:AT}} in Austria and {{n:p-at:CH}} in Switzerland**. For the same length of runs, a Swiss pass costs {{n:p-ratio}} % more than a French one. Italy and Austria are too close to call: the gap between them is smaller than the uncertainty of the figures.

## The price of size

In every country, a pass costs more when the area is larger, but only a little: **each time the kilometres double, the pass costs about {{n:p-slope}} more.** The country matters much more. Going from France to Switzerland adds {{n:p-diff}}, as much as an area about {{n:p-times}} times larger would.

{{fig:alps-cloud | Each dot is a ski area: its price and its kilometres of runs. Blue: the country’s areas; grey: all the others; dashed: the country’s trend. Point at a dot for its name.}}

This is why the kilometre is cheapest in the very large areas. It costs {{n:p-perkm:les-3-vallees}} € in {{n:p-name:les-3-vallees}}, {{n:p-perkm:paradiski}} € in {{n:p-name:paradiski}} and {{n:p-perkm:via-lattea}} € in {{n:p-name:via-lattea}}. Nearly the same amount buys very different things: {{n:p-price:via-lattea}} opens {{n:p-km:via-lattea}} km in {{n:p-name:via-lattea}}, on the Italian side of the French border, and {{n:p-price:toggenburg}} opens {{n:p-km:toggenburg}} km at {{n:p-name:toggenburg}} in eastern Switzerland.

## Good deals and dear names

Each area can also be compared with the others of its own country, at equal size.

{{fig:alps-gap | Gap between the price of the pass and the usual price in the same country for the same length of runs.}}

{{n:p-in10}} of {{n:p-main}} areas stay within 10 € of the trend of their country. The large gaps say a lot. In Switzerland, the pass shared by **{{n:p-name:zermatt}}** costs {{n:p-gap:zermatt}} more than its size suggests and **{{n:p-name:st-moritz}}** {{n:p-gap:st-moritz}} more, while the **{{n:p-name:mythenregion}}**, near Schwyz, costs {{n:p-gap:mythenregion}} less. In France, the **{{n:p-name:vallee-de-chamonix}}** stands out at {{n:p-gap:vallee-de-chamonix}} above, and **{{n:p-name:espace-diamant}}** is the best deal at {{n:p-gap:espace-diamant}} below. Austrian prices are the most alike.

## Can you ski all those kilometres?

A day pass is for one day. We worked out how long a **fast skier** needs, at the very least, to ride every run once: skiing without a stop, then riding back up every metre skied down, with {{n:p-queue}} minutes of queue and boarding per lift. Crossing from one valley to another and skiing a run twice are not counted.

{{fig:alps-hours | Hours needed, at the least, to ride every run once, for a fast skier. A day: {{n:p-dayh}} hours on the slopes; a week: 6 such days.}}

In {{n:p-dayh}} hours, such a skier covers about {{n:p-daykm}} km of runs in a typical area. **In {{n:p-moreday}} of the {{n:p-n}} areas, one day is not enough to ski everything**, even at that pace. {{n:p-name:les-3-vallees}} would take at least {{n:p-hours:les-3-vallees}} hours, more than six full days.

So the cheapest kilometre is not always the best deal. For one day, an area of {{n:p-daykm}} km already offers more than most people will ski, and paying more for a giant brings choice, not more skiing. For a week, size starts to count.

## What kilometres don’t tell you

- **Scenery**: skiing in front of Mont Blanc, the Matterhorn or the Sella has no price per kilometre.
- **Children**: childcare, snow garden, ski school, family passes, free passes for the youngest.
- **Snow**: altitude, aspect and snowmaking decide whether an area is still skiable in March.
- **Comfort**: fast lifts or old drag lifts, queues at peak times.
- **The village**: ski-in ski-out, prices of lodging and meals, atmosphere.

## How sure are these figures?

**France is the cheapest and Switzerland the dearest, whichever areas we take.** We drew the areas again at random 1,000 times to see how much the result depends on which ones we surveyed. The price for {{n:p-size}} km stays between {{n:p-lo:FR}} and {{n:p-hi:FR}} in France, {{n:p-lo:IT}} and {{n:p-hi:IT}} in Italy, {{n:p-lo:AT}} and {{n:p-hi:AT}} in Austria, and {{n:p-lo:CH}} and {{n:p-hi:CH}} in Switzerland (in 95 % of the draws).

**Prices that change every day.** Some resorts, mostly Swiss, no longer have a fixed price. There we took the highest one shown for a peak day. Without these areas, Switzerland comes to {{n:p-ch-fixed}} instead of {{n:p-at:CH}}, and stays the dearest. Booking early is often cheaper.

**The franc.** Swiss prices are converted at the European Central Bank rate of 8 December 2026 (1 franc = {{n:p-chf}} €). If the franc moves, so does the gap.

**Large areas only.** We left out areas under {{n:p-min}} km. Village resorts, often much cheaper, are not here, and nor are the areas whose pass also opens other mountains that we could not count, such as Portes du Soleil or Saalbach.

**The map.** Lengths come from OpenStreetMap. Where a fifth of the runs is missing from the map, the comparison moves by about {{n:p-err}}.

**One day, not a week.** A 6-day pass does not cost six times the price of a day, and the discount varies from one resort to the next. We have not collected those prices yet.

## In short

- At equal size, a day costs about {{n:p-at:FR}} in France, a little over 70 € in Italy and Austria, and {{n:p-at:CH}} in Switzerland.
- Twice the kilometres cost only about {{n:p-slope}} more.
- For one day, about {{n:p-daykm}} km is already plenty. Very large areas are worth their price for a week, or for those who come back.

## Method

Price: full-price adult 1-day pass, high season 2026-27, read on each resort’s own website; the links and the sortable table are on the [Ski passes]({{root}}forfaits/) page, whose Alpine table measures runs with a simpler method, so its kilometres differ a little. Runs: OpenStreetMap, every section counted once along the centre line of the run, links included, lengths and heights measured on the national terrain models. Only passes that open exactly the runs we measured are compared. Trend: one price level per country and one common slope, price against the logarithm of the kilometres. Skiing time: 13 m/s (47 km/h) without stopping; for each run, the lift nearby that climbs fastest, queue included, counted for the run’s own height only. An earlier version of this article covered France alone and counted a full lift ride for every run, which gave longer times. Every figure is recomputed with each data update.
