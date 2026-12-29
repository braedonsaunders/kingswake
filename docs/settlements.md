# Settlements

Settlements across Lake Nipissing are authored as plain data in five region files under `shared/settle/`, planned into standard site records by `shared/settle/kit.js`, rendered on approach by `src/settle/`, and checked by `tools/settle.mjs`.

## Files

- `shared/settle/farWest.js` (Region A, `x < -24000`)
- `shared/settle/west.js` (Region B, `-24000` to `-11000`)
- `shared/settle/middle.js` (Region C, `-11000` to `8000`)
- `shared/settle/east.js` (Region D, `8000` to `26000`)
- `shared/settle/farEast.js` (Region E, `x > 26000`)
- `shared/settle/index.js` exports `regions`, `places`, `placeById`, `settleSites`, `allJobs`
- `shared/settle/kit.js` turns each place into a `shared/sites.js` plan and computes villager positions and talk trees
- `src/settle/index.js`, `buildings.js`, `props.js`, `life.js` build distant stand-ins, close-up meshes, interiors, people, and beasts
- `tools/settle.mjs` validates all regions or a single region

Each region file has `export default [ place, ... ]`.

## Place shape

```js
{
 id: 'alder-landing',       // unique, lower-case with dashes
 size: 'village',           // village | cluster | camp | stop
 kind: 'Fishing village',   // plain words, shown on the map
 on: 'shore',               // shore | road | bush | island | river
 name: 'Alder Landing',
 x: -20110, z: 3310, yaw: .6, r: 60, // +Z of the local plan is front; r covers everything built
 text: 'One or two sentences shown on arrival.',
 buildings: [
  {id: 'store', type: 'store', x: 0, z: -8, a: 0, name: 'Lunn & Daughter', paint: 0x77543a, seed: 3, open: true}
 ],
 props: [
  {id: 'jetty', type: 'jetty', x: 0, z: 18, to: [0, 32]},
  {type: 'canoe', x: 4, z: 12, a: 1.2}
 ],
 paths: [[0, 0, 0, 22, 1.2]], // [x0, z0, x1, z1, halfWidth]; at least one reaches road, trail or landing
 beasts: [{kind: 'hen', x: 3, z: 2, n: 5}],
 people: [{
  id: 'ada', name: 'Ada Lunn', sex: 'f', age: 52, trade: 'storekeeper',
  looks: 'stout, grey plait, ink on both cuffs', temper: 'dry',
  day: [[6, 'jetty', 'mends nets'], [9, 'store', 'keeps'], [19, 'store', 'sits'], [22, 'home']],
  home: 'store',
  lines: {
   hello: ['...'], again: ['...'], evening: ['...'], rain: ['...'],
   winter: ['...'], known: ['...'], trouble: ['...'], about: ['...']
  },
  trade: {sells: {bannock: 2}, buys: {whitefish: 3}}
 }],
 finds: [
  {id: 'tin', x: 2, z: -3, y: .8, label: 'Open the biscuit tin', text: '...', give: {gold: 2}}
 ],
 jobs: []
}
```

### Coordinates and seating

- Local coordinates `(x, z)` rotate by `yaw` around `(place.x, place.z)` with `+Z` facing the front.
- `seatSettle` in `shared/settle/kit.js` runs once during `decodeAtlas` and seats `place.y`, every building's ground pad, floors, solids, rooms, jetties, finds, and marks onto real terrain height. Authors do not need to hard-code `y` unless placing a find on a table or shelf (where `f.y` is height above the floor or ground).
- Buildings with `open: true` get walkable floors, doorway openings, roofed interior darkness, and interior furnishings. Otherwise the door is closed and the building is a solid exterior volume. `tent`, `bigtent`, `leanto`, and `bandstand` default to open. `lookout` gets a climbable deck and ladder marks.

## Building types

All 28 types with default `(w, d, h)` in metres (any building may override `w`, `d`, `h`, `ridge`, `door`, `porch`, `paint`, `seed`, `style`, `open`, `name`):

