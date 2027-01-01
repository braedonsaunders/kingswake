# Graphics

The game draws with three.js 0.188 on core WebGPU, in `src/webgpu/`. There is no other renderer. A browser without it gets a page that says what to do, before anything else is fetched (`tools/graphicsPlugin.mjs`).

For players: use a current desktop browser with graphics acceleration on, over HTTPS or on localhost. Quality is Performance, Balanced or High, and the game picks one by measuring on the first visit. The first visit after an update prepares the graphics programs again, and later visits get most of them from the browser.

New code imports from `three/webgpu` and `three/tsl`. Files that only build shapes may import `three`. Nothing may need more than the limits every WebGPU browser guarantees. Everything in `extras` in `src/webgpu/boot.js` is optional, and each use has a way round it.

## Passes: `boot.js`, `graph.js`

```js
const {renderer,device,faults,has,chip}=await boot({canvas,width,height,ratio,timed})

const graph=frameGraph(gpu)
graph.target('colour',{scale:1,format:'rgba16float',history:false})   // or {width,height}, or {depth:true}
graph.pass('contact',{reads:['depth'],writes:['shade'],budget:.6,when:()=>true,draw({renderer,read,write,frame}){}})
graph.compute('cull',{reads:[],writes:['draws'],budget:.3,run({renderer,frame}){}})
graph.run(frame)          // passes nobody reads from are left out
graph.times()             // {contact:{gpu:.41,cpu:.02,budget:.6}}, a few frames late
graph.resize(w,h)
graph.describe()          // plain text: order, targets, memory
```

`read(name)` gives a texture node, `read(name,{before:true})` last frame's when the target has `history`. Targets that are never alive together share memory.

## Light: `light.js`

```js
const light=sharedLight(renderer)       // the numbers of `data` in src/light.js, in one uniform array
light.daylight(u,dt,time,options)     
light.shadows.follow(focus,sun,half)    // two cascades, near and far
```

TSL functions that any material or pass may use: `dome(direction,roughness)`, `lampAt(xz)`, `deckAt(position)`, `shelter(position)` (gives open sky and pane), `dither(pixel)`, `sunlight(position,normal)`, `haze(colour,position)`, `cloudShade(xz)`. Positions are in the world, in metres.

**Plain materials need no change where they are made.** `dressMaterials(renderer)` registers our own node materials for Standard, Physical, Lambert, Phong and Basic with three's material library. They read these flags from `material.defines`: `KW_PACKED`, `KW_LEAF`, `SPRAYS`, `KW_CLOTH`, `KW_COAT`, `KW_FIGURE`, `KW_DRAINED`, `KW_BANK`, `KW_NO_VIEW`.

**A look of its own goes in `material.kw`**, an object of functions that take and return nodes. Every one is optional:

```js
material.kw={
 key:'moss',                       // materials with the same key and flags share a pipeline
 place:({position,normal})=>…,     // in the object's space, before the instance's own transform
 colour:({colour,at,normal,uv})=>…,
 rough:({rough,at,normal})=>…,
 metal:({metal,at,normal,uv})=>…,  // float before wetness
 bump:({normal,at,uv})=>…,
 cut:({alpha,uv})=>…,
 glow:({at,uv})=>…,
 finish:({reflectedLight,at,normal,room})=>{…}, // assign to the light terms after indirect light
 output:({colour,alpha,at,normal,uv})=>…,       // return RGB before fog, alpha is preserved
}
```

Numbers that change go in `uniform()` nodes held by whoever owns the material, never in the key.

## Scene: `stage.js`

```js
const stage=gpuStage(gpu,light)
const h=stage.add(object,{kind:'still'|'moves'|'skinned'|'blend',levels:[{object,until:40},…],shadow:true})
h.move(matrix)      // only for 'moves'
h.show(true)
h.remove()          // gives the room back
stage.crowd(geometry,material,matrices,{levels})   // many of one thing; gives the same kind of handle
stage.cull({camera,depth})    // compute: view, last frame's depth, level of detail, indirect draws
stage.draw({camera,pass:'colour'|'depth'|'shadow'})
stage.counts()      // {instances,seen,draws,triangles,bytes}, a few frames late
```

