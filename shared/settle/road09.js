// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"stop-caviar-sieve",
 size:"stop",
 kind:"Fishery washing frame",
 on:"shore",
 name:"The Roe-Sieve Bench",
 x:-19342,
 z:-7424,
 yaw:2.483,
 r:15,
 text:"A narrow cedar washing table with fine horsehair mesh screens overlooks the clear north shoal where sturgeon fishermen gently rub roe loose before salting.",
 buildings:[],
 props:[
  {"type":"table","x":0,"z":0,"a":0.1},
  {"type":"fishrack","x":-4,"z":1,"a":-0.3},
  {"type":"barrels","x":4,"z":0,"a":0},
  {"type":"canoe","x":-4,"z":4,"a":0.5},
  {"type":"crates","x":2,"z":-2,"a":0.2},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,-3,0,24,1.8]
 ],
 finds:[
  {"id":"caviar-sieve-jar","x":0,"z":0,"y":0.8,"label":"Check the cold brine keg beside the mesh","text":"Sealed inside a small hardwood keg packed with damp moss sit fresh lake fish, seasoned mapletrout, and three silver coins left in a salt-dish.","give":{"gold":3,"fish":2,"mapletrout":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-duck-punt",
 size:"stop",
 kind:"Marsh hunting punt",
 on:"shore",
 name:"Cattail Punt Landing",
 x:-19609,
 z:-4387,
 yaw:0.79,
 r:16,
 text:"A reed-green hunting punt lies pulled right onto the quiet sedge waterline, surrounded by three live mallards who have settled in among the wooden decoys.",
 sight:[
  [0,20,18],
  [0,-16,14]
 ],
 buildings:[],
 props:[
  {"id":"marsh-punt","type":"canoe","x":0,"z":1.2,"a":0.2}
 ],
 paths:[
  [-2.5,-6,-0.4,-0.6,0.6]
 ],
 beasts:[
  {"kind":"duck","x":-2,"z":2.2,"n":3,"a":0.5}
 ],
 doings:[
  {"id":"call-marsh","do":"call","x":1.4,"z":1.4,"sound":"note","shared":true,"flag":"marsh-called","label":"Blow the cedar duck-call on the thwart","lines":["Three raspy notes roll over the reeds; the three real mallards by the bow quack back indignantly and do not fly an inch.","Call {all}: two distant wings whistle out of the bay and flare low over the wooden decoys.","A soft wooden chuckle echoes across the shallow water while the cattails sway in the breeze."],"rain":"Rain patters along the flat punt bottom; the three mallards tuck their bills and ignore every note.","winter":"Thin skim-ice rims the bow; your call carries sharp and dry across the frozen marsh."}
 ],
 finds:[
  {"id":"duck-punt-box","x":-1,"z":0.2,"y":0.6,"label":"Open the oiled cedar shell-box","text":"Dry brass shotgun shells and a warm flask of spruce beer sit neatly cushioned in dry cattail fluff.","give":{"ammo":8,"sprucebeer":1}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-barge-keel",
 size:"stop",
 kind:"Wrecked scow ribs",
 on:"island",
 name:"Old Scow Ribs",
 x:-13600,
 z:-2375,
 yaw:2.88,
 r:33,
 text:"The sun-silvered oak ribs of a retired timber scow curve out of the granite cobble shore like a stranded whale, fitted with a neat driftwood bench and fire-ring by passing boatmen.",
 buildings:[],
 props:[
  {"type":"bench","x":0,"z":0,"a":0.2},
  {"type":"fire","x":2,"z":3,"a":0},
  {"type":"barrels","x":-3,"z":-2,"a":-0.4},
  {"id":"sick-ship","type":"jetty","x":8,"z":23,"to":[8,32],"w":4}
 ],
 paths:[
  [0,-2,0,28,1.1],
  [0,17,8,23,1.05]
 ],
 finds:[
  {"id":"barge-keel-locker","x":-3,"z":-2,"y":0.7,"label":"Reach behind the oak bow-knee","text":"Tucked dry inside the curved bow timber sit a sealed copper of pemmican, a sharp throwing knife, and four silver coins.","give":{"gold":4,"pemmican":2,"throwknife":1}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-beaver-canal",
 size:"stop",
 kind:"Bush sledway",
 on:"bush",
 name:"The Beaver-Meadow Canal",
 x:-23522.2,
 z:-13489.43,
 yaw:-1.48967,
 r:15,
 text:"A straight, hand-dug shallow trench lined with mossy cedar skids cuts cleanly through a remote alder swale where winter loggers once floated pine bolts across the marsh.",
 buildings:[],
 props:[
  {"type":"footbridge","x":0,"z":1,"to":[0,5]},
  {"type":"woodpile","x":-4,"z":-1,"a":0.7},
  {"type":"stump","x":4,"z":2,"a":0}
 ],
 paths:[
  [0,-3,0,10,1]
 ],
 finds:[
  {"id":"beaver-canal-cache","x":-4,"z":-1,"y":0.7,"label":"Check the hollowed skid-end","text":"Tucked dry beneath a cedar slab lie two forged timber wedges, a bundle of cured pelts, and a spare iron trap.","give":{"wedge":2,"pelt":1,"snare":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-fire-tower-stump",
 size:"stop",
 kind:"Burned lookout footing",
 on:"bush",
 name:"Charred Lookout Footing",
 x:-18363.1,
 z:-12757.83,
 yaw:-3.04468,
 r:15,
 text:"Four massive scorched hemlock corner-posts mark where an early fire-watch platform caught lightning ten summers ago, overlooking miles of green second-growth pine.",
 buildings:[],
 props:[
  {"type":"stump","x":-2,"z":-2,"a":0},
  {"type":"stump","x":2,"z":2,"a":0.4},
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"telescope","x":1,"z":-1,"a":0.6}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"lookout-brass-box","x":0,"z":0,"y":0.7,"label":"Lift the charred iron survey-plate","text":"Beneath the lightning-scarred compass plate sits a dry copper box holding a glass spy-lens worth four coins, fire-arrows, and dry charcoal.","give":{"gold":4,"firearrow":3,"charcoal":2}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"stop-maple-trough",
 size:"stop",
 kind:"Sap-collecting trough",
 on:"bush",
 name:"The Basswood Sap Trough",
 x:-16578.2,
 z:-13569.59,
 yaw:1.58742,
 r:15,
 text:"An eight-foot basswood trunk hollowed smoothly with a hand adze rests beneath three ancient sugar maples, surrounded by wooden spiles and stacked cedar sap-buckets.",
 buildings:[],
 props:[
  {"type":"trough","x":0,"z":0,"a":0.2},
  {"type":"barrels","x":-3,"z":2,"a":0},
  {"type":"woodpile","x":4,"z":-1,"a":-0.5}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"maple-trough-cakes","x":-3,"z":2,"y":0.7,"label":"Check the lidded birch-bark sap-pail","text":"Wrapped in dry maple leaves sit two dark cakes of hard sugar, a seasoned hard-maple billet, and a jar of sweet sap cordial.","give":{"sugar":2,"maple":1,"cordial":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-lime-pit",
 size:"stop",
 kind:"Fossil quarry cut",
 on:"bush",
 name:"Shell-Rock Quarry Cut",
 x:-12796.7,
 z:-11329.14,
 yaw:0.05019,
 r:15,
 text:"A stepped shelf of pale grey limestone banded with ancient fossil shells cuts into the north-east slope, bordered by squared stone blocks waiting for a winter sleigh.",
 buildings:[],
 props:[
  {"type":"stones","x":0,"z":0,"a":0.1},
  {"type":"sledge","x":4,"z":2,"a":-0.4},
  {"type":"crates","x":-3,"z":-1,"a":0.3}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"quarry-shell-stone","x":-3,"z":-1,"y":0.6,"label":"Inspect the mason’s specimen crate","text":"Alongside dressed limestone blocks lie a smooth lump of green soapstone, a bright garnet crystal, and a steel chisel.","give":{"stone":3,"soapstone":1,"garnet":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-charcoal-mound",
 size:"stop",
 kind:"Potash leach hopper",
 on:"bush",
 name:"The Ash-Leach Hopper",
 x:-21345.01,
 z:-5753.69,
 yaw:1.61363,
 r:15,
 text:"A V-shaped cedar-slat ash hopper sits propped above a carved dripping-trough in a quiet maple hollow, where early settlers leached hardwood ashes into strong lye for bush soap.",
 buildings:[],
 props:[
  {"type":"trough","x":0,"z":1,"a":0.2},
  {"type":"kettle","x":3,"z":-1,"a":0},
  {"type":"woodpile","x":-4,"z":0,"a":0.9}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"ash-hopper-soap","x":3,"z":-1,"y":0.7,"label":"Check the dry soap-keg beneath the kettle","text":"Three clean cakes of scented birch-ash soap, a pot of healing yarrow salve, and a sack of dry hardwood charcoal sit neatly covered by bark.","give":{"salve":2,"charcoal":2,"yarrow":2}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"stop-wolf-den-ridge",
 size:"stop",
 kind:"Granite ridge overhang",
 on:"bush",
 name:"Bone-Ledge Overhang",
 x:-22551.33,
 z:-1791.06,
 yaw:-0.22165,
 r:15,
 text:"A sun-warmed pink granite ledge overlooks a silent spruce gully, scattered with sun-bleached moose ribs and a handful of green-tarnished brass rifle shells.",
 buildings:[],
 props:[
  {"type":"stones","x":0,"z":0,"a":0.4},
  {"type":"stump","x":-3,"z":2,"a":0},
  {"type":"trap","x":3,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"wolf-ridge-pouch","x":0,"z":0,"y":0.6,"label":"Search the dry crevice beneath the overhang","text":"Wedged deep out of the rain sits a hunter’s lost leather pouch holding six broadhead arrows, a clean deer hide, and a smoked venison strip.","give":{"broadhead":6,"hide":1,"venison":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"stop-bark-pile",
 size:"stop",
 kind:"Hemlock bark stack",
 on:"bush",
 name:"Cured Hemlock Bark-Stack",
 x:-16876.42,
 z:4506.99,
 yaw:1.47732,
 r:15,
 text:"Four-foot curls of reddish hemlock bark lie corded breast-high under slanted spruce slabs to cure dry for the winter haul down to Gideon’s bark yard.",
 buildings:[],
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.2},
  {"type":"hides","x":-3,"z":2,"a":-0.3},
  {"type":"stump","x":4,"z":-1,"a":0}
 ],
 paths:[
  [0,-3,0,9,1]
 ],
 finds:[
  {"id":"bark-pile-peeler","x":0,"z":0,"y":0.8,"label":"Reach beneath the top waterproof bark slab","text":"Kept bone-dry under the curved bark roof are cured deer leather, medicinal hemlock needles, and a heavy spudding tool.","give":{"leather":2,"hemlock":3,"tools":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-spring-box",
 size:"stop",
 kind:"Woodland spring box",
 on:"bush",
 name:"Cold-Cedar Spring Box",
 x:-15058.76,
 z:5102.51,
 yaw:0.09118,
 r:16,
 text:"A tall moss-velveted cedar spring-well stands over a bubbling cold woodland vein in a quiet clearing. One loose bay horse stands calmly beside the overflow.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"id":"cedar-well","type":"well","x":0,"z":0,"a":0}
 ],
 paths:[
  [-4.5,9,-1,1.6,0.65]
 ],
 beasts:[
  {"kind":"horse","x":2.6,"z":0.6,"n":1,"a":-0.8}
 ],
 doings:[
  {"id":"dip-spring","do":"feed","x":0,"z":1.7,"sound":"splash","shared":true,"flag":"spring-dipped","label":"Draw a copper dipper from the cold cedar spring","lines":["Icy sweet water rings against the bright copper; the bay horse dips his muzzle beside the overflow and blows a soft contented sigh.","Dipper {all}: even colder than last time, tasting faintly of clean granite and green cedar root.","Clear drops flash off the mossy curb while the spring vein bubbles steadily below."],"rain":"Rain patters on the cedar well-roof while the spring beneath stays glass-clear and cold.","winter":"A faint thread of warm vapour rises from the unfrozen spring-box while snow caps the roof."}
 ],
 finds:[
  {"id":"spring-box-herbs","x":-1.8,"z":1.2,"y":0.7,"label":"Check the cold herb bundle chilled in the overflow","text":"Fresh willow bark, cool yarrow leaves, and a stoppered bottle of clear willow tea rest chilling in the icy spring runoff.","give":{"willow":2,"yarrow":2,"willowtea":2}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-trapper-bridge",
 size:"stop",
 kind:"Hand-adzed footbridge",
 on:"bush",
 wild:true,
 name:"Blazed-Cedar Footbridge",
 x:-14240,
 z:7380,
 yaw:0.1,
 r:15,
 sight:[
  [0,22,12]
 ],
 text:"Two flat-adzed cedar logs lashed with rawhide span a ferny gulch along an old trapline, marked by three diamond axe-blazes.",
 buildings:[],
 props:[
  {"id":"bridge","type":"footbridge","x":0,"z":0,"to":[0,5]},
  {"id":"seat","type":"bench","x":-2.8,"z":1.8,"a":0.4},
  {"id":"blazestump","type":"stump","x":3,"z":-2,"a":0}
 ],
 beasts:[
  {"kind":"dog","x":2.4,"z":-1,"n":1}
 ],
 paths:[
  [0,-3,0,9,1],
  [0,1,-2.8,1.8,0.9],
  [0,0,3,-2,0.9]
 ],
 finds:[
  {"id":"trapper-bridge-cache","x":3,"z":-2,"y":0.7,"label":"Check the hollow beneath the blazed stump","text":"A careful winter trapper cached a deadfall trigger set, coiled snares, and a waterproof wrap of cured beaver fur.","give":{"deadfall":1,"snare":2,"furs":1}}
 ],
 doings:[
  {"id":"test-plank","do":"measure","x":0,"z":2.5,"y":0.4,"sound":"step-wood","label":"Step across the adzed cedar logs","lines":["The lashed cedar stringers give half an inch and hold solid while cool fern-scented air rises out of the gulch."],"again":["Your boots know the dry grain of the twin planks now; not a rawhide tie has loosened. Crossings counted: {all}."],"rain":["Wet adze-marks grip your boot soles clean above the rushing gully below."],"flag":"plank-tested"},
  {"id":"pat-hound","do":"feed","x":2.4,"z":-0.3,"y":0.7,"sound":"dog-bark","needs":"plank-tested","shut":"Cross the adzed cedar footbridge first.","label":"Greet the grey-muzzled bush hound","lines":["He rises stiffly beside the three diamond axe-blazes, gives one low friendly bark, and leans his shoulder warm against your knee."],"again":["The old hound thumps his tail twice against the cedar root and settles his chin back down to watch the gulch."]}
 ],
 race:"krell",
 roadside:true
},
{
 id:"milepost-zero",
 size:"stop",
 kind:"Wagon road milepost",
 on:"road",
 name:"The Crooked Arrow",
 x:-7514.78,
 z:-14676.79,
 yaw:0.0137,
 r:15,
 text:"A freshly whitewashed cedar post nailed with a copper board that reads \"0 MILES TO EVERYWHERE\" and a bent brass arrow pointing north into the timber.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0,"text":"0 MILES TO EVERYWHERE"},
  {"type":"stones","x":-2,"z":-1,"a":0.3},
  {"type":"stump","x":3,"z":-2,"a":0},
  {"type":"lantern","x":-1.2,"z":0.6,"a":0}
 ],
 paths:[
  [0,0,0,9,1]
 ],
 finds:[
  {"id":"arrow","x":0,"z":0,"y":1.1,"label":"Inspect the brass arrow","text":"Scratched on the back of the brass arrow in neat wagon road copperplate: \"Paymaster’s kettle sits in the hollow cedar two-thirds of a mile northeast behind the grade.\" Two tarnished dimes sit on the nail ledge.","give":{"gold":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"pay-kettle-stump",
 size:"stop",
 kind:"Hollow cedar stump",
 on:"bush",
 name:"Pay-Kettle Stump",
 x:1028.41,
 z:-15524.56,
 yaw:-1.53113,
 r:15,
 text:"A broad-shouldered cedar stump charred hollow inside, fitted with a soot-black iron kettle and a row of chalk tallies along the bark.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"kettle","x":1,"z":1,"a":0.4},
  {"type":"woodpile","x":-3,"z":-2,"a":0.2},
  {"type":"crates","x":3,"z":-1,"a":-0.3}
 ],
 paths:[
  [0,0,0,6,0.9]
 ],
 finds:[
  {"id":"tally","x":1,"z":1,"y":0.7,"label":"Reach inside the pay kettle","text":"Wrapped in greased oilcloth under a false bottom is a pencil note: \"Moved the brass wage copper six miles east along the north road past Crown Shore to the ditched tread cart where the grade swings south.\" A pinch of tea and a coin rattle in the cloth.","give":{"gold":3,"willowtea":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"culvert-cache",
 size:"stop",
 kind:"Dry stone culvert",
 on:"bush",
 name:"Culvert Cache",
 x:2710.31,
 z:-15249.12,
 yaw:-1.47013,
 r:15,
 text:"A neatly laid dry-stone wagon road culvert spanning a long-dry cedar gully, its top capstone scraped clean by someone who knew where to pry.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"crates","x":-2,"z":1,"a":0.5},
  {"type":"stump","x":3,"z":-2,"a":0},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-5,0,6,0.9]
 ],
 finds:[
  {"id":"wagetin","x":0,"z":0,"y":0.6,"label":"Pry up the flat capstone","text":"Nested in cedar shavings beneath the granite slab is a dented paymaster’s copper holding a brass watch-key, fourteen silver crowns nobody ever claimed, a bottle of ink, and lamp oil.","give":{"gold":14,"ink":1,"oil":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"double-stump-bridge",
 size:"stop",
 kind:"Toll footbridge",
 on:"road",
 name:"Double-Stump Bridge",
 x:-10157.77,
 z:-14603.32,
 yaw:1.53691,
 r:15,
 text:"Two squared cedar stringers pinned across a completely dry ditch, guarded by a shingle toll-box nailed to a stump.",
 props:[
  {"type":"footbridge","x":0,"z":3,"to":[0,-3]},
  {"type":"stump","x":2.6,"z":3.2,"a":0},
  {"type":"sign","x":3.2,"z":4.5,"a":0.15,"text":"BRIDGE TOLL\nONE BUTTON OR A GOOD LIE"},
  {"type":"stones","x":-2.5,"z":2.5,"a":0.4}
 ],
 paths:[
  [0,3,0,9,1.1],
  [0,3,2,2.4,1]
 ],
 finds:[
  {"id":"tolltin","x":3,"z":2,"y":0.8,"label":"Shake the shingle toll-box","text":"Inside are eleven bone buttons, a brass waistcoat pin, and three copper coins wrapped in a paper reading \"Bridge is dry, paid anyway.\"","give":{"gold":3,"cloth":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"iron-rail-anvil",
 size:"stop",
 kind:"Roadside rail anvil",
 on:"road",
 name:"The Broken Axle Anvil",
 x:430.95,
 z:-9556.64,
 yaw:-1.49686,
 r:15,
 text:"A six-foot stub of steel wagon road rail bolted crown-up to a fat pine block, polished bright by passing teamsters straightening wagon tires.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"grindstone","x":2,"z":-1,"a":0.5},
  {"type":"woodpile","x":-3,"z":-2,"a":0.1},
  {"type":"trough","x":-2,"z":2,"a":0}
 ],
 paths:[
  [0,0,0,9,1]
 ],
 finds:[
  {"id":"scrapbar","x":0,"z":0,"y":0.8,"label":"Check the tool hollow behind the block","text":"Someone left a short billet of good bar iron, two wooden wedges, and a rag soaked in linseed oil for the next man with a bent axle.","give":{"bar":1,"wedge":2,"oil":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"frozen-wheelbarrow",
 size:"stop",
 kind:"Mortar barrow",
 on:"road",
 name:"Frozen Wheelbarrow",
 x:1367.11,
 z:-8888.7,
 yaw:0.15183,
 r:15,
 text:"A contractor’s wooden wheelbarrow brimming with rock-hard Portland mortar and a bricklayer’s trowel set upright like a sword in stone.",
 props:[
  {"type":"cart","x":0,"z":0,"a":0.4},
  {"type":"stones","x":-2,"z":1,"a":0.1},
  {"type":"crates","x":2,"z":-2,"a":-0.3},
  {"type":"sign","x":2,"z":2,"a":0.2,"text":"DINNER BELL RANG AT TWELVE"}
 ],
 paths:[
  [0,0,0,9,1]
 ],
 finds:[
  {"id":"trowelbox","x":2,"z":-2,"y":0.6,"label":"Rummage the mason’s lime crate","text":"The trowel is staying till the next ice age, but the crate beside it still holds a clean leather apron, a plumb-bob, and a spare iron hammer.","give":{"tools":1,"leather":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"railway-lunch-bench",
 size:"stop",
 kind:"High lunch bench",
 on:"road",
 name:"The Road Menders’ Bench",
 x:404.39,
 z:-10731.24,
 yaw:-1.5429,
 r:15,
 text:"A rough spruce plank spiked five feet off the ground between two trees, plainly built for men who did not want to share dinner with stray dogs.",
 props:[
  {"type":"bench","x":0,"z":0,"a":0},
  {"type":"stump","x":-2,"z":1,"a":0},
  {"type":"barrels","x":3,"z":-1,"a":0.3},
  {"type":"sign","x":2,"z":2,"a":-0.2,"text":"SHORT MEN EAT STANDING"}
 ],
 paths:[
  [0,0,0,9,1]
 ],
 finds:[
  {"id":"lunchpail","x":0,"z":0,"y":1.1,"label":"Reach down the dented copper lunch pail","text":"Inside is a dry bannock wrapped in butcher paper, a heel of pemmican, and a note: \"Take it, I caught the gravel caravan.\"","give":{"bannock":1,"pemmican":1,"gold":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"post-rider-box",
 size:"stop",
 kind:"Three-slot mail post",
 on:"road",
 name:"Post-Rider Box",
 x:5110.41,
 z:-14115.29,
 yaw:-1.55218,
 r:15,
 text:"Three cedar mail boxes hang crookedly from one tamarack post: WEST, EAST, and DON’T BOTHER.",
 sight:[
  [0,24,8]
 ],
 buildings:[
  {"id":"box-shed","type":"leanto","x":0,"z":-2.4,"a":0,"paint":9056039,"seed":204,"open":true}
 ],
 props:[
  {"id":"boxes","type":"crates","x":0,"z":-1.4,"a":0.1},
  {"id":"lamp","type":"lantern","x":2.3,"z":-0.6,"a":0},
  {"id":"sign","type":"sign","x":2.6,"z":0.9,"a":-0.2,"text":"WEST / EAST / DON’T BOTHER"},
  {"id":"hitch","type":"hitch","x":-2.8,"z":0.6,"a":0.2},
  {"id":"bench","type":"bench","x":3.1,"z":2,"a":-0.35}
 ],
 beasts:[
  {"kind":"horse","x":-2.8,"z":1.6,"a":0.4,"r":0.75,"coat":"chestnut"}
 ],
 paths:[
  [0,-1,0,14,0.8]
 ],
 doings:[
  {"id":"post-slip","do":"sign-on","x":0,"z":0.9,"y":1,"label":"Slip a pencil note into the EAST box","flag":"posted-tamarack","shared":true,"lines":["Your note joins {all} others behind the copper flap. The tethered mare flicks an ear.","The cedar lid claps shut with a dry snap."]},
  {"id":"sort-third","do":"return","x":0.9,"z":0.7,"y":1,"label":"Move a misdirected letter out of DON’T BOTHER","needs":"posted-tamarack","shut":"Try the EAST box first before meddling with the bottom slot.","lines":["You transfer a rain-spotted bill of lading into WEST. The post leans a fraction straighter.","Inside the bottom slot, a fresh sketch for Crown Shore waits for somebody braver."]}
 ],
 finds:[
  {"id":"thirdslot","x":0,"z":0,"y":1,"label":"Look inside the \"DON’T BOTHER\" box","text":"Full of unpaid timber bills, one polite apology from a horse trader at the eastern pass, a fresh bottle of ink, and four silver coins taped to a sketch.","give":{"gold":4,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"fire-watcher-ladder",
 size:"stop",
 kind:"Fire-watcher perch",
 on:"bush",
 name:"Fire-Watcher Ladder",
 x:-10171.25,
 z:-15362.93,
 yaw:1.58229,
 r:15,
 text:"Cedar cleats spiked up a lightning-peeled pine snag to a tiny lookout platform nailed above the spruce tops.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"telescope","x":1,"z":1,"a":0.6},
  {"type":"lantern","x":-2,"z":1,"a":0},
  {"type":"crates","x":2,"z":-2,"a":-0.3}
 ],
 paths:[
  [0,-4,0,6,0.9]
 ],
 finds:[
  {"id":"rangerkit","x":2,"z":-2,"y":0.7,"label":"Check the fire-ranger’s dry box","text":"Tucked under an oilskin sheet are a brass-bound notebook of smoke bearings, a copper of salve for blackflies, and a pocket flask of spruce beer.","give":{"salve":1,"sprucebeer":1,"gold":3}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"bears-beehive-frame",
 size:"stop",
 kind:"Rifled beehives",
 on:"bush",
 name:"Bear’s Beehive Frame",
 x:-3717.94,
 z:-15302.41,
 yaw:-1.60686,
 r:15,
 text:"Three painted pine hive boxes lie clawed open off their trestle, with one lower frame buzzing quietly under a cedar root.",
 sight:[
  [0,24,14]
 ],
 props:[
  {"id":"hives","type":"beehives","x":0,"z":0,"a":0.2},
  {"id":"wood","type":"woodpile","x":3.2,"z":-1.4,"a":-0.2},
  {"id":"crates","type":"crates","x":-3,"z":-1.4,"a":0.6},
  {"id":"sign","type":"sign","x":2.4,"z":1.6,"a":-0.15,"text":"BEES KEPT HERE\nBEAR NOT INVITED"}
 ],
 paths:[
  [0,-2,0,10,1.2]
 ],
 doings:[
  {"id":"hear-hive","do":"listen","x":0,"z":0.9,"y":0.7,"label":"Listen beside the spared lower frame","flag":"heard-bear-hive","lines":["A warm golden hum rises steadily under the cedar root. The colony is busy as June.","Two worker bees circle your cuff and go straight back to clover pollen."]},
  {"id":"clover-smear","do":"feed","x":-1.1,"z":0.8,"y":0.6,"label":"Set a sprig of wild clover on the landing board","needs":"heard-bear-hive","shut":"Listen at the lower frame first so you do not startle the guards.","lines":["Three bees land on the blossom at once, combing pollen onto their hind legs.","Hattie smiles from the crates as the hum settles into a happy purr."]}
 ],
 finds:[
  {"id":"sparedcomb","x":0,"z":0,"y":0.6,"label":"Lift the untouched lower frame","text":"Still sealed in golden wax and sticky as summer: two pounds of wild clover sweetness, a clean smokers’ copper of pine gum, and a jar of honeyed tonic.","give":{"sugar":2,"gum":2,"tonic":1}}
 ],
 people:[
  {"id":"zwicker","name":"Hattie Zwicker","sex":"f","age":57,"craft":"beekeeper","looks":"rolled linen veil around her hat, wax-stained apron, easy warm smile","temper":"cheerful","day":[[6,"hives","checks frames"],[11,"crates","melts wax"],[15,"wood","stacks supers"],[19,"hives","tends hive"]],"lines":{"hello":["Come right up, they are gentle as sheep this afternoon. The bear took the top two boxes on Tuesday and left me the queen and the brood comb, which was very considerate of him.","Smell that warm cedar and clover? Best scent in the whole township."],"again":["Lovely to see you back in the clearing! They already rebuilt half the corner comb since yesterday.","You are welcome to sit by the woodpile and watch them come in from the raspberry patch."],"evening":["They tuck themselves in as soon as the sun drops behind the pines. Quietest neighbours a woman could ask for."],"rain":["Bees stay indoors in a shower and fan the nectar dry. Sounds like a soft kettle inside the wood."],"winter":["I pack dry cedar shavings all round the brood box and they sleep warm till April."],"known":["Thank you for that clover on the board. They know your boots now."],"trouble":["Easy now, put that away. Nobody needs sudden noise round working bees."],"about":["I painted the sign mostly for my own amusement. Bears do not read, though this one had decent manners about the bottom frame."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"kettle-on-a-tripod",
 size:"stop",
 kind:"Walnut-dye kettle",
 on:"bush",
 name:"Kettle on a Tripod",
 x:-10145.15,
 z:-12910.32,
 yaw:1.59819,
 r:15,
 text:"A verdigris copper kettle suspended from three lashed spruce poles above cold ashes, with a stained maple paddle and one brown wool mitten pinned to a twig.",
 props:[
  {"type":"kettle","x":0,"z":0,"a":0},
  {"type":"fire","x":0,"z":1,"a":0},
  {"type":"washing","x":-3,"z":-1,"a":0.4},
  {"type":"barrels","x":3,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,0.9]
 ],
 finds:[
  {"id":"dyebundle","x":3,"z":1,"y":0.7,"label":"Check the dry cloth cask","text":"Inside are two bolts of homespun dyed clean walnut brown, a pinch of yarrow for fixing colour, and a stoneware vial of dark ink.","give":{"cloth":2,"yarrow":2,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"pike-spearing-stand",
 size:"stop",
 kind:"Cedar spearing stand",
 on:"shore",
 name:"Pike-Spearing Stand",
 x:-9640,
 z:-10200,
 yaw:4.45,
 r:15,
 text:"A three-legged cedar viewing perch planted at the edge of Cache Bay’s reedy west shallows, worn smooth by fishermen watching northern pike cruise the weeds.",
 props:[
  {"type":"fishrack","x":0,"z":0,"a":0.2},
  {"type":"nets","x":2,"z":2,"a":-0.3},
  {"type":"stump","x":-2,"z":0,"a":0},
  {"type":"crates","x":-3,"z":-1,"a":0.4}
 ],
 paths:[
  [0,0,0,8,1]
 ],
 finds:[
  {"id":"spearbox","x":-3,"z":-1,"y":0.7,"label":"Check the fisherman’s cedar bait box","text":"Inside sit two smoked fillets of split fish, three forged bodkin spearheads wrapped in rag, and a pinch of pine pitch for whipping shafts.","give":{"spitfish":2,"bodkin":3,"gum":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"barge-capstan-rock",
 size:"stop",
 kind:"Log-boom capstan",
 on:"river",
 name:"Barge Capstan Rock",
 x:-3900,
 z:-9960,
 yaw:1.05,
 r:15,
 text:"A weathered oak timber capstan pinned straight into riverside granite with four iron ringbolts, once turned by horses to haul pine booms clear of the narrows.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"stones","x":-2,"z":1,"a":0.3},
  {"type":"woodpile","x":3,"z":-1,"a":0.2},
  {"type":"barrels","x":2,"z":2,"a":-0.4}
 ],
 paths:[
  [0,0,0,8,1]
 ],
 finds:[
  {"id":"capstantin","x":2,"z":2,"y":0.7,"label":"Check the river-driver’s grease cask","text":"Wedged above the tar bucket are a heavy iron peavey spike, four cedar pegs, and a dry copper of pemmican left for the rear-guard sweep boat.","give":{"spikes":2,"peg":4,"pemmican":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-baron-signpost",
 size:"stop",
 kind:"Paymaster’s milepost",
 on:"road",
 name:"The Baron’s Milepost",
 x:27864.62,
 z:7140.44,
 yaw:-3.05845,
 r:15,
 text:"A leaning cedar milepost left by Baron Bramwell’s fleeing paymaster in old, its hollow copper cap rattled loose by autumn wind.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0.1},
  {"type":"stones","x":-2,"z":1,"a":0.4},
  {"type":"stump","x":3,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"baron-clue-1","x":0,"z":1,"label":"Lift the hollow milepost cap","text":"Tucked inside the copper cap sits a waxed paymaster’s note: \"Two and a half miles straight west from this post to the twin-blazed hemlock ridge past the mica prospectors’ camp; look for my red survey rag on a pole beside the mossy boulder.\" Beside it rattle three silver coins and an ink vial.","give":{"gold":3,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-blazed-hemlock",
 size:"stop",
 kind:"Blazed bush clue",
 on:"bush",
 name:"Twin-Blazed Hemlock",
 x:14787.67,
 z:17621.12,
 yaw:-1.66411,
 r:15,
 text:"Two deep axe-blazes shaped like ledger brackets scar a weathered hemlock stump beside a mossy granite boulder and a rusted copper box.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0.2},
  {"type":"stones","x":-3,"z":2,"a":0.6},
  {"type":"crates","x":2,"z":1,"a":-0.3},
  {"type":"flag","x":-2,"z":-1,"a":0}
 ],
 paths:[
  [0,0,0,6,1.3]
 ],
 finds:[
  {"id":"baron-clue-2","x":2,"z":1,"label":"Open the rusted ledger copper","text":"Inside lies a pencil scrap from the Baron’s clerk: \"Too many timber cruisers on this ridge. Carried the heavy iron box two and three-quarter miles north-northwest down to the grey ballast cairn on the south shore, just east of the piled buoys, where I stuck a pole rag in the stones.\" An iron wedge and four coins lie beneath.","give":{"gold":4,"wedge":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-ballast-cairn",
 size:"stop",
 kind:"Shoreline ballast cairn",
 on:"shore",
 name:"Paymaster’s Ballast Cairn",
 x:15940,
 z:4350,
 yaw:2.88,
 r:15,
 text:"A neat pyramid of lake-worn ballast stones piled beside two rotted cedar boat-rollers just above the lapping shingle.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"woodpile","x":-3,"z":2,"a":0.4},
  {"type":"barrels","x":3,"z":-1,"a":0.1},
  {"type":"flag","x":0,"z":-2,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.3]
 ],
 finds:[
  {"id":"baron-clue-3","x":0,"z":1,"label":"Shift the cairn capstone","text":"Under the flat capstone sits an oilcloth dispatch: \"Barge spotted my smoke! Rowed four miles north-northwest across the narrows to the low cedar shore on the west end of Goose Island, a mile west of Duncan’s wharf. Hid the payroll box under flat slabs beside a red cedar canoe.\" A flask of oil and rye remain.","give":{"oil":1,"spirit":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-goose-strongbox",
 size:"stop",
 kind:"Hidden payroll cache",
 on:"island",
 name:"Goose Island Strongbox",
 x:13860,
 z:-1900,
 yaw:0,
 r:15,
 text:"Half-buried beneath low cedar roots between two flat granite slabs rests an iron-banded paymaster’s strongbox, its brass lock rusted clean off.",
 props:[
  {"type":"crates","x":0,"z":0,"a":0.2},
  {"type":"stones","x":-2,"z":-1,"a":0.5},
  {"type":"canoe","x":3,"z":3,"a":-0.4}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"baron-payroll","x":0,"z":1,"label":"Pry open the iron strongbox","text":"Inside the Baron’s lost strongbox gleam thirty-eight silver coins, two sealed bottles of cordial, an iron bar, and a crisp receipt proving Claybank’s hay debt was paid twice over!","give":{"gold":38,"cordial":2,"bar":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-north-benchmark",
 size:"stop",
 kind:"Crown survey benchmark",
 on:"bush",
 name:"Crown North Benchmark",
 x:23664.4,
 z:-16709.26,
 yaw:3.11343,
 r:15,
 text:"A copper Crown survey bolt hammered flush into a high granite whaleback, ringed by three witness cairns and a weathered signal flag.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"flag","x":2,"z":-2,"a":0},
  {"type":"crates","x":-2,"z":2,"a":0.3}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"survey-clue-1","x":0,"z":1,"label":"Unscrew the copper message tube","text":"A damp parchment reads: \"Meridian Station 14. Left the brass transit box four and a half miles west-southwest along the north road at the tall cedar witness post, just over a mile east of Claybank, during the September squall.\" Two brass tally-pins and charcoal sit inside.","give":{"peg":2,"charcoal":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-clay-witness-post",
 size:"stop",
 kind:"Survey witness post",
 on:"road",
 name:"Clay Witness Post",
 x:25925.2,
 z:-15517.06,
 yaw:0.01818,
 r:15,
 text:"A whitewashed cedar witness post deeply carved with Roman numeral XIV beside a sunken roadside boulder cairn.",
 props:[
  {"type":"sign","x":0,"z":0,"a":-0.1},
  {"type":"stones","x":2,"z":1,"a":0.3},
  {"type":"stump","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"survey-clue-2","x":0,"z":1,"label":"Read the wired copper tag","text":"Scratched on a copper tag behind the post: \"Creek washed over the road. Stashed the transit case two and a half miles west-northwest under a mossy boulder ledge overlooking the tamarack bog north of Claybank, marked by a red survey flag and a lantern post.\" Spare tools and ink lie tucked at the base.","give":{"tools":1,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-bog-transit-case",
 size:"stop",
 kind:"Lost survey cache",
 on:"bush",
 name:"Lost Transit Case",
 x:13076.23,
 z:-16537.16,
 yaw:1.45537,
 r:15,
 text:"A leather-strapped mahogany instrument crate wedged bone-dry beneath a mossy boulder ledge overlooking the tamarack bog.",
 props:[
  {"type":"crates","x":0,"z":2,"a":0.15},
  {"type":"telescope","x":2,"z":3,"a":-0.4},
  {"type":"stones","x":-2,"z":0,"a":0.2},
  {"type":"flag","x":-2,"z":3,"a":0},
  {"type":"lantern","x":1,"z":4,"a":0}
 ],
 paths:[
  [0,-3,0,8,1.6]
 ],
 finds:[
  {"id":"survey-cache","x":0,"z":2,"label":"Unbuckle the mahogany transit case","text":"Inside the velvet-lined case rest fine steel tools, a billet of nickel-steel, two brass survey pins, and a crisp Crown bounty voucher worth twenty-eight silver coins.","give":{"gold":28,"tools":1,"nsteel":1,"peg":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"stop-jam-pole-rack",
 size:"stop",
 kind:"River-drivers’ pole rack",
 on:"road",
 name:"Red-Notch Pole Rack",
 x:29072.75,
 z:14079.3,
 yaw:0.23554,
 r:15,
 text:"A weathered cedar rack of snapped peavey handles and iron-shod jam-poles beside the river tote road, bearing a carved birch wager paddle.",
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.2},
  {"type":"sawhorse","x":3,"z":1,"a":-0.2},
  {"type":"sign","x":-2,"z":2,"a":0.1}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"wager-clue-1","x":-2,"z":2,"label":"Read the carved wager paddle","text":"Benoit’s old spring drive challenge reads: \"No man dares cache a keg where the chute boils. Follow the shore a mile northwest to Whirlpool Point, just over half a mile north of Boomhead, and haul the tarred keg chained below my red jam-flag.\" Good billets and a wedge sit below.","give":{"wood":3,"wedge":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-wager-stump",
 size:"stop",
 kind:"River-drivers’ prize cache",
 on:"bush",
 name:"The Wager Stump",
 x:15158.29,
 z:18441.73,
 yaw:-1.51655,
 r:15,
 text:"A colossal hollow white-pine stump cut with two deep vermilion axe-notches on a windy birch crest overlooking the river valley.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"barrels","x":2,"z":2,"a":0.3},
  {"type":"crates","x":-2,"z":1,"a":-0.2},
  {"type":"flag","x":0,"z":-2,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"wager-pot","x":0,"z":1,"label":"Reach inside the hollow stump","text":"Wrapped in a river-driver’s red sash lie thirty-two silver coins from the untouched old bet, two flasks of aged rye spirit, and a balanced throwing knife.","give":{"gold":32,"spirit":2,"throwknife":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-easel-rocks",
 size:"stop",
 kind:"Painter’s shore rocks",
 on:"shore",
 name:"Vermilion Sketch Rocks",
 x:18687,
 z:5931,
 yaw:2.62,
 r:15,
 text:"A painter’s oak easel stands braced on flat shore granite looking straight across the bay, its canvas still wet with cobalt water.",
 sight:[
  [0,22,14],
  [0,-18,12]
 ],
 props:[
  {"id":"easel","type":"easel","x":0,"z":0.6,"a":-0.45},
  {"id":"stones","type":"stones","x":-2.6,"z":-0.6,"a":0.4},
  {"id":"bench","type":"bench","x":2.6,"z":-0.4,"a":-0.3}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 doings:[
  {"id":"sit-sketch","do":"sit","x":2.6,"z":-0.4,"a":0.3,"y":0.48,"label":"Sit on the sketch bench and watch the bay","flag":"sat-easel-rocks","lines":["Red rock, bright water, and long spruce shadows line up cleanly across the eastern horizon.","A faint smudge of cobalt blue still clings to the corner of the cedar plank."]},
  {"id":"wave-boats","do":"wave","x":0,"z":1.2,"label":"Wave to a skiff crossing the bay","needs":"sat-easel-rocks","shut":"Sit on the painter’s bench first so you see the exact line of the islands.","lines":["Far out past the shoal, an oar lifts briefly in answer before dipping back into the glare.","Percy holds up his thumb to measure the skiff against the horizon line."]}
 ],
 finds:[
  {"id":"painter-clue-1","x":0,"z":1,"label":"Lift the weighted sketchbook page","text":"A torn page reads: \"Curse that one-eyed crow! Watched him fly seven and a half miles northeast across the open water toward the driftwood stack and red canoe on the western shore of Great Manitou Island with my silver palette knife!\" Ink and linseed oil remain.","give":{"ink":1,"oil":1}}
 ],
 people:[
  {"id":"blenkhorn","name":"Percy Blenkhorn","sex":"m","age":52,"craft":"landscape painter","looks":"smock spotted with ochre, charcoal tucked behind one ear, squinting at clouds","temper":"rambling","day":[[6,"stones","mixes pigment"],[11,"easel","sketches bay"],[16,"easel","cleans brushes"],[19,"bench","watches sunset"]],"lines":{"hello":["Hold still a second! That grey cloud above the far point has the exact violet edge I tried to mix in the royal foundry in eighty-six, except the druggist sold me Prussian blue instead of cobalt and the whole canal came out looking like boiled cabbage, which reminds me, have you seen a silver knife?","Warm granite reflects right up under the spruce boughs after two o’clock."],"again":["Oh, back on the ledges! I was just telling myself the water goes pewter right before a breeze, same as the lake when my aunt dropped her parasol off the pier at Cobourg, though hers had green fringe.","Do sit on the bench if you like; you improve the foreground."],"evening":["Ten minutes before dark the whole eastern shore turns copper, and my brushes are never clean in time."],"rain":["Rain washes the dust off the granite and brings the pink veins straight up. Best weather for watercolours if your paper stays under your hat."],"winter":["Winter shadows on snow are pure ultramarine, never grey. Took me three winters and frostbitten thumbs to learn that."],"known":["Nice wave to that boatman. Gave the bay a bit of scale."],"trouble":["Steady on! One jolt and my linseed bottle goes straight into the cracks."],"about":["Everybody paints the big cliffs, and they miss how clean a single flat red rock looks when the lake lies still."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-driftwood-frame",
 size:"stop",
 kind:"Driftwood stretcher islet",
 on:"island",
 name:"Driftwood Stretcher Frame",
 x:25690,
 z:-4080,
 yaw:1.83,
 r:15,
 text:"A bleached cedar canvas-stretcher washed high on the outer Manitou shingle beside a neat circle of bright pebbles and a chewed vermilion paint cap.",
 props:[
  {"type":"woodpile","x":0,"z":0,"a":0.4},
  {"type":"stones","x":2,"z":2,"a":0},
  {"type":"canoe","x":-3,"z":2,"a":-0.2}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"painter-clue-2","x":1,"z":1,"label":"Examine the chewed paint cap","text":"A bright trail of red vermilion smudges points off the driftwood nearly eight miles south-southwest across the water, straight back to the rocky cedar point half a mile east of Durrell Point Easel, where a lone lantern post marks a hollow stump! Clean primed canvas and a garnet pebble sit beside it.","give":{"cloth":2,"garnet":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-crows-hoard",
 size:"stop",
 kind:"Crow’s shiny hoard",
 on:"shore",
 name:"The Crow’s Hoard",
 x:20020,
 z:7095,
 yaw:0.79,
 r:15,
 text:"A storm-split hollow cedar stub glittering with brass buttons, copper bottle caps, and every shiny trifle pilfered from the eastern shore camps.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0.1},
  {"type":"stones","x":-2,"z":2,"a":0.3},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"crows-stash","x":0,"z":1,"label":"Empty the crow’s glittering hollow","text":"Tangled in cedar bark and black feathers sit twenty-six pilfered coins, two stoppered vials of pigment ink, fresh linseed oil, and an unopened tonic bottle.","give":{"gold":26,"ink":2,"oil":2,"tonic":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-steamer-boiler",
 size:"stop",
 kind:"Shoreline boiler hulk",
 on:"shore",
 name:"The Beached Copper Kettle",
 x:10595,
 z:5180,
 yaw:3.67,
 r:15,
 text:"The riveted iron drum of the old tug Nipissing Queen, dragged onto the granite shelf after blowing a flue in old and now used by passing boatmen as a windproof fire-box.",
 props:[
  {"type":"kettle","x":0,"z":0,"a":0},
  {"type":"fire","x":1,"z":2,"a":0},
  {"type":"woodpile","x":-3,"z":1,"a":0.3}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"boiler-iron","x":0,"z":1,"label":"Salvage iron flue bars","text":"Stacked inside the dry ash-box sit two straight wrought-iron grate bars and two sacks of clean charcoal left by passing boatmen.","give":{"bar":2,"charcoal":2}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stop-capstan-point",
 size:"stop",
 kind:"Timber warping capstan",
 on:"shore",
 name:"Warping Capstan Point",
 x:22620,
 z:9555,
 yaw:4.19,
 r:15,
 text:"A heavy oak capstan bolted straight into lakeshore granite where log-raft crews once walked horse teams in circles to haul stranded booms off the lee reef.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"woodpile","x":-3,"z":-1,"a":0.2},
  {"type":"barrels","x":3,"z":2,"a":-0.3}
 ],
 paths:[
  [0,0,0,6,1.1]
 ],
 finds:[
  {"id":"capstan-grease","x":2,"z":2,"label":"Check the capstan grease bucket","text":"Beside four dry seasoned oak capstan bars sits a lidded bucket of axle grease used on the iron spindle.","give":{"wood":4,"grease":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"stop-ballast-beach",
 size:"stop",
 kind:"Jettisoned limestone spit",
 on:"island",
 name:"Limestone Ballast Spit",
 x:13205,
 z:-5555,
 yaw:1.31,
 r:15,
 text:"A crescent island shingle paved bright white with squared limestone blocks jettisoned by a listing Manitou scow during the October gale of old.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0.2},
  {"type":"stones","x":3,"z":2,"a":-0.4},
  {"type":"barrels","x":-3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,6,1.1]
 ],
 finds:[
  {"id":"ballast-blocks","x":1,"z":1,"label":"Gather squared limestone blocks","text":"Four clean hand-sized quarry blocks and two iron deck-pins lie piled high above the spray line.","give":{"stone":4,"peg":2}}
 ],
 race:"dwarf",
 roadside:true
}
]
