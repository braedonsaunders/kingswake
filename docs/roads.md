# Real roads round Lake Nipissing

Plan, 30 December 2026. Nothing here is built yet.

The map already is the real lake at its real size, in UTM coordinates, with real heights and depths. The roads are not. They were laid out by `tools/roads.mjs`, which looks for easy ground between the towns.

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

## To decide

About 20 km of Highway 17 crosses reserve land of Nipissing First Nation. Our roads were kept off the three reserves on purpose. The proposal is to let the highway pass on its real line, as it does in life, with nothing invented, built or gathered beside it there. Otherwise the present road round the north stays the main one.