JavaScript writes only what changed. Nothing is walked per object per frame.

### Live opaque batches

Use the scene and the renderer that own the world. Register a group once.
Do not also add its meshes to three. All offsets and counts below are in
instances. Matrices are column-major world transforms, 16 floats each.

```js
import {sceneStage} from './webgpu/stage.js'
const stage=sceneStage(scene,renderer)
const h=stage.crowd(geometry,material,matrices,{
 kind:'moves',shadow:true,colours,leaves,branchRoom,stem,spray,
 levels:[
  {object:[{geometry,material},{geometry:crown,material:leaf,leaves:true}],until:40,shadowUntil:20},
  {object:far}
 ]
})
h.move(matrices,offset)
h.colour(colours,offset)
h.colour(leaves,offset,true)
h.trim(branchRoom,offset)
h.field('stem',stem,offset)
h.field('spray',spray,offset)
h.count(n)                 // show the first n
h.show(false,offset,count) // or hide a span
h.remove()
```

All options are optional. Without levels the first two arguments supply
one part. A level object can be a mesh or an array of parts. Use increasing
distances in metres at unit scale, vertical field of view 65 degrees and
900 pixels high. Omit the last distance to keep it to the horizon. Shadow
distances default to colour distances. Both use the same transforms.

Colours and leaves are flat RGB float arrays. A part marked leaves gets
the second colour. The other fields are flat arrays of four floats per
instance. The stage passes `matrix`, `branchRoom`, `stem`, `spray` and
`instanceColour` to `material.kw.place` beside position and normal.
Use that matrix in place of the instanceMatrix attribute. Bend position
and assign positionPrevious in local space. The stage transforms both
and multiplies the material colour by instanceColour. Keep cut-outs in
`kw.cut`, with alphaTest set on the material, for both sun and eye.
Season uniforms and texture updates stay on the original material.

The live stage retains a mesh and material per vertex layout and source
material. Reuse the same source material when a ward or patch comes back.
Changing the number of vertices or indices does not change the program.
New parts have zero indices until their upload completes. Check
`stage.pending` for pending transfers and first draws when taking pictures.
Use `rigid:true` for a static `kw.place` and call `h.invalidateShadow()`
when its displacement changes. Entering and leaving a deep cave calls
`hideStage(scene,hidden)` to invalidate both cached views of the sun.

Call `stage.warm(geometry,material,{kind,levels})` while setting up the
scene to prepare a material that might first appear outside the starting
area. Use the same kind and levels as for `crowd`. The loading screen
draws zero instances with the real material for each distinct layout.
Repeated calls with the same layout and material are free of new draws.

## Programs at start-up

Most of a start is the browser turning shaders into programs for the card. So there should be few, they should be short, and the same surface should give the same text.

- Shared surfaces go through `lightPlain.js`, `lightWorked.js` and `portStone.js`. Add a value to one of those before making another material.
- `tidyProgram.js` removes unused code and gives names and bindings a fixed order, so that equal programs have equal text and are built once. `tests/webgpu-shared.test.js` guards this.
- `src/late.js` hands programs to the browser behind the loading screen, the longest first. The browser's store is small and forgets the rest.
- A material that can first turn up away from the start needs `stage.warm(…)`, or the picture stops when it does.

## Limits

