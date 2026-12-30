# Forest culling, stage 0

Use whole tree levels for the forest. Clusters saved 27 to 30 percent of the eye triangles. At 4K they saved 0.57 ms on the first colour draw, but the extra culling, second draw and shadow work cost more than that. Whole levels also used 7.1 MiB less GPU space and took less CPU time at both sizes. Repeat the comparison on an idle machine before treating the small GPU difference as decisive.

Open `scene.html` for whole levels. Add `?run` for the same 600 poses at 60 steps per simulated second after six warmup frames. The camera walks 40 m and turns sharply at six seconds. Read `window.lab` when `ready` is true. The queued runner `~/.scratch/kingswake-crew/browser node lab/webgpu/sceneBench.mjs` writes the two JSON reports and final pictures to `output/`. Append `still` for just the opening view at 1440 × 900.

## Rough measurements before removing the cluster path

Headless Chrome with other work running, 30 December 2026. All four runs had 60,316 trees and 20,354 herbs and shrubs. Both views use the same four levels, with the light choosing from its own projected sizes. A whole level has separate draws for wood and foliage. A cluster divides each part into groups of at most 128 triangles, leaving small parts intact. Each ground tile has 16 clusters. No wind, seasons or interaction with the player.

| Size | Mode | CPU ms | GPU ms | Eye draws | Eye triangles | Shadow draws | Shadow triangles | MiB |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1440 × 900 | Whole | 0.471 | 3.317 | 155 | 408,649 | 96 | 253,283 | 92.2 |
| 1440 × 900 | Clusters | 0.580 | 3.702 | 637 | 296,848 | 299 | 202,964 | 99.2 |
| 3840 × 2160 | Whole | 0.493 | 6.983 | 179 | 1,080,952 | 96 | 253,284 | 163.3 |
| 3840 × 2160 | Clusters | 0.614 | 7.221 | 849 | 755,089 | 299 | 202,965 | 170.4 |

Draws count nonempty commands over both passes, averaged from asynchronous readbacks. Three walks six material batches per pass. It encodes 188 indirect commands for whole levels or 1,519 for clusters per pass, even when the instance count is zero. With two passes per view that is 752 or 6,076 commands per frame before presentation. This still exceeds the plan's encoding target. Try caching commands in render bundles before moving material work outside three.

MiB includes allocated stage buffers, both depth histories per camera, texture mip payloads and the colour and depth attachments for the two views. It excludes browser and renderer overhead, presentation buffers and CPU copies. CPU time measures encoding through presentation. GPU time sums pass timestamps and excludes transfers, explicit clears and any gaps between passes. Without timestamp queries GPU time is null.

| Mean GPU ms | Whole 900 | Clusters 900 | Whole 2160 | Clusters 2160 |
|---|---:|---:|---:|---:|
| Eye cull | .102 | .326 | .108 | .278 |
| Colour | 1.213 | 1.242 | 4.270 | 3.696 |
| Eye pyramid | .223 | .192 | .407 | .416 |
| Eye recheck | .061 | .118 | .067 | .411 |
| Eye reveal | .094 | .131 | .154 | .216 |
| Sun cull | .089 | .108 | .083 | .127 |
| Shadow | .755 | .840 | .661 | .674 |
| Sun pyramid | .191 | .174 | .196 | .197 |
| Sun recheck | .323 | .273 | .331 | .432 |
| Sun reveal | .070 | .127 | .077 | .122 |
| Present | .196 | .171 | .629 | .652 |

Adding 500 handles, flushing, removing them and flushing again took 0.2 ms median with a resident model. Moving 2,000 independent handles in slot order and flushing took 0.1 to 0.3 ms median. Each run used 20 samples after five warmups. This measures CPU work including queue writes. Random sparse edits and 500 distinct new geometries would change those costs.

## Integration

Supply the active target's single-sample depth texture and leave automatic clears off between the draws. Use a stable camera for each view. Set `pass:'shadow'` on both cull and draw to avoid a redundant cull. Depth is ordinary WebGPU depth, increasing away from the camera. The early draw supplies next frame's history. The second draw tests only previously rejected parts against this frame's early depth.

The stage uses eight storage bindings for culling and three for the vertex shader. All indirect first-instance fields are zero. Vertex streams use float32×3 positions, snorm8×4 normals, unorm8×4 tints with RGB scaled by 255/127 on read, two half UVs packed in a u32 and a u32 draw number. Indices are u32. A compact entry holds a 24-bit transform index and eight bits for complementary dither. No optional shader features are required.

A supplied `levels` array describes the complete chain. Leave the final distance open to keep the last model. Geometry is baked at registration, with capacities set by the optional third argument to `gpuStage`. The lab exercises rigid objects and alpha cutouts. The skinned bucket still needs the animation pass and blended instances have no depth sort. Material tables, graph targets and shared lighting remain integration work.
