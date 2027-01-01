# From the road to the hearth

[The original inventory](roadside.md) covers the settlements, restored island puzzles and omissions. [The first survey](roadside-proof.md) includes the twenty earlier comparisons, save checks and server measurements. [The listening script](roadside-voices.md) and [review of inherited recordings](roadside-audio-review.md) cover the dialogue.

## Journeys

In the [eight mounted views](pictures/rides/mounted.jpg) the order runs left to right, then down. Each linked sheet puts `3defa22c` on the left and the current lake on the right. The rows show the approach, the yard and the interior. Each panel comes from a 3840 × 2160 High capture in the game. The review sheets are reduced to 1024 × 576 per panel. The full captures remain in this checkout under `output/roadside-rides/`.

| Stop | Day | Dusk | What changed |
|---|---|---|---|
| Three Carts Cheese Market | [Day](pictures/rides/verner-siding-day.jpg) | [Dusk](pictures/rides/verner-siding-dusk.jpg) | The vats, cheese hoops and tally board survive. Added dairy pails and tools. A watchman no longer takes lunch below the floor on a prop incorrectly marked as a table. |
| Granite Bench | [Day](pictures/rides/granite-bench-day.jpg) | [Dusk](pictures/rides/granite-bench-dusk.jpg) | The Split Wedge has a stone plinth, coloured boards, a carved counter and lamps. The dwarf interior has a different ceiling and hearth from the old inn. |
| Bouchard’s Three-Roof Farm | [Day](pictures/rides/bouchard-homestead-day.jpg) | [Dusk](pictures/rides/bouchard-homestead-dusk.jpg) | Red farm boards and a furnished family room. At supper the household moves to the smaller cabin. |
| Wasi Shingle Mill | [Day](pictures/rides/wasi-shingle-mill-day.jpg) | [Dusk](pictures/rides/wasi-shingle-mill-dusk.jpg) | The elf workshop keeps the press and sacks. The crew now has an open bunkhouse when the shift ends. |
| Long Tooth Saw Camp | [Day](pictures/rides/casimir-saw-camp-day.jpg) | [Dusk](pictures/rides/casimir-saw-camp-dusk.jpg) | The original log kitchen was almost black. Added a hanging light, supported benches, a table set for six and seats that match those benches. |
| The Tuned Hives | [Day](pictures/rides/the-tuned-hives-day.jpg) | [Dusk](pictures/rides/the-tuned-hives-dusk.jpg) | Flowering borders beside the hive clearing, a leaf-framed elf room and a busy household. This is the tightest room in the sample. |
| Red Nail Toll Smithy, west arm | [Day](pictures/rides/scollard-toll-smithy-day.jpg) | [Dusk](pictures/rides/scollard-toll-smithy-dusk.jpg) | The 5.6 m open bay faces the yard. The smith works at the anvil instead of inside the bellows. The new interior camera steps sideways to see past the hot iron. |
| The Carrying Divide, far east | [Day](pictures/rides/la-vase-divide-day.jpg) | [Dusk](pictures/rides/la-vase-divide-dusk.jpg) | The shop keeps its shelves and painted frontage. Its keeper can be hard to pick out against the stock. The inn fills at dusk. |
| Gander Island Fishery, additional visit on foot | [Day](pictures/rides/gander-station-day.jpg) | [Dusk](pictures/rides/gander-station-dusk.jpg) | The old net shed now has a hanging net, floats, salt gear and a shuttle. |

[Evening interiors](pictures/rides/evenings.jpg) follow the residents to the inn, cabin or bunkhouse where the workplace empties. These are separate visits to each viewpoint with the clock set for the visit. Weather, season, moving people and the views beyond the sites vary between versions. No resident was spawned for a photograph. The clock usually reads about 13:42 by day and 20:47 at dusk. The early shifts at the saw camp and smithy were photographed in the morning. The older farm and hive comparison uses a slightly earlier daytime visit.

## Controller

[Cookhouse run](pictures/rides/pad.jpg) · [repeatable test](../tests/roadsidePad.mjs)