The right column gives the [W3C core defaults](https://www.w3.org/TR/webgpu/#limits).
Sizes are binary units. A buffer binding is a range of one buffer. Total
memory for a frame can be much larger than either limit.

| Resource | Game | Default |
| --- | --- | --- |
| Storage buffers per stage | 8 in culling, 7 in skinning | 8 |
| Storage textures per stage | 1 writable 2D or array texture per compute pass | 4 |
| Bind groups | 3 | 4 |
| Bindings in a group | 54 in draws, 11 in culling | 1,000 |
| Sampled textures and samplers per stage | 16 textures, 15 samplers | 16 each |
| Uniform buffers per stage | 8 | 12 |
| Single uniform binding | 1,200 bytes | 64 KiB |
| Compute workgroup | FFT 128 × 1 × 1, other kernels 64 × 1, 8 × 8 or 8 × 4 | 256 × 256 × 64, at most 256 invocations |
| Workgroup memory | 5 KiB for 256 four-float rows and 128 two-float twiddles | 16 KiB |
| Workgroups per dimension | Skin runs up to 18,432, culling up to 4,096 | 65,535 |
| Storage binding | Posed vertices up to 44 MiB, land tile rows about 26.3 MiB | 128 MiB |
| Single buffer | Combined stage streams grow up to the device cap | 256 MiB |
| 2D texture side | 7,689 measured, canvas clamped to device cap | 8,192 |
| Array layers | 30 | 256 |
| Vertex buffers and attributes | 8 buffers, 13 attributes | 8 buffers, 16 attributes |
| Colour outputs | HDR colour and motion, 12 bytes per sample | 8 attachments, 32 bytes per sample |

Draw figures are high-water marks from the street and quay on High,
1440 × 860 in Chrome on Apple silicon with no optional features.
The largest single buffer observed was 28 MiB. Vertex and fragment
stages reached 5 and 3 storage buffers respectively. Other scenes may
use more. In particular the fragment texture count, vertex buffer
count and compute storage buffer count already reach their ceilings.

The lake FFT uses 256 points on High and 128 on Balanced and Low.
`livingStore.js` limits posed vertices to 1,048,576 with a 44-byte stride.
`stageStore.js` reserves space for 262,144 live instances. The renderer
uploads only the rows it changes.

## Browser and hardware coverage

The same core column applies to **every successful core device** below.
The API permits browsers to report [tiered limits for privacy](https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapter/limits).
An adapter can also be blocked or absent. Neither a GPU model nor an
operating system version proves a particular adapter is available.

| Browser | Coverage and constraints |
| --- | --- |
| [Safari 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/) | WebGPU shipped in Safari 26. [Apple lists](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes) macOS Sonoma, Sequoia and Tahoe for that release. The Metal device must be exposed to WebGPU. |
| [Firefox](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Experimental_features#webgpu_api) | Use current Firefox on Windows or Apple silicon macOS. Mozilla documents Windows support by 142 and Apple silicon by 147. Do not assume support on an Intel Mac. |
| [Chrome and Chromium browsers](https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips) | Use current releases on Windows or macOS with graphics acceleration enabled. Chrome shipped desktop WebGPU in 113. The game also uses modern JavaScript, including Float16Array. |
| Small Windows GPUs | [Intel UHD 620](https://www.intel.com/content/www/us/en/support/articles/000056181/graphics.html) has DirectX 12 and shader model 5.1. [AMD Vega 8 in the 3200G](https://www.amd.com/en/support/downloads/drivers.html/processors/ryzen/ryzen-3000-series/amd-ryzen-3-3200g.html) has Windows 10 and 11 drivers. Both need a supported driver and an unblocked adapter. |

## Optional features

- Request timestamp-query only for diagnostic builds when supported.
  Without it the graph still records CPU time and leaves GPU time empty.
- Request supported BC, ASTC and ETC2 formats for KTX2. The loader can
  transcode to RGBA without native block compression.
- Request float32-filterable when available. R32F depth and meter targets
  use nearest sampling. Three handles unfilterable float bindings.
- No shader-f16 or subgroups required. Storage packing and half textures
  work with 32-bit arithmetic. No rg11b10ufloat-renderable required.
- No indirect-first-instance required. Indirect commands start at zero
  and the vertex shader reads its offset from the draw's span.

If optional device creation fails, ask again on a fresh default adapter
without any optional features. Explicit permission denials go straight to
the help page. A null adapter cannot distinguish driver blocking from a
missing compatible graphics device.

## Comparing pictures

Run from the repository root after `npm ci --no-audit --no-fund`. Chrome and the development server run locally. Each recording uses one page and one temporary lake.

```sh
node tools/views.mjs record output/base
node tools/views.mjs record output/repeat --quality high --size 1440x860
node tools/views.mjs compare output/base output/repeat
```

Open [the comparison](../output/repeat/index.html) in the second folder. Click any image for full size. The columns show A, B and the absolute RGB difference multiplied by eight. Rows are ordered by the largest fraction of a limit consumed. The command exits 1 for a failed limit, a missing or unreadable picture or a change in dimensions. Recording writes console errors in the corresponding JSON and exits 1 if any were seen.

Use fresh folders and the same quality, dimensions, order and selection on both runs. For a short check append `--only street,harbour,forest` to each record command. Presets are `low`, `balanced` and `high` (default). The default size is 1440 × 860 with a device pixel ratio of one and fixed full resolution. Keep the two folders together when moving the report.

### What stays still

The recorder seeds browser randomness and stops the development game's frame callback and incoming lake updates after loading. It steps the existing renderer with `advanceTime(0)`, holding movement, setting the camera through the same pose override as the title film, and advancing the animation clock for the first second of each view. Town schedules, sky, wind, fog and season follow the saved time and position. Sidecars give eye coordinates in metres, yaw and pitch in radians, vertical FOV in degrees and world time in game seconds.

While coast and forest tiles are built, the wall clock inside those two updates follows the stepped animation clock so a frame budget cannot leave half a hillside missing. Texture uploads keep running. The recorder checks the stream queue, pending uploads and late shaders, waits at least 20 quiet frames and finishes a whole number of 24-frame jitter cycles. The first view warms up an hour earlier so changing the sun refreshes both shadow maps after the buildings arrive. The dev server and its unminified frame function are required. Streaming budgets, simulation before the pause, particle motion and temporal history can still vary. Inspect the images even on a pass.

### Moving trips

```sh
SECS=5 CPU=1 QUALITY=high OUT_JSON=output/moving.json SNAP_DIR=output/moving node tools/frames.mjs
HEADED=1 NATIVE=1 CPU=1 SECS=60 QUALITY=high SIZE=1440x900 TRIPS=west-market,deep-forest OUT_JSON=output/native.json node tools/frames.mjs
```

Omit `TRIPS` to run west-market, sail-harbour, deep-forest, village, buggy-road, fly-low, fight and own-town. Defaults are 20 seconds per trip, 4× CPU throttling, balanced quality and 1600 × 900. Input steps may finish a fraction of a second late. Each trip gets a separate fixture. The last builds 68 cabins from 272 pieces. Set `SAVE` to a compatible Bear Landing save copy to use its buildings and terrain instead. Set `VILLAGE` to choose another village.

Use a visible window with native animation frames and an otherwise idle machine for pacing. The JSON includes frame and CPU percentiles, frames over 25, 33⅓ and 50 ms, draw counts, triangles, resolution changes, GPU samples and errors. A headless run with the harness pulse checks the routes. Timings under contention are rough.

The recorder reads completed whole-frame GPU timings from `renderer.drainFrameTimes()`, once before measurement and once per rendered frame. Samples can lag the CPU and the last few may still be pending. Check `gpuSupported` before using them. Pipeline counts and upload counters measure requests made during recording.

### Repeatability

The table compares two full recordings of the same code at High, 1440 × 860. Each row names a view accepted by `--only`. The street and harbour are in Still Water and Sylhaven. The autumn road covers the forest edge, and the aerial view includes the distant slopes.

The colour score is the mean Euclidean distance in OKLab multiplied by 100. The tail is the mean of the largest 5% of 16 × 16 tile scores, rounded up to whole tiles. SSIM uses OKLab lightness in those tiles with constants 0.01² and 0.03² and weights the edge tiles by pixel count. Smaller colour scores and higher SSIM are better. The limits live in one table in `tools/lib/viewsCompare.mjs`.

| View | Mean | Worst 5% | SSIM |
| --- | ---: | ---: | ---: |
| cave | 0.45743 | 0.61389 | 0.99920 |
| village | 0.10495 | 0.16091 | 0.99960 |
| harbour | 0.09719 | 0.29315 | 0.99946 |
| rocks | 0.00643 | 0.12196 | 0.99968 |
| deck | 0.02284 | 0.05697 | 0.99992 |
| beach | 0.00430 | 0.07745 | 0.99981 |
| air | 0.00590 | 0.04256 | 0.99999 |
| winter | 0.00210 | 0.04173 | 0.99996 |
| autumn | 0.00156 | 0.03007 | 0.99992 |
| fire | 0.00510 | 0.02704 | 0.99996 |
| lamps | 0.00054 | 0.01072 | 1.00000 |
| street | 0.00059 | 0.00633 | 1.00000 |
| road | 0.00016 | 0.00318 | 1.00000 |
| fog | 0.00009 | 0.00171 | 1.00000 |
| underwater | 0.00002 | 0.00034 | 1.00000 |
| sheep | 0.00000 | 0.00002 | 1.00000 |
| face | 0.00000 | 0.00001 | 1.00000 |
| dusk | 0.00000 | 0.00000 | 1.00000 |
| forest | 0.00000 | 0.00000 | 1.00000 |
| hall | 0.00000 | 0.00000 | 1.00000 |
| lake | 0.00000 | 0.00000 | 1.00000 |
| ship | 0.00000 | 0.00000 | 1.00000 |
| stars | 0.00000 | 0.00000 | 1.00000 |
| waves | 0.00000 | 0.00000 | 1.00000 |

For the one-minute checks on foot, on horseback and in the air, use the optional horse route on the same road as the buggy. It leaves the eight standard trips unchanged.

```sh
NATIVE=1 CPU=1 QUALITY=high SECS=60 TRIPS=deep-forest,horse-road,fly-low OUT_JSON=output/pace.json node tools/frames.mjs
```

The file updates after each trip. Use `slowestCallbacks` for the ten longest render callbacks and `cpuOver25` for all callbacks exceeding 25 ms, sorted by CPU time. In both lists `frameMs` is the interval to the next callback, or null for the last sample. Each entry in `slowFrames` pairs an interval over 25 ms with the callback that began it. Times are in milliseconds from the start of the trip. On WebGPU, `buildMs` measures node shader generation on the main thread. The `builds` list names each shader taking at least 1 ms. The field `pipelines` lists pipeline requests and `shMs` measures the CPU time spent submitting them. Compilation finishes asynchronously. The byte counts `texB` and `bufB` cover queue writes during the callback. A transfer or pipeline request on a slow frame does not establish its cause.

The rendering times overlap. For example, `compose` includes `render.scene`, which includes scene preparation and nested stage draws. The `render.prepare` time excludes nested `render.stage` draws. GPU samples come from `renderer.drainFrameTimes()` and can arrive several frames late. Use their distribution for the trip. A long interval with a short callback can include other browser work, GPU back pressure or scheduling delays.

## Frame pacing

Headless Chrome leaves gaps between frames that a window does not, whatever is drawn. Judge pacing in a visible window on an idle machine, and run two versions in both orders: the page opened second is about 1 ms slower.

```sh
MODES=window GPU=1 node tests/framePacing.mjs     # a VITE_DIAG=1 build, with BUILT set to its folder
```
