# The WebGPU contract

What each part of the new drawing code offers to the others. Read `docs/webgpu.md` first. The names and shapes here are fixed. Whoever owns a part may add to it, and asks the orchestrator before changing it.

three.js stays on 0.188. New code imports from `three/webgpu` and `three/tsl`. Old files may keep importing `three`: both builds share one core, so a mesh made with either can be drawn. Only the limits that every WebGPU browser guarantees may be needed: eight storage buffers per shader stage. Everything in `extras` in `src/webgpu/boot.js` is optional, and each use has a way round it.

New code lives in `src/webgpu/`. Test pages live in `lab/webgpu/` and set `window.lab={ready:true,…}` when their picture is finished. `node lab/webgpu/look.mjs page.html picture.jpg 1440x900` opens one, prints what it found and takes the picture.

## Engine: `boot.js`, `graph.js`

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
const light=sharedLight(renderer)       // the same numbers as `data` in src/light.js, in one uniform array
light.daylight(u,dt,time,options)       // the same call as today
light.shadows.follow(focus,sun,half)    // two cascades, near and far, as today
```

TSL functions that any material or pass may use: `dome(direction,roughness)`, `lampAt(xz)`, `deckAt(position)`, `shelter(position)` (gives open sky and pane), `dither(pixel)`, `sunlight(position,normal)`, `haze(colour,position)`, `cloudShade(xz)`. Positions are in the world, in metres.

**Plain materials need no change where they are made.** `dressMaterials(renderer)` registers our own node materials for Standard, Physical, Lambert, Phong and Basic with three's material library. They read the flags that exist today from `material.defines`: `KW_PACKED`, `KW_LEAF`, `SPRAYS`, `KW_CLOTH`, `KW_COAT`, `KW_FIGURE`, `KW_DRAINED`, `KW_BANK`, `KW_NO_VIEW`.

**What was done with `onBeforeCompile` is done with `material.kw`**, an object of functions that take and return nodes. Every one is optional:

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

## Same picture

`tools/views.mjs` records the reference views from the WebGL game and compares another set with them, by number and side by side.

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
