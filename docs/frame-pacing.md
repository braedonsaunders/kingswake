# Measuring frame pacing

The Mac Studio runs used Google Chrome on the M5 Max with ANGLE Metal, High quality and full resolution. Each row contains 600 intervals in a visible window after warmup. Times are milliseconds. The last column measures JavaScript time in the world step, including submitting draws. The two screen sizes use the same character, camera and save. Each location starts in a temporary lake.

| View | Drawing buffer | Mean | p95 | p99 | Over 25 ms | World p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Open lake | 1440 × 900 | 16.66 | 18.2 | 18.6 | 0 | 3.4 |
| Open lake | 3840 × 2160 | 16.67 | 18.5 | 18.7 | 0 | 3.0 |
| West Reach square at noon | 1440 × 900 | 16.69 | 18.4 | 18.6 | 1 | 8.5 |
| West Reach square at noon | 3840 × 2160 | 16.67 | 18.4 | 18.6 | 0 | 8.7 |
| West Reach square at 22:00 | 1440 × 900 | 16.67 | 18.2 | 18.5 | 0 | 6.4 |
| West Reach square at 22:00 | 3840 × 2160 | 16.67 | 18.2 | 18.5 | 0 | 6.7 |
| Deep forest | 1440 × 900 | 16.67 | 18.2 | 18.5 | 0 | 3.8 |
| Deep forest | 3840 × 2160 | 16.67 | 18.7 | 20.7 | 0 | 4.8 |

The table uses the timestamps supplied by requestAnimationFrame. Measuring actual callback arrival with performance.now gave six intervals over 25 ms across 4,800 frames, including three in the 4K forest run where arrival p95 was 20.3 ms.

The camera is stationary. These numbers describe the browser's frame callbacks on the host. They exclude loading, streaming new scenery while moving and any latency added by a TV or remote display.

## Why the open lake appeared slow

At 1440 × 900, the headless input harness with its timer and disabled frame limit averaged 21.75 ms with a 58.3 ms p95 and 153 of 600 intervals over 25 ms. With the browser's own animation clock, headless Chrome was even more variable. One 600-frame run reached a p95 of 133.4 ms. The visible window stayed at 18.2 ms p95 in both lake runs at this size.

A second test hid the canvas while still drawing the world, then skipped the entire world step and left the UI running. Headless Chrome still had 44 of 90 intervals over 25 ms with the world skipped, against zero in the visible window. This reproduces the long waits independently of water, shadows, uploads and drawing the scene. Use the visible window to assess pacing. The tests cannot distinguish the exact scheduling mechanism inside headless Chrome.

An 80-frame WebGL probe at 1440 × 900 measured the whole world at 8.86 ms on the GPU in the window and 9.14 ms headless. Neither run issued readPixels, shader compiles or program links. Peak CPU time for a buffer or texture update was 0.1 ms. The empty query returned zero. ANGLE can charge multiple passes for the same command buffer, so individual pass results are useful for comparison only. They cannot be added together.

## Repeating the test

Use a Vite build made with VITE_DIAG=1 and set BUILT to the directory containing dist, server and shared. Run one browser job at a time. For a rendering comparison leave the window visible.

```sh
MODES=window GPU=1 node tests/framePacing.mjs
AREAS=lake MODES=window,headless,pulse node tests/framePacing.mjs
AREAS=lake MODES=window,headless SIZES=1440 ISOLATE=1 GPU=1 FRAMES=100 node tests/framePacing.mjs
```

The raf and wall arrays give the mean, median, p95, p99 and counts above 25 and 50 ms. They use the animation timestamp and the time of callback execution respectively. The cpu array uses the same order. Heap decreases are a rough signal of collection. GPU probes run separately after sampling, since queries and command flushes alter scheduling.
