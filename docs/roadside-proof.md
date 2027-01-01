# The road back to the lake

[The High rides and controller run](roadside-rides.md) revisit the sites in the live browser.

[The original inventory](roadside.md) records the decisions by old id. [The new lines](roadside-voices.md) are for the release owner.

## What is on the lake

| Settlement plans | Places | Buildings | Open |
|---|---:|---:|---:|
| Original at `3defa22c` | 464 | 525 | 297 |
| Starting lake at `efc2b88cb` | 12 | 48 | 38 |
| Restored in this branch | 458 | 499 | 286 |
| Combined | 470 | 547 | 324 |

Open means `buildingSpec(b).open` in each version. It includes shelters. Of the 324 open plans, 219 have enclosed rooms after excluding towers, pavilions, open fronts and canvas. Of those, 185 are in the restored batches, including the new sleeping quarters at Wasi Shingle Mill. Twenty-three buildings use individually registered builders. The other houses use the seven peoples’ architecture and the shared furnished rooms. The carpentry includes the porch stairs, turned railings, signs, spoked mill wheels, louvred towers, ventilators and loft hoists from the old builders.

Only West Arm Ferry appears on both lists. Its present crossing stays. The 452 net loss therefore comprises 463 missing ids and eleven later arrivals. Omitting the two rail yards, locomotive plough, derailed handcar and telephone booth leaves 458. The batches start with the custom trades, then the largest villages.

| Plan group | Stops | Buildings | Open | Enclosed | Authored people | Total residents | Jobs |
|---|---:|---:|---:|---:|---:|---:|---:|
| westArm | 3 | 25 | 24 | 22 | 7 | 13 | 6 |
| trail | 2 | 3 | 3 | 2 | 2 | 2 | 6 |
| openLake | 2 | 4 | 4 | 3 | 4 | 4 | 7 |
| heights | 5 | 16 | 7 | 7 | 5 | 12 | 0 |
| road01 | 40 | 111 | 56 | 51 | 89 | 272 | 25 |
| road02 | 40 | 241 | 115 | 109 | 312 | 453 | 62 |
| road03 | 40 | 61 | 42 | 21 | 117 | 214 | 7 |
| road04 | 40 | 51 | 47 | 1 | 109 | 254 | 2 |
| road05 | 40 | 28 | 22 | 2 | 56 | 128 | 2 |
| road06 | 40 | 0 | 0 | 0 | 10 | 10 | 0 |
| road07 | 40 | 0 | 0 | 0 | 5 | 5 | 0 |
| road08 | 40 | 0 | 0 | 0 | 2 | 2 | 0 |
| road09 | 40 | 1 | 1 | 0 | 2 | 5 | 0 |
| road10 | 40 | 0 | 0 | 0 | 2 | 2 | 0 |
| road11 | 40 | 4 | 2 | 1 | 4 | 7 | 0 |
| road12 | 18 | 2 | 1 | 0 | 5 | 9 | 0 |