The browser supplied a virtual standard gamepad. The fixture starts outside Boomhead with four game meat, four grain and no gold. The left stick took the player through the door. Interact and confirm selected Aino Salonen, accepted Before the Drivers Riot, and handed over each bundle. The test saw the job go from absent to open to done, both stacks go to zero and the purse rise to the advertised 29 crowns. It also checked for browser errors. The test covers controller input and delivery, leaving out the hunt for supplies.

## Frame times on the eight approaches

Both timing passes used the exclusive queue, High, a 1920 × 1080 viewport and the browser’s own frame clock. The rider holds forward and gallop on a straight heading. Curves, changes in speed and the simulation step mean the rider does not follow a prerecorded path. Distance is straight-line displacement. The nearest approach is to the centre of the site. For each distance the first number is before and the second is after, in metres. Each frame column gives sample count, median, p95, p99, maximum in milliseconds and count above 100 ms.

### Development check

The earlier road release at `cfaece9ef` and the restored sites at `03497ae41` used the same eight surveyed starting positions and 19.9 seconds per ride. These were separate queue entries. The older archive used a shared dependencies folder and Vite warned about font URLs outside the archive. The restored run reported a missing temporary save path at shutdown after writing the eight timing records. These were disposable test worlds.

| Location ID | Metres | Nearest | Earlier road release | Restored |
|---|---|---|---|---|
| verner-siding | 235 / 206 | 73 / 73 | 227 / 100.0 / 100.1 / 116.7 / 133.4 / 37 | 420 / 16.7 / 116.7 / 133.4 / 1116.6 / 61 |
| granite-bench | 207 / 169 | 59 / 59 | 319 / 83.3 / 100.0 / 133.3 / 133.4 / 13 | 200 / 116.7 / 150.1 / 150.1 / 733.4 / 113 |
| bouchard-homestead | 211 / 186 | 36 / 36 | 297 / 83.2 / 83.4 / 116.6 / 133.3 / 5 | 188 / 116.6 / 133.4 / 133.4 / 133.4 / 113 |
| wasi-shingle-mill | 226 / 195 | 40 / 40 | 330 / 66.6 / 116.7 / 133.3 / 133.4 / 30 | 183 / 116.7 / 133.4 / 133.4 / 133.4 / 119 |
| casimir-saw-camp | 232 / 215 | 50 / 50 | 373 / 50.1 / 83.3 / 116.7 / 133.3 / 9 | 208 / 100.0 / 116.7 / 116.7 / 116.8 / 103 |
| the-tuned-hives | 222 / 219 | 47 / 47 | 333 / 50.0 / 133.3 / 133.4 / 150.0 / 39 | 195 / 100.0 / 116.7 / 116.7 / 116.8 / 84 |
| scollard-toll-smithy | 228 / 233 | 52 / 52 | 417 / 49.9 / 116.6 / 133.3 / 133.4 / 25 | 279 / 83.3 / 100.1 / 133.4 / 150.0 / 30 |
| la-vase-divide | 229 / 208 | 89 / 89 | 419 / 33.4 / 116.6 / 116.8 / 133.3 / 29 | 222 / 99.9 / 100.1 / 116.7 / 2116.5 / 32 |
| Combined | | | 2715 / 50.0 / 116.6 / 133.3 / 150.0 / 187 | 1895 / 100.0 / 133.4 / 150.0 / 2116.5 / 655 |

The three largest pauses came at about 99, 83 and 110 metres. The respective site radii are 68, 52 and 80 m. These are the distances where [siteDrawn](../shared/sites.js) first asks for collision at the edge of the 30 m margin. In development [the collision baker](../tools/solidBake.mjs) draws the geometry on demand. The distribution also shifted outside that margin. These results alone cannot attribute the entire difference to baking. The source build still has this first-visit risk.

### Production comparison

For the second comparison both builds use the merged game at `0afa5d346` with the same art files, terrain, roads, weather, test harness and earlier preparation of village detail. The control build excludes the twelve returning regions from `shared/settle/index.js`. Both retain the island puzzles. Each build ran Vite with diagnostics enabled and the standard collision plugin. The control baked 43 places and 93,548 shapes. The restored world baked 501 places and 352,850 shapes. The corresponding collision files are 1.50 MB and 5.66 MB before compression. The restored roadside art chunk is 658.71 kB, 240.31 kB gzipped.

