# Caves

Underground caves and abandoned mines lie at their true world coordinates `(x, y, z)` beneath the Lake Nipissing terrain — no teleport, no loading screen, no separate map. One plain description per cave in `shared/caves/<id>.js` drives both server authority and client rendering: a deterministic signed distance field (`shared/caves/stone.js`), a watertight rock mesh built in a worker on approach (`shared/caves/mesh.js`, `src/caves/worker.js`), and exact floor/ceiling `span(x, y, z)` queries shared by walking, falling, crouching, swimming, projectiles, line of sight, and enemies (`shared/caves/ground.js`).

## Files

- `shared/caves/index.js` — registry (`caves`, `caveById`) and spatial lookups (`caveNear`, `caveClear`, `caveCutAt`, `caveMouthSpot`)
- `shared/caves/stone.js` — deterministic SDF and Kuhn-tetrahedra `survey(c)` (`phi`, `span`, lazy per-column cache)
- `shared/caves/mesh.js` — watertight marching tetrahedra using the exact same tetrahedron split as `span()` so visual surfaces and collision agree to within 5 cm
- `shared/caves/ground.js` — shared `hollow`, `air`, `caveStep`, `caveDoorSolid`, `caveSafeSpot`
- `shared/caves/<id>.js` — one default-exported cave plan per cave (e.g. `tally.js`, `westbay.js`)
- `src/caves/cut.js` — updates terrain shader mouth cutouts (`caveCuts`, `caveCutDir`)
- `src/caves/worker.js` — off-thread mesh generation when a player comes within 240 m
- `src/caves/view.js` — Canadian Shield gneiss shader, sculpted mouth rock arches, pools, waterfalls, skylights, lanterns, crystals, props, mist, bats, and outside culling when deep inside
- `output/caves/sounds.txt` — wishlist of additional recorded sounds to be made (never synthesize audio in code)

## Cave description shape

Each file under `shared/caves/<id>.js` exports a plain object:

```js
// Invented. (Or link a real source from docs/ if based on history.)
export default {
 id: 'tally',                  // unique, lower-case with dashes
 name: 'Tally Lake',           // shown on chart and arrival banner
 kind: 'Cave',                 // 'Cave' | 'Old mine' (selects chart icon)
 x: 29284, y: 99.69, z: -12058,// world anchor; y = chart.height(x, z) at anchor
 text: 'One or two short sentences shown on the map and on arrival.',
 bounds: [-16, -20, -40, 18, 5, 6], // local [x0, y0, z0, x1, y1, z1] metres enclosing all geometry + 2 m margin

 mouths: [
  {
   id: 'main',                 // unique within the cave
   kind: 'arch',               // 'arch' (hillside rock arch) | 'sink' (vertical skylight/sinkhole) | 'water' (lake-level entry)
   x: 0, y: 0, z: -2.5,        // local centre of the mouth opening
   dir: [0, -1],               // inward horizontal unit vector [dx, dz] (ignored for 'sink')
   w: 2.4,                     // half-width across the opening (m)
   d: 3.0,                     // half-depth along dir (m)
   floor: [0, -2.8],           // [outerY, innerY] ramp from front lip (s=-d) to inner throat (s=+d)
   h: 3.1,                     // doorway arch clearance height (m)
   brow: 1.8,                  // granite arch thickness above doorway (m)
   seed: 1                     // deterministic boulder/outcrop seed
  }
 ],

 passages: [
  {
   r: 2.3,                     // half-width (m)
   h: 3.4,                     // ceiling height above floor (m)
   shape: 'natural',           // 'natural' | 'mine' (squarer timbered cross-section) | 'crouch' (low squeeze)
   rough: 1,                   // rock wall noise scale (default 1; mine galleries use ~0.35)
   timber: false,              // true to generate mine timber sets along the passage
   path: [[0, -2.4, -4.5], [0, -5.6, -10], [2, -9.5, -18], [5, -12, -25]]
  }
 ],

 rooms: [
  {
   x: 5, y: -12, z: -28,       // local floor centre
   rx: 7, rz: 8,               // horizontal semi-axes (m)
   h: 8,                       // dome/vault height at centre (m)
   shape: 'dome',              // 'dome' | 'vault' | 'stope'
   rough: 1,                   // rock roughness multiplier (default 1)
   wet: .5                     // 0..1 wetness / seepage bias
  }
 ],

 shafts: [
  {
   id: 'sky',                  // vertical shaft (skylight, chimney, or winch shaft)
   x: 8, z: -48,               // local XZ centre
   y0: -22, y1: 14,            // bottom and top local y (y1 > terrain opens to sky)
   r: 4.5,                     // shaft radius (m)
   sky: true                   // true for daylight shaft + night stars; also cuts terrain if y1 > terrain
  }
 ],

 pillars: [
  { x: 3.5, y: -12.5, z: -29, r: 1.15, top: -3.5 } // solid stone column carved back into air
 ],

 levels: [
  { x: 10, y: -6, z: -32, w: 4, d: 8, kind: 'ledge', thick: 1.2 } // 'ledge' (rock shelf in SDF) | 'deck' | 'bridge' (timber)
 ],

 pools: [
  {
   id: 'seep',                 // underground water surface
   x: 5, y: -12.05, z: -29,    // water surface centre & elevation (local)
   rx: 4.5, rz: 4.5,           // horizontal half-extents (m)
   deep: -14,                  // lowest bed y beneath this pool
   clear: true,                // clear dark Shield water vs silty mine water
   drain: '',                  // optional state flag in w.caves[id] that drains this pool
   drainedY: null              // water elevation once drained (null = fully dry)
  }
 ],

 falls: [
  { x: -16, y0: -22.5, y1: -8, z: -60, w: 3.2, dir: [1, 0] } // waterfall ribbon, spray & sound
 ],

 lamps: [
  { id: 'wick', kind: 'lantern', at: [1.3, -4.6, -9], lit: true, take: true }, // take:true supplies a lantern if player has none
  { id: 'hall', kind: 'lantern', at: [3.2, -11.4, -26.5], lit: true },         // lit lamps stay lit for everybody for 1 game day
  { id: 'camp1', kind: 'camp', at: [0, -12, -28], lit: true },                 // warm ground campfire
  { id: 'fungus', kind: 'foxfire', at: [-2, -10, -20], r: 1.2 },               // faint green glow on damp timber
  { id: 'ky1', kind: 'crystal', at: [9.2, -9.8, -28], color: 0x5aa8ff, r: 1.4 }// blue kyanite / quartz cluster that answers your lamp
 ],

 ladders: [
  { id: 'rope1', kind: 'rope', x: 8, z: -30, y0: -12, y1: -5, top: [9.5, -30], yaw: 1.57 } // 'rope' | 'ladder'
 ],

 doors: [
  { id: 'seam', kind: 'blast', at: [0, -14, -40], w: 2.6, h: 3.2, dir: [0, -1], need: 'powder' } // 'blast' | 'gate' | 'timber'
 ],

 rails: [
  { id: 'main', path: [[0,-8,-12],[0,-8,-44]], cart: { at: 0, seats: 2, brake: true } }
 ],

 lifts: [
  { id: 'winch', x: 0, z: -20, y0: -26, y1: -8, w: 2.4, d: 2.4 }
 ],

 pumps: [
  { id: 'sump', at: [4, -16, -24], drains: 'flooded' }
 ],

 boats: [
  { id: 'skiff', kind: 'skiff', at: [2, -22.5, -42], yaw: .4 }
 ],

 things: [
  { id: 'box', kind: 'chest', at: [6.8, -11.9, -30.5], label: 'Open the birch box', text: '...', give: { gold: 4 }, once: 'player' }
 ],

 people: [
  { id: 'watch', role: 'bandit', name: 'Lookout', at: [0,-8,-20], patrol: [[0,-8,-20],[0,-8,-30]],
    weapon: 'musket', lamp: true, hp: 60, lines: { idle: ['...'], alert: ['...'] } }
 ],

 beasts: [
  { kind: 'bats', at: [0, 2.2, -1], dusk: true, n: 12 }
 ],

 texts: [
  { id: 'post', kind: 'sign', at: [-2.8, 0, 2.4], yaw: .25, title: 'Tally Lake', text: '...' }
 ],

 approach: {
  path: [[0, 12], [0, 5], [0, .5]], // local [x,z] trodden entry trail cleared of trees & brush
  stones: [[.9, 9.5], [-.7, 7.2], [.8, 4.9], [-.6, 2.6], [.5, .6]], // optional trail markers
  mist: true,                        // cool draught of mist drifting from the mouth
  echo: { size: .45, wet: .4 }       // room reverb size (0..1) and drip rate (0..1)
 }
}
```

