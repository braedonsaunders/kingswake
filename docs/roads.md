# Roads around Lake Nipissing

[Compare the old roads with the survey](pictures/roads/comparison.png) or [see the surfaces side by side in 4K](road-surfaces.md). Pink shows the retired 90 km network. The game draws only the surveyed lines and the short walks at gates and camps. The map, freight quotes, waypoints and traffic all read the same roads.

| Surface | Width | Length | High quality at walking height |
| --- | ---: | ---: | --- |
| Local stone on the king’s roads | 7.6 m | 277.680 km | [Lothalen lift](pictures/roads/high/king-after.webp) |
| Packed gravel on main roads | 5.4 m | 290.137 km | [Lungehold approach](pictures/roads/high/main-after.webp) |
| Rutted earth on local roads and lanes | 3.8 m | 2,036.693 km | [A wet bend](pictures/roads/high/lane-after.webp) |
| Two wheel tracks on forest roads | 2.9 m | 395.053 km | [The forest verge](pictures/roads/high/forest-after.webp) |

The 3,684 lines total 2,999.563 km after duplicate edges are removed. The widths and paving are game choices. [A lamp at a fork](pictures/roads/high/fork-after.webp), [midnight](pictures/roads/high/midnight-after.webp) and [January](pictures/roads/high/winter-after.webp) show the same materials and lighting system in different conditions.

## Sources and limits

