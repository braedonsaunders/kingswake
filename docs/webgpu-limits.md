# WebGPU device requirements

Kingswake requests a core WebGPU adapter. The device descriptor omits
`requiredLimits`. WebGPU validates against the device limits even when
the adapter advertises more. Compatibility mode alone is insufficient
because the stage reads storage buffers in the vertex shader.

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

For Intel and AMD on Windows, [Dawn's D3D12 backend](https://dawn.googlesource.com/dawn/%2B/main/src/dawn/native/d3d12/PhysicalDeviceD3D12.cpp)
allocates 16 storage buffer and 16 storage texture slots per stage on
binding tiers 1 and 2 before browser tiering. Its workgroup memory limit is
32 KiB. Only the core 8, 4 and 16 KiB respectively are used as ceilings here.
These are implementation figures. No physical Intel or AMD measurements
were available for this pass.

For comparison, the **adapter** on the test Mac advertised 10 storage
buffers, 8 storage textures and 48 sampled textures per stage, 2,048
array layers, 32 KiB of workgroup memory and 1,024 invocations. The
default **device** still enforced 8 storage buffers, 4 storage textures
and a 128 MiB binding limit.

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

## Reproduction

Run `node tests/webgpu-defaults.mjs` with Chrome. The test opens the
street on High and turns towards the quay. It intercepts device creation
and asks the browser for a fresh device with an empty descriptor.
