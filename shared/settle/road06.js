// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"stop-choir-beaver",
 size:"stop",
 kind:"Meadow trail clue",
 on:"bush",
 wild:true,
 name:"Psalm-Page Beaver Dam",
 x:-13100,
 z:4600,
 yaw:2.54,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Gilt-edged psalm sheets flutter from peeled alders along a mossy creek where a parish crate was hauled through the sedges.",
 buildings:[],
 props:[
  {"id":"stump","type":"stump","custom":"south-beaver-work","x":0,"z":0,"a":0},
  {"id":"damwood","type":"woodpile","x":4,"z":1,"a":-0.6},
  {"id":"seat","type":"bench","x":-2.6,"z":1.8,"a":0.4}
 ],
 paths:[
  [0,-2,0,8,1],
  [0,0,-2.6,1.8,0.9]
 ],
 finds:[
  {"id":"choir-beaver-clue","x":0,"z":0,"y":0.8,"label":"Read the cedar shingle wedged in the stump","text":"Written in blunt carpenter’s pencil by a kind fisherman: \"FOUND FATHER’S HYMNAL CRATE BEFORE THE BEAVERS ATE ST. AUGUSTINE! ROWED IT DRY NEARLY THREE MILES NORTH-NORTHEAST TO THE LITTLE WOODED ISLAND COVE.\" Two cedar boat-pegs sit beside it.","give":{"peg":4,"berries":2}}
 ],
 doings:[
  {"id":"dry-psalm","do":"borrow","x":0,"z":1,"y":0.8,"sound":"page","label":"Smooth a damp psalm sheet on the stump","lines":["You peel a gilt-edged leaf off the alder twigs and weight it flat with a pebble; black square notes shine clear in the sun."],"again":["The ink has dried crisp enough to hum a bar of plainsong right beside the creek. Pages saved here: {all}."],"rain":["You tuck the loose sheet dry beneath the cedar shingle before the drops blur the Latin."],"flag":"psalm-dried"},
  {"id":"hear-beaver","do":"listen","x":-2.6,"z":1.8,"y":0.5,"sound":"splash","needs":"psalm-dried","shut":"Rescue a loose psalm sheet off the alders first.","label":"Sit quiet and listen to the beaver creek","lines":["Downstream a broad flat tail slaps the dark pool once, and cool water spills soft over peeled alder sticks."],"again":["A red-winged blackbird drops onto the dam logs and sings three clear notes right over the hush of the creek."],"night":["Only steady water over fresh cedar chips, and pale moonlight catching gilt paper on the bank."]}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-choir-cove",
 size:"stop",
 kind:"Sheltered island cache",
 on:"island",
 wild:true,
 name:"Hymnal Cove",
 x:-11865,
 z:305,
 yaw:0,
 r:15,
 sight:[
  [0,22,12],
  [0,-36,16]
 ],
 text:"In a granite hollow on a wooded offshore island, a waxed parish crate rests dry on driftwood skids beside a cold lantern.",
 buildings:[],
 props:[
  {"id":"hymnbox","type":"crates","custom":"south-echo-cliff","x":0,"z":0,"a":0},
  {"id":"seat","type":"bench","x":-3,"z":2,"a":0.5},
  {"id":"canoe","type":"canoe","x":-4,"z":5,"a":0.4},
  {"id":"driftwood","type":"woodpile","x":3,"z":-2,"a":0.2},
  {"id":"lamp","type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-3,0,34,1.8],
  [0,1,-3,2,0.9],
  [0,1,2,1,0.9]
 ],
 finds:[
  {"id":"choir-books-found","x":0,"z":0,"y":0.7,"label":"Check the oilcloth-wrapped parish crate","text":"Every leather-bound hymnal of Sainte-Cécile sits crisp and dry inside! Tucked under the top strap is a grateful note from the fisherman along with six silver coins, ink, and a bottle of herbal cordial.","give":{"gold":6,"ink":2,"cordial":1}}
 ],
 doings:[
  {"id":"hum-first","do":"play","x":-0.8,"z":1.2,"y":0.8,"note":2,"order":1,"label":"Hum the opening vespers note","lines":["A low steady D carries off the granite hollow and skims out across the quiet cove water."],"again":["The island granite catches the opening note rounder than before, warm against the pines."]},
  {"id":"hum-second","do":"play","x":0,"z":1.2,"y":0.8,"note":5,"order":2,"label":"Hold the middle fourth","lines":["The second note rises cleanly through the cedar boughs, bright over the lapping shallows."],"again":["Your voice settles straight into the pocket between the cove rocks."]},
  {"id":"hum-amen","do":"play","x":0.8,"z":1.2,"y":0.8,"note":7,"order":3,"label":"Finish the island Amen","lines":["A clean clear fifth hangs over the driftwood skids and fades gently toward the far shore."],"again":["Three bars of Sainte-Cecile’s plainsong hold true across the water. Verses sung here: {all}."],"finish":"Three clean notes of Sainte-Cecile’s vespers drift out across the sheltered cove, and a loon answers long and clear from the far shoal."},
  {"id":"light-cove","do":"light","x":2,"z":1,"y":0.9,"sound":"lantern","label":"Light the cold cove lantern","lines":["A steady yellow flame wakes inside the glass and throws warm bars across the pulled-up canoe bow."],"again":["The dry wick catches at once; the little granite hollow glows snug against the lake wind."],"night":["Warm lantern light pools across the dark cove stones and marks the landing clean from the water."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-cider-press",
 size:"stop",
 kind:"Bush cider press",
 on:"bush",
 name:"The Wayside Cider Press",
 x:-19768,
 z:14041.21,
 yaw:-3.02991,
 r:22,
 text:"An iron-screw wooden apple press stands beneath a hemlock in the far north-west timber, smelling faintly of pressed pomace and late wasps.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"barrels","x":-2.4,"z":0,"a":0.2},
  {"type":"table","custom":"bush-cider-press","x":2.4,"z":0,"a":-0.1},
  {"type":"crates","x":0,"z":-3,"a":0.4},
  {"type":"lantern","x":-2.4,"z":2.6,"a":0}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 finds:[
  {"id":"cider-jug","x":2,"z":0,"y":0.8,"label":"Check the corked stoneware cider jug","text":"Left on the press bed with a tag reading \"TRY A CUP, LEAVE A COPPER\" sits a cool stoneware jug of spiced apple cordial and a clean sack of autumn berries.","give":{"cordial":1,"berries":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-wash-boiler",
 size:"stop",
 kind:"Creekside wash-place",
 on:"road",
 name:"Copper-Boiler Crossing",
 x:-19679.61,
 z:-8266.75,
 yaw:-1.58041,
 r:20,
 text:"A bright line of flapping linen sheets snaps beside a steaming copper wash-boiler right on the road verge. A brisk creekside laundress stirs lye soap with a peeled spruce paddle.",
 sight:[
  [-1,26,18],
  [-24,34,10],
  [22,34,10]
 ],
 buildings:[],
 props:[
  {"id":"wash-line","type":"washing","x":-2.4,"z":11,"a":0.18},
  {"id":"copper-boiler","type":"kettle","custom":"copper-wash-boiler","x":1,"z":12.2,"a":0}
 ],
 paths:[
  [-0.2,13.6,-0.7,21,0.7]
 ],
 doings:[
  {"id":"stoke-boiler","do":"light","x":1,"z":13.8,"sound":"sizzle","shared":true,"flag":"boiler-stoked","label":"Feed dry cedar chips under the copper boiler","lines":["Blue cedar smoke curls under the copper belly; the soapy suds roll up in a clean white plume scented with spruce.","Boil {all} keeps the kettle singing loud enough to hear from the bend. Nora nods approvingly without dropping her paddle.","Crisp sparks snap under the stones while the freshly hung linen lifts high in the warm draft."],"rain":"Rain hisses off the hot copper rim, sending thick sweet-smelling steam straight across the road.","winter":"Frosty air turns the wash-boiler plume into a tall white beacon visible half a mile down the cut."}
 ],
 finds:[
  {"id":"boiler-linen","x":-2.2,"z":12.4,"y":0.9,"label":"Check the folded linen bundle on the stone","text":"Tucked under a clean granite weight sit two rolls of bleached linen dressing and a bar of pine-tar salve.","give":{"dressing":2,"salve":1}}
 ],
 people:[
  {"id":"nora","name":"Nora MacAllister","sex":"f","age":49,"craft":"creekside laundress","looks":"rolled linen sleeves, birch stirring paddle, red-knuckled hands and a crisp tartan scarf","temper":"brisk","day":[[6,"copper-boiler","boils linen"],[11,"wash-line","pins wet sheets"],[15,"copper-boiler","stirs lye suds"],[20,"wash-line","folds dry cloth"]],"lines":{"hello":["Throw a handful of dry cedar under the copper if you want to make yourself useful.","Throw a handful of dry cedar under the copper if you want to make yourself useful.","Teamsters bring me shirts that can stand upright on their own and expect them back white as snow by supper."],"again":["Back again? Good, the wind swung west and the sheets dried in forty minutes flat.","My copper kettle held its boil clean since you passed. Best fire-stone on the north road."],"evening":["Sheets come off the line before dewfall or they smell like swamp alder all week."],"rain":["Free rinsing water from the sky, I say, so long as the fire stays under the belly."],"winter":["Boil them hot, hang them stiff as shingles, and knock the frost off indoors. Cleanest wash of the year."],"known":["There is a traveller who knows dry kindling from green poplar! Warm your hands by the copper."],"trouble":["Take that weapon three paces back from my clean sheets before I chase you with a boiling paddle!"],"about":["South on the Cache Bay road four bullfrogs own a whole pine horse trough and argue with every rider.","Out on the bay shoal a lone storm-lantern post throws rainbow light off its cracked prism lens.","Step upwind of the suds if your boots are muddy! Soft creek water here beats every iron-rust well between Sturgeon’s Gate and Cache Bay."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-snow-gauge",
 size:"stop",
 kind:"Winter depth pole",
 on:"bush",
 name:"The Twelve-Foot Snow Gauge",
 x:-16512.14,
 z:-11710.49,
 yaw:1.57954,
 r:22,
 text:"A tall cedar post painted in red and white foot bands rises out of a far south-west clearing, with a brass tack hammered at the nine-foot mark reading JAN old.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"flag","custom":"snow-gauge-mast","x":0,"z":0.6,"a":0},
  {"type":"bench","x":-2.8,"z":2.4,"a":0.3}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 doings:[
  {"id":"read-snow-mark","do":"measure","x":0,"z":2.4,"sound":"creak","feet":9,"label":"Check the brass winter depth tack","lines":["Nine feet of snow in old. Your hand barely reaches the six-foot band from bare ground.","Chalk mark {n} added near the bottom band. Nobody has beaten January old yet."],"winter":"The drift already buries the three-foot stripe."}
 ],
 finds:[
  {"id":"snow-gauge-tin","x":2,"z":2,"y":0.9,"label":"Open the weather-keeper’s record box","text":"Inside the copper tally box sit a pencil stub, a neat ledger of frost dates, two coins, and a warm bottle of willow-bark tea.","give":{"gold":2,"willowtea":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-stump-organ",
 size:"stop",
 kind:"Musical folly",
 on:"road",
 name:"The Six-Stump Organ",
 x:-16829.19,
 z:3705.84,
 yaw:1.10068,
 r:20,
 text:"Six hollow cedar stumps stand sawn in an open arc right beside the road like organ pipes, two maple mallets resting across the bass rim.",
 sight:[
  [2,56,6],
  [3,26,18],
  [26,34,10],
  [-20,34,10]
 ],
 buildings:[],
 props:[
  {"id":"pipe-1","type":"stump","custom":"cedar-pipe","x":-0.75,"z":12.6,"a":0.35},
  {"id":"pipe-2","type":"stump","custom":"cedar-pipe","x":0.25,"z":11.6,"a":0.2},
  {"id":"pipe-3","type":"stump","custom":"cedar-pipe","x":1.3,"z":11.1,"a":0.07},
  {"id":"pipe-4","type":"stump","custom":"cedar-pipe","x":2.4,"z":11.1,"a":-0.07},
  {"id":"pipe-5","type":"stump","custom":"cedar-pipe","x":3.45,"z":11.6,"a":-0.2},
  {"id":"pipe-6","type":"stump","custom":"cedar-pipe","x":4.45,"z":12.6,"a":-0.35}
 ],
 paths:[
  [1.85,12.8,2.4,20,0.75]
 ],
 doings:[
  {"id":"pipe-low","do":"play","x":-0.5,"z":13.5,"note":0,"order":1,"sound":"note","label":"Strike the wide bass stump","lines":["A warm hollow boom rolls straight down the ditch and makes the birch leaves shiver."]},
  {"id":"pipe-mid","do":"play","x":1.2,"z":12.2,"note":4,"order":2,"sound":"note","label":"Strike the middle cedar pipe","lines":["Dry cedar rings clean as a chapel bell across the verge."]},
  {"id":"pipe-high","do":"play","x":2.6,"z":12.2,"note":7,"order":3,"sound":"note","label":"Strike the fifth pipe","lines":["A bright woody fifth lifts clear over the road."]},
  {"id":"pipe-top","do":"play","x":4.2,"z":13.5,"note":12,"order":4,"sound":"note","flag":"stump-chord","shared":true,"label":"Strike the slender treble stump","lines":["A crisp high octave answers from the narrowest hollow trunk."],"finish":"All six cedar hollows hum together down the road. On chord {all} a jay answers back from the spruce on the exact fifth."}
 ],
 finds:[
  {"id":"stump-organ-cache","x":-0.2,"z":12.8,"y":0.8,"label":"Peer down the tallest hollow cedar pipe","text":"Someone dropped three shiny silver coins into the bass stump for luck, right on top of a folded packet of spruce-gum drops and a fine yarrow poultice.","give":{"gold":3,"gum":2,"poultice":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-hay-rack",
 size:"stop",
 kind:"Winter fodder crib",
 on:"road",
 name:"Clover Hay-Rack",
 x:-16014.22,
 z:2435.5,
 yaw:0,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"A tall slatted cedar hay crib built for winter logging teams still smells of cured timothy and red clover by the road.",
 buildings:[],
 props:[
  {"id":"crib","type":"fence","custom":"south-hay-rack","x":0,"z":0,"a":0},
  {"id":"trough","type":"trough","x":3,"z":2,"a":0.3},
  {"id":"cart","type":"cart","x":-4,"z":-1,"a":-0.5}
 ],
 beasts:[
  {"kind":"cow","x":3,"z":-1.5,"n":1}
 ],
 paths:[
  [0,-2,0,22,1.1],
  [0,0,3,-1.5,0.9],
  [0,0,-4,-1,0.9]
 ],
 finds:[
  {"id":"hay-rack-sack","x":-4,"z":-1,"y":0.7,"label":"Pull the burlap oat-sack from under the hay","text":"Dry and untouched by mice inside a stitched canvas bag sit clean rolled oats, travel grain, and a brass horse-bell worth two coins.","give":{"gold":2,"grain":3,"oatcakes":1}}
 ],
 doings:[
  {"id":"fork-clover","do":"feed","x":0,"z":1.2,"y":0.9,"sound":"hay","label":"Pull a tuft of sweet red clover","lines":["Cured timothy and dried clover blossoms rustle loose from the slats, smelling sharply of July hayfields."],"again":["Golden hay-dust lifts into the road sun as you loosen a fuller armful. Bundles pulled here: {all}."],"winter":["Frosty clover snaps dry between your mittens, still sweet enough to draw every deer on the ridge."],"flag":"hay-pulled"},
  {"id":"feed-cow","do":"feed","x":2.6,"z":-0.6,"y":0.9,"sound":"moo","needs":"hay-pulled","shut":"Pull a fresh tuft of cured clover from the cedar crib first.","label":"Hold the clover out to the red road cow","lines":["She wraps a rough warm tongue neat around the hay, chews with slow dignity, and lets out a low grateful rumble."],"again":["The calm red cow remembers your bootstep and lowers her broad forehead straight toward your sleeve for a scratch."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-rail-anvil",
 size:"stop",
 kind:"Bush tinker block",
 on:"bush",
 name:"The Wagon Iron Anvil",
 x:-20202.73,
 z:-16012.28,
 yaw:3.12308,
 r:22,
 text:"A four-foot length of cast-off steel rail sits spiked atop a broad tamarack block in a northern clearing, beside a small coal hearth worn bright by travelling smiths.",
 sight:[
  [0,22,12]
 ],
 buildings:[],
 props:[
  {"type":"stump","custom":"rail-anvil-forge","x":0,"z":0,"a":0},
  {"type":"crates","x":3,"z":-1,"a":0.3}
 ],
 paths:[
  [0,-2,0,14,1.2]
 ],
 doings:[
  {"id":"ring-rail","do":"ring","x":0,"z":1.9,"sound":"parry","label":"Tap the steel rail with a loose bolt","lines":["A high clear note rings off the rail and carries straight across the spruce tops.","Strike {n}. The steel hums under your knuckles for five full seconds."]}
 ],
 finds:[
  {"id":"rail-anvil-box","x":3,"z":-1,"y":0.6,"label":"Open the tinker’s horseshoe nail box","text":"Inside a charred pine box lie spare steel bars, iron spikes, and a crisp lump of hardwood charcoal.","give":{"nsteel":1,"spikes":2,"charcoal":2}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-eel-weir",
 size:"stop",
 kind:"Stone fish weir",
 on:"shore",
 name:"Willow-Wattle Fish Weir",
 x:-21100,
 z:-681,
 yaw:2.72,
 r:15,
 sight:[
  [0,20,18],
  [0,-12,12]
 ],
 bare:[
  [0,4.2,2.6],
  [1.2,3.4,2]
 ],
 text:"Low V-shaped lines of stacked river cobbles and woven willow hurdles jut from the shore into clear shallows, channelling pickerel and eels straight toward a basket trap.",
 buildings:[],
 props:[
  {"type":"stones","x":1.4,"z":3.8,"a":0.1},
  {"type":"nets","custom":"eel-weir-creel","x":0,"z":4.4,"a":-0.15},
  {"type":"fishrack","x":2.6,"z":-1.4,"a":0.2}
 ],
 paths:[
  [0,2.6,0,-9,1]
 ],
 finds:[
  {"id":"eel-weir-basket","x":0,"z":4,"y":0.55,"label":"Lift the woven willow creel","text":"Two fat fresh pickerel flop inside the wet willow trap alongside a dry packet of braided twine and spit-roasted fish left on the smoking rack.","give":{"fish":3,"spitfish":1}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-lighthouse-lens",
 size:"stop",
 kind:"Shoal beacon post",
 on:"island",
 name:"Lantern-Glass Shoal",
 x:-16250,
 z:-2028,
 yaw:2.75,
 r:16,
 text:"A lone tall storm-lantern post stands bolted into bare granite right above the shoal water, its cracked glass prism throwing bright bars across the rock.",
 sight:[
  [0,20,18],
  [0,-16,14]
 ],
 buildings:[],
 props:[
  {"id":"shoal-beacon","type":"lantern","custom":"shoal-beacon-lens","x":0,"z":0,"a":0},
  {"type":"stones","x":-2.1,"z":1.1,"a":0.35}
 ],
 paths:[
  [-0.6,-5.5,-0.2,-1.4,0.55]
 ],
 doings:[
  {"id":"trim-beacon","do":"light","x":0,"z":1.9,"sound":"lantern","shared":true,"flag":"shoal-trimmed","label":"Trim the cracked-prism beacon wick","lines":["The brass thumb-wheel catches and the flame steadies bright amber, throwing a clean rainbow bar across the wet granite.","Trim {all}: clean soot off the chipped prism and the beam reaches half a mile out over the dark shoals.","Coal-oil catches with a soft whisper; gulls lift off the outer rock and circle once."],"rain":"Rain steams off the warm iron hood while the prism throws shivering rainbows onto the slick stone.","night":"Instantly the cracked prism cuts two bright spokes straight out across black Nipissing water."}
 ],
 finds:[
  {"id":"beacon-oil-tin","x":-1.5,"z":1,"y":0.6,"label":"Check the keeper’s soldered oil chest","text":"Packed in excelsior shavings sit two full pots of clear coal-oil, spare cotton lamp-wicks, and a glowing firepot kept for signal flares.","give":{"oil":3,"firepot":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-heron-perch",
 size:"stop",
 kind:"Bird-watcher blind",
 on:"island",
 wild:true,
 name:"Blue-Heron Point",
 x:-21195,
 z:1594,
 yaw:0.394,
 r:15,
 sight:[
  [0,22,12],
  [0,-16,12]
 ],
 text:"A woven cedar-bough blind faces a silver pine snag where great blue herons dry their wings each morning.",
 buildings:[],
 props:[
  {"id":"snag","type":"stones","custom":"south-heron-snag","x":0,"z":0,"a":0},
  {"id":"glass","type":"telescope","x":1.4,"z":1.2,"a":0.1},
  {"id":"seat","type":"bench","x":-2,"z":-1,"a":0.4},
  {"id":"easel","type":"easel","x":3,"z":0,"a":-0.3}
 ],
 paths:[
  [0,-2,0,26,1.1],
  [0,1,-2,-1,0.9],
  [0,1,3,0,0.9]
 ],
 finds:[
  {"id":"heron-sketch-tin","x":3,"z":0,"y":0.8,"label":"Inspect the brass watercolour box","text":"Inside a naturalist’s copper sit charcoal pencils, a bottle of India ink, dried juniper berries, and two silver coins wedged behind a feather study.","give":{"gold":2,"ink":2,"juniper":2}}
 ],
 doings:[
  {"id":"glass-snag","do":"measure","x":0,"z":1.8,"y":1.1,"sound":"heron","label":"Sight the silver snag through the spyglass","lines":["Through the brass lens, a great blue heron stands motionless on the bleached limb, yellow eye locked on the bright shallows below."],"again":["She opens slate-blue wings four feet wide in the morning sun, shakes three silver drops free, and folds them tight again. Sightings noted: {all}."],"rain":["In the steady squall she pulls her long neck down into her grey shoulders like a folded umbrella and waits it out."],"flag":"heron-sighted"},
  {"id":"sit-blind","do":"sit","x":-2,"z":-1,"y":0.48,"a":0.4,"sound":"wings","needs":"heron-sighted","shut":"Glass the bleached pine snag first so you do not startle the birds.","label":"Sit quiet inside the cedar blind","lines":["Slow wide wingbeats sweep past the sedge point, silent except for the soft rush of air off grey primary feathers."],"again":["You sit motionless behind the woven cedar boughs while ripples turn gold around the heron’s stilts."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"stop-canoe-crib",
 size:"stop",
 kind:"Winter boat rack",
 on:"island",
 wild:true,
 name:"Cedar Canoe Crib",
 x:-22380,
 z:435,
 yaw:1.96,
 r:15,
 sight:[
  [0,22,12],
  [0,-16,12]
 ],
 text:"Four notched cedar crotches form a dry boat-cradle above spring ice, holding an overturned bark canoe and ash paddles.",
 buildings:[],
 props:[
  {"id":"canoe","type":"canoe","custom":"south-canoe-crib","x":0,"z":0,"a":0},
  {"id":"horse","type":"sawhorse","x":0,"z":3,"a":0},
  {"id":"cedarstack","type":"woodpile","x":-4,"z":-2,"a":0.6},
  {"id":"seat","type":"bench","x":3.2,"z":1.2,"a":-0.5}
 ],
 paths:[
  [0,-2,0,28,1.1],
  [0,1,3.2,1.2,0.9],
  [0,0,-4,-2,0.9]
 ],
 finds:[
  {"id":"canoe-crib-kit","x":0,"z":0,"y":0.7,"label":"Check the gum-patching kit under the gunwale","text":"Tied neatly to the centre thwart are hard cakes of spruce pitch, deer tallow, birchbark strips, and six hand-carved maple boat-pegs.","give":{"gum":3,"grease":1,"peg":6}}
 ],
 people:[
  {"id":"rowland","name":"Rowland Harbison","sex":"m","age":61,"craft":"canoe mender","looks":"pitch-blackened thumbs, crooked cedar-bark hat, bone awl tucked in his wool vest","temper":"calm","day":[[6,[0,2.1],"checks seams"],[10,"horse","melts spruce gum"],[15,"cedarstack","splits ribs"],[19,"seat","carves paddles"]],"lines":{"hello":["Never store a bark canoe flat on wet moss. Lift her clean onto cedar crotches where the wind dries the lashings and the mice cannot climb.","Good winter-peeled birchbark and spruce root will outlast two cedar skiffs if you respect the rocks at the French mouth."],"again":["Seams stayed tight through the last squall. Give the bow hull a gentle tap and hear how dry she rings.","Spruce gum needs just enough deer tallow to flex in cold water without cracking on the first shoal."],"evening":["Best hour on the river mouth is dusk, when the breeze dies and a sixteen-foot hull glides without a whisper."],"rain":["Rain swells cedar planking tight, though it makes heating pitch a stubborn job."],"winter":["Ice piles six feet high on this islet in March. Up on those crotches she rides dry above every floe."],"known":["You have a gentle knuckle on bark. Help me smooth the bow pitch if you have a minute."],"trouble":["A muskie fisherman dragged a copper kettle across my freshly gummed keel last month and blamed the rocks."],"about":["Mended voyageur hulls and river canoes forty seasons. A quiet seam never leaks and never brags."]},"people":"elf"}
 ],
 doings:[
  {"id":"sound-hull","do":"knock","x":0,"z":1.4,"y":0.8,"sound":"wood","label":"Tap the overturned birchbark hull","lines":["The curved golden bark answers like a taut spruce drum, dry and sound from bow stem to centre thwart."],"again":["Rowland listens with one eye shut and nods once: not a loose rib or cracked root anywhere. Checks logged: {all}."],"flag":"hull-checked"},
  {"id":"smooth-pitch","do":"turn","x":0,"z":3.3,"y":0.8,"sound":"sizzle","needs":"hull-checked","shut":"Sound the birchbark hull first to see whether every seam holds tight.","label":"Warm a dab of spruce pitch on the seam","lines":["Clean resin smoke curls off the black spruce gum as you press a glossy black bead smooth across the root lashing."],"again":["The patched seam shines dark and supple as wet seal-hide, ready for the French River rapids."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-shingle-horse",
 size:"stop",
 kind:"Bush shingle-bench",
 on:"bush",
 name:"Cedar Shingle-Horse",
 x:-23035.64,
 z:8770.52,
 yaw:0.01538,
 r:16,
 text:"A heavy timber shaving-horse sits beside a tall fragrant rick of split cedar bolts in a sunlit bush opening. A quiet shingle-maker draws razor-clean roof shakes.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"id":"shingle-horse","type":"sawhorse","custom":"south-shingle-horse","x":0.4,"z":0,"a":0.15},
  {"id":"cedar-rick","type":"woodpile","x":-2.8,"z":-0.8,"a":0.35}
 ],
 paths:[
  [4.2,9.5,1.2,1.6,0.7]
 ],
 doings:[
  {"id":"split-shake","do":"turn","x":0.4,"z":1.9,"sound":"split","shared":true,"flag":"shake-split","label":"Rive a fresh cedar shake with the froe","lines":["Straight red cedar parts with one sweet crisp crack; a curling ribbon of resinous scent drifts straight into the spruce.","Shake {all} drops straight onto Matti’s drying stack; he sights down the grain and grunts once in approval.","The iron froe bites clean without a single knot, leaving a silky tapered shingle bright as copper."],"rain":"Wet cedar splits twice as smooth; fragrant red chips pile bright against the dark needles.","winter":"Frozen heartwood pops sharp as a pistol shot and leaves glass-smooth grain."}
 ],
 finds:[
  {"id":"shingle-horse-bundle","x":-2.8,"z":-0.8,"y":0.7,"label":"Check the tied cedar shake bundle","text":"Tucked dry inside the split shakes sit a well-balanced hand froe, clean cedar lumber, and six straight boat-pegs.","give":{"tools":1,"wood":3,"peg":6}}
 ],
 people:[
  {"id":"matti","name":"Matti Korhonen","sex":"m","age":59,"craft":"shingle-maker","looks":"cedar shavings caught in his wool vest, curved drawknife, calm grey eyes","temper":"quiet","day":[[6,"shingle-horse","rives cedar shakes"],[12,"cedar-rick","stacks dry bolts"],[15,"shingle-horse","shaves roof taper"],[20,"cedar-rick","ties shake bundles"]],"lines":{"hello":["Good cedar tells you where it wants to split. Fight the grain and you only make kindling.","Try the froe if you like. One light tap with the club, never muscle.","A hand-riven shake sheds rain forty years; a sawn board drinks water and rots in ten."],"again":["Your last shake laid flat on the stack without a twist. Rare hand.","Smell that red heartwood? Better than any church incense."],"evening":["Last daylight shows every hair of grain along the knife edge."],"rain":["Green cedar loves wet weather; splits clean as butter in a drizzle."],"winter":["Haul the bundles out on snow-crust in February. No mud, no blackflies."],"known":["Good hands for wood. Take a dry bolt if your roof leaks."],"trouble":["Put iron away here. Shingle bush is quiet work."],"about":["North on the Thornweir road an Irish woman lets ten thousand bees keep her honesty box.","East in the bush there is a cold cedar spring box where a big bay horse drinks by himself."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-blueberry-rock",
 size:"stop",
 kind:"Granite berry bald",
 on:"bush",
 wild:true,
 name:"Blueberry Bald",
 x:-21400,
 z:9160,
 yaw:2.46,
 r:15,
 sight:[
  [0,24,14],
  [0,-12,12]
 ],
 text:"A broad dome of warm pink granite breaks clear of the southern jack-pines, carpeted in wild blueberries and sunlit lichen.",
 buildings:[],
 props:[
  {"id":"dome","type":"stones","custom":"south-berry-dome","x":0,"z":0,"a":0},
  {"id":"basket","type":"crates","x":2,"z":1,"a":0.3},
  {"id":"seat","type":"bench","x":-3,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,-3,0,9,1],
  [0,0,-3,-1,0.9],
  [0,0,2,1,0.9]
 ],
 finds:[
  {"id":"blueberry-basket","x":2,"z":1,"y":0.6,"label":"Fill your pouch from the sun-warmed bushes","text":"Fat dusty-blue berries hang thick across the granite ledge, and under the bark basket sits a copper of blueberry grunt and a jar of sweet sugar.","give":{"berries":4,"grunt":1,"sugar":1}}
 ],
 doings:[
  {"id":"pick-berries","do":"feed","x":2,"z":1.8,"y":0.6,"sound":"food","label":"Scoop warm wild blueberries off the ledge","lines":["Dusty-blue berries burst warm and sharp on your tongue, staining both thumbs deep purple in the pink-rock sun."],"again":["The sunny southern pocket ripened sweeter since your last visit. Handfuls gathered on this bald: {all}."],"winter":["Dry red berry leaves rattle stiff over pale snow-crusted granite, keeping the summer scent in the twigs."],"flag":"berries-picked"},
  {"id":"sit-bald","do":"sit","x":-3,"z":-1,"y":0.48,"a":-0.2,"sound":"songbird","needs":"berries-picked","shut":"Gather a handful of warm berries off the pink granite first.","label":"Sit on the open granite bald","lines":["Heat rises straight out of the bare pink stone while white-throated sparrows whistle clear across miles of jack-pine."],"again":["You sit without hurry, watching hawk shadows drift across the lichen and blue ridges stacking south."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-saw-pit",
 size:"stop",
 kind:"Whip-saw trench",
 on:"bush",
 wild:true,
 name:"The Pine Saw-Pit",
 x:-19220,
 z:9640,
 yaw:-0.54,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Squared white-pine stringers span a timber-cribbed trench in the south bush, holding a half-sawn heart-pine beam on iron dogs.",
 buildings:[],
 props:[
  {"id":"pit","type":"sawhorse","custom":"south-saw-pit","x":0,"z":0,"a":0},
  {"id":"timber","type":"woodpile","x":4,"z":1,"a":0.4},
  {"id":"block","type":"stump","x":-4,"z":-1,"a":0},
  {"id":"sledge","type":"sledge","x":-3,"z":2,"a":0.4},
  {"id":"box","type":"crates","x":3,"z":-2,"a":-0.2}
 ],
 paths:[
  [0,-3,0,14,1.8],
  [0,0,3,-2,0.9],
  [0,0,-4,-1,0.9]
 ],
 finds:[
  {"id":"saw-pit-box","x":-4,"z":-1,"y":0.7,"label":"Check the pit-man’s sawdust-dusted box","text":"Inside sit a pair of heavy iron saw-dogs, three split pine planks, and a clean cloth handkerchief wrapping three silver coins.","give":{"gold":3,"wood":3,"wedge":1}}
 ],
 people:[
  {"id":"malcolm","name":"Malcolm Dunmore","sex":"m","age":58,"craft":"pit sawyer","looks":"white pine sawdust across his cap brim, chalk-line spool on his belt, steady broad shoulders","temper":"steady","day":[[6,[0,2.4],"sets saw-dogs"],[10,"timber","snaps chalk line"],[15,"box","files teeth"],[19,"block","sweeps sawdust"]],"lines":{"hello":["Top-man steers the blue chalk line; bottom-man eats pine dust and keeps the rhythm. Thirty years up top and my boots still know every knot by feel.","Step around the cribbed edge. That heart-pine baulk is clear sixteen-inch timber, not a shake in it from butt to crown."],"again":["Saw teeth are fresh-filed and singing clean today. Lend a steady arm on the top tiller if you have five minutes.","A good whipsaw sounds like rain on dry cedar when both ends pull true."],"evening":["I wedge the kerf open with a dry maple block at sunset so night damp never pinches the blade."],"rain":["Wet pine sawdust packs heavy in the pit, so I sit under the spruce and file every gullet bright."],"winter":["Winter is when the sleigh teams come straight down the frozen swale to haul every board I stacked since May."],"known":["You pulled even last time without crowding the line. Ready for three more strokes?"],"trouble":["A green partner tried cutting downhill without dogs last autumn and pinched a seven-foot blade solid till noon."],"about":["Sawed floor planks for three chapels and two barns before water mills reached the lake. Hand-sawn pine never cups."]},"people":"orc"}
 ],
 doings:[
  {"id":"draw-whipsaw","do":"turn","x":0,"z":1.2,"y":0.8,"sound":"saw","label":"Pull three strokes on the long whipsaw","lines":["The wide steel blade bites smooth and rhythmic down the blue chalk line, showering pale sweet sawdust into the pit."],"again":["Malcolm matches your stroke without a word; the kerf advances three clean inches straight as a ruler. Cuts pulled: {all}."],"flag":"baulk-sawn"},
  {"id":"snap-chalk","do":"measure","x":2.8,"z":-1.2,"y":0.8,"sound":"snap","needs":"baulk-sawn","shut":"Pull three strokes on the whipsaw first so you feel the heart-pine grain.","label":"Snap a fresh chalk line down the baulk","lines":["You stretch the blue cord tight, pluck once, and leave a razor-straight carpenter’s line down sixteen feet of white pine."],"again":["Not a hair off square from end to end; Malcolm taps the iron saw-dog snug and grins."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-quartz-cut",
 size:"stop",
 kind:"Quartz prospect trench",
 on:"bush",
 wild:true,
 name:"White-Quartz Cut",
 x:-11780,
 z:5180,
 yaw:-2.42,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A narrow hand-chiselled trench splits a gleaming white quartz vein across the southeast ridge, beside a pyramid of sulphide cobbles.",
 buildings:[],
 props:[
  {"id":"vein","type":"stones","custom":"south-quartz-cut","x":0,"z":0,"a":0},
  {"id":"samples","type":"crates","x":-3,"z":1,"a":-0.4},
  {"id":"seat","type":"bench","x":2.8,"z":-1.2,"a":-0.5}
 ],
 paths:[
  [0,-3,0,9,1],
  [0,0,-3,1,0.9],
  [0,0,2.8,-1.2,0.9]
 ],
 finds:[
  {"id":"quartz-cut-ore","x":-3,"z":1,"y":0.6,"label":"Inspect the prospector’s sample sack","text":"Inside a heavy duck-cloth assay bag sit chunks of rich nickel-bearing ore, glittering raw ore, and two copper-capped blasting coins left as markers.","give":{"nickel":2,"ore":3,"gold":2}}
 ],
 doings:[
  {"id":"strike-quartz","do":"knock","x":0,"z":1.2,"y":0.8,"sound":"pick","label":"Tap the white quartz seam with a steel gad","lines":["Steel rings sharp off milky quartz, kicking out a bright wink of white sparks and a faint smell of hot flint."],"again":["Pale sparks jump cleaner off the fresh face, lighting brassy flecks of sulphide deep in the crack. Tests struck here: {all}."],"night":["Cold white sparks flash bright inside the dark rock cut and fade before the ring leaves your ears."],"flag":"vein-struck"},
  {"id":"turn-sample","do":"measure","x":-2.3,"z":1.2,"y":0.7,"sound":"stone","needs":"vein-struck","shut":"Tap the white quartz vein first to hear how solid the seam runs.","label":"Weigh a glittering sulphide cobble in the sun","lines":["Heavy as cast iron in your palm; tiny brassy faces catch the light across the pale banded quartz."],"again":["You set the heavy assay stone back atop the neat little pyramid right where the prospector left it."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"hwy17-moose-mirror",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"The Moose Vanity Mirror",
 x:-12053.94,
 z:-17721.8,
 yaw:0.01214,
 r:16,
 text:"A full-length gilded saloon mirror stands bolted between two cedar posts facing the king’s road ditch, complete with a cedar comb shelf and a polite warning not to honk.",
 props:[
  {"id":"mirror","type":"sign","custom":"moose-vanity-mirror","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,5,0,1.2,1.5]
 ],
 finds:[
  {"id":"moose-comb-shelf","x":0,"z":0.3,"y":0.5,"label":"Check the cedar shelf beneath the saloon mirror","text":"Between two dry moose-whiskers on the little cedar shelf lie a silver-backed pocket comb, a strip of soft polishing cloth, and two bright coins.","give":{"gold":2,"cloth":1}}
 ],
 doings:[
  {"id":"check-moose-mirror","do":"read","x":0,"z":1.2,"reach":3.2,"sound":"wood","label":"Wipe the moose nose-prints off the saloon glass","lines":["Two damp muzzle prints sit squarely at seven-foot height on the silvered glass. The notice beside it urges: SLOW: MOOSE ADMIRING HIMSELF. DO NOT HONK, IT RUINS HIS CONFIDENCE.","Your own reflection looks considerably shorter and slightly less dignified than the regular customer."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"hwy17-pothole-monument",
 size:"stop",
 kind:"Roadside curiosity",
 on:"road",
 name:"The Great Pothole",
 x:-11358.06,
 z:-17730.97,
 yaw:0.01459,
 r:16,
 text:"A dignified coursed granite curb and red velvet museum ropes surround a rainwater puddle on the king’s road verge where a miniature painted rowboat and red buoy bob gently.",
 props:[
  {"id":"pothole","type":"sign","custom":"great-pothole-monument","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,5,0,1.8,1.5]
 ],
 finds:[
  {"id":"pothole-linchpin","x":0.8,"z":0.8,"y":0.25,"label":"Fish beneath the granite curb of the puddle","text":"Snagged against the granite curbing sit a forged wagon linchpin, three tarnished silver crowns dropped for luck, and a tiny wooden oar.","give":{"gold":3,"peg":1}}
 ],
 doings:[
  {"id":"sound-pothole","do":"measure","x":0,"z":1.8,"reach":3.4,"sound":"water","label":"Drop a sounding line into the Great Pothole","lines":["The brass plummet splashes politely and hits gravel at four inches. The miniature red rowboat bobs indignantly past its tiny lighthouse buoy.","According to the bronze lectern, spring thaw old recorded four feet and swallowed a mail clerk’s spare galosh."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"driftwood-buoy",
 size:"stop",
 kind:"Washed-up buoy",
 on:"shore",
 wild:true,
 name:"Driftwood Buoy",
 x:-4495,
 z:1674,
 yaw:1.97,
 r:15,
 sight:[
  [0,22,12],
  [0,-14,12]
 ],
 text:"A red iron-banded spar buoy rolled high on the cobbles, trailing three fathoms of rusted mooring chain.",
 props:[
  {"id":"buoy","type":"barrels","custom":"south-buoy","x":0,"z":0,"a":0.2},
  {"id":"cobbles","type":"stones","x":-2,"z":-2,"a":0.2},
  {"id":"seat","type":"bench","x":-3.2,"z":3.2,"a":0.45},
  {"id":"driftwood","type":"woodpile","x":-3,"z":1,"a":0.9}
 ],
 paths:[
  [0,0,0,8,1],
  [0,2,-3.2,3.2,0.9]
 ],
 finds:[
  {"id":"chart","x":0,"z":0,"y":0.8,"label":"Unscrew the buoy’s brass cap","text":"Inside is a rolled half-chart and a surveyor’s pencil stub: \"Sight east-northeast five miles across the shoal to Iron Island’s red rock. Ignore your compass once your boots touch shore.\"","give":{"gold":2,"peg":2}}
 ],
 doings:[
  {"id":"tap-buoy","do":"knock","x":0,"z":1,"y":0.8,"answer":2,"label":"Rap the iron buoy hull","lines":["A deep hollow boom rolls out of the dry iron drum, shaking loose dry flakes of lake scale."],"again":["The iron answers quicker and higher than before, clear across the cobbles."],"rain":["Rain pings sharp off the curved iron rim while the hollow inside hums low."],"night":["The hollow knock travels out over the black shoal and comes back thin off the point."],"flag":"buoy-rapped"},
  {"id":"haul-chain","do":"turn","x":1.4,"z":2.2,"needs":"buoy-rapped","shut":"Rap the iron hull first to hear whether she is still dry inside.","label":"Haul two links of mooring chain up the rock","lines":["Two rusted links grind up through the wet cobbles, turning pale pebbles underneath. Links pulled ashore: {all}."],"again":["You drag another pair up the gravel; the red buoy shifts half an inch toward the pines. Total links pulled: {all}."]}
 ],
 race:"gral",
 roadside:true
},
{
 id:"compass-boulder",
 size:"stop",
 kind:"Magnetic boulder",
 on:"island",
 wild:true,
 name:"Compass Boulder",
 x:2380,
 z:-1900,
 yaw:-2.36,
 r:15,
 sight:[
  [0,22,12],
  [0,-14,12]
 ],
 text:"Dark ironstone on the flank of Iron Island. Loose hobnails and a bent pocket knife cling flat to its eastern seam.",
 props:[
  {"id":"ironstone","type":"stones","custom":"south-ironstone","x":0,"z":0,"a":0},
  {"id":"notice","type":"sign","x":3,"z":1,"a":-0.4,"text":"IRON ISLAND\nDO NOT TRUST YOUR NEEDLE"},
  {"id":"stump","type":"stump","x":-3,"z":-2,"a":0}
 ],
 paths:[
  [0,0,0,8,1],
  [0,1,-2,2,0.9],
  [0,0,-3,-2,0.9]
 ],
 finds:[
  {"id":"seamnote","x":0,"z":0,"y":0.9,"label":"Pull the waxed slip from the ironstone seam","text":"A lead-weighted scrap tucked into the magnetic crack reads: \"Compass swings forty degrees off true on this rock. Sight two and a quarter miles south-southeast by eye to Sandy Island’s west bell-post.\" A chunk of heavy iron ore flakes loose beside it.","give":{"ore":2,"gold":2}}
 ],
 people:[
  {"id":"jasper","name":"Jasper Penrose","sex":"m","age":67,"craft":"retired chartmaker","looks":"brass pocket compass on a watch chain, ink-stained thumbs, faded tweed coat","temper":"dry","day":[[6,[1.8,2.1],"tests needle"],[11,"stump","sketches shoals"],[16,[-2,2.2],"checks drift"],[20,[1.6,2.3],"watches stars"]],"lines":{"hello":["Forty-one degrees east of true at three paces. Forty-four at two. Put your pocket watch away if you like keeping noon.","Still pulling forty-one and a half. Checked it against Polaris at midnight and against the sun at six."],"again":["Still pulling forty-one and a half. Checked it against Polaris at midnight and against the sun at six.","Brought another nail? Press it on the east flank and watch the last quarter-inch."],"evening":["Best bearing on Nipissing is a clear star, not a bit of magnetized wire in a brass case."],"rain":["Wet ironstone pulls neither harder nor softer. Rain only fogs the compass glass."],"winter":["Ice locks the shoal still, so I measure from the shore crack straight out to Sandy Island with a chain."],"known":["You read the needle clean last time. Try the upper seam today; it adds two degrees."],"trouble":["A surveyor from North Bay argued with this boulder for an hour and left his transit leaning west."],"about":["Charted Georgian Bay twenty years and retired here to watch brass needles lose their dignity.","Galleys pass half a mile north and swear the helmsman drank his breakfast. It is only ten thousand tons of iron under our heels."]},"people":"human"}
 ],
 doings:[
  {"id":"test-needle","do":"measure","x":0,"z":1.2,"y":0.8,"label":"Hold a pocket compass to the ironstone","lines":["The blued needle snaps forty degrees off north and trembles hard against the glass."],"again":["This time the needle settles two degrees further east. Jasper jots reading {n} in his pocket book."],"night":["The needle flicks once toward the lamp, then locks dead onto the dark seam."],"flag":"iron-tested"},
  {"id":"stick-nail","do":"vote","x":1.2,"z":0.4,"y":0.9,"needs":"iron-tested","shut":"Watch what the boulder does to a compass needle first.","label":"Press a loose hobnail against the seam","lines":["The iron tack jumps the last quarter-inch out of your fingers and clings flat. Nails held by the rock: {all}."],"again":["Another tack clicks neatly into line beside the last one, pointing straight toward Sandy Island."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"sand-bar-bell",
 size:"stop",
 kind:"Channel bell-post",
 on:"island",
 wild:true,
 name:"Sand-Bar Bell",
 x:953,
 z:1282,
 yaw:0.784,
 r:15,
 sight:[
  [0,22,12],
  [0,-14,12]
 ],
 text:"A weathered cedar post braced in beach cobbles. A green bronze clapper swings in every west gust.",
 props:[
  {"id":"bellpost","type":"stones","custom":"south-sandbell","x":0,"z":0,"a":0},
  {"id":"cobbles","type":"stones","x":-1,"z":1,"a":0.5},
  {"id":"seat","type":"bench","x":3,"z":-1,"a":-0.3},
  {"id":"casks","type":"barrels","x":-3,"z":-1,"a":0.2}
 ],
 paths:[
  [0,0,0,8,1],
  [0,0,3,-1,0.9]
 ],
 finds:[
  {"id":"bottle","x":0,"z":0,"y":1,"label":"Untie the bottle wired inside the clapper","text":"The note inside smells of tar and cedar smoke: \"October gale snapped the bell yoke. Stashed the spare beacon oil and silver two and a half miles south-southwest under the navigation cairn on the South Channel rock.\"","give":{"gold":3,"oil":1}}
 ],
 doings:[
  {"id":"ring-sandbell","do":"ring","x":0,"z":0.9,"y":1.1,"sound":"bell-ship","label":"Swing the bronze clapper","lines":["One flat bronze note rolls low over the sandy shoal. Two gulls lift off the spit and settle back down."],"again":["The clapper swings freer on the salt-worn pin, and the note holds twice as long across the open water. Strokes counted: {all}."],"rain":["Rain softens the bronze into a slow muffled chime that stays close to the sand."],"night":["The single stroke carries across the dark channel and dies slowly among the far reeds."],"flag":"sandbell-rung"},
  {"id":"sit-spit","do":"sit","x":3,"z":-1,"y":0.48,"a":-0.3,"needs":"sandbell-rung","shut":"Swing the clapper once first so the shoal knows you are ashore.","label":"Sit and listen for the wind stroke","lines":["Wait three breaths and a west puff nudges the clapper by itself, softer than your hand."],"again":["The west breeze keeps steady time against the bronze while shallow ripples lap the gravel."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"channel-cairn-box",
 size:"stop",
 kind:"Navigation cairn",
 on:"island",
 wild:true,
 name:"Channel Cairn Box",
 x:2110,
 z:5310,
 yaw:0.39,
 r:15,
 sight:[
  [0,22,12],
  [0,-14,12]
 ],
 text:"Whitewashed granite stacked waist-high on a windward South Channel point, topped with a soot-dark storm lantern.",
 props:[
  {"id":"cairn","type":"stones","custom":"south-cairn","x":0,"z":0,"a":0},
  {"id":"locker","type":"crates","x":-2,"z":-1,"a":0.4},
  {"id":"wood","type":"woodpile","x":3,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,0,0,8,1],
  [0,0,-2,-1,0.9]
 ],
 finds:[
  {"id":"beaconbox","x":-2,"z":-1,"y":0.6,"label":"Open the tarred beacon locker","text":"Dry as a parlour drawer despite ten winters of spray: three cans of clear lamp oil, a flask of spirits for the tender, and twelve silver crowns in a canvas pouch.","give":{"gold":12,"oil":3,"spirit":1}}
 ],
 doings:[
  {"id":"trim-cairn","do":"light","x":0,"z":1.2,"y":1,"label":"Trim and light the cairn lantern","lines":["You scrape the charred wick clean and touch a match to it. Warm yellow glass catches the windward granite."],"again":["The chimney is still warm from your last visit, and the flame lifts straight without smoking. Lamps trimmed here: {all}."],"rain":["The copper hood hisses gently while the fresh wick burns dry inside the glass."],"night":["The steady gold lamp lays a clear path across the black South Channel."],"flag":"cairn-lit"},
  {"id":"add-stone","do":"sign-on","x":0.9,"z":-0.4,"y":0.8,"feet":41,"needs":"cairn-lit","shut":"Tend the lantern first; no boatman stacks a dark cairn.","label":"Set a white granite stone on the cairn","lines":["You wedge a pale granite cobble neatly into the crown. The cairn now stands {feet} stones tall."],"again":["You balance a flatter cobble on top. {feet} white stones, plumb in the channel wind."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"plough-in-a-birch",
 size:"stop",
 kind:"Grown-in plough",
 on:"road",
 name:"Plough in a Birch",
 x:-10820.61,
 z:1904.75,
 yaw:-0.13188,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"An iron breaking plough rides three feet off the ground, gripped fast in the fork of a white birch.",
 props:[
  {"id":"birch","type":"stump","custom":"south-birch-plough","x":0,"z":0,"a":0},
  {"id":"rail","type":"fence","x":-3,"z":-1,"a":0.2},
  {"id":"notice","type":"sign","x":2,"z":2,"a":-0.1,"text":"FREE TO WHOEVER\nUNGROWS THE TREE"},
  {"id":"rocks","type":"stones","x":3,"z":-2,"a":0.5}
 ],
 paths:[
  [0,0,0,9,1],
  [0,1,-3,-1,0.9],
  [0,0,3,-2,0.9]
 ],
 finds:[
  {"id":"tintag","x":0,"z":0,"y":0.9,"label":"Read the copper tag wired to the share","text":"Stamped with a cold chisel: \"McLeod swapped this plough for twelve apple grafts in ’88. Spare roots left in the stone cellar one mile south-southwest in the maple.\" A leather strap and whetstone hang from the beam.","give":{"leather":1,"wedge":1}}
 ],
 people:[
  {"id":"hector","name":"Hector Dewar","sex":"m","age":62,"craft":"fence mender","looks":"leather vest, iron staples in his pocket, heavy grey brows","temper":"dry","day":[[6,"rail","checks rails"],[11,"birch","checks bark"],[16,"rocks","files staples"],[20,"rail","leans on post"]],"lines":{"hello":["Still there. Birch wins.","Good iron share too. Try lifting it if you want a sore back."],"again":["Good iron share too. Try lifting it if you want a sore back.","Bring a saw and I will still bet on the birch."],"evening":["Quiet road after six. Tree grows mostly at night, I think."],"rain":["Wet bark shines white. Iron stays red. Neither complains."],"winter":["Snow drifts up to the share in January so it almost looks like it is ploughing again."],"known":["You had a fair pull last time. Still did not move it."],"trouble":["Two teamsters hitched a mare to the beam in ninety-two. Broke the whiffletree. Tree stayed put."],"about":["McLeod leaned it there for lunch in eighty-eight. Longest lunch on the south road."]},"people":"elf"}
 ],
 doings:[
  {"id":"tug-plough","do":"turn","x":0,"z":1,"y":0.9,"label":"Try the iron plough handles","lines":["You put both shoulders under the ash handles. The white birch does not give a sixteenth of an inch."],"again":["You try the left handle first this time; the bark creaks politely and keeps the share. Travellers defeated: {all}."],"winter":["Frost makes the iron ring sharp against your mittens while the birch holds fast."],"flag":"plough-tugged"},
  {"id":"notch-bark","do":"measure","x":-1.1,"z":0.8,"y":0.9,"feet":40,"needs":"plough-tugged","shut":"Try lifting the plough first. Everybody thinks they can.","label":"Measure how high the birch has lifted it","lines":["Forty inches clean off the turf, up half an inch since autumn. Hector nods once."],"again":["The white bark has swallowed another slice of the beam: {feet} inches off the grass and still climbing."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"root-cellar-hatch",
 size:"stop",
 kind:"Orphan root cellar",
 on:"bush",
 wild:true,
 name:"Root-Cellar Hatch",
 x:-9540,
 z:3800,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A fieldstone cellar mound standing alone in second-growth maple, its cedar hatch bolted tight against porcupines.",
 props:[
  {"id":"mound","type":"stones","custom":"south-cellar-mound","x":0,"z":0,"a":0},
  {"id":"seedbin","type":"crates","x":2,"z":1,"a":0.3},
  {"id":"casks","type":"barrels","x":-2,"z":1,"a":-0.2},
  {"id":"notice","type":"sign","x":0,"z":3,"a":0,"text":"SHUT THE HATCH\nSKUNKS DON’T PAY RENT"}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,1,2,1,0.9]
 ],
 finds:[
  {"id":"slatenote","x":2,"z":1,"y":0.7,"label":"Lift the slate off the seed bin","text":"Chalked on the underside of the slate: \"Moved the grafted whips six and a half miles southeast onto the high gravel ridge deep in the spruce. Bring a jug in autumn.\" Two dry oatcakes and a sugar twist sit in a copper.","give":{"oatcakes":2,"sugar":1,"gold":2}}
 ],
 doings:[
  {"id":"knock-hatch","do":"knock","x":0,"z":1.2,"y":0.7,"answer":1,"sound":"wood","label":"Rap the bolted cedar hatch","lines":["The dry cedar rings hollow over cold stone. Two heartbeats later, something small taps once against the underside."],"again":["One neat answering tap comes back sooner this time, as though the cellar tenant knows your bootstep. Knocks counted: {all}."],"rain":["Rain drums steady on the fieldstone mound while a dry scrape answers from beneath the latch."],"night":["Your knock drops straight into the dark cellar; a quiet rustle shifts the straw below."],"flag":"cellar-knocked"},
  {"id":"listen-cellar","do":"listen","x":-0.9,"z":1.1,"y":0.6,"sound":"squirrel","needs":"cellar-knocked","shut":"Rap the cedar hatch first to hear whether the cellar is empty.","label":"Put an ear to the cellar crack","lines":["Cool root-earth air rises through the seam, along with the tiny dry click of claws settling back into old turnip crates."],"again":["Only calm breathing and the smell of cedar bark and frost-sweet dirt. Whatever lives downstairs is staying put."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"grafted-apple-tree",
 size:"stop",
 kind:"Bush orchard",
 on:"bush",
 wild:true,
 name:"Grafted Apple Tree",
 x:-2460,
 z:11540,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Three gnarled apple trees thriving inside a sunlit pocket of black spruce, fenced against deer with woven cedar poles.",
 props:[
  {"id":"orchard","type":"garden","custom":"south-apple-trees","x":0,"z":0,"a":0},
  {"id":"seat","type":"bench","x":3,"z":2,"a":-0.4},
  {"id":"casks","type":"barrels","x":-3,"z":1,"a":0.3}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,1,3,2,0.9],
  [0,1,-3,1,0.9]
 ],
 finds:[
  {"id":"ciderjug","x":-3,"z":1,"y":0.8,"label":"Check the cool barrel behind the fence","text":"Tucked in damp moss are two bottles of sharp orchard cordial, three maple cakes, two bags of sugar, and six silver coins left by some grateful traveller who came before you.","give":{"gold":6,"maple":3,"cordial":2,"sugar":2}}
 ],
 people:[
  {"id":"caleb","name":"Caleb Braddock","sex":"m","age":63,"craft":"orchardist","days":[106,97],"looks":"pruning knife looped to his belt, grey wool waistcoat, twigs caught in his cap band","temper":"warm","day":[[6,[1.6,2.4],"checks grafts"],[11,"casks","turns moss"],[15,"seat","whittles scions"],[19,[-1.8,2.4],"mends cedar fence"]],"lines":{"hello":["Keep the cedar gate shut behind you. Every white-tail in two townships knows these branches drop sweet fruit.","Fameuse scions set onto wild crabapple rootstock back in eighty-six. Nobody believed apples would hold ten miles deep in black spruce."],"again":["Back for another windfall? The sun-side limb ripened twice as red since your last walk through.","Take a seat on the tamarack bench. Apples taste better when you do not eat them in a hurry."],"evening":["Dusk cools the gravel hollow fast and locks the sugar right into the skins."],"rain":["Soft rain swells the late fruit without bruising it. Best afternoon to sit dry under spruce boughs."],"winter":["Wrapped every trunk in birch bark against the hares. Come April those buds will wake like nothing happened."],"known":["You remembered the latch. Help yourself to a red one off the south bough."],"trouble":["A porcupine climbed the eastern tree last autumn and dropped twenty clean apples straight onto my hat."],"about":["Cleared no meadow, built no barn, just carried three copper tubes of live twigs in my coat pocket and found warm gravel."]},"people":"elf"}
 ],
 doings:[
  {"id":"taste-apple","do":"feed","x":0.8,"z":1.2,"y":0.9,"sound":"food","label":"Pick a frost-sweet windfall from the grass","lines":["Crisp skin, sharp green juice, and a sudden smell of late-September sun right in the middle of the black spruce."],"again":["Sweeter than the first visit; the cool nights have turned the pips dark. Windfalls shared here: {all}."],"winter":["Frozen hard as a marble until you warm a cheek of it in your palm, then pure honeyed cider."],"flag":"apple-tasted"},
  {"id":"rest-orchard","do":"sit","x":3,"z":2,"y":0.48,"a":-0.4,"needs":"apple-tasted","shut":"Try one of Caleb’s apples first; he watches to see if you wince at the tartness.","label":"Sit in the pocket of warm sun","lines":["Spruce needles hush the wind outside the cedar rails while red apples knock softly overhead."],"again":["You sit long enough for a chickadee to drop onto the fence rail and study your boots."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stump-puller-tripod",
 size:"stop",
 kind:"Timber stump puller",
 on:"road",
 name:"Stump-Puller Tripod",
 x:-7327.17,
 z:2784.85,
 yaw:-0.09864,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"A pine A-frame straddles a broad white-pine stump. Two iron chains lie snapped on the grass; a quiet ox chews beside them.",
 props:[
  {"id":"stump","type":"stump","custom":"south-tripod","x":0,"z":0,"a":0},
  {"id":"frame","type":"sawhorse","x":3,"z":-1,"a":0.5},
  {"id":"wood","type":"woodpile","x":-3,"z":-2,"a":-0.2},
  {"id":"notice","type":"sign","x":2,"z":2,"a":0.1,"text":"STUMP 3, FARMER 0"}
 ],
 beasts:[
  {"kind":"ox","x":-2.2,"z":2,"n":1}
 ],
 paths:[
  [0,0,0,9,1],
  [0,1,-2.2,2,0.9]
 ],
 finds:[
  {"id":"chainhook","x":3,"z":-1,"y":0.7,"label":"Gather the spare gear by the tripod","text":"Coiled beside the broken link are two sound iron spikes, three oak pegs, and a copper of tallow grease left for the next attempt.","give":{"spikes":2,"peg":3,"grease":1}}
 ],
 doings:[
  {"id":"heave-tripod","do":"turn","x":0,"z":1.1,"y":0.8,"label":"Throw your weight on the winch lever","lines":["The pine frame groans, the last chain sings tight, and the white-pine root does not budge a hair."],"again":["You take a fresh grip on the oak bar while the ox watches without interrupting his cud. Attempts logged: {all}, stump still undefeated."],"rain":["Wet pine creaks loud under the iron ring, and your boots slide an inch in the mud."],"flag":"stump-heaved"},
  {"id":"pat-ox","do":"feed","x":-2.2,"z":2,"needs":"stump-heaved","shut":"Take a turn on the lever first so the ox respects your opinion.","label":"Scratch the retired ox behind the horns","lines":["He lowers his wide forehead into your palm and lets out a long warm breath over the grass."],"again":["He swings his shoulder round to meet you as soon as you step off the lever."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"ox-yoke-fence",
 size:"stop",
 kind:"Yoke-timber road gate",
 on:"road",
 name:"Ox-Yoke Fence",
 x:-6881.49,
 z:2602.52,
 yaw:-0.03675,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"Six retired maple ox yokes wired end to end across the gap, hung with a small brass harness bell.",
 props:[
  {"id":"gate","type":"fence","custom":"south-yoke-gate","x":0,"z":0,"a":0},
  {"id":"notice","type":"sign","x":3,"z":1,"a":-0.2,"text":"OPEN IF YOU CAN LIFT IT"},
  {"id":"trough","type":"trough","x":-3,"z":2,"a":0.1},
  {"id":"hitch","type":"hitch","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,0,0,9,1]
 ],
 finds:[
  {"id":"yokepin","x":0,"z":0,"y":0.9,"label":"Check the wire pocket on the centre yoke","text":"Whoever built the gate tucked a spare leather harness strap, a brass bell, and two silver coins inside the bow slot for anybody who actually shuts it after them.","give":{"leather":2,"gold":2}}
 ],
 doings:[
  {"id":"swing-yokes","do":"turn","x":0,"z":1.1,"y":0.9,"sound":"bell-ship","label":"Heave the six-yoke gate open","lines":["All six maple yokes groan round on the iron pintle and the brass harness bell clinks once in surprise."],"again":["Your hand finds the worn smooth notch in the third bow, and the whole gate swings half a turn easier. Swings counted: {all}."],"rain":["Rain-swollen maple takes both shoulders and a planted boot heel to move a foot."],"flag":"yoke-swung"},
  {"id":"latch-yokes","do":"knock","x":1.2,"z":0.6,"y":0.9,"needs":"yoke-swung","shut":"Lift the gate first before testing the latch.","label":"Drop the hickory bow-pin home","lines":["The hickory pin thumps cleanly into the socket and the six yokes stand square across the gap again."],"again":["One crisp tap seats the pin; somebody has rubbed tallow into the socket since your last crossing."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"potash-kettle-pit",
 size:"stop",
 kind:"Cracked potash kettle",
 on:"road",
 name:"Potash-Kettle Pit",
 x:-3584.61,
 z:4150.96,
 yaw:1.83426,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"A cracked cast-iron potash cauldron tipped on its cheek to shelter a dry bracken bed. A brindled hound keeps watch beside the rim.",
 props:[
  {"id":"cauldron","type":"kettle","custom":"south-potash-kettle","x":0,"z":0,"a":0.6},
  {"id":"wood","type":"woodpile","x":-3,"z":-1,"a":0.3},
  {"id":"stones","type":"stones","x":2,"z":-2,"a":0},
  {"id":"seat","type":"bench","x":3,"z":2,"a":-0.4}
 ],
 beasts:[
  {"kind":"dog","x":1.4,"z":1.5,"n":1}
 ],
 paths:[
  [0,0,0,9,1],
  [0,1,3,2,0.9]
 ],
 finds:[
  {"id":"kennelstash","x":0,"z":0,"y":0.6,"label":"Reach behind the dry bracken","text":"No hound is home today, only a neat bundle of dry charcoal, a wrapped heel of salt meat, and a spare iron wedge propped under the rim.","give":{"charcoal":2,"meat":1,"wedge":1}}
 ],
 doings:[
  {"id":"knock-kettle","do":"knock","x":0,"z":1,"y":0.6,"answer":1,"label":"Tap the cracked iron rim","lines":["A dull deep iron thrum rattles through the bracken; the hound lifts one ear and thumps his tail twice on the dirt."],"again":["The hound beats you to it, trotting out from behind the iron rim before your knuckles even touch cast iron."],"rain":["Dry straw rustles inside while rain drums hard on the heavy cast-iron roof."],"flag":"kettle-tapped"},
  {"id":"rest-kettle","do":"sit","x":3,"z":2,"y":0.48,"a":-0.4,"needs":"kettle-tapped","shut":"Tap the kettle first so the dog knows you are friendly.","label":"Sit on the bench with the hound","lines":["The brindled hound leans his warm flank against your boot and watches the south road go by."],"again":["He drops a smooth pine cone beside your heel and settles straight across your toes."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"corduroy-sample",
 size:"stop",
 kind:"Bedrock corduroy",
 on:"road",
 name:"Corduroy Sample",
 x:-1606.58,
 z:2858.46,
 yaw:3.12852,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"Twelve peeled tamarack logs laid neat as harp keys across ten yards of bone-dry granite bedrock.",
 props:[
  {"id":"logs","type":"woodpile","custom":"south-corduroy","x":0,"z":0,"a":0},
  {"id":"horse","type":"sawhorse","x":-3,"z":-1,"a":0.4},
  {"id":"notice","type":"sign","x":3,"z":2,"a":-0.2,"text":"CONTRACT PAID BY THE YARD"},
  {"id":"stump","type":"stump","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,0,0,9,1],
  [0,0,3,-2,0.9]
 ],
 finds:[
  {"id":"tallystick","x":-3,"z":-1,"y":0.7,"label":"Inspect the notched contractor’s bundle","text":"Under the end log sits a surveyor’s chalk box, three split cedar pegs, and two fresh timber cuts nobody came back to count.","give":{"wood":2,"peg":3}}
 ],
 doings:[
  {"id":"pace-corduroy","do":"measure","x":0,"z":1.2,"feet":10,"shared":true,"label":"Pace the contractor’s ten yards of dry rock","lines":["Ten crisp yards of peeled tamarack over solid granite that has not held a puddle since the glaciers left."],"again":["You pace it back the other way and come up nine yards and two boots; nobody ever checked the chain. Inspections: {n}."],"rain":["Even in a downpour the bare granite drains dry in thirty seconds."],"flag":"corduroy-paced"},
  {"id":"chalk-log","do":"vote","x":3,"z":-1.1,"y":0.7,"needs":"corduroy-paced","shut":"Walk the ten yards first so you can judge the workmanship.","label":"Chalk a pass or fail on the inspector’s stump","lines":["You scratch a neat mark under PASSED DRY. Travellers approving this dry-rock road: {all}."],"again":["You add a second tick beside your name; the peeled tamarack bark is still tight as drumskin."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"mile-stone-argument",
 size:"stop",
 kind:"Disputed mile boards",
 on:"road",
 name:"Mile-Stone Argument",
 x:-314.89,
 z:1300.26,
 yaw:3.03939,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"Two painted mile boards stand three feet apart: one promises Red Kilns in three miles, the other in five.",
 props:[
  {"id":"threeboard","type":"sign","x":-1,"z":0,"a":0.1,"text":"RED KILNS 3 MILES\nDEPENDS ON THE HORSE"},
  {"id":"fiveboard","type":"sign","x":2,"z":0,"a":-0.1,"text":"RED KILNS 5 MILES\nASK THE MARE"},
  {"id":"marker","type":"stones","custom":"south-milestone","x":0,"z":-2,"a":0},
  {"id":"seat","type":"bench","x":0,"z":2,"a":0}
 ],
 beasts:[
  {"kind":"horse","x":-3.2,"z":-1.4,"n":1}
 ],
 paths:[
  [0,0,0,9,1],
  [-1,0,2,0,0.9],
  [0,0,-3.2,-1.4,0.9]
 ],
 finds:[
  {"id":"wagerjar","x":0,"z":-2,"y":0.6,"label":"Unscrew the pickle jar between the posts","text":"Inside is a folded bet between two teamsters over the true chainage, plus four coins left in escrow until someone measures it sober.","give":{"gold":4}}
 ],
 doings:[
  {"id":"vote-three","do":"vote","x":-1,"z":1.2,"y":1,"sound":"wood","label":"Notch the Three-Mile board","lines":["You add a crisp knife-tick below THREE MILES. Optimists on record: {all}."],"again":["You deepen your notch on the short-road post; the five-mile board looks sulky beside it. Votes for three miles: {all}."],"flag":"mile-judged"},
  {"id":"vote-five","do":"vote","x":2,"z":1.2,"y":1,"sound":"wood","label":"Notch the Five-Mile board","lines":["You cut a neat tally under FIVE MILES. Teamsters who walked it in mud: {all}."],"again":["Another score for the long count. Every loaded wagon agrees with you by noon. Votes for five miles: {all}."],"flag":"mile-judged"},
  {"id":"ask-mare","do":"feed","x":-2.6,"z":-0.5,"y":1,"sound":"horse","needs":"mile-judged","shut":"Back one of the two mile boards first before you consult the horse.","label":"Offer verge clover to the grey mare","lines":["She takes the clover neat off your palm, blows warm air down your sleeve, and nods exactly four times."],"again":["The mare chews calmly between both boards and refuses to give either teamster the satisfaction."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"butter-churn-stump",
 size:"stop",
 kind:"Sapling butter churn",
 on:"road",
 name:"Butter-Churn Stump",
 x:775.18,
 z:1101.26,
 yaw:-3.0224,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"A tall cedar dasher churn lashed to a hollow stump, wired to a springy birch sapling so every breeze does half the work.",
 props:[
  {"id":"churn","type":"barrels","custom":"butter-churn-stump","x":0,"z":0,"a":0},
  {"id":"seat","type":"bench","x":-3.6,"z":1.8,"a":0.5},
  {"id":"notice","type":"sign","x":2.6,"z":2.2,"a":-0.2,"text":"WAIT FOR A WEST WIND"}
 ],
 paths:[
  [0,1.6,0,9,1],
  [0,1.6,-3.6,1.8,0.8]
 ],
 finds:[
  {"id":"churncrock","x":0,"z":0,"y":0.8,"label":"Lift the clean cloth beside the churn","text":"The cream is long gone, but the farmer’s cooling box holds two honeyed oatcakes, a twist of maple sugar, and a small glass of berry cordial.","give":{"oatcakes":2,"maple":1,"cordial":1}}
 ],
 doings:[
  {"id":"pump-churn","do":"turn","x":0.59,"z":0.76,"y":0.9,"sound":"creak","label":"Pull the birch spring-pole","lines":["The supple birch bends and snaps back with a clean wooden thump, sending the cedar dasher dancing three strokes on its own."],"again":["The dry rawhide lashings sing smoother now; the dasher rebounds five brisk strokes before resting. Churn strokes lent: {all}."],"rain":["Wet bark squeaks loud as the pole springs up, throwing a mist of drops across the stump."],"flag":"churn-pulled"},
  {"id":"rest-churn","do":"sit","x":-3.6,"z":1.8,"y":0.48,"a":0.5,"sound":"gust","needs":"churn-pulled","shut":"Test the birch spring-pole first to see how the rigging works.","label":"Sit and wait for a west puff","lines":["A gust lifts off the south clearing, bends the birch crown two inches, and gives the churn one polite stroke without you lifting a finger."],"again":["Every ten breaths the west wind lends another half-stroke, keeping unhurried country time."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"tallow-dipping-rack",
 size:"stop",
 kind:"Candle-dipping wheel",
 on:"road",
 name:"Tallow-Dipping Rack",
 x:-7806.65,
 z:3202.94,
 yaw:2.74878,
 r:15,
 sight:[
  [0,22,10]
 ],
 text:"A spoked wooden wheel hung with pale tallow candles turns gently above a rendering pot beside the south road.",
 props:[
  {"id":"pot","type":"kettle","custom":"tallow-dipping-rack","x":0,"z":0,"a":0},
  {"id":"worktable","type":"table","x":3,"z":-1,"a":0.2},
  {"id":"wood","type":"woodpile","x":-3,"z":-1,"a":0.5}
 ],
 paths:[
  [0,0,0,9,1],
  [0,1,3,-1,0.9]
 ],
 finds:[
  {"id":"tallowtin","x":3,"z":-1,"y":0.8,"label":"Open the candlemaker’s box","text":"Packed in clean birch bark are two jars of clear rendering grease, a hank of linen wick cloth, and a bright brass snuffing box.","give":{"grease":2,"cloth":1,"gold":2}}
 ],
 people:[
  {"id":"agnes","name":"Agnes Fairbairn","sex":"f","age":56,"craft":"chandler","looks":"wax-speckled linen apron, knitted cuffs, soft grey braid","temper":"calm","day":[[6,[-1.8,1.6],"kindles embers"],[10,[1.8,1.6],"dips wicks"],[15,"worktable","trims candles"],[19,"wood","stacks maple"]],"lines":{"hello":["Mind your sleeves near the warm pot. Twelve dips make a fair supper candle, twenty make one that sees you clean to daylight.","Good mutton tallow smells of sweet clover if you render it slow over dry maple coals instead of rushing the flame."],"again":["Welcome back. The breeze off the ridge is cooling the wax nicely today, so every coat sets smooth as cream.","Give the wheel a gentle turn if you like; the outer wicks are ready for their seventh coat."],"evening":["Dusk is the honest test of a chandler’s work. Light one at the table and watch whether the bead holds steady."],"rain":["A damp afternoon keeps the wicks limp, so I braid fresh linen twine and wait for the wind to shift west."],"winter":["Frost is a chandler’s best apprentice. Ten seconds in January air sets a coat that takes three minutes in July."],"known":["You have a light hand on the wheel. Take a look at the trimmed candles on the birch table."],"trouble":["Red squirrels chew straight through the beeswax nubs if I leave the cooling rack unguarded at noon."],"about":["Half the cabins along the south road burn my winter dips. A steady light makes a long February shorter."]},"people":"orc"}
 ],
 doings:[
  {"id":"dip-wick","do":"turn","x":0,"z":1.2,"y":0.8,"label":"Turn the candle wheel one round","lines":["The spoked wheel creaks half a circle, carrying twelve pale wicks through the cool breeze to set their coats."],"again":["The tallow coats have thickened cleanly since your last turn. Dips added to the rack: {all}."],"winter":["Crisp frost sets the fresh wax firm in ten seconds flat."],"flag":"wick-dipped"},
  {"id":"light-stub","do":"light","x":3,"z":-0.1,"y":0.8,"needs":"wick-dipped","shut":"Give the wheel a turn first so the tallow sets even.","label":"Test a finished candle flame","lines":["The linen wick catches with a clean steady gold bead, no sputter and hardly a thread of smoke."],"again":["Agnes nods at the bright cone of melted wax; a well-dipped candle burns an hour to the inch."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"maple-spile-grove",
 size:"stop",
 kind:"Forgotten sugarbush",
 on:"bush",
 wild:true,
 name:"Maple-Spile Grove",
 x:-6300,
 z:12200,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Rock maples still wearing tilted birch-bark sap buckets months past thaw, beside a cast kettle sunken in bracken.",
 props:[
  {"id":"kettle","type":"kettle","custom":"south-sugar-kettle","x":0,"z":0,"a":0},
  {"id":"sapcask","type":"barrels","x":-2,"z":1,"a":0.5},
  {"id":"cordwood","type":"woodpile","x":3,"z":-1,"a":-0.1},
  {"id":"seat","type":"bench","x":2,"z":2,"a":-0.5}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2,1,0.9],
  [0,0,2,2,0.9]
 ],
 finds:[
  {"id":"brassspile","x":-2,"z":1,"y":0.7,"label":"Search the upturned sap cask","text":"Dry under the stave bottom sit three cakes of dark maple sugar, a bright brass spile left by a bush sugarer, and a folded cedar tapping mallet.","give":{"maple":3,"gold":2,"tools":1}}
 ],
 doings:[
  {"id":"tap-spile","do":"listen","x":-1.5,"z":1.6,"y":0.8,"sound":"plop","label":"Listen at the cedar spiles","lines":["Inside the shaded birch bucket a single cool drop rings clear against dry bark, sweet as spring thaw."],"again":["Two maples answer in uneven thirds now, slow and bright under the high green leaves."],"winter":["Frost locks the spiles in thin glass icicles that chime faint when the ridge wind shifts."],"flag":"spile-heard"},
  {"id":"stir-kettle","do":"turn","x":0,"z":1.1,"y":0.7,"sound":"metal","needs":"spile-heard","shut":"Check the birch buckets first to see whether the grove still drips.","label":"Sweep the maple kettle rim","lines":["You brush dry pine needles off the black iron belly; a warm smell of scorched sugar still clings to the cast rim."],"again":["The wide iron basin shines cleaner under your hand, ready whenever the next thaw brings a crew back. Clearings made: {all}."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"birch-hearth-ring",
 size:"stop",
 kind:"Collier’s hearth ring",
 on:"bush",
 wild:true,
 name:"Charcoal-Pit Ring",
 x:7200,
 z:12200,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A wide black circle of packed turf and birch ash on the southeast upland where forty cords slow-burned into smithing coal.",
 props:[
  {"id":"ring","type":"fire","custom":"south-collier-mound","x":0,"z":0,"a":0},
  {"id":"cordwood","type":"woodpile","x":-3,"z":-2,"a":0.4},
  {"id":"ashcask","type":"barrels","x":3,"z":1,"a":-0.3},
  {"id":"turf","type":"stones","x":-2,"z":2,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2,2,0.9],
  [0,0,3,1,0.9]
 ],
 finds:[
  {"id":"colliercache","x":3,"z":1,"y":0.7,"label":"Open the collier’s ash-proof barrel","text":"Packed tight with hard smithing charcoal, a dry flint-and-steel pouch, and two stout iron wedges left beside the raking pole.","give":{"charcoal":4,"wedge":2}}
 ],
 people:[
  {"id":"maren","name":"Maren Trelawney","sex":"f","age":46,"craft":"collier","looks":"soot-dark woollen sleeves, iron raking hook over one shoulder, sharp grey eyes","temper":"brisk","day":[[5,[1.9,2.4],"checks vents"],[10,"cordwood","stacks birch"],[15,"ashcask","sifts coal"],[20,[-1.8,2.4],"banks turf"]],"lines":{"hello":["Keep your boots off the turf skirt. One crack lets in a draft, and three weeks of good birch turns to worthless white ash.","A blacksmith only hears his anvil, never the quiet week it took to turn green hardwood into singing black coal."],"again":["Smoke stayed thin and blue since you were here last. Best colour a collier ever asks for.","Lend a hand with a sod if you see an amber leak on the lee side."],"evening":["Night shows every pinhole glow that daylight hides. That is when a pit earns its keep."],"rain":["Steady rain keeps the sod cap heavy and tight. Best friend a slow burn ever had."],"winter":["Snow melts ten feet clean around my hearth ring. Half the foxes in the bush sleep on the warm rim."],"known":["Good eye for a draft. You did not stamp once near the skirt."],"trouble":["A teamster wanted fast coal last month and poked the crown open. Cost him a scorched eyebrow and me four cords."],"about":["Learned pit-burning from my grandfather near Marmora. Patience is nine-tenths of the trade; damp turf is the rest."]},"people":"orc"}
 ],
 doings:[
  {"id":"rake-ring","do":"turn","x":0,"z":1.3,"y":0.6,"sound":"sizzle","label":"Pack a damp sod over a smoking seam","lines":["The thin orange slit hisses once under the cool turf and settles back to a lazy thread of blue smoke."],"again":["Maren nods across the ring; the seam holds tight without a flicker. Seams stopped here: {all}."],"night":["The tiny ember eye winks shut under the sod, leaving only warm black earth under the stars."],"flag":"pit-banked"},
  {"id":"check-smoke","do":"listen","x":-1.6,"z":1.6,"y":0.6,"sound":"hiss","needs":"pit-banked","shut":"Stop the open seam in the turf first before the stack catches.","label":"Listen to the slow burn beneath the turf","lines":["Deep inside the mound, stacked birch billets tick softly as they shrink into hard ringing charcoal."],"again":["The hidden timber breathes steady and even, smelling faintly of toasted bark and damp moss."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"surveyors-stone-pile",
 size:"stop",
 kind:"Granite survey cairn",
 on:"bush",
 wild:true,
 name:"Surveyor’s Stone Pile",
 x:-10900,
 z:8200,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A four-sided pyramid of split granite stacked beneath a stripped birch tripod where a meridian line ended in spruce.",
 props:[
  {"id":"cairn","type":"stones","custom":"south-survey-tripod","x":0,"z":0,"a":0},
  {"id":"transit","type":"telescope","x":2,"z":1,"a":-0.5},
  {"id":"stump","type":"stump","x":-3,"z":-1,"a":0},
  {"id":"notice","type":"sign","x":0,"z":3,"a":0,"text":"CONCESSION IV\nDO NOT MOVE ROCKS"}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,1,2,1,0.9]
 ],
 finds:[
  {"id":"plumbtin","x":0,"z":0,"y":0.7,"label":"Unscrew the brass tube at the cairn’s foot","text":"Contains a stamped copper township washer, a stick of red survey chalk, and five silver coins sealed inside for the next chainman who checks the blazed line.","give":{"gold":5,"ink":1,"peg":2}}
 ],
 doings:[
  {"id":"sight-line","do":"measure","x":2,"z":1.8,"y":1.1,"sound":"metal","label":"Sight south through the brass transit","lines":["Through the spider-hair glass, three axe-blazes line up dead true down a narrow green corridor of black spruce."],"again":["Not a single blaze has drifted off the hair since last visit. Bearing check {n} matches Concession IV to the second."],"rain":["Rain beads on the hood, yet the blazed spruce trunks gleam bright as chalk down the cut."],"flag":"line-sighted"},
  {"id":"check-plumb","do":"sign-on","x":0.8,"z":0.9,"y":0.8,"feet":18,"sound":"stone","needs":"line-sighted","shut":"Sight the blazed line through the brass transit first.","label":"Check the plumb bob and tally the cairn","lines":["The brass weight hangs dead centre over the chipped granite cross. Chainmen tallied at this corner: {feet}."],"again":["Plumb and unmoved by frost or bear. Tally stands at {feet} honest checks."]}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"abandoned-sleigh-runners",
 size:"stop",
 kind:"Stranded logging sleigh",
 on:"bush",
 name:"Abandoned Sleigh Runners",
 x:-377.49,
 z:-14620.77,
 yaw:-3.11797,
 r:15,
 text:"Two twelve-foot iron-shod logging runners lean against a cedar windfall, miles from any winter haul road.",
 sight:[
  [0,24,14]
 ],
 props:[
  {"id":"sledge","type":"sledge","custom":"sleigh-runners","x":0,"z":0,"a":0},
  {"id":"sawhorse","type":"sawhorse","x":3.2,"z":-1.2,"a":-0.3},
  {"id":"bench","type":"bench","x":-2.8,"z":1.4,"a":0.4}
 ],
 paths:[
  [0,-2,0,10,1.2]
 ],
 doings:[
  {"id":"pace-runners","do":"measure","x":0,"z":1.8,"sound":"clatter","feet":12,"shared":true,"label":"Pace the iron sleigh runners","flag":"paced-runners","lines":["Twelve clean feet of forged shoeing, counted by {all} passing woodsmen. Still straight as a rifle barrel.","Your boot heel taps frost-hardened ash. Not a split in either knee."]},
  {"id":"sit-bolster","do":"sit","x":-2.8,"z":1.4,"a":0.4,"y":0.48,"label":"Rest on the spruce bolster bench","needs":"paced-runners","shut":"Pace the runners first to see what size team hauled them up here.","lines":["Warm pine sun filters through the windfall. Hard to picture three feet of January snow under these runners.","A chickadee hops straight onto the iron shoe and inspects your laces."]}
 ],
 finds:[
  {"id":"sleighbox","x":2.8,"z":-0.6,"y":0.6,"label":"Lift the lid of the teamster’s chest","text":"Still dry inside the sleigh box: a heavy iron chain bar, a bottle of pine-tar hoof dressing, and a roll of oiled woollen cloth.","give":{"bar":1,"dressing":2,"cloth":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"wolfer-deadfall-row",
 size:"stop",
 kind:"Sprung deadfalls",
 on:"bush",
 wild:true,
 name:"Wolfer’s Deadfall Row",
 x:-8100,
 z:14900,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Heavy log deadfalls along a southwest deer runway, every trigger wedged harmless with a dry white-pine cone.",
 props:[
  {"id":"deadfall-a","type":"trap","custom":"south-deadfalls","x":0,"z":0,"a":0},
  {"id":"logs","type":"woodpile","x":-3,"z":1,"a":0.5},
  {"id":"stump","type":"stump","x":-1,"z":-2,"a":0},
  {"id":"seat","type":"bench","x":-2.4,"z":-2.2,"a":0.6}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2.4,-2.2,0.9]
 ],
 finds:[
  {"id":"trapperpack","x":-1,"z":-2,"y":0.7,"label":"Check the canvas bag hung out of reach","text":"Left behind when the wolfer packed out for good: two unused steel snares, a cured pelt, and a note pinned to a cone reading \"Try farming.\"","give":{"snare":2,"pelt":1,"gold":2}}
 ],
 doings:[
  {"id":"wedge-cone","do":"turn","x":0,"z":1.2,"y":0.7,"sound":"snap","label":"Wedge a fresh pine cone under the trigger","lines":["The dry cone snaps tight beneath the notched stick, keeping the heavy spruce log safely down on the moss."],"again":["Moss is already creeping over the old trap beam. Cones wedged along this runway: {all}."],"flag":"trap-sprung"},
  {"id":"listen-runway","do":"listen","x":-2.4,"z":-2.2,"y":0.5,"sound":"wolf","needs":"trap-sprung","shut":"Make sure the trigger log is wedged safe first.","label":"Sit quiet beside the deer runway","lines":["Far down the cedar swale a single low howl rises, pauses, and is answered from the western ridge."],"again":["Fresh doe prints cross cleanly right over the moss-grown beam; nobody hunts this draw now."],"night":["Two long notes carry across the cold stars from the spruce hollow, closer than by day, and fade without hurry."]}
 ],
 race:"orc",
 roadside:true
},
{
 id:"piano-in-the-alders",
 size:"stop",
 kind:"Stranded parlour harp",
 on:"bush",
 wild:true,
 name:"Harp in the Alders",
 x:5400,
 z:14000,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A walnut upright standing square on cedar skids in an alder swale where a winter tote road thawed out from under it.",
 props:[
  {"id":"upright","type":"harp","custom":"south-alder-piano","x":0,"z":0,"a":0.15},
  {"id":"stool","type":"bench","x":0,"z":2,"a":0.3},
  {"id":"packing","type":"crates","x":-3,"z":-1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,1,2,0,0.9]
 ],
 finds:[
  {"id":"pianobench","x":0,"z":2,"y":0.6,"label":"Lift the hinged harp stool","text":"Dry under a sheet of green baize sit a book of Scots reels, a tuning wrench, a small bottle of cordial, and six silver coins tucked inside a hymnal.","give":{"gold":6,"cordial":1,"tools":1}}
 ],
 doings:[
  {"id":"key-low","do":"play","x":-0.9,"z":1.1,"y":0.85,"note":0,"order":1,"label":"Strike low C on the walnut upright","lines":["The damp felt hammer lifts slow and sends a warm round C rolling into the wet alders."],"again":["The bass string speaks clearer after being woken; dry alder leaves shiver on the lid."]},
  {"id":"key-mid","do":"play","x":0,"z":1.1,"y":0.85,"note":4,"order":2,"label":"Strike middle E","lines":["Middle E rings sweet and bright, holding almost as true as a parlour in Kingston."],"again":["Middle E answers the bass note cleanly, lifting right above the brook hush."]},
  {"id":"key-high","do":"play","x":0.9,"z":1.1,"y":0.85,"note":7,"order":3,"label":"Strike high G","lines":["High G pings thin and silver among the spruce tops."],"again":["The top wire wakes clear and steady. Notes played in the swale: {all}."],"finish":"Low C, E and G bloom together out across the alder swale, and a white-throated sparrow answers from the spruce on the very same fifth."},
  {"id":"rest-piano","do":"sit","x":0,"z":2,"y":0.48,"a":0.3,"label":"Sit at the stranded harp bench","lines":["Wet alder branches frame the walnut music desk while the last bass overtone hums out across the swale."],"again":["You sit facing the yellowed ivory keys in the quiet bush; a sparrow answers from the spruce crown."],"night":["Moonlight catches the white keys on their cedar skids like a parlour left open to the sky."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"split-cedar-maze",
 size:"stop",
 kind:"Enclosed boulder",
 on:"bush",
 wild:true,
 name:"Split-Cedar Maze",
 x:0,
 z:11300,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A neat snake-rail cedar fence laid in a tight spiral on a pine flat, enclosing nothing at all except one stubborn pink boulder.",
 props:[
  {"id":"boulder","type":"stones","custom":"south-boulder-jail","x":0,"z":0,"a":0},
  {"id":"notice","type":"sign","x":2,"z":3,"a":-0.2,"text":"IF IT WON’T LEAVE\nFENCE IT IN"}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,2,3,0.9],
  [0,0,-2.2,1.2,0.9]
 ],
 finds:[
  {"id":"rockprize","x":0,"z":0,"y":0.8,"label":"Check the copper wired to the boulder’s crown","text":"A dry biscuit copper holds a folded poem cursing the old glacial stone, four silver coins, and a small soapstone carving of a cow.","give":{"gold":4,"soapstone":1}}
 ],
 people:[
  {"id":"oswald","name":"Oswald Kettlewell","sex":"m","age":69,"craft":"stone fencer","days":[106,97],"looks":"stubby white whiskers, cedar splinters stuck in his wool braces, pocket chalk in hand","temper":"stubborn","day":[[6,[0,3.8],"checks rails"],[10,[2.2,3.4],"measures chalk line"],[15,[-2.4,3.4],"wedges stakes"],[19,"notice","reads his own sign"]],"lines":{"hello":["Three teams of oxen broke two chains trying to roll that pink lump off my claim in ninety-one. So I fenced the brute instead.","Step clean over the bottom rail if you want to inspect the prisoner. It has not gained half an inch on me in twelve years."],"again":["Still right where I left it. Checked my chalk mark on the west stake at sunrise and again at noon.","People laugh till they try ploughing Shield granite. Good cedar rails beat bad language every time."],"evening":["Warm rock holds the sun till nine o’clock. Only useful thing that boulder has done since the glaciers dropped it."],"rain":["Wet pink feldspar shines like a parlour mantel, which only makes it look smugger inside my fence."],"winter":["Frost heaves half the posts in the township, so I reset the spiral every May just to show the stone who runs this flat."],"known":["Back to check the prisoner? Give it a knock and see if it has thought better of sitting here."],"trouble":["A grouse nested behind the east rail last spring and acted like she owned the whole jail."],"about":["Twelve split-cedar panels, twenty-four stakes, and one thirty-ton trespasser kept strictly within bounds."]},"people":"elf"}
 ],
 doings:[
  {"id":"knock-boulder","do":"knock","x":0,"z":1.2,"y":0.8,"sound":"stone","label":"Rap the fenced pink boulder","lines":["Dead solid granite. Not a tremor, not an echo, and not an eighth of an inch closer to leaving Oswald’s flat."],"again":["Oswald checks his chalk mark on the nearest rail and nods grimly: still zero movement. Inspections logged: {all}."],"flag":"rock-checked"},
  {"id":"pace-spiral","do":"measure","x":2.2,"z":2.2,"y":0.8,"feet":12,"sound":"wood","needs":"rock-checked","shut":"Inspect the prisoner in the middle first.","label":"Check the cedar spiral rails","lines":["Every split rail sits tight in its notches. {feet} panels standing plumb around one unrepentant rock."],"again":["You tap a loose cedar rider back into its fork; {feet} panels squared up tight for another season."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"tamarack-whistle-bench",
 size:"stop",
 kind:"Echo bench",
 on:"bush",
 wild:true,
 name:"Tamarack Whistle Bench",
 x:3600,
 z:13100,
 yaw:0,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"A hand-adzed tamarack bench set above a quiet south timber draw, with a wooden horn chained to the armrest.",
 props:[
  {"id":"seat","type":"bench","custom":"south-echo-bench","x":0,"z":0,"a":0},
  {"id":"boxstump","type":"stump","x":-2,"z":1,"a":0},
  {"id":"notice","type":"sign","x":2,"z":1,"a":-0.2,"text":"BLOW ONCE · WAIT 3 SEC\nHEAR YOURSELF BACK"}
 ],
 paths:[
  [0,-4,0,6,0.9],
  [0,0,-2,1,0.9]
 ],
 finds:[
  {"id":"hornbox","x":-2,"z":1,"y":0.7,"label":"Open the weatherbox beneath the bench","text":"A notebook tallies echo times in rain, frost, and fog, alongside a spruce-beer bottle, a hand-carved whistle, and two coins for upkeep.","give":{"gold":2,"sprucebeer":1,"gum":1}}
 ],
 doings:[
  {"id":"blow-horn","do":"call","x":0,"z":1,"y":0.9,"sound":"horn","label":"Blow the chained wooden horn","lines":["One low pine-wood note sails out across the draw. Count three quiet heartbeats, and the far ridge hands your own voice cleanly back."],"again":["The echo returns rounder and clearer on the second try, lingering in the hemlocks. Calls timed from this ridge: {all}."],"winter":["Frost tightens the air; your note snaps back half a second faster off the frozen granite wall."],"rain":["Wet spruce needles soften the answer into a warm muffled hum that hangs above the mist."],"flag":"horn-blown"},
  {"id":"rest-echo","do":"sit","x":0,"z":0,"y":0.48,"a":0,"sound":"echo-wake","needs":"horn-blown","shut":"Try the wooden horn chained to the armrest first.","label":"Sit and let the timber draw settle","lines":["You sit back on the adzed tamarack while the last thin ring fades between the spruce ridges."],"again":["Warm wood, cool pine air, and three clean seconds of silence between every breeze."]}
 ],
 race:"elf",
 roadside:true
}
]