The restored plans have 713 authored people, 1,438 residents including households and 98 jobs. The seven traditions account for 174 human, 66 elf, 58 dwarf, 56 orc, 36 Gral, 36 Krell and 32 Vesk sites. Residents use the village cast and its day planner. At `24000ce3d` there were 1,855 reused clips and 284 unrecorded entries. The [voice review](roadside-audio-review.md) retired 180 old clips. The [current recording list](roadside-voices.md) has 5,413 entries and 621,178 characters. The five changed [livery directions](roads.md#keeper-directions) now use the release owner’s recordings from `cfaece9ef`. No audio was generated here.

The restored plans preserve all 713 authored residents, 98 village jobs, 451 actions, 474 finds and 499 buildings of those same 458 originals. A comparison of the saved identifiers, items, grants, gold and rewards found no differences in those fields. The [regression fixture](../tests/roadsideKeys.js) fixes those original place and story IDs in the tests. See [what stays out and why](roadside.md#what-stays-out-and-why).

## Placement

The merged road network at `5ce193e80` supplies `freePlots`, `nearestRoad` and `wagonDistance`. All twelve batches are placed on that survey. The first batch includes the creamery, lime works, saw camp, log slide, toll smithy, fair and drydock.

* Measured against the original centres, 187 have less than half a metre of displacement. Median displacement is 80 m. The 95th percentile is 6,028 m and the largest shift is 13,649 m at the cedar salt lick. Some old routes have no local counterpart on the real road survey.
* All 253 road and non-wild woodland plots have a rounded 3–6 m gap from plot edge to road edge. The other 205 include islands, shore work, open water and wilderness finds.
* In both reference lakes the survey found no restored plot within 410 m of a saved claim, build or earth edit, measured from the edge of the plot. No plot crosses a dug fairway. Packet, trader and galley centrelines clear every plot by at least 10 m. The closest approach is about 12 m at Thundering Slide. New placements excluded the Big Cut and reserve land. The settlement validator checks road edges, reserve buffers, floor heights and building access.
* Boompoint, Portage Landing, Sunshade Cove, Pike Rapids Mill and Portage Guide Camp shifted under 10 m in the final shoreline survey and kept their bearings. Two small stops moved clear of the new livery yards. Five more moved from isolated sections to connected roads. Several small finds moved farther to shorten long journeys, including the quoits shelf and the unfinished millstone.
* Across all 458 returns the median straight-line distance to another settlement is 1,102 m. For the 253 road and woodland plots the nearest other stop by wagon ranges from 348 to 4,986 m, with median 1,570 m and 95th percentile 4,428 m. At an illustrative 8 m/s the median takes 3 min 16 s. These are nearest neighbours. A particular itinerary can have longer gaps. One group of four nearby curiosities shares a category but has four different encounters, a moose mirror, a pothole monument, an honesty pie box and a wrong-way sign.

No new global key bindings. While using a saw or churn, push forward or jump to work, and use interact to step away. The cart brakes on back. The diving bell uses back to haul and interact at depth to retrieve the salvage. These use the existing controller and keyboard actions.

## Checks and cost

The source files still supply all dialogue to the server. The client fetches descriptions, dialogue, finds and jobs by place through the existing stream plugin. Fifteen specialist models have individual imports. Shared roadside art has one lazy bundle. The plot index, routes and basic plan data still have a startup cost.

The following figures are medians of five alternating runs with the same two saved lakes. The comparison is between `5ce193e80` and the restoration on the same surveyed roads with the same seven peoples’ rooms. Each process imported the server, loaded the first lake, added one traveller, ran 1,200 ticks, saved and collected garbage, then repeated for the second lake. Character keys and the claim and build identifiers survived each round trip. Heap is retained JavaScript memory with the save in memory. Lake two used the warm module cache.

| Measurement | Before | After |
|---|---:|---:|
| Server import | 638 ms | 810 ms |
| First lake ready, including import | 922 ms | 1,099 ms |
| Second lake construction | 154 ms | 158 ms |
| First lake tick, median / p95 | 0.165 / 0.810 ms | 0.182 / 0.790 ms |
| Second lake tick, median / p95 | 0.120 / 0.529 ms | 0.094 / 0.392 ms |
| First lake mean tick | 0.776 ms | 0.741 ms |
| Second lake mean tick | 0.343 ms | 0.305 ms |
| First lake heap | 198.8 MiB | 227.7 MiB |
| Second lake heap | 204.9 MiB | 234.0 MiB |

Median tick time rose 17 microseconds on the first lake and fell 26 microseconds on the second. The whole server still exceeded the 0.3 ms target on both means in this run. Retained heap rose about 29 MiB and time to the first lake rose 177 ms. Shared machine load varied. Before the road merge a five-pair run had means of 0.743 → 0.742 ms and 0.305 → 0.303 ms. The two lakes also passed `tools/roadCheck.mjs` with the same buildings, positions and felled trees.

A separate Chrome test panned past the same West Arm Ferry house on `a6e3c889b` and this branch. After ten warm frames it timed 45 draws with one synchronous pixel read per frame. Both had 26 calls and 21,604 triangles. The median went from 1.7 to 1.2 ms and p95 from 4.2 to 1.6 ms. These small samples vary too much to infer a speedup. The development viewer imported its modules in 449 and 1,017 ms respectively, including the art requested by the viewer. This measures an isolated house. Full client startup, a ride through streaming boundaries, controller play and laptop frame times still need an in-game pass.

The production build with the merged survey and rooms finished in 1 min 38 s with the large chunk warning. Its shared roadside chunk was 658.50 kB, 240.20 kB gzip. The solid bake counted 480 sites including non-settlement sites, 292,033 shapes and a 4,684,456-byte collision file. All 458 restored plans raised with no missing custom building or prop and no geometry errors. The production stream directory contained all 458 returned places, all 98 job IDs and 713 authored dialogue sets.

Two head assets (`w09.bin`, `w10.bin`) generated relative URL warnings in the Node road tests. Both files are present. The same two warnings appeared on unmodified `5ce193e80` when running `tests/roads.test.js`. The isolated renders below do not check characters.

Run the survey and tests from the repository root. The 202 checks include two synthetic old settlement saves, the restored trade and wonder tests, open doors, floor heights, seating, movement through the day, people, jobs, voices and the shipping routes.

```sh
node tools/settle.mjs
node --test --test-concurrency=2 tests/{prune,names,roadside,roadTrades,wonders,interiorFit,peopleRegistry,jobs,resettle,audio,settle,everyPlace,roads,roadStops,transport,everyRoad,stream}.test.js
```

## Render comparisons

In every sheet the original is on the left, the restored building on the right. Outside is above inside. Each pair uses the same camera, lighting and 850 × 500 render size. These are isolated model studies in Chrome with a flat inspection ground. They show the built-in furniture and fittings. The game's streamed prop atlas, occupants, terrain, weather and surrounding yards are absent from both sides. Several timber fronts are darker than the old painted boards, and the barn and net shed look sparse without their loose gear.

| Place | Room | Place | Room |
|---|---|---|---|
| [Boom Narrows](pictures/roadside/boom-narrows.jpg) | store | [Granite Bench](pictures/roadside/granite-bench.jpg) | inn |
| [Chanter Reach](pictures/roadside/chanter-reach.jpg) | chapel | [Vermilion Creek Mill](pictures/roadside/vermilion-sawmill.jpg) | mill |
| [Bouchard’s Three-Roof Farm](pictures/roadside/bouchard-homestead.jpg) | house | [Red-Rock Assay Landing](pictures/roadside/copper-narrows.jpg) | smithy |
| [Rivière-aux-Joncs](pictures/roadside/riviere-aux-joncs.jpg) | school | [Boompoint](pictures/roadside/boompoint.jpg) | bunkhouse |
| [Pike’s Narrows](pictures/roadside/pikes-narrows.jpg) | smokehouse | [Three Carts Cheese Market](pictures/roadside/verner-siding.jpg) | barn |
| [The Three-Porch Homestead](pictures/roadside/beaudoin-homestead.jpg) | sugarshack | [Gander Island Fishery](pictures/roadside/gander-station.jpg) | netshed |
| [Harrow Cove](pictures/roadside/harrow-cove.jpg) | store | [Pinebar Point](pictures/roadside/pinebar-point.jpg) | icehouse |
| [Pike Rapids Mill](pictures/roadside/pike-rapids-mill.jpg) | mill | [Cedar Slip](pictures/roadside/cedar-slip.jpg) | boathouse |
| [Claybank](pictures/roadside/claybank.jpg) | smithy | [Boomhead](pictures/roadside/boomhead.jpg) | cookhouse |
| [Ridge House](pictures/roadside/daoust-ridge-waystation.jpg) | inn | [Wasi Shingle Mill](pictures/roadside/wasi-shingle-mill.jpg) | mill |
