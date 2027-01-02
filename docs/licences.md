# Kingswake sources and licences

## Drawing and compression

The version of three.js in `package-lock.json` supplies the renderer, node materials and TSL, as well as the addons below. The utility code in `tools/lib`, the stage, the frame graph and the road and bridge designs are part of Kingswake. The survey gives the bridge positions and lengths. The historical forms and keeper’s timetable are fictional.

| Component | Use | Licence and notice |
| --- | --- | --- |
| [three.js](https://threejs.org/) 0.188 | Core, WebGPU, TSL, RoundedBoxGeometry, BufferGeometryUtils, GLTFLoader, KTX2Loader, WorkerPool and ColorSpaces | MIT, © 2010–2026 three.js authors. See `node_modules/three/LICENSE` |
| [meshoptimizer](https://meshoptimizer.org/) | Vehicle geometry decoder supplied with three.js | MIT. The author and copyright notice are at the head of `examples/jsm/libs/meshopt_decoder.module.js` in the three.js package |
| [ktx-parse](https://www.npmjs.com/package/ktx-parse) | KTX2 container reader in the texture loader | [MIT](https://opensource.org/license/mit) |
| [zstddec](https://www.npmjs.com/package/zstddec) | Zstandard decompression in KTX2Loader | MIT for the wrapper and BSD 3-Clause for the decoder. The decoder notice is in `examples/jsm/libs/zstddec.module.js` in the three.js package |
| Basis Universal | The JavaScript and WebAssembly transcoder in `public/basis` comes from the installed three.js package | [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). See `examples/jsm/libs/basis/README.md` |
| [Cinzel](https://fontsource.org/fonts/cinzel), [Lora](https://fontsource.org/fonts/lora), [Barlow Condensed](https://fontsource.org/fonts/barlow-condensed) | Interface fonts supplied by Fontsource | [SIL Open Font License 1.1](https://openfontlicense.org/). Each installed font has its own LICENSE file |

The server uses ws (MIT). Vite (MIT) builds the client. Playwright (Apache 2.0) drives browser checks and art tools. The dependency versions are locked in `package-lock.json`.

## Survey data

Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario) and the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Ontario Hydro Network waterbodies and Ontario bathymetry lines supply shores and contours. Natural Resources Canada’s CanElevation MRDEM supplies heights. The [geography notices](geography.md#credits) include the Copernicus WorldDEM credits and terms. The game lays [roads](roads.md) over the terrain. These data are adapted for a game and are unsuitable for navigation.

The banks and islands use the 2020 Lake Nipissing and West Nipissing, 2021 Espanola and 2019 Parry Sound ground and surface grids from Natural Resources Canada’s CanElevation High Resolution Digital Elevation Model (HRDEM). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Ledges, waterlines and the places of the trees come from the raw points of the 2020 Lake Nipissing survey in Natural Resources Canada’s CanElevation LiDAR point clouds. The kinds of trees come from Ontario’s Forest Resources Inventory for the Nipissing, Sudbury and French-Severn forests, Natural Resources Canada’s SCANFI maps, and Ontario’s spring and summer aerial imagery services, which also give the ground cover. Contains information licensed under the Open Government Licence – Canada and the Open Government Licence – Ontario.

### Roads

The [Ontario Road Network Composite](https://data.ontario.ca/dataset/ontario-road-network-orn-composite) supplies the primary lines and classes. Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario).

Additional road geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The combined road database is made available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). This applies to the road database. The terrain, artwork and game code remain separate. The [machine-readable road files](../public/lake/roads/) and [survey method](../tools/roadSurvey.py) are available with the game. Neither source certifies access rights or endorses the game.

### Building outlines

[Canadian Building Footprints](https://github.com/microsoft/CanadianBuildingFootprints) © Microsoft Corporation. The [adapted building database](../public/lake/lots/sheets.json) is available under the [Open Database License 1.0 (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/). The [survey](../tools/lots.py) takes position and approximate dimensions from the outlines. The [lot builder](../tools/lots.mjs) aligns plans with the roads credited above. Building designs, uses and inhabitants are fictional. See the [distribution notice](../public/lake/lots/notice.html).

## Models and pictures

The individual works, authors, changes and licences are listed for [people and clothes](../public/folk/CREDITS.md), [weapons](../public/guns/CREDITS.md) and [vehicles and horses](../public/rides/CREDITS.md). Many ground and wall textures use [Poly Haven](https://polyhaven.com/license) material under CC0. See the [game credits](../README.md#credits) for audio and other artwork.
