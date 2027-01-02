# Lake Nipissing in Kingswake

The province preserves the surveyed outline of Lake Nipissing, Ontario. The geography serves a fictional realm. Every settlement, character, political boundary, battle, ship and trade route belongs to Kingswake.

## Reading the chart

The water polygon covers 833.645 square kilometres, about 84.70 km east to west and 28.18 km north to south in the map projection. It contains 1,037 interior rings. The game keeps the mainland outline and every island ring. Metres are in UTM zone 17N (EPSG 32617), with the world origin at easting 584,000 and northing 5,122,000. X increases eastward and Z increases southward. Both client and server use the same coordinate conversion.

The [Ontario Hydro Network waterbody layer](https://services.arcgis.com/wjcPoefzjpzCgffS/ArcGIS/rest/services/Ontario_Waterbodies/FeatureServer/0) supplies the rings. Natural Resources Canada’s [CanElevation MRDEM](https://open.canada.ca/data/en/dataset/18752265-bda3-498c-a4ba-9dfe68cb98da) supplies land heights. The source is a 30 m terrain model. The game resamples to a 20 m grid, quantizes the values to 25 cm and sets the median lake surface to zero. A 36 m shoreline transition brings the grid into contact with the more detailed water polygon. Shore buildings, wharves, paths and excavations modify the surface.

[Ontario bathymetry lines](https://data.ontario.ca/dataset/bathymetry-lines) provide 2,688 historic contours intersecting the lake. Their clipped samples and the natural shoreline constrain a triangulated depth field. Between 900 and 1,750 metres from the nearest contour, that field fades into a depth estimate based on distance from land. Shallow channels include an allowance for game vessels. The pilot uses a separate island clearance model to plan turns. Treat all depths and bearings as game information only. Never use the game for real navigation.

## Shanty Bay and the cuts

The [Canadian Geographical Names Database](https://geonames.nrcan.gc.ca/search-place-names/search) places the Little Cut near (−36,680, 5,548) and the Big Cut near (−35,465, 4,899). The [West Arm route](https://www.memquisitlodge.net/Little-Cut-to-Shanty-Bay) leads from the Little Cut into Shanty Bay. The names mark the vicinity. The pilot follows the surveyed openings between the banks.

The laser survey records the rock walls and waterline. It gives no underwater soundings here. The historic contour data leave these narrow passages unsounded in the game, so the interpolated bed used to rise almost to the surface. Kingswake gives the middle of each passage and its shallow approaches 2.2 metres of water, tapering back into the existing bed toward the banks. Deeper water and the surveyed shoreline stay in place. This depth is fictional.

## West Arm narrows

The West Arm crossing uses the July 2020 West Nipissing bare-earth and surface grids from Natural Resources Canada’s CanElevation High Resolution Digital Elevation Model (HRDEM), project `ON-SPL_ON_West_Nipissing_UTM17_2020-1m`. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Run `python3 tools/lidar.py` with NumPy and rasterio to rebuild `public/lake/narrows.bin`. It reads just the 1,400 m square centred at game coordinates (−31,029, 2,604) in NAD83 / UTM 17N, with 195.32 m as the channel surface. The original lake polygon, soundings, road grades and settlement clearings remain in use. Heights have 5 cm increments and 1 m spacing on the banks and bare outcrops, 4 m under woodland. The difference between the two grids supplies tree heights and an estimate of exposed rock. No building models are taken from the surface grid.

## Shore survey

Around the lake and down the French River, the banks and islands use Natural Resources Canada’s CanElevation HRDEM bare ground and surface grids. The 2020 Lake Nipissing survey is the primary source. The 2020 West Nipissing, 2021 Espanola and 2019 Parry Sound surveys fill gaps. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

From the repository root, run `python3 tools/lidar_lake.py` with NumPy, rasterio and Shapely to cache the source windows under `output/lidar/shore`. Then run `python3 tools/lidar_lake.py pack` to write `public/lake/relief` and `shared/laserIndex.js`. Use an empty cache when the lake outline or the source surveys change.

Each sheet spans 2,304 m. The survey covers islands and a strip about 130 m inland. It keeps metre samples along the shore, two metre samples on the first ledge and exposed rock, and eight metre samples farther back under trees. Heights are in decimetres above the local water level. The river drops through several pools, so the packer measures water levels across sheet boundaries before bringing each reach to the game's common water plane. It keeps crown positions and sizes, with no surface imagery or building models. The finer West Arm survey takes precedence at the crossing.

## Inland survey

Behind the shore strip, all the land on the chart and down the Mattawa valley takes its height from the same laser surveys, read from the two metre overviews of the bare ground grids. Five projects of Natural Resources Canada’s CanElevation HRDEM cover it. Each was moved onto the vertical of the 2020 Lake Nipissing survey by the difference measured on land where two overlap.

| HRDEM project | Used for | Added to its heights |
|---|---:|---:|
| `NRCAN-Lake_Nipissing_2020_2-1m` | 3,312 km² | 0.00 m |
| `ON-SPL_ON_Parry_Sound_UTM17_2019-1m` | 235 km² | +0.08 m |
| `ON-SPL_ON_Espanola_UTM17_2021-1m` | 183 km² | +0.07 m |
| `ON-SPL_ON_West_Nipissing_UTM17_2020-1m` | 42 km² | +0.11 m |
| `ON-SPL_ON_Greater_Sudbury_UTM17_2022-1m` | 25 km² | −0.08 m |

The valley east of the chart, about 169 km², is also surveyed throughout. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada) and the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario).

A sheet in `public/lake/inland` spans 2,304 m, with a height every 8 m and every 2 m where the ground is steep or broken. It is kept within 0.3 m of the two metre survey inside the walking bounds and 0.7 m outside them. A page fetches the sheets near the player, and the server lets the least used go. Lake, river and pond levels and beds are unchanged.

Brooks, city streets, farms and hand-placed things were settled on the older radar ground. Brook levels are re-fitted to the laser, the [roads](roads.md) follow the surveyed ground, and places keep their spots and go up or down with it. Town terraces keep their old heights. A saved game from before is carried over when it first loads.

To rebuild, use the same Python environment as for the shore survey, with an empty folder to cache the source windows:

```sh
python3 tools/lidar_inland.py <cache>
python3 tools/lidar_inland.py <cache> pack
node tools/rebrook.mjs
node tools/roads.mjs "$cache/graph.json" "$lake1" "$lake2"
```

Prepare the graph and save copies as described in [Roads](roads.md). `python3 tools/survey_points.py <cache>` rebuilds `tests/surveyHeights.json`, a few hundred survey heights spread over the map, which `tests/surveyHeights.test.js` holds the ground to.

## Sharp edges and real trees

The grids above are already smoothed. The brows, ledges and split rock that make the shore of this lake come from the raw laser returns behind them, about 900 GB of points in Natural Resources Canada’s [CanElevation LiDAR point clouds](https://open.canada.ca/data/en/dataset/7069387e-9986-4297-9f55-0288e9676947), project `NRCAN/Lake_Nipissing_2020_2`. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

`public/lake/crags` holds what the smoother ground misses, every half metre, only where there is rock or a wall to miss. Each 8 m square is kept the way a photograph keeps its squares, as a few waves. The usual error is 4 cm. Beside the water a sheet also holds the distance to the true waterline every four metres. All 888 squares of the inland survey have one. In the far south-west, along the west edge and in the north-east corner no raw points are open, and the one metre grids stand in for them there, so edges are a little softer. The French River falls in steps below the lake while the game has one water, so its banks are measured from the pool beside them.

`public/lake/woods` holds every tree the laser saw that stands three metres or taller, with its place, height and spread. Its species comes from two sources. Ontario’s [Forest Resources Inventory](https://geohub.lio.gov.on.ca/maps/lio::forest-resources-inventory-packaged-products-version-2/about) says which species stand in each stand and how much of each. The open aerial pictures of a leafless spring and a summer then show which trees keep their needles, and the laser which are tall, slim or in the wet. So the place, the height and the mix of a stand are real, needles or leaves are nearly always right for the single tree, and the exact species of one tree is the likeliest of its stand. On islets, bogs and farms outside the inventory the shares come from Canada’s [SCANFI](https://open.canada.ca/data/en/dataset/07653869-f303-46c2-a04e-9ab479b73cbf) maps, 30 m a square. What covers the ground on each two metre square is read from the same pictures. The pictures themselves are not in the game. No buildings are taken from any source. Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario) and the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Where neither source reaches, the older survey and the planted forest carry on.

### Where the modern clearings were

There are 39,571,111 measured stems and 2,836,229 grown for the game. The new trees show what the woodland might have looked like. The inventory marks built-up land, fields and grass at eight metres. A second pass looks for long gaps in the crowns with trees on both sides, testing 24 directions across sheet boundaries. This catches narrow rights of way inside stands that the inventory calls forest. It cannot always distinguish a small natural opening from an abandoned track. Pavement and exposed stone can look alike in the photographs, so the pass uses the inventory and relief as well.

`tools/sharp/oldgrowth.py` borrows 64 m stands from nearby woods of similar elevation, slope and relief. It rotates each stand in quarter turns, keeping clusters, sizes and gaps together. It favours cedar, spruce and tamarack in hollows, thin pine and oak on knolls and maple, birch and the fir form shared with hemlock on slopes. Some of the older trees around elven towns reach 34 m. Existing stems keep their cells and felling keys.

The game's cultivated fields stay in use. Around towns, villages and hamlets, other fields and grass within roughly 1.2 km stay open with hedges and occasional oaks. Farther out, about two thirds of eligible field and grass ground returns to wood, with winding meadow edges. The pass leaves reserve land, water, wetlands, mapped rock, roads, yards, mines and place clearings alone. It asks the game's own atlas about each proposed stem.

The two-metre floor in each woods sheet supplies the undergrowth. The same added stems update the twenty-metre cover and eighty-metre canopy in `land.bin` for the distant hills. Both files keep their existing formats. To tell which trees were grown, compare positions with the untouched `out/woods` sheets made by `woods.py`. Any additional metre cell is grown. The original land and woods files for this comparison are in revision `4314f9e7`.

To rebuild, work in an empty folder with NumPy, SciPy, rasterio, pyogrio, Shapely, laspy with lazrs, and Node. The downloads come to several hundred gigabytes, read a tile at a time and thrown away:

```sh
python3 <game>/tools/sharp/points.py list
python3 <game>/tools/sharp/points.py run 6
python3 <game>/tools/sharp/pictures.py
python3 <game>/tools/sharp/foresters.py
python3 <game>/tools/sharp/holes.py
KW_BARE=1 node <game>/tools/sharp/low.mjs <game> 0 1
python3 <game>/tools/sharp/shift.py
python3 <game>/tools/sharp/bake.py 7
python3 <game>/tools/sharp/sync.py
node <game>/tools/lane-ends.mjs
```

For the woodland pass keep the original `out/woods`, `fri/land.npy`, `img/*.tall.npy` and the unmodified land survey. Use Shapely 2 or later. The atlas loaded by Node must also be the original survey during the bake. From the game directory, with the survey in `$survey` and the results in a separate folder, run

```sh
nice python3 tools/sharp/oldgrowth.py "$survey" "$survey/land.bin" "$result" --keep "$circles"
cp "$result"/woods/*.bin public/lake/woods/
cp "$result/land.bin" public/lake/
```

`--keep` takes a JSON array of circles with `x`, `z` and `r` in metres. Omit it for a run without extra exclusions. Always start with the unmodified inputs, including when updating the game after a new survey.

The far trees are pictures of the near ones. After a change to `src/woodlandTrees.js`, run `tools/forest/bake.mjs` and `tools/forest/crowns.mjs`, then `tools/forest/build.py`.

## Rebuilding the atlas

The included binary runs offline. No external service is needed during play. To refresh it, use a Python environment with NumPy, SciPy, pyproj, rasterio and Shapely 2.1 or newer, and an empty cache folder.

```sh
python3 tools/bake-lake.py /tmp/kingswake-atlas
node --test tests/province.test.js tests/navy.test.js
```

The authoring script checks the polygon area and topology. It writes only the terrain. Town sites are authored separately in `shared/harbors.js`. Rebuilding requires access to the public geodata endpoints. The output includes the complete polygon rings, elevation and channel clearance, and interpolated depths.

## Credits

Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

The MRDEM uses Copernicus WorldDEM-30, © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, supplied by the European Union and ESA under Copernicus. All rights reserved. Copernicus programme organisations accept no liability for use of the source elevation model. See the [source product description and notices](https://open.canada.ca/data/en/dataset/18752265-bda3-498c-a4ba-9dfe68cb98da).

### East from Trout Lake

The flying camera and walkers can follow the [Mattawa River](https://www.ontarioparks.ca/park/mattawariver) from Trout Lake through the narrows to the west end of Turtle Lake. The banks and islands use the Ontario Hydro Network polygons. Both narrows stay open across the boundaries between waterbodies. These linked waters share the measured Trout Lake surface in the game.

Run `python3 tools/mattawa.py <cache-folder>` with the same Python environment to regenerate `shared/mattawaData.js`. An 80 m MRDEM grid continues the 20 m survey into the hills beyond the eastern edge. Heights blend across the overlap outside the buildable area. Beyond the canopy survey, the forest uses nearby stands sampled from the same valley. The construction boundary is unchanged.

The [road survey](roads.md) describes the modern centrelines, their surfaces and the crossings used by travellers.
