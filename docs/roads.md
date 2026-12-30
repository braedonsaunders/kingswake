# Real roads round Lake Nipissing

Highway survey, 30 December 2026. The table below describes the roads before the survey.

The map already is the real lake at its real size, in UTM coordinates, with real heights and depths. The first roads were laid out by `tools/roads.mjs`, which looks for easy ground between the towns.

## What was measured

Our 206 km of road between towns against today's roads:

| Our road | Length | Within 150 m of a real road | Within 2.5 km |
| --- | ---: | ---: | ---: |
| Corvenne to Bellsound (North Bay to Callander, Highway 11) | 13.7 km | 88% | 100% |
| Bellsound to Pinefast (Highway 654) | 18.6 km | 54% | 95% |
| Brinecourt to Rookhaven (Highway 17) | 15.0 km | 49% | 100% |
| Lamplighters' Rest to Brinecourt | 24.1 km | 25% | 65% |
| Rookhaven to Corvenne (Highway 17) | 23.7 km | 14% | 100% |
| Veilwater to Thornweir (Highway 64) | 5.0 km | 7% | 100% |
| West Reach to Lamplighters' Rest (Highway 64) | 18.2 km | 5% | 64% |
| The whole south shore, and West Reach to Cairnmarket | 73 km | 0% | 0 to 28% |

Overall 82% lies more than 150 m from any real road. The table leaves out West Reach to Veilwater (6.2 km, 0% and 41%).

Inside the map today: Highway 17 (about 50 km), 64 (55 km), 11 (30 km, counted once), 535 (31 km), 654 (22 km), 63 (9 km), 94 (6 km), and 180 km of smaller roads. 51 bridges, about half of them over water. No road follows the south shore between Highway 64 and Highway 654. West of Sturgeon Falls, Highway 17 leaves the map to the north.

## The idea

**The real highways become the main roads, in the dress of the game's own time.** Same line, same hills, same river crossings. Gravel, ruts and ditches instead of asphalt, timber trestles and iron trusses instead of concrete. Somebody who knows the drive from North Bay to Sturgeon Falls recognizes it.

**No town, village or stop moves.** There are some 250 roadside stops, with villages, dealers, quests and players' own buildings along the present roads. Where a real road runs somewhere else, the present one stays as the old road. It becomes narrower and joins the highway at both ends.

| Part of the ring | What it follows |
| --- | --- |
| North, Corvenne to Brinecourt | Highway 17, on its real line |
| Northwest, Brinecourt to Lamplighters' Rest | The real side roads where they exist and the present road between them, because Highway 17 leaves the map |
| West, Lamplighters' Rest to Thornweir | Highway 64, with its bridge at Lavigne and the two over the West Arm. Spurs to West Reach, Cairnmarket and Veilwater |
| Far west, new | Highway 535 with its two long bridges, a second loop through country that has no road today |
| East, Corvenne to Bellsound to Pinefast | Highways 11 and 654 |
| South shore | Ours. No real road exists there. It stays a rough shore road, and it should look and ride like one |
| The French River mouth | A gap today, and in reality. A ferry closes the ring |

## Bridges

Each real crossing over water gets its bridge at its real place and length, in one of four kinds: log culvert (under 15 m), timber trestle (15 to 40 m), iron truss (40 to 90 m) and a long causeway with a truss in the middle (over 90 m). The longest is on Highway 535, 131 m. The Sturgeon River bridge at Sturgeon Falls and the one at Lavigne deserve a look of their own. Boats that pass below today must still pass. Overpasses over other roads and railways are left out.

The railway ran along the north shore from the 1880s, so a line beside Highway 17 would be right for the time. That is a project of its own, later.

## Steps