The [Ontario Road Network Composite](https://data.ontario.ca/dataset/ontario-road-network-orn-composite) provides 2,681.56 km. Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario). Additional geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [road database](../public/lake/roads/) is distributed under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [licences](licences.md) and the [download notice](../public/lake/roads/notice.html). Both sources appear under [Controls → About the lake](pictures/roads/high/credits.jpg) in the pause menu.

Both queries use the same bounding box for the whole lake. The Ontario feature service pages the result. The queries omit real names, civic numbers and ownership. The compiled files keep geometry, game class, width, heights, bridge spans and a traffic flag. A route in the game says nothing about permission to enter land in Ontario.

The survey compares OSM ways to the Ontario lines at intervals of at most four metres. It takes stretches more than 12 m away, extends the ends back to meet the primary line and snaps joins within 13 m. It excludes parking aisles and drive-throughs. The comparison found 67.14 km tagged private or driveway, of which 36.66 km lay outside the matching corridor. After joining and clipping, 31.82 km from that group contributed to the 318.05 km supplement. Very short branches, closely parallel lanes and ways absent from both sources can be missed.

Private and uncertain classes are clipped outside reserve boundaries with a buffer. Surveyed public roads can cross. There are no route signs, stops, keepers or scheduled parties there. Directions give only game destinations. A gateway with no nearby road retains its boat access.

## Travel and buildings

The gates at Sylhaven, Hammer Point, Crown Shore, High-Anchor and Lothalen gained short foot connections. Stone Keel already touches a road. The 18 gate walks and 16 camp walks carry no freight traffic. There are six livery yards with the same keepers, stock and save identifiers. To keep their gates on actual roads, the yards at Still Water, Narrow Port, Crown Shore, Sturgeon’s Gate and Valnairia moved about 1,730, 691, 43, 570 and 1,313 metres respectively. Dunnock’s stayed put. The Quiet Acre moved 37 m to keep its buildings clear. Two beast ranges and the affected pastures and pens were reseated.

The 77 fingerposts point along connected routes. The graph permits turns at shared vertices and where a branch ends on the surface of another line at matching height. A geometric crossing alone gives no turn. The shortest path includes the distance to and from the road. A new freight offer needs a connected destination within 16.9 road km. Eight of twelve gate and livery counters have a partner within the daily range. Existing loads keep their price. Carriers, riders, walkers and patrols use 636 through lines. Only nearby parties enter the live simulation.

For roadside placement, import `nearestRoad` and `freePlots` from [shared/roadside.js](../shared/roadside.js). Coordinates and distances are world metres. `nearestRoad(x,z,reach)` returns null or the nearest non-bridge centre, tangent, width, class, road index, distance along it and signed side. Positive side points along (−tz, tx). Iterate `freePlots(atlas,x,z,{reach,radius,setback,step,occupied,classes})` for dry sites facing the road. Supply exclusion circles with x, z and r for both lakes’ claims, builds, protected places and previously chosen plots. Check the proposed building footprint against the settlement rules before placing it.

### Keeper directions

Five keepers have new answers to “Where does the road go?” The Crewe Mews keeps its existing wording. No voices were recorded.

- **Rudd’s Livery** “Hammer Point is fourteen kilometres by road. Pack a lunch. If you stop for mine as well, I’ll come with you.”
- **Jessop’s Remounts** “Hammer Point, by a long march. Twenty-eight kilometres. I have had shorter campaigns.”
- **Petrie & Daughter** “Crown Shore is just up the road. If you go as far as the Crewe Mews, tell them we found the missing bridle.”
- **The Crewe Mews** “Crown Shore. Petrie’s girl keeps the yard there. Tell her I said the mare has stopped biting. Leave off when.”
- **Dunnock’s Horses** “Hammer Point is about a kilometre off. You can hear the smiths long before you can see them.”
- **Halloran’s Barn** “High-Anchor, if you’re willing to spend a long day in the saddle. I’d take the boat.”

## Ground and water

The chart graph is a separate 374,531-byte gzip file, fetched in parallel with game code after the title appears. Its content hash lets the browser reuse it until the lines change. The 590 detailed profiles total 2,777,396 compressed bytes. They stream in 2,304 m squares with the laser survey. Server and client keep a bounded neighbourhood of sheets. The game draws the surface in the terrain material, so it follows the ground through changes of detail.

The planner samples the raw bed every two metres or less. Of 1,537,062 samples, 50,963 off-deck samples needed more than 12 cm of correction. The planner limits excessive climbs, brings the approaches up to their decks and propagates the grades across forks. The runtime leaves the first 12 cm of disagreement alone and blends corrections into the shoulders. The Big Cut is excluded. The road index carries survey vertices in decimetres and profile heights in centimetres.

[Bridge plans](../shared/bridgePlan.js) produce 867 stone culverts, 22 short timber decks, 38 king-post bridges, 35 arched bridges and three lifts. A keeper checks scheduled galleys as well as packets, traders and player ships. A crew passage books openings from its compressed sailing clock. The helm lines up before the bow reaches the piers and keeps a straight course until the stern clears. Long courses drop redundant marks only after sounding the combined straight leg. The northbound galley needs two metres of extra room on the Stone Keel approach. The road stays in place and the opening moves along the span. [All 918 crew recalls](road-passages.md) give the same results as before the road change.

## Rebuilding and checking

Use a private scratch directory for the source cache and separate, disposable copies of the saves. Run from the repository root with NumPy, Shapely 2 and pyproj installed. The first two commands use the same cached survey on subsequent runs.

```sh
python3 tools/roadSurvey.py "$cache"
python3 tools/roadGraph.py "$cache"
node tools/roads.mjs "$cache/graph.json" "$lake1" "$lake2"
node tools/wayside.mjs "$lake1" "$lake2"
node tools/roadSigns.mjs "$lake1" "$lake2"
node tools/wild/pastures.mjs
node tools/wild/yards.mjs
node tools/settle.mjs
node tools/roadCheck.mjs
node --expose-gc tools/roadCheck.mjs "$lake1" "$lake2"
node --test tests/{roads,everyRoad,bridgeDeck,roadStops,wayfarers,haulage,groundCheck,lakeTile}.test.js
```

### Survey checks

| Source to game line, sampled at most 4 m apart | Samples | Median | 95th percentile | Worst |
| --- | ---: | ---: | ---: | ---: |
| Clipped Ontario lines | 703,289 | 0.003 m | 0.038 m | 0.070 m |
| Selected OSM lines before joining | 85,586 | 0.021 m | 1.696 m | 11.833 m |

These are distances to the nearest emitted line. They measure conversion and join error, not real-world surveying accuracy. All 2,157 terminal vertices match ends in the clipped, joined inputs. The 31 ends within two metres of another path can turn on overlapping surfaces. The check cannot establish whether a source cul-de-sac exists in the field.

The steepest ten-metre running grades sampled every two metres were 12.88% on stone, 16.00% on gravel, 15.03% on lanes and 14.94% on forest roads. None of 1,483,264 windows exceeded the 20% screening threshold. The buggy test drives both ways on four full lines of 409, 533, 475 and 443 metres, stopping within eight metres of the ends. The obstacle test samples every line and checks all 928 farms. It does not drive every kilometre. All 30 packet lanes were checked at crossings and all six scheduled galley passages cleared the piers with both paddle wheels included.

### Saved lakes

Each copy ran for 1,200 active server ticks. The check reports build indices only if a conservative footprint circle plus four metres meets a road. It also compares building coordinates, health and the saved list of felled trees.

| Copy | Builds | Road contacts | Saved cuts retained |
| --- | ---: | --- | ---: |
| A | 315 | None | 59 of 59 |
| B | 32 | None | 111 of 111 |

### Performance

High quality at 1280 × 720, July morning at Still Water, same position and bearing. Start measures page navigation to a playable voyage on the development server, including test setup. Frame intervals are wall time between animation callbacks. The heap is live JavaScript after collection, excluding backing stores, GPU resources and other browser processes.

Earlier trials used the original base at `efc2b88cb` and a build before distant bridges and signs were culled from the frame loop. They include other changes merged from `next`. Each pair sampled 150 frames after a three-second wait, old first for pairs 1 and 2 and new first for 3 and 4. There was substantial contention on the shared machine.

| Pair | Start s, before → after | Median frame ms | 95th percentile ms | Heap MB |
| --- | ---: | ---: | ---: | ---: |
| 1 | 12.83 → 12.86 | 18.9 → 22.1 | 29.7 → 33.9 | 157.9 → 164.4 |
| 2 | 13.79 → 60.97 | 25.1 → 46.1 | 45.4 → 85.9 | 157.3 → 163.8 |
| 3 | 12.00 → 12.50 | 21.5 → 26.5 | 36.6 → 64.6 | 160.7 → 166.4 |
| 4 | 8.58 → 9.25 | 16.1 → 19.5 | 21.0 → 30.8 | 156.6 → 168.1 |

The final server comparison used `a6e3c889b` as the baseline, alternating three runs of each version with the same two copies in sequence. Entries are medians of those trials. The tick includes the work the world does at intervals, such as updating stock. Memory is measured after garbage collection in decimal MB.

| Lake | Median tick ms, before → after | Mean ms | 95th percentile ms | Heap MB | Resident MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 0.250 → 0.234 | 1.312 → 1.109 | 1.059 → 0.924 | 204.8 → 218.4 | 768.2 → 784.4 |
| B | 0.177 → 0.169 | 0.572 → 0.521 | 0.645 → 0.765 | 216.0 → 229.8 | 782.9 → 795.7 |

After culling distant marks, two longer browser pairs compared the merged game with `07cbae5b4` at the same view (x −34,501.8, z 4,835, yaw 1.45, pitch −0.23, clock 540). Each sampled 450 frames after 6.5 seconds. The first pair ran the baseline first, the second ran it last.

| Pair | Start s, before → after | Median frame ms | 95th percentile ms | Heap MB | Backing stores MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 | 13.63 → 11.29 | 19.1 → 16.3 | 30.4 → 24.5 | 164.6 → 170.4 | 722.0 → 715.1 |
| 6 | 9.70 → 15.75 | 16.3 → 17.3 | 27.6 → 31.9 | 163.6 → 170.0 | 726.1 → 717.8 |

The two longer pairs average 17.7 → 16.8 ms for median frames, 29.0 → 28.2 ms for the 95th percentile and 11.67 → 13.52 s for startup. Five fresh Node imports of `shared/roads.js` from local storage had median times of 10 → 43 ms. Browser startup also waits for the compressed graph over the network. The two pairs disagree on startup direction. The trials do not establish startup parity or performance on a 4 GB laptop GPU.

### Exclusive startup comparison

The earlier 1.85 s increase did not recur in the exclusive queue. Each of three rounds ran the same Still Water view in the order below. Each launch used a new browser and local development server with High quality at 1280 × 720. Each version had its own initially empty Vite cache. Start is the navigation clock when [voyage](../tests/harness.mjs) returns in play, including its 500 ms wait after taking control. All nine launches completed without browser errors.

| Version | First start s | Second s | Third s | Median s | Mean s |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before roads `07cbae5b4` | 6.897 | 6.686 | 6.465 | 6.686 | 6.683 |
| Original road change `b660e0d66` | 6.356 | 6.446 | 6.415 | 6.415 | 6.406 |
| New surfaces and parallel chart load `87413b307` | 7.164 | 6.334 | 6.496 | 6.496 | 6.665 |

The median interval from Continue to the same endpoint was 6.424, 6.214 and 6.363 s respectively. The chart request now starts a median 224 ms after navigation, down from 614 ms. It finished within 398 ms of navigation on every patched run. The browser can reuse the content-addressed chart on a return visit. These were fresh visits, so the timing does not measure that benefit.

For an early view of frame pacing, each launch also sampled 120 frames starting 2.5 s after the startup measurement, then collected garbage before measuring live memory. The entries below are medians across the three launches.

| Version | Median frame ms | 95th percentile ms | JS heap MB | Backing stores MB |
| --- | ---: | ---: | ---: | ---: |
| Before roads | 15.9 | 20.5 | 158.9 | 720.3 |
| Original road change | 15.3 | 30.0 | 165.6 | 715.8 |
| New surfaces and parallel chart load | 15.6 | 24.7 | 166.7 | 712.9 |

The early 95th percentile remains 4.2 ms above the old network. These short samples cover the first few seconds of play. The earlier 450-frame comparison starts later and covers a longer interval. Neither test measures frame pacing at the 4K gallery resolution.

### What took the first long frames

At the Still Water view above, the nine road profiles had all arrived before play. No sign or bridge was within drawing distance. The combined verge, bridge and sign update took at most 0.1 ms in the two traces on `7e0e49eca`. The road texture stayed centred. Main-thread samples inside the long draws showed compressed texture copies during shadow and colour passes. The two slowest frames in the sampling windows took 42.8 and 39.0 ms, including 28.9 and 25.1 ms respectively in composition. Sharing a deadline between terrain and distant trees left the same upload spikes, so that experiment was discarded.

The old foliage upload jobs changed which pixels the materials referenced. The actual transfers waited until the draw needed all five large sheets together. [Foliage loading](../src/foliage.js) now submits the full texture inside the existing heavy upload job. Each gets a separate frame in play. The herbs, garden, tree portraits and two crown maps take a median 83.6 ms from the first upload callback to the last, up from 5.2 ms. The smaller pictures stay in use until the replacements arrive.

Five pairs ran in the exclusive queue, alternating `7e0e49eca` and `0a50d4e97` with fresh browsers. Each used the same High setting and 1280 × 720 view. The comparison recorded texture update times without the CPU profiler. Each row shows the 95th percentile of the first 120 frames starting 2.5 seconds after the harness returned, then the next 120. The previous 20.5 ms measurement predates other changes to the game.

| Pair | Early ms, before → after | Following ms | Early frames over 25 ms |
| --- | ---: | ---: | ---: |
| 1 | 31.0 → 29.0 | 17.8 → 17.4 | 12 → 11 |
| 2 | 31.3 → 26.9 | 18.6 → 18.2 | 15 → 12 |
| 3 | 32.6 → 28.9 | 18.3 → 18.4 | 12 → 10 |
| 4 | 24.3 → 21.9 | 18.6 → 21.2 | 4 → 4 |
| 5 | 24.6 → 24.7 | 18.4 → 19.2 | 6 → 5 |
| Median | 31.0 → 26.9 | 18.4 → 18.4 | 12 → 10 |

Mean startup was 6.90 → 6.92 s. Median live JS heap was 181.7 → 181.5 MB and backing storage was 741.9 MB in both versions. The first 600 frames across the five runs had 49 → 42 intervals above 25 ms. The following 600 had one in each version.

A separate trace in the exclusive queue timed the game callback and individual jobs without CPU sampling. On the patch, all five foliage uploads used distinct frames. In 12 of the 13 early intervals over 25 ms, the callback itself took 9.3–10.8 ms. The longest interval was 41.9 ms, with 32.1 ms before callback entry and 9.7 ms inside it. The other long interval included 17.1 ms in composition. The coast and way mark updates each peaked at 0.1 ms. The cause of the gaps before callback entry remains open.

Across the first and second 120-frame windows, that single trace saw 10 then 0 intervals over 25 ms on `7e0e49eca`, 13 then 1 with the patch, and 4 then 11 on `07cbae5b4`. The gaps also occur with the old road network. Their timing varies across launches. The [browser harness](../tests/harness.mjs) drives animation callbacks from a 16 ms timer in these runs, so these are callback intervals rather than measurements of display refresh.
