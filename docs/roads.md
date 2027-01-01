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

Tusk Water, Reed-Hold, Ash Isle, Ashen Spit, Drowned Reach and High-Anchor have no road to anywhere. People there go by boat. Every town still has a gate. Its steps lead to a footpath when no wagon road comes that way.

No road, post or stop stands on reserve land (`shared/reserves.js`).

## Bridges

`shared/bridgePlan.js` decides what carries a road over the water from the length of the crossing: a stone culvert, a plain timber deck, a timber bridge with king posts, or a row of stone arches. Where there is open water under the deck, deep and wide enough for a ship, `tools/roads.mjs` marks a place for two leaves that open, and a keeper raises them on a timetable and whenever a tall ship comes near.

## Laying the roads again

Lay out the roads before sounding the lanes. The road beds change the banks. Choose the pasture before placing pens so the herds have room to move.

```sh
node tools/marches.mjs                 # camp clearings
node tools/roads.mjs [save.json]       # roads, gates, camp paths, finger posts
node tools/lanes.mjs                   # sea lanes and the distances used for freight
node tools/galleyways.mjs              # galley turns and approaches
node tools/lane-ends.mjs               # where the small boats turn
node tools/echoes.mjs                  # stone and scene beside each historical site
node tools/wayside.mjs [save.json]     # livery yards
node tools/wild/pastures.mjs           # habitat around the towns
node tools/wild/yards.mjs              # stockyards clear of the roads and herds
node tools/settle.mjs
node --test tests/roads.test.js tests/everyRoad.test.js tests/wayfarers.test.js
node --test tests/groundCheck.test.js tests/echoes.test.js tests/wildlife.test.js
node --test tests/pierside.test.js tests/galleys.test.js tests/lakeTile.test.js
```

With a saved lake the road and livery planners keep clear of what players have built. The livery survey keeps existing sites that still fit. Use `FRESH=all node tools/wayside.mjs` to choose them all again after moving roads. Inspect the changes to the road beds and the galley timetable before keeping a new survey.

Check the hand-placed finds in `shared/dives.js`, caches in `shared/treasure.js` and deposits in `shared/resources.js` against the new shores. Run `node --test tests/dives.test.js tests/resources.test.js tests/start.test.js` for the finds and the opening. The echo survey keeps each event at its historical location and moves the viewing stone to nearby ground that will still be dry once the scene is seated.

The distance between two doors by road is `wagonDistance(a,b)` in `shared/roads.js`, in metres.
