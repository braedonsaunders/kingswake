// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"escarpment-water-trough",
 size:"stop",
 kind:"Roadside spring trough",
 on:"road",
 name:"Cold Pipe Horse Trough",
 x:42323.36,
 z:13443.02,
 yaw:1.46406,
 r:16,
 text:"A hollowed white-pine trough brims with cold escarpment spring water trickling from an iron hill-pipe. A battered copper dipper hangs on a length of trace chain for dusty teamsters.",
 props:[
  {"type":"trough","x":0,"z":0,"a":0},
  {"type":"hitch","x":-3,"z":1,"a":0.2},
  {"type":"bench","x":3,"z":-1,"a":-0.2},
  {"type":"stones","x":0,"z":-2,"a":0},
  {"type":"sign","x":-3,"z":3,"a":0.1},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [-4,0,4,0,3.2],
  [0,-3,0,12,2.6]
 ],
 finds:[
  {"id":"dipper","x":1,"z":1,"y":0.8,"label":"Look behind the spring pipe stones","text":"A teamster tucked a dry oilskin packet behind the cold stones: fresh willow bark tea, a clean bandage cloth, and two shillings left for whoever fixes the chain.","give":{"willowtea":1,"cloth":1,"gold":2}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"duchesnay-timber-skid",
 size:"stop",
 kind:"Wagon road tie skid",
 on:"road",
 name:"Hemlock Tie Skid",
 x:42360.31,
 z:13939.18,
 yaw:-1.66656,
 r:16,
 text:"Forty hand-hewn hemlock wagon road ties lie stacked neatly on cedar skids beside the Duchesnay climb. A tally chalked on the end tie counts twelve crowns apiece and curses the contractor’s scale.",
 props:[
  {"type":"woodpile","x":-2,"z":-1,"a":0.1},
  {"type":"sawhorse","x":3,"z":0,"a":-0.3},
  {"type":"sledge","x":-4,"z":2,"a":0.4}
 ],
 paths:[
  [0,0,0,14,1.3]
 ],
 finds:[
  {"id":"skid","x":3,"z":1,"y":0.6,"label":"Inspect the tie-hewer’s tool crate","text":"Under a twist of hemlock shavings sit an iron splitting wedge, two oak trunnels, and a half-eaten bannock still wrapped in wax paper.","give":{"wedge":1,"peg":2,"bannock":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"north-bay-boarding-sign",
 size:"stop",
 kind:"Hotel signboard",
 on:"road",
 name:"No-Mosquitoes Signboard",
 x:42243.28,
 z:15157.58,
 yaw:-1.66656,
 r:16,
 text:"A grand painted boarding-house signboard beside the High-Anchor road promises \"HOT BATHS, NO MOSQUITOES, FINE HARP.\" Woodpeckers have drilled straight through the word NO.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0},
  {"type":"bench","x":3,"z":-1,"a":-0.2},
  {"type":"lantern","x":-2,"z":1,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"board","x":0,"z":1,"y":0.9,"label":"Check the pamphlet box beneath the sign","text":"The rain-warped wooden box holds a stack of optimistic wagon road pamphlets, a small bottle of pine-tar salve for the nonexistent mosquitoes, and three copper coins.","give":{"salve":1,"gold":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"market-garden-stand",
 size:"stop",
 kind:"Roadside produce stand",
 on:"road",
 name:"The Honour-Jar Box",
 x:42335,
 z:12469.28,
 yaw:1.65361,
 r:16,
 text:"An unattended cedar produce table sits beside the Trout Lake road with a copper honour-jar chained to the leg and a painted board warning: \"RADISHES 2C. CROWS WILL BE PROSECUTED.\"",
 props:[
  {"type":"table","x":0,"z":0,"a":0},
  {"type":"crates","x":-2,"z":-1,"a":0.2},
  {"type":"barrels","x":3,"z":-1,"a":0},
  {"type":"scarecrow","x":4,"z":-2,"a":-0.3},
  {"type":"sign","x":2,"z":2,"a":0.1},
  {"type":"lantern","x":-2,"z":2,"a":0}
 ],
 paths:[
  [-4,0,4,0,3.2],
  [0,-3,0,13,2.6]
 ],
 finds:[
  {"id":"jar","x":0,"z":1,"y":0.8,"label":"Check the leftover basket on the table","text":"A note from Rosa Ferraro reads: \"End-of-day berries free to travellers who shoo the crows.\" Beneath the clean linen cloth sit ripe strawberries and a sprig of yarrow.","give":{"berries":3,"yarrow":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"telegraph-spool-pile",
 size:"stop",
 kind:"Signal bell reel",
 on:"road",
 name:"The Ropemaker’s Reel",
 x:40363.63,
 z:-2264.93,
 yaw:-1.85685,
 r:16,
 text:"A six-foot oak signal bell-wire spool lies flat on the verge like a giant round lunch table. Green glass pole insulators glint in the grass beside a coil of wrought tie-wire.",
 props:[
  {"type":"table","x":0,"z":0,"a":0},
  {"type":"bench","x":-3,"z":1,"a":0.3},
  {"type":"crates","x":3,"z":-1,"a":-0.2},
  {"type":"barrels","x":-2,"z":-3,"a":0}
 ],
 paths:[
  [0,-3,0,12,1.2]
 ],
 finds:[
  {"id":"spool","x":3,"z":0,"y":0.6,"label":"Search the lineman’s wire crate","text":"Tucked under spare glass insulators sit a pair of iron nippers, a roll of stout bell-wire ready for a camp tripbell, and two silver shillings.","give":{"tripbell":1,"gold":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"callander-lime-pit",
 size:"stop",
 kind:"Old lime kiln pit",
 on:"road",
 name:"The Mortar Slaking Pit",
 x:42350.16,
 z:15616.31,
 yaw:-1.49732,
 r:16,
 text:"A low stone-lined pit and three hooped cedar barrels mark where masons slaked quicklime for Crown Shore’s first brick chimneys. White lime dust still frosts the cedar grass.",
 props:[
  {"type":"stones","x":-2,"z":-1,"a":0.2},
  {"type":"barrels","x":3,"z":0,"a":0},
  {"type":"cart","x":-4,"z":3,"a":0.4},
  {"type":"woodpile","x":2,"z":-3,"a":-0.2}
 ],
 paths:[
  [0,-3,0,13,1.2]
 ],
 finds:[
  {"id":"lime","x":3,"z":1,"y":0.7,"label":"Peek inside the dry mortar barrel","text":"Dry masonry chisels, three chunks of cut limestone, and a flat bottle of spruce beer left in the shade by a thirsty bricklayer.","give":{"stone":3,"sprucebeer":1,"gold":2}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"wasi-log-chute-bend",
 size:"stop",
 kind:"Winter sleigh rollers",
 on:"road",
 name:"Sleigh-Brake Rollers",
 x:42669.61,
 z:11998.39,
 yaw:-1.73015,
 r:16,
 text:"Heavy peeled tamarack rollers lie half-buried in granite gravel beside the steep Lothalen grade where winter teamsters wrapped brake chains around their sleigh runners to keep the load off the horses’ heels.",
 props:[
  {"type":"woodpile","x":-2,"z":-1,"a":0.3},
  {"type":"sledge","x":3,"z":0,"a":-0.4},
  {"type":"stump","x":-4,"z":2,"a":0}
 ],
 paths:[
  [0,-3,0,12,1.2]
 ],
 finds:[
  {"id":"rollers","x":-3,"z":2,"y":0.6,"label":"Lift the iron chain beside the stump","text":"A forged iron sleigh-pin, a spare hardwood wedge, and a clean copper of wagon grease tucked under dry bark.","give":{"wedge":1,"grease":1,"peg":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"dairy-milk-stand",
 size:"stop",
 kind:"Creamery loading stand",
 on:"road",
 name:"Six-Farm Cream Stand",
 x:33725.61,
 z:5536.79,
 yaw:-3.01028,
 r:16,
 text:"A covered wagon-high cream platform stands along the Lothalen road, six farm brands burned into the bumper rail.",
 sight:[
  [0,20,12]
 ],
 buildings:[
  {"id":"stand","type":"leanto","x":0,"z":-2.6,"a":0,"paint":13155768,"seed":302,"open":true}
 ],
 props:[
  {"id":"cans","type":"barrels","x":3.6,"z":-0.2,"a":0},
  {"id":"hitch","type":"hitch","x":-3.8,"z":0.8,"a":0.2}
 ],
 beasts:[
  {"kind":"cow","x":-3.4,"z":1.6,"r":1.1,"n":1}
 ],
 paths:[
  [0,-1,0,12,1.4]
 ],
 doings:[
  {"id":"rap-can","do":"knock","x":3.4,"z":0.8,"y":0.9,"label":"Rap the empty copper cream can","flag":"rapped-cream-can","lines":["The scoured copper rings clean and bright. The waiting brown cow turns her broad head toward you at once.","Fresh sweet cream scent still clings to the cedar bumper planks."]},
  {"id":"chalk-farm","do":"sign-on","x":0,"z":-1.4,"y":0.9,"shared":true,"label":"Chalk a delivery mark on the cream tally","needs":"rapped-cream-can","shut":"Check the cans on the rail first so you know what is waiting for the morning wagon.","lines":["You add a neat white stroke beneath six branded farm names. Entry {all} on the board.","The cow blows softly through her nose and returns to chewing ditch clover."]}
 ],
 finds:[
  {"id":"standbox","x":0,"z":-2,"y":0.7,"label":"Check the cream-ledger cubby","text":"Inside the dry timber cubby sit a clean cloth strainer, two oatcakes wrapped in parchment, and three coins pinned to a note reading \"For the morning driver.\"","give":{"oatcakes":2,"cloth":1,"gold":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"crooked-fingerpost",
 size:"stop",
 kind:"Twisted signpost",
 on:"road",
 name:"Frost-Heaved Signpost",
 x:30069.52,
 z:9190.64,
 yaw:0.12435,
 r:16,
 text:"Spring frost has twisted a three-armed road fingerpost ninety degrees clockwise, so the arrow marked BELLSOUND now aims straight into an impassable spruce bog while PINEFAST points at the sky.",
 props:[
  {"type":"sign","x":0,"z":0,"a":0.4},
  {"type":"stones","x":-2,"z":1,"a":0},
  {"type":"stump","x":3,"z":-2,"a":0.2}
 ],
 paths:[
  [0,-2,0,13,1.2]
 ],
 finds:[
  {"id":"fingerpost","x":3,"z":-1,"y":0.6,"label":"Look in the surveyor’s chalk copper on the stump","text":"Someone left a polite correction note, a pocket compass needle, and four crowns in a tobacco copper for whichever road-boss finally sets the post straight.","give":{"gold":4,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"pinefast-sawdust-hill",
 size:"stop",
 kind:"Old sawdust mound",
 on:"road",
 name:"The Warm Sawdust Cone",
 x:29236,
 z:9991.79,
 yaw:1.739,
 r:16,
 text:"A golden cone of pine sawdust from an old portable shingle mill still smells faintly of resin and holds gentle warmth down in its core. A rusty crosscut saw leans against a cedar stump.",
 props:[
  {"type":"sawhorse","x":-2,"z":0,"a":0.3},
  {"type":"woodpile","x":3,"z":-2,"a":-0.2},
  {"type":"stump","x":1,"z":2,"a":0},
  {"type":"crates","x":-4,"z":-2,"a":0.4}
 ],
 paths:[
  [0,-3,0,13,1.2]
 ],
 finds:[
  {"id":"sawdust","x":-3,"z":-1,"y":0.6,"label":"Brush the dry sawdust off the saw-filer’s box","text":"A steel saw-set, a vial of lamp oil, and three dry seasoned pine billets ready for camp repairs.","give":{"oil":1,"wood":3,"gold":2}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"nipissing-stage-stone",
 size:"stop",
 kind:"Stagecoach mounting block",
 on:"road",
 name:"Rosseau Mounting Block",
 x:29764,
 z:13571.34,
 yaw:1.48406,
 r:16,
 text:"A flat dressed granite mounting stone from the old Rosseau stagecoach road sits worn smooth by twenty years of mud-caked boots. An iron hitching ring is leaded straight into the rock.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"hitch","x":3,"z":1,"a":-0.2},
  {"type":"bench","x":-3,"z":-1,"a":0.2}
 ],
 paths:[
  [0,-2,0,9,1.2]
 ],
 finds:[
  {"id":"stagestone","x":0,"z":1,"y":0.5,"label":"Check the crevice beneath the mounting stone","text":"A brass stagecoach baggage tag stamped \"NIPISSING VILLAGE old,\" two silver coins, and a dry twist of pemmican in an oilcloth pouch.","give":{"gold":4,"pemmican":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"turnpike-toll-stump",
 size:"stop",
 kind:"Mock toll stump",
 on:"road",
 name:"The Half-Crown Toll",
 x:29087.8,
 z:15417.38,
 yaw:-0.04121,
 r:16,
 text:"A broad white-pine stump beside the south road holds a copper box and a mocking hand-lettered tariff board: \"WAGONS 2C. COWS 1C. POLITICIANS 50C. PAY HONESTLY.\"",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"sign","x":-2,"z":-1,"a":0.2},
  {"type":"bench","x":3,"z":1,"a":-0.3}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"tollbox","x":0,"z":1,"y":0.8,"label":"Rattle the copper tariff box","text":"Inside clink five real copper and silver pieces, one brass trouser button, and a pencilled receipt reading \"One cow, paid in full.\"","give":{"gold":5}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"escarpment-hawk-ledge",
 size:"stop",
 kind:"Escarpment lookout",
 on:"bush",
 name:"Surveyor’s Hawk Tripod",
 x:31775.02,
 z:-11730.36,
 yaw:-0.00541,
 r:16,
 text:"A bare escarpment shelf holds a braced timber lookout and brass telescope where broad-winged hawks ride the updraft.",
 sight:[
  [0,26,16],
  [6,22,12],
  [-6,22,12]
 ],
 buildings:[
  {"id":"tower","type":"lookout","x":0,"z":-2,"a":0,"seed":301}
 ],
 props:[
  {"id":"glass","type":"telescope","x":3.4,"z":1.6,"a":0},
  {"id":"stones","type":"stones","x":-3.6,"z":1.4,"a":0.3},
  {"id":"bench","type":"bench","x":3.6,"z":-1.4,"a":-0.4}
 ],
 paths:[
  [0,-1,0,14,1.3]
 ],
 doings:[
  {"id":"swing-glass","do":"turn","x":3.4,"z":2.2,"y":1.3,"label":"Swing the brass telescope along the escarpment","flag":"turned-hawk-glass","lines":["Lake Nipissing opens out like hammered pewter below the pines, every island clean against the far shore.","A broad-winged hawk glides straight through the brass ring without flapping once."]},
  {"id":"call-updraft","do":"call","x":-2.5,"z":2.2,"label":"Call out into the escarpment updraft","needs":"turned-hawk-glass","shut":"Sight through the surveyor’s glass first to see the drop below the ledge.","lines":["Your shout sails off the granite shelf and returns faintly from the treetops far beneath.","The blue wind flag snaps taut above the rocks."]}
 ],
 finds:[
  {"id":"hawkbox","x":4,"z":1,"y":0.7,"label":"Open the surveyor’s brass sighting case","text":"A clean chamois lens cloth, a pocket bottle of juniper cordial for cold hill mornings, and four crowns tucked behind the bearing card.","give":{"cordial":1,"cloth":1,"gold":4}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"trout-portage-canoe-rest",
 size:"stop",
 kind:"Portage canoe rest",
 on:"bush",
 name:"Voyageur’s Canoe Rest",
 x:36546.03,
 z:-8714.83,
 yaw:1.66727,
 r:16,
 text:"Two notched cedar crotches stand set at shoulder height beside the bush trail so a lone voyageur can slide an inverted canoe onto the cross-bar and catch his breath without setting the hull in the dirt.",
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0},
  {"type":"canoe","x":3,"z":-2,"a":0.4},
  {"type":"stump","x":-3,"z":2,"a":0},
  {"type":"fire","x":-2,"z":-3,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"pitchpot","x":-2,"z":-2,"y":0.4,"label":"Check the cedar-bark pitch pot","text":"A lump of clean spruce gum for sealing birchbark seams, a hunk of pemmican, and two shillings left as portage luck.","give":{"gum":2,"pemmican":1,"gold":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"beehive-maple-hollow",
 size:"stop",
 kind:"Wild bee tree",
 on:"bush",
 name:"The Split Honey Maple",
 x:35704.91,
 z:-5190.52,
 yaw:-1.54641,
 r:16,
 text:"A lightning-split sugar maple hums lazily with wild forest bees beside an optimistic farmer’s overturned straw skep and a dropped smoker bellows.",
 props:[
  {"type":"beehives","x":0,"z":0,"a":0.2},
  {"type":"stump","x":-3,"z":-1,"a":0},
  {"type":"crates","x":3,"z":1,"a":-0.3}
 ],
 paths:[
  [0,0,0,12,1.1]
 ],
 finds:[
  {"id":"honeyjar","x":3,"z":2,"y":0.6,"label":"Lift the waxed lid on the bee-hunter’s crate","text":"Two sealed jars of dark bush maple syrup and comb honey, plus a soothing pot of calendula salve for anyone who argued with the hive.","give":{"maple":2,"salve":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"garnet-ledge-hammer",
 size:"stop",
 kind:"Mineral outcrop",
 on:"bush",
 name:"Red Crystal Gneiss",
 x:37790.4,
 z:-13188,
 yaw:-0.13399,
 r:16,
 text:"A clean band of dark wine-red garnets sparkles in the grey Shield gneiss along the high plateau. A chipped prospector’s rock hammer lies wedged in the reindeer moss.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"crates","x":3,"z":-1,"a":0.3},
  {"type":"lantern","x":-2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"garnets","x":0,"z":1,"y":0.4,"label":"Gather loose crystals from the gneiss shelf","text":"Three thumb-sized Shield garnets weathered clean out of the rock seam, beside a brass prospector’s loupe and a sample of grey nickel ore.","give":{"garnet":3,"nickel":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"abandoned-ice-saw-rig",
 size:"stop",
 kind:"Winter ice-saw rig",
 on:"bush",
 name:"March Ice-Saw Tripod",
 x:40749.16,
 z:-7141,
 yaw:-3.07502,
 r:16,
 text:"A heavy peeled-spruce tripod and a five-foot toothed pond-ice saw stand hauled high into dry timber where winter harvesters left them ahead of the April thaw.",
 props:[
  {"type":"sawhorse","x":0,"z":0,"a":0.2},
  {"type":"sledge","x":-3,"z":2,"a":0.5},
  {"type":"woodpile","x":3,"z":-2,"a":-0.2},
  {"type":"barrels","x":3,"z":2,"a":0},
  {"type":"lantern","x":-2,"z":-1,"a":0}
 ],
 paths:[
  [-3,0,3,0,2.8],
  [0,0,0,11,2]
 ],
 finds:[
  {"id":"icerig","x":3,"z":3,"y":0.7,"label":"Check the greased canvas saw-roll","text":"Inside the tarred canvas roll sit an iron ice-bar billet, a spare copper of mutton-tallow grease, and a woollen mitten holding three gold crowns.","give":{"bar":1,"grease":1,"gold":3}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"booth-timber-cruiser-tree",
 size:"stop",
 kind:"Timber cruiser tree",
 on:"bush",
 name:"Four-Blaze Cruiser Pine",
 x:40945.93,
 z:149.5,
 yaw:0,
 r:16,
 text:"A towering old-growth white pine bears four neat axe-blazes facing the cardinal points. A soldered copper tally-tube hangs wired to a shoulder-high bough out of reach of snowdrifts.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"sign","x":2,"z":1,"a":-0.2},
  {"type":"woodpile","x":-3,"z":-2,"a":0.4}
 ],
 paths:[
  [0,0,0,12,1.1]
 ],
 finds:[
  {"id":"cruiser","x":2,"z":2,"y":0.9,"label":"Unscrew the cruiser’s copper tally-tube","text":"Inside is a rolled old Booth timber estimate (\"640,000 board feet clean pine, haul downhill to the bay\"), a sharpening stone, and two broadhead arrows wrapped in oilcloth.","give":{"broadhead":2,"gold":3}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"wind-chime-spruce",
 size:"stop",
 kind:"Fog-bell sawblades",
 on:"bush",
 name:"The Fog-Bell Sawblades",
 x:39805.64,
 z:6070.57,
 yaw:-3.01876,
 r:16,
 text:"Six retired crosscut sawblades hang by baling wire from the boughs of a tall ridge spruce so they chime with a low iron clang whenever a breeze rises, guiding lost cutters back out of fog.",
 props:[
  {"type":"stump","x":0,"z":0,"a":0},
  {"type":"bench","x":3,"z":1,"a":-0.3},
  {"type":"fire","x":-2,"z":2,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"sawchime","x":0,"z":1,"y":0.6,"label":"Check the copper lunch pail hung on the lower limb","text":"A dry striker bolt, a twist of birch-bark tinder, a copper of strong juniper tonic, and two shillings left for whoever replaces a snapped wire.","give":{"tonic":1,"gold":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"root-cellar-hops",
 size:"stop",
 kind:"Abandoned root cellar",
 on:"bush",
 name:"Wild Hops Cellar",
 x:37943,
 z:8119.56,
 yaw:0.23109,
 r:16,
 text:"A stone-and-earth root cellar mound sits open in an old clearing, thick with wild hops that still scent the warm afternoon air.",
 sight:[
  [0,24,14]
 ],
 buildings:[
  {"id":"cellar","type":"cellar","x":0,"z":-2.8,"a":0.15,"paint":7893094,"seed":303,"open":false}
 ],
 props:[
  {"id":"barrels","type":"barrels","x":3.6,"z":0.6,"a":0},
  {"id":"stones","type":"stones","x":-3.6,"z":1,"a":0.3}
 ],
 paths:[
  [0,-1,0,12,1.2]
 ],
 doings:[
  {"id":"knock-cellar","do":"knock","x":0,"z":0.2,"y":1.1,"shared":true,"label":"Knock on the cedar root-cellar door","flag":"knocked-hops","lines":["A cool hollow boom answers from deep behind the earth bank; {all} passers-by have tested the latch before you.","The dry iron strap creaks and settles shut again."]},
  {"id":"listen-vent","do":"listen","x":3.6,"z":1,"label":"Stand by the stone niche and smell the cool cellar draft","needs":"knocked-hops","shut":"Try the cellar door first before listening for the draft.","lines":["Bitter green hops and damp limestone drift out past the mossy lintel, ten degrees colder than the clearing.","Nora glances toward the dark ridge of turf and raises one eyebrow."]}
 ],
 finds:[
  {"id":"hops","x":3.6,"z":1.2,"y":0.7,"label":"Search the dry stone niche beside the cellar door","text":"Two stone crocks of spruce beer kept cellar-cool since last autumn, a bundle of dried yarrow, and a handful of wild hops cones.","give":{"sprucebeer":2,"yarrow":2}}
 ],
 people:[
  {"id":"macilroy","name":"Nora MacIlroy","sex":"f","age":51,"craft":"roadside neighbour","looks":"wool shawl pinned with a brass brooch, sharp questioning gaze","temper":"inquisitive","day":[[6,"cellar","checks hinges"],[11,"stones","gathers hops"],[16,"barrels","checks crocks"],[19,"stones","sits at dusk"]],"lines":{"hello":["Did you notice how cold the stone stays even in July? Why did folks spend three seasons laying fieldstone only to leave the whole clearing to wild hops?","Have you ever brewed spruce beer with vines grown over an empty roof?"],"again":["Back at the cellar mound already? Did you knock twice to see if the latch finally gave, or are you after the hops?","Do you suppose anybody remembers which family dug this bank in eighty-two?"],"evening":["Isn’t the evening scent off those hop vines strong enough to stop a horse on the trail?"],"rain":["Do you think that turf roof leaks a single drop inside, even in a downpour like this?"],"winter":["Why do you suppose the snow always melts first right above the cellar vent in February?"],"known":["You caught the cold limestone air off the door, didn’t you? Better than an icehouse, isn’t it?"],"trouble":["What is that for? Are you planning to hold up an empty potato cellar?"],"about":["Everybody clears a stump farm and leaves a cellar behind. The walls outlast the cabins by fifty years, don’t they?"]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"porcupine-salt-lick",
 size:"stop",
 kind:"Chewed salt trough",
 on:"bush",
 name:"The Chewed Salt Box",
 x:34076.06,
 z:9762.29,
 yaw:0.21536,
 r:16,
 text:"An old homestead cattle salt-trough sits gnawed down to delicate cedar lace by ten generations of determined porcupines. White quills glint like needles in the woodchips.",
 props:[
  {"type":"trough","x":0,"z":0,"a":0.1},
  {"type":"fence","x":-4,"z":-3,"to":[4,-3]},
  {"type":"stump","x":3,"z":2,"a":0}
 ],
 paths:[
  [1,1,0,12,1.1]
 ],
 finds:[
  {"id":"saltlick","x":3,"z":3,"y":0.6,"label":"Look inside the salt-keeper’s dry copper","text":"A small pouch of coarse rock salt, a sharp throwing knife left stuck in the cedar post, and two silver shillings.","give":{"throwknife":1,"gold":2}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"sap-arch-stones",
 size:"stop",
 kind:"Sugarbush firebox",
 on:"bush",
 name:"Maple Bush Firebox",
 x:29589.71,
 z:9451.09,
 yaw:3.03486,
 r:16,
 text:"A low fieldstone evaporator arch and a blackened copper boiling pan stand ready in a clean stand of hard maples. Dry birchbark curls wait neatly weighted under a flat river rock.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"kettle","x":0,"z":1,"a":0},
  {"type":"woodpile","x":-4,"z":-1,"a":0.3},
  {"type":"barrels","x":3,"z":-2,"a":0}
 ],
 paths:[
  [-3,0,3,0,2.6],
  [0,-3,0,11,2]
 ],
 finds:[
  {"id":"saparch","x":3,"z":-1,"y":0.7,"label":"Lift the wooden cover on the syrup keg","text":"Two bottles of last April’s dark amber maple syrup and a clean wooden spile tucked into a cloth sack.","give":{"maple":2,"peg":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"trapper-deadfall-line",
 size:"stop",
 kind:"Trapper’s deadfall",
 on:"bush",
 name:"The Raccoon’s Deadfall",
 x:36096.97,
 z:13231.5,
 yaw:-3.14159,
 r:16,
 text:"A weathered log deadfall stands propped safely open with a forked stick and a birchbark note tacked to the trigger: \"SPRUNG TWICE BY THE SAME RACCOON. KEEP THE BAIT.\"",
 props:[
  {"type":"trap","x":0,"z":0,"a":0.2},
  {"type":"sign","x":-2,"z":1,"a":0.3},
  {"type":"hides","x":3,"z":-2,"a":-0.2},
  {"type":"stump","x":-3,"z":-2,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"deadfallbox","x":0,"z":1,"y":0.5,"label":"Pick up the retired trapper’s snare bundle","text":"A coiled brass wire snare, a neatly carved figure-four deadfall trigger, and a cured muskrat pelt the raccoon apparently disdained.","give":{"snare":1,"deadfall":1,"pelt":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"hematite-test-trench",
 size:"stop",
 kind:"Iron claim trench",
 on:"bush",
 name:"Rust-Red Claim Trench",
 x:29559.68,
 z:15723.25,
 yaw:3.03593,
 r:16,
 text:"A shallow prospector’s test trench cuts into rust-red iron-bearing rock near the South Bay trail. A wooden sample tray and brass hand-lens sit tucked dry beneath a cedar slab.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0.3},
  {"type":"crates","x":3,"z":-1,"a":-0.2},
  {"type":"sawhorse","x":-3,"z":1,"a":0.4}
 ],
 paths:[
  [0,-4,0,12,1.1]
 ],
 finds:[
  {"id":"hematite","x":3,"z":0,"y":0.6,"label":"Inspect the prospector’s sample tray","text":"Heavy rust-red chunks of rich iron ore, a sharp iron chisel, and four gold crowns tucked into the assay envelope.","give":{"ore":3,"gold":4}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"trout-lake-ice-crib",
 size:"stop",
 kind:"Timber capstan crib",
 on:"shore",
 name:"Sunken Capstan Crib",
 x:41960,
 z:-8580,
 yaw:-0.52,
 r:16,
 text:"A stone-filled cedar timber crib anchors the rocky Trout Lake shore where winter harvest crews bolted their horse-capstan to haul three-hundred-pound ice cakes up the bank.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"woodpile","x":-3,"z":-2,"a":0.3},
  {"type":"barrels","x":3,"z":-1,"a":-0.2},
  {"type":"lantern","x":1,"z":2,"a":0}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"icecrib","x":3,"z":0,"y":0.7,"label":"Check the tarred rope barrel by the crib","text":"Dry hemp tackle grease, two iron ice-tongs pins, and a forgotten flask of rum spirit wrapped in wool.","give":{"spirit":1,"peg":2,"gold":2}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"north-bay-bathing-steps",
 size:"stop",
 kind:"Bathing beach steps",
 on:"shore",
 name:"Four Whitewashed Steps",
 x:34700,
 z:-5925,
 yaw:-1.57,
 r:16,
 text:"Four neat whitewashed cedar steps lead down onto the warm sand of the north shore beside a painted coat-post holding a forgotten straw hood with a faded blue ribbon.",
 props:[
  {"type":"bench","x":-2,"z":0,"a":0.2},
  {"type":"sign","x":2,"z":1,"a":-0.1},
  {"type":"washing","x":-4,"z":-2,"a":0.3}
 ],
 paths:[
  [0,0,0,14,1.2]
 ],
 finds:[
  {"id":"boater","x":2,"z":2,"y":0.9,"label":"Check the ribbon pocket in the straw hood","text":"A neatly folded linen bath towel, a bottle of rosewater tonic, and three silver shillings left inside the hatband.","give":{"cloth":1,"tonic":1,"gold":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"lavase-reed-blind",
 size:"stop",
 kind:"Duck-hunter’s blind",
 on:"shore",
 name:"Cedar Decoy Blind",
 x:37900,
 z:-300,
 yaw:1.31,
 r:16,
 text:"A woven cedar-bough duck blind hugs the dry marsh rim beside the carry mouth. Three hand-carved wooden mallard decoys sit stacked neatly on a dry cedar plank inside.",
 props:[
  {"type":"fence","x":-3,"z":2,"to":[3,2]},
  {"type":"crates","x":0,"z":0,"a":0.2},
  {"type":"canoe","x":4,"z":5,"a":-0.4}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"decoys","x":0,"z":1,"y":0.5,"label":"Look inside the decoy-maker’s ammunition box","text":"A waterproof copper of ammo and a carved duck call tuned to a raspy autumn quack.","give":{"ammo":2,"gold":2}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"calder-stone-beacon",
 size:"stop",
 kind:"Island navigation cairn",
 on:"island",
 name:"Calder Shoal Daymark",
 x:26960,
 z:-3465,
 yaw:-2.88,
 r:16,
 text:"A tall whitewashed stone navigation cairn marks the rocky western point of Calder Island where tow barges swing clear of the submerged shoal. An iron lantern bracket juts from the top stone.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"crates","x":2,"z":0,"a":0.2},
  {"type":"lantern","x":0,"z":1,"a":0},
  {"type":"flag","x":-2,"z":-2,"a":0.2},
  {"type":"rowboat","x":4,"z":6,"a":-0.3}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"beacon","x":1,"z":1,"y":0.6,"label":"Open the lighthouse tender’s oil copper","text":"A full can of clean lamp oil, dry cotton wicks, and five gold crowns sealed in a copper tagged \"For keeping Calder lit in October gales.\"","give":{"oil":2,"gold":5}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"callander-volcano-rock",
 size:"stop",
 kind:"Geological landmark",
 on:"island",
 name:"Pink Carbonatite Pin",
 x:38295,
 z:1910,
 yaw:2.62,
 r:16,
 text:"Smooth pink-veined volcanic rock baked half a billion years ago by Callander Bay’s drowned crater rises cleanly above the waves, stamped with a brass Geological Survey benchmark pin.",
 props:[
  {"type":"stones","x":0,"z":0,"a":0},
  {"type":"telescope","x":3,"z":1,"a":-0.4},
  {"type":"bench","x":-3,"z":1,"a":0.3}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 finds:[
  {"id":"volcano","x":0,"z":1,"y":0.5,"label":"Read the brass benchmark & sample bag","text":"A canvas geological bag weighted under a pink boulder holds a carved block of soft soapstone, two dark garnets, and a field card reading \"ANCIENT PIPE, CALLANDER BAY: DO NOT BLAST.\"","give":{"soapstone":1,"garnet":2,"gold":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"callander-driftwood-piano",
 size:"stop",
 kind:"Shipwrecked beach harp",
 on:"shore",
 name:"The Beach Harp",
 x:38108,
 z:3808,
 yaw:1.05,
 r:16,
 text:"A salt-bleached upright parlour harp sits level on Callander sand right above the waves, its lower octave still true.",
 sight:[
  [0,22,14],
  [0,-18,12]
 ],
 props:[
  {"id":"piano","type":"harp","x":0,"z":0.2,"a":0},
  {"id":"bench","type":"bench","x":-2.4,"z":0.8,"a":0.35}
 ],
 paths:[
  [0,-4,0,6,1.2]
 ],
 doings:[
  {"id":"beach-c","do":"play","note":0,"x":0,"z":1.2,"y":0.9,"label":"Press middle C on the salt-bleached upright","flag":"played-beach-piano","lines":["Two dry spruce cones rattle down the soundboard while a warm, slightly flat C carries out over the waves.","The ivory clicks under your finger and Owen beams like he is sitting in Massey Hall."]},
  {"id":"beach-e","do":"play","note":4,"x":0.8,"z":1.2,"y":0.9,"label":"Strike the bright E above it","needs":"played-beach-piano","shut":"Try middle C first to shake the squirrels’ spruce cones loose.","lines":["A surprisingly clear open E rings across Callander Bay, answering the lap of water on shingle.","A gull lifts off the rocks ten paces east and glides right across the harmony."]}
 ],
 finds:[
  {"id":"pianobench","x":0,"z":2,"y":0.6,"label":"Lift the hinged harp bench lid","text":"Inside, miraculously dry under wax sheet music for \"The Maple Leaf Forever,\" sit six gold crowns, a brass tuning key, and a bottle of juniper cordial.","give":{"gold":6,"cordial":1}}
 ],
 people:[
  {"id":"macwhirter","name":"Owen MacWhirter","sex":"m","age":59,"craft":"harp tuner","looks":"brass tuning hammer in his vest pocket, wind-tousled hair, radiant smile","temper":"cheerful","day":[[6,"piano","tunes keys"],[11,"bench","watches bay"],[16,"piano","plays scales"],[19,"bench","sits at dusk"]],"lines":{"hello":["There’s a fine harp in a parlour on Crown Shore. The lady paid twice its weight in silver and still has to send here every spring to have the soundboard mended.","Nothing like lake air to keep a spruce soundboard lively."],"again":["Oh, wonderful to see you back on the shingle! The upper E held its pitch straight through last night’s dew.","Sit right down on the bench whenever you want to play a hymn for the water."],"evening":["I light the lantern at six and play slow Scottish airs while the water goes glassy. Best concert hall in the province."],"rain":["I throw an oiled canvas sheet over the lid in a shower and wait it out by the crates. Raindrops on the case keep lovely time."],"winter":["Snowbanks hold the legs steady as marble, and frost pulls the treble strings right up to concert pitch!"],"known":["What a lovely clean E you struck! She really wakes up when somebody plays with a firm hand."],"trouble":["Oh dear, put that away please. Felt hammers are sensitive souls."],"about":["The barge captain offered me five crowns to chop it up for firewood, and I gave him two crowns instead to leave it right where it landed."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"south-shore-skiff-ribs",
 size:"stop",
 kind:"Beached skiff ribs",
 on:"shore",
 name:"Bleached Skiff Ribcage",
 x:31200,
 z:6100,
 yaw:2.36,
 r:16,
 text:"The sun-bleached white-oak ribs of a wide-beamed Nipissing sailing skiff curve out of the dry South Shore beach grass. Fishermen have laid a cedar plank across the thwarts as a sunny lunch bench.",
 props:[
  {"type":"rowboat","x":0,"z":1,"a":0.3},
  {"type":"bench","x":-3,"z":-1,"a":0.1},
  {"type":"fishrack","x":3,"z":-2,"a":-0.3},
  {"type":"fire","x":-2,"z":3,"a":0}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"skiffbox","x":0,"z":0,"y":0.5,"label":"Check the dry bow locker in the old hull","text":"A neat coil of tarred net-cord, two copper hull nails, and a copper of smoked whitefish rations tucked out of the sun.","give":{"whitefish":1,"peg":2,"gold":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"south-bay-loon-point",
 size:"stop",
 kind:"Island camp point",
 on:"island",
 name:"Crossed-Paddle Point",
 x:27640,
 z:10040,
 yaw:2.09,
 r:16,
 text:"A warm slab of flat South Bay granite holds a neat stone fire-ring, two weathered cedar paddles crossed above a dry birchbark shelter-pile, and an unbroken view west toward the French River islands.",
 props:[
  {"type":"fire","x":0,"z":0,"a":0},
  {"type":"stones","x":-2,"z":-2,"a":0.2},
  {"type":"canoe","x":3,"z":5,"a":-0.4},
  {"type":"woodpile","x":-3,"z":2,"a":0.3}
 ],
 paths:[
  [0,-3,0,14,1.2]
 ],
 finds:[
  {"id":"loonpoint","x":-2,"z":-1,"y":0.4,"label":"Check the stone tea-cache beside the hearth","text":"A blackened billy-can stuffed with dry juniper berries, two strips of venison jerky, a healing poultice, and three silver shillings.","give":{"juniper":2,"venison":1,"poultice":1,"gold":3}}
 ],
 race:"human",
 roadside:true
},
{
 id:"eastwater",
 size:"stop",
 kind:"Highland pond",
 on:"shore",
 wild:true,
 name:"Eastwater",
 x:40600,
 z:-13100,
 yaw:1.57,
 r:22,
 text:"Two tall spruces lean above a still highland pond. There is one weathered bench on the bank, facing east.",
 sight:[
  [0,24,14]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":10.5,"a":0},
  {"id":"stones","type":"stones","x":-4.8,"z":9,"a":0.4},
  {"id":"boat","type":"canoe","x":5.2,"z":11.5,"a":-0.5}
 ],
 paths:[
  [0,-14,0,10.5,1]
 ],
 people:[],
 finds:[],
 race:"vesk",
 roadside:true
},
{
 id:"fireweed-burn",
 size:"stop",
 kind:"Highland shore",
 on:"shore",
 wild:true,
 name:"Fireweed Ridge",
 x:28765,
 z:-15515,
 yaw:3.93,
 r:24,
 text:"High granite drops cleanly to a bright highland lake. One cedar bench sits in the wildflowers, facing southwest over the water.",
 sight:[
  [0,24,14],
  [0,-66,16]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":5.5,"a":0}
 ],
 paths:[
  [0,-14,0,5.5,1]
 ],
 people:[],
 finds:[],
 race:"krell",
 roadside:true
},
{
 id:"beaver-pond",
 size:"stop",
 kind:"Woodland pond",
 on:"shore",
 wild:true,
 wildlife:{"kind":"beaver","x":0,"z":20,"lodge":[4,21],"reach":15},
 name:"Beaver Pond",
 x:1500,
 z:-15980,
 yaw:3.14,
 r:22,
 text:"A quiet woodland pond lies tucked beneath tall spruce and birch, with a low bench set on the grassy bank.",
 sight:[
  [0,24,14]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":5.5,"a":0}
 ],
 paths:[
  [0,-14,0,5.5,1]
 ],
 people:[],
 finds:[],
 race:"vesk",
 roadside:true
},
{
 id:"noon-ghost",
 household:{"size":"post","why":"a haunting is one person"},
 size:"stop",
 kind:"Roadside haunting",
 on:"road",
 wild:true,
 name:"The Noon Ghost",
 x:11481.55,
 z:-14591.19,
 yaw:1.61622,
 r:28,
 text:"A pale linen banner hangs above a whitewashed stone on the north road verge, with a brass lantern kept lit at noon and a whitewashed cottage tucked behind the washing line.",
 sight:[
  [-36,56,18],
  [0,48,16],
  [-14,22,16]
 ],
 buildings:[
  {"id":"shelter","type":"hut","x":8.5,"z":-5.2,"a":-0.45,"name":"Linen Cottage","paint":14472647,"seed":121,"open":true}
 ],
 props:[
  {"id":"cairn","type":"stones","x":-1.2,"z":2.4,"a":0},
  {"id":"banner","type":"flag","x":-2.8,"z":4.2,"a":0,"colour":15657178},
  {"id":"sign","type":"sign","x":-5.2,"z":5.8,"a":0.35,"text":"HAUNTING HOURS · NOON TO TWO"},
  {"id":"lamp","type":"lantern","x":-2.2,"z":5.2,"a":0},
  {"id":"bench","type":"bench","x":3.8,"z":3.2,"a":-0.55},
  {"id":"fire","type":"fire","x":6.8,"z":1.2,"a":0},
  {"id":"line","type":"washing","x":9.2,"z":0.5,"a":0.6}
 ],
 paths:[
  [-9,14,-2.5,6.5,1.4],
  [-2.5,6.5,0,2.2,1.4],
  [0,2.2,6.5,-2.8,1.2]
 ],
 doings:[
  {"id":"noon-meet","do":"listen","x":-1.2,"z":2.4,"hours":[11,14],"label":"Wait beside the white stone at noon","flag":"met-noon-ghost","lines":["A crisp starch rustle crosses the grass in broad daylight. Eulalie adjusts her bonnet in the sun and asks if you brought pins.","The shadow of the stone shrinks to nothing under your boots while a kettle whistles gently inside the cottage."],"rain":"Even in a noon shower, the linen on the line stays dry enough to snap in the wind.","winter":"Bright noon glare off the snow nearly hides the white shawl until she coughs politely."},
  {"id":"noon-lamp","do":"light","x":-2.2,"z":5.2,"y":1.1,"label":"Light the noon lantern","flag":"lit-noon-lamp","lines":["A pale yellow flame catches in full daylight. Nobody riding the north road can say they were not warned.","You trim the wick high. Eulalie watches from the porch and murmurs about wasted paraffin."],"night":"She blows it straight back out from the doorway. \"We do not carry on after dark here.\""},
  {"id":"hem-ribbon","do":"donate","x":-2.8,"z":4.2,"y":1.1,"label":"Pin fresh linen to the white banner","needs":"lit-noon-lamp","cost":{"cloth":1},"shut":"Light the noon lamp first so Eulalie knows you take daylight hours seriously.","short":"Bring a length of cloth if you mean to mend a proper hem.","lines":["You knot a clean strip of white cloth to the pole. It lifts immediately in the road breeze.","Eulalie inspects your stitching from two paces off and grudgingly approves the knot."],"flag":"hemmed-ghost"}
 ],
 finds:[
  {"id":"thimble","x":3.8,"z":3.2,"y":0.55,"label":"Pick up the silver thimble on the bench","text":"Wrapped in a folded card from a Crown Shore draper: \"White cambric, four yards. Best for midday wear. Night damp ruins the collar and brings on rheumatism.\" A fresh roll of cloth lies tucked beneath.","give":{"cloth":1}}
 ],
 people:[
  {"id":"eulalie","name":"Eulalie Burbidge","sex":"f","age":71,"craft":"retired seamstress","looks":"stiff white Sunday shawl, neat lace cap, spectacles perched halfway down her nose","temper":"tart","day":[[6,"shelter","presses linen"],[11,"cairn","walks the verge"],[14,"bench","sits in sun"],[18,"fire","brews tea"],[21,"home"]],"home":"shelter","lines":{"hello":["Do stop crossing yourself in the middle of the road. Have you never seen clean white cambric at twelve o’clock before? If folks expect a ghost to catch her death in the midnight dew, they can haunt the ditch themselves.","Are you riding east or west? Did the dust catch on my skirt when you came round the bend?"],"again":["Back again, and still squinting at me like a startled calf. I only come out between twelve and two because the light is good for darning.","Did you bring a bit of cloth? The south corner of the banner frayed in yesterday’s gust, which always happens when a merchant sells loose weave, same as that bolting silk Mr. McLeod stocked in eighty-nine."],"evening":["Past four already. I am going indoors before the mosquitoes start, and anyone wanting a fright can come back at lunch."],"rain":["Rain spots white linen worse than mud. Step under the eaves if you mean to talk."],"winter":["Best time for white wool, though nobody sees you until they nearly trip over the lantern post."],"known":["Thank you for that cloth on the pole. You stitch tidier than half the girls in Sturgeon’s Gate."],"trouble":["Put that away at once. Have you no manners in front of an old woman?"],"about":["Agnes Trew down the east road told a cart driver I missed my own clock. I did not miss it; I reset it to a civil hour.","Midnight is for owls and bad backs. Noon has proper sun and you can see where you put your spectacles."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"lost-milestone",
 size:"stop",
 kind:"Wayward stone",
 on:"road",
 wild:true,
 name:"The Lost Milestone",
 x:37854.77,
 z:5868.38,
 yaw:0.32175,
 r:28,
 text:"A crisp granite milestone stands at the mossy edge of the east road pointing straight into a spruce swamp: CROWN SHORE 12 MILES.",
 sight:[
  [24,62,18],
  [0,62,18],
  [10,24,16]
 ],
 buildings:[],
 props:[
  {"id":"stone","type":"stones","x":0,"z":2.5,"a":0},
  {"id":"sign","type":"sign","x":0.6,"z":4.6,"a":0.35,"text":"CROWN SHORE · 12 MILES ->"},
  {"id":"wheel","type":"grindstone","x":-5.2,"z":1.2,"a":0.3},
  {"id":"lantern","type":"lantern","x":2.8,"z":4.5,"a":0},
  {"id":"fire","type":"fire","x":-6.8,"z":-2.2,"a":0},
  {"id":"bench","type":"bench","x":-4.2,"z":-3.5,"a":0.5},
  {"id":"crates","type":"crates","x":-8.2,"z":-4.5,"a":0.2}
 ],
 paths:[
  [6.5,16,2.2,7.5,1.3],
  [2.2,7.5,0,2.5,1.3],
  [0,2.5,-5.2,1.2,1.1]
 ],
 doings:[
  {"id":"check-stone","do":"measure","x":0,"z":2.5,"label":"Check the milestone arrow with a compass","flag":"checked-milestone","lines":["The carved arrow points dead southeast into three hundred acres of wet cedar. Crown Shore lies twelve miles the other way.","The chiselled letters are deep and spotless. Not a flake of lichen sits on the twelve."]},
  {"id":"nudge-stone","do":"turn","x":0.6,"z":4.6,"y":0.8,"label":"Try to turn the milestone toward the road","needs":"checked-milestone","shut":"Check your compass first before you accuse dressed granite.","lines":["You put your shoulder against the post. It does not budge a hair; Verrall set the footing four feet deep in river gravel.","Verrall hurries out with a mallet and checks the plumb line nervously."],"flag":"nudged-milestone"}
 ],
 finds:[
  {"id":"chisel","x":-8.2,"z":-4.5,"y":0.75,"label":"Inspect the stonecutter’s leather roll","text":"Three tempered cold chisels and a faded road contract dated old, before the county moved the high road three chains west to miss a sinkhole. A spare steel wedge lies wrapped in oiled cloth.","give":{"wedge":1}}
 ],
 people:[
  {"id":"verrall","name":"Cornelius Verrall","sex":"m","age":63,"craft":"stonecutter","looks":"granite dust in his eyebrows, canvas apron, worried squint","temper":"worried","day":[[6,"wheel","sharpens chisels"],[10,"stone","brushes letters"],[15,"bench","watches road"],[19,"fire","boils tea"]],"lines":{"hello":["Do not touch the footing, please. I set that stone to first survey stakes with my own plumb line, and if the county went and moved the road four years later without telling me, that is the county’s blunder, not mine.","Twelve miles by the old chain. I checked every link twice before I cut the serif on the N."],"again":["Did another wagon turn into the spruce ditch? Oh dear, I keep meaning to write to the roads inspector, only if I admit the arrow points wrong they will make me dig out four feet of rubble.","I brushed the moss out of the twelve this morning. Good lettering ought to be kept legible."],"evening":["I keep the lantern lit so riders do not follow the arrow straight into the alders after dark."],"rain":["Wet granite shows the chisel strokes best. Look how clean the bevel holds."],"winter":["Frost never heaved it a quarter inch. That is what proper footing does."],"known":["You tried shifting it, did you not? I told you it was seated to bedrock."],"trouble":["Please keep that back from the carved face. One chip ruins an uppercase B."],"about":["The inspector rode past in ninety-three and laughed, which I did not care for. Granite outlasts gravel.","Sooner or later the sinkhole will dry up and they will bring the road back where it belongs."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"sun-shelf",
 size:"stop",
 kind:"Granite shore",
 on:"shore",
 wild:true,
 name:"Sun Shelf",
 x:27780,
 z:6780,
 yaw:0,
 r:24,
 text:"Flat shore granite warms quickly in the afternoon sun above open Lake Nipissing. One low bench sits on the rock facing south.",
 sight:[
  [0,26,16]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":5.5,"a":0},
  {"id":"rocks","type":"stones","x":-4.5,"z":4.5,"a":0.3}
 ],
 paths:[
  [0,-14,0,5.5,1]
 ],
 people:[],
 finds:[],
 race:"dwarf",
 roadside:true
},
{
 id:"spruce-mirror",
 size:"stop",
 kind:"Highland tarn",
 on:"shore",
 wild:true,
 name:"Spruce Mirror",
 x:41040,
 z:-15480,
 yaw:3.93,
 r:24,
 text:"Dark highland water lies still beneath the trees, reflecting the western clouds from bank to bank.",
 sight:[
  [0,26,16]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":5.5,"a":0}
 ],
 paths:[
  [0,-14,0,5.5,1]
 ],
 people:[],
 finds:[],
 race:"elf",
 roadside:true
},
{
 id:"birch-cathedral",
 size:"stop",
 kind:"North shore",
 on:"shore",
 wild:true,
 name:"North Point",
 x:-7440,
 z:-10720,
 yaw:0.79,
 r:24,
 text:"Shore rock and reeds overlook open Lake Nipissing from a quiet northern point, with a single bench facing the dawn.",
 sight:[
  [0,26,16]
 ],
 buildings:[],
 props:[
  {"id":"bench","type":"bench","x":0,"z":5.5,"a":0}
 ],
 paths:[
  [0,-14,0,5.5,1]
 ],
 people:[],
 finds:[],
 race:"elf",
 roadside:true
}
]
