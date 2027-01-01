// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"stop-manitou-kiln-rim",
 size:"stop",
 kind:"Ruined trial lime-pit",
 on:"island",
 name:"Collapsed Lime Pit",
 x:25315,
 z:-4045,
 yaw:4.19,
 r:15,
 text:"The overgrown stone ring of an earlier old trial lime-kiln on Manitou’s eastern shoulder, sweet with wild white clover and old forged iron pokers.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"woodpile","x":3,"z":-1,"a":0.3},
  {"type":"crates","x":-3,"z":2,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"kiln-poker","x":-2,"z":2,"label":"Pull iron bar from the ash rim","text":"Wedged between collapsed quarry stones are three dressed limestone slabs and a straight wrought-iron kiln poker.","give":{"stone":3,"bar":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-canoe-rollers",
 size:"stop",
 kind:"Portage landing rollers",
 on:"shore",
 name:"Cedar Canoe Rollers",
 x:17465,
 z:4675,
 yaw:2.88,
 r:15,
 text:"Six bark-peeled cedar logs pegged parallel up a smooth granite landing so freight canoes can be rolled out of the chop without bruising their birchbark.",
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.1},
  {"type":"canoe","x":3,"z":2,"a":-0.2},
  {"type":"fire","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"pitch-pots","x":2,"z":1,"label":"Collect spare canoe pitch","text":"Left on a flat stone beside the rollers sit two cakes of strained spruce-gum canoe pitch and three dry cedar repair slats.","give":{"gum":2,"wood":3}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-buoy-graveyard",
 size:"stop",
 kind:"Storm-washed spar buoys",
 on:"shore",
 name:"The Buoy Graveyard",
 x:15595,
 z:4110,
 yaw:1.05,
 r:15,
 text:"A crooked heap of storm-broken cedar channel buoys, faded red marker flags, and rusted anchor links tossed high above the autumn wrack line.",
 props:[
  {"type":"flag","x":0,"z":0,"a":0.2},
  {"type":"woodpile","x":-3,"z":1,"a":-0.3},
  {"type":"barrels","x":3,"z":1,"a":0.4}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"buoy-canvas","x":0,"z":1,"label":"Salvage canvas flags and iron","text":"Cut free from the broken spars are two sturdy lengths of red signal cloth, an iron counterweight bar, and sound dry cedar.","give":{"cloth":2,"bar":1,"wood":2}},
  {"id":"arch-anchor-cache","x":3,"z":1,"reach":3.2,"label":"Unlock the hollow red spar buoy with Brass Key No. 4","needs":"chain-strider-story","shut":"A stout brass padlock stamped ARCH NO. 4 seals the hollow end of this red spar buoy. The key must still be out on the lake along the chain.","take":"chain-strider-key","keep":"chain-strider-deed","flag":"chain-strider-buoy-solved","text":"Brass Key No. 4 clicks clean in the salt-caked padlock. Inside the hollow cedar spar sit Ezra Hobb’s forged shore-anchor shackle, the Provincial Commission’s eleven-year back-pay copper, and a Pre-Signed Commission Delivery Receipt stamped DELIVERED TUESDAY eleven years ago.","give":{"gold":24,"oil":2,"spirit":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-alligator-winch",
 size:"stop",
 kind:"Capstan scow haul-out",
 on:"shore",
 name:"Alligator Winch Landing",
 x:25575,
 z:12650,
 yaw:2.36,
 r:15,
 text:"Deep twin wire-cable grooves polished into lakeside granite where a capstan scow winched itself overland between timber bays.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"crates","x":3,"z":1,"a":-0.2},
  {"type":"barrels","x":-3,"z":1,"a":0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"winch-box","x":3,"z":1,"label":"Open the deckhand’s wrench box","text":"Tucked behind the anchor stump sits a wooden box holding two pots of heavy cable grease and a forged iron wrench set.","give":{"grease":2,"tools":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-picnic-island",
 size:"stop",
 kind:"Shaded picnic islet",
 on:"island",
 name:"Sunday Picnic Point",
 x:13565,
 z:4270,
 yaw:0.79,
 r:15,
 text:"A mossy cedar islet near Callander Bay with a weathered plank table, a blackened copper tea-kettle, and lovers’ initials carved into the bench.",
 props:[
  {"type":"table","x":0,"z":0,"a":0.1},
  {"type":"bench","x":0,"z":2,"a":0.1},
  {"type":"fire","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"picnic-basket","x":0,"z":1,"label":"Peek inside the wicker hamper","text":"Left snug beneath an oilcloth cover on the table are two sweet bannocks, a punnet of wild berries, and a cool bottle of spruce beer.","give":{"bannock":2,"berries":2,"sprucebeer":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-fish-weigh-beam",
 size:"stop",
 kind:"Lakeshore weigh-beam",
 on:"shore",
 name:"Sturgeon Weigh-Beam",
 x:11102,
 z:4720,
 yaw:1.83,
 r:15,
 text:"A forked cedar fish-rack and notched stone counterweights stand right above the water where lake buyers weigh sturgeon off the pointer-boats.",
 sight:[
  [0,22,14],
  [0,-16,12]
 ],
 props:[
  {"id":"rack","type":"fishrack","x":0,"z":0.2,"a":0.1},
  {"id":"barrels","type":"barrels","x":2.8,"z":0.8,"a":0.2},
  {"id":"stones","type":"stones","x":-2.8,"z":0.6,"a":-0.3}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 doings:[
  {"id":"weigh-stone","do":"measure","x":0,"z":1.1,"y":1,"shared":true,"label":"Hang the forty-pound counterweight stone on the rack","flag":"weighed-beam","lines":["The cedar cross-pole bows an inch and holds true. Checked by {all} buyers along the south shore.","Drying herring turn slowly in the breeze off the water."]},
  {"id":"chalk-tally","do":"vote","x":2.8,"z":0.8,"y":0.8,"label":"Chalk a catch weight on the ice-barrel rim","needs":"weighed-beam","shut":"Test the balance beam with the counterweight first before marking the barrel.","lines":["You chalk an honest tally beside six bold claims that grow ten pounds heavier every July.","Rupert squints at your figures and nods once."]}
 ],
 finds:[
  {"id":"weigh-catch","x":2.8,"z":1.2,"label":"Check the cold ice-barrel","text":"Packed in damp cedar shavings inside the side barrel lie three firm lake fish and a strip of alder-smoked sturgeon.","give":{"fish":3,"spitfish":1}}
 ],
 people:[
  {"id":"gendron","name":"Rupert Gendron","sex":"m","age":69,"craft":"retired river-driver","looks":"calico shirt, brass watch chain, bright darting eyes","temper":"rambling","day":[[6,"rack","checks hooks"],[11,"stones","watches water"],[16,"barrels","packs ice"],[19,"stones","packs pipe"]],"lines":{"hello":["Good dry cedar holds twice what green pine will.","Good dry cedar holds twice what green pine will."],"again":["Back down at the weigh-rack! I was just telling a mink about the spring of ninety-one when the ice went out overnight and we lived on smoked whitefish for four days, or maybe it was five.","Give the cross-pole a pull if you want to see it balanced."],"evening":["Lake goes glassy right at six. You can hear an oarlock half a mile off the point."],"rain":["Rain never bothered a lake buyer. You were wet to the elbows by seven in the morning anyway."],"winter":["Ice locks the shoal tight in January. Good spearing out past the drop-off if you carry a spud."],"known":["Saw you chalking the ice-barrel. Honest weight too, for once."],"trouble":["Steady now. Put that away before you slip on wet fish scales."],"about":["Everybody talks about tow barges, only a pointer-boat still brings the cleanest sturgeon right up to the gravel.","Mind the stone weights there! In eighty-seven we hauled a hundred-and-twelve-pound sturgeon onto this very cedar pole, though the boat belonged to my brother-in-law who later bought a cheese factory near Three carts and lost his hat in the vat, which reminds me, are the boats out past the point?"]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-net-barking-kettle",
 size:"stop",
 kind:"Net-tanning cauldron",
 on:"shore",
 name:"Net-Barking Kettle",
 x:11880,
 z:4855,
 yaw:2.09,
 r:15,
 text:"A massive cast-iron cauldron set on fieldstones, stained deep mahogany from boiling hemlock-bark tan-liquor to keep cotton gill-nets from rotting.",
 props:[
  {"type":"kettle","x":0,"z":0,"a":0},
  {"type":"nets","x":3,"z":2,"a":-0.3},
  {"type":"woodpile","x":-3,"z":1,"a":0.2}
 ],
 paths:[
  [0,0,0,6,1.1]
 ],
 finds:[
  {"id":"tan-bark","x":-2,"z":1,"label":"Gather peeled hemlock bark","text":"Neatly bundled beside the cold cauldron are two dry stacks of hemlock bark and two rolls of sturdy cotton mending twine.","give":{"hemlock":2,"cloth":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-skiff-ribs",
 size:"stop",
 kind:"Half-built skiff stocks",
 on:"island",
 name:"Cedar Skiff Ribs",
 x:9180,
 z:4820,
 yaw:3.4,
 r:15,
 text:"The graceful white-cedar skeleton of an unfinished eighteen-foot skiff perched high on wooden stocks atop a breezy island knoll, smelling faintly of resin.",
 props:[
  {"type":"rowboat","x":0,"z":0,"a":0.2},
  {"type":"sawhorse","x":-3,"z":2,"a":0.4},
  {"type":"woodpile","x":3,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"skiff-pegs","x":-2,"z":2,"label":"Collect boatbuilder’s trimmings","text":"Left in a canvas apron over the sawhorse are two cakes of spruce gum, two copper-tipped cedar pegs, and three straight planking strips.","give":{"wood":3,"gum":2,"peg":2}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-clay-drain-tile",
 size:"stop",
 kind:"Ditcher’s tile stack",
 on:"bush",
 name:"Stacked Drain Tiles",
 x:8274.67,
 z:-16223.66,
 yaw:-1.51414,
 r:15,
 text:"Four neat rows of red Claybank terracotta drain tiles hauled to the edge of a cedar swale and abandoned when the ditcher snapped his spade.",
 props:[
  {"type":"crates","x":0,"z":0,"a":0.1},
  {"type":"stones","x":3,"z":1,"a":-0.2},
  {"type":"cart","x":-3,"z":2,"a":0.3}
 ],
 paths:[
  [0,0,0,6,1.1]
 ],
 finds:[
  {"id":"ditcher-tools","x":-2,"z":2,"label":"Check the abandoned handcart","text":"Under the burlap cover on the handcart sit three dressed tiles of kiln-fired stone and a serviceable iron ditching tool.","give":{"stone":3,"tools":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-bear-clawed-cedar",
 size:"stop",
 kind:"Bear-clawed honey tree",
 on:"bush",
 name:"Bear-Clawed Cedar",
 x:12653.54,
 z:19540.79,
 yaw:0.03225,
 r:15,
 text:"A towering hollow red cedar raked eight feet up with fresh black-bear claw marks above a torn wild honey cavity still humming with stray bees.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"stones","x":2,"z":2,"a":0.4},
  {"type":"woodpile","x":-3,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"wild-comb","x":0,"z":1,"label":"Scoop untouched honeycomb","text":"Deep inside the narrow upper crack sit two clean cakes of wild sugar comb, bright bush berries, and a lump of clear cedar gum.","give":{"berries":2,"sugar":2,"gum":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-sleigh-runners",
 size:"stop",
 kind:"Parked timber sleigh",
 on:"bush",
 name:"Winter Sleigh Runners",
 x:15413.25,
 z:-19690.76,
 yaw:2.96761,
 r:15,
 text:"A pair of nine-foot iron-shod winter logging runners propped off the damp moss on birch skids, oiled and waiting patiently for December snow.",
 props:[
  {"type":"sledge","x":0,"z":0,"a":0.1},
  {"type":"woodpile","x":3,"z":2,"a":-0.2},
  {"type":"barrels","x":-3,"z":1,"a":0.3}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"sleigh-shoe","x":-2,"z":1,"label":"Inspect the runner grease tub","text":"Beside the propped sledge sit a spare iron shoe bar, a pot of runner grease, and three seasoned ash cross-bars.","give":{"wood":3,"bar":1,"grease":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-charcoal-stack",
 size:"stop",
 kind:"Hardwood charcoal pit",
 on:"bush",
 name:"Smouldering Charcoal Pit",
 x:15566.67,
 z:19567.36,
 yaw:-1.27753,
 r:15,
 text:"A turf-capped hardwood charcoal mound breathes thin blue wisps of sweet maple smoke into the clearing.",
 sight:[
  [0,22,14]
 ],
 props:[
  {"id":"mound","type":"fire","x":0,"z":0,"a":0,"scale":1.3},
  {"id":"wood","type":"woodpile","x":-3,"z":-0.8,"a":0.25},
  {"id":"barrels","type":"barrels","x":3,"z":-0.8,"a":-0.15}
 ],
 paths:[
  [0,-2,0,10,1.2]
 ],
 doings:[
  {"id":"hear-coal","do":"listen","x":0,"z":1.2,"y":0.6,"label":"Listen for maple snapping under the turf cap","flag":"heard-charcoal","lines":["A soft steady tick-tick rises through the warm sod. Slow, even heat without a single open flame.","Sweet blue maple smoke curls past your sleeve and smells like an autumn bakehouse."]},
  {"id":"turn-plug","do":"turn","x":-2.2,"z":1.6,"y":0.6,"label":"Ease the lower wooden draft plug a finger-width","needs":"heard-charcoal","shut":"Listen to the mound first; Ephraim never touches a vent blind.","lines":["The thin blue plume steadies straight up through the birch. Ephraim lets out a long breath.","Warm ash settles inside the vent with a dry hiss."]}
 ],
 finds:[
  {"id":"charcoal-sacks","x":3,"z":0,"label":"Take cooled charcoal sacks","text":"Stacked downwind on dry birch skids sit four tight burlap sacks of crisp blacksmith’s charcoal and two dry billets.","give":{"charcoal":4,"wood":2}}
 ],
 people:[
  {"id":"keddy","name":"Ephraim Keddy","sex":"m","age":58,"craft":"charcoal burner","looks":"soot-streaked cheekbones, scorched wool vest, anxious eyes on the smoke","temper":"worried","day":[[6,"mound","checks vents"],[11,"wood","stacks maple"],[16,"mound","pats turf"],[19,"barrels","tests sacks"]],"lines":{"hello":["Watch your step near the skirt! One hole in the sod lets in a gust of west air, and six cords of good hard maple turn to white ash before supper.","Blue smoke means sweet coal. Yellow smoke means trouble. Right now it looks a hair too pale to me."],"again":["Oh, thank heavens, only a traveller. I thought the wind had shifted round south and opened the lower draft.","Four days into a seven-day burn and I have not slept two straight hours since Monday."],"evening":["Night air cools the crust and makes cracks show up by firelight. Hardest watch of all."],"rain":["A gentle drizzle helps seal the turf, though a cloudburst washes my clay patches right off."],"winter":["Winter burns run cleaner in still frost, only my feet freeze waiting on the vents."],"known":["You have a gentle hand with that draft plug. Smoke went straight back to clean blue."],"trouble":["Keep that back from the mound! Last thing I need is a kicked clod."],"about":["Blacksmiths in Callander complain if one billet comes out half-charred, yet none of them will sit up four nights watching sod."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-abandoned-bee-yard",
 size:"stop",
 kind:"Woodland apiary",
 on:"bush",
 name:"Cedar Bee-Yard",
 x:11598.14,
 z:-15321.26,
 yaw:0.06298,
 r:15,
 text:"Three weathered whitewashed beehives set in a sunny raspberry clearing where wild clover blooms knee-high beside an old cedar windbreak.",
 props:[
  {"type":"beehives","x":0,"z":2,"a":0},
  {"type":"beehives","x":-2,"z":1,"a":0.15},
  {"type":"fence","x":0,"z":-2,"a":0.05},
  {"type":"bench","x":3,"z":1,"a":-0.4},
  {"type":"barrels","x":2,"z":3,"a":0.2},
  {"type":"lantern","x":-1,"z":4,"a":0}
 ],
 paths:[
  [0,-3,0,8,1.6]
 ],
 finds:[
  {"id":"apiary-wax","x":0,"z":2,"label":"Lift the spare honey super","text":"Inside the clean top super sit three jars of golden clover honey-sugar and a copper of beeswax healing salve.","give":{"sugar":3,"salve":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-wolf-snare-post",
 size:"stop",
 kind:"Bounty trapper’s post",
 on:"bush",
 name:"Bounty Snare Post",
 x:11080.23,
 z:19671.12,
 yaw:-0.01764,
 r:15,
 text:"A notched tamarack trail post hung with coiled wire snares and a rain-faded copper notice advertising the Crown’s five-silver wolf bounty.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"trap","x":2,"z":2,"a":0.4},
  {"type":"hides","x":-3,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"bounty-snares","x":2,"z":1,"label":"Untie spare snare coils","text":"Hanging dry beneath the bounty notice are two coiled steel wire snares and a cured brush-wolf pelt.","give":{"snare":2,"pelt":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-corduroy-sink",
 size:"stop",
 kind:"Sunken muskeg corduroy",
 on:"bush",
 name:"Sunken Corduroy Causeway",
 x:13590.55,
 z:19817.79,
 yaw:-0.16515,
 r:15,
 text:"An old logging-road corduroy of peeled cedar poles half-swallowed by black tamarack bog, with a lashed supply box resting high on a dry stump.",
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.1},
  {"type":"stump","x":3,"z":1,"a":0},
  {"type":"crates","x":3,"z":2,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"bog-supply","x":3,"z":2,"label":"Unlash the stump supply box","text":"Kept well clear of the muskeg sit two waxed twists of beef pemmican, a copper of lamp oil, and a hardwood wedge.","give":{"pemmican":2,"oil":1,"wedge":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-sawyers-lunch-rock",
 size:"stop",
 kind:"Loggers’ noon rock",
 on:"bush",
 name:"Sawyers’ Tea Rock",
 x:15196.89,
 z:-17067.79,
 yaw:-3.026,
 r:15,
 text:"A flat sun-warmed granite boulder ringed by three sawn pine stools and a soot-blackened copper tea-pail hung from an iron branch hook.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"fire","x":2,"z":2,"a":0},
  {"type":"kettle","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"lunch-tin","x":0,"z":1,"label":"Check the copper lunch-box","text":"Weighted down with a pebble against camp-robber jays are two fresh bannocks, two bundles of willow tea, and an oatcake.","give":{"bannock":2,"willowtea":2,"oatcakes":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-split-rail-corner",
 size:"stop",
 kind:"Old claim fence corner",
 on:"bush",
 name:"Boundary Rail Corner",
 x:24224.12,
 z:-11689.45,
 yaw:-1.57815,
 r:15,
 text:"A lonely zig-zag corner of hand-split cedar rails marking a forgotten old homestead claim, now waist-high in chokecherry and blooming yarrow.",
 props:[
  {"type":"fence","x":0,"z":0,"a":0.2},
  {"type":"fence","x":2,"z":2,"a":1.7},
  {"type":"stump","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"fence-herbs","x":0,"z":1,"label":"Gather berries and yarrow","text":"Growing thick in the sunny fence angle are ripe wild berries, two bunches of flowering yarrow, and sound cedar rails.","give":{"berries":2,"yarrow":2,"wood":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-herbalist-rack",
 size:"stop",
 kind:"Wild herb drying frame",
 on:"bush",
 name:"Root-Digger’s Drying Rack",
 x:11545.18,
 z:20219.14,
 yaw:-1.50965,
 r:15,
 text:"A tidy lashed spruce frame tucked in a dry pine draw, hung with fragrant bunches of wild yarrow, juniper tips, and stripped willow bark.",
 props:[
  {"type":"fishrack","x":0,"z":0,"a":0},
  {"type":"crates","x":-3,"z":1,"a":0.3},
  {"type":"fire","x":3,"z":2,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"dried-herbs","x":0,"z":1,"label":"Take cured herb bundles","text":"Tied neatly with cedar bast are two bundles each of dried yarrow, bitter willow bark, and crushed juniper berries.","give":{"yarrow":2,"willow":2,"juniper":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-deadfall-trigger",
 size:"stop",
 kind:"Unset marten deadfall",
 on:"bush",
 name:"Old Marten Deadfall",
 x:13110.99,
 z:19796.07,
 yaw:0.04409,
 r:15,
 text:"A clever figure-four cedar-log deadfall trap propped safely under a low spruce bough, left unbaited for the summer with spare snare twine.",
 props:[
  {"type":"trap","x":0,"z":0,"a":0.2},
  {"type":"woodpile","x":-3,"z":1,"a":0.4},
  {"type":"stump","x":3,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"trap-kit","x":0,"z":1,"label":"Collect spare trap triggers","text":"Carved and waxed in a bark pouch beside the log are a ready deadfall trigger set, a snare wire, and dried venison bait.","give":{"deadfall":1,"snare":1,"meat":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-cordwood-tally",
 size:"stop",
 kind:"Roadside cordwood stack",
 on:"road",
 name:"Cordwood Tally Post",
 x:22267.89,
 z:-15844.18,
 yaw:1.56232,
 r:15,
 text:"Two squared four-foot cordwood stacks beside the Salt-Rook bush road, chalked with a homesteader’s tally marks and an honest-man’s copper box.",
 props:[
  {"type":"woodpile","x":-2,"z":0,"a":0},
  {"type":"woodpile","x":2,"z":0,"a":0},
  {"type":"sign","x":0,"z":2,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"cordwood-box","x":0,"z":2,"label":"Check the tally post box","text":"Beside four split seasoned hardwood billets sit four stray silver coins left by an honest teamster for extra kindling.","give":{"wood":4,"gold":4}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-cheese-box-stack",
 size:"stop",
 kind:"Creamery roadside stand",
 on:"road",
 name:"Cheese-Box Drop",
 x:23028.98,
 z:-12704.6,
 yaw:-3.09304,
 r:15,
 text:"A roadside staging platform of empty bent-elm cheese boxes waiting for the Claybank creamery dray, smelling warmly of cheddar and clean oat straw.",
 props:[
  {"type":"crates","x":0,"z":0,"a":0.1},
  {"type":"barrels","x":3,"z":1,"a":-0.2},
  {"type":"bench","x":-3,"z":1,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"dray-parcel","x":0,"z":1,"label":"Inspect the wrapped dray parcel","text":"Tucked inside a spare cheese hoop are two crisp oatcakes, a small bannock, and a clean yard of unbleached cheesecloth.","give":{"oatcakes":2,"bannock":1,"cloth":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-mileage-stone",
 size:"stop",
 kind:"Chiseled granite milepost",
 on:"road",
 name:"Callander Road Milepost",
 x:28398.99,
 z:9604.11,
 yaw:1.48989,
 r:15,
 text:"A chiseled grey granite milepost reading BOOMHEAD 4 M / CALLANDER 9 M, paired with a cedar bench where winter mail-carriers unstrap their packs.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"bench","x":3,"z":1,"a":-0.2},
  {"type":"sign","x":-2,"z":1,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"carrier-pouch","x":3,"z":1,"label":"Check beneath the cedar bench","text":"Left behind by a hurried mail courier sit a packet of willow tea, a stick of trail pemmican, and a half-bottle of lantern oil.","give":{"willowtea":1,"pemmican":1,"oil":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-cedar-salt-lick",
 size:"stop",
 kind:"Roadside ox salt-lick",
 on:"road",
 name:"Cedar Salt-Lick Box",
 x:28298.19,
 z:6909.04,
 yaw:-3.05485,
 r:15,
 text:"A shingled cedar salt-box sits licked smooth as marble between two birches, guarded by a bold white goat.",
 sight:[
  [0,20,12]
 ],
 props:[
  {"id":"box","type":"trough","x":0,"z":0,"a":0.15},
  {"id":"hitch","type":"hitch","x":-2.8,"z":-0.8,"a":0.15},
  {"id":"stones","type":"stones","x":2.8,"z":-0.8,"a":0.3}
 ],
 beasts:[
  {"kind":"goat","x":2.4,"z":0.9,"a":-1.1,"r":0.7,"n":1,"coat":"cream","size":1.2}
 ],
 paths:[
  [0,-1,0,12,0.8]
 ],
 doings:[
  {"id":"scatter-salt","do":"feed","x":0,"z":0.9,"y":0.6,"label":"Brush loose salt into the cedar trough","flag":"fed-salt-lick","lines":["The white goat trots straight over, sniffs your knuckles, and licks the corner dry in three swipes.","Coarse grey salt crystals crunch under the goat’s chin while birch leaves rustle overhead."]},
  {"id":"listen-birch","do":"listen","x":-2.5,"z":1.2,"label":"Stand still and listen to the birch edge","needs":"fed-salt-lick","shut":"Refresh the salt trough first before waiting for the bush to settle.","lines":["Soft hooves pause just behind the second alder screen, waiting for you to walk on.","Only wind in the white bark and the goat contentedly chewing a wild aster."]}
 ],
 finds:[
  {"id":"lick-bundle","x":-2.4,"z":-0.4,"label":"Check the teamster’s hitch-bag","text":"Hanging from the hitch-post peg is a dry canvas nosebag holding salted game meat, a folded deer hide, and a soothing poultice.","give":{"meat":1,"hide":1,"poultice":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-mail-box-tree",
 size:"stop",
 kind:"Roadside post-box pine",
 on:"road",
 name:"The Mail-Box Pine",
 x:24732.18,
 z:-13790.97,
 yaw:-1.51912,
 r:15,
 text:"A weathered copper post-box bolted five feet up a towering roadside red pine where north-shore trappers drop stamped letters for the passing rail courier.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0.1},
  {"type":"stump","x":2,"z":2,"a":0},
  {"type":"crates","x":-2,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"post-box","x":0,"z":1,"label":"Open the copper mail-box","text":"Inside sits a small inkwell for trappers without pens, a clean cloth envelope wrap, and five coins left to cover postage east.","give":{"ink":1,"cloth":1,"gold":5}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-broken-hayrake",
 size:"stop",
 kind:"Abandoned roadside hayrake",
 on:"road",
 name:"Broken Wooden Hayrake",
 x:25749.58,
 z:-10792.09,
 yaw:-1.51859,
 r:15,
 text:"An upturned horse-drawn dump-rake resting on the grassy verge after snapping three iron teeth, its wooden seat box still latched tight.",
 props:[
  {"type":"cart","x":0,"z":0,"a":0.3},
  {"type":"woodpile","x":3,"z":1,"a":-0.2},
  {"type":"fence","x":-3,"z":1,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"rake-seat","x":0,"z":1,"label":"Open the hayrake seat box","text":"Inside the seat box sit two pots of harness grease, a spare wrought-iron tine bar, and a roll of tough harness leather.","give":{"bar":1,"grease":2,"leather":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-log-scale-stump",
 size:"stop",
 kind:"Timber scaler’s test stump",
 on:"road",
 name:"The Scaler’s Stump",
 x:28437.63,
 z:7358.63,
 yaw:1.52735,
 r:15,
 text:"A broad flat white-pine stump painted with concentric board-foot rings where timber scalers check their brass measuring rules before walking into the bush.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"sawhorse","x":3,"z":1,"a":-0.3},
  {"type":"woodpile","x":-3,"z":1,"a":0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"scaler-pegs","x":0,"z":1,"label":"Gather brass tally pegs","text":"Driven loosely into the sapwood ring are two brass tally pegs alongside a seasoned ironwood wedge and dry pine blocks.","give":{"wood":2,"peg":2,"wedge":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-ferry-bell-post",
 size:"stop",
 kind:"Shore-turnoff signal bell",
 on:"road",
 name:"Goose-Bay Bell Post",
 x:28681.31,
 z:6575.35,
 yaw:1.5508,
 r:15,
 text:"A white-painted cedar post at the lake turnoff hung with an iron triangle and striker, rung by travellers wanting a skiff rowed over from the cove camps.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"lantern","x":2,"z":1,"a":0},
  {"type":"bench","x":-2,"z":1,"a":0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"bell-post-tin","x":2,"z":1,"label":"Check the signal lantern copper","text":"Tucked beneath the signal lantern sit a spare oil flask, a pocket dram of warming spirit, and three coins left for the boatman.","give":{"oil":1,"spirit":1,"gold":3}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"portage-tag-one",
 size:"stop",
 kind:"Surveyor’s brass tag",
 on:"shore",
 name:"Brass Tag Number One",
 x:38060,
 z:-480,
 yaw:-1.57,
 r:16,
 text:"A weathered cedar post stands on the dry eastern rim of the carry flats where canoes once came off Nipissing. A stamped brass survey tag hangs from an iron spike, pointing north into the pines.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"stones","x":-2,"z":-1,"a":0.4},
  {"type":"canoe","x":3,"z":6,"a":0.3}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"tag1","x":0,"z":1,"y":0.9,"label":"Read Brass Tag #1","text":"Stamped \"old HEIGHT-OF-LAND LINE, STATION 1.\" Scratched beneath in neat compass script: \"Pace just under two miles north to the notched white pine above the alder draw. Tag Two holds the ridge bearing.\"","give":{"gold":2,"peg":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"portage-tag-two",
 size:"stop",
 kind:"Surveyor’s brass tag",
 on:"bush",
 name:"The Notched White Pine",
 x:38145.93,
 z:-3610.59,
 yaw:1.56857,
 r:16,
 text:"A broad white pine stump and blazed trunk mark the old portage turn above the carry bog. Someone wired a copper biscuit lid over the blaze to keep snow off the surveyor’s brass tag.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0.2},
  {"type":"sign","x":2,"z":-1,"a":-0.3},
  {"type":"woodpile","x":-3,"z":-2,"a":0.5}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"tag2","x":0,"z":1,"y":0.8,"label":"Lift the copper lid over Tag #2","text":"Brass Tag #2 reads: \"STATION 2, TWO HUNDRED FEET ABOVE NIPISSING. Turn north-northeast up the granite saddle a mile and a half to the boulder cairn. Keep your dry boots on.\" A pencil stub and two silver shillings sit in the hollow.","give":{"gold":3,"charcoal":2}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"portage-tag-three",
 size:"stop",
 kind:"Surveyor’s brass tag",
 on:"bush",
 name:"Height-of-Land Cairn",
 x:39091.05,
 z:-6377.94,
 yaw:1.73217,
 r:16,
 text:"A mossy pyramid of fieldstone crowns the narrow height-of-land saddle where rainwater splits between Lake Nipissing and the capital River. Brass Tag #3 gleams beneath the capstone.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"bench","x":-3,"z":2,"a":0.4},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"tag3","x":0,"z":1,"y":0.7,"label":"Slide out Brass Tag #3","text":"Brass Tag #3 is stamped deep: \"STATION 3, SUMMIT DIVIDE. Final cache buried under the leaning birch on Trout Lake shore, a mile and a half north-northeast where the red gneiss meets the shingle.\"","give":{"gold":4,"soapstone":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"portage-survey-cache",
 size:"stop",
 kind:"Surveyor’s cache",
 on:"shore",
 name:"Surveyor’s Birch Cache",
 x:38950,
 z:-7900,
 yaw:2.09,
 r:16,
 text:"Flat shingle meets clear Trout Lake water beside an first survey tripod leg and a ring of blackened hearthstones. Half-buried under dry birch roots sits a soldered copper transit box.",
 props:[
  {"type":"woodpile","x":-3,"z":-2,"a":0.2},
  {"type":"crates","x":1,"z":-2,"a":-0.2},
  {"type":"barrels","x":3,"z":-1,"a":0},
  {"type":"stones","x":-2,"z":0,"a":0.3},
  {"type":"bench","x":-1,"z":3,"a":0.15},
  {"type":"fire","x":2,"z":2,"a":0},
  {"type":"lantern","x":3,"z":1,"a":0},
  {"type":"stump","x":-4,"z":3,"a":0}
 ],
 paths:[
  [0,-4,0,14,2.4],
  [-4,0,4,0,4.5],
  [-3,2,4,2,3.5]
 ],
 finds:[
  {"id":"cache","x":1,"z":-1,"y":0.4,"label":"Pry open old transit box","text":"Inside, wrapped in oiled flannel: a brass plumb bob, three uncut Shield garnets, a set of fine surveyor’s dividers and twelve gold crowns left as a wager for whoever finished the line.","give":{"gold":12,"garnet":3,"tools":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"parasol-clue-one",
 size:"stop",
 kind:"Sketching club plaque",
 on:"shore",
 name:"First Sketching Plaque",
 x:34575,
 z:-6300,
 yaw:-1.05,
 r:16,
 text:"A driftwood bench faces the wide North Bay sweep with a painted copper plaque bolted to the backrest. Old Ladies’ Sketching Club left it here after a windy afternoon with watercolours.",
 props:[
  {"type":"bench","x":0,"z":0,"a":0},
  {"type":"easel","x":3,"z":1,"a":-0.3},
  {"type":"sign","x":-3,"z":1,"a":0.2}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"plaque1","x":0,"z":1,"y":0.7,"label":"Read the copper sketching plaque","text":"\"CLUE I: Walk or row three miles southeast down the sand to the striped easel post staring at the Three Sisters. Bring a parasol and leave your husband at the hotel.\" A half-stick of spruce gum is wedged behind the bolt.","give":{"gold":2,"gum":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"parasol-clue-two",
 size:"stop",
 kind:"Sketching club plaque",
 on:"shore",
 name:"The Striped Easel Post",
 x:37125,
 z:-1800,
 yaw:0,
 r:16,
 text:"A cedar post striped in faded blue and white paint leans beside a weathered folding easel overlooking the Three Sisters rocks. A brass envelope is nailed to the crossbar.",
 props:[
  {"type":"easel","x":0,"z":0,"a":0.1},
  {"type":"sign","x":-2,"z":2,"a":0.2},
  {"type":"stones","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"plaque2","x":0,"z":1,"y":0.9,"label":"Open the brass envelope","text":"Written in violet ink: \"CLUE II: Follow the shore nearly three miles southeast into Callander Bay until you spy a blue willow teacup wired to a cedar post. Mrs. MacLeod insists it is not litter.\"","give":{"gold":3,"ink":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"parasol-clue-three",
 size:"stop",
 kind:"Sketching club plaque",
 on:"shore",
 name:"Teacup on a Cedar Post",
 x:40450,
 z:1275,
 yaw:0,
 r:16,
 text:"A chipped blue-and-white china teacup hangs upside down on a tall cedar stake at the edge of Callander Bay. A neat little pebble arrow on the gravel aims straight out across the water.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"stones","x":1,"z":3,"a":0},
  {"type":"bench","x":-3,"z":-1,"a":0.3}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"plaque3","x":0,"z":1,"y":1,"label":"Peek inside the china teacup","text":"A folded card tucked inside the rim reads: \"CLUE III: Row a mile and three-quarters southwest to the dry granite cove on McPherson Island. Our wicker hamper waits out of the raccoons’ reach. First one there gets the cordial!\"","give":{"gold":3,"berries":2}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"parasol-picnic-hamper",
 size:"stop",
 kind:"Picnic treasure",
 on:"island",
 name:"The Lost Picnic Hamper",
 x:38965,
 z:3635,
 yaw:0.26,
 r:16,
 text:"A flat granite shelf on the dry lee of McPherson Island holds a strapped wicker hamper wedged beneath an overturned cedar tea-crate, out of reach of every gull and squirrel on Callander Bay.",
 props:[
  {"type":"crates","x":0,"z":0,"a":0.2},
  {"type":"table","x":2,"z":2,"a":-0.1},
  {"type":"bench","x":-2,"z":2,"a":0.3},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"hamper","x":0,"z":1,"y":0.6,"label":"Unbuckle the wicker picnic hamper","text":"Inside, miraculously dry: two corked bottles of juniper cordial, a copper of blueberry grunt, a lace handkerchief monogrammed \"H.P.\" and ten gold sovereigns from the Ladies’ Sketching Club prize kitty.","give":{"gold":10,"cordial":2,"grunt":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"milk-can-one",
 size:"stop",
 kind:"Stray milk can",
 on:"road",
 name:"Milk Jug Number One",
 x:42708.64,
 z:12750.8,
 yaw:0.34945,
 r:16,
 text:"A dented five-gallon creamery can sits wedged upside down on a roadside cedar rail post near the Wasi culvert. White chalk covers the copper shoulder in hasty, furious capitals.",
 props:[
  {"type":"fence","x":-4,"z":2,"to":[4,2]},
  {"type":"barrels","x":1,"z":0,"a":0.2},
  {"type":"sign","x":-3,"z":0,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1.2]
 ],
 finds:[
  {"id":"can1","x":1,"z":1,"y":0.7,"label":"Read the chalk note on Milk Can #1","text":"\"BESSIE BOLTED AT THE CULVERT WHEN A GROUSE FLUSHED. LOST FOUR CANS AND MY WAGES POUCH. FOLLOW THE ROAD TWO AND A HALF MILES WEST-SOUTHWEST TO THE BUTTER-PADDLE STONE., signed Tom.\" Two brass pennies sit on the lid.","give":{"gold":2,"oatcakes":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"milk-can-two",
 size:"stop",
 kind:"Stray milk can",
 on:"road",
 name:"The Butter-Paddle Stone",
 x:38414.27,
 z:5711.18,
 yaw:0.09431,
 r:16,
 text:"A second bright copper milk can balances on a flat roadside boulder beside a wooden butter-paddle jammed upright in the turf, its handle aimed northwest toward the South Shore sand.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"barrels","x":2,"z":0,"a":-0.2},
  {"type":"stump","x":-3,"z":-1,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"can2","x":2,"z":1,"y":0.7,"label":"Check the note tucked under Milk Can #2","text":"Pencil on brown butcher paper: \"MARE TURNED OFF THE ROAD HERE HEADING TWO MILES NORTHWEST FOR THE SOUTH SHORE BEACH GRASS. ONE CAN STILL FULL OF CREAM IF THE SKUNKS HAVEN’T FOUND IT.\" A jar of clover honey sits safe inside.","give":{"gold":3,"maple":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"milk-can-three",
 size:"stop",
 kind:"Stray milk can",
 on:"shore",
 name:"Hoofprints in the Grass",
 x:34025,
 z:4375,
 yaw:-1.57,
 r:16,
 text:"Deep iron-shod hoofprints churn the dry beach grass above the South Shore waterline where a runaway creamery mare skidded to a stop, shed her third copper can, and trotted west into the pines.",
 props:[
  {"type":"barrels","x":0,"z":0,"a":0.4},
  {"type":"stones","x":-3,"z":2,"a":0},
  {"type":"woodpile","x":3,"z":-2,"a":-0.3}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"can3","x":0,"z":1,"y":0.6,"label":"Inspect Milk Can #3 in the sand","text":"Scratched into the lid with a horseshoe nail: \"BESSIE DRANK FROM THE LAKE AND WENT A MILE AND A HALF SOUTHWEST INTO THE CEDARS. LEFT HER COLLAR BELL ON A STUMP.\" A clean leather strap lies coiled beside the can.","give":{"gold":3,"leather":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"milk-can-four",
 size:"stop",
 kind:"Stray milk can",
 on:"bush",
 name:"Bessie’s Apology Stump",
 x:31382.89,
 z:5104.36,
 yaw:-1.53082,
 r:16,
 text:"A fourth dented milk can sits buckled with a broken harness rein to a mossy cedar stump deep in the South Shore bush. A brass harness bell hangs cheerfully from a low branch overhead.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"barrels","x":2,"z":1,"a":0.1},
  {"type":"crates","x":-2,"z":-1,"a":0.3},
  {"type":"lantern","x":0,"z":2,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"can4","x":0,"z":1,"y":0.7,"label":"Reach into the hollow under Milk Can #4","text":"Wedged dry inside the milk can is Tom’s leather creamery coin-pouch with eleven gold crowns and a note added later by Hamish McAllister: \"Mare walked home by herself for supper. Finder keeps the stray-can bounty.\"","give":{"gold":11,"bannock":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"crown-milepost-zero",
 size:"stop",
 kind:"Roadside milepost",
 on:"road",
 name:"Three-Distance Milepost",
 x:29238.98,
 z:-12538.24,
 yaw:1.51912,
 r:16,
 text:"A square wagon road-cedar milepost overlooks the high road west of Corvenne with three conflicting charcoal distances scratched over each other: 14 MILES, 11 MILES, and TOO FAR IN RAIN.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"stones","x":-2,"z":-1,"a":0.2},
  {"type":"bench","x":3,"z":-1,"a":-0.3}
 ],
 paths:[
  [0,-2,0,10,1.2]
 ],
 finds:[
  {"id":"milepost","x":0,"z":1,"y":0.8,"label":"Check the copper matchbox wired to the post","text":"Inside the dry copper box sit two dry spruce matches, a carpenter’s pencil, and a folded tally betting three crowns on the real distance to Corvenne.","give":{"gold":3,"charcoal":1}}
 ],
 race:"human",
 roadside:true
}
]
