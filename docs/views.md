# Comparing the lake

Run from the repository root after `npm ci --no-audit --no-fund`. Use the crew queue for browser commands on the shared development machine. Elsewhere omit the queue prefix. Chrome and the development server run locally. Each recording uses one page and one temporary lake.

```sh
~/.scratch/kingswake-crew/browser node tools/views.mjs record output/base
~/.scratch/kingswake-crew/browser node tools/views.mjs record output/repeat --quality high --size 1440x860
node tools/views.mjs compare output/base output/repeat
```

Open [the comparison](../output/repeat/index.html) in the second folder. Click any image for full size. The columns show A, B and the absolute RGB difference multiplied by eight. Rows are ordered by the largest fraction of a limit consumed. The command exits 1 for a failed limit, a missing or unreadable picture or a change in dimensions. Recording writes console errors in the corresponding JSON and exits 1 if any were seen.

Use fresh folders and the same quality, dimensions, order and selection on both runs. For a short check append `--only street,harbour,forest` to each record command. Presets are `low`, `balanced` and `high` (default). The default size is 1440 × 860 with a device pixel ratio of one and fixed full resolution. Keep the two folders together when moving the report.

## What stays still

The recorder seeds browser randomness and stops the development game's frame callback and incoming lake updates after loading. It steps the existing renderer with `advanceTime(0)`, holding movement, setting the camera through the same pose override as the title film, and advancing the animation clock for the first second of each view. Town schedules, sky, wind, fog and season follow the saved time and position. Sidecars give eye coordinates in metres, yaw and pitch in radians, vertical FOV in degrees and world time in game seconds.

While coast and forest tiles are built, the wall clock inside those two updates follows the stepped animation clock so a frame budget cannot leave half a hillside missing. Texture uploads keep running. The recorder checks the stream queue, pending uploads and late shaders, waits at least 20 quiet frames and finishes at phase zero of the 64-frame light noise cycle. The first view warms up an hour earlier so changing the sun refreshes both shadow maps after the buildings arrive. WebGL reports its phase through the light buffer. WebGPU uses a multiple of 64 steps per view until it exposes the phase. The dev server and its unminified frame function are required. Streaming budgets, simulation before the pause, particle motion and temporal history can still vary. Inspect the images even on a pass.

## Moving trips

```sh
SECS=5 CPU=1 QUALITY=high OUT_JSON=output/moving.json SNAP_DIR=output/moving ~/.scratch/kingswake-crew/browser node tools/frames.mjs
HEADED=1 NATIVE=1 CPU=1 SECS=60 QUALITY=high SIZE=1440x900 TRIPS=west-market,deep-forest OUT_JSON=output/native.json ~/.scratch/kingswake-crew/browser node tools/frames.mjs
```

Omit `TRIPS` to run west-market, sail-harbour, deep-forest, village, car-road, fly-low, fight and own-town. Defaults are 20 seconds per trip, 4× CPU throttling, balanced quality and 1600 × 900. Input steps may finish a fraction of a second late. Each trip gets a separate fixture. The last builds 68 cabins from 272 pieces. Set `SAVE` to a compatible Bear Landing save copy to use its buildings and terrain instead. Set `VILLAGE` to choose another village.

Use a visible window with native animation frames and an otherwise idle machine for pacing. The JSON includes frame and CPU percentiles, frames over 25, 33⅓ and 50 ms, draw counts, triangles, resolution changes, GPU samples and errors. A headless run with the harness pulse checks the routes. Timings under contention are rough.

WebGL uses disjoint timer queries. WebGPU mode is automatic for `isWebGPURenderer`. Connect the frame graph at `readGPU` in `tools/frames.mjs`. The expected `renderer.drainFrameTimes()` synchronously returns an array of newly completed whole-frame GPU durations in milliseconds, oldest first. Return an empty array while waiting for timestamps. The tool drains once before measurement and once per rendered frame. Samples can lag the CPU and the last few may still be pending. Check `gpuSupported` before using them. WebGL upload, allocation and shadow instrumentation is skipped on WebGPU.

## Repeatability

The table compares two full recordings of the same WebGL code at High, 1440 × 860. Each row names a view accepted by `--only`. The street and harbour are in West Reach and Oakmere. The autumn road covers the forest edge, and the aerial view includes the distant slopes.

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

For the one-minute checks on foot, on horseback and in the air, use the optional horse route on the same road as the car. It leaves the eight standard trips unchanged.

```sh
NATIVE=1 CPU=1 QUALITY=high SECS=60 TRIPS=deep-forest,horse-road,fly-low OUT_JSON=output/pace.json ~/.scratch/kingswake-crew/browser node tools/frames.mjs
```

The file updates after each trip. Use `slowestCallbacks` for the ten longest render callbacks and `cpuOver25` for all callbacks exceeding 25 ms, sorted by CPU time. In both lists `frameMs` is the interval to the next callback, or null for the last sample. Each entry in `slowFrames` pairs an interval over 25 ms with the callback that began it. Times are in milliseconds from the start of the trip. On WebGPU, `buildMs` measures node shader generation on the main thread. The `builds` list names each shader taking at least 1 ms. The field `pipelines` lists pipeline requests and `shMs` measures the CPU time spent submitting them. Compilation finishes asynchronously. The byte counts `texB` and `bufB` cover queue writes during the callback. A transfer or pipeline request on a slow frame does not establish its cause.

The rendering times overlap. For example, `compose` includes `render.scene`, which includes scene preparation and nested stage draws. The `render.prepare` time excludes nested `render.stage` draws. GPU samples come from `renderer.drainFrameTimes()` and can arrive several frames late. Use their distribution for the trip. A long interval with a short callback can include other browser work, GPU back pressure or scheduling delays.