In a single exclusive slot the control ran first, then the restored world. Each pass approached from 107 m along the road and ran for 11.4 seconds per stop. Each used the same start, heading and movement input. All 16 rides kept their horses.

| Location ID | Metres | Nearest | Control | Restored |
|---|---|---|---|---|
| verner-siding | 112 / 124 | 73 / 73 | 223 / 16.8 / 116.8 / 133.3 / 133.4 / 48 | 123 / 100.0 / 100.1 / 100.1 / 100.1 / 14 |
| granite-bench | 107 / 120 | 59 / 59 | 219 / 16.7 / 133.3 / 150.0 / 150.1 / 41 | 128 / 100.0 / 100.1 / 133.3 / 133.3 / 20 |
| bouchard-homestead | 89 / 120 | 45 / 36 | 94 / 133.3 / 150.0 / 150.1 / 150.1 / 70 | 171 / 83.3 / 100.0 / 116.7 / 133.3 / 7 |
| wasi-shingle-mill | 104 / 122 | 40 / 40 | 108 / 100.1 / 133.4 / 133.4 / 133.4 / 57 | 178 / 83.3 / 100.1 / 116.7 / 133.3 / 11 |
| casimir-saw-camp | 103 / 124 | 51 / 50 | 104 / 116.6 / 133.4 / 133.4 / 133.4 / 61 | 175 / 66.7 / 83.4 / 99.9 / 133.2 / 1 |
| the-tuned-hives | 105 / 122 | 47 / 47 | 103 / 116.6 / 133.4 / 133.4 / 133.4 / 58 | 190 / 66.6 / 116.5 / 133.3 / 133.4 / 12 |
| scollard-toll-smithy | 110 / 122 | 52 / 52 | 117 / 100.0 / 133.4 / 133.4 / 150.0 / 58 | 208 / 66.6 / 116.6 / 116.7 / 133.4 / 15 |
| la-vase-divide | 114 / 125 | 89 / 89 | 115 / 100.1 / 116.7 / 116.7 / 116.8 / 58 | 206 / 66.6 / 66.8 / 83.2 / 116.7 / 1 |
| Combined | | | 1083 / 100.0 / 133.4 / 150.0 / 150.1 / 451 | 1379 / 66.7 / 100.1 / 116.8 / 133.4 / 81 |

**What the timing supports.** None of the production rides reproduced the second-long development pauses. Across eight rides the restored build’s p95 was 100.1 ms, versus 133.4 ms in the control. The first two village medians were worse, increasing from about 17 to 100 ms. The remaining six improved. In particular, the control had runs of short frames interspersed with much longer ones. These are single passes, always control first, on a shared host. They do not establish a speedup or consistently smooth play. There was no test on an RTX 2050.

[Frame samples](roadside-frames.json) retain the requestAnimationFrame intervals in milliseconds, grouped by run and place, rounded to one decimal place. Percentiles in the tables use the unrounded samples and order statistic `floor((n − 1) × p)`. The last count compares the original intervals with 100 ms before rounding.

## Repeating the runs

[Road survey, riding and capture](../tests/roadsideRide.mjs) · [disposable save setup](../tests/roadsideRideFixture.mjs)

Use the script from this branch with the working directory set to the game under test. The server preload belongs only in the fixture harness. The `SET` indices follow the table, starting at zero. The release builds require `VITE_DIAG=1`. Set `BUILT` to the directory containing that build’s server and dist, and `OUT` to a fresh directory per run. Use the crew browser queue for stills, the exclusive queue for timings.

* For pictures, use `SET=0,1,2,3,4,5,6,7,8` and `TAG=new` or `TAG=old`. The ninth stop skips riding.
* For timing, use `SET=0,1,2,3,4,5,6,7`, `PERF=1` and the same absolute `SURVEY_FILE` on both versions. Set `APPROACH=107` and `RIDE_MS=11400` for the production run. First use `SURVEY=1 TAG=new` on the restored version to save the starts. Unset `SURVEY`, then run `TAG=base` on the control and `TAG=new` on the restored world.

