# Playing Kingswake on WebGPU

The game draws with three.js 0.188 and core WebGPU. Use a desktop browser with graphics acceleration enabled and a supported graphics driver. Open the HTTPS address. For local play, HTTP works on localhost and 127.0.0.1. The server itself needs no GPU. See [device limits](webgpu-limits.md), the [renderer contract](webgpu-contract.md) and [licences](licences.md).

The production page checks the browser, adapter and core device before fetching scripts, fonts, art or account information. A failure displays instructions and a retry button in the original page. There is no renderer switch. The game can retry device creation with core features alone. If the device is lost while playing, the page tries to reconnect once. A second loss in the same tab stops automatic recovery.

## Returning to the lake

- Use the same address, browser profile and account. Your character, buildings and progress remain on the server. A different browser or a change from HTTP to HTTPS has separate browser storage. Sign in again there and choose local settings again.
- The first visit downloads the changed bundles. Joining prepares the picture and its shaders before the loading screen lifts. Allow more time on the first visit than on a cached return. The inventory, book, fishing, mirror and flying tools can fetch code on first use.
- The title and the game read the same `kwOptions`. Sound levels, mute, captions, field of view, sensitivity, inversion, interface size, hints, vibration and button assignments carry over. No keyboard or controller binding changed for WebGPU.
- The existing picture choices are Performance (`low`), Balanced (`balanced`) and High (`high`). Older `medium` and `performance` values are read as Balanced and Performance. With no usable saved choice the game measures the device on first play and saves its choice. Muting the title film does not skip that measurement. The name a browser gives the graphics chip can change.
- Automatic, Full, 75% and 50% resolution remain available. Automatic adjusts the number of pixels during play. A device can cap the canvas size. A change of quality still offers to restart.
- The light, shadows, clouds, trees, water and reflections use the new renderer. Numbered roads have gravel crowns and signs. The West Arm drawbridge stops traffic for tall ships by the lake clock. See the [crossing timetable](roads.md#crossings-in-the-webgpu-game).

## Checking the switch

For a production build, run `node tests/webgpu-entry.mjs http://127.0.0.1:4181` with the built site served on that port. It tests a missing API, a missing adapter and a blocked device. Each case must make just one request. The regular smoke check also exercises sign-up and the game connection.

The table compares the merged tree at `e95f32ed` with the switch, using the same Vite production settings. It counts every emitted JavaScript chunk, including ones loaded on demand. Gzip is measured per file. The page grew because it carries the graphics check and the complete help screen.

| Build output | Before | After |
| --- | ---: | ---: |
| JavaScript files | 111 | 110 |
| JavaScript bytes | 6,954,992 | 6,947,893 |
| JavaScript bytes after gzip | 2,798,617 | 2,794,332 |
| HTML bytes | 2,654 | 6,288 |
| CSS bytes | 247,377 | 246,580 |

Search the built scripts for `webgl2`, `isWebGLRenderTarget` and a separate `three.module` chunk. All three are absent after the switch. The stage already constructed its own WebGPU backend before this change. Resolving bare three imports to the same WebGPU entry removed the remaining separate chunk. Some shared three.js utilities still test the renderer or backend type. The old sky module, browser timing probes and offline tools contributed no bytes to the game bundle.

## Joining and walking

These measurements compare the local production builds of the live WebGL game (`b346d1db`) and the WebGPU switch (`a2004004`). Both ran on the same machine in exclusive slots, with headless Chrome at 1440 × 860, Balanced, sound muted. The server served precompressed files on loopback. Local used full speed. The other link used Chrome's 100 Mbit/s setting and 20 ms latency. No other browser or build in the queue ran at the same time.

Each of three paired runs started each build with a fresh Chrome profile, including a cold browser shader cache. The operating system's driver cache was left alone. After joining a new account, the script skipped the opening and accepted the initial appearance as soon as possible. It then closed the page, opened another in the same profile and chose Continue. The clock runs from the join or Continue click until forward input moves the character by more than 3 cm. The title can start loading before that click. The build order was WebGL first, then WebGPU first, then WebGL first again. Times are seconds. MB is the median network transfer through the end of the fade, including the title. A rounded 0.00 can still include a few hundred bytes.

| Link | Build | Visit | Run 1 | Run 2 | Run 3 | Median | MB |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Local | WebGL | First | 5.93 | 5.83 | 5.67 | 5.83 | 17.04 |
| Local | WebGL | Return | 3.76 | 3.67 | 4.13 | 3.76 | 0.00 |
| Local | WebGPU | First | 5.42 | 6.00 | 6.07 | 6.00 | 18.65 |
| Local | WebGPU | Return | 4.45 | 4.67 | 4.62 | 4.62 | 0.00 |
| 100 | WebGL | First | 6.53 | 6.45 | 7.21 | 6.53 | 17.04 |
| 100 | WebGL | Return | 3.81 | 3.59 | 5.75 | 3.81 | 0.52 |
| 100 | WebGPU | First | 7.20 | 7.04 | 8.84 | 7.20 | 13.98 |
| 100 | WebGPU | Return | 4.71 | 4.34 | 6.70 | 4.71 | 4.23 |

The local WebGPU medians improved from 6.30 s first and 5.89 s returning at `bc1cb6af` to 6.00 and 4.62 s. Both still missed the 5.5 and 4.3 s targets. The return wait between landing and the fade fell from 2.51 to 0.67 s. Some work moved into the first landing, which rose from 1.63 to 2.37 s. This happens inside the join handler and can still freeze the loading picture. The longest animation callback before the fade across the 12 visits took 217 ms. Both builds slowed considerably on the third throttled run, which is included.

### What can start at the title

After the title has painted, the game can request the device, prepare the two mipmap pipelines, five visibility and depth pipelines and four wave pipelines, and start the plant, surface and prop sheets. Each device owns its pipelines. Wave transforms also depend on the selected quality. A quick join shares pending work while the survey downloads. The canvas stays detached until the player joins. Full detail upgrades still wait for the curtain.

The table counts median WebGPU pipeline creation requests. It includes compute and render pipelines. The last column includes opening the character editor, accepting the appearance and walking on a first visit. It only includes the first step on return.

| Link | Visit | Before click | Click to fade | During fade | Ready to movement |
| --- | --- | ---: | ---: | ---: | ---: |
| Local | First | 7 | 220 | 0 | 14 |
| Local | Return | 7 | 212 | 3 | 5 |
| 100 | First | 0 | 224 | 0 | 6 |
| 100 | Return | 0 | 219 | 0 | 3 |

In a separate local pair with three seconds on the title, 11 pipeline requests and 702 texture writes or copies ran before each click. Click to movement took 5.69 and 4.42 s. The immediate joins had no texture calls before the click. At full speed the automated clicks came later on WebGPU, at a median 404 and 324 ms from navigation compared with 87 and 164 ms on live. Navigation to movement took 6.37 and 4.97 s on WebGPU and 5.91 and 3.95 s on live. This check includes browser automation and does not isolate keyboard latency.

The first step still exposed late requests for bodies, animal coats and aircraft materials. The first-visit editor also requested its own floor and canvas. The travel measurements below start after this period. In a separate three-run experiment a 16 ms timer advanced the hidden camera independently of presentation. The local medians were 6.15 and 4.67 s, so the game keeps its animation callback throughout.

In a separate instrumented return at `7218a5e4`, Three built 210 colour graphs for 154 distinct pairs of vertex and fragment shaders and 187 shadow graphs for 38 pairs. Plain stage materials can share graphs with the same buffers, vertex format and flags. Opaque casters share within each sun view. Matching shader text alone is insufficient. The two sun projections, custom vertex hooks, cutouts and different bloom inputs can all require separate bindings.

### Where the time goes

The following durations are medians of individual phases. They need not sum to the median join time. “To socket” includes account handling and any remaining main module load. “Welcome” includes opening the connection and receiving the saved state. “To decode” includes the remaining wait for the survey. “Survey and assets” ends when the scene is ready to mount. “First landing” ends when the game has placed the player and returned from its initial draw. The remaining hidden frames prepare the view, then the loading screen fades. “To movement” covers any character setup and the first step.

| Link | Build | Visit | To socket | Welcome | To decode | Survey and assets | First landing | Hidden frames | Fade | To movement |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Local | WebGL | First | 0.34 | 0.06 | 0.12 | 0.57 | 1.54 | 1.33 | 0.44 | 1.44 |
| Local | WebGL | Return | 0.29 | 0.09 | 0.10 | 0.57 | 1.44 | 0.63 | 0.42 | 0.22 |
| Local | WebGPU | First | 0.04 | 0.07 | 0.04 | 0.61 | 2.36 | 1.09 | 0.43 | 1.15 |
| Local | WebGPU | Return | 0.00 | 0.08 | 0.04 | 0.62 | 2.37 | 0.67 | 0.44 | 0.21 |
| 100 | WebGL | First | 0.54 | 0.19 | 0.71 | 1.14 | 1.46 | 1.11 | 0.43 | 1.04 |
| 100 | WebGL | Return | 0.29 | 0.08 | 0.12 | 0.58 | 1.39 | 0.77 | 0.43 | 0.19 |
| 100 | WebGPU | First | 1.17 | 0.09 | 0.45 | 0.62 | 2.32 | 1.35 | 0.43 | 0.88 |
| 100 | WebGPU | Return | 0.28 | 0.09 | 0.03 | 0.63 | 2.24 | 0.62 | 0.44 | 0.29 |

### Timeline

| Link | Build | Visit | JS and chart | Main | Scene JS | Base and props | Survey | Scene to landing |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Local | WebGL | First | −0.06–−0.02 | 0.30 | 0.47 | 0.47–1.07 | 0.51–0.73 | 0.73–2.63 |
| Local | WebGL | Return | 0.00–0.02 | 0.24 | 0.44 | 0.44–1.03 | 0.47–0.69 | 0.69–2.49 |
| Local | WebGPU | First | −0.37–−0.31 | −0.11 | 0.13 | −0.34–0.75 | 0.16–0.38 | 0.38–3.11 |
| Local | WebGPU | Return | −0.29–−0.24 | −0.04 | 0.09 | −0.26–0.75 | 0.13–0.36 | 0.36–3.14 |
| 100 | WebGL | First | −0.07–0.28 | 0.49 | 0.92 | 0.92–2.61 | 1.49–1.71 | 1.71–4.09 |
| 100 | WebGL | Return | 0.00–0.02 | 0.25 | 0.43 | 0.44–1.03 | 0.48–0.70 | 0.70–2.43 |
| 100 | WebGPU | First | −0.10–0.87 | 1.15 | 1.39 | 0.57–2.30 | 1.69–1.90 | 1.90–4.61 |
| 100 | WebGPU | Return | −0.03–0.08 | 0.27 | 0.37 | 0.01–1.02 | 0.41–0.61 | 0.61–3.27 |

| Link | Build | Visit | Texture calls | Pipeline calls | First draw | Fade | Ready |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Local | WebGL | First | 0.43–4.37 | 2.06–3.66 | 2.06 | 3.96 | 4.38 |
| Local | WebGL | Return | 0.40–3.52 | 2.01–3.49 | 2.01 | 3.12 | 3.54 |
| Local | WebGPU | First | 1.05–4.75 | −0.31–3.68 | 3.11 | 4.42 | 4.85 |
| Local | WebGPU | Return | 0.94–4.24 | −0.23–4.12 | 3.14 | 3.85 | 4.28 |
| 100 | WebGL | First | 0.72–5.59 | 3.55–4.36 | 3.55 | 5.20 | 5.67 |
| 100 | WebGL | Return | 0.40–3.64 | 1.96–3.28 | 1.96 | 3.19 | 3.64 |
| 100 | WebGPU | First | 2.60–6.31 | 0.31–5.31 | 4.61 | 5.91 | 6.35 |
| 100 | WebGPU | Return | 1.31–4.42 | 0.04–3.58 | 3.26 | 3.88 | 4.42 |

Each timeline shows median timestamps relative to the click. Negative values mean that work started on the title screen. The spans overlap. “JS and chart” runs from requesting the game to the last initial script or chart response. Main marks entry into the main module after dependency evaluation. Scene JS marks readiness of the crossing module. Streaming parse and evaluation overlap the downloads, so these timestamps cannot isolate parser CPU time. “Base and props” covers the survey overview, starting tiles and low detail props. Survey covers decoding the overview and applying the starting tiles. Scene to landing includes assembling the world, attaching the view and rendering the first hidden frame.

Texture calls cover the first to last observed upload calls through the fade. Pipeline calls cover WebGL program linking or WebGPU pipeline creation, including async completion of requests started before the end of the fade. These intervals include unrelated work between calls. They do not measure time spent on the GPU. First draw is the first WebGL indexed draw or WebGPU canvas texture acquisition. Fade marks the first reveal and Ready the removal of the loading screen. Walking also includes the opening skip and character confirmation on first visits.

### Checking travel

Run `FAIL_ON_PIPELINE=1 CPU=1 SIZE=1440x860 QUALITY=balanced SECS=5 TRIPS=fly-low,west-market,horse-road node tools/frames.mjs` to fail if the renderer requests a pipeline during the measured trips. The check includes work between callbacks. The JSON output includes the names in `pipelineNames`. Three.js can still build a material graph on the CPU when the GPU pipeline already exists. The five-second window begins after the harness prepares the trip.

| Trip | Callbacks over 25 ms before → after | Longest callback in ms before → after | Pipeline requests before → after |
| --- | ---: | ---: | ---: |
| Low flight | 16 → 0 | 47.6 → 20.1 | 3 → 0 |
| West Reach market | 29 → 0 | 49.8 → 17.5 | 3 → 0 |
| Horse on the road | 0 → 0 | 11.6 → 8.2 | 1 → 0 |

These are individual development runs at the settings above, before the travel changes and at `bc1cb6af`. Other changes landed between runs. Callback length measures CPU work inside the animation callback. The longest gaps between frames were still 70.9, 47.2 and 68.1 ms respectively in the second run.

### Gaps between callbacks

A gap is the interval from the start of one frame callback to the start of the next. It includes the first callback, other work on the main thread and the wait for the browser. For this comparison both development builds ran the same five-second trips in exclusive slots, with the settings above. The WebGPU build was `a2004004` and the live build was `b346d1db`. Each cell in the first two columns counts intervals over 25 ms out of all recorded intervals.

| Trip | Live gaps | WebGPU gaps | Longest callback, live / WebGPU (ms) | WebGPU time, p95 / peak (ms) | Median wait after callback in a WebGPU gap (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low flight | 41 / 277 | 32 / 293 | 28.7 / 20.8 | 11.1 / 18.8 | 27.1 |
| West Reach market | 11 / 317 | 8 / 318 | 27.2 / 22.0 | 12.8 / 27.0 | 24.3 |
| Horse on the road | 32 / 285 | 25 / 294 | 9.3 / 11.8 | 10.9 / 14.3 | 29.7 |

The harness uses a 16 ms timer to ask Chrome for the next animation frame. In the long WebGPU intervals the timer fired a median 32.9, 32.0 and 35.8 ms after the previous frame started. Chrome then delivered the callback within 2 ms in all 65 cases. No WebGPU callback took over 25 ms or requested a new pipeline. No main-thread major or minor collection or incremental marking event lasting at least 1 ms started inside those intervals. One of 909 GPU samples exceeded 25 ms, reaching 27 ms in the market. GPU timestamps arrive asynchronously and cannot identify the exact interval.

A control page alternated the colour of a 5 × 5 square in a 1440 × 860 canvas for 5.1 seconds. It had 60 gaps in 97 intervals with the harness timer, 102 in 110 with default headless Chrome, and none in 56,874 with the harness's frame-rate and vsync limits disabled and no timer. Browser scheduling alone can reproduce the gaps. These tests cannot separate compositor delays from other browser waits or predict presentation on a physical display.

### Texture lifetime after leaving town

A submitted frame can finish while another camera still has a recorded draw that uses the old texture. At `a49782e7` the retirement queue drops its reference to a sampled asset after the replacement frame and queue fence. WebGPU can then release it once the last binding goes away. Transient targets still get an explicit destroy at the fence.

A Low development run at 1440 × 860 flew from West Reach to open water twice, more than 5 km from every port. At each stop the probe waited for submitted work, requested garbage collection and counted texture payloads once per allocation, including those reachable through bind groups and render bundles. These estimates include compressed blocks, mip levels, samples and layers. They measure reachability and cannot establish physical GPU residency. The elapsed times are approximate because other work was running.

| Leg | Town MiB | Open water MiB | Released MiB | New MiB |
| --- | ---: | ---: | ---: | ---: |
| First departure | 771.64 | 773.06 | 13.33 | 14.75 |
| Repeat departure | 786.15 | 773.07 | 13.08 | 0.00 |

The 8 MiB sign cleared on both departures. The first flight loaded additional assets. On the repeat flight the drop was visible by 3.22 s and held at 5.90 s. Six extra 12 × 12 RGBA32Float textures remained reachable through bindings or bundles between the two open-water samples, totalling 13.5 KiB. No validation errors were observed.

## Original migration plan

The December 2026 plan and its baseline follow for comparison. Its performance targets and branch instructions describe development work.

## What was measured

Mac Studio M5 Max, High, headless Chrome 159, dev build. Use these to compare, not as real frame rates.

| | West Reach, noon | Deep forest |
| --- | ---: | ---: |
| GPU, 1440 × 900 | 11.2 ms | 14.0 ms |
| GPU, 3840 × 2160 | 17.0 ms | 19.1 ms |
| Draw calls | 400 to 640 | 420 to 480 |
| Triangles | 1.3 to 2.7 M | 2.2 to 2.3 M |
| Shader programs | 196 | 114 |

A CPU profile of West Reach shows where the main thread goes:

| Work | ms per frame |
| --- | ---: |
| three.js walking the scene, matrices, uniforms, draws | 5.4 |
| `coast` | 1.2 |
| `towns` | 1.2 |
| `forests` | 0.4, worst 3.8 |
| Everything else in the game, each | 0.3 or less |

So the largest JavaScript cost is handling objects one at a time. A plain swap of renderers makes that worse: on a synthetic scene, three's WebGPU renderer took 2 to 2.6 times the CPU of its WebGL one for separate meshes, the same for bundled static ones, and next to nothing for instanced ones.

JavaScript download: 7.3 MB, 2.9 MB gzipped. JS heap in the opening scene on the dev build: 1.5 GB.

## Targets

Goals, not predictions. Measured in a visible window on the Mac Studio at High, with the camera moving.

| | Now | At the switch | After the new graphics |
| --- | ---: | ---: | ---: |
| Main thread spent on drawing, town | 5.4 ms | 1.5 ms | 1.5 ms |
| GPU at 4K, town and forest | 17 to 19 ms | 10 ms | 14 ms |
| Draws encoded by JavaScript | 400 to 640 | 150 | 150 |
| Pipelines | 196 | 50 | 60 |
| JavaScript, gzipped | 2.9 MB | 2.0 MB | 2.0 MB |
| JS heap | 1.5 GB | 600 MB | 600 MB |
| Frames over 25 ms on foot, riding, flying | to be measured | 0 in 60 s | 0 in 60 s |

A small Intel PC also gets a baseline and a target before stage 2, so that this does not become a game for one Mac.

## Architecture

**three.js stays as the authoring layer. It stops being the drawing loop.** 249 files build meshes with it, and that code is good. What changes is what happens to a mesh after it is made.

1. **GPU scene.** `stage.add(object, kind)` copies geometry into shared vertex and index buffers and its transform into one storage buffer. Kinds: `still`, `moves`, `skinned`, `blend`. After that JavaScript only writes transforms that changed.
2. **GPU culling.** A compute pass tests every instance and cluster against the view and against last frame's depth pyramid, picks its level of detail and writes the indirect draws. A second pass catches what has just come into view. Shadows use the same path.
3. **Material table.** Parameters live in a storage buffer and textures in arrays by size, so hundreds of materials share a few pipelines. WebGPU has no bindless textures.
4. **One shading language.** All shading is TSL. Hot compute kernels may be WGSL through `wgslFn`. No GLSL is left.
5. **Frame graph.** Each pass declares what it reads and writes. The graph owns the targets, reuses memory, times every pass and fails a test when a pass goes over budget.
6. **Forward+ with a thin G-buffer.** Clustered lights, and normal, roughness and motion beside the colour, for reflections, bounced light and the temporal resolve.
7. **Work off the main thread.** Coast, town and forest building goes to workers and comes back as buffers ready to upload. CPU copies are let go after the upload.
8. **No stalls.** Pipelines are compiled asynchronously and warmed behind the loading screen, as `src/late.js` does now.

Chrome on the Mac Studio offers timestamp queries, subgroups, 16-bit floats, primitive index and indirect first instance without flags. Only core WebGPU may be required. Everything else has to be optional. The adapter allows ten storage buffers per shader stage and the guaranteed number is eight: design for eight.

**Tried on the side, never on the critical path:** a visibility buffer, and cluster levels of detail for terrain and buildings. Either is adopted only if it beats the finished baseline in the same scene.

WebGPU needs a secure page. HTTPS and localhost work. Plain `http://` to a LAN address will not.

## Work that comes first

These jobs change `src/` files that the helpers will own, so they land on `main` before stage 1 freezes the drawing code. Each is tested and released on its own.

### Two people on one lake
In this order. Found in a two-player playtest on 29 December.
1. ~~**Solid things.**~~ Done. The bandstand and nine other landmarks are solid, and villagers walk round them. The tents were solid already, and the shop wall was a tester standing in a corner of the open shop.
2. ~~**Side quests and founding milestones shared with a nearby clan.**~~ Done. When one person accepts, clan members beside them are asked and join with one press, at the step their friend has reached. After that both go on together, except for choices and races, which are each person's own. A fire lit together is everybody's first fire.
3. ~~**Crowns** go in and out of a shared store, like any other goods.~~ Done.
4. ~~**Helm, sail and crew badges** come from the ship's real state.~~ Done. When the one with the helm is ashore, the others are offered it. The sail setting only differed for the quarter second after a key press.
5. Done. ~~**Carriage passengers** see the speed and "Get off", and can take the reins when the driver leaves. The camera stays out of signs.~~
6. ~~**Text that overlaps** in a fight and when somebody is down, and a clan invitation that is seen when it arrives.~~ Done. The invitation stays in sight and is answered only in the menu, never by a key.
7. ~~**Credit shared** for discoveries, animals and pirates. A wounded deer runs.~~ Done, in `server/together.js`. The deer always ran from one hunter, and stood still between two.
8. ~~**The same moment for both:** shouts and thunder.~~ Done, in `src/sameEar.js`. People in a group already stood in the same places: one was hidden behind another.

### Roads and small places
- ~~A reason to ride a road twice, such as carrying flour.~~ Every village on a road has a load at its door each day for a horse, buggy, carriage or roadster, and one to take back. It pays by weight and distance, more for regulars, and clan friends who come along are paid too.
- People at the small stops that have nobody.
- ~~Boulders come through the firebox at the Bear Landing Griddle.~~ The chimney of every log house now stands on its range.
- ~~Check that the livery keeper sells horses again after giving advice.~~ He does: what is left to ask comes back under the answer.
- ~~Look inside the village buildings, and fix props that are out of place.~~ Every kind of room has been walked through.
- ~~Check the sign at the gate of Jessop's Remounts.~~ The brace of every roadside sign crossed its first letters. It runs over the arm now.
- ~~A heavier load test.~~ Six busy people, which is all the server lets in, on a well-used lake with a 2.9 MB save: a turn takes 2.8 ms, 7.1 ms at the slowest 1%, and none went over 50 ms.
- One outdated test is left. `play.mjs` passes again.

### The look pass
Today's renderer, a few days before the reference views are recorded, so that the better picture is the one that gets matched.
- Deeper shade by day. `src/optics.js` lifts dark parts, which flattens the woods.
- Calmer, more varied greens.
- Contact shadows under people, props and undergrowth.
- Haze over distance at midday, and cloud shadows that can be seen crossing the land.
- It may cost at most 1 ms of GPU time at 4K.

Faces, relief in stone and bark, wear and dirt, and local reflections wait for stage 3.

## Stages

### 0. Foundation. Four helpers: engine, light, scene, views
- Needs the work above to be on `main`, and `tests/play.mjs` to pass.
- Record 24 reference views from today's game: towns, forest, lake, cave, ship, interiors, faces, night, fog, winter, under water. Record moving frame times in eight trips with `tools/frames.mjs`.
- Boot three's WebGPU renderer, the frame graph and pass timers. Write the light contract and three example materials.
- Build the forest twice through the GPU scene, with and without clusters. The faster one is the design. Done: whole trees with levels of detail won (3.3 against 3.7 ms at 1440, 7.0 against 7.2 ms at 4K).
- **Done when** the forest runs through GPU culling and the contracts are written down.

### 1. The same picture. Six helpers
Every shader moves to TSL under the ownership below. No redesign and no new effects.
- **Done when** all 24 views match by number and by eye, there are no validation errors, and `play.mjs` passes.

### 2. GPU-driven. Six helpers
| Helper | Work |
| --- | --- |
| Scene | Buffers, two-pass culling, indirect draws, picking and removal |
| Materials | Material table, texture arrays, fewer pipelines, warm-up |
| Crowds | Compute skinning for people, animals and birds, animation in buffers |
| Green | Trees, grass and undergrowth placed and culled on the GPU |
| Shadows | Cached cascades that redraw only what moved |
| Diet | Coast, towns and forests in workers, heap, bundle size |

- **Done when** the "at the switch" targets are met.
- **Then the switch.** WebGL code is deleted, a browser without WebGPU gets a plain message, and the version goes to the Mac and to Kubernetes.

### 3. The new picture. Six helpers, one feature at a time onto `main`
In this order. Each has a GPU budget at 4K and a setting to lower it.

| Feature | Budget | What the player sees |
| --- | ---: | --- |
| The lake | 2.0 ms | Wind-driven waves in several scales, wakes that cross, foam that stays, water that breaks on the real shore. The hull rides the same low-frequency waves as now, so sailing does not change. |
| Bounced light | 2.5 ms | Sun off a street warms a wall. A fire fills a room. Follows doors, digging and building. |
| Lamps | 1.0 ms | Hundreds of real lights at night, the nearest few with shadows |
| Air | 1.0 ms | One volume for fog, smoke, lantern glow and shafts of sun |
| People | 0.8 ms | Skin, eyes and hair, better faces and hands. The weakest part of the picture today. |
| Forest and effects | 1.5 ms | Real trees further out, denser floor, spray, embers, snow, debris |
| Resolve and screen | saves time | Better upscaling, and HDR on screens that have it |

The budgets add up to 8.8 ms and the targets leave 4 ms. Better upscaling, half-resolution passes and sharing between them have to find the rest. A feature that does not fit waits.

### 4. Finish
Long sessions with several players, memory over two hours, Chrome, Safari and Firefox, the small Intel PC, documentation.

## Ownership in stage 1

A file has one owner. Anyone who needs a change elsewhere asks its owner.

```owners
light: light lampfield flames props panelKit panelWork frontier roomBuild buildGhost beacons lamplit materials surfaces masonry furnishings glazing caves/*
image: optics easel viewport gpu late swimHands ownSleeves mirror* hands hold carried shotView firearms anglingArt echo* chaudiere
water: highseas* atmosphere* ice iceRafts iceHulls stillwater submerged splashes quayLake dives trails vapour reek whitewater cloudShade
land: woodland* canopy wildPlants wildRocks wildStone wildfowl herbs earth coast backwoods seasonView snowTracks rideDust undergrowth foliage roads overhead trodden dragonflies
living: people* throng folk cloth cat cats penBirds dealers tailor* wardrobe youngsters visages livestock beasts dog gulls heads hats
places: ports* shipwright steamer steamship* traffic floatplane balloon* camps site* settle/* navy* wayMarks races quayTrades curios
```

`light` publishes the shared light nodes first, since the other five need them.

## How the helpers work

- Codex `gpt-6.3-astra`, as bb threads under the orchestrator. At most six at once, each in its own worktree from the `webgpu` branch.
- Each gets this file, its owned files, its contract, its reference views and its budget.
- Code first. One build and one look at the picture for each piece of work. No full test suites and no CI. After three failed attempts at the same thing, stop and report.
- Two browsers at a time on the Mac. Timings run alone, by the orchestrator. The live game on 4179 is never touched.
- A report has before and after pictures, pass times and what is not finished.
- The orchestrator reviews every diff and every picture, merges one at a time, runs the full suite in parallel parts and `play.mjs`, and measures the frame. A merge that costs time or looks worse goes back.

`main` stays playable on WebGL until the switch. While stages 1 and 2 run, nobody else changes `src/` drawing code. Server and `shared/` work can go on.

## Risks

| Risk | Answer |
| --- | --- |
| The shared light patch in `src/light.js` touches nearly every material | It goes first, with one owner |
| three's WebGPU renderer changes between releases | Stay on 0.188 until the switch |
| three is slow with many separate meshes | They go through the GPU scene. A test caps the draw count. |
| It looks nearly right everywhere | Fixed reference views, compared by number and by eye |
| Fast on this Mac only | The Intel PC is measured at every stage |
| A player's browser has no WebGPU | Check everybody who plays before the switch |

## Releases

`zsh tools/release.sh <commit>` tests a commit, pushes it to `main` and puts it on the Mac when nobody is playing. The push releases to Kubernetes, which waits for an empty lake in the same way. The orchestrator runs it. Helpers do not.