1. **Data.** Roads and bridges from the [National Road Network](https://open.canada.ca/data/en/dataset/3d282116-e556-400c-9306-ca1a3cada77f), which is under the Open Government Licence – Canada, like our terrain. OpenStreetMap served only to measure for this plan. Its share-alike terms do not suit data that we change and publish.
2. **Lay out.** `tools/roads.mjs` gets a second way of working: follow a given line, join the two lanes of a divided highway into one road, smooth it, set grades, place bridges. Output in the same format as now, so that carts, cars, ground, trees and the map work unchanged.
3. **Check against life on the lake.** A list of every stop, village, dealer and player's building that a new road would cross. The road bends round it. A saved lake from the server is the test.
4. **North first.** Highway 17 from Corvenne to Brinecourt with its bridges, tested and released by itself. Then the west with 64, the east with 11 and 654, and last 535.
5. **Signs and map.** Route numbers on mile posts, real distances, and the old roads drawn thinner on the chart.
6. **Riding.** Loads, regulars' pay and travel times are worked out again for the new lengths.

Steps 1 to 3 touch only tools and `shared/`, so they can go on beside the move to WebGPU. The new bridges are drawn once that is finished.

## The first leg

Highway 17 follows the north shore through Nipissing 10 on its surveyed line. The highway may pass through. No new place, sign, building or gathering site goes beside it on reserve land. Existing protections for building, digging and gathering still apply.

The old roads keep their numbers. On three stretches where the two lines were within 60 m, they share one 4.9 m bed. The rest of the old roads between Brinecourt, Rookhaven, Corvenne and Bellsound are 3.6 m wide. An optional pair of indices at the end of a row gives the start and end of its shared stretch. Rows 52 to 58 join the old roads on both ends. The town names there give the direction of travel. A junction can lie partway along another route. The gates, camp paths, villages, stops and dealers stay put. The mile readings in landPlaces record the original survey.

The National Road Network gives four water crossings on this leg. From west to east they are the Sturgeon (57 m), Little Sturgeon (72 m), Laronde (15 m) and La Vase (81 m, averaged between the carriageways). The last structure also crosses the railway. The survey gives no deck elevations. We leave at least 4.5 m above the game water to the road surface, including an allowance for the beams. The other 33 small crossings use the banks and levels of streams in the atlas. Their spans are estimates.

The shortest route between two doors, including the approaches, is `wagonDistance(a,b)` in `shared/roads.js`, in metres. It includes the five paths off the main roads. The fourteen towns already connected by wagon remain connected. The four ports without an intertown road still need water access. Journey clocks read the length of each road. New freight offers use the road distance for pay and estimated driving seconds. Disconnected doors keep the old estimate. Accepted loads retain the quoted price.

## The west arm

Highway 64 leaves 17 west of Brinecourt and runs to 535. Its two crossings of the old West Reach road are crossroads. That road serves Lamplighters’ Rest directly and Cairnmarket and Veilwater by way of West Reach. A straight spur to Cairnmarket would cross open water beyond the end of the local survey. The new road passes seven existing sites closely enough for a driveway, three with signs. The survey supplies the lengths of the six water crossings, including the short one north of Lavigne.

## Highway 535 and the roads south of Bellsound

Highway 535 meets 64 at its southern end. Its northern end leaves the survey. The longer crossing of the West Arm measures 128 m in the NRN. Highway 11 continues below Bellsound to the junctions with 654 and 534. The interchanges are ordinary crossroads in the game. The old road carries 654 past the farms and church, then 654 turns south to 534. The western leg of 534 ends at the survey boundary. There is still no road across the mouth of the French River.

The numbered routes are indexed in `shared/roads.js`. New links start at 52 for the north, 59 for the west and 64 for 535 and the east. For a new survey, check the centreline at four metre intervals against the finished beds and inspect all bridges. All eighteen surveyed water crossings retain their measured spans. At a brook shorter than 15 metres the atlas may show only two metres of open channel.

## The four water approaches

No surveyed road reaches any of the four remaining ports. The closest NRN segment to each landing, including local streets and tracks, is a local street. Distances are straight lines from the land side of the port to the nearest point on that segment. No causeway, bridge or connecting road was added.

| Port | Nearest road |
| --- | ---: |
| Oakmere | 2,043 m |
| Saint Orra | 1,714 m |
| White Stair | 7,096 m |
| Ashen Spit | 1,598 m |

## Crossings in the WebGPU game

The positions and lengths come from the survey. The structures, keeper and timetable belong to Kingswake. The old bridge on the way out of West Reach bears a five ton plate. The old road out of Bellsound runs through the red covered bridge. Longer spans carry riveted steel trusses. Shorter ones use masonry arches where there is room to spring an arch, king posts on low ground, and log crossings or vaulted culverts on the creeks.

On Highway 535 the keeper raises two leaves over the West Arm every three game hours. From the start of each 300 second cycle the entry arms start down at 100 seconds. The exit lanes stay open until 160 seconds for anyone already on the bridge. The leaves rise from 170 to 182 seconds. They start down at 232 seconds, are seated at 244 seconds and the gates are clear again at 250 seconds. The cycle uses the lake clock, so saving and loading a world does not reset the bridge.

The water-facing boards give metres under the closed deck at still water, rounded down. The figure for an arch is at its crown. Clearance decreases towards its sides. The hull test allows for the tallest mast, even under bare poles. The weight plate is a period detail. These are game dimensions only.

`shared/bridgePlan.js` supplies the stations, piers and timing to the stage and the simulation. `shared/roadVerge.js` supplies both the visible and solid posts. The stage uses the same paint and masonry batches as the towns, with separate moving parts for each gate and leaf. The two halves of the green channel in the nearby road texture distinguish numbered gravel roads from the old rutted beds.

## Rebuilding the roads

Use Node with the built-in SQLite module and an empty scratch directory. The importer expects the English [Ontario NRN 18.0](https://geo.statcan.gc.ca/nrn_rrn/on/nrn_rrn_on_GPKG.zip) GeoPackage. Extract just that member. A future release will need its segment identifiers checked again. The original surveyed roads are needed to preserve the approaches to existing properties.

```sh
mkdir -p output/survey
cd output/survey
curl --fail --location --max-time 600 -o on.zip https://geo.statcan.gc.ca/nrn_rrn/on/nrn_rrn_on_GPKG.zip
unzip -p on.zip NRN_RRN_ON_GPKG/NRN_ON_18_0_GPKG_en.gpkg > on.gpkg
cd ../..
git show c30aefcf:shared/roadLines.js > output/survey/original.js
node tools/realRoads.mjs output/survey/on.gpkg output/survey/lines.json
node tools/roads.mjs --north output/survey/lines.json output/survey/original.js
node --test tests/roads.test.js
```

The importer reads only numbered highway segments intersecting the map box, joins them by their endpoints and takes the midline of the two carriageways south of Corvenne. The road planner eases bends, fits grades, keeps the banks of each crossing and writes the same compressed road table used by the client and server. A local save copy may be supplied as the final argument to protect claims and buildings. Keep it private. No save is required to reproduce this survey.