- Dwellings: `cabin`, `house`, `hut`, `bunkhouse`, `cookhouse`, `inn`
- Trade & civic: `store`, `chapel`, `school`, `depot`, `station`, `bandstand`, `lookout`
- Work & farm: `smithy`, `barn`, `stable`, `mill`, `sugarshack`, `smokehouse`, `icehouse`, `cellar`, `henhouse`, `privy`
- Shore & camp: `boathouse`, `netshed`, `tent`, `bigtent`, `leanto`

`boathouse` and `netshed` are marked `shore: true` so they can sit near the waterline without raising a land pad into the lake.

## Prop types

All 39 types (give any prop an `id` if a person's `day` schedule refers to it):

`canoe`, `rowboat`, `nets`, `fishrack`, `fire`, `woodpile`, `sawhorse`, `well`, `garden`, `fence`, `cart`, `sledge`, `barrels`, `crates`, `trough`, `hitch`, `bench`, `table`, `washing`, `sign`, `lantern`, `grindstone`, `stump`, `beehives`, `scarecrow`, `swing`, `pump`, `flag`, `jetty`, `footbridge`, `stones`, `raft`, `trap`, `hides`, `kettle`, `still`, `telescope`, `easel`, `piano`.

`jetty` and `footbridge` require `to: [x, z]` in local coordinates and produce walkable decking. `fence` accepts `to: [x, z]` to span a run of rail fencing.

## Beasts

All 10 kinds: `horse`, `ox`, `cow`, `sheep`, `goat`, `pig`, `hen`, `duck`, `dog`, `cat`.

Optional fields: `n` (count, 1..20), `a` (facing), `r` (roam radius), `coat` (dog/horse coat index), `size` (dog scale).

## People, schedule, talk, trade, finds

- `day` is an array of `[hour, target, activity]`, sorted by hour (`0..24`). `target` is `'home'`, a building `id`, a prop `id`, or `[x, z]` in local coordinates.
- Between 21:00 and 05:30 at `'home'`, or during heavy rain, villagers shelter indoors. Inside a closed building they stay out of sight until morning or clear weather; inside an `open: true` building they remain reachable inside.
- `lines` keys: `hello` (first visit), `again` (returning), `evening`, `rain`, `winter`, `known` (returning traveller who knows the place), `trouble`, `about`. All game text must avoid em dashes (`—`) and never repeat lines from other settlements or `shared/landPlaces.js`.
- `trade.sells` and `trade.buys` map valid `cargoKeys` (when a person both has an occupation and buys/sells, put the occupation in `craft` or `role` so it is not overwritten by the `trade` object; if they do not buy/sell, `trade: 'innkeeper'` works as a string). from `shared/goods.js` (including meals and medicines) to positive crown prices. Innkeepers (home is `inn` or `trade` mentions inn) automatically offer a bed until morning.
- `finds` are awarded once per traveller (`once: 'player'`) via `p.tales` on the server. `give` keys must be `'gold'` or valid `cargoKeys`.

## Extending with one-off meshes

To register a bespoke building or prop renderer for a landmark without changing the core files, call `registerBuilding(type, fn)` or `registerProp(type, fn)` from `src/settle/index.js`.

## Validation

Run before committing any region file:

```sh
node tools/settle.mjs          # validate all five regions
node tools/settle.mjs west     # validate one region (farWest|west|middle|east|farEast or A..E)
```

The validator checks schema, region x-bounds, reserves (`reserveAt`), distances (90 m from sites and other settlements, 500 m from town gates, 6 m from road edges, clear of bandit camps), water/flood elevation and slope under every building, building overlaps, foot reachability from `paths` into every `open: true` building, valid goods/animals, text rules (no em dashes, no duplicates vs other places or `shared/landPlaces.js`), and job/step cross-references. It prints one plain line per fault and exits 0 when clean.
