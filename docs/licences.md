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

## Lake surface

The grid transition in `src/webgpu/waterLake.js` adapts the vertex morph from [Web Ocean](https://github.com/Noniv/web-ocean/tree/a07c7fd). The aspect filter in `src/webgpu/lakeWaves.js` adapts `oceanSlope` from [three-waterworks](https://github.com/voyager-so/three-waterworks/tree/30473b0). Both are used under the MIT licence.

> MIT License
>
> Copyright (c) 2026 Maksymilian Dendura
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

> The MIT License
>
> Copyright (c) 2026 three-waterworks contributors
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

## Survey data

Contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario) and the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Ontario Hydro Network waterbodies and Ontario bathymetry lines supply shores and contours. Natural Resources Canada’s CanElevation MRDEM supplies heights. The [geography notices](geography.md#credits) include the Copernicus WorldDEM credits and terms. Statistics Canada’s [National Road Network, Ontario 18.0](https://geo.statcan.gc.ca/nrn_rrn/on/nrn_rrn_on_GPKG.zip) supplies the highway lines and crossing spans. [Roads](roads.md) describes the edits to fit the playable landscape. These data are adapted for a game and are unsuitable for navigation.

## Models and pictures

The individual works, authors, changes and licences are listed for [people and clothes](../public/folk/CREDITS.md), [weapons](../public/guns/CREDITS.md) and [vehicles and horses](../public/rides/CREDITS.md). Many ground and wall textures use [Poly Haven](https://polyhaven.com/license) material under CC0. See the [game credits](../README.md#credits) for audio and other artwork.
