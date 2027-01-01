// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"sandy-drift-arch",
 size:"stop",
 kind:"Pine-root arch",
 on:"bush",
 wild:true,
 name:"Pine-Drift Arch",
 x:3450,
 z:9000,
 yaw:2.618,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Two bleached red-pine root knees propped into a clean arch on a granite knoll, weighted at the base with river cobbles.",
 props:[
  {"id":"arch","type":"woodpile","custom":"south-root-arch","x":0,"z":0,"a":0},
  {"id":"cobbles","type":"stones","x":-2,"z":1,"a":0.2},
  {"id":"seat","type":"bench","x":-3,"z":-1,"a":0.5}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-3,-1,0.9],
  [0,0,2,2,0.9]
 ],
 finds:[
  {"id":"berrytin","x":-2,"z":1,"y":0.6,"label":"Lift the blue enamel copper in the root hollow","text":"Packed dry under the curved roots: a pail of sweet ridge blueberries, two bannocks wrapped in wax paper, and a polished garnet pebble.","give":{"berries":3,"bannock":2,"garnet":1}}
 ],
 doings:[
  {"id":"stack-cobble","do":"sign-on","x":-1.4,"z":1.2,"y":0.7,"feet":32,"sound":"stone","label":"Wedge a river cobble under the pine arch","lines":["You tuck a smooth pale pebble snug against the bleached knee. Cobbles steadying the arch: {feet}."],"again":["Another flat stone locks in without a wobble; the old root knees look good for twenty more winters. Count: {feet}."],"flag":"arch-stacked"},
  {"id":"rest-arch","do":"sit","x":-3,"z":-1,"y":0.48,"a":0.5,"needs":"arch-stacked","shut":"Set one cobble against the bleached pine roots first.","label":"Sit beside the pine root arch","lines":["Sun-warmed granite and dry pine resin rise off the knoll while the wind combs soft through the jack-pines."],"again":["You rest your shoulders against the rough bench; a cedar waxwing drops onto the arch and tilts its crest."],"night":["Low embers blink orange beneath the pale curved roots while crickets keep slow time among the rock."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"ice-saw-trestle",
 size:"stop",
 kind:"Winter saw trestle",
 on:"bush",
 wild:true,
 name:"Ice-Saw Trestle",
 x:5700,
 z:9000,
 yaw:0.524,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A heavy timber sawhorse bolted to flat granite, racked with a six-foot steel ice-saw hauled up from the winter ponds.",
 props:[
  {"id":"trestle","type":"sawhorse","custom":"south-ice-saw","x":0,"z":0,"a":0},
  {"id":"locker","type":"crates","x":-2,"z":-1,"a":0.3},
  {"id":"greasecask","type":"barrels","x":3,"z":1,"a":-0.2},
  {"id":"blocks","type":"woodpile","x":2,"z":-2,"a":0.5}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2,-1,0.9]
 ],
 finds:[
  {"id":"icegear","x":-2,"z":-1,"y":0.7,"label":"Open the winter crew locker","text":"Wrapped in greased flannel against rust sit a sharp iron bar, two wooden wedges, and a copper of stout winter salve for cracked hands.","give":{"bar":1,"wedge":2,"salve":1}}
 ],
 doings:[
  {"id":"ring-saw","do":"ring","x":0,"z":1.1,"y":0.9,"sound":"metal","label":"Thrum the six-foot ice-saw blade","lines":["A low cold shiver runs the full length of the heavy steel, ringing like a frozen pond settling at dusk."],"again":["The wide toothed blade holds its pitch longer this time, humming straight into the granite shelf. Tests counted: {all}."],"winter":["In frost the steel sings high and clear, eager for twenty-inch blue lake ice."],"flag":"saw-rung"},
  {"id":"oil-teeth","do":"turn","x":-1.2,"z":0.4,"y":0.8,"sound":"saw","needs":"saw-rung","shut":"Test the steel blade first to hear whether frost has cracked it.","label":"Wipe the saw teeth with tallow rag","lines":["You draw the greased flannel down both rows of wide teeth; dull grey steel brightens clean against the pines."],"again":["Every tooth shines dry and dark with tallow, ready whenever February brings the sleigh crews back."]}
 ],
 race:"gral",
 roadside:true
},
{
 id:"iron-cairn-vane",
 size:"stop",
 kind:"Sheet-iron wind vane",
 on:"island",
 name:"Iron Cairn Vane",
 x:1656,
 z:-2430,
 yaw:5.24,
 r:15,
 text:"A granite cairn on the rocky island point holds a sheet-iron pike that swings with every change of wind off the lake.",
 sight:[
  [0,22,8],
  [0,-18,8]
 ],
 props:[
  {"id":"vane","type":"sign","custom":"pike-vane","x":0,"z":0,"a":0},
  {"id":"bench","type":"bench","x":-2.8,"z":-0.4,"a":0.4}
 ],
 paths:[
  [0,-4,0,6,0.8]
 ],
 doings:[
  {"id":"spin-vane","do":"turn","x":0,"z":1.2,"y":1.1,"label":"Spin the sheet-iron pike into the wind","flag":"spun-iron-vane","lines":["The copper pike shrieks twice, swings three quarters round, and locks dead into the west breeze.","Rust flakes off the spindle and blows straight out across the channel."]},
  {"id":"sit-cairn","do":"sit","x":-2.8,"z":-0.4,"label":"Sit on the leeward bench and watch the iron pike","needs":"spun-iron-vane","shut":"Spin the sheet-iron pike first so you can tell which breeze holds.","lines":["The iron fish settles nose-into the lake chop while whitecaps comb the gravel shoal below.","From the bench you can read every squall line crossing the south channel."]}
 ],
 finds:[
  {"id":"vanetin","x":0,"z":1,"y":0.7,"label":"Reach into the stone collar under the vane","text":"A grease-proof tobacco copper holds two lumps of native iron ore, a brass fishhook kit, and a slip reading \"Grease the spindle if you value your ears.\"","give":{"ore":2,"grease":1,"gold":2}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"net-drying-reels",
 size:"stop",
 kind:"Island net reels",
 on:"island",
 name:"Net-Drying Reels",
 x:-6600,
 z:-5760,
 yaw:3.14,
 r:15,
 sight:[
  [0,44,14]
 ],
 text:"A pair of tall wooden net-drying wheels creaking gently in the Cache Bay breeze, festooned with hand-whittled cedar floats and lead sinkers.",
 props:[
  {"id":"reels","type":"nets","custom":"net-drying-reels","x":0,"z":0,"a":0},
  {"id":"casks","type":"barrels","x":-4.3,"z":1.5,"a":-0.2},
  {"id":"boat","type":"canoe","x":3.6,"z":4.8,"a":0.5}
 ],
 paths:[
  [0,2.2,0,18,0.8],
  [0,2.2,-2.4,1.6,0.8],
  [-2.4,1.6,-4.3,1.5,0.8]
 ],
 finds:[
  {"id":"reelbasket","x":-4.3,"z":1.5,"y":0.7,"label":"Search the net-mender’s willow basket","text":"Neatly coiled beside two bone netting shuttles are heavy linen cord, three dry whitefish packed in coarse salt, and two silver coins.","give":{"cloth":1,"whitefish":3,"gold":2}}
 ],
 doings:[
  {"id":"crank-reels","do":"turn","x":-2.4,"z":1.6,"y":0.9,"sound":"creak","label":"Turn the net-drying reel","lines":["The tall spoked drums groan into motion, lifting damp linen mesh and rattling a line of dry cedar floats in the island wind."],"again":["The oiled cedar axle turns easier on the second round, shaking silver lake spray off the lower lead sinkers. Turns lent: {all}."],"rain":["Wet twine hangs heavy on the spokes; the reels heave half a circle and settle with a long wooden sigh."],"flag":"reels-turned"},
  {"id":"mend-mesh","do":"measure","x":-4.3,"z":1.5,"y":0.7,"needs":"reels-turned","shut":"Give the twin reels a turn first to bring the torn seam down.","label":"Check the cedar floats and mesh","lines":["Every cedar float carries the same small burnt notch, and the mended pocket holds clean against a pull."],"again":["Dry linen smells of pine pitch and Cache Bay weed; the net is ready for the evening set."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"lonely-bay-boathook",
 size:"stop",
 kind:"Cleft pike-pole",
 on:"bush",
 wild:true,
 name:"Lonely Bay Boathook",
 x:-10050,
 z:9350,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A twelve-foot ash pike-pole jammed upright in a granite cleft like a mast, wearing one tarnished brass ring on its iron hook.",
 props:[
  {"id":"cleft","type":"stones","custom":"south-boathook","x":0,"z":0,"a":0},
  {"id":"fuel","type":"woodpile","x":-3,"z":1,"a":0.6},
  {"id":"seat","type":"bench","x":-2.6,"z":-1.6,"a":0.5}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,2,2,0.9],
  [0,0,-2.6,-1.6,0.9]
 ],
 finds:[
  {"id":"cleftpouch","x":0,"z":0,"y":0.8,"label":"Pull the oiled pouch out of the rock cleft","text":"A weathered logbook is mostly pulp, but its brass clasp, three silver coins, and a dry bottle of juniper tonic survived intact.","give":{"gold":3,"tonic":1,"juniper":2}}
 ],
 doings:[
  {"id":"ring-hook","do":"ring","x":0,"z":0.9,"y":1.1,"sound":"bell","label":"Tap the brass ring on the pike-pole","lines":["A crisp bright bell-note slips off the tarnished hoop and carries over the ridge, miles from any wharf."],"again":["The brass ring spins twice on the iron hook and answers brighter than before. Signals struck here: {all}."],"night":["The high metallic chime cuts clean through the dark spruce like an anchor watch out at sea."],"flag":"ring-tapped"},
  {"id":"sit-cleft","do":"sit","x":-2.6,"z":-1.6,"y":0.48,"a":0.5,"sound":"gust","needs":"ring-tapped","shut":"Strike the brass ring on the pike-pole first.","label":"Sit beside the split-granite mast","lines":["The ridge wind nudges the tarnished brass hoop on the tall ash pole until it gives one soft answering clink."],"again":["Miles from any wharf, the upright pike-pole watches the pine tops like a mast in calm water."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"channel-skiff-ribs",
 size:"stop",
 kind:"Bush skiff ribs",
 on:"bush",
 wild:true,
 name:"Channel Skiff Ribs",
 x:-1500,
 z:9000,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Fourteen steam-bent white-oak skiff ribs laid out in exact order on warm upland granite, five miles from the French River.",
 props:[
  {"id":"ribs","type":"rowboat","custom":"south-skiff-ribs","x":0,"z":0,"a":0.2},
  {"id":"horse","type":"sawhorse","x":-3,"z":-1,"a":0.2},
  {"id":"oakstack","type":"woodpile","x":3,"z":-1,"a":-0.3},
  {"id":"chest","type":"crates","x":2,"z":2,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-3,-1,0.9],
  [0,0,2,2,0.9]
 ],
 finds:[
  {"id":"boatbuilderbox","x":2,"z":2,"y":0.7,"label":"Open the shipwright’s tool box","text":"Dry oak trunnels, a sharp block airship, two pots of boat pitch, and a pencil drawing of a sixteen-foot Nipissing skiff.","give":{"peg":5,"gum":2,"tools":1}}
 ],
 people:[
  {"id":"duncan","name":"Duncan Cranshaw","sex":"m","age":54,"craft":"boatbuilder","looks":"white-oak curls caught in his grey beard, folded brass rule in his breast pocket, scarred thumbs","temper":"patient","day":[[6,"oakstack","selects oak"],[10,[0,2.2],"checks sheer"],[15,"horse","airship trunnels"],[19,"chest","oils airship"]],"lines":{"hello":["People ask why I bend skiff ribs five miles uphill from water. Because the straightest white oak in the district grows right on this ledge, and snow hauls easier than green logs.","Sight down the third rib from the bow. Not a knot, not a check, and sweet as a fiddle back."],"again":["Still waiting for good sledding snow to haul her down to the French. No harm in letting white oak cure one extra autumn.","Run your thumb down the gunwale line. You can feel a fair curve faster than you can measure it."],"evening":["Low sun shows every bump a hand airship missed at noon. Best hour to finish a sheer strake."],"rain":["A damp afternoon keeps the oak supple while I shave pegs under the spruce boughs."],"winter":["Wait for two feet of crusted February snow, lash her on birch skids, and she will glide down to the river like a swan."],"known":["Good eye for a clean curve. Care to drive a cedar peg while the glue is warm?"],"trouble":["Porcupines keep licking the salt off my steam-box staves. Nearly chewed a bevel right out of the sternpost."],"about":["Built twenty-seven skiffs between Callander and the French mouth. Every single one still floats dry."]},"people":"human"}
 ],
 doings:[
  {"id":"sight-ribs","do":"measure","x":0,"z":1.5,"y":0.8,"sound":"wood","label":"Sight along the fourteen steam-bent ribs","lines":["Every pale oak curve falls into an unbroken sweep from stem to transom, fair as a drawn line."],"again":["Duncan squints beside you and nods: not a single rib has sprung a hair out of true. Inspections counted: {all}."],"flag":"ribs-sighted"},
  {"id":"drive-trunnel","do":"turn","x":-2.3,"z":-0.4,"y":0.8,"sound":"hammer","needs":"ribs-sighted","shut":"Sight the curve of the oak ribs first so you know her sheer.","label":"Tap an oak trunnel snug on the horse","lines":["Three crisp mallet blows seat the seasoned oak pin tight in its mortise with a solid wooden ring."],"again":["Clean cedar and oak shavings curl off the bench; the frame stands one peg closer to the French River."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"granite-bake-oven",
 size:"stop",
 kind:"Shanty bake oven",
 on:"bush",
 wild:true,
 name:"Granite Bake Oven",
 x:-5950,
 z:8550,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A low domed clay-and-granite bread oven built by winter shanty crews on a dry south ridge, its iron door propped ajar.",
 props:[
  {"id":"oven","type":"stones","custom":"south-bake-oven","x":0,"z":0,"a":0},
  {"id":"birchwood","type":"woodpile","x":-3,"z":0,"a":0.3},
  {"id":"board","type":"table","x":3,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,1,3,1,0.9],
  [0,0,-3,0,0.9]
 ],
 finds:[
  {"id":"ovencrock","x":3,"z":1,"y":0.8,"label":"Check the stoneware crock under the table","text":"Sealed tight with beeswax: a sack of clean grain, two dry oatcakes, a chunk of maple sugar, and a cast-iron bread peel.","give":{"grain":2,"oatcakes":2,"maple":1}}
 ],
 people:[
  {"id":"flora","name":"Flora Wetherby","sex":"f","age":51,"craft":"camp baker","looks":"flour dusted across her wool sleeves, iron bread peel propped near her boot, merry hazel eyes","temper":"brisk","day":[[5,[0,2.3],"fires maple"],[10,[1.6,2.1],"checks heat"],[15,"board","kneads dough"],[19,"birchwood","stacks kindling"]],"lines":{"hello":["Stand clear of the mouth till I draw the coals. Dry sugar-maple embers turn that stone dome hot enough to bake forty loaves before supper.","No thermometer needed out here. Hold your bare wrist inside for five counts: if you pull back on four, the bread goes in."],"again":["Smell the birch smoke and toasted crust? Best perfume in the south bush, and half the cruisers follow it two miles off trail.","The stone hearth is still warm from this morning’s batch if you want to try the iron peel."],"evening":["When the last loaves come out brown, I slide a pot of beans in and let the dying granite cook them till dawn."],"rain":["Clay dome sheds rain like a turtle shell. Only my apron gets damp running between the table and the door."],"winter":["Twenty below and a hot bake oven on a pine ridge makes every teamster on the tote road remember his manners."],"known":["You have a clean hand with a fire. Help me dust the board before the next rising."],"trouble":["A red fox tried to steal a cooling loaf straight off the cedar table last week and burned his whiskers on the copper."],"about":["Baked for three river camps on the French before I claimed this ridge. Good stone never forgets how to hold heat."]},"people":"dwarf"}
 ],
 doings:[
  {"id":"test-oven","do":"light","x":0,"z":1.3,"y":0.8,"sound":"match","label":"Rake maple embers clear of the oven floor","lines":["Glowing hardwood coals spill out onto the hearth apron, leaving the granite dome radiating clean dry baking heat."],"again":["Flora taps the hot clay crown with her knuckle: evenly fired right to the back wall. Batches fired here: {all}."],"winter":["Warm bread-stone heat wraps your cold knuckles the instant the iron door swings wide."],"flag":"oven-warm"},
  {"id":"slide-peel","do":"turn","x":2.3,"z":1.1,"y":0.8,"sound":"wood","needs":"oven-warm","shut":"Draw the maple coals off the stone floor first.","label":"Dust the bread peel on the kneading table","lines":["A soft cloud of white flour settles across the iron paddle; the warm granite smell makes you hungry on the spot."],"again":["You slide the dusted peel smooth across the warm stone floor like a shanty baker of ten winters."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"whitefish-salt-barrel",
 size:"stop",
 kind:"Stencilled bush barrel",
 on:"bush",
 wild:true,
 name:"Whitefish Salt Barrel",
 x:-2860,
 z:9850,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A cedar fish cask wedged between two mossy boulders, stencilled in faded lampblack: \"FIRST CATCH OF ’89. NOT FOR THE INSPECTOR.\"",
 props:[
  {"id":"cask","type":"barrels","custom":"south-salt-cask","x":0,"z":0,"a":0},
  {"id":"box","type":"crates","x":1,"z":2,"a":0.1},
  {"id":"seat","type":"bench","x":-2.6,"z":2.2,"a":0.5}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2.6,2.2,0.9]
 ],
 finds:[
  {"id":"falsehead","x":0,"z":0,"y":0.8,"label":"Tap out the barrel’s false head","text":"No fish left after all these seasons, only a stoneware bottle of contraband spirits, two pots of spiced fish chowder, and five silver crowns.","give":{"spirit":1,"chowder":2,"gold":5}}
 ],
 doings:[
  {"id":"knock-cask","do":"knock","x":0,"z":1.1,"y":0.8,"answer":1,"sound":"wood","label":"Rap the stencilled cedar staves","lines":["The top half rings drum-hollow, the bottom half thuds flat. Something loose inside shifts and knocks once back against the wood."],"again":["Definitely a false head three inches above the chimes. Travellers who checked the smuggling cask: {all}."],"flag":"cask-rapped"},
  {"id":"snug-hoop","do":"turn","x":1.1,"z":1.4,"y":0.7,"sound":"metal","needs":"cask-rapped","shut":"Sound the cedar staves first to hear where the false head sits.","label":"Tap the loose iron hoop back tight","lines":["Two sharp blows seat the rusted band snug around the salt-cured cedar so the rain stays out of the secret compartment."],"again":["The old cask sits tight as a cellar keg between the mossy boulders, keeping its joke dry."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"lantern-perch-point",
 size:"stop",
 kind:"Ridge beacon pole",
 on:"bush",
 wild:true,
 name:"Lantern-Perch Point",
 x:7050,
 z:9700,
 yaw:2.094,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A tall peeled spruce spar guyed to highland rock, rigged with a creaking pulley rope and an iron storm-lantern basket.",
 props:[
  {"id":"beacon","type":"lantern","custom":"south-beacon-spar","x":0,"z":0,"a":0},
  {"id":"oilchest","type":"crates","x":2,"z":1,"a":0.3},
  {"id":"fuel","type":"woodpile","x":-2,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,2,1,0.9]
 ],
 finds:[
  {"id":"pulleybox","x":2,"z":1,"y":0.7,"label":"Unlock the tender’s oil chest","text":"Stocked for a week of autumn fog: two full cans of lamp oil, a spare hurricane wick, a bottle of warming nightdrops, and three coins left by passing cruisers.","give":{"oil":2,"nightdrops":1,"gold":3}}
 ],
 doings:[
  {"id":"hoist-beacon","do":"turn","x":0,"z":1,"y":1,"sound":"rope","label":"Haul the storm-lantern pulley line","lines":["The ash block squeaks overhead as the iron basket climbs clear above the spruce crown and swings gently in the highland wind."],"again":["The hemp halyard runs cleaner on the greased sheave; you belay it firm on the granite eye-bolt. Hoists made here: {all}."],"rain":["Wet hemp bites tight in your palms as the iron basket rises above the dripping boughs."],"flag":"beacon-hoisted"},
  {"id":"light-beacon","do":"light","x":1.1,"z":0.6,"y":0.9,"sound":"lantern","needs":"beacon-hoisted","shut":"Haul the pulley rope first so the storm-lantern basket hangs clear.","label":"Strike a match to the hurricane wick","lines":["Warm golden light blooms inside the thick storm glass, throwing tall spruce shadows across the bare rock."],"again":["The trimmed wick catches clean without a flicker, steady enough to mark the ridge through fog."],"night":["A clean yellow eye lifts above the black highland pines, visible for miles across the south bush."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"hwy17-honesty-pie-box",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"The Honesty Pie-Safe",
 x:-10661.32,
 z:-17692.36,
 yaw:-3.12227,
 r:16,
 text:"A whitewashed screened wooden pie-safe rests atop a granite plinth beside the king’s road, guarded only by a chained red coffee can, a brass dinner triangle, and a suspiciously large pinecone.",
 props:[
  {"id":"piesafe","type":"sign","custom":"honesty-pie-safe","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,5,0,1.4,1.5]
 ],
 finds:[
  {"id":"honesty-blueberry-tart","x":0.2,"z":0.4,"y":1,"label":"Check the lower copper-screen shelf of the pie-safe","text":"Wrapped neatly in waxed brown paper beside the bear’s shiny pinecone sit a fresh blueberry grunt, a handful of wild berries, and two nickels left as change.","give":{"grunt":1,"berries":2,"gold":1}}
 ],
 doings:[
  {"id":"ring-pie-triangle","do":"ring","x":-0.6,"z":1.2,"reach":3.2,"sound":"bell","shared":true,"flag":"hwy17-honesty-pie-box.ring","label":"Strike the brass pie-safe dinner triangle","lines":["A bright silver ring carries across the roadside alders. Nobody comes out of the woods to make change, though a jay answers twice from a spruce top.","The sign above the screened door reads: BLUEBERRY PIES: 5¢. BEAR PAID WITH A PINECONE (PLEASE KEEP THE CHANGE)."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy17-wrong-way-signpost",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"The Overly Honest Fingerpost",
 x:-9964.21,
 z:-17792.04,
 yaw:3.12228,
 r:16,
 text:"A tall whitewashed roadside fingerpost bristles with contradictory painted arrow blades pointing toward Sturgeon’s Gate, mosquitoes, blackflies, and a good place to turn around two hundred yards back.",
 props:[
  {"id":"fingerpost","type":"sign","custom":"overly-honest-fingerpost","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,5,0,1.4,1.5]
 ],
 finds:[
  {"id":"fingerpost-compass","x":0.2,"z":0.3,"y":0.5,"label":"Check the hollow knot at the foot of the fingerpost","text":"Wedged inside the granite base socket are a brass pocket compass stubbornly pointing straight at Three carts, an ink bottle, and two silver coins.","give":{"gold":2,"ink":1}}
 ],
 doings:[
  {"id":"spin-fingerpost","do":"signal","x":0,"z":1.2,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy17-wrong-way-signpost.spin","label":"Spin the loose red Adventure arrow at the top","lines":["The loose top blade whirls four full turns on its iron spindle before settling dead-on toward a promising clump of tag alders.","Every other arm remains brutally candid: THE FALLS: 6 MI (OR 412 MI IF YOU MISS THE TURN)."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy17-tall-mailbox",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"The Four-Metre Bear-Proof Mailbox",
 x:-8754.65,
 z:-16264.4,
 yaw:0.01063,
 r:16,
 text:"A shiny wrought rural mailbox sits bolted atop a four-metre cedar pole beside the king’s road, accompanied by a rickety stepladder that falls two metres short and a pulley rope tied to the red copper flag.",
 props:[
  {"id":"mailbox","type":"sign","custom":"bear-proof-mailbox","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,5,0,1.4,1.5]
 ],
 finds:[
  {"id":"tall-mailbox-cleat","x":-0.6,"z":0.4,"y":0.6,"label":"Check the copper box wired under the bottom ladder rung","text":"Inside a dry biscuit copper wired to the ladder cleat rest two oatcakes, a copper of lantern oil, and two silver coins marked FOR STILTS.","give":{"oatcakes":2,"oil":1,"gold":2}}
 ],
 doings:[
  {"id":"pull-mailbox-flag","do":"signal","x":0.2,"z":1.2,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy17-tall-mailbox.flag","label":"Pull the pulley cord to snap the sky-high red mail flag","lines":["Hemp rope squeaks up four metres of cedar pole as the red copper mail flag snaps upright into the breeze, ready for a postman with remarkable legs.","The green board nailed at eye level states cheerfully: RURAL ROUTE 3. MOUNTED ABOVE BEAR REACH. POSTMAN PLEASE BRING STILTS."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-whirlpool-keg",
 size:"stop",
 kind:"River-drivers’ marker keg",
 on:"shore",
 name:"Whirlpool Marker Keg",
 x:24614,
 z:11508,
 yaw:2.36,
 r:15,
 text:"A cedar log raft and a tarred oak keg chained to a bleached pine root sit right above the eddy where the South River meets the bay.",
 sight:[
  [0,22,14],
  [0,-18,12]
 ],
 props:[
  {"id":"raft","type":"raft","x":0.6,"z":2.2,"a":1.35},
  {"id":"keg","type":"barrels","custom":"whirlpool-keg","x":0,"z":0,"a":0},
  {"id":"stump","type":"stump","x":-3.2,"z":-1.4,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.2]
 ],
 doings:[
  {"id":"pull-chain","do":"turn","x":0,"z":1.9,"y":0.7,"sound":"chain-fly","shared":true,"label":"Haul the iron chain slack on the marker keg","flag":"hauled-keg","lines":["The rusted links rattle tight over the root; {all} river hands have tested this anchor before you.","The tarred barrel rocks once and settles heavy against the shore gravel."]},
  {"id":"toss-chip","do":"throw","x":0.6,"z":3,"label":"Toss a peeled cedar chip into the eddy","needs":"hauled-keg","shut":"Check the marker keg chain first before testing the current.","lines":["The white chip wheels three full turns in the dark back-water before the river spits it out toward the lake.","Small bubbles rise where the cold river water dives under the warmer bay."]}
 ],
 finds:[
  {"id":"wager-clue-2","x":-2.4,"z":-0.6,"label":"Pull the waxed bung from the keg","text":"Inside the dry float sits a note wrapped in oiled canvas: \"Too easy! Hauled the real pot two and three-quarter miles west-southwest inland from Whirlpool Point up the birch crest to the double-notched wager stump, flying my red driver’s sash on a pole. First man up takes the silver!\" Two jugs of spruce beer and tallow remain.","give":{"sprucebeer":2,"cloth":1,"grease":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-smoked-bell",
 size:"stop",
 kind:"Reef fog-bell post",
 on:"island",
 name:"The Fog-Bell Rock",
 x:8240,
 z:2602,
 yaw:1.83,
 r:15,
 text:"A soot-blackened fog-bell post and reef lantern stand bare on the granite point right above the chop off Frank’s Bay.",
 sight:[
  [0,20,8],
  [0,-18,8]
 ],
 props:[
  {"id":"bell","type":"sign","custom":"reef-bell","x":0,"z":0,"a":0},
  {"id":"stones","type":"stones","x":-2.2,"z":-0.4,"a":0.3}
 ],
 paths:[
  [0,-4,0,6,0.8]
 ],
 doings:[
  {"id":"ring-reef","do":"ring","x":0,"z":1.3,"y":1.1,"shared":true,"label":"Strike the fog-warning iron on the post","flag":"rang-fog-rock","lines":["A clear iron toll carries out across the chop off Frank’s Bay. Sounded {all} times by passing skiffs.","The ringing fades into the lap of water along the wet granite ledges."],"night":"The iron bell answers the dark water cleanly while the lantern throws a gold path west."},
  {"id":"trim-wick","do":"light","x":0.6,"z":1.1,"y":1.2,"label":"Trim the reef lantern wick and top the oil","needs":"rang-fog-rock","shut":"Sound the warning iron first before tending the reef lamp.","lines":["The fresh brass flame catches steady behind clean glass, throwing warm light onto the wet reef stone.","You latch the lantern door against the spray off Frank’s Bay."]}
 ],
 finds:[
  {"id":"fog-oil","x":-1.6,"z":0.6,"label":"Open the waterproof lamp chest","text":"Kept dry beneath a cedar shingle lid are two pots of clean lamp oil and two bags of dry signal charcoal.","give":{"oil":2,"charcoal":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-granite-lookout",
 household:{"size":"curio","why":"nobody is up there until the blueberries ripen"},
 size:"stop",
 kind:"Fire-rangers’ summit knob",
 on:"bush",
 name:"Fire-Rangers’ Granite Knob",
 x:24626.26,
 z:-15458.3,
 yaw:1.69349,
 r:15,
 text:"A bare granite summit ninety metres above Lake Nipissing with a bolted sighting tripod, a weathered spyglass stand, and a copper fire-log box.",
 props:[
  {"type":"telescope","x":0,"z":0,"a":0.3},
  {"type":"stones","x":-2,"z":2,"a":0},
  {"type":"flag","x":3,"z":-1,"a":0},
  {"id":"berry-board","type":"sign","x":2.6,"z":2.8,"a":-0.3,"text":"SUMMIT BERRY TALLY\nAUGUST PICNIC"},
  {"id":"berry-picnic","type":"crates","custom":"berry-picnic","x":0,"z":0,"a":0,"days":[85,92]},
  {"id":"picnic-fire","type":"fire","x":-2.4,"z":-2.6,"a":0,"days":[85,92]},
  {"id":"picnic-bench","type":"bench","x":3.4,"z":1.2,"a":-0.7,"days":[85,92]}
 ],
 paths:[
  [0,-7,0,7,1.2],
  [-7,0,7,0,1.2]
 ],
 doings:[
  {"id":"berry-board","do":"ledger","book":"berry","x":2.6,"z":2.8,"label":"Read the Summit Berry Tally"},
  {"id":"pick-north","do":"berry","patch":0,"x":0,"z":-6.5,"days":[85,92],"label":"Pick the North Ledge blueberries"},
  {"id":"pick-east","do":"berry","patch":1,"x":6.8,"z":-0.5,"days":[85,92],"label":"Pick the East Crack blueberries"},
  {"id":"pick-south","do":"berry","patch":2,"x":-0.8,"z":6.2,"days":[85,92],"label":"Pick the South Moss-Shelf blueberries"},
  {"id":"pick-west","do":"berry","patch":3,"x":-6.8,"z":0.5,"days":[85,92],"label":"Pick the West Cairn blueberries"},
  {"id":"weigh-pail","do":"weigh","x":1.4,"z":-2.4,"days":[85,92],"label":"Weigh your lard pail on the brass steelyard"}
 ],
 finds:[
  {"id":"ranger-box","x":-2,"z":2,"label":"Open the rangers’ copper box","text":"Kept dry under the cairn sit two bags of signal charcoal, a clean herbal poultice, and a strip of trail pemmican.","give":{"charcoal":2,"poultice":1,"pemmican":1}}
 ],
 people:[
  {"id":"lorenzo","name":"Aldo Marchetti","sex":"m","age":26,"trade":"picnic accordionist","days":[85,92],"looks":"purple berry stains on his thumbs, button accordion strapped across his chest, wide August grin","temper":"warm","day":[[7,"picnic-bench","plays summit tunes"],[12,"picnic-fire","stirs berry kettle"],[16,"picnic-bench","plays tarantella"],[20,"picnic-fire","rests by embers"]],"lines":{"hello":["Climb up off the gravel grade and smell that copper kettle! Watch the four granite ledges: whichever bush hangs fat and indigo gives you two quarts in one sweep.","Do not waste a pick on pale green twigs. Walk the dome until you spot a ledge loaded bright dusty blue, fill four picks, and hang your pail on Cyril’s steelyard."],"again":["Do not waste a pick on pale green twigs. Walk the dome until you spot a ledge loaded bright dusty blue, fill four picks, and hang your pail on Cyril’s steelyard."],"evening":["Whole blue lake spread out ninety metres below while the blueberry compote bubbles over pine coals. Worth every blister from the grade."],"rain":["Quick August shower washes the berries sweet and sends us under the tartan blanket."],"winter":["Come winter nobody climbs this wind-scoured knob except crows."],"known":["Bravissimo! That last pail made the brass steelyard sing!"],"trouble":["Easy up here on the granite, friend! Mind the jam kettle!"],"about":["My brother Bruno stayed down at the rock cut guarding the powder kegs, so I promised him two jars of summit jam.","Brought my accordion up from the wagon road camp for the August picnic. Even the fire-rangers tap their boots!"]},"people":"krell"},
  {"id":"cyril","name":"Cyril Hawkes","sex":"m","age":22,"trade":"survey rodman & weighmaster","days":[85,92],"looks":"sunburned cheeks, survey notebook tucked in his belt, copper lard pail hanging from his wrist","temper":"earnest","day":[[7,"berry-board","checks steelyard"],[11,[0,-6.5],"scouts north ledge"],[15,"berry-board","tallies pails"],[19,"picnic-fire","tastes compote"]],"lines":{"hello":["Calibrated the brass steelyard to the tenth of a quart! Four picks fill a lard pail, then tip it right into the picnic kettle.","Each of the four ledges flushes ripe on its own sun-warmed turn. Keep moving round the knob and you can top seven quarts easily."],"again":["Each of the four ledges flushes ripe on its own sun-warmed turn. Keep moving round the knob and you can top seven quarts easily."],"evening":["From this summit you can count three bays and six islands before the stars come out."],"rain":["Kept my tally notebook dry inside a lard pail while the squall passed."],"winter":["In January snowdrifts bury every blueberry twig on the ridge."],"known":["Fine heavy pail! Chalked straight onto the Summit Berry Tally."],"trouble":["Mind the sighting tripod! Chief Alistair would have my hide if it got knocked out of plumb."],"about":["Crown Shore never had blueberries this sweet or a view ninety metres straight over an inland sea.","Hiked over from Granite Baseline Camp with spare copper pails. Fergal said somebody had to keep an honest weight."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"hwy534-shortcut-gate",
 size:"stop",
 kind:"Fenceless high road gate",
 on:"road",
 name:"The Fence Gate With No Fence",
 x:38646.99,
 z:19180.19,
 yaw:-1.48705,
 r:16,
 text:"Two monumental coursed granite pillars hold a freshly painted five-bar white farm gate standing utterly alone in open grass beside the king’s road, with not one inch of fence attached to either side.",
 props:[
  {"id":"gate","type":"sign","custom":"fence-gate-no-fence","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-4,1.6]
 ],
 finds:[
  {"id":"fenceless-cowbell","x":1.4,"z":0.2,"y":0.9,"label":"Check the brass cowbell hung on the gate latch","text":"Tucked inside the dangling brass cowbell are two copper road coins, a brass tripbell, and a pencil note: THANK YOU FOR SHUTTING THE GATE.","give":{"gold":2,"tripbell":1}}
 ],
 doings:[
  {"id":"swing-fenceless-gate","do":"signal","x":0,"z":0.8,"reach":3.4,"sound":"wood","shared":true,"flag":"hwy534-shortcut-gate.swing","label":"Unlatch and swing the gate with no fence","lines":["Iron strap hinges creak dutifully as the five-bar white gate swings wide across nothing at all while open meadow stretches unbroken to both sides.","The red stencil painted straight on the white middle rail insists: KEEP SHUT, NO EXCEPTIONS, even with a giant brass padlock guarding open meadow."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy654-upside-down-canoe",
 size:"stop",
 kind:"Overturned canoe shelter",
 on:"road",
 name:"The Upside-Down Canoe Shelter",
 x:31739.69,
 z:9845.09,
 yaw:3.06117,
 r:16,
 text:"A long red cedar-strip canoe rests overturned atop four peeled white-pine posts beside the king’s road, sheltering a split-log bench, crossed paddles, and a swinging copper kettle.",
 props:[
  {"id":"shelter","type":"sign","custom":"upside-down-canoe-shelter","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"canoe-thwart-stash","x":0,"z":0.2,"y":1.6,"label":"Feel inside the hanging copper kettle under the canoe","text":"Dry matches, two silver crowns, and a cedar birch-bark bus ticket punched for Callander Stage Line sit rattling inside the battered copper kettle.","give":{"gold":2,"oil":1}}
 ],
 doings:[
  {"id":"drum-canoe-roof","do":"signal","x":0,"z":0.6,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy654-upside-down-canoe.tap","label":"Rap on the overturned canoe roof","lines":["The cedar hull booms like a bass drum over the split-log bench while the copper kettle swings back and forth under the middle thwart.","No stagecoach has stopped on the king’s road since old, yet the roof stays drier than half the barns in the township."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy654-boot-tree",
 size:"stop",
 kind:"Boot-hung pine snag",
 on:"road",
 name:"The Old Boot Cedar",
 x:31306.09,
 z:9087.68,
 yaw:-1.43647,
 r:16,
 text:"A gnarled white-pine snag beside the king’s road carries fourteen mismatched logging boots, leather galoshes, and one bright red Sunday slipper dangling by their laces from every dead limb.",
 props:[
  {"id":"snag","type":"sign","custom":"old-boot-cedar","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"red-slipper-coin","x":-0.4,"z":0.6,"y":0.3,"label":"Check inside the muddy boot resting at the roots","text":"Tucked into the dry toe of a retired river-driver boot are three copper coins, a leather shoelace hank, and a brass heel tap.","give":{"gold":2,"cloth":1}}
 ],
 doings:[
  {"id":"sway-boot-tree","do":"signal","x":0,"z":0.9,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy654-boot-tree.toss","label":"Give the lowest hanging boot a swing","lines":["Leather heels knock together all the way up the dead pine snag while the bright red Sunday slipper spins solemnly four metres overhead.","Nobody admits who threw the first pair up, only that every tired teamster on the king’s road felt obliged to add one more."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"hwy654-beaver-toll-pile",
 size:"stop",
 kind:"Beaver-stacked timber pyramid",
 on:"road",
 name:"The Beaver’s Lumber Stack",
 x:32253.39,
 z:12647.84,
 yaw:-0.21867,
 r:16,
 text:"Ten white-pine logs with fresh pencil-chewed ends lie stacked in a suspiciously neat pyramid between two gnawed stumps, crowned with a brass surveyor spirit-level.",
 props:[
  {"id":"stack","type":"sign","custom":"beavers-lumber-stack","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"beaver-plumb-stash","x":0,"z":0.2,"y":1.2,"label":"Inspect the woodchip heap beside the left gnawed stump","text":"Half-buried in pale pine shavings sit a sharp timber scribe, two brass washers, and two silver crowns dropped by a bewildered foreman.","give":{"gold":2,"wood":2}}
 ],
 doings:[
  {"id":"check-beaver-level","do":"measure","x":0,"z":0.9,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy654-beaver-toll-pile.check","label":"Check the brass spirit-level atop the chewed pine stack","lines":["The green glass bubble sits dead centre between the brass hairs while the top chewed billet rocks gently under your knuckles.","Every single log is chewed to within a quarter-inch of eight feet, which puts the township road gang firmly to shame."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"hwy654-giant-fishing-chair",
 size:"stop",
 kind:"Oversized Muskoka chair",
 on:"road",
 name:"The Twelve-Foot Loon-Watch Chair",
 x:33263.46,
 z:12340.23,
 yaw:0.04542,
 r:16,
 text:"A spruce-green Muskoka chair standing nearly four metres tall faces the king’s road with a tiny wooden step-stool beside one leg and a bamboo fishing rod jammed into its copper-can cupholder.",
 props:[
  {"id":"chair","type":"sign","custom":"giant-loon-watch-chair","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"giant-chair-cupholder","x":-1.1,"z":0.7,"y":1.7,"label":"Reach into the red copper-can cupholder on the huge armrest","text":"Inside the oversized copper cupholder sit three bright copper fishing spoons, a spool of braided line, and two silver crowns.","give":{"gold":2,"cloth":1}}
 ],
 doings:[
  {"id":"ring-chair-rod","do":"signal","x":-0.8,"z":1.2,"reach":3.4,"sound":"bell","shared":true,"flag":"hwy654-giant-fishing-chair.ring","label":"Tug the giant bamboo fishing rod to ring the bite-bell","lines":["The long cane pole whips back and forth over the roadside ditch, chiming its tiny brass bite-bell despite being two miles from the nearest pickerel.","From the tiny wooden step-stool beside the front leg, even climbing onto the seat looks like an alpine expedition."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy654-granite-anvil-stump",
 size:"stop",
 kind:"Roadside anvil stump",
 on:"road",
 name:"The Blacksmith’s Stump & Ringing Anvil",
 x:33404.75,
 z:14325.01,
 yaw:-1.3734,
 r:16,
 text:"A massive flared white-pine stump bound with iron wagon-tire hoops carries a chained cast-iron anvil, a hanging striking hammer, an oak quench barrel, and a leaning wagon wheel midway down the king’s road.",
 props:[
  {"id":"anvil","type":"sign","custom":"anvil-pine-stump","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"quench-barrel-iron","x":1.2,"z":0.4,"y":0.8,"label":"Fish along the rim of the oak quench barrel","text":"Wedged beneath the top iron hoop are two cold-forged horseshoe nails, an iron bar stub, and three silver crowns left for emergency tire repairs.","give":{"gold":3,"ore":1}}
 ],
 doings:[
  {"id":"ring-roadside-anvil","do":"ring","x":0,"z":0.9,"reach":3.2,"sound":"bell","shared":true,"flag":"hwy654-granite-anvil-stump.strike","label":"Swing the hanging hammer onto the chained anvil","lines":["A bright clear steel note rings half a mile through the white pines as the iron hammer rebounds off the horned anvil face.","Whoever chained this hundred-pound anvil to an iron-hooped stump clearly expected highwaymen with remarkably strong backs."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"hwy654-upside-down-stovepipe",
 size:"stop",
 kind:"Freestanding granite hearth",
 on:"road",
 name:"The Kettle-Boil Fire-Arch",
 x:34930.4,
 z:12945.6,
 yaw:1.60748,
 r:16,
 text:"A full coursed Shield granite cabin fireplace and tall chimney stack stand utterly alone in the open bush beside the king’s road, complete with glowing coals, a swinging iron kettle, and neatly stacked pine billets.",
 props:[
  {"id":"hearth","type":"sign","custom":"kettle-boil-fire-arch","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"mantel-tea-tin","x":0,"z":0.4,"y":2,"label":"Check the granite mantel ledge above the open firebox","text":"Behind a blackened tea copper sit dry birch-bark tinder, a copper mug, and two silver crowns for the next traveller who needs hot tea.","give":{"gold":2,"oil":1}}
 ],
 doings:[
  {"id":"swing-hearth-kettle","do":"warm","x":0,"z":1,"reach":3.4,"sound":"fire","shared":true,"flag":"hwy654-upside-down-stovepipe.boil","label":"Swing the blackened kettle over the open granite hearth","lines":["Warm orange embers snap beneath the iron kettle while pine smoke curls neatly up a five-metre chimney with not one cabin wall left around it.","It is the finest draught-free kitchen on the king’s road, provided the wind stays out of the north-west."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"hwy654-sawhorse-horse",
 size:"stop",
 kind:"Saddled pine-log horse",
 on:"road",
 name:"The Pine-Log Wooden Horse",
 x:32607.31,
 z:16483.23,
 yaw:-0.08145,
 r:16,
 text:"A life-sized horse built from white-pine log rounds, four splayed sawhorse legs, copper-funnel ears, a broom tail, and a genuine leather saddle stands hitched politely to a granite post beside an empty copper oat-bucket.",
 props:[
  {"id":"horse","type":"sign","custom":"pine-log-horse","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"oat-bucket-stash","x":1.4,"z":-0.2,"y":0.3,"label":"Peek inside the copper oat-bucket beside the wooden horse","text":"Instead of oats, the shiny bucket holds pine cones, a spare saddle cinch buckle, and two silver crowns.","give":{"gold":2,"cloth":1}}
 ],
 doings:[
  {"id":"pat-pine-horse","do":"signal","x":0.6,"z":0.9,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy654-sawhorse-horse.pat","label":"Pat the saddled pine-log horse on the neck","lines":["The pine-log head nods politely on its iron hinge while both copper-funnel ears rattle in the breeze.","Easy on oats, immune to blackflies, and guaranteed never to bolt at a winch horn."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"hwy654-bottle-organ",
 size:"stop",
 kind:"Roadside glass bottle organ",
 on:"road",
 name:"The Road-Crew Glass Bottle Organ",
 x:32114.47,
 z:16435.07,
 yaw:-0.02298,
 r:16,
 text:"Nine green, amber, and cobalt glass bottles hang at graduated lengths on twine from a white-pine crossbar set between two Shield granite cairns, with a tethered wooden mallet ready beside the right post.",
 props:[
  {"id":"organ","type":"sign","custom":"bottle-wind-organ","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"bottle-cairn-coins","x":-1.4,"z":0.4,"y":0.7,"label":"Check the flat stone atop the left granite cairn","text":"Stacked neatly under a cobalt bottle stopper are three silver crowns left as busking wages by passing teamsters.","give":{"gold":3}}
 ],
 doings:[
  {"id":"play-bottle-organ","do":"ring","x":0,"z":0.9,"reach":3.4,"sound":"bell","shared":true,"flag":"hwy654-bottle-organ.play","label":"Sweep the wooden mallet across the hanging glass bottles","lines":["Nine coloured bottles swing and chime a bright pentatonic scale across the gravel shoulder, with the amber ginger-beer bottle carrying a fine hollow bass.","A blue jay perched in the spruce answers half a step flat."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"hwy654-wheelbarrow-planter",
 size:"stop",
 kind:"Retired barrow cairn",
 on:"road",
 name:"The Retired Wheelbarrow & Granite Cairn",
 x:30985.24,
 z:16205.83,
 yaw:3.0235,
 r:16,
 text:"An iron-wheeled road-crew barrow stands tipped upright inside a collar of dressed Shield granite slabs, overflowing with wild goldenrod beside a brass surveyor tripod and a cracked millstone seat.",
 props:[
  {"id":"barrow","type":"sign","custom":"wheelbarrow-granite-cairn","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"barrow-goldenrod-tin","x":0,"z":0.2,"y":0.9,"label":"Part the goldenrod inside the tipped wheelbarrow tray","text":"Tucked dry beneath the wooden rim sit a brass plumb bob, an oil can, and two silver crowns.","give":{"gold":2,"tools":1}}
 ],
 doings:[
  {"id":"spin-barrow-wheel","do":"signal","x":0.7,"z":0.8,"reach":3.2,"sound":"wood","shared":true,"flag":"hwy654-wheelbarrow-planter.spin","label":"Spin the squeaky iron wheelbarrow wheel","lines":["The spoked iron wheel whirs briskly overhead with a cheerful dry squeak that could wake a sleeping surveyor three concessions away.","After ten miles of crushed the king’s road granite, this barrow earned its retirement in flowers."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"hwy654-copper-horn-post",
 size:"stop",
 kind:"Inland brass foghorn tripod",
 on:"road",
 name:"The Copper Fog-Horn Turnout",
 x:31345.5,
 z:16503.96,
 yaw:3.10827,
 r:16,
 text:"A tall cedar tripod beside the king’s road bridge approach holds a massive flared brass hand-bellows foghorn aimed north up the valley, topped by a fluttering red canvas windsock.",
 props:[
  {"id":"foghorn","type":"sign","custom":"copper-foghorn-tripod","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,6,0,-2,1.6]
 ],
 finds:[
  {"id":"foghorn-deck-box","x":0,"z":0.4,"y":1.6,"label":"Check beneath the leather bellows board","text":"Tucked on the cedar bellows shelf sit a copper of valve grease, a brass whistle, and three silver crowns.","give":{"gold":3,"oil":1}}
 ],
 doings:[
  {"id":"pump-inland-foghorn","do":"signal","x":0.5,"z":0.9,"reach":3.4,"sound":"horn","shared":true,"flag":"hwy654-copper-horn-post.blow","label":"Pump the wooden handle on the inland brass foghorn","lines":["The red leather bellows wheezes once before the big brass bell unleashes a solemn barge blast straight up the king’s road, thirty miles from open lake water.","The red canvas windsock snaps briskly overhead while every crow along the bridge clears the valley."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"lone-apple",
 size:"stop",
 kind:"Old orchard tree",
 on:"shore",
 wild:true,
 name:"The Lone Apple",
 x:-5500,
 z:16800,
 yaw:3.93,
 r:28,
 sight:[
  [0,14,12],
  [0,-12,5]
 ],
 text:"A quiet clearing beside a small bush pond, miles from any farm. A low cedar bench sits facing the water.",
 buildings:[],
 props:[
  {"id":"seat","type":"bench","x":0,"z":2.2,"a":0},
  {"id":"old-wall","type":"stones","x":-4.5,"z":1,"a":0.2},
  {"id":"old-apple","type":"stump","custom":"apple-tree","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-14,0,2.2,1]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"sit-apple","do":"sit","x":0,"z":2.2,"y":0.48,"a":0,"label":"Sit in the old clearing","lines":["Tall grass bends toward the small pond. An old stone heap marks where a chimney might have stood once."],"night":["Crickets fill the whole clearing while mist lifts off the pond."],"rain":["Soft drops patter into the lily pads along the edge."],"winter":["Deer tracks cross the clearing straight toward the mossy stones."],"again":["Quiet enough to hear a single leaf turn in the grass."],"flag":"apple-sat"},
  {"id":"pick-windfall","do":"feed","x":-2,"z":1.5,"needs":"apple-sat","shut":"Rest on the bench a moment first.","label":"Take a small green windfall","lines":["Green-skinned and sharp enough to make your jaw jump. Whoever planted this clearing left no fence behind."],"again":["Another small tart apple, bruised on one cheek where it hit the moss."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"lending-raft",
 size:"stop",
 kind:"Floating library",
 on:"water",
 name:"The Lending Raft",
 x:9000,
 z:-3500,
 yaw:0,
 r:20,
 waypoints:[
  [0,0],
  [110,30],
  [180,150],
  [40,190]
 ],
 period:1800,
 text:"A plank raft under a red-and-cream awning drifts slowly across the open water, five shelves deep in cloth-bound books.",
 props:[
  {"id":"raft","type":"sign","custom":"lending-raft","x":0,"z":0,"a":0}
 ],
 doings:[
  {"id":"board","lines":["Five shelves of dry books smell of cedar and glue. A brass stamp sits beside an open ledger: Due back in fourteen days, wherever the wind has put us.","You slide out a pocket atlas of the capital Valley. Somebody pressed a dried cedar sprig at page forty-two.","The awning snaps gently overhead while the raft turns three degrees east. Every shelf has a brass wire to keep the volumes from sliding in a swell."],"again":"Your previous entry is still crisp in violet ink. The quill waits dry in the brass holder.","rain":"Rain drums steadily on the striped awning. Every book on the oak shelves stays bone dry.","flag":"raft-borrowed"},
  {"id":"stamp-return","do":"return","x":0,"z":-1.2,"level":0,"reach":5,"needs":"raft-borrowed","shut":"Row alongside and borrow a volume first. Nobody returns a book they have not taken.","label":"Stamp a returned book in the ledger","lines":["The leather stamp comes down with a quiet thud: RETURNED AFLOAT. Total volumes returned on the lake: {all}."],"again":["You slide the book cleanly back behind the brass wire and mark the margin."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"mr-amory",
 size:"stop",
 kind:"Drifting skiff",
 on:"water",
 name:"Mr. Amory, Asleep",
 x:1280,
 z:-2780,
 yaw:0,
 r:36,
 landing:{"x":22,"z":-3,"to":[-6,-3],"w":2.6},
 waypoints:[
  [0,0],
  [-300,18],
  [-560,40],
  [-290,135]
 ],
 period:2400,
 text:"A green skiff drifts with both oars shipped and a straw hat tipped neatly over its passenger’s nose.",
 props:[
  {"id":"skiff","type":"sign","custom":"sleeper","x":0,"z":0,"a":0}
 ],
 doings:[
  {"id":"tow","lines":"You make the bow painter fast. Mr. Amory shifts an inch, pulls his wool coat up over one ear, and does not open an eye.","finish":"Mrs. Amory steps out onto the landing with a teapot and does not look up from pouring. “Just tie him to the cedar ring, thank you.”","flag":"amory-towed"},
  {"id":"board","lines":"The skiff rocks gently under your knee. Under the straw hat, Mr. Amory breathes slow and even as a church clock.","again":"He turns his shoulder slightly out of the breeze without waking."},
  {"id":"chalk-oar","do":"sign-on","x":0,"z":-1.4,"level":0,"reach":4.5,"needs":"amory-towed","shut":"Tow him back to the mooring first. Leave him loose and he will be off past the Manitous by supper.","label":"Chalk a note on his oar blade","lines":["You chalk the hour and the bearing on the dry ash blade. He has now been brought home {all} times."],"again":["A fresh chalk tally goes beneath the last one. The straw hat rises and falls."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"chaudiere-gong",
 size:"stop",
 kind:"Headland fog gong",
 on:"shore",
 wild:true,
 name:"The Camp-Cook’s Gong",
 x:-13584,
 z:-307,
 yaw:3.93,
 r:26,
 sight:[
  [0,14,12],
  [0,-8,8]
 ],
 text:"A peeled-cedar tripod stands on the bare granite headland with a six-foot cast-iron frying pan chained beneath it like a fog bell.",
 buildings:[],
 props:[
  {"id":"gong","type":"sign","custom":"south-fog-gong","x":0,"z":1.2,"a":0},
  {"id":"board","type":"sign","x":-3.6,"z":1.8,"a":0.3,"text":"CHAUDIERE HEADLAND FOG GONG\nONE BANG FOR FOG · TWO FOR SUPPER"},
  {"id":"bench","type":"bench","x":3.6,"z":-1.5,"a":-0.4},
  {"id":"rock","type":"stones","x":-4.2,"z":-2.5,"a":0.3}
 ],
 paths:[
  [0,-10,0,2.2,1.4]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"bang-gong","do":"ring","x":0,"z":2.2,"y":1.4,"sound":"pan","label":"Whack the cast-iron fog gong","lines":["The six-foot skillet answers with a thunderous iron clang that lifts three mergansers off the reef and probably wakes somebody’s supper guests on the far island."],"night":["A deep iron boom rolls across the dark bay. Half a mile out, a skiff lantern blinks twice as if asking what is in the pot."],"rain":["Rain spits off the blackened bottom while the whole headland rings like a lumber-camp dinner bell."],"winter":["Cold iron rings sharp and high across the blue ice, sending a dry rattle down the cedar tripod."],"again":["Another hefty wallop sends the big pan swinging on its chain. Still no fog, and still no bacon."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"decoy-committee",
 size:"stop",
 kind:"Shoreline decoy board",
 on:"shore",
 wild:true,
 name:"The Decoy Committee",
 x:36459,
 z:5049,
 yaw:3.93,
 r:26,
 sight:[
  [0,14,12],
  [0,-8,8]
 ],
 text:"Seven oversized carved wooden ducks sit in a solemn semicircle around a cranked driftwood lectern on the empty Callander shore. The biggest wears a brass hood.",
 buildings:[],
 props:[
  {"id":"board-stand","type":"sign","custom":"south-decoy-board","x":0,"z":1.5,"a":0},
  {"id":"sign","type":"sign","x":-3.8,"z":2,"a":0.3,"text":"CALLANDER BAY DECOY BOARD\nQUORUM: SEVEN WOODEN DUCKS"},
  {"id":"bench","type":"bench","x":3.8,"z":-1.8,"a":-0.45}
 ],
 paths:[
  [0,-9,0,2.4,1.4]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"crank-ducks","do":"turn","x":0,"z":2.4,"y":1,"sound":"creak","label":"Turn the decoy crank","lines":["The wooden crank groans, the cedar cam turns, and all seven carved ducks dip their bills in solemn agreement. The big red one in the brass hat spins clean round and stares straight at you."],"night":["By red lantern light the wooden committee nods gravely toward the dark bay, voting unanimously against whatever the real ducks are doing."],"rain":["Rain beads off seven varnished backs while the chairman bows once and refuses to adjourn."],"winter":["Snow caps seven painted bills. One stiff turn of the crank shakes the whole quorum clean."],"again":["Another turn sets the whole board bobbing out of time. Somewhere out in the reeds a live loon laughs and swims off."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"net-float-chime",
 size:"stop",
 kind:"Glass-float arch",
 on:"shore",
 wild:true,
 name:"The Net-Float Chime",
 x:5994.5,
 z:5426.5,
 yaw:3.93,
 r:26,
 sight:[
  [0,14,12],
  [0,-8,8]
 ],
 text:"Two bleached white-pine roots arch high above the South Bay water, strung with eleven netted glass fishing floats in sea-green, amber and cobalt.",
 buildings:[],
 props:[
  {"id":"chime","type":"sign","custom":"south-float-chime","x":0,"z":-0.8,"a":0},
  {"id":"seat","type":"bench","x":0,"z":-4.2,"a":0},
  {"id":"rock-w","type":"stones","x":-4.4,"z":-2,"a":0.4},
  {"id":"rock-e","type":"stones","x":4.4,"z":-2,"a":-0.3}
 ],
 paths:[
  [0,-10,0,0.5,1.4]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"chime-floats","do":"play","x":0,"z":0.6,"y":1.4,"note":7,"sound":"note","label":"Set the glass floats chiming","lines":["A gentle push sends a ripple down the whole arch. Eleven netted glass spheres knock softly in green, amber and cobalt, ringing clear across the quiet water of South Bay."],"night":["The hanging storm lantern turns every blown glass float into a pale green moon rocking over the black water."],"rain":["Rain taps on the hollow glass globes, adding a soft bright patter to the wash on the gravel."],"winter":["Rime frost coats the hemp netting. The cold glass spheres ring high and clear above the frozen bay."],"again":["The netted floats swing slow and steady until the last amber globe settles back into the breeze."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"up-ended-skiff",
 size:"stop",
 kind:"Upright skiff sundial",
 on:"shore",
 wild:true,
 name:"The Up-Ended Skiff",
 x:-10545,
 z:1110,
 yaw:4.126,
 r:26,
 sight:[
  [0,14,12],
  [0,-8,8]
 ],
 text:"A red-and-white wooden skiff stands planted nose-up in a ring of twelve whitewashed boulders, with crossed ash oars bolted across her gunwales and a bell at her stem.",
 buildings:[],
 props:[
  {"id":"sundial","type":"sign","custom":"south-upright-skiff","x":0,"z":3.2,"a":0},
  {"id":"sign","type":"sign","x":-4.2,"z":3.4,"a":0.3,"text":"LAKE NIPISSING SUNDIAL\nIF SHADOW IS WET, PULL HARDER"},
  {"id":"bench","type":"bench","x":4,"z":0.2,"a":-0.4}
 ],
 paths:[
  [0,-9,0,4.4,1.4]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"ring-sundial","do":"ring","x":0,"z":4.6,"y":1.5,"sound":"bell-ship","label":"Ring the stem bell and check the hour","lines":["The stem bell clangs and both ash oars dip smartly in salute. By the boulder shadow it is somewhere between mid-morning and time to check the bilge."],"night":["No sun at all, so the upright skiff points straight at the North Star and refuses to tell the hour."],"rain":["Rain sheets down the varnished planking. According to the signboard, this means you should have rowed faster."],"winter":["Drifted snow buries half the whitewashed dial stones while the crossed oars point stubbornly into the lake wind."],"again":["Both oars swing up and drop with a crisp wooden clack. Still the only skiff on the lake that never takes on water."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"weather-stone",
 size:"stop",
 kind:"Roadside weather stone",
 on:"road",
 name:"The Township Weather Stone",
 x:35178.44,
 z:19150.89,
 yaw:3.03844,
 r:26,
 sight:[
  [0,14,12],
  [0,-8,8]
 ],
 text:"A grand red-painted timber gallows with a shingled roof stands beside the lonely high road, holding up one ordinary grey granite boulder on a ship’s anchor chain.",
 buildings:[],
 props:[
  {"id":"gallows","type":"sign","custom":"south-weather-stone","x":0,"z":0,"a":0},
  {"id":"sign","type":"sign","x":-2.8,"z":1.4,"a":0.25,"text":"NIPISSING ROAD WEATHER STONE\nWET: RAIN · SWINGING: WIND · GONE: TORNADO"},
  {"id":"hitch","type":"hitch","x":3.6,"z":2.2,"a":-0.3},
  {"id":"trough","type":"trough","x":4,"z":0.4,"a":-0.3}
 ],
 paths:[
  [0,11.2,0,2,1.6]
 ],
 people:[],
 finds:[],
 doings:[
  {"id":"shove-stone","do":"turn","x":0,"z":2.2,"y":1.1,"sound":"stone","label":"Give the weather stone a shove","lines":["You give the hanging boulder a hearty shove and set it penduluming on its chain. According to the painted board, the road is now experiencing a sudden local gale."],"night":["In the ridge lantern’s glow the granite boulder swings dark and heavy. The painted board has no ruling for midnight, which seems fair."],"rain":["The stone is thoroughly wet and swaying gently. The township board confirms, with complete scientific confidence, that it is raining."],"winter":["A neat cap of snow sits on top of the dangling boulder. You nudge it anyway and a dry puff showers down off the chain."],"again":["Another solid push sends the weather stone clanking on its iron links. Still present, so no tornado yet."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"cedar-point-ledge",
 size:"stop",
 kind:"Cedar point",
 on:"shore",
 name:"Cedar Point Ledge",
 x:-14569,
 z:10753,
 yaw:2.36,
 r:28,
 wild:true,
 text:"A flat cedar-shaded granite shelf at the water’s edge. Across the narrow bay, pines rise dark against the west.",
 sight:[
  [0,26,14]
 ],
 buildings:[],
 props:[
  {"id":"point-bench","type":"bench","custom":"cedar-point-bench","x":0,"z":3.5,"a":0},
  {"type":"stones","x":4.8,"z":1.2,"a":0.3}
 ],
 paths:[
  [0,-14,0,4.5,1.1]
 ],
 doings:[
  {"id":"ledge-seat","do":"sit","x":2.4,"z":6.2,"a":0,"y":0.18,"label":"Sit on the cedar ledge","lines":["Clear dark water washes slow over the granite shelf.","Cedar resin hangs warm in the still air."],"night":"The far pine shore turns to a dark seam under the stars."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"elf",
 roadside:true
},
{
 id:"the-lost-mile",
 size:"stop",
 kind:"Survey crest",
 on:"bush",
 name:"The Lost Mile",
 x:-29000,
 z:-15000,
 yaw:0,
 r:44,
 wild:true,
 text:"Round a pair of granite outcrops on the high crest stand a brass survey tripod, a painted map easel, and a range flag marking the gap between Mile 14 and Mile 16.",
 sight:[
  [-54,24,9],
  [-22,10,8],
  [0,-24,14],
  [10,-8,10]
 ],
 buildings:[],
 props:[
  {"id":"survey-glass","type":"telescope","x":3.8,"z":-2.2,"a":0},
  {"id":"map-easel","type":"easel","x":-2.2,"z":-3.2,"a":0.35},
  {"id":"field-table","type":"table","x":-6.2,"z":-4.8,"a":0.25},
  {"id":"survey-flag","type":"flag","x":7.8,"z":-5.2,"a":0},
  {"id":"camp-fire","type":"fire","x":-3.8,"z":2.4,"a":0},
  {"id":"camp-bench","type":"bench","x":4.2,"z":3.8,"a":-0.5},
  {"type":"stones","x":-11.5,"z":8.5,"a":0.6},
  {"type":"stones","x":-7.8,"z":2.2,"a":0.2},
  {"id":"chain-rail","type":"hitch","custom":"survey-chain-stakes","x":1.4,"z":1.2,"a":-0.15},
  {"type":"stones","x":-0.6,"z":1.2,"a":0.1},
  {"type":"stones","x":3.4,"z":1.2,"a":0.5},
  {"type":"crates","x":-8.8,"z":-4.5,"a":0.3}
 ],
 paths:[
  [-22,10,-11,5,1.2],
  [-11,5,-1.5,1.5,1.2],
  [-1.5,1.5,3.8,-2.2,1.1],
  [-1.5,1.5,-6.2,-4.8,1.1]
 ],
 beasts:[
  {"kind":"horse","x":9.5,"z":-7.5,"n":1,"a":-0.9}
 ],
 doings:[
  {"id":"chain-gap","do":"measure","x":0,"z":1.5,"feet":5279,"flag":"mile-chained","label":"Pull the survey chain between the stakes","lines":["{feet} feet to the pin. Yvette taps the brass link and says the extra foot must have shrunk in the dew.","{feet} feet this time. She turns the notebook sideways and starts a fresh column.","{feet} feet between the pegs. The stakes have not moved an inch."],"winter":"Cold brass sticks to your gloves. {feet} feet across the crusted snow.","heard":"the-doors"},
  {"id":"sight-glass","do":"listen","x":3.8,"z":-0.8,"needs":"mile-chained","shut":"Pull the chain between the stakes first or Yvette will not let you touch the brass eyepiece.","label":"Look through the survey glass","lines":["Through the brass lens, a long green trough of pine runs dead straight for five miles.","Far down the line, a lone red rag flutters on a birch stake nobody has fetched since old."],"night":"The crosshairs bisect a cold blue star right over the north ridge."}
 ],
 finds:[
  {"id":"brass-plumb","x":-6.2,"z":-4.4,"y":0.85,"label":"Look inside the survey satchel","text":"Four folded township sheets where Mile 15 is crossed out and pencilled back in five different places. Inside the side pocket sits a dry loaf of bannock.","give":{"bannock":1}}
 ],
 people:[
  {"id":"yvette","name":"Yvette Dunlop","sex":"f","age":52,"craft":"chainwoman","looks":"canvas coat with six pockets, brass compass on a strap, rolled maps under one arm","temper":"chatty","day":[[6,"camp-fire","fries bacon"],[8,"survey-glass","sights ridge"],[12,"camp-bench","eats lunch"],[14,"map-easel","sketches contour"],[18,"field-table","checks figures"],[21,"camp-fire","tends embers"]],"lines":{"hello":["You see, Mile 14 is down by the alder creek and Mile 16 is on the next ridge, and on paper there are sixty-six feet to a chain and eighty chains to a mile, which reminds me of my sister’s pantry shelf that never sat level either. What were you asking?","You see, Mile 14 is down by the alder creek and Mile 16 is on the next ridge, and on paper there are sixty-six feet to a chain and eighty chains to a mile, which reminds me of my sister’s pantry shelf that never sat level either. What were you asking?","Pull the brass chain from the red stake if your hands are steady. My mare keeps nudging the tripod whenever I turn around to boil water."],"again":["Back already! I was just telling the horse that if we start from the east boulder instead of the pine stump we get an extra four yards, which is almost enough for a garden shed, though I do not need a shed up here.","Look through the glass when you have chained the pegs. I wiped the dust off with my sleeve."],"evening":["Best light for reading the brass scale is right before dusk, except the midges come out and I forget whether I carried the three."],"rain":["Wet ink runs right down the township lines. Last Tuesday my road turned into a creek before lunch."],"winter":["Good thing about snow is the bushes flatten down and you can sight twice as far, though my fingers get too stiff to write a neat seven."],"known":["You actually read the chain straight off the brass tag instead of guessing. My uncle could never do that."],"trouble":["Whoa there, put that down before you chip my tripod! It took three months to ship that lens up from Crown Shore."],"about":["I walked over east last week and found twenty-three doors standing in the grass with no walls at all, which reminded me of a barn raising near Warren bay where we forgot the ridgepole, only nobody was laughing at those doors.","South-west of here there is a porch with seven seats and a good tea kettle."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"first-bell",
 name:"The First Bell",
 x:-32302,
 z:4075,
 yaw:1.743,
 text:"The school is still eight kilometres away.",
 size:"stop",
 kind:"Footpath",
 on:"bush",
 r:20,
 wild:true,
 sight:[
  [0,39,5],
  [0,-16,4]
 ],
 paths:[
  [0,18,0,-18,1.4],
  [0,1,-3,1,1.3]
 ],
 buildings:[],
 props:[
  {"id":"iron","type":"sign","custom":"reef-bell","x":-2.6,"z":0,"a":0},
  {"type":"sign","x":2.6,"z":-1,"a":-0.35,"text":"FIRST BELL · MISS PELL"}
 ],
 doings:[
  {"id":"ring-reef","do":"ring","x":-2.6,"z":1.3,"y":1,"reach":3,"label":"Ring the first bell","shared":true,"lines":["A small bell answers from the west. There is still time.","Two bells answer. There is rather less time.","From very close at hand, the sound of somebody running."],"night":"It goes on ringing in the dark. Tomorrow will have to do."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"bee-linen",
 name:"The Bee Wash",
 x:-33857,
 z:10135,
 yaw:-2.18,
 text:"Three white shirts on the line. The sleeves are full of bees.",
 size:"stop",
 kind:"Footpath",
 on:"bush",
 r:20,
 wild:true,
 sight:[
  [0,39,5],
  [0,-16,4],
  [-5.5,0,4]
 ],
 paths:[
  [0,18,0,-18,1.4],
  [0,1,-3,1,1.3]
 ],
 buildings:[],
 props:[
  {"type":"lantern","x":-1.22,"z":-0.85,"a":-0.45},
  {"type":"washing","custom":"bee-shirts","x":-3,"z":0,"a":0},
  {"type":"beehives","x":3,"z":-2,"a":-0.7},
  {"type":"barrels","x":-5.5,"z":1,"a":0.12}
 ],
 doings:[
  {"id":"shake-sleeve","do":"turn","x":-2,"z":0.7,"y":1.2,"label":"Shake a sleeve","sound":"cloth","lines":["A cloud of bees goes off towards the hives. One stays behind to see what you do.","The last one has gone into your sleeve."],"winter":"The shirt keeps its shape. So do the cuffs.","rain":"Every bee on the line has taken shelter in one pocket."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"orc",
 roadside:true
},
{
 id:"granite-trough-spring",
 size:"stop",
 kind:"Roadside spring",
 on:"road",
 name:"Granite Trough Spring",
 x:-28698.56,
 z:-2936.97,
 yaw:1.5946,
 r:15,
 text:"A clear cold spring bubbling out of a pink granite seam and piped along a split cedar spout into a hollowed horse trough beside the Veilwater road.",
 props:[
  {"type":"trough","x":0,"z":0,"a":0},
  {"type":"stones","x":0,"z":-2,"a":0.3},
  {"type":"bench","x":3,"z":0,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"spring-herbs","x":-2,"z":-1,"y":0.3,"label":"Gather wild herbs beside the spring overflow","text":"Thick tufts of fresh yarrow and sweet willow grow right in the cool splash of the cedar spout.","give":{"yarrow":2,"willowtea":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"split-boulder-tally",
 size:"stop",
 kind:"Roadside landmark",
 on:"road",
 name:"Split-Boulder Tally",
 x:-29022.16,
 z:1930.21,
 yaw:-3.03561,
 r:15,
 text:"A house-sized granite boulder crowding the road shoulder with seven bent iron wedges jammed fast in one hairline seam and tall white letters painted across its flank: “ROCK 7, MEN 0.”",
 props:[
  {"type":"stones","x":0,"z":-2,"a":0.1},
  {"type":"sign","x":2,"z":-1,"a":-0.2,"text":"Rock 7, Men 0"},
  {"type":"crates","x":-2,"z":1,"a":0.3}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"eighth-wedge","x":-2,"z":2,"y":0.3,"label":"Pick up the eighth iron wedge in the ferns","text":"Dropped ten feet back where some exasperated road-builder finally quit swearing lie two clean iron splitting wedges.","give":{"wedge":2}}
 ],
 race:"human",
 roadside:true
}
]
