// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"runaway-ox-keg",
 size:"stop",
 kind:"Trail clue",
 on:"road",
 name:"Runaway Ox’s Cider Keg",
 x:-29748.75,
 z:2111.71,
 yaw:-3.07458,
 r:15,
 text:"An overturned oak cider keg wedged into the roadside moss, sticky with wasps, while broad cloven hoofprints veer off the road south-southeast into the quiet hardwoods. Chalked on a stave: “Hector drank half the keg and trotted two miles south-southeast into the granite hollow.”",
 props:[
  {"type":"barrels","x":0,"z":0,"a":0.4},
  {"type":"sign","x":2,"z":-1,"a":-0.2},
  {"type":"stones","x":-2,"z":-1,"a":0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"spared-bottles","x":1,"z":1,"y":0.3,"label":"Check the unbroken bottles under the keg","text":"Cradled dry inside the straw packing sit two intact stone bottles of spruce beer, with fresh ox tracks leading two miles south-southeast into the rocky hollow.","give":{"sprucebeer":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"squirrel-cabin",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"Squirrel Cabin",
 x:-27570.76,
 z:3718.76,
 yaw:0.03447,
 r:15,
 text:"A knee-high miniature log cabin notched out of cedar billets, complete with split roof shingles and a condensed-milk-copper chimney, built on a roadside stump for a fiercely territorial red squirrel.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"crates","x":2,"z":-1,"a":0.2},
  {"type":"sign","x":-2,"z":0,"a":0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"squirrel-hoard","x":0,"z":1,"y":0.5,"label":"Peek through the tiny cedar doorway","text":"Alongside a hoard of dried berries sit five shiny coins the red squirrel apparently levied as road toll.","give":{"berries":2,"gold":5}}
 ],
 race:"human",
 roadside:true
},
{
 id:"quoits-shelf",
 size:"stop",
 kind:"Granite pitching court",
 on:"bush",
 name:"Quoits Shelf",
 x:-39075.5,
 z:-15039.16,
 yaw:-1.56246,
 r:22,
 text:"On a flat granite table high in the northern bush, an iron pin stands leaded into a seam with four heavy horseshoes ringed around it. A weathered bench faces the pin.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"stones","x":0,"z":0,"a":0.1},
  {"type":"bench","x":-3.2,"z":0.5,"a":0.3},
  {"type":"lantern","x":2.8,"z":-1.6,"a":0},
  {"type":"sign","x":2.6,"z":1.8,"a":-0.2,"text":"PIN STANDS · NO STEPPING OVER"}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 doings:[
  {"id":"pitch-quoit","do":"vote","x":0,"z":2.2,"shared":true,"label":"Toss a spare horseshoe at the pin","lines":["The iron clangs off the pin and spins flat on the granite. Toss {all} logged on the tally stone.","A lean against the pin on toss {all}. Close enough to argue over till dark."]}
 ],
 finds:[
  {"id":"quoit-iron","x":1,"z":1,"y":0.2,"label":"Lift the loose spare shoe-bar by the bench","text":"Under the moss beside the bench lies a straight bar of forge-ready horseshoe iron.","give":{"bar":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"unfinished-millstone",
 size:"stop",
 kind:"Quarry clearing",
 on:"bush",
 name:"Unfinished Millstone",
 x:-40114.86,
 z:13840.88,
 yaw:1.58392,
 r:22,
 text:"A four-foot grey granite runner-stone rests on timber skids in a high western clearing, dressed three-quarters round before a frost-vein opened straight through the eye.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"stones","x":0,"z":0,"a":0.2},
  {"type":"sawhorse","x":2.6,"z":-1.2,"a":-0.2},
  {"type":"woodpile","x":-2.8,"z":-1.2,"a":0.3},
  {"type":"bench","x":-3,"z":2.2,"a":0.3},
  {"type":"lantern","x":2.6,"z":2.2,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"dresser-tools","x":1,"z":1,"y":0.4,"label":"Gather the mason’s leftover stone and wedge","text":"Left beside the split runner-stone sit a sharp iron wedge and three chunks of fine dressed granite.","give":{"wedge":1,"stone":3}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"wild-apple-cores",
 size:"stop",
 kind:"Bush orchard",
 on:"bush",
 name:"Teamsters’ Apple Grove",
 x:-28803.89,
 z:-11165.89,
 yaw:1.58014,
 r:22,
 text:"A crooked little stand of seedling apple trees grows in a sunny dip far off the main roads, ringed by a weathered rail fence and a split-log bench.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"bench","x":0,"z":1.2,"a":0.1},
  {"type":"fence","x":-2.8,"z":-2.2,"a":0.2},
  {"type":"crates","x":2.8,"z":1.2,"a":-0.2},
  {"type":"lantern","x":-2.6,"z":2.2,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"roadside-apples","x":1,"z":-1,"y":0.5,"label":"Fill a pocket from the low branches","text":"Tart red-streaked wild apples and sweet berries hang thick within easy reach.","give":{"berries":3,"food":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"corduroy-culvert",
 size:"stop",
 kind:"Bush log bridge",
 on:"bush",
 name:"Corduroy Culvert",
 x:-36996.56,
 z:-12518.87,
 yaw:0.01075,
 r:22,
 text:"Peeled cedar logs lie side by side across a damp hollow in the north-west timber, with a heavy skidding chain still hooked over an end sleeper.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"woodpile","x":-1.5,"z":0,"a":0.2},
  {"type":"stones","x":2.6,"z":-1.2,"a":0.1},
  {"type":"sign","x":-2.4,"z":2.2,"a":-0.2,"text":"WATCH THE THIRD LOG"},
  {"type":"flag","x":3.2,"z":2,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"snagged-chain","x":0,"z":1,"y":0.3,"label":"Unloop the greased chain link off the cedar beam","text":"Beside the culvert timber lie a stout bar of chain iron and a copper of axle grease dropped from a sled box.","give":{"bar":1,"grease":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"three-way-mile-rock",
 size:"stop",
 kind:"Roadside milepost",
 on:"road",
 name:"Three-Way Mile-Rock",
 x:-24092.78,
 z:-6538.88,
 yaw:2.99881,
 r:15,
 text:"A pale junction boulder neatly stencilled in red barn paint: “VEILWATER 5 MI / THORNWEIR 7 MI / NOWHERE 0 MI,” with three flat stones set as a resting seat.",
 props:[
  {"type":"stones","x":0,"z":-1,"a":0.1},
  {"type":"sign","x":2,"z":0,"a":-0.2,"text":"Nowhere 0 mi"},
  {"type":"bench","x":-2,"z":1,"a":0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"mile-rock-copper","x":0,"z":1,"y":0.4,"label":"Open the weatherproof copper tucked under the bench","text":"Inside a painted biscuit copper sit dry charcoal kindling and a half-flask of clean lamp oil left for night travelers.","give":{"oil":1,"charcoal":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"cedar-rail-horse",
 size:"stop",
 kind:"Timber clearing",
 on:"bush",
 name:"Cedar Rail-Horse",
 x:-33236.55,
 z:10509.37,
 yaw:-1.5163,
 r:22,
 text:"A split-cedar shaving horse stands knee-deep in pale wood curls in a southern bush opening, beside two tidy stacks of fence rails and a kettle hook.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0.1},
  {"type":"woodpile","x":-2.8,"z":-1.2,"a":0.3},
  {"type":"fence","x":2.8,"z":-1.2,"a":-0.2},
  {"type":"fire","x":-3.2,"z":2.4,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"rail-pegs","x":1,"z":1,"y":0.5,"label":"Untie the bundle of hand-shaved cedar pegs","text":"Bound neatly with bark strips sit three tapered cedar pegs and two clean lengths of split timber.","give":{"peg":3,"wood":2}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"birch-kiln-ring",
 size:"stop",
 kind:"Collier’s clearing",
 on:"bush",
 name:"Birch Kiln Ring",
 x:-25295.13,
 z:11096.49,
 yaw:2.96174,
 r:22,
 text:"A blackened circle of raked turf and flat stones marks where a bush collier burned white birch under sod. Thin woodsmoke still threads up from a corner fire.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"fire","x":-0.6,"z":-1.8,"a":0},
  {"type":"woodpile","x":-3,"z":-2.2,"a":0.3},
  {"type":"barrels","x":2.6,"z":1.2,"a":0.1},
  {"type":"bench","x":-3,"z":2.2,"a":0.3}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"birch-charcoal","x":2,"z":0,"y":0.5,"label":"Scoop from the covered blacksmith’s charcoal cask","text":"Dry, shiny black birch charcoal fills the lidded oak cask, ready for any smithy hearth.","give":{"charcoal":4}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"portage-tube-1",
 size:"stop",
 kind:"Wager starting line",
 on:"shore",
 name:"Amateewakea Start Cleat",
 x:-41520,
 z:-990,
 yaw:0,
 r:15,
 text:"A cedar timing-raft pinned to the west shore of West Arm with a tarnished copper message tube wired to its bow cleat.",
 props:[
  {"type":"raft","x":0,"z":2,"a":0.1},
  {"type":"sign","x":-2,"z":-1,"a":0.1,"text":"Wager Start old"},
  {"type":"stones","x":2,"z":-1,"a":0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"tube-slip-1","x":0,"z":1,"y":0.5,"label":"Unscrew the copper tube on the start cleat","text":"Inside on oiled linen: “old Canoe Wager, Leg 1 of 4. Beat the river cutter out of Amateewakea! Paddle two and a quarter miles east-northeast up the north channel to the cedar canoe yoke for Leg 2.” A cake of spruce gum seals the cap.","give":{"gum":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"piano-crate-reef",
 size:"stop",
 kind:"Stranded harp",
 on:"island",
 name:"Harp Crate Reef",
 x:-40976,
 z:-449,
 yaw:3.53,
 r:16,
 text:"An upright parlour harp sits tilted beside its splintered shipping crate on the bare granite waterline of West Arm. Lake wind hums softly across the open strings.",
 sight:[
  [0,20,18],
  [0,-38,9],
  [0,-16,12]
 ],
 buildings:[],
 props:[
  {"id":"reef-piano","type":"harp","x":0,"z":0,"a":2.95,"tilt":0.14,"open":true},
  {"type":"crates","x":-2.3,"z":0.2,"a":0.35}
 ],
 paths:[
  [0,-5.5,0.2,-1.5,0.55]
 ],
 doings:[
  {"id":"key-bass","do":"play","x":0.75,"z":-1.1,"note":0,"order":1,"sound":"note","label":"Strike the low bass key","lines":["A deep brass note rolls straight across the water and lifts two gulls off the shoal."]},
  {"id":"key-mid","do":"play","x":0,"z":-1.25,"note":4,"order":2,"sound":"note","label":"Strike the middle ivory","lines":["The middle wire answers clean and dry over the lap of the waves."]},
  {"id":"key-high","do":"play","x":-0.75,"z":-1.1,"note":7,"order":3,"sound":"note","flag":"reef-chord","shared":true,"label":"Strike the high treble key","lines":["A bright high chime rings out, slightly sharp from the sun on the water."],"finish":"All three strings catch together in a warm parlour chord across West Arm. The damp bass string settles a quarter-tone truer on visit {all}."}
 ],
 finds:[
  {"id":"piano-bench-pouch","x":-0.95,"z":-0.9,"y":0.5,"label":"Lift the warped lid of the harp keyboard","text":"Inside the felt-lined keybed lie a dry roll of linen cloth and ten silver coins from the Thornweir hall deposit.","give":{"gold":10,"cloth":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"portage-tube-2",
 size:"stop",
 kind:"Portage canoe rest",
 on:"shore",
 name:"Birchbark Carry-Yoke",
 x:-38240,
 z:-2520,
 yaw:1.57,
 r:15,
 text:"A weathered cedar canoe-rest sawhorse beside a patched hull on the north channel narrows, with an oiled birchbark scroll tucked under the crossbeam.",
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0.1},
  {"type":"canoe","x":-2,"z":2,"a":0.3},
  {"type":"sign","x":2,"z":-1,"a":-0.2,"text":"Carry East"}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"tube-slip-2","x":0,"z":1,"y":0.4,"label":"Unroll the birchbark scroll under the canoe yoke","text":"Charcoaled onto pale inner bark: “Leg 2 of 4. You have the wind! Cross West Arm four and a half miles southeast to the mossy lantern islet just over a mile west of Kestrel Ferry, north of Big Cut, for Leg 3. Keep clear of the shoal rock.” A copper of hull grease sits beneath.","give":{"grease":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"pitch-kettle-cove",
 size:"stop",
 kind:"Canoe landing",
 on:"shore",
 name:"Pitch-Kettle Cove",
 x:-35020,
 z:-3020,
 yaw:1.57,
 r:15,
 text:"A sheltered granite pocket on the north shore where a squat black iron pine-pitch kettle rests on three soot-dark flat stones for passing canoe crews patching bark seams.",
 props:[
  {"type":"kettle","x":0,"z":0,"a":0},
  {"type":"stones","x":2,"z":-1,"a":0.2},
  {"type":"woodpile","x":-2,"z":-1,"a":0.3}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"spruce-gum-cakes","x":-1,"z":1,"y":0.3,"label":"Pry up the cooled pitch cakes beside the kettle","text":"Wrapped in dry cedar bark sit three clean cakes of pine spruce-gum and a dollop of tallow grease.","give":{"gum":3,"grease":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"portage-tube-3",
 size:"stop",
 kind:"Channel beacon rock",
 on:"island",
 name:"Channel Lantern Rock",
 x:-33500,
 z:3049,
 yaw:4.71,
 r:15,
 text:"A moss-ringed granite islet north of Big Cut where a storm-glass channel lantern stands beside a watch bench, the final old sprint bearing scratched into its glass chimney.",
 props:[
  {"type":"lantern","x":0,"z":0,"a":0},
  {"type":"bench","x":-2,"z":0,"a":0.15},
  {"type":"stones","x":2,"z":-1,"a":0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"tube-slip-3","x":0,"z":1,"y":0.4,"label":"Read the bearing etched on the lantern glass","text":"Scratched neatly into the smoked glass: “Leg 3 of 4. One sprint left! Swing two and a half miles southwest past Big Cut into Shanty Bay to the pennanted pine islet off the east point. First bow ashore wins.” A flask of spruce cordial waits beside it.","give":{"cordial":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"boom-ring-point",
 size:"stop",
 kind:"Timber-boom point",
 on:"shore",
 name:"Boom-Ring Point",
 x:-29430,
 z:2570,
 yaw:3.53,
 r:15,
 text:"A massive hand-forged iron boom-chain ring leaded deep into shoreline bedrock, rubbed bright as silver by twenty springs of white-pine rafts snubbing round the point.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0.2},
  {"type":"woodpile","x":-2,"z":-1,"a":0.3},
  {"type":"sign","x":2,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"boom-shackle","x":1,"z":1,"y":0.3,"label":"Lift the spare iron toggle beside the granite ring","text":"Beside the leaded eye lie a forged steel bar and a heavy timber-splitting wedge.","give":{"bar":1,"wedge":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"range-boards-point",
 size:"stop",
 kind:"Channel mark",
 on:"shore",
 name:"Range-Boards Point",
 x:-28000,
 z:810,
 yaw:0.39,
 r:15,
 text:"Tall white-and-red painted channel range-boards canted noticeably off plumb since the spring ice-shove, still marking the deep cut into inner West Bay.",
 props:[
  {"type":"sign","x":0,"z":-1,"a":0.1},
  {"type":"lantern","x":2,"z":0,"a":0},
  {"type":"stones","x":-2,"z":0,"a":0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"range-lamp-jug","x":1,"z":1,"y":0.4,"label":"Check the beacon-tender’s locker stone","text":"Sheltered behind the lower range post sit two flasks of beacon oil and a spare cedar pin.","give":{"oil":2,"peg":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"submerged-crib-isle",
 size:"stop",
 kind:"Timber crib islet",
 on:"island",
 name:"Submerged Crib Isle",
 x:-26753,
 z:3221,
 yaw:0.39,
 r:15,
 text:"A half-drowned rock-filled cedar timber crib jutting from a low West Bay shoal, crowned with sun-bleached pine driftwood stacked dry above the waves.",
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.2},
  {"type":"stones","x":-2,"z":-1,"a":0.1},
  {"type":"crates","x":2,"z":0,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"crib-driftwood","x":1,"z":1,"y":0.4,"label":"Gather sound cedar from the bleached crib deck","text":"Three clean lengths of seasoned cedar timber and a coiled hand-line with dried fish wait atop the dry crib stones.","give":{"wood":3,"fish":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"deadman-ferry-post",
 size:"stop",
 kind:"Old ferry landing",
 on:"shore",
 name:"Deadman Ferry Post",
 x:-34525.44,
 z:4072.34,
 yaw:0.39,
 r:15,
 text:"A thick cedar deadman timber iron-bolted into Big Cut bedrock where the first hand-hauled cable ferry tied off thirty years ago before moving upriver to Kestrel Point.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"stones","x":-2,"z":-1,"a":0.2},
  {"type":"sign","x":2,"z":-1,"a":-0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"deadman-wrench","x":1,"z":1,"y":0.4,"label":"Check the oiled pouch wired to the cable bolt","text":"Wrapped against lake spray sit a solid set of rigging tools and a copper of cable grease.","give":{"tools":1,"grease":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"benchmark-disc-1",
 size:"stop",
 kind:"Survey transit point",
 on:"bush",
 name:"The Wager Cairn",
 x:-33817.07,
 z:-11946.32,
 yaw:-1.56649,
 r:15,
 text:"A heavy brass survey disc bolted under a weathered sighting tripod on a high northwest granite crest, ringed by three white quartz cairn stones.",
 props:[
  {"type":"telescope","x":0,"z":0,"a":0.4},
  {"type":"stones","x":-2,"z":-1,"a":0.1},
  {"type":"sign","x":2,"z":-1,"a":-0.2,"text":"NBS old"}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"disc-note-1","x":0,"z":1,"y":0.3,"label":"Read the stamped brass disc beneath the tripod","text":"Scratched round the brass rim: “N.B.S. #1, old. Follow the red burn nearly two miles west-southwest across three ridges to the squared witness stump where the twin pine splits the sky.” Beside it sits an unopened ink flask.","give":{"ink":1,"gold":4}}
 ],
 race:"human",
 roadside:true
},
{
 id:"benchmark-disc-2",
 size:"stop",
 kind:"Witness-tree blaze",
 on:"bush",
 name:"Witness-Tree Blaze",
 x:-35526.35,
 z:-9664.1,
 yaw:0.07983,
 r:15,
 text:"A waist-high squared red-pine witness stump on the northwest burn ridge, axe-blazed on its west face with surveyor scriber marks and a wedged garnet sample.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0.2},
  {"type":"bench","x":-2,"z":1,"a":0.1},
  {"type":"sign","x":2,"z":-1,"a":-0.15,"text":"Twin Pine Blaze"}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"disc-note-2","x":0,"z":1,"y":0.3,"label":"Inspect the scriber cuts in the witness stump","text":"Carved deep into the pitch-sealed face: “N.B.S. #2: Do not trust the needle near the rust iron; drop a mile and a half southwest toward the quiet granite beaver tarn and look for the compass stone.” A bright red garnet crystal rests in the kerf.","give":{"garnet":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"benchmark-disc-3",
 size:"stop",
 kind:"Granite compass stone",
 on:"bush",
 name:"Tarn Compass Ledge",
 x:-37339.4,
 z:-9616.38,
 yaw:-3.13802,
 r:15,
 text:"A broad flat granite slab beside a quiet beaver tarn chiselled with a true-north compass rose and hung with a nail-punched copper tag beside a cold storm lamp.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0.1},
  {"type":"lantern","x":2,"z":0,"a":0},
  {"type":"woodpile","x":-2,"z":-1,"a":0.3}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"disc-note-3","x":0,"z":1,"y":0.3,"label":"Unfold the nail-punched copper tag on the compass stone","text":"Stamped cleanly with a nail punch: “N.B.S. #3: A mile and a third west-by-north past the black spruce hollow, beside my winter core sledge and three pancake stones, lies the clean sample box. H.K.” A smooth lump of soapstone sits beneath.","give":{"soapstone":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"benchmark-cache",
 size:"stop",
 kind:"Prospector’s ore sledge",
 on:"bush",
 name:"H.K.’s Core-Sample Sledge",
 x:-38657.04,
 z:-9778.48,
 yaw:1.58048,
 r:15,
 text:"A stripped winter core-sledge parked beside three flat pancake-stacked granite slabs on a burnt-ridge pond, hiding the waxed canvas sample box from first survey.",
 props:[
  {"type":"sledge","x":-2,"z":0,"a":0.35},
  {"type":"stones","x":0,"z":0,"a":0.2},
  {"type":"crates","x":2,"z":0,"a":-0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"hk-sample-cache","x":1,"z":1,"y":0.4,"label":"Lift the capstone off H.K.’s sample cache","text":"Dry and untouched inside oiled canvas lie three rich chunks of nickel ore, two pink garnets, a forged steel bar, and twenty-five gold coins from old syndicate.","give":{"gold":25,"nickel":3,"garnet":2,"bar":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"canoe-building-bed",
 size:"stop",
 kind:"Canoe-builder’s bed",
 on:"bush",
 name:"Canoe-Building Bed",
 x:-30254.15,
 z:-6484.4,
 yaw:3.1388,
 r:15,
 text:"A flat pine-needle clearing beside a quiet northern tarn ringed with twenty driven white-cedar bending stakes where bush builders shaped birchbark hulls from clear winter trees.",
 props:[
  {"type":"woodpile","x":-2,"z":-1,"a":0.2},
  {"type":"sawhorse","x":2,"z":0,"a":-0.3},
  {"type":"stones","x":0,"z":2,"a":0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"canoe-rib-bundle","x":0,"z":0,"y":0.4,"label":"Gather the seasoned cedar ribs and spruce gum","text":"Left weighted under flat stones sit two clean lengths of split cedar and two cakes of strained spruce gum.","give":{"gum":2,"wood":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"herbalist-stones",
 size:"stop",
 kind:"Herb ledges",
 on:"bush",
 name:"Herbalist’s Drying Ledges",
 x:-26679.07,
 z:-8503.77,
 yaw:-3.0336,
 r:15,
 text:"Broad sun-heated slabs of grey shield rock north of Oakmere ringed with wild white yarrow, pungent juniper brush, and tied cedar herb-drying hurdles.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0.1},
  {"type":"bench","x":-2,"z":1,"a":0.2},
  {"type":"crates","x":2,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"dried-simples","x":1,"z":1,"y":0.4,"label":"Collect the cured herb bundles off the warm ledge","text":"Neatly tied with basswood twine sit crisp bundles of wild yarrow, juniper berries, and willow-bark tea.","give":{"yarrow":3,"juniper":2,"willowtea":1}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"sluice-gate-creek",
 size:"stop",
 kind:"Timber splash dam",
 on:"bush",
 name:"Splash-Dam Sluice",
 x:-33899.09,
 z:13405.27,
 yaw:2.99049,
 r:15,
 text:"A weathered squared-timber log-drive splash dam straddling a rocky tributary above the French River, its iron gate-ratchet still bolted tight to the hemlock sill.",
 props:[
  {"type":"footbridge","x":0,"z":0,"to":[0,5]},
  {"type":"woodpile","x":-2,"z":-1,"a":0.2},
  {"type":"crates","x":2,"z":1,"a":-0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"sluice-iron","x":1,"z":-1,"y":0.4,"label":"Check the river-driver’s iron spike box","text":"Wedged behind the timber sill sit a forged iron log-wedge and two stout oak sluice pegs.","give":{"wedge":1,"peg":2}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"beaver-foot-crossing",
 size:"stop",
 kind:"Beaver-dam crossing",
 on:"bush",
 name:"Beaver-Dam Foot Crossing",
 x:-25601.69,
 z:7532.45,
 yaw:0.13553,
 r:15,
 text:"A broad, solid old beaver dam across a mossy creek south of Thornweir, flanked by gnawed aspen stumps and crowned with two flat-adzed cedar walking poles.",
 props:[
  {"type":"footbridge","x":0,"z":0,"to":[0,5]},
  {"type":"stump","x":-2,"z":-1,"a":0.2},
  {"type":"barrels","x":2,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"crossing-pouch","x":1,"z":1,"y":0.4,"label":"Retrieve the oilskin pouch caught on the cedar pole","text":"Hung dry on a snagged branch sit a copper of healing salve and two clean cakes of spruce gum.","give":{"salve":1,"gum":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-can-two",
 size:"stop",
 kind:"Trail blaze",
 on:"bush",
 name:"Second Copper Cup Birch",
 x:-21371.68,
 z:-8778.73,
 yaw:0.03998,
 r:15,
 text:"A weathered lard pail dangles by baling wire from a lightning-split stump in the yellow-birch bush, stacked stones below it pointing steadily east toward the water.",
 buildings:[],
 props:[
  {"type":"stump","x":0,"z":0,"a":0.2},
  {"type":"stones","x":3,"z":2,"a":-0.3},
  {"type":"woodpile","x":-4,"z":-2,"a":0.7},
  {"type":"lantern","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,-3,0,8,1]
 ],
 finds:[
  {"id":"can-two-clue","x":0,"z":0,"y":0.9,"label":"Reach inside the wired lard pail","text":"Inside a waxed oilcloth scrap lies a charcoal sketch of the bay shore: \"COPPER TWO FOUND. FOLLOW THE GRAVEL CREEK A MILE EAST-NORTHEAST TO THE RED GRANITE POINT WHERE THE BENCH FACES THE OPEN WATER.\" Beside the paper sits a coil of snare wire and two silver coins.","give":{"gold":2,"snare":2}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-mudhen-buoy",
 size:"stop",
 kind:"Washed-up buoy",
 on:"island",
 name:"The Mudhen’s Channel Buoy",
 x:-21660,
 z:185,
 yaw:5.5,
 r:15,
 text:"A scarred white-and-red cedar channel buoy lies wedged high among driftwood boulders on a West Bay islet, its iron mooring ring still tangled in frayed hemp.",
 buildings:[],
 props:[
  {"type":"barrels","x":0,"z":1,"a":0.5},
  {"type":"stones","x":-3,"z":-2,"a":0},
  {"type":"sign","x":3,"z":-1,"a":-0.4}
 ],
 paths:[
  [0,-2,0,24,1.1]
 ],
 finds:[
  {"id":"mudhen-bottle","x":0,"z":1,"y":0.7,"label":"Uncork the glass bottle wired to the buoy ring","text":"Inside is a damp pencil note signed by Captain Angus McLeod: \"TOWING CABLE PARTED OFF THIS SHOAL, OCT 91. SALVAGE WINCH LEFT THREE MILES EAST ON THE MAINLAND POINT ACROSS THE BAY. CHECK THE PAWL-BOX.\" Two dry coins rattle in the glass.","give":{"gold":2,"oil":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-mudhen-winch",
 size:"stop",
 kind:"Salvage winch",
 on:"shore",
 name:"The Parted-Hawser Winch",
 x:-17000,
 z:-570,
 yaw:5.5,
 r:15,
 text:"Heavy oak capstan timbers and rusted iron gearing sit half-sunk in shore gravel where the warping tug Mudhen once tried to haul a grounded log boom free.",
 buildings:[],
 props:[
  {"type":"crates","x":0,"z":0,"a":0.2},
  {"type":"woodpile","x":-4,"z":2,"a":1.1},
  {"type":"stones","x":4,"z":-2,"a":-0.2},
  {"type":"lantern","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,-2,0,28,1.1]
 ],
 finds:[
  {"id":"mudhen-logpage","x":0,"z":0,"y":0.7,"label":"Open the iron pawl-box on the capstan","text":"Folded inside a greasy leather flap is page 14 of the Mudhen’s log: \"HULL STRUCK REEF IN GALE; DRIFTED NEARLY FOUR MILES NORTH-NORTHEAST TO THE STONY ISLET WHERE WE HUNG THE CRACKED FOG-BELL ON DRIFTWOOD POSTS.\" Beneath it lie a heavy iron wedge and bar.","give":{"wedge":1,"bar":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-mudhen-strongbox",
 size:"stop",
 kind:"Sunken payroll cache",
 on:"island",
 name:"White-Oar Shoal",
 x:-11410,
 z:-4685,
 yaw:0.26,
 r:15,
 text:"A bleached white ash oar stands driven upright between two granite slabs on a low outer island, marking a neat pile of flat flagstones above the wave line.",
 buildings:[],
 props:[
  {"type":"stones","x":0,"z":0,"a":0.1},
  {"type":"crates","x":-2,"z":-2,"a":0.5},
  {"type":"barrels","x":2,"z":-2,"a":-0.2},
  {"type":"rowboat","x":-4,"z":3,"a":0.5},
  {"type":"lantern","x":3,"z":1,"a":0}
 ],
 paths:[
  [0,-3,0,30,1.8]
 ],
 finds:[
  {"id":"mudhen-payroll","x":-2,"z":-2,"y":0.6,"label":"Lift the flagstones beneath the white oar","text":"Rusted shut at the hinges but dry inside sits the Mudhen’s iron payroll box: twelve silver coins, spare brass lock-parts, and an unopened bottle of dark ship’s spirit stamped old.","give":{"gold":12,"gunparts":1,"spirit":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-choir-cart",
 size:"stop",
 kind:"Ditched handcart",
 on:"road",
 name:"The Broken Choir Cart",
 x:-13527.85,
 z:2333.71,
 yaw:0.35299,
 r:20,
 text:"A splintered two-wheeled parish handcart lies canted beside the road with a crimson bookmark fluttering from its bent tire. A patient parish carpenter measures the snapped ash axle.",
 sight:[
  [-4,27,18]
 ],
 buildings:[],
 props:[
  {"id":"choir-cart","type":"cart","x":-1.8,"z":12.4,"a":0.55}
 ],
 paths:[
  [-2,14,-3.2,21,0.75]
 ],
 doings:[
  {"id":"spin-wheel","do":"turn","x":-1,"z":13.8,"shared":true,"flag":"cart-wheel-spun","label":"Spin the bent iron-rimmed cart wheel","lines":["The warped spokes click twice, shudder on the cracked hub, and sigh to a halt like an asthmatic pump-organ.","Séraphin wedges a dry cedar shim under the axle; wheel-spin {all} runs half a turn truer before catching.","A loose iron tire rings a flat parish D-minor down the gravel shoulder."],"rain":"Wet ash swells tight in the hub; the wheel groans a quarter-turn and refuses another.","winter":"Frozen mud locks the lower rim solid until someone takes a pry-bar to the ruts."}
 ],
 finds:[
  {"id":"choir-cart-clue","x":-1.8,"z":13.2,"y":0.7,"label":"Read the chalked slate tied to the cart shaft","text":"Brother Cyrille’s hurried hand reads: \"AXLE SNAPPED HAULING THE LATIN HYMNALS! SOME CREATURE OR RASCAL DRAGGED THE CRATE A MILE AND A HALF SOUTH INTO THE BEAVER MEADOW. FOLLOW THE TORN PSALM PAGES!\" A jar of church lamp-oil survived intact.","give":{"oil":2,"cloth":1}}
 ],
 people:[
  {"id":"seraphin","name":"Séraphin Couture","sex":"m","age":54,"craft":"parish wheelwright","looks":"sawdust in his grey eyebrows, ash measuring rule tucked in his belt, leather apron","temper":"patient","day":[[6,"choir-cart","measures snapped axle"],[12,[0.4,12.8],"whittles cedar shim"],[15,"choir-cart","tests bent spokes"],[20,[0.4,12.8],"packs drawknife"]],"lines":{"hello":["Brother Cyrille loaded four hundred pounds of Latin hymnals on a two-hundred-pound axle and blamed the gravel. In front of a monk I can only say tabarnouche.","Good ash breaks clean if you listen to it; this one was singing flat two miles before it snapped.","Leave the cart where she tilts until I cut a proper seasoned hickory spindle. Green wood twists by Tuesday."],"again":["Still waiting on dry hickory. Spin the wheel if you like, she keeps better time than the church clock.","Did you spot any torn psalm pages south of here? Half the vespers blew straight into the alder swamp."],"evening":["Best time to sight a warped rim is low slant light across the spokes."],"rain":["Rain and fresh-split ash are mortal enemies. Stand under the shafts if you want dry shoulders."],"winter":["Snow would have carried those hymnals on runners without snapping a bolt. Wrong season for Latin."],"known":["You have a gentle hand on a bent hub. Half the fellows who stop here try to lift the whole bed by one spoke."],"trouble":["Easy there! One stray shot through that wheel-rim and Brother Cyrille sings from memory till Easter."],"about":["Just up the road stands the cream-yellow Number-Nine Milk Stand where a speckled cow waits for the butter-wagon.","South-west in the bush there is a cold cedar spring box where a bay horse drinks alone every afternoon."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-mile-stone",
 size:"stop",
 kind:"Carved milepost",
 on:"bush",
 name:"The King’s Milepost",
 x:-13137.06,
 z:13982.19,
 yaw:-3.11628,
 r:22,
 text:"A dressed grey granite post stands square in a southern bush opening, carved neatly on its face: STURGEON 7, PARIS 3,640. A rail fence and lantern keep the clearing tidy.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"stones","x":0,"z":1,"a":0},
  {"type":"sign","x":3,"z":1,"a":-0.2,"text":"PARIS 3,640"},
  {"type":"bench","x":-3,"z":0,"a":0.3},
  {"type":"crates","x":-2,"z":-2,"a":0.2},
  {"type":"lantern","x":2,"z":-1,"a":0},
  {"type":"woodpile","x":4,"z":-2,"a":0.3},
  {"type":"fence","x":-5,"z":-3.5,"to":[5,-3.5]}
 ],
 paths:[
  [0,-3,0,14,1.5]
 ],
 doings:[
  {"id":"check-paris","do":"listen","x":0,"z":2.2,"label":"Trace the chiselled numbers on the post","lines":["Deep V-cut lettering, still sharp at the edges. Somebody spent a full week on the zero.","The arrow for Paris points straight into a thicket of alder."]}
 ],
 finds:[
  {"id":"milepost-pocket","x":0,"z":1,"y":0.6,"label":"Inspect the carved niche behind the stone","text":"Someone wedged a travel-worn copper cup behind the granite slab containing three coins and a folded cake of maple oatcakes for whoever still has 3,640 miles to walk.","give":{"gold":3,"oatcakes":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-weigh-beam",
 size:"stop",
 kind:"Timber steelyard",
 on:"bush",
 name:"The Cedar Weigh-Beam",
 x:-21911.07,
 z:11188.11,
 yaw:0.81103,
 r:22,
 text:"A notched hardwood balance beam hangs from a sturdy frame in a quiet southern hollow, with smooth river cobbles stacked by weight underneath for checking fur bales.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0.2},
  {"type":"stones","x":3,"z":2,"a":0},
  {"type":"sign","x":-3,"z":2,"a":0.1,"text":"CHECK YOUR BALE"},
  {"type":"lantern","x":-2.6,"z":-1.5,"a":0}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"weigh-counterweight","x":3,"z":2,"y":0.6,"label":"Check the notched iron scale-weight","text":"Beside the river cobbles rests a spare forged iron bar and a bundle of tanned leather straps left by a freight teamster.","give":{"bar":1,"leather":2}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-trough-frogs",
 size:"stop",
 kind:"Watering trough",
 on:"road",
 name:"Bullfrog Trough",
 x:-21741.95,
 z:-1763.43,
 yaw:0.11203,
 r:20,
 text:"A hollowed white-pine horse trough brims with cold spring water right off the Cache Bay verge. Two plump marsh ducks share the rim with four territorial bullfrogs.",
 sight:[
  [-5,25,18]
 ],
 buildings:[],
 props:[
  {"id":"frog-trough","type":"trough","x":-2,"z":11.6,"a":0.1},
  {"id":"water-hitch","type":"hitch","x":-5,"z":11,"a":0.15}
 ],
 paths:[
  [-2.2,13,-3.6,20,0.7]
 ],
 beasts:[
  {"kind":"duck","x":-0.5,"z":12.4,"n":2,"a":-0.6}
 ],
 doings:[
  {"id":"splash-trough","do":"call","x":-2,"z":13,"sound":"splash","shared":true,"flag":"frogs-roused","label":"Dip a palm into the cold pine trough","lines":["Four deep jug-o-rum bass notes answer from the mossy overflow while both ducks scold you from the rim.","A green throat puffs right under your knuckles; {all} travellers have tried to water a horse here and lost the argument.","Cold ripples spill over the cedar lip and trigger a three-second bullfrog chorus up the ditch."],"rain":"Rain dimples the overflowing pine trough; the frogs sing twice as loud and refuse to yield an inch.","winter":"Clear ice seals the trough two inches thick; no frogs today, only frozen bubbles trapped under the rim."}
 ],
 finds:[
  {"id":"trough-pouch","x":-4.8,"z":11.2,"y":0.6,"label":"Check the bridle pouch hung on the hitch rail","text":"Someone unbuckled a spare leather saddlebag to water a horse and rode off without a packet of oatcakes, sweet juniper sprigs, and two coins.","give":{"gold":2,"oatcakes":1,"juniper":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-grindstone-bend",
 size:"stop",
 kind:"Sharpening clearing",
 on:"bush",
 name:"Grindstone Bend",
 x:-17653.67,
 z:-14370.46,
 yaw:3.0996,
 r:22,
 text:"A foot-treadled sandstone wheel sits bolted to an oak frame in a quiet northern birch grove, with a copper drip-can hung over the rim for passing axe-men.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"grindstone","x":0,"z":0,"a":0.2},
  {"type":"stump","x":-3,"z":1,"a":0},
  {"type":"woodpile","x":4,"z":-2,"a":0.8},
  {"type":"lantern","x":2.6,"z":2.2,"a":0}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"grindstone-tools","x":-3,"z":1,"y":0.7,"label":"Check the waxed canvas tool roll","text":"Wedged in the fork behind the grindstone frame is a neat roll holding a hand file, a jar of tallow grease, and a spare iron wedge.","give":{"tools":1,"grease":2,"wedge":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-bee-bench",
 size:"stop",
 kind:"Roadside apiary",
 on:"road",
 name:"The Honesty Bee-Bench",
 x:-23666.08,
 z:4060.2,
 yaw:3.14159,
 r:18,
 text:"Four whitewashed beehives hum along the sunlit Thornweir verge beside an honesty coin-box and a cedar bench. An unhurried beekeeper watches who counts out fair change.",
 sight:[
  [-14,16,18]
 ],
 buildings:[],
 props:[
  {"id":"hives-west","type":"beehives","x":-6.2,"z":5.3,"a":0.65},
  {"id":"hives-east","type":"beehives","x":-3.8,"z":6.6,"a":0.45},
  {"id":"honesty-sign","type":"sign","x":-7.8,"z":7.6,"a":0.75,"text":"HONEY JAR · LEAVE WHAT IS FAIR"},
  {"id":"bee-seat","type":"bench","x":-2.2,"z":8.2,"a":0.35}
 ],
 paths:[
  [-5.6,7.4,-10.4,12.2,0.7]
 ],
 doings:[
  {"id":"drop-coin","do":"knock","x":-7,"z":8.2,"answer":1,"shared":true,"flag":"honey-paid","label":"Clink a copper into the copper honesty box","lines":["One honest copper rings against the bottom of the copper; the nearest hive steadies into a low golden hum.","That makes {all} fair travellers counted in the copper. Eileen has left a tiny paper crown on the lid for whoever tips double.","A soft metallic chime answers from inside the box; not a single bee rises from the landing board."],"rain":"Rain drums on the copper lid while the bees stay dry inside their cedar roofs.","winter":"Frost rims the coin-slot; inside the quiet white hives the winter cluster barely murmurs."}
 ],
 finds:[
  {"id":"bee-bench-jar","x":-7.4,"z":7,"y":0.7,"label":"Check the sample shelf beside the coin-box","text":"Two neat beeswax cakes and a jar of pale clover honey-sugar sit wrapped in brown paper with a note: \"MIND THE STRIPED LANDLORDS.\"","give":{"sugar":2,"salve":1}}
 ],
 people:[
  {"id":"eileen","name":"Eileen O’Connor","sex":"f","age":58,"craft":"beekeeper","looks":"veiled straw hat pushed back on her shoulders, beeswax-stained cuffs, sharp blue eyes","temper":"dry","day":[[6,"hives-west","checks brood boards"],[11,"bee-seat","renders wax"],[15,"hives-east","counts honey jars"],[20,"bee-seat","listens to hives"]],"lines":{"hello":["Leave what you think clover is worth. The bees never touch a man who pays square and never forget a thumb that cheats the copper.","Stand easy, do not wave your arms. Ten thousand workers have better manners than most horse-traders.","Best honey on the Thornweir road comes off fireweed in August, pale as gin and twice as persuasive."],"again":["Back for another jar? The bees knew your boots before you cleared the ditch.","Copper box came out two pennies ahead since you passed. Somebody must have felt guilty."],"evening":["Once the sun drops behind the pines they fold in for the night and sing like a kettle on low coals."],"rain":["Wet wings keep the girls indoors. Sit on the bench and enjoy the quiet while it lasts."],"winter":["Wrap the hives in tar paper and let them sleep on their own honey till the willows break."],"known":["There walks an honest coin-dropper. Take the back jar, it has the thickest comb."],"trouble":["Put that iron down before you rattle my hives, or you will outrun your own boots to the creek!"],"about":["North on the Cache Bay road four fat frogs have annexed a whole pine horse trough and won’t yield to a single mare.","Down south in the timber a Finnish fellow splits cedar shakes on a shaving-horse clean as paper."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-corduroy-patch",
 size:"stop",
 kind:"Roadworks clearing",
 on:"bush",
 name:"The Half-Laid Corduroy",
 x:-20829.92,
 z:-12818.03,
 yaw:-0.17623,
 r:22,
 text:"Freshly peeled cedar poles lie stacked beside a low hollow near the West Arm ridge where a parish gang knocked off for dinner and never fetched their sawhorse.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"woodpile","x":-2.2,"z":0,"a":0.1},
  {"type":"sawhorse","x":3,"z":1,"a":-0.4},
  {"type":"barrels","x":-4,"z":-3,"a":0},
  {"type":"flag","x":3.4,"z":-2.4,"a":0}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"corduroy-kit","x":3,"z":1,"y":0.7,"label":"Check the road-crew’s dinner bucket","text":"Inside a bright copper pail resting on the sawhorse sit two thick slices of cold venison bannock, timber pegs, and seasoned spruce billets.","give":{"bannock":2,"wood":3,"peg":4}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-milk-stand",
 size:"stop",
 kind:"Cream-can stand",
 on:"road",
 name:"Number-Nine Milk Stand",
 x:-12649.03,
 z:1769.72,
 yaw:1.49594,
 r:20,
 text:"A waist-high cedar milk stand painted cream-yellow waits right at the lane mouth beside a bold hand-lettered board. One speckled dairy cow chews calmly beside the platform.",
 sight:[
  [9,23,18]
 ],
 buildings:[],
 props:[
  {"id":"milk-table","type":"table","x":4,"z":10.6,"a":-0.25},
  {"id":"milk-sign","type":"sign","x":1.4,"z":11.6,"a":-0.15,"text":"STAND NO. 9 · LEAVE CANS RIGHT SIDE UP"}
 ],
 paths:[
  [4.4,12,7.2,18.6,0.7]
 ],
 beasts:[
  {"kind":"cow","x":6.3,"z":9.8,"n":1,"a":-0.9}
 ],
 doings:[
  {"id":"turn-can","do":"turn","x":4.2,"z":12,"shared":true,"flag":"milk-can-turned","label":"Set the overturned copper cream-can upright","lines":["The heavy copper cream-can settles with a bright hollow clank; the speckled cow blinks once and shifts her cud.","Turn {all}: someone already tipped it back upside-down as a joke, and you right it again with a crisp brass chime.","Sunlight flashes cleanly off the scoured copper lid, visible clear down the butter-wagon lane."],"rain":"Rain pings a steady copper tattoo on the upturned bottom before you flip it square.","winter":"Frosty copper sticks a heartbeat to your glove before clicking smartly upright on the frozen planks."}
 ],
 finds:[
  {"id":"milk-stand-note","x":4,"z":11.4,"y":0.9,"label":"Lift the overturned copper cream-can","text":"Under the copper lid sit a fresh paper parcel of warm bannock, a small pot of spruce tonic, and two coins left as change by the creamery driver.","give":{"gold":2,"bannock":2,"tonic":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-ice-saw",
 size:"stop",
 kind:"Winter ice tripod",
 on:"shore",
 name:"The Ice-Harvester’s Tripod",
 x:-15140,
 z:-8930,
 yaw:5.5,
 r:15,
 text:"Three peeled spruce poles lashed in a tripod overlook the quiet north cove, still holding heavy iron ice-tongs and a notched skidway for hauling February lake-blocks ashore.",
 buildings:[],
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0.3},
  {"type":"sledge","x":-4,"z":2,"a":-0.2},
  {"type":"woodpile","x":4,"z":-1,"a":0.5}
 ],
 paths:[
  [0,1,0,24,1.1],
  [0,1,-2.2,1.6,1]
 ],
 finds:[
  {"id":"ice-saw-gear","x":-4,"z":2,"y":0.6,"label":"Check the canvas tool-sack on the ice sledge","text":"Wrapped in dry oiled duck cloth sit a sharpened iron bar, timber wedges, and a copper of tallow grease to keep saws from rusting.","give":{"bar":1,"wedge":1,"grease":2}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-boom-anchor",
 size:"stop",
 kind:"Boom ringbolt",
 on:"shore",
 name:"The Great Boom Ringbolt",
 x:-11400,
 z:-7920,
 yaw:4.45,
 r:15,
 text:"A wrist-thick iron ringbolt driven deep into shore granite once anchored forty thousand drifting pine logs above the Sturgeon mouth, its chain links polished smooth by wave-tug.",
 buildings:[],
 props:[
  {"type":"stones","x":0,"z":1,"a":0},
  {"type":"barrels","x":-3,"z":-1,"a":0.4},
  {"type":"lantern","x":3,"z":2,"a":0}
 ],
 paths:[
  [0,-2,0,24,1.1]
 ],
 finds:[
  {"id":"boom-anchor-stash","x":-3,"z":-1,"y":0.7,"label":"Inspect the riverman’s tarred keg","text":"Stowed high above floodwater sit two coils of spruce gum pitch, iron spikes, and a dry lunch of smoked whitefish.","give":{"gum":2,"spikes":2,"whitefish":1}}
 ],
 race:"gral",
 roadside:true
}
]