## Coordinates, SDF, and collision

- All geometry inside a cave file is in local metres relative to `(c.x, c.y, c.z)` with `+X` east, `+Y` up, `+Z` south — identical to world axes.
- The SDF grid samples at `0.5 m` spacing over `c.bounds`. Values are positive in air, negative in solid rock, quantized to non-zero `Int16` (`1024` per metre).
- Each `0.5 m` cube is split into the 6 Kuhn tetrahedra along the `(0,0,0) -> (1,1,1)` body diagonal. `mesh.js` triangulates the zero-isosurface on these exact tetrahedra, and `stone.js`'s `span(x, y, z)` intersects a vertical ray against the exact same piecewise-linear field. Floor and ceiling heights therefore match the rendered triangles directly, even across multi-level rooms and overhanging ledges.
- Columns are evaluated lazily and cached per `(i, j)` in a `WeakMap` keyed by cave definition, keeping server tick cost negligible when nobody is near a cave.
- `mouths` cut through the terrain height field in both physics (`caveCutAt`) and the terrain fragment shader (`caveCuts` / `caveCutDir`). Every edge of a mouth's terrain cut must be covered by the mouth's rock arch and flanking boulders so no seam or floating undergrowth is visible from either side.

## World placement rules

- `reserveAt(x, z)` must return `''` everywhere within 60 m of the cave bounds. Never place a cave near a reserve, cemetery, rock painting, or sacred site.
- Keep mouths at least 90 m from existing sites and settlements, 500 m from town gates, off road surfaces (at least 6 m from road edges), and clear of bandit camps in `shared/clearings.js`.
- Invented caves must be marked `// Invented.` at the top of the file. Real historical references must cite `docs/` or a link in a comment.
- Game text follows `COMMON.md`: concrete, short, no em dashes, no filler.

## Authoring tips

- Give every mouth at least `2.5 m` of vertical drop inside its first `6 m` so the passage passes cleanly under the hillside before opening into larger rooms.
- Keep `bounds[4]` at least `2 m` above the highest terrain point over any mouth or skylight shaft.
- Never build a uniform grey tube: vary passage width and floor elevation, add bends that reveal a dramatic silhouette (a column, waterfall, skylight, or distant lamp), and pair wet floors with warm lantern light and cool daylight bounce from openings.
- List any new audio recordings you want in `output/caves/sounds.txt` (one per line with a short description). Never synthesize sound in code.