## Regression checks

The release corrections in `d2b7864e25` followed the local merge of `03d775e29`. All 3,102 tests passed in eight parts. The five Krell watch roosts are selected by their work. House Barge and Chain Strider carry riders and residents on their moving decks. Mary Bright’s sign clears its wall. The Chalk Hive store has its lockable door. Chanter Reach’s dog has dry ground, and the roadside deserter moved away from Islepine. The day planner accounts for stride and avoidance on the affected walks. The old highway and mileage references survive in save keys only.

The settlement validator (`node tools/settle.mjs`) also passed after merging `b45df993b`. To repeat the full suite, take `tests/*.test.js` in filename order, 48 files at a time, and run each group with `node --test --test-concurrency=4`.

After merging the local release at `6e53c5af3` and its follow-up `cbc661c44`, the related run covered 202 tests in 24 files at concurrency four. It passed 200 on the first run of that comparison. The names check and the prop catalogue failed. A rerun of all 76 tests in the ten affected settlement, voice and lint files passed after the elf dialogue clarified the cloak and woodworking references and the catalogue explicitly counted the vats. The settlement validator passed. The production build completed with the runtime asset URL and large chunk warnings. The release owner is running the full suite for this merge.

The last changes since the photographs support the full 1.85 m stone apron at Red Nail and prevent a sheaf appearing across the bay. Cleared farm props leave their positions in the harvest list so subsequent bundles keep their save keys. The new walk checks the surface and the clearance at three offsets. The photographs and timing samples predate these corrections and the later voice merges.

## Repeat on the release reference

One exclusive run compared 76e5182be (A) and 896cf3f9b (B). Both already had the villages. Each pair started a new browser at High, 1920 × 1080, using the same survey and native frame callbacks. The first two pairs started at Granite Bench. The last two started at Three Carts Cheese Market. Each approach was 107 m, with 11.4 seconds of input. The callback column measures elapsed time in the game callback. The gap runs from the end of that callback to the start of the next one. All times are milliseconds.

|Pass|Village|Frame median|Frame p95|Callback median|GPU median|Gap median|
|---|---|---:|---:|---:|---:|---:|
|A1|Granite Bench|33.4|50.1|16.3|8.8|18.5|
|B1|Granite Bench|33.4|83.2|15.4|9.2|21.1|
|B2|Granite Bench|116.7|133.4|18.1|11.9|98.4|
|A2|Granite Bench|116.7|133.4|18.1|11.9|96.7|
|A1|Three Carts Cheese Market|50.0|133.2|14.6|9.8|24.3|
|B1|Three Carts Cheese Market|50.0|133.3|14.9|9.8|34.5|
|B2|Three Carts Cheese Market|100.0|133.4|19.3|10.9|79.0|
|A2|Three Carts Cheese Market|116.7|133.4|18.9|11.6|94.6|

The median rose on both builds in the second half. Most of that delay came between callbacks. The cause of the change in browser pacing remains open. One frame at Three Carts on B took 203 ms with a 201 ms GPU sample. The early p95 at Granite Bench also needs watching. These runs cannot isolate the cost of the reintroduced villages because the reference already has them.

## Water and survey

The long outlet at Duchesnay enlarged the landmark’s search radius. Using that whole radius to clear country for settlement removed a creek under bridge1563.11. Wasi lost a pond in the same way. The landmark list in 180e14603 opts out of both broad settlement clearing and bank suppression. Each explicit pad, ledge and pool remains.

Compared with 76e5182be, all 965 bridges were checked every 25 cm. Of 27,840 samples two were slightly lower and none higher. All 1,026,778 bed samples along 7,383 streams matched, as did 15,280 nearby bank samples and 1,927 pond samples. The coast check covered 543,790 samples. Disabling just the explicit landmark shapes in a separate comparison eliminated all 858 rises. Creek and shore spacing was at most 5 m, tightened to 50 cm near the changes.
