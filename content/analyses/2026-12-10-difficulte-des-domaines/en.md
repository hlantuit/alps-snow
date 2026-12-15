---
title: Easy or hard? The real steepness of the ski areas
description: We measured the slope of every run on detailed terrain models, without looking at its colour. Some areas are two-thirds difficult, others almost all gentle slopes, and a red run is not equally steep everywhere.
---
## Measure instead of trusting the colour

A run’s colour is chosen by the resort, by its own criteria. It tells you whether a run is harder than another one in the same area, but not necessarily that a red in one area is as steep as a red next door. So we measured the slope of every run in {{n:d-n}} Alpine ski areas, on detailed terrain models (mostly LiDAR), without looking at its colour.

For each run we keep what scares a skier: the **steepest 100 metres**, and the slope the run exceeds over a tenth of its length. By that steepness, each run falls into a class:

- **easy**: under {{n:d-lim0}}, a beginner’s slope;
- **intermediate**: {{n:d-lim0}} to {{n:d-lim1}}, what you expect of a blue;
- **difficult**: {{n:d-lim1}} to {{n:d-lim2}}, a red;
- **very difficult**: {{n:d-lim2}} and more, a black.

Links and catwalks count too: a beginner has to ride them as well. Across all areas, {{n:d-all-easy}} of the runs are easy, {{n:d-all-mid}} intermediate and {{n:d-all-hard}} difficult or very difficult.

## From hardest to easiest

{{fig:difficulty | Share of each area’s kilometres of runs in each class of measured steepness (not the colour on the map). Ranked by the share of difficult and very difficult runs, shown on the right. Country code after the name.}}

The spread is wide. At **{{n:d-hardest}}**, {{n:d-hardest-pct}} of the runs are difficult or very difficult; at **{{n:d-second}}**, {{n:d-second-pct}}. At the other end, at **{{n:d-easiest}}**, only {{n:d-easiest-pct}}. {{n:d-over50}} areas have at least half of their runs on difficult slopes; {{n:d-under30}} have less than 30 %.

The gentlest areas are mostly in the Dolomites and elsewhere in Italy: the wide plateaus of **{{n:d-name:val-gardena}}** ({{n:d-hard:val-gardena}} difficult runs) or **{{n:d-name:alta-badia}}** ({{n:d-hard:alta-badia}}) are made for long, easy descents. At the top of the ranking are mostly Austrian and French areas.

**{{n:d-name:les-sybelles}}** sits in the middle of the ranking ({{n:d-rank:les-sybelles}} of {{n:d-n}}): {{n:d-hard:les-sybelles}} difficult runs and {{n:d-easymid:les-sybelles}} easy or intermediate ones. For comparison: **{{n:d-name:les-3-vallees}}** has {{n:d-hard:les-3-vallees}} difficult runs, **{{n:d-name:ski-arlberg}}** {{n:d-hard:ski-arlberg}}, **{{n:d-name:zermatt}}** {{n:d-hard:zermatt}}.

## In kilometres, the ranking changes

A percentage does not say how many runs there are. At **{{n:d-hardest}}**, {{n:d-hardest-pct}} of the runs are difficult, but out of {{n:d-hardest-tot}} km in all: {{n:d-hardest-km}} km of difficult slope. Ranked by kilometres of difficult runs, the large areas move ahead.

{{fig:difficulty-km | Kilometres of each ski area’s runs in each measured steepness class. The bar length is the total length of runs. Ranked by kilometres of difficult and very difficult runs, shown on the right.}}

At the top, **{{n:d-km1}}** has {{n:d-km1-km}} km of difficult runs, {{n:d-km1-pct}} of its runs; then come **{{n:d-km2}}** ({{n:d-km2-km}} km) and **{{n:d-km3}}** ({{n:d-km3-km}} km). The most easy or intermediate runs: **{{n:d-ekm1}}**, with {{n:d-ekm1-km}} km. A large area that is “rather easy” in percent therefore often offers more steep terrain than a small “difficult” one.

**{{n:d-name:les-sybelles}}** goes from no. {{n:d-rank:les-sybelles}} in percent to no. {{n:d-rank-km:les-sybelles}} in kilometres: {{n:d-hkm:les-sybelles}} km of difficult runs, and {{n:d-ekm:les-sybelles}} km of easy or intermediate runs (no. {{n:d-rank-ekm:les-sybelles}}).

## A red is not equally steep everywhere

Runs of the same colour do not have the same slope from one country to the next.

{{fig:colour-steepness | Median steepness of the runs of each colour (weighted by length), per country, and for Les Sybelles. Same measured steepness as above: steepest 100 m and the slope exceeded over 10 % of the run. Switzerland, Austria and Italy have almost no green runs.}}

A French red has a median steepness of **{{n:d-col:FR-red}}**, an Italian red {{n:d-col:IT-red}}, a Swiss red {{n:d-col:CH-red}}. Same gap for the blacks: {{n:d-col:FR-black}} in France, {{n:d-col:IT-black}} in Italy. And an Italian blue ({{n:d-col:IT-blue}}) is hardly steeper than a French green ({{n:d-col:FR-green}}). A skier at ease on Italian reds may therefore be surprised by a French red of the same colour.

## What steepness doesn’t tell you

Steepness is the first thing that makes a run hard, but not the only one. It says nothing about:

- **width**: a steep but wide slope can be handled, a steep and narrow passage much less so;
- **snow**: ice in the morning, moguls in the afternoon, heavy snow in spring;
- **exposure**: a drop beside the run is frightening even on a moderate slope;
- **crowds**: a busy blue can be harder than an empty red;
- **off-piste**: only marked runs are measured, not ski routes or powder.

## In short

- For **beginners**, look at the share of green, but also at the easy kilometres: a large area with a small share of easy runs can have more of them, in kilometres, than a small area of gentle slopes.
- For **good skiers**, the top of the first ranking gives the steepest areas, the top of the second those with the most kilometres of steep terrain.
- **The same colour is not the same slope** from one country to another: in France, reds and blacks are steeper than in Italy.

## Method

Runs: OpenStreetMap, every section counted once along the centre line of the run, links included. In Switzerland, Austria, Italy and Germany, unnamed OpenStreetMap pistes are kept as links, except in five areas where OpenStreetMap names less than half of the kilometres of runs (Brandnertal, Kals-Matrei, Kreischberg, Meiringen-Hasliberg, Steinplatte): there they count as runs. Terrain: IGN LiDAR HD (France), swissALTI3D (Switzerland), BEV ALS 1 m (Austria), the Province of Bolzano 2.5 m model (South Tyrol) and TINITALY 10 m for the rest of Italy, Mapterhorn tiles (Germany), which is smoother: short steep pitches come out a little gentler there. Slope along the run, over ±10 m; a run’s steepness = 0.65 × its steepest 100 m + 0.35 × the slope it exceeds over 10 % of its length, the difficulty index of the runs pages, calibrated on Les Sybelles. The classes are ours; no common standard sets the slope of a colour in every country. Every figure is recomputed with each data update.
