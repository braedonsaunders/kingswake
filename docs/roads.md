# The roads round the lake

Most travel is by water. What roads there are, about 90 km of them, are cart tracks: one wagon wide, gravel and ruts, with a ditch on either side and white-topped posts where there is a drop or a bend. The map is the real lake at its real size with its real heights, so a road goes where the ground lets it.

| Road | Why it is there |
| --- | --- |
| Lothalen to Hammer Point | The elves and the dwarves share an island |
| Still Water to Narrow Port | The long human road along the south shore |
| Sylhaven to Lungehold, with a branch to Stone Keel | The forest road to the big market |
| Sturgeon's Gate to Crown Shore | Two towns either side of the river mouths |
| Valnairia to Silt-Fang to Pine-Reach | The south-east shore |
| The Long Shoot | The path to the archery |

Tusk Water, Reed-Hold, Ash Isle, Ashen Spit, Drowned Reach and High-Anchor have no road to anywhere. People there go by boat.

No road, post or stop stands on reserve land (`shared/reserves.js`).

## Bridges

`shared/bridgePlan.js` decides what carries a road over the water from the length of the crossing: a stone culvert, a plain timber deck, a timber bridge with king posts, or a row of stone arches. Where there is open water under the deck, deep and wide enough for a ship, `tools/roads.mjs` marks a place for two leaves that open, and a keeper raises them on a timetable and whenever a tall ship comes near.

## Laying the roads again

The order matters, because the roads shape the ground and the sea lanes keep clear of it:

```sh
node tools/marches.mjs                 # camps that still fit
node tools/roads.mjs [save.json]       # roads, gates, camp paths, finger posts
node tools/lanes.mjs                   # the sea lanes between the towns
node tools/galleyways.mjs               # the packets' way in and out of each harbour
node tools/lane-ends.mjs               # where small boats turn round
node tools/wayside.mjs                 # the yards beside the road
node --test tests/roads.test.js tests/everyRoad.test.js
```

With a saved lake as its argument the road planner keeps clear of what players have built.

The distance between two doors by road is `wagonDistance(a,b)` in `shared/roads.js`, in metres.
