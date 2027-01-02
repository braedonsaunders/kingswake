// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"st-charles-creamery",
 size:"village",
 kind:"Stone creamery & cheese cellar",
 on:"road",
 name:"Whitewheel Creamery",
 x:-39131.63,
 z:-19130.29,
 yaw:2.94915,
 r:52,
 text:"A two-storey rubble-stone cheese-house built into a bank beside the king’s road: dressed granite steps descend into a dark, cool stone-vaulted cellar stacked with small, fiercely ripe cheeses, while an eight-metre cedar cooling windmill and twin-screw oak curd press work the gravel yard outside.",
 sight:[
  [0,24,14],
  [22,22,12],
  [-22,22,12],
  [-4.2,16.5,10],
  [0,8.8,12],
  [0,-5.8,14],
  [11.5,10.5,10]
 ],
 buildings:[
  {"id":"creamery-house","type":"mill","custom":"creamery-stone-house","x":0,"z":-5.8,"y":-0.95,"a":0,"w":11.4,"d":8.6,"h":5.7,"ridge":2.8,"door":2,"porch":0,"name":"Whitewheel Stone Creamery & Cheese Cellar","seed":82,"open":true},
  {"id":"inn","type":"inn","x":-15.5,"z":7.5,"a":0.42,"name":"Auberge Whitewheel & Dairy Parlour","paint":15129800,"seed":81,"open":true},
  {"id":"smithy","type":"smithy","x":15,"z":4,"a":-0.68,"name":"Tinsmith & Milk-Can Cooperage","paint":6445648,"seed":83,"open":true},
  {"id":"barn","type":"barn","x":18.5,"z":-9.5,"a":-1.12,"name":"Ayrshire Cow Byre","paint":8793382,"seed":84,"open":false}
 ],
 props:[
  {"id":"creamery-yard-life","type":"sign","custom":"creamery-yard-life","x":0,"z":0,"a":0},
  {"id":"creamery-cellar-stairs","type":"sign","custom":"creamery-cellar-stairs","x":0,"z":0.7,"a":0},
  {"id":"creamery-milk-stand","type":"sign","custom":"creamery-milk-stand","x":-4.2,"z":16.5,"a":0.06,"text":"WHITEWHEEL CREAMERY · THE KING’S ROAD"},
  {"id":"creamery-cheese-press","type":"stones","custom":"creamery-cheese-press","x":0,"z":8.8,"a":0},
  {"id":"creamery-windmill","type":"sign","custom":"creamery-windmill","x":11.5,"z":10.5,"a":-0.58},
  {"id":"dairy-bench","type":"bench","x":-4.8,"z":7.2,"a":0.75},
  {"id":"windmill-bench","type":"bench","x":8.2,"z":12.6,"a":-0.55},
  {"id":"drive-lantern","type":"lantern","x":4.4,"z":16.2,"a":0},
  {"id":"cookfire","type":"fire","x":-8.4,"z":11.4,"a":0},
  {"id":"yard-table","type":"table","x":-8.2,"z":7.6,"a":0.28},
  {"id":"hitch-dairy","type":"hitch","x":8.4,"z":15.8,"a":-0.15},
  {"id":"milk-trough","type":"trough","x":11.2,"z":15.4,"a":-0.12},
  {"id":"milk-cart","type":"cart","x":7.8,"z":5.6,"a":-0.45},
  {"id":"tin-grind","type":"grindstone","x":10.6,"z":2.2,"a":0.25},
  {"id":"salt-crates","type":"crates","x":6.4,"z":-1.6,"a":0.18},
  {"id":"butter-barrels","type":"barrels","x":-6.2,"z":2.6,"a":0.25},
  {"id":"pump","type":"pump","x":4.6,"z":4.4,"a":0},
  {"id":"wood-stack","type":"woodpile","x":-10.8,"z":1.2,"a":0.12},
  {"type":"lantern","x":-9.6,"z":9.6,"a":0},
  {"type":"lantern","x":10.4,"z":6.2,"a":0}
 ],
 paths:[
  [0,21.5,0,16.5,2.8],
  [0,16.5,0,8.8,2.6],
  [0,8.8,0,2.8,2.4],
  [0,2.8,0,-1.6,2],
  [0,16.5,-4.2,15.5,1.9],
  [0,8.8,-9.5,7.8,2],
  [0,8.8,9.2,10.5,1.9],
  [0,8.8,10.8,4.6,1.9],
  [10.8,4.6,14.5,-6.5,1.8]
 ],
 beasts:[
  {"kind":"cow","x":15.5,"z":-2.5,"n":3,"a":-1.2},
  {"kind":"dog","x":-7.8,"z":9.2,"n":1,"a":0.5},
  {"kind":"hen","x":-12.4,"z":1.8,"n":4}
 ],
 doings:[
  {"id":"press-turn","do":"signal","x":0,"z":10.3,"reach":2.8,"flag":"st-charles-press-turned","label":"Turn the twin-screw curd press bar","pair":{"kind":"press","wait":10,"reach":14,"leave":14,"resident":"remi","residentName":"Rémi Charbonneau","verb":"Turn the far oak screw-bar with","solo":"Press the cellar rounds with Rémi","secs":16},"lines":["You lean into the smooth ash bar while the twin iron screws bite down in unison. Warm golden whey streams across the hammered copper trough and the cedar hoop locks tight.","The sharp smell of fresh salted curd rises across the stone yard, bound straight down the granite steps for fourteen weeks in Germaine’s dark cellar."],"rain":"Rain drums along the verdigris cupola while warm whey steams off the oak press platen.","winter":"Cold maple and greased iron turn crisp in the frost; fresh whey sends a white plume straight across the snow."},
  {"id":"cellar-racks","do":"look","x":0,"z":-7.2,"y":-0.87,"reach":3.2,"flag":"st-charles-cellar-visited","label":"Inspect & turn the ripe cellar cheeses","lines":["Cool, damp air off the Shield rock bank hits your face along with a wallop of ripe washed-rind cheese. Ninety small amber and dusty-blue rounds line the wet cedar shelves, glowing in the tallow lantern light.","You turn a sticky three-pound washed-rind wheel on its cedar slat and catch a whiff potent enough to wake every teamster on the king’s road."],"evening":"Tallow lanterns flicker across the damp fieldstone vault while small amber rounds glisten along every cedar rack.","winter":"Even with snow banked deep outside, the stone cellar holds a steady cool breath and a fierce ripe tang."},
  {"id":"cellar-verner-note","do":"read","x":2,"z":-7,"y":-0.87,"reach":3,"flag":"st-charles-verner-note","label":"Read Germaine’s cellar tally on Three Carts posting yard","lines":["Chalked in crisp white letters on the rear oak cellar pillar: \"CAVE D’AFFINAGE WHITEWHEEL · WASHED-RIND ROUNDS: 14 WEEKS · SMALL, RIPE & HONEST.\"","Underlined twice at the bottom: \"THREE CARTS POSTING YARD 3-TON CHEDDAR: AN OAK-HOOPED BARN ORNAMENT NOBODY CAN MOVE OR CHEW. FITS THROUGH NO DOOR AND TASTES OF BEESWAX, NOT MILK!\""]},
  {"id":"creamery-v1-can","do":"look","x":-3.5,"z":15.2,"reach":2.8,"flag":"st-charles-v1-can","label":"Inspect Can #4 on the roadside weigh-stand","lines":["Beneath the red-banded 8-gallon milk can sit grains of wet red creek-clay and a notched willow depth-stick shoved behind the chime ring.","When you tilt the can slightly, a hollow metallic click answers from inside the base, far too heavy for plain morning milk."],"rain":"Rain washes fresh red creek-clay out from beneath the rolled rim of Can #4.","winter":"Frost rings the red parish band around Can #4 while the notched willow stick lies tucked in the snow."},
  {"id":"creamery-v2-lactometer","do":"read","x":-2.6,"z":-7.4,"y":-0.87,"reach":3,"needs":"st-charles-v1-can","shut":"Germaine’s milk floats and butterfat ledger sit neat on the cellar turning bench. Nothing looks suspicious until you know which roadside can ran heavy with creek water.","flag":"st-charles-v2-lactometer","label":"Check Germaine’s butterfat ledger in the stone cellar","lines":["Three mornings running, Can #4 weighed eighty-four pounds on the steelyard yet floated the milk float straight into the red \"WATERED\" line.","Margin note in Germaine’s brisk ink: \"South Concession sleigh, Hagar hay-contractor. Two vats spoiled. Check solder seam with Ovide.\""],"winter":"Even in January the butterfat column drops flat beside Can #4, ringed twice in red pencil."},
  {"id":"creamery-v3-wheel","do":"signal","x":-1.4,"z":9.8,"reach":2.8,"needs":"st-charles-v2-lactometer","shut":"Three small ripe rounds rest on the cedar rack beside the press. Finish tracing the watered milk-can before calling the parish stamp.","flag":"st-charles-v3-wheel","label":"Stamp the ripe cellar round with the brass parish die","lines":["You press the warmed brass \"WHITEWHEEL old\" die dead-centre into the fresh-washed rind of the new cellar round. Clean milk, true weight, and honest butterfat!","Germaine applauds from the granite cellar steps and Rémi swings an extra jug of cold sweet cream onto the porch rail."],"winter":"Warm brass hisses cleanly into the cold rind, leaving \"WHITEWHEEL old\" crisp before the round heads down into the vault."},
  {"id":"creamery-notice","do":"read","x":-2.4,"z":17.2,"reach":2.8,"flag":"st-charles-notice-read","label":"Read the king’s road creamery & cellar board","lines":["Pinned beside the brass steelyard is a neat cedar tally board: \"FROMAGERIE WHITEWHEEL · EIGHT-GALLON CANS WEIGHED AT DAWN · RIPE STONE-CELLAR CHEESES & SALT BUTTER · ROOMS AT AUBERGE WHITEWHEEL.\"","Chalked across the bottom slat: \"WALK DOWN THE GRANITE STEPS FOR THE CELLAR ROUNDS. TWO HANDS ON THE CURD PRESS AT NOON.\""],"rain":"Rain darkens the cedar slat while the white chalk invitation still gleams under the canopy.","winter":"Icicles hang from the canopy eaves above the chalked the king’s road creamery tally."},
  {"id":"creamery-bench","do":"sit","x":-4.8,"z":7.2,"y":0.44,"a":0.75,"label":"Sit by the stone creamery yard","lines":["The eight-blade cedar windmill creaks gently against the Nipissing breeze while cool cellar air drifts up the dressed granite steps.","From the bench you smell intensely ripe cellar cheese, coal-heated solder from Ovide’s shop, and warm pea soup drifting off Céleste’s parlour stove."],"evening":"Amber lanterns light the stone cellar archway and roadside milk-stand as dusk settles across the king’s road.","winter":"Snow caps the verdigris copper cupola while woodsmoke curls steady from the tall fieldstone chimney."}
 ],
 finds:[
  {"id":"creamery-butter-crock","x":-11.8,"z":8.4,"y":0.82,"label":"Open Céleste’s porch butter crock","text":"Under a clean linen cloth on the inn porch sits a glazed stoneware crock left for road travellers: two warm bannocks, a slab of maple sugar, and three crowns.","give":{"bannock":2,"maple":1,"gold":3}},
  {"id":"tinsmith-solder-box","x":11.6,"z":3.6,"y":0.74,"label":"Check Ovide’s copper-mending chest","text":"Inside Ovide’s cedar mending box sit two oak wedges, a copper of wheel grease, and two crowns.","give":{"wedge":2,"grease":1,"gold":2}},
  {"id":"cheese-salt-keg","x":-3.2,"z":-3.6,"y":-0.15,"label":"Lift the cellar brine-crock lid","text":"Tucked on a dry cedar plank beside Germaine’s stoneware brine crocks sit two wrapped oatcakes, a bottle of spruce beer, and a pot of black ink.","give":{"oatcakes":2,"sprucebeer":1,"ink":1}}
 ],
 people:[
  {"id":"germaine","name":"Germaine Lefebvre","sex":"f","age":54,"craft":"head cheesemaker","looks":"crisp white linen dairy cap, blue wool apron dusted with coarse cheese salt, brass float case at her belt","temper":"sharp","day":[[6,"creamery-house","turns ripe cellar cheeses"],[9,"butter-barrels","salts fresh curd hoops"],[12,"inn","takes noon soup"],[15,"creamery-house","checks washed-rind cellar wheels"],[18,"dairy-bench","tallies butterfat ledger"],[21,"creamery-house"]],"home":"creamery-house","trade":{"sells":{"food":3,"oatcakes":2,"sugar":3,"maple":3,"oil":2,"cloth":3},"buys":{"berries":5,"wood":5,"maple":4,"furs":6}},"lines":{"hello":["Whitewheel Stone Creamery! Step right down the granite stairs into our bank cellar if your nose is brave enough for real cave-ripened cheese.","Down in Three Carts, Armand Pelletier built a three-ton cheddar that fits through no door and tastes of beeswax, not milk. An oak-hooped barn ornament nobody can move or chew!","We make small, honest, fiercely smelly cellar rounds that cure cool in the Shield stone. Stock up on trail provisions, butter, or clean linen cloth before you head down the king’s road."],"again":["Three Carts calls our wheels pocket-sized cellar socks you smell from the gravel, and I take that as high praise. At least ours fits through a doorway and tastes of milk!","Still sorting out who slipped creek water into Can #4 on the weigh-stand. My milk float never tells a lie."],"evening":["By evening the stone cellar holds the cool of the hillside while the tallow lanterns shine across ninety ripe rounds."],"rain":["A damp summer rain is a blessing for the washed-rind crusts downstairs. Step down under the stone arch out of the drizzle."],"winter":["Winter milk runs richer in cream than July pasture. Built into the bank like this, my stone cellar never freezes a single wheel."],"known":["Honest butterfat on every single the king’s road can again! You earned your name in the Whitewheel creamery book."],"trouble":["Somebody topped off Can #4 with creek water and tricked my roadside steelyard. Inspect Can #4 out by the king’s road stand and show Ovide what you find."],"about":["Armand Pelletier over at Three Carts thinks bigger means better, so he hooped a three-ton barn ornament in oak and beeswax. Wait until he opens a double-wrapped cloth parcel of my fourteen-week cellar cheese!","Ovide Desjardins has soldered every copper milk can between Hagar and Lantern since ninety-two.","Céleste Gagné bakes the finest cheese bannock on the king’s road, though she pretends the secret is her oven."]},"people":"human"},
  {"id":"ovide","name":"Ovide Desjardins","sex":"m","age":62,"craft":"tinsmith","looks":"leather tinsmith’s apron with brass shears tucked in the pocket, bright spectacles pushed up onto his forehead","temper":"dry","day":[[6,"smithy","heats soldering irons"],[9,"milk-cart","checks eight-gallon cans"],[12,"yard-table","eats bread and cheese"],[14,"tin-grind","trues windmill brake rods"],[18,"smithy","banks charcoal brazier"],[21,"smithy"]],"home":"smithy","trade":{"sells":{"bar":4,"wedge":3,"peg":3,"tools":6,"grease":2},"buys":{"ore":5,"wood":5,"charcoal":4}},"lines":{"hello":["Watch the hot solder-pot by the bench. Looks dull grey right up until it blisters your thumb.","Milk cans, copper curd vats, iron windmill rods: if a parish creamery holds water or turns in the wind, it passes through my shop first.","Need steel bar, oak wedges, pegs, or axle grease for the king’s road? Lay your coin on the pine board."],"again":["That northwest gale bent the iron furling rod on our cooling windmill. Bring me two steel bars if you have a mind to help mend it.","Heard Armand Pelletier over in Three Carts had to hoop his three-ton cheddar like a great copper vat. Give me Germaine’s small stone-cellar rounds any day, though you do smell them from the ditch."],"evening":["Best light for spotting a pinhole leak in a milk can is dusk, when a candle flame inside shines right through bad copper."],"rain":["Rain brings every leaky lantern and cracked bucket within six miles straight to my doorway."],"winter":["Frozen milk splits a weak chime seam overnight. Half my January work is re-hooping farmers’ cans before dawn."],"known":["A cold-hammered copper false-bottom ring inside Can #4! Clever crook, yet he forgot a tinsmith knows his own solder."],"trouble":["Bring me whatever you spot under Can #4 on the weigh-stand. Something rang hollow inside that copper when Rémi lifted it."],"about":["Germaine built that stone house straight into the granite bank so her little cellar rounds stay cool and fierce all summer.","Rémi hauls ten full milk cans before breakfast without spilling a spoonful."]},"people":"human"},
  {"id":"celeste","name":"Céleste Gagné","sex":"f","age":45,"craft":"innkeeper","looks":"warm cream wool shawl over a navy gingham dress, bunch of polished brass room keys pinned at her waist","temper":"warm","day":[[6,"inn","bakes cheese bannock"],[9,"yard-table","sets morning cream pitchers"],[12,"inn","serves noon soup"],[15,"windmill-bench","airs linen and greets drivers"],[18,"inn","lights parlour lamps"],[22,"inn"]],"home":"inn","trade":{"sells":{"peasoup":3,"bannock":2,"sprucebeer":3,"food":3,"maple":3,"oil":2},"buys":{"berries":5,"whitefish":5,"wood":5,"furs":6}},"lines":{"hello":["Welcome to Auberge Whitewheel! Hot pea soup, sharp ripe cellar cheese on warm bannock, and quiet rooms upstairs off the king’s road.","Travellers coming off the king’s road laugh about Three Carts’s vulgar three-ton cheddar, then eat two plates of Germaine’s smelly cellar rounds before their coats dry.","Take a room until morning whenever your boots need rest. There is fresh well-water in every pitcher."],"again":["Back at the stone creamery already? The hearth is warm and Germaine just brought up a fourteen-week washed-rind wheel from the cellar.","You can hear our cedar windmill turning softly right through the upstairs sashes."],"evening":["Once Rémi lights the lantern over the stone cellar arch and the milk-stand, travellers spot Whitewheel a good half-mile up the gravel."],"rain":["A wet afternoon on the king’s road calls for hot soup and thick slices of ripe cellar cheese. Come straight inside."],"winter":["In January we bank snow against the stone cellar wall and keep extra wool blankets warmed over the chimney grate."],"known":["Not a drop of creek water in the morning cans since you exposed that Hagar hay-contractor. Supper is on me anytime you pass."],"trouble":["A loud Hagar hay-contractor bragged at my Tuesday supper table about beating the creamery scales. Check with Germaine and Ovide."],"about":["Germaine built this two-storey rubble-stone house into the bank ten summers back. Three Carts calls our rounds cellar socks, yet every teamster begs for a wedge.","Ovide pretends to grumble over every dented milk can, yet he fixes widows’ buckets for nothing."]},"people":"human"},
  {"id":"remi","name":"Rémi Charbonneau","sex":"m","age":27,"craft":"milk-hauler","looks":"rolled flannel sleeves, stout canvas milking apron, wide straw hat pushed back on a leather cord","temper":"cheerful","day":[[6,"barn","milks Ayrshire cows"],[9,"drive-lantern","weighs roadside milk cans"],[12,"inn","takes noon bread"],[14,"dairy-bench","turns curd press screws"],[18,"cookfire","feeds barn stock"],[21,"inn"]],"home":"inn","lines":{"hello":["Morning milk is on the stand and the Ayrshires are sleek from clover! Ever help turn a twin-screw parish curd press?","Grab the opposite oak bar with me anytime, or bring a second traveller and turn both iron screws dead level to press fresh rounds for the dark cellar.","You can smell Germaine’s stone cheese cellar clear out by the king’s road weigh-stand on a warm afternoon. Three Carts builds cheese to stare at; Whitewheel builds cheese you actually eat!"],"again":["Windmill tank is brim-full of cold Shield well-water and the curd hoop is packed tight. Ready for a turn on the press?","Watch that fellow snooping by the stone cellar vent grating. One whiff of a fourteen-week washed-rind wheel nearly knocked his hat off."],"evening":["Nothing beats watching the cedar wind-wheel and copper cupola catch the last orange sun over the spruce line."],"rain":["Cows love a soft July rain, and it washes the gravel dust straight off the stone yard."],"winter":["In winter I hitch the milk-sled before sunrise while frost snaps off the iron can handles."],"known":["You should have seen that Hagar sharper bolt down the king’s road when his copper false-bottom clattered onto the weigh-stand!"],"trouble":["Can #4 out on the king’s road stand rattled odd when I hoisted it this morning. Take a close look under the chime ring."],"about":["Céleste always keeps an extra cheese bannock warm on the hob for whoever helps press the noon curd.","Ovide built our windmill brake lever out of an old logging-sleigh tongue and forged iron."]},"people":"human"}
 ],
 jobs:[
  {"id":"st-charles-creamery.watered-milk","giver":"germaine","title":"The Watered Milk-Can","kind":"mystery","offer":"Three mornings running, an 8-gallon can marked South Concession weighed full on our the king’s road steelyard yet tested thin as creek water on my milk float, spoiling two vats of cellar curd. Inspect Can #4 on the roadside weigh-stand, ask Ovide at the tinsmith shop to check the solder seam, then ask Céleste inside the inn who bragged at Tuesday supper.","ask":"Trace the watered milk-can","steps":[{"do":"find","at":"st-charles-creamery","x":-3.5,"z":15.2,"label":"Inspect Can #4 on the king’s road weigh-stand","text":"Stuck to the rolled base of Can #4 sit flecks of red creek-clay and a notched willow stick. Tilting the copper produces a heavy metallic clunk inside the false floor.","log":"Found red creek-clay and a hollow rattle inside Can #4 on the roadside weigh-stand."},{"do":"ask","who":"st-charles-creamery.ovide","text":"Ovide runs his spectacles down the seam and taps a brass awl inside. “Cold-hammered copper false-bottom ring! Makes six gallons of watered milk weigh like eight clean gallons on the brass steelyard. Not my solder work.”","log":"Ovide uncovered a forged copper false-bottom ring inside Can #4."},{"do":"ask","who":"st-charles-creamery.celeste","text":"Céleste taps her Tuesday supper slate. “That Hagar hay-contractor sat right by the chimney bragging he cleared an extra four crowns a week off the king’s road creamery scales. Left his whip-tag on the rail.”","log":"Céleste identified the Hagar hay-contractor from Tuesday’s inn slate."},{"do":"choose","text":"You hold the copper false-bottom ring and the contractor’s name. Turn the proof quietly over to Germaine for the parish creamery ledger, or oil the roadside steelyard and display the rigged ring in front of the morning milk-haulers?","options":[{"say":"Turn the false-bottom ring over to Germaine for the parish ledger","end":"can-logged","then":[{"do":"ask","who":"st-charles-creamery.germaine","text":"Germaine drops the copper ring into her iron cash-box and scratches a brisk black line across the ledger. “Struck from the Whitewheel creamery roll and fined for two spoiled vats. Here is your honest purse.”","log":"Logged the rigged milk-can proof with Head Cheesemaker Germaine Lefebvre."}]},{"say":"Oil the roadside steelyard and expose the rigged ring to the morning haulers","end":"can-exposed","then":[{"do":"mend","good":{"oil":1},"at":"st-charles-creamery","x":-3.5,"z":15.2,"label":"Oil the brass steelyard and hang the rigged ring on the hook","text":"You oil the brass pivot crisp and hang the copper false-bottom ring straight from the steelyard hook beneath Can #4. When the Hagar contractor rolls up the king’s road and sees six grinning dairy haulers pointing at the scale, he whips his team north without stopping.","log":"Exposed the copper false-bottom ring on the king’s road steelyard."}]}]}],"reward":{"gold":26,"bannock":2,"peasoup":2},"after":"Clean milk and honest butterfat roll onto the king’s road weigh-stand every morning again."},
  {"id":"st-charles-creamery.windmill-vane","giver":"ovide","title":"Brake-Iron for the Cooling Tower","kind":"build","offer":"Last Tuesday’s northwest squall bent the iron furling rod on our eight-metre creamery windmill so the pump cannot lock off in high wind. Bring me two steel bars at the tinsmith shop and help wedge the new brake collar at the tower base, and I will pay coin plus a set of shop tools.","ask":"Help Ovide mend the windmill brake","steps":[{"do":"bring","good":"bar","n":2,"to":"st-charles-creamery.ovide","text":"Ovide rings both steel bars against his stake anvil and nods. “Clean malleable iron. Meet me under the cooling tank.”","log":"Delivered two steel bars to Ovide Desjardins."},{"do":"mend","good":{"wood":3,"peg":2},"at":"st-charles-creamery","x":10.4,"z":11.6,"label":"Fit the forged furling rod and oak brake collar on the windmill","text":"You pin the fresh oak collar tight around the riser pipe and test the red-handled brake quadrant. The eight wooden blades feather smoothly out of the wind and lock dead still.","log":"Fitted the forged brake-iron and oak furling collar on the Whitewheel cooling windmill."}],"reward":{"gold":22,"tools":1,"oatcakes":2},"after":"That cooling tank will pump sweet cold Shield well-water through ten more northern winters."}
 ],
 race:"human",
 roadside:true
},
{
 id:"lavigne-lime-works",
 size:"cluster",
 kind:"Fieldstone lime-works & kiln",
 on:"road",
 name:"Chalk Hive Lime Works",
 x:-26129.52,
 z:-6452.87,
 yaw:-3.13091,
 r:44,
 view:420,
 text:"A domed Shield-granite beehive lime kiln beside the king’s road, trailing pale cedar woodsmoke over an orange-glowing arched draft door. A timber limestone tramway climbs its back flank, twin cedar slaking troughs steam with fresh whitewash in the yard, and stone-and-spruce cooperage sheds keep dry lime barrels sealed against summer rain.",
 sight:[
  [0,-14,16],
  [0,2,14],
  [-12,-3,10],
  [14,-4,12],
  [-15,9,10],
  [12,11,10]
 ],
 buildings:[
  {"id":"burners-shed","type":"house","custom":"lime-burners-shed","x":-15,"z":9.5,"a":2.15,"name":"Cabane du Chaufournier","paint":8288625,"seed":201,"open":true},
  {"id":"lime-cooperage","type":"store","custom":"lime-cooperage-barn","x":15.5,"z":-4.2,"a":-1.57,"name":"Tonnellerie & Magasin à Chaux","paint":7168339,"seed":202,"open":true},
  {"id":"wood-shelter","type":"cabin","x":-18.2,"z":1.2,"a":1.42,"name":"Cedar Cordwood Shed","paint":7232070,"seed":203},
  {"id":"privy","type":"privy","x":-21.5,"z":14.5,"a":0.5,"name":"Lime-Works Privy","paint":5984840,"seed":204}
 ],
 props:[
  {"id":"beehive-kiln","type":"fire","custom":"chalk-beehive-kiln","x":0,"z":1.5,"a":0,"fixed":true},
  {"id":"yard-bench","type":"bench","x":-6.8,"z":-10.2,"a":0.18},
  {"id":"kiln-woodpile","type":"woodpile","x":-7.8,"z":2.4,"a":1.45},
  {"id":"cooper-cart","type":"cart","x":9.2,"z":-9.8,"a":-0.38},
  {"id":"cistern-pump","type":"pump","x":-14.2,"z":-2.6,"a":0.3},
  {"id":"road-lantern","type":"lantern","x":-9.5,"z":-11.2,"a":0},
  {"id":"yard-lantern","type":"lantern","x":8.2,"z":-2.8,"a":0}
 ],
 paths:[
  [-2,-18,-2,-6,3.2],
  [-2,-6,-11.5,-3.2,2.2],
  [-2,-6,11,-4.2,2.4],
  [-11.5,-3.2,-13.5,6.5,2],
  [5.5,-4.2,10.5,8.5,2]
 ],
 beasts:[
  {"kind":"dog","x":-5.6,"z":-7.8,"n":1},
  {"kind":"horse","x":12.6,"z":-12.8,"n":1,"a":-1.1},
  {"kind":"hen","x":-18.4,"z":4.5,"n":3}
 ],
 doings:[
  {"id":"bank-kiln","do":"work","x":0,"z":-3.6,"reach":3.4,"sound":"clang","shared":true,"flag":"lavigne-kiln-banked","label":"Bank the kiln draft-door and feed cedar billets","lines":["You swing the heavy cast-iron draft door ajar, slide three split cedar billets onto the glowing bed, and latch the damper to a finger-wide crack.","A bright lemon-orange wash leaps across the ash yard as the stone throat overhead sends a thicker white cedar plume climbing above the king’s road. Kiln bankings {all}."],"evening":"Orange furnace light floods thirty paces across the dark cinder yard while sparks dance briefly inside the iron throat ring.","rain":"Raindrops hiss straight off the warm granite dome as the draft pulls dry cedar flame deeper into the limestone charge."},
  {"id":"slake-lime","do":"work","x":-11.5,"z":-2.8,"reach":3.4,"sound":"splash","shared":true,"flag":"lavigne-trough-slaked","label":"Slake quicklime in the cedar whitewash trough","lines":["You crack the cedar cistern peg and sweep the long oak rake through freshly drawn quicklime. The lumps hiss, crack open like snowballs, and send a thick cloud of sweet chalk steam drifting across the staging.","In half a minute the trough thickens to glossy cream whitewash ready for barn gables and lighthouse stone. Slakings {all}."],"evening":"White steam catches the amber post-lantern and hangs like warm fog over the cedar planks."},
  {"id":"take-sleigh-stone","do":"take","x":2.6,"z":-3.2,"reach":3,"keep":"lavigne-sleigh-stone","flag":"lavigne-took-stone","label":"Pocket a warm granite sleigh-stone off the hearth ledge","lines":["You lift a smooth oval granite stone from Gervais’s hearth ledge and fold it into a scrap of grey flannel. Even through cloth it holds the dry, steady warmth of a four-day cedar burn.","Gervais calls over his shoulder that every teamster on the king’s road keeps one under his boots once October frost hits the West Arm."],"again":["The remaining granite stones sit baking gently beside the ash pit, already spoken for by tonight’s mail cutter."]},
  {"id":"read-kiln-sign","do":"read","x":-10.8,"z":-11.6,"reach":3.2,"label":"Read the Chalk Hive Lime Works tariff board","lines":["Painted in crisp parish whitewash on charred cedar boards: quicklime sixty-five crowns a barrel, whitewash putty twenty crowns a pail.","Four à chaux · Chalk Hive. Warm hearth stones free to honest drivers. Keep wet tarps off open barrels!"]}
 ],
 finds:[
  {"id":"ash-tin","x":-13.2,"z":6.2,"y":0.9,"label":"Check the copper box inside the Burner’s Shed porch","text":"Three silver coins, a flint striker, and a dry grease rag for the kiln damper hinge.","give":{"gold":3,"grease":1}},
  {"id":"hoop-crate","x":11.8,"z":-7.4,"y":0.8,"label":"Look inside Nazaire’s spare cooperage crate","text":"A bundle of ash barrel-pegs and a pair of forged iron hoop rivets.","give":{"peg":3,"bar":1}},
  {"id":"quarry-pail","x":9.8,"z":9.4,"y":0.7,"label":"Lift the copper lid by the limestone screen","text":"Two oatcakes and a cool bottle of spruce beer left in the shade of the limestone pile.","give":{"oatcakes":2,"sprucebeer":1}}
 ],
 people:[
  {"id":"gervais","name":"Gervais Richer","sex":"m","age":58,"craft":"master kiln-burner","looks":"chalk-dusted grey wool vest, leather firebox gauntlets, heavy iron stoking rod, soot-smudged forehead and steady eyes","temper":"dry","day":[[6,[0,-5.4],"checks the morning draft embers"],[10,"yard-bench","trades lime tallies with high road carters"],[14,[1.4,-4.8],"banks the beehive kiln for the afternoon draw"],[19,"burners-shed","keeps the night-burn watch"]],"lines":{"hello":["Keep your coat tails clear of the draft door, friend! She is on day three of a ninety-hour cedar burn and the limestone heart is just turning cherry bright.","Every stone in that beehive came off Chalk Hive ridges and every barrel of quicklime we draw whitewashes half the barns from Three Carts down to Lantern.","If your hands are cold, take one of those oval granite stones off the hearth ledge on the right. Holds heat three hours in a cutter."],"again":["Hear that low purr inside the dome? That means the limestone is letting go of its stone-gas clean and even.","Give the draft door a bank if you want to see the cedar plume stand straight up over the ridge road."],"evening":["Night is when a lime-burner earns his salt. Only after dark can you read true lemon-white flame through the iron peep-slot."],"rain":["A little rain on the dome makes no trouble, just keep the lid tight on Nazaire’s barrels or the lime will cook itself right through the spruce staves."],"winter":["In January every teamster between Sturgeon and the West Arm pulls in just to trade a cold sleigh-stone for a hot one off my ledge."],"known":["Good eye on a damper! You listen to a fire instead of fighting it, which puts you ahead of half my apprentices."],"trouble":["Put that iron away before somebody knocks a hot cinder into the quicklime barrels!"],"about":["Célina Fortier runs the slaking troughs on the west side. Never ask her for runny whitewash unless you want a lecture on plaster chemistry.","Nazaire Nadeau hoops forty tight spruce barrels a week in that east barn and still climbs the tramway to break limestone before breakfast."]},"people":"dwarf"},
  {"id":"celina","name":"Célina Fortier","sex":"f","age":43,"craft":"whitewash & slaking hand","looks":"whitewash-flecked canvas apron, tied linen headscarf, rolled sleeves, long oak slaking rake in calloused hands","temper":"brisk","day":[[6,"cistern-pump","fills the cedar slaking cistern"],[9,[-10.4,-3.8],"stirs fresh quicklime putty"],[14,[-9.2,-6.8],"pours whitewash pails for high road wagons"],[19,"burners-shed","washes lime dust off her boots"]],"lines":{"hello":["Stand upwind of the cedar box if I am pulling the cistern peg! Fresh quicklime boils cold well-water faster than a stove kettle.","We supply the whitewash for Whitewheel’s dairy trim, the West Arm toll windows, and every milepost on the ridge road that stays visible in November fog.","Pick up the oak rake and stir a batch yourself if you want to feel stone turn into warm cream under your knuckles."],"again":["Clean snow-white putty today, not a gritty cinder in the whole trough.","Did Gervais already press a warm hearth stone into your pocket? He cannot bear to see a traveller leave with cold fingers."],"evening":["Steam rising off the slaking box in the lantern glow looks like witch-brew from the high road, so half the wagons slow down just to peek over the fence."],"rain":["Rain is my enemy when the lump-lime is still dry, and my friend once it is safely drowned in the putty trough."],"winter":["We bank the slaking troughs under cedar boughs till April and sell nothing but dry barrelled quicklime through the frost."],"known":["You stir a smooth lime putty without splashing your own boots. Come back anytime you need whitewash for a boathouse!"],"trouble":["Mind where you swing that near my slaking box! Hot lime putty bites worse than lake ice."],"about":["Gervais Richer can tell the hour of the night just by the colour of the glow through his iron damper.","If you need tight cooperage, Nazaire’s barn is across the gravel. He rejects any spruce stave with even a pinhole knot."]},"people":"dwarf"},
  {"id":"nazaire","name":"Nazaire Nadeau","sex":"m","age":51,"craft":"lime-barrel cooper & carter","looks":"striped ticking shirt, heavy leather cooper’s apron, iron hoop-driver tucked at his belt, shoulders white with lime dust","temper":"warm","day":[[6,"lime-cooperage","heats spruce barrel staves"],[10,"cooper-cart","loads whitewashed lime barrels"],[14,[11.6,7.2],"screens fresh grey limestone at the quarry pile"],[19,"lime-cooperage","tallies the day’s barrels by lantern"]],"home":"lime-cooperage","trade":{"sells":{"stone":3,"wood":3,"peg":2,"grease":2,"oil":3,"bar":4},"buys":{"wood":4,"ore":5,"charcoal":4}},"lines":{"hello":["Welcome to the Four à Chaux! Mind the white cart-tracks coming off the ridge road, they will paint your boot-heels chalk grey in ten paces.","People think any old fish barrel can hold quicklime. Try it in a July thunder-shower and your wagon bed will catch fire before Chalk Hive church!","Every barrel out of my barn gets double ash hoops, tight tongue joints, and a clean coat of Célina’s whitewash outside."],"again":["Sixteen barrels sealed before noon and a fresh ore-cart of blue-grey limestone already winched up the trestle.","Give the barrel yard a look anytime, I always have an extra stave-iron job for sturdy hands."],"evening":["I lock the dry lime store at dusk and listen to Gervais’s beehive roar under the stars. Warmest corner on the ridge road."],"rain":["All doors shut tight when clouds roll off West Bay! Not one drop of rainwater gets inside my lime cooperage."],"winter":["Winter is quarry weather. Frost opens the grey stone all the way down. Come morning I knock on the face to find out what it’s given us."],"known":["Fine cooper’s hand you have! Those barrels rode all the way to Three Carts through pouring rain without a single warm stave."],"trouble":["Easy in the barrel barn! Spill open quicklime in the rain and nobody wins."],"about":["That inclined timber trestle behind the kiln took three winters to frame out of tamarack so one man can tip limestone right into the stone throat.","Gervais built the beehive dome with no keystone mortar at all on the upper collar, just tight Shield granite wedged in iron hoops."]},"people":"dwarf"}
 ],
 jobs:[
  {"id":"lavigne-lime-works.tight-staves","giver":"nazaire","title":"Rainproof Hoops for the king’s road Whitewash Load","kind":"build","offer":"Two parishes east of Chalk Hive ordered ten barrels of dry quicklime before Friday’s rain, and my last iron hoop-strap split on the anvil. Bring me a steel bar and help drive the fresh ash pegs on the cooperage loading rack, and I will pay fair gold plus hot oatcakes and spruce beer.","ask":"Help Nazaire hoop the rainproof lime barrels","steps":[{"do":"bring","good":"bar","n":1,"to":"lavigne-lime-works.nazaire","text":"Nazaire taps the iron bar with his hoop-driver and grins through a cloud of lime dust. “Sweet soft iron. Meet me by the barrel rack outside the barn.”","log":"Brought a steel hoop bar to Nazaire Nadeau at Chalk Hive Lime Works."},{"do":"mend","good":{"wood":2,"peg":2},"at":"lavigne-lime-works","x":10.6,"z":-4.2,"label":"Drive tight hoops and ash pegs onto the quicklime barrels","text":"You seat the forged iron hoop flush over the whitewashed spruce staves and drive the ash pegs home with sharp ringing blows. Nazaire slaps the lid dry and chalks CHALK HIVE - SEC across the head.","log":"Hooped and sealed the rainproof quicklime barrels at Chalk Hive Lime Works."}],"reward":{"gold":24,"oatcakes":2,"sprucebeer":2},"after":"Dry quicklime barrels rolling out to every barn and wharf on the king’s road."}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"casimir-saw-camp",
 size:"cluster",
 kind:"White-pine saw-camp & misery-whip yard",
 on:"road",
 name:"Long Tooth Saw Camp",
 x:-40396.63,
 z:-4556.21,
 yaw:1.52735,
 r:44,
 view:420,
 text:"A roadside white-pine logging camp on the king’s road between Whitewheel and the West Arm, ankle deep in shredded pine bark, golden sawdust, and felled stumps. A six-foot misery-whip crosscut saw bites steadily through a white-pine butt-log between a low moss-chinked log cook-shanty with a firewood lean-to, a tall north-light saw-filer’s workshop, stacked white-pine skidways, and a steaming iron bean-kettle over a stone-ringed cook-fire.",
 sight:[
  [-12,0,15],
  [0,0,14],
  [11,5,11],
  [11,-8,11],
  [-6,-10,12],
  [-3,7,11]
 ],
 buildings:[
  {"id":"cook-shanty","type":"cookhouse","custom":"casimir-cook-shanty","x":11.5,"z":5.5,"a":-1.57,"w":7.6,"d":5.6,"h":2.18,"door":1.18,"porch":0,"name":"Long Tooth Cookhouse","paint":7231814,"seed":401,"open":true},
  {"id":"saw-filer-shed","type":"smithy","custom":"casimir-filer-shed","x":11.5,"z":-7.8,"a":-1.57,"name":"Atelier du Limeur","paint":6181704,"seed":402,"open":true},
  {"id":"bunkhouse","type":"cabin","x":3.4,"z":14.8,"a":3.02,"name":"Long Tooth Shanty Bunkhouse","paint":6836798,"seed":403},
  {"id":"privy","type":"privy","x":17.2,"z":13.4,"a":-1.15,"name":"Camp Privy","paint":5721153,"seed":404}
 ],
 props:[
  {"id":"misery-whip-sawbuck","type":"sawhorse","custom":"casimir-misery-whip","x":0,"z":0,"a":0,"fixed":true},
  {"id":"camp-grindstone","type":"grindstone","x":5.4,"z":-10.2,"a":0.45},
  {"id":"camp-woodpile","type":"woodpile","x":3.2,"z":9.2,"a":0.18},
  {"id":"camp-cart","type":"cart","x":-7.8,"z":2.4,"a":0.55},
  {"id":"yard-bench","type":"bench","x":5.2,"z":4.8,"a":-1.25},
  {"id":"road-lantern","type":"lantern","x":-10.2,"z":-1.6,"a":0},
  {"id":"yard-lantern","type":"lantern","x":6.8,"z":-2.2,"a":0}
 ],
 paths:[
  [-17,-1.5,-4.5,-1.5,3.2],
  [-4.5,-1.5,6.8,4.8,2.4],
  [-4.5,-1.5,6.8,-7.2,2.4],
  [-4.5,-1.5,-2.5,6.5,2.2],
  [-4.5,-1.5,-6.2,-8.8,2.2]
 ],
 beasts:[
  {"kind":"dog","x":2.6,"z":6.8,"n":1},
  {"kind":"horse","x":-10.2,"z":8.2,"n":1,"a":0.75},
  {"kind":"hen","x":14.2,"z":10.4,"n":3}
 ],
 doings:[
  {"id":"pull-whip-saw","do":"work","x":0,"z":1.2,"reach":3.6,"sound":"saw","shared":true,"flag":"casimir-sawed-pine","label":"Take the north handle of the misery-whip crosscut saw","lines":["You grip the turned maple handle opposite Hector Belanger (or a fellow traveller) and pull straight without riding the steel. Six feet of blue-tempered teeth sing back and forth through resin-sweet white pine.","A thick ribbon of golden sawdust pours across the skid poles until the three-foot butt-block breaks clean with a hollow crack. Cuts tallied {all}."],"evening":"Lantern light runs down the polished steel blade as fresh pine shavings shower into the warm orange pool around the sawbucks.","rain":"Rain wets the kerf and cools the steel; resin and wet cedar smell sharp enough to clear a winter cold."},
  {"id":"ring-dinner-triangle","do":"work","x":7.8,"z":5.5,"reach":3.4,"sound":"bell","shared":true,"flag":"casimir-rang-triangle","label":"Strike the iron dinner-triangle under the cook-shanty lean-to","lines":["You catch the suspended iron rod and rattle three brisk loops inside the forged triangle. A bright, ringing clang rolls clean down the king’s road and brings every teamster’s head up.","Odette laughs through the low shanty window that nobody in Long Tooth ever misses soupe aux pois once that iron starts singing. Calls rung {all}."],"evening":"The clear iron note carries half a mile across the dark pine barrens while sparks drift from the cook-fire kettle."},
  {"id":"hone-saw-teeth","do":"work","x":7.8,"z":-7.8,"reach":3.4,"sound":"clang","shared":true,"flag":"casimir-honed-saw","label":"Draw a flat mill-file across the clamped crosscut teeth","lines":["Wilfrid steadies the cedar clamp while you push three crisp forward strokes across the bevelled cutting teeth, lifting a bright silver glint off each point.","Run a thumb lightly beside the raker gullet and you can feel why a Long Tooth blade pulls twice as sweet as a hardware-store saw. Filings logged {all}."]},
  {"id":"take-saw-gauge","do":"take","x":8.6,"z":-6.4,"reach":3.2,"keep":"casimir-raker-gauge","flag":"casimir-took-gauge","label":"Pocket a stamped brass Long Tooth raker-tooth gauge","lines":["You lift a pocket-sized brass raker gauge stamped LONG TOOTH old off Wilfrid’s filing shelf and slip it into your coat.","Wilfrid taps his spectacle rim and says any hand who files his rakers one sixty-fourth below the cutters will never stall in green pine."],"again":["The spare gauges hang neatly on brass nails beside Wilfrid’s clamp, oiled and ready for the autumn cutting gang."]}
 ],
 finds:[
  {"id":"shanty-tin","x":9.4,"z":7.2,"y":0.9,"label":"Lift the bread-copper under the cook-shanty lean-to","text":"Two warm molasses oatcakes and a small bottle of spruce beer wrapped in brown paper.","give":{"oatcakes":2,"sprucebeer":1}},
  {"id":"filer-box","x":9.6,"z":-9.4,"y":0.9,"label":"Check the oiled cedar drawer under Wilfrid’s vise","text":"Two steel felling wedges, an ash file-handle peg, and a copper of tallow blade-grease.","give":{"wedge":2,"peg":2,"grease":1}},
  {"id":"skid-stump","x":-8.8,"z":-7.8,"y":0.7,"label":"Peek inside the hollow cedar chock by the log skidway","text":"Four silver coins and a folded linen rag left by a winter teamster.","give":{"gold":4,"cloth":1}}
 ],
 people:[
  {"id":"hector","name":"Hector Bélanger","sex":"m","age":46,"craft":"head crosscut sawyer","looks":"red-and-black checked wool mackinaw, rolled shirtsleeves, leather suspenders, sawdust caught in his dark moustache","temper":"hearty","day":[[6,[0,-1.8],"bucks white pine at the misery-whip sawbuck"],[10,[-5.4,-7.2],"rolls fresh pine sawlogs down the skidway"],[14,[1.6,-1.6],"saws three-foot pine blocks at the sawbuck"],[19,[-1.2,4.8],"chops birch splits beside the evening cook-fire"]],"lines":{"hello":["Allons-y, mon ami! Grab the far maple handle if your shoulders are warm. A six-foot misery-whip never liked working for one man alone.","Rule number one on a Long Tooth crosscut: tire droit, jamais pousser! Pull straight, never push, and let Wilfrid’s raker teeth clear the ribbon out of the cut.","All this pin blanc comes off the Long Tooth ridges north of the saw road and rolls straight down toward the West Arm booms."],"again":["Écoute ça! Hear that sweet ringing hum in the blade? Ça scie comme du beurre when you pull level instead of riding the kerf.","Ring Odette’s iron triangle under the cook-shanty lean-to if you want to see six grown bûcherons sprint faster than sled dogs."],"evening":["Best hour in a chantier is dusk, mon vieux, when the misery-whip hangs oiled on its pegs and Odette’s soupe aux pois starts steaming over the birch coals."],"rain":["A drop of rain keeps pine pitch from gumming the steel, though I still carry a rag of kerosene in my hip pocket."],"winter":["In January we skid forty-foot sticks over iced corduroy avant le jour and eat crêpes au sarrasin by lantern light."],"known":["Bravo, camarade! You pull a truer handle than half the winter gang from Sturgeon’s Gate. Anytime you want a pair of arms on a big stick, stop by Long Tooth."],"trouble":["Attention aux bottes, friend! Keep clear of the skidway chocks; a four-foot pine butt does not stop for polite company."],"about":["Odette Gagnon runs the finest cookerie between Whitewheel and Lantern. Speak while she is ladling soup and she hands you the wash-tub.","Wilfrid Leduc can hear a dull raker tooth from fifty paces off the saw road."]},"people":"orc"},
  {"id":"odette","name":"Odette Gagnon","sex":"f","age":52,"craft":"shanty camp cook","looks":"clean flour-dusted apron over a slate-blue wool dress, knotted kerchief, long iron soup ladle and quick sharp smile","temper":"warm","day":[[6,"cook-shanty","stirs pea soup in the iron kettle"],[10,[-1.4,6.4],"tends the bean-kettle over the stone cook-fire"],[14,"cook-shanty","bakes molasses bread inside the cook-shanty"],[19,[-1.8,5.8],"serves hot tea beside the evening cook-fire"]],"home":"cook-shanty","trade":{"sells":{"peasoup":3,"bannock":3,"oatcakes":4,"sprucebeer":4,"willowtea":3},"buys":{"wood":4,"grain":5,"meat":6}},"lines":{"hello":["Bonjour, mon cher! Step up to the bench and thaw your mittens. Une bonne soupe aux pois and hot molasses bannock come off the kettle every noon sharp.","My rule at Long Tooth table is plain: mange à ta faim, keep your elbows off your neighbour’s plate, and never talk politics near my stove.","Need trail bannock, galettes d’avoine, tea, or cold bière d’épinette for the road down to the West Arm? I keep fresh parcels wrapped in brown paper."],"again":["Hector swears my soupe aux pois adds two cords a week to the sawbuck tally, though mostly it just keeps him from grumbling.","Give that hanging iron triangle a good rattle under the lean-to whenever les gars forget what hour it is."],"evening":["Come to the fire, mok. Hands out. Turn them over. Good. Now you can hold a bowl. Mind the rim. I’ve just taken it off the stove."],"rain":["Wet weather is honest soup weather, mon ami. Duck under the lean-to eaves and let the cedar slabs catch the rain."],"winter":["I wake at four in the dark to fire the cast-iron range, and by five the whole chantier smells of lard salé and sirop d’érable."],"known":["Bon appétit et bonnes mains at the sawbuck! There is always a warm bowl with your name on it in Long Tooth."],"trouble":["Dehors! Out of my cookerie with muddy boots and wild talk, unless you mean to peel a bushel of navets!"],"about":["Hector Bélanger would saw firewood in his sleep if anybody left a maple handle beside his bunk.","Wilfrid Leduc drinks four cups of black tea a morning and never shakes a hair while filing sixty saw teeth."]},"people":"orc"},
  {"id":"wilfrid","name":"Wilfrid Leduc","sex":"m","age":61,"craft":"saw-filer & camp smith","looks":"steel-rimmed spectacles, scorched leather smith apron, flat mill-file tucked behind his ear, quiet steady hands","temper":"dry","day":[[6,"saw-filer-shed","files raker teeth at the saw-filer vise"],[10,"camp-grindstone","sharpens double-bit axes at the grindstone"],[14,"saw-filer-shed","hammers iron log-dogs on the anvil block"],[19,"saw-filer-shed","tallies spare crosscut blades by lantern"]],"home":"saw-filer-shed","trade":{"sells":{"wedge":3,"peg":3,"oil":4,"grease":3,"tools":6},"buys":{"bar":5,"wood":4,"charcoal":4}},"lines":{"hello":["Doucement, attention aux doigts! Mind your knuckles around that clamped blade. Sixty-eight newly filed lance teeth will shave a coat sleeve clean off before you feel it.","A chantier runs on two things: Odette’s stove and my lime plate under the north light. Let a raker sit high by half a hair and two strong men sweat all afternoon pour rien.","Take one of my spare brass raker gauges off the shelf if you carry a saw in your pack, or trade for wedges, oil, and blade grease."],"again":["Bring a splash of light oil whenever you pass through; green white-pine pitch clogs even the cleanest gullet by midi.","Step up to the cedar vise and draw three strokes across the blade yourself if you want to hear true Swedish steel sing."],"evening":["I latch the filing shed at dusk with every crosscut wiped in tallow and hung clear of damp air."],"rain":["L’humidité rusts bare saw steel overnight. Best sound on a rainy evening is an oiled blade sliding safe into its pine scabbard."],"winter":["Frost makes white-pine knots hard as flint. I keep a double rack of spare lance-tooth blades ready before décembre."],"known":["Beau travail! Clean bevels and steady oil on the teeth; Hector’s misery-whip cuts straight as a chalk line now."],"trouble":["Touche pas! Hands off my fine Swiss files if you mean to knock iron nails with them!"],"about":["Hector Bélanger is strong as a yoke of oxen and gentle as an horloger once a good saw is in his hands.","Odette Gagnon keeps the whole camp fed on half the flour of a company clerk and twice the heart."]},"people":"orc"}
 ],
 jobs:[
  {"id":"casimir-saw-camp.saw-oil","giver":"wilfrid","title":"Oil & Cedar Pegs for the Misery-Whip","kind":"build","offer":"Hector’s crew cut forty butt-logs since Monday and burned through my last jug of lamp oil and my spare handle wedges. Bring me a bottle of oil and a wooden peg for the cedar filing clamp, and I will pay fair gold plus warm pea soup and oatcakes.","ask":"Bring lamp oil and a wooden peg to Wilfrid Leduc at Long Tooth Saw-Camp","steps":[{"do":"bring","good":"oil","n":1,"to":"casimir-saw-camp.wilfrid","text":"Wilfrid tilts the bottle up to the north window light and nods. “Bon, de la bonne huile claire. Pour a drop along the gullets and drive a tight peg into the filing vise.”","log":"Brought lamp oil to Wilfrid Leduc at Long Tooth Saw-Camp."},{"do":"mend","good":{"peg":1},"at":"casimir-saw-camp","x":8.2,"z":-7.4,"label":"Tighten Wilfrid’s saw-filing clamp with a fresh peg and oil the blade","text":"You tap the turned wooden wedge snug into the cedar clamp and draw an oiled rag down six feet of shining lance-tooth steel until the whole blade rings clear.","log":"Oiled the misery-whip blade and pegged Wilfrid’s filing clamp."}],"reward":{"gold":28,"peasoup":2,"oatcakes":2},"after":"Six feet of razor-sharp white-pine crosscut humming smoothly down the king’s road."}
 ],
 race:"orc",
 roadside:true
},
{
 id:"wolseley-timber-slide",
 size:"cluster",
 kind:"Timber-slide chute & boom landing",
 on:"shore",
 name:"Thundering Slide",
 x:-34040,
 z:40,
 yaw:0,
 r:48,
 view:440,
 text:"A forty-six-metre wet timber-crib log slide plunging down a granite bluff into a chained pine boom pond on the West Arm, where Télesphore’s boiling pine-tar kettle blows its lid and flips his yellow sou’wester, a catslide shanty faces a gambrel-roofed bay-window tally house, and crossed peavey-poles mark the wharf.",
 sight:[
  [-12,12,14],
  [-6,0,14],
  [6,0,14],
  [0,-12,10],
  [1,12,10],
  [24,-4,14],
  [32,0,15]
 ],
 buildings:[
  {"id":"slide-shanty","type":"house","custom":"wolseley-slide-shanty","x":0,"z":-11.5,"a":-1.35,"name":"Cabane du Glisseur","paint":7166534,"seed":211,"open":true},
  {"id":"tally-shed","type":"store","custom":"wolseley-tally-shed","x":0.5,"z":12,"a":-1.72,"name":"Bureau du Mesureur","paint":8156264,"seed":212,"open":true},
  {"id":"rollway-cabin","type":"cabin","x":27.5,"z":-11.5,"a":0.25,"name":"Upper Rollway Watch-Cabin","paint":6837571,"seed":213},
  {"id":"privy","type":"privy","x":11,"z":18,"a":2.8,"name":"Slide-Camp Privy","paint":5853511,"seed":214}
 ],
 props:[
  {"id":"timber-slide","type":"raft","custom":"wolseley-timber-slide","x":0,"z":0,"a":0,"fixed":true},
  {"id":"wharf-bench","type":"bench","x":-6.8,"z":9.2,"a":1.57},
  {"id":"yard-woodpile","type":"woodpile","x":6.6,"z":-7.4,"a":0.2},
  {"id":"repair-sawhorse","type":"sawhorse","x":-6.2,"z":-8.4,"a":0.45},
  {"id":"shore-canoe","type":"canoe","x":-9.2,"z":-11.8,"a":1.25},
  {"id":"wharf-lantern","type":"lantern","x":-9.6,"z":10.6,"a":0},
  {"id":"shanty-lantern","type":"lantern","x":-4.6,"z":-7.6,"a":0}
 ],
 paths:[
  [-9.5,11.5,-2.5,6.5,2.4],
  [-2.5,6.5,-2,-8.5,2.2],
  [-2.5,6.5,1,10,2.2],
  [2.5,-8.5,21.5,-8.5,2]
 ],
 beasts:[
  {"kind":"dog","x":-4.8,"z":-6.2,"n":1},
  {"kind":"hen","x":5.2,"z":-14.5,"n":3}
 ],
 doings:[
  {"id":"trip-sluice","do":"wolseley-sluice","x":-5.8,"z":-4.2,"reach":3.8,"sound":"splash","shared":true,"flag":"wolseley-sluice-tripped","label":"Pull Onésime’s red sluice wire-lever and see what shoots down the chute","lines":["CLAC! The upper headgate flies wide and pine sticks thunder down forty-six metres of wet tamarack into the boom pond!"],"evening":"Wet pine sticks flash amber past the lower lantern and throw silver-gold spray across the dark bay."},
  {"id":"stoke-tar-kettle","do":"wolseley-gag","x":-5.2,"z":5.4,"reach":3.6,"sound":"fire","shared":true,"flag":"wolseley-sabotaged-kettle","label":"Jam fat pine-knots under Télesphore’s boiling tar kettle to make it blow","lines":["POUF! The cedar lid rockets skyward, the tar-bucket tips, and Télesphore’s yellow sou’wester takes flight!"]},
  {"id":"warm-pine-tar","do":"wolseley-tar","x":-4.4,"z":4.6,"reach":3.4,"sound":"clang","shared":true,"flag":"wolseley-tar-warmed","label":"Stir Télesphore’s bubbling pine-tar cauldron with the long iron ladle","lines":["Rich black pine-tar bubbles up with sweet cedar steam curling toward the wharf."],"evening":"Amber embers under the cauldron light the rising resin steam across the West Arm."},
  {"id":"take-scaling-stamp","do":"take","x":0.8,"z":9.6,"reach":3.2,"keep":"wolseley-scaling-stamp","flag":"wolseley-took-stamp","label":"Pocket a spare iron Thunder ridge timber-scaling hammer-stamp off the tally bench","lines":["You lift a heavy iron W-crown hammer-stamp off Delphine’s bench. She grins: “Frappe franc dans le bois mouillé!”"],"again":["Only Delphine’s working brass caliper and chalk ledger remain on the tally bench."]}
 ],
 finds:[
  {"id":"shanty-tin","x":-2.2,"z":-7.8,"y":0.9,"label":"Check the brass tobacco copper by the red Dutch door","text":"A bottle of pine-lamp oil, two oak boom-pegs, and a copper of spruce gum.","give":{"oil":1,"peg":2,"gum":1}},
  {"id":"tally-chest","x":3.4,"z":10.4,"y":0.8,"label":"Open the oiled cedar box beside the bay-window tally house","text":"A steel boom-bar, a jar of thick winch grease, and a splitting wedge.","give":{"bar":1,"grease":1,"wedge":1}},
  {"id":"wharf-coil","x":-14.5,"z":12.4,"y":0.7,"label":"Inspect the waxed canvas gear-bag by the wharf bollard","text":"Waterproof tally ink, oiled harness leather, and a brass wharf alarm-bell.","give":{"ink":1,"leather":1,"tripbell":1}}
 ],
 people:[
  {"id":"onesime","name":"Onésime Lafond","sex":"m","age":56,"craft":"master slide-keeper","looks":"red-checked flannel shirt, caulked leather river-boots, knit wool tuque, dry grin","temper":"dry","day":[[6,[-5.2,-4.6],"hammers the morning headgate wedges"],[10,[-2.6,-6.8],"hammers wet chute timber wedges"],[14,[-4.8,-3.2],"tallies white-pine runs into the boom pond"],[19,"slide-shanty","reads the evening sluice ledger"]],"lines":{"hello":["Garde ta chaloupe au sud de l’estacade, mon ami! Un pin de seize pieds, ça arrête pas vite.","Tire le levier rouge à côté du pilier si t’as le goût de voir ce qui descend à matin!","Reste loin du chaudron à Télesphore quand le couvercle se met à danser."],"again":["Entends-tu ça siffler dans les planches mouillées? Doux comme du beurre, astheure!","Une fois c’est des pins, l’autre fois c’est un castor ou la botte à Ti-Jean!"],"evening":["À la brunante je baisse la vanne à moitié pis j’allume les fanaux du quai."],"rain":["Sous la pluie la glissoire se graisse toute seule. Pas mêlant!"],"winter":["En janvier on glace le dalot au seau d’eau. Les billots partent comme des boulets!"],"known":["Bon coup de main sur l’estacade! La chaîne va tenir tout l’automne, astheure."],"trouble":["Heille, touche pas au fil de la vanne avec ça! Quarante cordes de pin vont nous tomber dessus!"],"about":["Delphine voit un billot creux à travers sa fenêtre en baie avant même qu’y arrête de flotter!","Télesphore bourre trop son feu. Son couvercle va finir par percer le toit!"]},"people":"orc"},
  {"id":"delphine","name":"Delphine Chouinard","sex":"f","age":44,"craft":"Crown timber scaler","looks":"dark slate wool skirt, brass scaling rule under her arm, chalk-dusted apron, neat braid","temper":"brisk","day":[[6,"tally-shed","squares the morning Crown log-book"],[10,[-1.4,9.2],"tallies white-pine board-feet off the wharf"],[14,[-6.2,10.4],"checks raft-tow bills with steam-tug skippers"],[19,"tally-shed","inks the evening scale totals by lamp"]],"home":"tally-shed","trade":{"sells":{"ink":3,"oil":3,"wood":3,"peg":2,"grease":2,"cloth":3},"buys":{"wood":5,"furs":6,"fish":4}},"lines":{"hello":["Bienvenue au quai! Prends une vieille étampe en fer sur mon banc si tu veux un souvenir.","Accoste au quai sud, y a six pieds d’eau claire jusqu’aux poteaux.","Garde l’œil sur le chaudron à Télesphore: quand ça saute, ça revole partout!"],"again":["Quarante mille pieds mesurés avant midi, pis juste une vague d’Onésime sur mes papiers!","As-tu tiré le levier de la glissoire? Des fois y descend ben autre chose que du pin blanc."],"evening":["Je garde ma fenêtre en baie allumée jusqu’à neuf heures pour les remorqueurs en retard."],"rain":["La craie tient mal sous la pluie, faque je frappe fort au marteau d’étampe!"],"winter":["En hiver je mesure en haut du cap avant que le printemps ouvre la glissoire."],"known":["Belle job sur la chaîne du quai! Arrête prendre un abri quand le vent monte."],"trouble":["Tasse-toi de mon grand livre! Un pot d’encre renversé pis je recommence toute la semaine."],"about":["Onésime reconnaît chaque planche qui craque dans la glissoire juste à l’oreille.","Télesphore fait bouillir son goudron si fort que même les mouettes se tiennent loin!"]},"people":"orc"},
  {"id":"telesphore","name":"Télesphore Giroux","sex":"m","age":49,"craft":"boom-man & tar-kettle caulker","looks":"tar-smudged canvas trousers, rolled flannel sleeves, iron caulking mallet, pine-resin scent","temper":"warm","day":[[6,[-4.8,5.6],"splits cedar firewood under the pine-tar kettle"],[10,[-11.8,11.6],"hammers the chained cedar boom rings off the wharf"],[14,[-4.2,3.6],"stirs the bubbling pine-tar kettle"],[19,[-4.8,5.8],"stirs the glowing tar kettle at dusk"]],"lines":{"hello":["Touche pas à mon feu avec tes nœuds de pin gras! Mon couvercle a déjà sauté deux fois à matin!","Donne un coup de louche dans le goudron si tu veux, mais garde tes manches loin du bord!","Si t’as une barre d’acier, ma cheville d’estacade a lâché hier soir au bout du quai."],"again":["Oupelaye! Encore le couvercle qui revole! Un jour mon suroît va tomber dans la baie.","Rien ne bat l’odeur du goudron chaud pis des braises de cèdre à la brunante."],"evening":["Je laisse un lit de braises douces sous le chaudron jusqu’à la nuit pour éclairer le quai."],"rain":["Le goudron chaud crache sous la pluie! Recule d’un pas quand ça pétille."],"winter":["L’hiver on répare les chaînes au marteau pis à la graisse avant le dégel."],"known":["Solide en titi ta cheville! Même un gros coup de vent d’ouest va pas la bouger."],"trouble":["Recule du chaudron, toi! Du goudron bouillant sur tes bottes, ça part pas au savon!"],"about":["Onésime jure que sa glissoire est droite, mais ses billots arrosent toujours le quai!","Delphine a la plus belle fenêtre sur toute la baie, tant que mon goudron saute pas dessus."]},"people":"orc"}
 ],
 jobs:[
  {"id":"wolseley-timber-slide.boom-chain","giver":"telesphore","title":"Forged Pin for the West Boom-Chain","kind":"build","offer":"Le gros clapot d’hier a coupé la cheville de l’estacade sud. Apporte-moi une barre d’acier pis aide-moi à graisser une cheville neuve sur le quai. Je te paie en bons outils, acier neuf, crampons pis gomme d’épinette.","ask":"Help Télesphore re-pin the Thunder ridge log-boom chain","steps":[{"do":"bring","good":"bar","n":1,"to":"wolseley-timber-slide.telesphore","text":"Télesphore fait sonner la barre sur son chaudron: “Bon acier! Rejoins-moi au bout du quai avec la graisse.”","log":"Brought a steel bar to Télesphore Giroux at Thunder ridge Timber-Slide."},{"do":"mend","good":{"grease":1},"at":"wolseley-timber-slide","x":-14.8,"z":11.6,"label":"Drive the greased iron shackle-pin into the south boom-chain ring","text":"Tu chasses la cheville graissée dans le gros anneau de fer. L’estacade se tend sec et net sur le bassin.","log":"Re-pinned the south cedar log-boom chain at Thunder ridge Timber-Slide."}],"reward":{"tools":1,"nsteel":1,"spikes":2,"gum":2},"after":"Une chaîne raide comme une corde de violon. Pas un billot va filer!"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"scollard-toll-smithy",
 size:"cluster",
 kind:"Corduroy toll-gate & Royal Mail smithy",
 on:"road",
 name:"Red Nail Toll Smithy",
 x:-31848.1,
 z:9666.97,
 yaw:-3.13682,
 r:44,
 view:420,
 text:"A runaway counterweight toll-bar bouncing over the king’s road corduroy logs, an open-fronted brick smithy with a soot-black chimney and hanging iron horseshoe, a shuttered bay-window toll-house with a split Dutch door, and a mud-caked boot stuck upright in the north bypass ditch.",
 sight:[
  [-2,-15,16],
  [-7,1,13],
  [7,-1,12],
  [10,12,12],
  [-4,-7,12],
  [0,4,13]
 ],
 buildings:[
  {"id":"mail-smithy","type":"smithy","custom":"scollard-mail-smithy","x":-7.5,"z":1.5,"a":3.141592653589793,"w":9.2,"d":6.6,"h":3.35,"door":5.6,"porch":1.85,"name":"Forge de la Malle","paint":5782580,"seed":461,"open":true},
  {"id":"toll-house","type":"house","custom":"scollard-toll-house","x":7.5,"z":-0.5,"a":-0.22,"name":"Barrière de Red nail","paint":7223858,"seed":462,"open":true},
  {"id":"cutter-shed","type":"barn","custom":"scollard-cutter-shed","x":10.5,"z":12.5,"a":-1.38,"name":"Remise des Traîneaux","paint":6642252,"seed":463},
  {"id":"privy","type":"privy","x":-17.5,"z":13,"a":1.57,"name":"Toll-Gate Privy","paint":5393476,"seed":464}
 ],
 props:[
  {"id":"corduroy-toll-gate","type":"sawhorse","custom":"scollard-toll-gate","x":0,"z":0,"a":0,"fixed":true},
  {"id":"yard-cart","type":"cart","x":-14.5,"z":-4.8,"a":0.38},
  {"id":"yard-woodpile","type":"woodpile","x":-15.2,"z":5.4,"a":1.42},
  {"id":"yard-grindstone","type":"grindstone","x":-1.6,"z":1.2,"a":-0.45},
  {"id":"toll-bench","type":"bench","x":5.2,"z":-5.2,"a":-0.22},
  {"id":"gate-lantern","type":"lantern","x":1.4,"z":-11.4,"a":0},
  {"id":"smithy-lantern","type":"lantern","x":-2.4,"z":-4.6,"a":0}
 ],
 paths:[
  [-2,-14.8,-2,-6.2,3.4],
  [-2,-6.2,-7.5,-2.5,3],
  [-2,-6.2,6.8,-4.2,2.6],
  [-2,-6.2,7.2,10.2,2.6],
  [9.2,-14.8,7.2,-4.2,2.4]
 ],
 beasts:[
  {"kind":"horse","x":1.8,"z":10.4,"n":1,"a":-0.65},
  {"kind":"dog","x":4.4,"z":-3.6,"n":1},
  {"kind":"hen","x":15.2,"z":5.2,"n":3}
 ],
 doings:[
  {"id":"raise-toll-bar","do":"toll","mode":"pay","x":-2,"z":-12.4,"reach":6,"sound":"bell","shared":true,"flag":"scollard-raised-toll-bar","label":"Settle the king’s road toll and raise the striped bar","lines":["Célina pulls the hemp rope. The rock box drops with a thump and the striped bar climbs clear of the king’s road. Gate lifts {all}."],"evening":"The brass signal lantern swings up in a bright amber arc over the evening road.","rain":"Rain splatters off the painted tamarack pole onto the wet corduroy logs."},
  {"id":"sabotage-counterweight","do":"scollard-gag","x":-2,"z":-10.3,"reach":4,"sound":"wood","shared":true,"flag":"scollard-sabotaged-gate","label":"Heave an extra granite rock onto Armel’s counterweight box","lines":["BANG! Your rock hits the ballast box, the toll-bar catapults skyward, and Armel’s red copper pail goes flying! Armel yells: “Heille! Touche pas à ma boîte!”"]},
  {"id":"bluff-toll-gate","do":"toll","mode":"bluff","x":4.4,"z":-5.8,"reach":5,"sound":"bell","shared":true,"flag":"scollard-bluff-caught","label":"Bluff past without paying as Parish Doctor or Royal Mail","lines":["Célina drops the latch-pin and rings her brass bell: “Docteur de la paroisse? Ben voyons donc! Paye ou souffle chez Gaston!”"]},
  {"id":"duck-around-gate","do":"toll","mode":"walk-around","x":-2,"z":-20.6,"reach":4.2,"sound":"bell","shared":true,"flag":"scollard-ditch-caught","label":"Sneak around the north end through Armel’s muddy ditch","lines":["SPLORCH! Ankle-deep in clay while Armel’s hidden cowbell clangs and Célina laughs: “Attrapé, le fin renard!”"]},
  {"id":"pump-mail-forge","do":"scollard-forge","x":-7.5,"z":1.2,"reach":3.6,"sound":"clang","shared":true,"flag":"scollard-pumped-forge","label":"Pump Gaston’s great leather bellows and see what the forge does","lines":["The coal bed roars bright orange and Gaston rings three fast blows on the anvil: “Ça sonne juste, tabarouette!”"],"evening":"A copper blast shoots out the open smithy mouth, lighting every puddle in the yard."},
  {"id":"take-mail-shoe","do":"take","x":-10.2,"z":-3.2,"reach":3.4,"keep":"scollard-mail-horseshoe","flag":"scollard-took-shoe","label":"Pocket a stamped Royal Mail horseshoe off Gaston’s rack","lines":["You lift a frost-calked iron shoe stamped RED NAIL R.M. Gaston winks: “Montre ça à Célina, pis tu passes gratis!”"],"again":["Only plain freight-shoes hang left on Gaston’s rack."]}
 ],
 finds:[
  {"id":"smithy-oil-can","x":-5.4,"z":-2.2,"y":0.9,"label":"Check the brass oiler on Gaston’s bench","text":"A bottle of tempering oil, a garnet wheelstone, and forged frost caltrops.","give":{"oil":1,"wheelstone":1,"spikes":1}},
  {"id":"toll-satchel","x":6.2,"z":-2.8,"y":0.8,"label":"Inspect the waxed pouch by the Dutch door","text":"A bottle of ledger ink, tanned leather, and one of Armel’s spare alarm-lines.","give":{"ink":1,"leather":1,"tripbell":1}},
  {"id":"cutter-toolbox","x":7.8,"z":11.6,"y":0.8,"label":"Open the iron-bound tool chest in the shed","text":"A steel billet, two seasoned oak pins, and a jar of hub grease.","give":{"bar":1,"peg":2,"grease":1}}
 ],
 people:[
  {"id":"gaston","name":"Gaston Deschamps","sex":"m","age":54,"craft":"Royal Mail blacksmith","looks":"scorched leather forge apron, rolled wool sleeves, iron tongs at his hip, soot-rimmed grin","temper":"hearty","day":[[6,"mail-smithy","hammers hot iron sleigh-runners at the smithy anvil"],[10,[-4.6,-5.8],"hammers loose wagon-tire bolts in the cinder yard"],[14,[-7.8,1.8],"hammers glowing frost calks beside the coal forge"],[19,"mail-smithy","banks the glowing mail-smithy coals for dusk"]],"home":"mail-smithy","trade":{"sells":{"bar":4,"wedge":3,"peg":2,"tools":6,"grease":2},"buys":{"ore":5,"wood":4,"charcoal":4}},"lines":{"hello":["Oupelaye, tasse-toi un peu! Le patin sort du feu, pis y chante encore.","Envoie une volée au soufflet, astheure! Mais pas trop fort, tu vas brûler mes sourcils.","Prends un fer estampillé sur le rack dehors. Montre ça à Célina pis regarde-la virer."],"again":["T’as-tu entendu la barrière claquer? Le contrepoids à Armel vient encore de rater sa coche!","Du fer chaud, du cèdre mouillé, pis Célina qui crie après le monde. Belle journée!"],"evening":["Je garde le feu haut jusqu’à neuf heures. Ça chauffe les bottes pis ça éclaire la route."],"rain":["La pluie remplit mon bac gratis. Recule juste quand je trempe, sinon tu prends un bain!"],"winter":["L’hiver, tout le monde veut ses patins avant midi. Lâche pas le soufflet!"],"known":["T’as le coup de marteau dans le bras, toi! Bon fer, c’est pas mêlant."],"trouble":["Heille, lâche mes pinces! Les têtes chaudes dans une forge, ça finit mal."],"about":["Célina entend une roue qui grince à un demi-mille. Essaie même pas de la crosser.","Armel jure que son contrepoids est droit. Faque pourquoi le seau vole dans les airs?"]},"people":"dwarf"},
  {"id":"celina","name":"Célina Robillard","sex":"f","age":48,"craft":"corduroy toll-keeper & postmistress","looks":"navy serge coat, brass gate-whistle on a cord, waxed toll-satchel, ink-stained fingers","temper":"brisk","day":[[6,"toll-house","squares the morning the king’s road toll ledger"],[10,[-0.4,-11.2],"tallies the king’s road corduroy toll chits"],[14,[6.2,-4.6],"tallies Royal Mail pouch seals beside the bay window"],[19,"toll-house","inks the evening toll receipts by lamp"]],"lines":{"hello":["Halte-là! À pied gratis, cheval un sou, moteur trois couronnes. Pas de klaxon devant mes poules!","T’as-tu envie de contourner par le fossé nord? Vas-y donc, Armel a caché une surprise dedans.","Si la barrière te claque presque sur le nez, c’est pas moi, c’est la maudite boîte à Armel!"],"again":["Un moteur qui tousse pis deux bogheis avant midi. Mes poules pondent déjà tout croche.","Ton cheval cliquette du pied gauche, mon ami. Passe voir Gaston avant de perdre un fer."],"evening":["Le fanal est allumé au bout de la perche. Rentre pas dedans comme le facteur mardi!"],"rain":["C’est glissant sur le cèdre mouillé, astheure. Roule au pas, pas en fou!"],"winter":["En hiver je laisse la perche en l’air. Viens donc te chauffer les mains au poêle!"],"known":["Passe franc, mon ami! Quiconque aide Gaston a son droit de passage ici."],"trouble":["Bas les pattes devant ma caisse, toi! Touche aux sacs du Roi pis t’es faite!"],"about":["Gaston forge ben, mais quand son bac déborde, ma vitre est pleine de boucane!","Armel dort quasiment collé sur ses billes de cèdre. Touche pas à son fil de fer."]},"people":"dwarf"},
  {"id":"armel","name":"Armel Savard","sex":"m","age":39,"craft":"corduroy road-mender & wheelwright","looks":"mud-spattered logger boots, grey wool vest, broadaxe in hand, cedar shavings on his cap","temper":"dry","day":[[6,[4.2,-11.4],"chops fresh split-cedar corduroy poles beside the road"],[10,[-8.6,-10.8],"hammers oak spikes into loose corduroy road planks"],[14,[6.6,9.2],"checks the iron-shod mail-cutter runners in the shed"],[19,[2.4,-7.2],"checks the roadside culvert lanterns at dusk"]],"lines":{"hello":["Touche pas à ma boîte à roches! Une pierre de plus pis la perche décolle comme un canon.","Attention sur le bois rond mouillé, hein. J’viens juste de renfoncer les chevilles.","Va pas traîner dans le fossé nord si tu tiens à tes deux bottes. C’est tout ce que je dis."],"again":["La perche a encore rebondi? Maudit cèdre mouillé, la coche glisse tout le temps astheure!","Cendre de forge entre les billes, c’est ça le secret. Y’a rien qui tient mieux."],"evening":["Je vérifie les chevilles au fanal avant la noirceur. Pas question qu’un fer lève."],"rain":["La pluie serre mes billes ben comme faut. Mais le fossé nord, lui, y avale des bottes!"],"winter":["Mon cèdre est empilé au sec sous la remise. Paré pour la fonte d’avril!"],"known":["Solide, ce patin-là! Le traîneau va filer droit sur la glace."],"trouble":["Heille, recule de mes piles de cèdre! J’ai pas dressé ça pour rien."],"about":["Gaston m’a encore échappé une étincelle sur ma cloche à vache. Célina a sauté de sa chaise!","Célina rate rien derrière sa baie vitrée. Même les corneilles paient quasiment un sou."]},"people":"dwarf"}
 ],
 jobs:[
  {"id":"scollard-toll-smithy.runner-shoe","giver":"gaston","title":"Steel Runner for the Royal Mail Cutter","kind":"build","offer":"Le patin de tribord du traîneau a fendu sur une bille gelée. Apporte-moi une barre d’acier pis aide-moi à le tremper à l’huile dehors. Je te paie en acier au nickel, une pierre à aiguiser, des crampons pis deux fils d’alarme à Armel.","ask":"Help Gaston re-shoe the Royal Mail winter cutter runner","steps":[{"do":"bring","good":"bar","n":1,"to":"scollard-toll-smithy.gaston","text":"Gaston fait sonner la barre sur l’enclume: “Bon fer! Rejoins-moi au chevalet avec l’huile à trempe.”","log":"Brought a steel billet to Gaston Deschamps at Red nail."},{"do":"mend","good":{"oil":1},"at":"scollard-toll-smithy","x":-4.2,"z":-6.6,"label":"Temper and rivet the steel runner on Gaston’s trestle","text":"L’huile grésille sur l’acier rouge cerise pendant que Gaston rive quatre clous à ras. Un nuage blanc file sur la cour.","log":"Tempered and riveted the starboard steel runner at Red nail."}],"reward":{"nsteel":1,"wheelstone":1,"spikes":2,"tripbell":2},"after":"Un patin tranchant paré pour l’hiver. Pis touche pas aux fils d’alarme dans ta poche!"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"veuve-gander-creamery",
 size:"cluster",
 kind:"Pedal-churn creamery & dry-corner hearth",
 on:"road",
 name:"Gander Spring Creamery",
 x:-16171.45,
 z:-15142.41,
 yaw:-1.53691,
 r:44,
 view:420,
 text:"A stone-and-board creamery beside the king’s road where two travellers can pedal a geared oak butter-churn together, a bossy Toulouse gander ambushes the milk-can stand, and a recessed stone hearth alcove offers a warm, dry corner out of the rain.",
 sight:[
  [12,-4,15],
  [2,-1,13],
  [-9,-2,12],
  [-6,11,12],
  [7,-2,11],
  [1,8,11]
 ],
 buildings:[
  {"id":"dry-corner-house","type":"store","custom":"veuve-dry-corner-house","x":-10.2,"z":-2.4,"a":1.57,"name":"La Beurrerie & Le Coin Sec","paint":14472644,"seed":611,"open":true},
  {"id":"spring-house","type":"cabin","custom":"veuve-spring-house","x":-6.2,"z":10.6,"a":1.4,"name":"La Laiterie de Source","paint":13617594,"seed":612,"open":false},
  {"id":"privy","type":"privy","x":-15.8,"z":12.8,"a":1.57,"name":"Creamery Privy","paint":5991268,"seed":613}
 ],
 props:[
  {"id":"veuve-pedal-churn-yard","type":"sawhorse","custom":"veuve-pedal-churn-yard","x":0,"z":0,"a":0,"fixed":true},
  {"id":"milk-cart","type":"cart","x":6.8,"z":8.2,"a":-0.48},
  {"id":"birch-woodpile","type":"woodpile","x":-13.2,"z":4.8,"a":0.15},
  {"id":"yard-bench","type":"bench","x":-4.6,"z":3.6,"a":1.35},
  {"id":"road-lantern","type":"lantern","x":10.4,"z":-4.8,"a":0},
  {"id":"hearth-lantern","type":"lantern","x":-5.6,"z":-4.8,"a":0}
 ],
 paths:[
  [14.8,-2.6,7.8,-2.6,3.2],
  [7.8,-2.6,1.4,-1.8,2.6],
  [1.4,-1.8,-6.6,-2.2,2.4],
  [1.4,-1.8,-3.6,9.2,2.2],
  [14.8,-6.6,10.6,-5.8,2.2]
 ],
 beasts:[
  {"id":"patate","kind":"gander","name":"Général Patate","coat":"toulouse","size":1.18,"shy":0,"x":5.2,"z":-1.4,"r":0,"routine":"veuve-gander"},
  {"kind":"horse","x":7.8,"z":11.6,"n":1,"a":-0.95},
  {"kind":"cat","x":-6.4,"z":-3.6,"n":1},
  {"kind":"hen","x":-12.4,"z":7.6,"n":3}
 ],
 doings:[
  {"id":"pedal-butter-churn","do":"churn","x":1.4,"z":-1.8,"reach":3.8,"sound":"creak","flag":"veuve-churned-butter","label":"Climb onto the tandem pedal butter-churn","pair":{"kind":"churn","wait":10,"reach":11,"leave":8,"resident":"alderic","residentName":"Aldéric Beauchamp","verb":"Pedal the butter-churn with","solo":"Pedal with Aldéric Beauchamp","secs":45,"sound":"creak"}},
  {"id":"rile-gander","do":"veuve-gander-gag","x":7,"z":-2.6,"reach":3.8,"sound":"goose","shared":true,"flag":"veuve-riled-gander","label":"Clang the brass milk-can lid to rile Général Patate","lines":["KLANG! Général Patate drops his neck like a bayonet and charges straight at the milk-can stand!"]},
  {"id":"warm-dry-corner","do":"sit","x":-7.8,"z":-1.92,"y":0.78,"a":1.57,"reach":3.4,"sound":"fire","flag":"veuve-warmed-corner","label":"Sit in the warm, dry corner beside the parlor woodstove","lines":["Dry cedar warmth rolls off the glowing cast-iron stove while the copper kettle hums softly."],"rain":"Rain hammers on the standing-seam copper roof while your wet boots steam beside the stone hearth.","evening":"Orange embers flicker through the stove grate and warm the catalogne bench.","winter":"Dry birchwood crackles in the parlor stove while frost rims the oculus glass."}
 ],
 finds:[
  {"id":"hearth-linen-basket","x":-8.6,"z":-2.9,"y":0.75,"label":"Check the wicker linen basket by the dry-corner stove","text":"Folded waxed dairy linen and clean bandage cloth aired warm beside the stone chimney.","give":{"cloth":2,"dressing":1}},
  {"id":"churn-tool-tote","x":2.6,"z":-4,"y":0.75,"label":"Open Aldéric’s copper sprocket box beside the pedal churn","text":"A wrench set, a jar of thick sprocket grease, and a brass oiler.","give":{"tools":1,"grease":1,"oil":1}},
  {"id":"spring-house-crate","x":-3.2,"z":8.8,"y":0.8,"label":"Check the cool cedar crate outside the spring-house door","text":"Seasoned ash churn-pegs, oiled harness leather, and spruce gum.","give":{"peg":2,"leather":1,"gum":1}}
 ],
 people:[
  {"id":"noella","name":"Noëlla Lavoie","sex":"f","age":52,"craft":"dairy-mistress & dry-corner keeper","looks":"blue-checked apron, braided bun pinned with a birch skewer, dry smile","temper":"warm","day":[[6,"dry-corner-house","stokes the dry-corner woodstove and hangs wool socks"],[10,[-5.2,-1.6],"shakes her broom at Général Patate by the milk cans"],[14,[-5.8,-3.2],"sets fresh linen out in the dry-corner alcove"],[19,"dry-corner-house","keeps the evening kettle humming for wet the king’s road travellers"]],"home":"dry-corner-house","trade":{"sells":{"food":3,"bannock":2,"oatcakes":2,"maple":3,"cloth":3},"buys":{"berries":5,"maple":5,"wood":4}},"lines":{"hello":["Entre te sécher dans le Coin Sec, mon ami! Le poêle ronfle pis les bas sèchent vite.","Fais attention à Général Patate près des bidons. Y se prend pour le maire du canton!","Embarque sur la baratte à deux pédales avec Aldéric, ou amène un ami pour voir ça virer!"],"again":["T’as-tu vu mon chapeau de paille revoler encore? Maudit jars, pas moyen de laisser un bidon tranquille!","Le Coin Sec est toujours ouvert quand ça mouille sur la 64. Assieds-toi près du poêle."],"evening":["Je laisse la bouilloire pis la lampe allumées tard. Les voyageurs trempés trouvent toujours leur place."],"rain":["Viens vite sous l’arche! C’est sec en titi à côté du poêle pis ça sent le bouleau chaud."],"winter":["En janvier le Coin Sec sauve ben des orteils gelés. Prends une pierre chaude avant de repartir!"],"known":["Merci pour la chaîne neuve! Aldéric pédale comme un jeune homme astheure."],"trouble":["Hé là, range ça tout de suite! Général Patate mord plus fort que ton jouet."],"about":["Aldéric a pris deux vieux vélos pour bâtir sa baratte. Ça marche en fou quand deux paires de jambes s’accordent!","Pauvre Côme: y livre le lait depuis trois ans pis y court encore devant un jars de vingt livres!"]},"people":"dwarf"},
  {"id":"alderic","name":"Aldéric Beauchamp","sex":"m","age":47,"craft":"tandem pedal-churn builder & mechanic","looks":"grease-smudged bicycle cap, rolled flannel sleeves, brass oiler in belt","temper":"proud","day":[[6,[0.2,-3.4],"oils the tandem butter-churn sprocket chain"],[10,[2.9,-3.2],"tests the iron flywheel balance on the pedal churn"],[14,[-1.4,1.2],"carves birchwood maple-leaf butter stamps"],[19,[0.6,-3.2],"wipes down the brass churn hoops by lantern light"]],"lines":{"hello":["Embarque sur une selle, mon gars! Si t’es deux, pédalez en mesure pis la baratte chante!","Pas d’ami dans la cour? Pas de trouble, je saute sur l’autre selle pis je te donne la réplique!","Si t’as une barre de fer pis de la graisse, mon pignon échappe une dent depuis mardi."],"again":["Oupelaye, la bonde a-tu encore sauté? Faut garder le rythme égal sur les pédales!","Général Patate aime ben sonner ma cloche à vache. Au moins ça attire le monde de la 64!"],"evening":["Le soir je graisse les roulements tranquille. Rien de plus beau qu’un volant de fonte qui tourne droit."],"rain":["Sous la pluie la courroie glisse un peu, faque va te sécher au Coin Sec chez Noëlla avant!"],"winter":["L’hiver on rentre la crème dans la laiterie de source, sinon le beurre gèle en pierre."],"known":["Solide la cheville neuve! La chaîne mord sec pis le baril vire comme une horloge."],"trouble":["Touche pas à mes rayons de roue! J’ai pris trois hivers à centrer ce volant-là."],"about":["Noëlla dit que ma baratte fait trop de bruit, mais c’est elle qui vend tout le beurre au marché!","Côme jure que Patate l’attend caché derrière les bidons. Franchement, y a peut-être raison."]},"people":"dwarf"},
  {"id":"come","name":"Côme Gagné","sex":"m","age":34,"craft":"The king’s road milk-can carter","looks":"wrought milk-can lid used like a buckler, dusty boots, nervous grin","temper":"jumpy","day":[[6,[8.2,-1.4],"unloads morning cream cans off the king’s road cart"],[10,[8.4,-3.8],"watches Général Patate warily from beside the milk-can stand"],[14,[5.6,6.4],"checks the harness buckles on his milk cart"],[19,[8.2,-4.4],"counts empty cream cans under the roadside lantern"]],"lines":{"hello":["Psst! Regarde si le jars est derrière les bidons avant d’avancer. Y m’a déjà pincé le mollet!","Cogne surtout pas le couvercle en cuivre, sinon Général Patate vire fou raide!","Si t’es trempé de la 64, va t’asseoir au Coin Sec chez Noëlla. Le jars ose pas rentrer là."],"again":["Encore mon seau par terre! Tabarouette, un jour je livre le lait par-dessus la clôture!","T’as-tu essayé la baratte à deux selles? Moi j’ose pas monter dessus tant que Patate rôde."],"evening":["À la brunante le jars rentre enfin dans son enclos. C’est ma seule heure de paix sur la 64!"],"rain":["La pluie me dérange pas, c’est le jars mouillé qui court deux fois plus vite!"],"winter":["En janvier Patate glisse sur la glace devant les bidons. C’est ma petite revanche."],"known":["Bon travail sur la chaîne à Aldéric! Au moins mes bidons se vident plus vite astheure."],"trouble":["Hé, pointe pas ça icitte! Un coup de bruit pis le jars me saute dans le dos!"],"about":["Noëlla garde le meilleur coin chaud entre Three Carts pis Chalk Hive. Ses pierres de poêle valent de l’or.","Aldéric est ben fin, mais y rit trop fort chaque fois que Patate fait revoler mon chapeau."]},"people":"dwarf"}
 ],
 jobs:[
  {"id":"veuve-gander-creamery.churn-chain","giver":"alderic","title":"Forged Sprocket Pin for the Tandem Churn","kind":"build","offer":"Ma chaîne de pédalier échappe une dent quand deux voyageurs poussent fort. Apporte-moi une barre de fer pis de la graisse pour refaire le maillon. Je te paie en outils, deux linges de laiterie, deux pots de graisse pis deux chevilles.","ask":"Help Aldéric re-pin the tandem butter-churn sprocket chain","steps":[{"do":"bring","good":"bar","n":1,"to":"veuve-gander-creamery.alderic","text":"Aldéric fait tinter la barre sur le volant de fonte: “Bon acier! Rejoins-moi à la baratte avec la graisse.”","log":"Brought a steel billet to Aldéric Beauchamp at Gander."},{"do":"mend","good":{"grease":1},"at":"veuve-gander-creamery","x":1.4,"z":-1.8,"label":"Pin and grease the tandem churn sprocket chain","text":"Tu chasses la cheville neuve dans le maillon pis tu graisses les dents. Les deux pédaliers tournent sans un seul jeu.","log":"Re-pinned and greased Aldéric’s tandem pedal butter-churn at Gander."}],"reward":{"tools":1,"cloth":2,"grease":2,"peg":2},"after":"Une chaîne qui mord droit! Deux voyageurs peuvent pédaler à fond sans sauter une dent."}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"wolseley-bush-lookout",
 size:"cluster",
 kind:"Forest fire-lookout tower & bush-cruiser shelter",
 on:"bush",
 name:"Brass Eye Lookout",
 x:-42828.98,
 z:16121.69,
 yaw:0.02137,
 r:42,
 view:480,
 text:"A climbable thirteen-metre braced-tamarack fire lookout tower rising above the French River pines, crowned by a walkaround catwalk, glass cupola, and a brass heliograph mirror that flashes back and forth with an irritable rival ranger seven kilometres east. Below the tower stand a low mossy saddle-notched log shelter, an elevated copper-collared bear cache, a canvas surveyor’s tent, upturned cedar-and-canvas portage canoes, and a stone-ringed birch campfire.",
 sight:[
  [0,0,16],
  [-10,6,12],
  [12,-9,12],
  [-9,-6,12],
  [4,-6,12],
  [10,2,11]
 ],
 buildings:[
  {"id":"cruiser-shelter","type":"cabin","custom":"wolseley-cruiser-shelter","x":-10.5,"z":6.2,"a":1.25,"name":"Abri des Forestiers","paint":6708820,"seed":541,"open":true},
  {"id":"provision-cache","type":"store","custom":"wolseley-cache-shed","x":11.8,"z":-8.8,"a":-1.85,"name":"Dépôt de Ravitaillement","paint":4940626,"seed":542},
  {"id":"privy","type":"privy","x":-16.5,"z":-14.5,"a":0.85,"name":"Lookout Ridge Privy","paint":5525062,"seed":543}
 ],
 props:[
  {"id":"forestry-lookout-tower","type":"sawhorse","custom":"wolseley-lookout-tower","x":0,"z":0,"a":0,"fixed":true},
  {"id":"camp-woodpile","type":"woodpile","x":-7.6,"z":12.2,"a":0.35},
  {"id":"camp-bench","type":"bench","x":1.4,"z":-8.4,"a":0.25},
  {"id":"tower-lantern","type":"lantern","x":3.4,"z":3.2,"a":0},
  {"id":"shelter-lantern","type":"lantern","x":-6.2,"z":3.8,"a":0}
 ],
 paths:[
  [-12,16,-4.5,6.5,2.4],
  [-4.5,6.5,0,0,2.4],
  [0,0,4.2,-6.2,2.2],
  [0,0,-8.5,-5.5,2.2],
  [0,0,11.2,-7.8,2.2],
  [4.2,-6.2,10,2,2]
 ],
 beasts:[
  {"kind":"dog","x":-5.4,"z":5.8,"n":1}
 ],
 doings:[
  {"id":"climb-tower","sound":"wood","lines":["Tu grimpes les trois volées de mélèze jusqu’à la galerie à dix mètres au-dessus des cimes de pins blancs. Le miroir d’héliographe en laiton brille au coin sud-est, pointé droit sur la crête High Ridge!"]},
  {"id":"descend-tower","sound":"wood","lines":["Tu redescends les marches de mélèze jusqu’à la clairière du poste de guet."]},
  {"id":"flash-heliograph","do":"heliograph","x":2.02,"z":2.02,"y":10.09,"base":{"x":0,"z":0},"reach":2.8,"sound":"bell","shared":true,"flag":"wolseley-flashed-heliograph","label":"Sight the brass heliograph mirror and flash Octave on High Ridge across the pines","lines":["You click the brass shutter on the lookout catwalk, throwing three crisp flashes of sunlight east across the white-pine canopy toward High Ridge!"]},
  {"id":"brew-bush-tea","do":"work","x":4.2,"z":-6.2,"reach":3.4,"sound":"splash","shared":true,"flag":"wolseley-brewed-tea","label":"Feed dry birch into the campfire and steep spruce-tip tea in the billy","lines":["Tu glisses deux bûches de bouleau blanc dans le cercle de granit et une poignée de pousses d’épinette dans la bouilloire noire. Une bonne vapeur résineuse monte sur la clairière.","Solange lève sa tasse en fer-blanc près de la tente: “Rien de meilleur que le thé d’épinette de Thunder ridge pour remettre les épaules d’aplomb!” Bouilloires infusées {all}."],"evening":"Warm birch flames turn the granite boulders amber and paint dancing firelight across the upturned portage canoes."},
  {"id":"check-alidade-chart","do":"read","x":-8.6,"z":-5.2,"reach":3.6,"label":"Inspect Solange’s canvas township survey chart inside the wall tent","lines":["Fine ink contours drawn on oiled linen: compass bearings to High Ridge and West Arm, plus a pencil margin note from Solange tallying how many times Octave mistook his own red shirt for a bush fire.","Relevé des forestiers · Garder les canots au sec et le lard dans la cache sur pilotis. Octave brûle encore son ragoût sur la crête."]},
  {"id":"take-cruiser-compass","do":"take","x":-7.2,"z":5.2,"reach":3.4,"keep":"wolseley-cruiser-compass","flag":"wolseley-took-compass","label":"Pocket a spare brass bush-cruiser sighting compass off the shelter ledge","lines":["Tu décroches une solide boussole de forestier en laiton estampillée THUNDER RIDGE RANGER sur la tablette de cèdre devant l’abri. Son aiguille bleuie pointe plein nord sans trembler.","Solange sourit: “Ferme bien le couvercle sur les gros portages, et elle te ramènera chez toi même dans la plus épaisse savane du Nipissing.”"],"again":["Only Solange’s linen survey tape and brass plumb-bob remain neatly hung on the cedar pegs."]}
 ],
 finds:[
  {"id":"shelter-tin","x":-7.8,"z":7.4,"y":0.9,"label":"Check the waxed map-case on the Cruiser’s Shelter bench","text":"Three silver coins, a bottle of lamp oil, and a coil of brass wire.","give":{"gold":3,"oil":1}},
  {"id":"tent-pack","x":-10.2,"z":-7.4,"y":0.7,"label":"Inspect the canvas portage pack inside the surveyor’s tent","text":"Two warm bannocks and a cold bottle of spruce beer packed in cedar moss.","give":{"bannock":2,"sprucebeer":1}},
  {"id":"cache-box","x":10.2,"z":-7.4,"y":0.8,"label":"Open the oiled iron tool-box beside the elevated cache ladder","text":"A forged iron bar and a jar of dark canvas-waterproofing grease.","give":{"bar":1,"grease":1}}
 ],
 people:[
  {"id":"elzear","name":"Elzéar Pellerin","sex":"m","age":53,"craft":"fire warden","looks":"forest-green wool ranger tunic, brass binocular case across his chest, caulked leather bush boots, calm far-sighted gaze","temper":"calm","day":[[6,[2.8,2.6],"checks the morning lookout tower guy-wires"],[10,[-3.4,2.8],"tallies horizon fire bearings in his notebook"],[14,[3.6,-1.6],"checks the lookout tower stairs and brass sighting charts"],[19,"cruiser-shelter","inks the evening fire watch log"]],"lines":{"hello":["Bienvenue sur la crête de Thunder ridge! Treize mètres de mélèze sec mettent notre coupole de verre bien au-dessus des pins, de la rivière des Français jusqu’à la baie High Ridge.","Grimpe donc l’escalier jusqu’à la galerie en haut et joue avec notre miroir d’héliographe au coin sud-est! Envoie trois éclats à Octave sur la crête High Ridge: je te gage qu’il te répond en moins de trois secondes en maugréant sur son ragoût.","Si tu as une barre de fer et une goutte d’huile à lampe, mon tendeur de paratonnerre nord a pris du jeu dans le coup de vent de jeudi."],"again":["Horizon bleu clair sur les quatre quarts aujourd’hui. Pas un seul filet de fumée à l’ouest de Lantern, sauf la marmite d’Octave.","Sers-toi une tasse de thé d’épinette chaud au feu de camp quand tu redescends de la tour."],"evening":["À la brunante j’allume la grosse lampe ambre dans la coupole pour que les forestiers et les trappeurs sur la rivière des Français puissent viser droit sur la crête de Thunder ridge."],"rain":["Une bonne pluie sur le Bouclier, c’est les vacances du garde-feu! Ça me laisse le temps de huiler l’alidade en laiton et de resserrer les marches de la tour."],"winter":["En novembre on ferme les volets de la coupole, on monte les vivres dans la cache sur pilotis et on rentre en raquettes à Lantern jusqu’à la fonte."],"known":["Solide travail de fer sur ce tendeur de paratonnerre! L’orage de juillet peut cogner toute la nuit sans faire vibrer un seul fil."],"trouble":["Doucement avec ça près de notre camp d’arpentage! On garde l’huile à lampe juste sous ces pins secs."],"about":["Solange Bouchard connaît chaque ruisseau sans nom, chaque portage et chaque crête de pin blanc jusqu’au lac Huron.","Calixte Morissette a bâti cette cache sur pilotis le lendemain où un ours noir de trois crowns livres a mangé tout notre baril de lard de juillet."]},"people":"krell"},
  {"id":"solange","name":"Solange Bouchard","sex":"f","age":43,"craft":"bush-cruiser & timber surveyor","looks":"rolled khaki canvas field shirt, brass pocket-compass on leather thong, muddy portage boots, warm knowing smile","temper":"warm","day":[[6,[-7.4,-5.4],"tallies white-pine cruiser plots at the survey tent"],[10,[5.4,-5.4],"stirs the spruce-tip tea billy over the fire"],[14,[-7.2,-4.6],"tallies French River township contours by the tent"],[19,[2.8,-5.2],"warms supper over the birch campfire at dusk"]],"lines":{"hello":["Assieds-toi donc sur une bille de cèdre près du feu! Personne ne grimpe jusqu’à la crête de Thunder ridge sans mériter une tasse de thé aux pousses d’épinette.","Je passe six mois par année à arpenter ces crêtes à la chaîne et à la boussole pour tracer les portages de canot sur la carte de la Couronne.","Jette un œil à ma carte en toile huilée sous la tente si tu veux voir les caps de la rivière des Français, ou prends une de mes boussoles en laiton devant l’abri."],"again":["Tu entends comme le bois devient tranquille avant le coucher du soleil? On entend les huards chanter à deux milles sur les chenaux.","Calixte garde nos deux canots de cèdre et toile bien calfatés sur le chevalet à l’est du feu."],"evening":["Des braises de bouleau et du thé d’épinette sous le fanal de la tour, ça bat n’importe quel poêle de salon à the northern mines."],"rain":["Une tente en toile bien cirée reste sèche comme un biscuit sous l’averse, et la pluie joue la plus belle musique sur la perche faîtière."],"winter":["En hiver je mets mes carnets d’arpentage au propre à l’encre près du poêle et je trace nos caches de portage du printemps."],"known":["Merci d’avoir aidé Elzéar sur le fil de la tour! Savoir notre paratonnerre bien ancré dans le granit laisse tout le camp dormir en paix."],"trouble":["Attention près de ma tente d’arpentage! Un flacon d’encre renversé efface trois semaines de relevés dans le bois."],"about":["Elzéar Pellerin repère un feu de camp à douze milles dans la brume d’été rien qu’à la couleur de la fumée.","Calixte Morissette porte un canot de seize pieds sur un mille de portage en granit sans le poser une seule fois."]},"people":"krell"},
  {"id":"calixte","name":"Calixte Morissette","sex":"m","age":37,"craft":"canoe portage packer & tower-hand","looks":"faded red wool tuque, rolled grey flannel sleeves, broadaxe in hand, faint scent of cedar resin and pine pitch","temper":"dry","day":[[6,[7.6,2.2],"hammers cedar ribs on the upturned portage canoe rack"],[10,[-1.4,12.2],"chops dry white birch for the ridge campfire"],[14,[9.2,-6.4],"hammers copper bear-collars tight on the cache stilts"],[19,[6.2,-4.6],"checks the campfire birch stack at dusk"]],"lines":{"hello":["Garde tes sacs loin des collets de tôle sur la cache en l’air! Ça a l’air drôle perché à deux mètres du sol, jusqu’à minuit quand un gros ours noir essaie d’y grimper.","On monte toute notre farine, notre lard salé et notre huile à lampe en canot par les chenaux de la rivière des Français avant de tout porter à dos sur cette crête.","Regarde nos deux canots de cèdre et toile retournés à l’est du feu: pleins d’égratignures de granit et de rustines de gomme d’épinette, mais pas une goutte ne rentre!"],"again":["Rien ne se fend plus droit pour un feu de camp que du bouleau blanc bien sec. Ça flambe clair et ça fait des braises nettes.","Elzéar dit que notre tour de mélèze balance d’un demi-pouce par grand vent d’ouest, juste assez pour garder le garde-feu réveillé."],"evening":["J’empile toujours le bouleau sec près du cercle de granit avant la brune pour que personne ne manie la hache dans le noir."],"rain":["La mousse d’épinette mouillée rend la roche glissante comme du suif, alors je vérifie chaque quille de canot après un portage sous la pluie."],"winter":["L’hiver je cintre mes varangues de cèdre à la vapeur et je vernis nos avirons pour la débâcle d’avril."],"known":["Beau tendeur bien serré sur la tour! Même les corbeaux perchés sur la coupole ont l’air plus d’aplomb aujourd’hui."],"trouble":["Recule de mes canots retournés! Raccommoder de la toile déchirée à cinquante milles du village, c’est la corvée de personne."],"about":["Elzéar Pellerin n’oublie jamais un seul blais d’arbre ni une source d’eau claire.","Solange Bouchard dessine une plus belle carte sur une souche de cèdre que bien des arpenteurs dans un bureau."]},"people":"krell"}
 ],
 jobs:[
  {"id":"wolseley-bush-lookout.tower-wire","giver":"elzear","title":"Turnbuckle for the Lookout Lightning-Rod","kind":"build","offer":"Le grand coup de vent de la semaine passée a cassé le tendeur forgé qui ancre le fil de cuivre du paratonnerre de notre tour au roc nord. Apporte-moi une barre d’acier et viens huiler et serrer le nouveau tendeur au pied de la tour, et je paie en or, bannock et bière d’épinette.","ask":"Help Elzéar re-anchor the Thunder ridge lookout tower lightning-rod","steps":[{"do":"bring","good":"bar","n":1,"to":"wolseley-bush-lookout.elzear","text":"Elzéar soupèse la barre d’acier dans sa main gantée en souriant. “Du bon fer solide. Rejoins-moi au poteau nord en mélèze avec une goutte d’huile et on retend le paratonnerre.”","log":"Brought a steel bar to Elzéar Pellerin at Thunder ridge Bush-Lookout."},{"do":"mend","good":{"oil":1},"at":"wolseley-bush-lookout","x":-1.8,"z":-2.4,"label":"Oil and tension the north lookout tower lightning-rod turnbuckle","text":"Tu huiles les filets forgés et tu serres le tendeur contre la roche de granit jusqu’à ce que le câble de cuivre vibre bien droit jusqu’au sommet de la coupole.","log":"Tensioned and anchored the Thunder ridge lookout tower lightning-rod wire."}],"reward":{"gold":28,"bannock":2,"sprucebeer":2},"after":"Une tour de guet de treize mètres bien mise à la terre, prête pour tous les orages d’été sur la rivière des Français."}
 ],
 race:"krell",
 roadside:true
},
{
 id:"noelville-fairground",
 size:"village",
 kind:"Travelling fair & carousel ground",
 on:"road",
 name:"The Lantern Fair",
 x:-40215.7,
 z:8333.58,
 yaw:1.57961,
 r:60,
 text:"A bustling roadside parish fairground spread across trodden earth and patchy golden straw: a ten-metre rideable carousel with bobbing carved animals, sagging cloth game tents with guy ropes, ring toss, a towering high-striker bell, a blue-ribbon pie table, Barnabé the rosette prize hog, small cider and pinwheel carts, three silly midway scenes, and a lantern-lit fiddle stage for evening square-dancing.",
 band:{"x":0,"y":2.8,"z":-17,"r":145,"v":1.5,"night":["tune-reel","nipissing","lanterns","alehouse"],"day":["fair","tune-reel","tune-road"],"canvas":true},
 sight:[
  [0,34,16],
  [30,34,14],
  [-30,34,14],
  [0,23,12],
  [0,-2.5,18],
  [0,-17.6,14]
 ],
 bare:[
  [0,2,25],
  [0,20,14],
  [0,-16,15],
  [-14,2,15],
  [14,2,15],
  [-24,-14,12],
  [24,-14,12]
 ],
 buildings:[
  {"id":"inn","type":"inn","x":-28.5,"z":9.5,"a":0.55,"name":"La Salle Fairhouse & Rooms","paint":9200443,"seed":71,"open":true},
  {"id":"store","type":"store","x":-29.5,"z":-6.5,"a":1.15,"name":"Côté Prize & Ribbon Office","paint":3821926,"seed":72,"open":true},
  {"id":"barn","type":"barn","x":-28,"z":-22.5,"a":0.45,"name":"Edge Show-Stock Barn","paint":8204840,"seed":74},
  {"id":"stable","type":"stable","x":28.5,"z":-20.5,"a":-0.62,"name":"Teamster Wagon Barn","paint":7030068,"seed":75},
  {"id":"smithy","type":"smithy","x":28.5,"z":12.5,"a":-1.18,"name":"Gagnon Rim & Mallet Shed","paint":4736063,"seed":73},
  {"id":"privy","type":"privy","x":-32.5,"z":-15.5,"a":0.4,"paint":5852480,"seed":77}
 ],
 props:[
  {"id":"noelville-fair-ground","type":"stones","custom":"noelville-fair-ground","x":0,"z":0,"a":0},
  {"id":"capstan-bench","type":"bench","x":-4.6,"z":4.4,"a":0.75},
  {"id":"striker-bench","type":"bench","x":4.8,"z":13.4,"a":-0.55},
  {"id":"gate-post","type":"lantern","x":-4.8,"z":23,"a":0},
  {"id":"midway-table","type":"table","x":-21.5,"z":9.5,"a":0.22},
  {"id":"hitch-fair","type":"hitch","x":16.5,"z":21.5,"a":-0.15},
  {"id":"water-trough","type":"trough","x":19.5,"z":21.2,"a":-0.12},
  {"id":"show-cart","type":"cart","x":21.5,"z":-11.5,"a":-0.45},
  {"id":"forge-grind","type":"grindstone","x":22.8,"z":11.8,"a":0.25},
  {"id":"ribbon-barrels","type":"barrels","x":-22.5,"z":-6.2,"a":0.25},
  {"id":"pump","type":"pump","x":-21.5,"z":1.2,"a":0},
  {"id":"wood-stack","type":"woodpile","x":-22.5,"z":-24.5,"a":0.12},
  {"type":"lantern","x":4.8,"z":23,"a":0}
 ],
 paths:[
  [0,30,0,23,3.2],
  [0,23,0,3.6,3],
  [0,10.2,-7.2,10.2,2],
  [0,10.6,7.2,10.6,2],
  [0,4.5,-6.2,-1.5,2.2],
  [0,4.5,6.2,-1.5,2.2],
  [-6.2,-1.5,-6.2,-11.5,2],
  [6.2,-1.5,6.2,-11.5,2],
  [-6.2,-11.5,0,-12.5,2.2],
  [6.2,-11.5,0,-12.5,2.2],
  [-11.5,9.5,-24.5,9.5,1.8],
  [-11.5,-6.5,-24.5,-6.5,1.8],
  [-24.5,-6.5,-24.5,-18.5,1.7],
  [11.5,-12.5,24.5,-17.5,1.8],
  [11.5,12.5,24.5,12.5,1.8]
 ],
 beasts:[
  {"id":"barnabe","kind":"pig","name":"Barnabé","size":1.28,"shy":0,"x":9.25,"z":-1.35,"a":1.33,"r":0,"routine":"recline-prize","rosette":true},
  {"kind":"horse","x":23.5,"z":-15.5,"n":2,"a":-1.1},
  {"kind":"horse","x":-22.5,"z":-19.5,"n":1,"a":0.5},
  {"kind":"dog","x":-5.6,"z":19,"n":1,"a":0.25}
 ],
 doings:[
  {"id":"ride-carousel","do":"ride","x":0,"z":3.1,"centre":{"x":0,"z":-2.5},"radius":3.65,"bob":0.22,"reach":3.4,"flag":"noelville-carousel-rode","label":"Ride the Lantern Carousel","lines":["You swing onto a painted wooden mount as the crown-gears catch and the whole striped canopy turns overhead, eight carved animals rising and dipping on their brass poles.","The bustling midway, striped cloth tents, and bunting cables sweep smoothly round while children cheer from the boarding steps."],"evening":"Sixteen amber canopy lanterns blur into a warm golden ring above the bobbing animals while the fiddles strike up behind you.","rain":"Rain patters briskly on the taut crimson-and-cream canvas while the painted animals still bob dry underneath."},
  {"id":"ring-toss","do":"ringtoss","x":-7.1,"z":10.2,"reach":3,"flag":"noelville-ring-toss","label":"Play Ring Toss (time the gliding ring · solo or vs friend)"},
  {"id":"high-striker","do":"striker","x":7.2,"z":10.6,"reach":3,"flag":"noelville-high-striker","label":"Swing the High-Striker Mallet (time the gauge · solo or vs friend)"},
  {"id":"barnabe-pig","do":"look","x":7.2,"z":-1.5,"reach":2.8,"flag":"noelville-v1-pawl","label":"Admire Barnabé the Blue-Ribbon Prize Hog","lines":["Barnabé, 412 pounds of rosy contentment bedded deep in golden straw, wears a broad silk blue-and-gold First-Prize rosette strapped proudly across his shoulder and blinks lazily at his admirers.","Tucked under the straw beside his chalked judging slate sits a stray stamped lead shim from the falls foundry."]},
  {"id":"silly-turnip","do":"look","x":-4.8,"z":9.2,"reach":2.8,"flag":"noelville-silly-turnip","label":"Help steady the enormous prize turnip","lines":["“Careful! Do not let go of the leaves!” The winner leans far back hugging a two-metre stuffed purple flannel turnip wider than his own shoulders. “Third ring landed square and now it will not fit in my buckboard. My wife is going to murder me.”","The giant turnip wobbles, sheds a puff of buckwheat hulls, and tilts dangerously toward the cider stand while everyone nearby bursts out laughing."]},
  {"id":"silly-fortune","do":"fortune","x":8.8,"z":-10.2,"reach":3,"flag":"noelville-silly-fortune","label":"Have Madame Céleste read your fortune"},
  {"id":"silly-pie-boy","do":"look","x":-13.6,"z":-3.2,"reach":2.8,"flag":"noelville-silly-pie-boy","label":"Check on the boy behind the pie tent","lines":["Tucked behind the crimson canvas skirt sits a lad on an upturned apple crate, blue-stained from nose to cuff amid five licked-clean copper pie plates. “Five,” he whispers weakly. “Solange swore nobody ever cleared four. Please do not say the word crust.”","He eyes the last half-slice of blueberry pie sitting on the crate beside him and groans softly into his knees."]},
  {"id":"fair-v2-scales","do":"read","x":-26.5,"z":-6.5,"reach":2.8,"needs":"noelville-v1-pawl","shut":"Fairmaster Émile Côté’s brass balance scale sits neatly beside the ribbon rolls. Nothing looks amiss yet.","flag":"noelville-v2-scales","label":"Inspect Émile’s counter scale inside the Prize Office","lines":["Under the brass scale pan hangs a forty-pound lead slug wired cleanly onto waxed twine, stamped with the same foundry mark found by Barnabé’s pen.","A visiting sharper rigged the timber-pull scales so no local team could claim the parish purse."]},
  {"id":"fair-v3-bell","do":"signal","x":7.2,"z":10.6,"reach":2.8,"needs":"noelville-v2-scales","shut":"The High-Striker crown bell waits for a challenger, though you have no fraud to announce to the crowd yet.","flag":"noelville-v3-bell","label":"Ring the High-Striker bell and expose the rigged scales","lines":["CLANG! The great bell echoes down the king’s road. Fairgoers pack round as you hold up the cast-lead slug; the falls sharper bolts for his buggy in a cloud of straw.","From the Fiddle Stage two fiddles strike into a jubilant reel while Émile waves the true ribbon purse."]},
  {"id":"pie-bench","do":"sit","x":-7.2,"z":-1.5,"y":0.46,"a":1.57,"label":"Sit at the Blue-Ribbon Pie & Cider Table","lines":["Warm blueberry pie, tart apple cider, and the steady rhythm of boots and laughter rolling past on the trodden midway.","Across the dirt lane the striped carousel spins above the crowd while Barnabé grunts happily in his deep straw pen."],"evening":"Festoon lanterns cast warm golden pools across the linen table while couples swing past toward the footlit Fiddle Stage."}
 ],
 finds:[
  {"id":"pie-hamper","x":-8,"z":-3,"y":0.92,"label":"Claim a slice from Solange’s pie table","text":"Solange sets a stoneware jug of sweet apple cider, two warm blueberry pie slices, and three crowns of fairground change beside the blue baking ribbons.","give":{"gold":3,"bannock":2,"maple":1}},
  {"id":"ribbon-box","x":-26.2,"z":-5.2,"y":0.8,"label":"Check Émile’s prize-ribbon copper","text":"Inside a painted copper beside the ribbon rolls sit a coil of silk twine, a bottle of lamp oil, and two crowns.","give":{"oil":1,"gold":2,"cloth":1}},
  {"id":"forge-grease","x":25.2,"z":12.5,"y":0.75,"label":"Open Hector’s mallet-and-grease crate","text":"Hector keeps spare oak wedges, axle grease, and two crowns tucked beside the mallet bench.","give":{"grease":1,"peg":2,"gold":2}}
 ],
 people:[
  {"id":"emile","name":"Émile Côté","sex":"m","age":56,"craft":"fairmaster","looks":"navy wool waistcoat strung with red and blue prize ribbons, pocket watch chain, booming cheerful voice","temper":"jovial","day":[[6,"store","counts ribbon rolls"],[9,"gate-post","greets the king’s road wagons"],[12,"midway-table","takes noon cider"],[14,"store","judges county entries"],[18,"gate-post","lights midway festoons"],[21,"inn"]],"home":"store","trade":{"sells":{"food":3,"cloth":3,"ink":3,"maple":3,"oil":2,"bannock":2},"buys":{"furs":6,"wood":5,"berries":5,"whitefish":5}},"lines":{"hello":["Welcome to the Lantern Travelling Fair! Trodden earth underfoot, ten metres of painted carousel overhead, and half the parish queuing for Ring Toss.","Step right through the arch. Barnabé took First Prize again at four hundred and twelve pounds, and Solange’s blueberry pies will not last till dusk.","Stay past sundown if you can: when the festoon lanterns light, the fiddles take the stage and the whole midway dances."],"again":["Back for another swing at the High-Striker? The bell still carries clear down the king’s road.","Try the Ring Toss booth on the west lane if you want to carry home a felt prize turnip."],"evening":["Lanterns up, fiddles tuned, and straw swept back from the stage floor! Best hour on the whole West Arm road."],"rain":["Duck under the striped pie marquee till the shower blows east; cider stays dry under tight canvas."],"winter":["Even when snow drifts over the midway we haul out the sleigh bells and keep the pie stove roaring."],"known":["That Sturgeon’s Gate sharper will not show his face on the king’s road again! Honest scales and loud bells all afternoon."],"trouble":["A visiting sharper rigged our timber-pull scales with hidden lead. Check around Barnabé’s pen and then inspect my office scale."],"about":["Clairette keeps every carousel animal painted and every brass pole gleaming.","Hector forged the crown bell on that High-Striker from an old sawmill gong."]},"people":"human"},
  {"id":"solange","name":"Solange La Salle","sex":"f","age":49,"craft":"fairhouse keeper","looks":"cream linen apron bright with blueberry stains, straw bonnet tied with crimson ribbon, warm laughing eyes","temper":"warm","day":[[6,"inn","bakes blueberry pies"],[9,"midway-table","sets out cider jugs"],[12,"inn","serves fairhouse dinner"],[15,"capstan-bench","watches the carousel"],[18,"inn","lights boarding lamps"],[22,"inn"]],"home":"inn","trade":{"sells":{"peasoup":3,"bannock":2,"sprucebeer":3,"maple":3,"food":3,"oatcakes":2},"buys":{"berries":5,"maple":5,"wood":5,"furs":6}},"lines":{"hello":["Fresh blueberry pie at the long red-and-cream tent, warm beds inside the Fairhouse on the west edge, and not a sour face allowed on the midway.","You can smell my cinnamon apples clear from the king’s road turnoff when the breeze blows east.","Dance till your boots wear thin tonight; the Fairhouse stairs stay lit till midnight."],"again":["Save room for a second slice before the fiddlers call the evening reel! Just do not try for five like that poor lad behind my tent.","Did you see Barnabé’s new blue rosette? He knows he is the handsomest gentleman at the fair."],"evening":["Nothing beats the smell of cider and cedar lanterns once the sun drops behind the fair tents."],"rain":["Come onto the Fairhouse porch or under the pie marquee; a summer shower only settles the midway dust."],"winter":["Winter guests get hot tourtière and thick wool quilts stitched right here in the parish."],"known":["Half the parish cheered when that bell rang! Come have a slice on the house."],"trouble":["Folks are grumbling about the visiting horse-trader winning every pull by forty pounds flat. Ask Clairette."],"about":["Émile runs the fairest midway west of Sturgeon’s Gate.","Hector claims he only comes for the forge work, yet he eats three slices of pie before noon."]},"people":"human"},
  {"id":"hector","name":"Hector Gagnon","sex":"m","age":58,"craft":"fairground smith","looks":"soot-darkened leather vest, rolled sleeves, brass hammer tucked in his sash, broad grin","temper":"dry","day":[[6,"smithy","stokes forge"],[9,"forge-grind","trues striker wire"],[12,"midway-table","eats two pies"],[15,"striker-bench","watches mallet challengers"],[18,"smithy","banks coals"],[21,"smithy"]],"home":"smithy","trade":{"sells":{"bar":4,"wedge":3,"peg":3,"tools":6,"grease":2},"buys":{"ore":5,"wood":5,"charcoal":4}},"lines":{"hello":["Gagnon Rim and Mallet Shed, tucked out on the east edge where sparks stay clear of the striped canvas.","Think you have a logger’s shoulders? Step up to the High-Striker tower and see if you can ring my brass crown bell.","I cast the carousel crown-gears too: turns smooth as butter with eight carved mounts bobbing overhead."],"again":["Care to test your swing on the High-Striker again? Beat seventeen and a half feet and you beat my standing timber-camp mark.","Bring clean steel bar if you pass down 535; fair wheels eat iron fast."],"evening":["Once the evening lanterns glow, even an old smith trades his hammer for a mug of cider by the dance floor."],"rain":["Step inside the shed if the rain squalls up; coal fire stays hot in any weather."],"winter":["In winter I mend timber-sleigh runners for every bush camp between Lantern and French River."],"known":["Knew that lead slug was freshly poured the minute I saw the seam. Good on you for ringing him off the grounds!"],"trouble":["Somebody cast a sneaky lead scale-weight on a cold mould. Show me if you find a stray shim by the pens."],"about":["Clairette can swing that oak mallet higher than half the shantymen on the French River.","Solange’s apple pie is worth two days of hard hammering."]},"people":"human"},
  {"id":"clairette","name":"Clairette Thibault","sex":"f","age":31,"craft":"carousel keeper","looks":"crimson wool neckerchief, brass oil-can clipped to her belt, leather driving gloves, quick bright laugh","temper":"spirited","day":[[6,"barn","curries show horses"],[9,"capstan-bench","oils carousel gears"],[12,"midway-table","takes noon cider"],[14,"show-cart","checks wagon harness"],[17,"capstan-bench","turns evening carousel"],[21,"inn"]],"home":"inn","lines":{"hello":["Step right up the boarding stairs! Six painted horses, one carved stag, and one spotted prize hog all bobbing smooth under the crimson canopy.","Between the carousel, the Ring Toss, the High-Striker, and Barnabé’s rosette paddock, nobody walks down the king’s road without stopping.","Stick around till the festoon lanterns flare; the fiddlers on the north stage can make even a mule step a reel."],"again":["Ready for another spin on the carousel? The chestnut horse has the springiest pole.","Barnabé ate three apples already this morning and still wants his ears scratched."],"evening":["When the sixteen canopy lanterns light up, the carousel looks like a bright jewel floating in the pines."],"rain":["Canvas tent-tops stay bone dry inside; best place in the county to wait out a July shower."],"winter":["We drape the carousel mounts in stitched canvas blankets come November and paint fresh saddles by spring."],"known":["Best afternoon all summer when that bell clanged and the sharper bolted!"],"trouble":["Spotted that Sturgeon’s Gate trader sneaking near Barnabé’s straw pen before sunrise. Take a look by the slate board."],"about":["Hector keeps every gear-tooth on my carousel running quiet as a pocket watch.","Émile remembers every parish dancer’s favourite reel."]},"people":"human"}
 ],
 jobs:[
  {"id":"noelville-fairground.rigged-pull","giver":"clairette","title":"The Rigged Pulling-Sledge","kind":"mystery","offer":"A visiting horse-trader from Sturgeon’s Gate keeps beating every local team in our the king’s road timber pull by forty pounds flat. I spotted him sneaking round Barnabé’s straw pen at dawn. Check beside the prize pig’s pen, ask Émile inside the Prize Office to check his counter scales, then show Hector at his shed what you turned up.","ask":"Investigate the rigged timber pull","steps":[{"do":"find","at":"noelville-fairground","x":7.2,"z":-1.5,"label":"Search the straw beside Barnabé’s prize-pig pen","text":"Wedged in the golden straw beside Barnabé’s slate board sits a fresh lead scale-shim stamped with a Sturgeon’s Gate foundry mark.","log":"Found a Sturgeon’s Gate lead shim hidden beside Barnabé’s pig pen."},{"do":"ask","who":"noelville-fairground.emile","text":"Émile lifts his brass counter scale and gasps as a matching forty-pound lead slug drops free on waxed twine. “Right under my own poise-hook! No wonder the visiting geldings won twice running.”","log":"Émile uncovered a matching lead slug wired beneath the prize scale."},{"do":"ask","who":"noelville-fairground.hector","text":"Hector bites the soft lead edge and grunts. “Freshly poured in a spoon mould. Want to turn him in to Émile, or ring the High-Striker crown bell and let the whole midway watch him bolt?”","log":"Hector confirmed the lead slug was freshly cast to rig the pulling-sledge scale."},{"do":"choose","text":"You hold the rigged lead weight. Hand it to Émile to ban the sharper publicly, or ring the High-Striker crown bell to gather the midway crowd and expose him?","options":[{"say":"Turn the lead slug over to Émile for the fairmaster’s ledger","end":"sharper-banned","then":[{"do":"ask","who":"noelville-fairground.emile","text":"Émile locks the lead slug in his prize chest and strikes the sharper’s name with bold ink. “Barred from every parish pull between Sturgeon’s Gate and French River! Here is your honest purse.”","log":"Turned the rigged lead slug over to Fairmaster Émile Côté."}]},{"say":"Swing the High-Striker mallet and ring the bell to call the crowd","end":"bell-exposed","then":[{"do":"mend","good":{"grease":1},"at":"noelville-fairground","x":7.2,"z":10.6,"label":"Grease the striker wire and ring the High-Striker bell","text":"CLANG! The great bell echoes clear down the king’s road. When the whole midway crowds round and sees the lead slug, the falls sharper hitches his buggy and vanishes east in a cloud of straw.","log":"Rang the High-Striker bell and ran the scale-rigger cleanly off the fairground."}]}]}],"reward":{"gold":26,"maple":2,"sprucebeer":2},"after":"Every teamster on the king’s road pulls on honest brass scales again, and the Lantern bunting flies proud."},
  {"id":"noelville-fairground.hoop-capstan","giver":"hector","title":"Crown-Gears for the Lantern Carousel","kind":"build","offer":"A worn iron pinion on the carousel crank-box keeps chattering when two hands spin the horses up to speed. Bring me two steel bars at my shed and help pin the fresh oak gear-pegs beside the carousel steps, and I will pay coin plus a set of smith’s tools.","ask":"Help Hector mend the carousel crank-gears","steps":[{"do":"bring","good":"bar","n":2,"to":"noelville-fairground.hector","text":"Hector taps both steel bars on the anvil horn and nods. “Good tough stock. Meet me by the carousel steps before dusk.”","log":"Delivered two steel bars to Hector Gagnon."},{"do":"mend","good":{"wood":3,"peg":2},"at":"noelville-fairground","x":2.1,"z":2.9,"label":"Pin the iron pinion and wedge the carousel gear-teeth","text":"You drive the seasoned oak pegs flush and test the iron flywheel. The entire striped canopy glides into a smooth whisper while eight wooden animals bob effortlessly overhead.","log":"Pinned the new gear pinion on the Lantern carousel."}],"reward":{"gold":22,"tools":1,"maple":2},"after":"That carousel will spin through twenty summer fairs without missing a single beat."}
 ],
 race:"human",
 roadside:true
},
{
 id:"daoust-ridge-waystation",
 size:"village",
 kind:"High road waystation & rooms",
 on:"road",
 name:"Ridge House",
 x:-35975.06,
 z:12453.33,
 yaw:-1.62579,
 r:64,
 text:"A granite-crest stopping town on the king’s road between High Ridge Bay and Lantern: a red-ochre inn with warm rooms, a stage and mail depot, an axle forge, freight stables, a cedar shingle mill, and an eleven-metre signal mirror lookout tower glinting over the pines.",
 sight:[
  [0,34,14],
  [30,34,14],
  [-30,34,14],
  [11.5,13.5,12],
  [0,8,16],
  [-12.5,9,12],
  [-26.5,12.5,10],
  [30.5,-1.5,10]
 ],
 buildings:[
  {"id":"inn","type":"inn","x":-12.5,"z":9,"a":0.42,"name":"Bérubé’s Ridge House","paint":8535601,"seed":61,"open":true},
  {"id":"depot","type":"depot","x":-26.5,"z":12.5,"a":0.12,"name":"The king’s road Stage & Mail Depot","paint":5071698,"seed":68,"open":true},
  {"id":"store","type":"store","x":-13,"z":-7.5,"a":1.05,"name":"High Ridge Provision Shed","paint":6706241,"seed":62,"open":true},
  {"id":"smithy","type":"smithy","x":2.5,"z":-14,"a":0.05,"name":"Lavoie Axle & Tire","paint":4867134,"seed":63,"open":true},
  {"id":"bunkhouse","type":"bunkhouse","x":-16,"z":-21.5,"a":0.32,"name":"Teamster Bunkhouse","paint":6180156,"seed":64,"open":true},
  {"id":"stable","type":"stable","x":17.5,"z":-8.5,"a":-0.95,"name":"Ridge Freight Stable","paint":7422258,"seed":65,"open":true},
  {"id":"cabin","type":"cabin","x":24.5,"z":11.5,"a":-0.48,"name":"Fire-Ranger’s Signal Cabin","paint":4741190,"seed":69},
  {"id":"mill","type":"mill","x":30.5,"z":-1.5,"a":-1.38,"name":"High Ridge Cedar Shingle Mill","paint":7297090,"seed":70},
  {"id":"icehouse","type":"icehouse","x":-25.5,"z":-1,"a":0.62,"name":"Ridge Ice & Cheddar Cellar","paint":7038040,"seed":66},
  {"id":"cookhouse","type":"cookhouse","x":-36,"z":4.5,"a":0.28,"name":"Bérubé Summer Kitchen","paint":9203792,"seed":71},
  {"id":"house","type":"house","x":-31,"z":-15.5,"a":0.48,"name":"Lavoie Wheelwright’s House","paint":5070443,"seed":72},
  {"id":"smokehouse","type":"smokehouse","x":15.5,"z":-22.5,"a":-0.25,"name":"Cedar Smokehouse","paint":5457208,"seed":73},
  {"id":"sugarshack","type":"sugarshack","x":28.5,"z":-17.5,"a":-0.75,"name":"Ridge Sugar-Shack","paint":6902590,"seed":74},
  {"id":"henhouse","type":"henhouse","x":-2.5,"z":-25.5,"a":0.15,"name":"Inn Poultry Coop","paint":8154973,"seed":75},
  {"id":"privy","type":"privy","x":-25.5,"z":-26.5,"a":0.35,"name":"Waystation Privy","paint":5852738,"seed":67}
 ],
 props:[
  {"id":"waystation-sign","type":"sign","custom":"waystation-sign","x":-5.6,"z":23.2,"a":0.15,"text":"HIGH RIDGE · ROOMS & FORGE"},
  {"id":"heliotrope-tower","type":"sign","custom":"heliotrope-tower","x":11.5,"z":13.5,"a":-0.45},
  {"id":"heliotrope-vane","type":"stones","custom":"heliotrope-vane","x":11.5,"z":3.5,"a":0},
  {"id":"vane-bench","type":"bench","x":9,"z":3.6,"a":1.5},
  {"id":"hitch-front","type":"hitch","x":-8.8,"z":16.8,"a":0.12},
  {"id":"water-trough","type":"trough","x":-5.6,"z":16.6,"a":0.08},
  {"id":"depot-hitch","type":"hitch","x":-24.5,"z":18.2,"a":0.1},
  {"id":"depot-crates","type":"crates","x":-29.8,"z":17.2,"a":0.15},
  {"id":"depot-bench","type":"bench","x":-21.2,"z":14.2,"a":0.25},
  {"id":"cookfire","type":"fire","x":-1.8,"z":3.2,"a":0},
  {"id":"yard-bench","type":"bench","x":-4.6,"z":4.4,"a":0.52},
  {"id":"pump","type":"pump","x":2.6,"z":3.6,"a":0},
  {"id":"freight-cart","type":"cart","x":6.2,"z":-3.8,"a":-0.42},
  {"id":"stage-sledge","type":"sledge","x":-19.5,"z":16.8,"a":0.35},
  {"id":"forge-grind","type":"grindstone","x":7,"z":-10.2,"a":0.3},
  {"id":"axle-crates","type":"crates","x":-3.8,"z":-12.8,"a":0.22},
  {"id":"wood-stack","type":"woodpile","x":-2.2,"z":-18.4,"a":0.15},
  {"id":"mill-sawhorse","type":"sawhorse","x":23.8,"z":-1,"a":0.4},
  {"id":"mill-wood","type":"woodpile","x":25.2,"z":-5.2,"a":0.2},
  {"id":"mill-barrels","type":"barrels","x":24.2,"z":4.2,"a":-0.3},
  {"id":"store-barrels","type":"barrels","x":-5.6,"z":-6.8,"a":0.25},
  {"id":"yard-table","type":"table","x":-4.2,"z":9.5,"a":0.15},
  {"id":"washing","type":"washing","x":-21.5,"z":-9.5,"a":0.7},
  {"id":"house-garden","type":"garden","x":-36.5,"z":-8.5,"a":0.2},
  {"id":"sugar-kettle","type":"kettle","x":22.8,"z":-16.8,"a":0},
  {"type":"woodpile","x":19.5,"z":-1.5,"a":0.9},
  {"id":"gate-lantern","type":"lantern","x":4.4,"z":22.8,"a":0},
  {"type":"lantern","x":-4.2,"z":10.8,"a":0},
  {"type":"lantern","x":-21.5,"z":17.2,"a":0},
  {"type":"lantern","x":2.8,"z":-8.5,"a":0},
  {"id":"tower-post","type":"lantern","x":9.2,"z":12.4,"a":0},
  {"type":"lantern","x":10.2,"z":-4.2,"a":0},
  {"type":"lantern","x":22.2,"z":2.5,"a":0}
 ],
 paths:[
  [0,29,0,12,2.6],
  [0,12,0,-6,2.4],
  [0,12,-7.5,10,1.9],
  [-7.5,10,-25.5,16.5,2],
  [-25.5,16.5,-32.5,8.5,1.6],
  [0,12,10.5,12,1.8],
  [10.5,12,10.5,4.2,1.6],
  [10.5,12,21.5,9.5,1.6],
  [10.5,4.2,23.5,0.5,1.8],
  [0,0,-7.5,-6.5,1.8],
  [-7.5,-6.5,-21.5,-2.5,1.5],
  [0,-6,2.5,-10,1.8],
  [0,-6,12.5,-7,1.9],
  [12.5,-7,23.5,-1.5,1.6],
  [12.5,-7,15.5,-18.5,1.5],
  [-7.5,-6.5,-13.5,-17.5,1.6],
  [-13.5,-17.5,-26.5,-15.5,1.5]
 ],
 beasts:[
  {"kind":"horse","x":13.8,"z":-1.2,"n":2,"a":-1.1},
  {"kind":"horse","x":-18.2,"z":18.5,"n":1,"a":0.3},
  {"kind":"dog","x":-5.2,"z":11.2,"n":1,"a":0.4},
  {"kind":"hen","x":-6.2,"z":-23,"n":4}
 ],
 doings:[
  {"id":"heliotrope-signal","do":"signal","x":11.5,"z":11.8,"reach":2.8,"flag":"daoust-mirrored","label":"Aim the ridge heliotrope mirror","pair":{"kind":"heliotrope","wait":10,"reach":14,"leave":14,"resident":"duncan","residentName":"Duncan McAllister","verb":"Man the granite sight-vane with","solo":"Flash the mirror with Duncan","secs":16},"lines":["You tilt the brass mirror to catch the sun and snap the shutter open. A sharp silver blade of light cuts south over the pines toward High Ridge Bay.","Three quick clicks of the brass louver. Far out past the green crest, a faint spark answers and goes out."],"rain":"Rain beads on the silvered glass. You wipe the rim dry with your cuff and flash a dull copper glint under the cloud deck.","winter":"Cold air makes the mirror flash keen as an icicle. Hoarfrost dusts the azimuth brass."},
  {"id":"code-card","do":"read","x":10.3,"z":13.6,"reach":2.6,"flag":"daoust-code-read","label":"Read Duncan’s forest signal card","lines":["Bolted to the sighting table is a brass card from the fire watch: \"S = Smoke, W = Water, R = Rangers.\" Someone has scrawled over it in thick grease-pencil: \"P = Pea-soup hot at Bérubé’s, M = Moose blocking the cut, B = Bailiff heading west, hide the barrel.\"","Under the last line, in smaller pencil: \"Ignore Thursday smoke. Copper plate on a cedar pole. Ask Duncan.\""],"rain":"Rain rolls cleanly off the grease-pencil letters. \"P = Pea-soup hot at Bérubé’s\" reads brightest of all.","winter":"Frost frames the brass plate. Somebody has added \"C = Cold enough to freeze the grease-pot\" in the margin."},
  {"id":"midnight-ruts","do":"look","x":18.8,"z":-14.2,"reach":2.8,"flag":"daoust-v1-ruts","label":"Inspect the midnight wagon ruts behind the stable","lines":["Deep iron-tire ruts bypass the front gravel and skirt the pine brush behind the stable. Pressed into the red mud sit fresh cedar-shingle curls and a bent strip of stove-pipe wire.","Whoever pulled through at midnight knew every granite shelf off the king’s road and did not want Nadine’s lantern on their load."],"rain":"Rain pools dark in the iron ruts, floating pale cedar-shingle curls toward the ditch.","winter":"Two narrow sledge-runner scars cut the frozen drift behind the stable, littered with dry cedar shavings."},
  {"id":"freight-ledger","do":"read","x":-9.6,"z":-6.6,"reach":2.8,"needs":"daoust-v1-ruts","shut":"Nadine’s the king’s road freight ledger lies open on the counter, tidy as a church roll. You have no reason to doubt a page yet.","flag":"daoust-v2-ledger","label":"Cross-check Thursday night in Nadine’s freight ledger","lines":["Thursday night shows a sharp ink smudge right under \"11:40 PM: Ridge smoke alarm (S-S-S), patrol rode east.\" Underneath the smudge, faint pencil tallies count three heavy loads slipping west while the road stood empty.","A tiny grease-pencil note in the margin matches Duncan’s card: \"South cut mirror = copper pie-plate on a tamarack pole. Shingle crew owes twelve weeks of road toll.\""],"winter":"The ink blot on Thursday’s page stands out plain beside the stove warmth. Three unlogged loads west toward Lantern."},
  {"id":"counter-flash","do":"signal","x":11.5,"z":4.9,"reach":2.8,"needs":"daoust-v2-ledger","shut":"The brass alidade on the granite outcrop points south down the cut. Until you know who is signalling from the brush, you would only be flashing at jays.","flag":"daoust-v3-exposed","label":"Swing the granite sight-vane and flash \"B-B-B\" south","lines":["You line the hairline onto the south granite cut and tap three sharp bursts: \"B = Bailiff heading west.\" Two seconds later a crooked copper-plate flash blinks wildly from the pine ridge, wobbles once, and drops straight out of sight.","From the inn porch Aurore lets out a laugh you can hear across the yard. The king’s road is going to be quiet on Thursday night."],"winter":"Three crisp winter bursts snap off the brass vane toward the south cut. A hurried copper glint answers once from the snow-laden pines and vanishes."},
  {"id":"ridge-bench","do":"sit","x":-4.6,"z":4.4,"y":0.44,"a":0.52,"label":"Sit by the waystation fire-ring","lines":["Cedar smoke drifts low over the pink granite yard. From here you see the inn porch, Alcide’s forge sparks, and the eleven-metre cedar mirror tower rising clean against the sky.","A freight horse stamps in the stable doorway and the copper-can lantern bracket creaks in the west wind."],"evening":"Lanterns come on down the gravel drive one by one while the ridge wind cools the stones.","winter":"Sparks climb straight up into the clear frost. The warm glow from Bérubé’s Ridge House windows smells faintly of split peas and salt pork."}
 ],
 finds:[
  {"id":"cheddar-hamper","x":-8.8,"z":9.2,"y":0.85,"label":"Lift Aurore’s porch hamper","text":"Aurore keeps a cedar hamper on the sheltered inn porch for late-arriving teamsters: a warm stone crock of pea soup, a corked bottle of spruce beer, and three crowns left as change by an honest mail-runner.","give":{"gold":3,"peasoup":1,"sprucebeer":1}},
  {"id":"axle-box","x":4.4,"z":-11.2,"y":0.75,"label":"Check Alcide’s bent-axle crate","text":"Alcide keeps every snapped wagon-iron from the king’s road in a nail-keg museum beside the forge. Tucked beneath a twisted King-bolt sit a fresh copper of axle grease, two oak pegs, and two crowns.","give":{"grease":1,"peg":2,"gold":2}},
  {"id":"ranger-tin","x":12.6,"z":14.1,"y":0.65,"label":"Open the forest copper in the tower rocks","text":"Wedged in the pink granite footing of Duncan’s mirror tower lies a dry brass match-copper holding an extra bottle of lamp oil and two wrapped oatcakes.","give":{"oil":1,"oatcakes":2}}
 ],
 people:[
  {"id":"aurore","name":"Aurore Bérubé","sex":"f","age":52,"craft":"innkeeper","looks":"blue gingham apron dusted with flour, brass room-keys pinned to her waist, sharp warm eyes","temper":"warm","day":[[6,"inn","stokes kitchen range"],[9,"yard-table","airs bed-linens"],[12,"inn","ladles pea soup"],[15,"hitch-front","greets passing teams"],[18,"inn","sets supper lamps"],[22,"inn"]],"home":"inn","trade":{"sells":{"peasoup":3,"bannock":2,"sprucebeer":3,"oil":2,"cloth":3,"food":3},"buys":{"wood":5,"furs":6,"whitefish":5,"maple":5}},"lines":{"hello":["Come in out of the granite wind! Pea soup has been on since five, the stove is dry, and upstairs has four clean bunks that do not rock like a boat.","Half the haulers between High Ridge Bay and Lantern swear my stairs creak on purpose to catch them sneaking out before breakfast.","Boots on the mat, hat on the peg, coin on the pine. If your axle snapped on the ridge cut, Alcide is across the gravel."],"again":["Back on the ridge already? Take a bowl before it thickens enough to patch a roof.","Nadine says the road has been busier than a fair day since the frost left the corduroy."],"evening":["I hang the road lantern at dusk so a tired driver sees Bérubé’s gable half a mile before the turn."],"rain":["Nothing fills my front parlour faster than a cold rain on the king’s road. Hang your coat by the chimney pipe."],"winter":["In January the freight sleighs come in white with frost from nose to whiffletree. I keep hot granite bricks wrapped in flannel for the upstairs beds."],"known":["Quiet Thursday at last, thanks to you! The whole house slept straight through without a single false smoke shout from the tower."],"trouble":["Somebody has been flashing fake fire alarms from the south ridge every Thursday night just to clear the road patrol off the king’s road. Ask Duncan by the tower."],"about":["Alcide Lavoie has mended more broken wagon wheels on this granite cut than any smith west of Sturgeon’s Gate.","Duncan McAllister retired from the forest towers ten years ago, and still climbs that cedar ladder faster than boys half his age."]},"people":"krell"},
  {"id":"alcide","name":"Alcide Lavoie","sex":"m","age":61,"craft":"wheelwright","looks":"heavy scorched leather apron, iron calipers hooked in his belt, grey moustache singed on one corner","temper":"dry","day":[[6,"smithy","lights coal forge"],[9,"freight-cart","checks iron tires"],[12,"yard-table","eats soup"],[14,"forge-grind","trues axle bolts"],[18,"smithy","banks hearth"],[21,"smithy"]],"home":"smithy","trade":{"sells":{"bar":4,"wedge":3,"peg":3,"tools":6,"grease":2},"buys":{"ore":5,"wood":5,"charcoal":4}},"lines":{"hello":["Mind the hot tire-iron on the granite slab. Looks black until it takes the sole right off your boot.","The king’s road is pure Shield rock from here to Lantern. Good for my forge, hard on everybody else’s spokes.","Need a bolt, a wedge, or a fresh oak spoke? Set it on the anvil and I will tell you honestly whether it is worth saving."],"again":["That stage wagon outside still needs a clean iron band before Monday. You handy with a hammer?","Bring me clear steel bar if you find any east along the road. Bad iron cracks in the first frost."],"evening":["A wheelwright’s eyes are best in the dusk, when cherry-red steel tells you the exact heat to shrink a tire."],"rain":["Wet ash and wet oak smell like a timber yard after thaw. Step inside the smithy door if the squall hits."],"winter":["Half my January work is welding iron runner-shoes for logging sleighs that hit bare granite on the south bend."],"known":["Good eye on that stove-pipe wire behind the stable. Knew a copper pie-plate rig when I held one."],"trouble":["Somebody snuck three heavy shingle sleds past the back brush Thursday night. Left a bent strip of hammered stove-pipe wire right in the mud."],"about":["Aurore keeps the whole ridge fed and half the township honest. Do not tell her I said she burns the toast on Sundays.","My wife Thérèse runs the cedar shingle mill up on the east shelf and can spot a crooked saw-cut from forty yards."]},"people":"krell"},
  {"id":"duncan","name":"Duncan McAllister","sex":"m","age":68,"trade":"retired fire-ranger","looks":"faded green forest wool jacket, brass pocket compass on a leather thong, squinting bright eyes","temper":"wry","day":[[6,"tower-post","polishes brass mirror"],[10,"vane-bench","checks granite sightline"],[12,"inn","takes noon soup"],[14,"tower-post","watches south pines"],[18,"cookfire","smokes pipe"],[21,"cabin"]],"home":"cabin","lines":{"hello":["Ten years on the fire watch towers taught me one thing: sunlight travels faster than any horse on the king’s road, and never throws a shoe.","Mind the charcoal on my wing. The watch taught us a sign for smoke, a sign for water, a sign for a man over a cliff. Hot pea soup, now. How do you tell the next ridge you’ve got hot pea soup?","If you have a second pair of eyes, stand one hand on the mirror and the other at the granite sight-vane across the gravel. That is how a real flash carries."],"again":["Still clear south toward High Ridge Bay. Not a wisp of real smoke, only pine haze and somebody’s cheeky copper pie-plate.","Take a turn on the brass shutter if the sun is out. Keeps the hinges loose."],"evening":["Once the sun drops below the West Arm pines I hoist the amber beacon instead. Sailors and drivers both read a steady warm light."],"rain":["Cloudy days are the only holiday a mirror-man gets. Good afternoon to oil the shutter springs."],"winter":["Winter glare off snow makes a heliotrope blinding at four miles. Best signal weather of the whole year."],"known":["You should have seen that crooked pie-plate drop into the brush when we flashed \"Bailiff heading west.\" Finest piece of forest work since ninety-four."],"trouble":["Three Thursdays running, somebody flashed \"S-S-S\" from the south granite cut. Sent the patrol galloping east while mystery wagons rolled past our back fence."],"about":["Before signal cords ever came down 64, two mirrors and a sharp lookout could pass word from Chalk Hive to the French River in two minutes flat.","Aurore pretends she hates my \"P for pea-soup\" signal, yet she always puts an extra pot on when the mirror blinks."]},"people":"krell"},
  {"id":"nadine","name":"Nadine Bérubé","sex":"f","age":24,"craft":"freight clerk","looks":"ink-smudged cuffs, green wool shawl pinned with a brass clip, cedar clipboard tucked under one arm","temper":"brisk","day":[[7,"store","opens freight shutters"],[10,"gate-lantern","logs passing wagons"],[13,"store","tallies provision bins"],[16,"store-barrels","weighs cedar sacks"],[19,"inn","suppers with mother"],[21,"store"]],"home":"store","trade":{"sells":{"food":3,"oatcakes":2,"sugar":3,"ink":3,"peg":3,"oil":2},"buys":{"berries":4,"furs":5,"maple":5,"wood":5}},"lines":{"hello":["Provision Shed and the king’s road freight desk. Weigh your load, sign the slip, and keep your ink dry.","Every wagon between the southern farms and Lantern stops here for oats, axle grease or gossip. Usually all three. Only the gossip travels on a full stomach.","My mother handles the beds and the soup; I handle the ledger, the salt pork, and catching drivers who claim six barrels weigh four."],"again":["Need trail rations or ink for the road? Shelves are stocked fresh off Tuesday’s sleigh.","Keep an eye on the back fence if you walk past the stable. Somebody left muddy ruts there that never showed up on my weigh-sheet."],"evening":["Last tally goes in at seven. After that I bolt the provision bins and help Mother clear the soup bowls."],"rain":["Rain turns every waybill into damp blotting-paper. Step inside the dry counter before you unwrap anything."],"winter":["Winter freight runs twice as fast once the swamps freeze solid. My fingers go stiff tallying cedar bolts at dawn."],"known":["Three unpaid shingle loads finally accounted for, and my Thursday ledger is clean as snow. You have a seat at Mother’s table any evening."],"trouble":["Check my Thursday page if you have seen the ruts behind the stable. Whoever flashed Duncan’s tower was moving unlogged cedar shingles right under our noses."],"about":["Mother built this stopping-house out of pine cut right off this ridge when the king’s road was barely a winter blazed track.","Édouard runs the stage depot beside the inn and always leaves his mail pouch three minutes before the rain starts."]},"people":"krell"},
  {"id":"edouard","name":"Édouard Paquette","sex":"m","age":47,"craft":"stage driver","looks":"oiled canvas duster, brass bugle looped to his shoulder strap, gloved hands worn shiny from leather reins","temper":"steady","day":[[6,"depot","sorts mail pouches"],[9,"depot-hitch","harnesses lead team"],[12,"inn","takes noon bread"],[14,"depot","stamps stage tickets"],[17,"depot-bench","greases whiffletrees"],[21,"bunkhouse"]],"home":"bunkhouse","trade":{"sells":{"oil":2,"grease":2,"bannock":2,"oatcakes":2},"buys":{"wood":5,"furs":6,"maple":5}},"lines":{"hello":["The king’s road coach house. Four-horse run to Lantern at dawn, two-horse light cart north to Chalk Hive after dinner.","You can spot Duncan’s red lookout roof over the pines two miles before the grade flattens. Best milepost on the whole Shield.","Mail pouches stay under tarpaulin, passengers ride behind the boot, and nobody argues with the lead mare on a granite hill."],"again":["Road south is dry as ash today. Good footing for boots or iron tires.","If you are heading west to the king’s road, tell the fair-crew at Lantern I have their canvas twine on Tuesday’s box."],"evening":["Night mail waits for daylight now. Too many moose standing square in the cedar cuts after nine."],"rain":["Step under the depot roof while the squall blows east. Dry floorboards cost nothing."],"winter":["When snow packs three feet deep on 64 we swap the wheels for runners and beat the summer schedule by forty minutes."],"known":["Glad somebody put a stop to that Thursday fire-hoax. Half my horses spooked when the patrol galloped past at midnight."],"trouble":["Passed three heavy shingle sleighs with their lamps doused near the south bend last Thursday. Not a single bell on their collars."],"about":["Nadine keeps tighter hours than the high road clock at Sturgeon’s Gate.","Alcide forged every king-bolt on my three coaches and not one has ever sheared."]},"people":"krell"},
  {"id":"therese","name":"Thérèse Lavoie","sex":"f","age":54,"craft":"shingle sawyer","looks":"sawdust-speckled wool vest, leather wrist-guards, cedar pencil tucked behind one ear","temper":"keen","day":[[7,"mill-sawhorse","grades white cedar bolts"],[10,"mill-wood","bundles roof shakes"],[13,"yard-table","shares noon tea"],[15,"mill-sawhorse","files circular teeth"],[18,"house","suppers with Alcide"],[21,"house"]],"home":"house","trade":{"sells":{"wood":3,"peg":2,"wedge":3},"buys":{"berries":4,"maple":5,"charcoal":4}},"lines":{"hello":["High Ridge Cedar Shingle Mill. White swamp cedar split straight with the grain, dry enough to sing when you tap a bundle.","Half the roofs between here and the French River wear our ridge shingles, including the red cap on Duncan’s lookout tower.","Watch your boots around the saw-pit chips. Fresh cedar curls curl tight as watch-springs."],"again":["Need good cedar pegs or split wedges? Stack by the saw-horse is seasoned two summers.","Alcide says I spend more time sharpening saws than he spends pumping his bellows."],"evening":["Saw shuts down when the ridge shadow crosses the water trough. Nobody keeps all ten fingers cutting in dusk light."],"rain":["Wet cedar smells twice as sweet as dry, though it gums up a fine-tooth blade in ten minutes."],"winter":["Winter is when the sleds haul cedar bolts out of the frozen swamps before thaw softens the corduroy."],"known":["I knew those wide-kerf shingle curls behind the stable were not mine! Now the Lantern crew can pay their corduroy toll like everybody else."],"trouble":["Found coarse cedar shavings behind the freight stable after Thursday’s false alarm. My mill cuts a clean kerf; those came off a dull portable rig from down west."],"about":["Alcide and I built our house on the west lane with leftover mill culls and never had a drafty winter since.","Duncan helps me check the wind direction from his tower before we burn our bark-heap."]},"people":"krell"}
 ],
 jobs:[
  {"id":"daoust-ridge-waystation.false-smoke","giver":"duncan","title":"The False-Smoke Mirror","kind":"mystery","offer":"Three Thursdays. Three cries for help in smoke from the south granite cut. Off goes the patrol, east at a gallop. What slips past my back stable? Wagons. No marks. Check the midnight ruts behind the stable, ask Nadine inside the Provision Shed for Thursday’s ledger, then take what you find to Alcide at the forge. Quiet now.","ask":"Look into the fake smoke signal","steps":[{"do":"find","at":"daoust-ridge-waystation","x":18.8,"z":-14.2,"label":"Inspect the midnight ruts behind the stable","text":"Deep iron-tire ruts dodge the front drive through the brush. Pressed into the mud sit fresh cedar-shingle shavings and a bent strip of hammered stove-pipe wire.","log":"Found cedar-shingle shavings and bent stove-pipe wire in midnight ruts behind the stable."},{"do":"ask","who":"daoust-ridge-waystation.nadine","text":"Nadine flips straight to Thursday night and taps an ink smudge. “Three heavy loads rolled west toward Lantern ten minutes after the false smoke flash. Never stopped, never paid the road toll, never signed the book.”","log":"Nadine confirmed three unlogged shingle wagons slipped west during the false smoke alarm."},{"do":"ask","who":"daoust-ridge-waystation.alcide","text":"Alcide turns the bent wire under his thumb and snorts. “That is a copper pie-plate hanger hammered on a cold anvil. The Lantern shingle crew owes twelve weeks of corduroy toll and thought a fake bush-fire would keep the bailiff busy.”","log":"Alcide identified the wire as a copper pie-plate reflector rig used by the Lantern shingle crew."},{"do":"choose","text":"You know who flashed the fake fire alarm. Hand the shingle crew’s names to Nadine for the toll-keeper’s bounty, or flash Duncan’s cheeky \"Bailiff heading west\" warning from the granite sight-vane to scare them straight?","options":[{"say":"Give the shingle crew’s names to Nadine for the road-toll ledger","end":"shingle-reported","then":[{"do":"ask","who":"daoust-ridge-waystation.nadine","text":"Nadine dips her pen and enters every name in crisp black ink. “Twelve weeks of toll plus a fine for a false forest alarm. Mother owes you a warm bowl, and here is your coin.”","log":"Logged the Lantern shingle crew with Nadine Bérubé."}]},{"say":"Flash \"B = Bailiff heading west\" from the granite sight-vane instead","end":"shingle-warned","then":[{"do":"mend","good":{"oil":1},"at":"daoust-ridge-waystation","x":11.5,"z":4.9,"label":"Polish the sight-vane and flash \"B-B-B\" south","text":"You wipe the brass vane bright and snap three crisp bursts south over the pines. A panicky copper glint blinks back once from the far ridge and vanishes for good. Duncan claps his knee laughing.","log":"Flashed the bailiff warning south and scared the copper-plate lookouts off the ridge."}]}]}],"reward":{"gold":24,"sprucebeer":2,"peasoup":2},"after":"No more false smoke on the king’s road! Listen. Hear that? Nothing. Aurore’s guests are sleeping straight through the night. I’m getting quite good at it myself."},
  {"id":"daoust-ridge-waystation.axle-iron","giver":"alcide","title":"Wheel-Iron for the Lantern Stage","kind":"build","offer":"See the wheel out there? No, the other one. Lantern freight wagon shed its iron tyre on the granite cut this morning. I can shrink a new band on it before the driver finishes breakfast. Two steel bars, your hands on the pin, mine on the hammer. In the yard. Coin and a set of forge tools. Are you in?","ask":"Help Alcide shoe the freight wheel","steps":[{"do":"bring","good":"bar","n":2,"to":"daoust-ridge-waystation.alcide","text":"Alcide rings both steel bars against his anvil horn and nods. “Clean stock. No cold shuts in this lot. Meet me out by the wagon.”","log":"Delivered two steel bars to Alcide Lavoie."},{"do":"mend","good":{"wood":3,"peg":2},"at":"daoust-ridge-waystation","x":6.2,"z":-3.8,"label":"Set the heated iron tire and wedge the oak felloes","text":"You drive the fresh oak wedges tight and quench the smoking iron band with two buckets from the courtyard pump. Steam hisses white across the gravel and the wheel rings true as a bell.","log":"Pinned and shrunk the new iron tire onto the Lantern freight wagon."}],"reward":{"gold":20,"tools":1,"bannock":2},"after":"Give it a turn. Faster! See that rim? Straight as a flight line. It’ll roll all the way to Sturgeon’s Gate without a wobble. You’ve a good hand with a hammer."}
 ],
 race:"krell",
 roadside:true
},
{
 id:"windmill-carousel",
 size:"cluster",
 kind:"Wind carousel",
 on:"bush",
 wild:true,
 name:"The Windmill Carousel",
 x:42880,
 z:-15280,
 yaw:0,
 r:32,
 text:"A wooden carousel turns slowly among the highland pines, twelve painted mounts rising and dipping beneath faded bunting, with one striped zebra facing south.",
 sight:[
  [0,22,12],
  [-27,61,7]
 ],
 buildings:[],
 props:[
  {"id":"merry","type":"sign","custom":"carousel","x":0,"z":0,"a":0},
  {"id":"boulders","type":"stones","x":-3.2,"z":12.5,"a":0.4},
  {"id":"flag","type":"flag","x":-7.8,"z":4.8,"a":0,"colour":12876587},
  {"id":"fire","type":"fire","x":8.5,"z":2.5,"a":0},
  {"id":"kettle","type":"kettle","x":9.4,"z":1.2,"a":0},
  {"id":"bench","type":"bench","x":7.2,"z":5.8,"a":-0.7},
  {"id":"crates","type":"crates","x":10.2,"z":-1.8,"a":-0.25}
 ],
 paths:[
  [-9,20,-6.5,11,1.3],
  [-6.5,11,0,6.2,1.4],
  [0,6.2,0,4.2,1.4],
  [0,6.2,7.2,5.8,1.2]
 ],
 doings:[
  {"id":"ride","flag":"rode-zebra","lines":["The striped horse lifts smooth as a swell and swings you past the pines while the brass bell ticks.","Wind catches the top vane and speeds the turn for half a circle before settling back."]},
  {"id":"grease","do":"turn","x":5.8,"z":-1.2,"y":0.7,"label":"Oil the brass bearing pot","needs":"rode-zebra","shut":"Take a turn on the zebra first so you can hear which spoke needs tallow.","lines":["You give the grease cup half a turn. The soft wooden creak drops to a hum.","Fresh tallow slides into the hub. Minnie beams from beside her kettle."]}
 ],
 finds:[
  {"id":"paintbox","x":10.2,"z":-1.8,"y":0.75,"label":"Open the copper paintbox","text":"Three hog-bristle brushes, a jar of lampblack and a saucer of bone white, plus a pencil sketch of a zebra clipped from an old almanac. A copper of bearing grease sits in the corner.","give":{"grease":1}}
 ],
 people:[
  {"id":"minnie","name":"Minnie Snelgrove","sex":"f","age":64,"craft":"carousel keeper","looks":"bright knit shawl, paint specks on her knuckles, broad warm smile","temper":"cheerful","day":[[6,"bench","watches the turn"],[11,"kettle","brews tea"],[15,"bench","waves to riders"],[19,"fire","tends fire"]],"lines":{"hello":["Put your foot there. Feel the wind lift you? My husband saw a striped horse on a trader’s shield and carved that one from basswood. A whole winter deciding where the stripes go when they reach the belly.","Oh, it is lovely to have company up on the ridge. The paint came up so bright after last spring’s wash."],"again":["You came back for another turn! The breeze is steadier today than Tuesday.","I just warmed the kettle on the coals if you want to sit by the fire after."],"evening":["Wait till the lanterns catch on the brass poles. It looks like a little fairground all to itself out here."],"rain":["The roof keeps the saddles dry, and the rain makes the colours shine."],"winter":["Frost stiffens the grease a little, so we take it slow and enjoy the snow through the trees."],"known":["Your favourite mount is right at the front. Hop on whenever you like."],"trouble":["Oh dear, put that away. Nobody needs rough play near fresh varnish."],"about":["Folk ask why we set it up here instead of in town, and I always tell them the ridge gets a true west wind every afternoon.","Every spring I touch up the stripes with bone white and lampblack. Makes me glad just to look at them."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"pine-ballroom",
 household:{"size":"curio","why":"its dancers only come out on clear nights"},
 size:"stop",
 kind:"Woodland dance floor",
 on:"bush",
 name:"The Ballroom",
 x:-3011.44,
 z:11690.2,
 yaw:1.49838,
 r:40,
 sight:[
  [0,26,15]
 ],
 text:"Four tall pines hold a brass chandelier above a laid maple floor. An upright harp waits at the edge of the clearing.",
 buildings:[
  {"id":"shed","type":"hut","x":-11,"z":-8,"a":0.3,"name":"Instrument Shed","paint":5982778,"seed":32}
 ],
 props:[
  {"id":"floor","type":"sign","custom":"ballroom","x":0,"z":0,"a":0},
  {"id":"piano","type":"harp","x":0,"z":-7.4,"a":0},
  {"id":"post-sw","type":"lantern","x":-5.2,"z":8.2,"a":0},
  {"id":"post-se","type":"lantern","x":5.2,"z":8.2,"a":0},
  {"id":"coat-bench","type":"bench","x":-8.2,"z":1.5,"a":1.57},
  {"id":"punch-table","type":"table","x":8.2,"z":1.2,"a":-1.57},
  {"id":"sign","type":"sign","x":-4.5,"z":11.2,"a":0.1,"text":"CLEAR NIGHTS ONLY\nBOOTS WIPED"}
 ],
 paths:[
  [0,22,0,4.4,1.8],
  [-8.2,1.5,-6.4,1.5,1.2],
  [6.4,1.2,8.2,1.2,1.2]
 ],
 finds:[
  {"id":"card","x":0,"z":-6.6,"y":1.15,"label":"Read the card on the harp","text":"A dance card tied with faded ribbon. Four waltzes, two reels, and at the bottom: Partner needed for the eighth place. Clean boots. Two wax candles wait beside the keys.","give":{"oil":1}}
 ],
 people:[
  {"id":"beatrice","name":"Beatrice Cowl","sex":"f","age":54,"craft":"dance mistress","nightOnly":"clear","arrive":[-15,-9],"looks":"pressed dark wool skirt, white gloves, hair pinned high with cedar combs","temper":"formal","day":[[20,[6.8,-1.2],"calls sets"],[23,[6.8,1.6],"calls sets"],[2,"punch-table","tends punch"]],"home":"shed","lines":{"hello":["Good evening. Wipe your boots on the birch mat before stepping onto the maple. Pine pitch ruins the finish.","We are seven again tonight. You cannot turn a proper square with seven unless somebody holds a broom, and Mr. Finlay has refused the broom."],"again":["Much cleaner boots tonight. Third set starts as soon as the moon clears that tall hemlock.","We do not move indoors. A ceiling traps the candle smoke and shuts out the breeze."],"evening":["Candles are lit. Take the east corner if you know a left-hand star. If not, keep your shoulders square and we will steer you."],"rain":["The canvas is tied over the harp. Come back on a dry evening when the boards are not slick."],"winter":["We shovel the boards at four and scatter dry sawdust. Crisp weather makes for tidy turns."],"known":["Good, you are back. We left the songbook open on the harp bench for you."],"trouble":["The boy who tuned our harp walked south to a cliff and shouted a scale into it, then went back the next afternoon to hear if he had drifted flat."],"about":["A lumber clerk laid this maple for his sister’s wedding in ninety-three. The groom missed the barge, so the floor stayed.","Three summers later somebody rigged the brass chandelier from the four pines. Nobody claimed it, and everybody brings candles."]},"people":"elf"},
  {"id":"malcolm","name":"Malcolm Finlay","sex":"m","age":58,"craft":"fiddler","nightOnly":"clear","arrive":[15,-9],"looks":"rosin dust on his lapel, spectacles mended with wire, polished Sunday boots","temper":"cheerful","day":[[20,[-6.8,-1.2],"fiddles"],[23,[-6.8,1.6],"fiddles"],[2,"piano","tunes beside harp"]],"home":"shed","lines":{"hello":["Evening! Give the A-string three bars to warm up in the dew and she will sing like a lark.","I have played for weddings, harvest suppers and barge launches, and I would trade none of them for a clear night under these four pines."],"again":["Glad to see you back! Fresh tallow on the chandelier tonight, and the maple is fast under the heels."],"evening":["Listen once the breeze drops and the brass stops swaying. You can hear a waltz carry half a mile down the valley."],"rain":["Fiddle stays in its wool case in the wet, friend. Sit under the shed eaves with me and we will wait out the cloud."],"winter":["Fingerless mitts and a brisk reel! Nothing warms a January night faster than eight pairs of boots on maple."],"known":["Call any tune you favour! If I only know the first half, I will borrow the second half from a cousin and we will still land on the beat."],"trouble":["A fellow from Ash Isle stepped off the edge into a cedar bush last month, laughing all the way down, and still came back for the last waltz."],"about":["Four red pines, one chain apart. They grow half an inch every summer, so our lamp hangs a foot higher than it did when I first played here."]},"people":"elf"}
 ],
 doings:[
  {"id":"dance","label":"Take the eighth place","lines":["The fiddle lifts, the chandelier turns slowly overhead, and for four minutes the square has all eight."],"again":["Malcolm plays a faster reel this time. Across the square, Beatrice nods once."],"flag":"ballroom-eighth"},
  {"id":"play-piano","do":"play","x":0,"z":-6.6,"note":4,"label":"Try the harp","lines":["One warm chord rings into the quiet bush. B-flat sticks, then lifts by itself."],"night":["Beatrice calls from the floor: “B-flat is stuck again. Play round it.”"],"rain":["Rain drums on the grey canvas tied over the keys."]},
  {"id":"play-waltz","do":"play","x":1.4,"z":-6.6,"note":7,"label":"Play the midnight waltz","needs":"ballroom-eighth","shut":"Beatrice keeps the songbook tied shut until you have danced a set with them.","lines":["In G major the stuck key stays out of the way. Malcolm picks up the melody from the edge of the floor without looking over."],"again":["The waltz carries cleanly into the pines. A nighthawk answers high above the chandelier."]}
 ],
 race:"elf",
 roadside:true
},
{
 id:"mile-zero-quarry",
 size:"cluster",
 kind:"Granite quarry and derrick yard",
 on:"road",
 name:"Firstmark Quarry Yard",
 x:5122.73,
 z:-14553.42,
 yaw:-1.5559,
 r:34,
 text:"A fourteen-metre stiff-leg timber derrick towers above a stepped pink-granite quarry bench beside the North Shore high road, holding a four-ton dressed obelisk carved MARK ZREO over a stone sledge while three earlier botched milestones lean in disgrace along the drive.",
 sight:[
  [0,34,26],
  [-18,28,20],
  [18,28,20]
 ],
 beacons:[
  {"x":0,"z":-2,"y":15.2,"colour":16760404,"size":2.4,"night":true,"far":true}
 ],
 buildings:[
  {"id":"derrick","type":"depot","custom":"mile-zero-quarry-derrick","x":0,"z":-2,"a":0,"w":6.4,"d":6.4,"h":14,"name":"Firstmark Stiff-Leg Derrick","paint":8215612,"seed":171,"open":false},
  {"id":"shed","type":"hut","custom":"quarry-tool-shed","x":-10,"z":-0.6,"a":0.34,"w":5,"d":4.2,"h":2.5,"name":"Stonecutter’s Shed & Scale-House","paint":6187115,"seed":174,"open":true}
 ],
 props:[
  {"id":"yard","type":"table","custom":"mile-zero-quarry-yard","x":0,"z":0,"a":0,"fixed":true},
  {"id":"fire","type":"fire","x":-7.2,"z":4.4,"a":0},
  {"id":"bench","type":"bench","x":7.4,"z":1.8,"a":-0.45},
  {"type":"grindstone","x":-6.8,"z":2.4,"a":0.25},
  {"type":"woodpile","x":-13.2,"z":-3.8,"a":0.32},
  {"type":"lantern","x":4.4,"z":5.6,"a":0},
  {"type":"lantern","x":-4.6,"z":5.2,"a":0},
  {"type":"hitch","x":-4.2,"z":15,"a":0.1}
 ],
 paths:[
  [0,27,0,10.5,2.2],
  [0,10.5,-5.8,8.4,1.5],
  [-5.8,8.4,-8.4,2.2,1.3],
  [0,10.5,4.8,8.4,1.5],
  [4.8,8.4,4.4,3.2,1.3]
 ],
 doings:[
  {"id":"crank-derrick","do":"signal","x":3.1,"z":2.4,"reach":3.2,"sound":"wood","shared":true,"flag":"mile-zero-quarry.crank","label":"Crank the brass bull-gear on the Firstmark Derrick","lines":["Iron gears clatter as the twelve-metre boom groans round above the rails, hoisting the four-ton MARK ZREO obelisk into a slow dignified pendulum sway over the stone sledge.","Gédéon squints up from under his cap: \"Maybe if we turn her twenty degrees west the sun catches the E before the R, eh?\""],"rain":"Wet hemp groans over the iron sheaves while the four-ton typo swings slick and bright in the rain.","winter":"Frozen grease pops in the bull-gear and frost cascades off the iron chains as MARK ZREO swings clear of the rollers."},
  {"id":"blast-horn","do":"ring","x":5.2,"z":6.8,"reach":2.8,"sound":"horn","shared":true,"flag":"mile-zero-quarry.blast","label":"Blow the brass quarry blasting horn","lines":["A deep brass blast rolls across the high road, the red warning flag zips up the quarry pole, and a brisk puff of pink granite dust jumps cleanly out of the upper splitting seam!","Gédéon waves his red chalk stub at the settling rock-dust: \"Clean split! Now somebody check the spelling before we touch it with a point chisel!\""]},
  {"id":"read-botched","do":"read","x":-4.2,"z":10.8,"reach":3.2,"label":"Inspect the Hall of Botched Milestones","lines":["Three granite failures stand lined up along the drive in chronological disgrace: MRAK ZERO (cracked cleanly in half), MARK 00 (crossed out in red chalk: ONE TOO MANY), and a knee-high stub reading MARK Z... (BUDGET RAN OUT).","Hanging beside the fourth stone on the derrick is a slate reading DAYS SINCE LAST SPELLING MISTAKE: 0 (PREVIOUS RECORD: 3 DAYS)."]},
  {"id":"read-benchmark","do":"read","x":6.4,"z":11.4,"reach":3,"label":"Inspect the Crown Survey brass benchmark","lines":["A gleaming oiled naval-brass Crown Survey disk sits bolted dead level into the bare Shield granite outcrop, stamped NORTH SHORE BENCHMARK NO. 1.","A hand-painted cedar arrow right beside it reads: \"ACTUAL MARK ZERO -> 40 FEET EAST (IN THE DITCH) · DO NOT MOVE THIS BRASS DISK AGAIN.\""]}
 ],
 beasts:[
  {"kind":"horse","x":7.8,"z":6.2,"n":1}
 ],
 finds:[
  {"id":"quarry-square","x":-10.02,"z":-2.17,"y":0.92,"label":"Pick up Gédéon’s brass stonecutter square inside the Shed","text":"Beside a carefully chalked practice block spelling M-I-L-E Z-E-R-O rest a heavy oiled brass try-square, two forged iron splitting wedges, and three silver crowns wrapped in a wagon road voucher.","give":{"gold":3,"wedge":2}}
 ],
 people:[
  {"id":"gedeon","name":"Gédéon Brassard","sex":"m","age":58,"craft":"master quarryman","looks":"white granite dust in his eyebrows, leather knee-pads, stub of red chalk behind one ear","temper":"gruff","day":[[6,[3.8,4.2],"oils derrick windlass gears"],[10,[-4.2,8.6],"chalks spelling guidelines on granite"],[14,[5.2,8.8],"checks brass survey benchmark"],[18,"bench","sharpens point chisels"],[21,"home"]],"home":"shed","lines":{"hello":["Mind your hat under the boom! That is four tons of pink Shield granite hanging up there, and yes, I already know the E and the R swapped seats!","Turn that brass windlass. Give the stone a swing over the sledge. Four tries at two words. Three stones in the ditch. Fourth one up there with the E and the R round backwards."],"again":["Back to check if we learned how to spell zero? Step inside the shed; I nailed a chart on the wall in letters six inches tall so nobody blames the chisel again.","Sound the brass quarry horn if you want to see the upper granite seam breathe. Just keep clear of the ditch forty feet east where actual Firstmark sits."],"evening":["Dusk hides a bad letter better than limewash. Still, I leave the lantern lit so no teamster backs a wagon into Mark Double-Zero."],"rain":["Rain washes off my red chalk lines in two minutes flat, which is how we ended up with Mrak Zero in the first place."],"winter":["Frost opens granite better than a gang of men. Saves me half a day with the wedges, provided I get here before the sun does."],"known":["Steady hand on that bull-gear! If you can spell four letters straight without blinking, I have a mallet with your name on it."],"trouble":["Put that iron down before you chip dressed granite!","Step away from the powder kegs and the derrick cables!"],"about":["The Crown surveyor bolted his little brass disk forty feet east in an alder ditch and told me to dress a monument beside the road. Still waiting on the spelling committee.","My shed has eighteen tempered chisels, a hanging brass stone-scale, and a wall chart written so plain even a high road inspector could follow it."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"escarpment-signal-tower",
 size:"camp",
 kind:"Two-storey semaphore tower",
 on:"road",
 name:"Escarpment Signal Tower",
 x:32953.89,
 z:-9171.75,
 yaw:1.00336,
 r:34,
 text:"A twenty-one-metre timber semaphore and heliograph tower perched on the bare pink-granite brow above the king’s road and Lake Nipissing, with twin red-and-white blades, stove smoke curling from its upper watch-hood, and a brass azimuth table lined up on real open-water harbours.",
 sight:[
  [0,34,16],
  [-18,26,14],
  [18,26,14],
  [0,16,12]
 ],
 beacons:[
  {"x":0,"z":0,"y":27.4,"colour":16761436,"size":3.2,"night":true,"far":true}
 ],
 buildings:[
  {"id":"tower","type":"lookout","custom":"escarpment-tower","x":0,"z":0,"a":0,"w":5,"d":5,"h":21,"name":"Escarpment Signal Tower","paint":9058347,"seed":151},
  {"id":"hut","type":"hut","custom":"escarpment-signal-shack","x":-9.2,"z":-1.6,"a":0.45,"w":4.4,"d":4,"h":2.55,"name":"Signalman’s Optics Booth","paint":15525332,"seed":152,"open":true}
 ],
 props:[
  {"id":"yard","type":"table","custom":"escarpment-yard","x":0,"z":0,"a":0,"fixed":true},
  {"id":"fire","type":"fire","x":-5.6,"z":5.8,"a":0},
  {"id":"bench","type":"bench","x":7.2,"z":4.4,"a":-0.35},
  {"type":"woodpile","x":-12.4,"z":-3.4,"a":0.35},
  {"type":"lantern","x":2.6,"z":5.8,"a":0},
  {"type":"lantern","x":-4.2,"z":2.8,"a":0},
  {"type":"hitch","x":-4.6,"z":18.6,"a":0.12}
 ],
 paths:[
  [0,31,0,5.2,1.6],
  [0,7.4,-7.8,1.2,1.2],
  [0,6.2,6.6,4.4,1.1]
 ],
 doings:[
  {"id":"aim-azimuth","do":"signal","x":-1.18,"z":0.88,"y":21,"reach":3.2,"sound":"wood","shared":true,"flag":"escarpment-signal-tower.bearing","label":"Swing the red azimuth & semaphore lever","lines":["Iron rods clank up the timber shaft as the twin red-and-white blades tilt into a fresh code and the brass alidade clicks onto the next real lake bearing: Drowned Reach and the Manitou Islands at 239 degrees.","You haul the notched quadrant lever forward. The semaphore arms shift cleanly against the sky while the brass heliograph mirror locks straight onto Lothalen and Callander Bay at 152 degrees.","Steel cables hum in the wind as the brass sightline swings cleanly across the engraved rose toward Valnairia at 201 degrees and the Carrying Divide at 124 degrees."],"rain":"Wet iron clicks solidly into the quadrant notch while the red semaphore blades slice through the drizzle.","winter":"Frost flakes off the iron linkages as the semaphore arms swing crisp and bright above the snowy escarpment."},
  {"id":"flash-heliograph","do":"signal","x":1.18,"z":0.88,"y":21,"reach":3.2,"sound":"bell","shared":true,"flag":"escarpment-signal-tower.flash","label":"Work the twin levers & flash the brass heliograph","pair":{"kind":"heliograph","wait":10,"reach":12,"leave":12,"resident":"evariste","residentName":"Évariste Lépine","verb":"Hold the brass azimuth sight with","solo":"Work the twin signal levers with Évariste","secs":10},"lines":["One hand steadies the brass alidade while the other snaps the Venetian shutter open in crisp bursts. A bright golden shaft leaps out across Lake Nipissing, and a beat later a warm harbour light blinks back cleanly from the far horizon!","Dot, dash, dot! The silvered mirror catches the high ridge light and sends a dazzling wink straight down the bearing until a distant shore lantern answers twice across twelve kilometres of water."],"rain":"You switch from sun-mirror to the glowing oil-lamp shutter; warm amber pulses reach out through the mist until a distant shore beacon blinks steadily back.","winter":"In the crisp winter glare the brass mirror flashes sharp as lightning, drawing an instant double-blink from the distant icy harbour."},
  {"id":"read-azimuth","do":"read","x":0,"z":0.72,"y":21,"reach":2.8,"label":"Read the engraved brass azimuth sight-table","lines":["Deep-cut lettering circles the weathered brass compass rose: WHITE STAIR & MANITOU 239 DEG (12 KM) · BELLSOUND & CALLANDER BAY 152 DEG (12 KM) · PINEFAST 201 DEG (20 KM) · THE CARRY DIVIDE 124 DEG (10 KM) · CORVENNE HARBOUR 245 DEG (2.5 KM).","A scratched pencil note on the watch-hood sill adds: “Two hands make clean code: one holds the red aiming lever steady while the other snaps the brass shutter.”"]},
  {"id":"flash-piepan","do":"signal","x":2.4,"z":11.2,"reach":2.8,"sound":"bell","shared":true,"flag":"escarpment-signal-tower.piepan","label":"Flash the practice brass mirror at the copper pie-pan","lines":["You tilt the brass practice mirror on its cedar tripod. A bright sunbeam spears across the gravel and smacks the copper pie-pan dead centre, rattling the nail with a proud kitchen clang!","A chalk tally board beside the drive already credits Évariste’s wife with one confirmed reply by pie-pan."]},
  {"id":"read-replies","do":"read","x":-2.6,"z":11.2,"reach":2.8,"label":"Read old Confirmed Signal Replies board","lines":["Neat white chalk lists every flash answered from the ridge this season: CORVENNE HARBOUR 142, SUN OFF A COW’S BELL 19, LAKE SERPENT (CEDAR LOG) 7, MY WIFE WITH A PIE PAN 1."]},
  {"id":"ground-bell","do":"signal","x":3.2,"z":4.2,"reach":2.6,"sound":"bell","shared":true,"flag":"escarpment-signal-tower.bell","label":"Pull the relay bell lanyard at the tower foot","lines":["A clear brass clang rings across the pink granite ridge and the tall red-and-white semaphore blades dip once overhead to show the cables run free.","The relay bell answers sharp and bright from under its cedar hood while the iron counterweights shift gently inside the timber shaft."]}
 ],
 beasts:[
  {"kind":"dog","x":-3.8,"z":4.2,"n":1}
 ],
 finds:[
  {"id":"heliograph-case","x":-9.2,"z":-2,"y":0.72,"label":"Open Évariste’s cedar signal case inside the Watch-Hut","text":"Inside a felt-lined cedar box rest spare ruby semaphore lenses, a brass bearing card, two flasks of fine lamp oil, and three silver crowns wrapped in a High-Anchor Harbour signal voucher.","give":{"gold":3,"oil":2}}
 ],
 people:[
  {"id":"evariste","name":"Évariste Lépine","sex":"m","age":56,"craft":"escarpment signalman","looks":"brass spyglass tucked in his wool coat, grey moustache, weathered red wagon road cap","temper":"warm","day":[[6,[3.4,4.8],"checks semaphore cables"],[10,[4.8,5.2],"polishes brass mirror lenses"],[14,[-5,4.6],"tends watch stove and signal flags"],[18,"bench","watches dusk harbour beacons"],[21,"home"]],"home":"hut","lines":{"hello":["Climb right up those cedar stairs, friend! From twenty-seven metres on this granite brow you can sight straight across Lake Nipissing to Drowned Reach and Callander Bay.","That brass azimuth table up top is engraved to the tenth of a degree. Swing the red lever to pick a harbour, then work the shutter lever with a partner, or call me up and I will hold the sight for you!","Nothing beats watching a distant harbour light blink back twelve kilometres across open water when two hands catch the sun just right."],"again":["Back up on the escarpment brow? Stove is drawing sweet in the watch-hood and the semaphore cables are oiled fresh this morning.","Try dialing 152 degrees for Lothalen or 239 for Drowned Reach; the mirror catches best when the sun sits clean above the pines."],"evening":["Once dusk settles over High-Anchor we light the high mast lantern so every captain out on Nipissing knows the ridge is awake."],"rain":["Cloud hides the sun-mirror, yet my watch-hood oil lamp still punches straight through the squall when you work the shutter."],"winter":["January frost makes the brass table shine like gold and the lake glare carries a mirror flash twenty miles clean."],"known":["Good pair of hands at the twin levers! Harbour masters down at Lothalen still ask who sent such a crisp steady code."],"trouble":["Easy with that iron near my semaphore cables! Put it away!","Step back from the tower footing right now!"],"about":["Every galley captain from High-Anchor to Valnairia checks my two red-and-white blades before crossing the open reach.","Step inside my Watch-Hut anytime you want a roof out of the ridge wind; there is always dry cedar beside the stove."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"highway-69-toll-arch",
 size:"cluster",
 kind:"Granite toll-arch and weighbridge",
 on:"road",
 name:"The Stone Toll-Arch & Gravity-Wagon Scale",
 x:41961.39,
 z:17075.24,
 yaw:1.52827,
 r:32,
 text:"A towering coursed granite bridge-toll arch straddles a gravel weigh-lane beside the king’s road with a striped wooden boom, a creaking oak weighbridge counterbalanced by a chained one-ton test boulder, and a dry-stone weigh-alcove still collecting a penny for a bridge moved ten miles south in old.",
 sight:[
  [0,10,16],
  [0,-10,14],
  [8,8,14],
  [-8,4,14]
 ],
 beacons:[
  {"x":0,"z":-2.5,"y":7.6,"colour":16758872,"size":2,"night":true,"far":true}
 ],
 buildings:[
  {"id":"arch","type":"depot","custom":"toll-arch-monument","x":0,"z":-2.5,"a":0,"w":8.6,"d":3.4,"h":7.4,"name":"County Bridge Toll-Arch & Scale","paint":12168353,"seed":191,"open":false},
  {"id":"alcove","type":"hut","custom":"toll-arch-alcove","x":-7.8,"z":2.2,"a":1.5708,"w":4.6,"d":4.2,"h":2.65,"name":"Dry-Stone Toll-Keeper’s Alcove","paint":11839388,"seed":192,"open":true}
 ],
 props:[
  {"id":"yard","type":"table","custom":"toll-arch-yard","x":0,"z":0,"a":0,"fixed":true},
  {"id":"bench","type":"bench","x":4.8,"z":2.2,"a":-1.1},
  {"type":"lantern","x":-6.2,"z":5.8,"a":0},
  {"type":"lantern","x":4.4,"z":4.2,"a":0},
  {"type":"hitch","x":8.2,"z":4.6,"a":-0.3}
 ],
 paths:[
  [0,14,0,-10,3.2],
  [-5.5,2.2,0,2.2,1.8],
  [-4.4,4.6,0,4.6,1.5],
  [6.8,7.8,2,8.2,1.6]
 ],
 finds:[
  {"id":"unissued-toll-tokens","x":-8.2,"z":0.9,"y":1.25,"label":"Check behind Drawer old in the toll-token cabinet","text":"Behind twenty-four cubbies of untouched brass penny-toll tokens sit four silver crowns, a waxed brass plumb weight, and a neatly folded receipt marked PAID IN FULL (NO BRIDGE).","give":{"gold":4,"tools":1,"oil":1}}
 ],
 doings:[
  {"id":"weigh-yourself","do":"measure","x":0,"z":-2.5,"reach":3.6,"sound":"bell","shared":true,"flag":"highway-69-toll-arch.weigh","label":"Step onto the oak gravity-wagon weighbridge","lines":["Oak planks groan under your boots as the overhead iron balance beam tips, the chained one-ton test boulder swings softly off the east pier, and the brass toll bell clangs once over the empty high road.","The iron pointer settles squarely on TWO HUNDREDWEIGHT AND CHANGE, ONE PENNY OWING FOR A BRIDGE TEN MILES SOUTH."],"rain":"Rainwater streams off the chained one-ton test boulder while the wet oak weighbridge dips with a muffled groan and a clear brass clang.","winter":"Frost snaps off the balance-beam pivot while the one-ton granite counterweight rocks gently through the drifting snow."},
  {"id":"drop-toll-boom","do":"signal","x":-2.15,"z":-0.85,"reach":3.4,"sound":"bell","shared":true,"flag":"highway-69-toll-arch.boom","label":"Crank the red-and-white striped toll boom","lines":["Cast-iron counterweight gears click briskly as the striped wooden boom drops level across the gravel weigh-lane, holding back zero wagons with full county authority.","Far up the empty stretch of the king’s road, a crow declines to pay the penny and flies straight over the granite keystone."]},
  {"id":"read-toll-ledger","do":"read","x":-4.4,"z":4.6,"reach":3.2,"label":"Read the king’s road chalk toll ledger","lines":["Neat white chalk totals the entire season: WAGONS TOLLED THIS YEAR: 2 (BOTH WERE ME). LAST ACTUAL BRIDGE CROSSING: MAY old.","Below it in careful capitals: STEP ON THE WEIGHBRIDGE TO RING THE BELL."]},
  {"id":"test-boot-scale","do":"measure","x":-6.6,"z":2.5,"reach":3,"sound":"bell","shared":true,"flag":"highway-69-toll-arch.boot-scale","label":"Weigh your boots in the hanging brass alcove pan","lines":["Three brass chains chime as the giant hanging scale-pan dips under your pack, wobbles twice, and settles to the nearest half-ounce of wet Nipissing mud.","The framed old Bridge Tariff beside the stone wall certifies that heavy boots are weighed free of charge."]}
 ],
 people:[
  {"id":"ovide","name":"Ovide Lajeunesse","sex":"m","age":64,"craft":"retired county weighmaster","looks":"green celluloid clerk visor, brass penny-changer clipped to his waistcoat, pockets clinking with unissued old toll tokens","temper":"stubborn","day":[[6,[-2.6,2.2],"greases striped toll boom"],[10,[-2.5,4.8],"chalks the king’s road toll ledger"],[14,[3.6,1.6],"checks chained one-ton test boulder"],[18,"bench","watches empty high road for wagons"],[21,"home"]],"home":"alcove","lines":{"hello":["Whoa there, exact penny ready! Yes, the county bridge moved ten miles south in old, but the granite arch stayed put and nobody sent me a letter cancelling the toll.","Step onto the oak weighbridge if you want a certified tare weight. The chained one-ton test boulder on the east pier never lies, except in a brisk crosswind."],"again":["Two wagons tolled this year and both of them were my own buckboard coming back from Crown Shore. Still counts on the ledger if I pay myself.","Drop your boots in the hanging brass scale-pan inside my stone alcove. Heavy Nipissing mud is weighed free of charge under Article Five."],"evening":["Carriage lanterns go up at dusk whether a wagon shows or not. A county road board inspector could ride by any decade now."],"rain":["Wet oak adds four pounds to the weighbridge deck. I subtract a half-penny in my head so nobody gets cheated."],"winter":["Snow drifts right under the arch, which saves me lowering the striped boom until April."],"known":["Ah, my finest repeat customer! Pull the boom lever if you like; you have already paid enough mud to cross three imaginary bridges."],"trouble":["Hold on now! Put that iron down before you chip old keystone!","Nobody shoots at a county weighmaster while the boom is down!"],"about":["Got twenty-four pigeonholes of gleaming brass penny-tokens sitting inside the alcove. Any week now the county will remember where they left the bridge.","Folks heading up the king’s road swear a beaver stacked timber cleaner than our road gang. Wait till they see my chained one-ton granite boulder."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"wasi-crossing",
 size:"village",
 kind:"High road roadhouse and gorge crossing",
 on:"road",
 name:"Wasi Crossing",
 x:42559.93,
 z:7163.28,
 yaw:1.58292,
 r:68,
 text:"A tall timber bell-tower rises off a bare granite knoll beside the king’s road, marking the last warm hearth and shoeing forge before the Wasi gorge grade. Down the western terrace, the saw mill straddles a foaming granite mill-race and timber gorge bridge while freight teams crowd the weighbridge in the turnout yard.",
 buildings:[
  {"id":"inn","type":"inn","x":16,"z":8,"a":1.52,"name":"The Cedar Hearth Roadhouse","paint":4942679,"style":1,"ridge":2.9,"seed":61,"open":true},
  {"id":"depot","type":"depot","x":26,"z":-7,"a":1.55,"name":"Wasi Freight & Scale Office","paint":10174000,"style":0,"ridge":2.3,"seed":63,"open":true},
  {"id":"store","type":"store","x":23,"z":22,"a":2.1,"name":"Marcotte Feed, Flour & Harness","paint":14727534,"style":2,"ridge":2.5,"seed":67,"open":true},
  {"id":"smithy","type":"smithy","x":-4,"z":19,"a":2.45,"name":"Gorge Iron & Shoeing Forge","paint":10834755,"style":1,"ridge":2.1,"seed":71,"open":true},
  {"id":"mill","type":"mill","x":-19.5,"z":-5.8,"a":1.5,"name":"Wasi Flume & Saw Mill","paint":6256517,"style":2,"ridge":3.1,"seed":73,"open":true,"yard":false},
  {"id":"tower","type":"lookout","x":10,"z":-10,"a":1.57,"w":3.6,"d":3.6,"h":10.4,"ridge":1.9,"name":"Wasi Gorge Bell-Tower","paint":10174000,"seed":79,"open":false},
  {"id":"barn","type":"barn","x":-14,"z":-25,"a":0.1,"name":"Crossing Team Barn","paint":10174000,"style":0,"ridge":3.6,"seed":83,"open":false,"yard":false},
  {"id":"stable","type":"stable","x":21,"z":-24,"a":0.15,"name":"The king’s road Relay Stable","paint":4942679,"style":1,"ridge":2.8,"seed":89,"open":false},
  {"id":"bunkhouse","type":"bunkhouse","x":-15,"z":7.5,"a":1.52,"name":"Teamsters’ Bunkhouse","paint":9809596,"style":2,"ridge":2.1,"seed":97,"open":false},
  {"id":"cookhouse","type":"cookhouse","x":7,"z":27,"a":0.05,"name":"Roadhouse Bake-Kitchen","paint":15787470,"style":1,"ridge":2.2,"seed":101,"open":false},
  {"id":"house1","type":"house","x":4,"z":-27,"a":-0.15,"name":"Bracken House","paint":9809596,"style":0,"ridge":2.7,"seed":103,"open":false},
  {"id":"cabin1","type":"cabin","x":-24,"z":18,"a":0.95,"name":"Tierney Cottage","paint":14727534,"style":2,"ridge":2,"seed":107,"open":false},
  {"id":"icehouse","type":"icehouse","x":-29,"z":-21,"a":1.25,"name":"Gorge Ice & Chute Shed","paint":4942679,"style":0,"ridge":1.9,"seed":109,"open":false,"yard":false},
  {"id":"cellar","type":"cellar","x":-14,"z":28,"a":0.15,"name":"Roadhouse Root Cellar","paint":13750728,"style":0,"ridge":1.1,"seed":113,"open":false}
 ],
 props:[
  {"id":"gorge-race","type":"sledge","custom":"wasi-mill-gorge","x":-19,"z":-12.8,"a":1.45,"fixed":true},
  {"id":"weigh-scale","type":"cart","custom":"wasi-weigh-wagon","x":33.5,"z":0.8,"a":3.08,"fixed":true},
  {"id":"road-sign","type":"sign","x":39.5,"z":-15,"a":1.4,"fixed":true,"text":"WASI CROSSING\nFEED · FORGE · ROOMS"},
  {"id":"scale-sign","type":"sign","x":32.2,"z":-11.8,"a":1.55,"fixed":true,"text":"WASI FREIGHT SCALE\nHONEST WEIGHT"},
  {"id":"bell-post","type":"lantern","x":13.8,"z":-10.2,"a":0,"fixed":true},
  {"id":"hitch1","type":"hitch","x":25.5,"z":12,"a":1.55},
  {"id":"hitch2","type":"hitch","x":31.5,"z":-13.5,"a":1.55},
  {"id":"trough1","type":"trough","x":25,"z":-18.5,"a":0.15},
  {"id":"trough2","type":"trough","x":27,"z":13.5,"a":1.55},
  {"id":"cart1","type":"cart","x":34,"z":12.5,"a":-0.35},
  {"id":"cart2","type":"cart","x":2.5,"z":-2.5,"a":0.55},
  {"id":"sledge1","type":"sledge","x":-16,"z":-19.5,"a":0.25},
  {"id":"crates1","type":"crates","x":31,"z":15.5,"a":-0.2},
  {"id":"barrels1","type":"barrels","x":30.5,"z":-10.8,"a":0},
  {"id":"barrels2","type":"barrels","x":-10,"z":11.5,"a":0.2},
  {"id":"bench1","type":"bench","x":23.2,"z":2.5,"a":1.55},
  {"id":"bench2","type":"bench","x":15,"z":-7.5,"a":1.2},
  {"id":"table1","type":"table","x":12,"z":19.5,"a":0.2},
  {"id":"grindstone1","type":"grindstone","x":2.2,"z":14.2,"a":-0.3},
  {"id":"sawhorse1","type":"sawhorse","x":-10.5,"z":-5.2,"a":0.35},
  {"id":"woodpile1","type":"woodpile","x":-13,"z":0,"a":1.5},
  {"id":"woodpile2","type":"woodpile","x":10.5,"z":22.5,"a":0.1},
  {"id":"woodpile3","type":"woodpile","x":-8,"z":22,"a":0.4},
  {"id":"well","type":"well","x":6.5,"z":5.5,"a":0},
  {"id":"fire","type":"fire","x":4.5,"z":1.2,"a":0},
  {"id":"garden1","type":"garden","x":-1,"z":27,"a":0},
  {"id":"washing1","type":"washing","x":5.5,"z":16.5,"a":0.18},
  {"id":"washing2","type":"washing","x":11,"z":-21,"a":0.22},
  {"id":"flag","type":"flag","x":15,"z":-13.5,"a":0},
  {"type":"lantern","x":35.5,"z":-13,"a":0},
  {"type":"lantern","x":35.5,"z":17,"a":0},
  {"type":"lantern","x":23.5,"z":11.5,"a":0},
  {"type":"lantern","x":1.5,"z":12.5,"a":0},
  {"type":"lantern","x":-12.5,"z":-8.5,"a":0},
  {"type":"fence","x":-26,"z":-31,"to":[25,-31]},
  {"type":"fence","x":-29,"z":23,"to":[-22,31]}
 ],
 doings:[
  {"id":"gorge-bell","do":"ring","x":13.8,"z":-10.2,"reach":3.6,"sound":"bell-ship","flag":"wasi-bell-rung","shared":true,"label":"Pull the Wasi Gorge bell-rope","lines":["A heavy bronze note rolls out across the king’s road and bounces back two seconds later off the Wasi granite gorge.","Orville tips his cap from the scale porch: \"Clear as November frost! Every teamster from Crown Shore heard that one.\""]},
  {"id":"check-scale","do":"measure","x":35.2,"z":1.2,"reach":3.4,"label":"Check the Wasi freight weighbridge","lines":["The brass steelyard clicks twice, hesitates at a fresh file mark under the poise-weight, then settles honest.","Orville glares straight at Mercier: \"See that? Honest hay, honest iron, and eighty pounds missing only when your buggy stops by.\""]},
  {"id":"hearth-bench","do":"rest","x":23.2,"z":2.5,"reach":3,"label":"Sit on the Cedar Hearth porch bench","lines":["Woodsmoke, hot pea soup and dry cedar shavings drift off the roadhouse verandah while wind hums through the bell-tower stays.","Eileen calls out from the doorway: \"Rest your boots a minute, friend. The grade south of here is no joke.\""]},
  {"id":"gorge-wind","do":"listen","x":-14.5,"z":-9.5,"reach":3.6,"label":"Watch the Wasi mill-race and gorge drop","lines":["Cold water spills off the mossy timber flume into the turning oak waterwheel and tumbles down the granite cascade under the bridge.","Spray mist chills the saw-shed wall while the gorge thunder carries clean up to the bell-tower."]}
 ],
 paths:[
  [45,-18,30,-14,3],
  [30,-14,31.3,-7,2.8],
  [31.3,-7,27,4,2.8],
  [27,4,30,16,2.8],
  [30,16,45,16,3],
  [27,4,22.5,8.3,3],
  [30,16,28.4,18.8,2.6],
  [30,-14,21,-18,2.2],
  [21,-18,14,-13,2],
  [14,-13,6,-22,1.8],
  [6,-22,-10,-20,2],
  [22.5,8.3,8,12,2.6],
  [8,12,-1.5,15.5,2.4],
  [-1.5,15.5,-9,5,2.2],
  [-9,5,-14.5,-5.5,2.4],
  [-14.5,-5.5,-10,-19,2],
  [8,12,7,22,1.8],
  [-1.5,15.5,-14,24,1.8],
  [-9,5,-19,14,1.6]
 ],
 beasts:[
  {"kind":"horse","x":30,"z":-23,"n":2},
  {"kind":"horse","x":34.2,"z":-5.5,"n":2},
  {"kind":"horse","x":29,"z":9,"n":2},
  {"kind":"ox","x":-6,"z":-22,"n":2},
  {"kind":"dog","x":21,"z":5,"n":1},
  {"kind":"dog","x":28,"z":11,"n":1},
  {"kind":"dog","x":-3,"z":11,"n":1},
  {"kind":"hen","x":4,"z":22,"n":5},
  {"kind":"cat","x":19,"z":11,"n":1}
 ],
 finds:[
  {"id":"mile-tin","x":13,"z":-12.5,"y":0.6,"label":"Check the bell-tower watch copper","text":"Tucked behind a weathered timber brace: three dry matches, a brass tally-token from the old Nipissing stage line, and two silver coins.","give":{"gold":4,"oil":1}},
  {"id":"forge-roll","x":-1.2,"z":21.5,"y":0.6,"label":"Look inside the forge cooling keg","text":"An oiled rag wrapped around two hand-forged horseshoe wedges and a small leather pouch of boot grease.","give":{"wedge":2,"grease":1}}
 ],
 people:[
  {"id":"eileen","name":"Eileen Bracken","sex":"f","age":53,"craft":"roadhouse innkeeper","looks":"iron-grey hair pinned neat, deep green wool shawl, brass ledger key at her belt","temper":"steady","day":[[6,"bench1","sweeps inn verandah"],[10,"inn","tends roadhouse hearth"],[15,"table1","sorts kitchen stores"],[19,"inn","pours supper bowls"],[22,"home"]],"home":"inn","trade":{"sells":{"stew":3,"tourtiere":4,"peasoup":2,"sprucebeer":2,"oatcakes":2},"buys":{"meat":2,"fish":2,"berries":2}},"lines":{"hello":["Pull your boots off the gravel and come in out of the wind. Soup kettle never goes cold at Wasi Crossing.","My husband built this roadhouse out of squared pine when the king’s road was still mud and corduroy. I am not handing it over to a Crown Shore timber clerk in gaiters.","If you heard the gorge bell ring without a hand on the rope, that was just the west wind off the falls."],"again":["Back off the high road again? Good. The stew has more turnip and less water than yesterday.","Tell me if you spotted Mercier still arguing by our freight scale. That syndicate agent has been nosing round all week."],"evening":["Lanterns go up on the turnout posts at dusk so the freight wagons do not miss the grade in the dark."],"rain":["Wet gravel on the Wasi hill turns a four-horse team into a prayer meeting. Half the drivers end up at my hearth till morning."],"winter":["Come January the frost pops the cedar nails like pistol shots, and every sleigh on the north road smells our pea soup half a mile out."],"known":["Always a warm bowl and a dry peg by the stove for you, friend. You have done right by this crossing."],"trouble":["Put that iron away right now! My porch is a roadhouse, not a bush-camp tavern!","Take that nonsense back onto the high road before I fetch Calum with a red-hot bar!"],"about":["Orville has watched that bell-tower since eighty-six; he knows every wagon axle on the king’s road by its squeak.","Sylvie keeps our feed loft honest even when the wholesale wagons try to starve us out."]},"people":"human"},
  {"id":"calum","name":"Calum Tierney","sex":"m","age":47,"craft":"blacksmith","looks":"soot-dark forearms, wide leather apron, burnt flannel sleeves rolled past the elbow","temper":"gruff","day":[[6,"grindstone1","dresses iron wedges"],[10,"grindstone1","hammers wagon tires"],[14,"smithy","forges horse shoes"],[19,"fire","drinks spruce beer"],[21,"home"]],"home":"smithy","trade":{"sells":{"wedge":3,"bar":6,"tools":6,"peg":1},"buys":{"ore":3,"charcoal":2,"wood":1}},"lines":{"hello":["Stand left of the doorway unless you fancy hot scale down your collar.","Every team coming up out of Wasi gorge throws a shoe on bare granite sooner or later. Keeps my bellows fat.","Good charcoal and clean iron bar, that is all a crossing forge asks for."],"again":["Brought iron ore or just warming your knuckles by my slack-tub?","Damien chipped another cant-hook on hemlock knots. Third one since Tuesday."],"evening":["Coke bed dies down slow. Best light in the village is a cooling forge against purple granite."],"rain":["Rain hissing off a copper forge roof sounds like a whole camp frying bacon."],"winter":["In minus thirty you warm the anvil face with a glowing bar first, or cold iron snaps like glass."],"known":["Your gear holds an edge. Tell me if a wheel rim starts rattling on you."],"trouble":["I have a four-pound rounding hammer in my right hand. Think twice!","Step out of my forge before you learn how fast hot iron moves!"],"about":["Eileen stood down two road gang land-men in ninety-one with nothing but a broom and a tax receipt. My money is on her again.","Gideon has a calm hand with nervous Percherons, which saves my shins half the week."]},"people":"human"},
  {"id":"sylvie","name":"Sylvie Marcotte","sex":"f","age":36,"craft":"storekeeper","looks":"dark braid looped with red ribbon, chalk pencil tucked behind her ear, neat linen apron","temper":"brisk","day":[[6,"crates1","counts grain sacks"],[10,"crates1","weighs oat sacks"],[14,"store","keeps feed counter"],[18,"bench1","tallies freight bills"],[21,"home"]],"home":"store","trade":{"sells":{"grain":2,"bannock":2,"oil":3,"cloth":4,"leather":4},"buys":{"furs":5,"maple":3,"berries":2}},"lines":{"hello":["Oats, lamp oil, stitched breeching straps, and dry bannock for the road. Step right inside.","That timber syndicate thinks if they dry up our flour wagon we will fold before snow flies. They do not know Eileen Bracken.","Clean maple sugar or winter furs? Lay them on the pine counter and I will weigh them straight."],"again":["Need another sack of grain before the grade, or checking my harness pegs?","My pencil is sharp and my shelves are full, no thanks to the capital buyers."],"evening":["One last sack of oats to tie off against the barn mice and I am bolting the shutters."],"rain":["Everybody remembers they need lamp oil and oiled canvas the exact minute the clouds drop on the gorge."],"winter":["We stack grain sacks right to the rafters in October so nobody on the king’s road starves in a three-day blow."],"known":["Saved you the freshest bannock off Nora’s tray. Honest customers deserve first pick."],"trouble":["Out of my shop right now! Keep your hands clear of my counter!","Put that away before the whole crossing hears about it!"],"about":["Orville swears somebody filed a false notch on the freight scale beam last Tuesday night.","Nora bakes forty loaves a week and still finds time to chase the hens out of her turnips."]},"people":"human"},
  {"id":"orville","name":"Orville Kester","sex":"m","age":62,"trade":"bell-tower watchman","looks":"wind-chapped cheeks, brass pocket watch on a hemp cord, faded wool mackinaw","temper":"wry","day":[[6,"bench2","watches high road grade"],[9,[35,1.6],"argues over freight scale"],[14,"depot","logs scale receipts"],[18,"bench2","listens for gorge wind"],[21,"home"]],"home":"depot","lines":{"hello":["Climb up fifty feet in a north-west gale and you can see smoke from Callander Bay clean over the pines.","Give the gorge bell-rope a tug if you like. Folks on the high road know the sound means honest oats and hot soup.","I witnessed Martin Bracken sign the Crown patent for this lot in eighty-four. Let the syndicate chew on that."],"again":["Wind’s veering west. Means mist off the falls before sundown.","Look right here at this steelyard beam! Mercier swears Marcel’s hay wagon is light by eighty pounds. Pure nonsense."],"evening":["I hang the high lantern on the tower post before dark. Saves tired drivers from taking the ditch on the bend."],"rain":["Heavy mist rolls straight up the Wasi gorge and rings my copper wind-vanes like a brass band."],"winter":["Snow drifts waist-high against the north rail fence, but the granite knoll under the tower blows bare as a dinner plate."],"known":["Good to see a steady boot on the knoll. That bell rang cleaner after you stopped by."],"trouble":["Easy there! One yank on that bell-rope brings six teamsters and a blacksmith running!","Put that iron down. This is a peaceful crossing."],"about":["Damien runs that flume saw like a fiddler, though he never oils the carriage until it shrieks.","Eileen has fed half this township on credit in bad winters. Nobody here is letting a syndicate push her out."]},"people":"human"},
  {"id":"damien","name":"Damien Pelletier","sex":"m","age":29,"trade":"flume sawyer and teamster","looks":"cedar shavings in his dark curls, red wool sash, broad shoulders","temper":"cheerful","day":[[6,"sawhorse1","squares hemlock sills"],[10,"sawhorse1","saws gorge planks"],[14,"mill","runs flume wheel"],[18,"fire","plays mouth organ"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Keep clear of the log rollway unless you want pine sap on both knees!","Our wheel runs right off the Wasi gorge flume. Steep rocky drop, turns that oak wheel even in dry August.","Stand on the gorge bridge and look straight down into the cascade; cools you off faster than a bucket of well water."],"again":["Still sawing, still sweeping shavings out of my collar. Want a look inside the saw shed?","Calum threatened to weld my cant-hook to my belt if I snap another handle."],"evening":["Saw belt’s slipped off the pulley and the embers are up by the yard fire. Best hour of the twenty-four."],"rain":["Wet bark slips easy on the skids. Good for rolling logs, bad for keeping your footing."],"winter":["We skid squared white pine up the iced lane with two oxen and a lot of loud French prayers."],"known":["Hey, good to see you back on the lower terrace! Take a breather by the fire."],"trouble":["Whoa, easy friend! I am only holding a pine board here!","Take that back up to the road, not near my saw bench!"],"about":["Callum MacQuarrie up at the shingle mill buys half our clear cedar trimmings when the road is dry.","Gideon swears the big bay mare understands English better than half the freight clerks."]},"people":"human"},
  {"id":"nora","name":"Nora Halstead","sex":"f","age":41,"trade":"baker and laundress","looks":"flour dusted across her apron, rolled sleeves, quick warm laugh","temper":"warm","day":[[5,"woodpile2","fires bake oven"],[9,"washing1","hangs roadhouse washing"],[13,"garden1","weeds turnip beds"],[17,"table1","cools oatcake pots"],[21,"home"]],"home":"cookhouse","lines":{"hello":["Step around the garden stones, please. Took three springs to pick the granite cobbles out of this soil.","Oatcakes come out of the bake-kitchen at noon sharp. Blink and the teamsters leave nothing but crumbs.","Eileen runs the hearth and I run the oven. Together we keep the king’s road fed."],"again":["Smell cinnamon and spruce smoke? That means the second batch just cleared the damper.","If you see the hens near my cellar steps, shoo them back toward the yard."],"evening":["Kitchen coals are banked for morning dough. Nothing finer than a cool breeze off the ridge after baking all day."],"rain":["I always get the roadhouse sheets pegged tight ten minutes before a cloudbank sneaks over the pines."],"winter":["My bake-kitchen is the warmest room between Crown Shore and the south pastures in January. Even the barn cat moves in."],"known":["Always glad to see a familiar coat walk down the lane. Grab a warm oatcake off the copper."],"trouble":["Put that away this instant! You will not frighten folks on my kitchen yard!","Leave us in peace! We have enough trouble with land-buyers without gunplay!"],"about":["Sylvie knows the price of every sack of oats from Crown Shore to Crown Shore without opening a book.","Orville pretends to be gruff, yet he leaves suet on the bell-tower rail for the winter jays."]},"people":"human"},
  {"id":"gideon","name":"Gideon Marsh","sex":"m","age":22,"trade":"relay hostler","looks":"straw stuck in his cap brim, leather harness punch on his hip, eager grin","temper":"earnest","day":[[6,"trough1","waters relay teams"],[10,"trough2","tends freight teams"],[14,"cart1","greases wagon hubs"],[18,"cart2","feeds yoke oxen"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Whoa, easy around the grey gelding’s heels! He kicks at anyone wearing a stiff hat since that syndicate agent tried to pat him.","Fresh water in both troughs and dry oat-straw in the relay stalls. Best team stop on the king’s road.","Two more seasons saving my hostler wages and I am buying my own freight dray."],"again":["Teams are watered and the traces are oiled. Busy noon on the grade today with Marcel’s hay wagon on the scale!","Did you ring the bell up on the knoll? Made the oxen lift both ears at once!"],"evening":["Horses are bedded down and munching clover hay. Quietest sound in the north."],"rain":["Wet leather stretches and chafes if you do not wipe tallow over the collars right off the road."],"winter":["Frost rimes the horses’ nostrils till they look like old whiskered judges from the courthouse."],"known":["Good to see you back! The grey gelding did not even flatten his ears this time."],"trouble":["Hey, do not spook the relay horses! Put that away!","Keep that iron away from my stable yard!"],"about":["Calum is teaching me how to clinch a shoe nail without pricking the hoof.","Damien plays a mean mouth organ by the yard fire once the mill saw stops humming."]},"people":"human"},
  {"id":"hilaire","name":"Hilaire Mercier","sex":"m","age":44,"trade":"timber syndicate buyer","looks":"stiff black felt hat, buttoned wool frock coat, brass pocket ledger held high","temper":"sharp","day":[[7,[36.2,0.8],"disputes scale reading"],[13,[35.6,3.2],"inspects turnout yard"],[17,"bench1","writes syndicate notes"],[21,"home"]],"home":"inn","lines":{"hello":["Look at the brass bar yourself! Eighty pounds short on a two-ton load of hay. No wonder my company doubts this crossing’s books.","A modern timber syndicate cannot rely on a rusty steelyard and a stubborn widow. Tell Mrs. Bracken my offer still stands until Friday.","Do not lean against my coat; road dust clings like burrs out here."],"again":["Still taking Orville’s word over a calibrated brass beam? Remarkable.","Every wagon we weigh here comes up light. Funny how quickly a teamster loses patience when he is shorted."],"evening":["The roadhouse stew is tolerable, I grant her that, though the price of oats is high road robbery."],"rain":["Mud on my gaiters again. Northern gravel is an insult to decent leather."],"winter":["Give me a heated Pullman cart over a draughty bush crossing any day in January."],"known":["Stay out of Crown Shore company business, friend. You are meddling above your boots."],"trouble":["Good heavens, put that away! I am a licensed buyer, not a bush ruffian!","Keep back! You will hear from our Crown Shore solicitors!"],"about":["That old watchman Orville acts like he carved the Wasi gorge with his bare thumbnails.","Brisson can shout till his face turns purple; the beam does not lie!"]},"people":"human"},
  {"id":"marcel","name":"Marcel Brisson","sex":"m","age":39,"trade":"high road freight teamster","looks":"heavy wool vest, rawhide whip tucked in his belt, flushed cheeks and loud voice","temper":"blunt","day":[[7,[35.4,-1.4],"argues over hay weight"],[13,[32.2,6.5],"checks wagon straps"],[17,"fire","drinks hot tea"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Eighty pounds short my left boot! I loaded two honest tons of clover hay at the south pastures this morning and my mares know every pound of it!","Listen to this city clerk telling me my own wagon shrunk on the king’s road! Orville’s scale was true last month!","Mind the bay gelding’s off-side; he hates a crowded turnout almost as much as I hate a crooked weigh-ticket."],"again":["Still waiting to settle this weigh-bill so I can get my team down the Wasi grade before supper!","Tell Eileen I will take two bowls of pea soup once we throw Mercier off the scale deck."],"evening":["Horses unhitched, harness hung dry, and my throat’s hoarse from shouting at Crown Shore gaiters."],"rain":["Wet hay weighs heavier, not lighter! Try explaining that to a fellow who never lifted a pitchfork!"],"winter":["Four horses on runners beat wheels every winter, so long as nobody greases the scale beam!"],"known":["Ha! Glad you caught that wedge under the lever! Next round at the Cedar Hearth is on me."],"trouble":["Whoa, settle down! Nobody’s drawing iron beside my horses!","Keep that out of my wagon yard!"],"about":["Orville has weighed my loads honest for six years; if the beam’s off, somebody tampered with it.","Calum reset two shoes on my near mare in fifteen minutes flat last week."]},"people":"human"}
 ],
 jobs:[
  {"id":"wasi-crossing.crooked-beam","giver":"eileen","title":"The Crooked Beam","kind":"mystery","offer":"A Crown Shore timber syndicate buyer named Hilaire Mercier wants to buy Wasi Crossing for pennies, and all at once drivers on the king’s road swear our freight scale weighs their hay short. My scale has been honest for twelve years. Check the weigh-beam pit beside the freight office, then talk to Orville and Sylvie and find out who tampered with it.","ask":"Check the rigged freight scale","steps":[{"do":"find","at":"wasi-crossing","x":35.2,"z":1.2,"label":"Inspect the freight scale pit","text":"Wedged tight under the rear lever of the scale beam sits a fresh cast-iron shoeing wedge stamped with a Crown Shore freight mark, shaved to knock eighty pounds off every wagon load.","log":"Found a hidden iron wedge rigged beneath the Wasi freight scale beam."},{"do":"ask","who":"wasi-crossing.orville","text":"Orville turns the wedge in his thumb. \"I knew it! Mercier stopped his black buggy by my depot Tuesday dusk asking for lantern oil. Slipped this under the beam while my back was turned.\"","log":"Orville identifies Hilaire Mercier as the buyer who rigged the scale Tuesday dusk."},{"do":"ask","who":"wasi-crossing.sylvie","text":"Sylvie writes the proof straight into the crossing ledger. \"Wait till Marcel Brisson and the king’s road teamsters see this stamped wedge! Eileen’s roadhouse stays open, and Mercier can whistle for his bargain.\"","log":"Sylvie logged the tampered wedge to clear Wasi Crossing’s name."}],"reward":{"gold":18,"stew":2},"after":"You saved our honest name on the high road. Come back and talk to me next time you pass through; that syndicate will not stop at one dirty trick."},
  {"id":"wasi-crossing.winter-stock","giver":"eileen","title":"Oats Before Freeze-Up","kind":"delivery","offer":"With the scale trick exposed, the syndicate leaned on our wholesale freight wagon to skip Wasi Crossing. Carry my signed timber-trade voucher north up the king’s road to Callum MacQuarrie at Wasi Shingle Mill so his cedar teams back-haul our flour, then bring grain and iron bar to Sylvie and Calum so our feed loft and forge stay stocked.","ask":"Keep the crossing stocked","steps":[{"do":"carry","parcel":"Eileen Bracken’s signed winter freight voucher","to":"wasi-shingle-mill.callum","text":"Callum MacQuarrie reads Eileen’s voucher and spits in the sawdust. \"Tell Eileen my shingle wagons will haul her flour sacks free of syndicate toll till May. Good neighbours beat Crown Shore clerks every winter.\"","log":"Callum MacQuarrie agreed to back-haul Wasi Crossing’s winter flour."},{"do":"bring","good":"grain","n":3,"to":"wasi-crossing.sylvie","text":"Sylvie hefts the grain sacks onto her bin platform with a broad grin. \"That keeps the feed loft honest till snow flies! Take an iron bar down to Calum’s forge next so he can keep the relay teams shod.\"","log":"Delivered grain sacks to Sylvie Marcotte’s feed store."},{"do":"bring","good":"bar","n":1,"to":"wasi-crossing.calum","text":"Calum rings the iron bar once on his anvil horn and nods. \"Clean stock. Tell Eileen the king’s road teams will not lose a shoe on my watch.\"","log":"Delivered iron bar to Calum Tierney’s shoeing forge."}],"reward":{"gold":24,"tourtiere":2},"after":"Shelves are full and Calum’s forge is roaring again. Stop in one more time soon; Mercier just rode past waving an old piece of paper at my porch."},
  {"id":"wasi-crossing.hearth-deed","giver":"eileen","title":"The Deed Under the Hearth","kind":"mystery","offer":"Hilaire Mercier came back claiming my late husband mortgaged this crossing lot in eighty-nine. Pure ink and bluff, because our real Crown patent sits locked in the copper strongbox down in the root cellar. Fetch the patent box, check with Orville who witnessed the signing, and decide how we send that buyer packing for good.","ask":"Find the Crown patent","steps":[{"do":"find","at":"wasi-crossing","x":-14,"z":25.2,"label":"Open the copper strongbox by the root cellar","text":"Inside the dry oiled-canvas packet lies old Crown patent for Wasi Crossing in Martin and Eileen Bracken’s names, clean of any lien, with Orville Kester’s steady signature as witness.","log":"Recovered the clean old Crown patent from the root cellar strongbox."},{"do":"ask","who":"wasi-crossing.orville","text":"Orville taps the red wax seal with a proud grin. \"Clear title, stamped at Crown Shore, and not one mortgage word on it! You want to ring my gorge bell and shame Mercier before every teamster on the king’s road, or nail a fresh claim-post quietly?\"","log":"Orville verified the clean old Crown patent."},{"do":"choose","text":"You hold the clean old Crown patent. Eileen is waiting on the Cedar Hearth verandah while Hilaire Mercier lingers by the high road sign.","options":[{"say":"Ring the gorge bell and read the patent aloud before the king’s road teamsters.","then":[{"do":"ask","who":"wasi-crossing.eileen","text":"The bronze bell shakes the pines, six freight drivers crowd the turnout, and Mercier scrambles into his buggy before Orville finishes reading the date. Eileen laughs till her shoulders shake. \"That is the last we see of gaiters on my gravel!\"","log":"Rallied the king’s road teamsters and drove the syndicate buyer off for good."}],"end":"bell"},{"say":"Bring squared pine to set a boundary post and nail a copy of the patent straight to the porch.","then":[{"do":"bring","good":"wood","n":3,"to":"wasi-crossing.eileen","text":"You sink a fresh pine corner post beside the turnout sign and tack the witnessed patent copy under Eileen’s eaves. Mercier reads three lines, folds his bogus lien, and turns his horse south without a word.","log":"Set the pine boundary post and ended the syndicate claim cleanly."}],"end":"post"}]}],"reward":{"gold":28,"cordial":2},"after":"Wasi Crossing stays ours, honest and free of syndicate toll. Anytime you ride the king’s road, your supper bowl and a warm stall are on the house."},
  {"id":"wasi-crossing.bell-stays","giver":"orville","title":"Wind-Stays for the Chute Bell","kind":"build","offer":"Last week’s gale off the Wasi gorge rattled two diagonal braces loose on the east side of my bell-tower. The bell still rings, but the timbers groan whenever a north-west squall hits. Bring squared pine and wooden pins and tighten the tower stays.","ask":"Brace the gorge bell-tower","steps":[{"do":"mend","good":{"wood":3,"peg":2},"at":"wasi-crossing","x":12.5,"z":-10,"label":"Brace the Wasi Gorge bell-tower stays","text":"You wedge fresh squared pine into the east mortise joints and drive oak pins tight through the corner posts. The tall tower stands solid against the gorge wind again.","log":"Braced the Wasi Gorge bell-tower stays."}],"reward":{"gold":16,"oatcakes":2},"after":"Not a creak left in her! Ring that bell anytime you come up the king’s road."}
 ],
 race:"human",
 roadside:true
},
{
 id:"wasi-shingle-mill",
 size:"cluster",
 kind:"Cedar shingle mill",
 on:"road",
 name:"Wasi Shingle Mill",
 x:42295.33,
 z:3576.59,
 yaw:3.07321,
 r:34,
 text:"The smell of freshly split white cedar drifts half a mile down the mill road. Bundles of tight shingles sit stacked three men high beside the saw shed.",
 buildings:[
  {"id":"mill","type":"mill","x":-5,"z":-3,"a":0.18,"name":"Wasi Cedar Shingle Mill","paint":8149566,"seed":51,"open":true},
  {"id":"bunkhouse","type":"bunkhouse","x":8,"z":-6,"a":-0.32,"name":"Shinglers’ Bunkhouse","paint":6442042,"seed":53,"open":true},
  {"id":"cabin","type":"cabin","x":8,"z":6,"a":-0.38,"name":"MacQuarrie Office","paint":7624770,"seed":55,"open":false}
 ],
 props:[
  {"id":"woodpile1","type":"woodpile","x":-11,"z":4,"a":0.2},
  {"type":"woodpile","x":-11,"z":-9,"a":1.1},
  {"id":"sawhorse1","type":"sawhorse","x":-2,"z":6,"a":0.3},
  {"id":"cart1","type":"cart","x":2,"z":11,"a":-0.25},
  {"id":"crates1","type":"crates","x":5,"z":10,"a":0.15},
  {"id":"grindstone1","type":"grindstone","x":-8,"z":7,"a":0},
  {"id":"barrels1","type":"barrels","x":2,"z":1,"a":0},
  {"id":"table1","type":"table","x":4,"z":5,"a":-0.3},
  {"type":"sign","x":4,"z":18,"a":0},
  {"type":"lantern","x":2,"z":15,"a":0},
  {"type":"lantern","x":-3,"z":3,"a":0},
  {"id":"bench1","type":"bench","x":6,"z":12,"a":-0.4},
  {"type":"fire","x":2,"z":-11,"a":0}
 ],
 paths:[
  [0,-11,0,26,3.2],
  [-6,4,8,4,3.4],
  [-5,-3,8,-6,2.4],
  [0,9,8,6,2.4]
 ],
 beasts:[
  {"kind":"horse","x":-14,"z":14,"n":2},
  {"kind":"dog","x":4,"z":6,"n":1}
 ],
 finds:[
  {"id":"tallybox","x":-11,"z":6,"y":0.7,"label":"Check the shingle packer’s box","text":"A brass-headed shingling hatchet and five cedar wedges kept dry under a folded oilcloth.","give":{"tools":1,"wedge":2,"gold":3}}
 ],
 people:[
  {"id":"callum","name":"Callum MacQuarrie","sex":"m","age":50,"trade":"mill owner","looks":"cedar dust in his brows, rolled tartan cuffs, missing tip of left pinkie","temper":"blunt","day":[[6,"crates1","oils mandrel"],[11,"cart1","tallies bundles"],[16,"crates1","checks blades"],[21,"home"]],"home":"cabin","lines":{"hello":["Keep your boots clear of the belt race. That shingle saw bites faster than a pike.","White cedar out of the Wasi swamp splits clean as glass if you cut it before the sap runs.","My bundles roof half the new boarding houses in High-Anchor. Not a curled edge in forty thousand."],"again":["Still sawing, still swearing at trespassers cutting my east ridge timber by lantern light.","If you’re buying dry shingles, Myrtle keeps the receipt book."],"evening":["Belt’s off the pulley and the mill’s quiet. My ears won’t stop buzzing till midnight."],"rain":["Wet cedar smells better than church incense, though it slips on the carriage."],"winter":["We haul bolts out over frozen marsh all January so we can saw dry all July."],"known":["Good to see somebody who knows which end of a cedar bolt goes to the blade."],"trouble":["Put that gun down before I call the whole saw crew out with cant-hooks!","Not beside my fly-wheel! Step onto the road!"],"about":["Édouard can hear a cracked saw tooth by the hum before anybody else sees a spark.","My sister Myrtle keeps sharper books than the bank in Lothalen."]},"people":"elf"},
  {"id":"edouard","name":"Édouard Bélanger","sex":"m","age":36,"trade":"head sawyer","looks":"leather thumb-guard, sawdust-caked waistcoat, squinting right eye","temper":"dry","day":[[6,"sawhorse1","sets teeth"],[11,"grindstone1","files saw"],[15,"sawhorse1","cuts bolts"],[20,"home"]],"home":"bunkhouse","lines":{"hello":["Stand behind the maudit guard rail unless you enjoy wearing cedar splinters for a beard.","Sixteen inches long, four inches wide, thin at the butt. Every shingle an honest promise.","A dull blade burns the wood and ruins the buyer’s roof. I file mine twice a day."],"again":["Same cedar, new pile of shavings. We’ll be buried to the eaves by September.","Hear a high whine out of the shed? That means Archie fed a knot sideways again."],"evening":["File’s hung up and the sawdust is swept off the belt. Good enough for Tuesday."],"rain":["Rain packs the shavings yard down tight so it won’t catch a chimney spark."],"winter":["Cold steel chips easy. You warm the blade slow on soft pine first."],"known":["You keep your hands in your pockets near spinning steel. Wise habit."],"trouble":["Back up! Nobody shoots inside a wooden mill full of dry shavings!","Take your row down the haul road!"],"about":["Archie ties a tighter bundle than any packer on the south shore, even when he’s whistling off-key.","Callum hasn’t slept right since those poachers fired over our teamster’s cap east of the creek."]},"people":"elf"},
  {"id":"archie","name":"Archie McLean","sex":"m","age":28,"trade":"shingle packer","looks":"red knitted cap, twine looped through his belt, brisk grin","temper":"cheerful","day":[[6,"woodpile1","bundles shingles"],[11,"barrels1","drinks tea"],[15,"woodpile1","stacks crates"],[20,"home"]],"home":"bunkhouse","lines":{"hello":["Two hundred and fifty shingles to a bunch, four bunches to a square, and not one split tip hidden inside!","Myrtle bets I can’t stack forty squares before supper. Watch my elbows go!","Smell that cedar? Beats coal smoke in town ten times over."],"again":["Want a handful of kindling? Take all the curls you can stuff in a sack.","Édouard says I whistle flat. I say the saw drowns it out anyway."],"evening":["Hands smell of pitch and my back feels fifty. Time for beans."],"rain":["Tarp’s pulled tight over the dry stacks. Let it pour."],"winter":["Winter hauling’s half the fun, so long as the sleigh chains hold on Wasi hill."],"known":["Back again! Catch me after five and I’ll show you how to tie a packer’s knot one-handed."],"trouble":["Hey now, easy with that iron! I’m only holding baling twine!","Put it down, friend!"],"about":["Callum’s stubborn as a hemlock root, which is why this mill didn’t fold in ninety-three.","Myrtle’s pea soup could float a crowbar. Best cook south of Crown Shore."]},"people":"elf"},
  {"id":"myrtle","name":"Myrtle MacQuarrie","sex":"f","age":48,"craft":"mill clerk and cook","looks":"ink-stained fingers, iron-grey bun, wool shawl pinned tight","temper":"brisk","day":[[6,"table1","starts ledger"],[10,"bench1","writes invoices"],[15,"table1","checks loads"],[21,"home"]],"home":"cabin","trade":{"sells":{"wood":1,"peg":1,"peasoup":2,"bannock":2},"buys":{"meat":2,"berries":2,"oil":3}},"lines":{"hello":["Timber bills are paid in silver, not promissory notes from timber brokers I’ve never met.","Want dry pine, cedar pins or a hot bowl of soup? Step up and speak plain.","Callum runs the saws and I make sure nobody steals us blind while his back is turned."],"again":["The ledger balances to the last copper. Which puts us, for one brief and particularly pleasant afternoon, ahead of half of Lothalen.","Leave any stray wedges on the stoop, Archie keeps misplacing his."],"evening":["Supper’s off the stove and the cash box is locked."],"rain":["Muddy boots stay outside the office threshold. I mean everybody, including Callum."],"winter":["We sell twice as much firewood to the cottages come November."],"known":["Always room at my porch table for somebody who brings honest news."],"trouble":["Out of this yard! I’ve got a loaded shotgun behind the account books!","Put that down right now!"],"about":["Those armed thieves on our east cedar lot think Callum’s too old to fight back. They haven’t met me yet.","Édouard pretends to be grumpy so nobody borrows his filing vise."]},"people":"elf"}
 ],
 jobs:[
  {id:'wasi-shingle-mill.one-wing',giver:'myrtle',title:'One Wing',kind:'hunt',
   offer:'“No lamps tonight. Last time we had shadflies that thick, one covered the whole window. Read the night book.”',
   ask:'How big is that window?',
   steps:[{do:'find',x:42290,z:3571,r:6,label:'Read the mill’s night book',
    text:'First evening. A hand’s depth of flies at every lamp.\n\nSecond evening. The great one climbed the ash north of here at sundown. Three bright threads ran with the wind. I looked towards the mill. She turned the wind that way.\n\nWait for the threads to settle. Step between two. Take your coat off first. Mine hangs there yet.',
    log:'North to the ash at sundown, the evening after the little flies. Her wings can turn a headwind.'},
    {do:'slay',beast:'lasthatch',x:42367,z:2754,r:39,label:'Face the Last Hatch at sundown',
     text:'A sleeve flaps against the empty skin. The buttons are still done up.',log:'The mill can light its lamps.'}],
   reward:{gold:38},after:'“They’re back. I can cover a dozen with one thumb. Come in and shut the door.”'},
  {"id":"wasi-shingle-mill.timber-poachers","giver":"callum","title":"The Night Sawyers","kind":"bandits","offer":"Four men have rigged a hoist on my cedar lease, east of Wasi Falls. When my teamster asked them to leave, an arrow pinned his hat to a tree. A very exact answer. Examine the fresh cut east of here, then clear the poachers off the claim.","ask":"Drive off the cedar poachers","steps":[{"do":"find","at":"booth-cutters-camp","x":-4,"z":4,"label":"Check the raided cedar stack","text":"Freshly felled cedar bolts stamped with Callum’s brand lie stacked beside boot tracks heading south toward the east ridge.","log":"Callum’s branded cedar bolts were dragged southeast toward the ridge, less than half a mile off."},{"do":"clear","x":42850,"z":3900,"n":4,"grade":2,"who":"the cedar poachers","log":"Drive off the four armed cedar poachers east of Wasi Shingle Mill."}],"reward":{"gold":32,"wood":6,"tools":1},"after":"That’ll teach them to steal marked cedar off a MacQuarrie lease. Take the timber and coin with my thanks."}
 ],
 race:"elf",
 roadside:true
},
{
 id:"verner-siding",
 size:"village",
 kind:"Exhibition cheese creamery and posting yard",
 on:"road",
 name:"Three Carts Cheese Market",
 x:-13444.72,
 z:-17604.99,
 yaw:-3.13076,
 r:68,
 text:"Beside the king’s road, a fourteen-metre timber hoist-gallows holds Three Carts’s three-ton exhibition cheddar above a permanently buckled dray wagon. Chalk-white limewashed dairy buildings crowd close around the tight working yard, leaving marks of every failed scheme to move the giant wheel: a sawn-out creamery doorway still four feet too narrow, a snapped hemp rope, a timber skid-ramp leading nowhere into the open hayfields, queueing milk carts, a loose Jersey cow, and cheesemakers arguing loudly with tape measures.",
 buildings:[
  {"id":"creamery","type":"barn","w":15.6,"d":10.4,"h":4.5,"ridge":3.9,"x":-16.5,"z":1.5,"a":1.57,"name":"The Great Three Carts Creamery & Vat Hall","paint":15723232,"style":0,"seed":311,"open":true},
  {"id":"weighhouse","type":"store","x":9.5,"z":-26,"a":3.14,"name":"The king’s road Weigh-House & Curd Store","paint":7045780,"style":1,"ridge":2.5,"seed":313,"open":true},
  {"id":"cooperage","type":"smithy","x":13.8,"z":-9.5,"a":-1.75,"name":"Cooper’s Hoop & Iron Shop","paint":6058626,"style":2,"ridge":2.2,"seed":317,"open":true},
  {"id":"boiler","type":"cookhouse","x":17.5,"z":2.2,"a":-2.05,"name":"Copper Kettle & Churn Washhouse","paint":9325115,"style":0,"ridge":2.1,"seed":331,"open":false},
  {"id":"inn","type":"inn","x":-13,"z":-17.5,"a":0.72,"name":"The Curd-Cutter’s Inn","paint":15260080,"style":1,"ridge":2.8,"seed":337,"open":true},
  {"id":"station","type":"station","x":-4.5,"z":19.5,"a":3.02,"name":"Three Carts posting yard Freight Station","paint":6058626,"style":0,"ridge":2.5,"seed":347,"open":true},
  {"id":"depot","type":"depot","x":-24.5,"z":-11.5,"a":1.15,"name":"Milk-Can Receiving Shed","paint":12226378,"style":2,"ridge":2.2,"seed":349,"open":false},
  {"id":"icehouse","type":"icehouse","x":-17.5,"z":15.8,"a":0.58,"name":"Sawdust Ice & Cold-Curing Vault","paint":14999508,"style":0,"ridge":1.9,"seed":353,"open":false},
  {"id":"stable","type":"stable","x":-31.5,"z":4.5,"a":1.42,"name":"Jersey & Ayrshire Milking Barn","paint":9263934,"style":1,"ridge":2.8,"seed":359,"open":false},
  {"id":"bunkhouse","type":"bunkhouse","x":-29,"z":-24.5,"a":0.45,"name":"Three Carts Dairy-Crew Bunkhouse","paint":15130834,"style":2,"ridge":2.1,"seed":367,"open":false},
  {"id":"house1","type":"house","x":24.5,"z":-22,"a":-2.42,"name":"Head Cheesemaker’s House","paint":15723232,"style":0,"ridge":2.6,"seed":373,"open":false},
  {"id":"cabin1","type":"cabin","x":31.5,"z":-8.5,"a":-1.3,"name":"Cooper’s Cottage","paint":7045780,"style":1,"ridge":2,"seed":379,"open":false},
  {"id":"house2","type":"house","x":-24.5,"z":27.5,"a":2.38,"name":"Station Agent’s House","paint":15260080,"style":2,"ridge":2.5,"seed":383,"open":false},
  {"id":"smokehouse","type":"smokehouse","x":27,"z":7.5,"a":-1.85,"name":"Whey-Butter & Wax Shed","paint":10186058,"style":0,"ridge":1.8,"seed":389,"open":false}
 ],
 props:[
  {"id":"cheese-gallows","type":"sign","custom":"verner-cheese-gallows","x":0,"z":0,"a":0,"fixed":true},
  {"id":"failed-plans","type":"sawhorse","custom":"verner-failed-plans","x":0,"z":0,"a":0,"fixed":true},
  {"id":"yard-queue","type":"cart","custom":"verner-yard-queue","x":0,"z":0,"a":0,"fixed":true},
  {"id":"vat-hall","type":"vats","custom":"verner-vat-hall","x":-16.5,"z":1.5,"a":1.57,"fixed":true},
  {"id":"hwy-sign","type":"sign","x":-4.8,"z":-41.5,"a":0.12,"fixed":true,"text":"THREE CARTS POSTING YARD\nHOME OF THE THREE-TON CHEDDAR"},
  {"id":"weigh-sign","type":"sign","x":4.2,"z":-30.5,"a":3.14,"fixed":true,"text":"WEIGH-HOUSE & CURD STORE\nFRESH SLICES DAILY"},
  {"id":"well","type":"well","x":6.8,"z":-12.2,"a":0},
  {"id":"trough1","type":"trough","x":-11.8,"z":-24.5,"a":0.52},
  {"id":"hitch1","type":"hitch","x":-4.2,"z":-22.5,"a":0.25},
  {"id":"hitch2","type":"hitch","x":12.5,"z":-20.5,"a":-0.4},
  {"id":"bench1","type":"bench","x":-6.8,"z":-19.5,"a":0.68},
  {"id":"bench2","type":"bench","x":3.2,"z":12.8,"a":3},
  {"id":"bench3","type":"bench","x":11,"z":-18,"a":-1.4},
  {"id":"table1","type":"table","x":-9.2,"z":-11.2,"a":0.3},
  {"id":"crates1","type":"crates","x":-1.5,"z":13.2,"a":0.12},
  {"id":"barrels1","type":"barrels","x":12.2,"z":-1.5,"a":0},
  {"id":"barrels2","type":"barrels","x":-12.5,"z":10.5,"a":0.25},
  {"id":"grindstone1","type":"grindstone","x":10.4,"z":-8.5,"a":-0.3},
  {"id":"woodpile1","type":"woodpile","x":20.2,"z":-2.6,"a":0.15},
  {"id":"woodpile2","type":"woodpile","x":-21.5,"z":-18.5,"a":0.4},
  {"id":"woodpile3","type":"woodpile","x":-14.5,"z":25.5,"a":-0.2},
  {"id":"fire","type":"fire","x":9.2,"z":6.8,"a":0},
  {"id":"washing1","type":"washing","x":25.5,"z":-14.5,"a":0.2},
  {"id":"washing2","type":"washing","x":-22.5,"z":20.5,"a":-0.25},
  {"id":"flag","type":"flag","x":5.2,"z":-34.5,"a":0},
  {"type":"lantern","x":-3.8,"z":-35,"a":0},
  {"type":"lantern","x":4.5,"z":-25.5,"a":0},
  {"type":"lantern","x":-7.2,"z":-9.5,"a":0},
  {"type":"lantern","x":8.5,"z":-9,"a":0},
  {"type":"lantern","x":-6.5,"z":7.5,"a":0},
  {"type":"lantern","x":6.8,"z":8,"a":0},
  {"type":"lantern","x":14.8,"z":-4.2,"a":0},
  {"type":"lantern","x":-2.5,"z":15.5,"a":0},
  {"type":"fence","x":-26,"z":10.5,"to":[-22,16.5]},
  {"type":"fence","x":21.5,"z":-16.5,"to":[28.5,-16.5]}
 ],
 doings:[
  {"id":"crank-hoist","do":"lift","x":-5.2,"z":2.5,"reach":3.6,"sound":"wood","flag":"verner-siding.hoist-cranked","shared":true,"label":"Heave on the oak cheese-hoist capstan","lines":["The oak capstan groans, the iron pawls clack, and the eleven-metre balance beam tilts three inches while six thousand pounds of waxed cheddar sway lightly above the crushed wagon.","Armand calls over his tape measure: “See how balanced she hangs? Just needs one slightly wider freight cart!”"]},
  {"id":"measure-cheese","do":"measure","x":2.6,"z":-5.4,"reach":3.6,"label":"Sight the four-foot brass calliper across the cheddar","lines":["You stretch the yellow linen tape straight across the shadow of the giant wheel: fifteen feet from hoop to hoop. Across the yard, the freshly sawn creamery doorway measures eleven feet wide.","Roland taps his wagon road notebook grimly: “Four feet short in May, four feet short in August. Arithmetic does not budge for beeswax.”"]},
  {"id":"sample-curd","do":"listen","x":-4.6,"z":6,"reach":3.2,"label":"Pinch a warm yellow curd from the tasting tub","lines":["Sharp, nutty, squeaky-fresh Three Carts cheddar curd melts clean on your tongue. Behind the tub, Pascal and Amélie freeze with full cheeks and grin guiltily.","Mathilde calls across the yard: “Leave half a bucket for the weigh-house, you two, and stop feeding the Jersey cow!”"]},
  {"id":"inspect-ramp","do":"rest","x":13.2,"z":14.2,"reach":3.8,"label":"Walk up Plan #2, the skid-ramp to nowhere","lines":["From the high empty lip of the greased pine skid-ramp you look straight out through the gap in the buildings over open sunlit hayfields, with not a ramp or wain within fifty yards.","Marcelin sighs from below: “Fine carpentry, wrong direction. Nobody told me the guild moved the fork north.”"]}
 ],
 paths:[
  [0,-49,0,-24,4.2],
  [0,-24,0,-8,3.6],
  [0,-24,9.5,-21,2.6],
  [0,-24,-9.5,-16,2.8],
  [-9.5,-16,-9.5,2,3],
  [-9.5,2,-4.5,14,2.8],
  [0,-8,9.5,-7,2.8],
  [9.5,-7,15.5,-3.5,2.4],
  [0,-8,-8.5,-4,2.6],
  [0,8,12.5,13.5,2.6],
  [0,8,-4.5,15.5,2.8],
  [-15,-12,-22,-11.5,2.2],
  [10,-22,20,-20,2.2],
  [-16,12,-21,23,2]
 ],
 beasts:[
  {"kind":"cow","x":4.8,"z":4.4,"n":1},
  {"kind":"cow","x":-26.5,"z":11.5,"n":2},
  {"kind":"horse","x":-6.2,"z":-21.2,"n":1},
  {"kind":"dog","x":-2.2,"z":-9.2,"n":1},
  {"kind":"dog","x":11.8,"z":-3.2,"n":1},
  {"kind":"hen","x":12.5,"z":4.8,"n":5},
  {"kind":"cat","x":-7.8,"z":-13.8,"n":1}
 ],
 finds:[
  {"id":"wax-ledger","x":10.5,"z":-24.5,"y":0.7,"label":"Lift the weigh-house curd-tally box","text":"Inside an oak ledger box sit three silver crowns, a fresh cake of pale beeswax, and a betting sheet listing fourteen failed plans to roll the three-ton cheddar onto a wain.","give":{"gold":4,"oil":1}},
  {"id":"cooper-tin","x":15.2,"z":-5.2,"y":0.6,"label":"Check the cooperage steam-box copper","text":"Tucked behind a stack of bent oak hoops lie two stout iron hoop-wedges, a brass folding pocket rule, and three crowns left for barrel work.","give":{"wedge":2,"gold":3}}
 ],
 people:[
  {"id":"armand","name":"Armand Pelletier","sex":"m","age":56,"craft":"head cheesemaker","looks":"wax-speckled white dairy apron, four-foot brass calliper tucked under one arm, booming proud moustache","temper":"boisterous","day":[[6,"creamery","checks morning vats"],[9,[1.6,-6],"argues with tape measures"],[15,[3,-2.8],"inspects cheese hoops"],[19,"inn","boasts over spruce beer"],[22,"home"]],"home":"house1","lines":{"hello":["Hold your horse and look up! Six thousand one hundred and forty pounds of pure Nipissing cheddar, hooped in white oak and shining like sovereign gold!","Yes, we sawed the creamery doorway wider in May, and yes, she is still four feet shy. That only proves we made a proper cheese instead of a tea biscuit!","Over at Whitewheel they hide little pocket-sized cellar socks you can smell from the gravel. Real cheddar takes a freight wain, a winch and two counties of milk!"],"again":["Back for another look at the pride of the king’s road? The judge has promised us word by the next rider. I’ve set aside the first slice for you.","Tell Roland Brassard my calliper is true to the hair; it is his freight wagons that keep shrinking every year!"],"evening":["Lanterns reflect right off the beeswax rind after dusk. Travellers stop two hundred yards up the road thinking the moon landed in our yard."],"rain":["Quick, tie down the straw rain hat! Three tons of cheddar stays bone-dry under woven thatch while Whitewheel sits damp in a stone hole."],"winter":["Come January that giant wheel cures slow and sharp as a frost morning. Not a crack in the wax all winter."],"known":["There is a traveller with honest eyes and a steady tape! You earned a thick wedge off the Three Carts monument anytime you ride past."],"trouble":["Whoa now! Put that iron away before you chip my beeswax rind!","Step back from the gallows with that weapon!"],"about":["Germaine Lefebvre at Whitewheel Creamery claims cheese belongs in a dark cellar. Easy to say when you can fit your whole month’s batch in a coat pocket!","Marcelin built a fine ramp over by the hayfields, though nobody asked which side the tracks were on."]},"people":"human"},
  {"id":"roland","name":"Roland Brassard","sex":"m","age":42,"craft":"road gang freight agent","looks":"peaked blue wagon road cap, rolled yellow linen measuring tape stretched between both fists, exasperated squint","temper":"dry","day":[[6,"station","opens freight desk"],[9,[4,-5.8],"argues over cheese width"],[15,"station","seals freight orders for Crown Shore"],[19,"bench2","counts wagons clearances"],[21,"home"]],"home":"house2","lines":{"hello":["Fifteen feet across the oak hoops. The gate on the mail wagon is six feet wide, and even a broad freight wain is nine. Yet Armand keeps asking me to measure again!","Look straight under the cheese: that bent dray wagon lasted four seconds before both rear wheels bowed out like a duck’s feet.","Every week I write to Crown Shore asking for a wider wain, and every week a rider comes back asking if Three Carts is pulling their leg."],"again":["Did that cheese shrink four feet while I blinked? No? Then she stays right there till the cooper lends me his biggest hoops and the carter lends me his nerve.","Tell Armand I love his cheddar, I truly do, so long as somebody cuts it into slices small enough to pass through a door."],"evening":["Signal bell is quiet, tape measure is coiled, and the giant cheddar has not moved half an inch since breakfast."],"rain":["Nothing funnier on the whole northern line than six grown men hoisting a five-metre straw sunhat onto a cheese in a cloudburst."],"winter":["At least in winter we could drag her on greased sleigh runners, if Armand would ever let us lower her off the gallows."],"known":["Glad to have one sensible witness on the yard! Half this parish thinks stubbornness overrides carpentry."],"trouble":["Put that iron up immediately! This is a high road freight yard!","Step away from the coach house platform!"],"about":["Louise over at the king’s road Weigh-House sells more cheddar slices to curious travellers than we ever shipped in crates.","Marcelin swears Plan #3 will use two oxen and greased birch skids. Heaven help the fence posts."]},"people":"human"},
  {"id":"louise","name":"Louise Courchesne","sex":"f","age":44,"craft":"weigh-house storekeeper","looks":"slate-blue wool shawl over chalk-white apron, brass counter scoop, quick amused smile","temper":"brisk","day":[[6,"weighhouse","opens high road shutters"],[9,[7.8,-21.4],"greets the king’s road travellers"],[14,"weighhouse","weighs curd parcels"],[18,"bench3","tallies road sales"],[21,"home"]],"home":"weighhouse","trade":{"sells":{"food":2,"oatcakes":2,"bannock":2,"cloth":4,"oil":3,"grain":2},"buys":{"berries":2,"maple":4,"furs":5}},"lines":{"hello":["Welcome to the king’s road Weigh-House! Everybody stops to laugh at the three-ton cheddar, and half of them leave with two pounds of curds and a story.","My counter faces straight onto the high road so drivers spot our sign before they even brake for the gallows.","Fresh cheddar curds, dry bannock, lamp oil, and honest weights. Step right inside off the gravel."],"again":["Back from the gallows? Armand and Roland have worn a rut in the gravel pacing that yellow tape back and forth.","Careful around the tasting bench; the Couture children have quicker fingers than a pair of barn jays."],"evening":["Road lanterns lit, curd crocks covered in damp linen, and the cash copper heavy from curious travellers."],"rain":["Rain brings every high road buggy right under my verandah while Armand scrambles up the ladder with the giant straw hat."],"winter":["Travellers buy double oatcakes and sharp aged cheddar once the north wind sweeps across the Three Carts flats."],"known":["Honest coin and a good eye for parish mischief! Saved you a crisp wedge from the center cut."],"trouble":["Out of my weigh-house right now! Put that weapon away!","Keep that off my steps or I will shout for the whole yard!"],"about":["Folks coming east from Whitewheel always brag about Germaine’s ripe cellar wheels, right up until they see ours towering over the rooftops.","Henriette at the Curd-Cutter’s Inn puts our sharp cheddar straight into her onion soup; smells heavenly across the lane."]},"people":"human"},
  {"id":"henriette","name":"Henriette Dumoulin","sex":"f","age":51,"craft":"innkeeper","looks":"butter-yellow neckerchief, flour-dusted forearms, wooden soup ladle hooked in her belt","temper":"warm","day":[[6,"inn","stokes kitchen range"],[9,[-7.4,-13.4],"watches milk-cart queue"],[14,"inn","serves noon soup"],[18,"inn","pours spruce beer"],[22,"home"]],"home":"inn","trade":{"sells":{"stew":3,"tourtiere":4,"peasoup":3,"sprucebeer":2,"oatcakes":2},"buys":{"meat":3,"fish":2,"berries":2,"maple":3}},"lines":{"hello":["Step into The Curd-Cutter’s Inn! Best hot pea soup and melted Three Carts cheddar between Sturgeon’s Gate and the northern mines.","Watch the milk carts queueing outside my porch; three mornings a week they line clean back toward the king’s road.","No horse or traveller passes that giant hanging cheese without stopping to stare, which keeps my stew kettle humming all day!"],"again":["Hungry after listening to Armand and Roland argue over four feet of pine? Come sit by my stove.","Tell Mathilde the Jersey cow just nibbled my geranium box again before trotting past the gallows."],"evening":["Soup bowls stacked, fiddle tuning up in the parlour, and everybody inventing Plan #4 to move that cheese."],"rain":["Nothing fills an inn faster than a summer downpour and a giant cheddar wearing a woven straw hat outside the window."],"winter":["Thick tourtiere, hot cheddar toast, and birch logs cracking in the grate; best stop on the winter road."],"known":["Your bench by the window is always warm, friend! Take an extra bowl before you ride on."],"trouble":["Not inside my inn! Put that iron away at once!","Take your row back onto the high road!"],"about":["Théodore Lachance in the cooperage makes tighter oak hoops than any shop in Crown Shore, and drinks twice as much tea.","Simone sweeps sawdust out of that sawn-out doorway every morning just to keep Armand humble."]},"people":"human"},
  {"id":"theodore","name":"Théodore Lachance","sex":"m","age":49,"craft":"hoop cooper and smith","looks":"steam-curled leather apron, iron hoop-driver tucked in his sash, wood shavings in his dark beard","temper":"hearty","day":[[6,"cooperage","steams white-oak staves"],[9,[13.2,-4.2],"fits cheese hoops in alley"],[15,"cooperage","rivets iron turnbuckles"],[19,"fire","drinks hot tea"],[21,"home"]],"home":"cooperage","trade":{"sells":{"bar":5,"wedge":3,"tools":6,"peg":1},"buys":{"ore":3,"wood":2,"charcoal":2}},"lines":{"hello":["Mind the steam in this alley! Célestin boils the washhouse churns on one side and I steam fifteen-foot oak cheese hoops on the other.","Three thick white-oak hoops and six forged iron turnbuckles keep three tons of cheddar from slumping into a yellow hill.","Need honest iron bar, oak wedges, or shop tools? Step past the drying hoops into my cooperage."],"again":["Not a single stave has split on my three big hoops! Wish I could say the same for Marcelin’s dray axle.","Célestin and I pushed our two shops close together on purpose so we can share kettle steam without hauling buckets across the yard."],"evening":["Steam box latched, anvil wiped clean, and the whole alley smelling of wet white oak and hot water."],"rain":["Steam and rain mix right together between these two roofs; keeps my ash staves supple for bending."],"winter":["Good dry oak split in November bends cleanest once you steam her soft over Célestin’s flue."],"known":["Solid hands on you! Those capstan wedges you drove sit tight as church timber."],"trouble":["Careful with that iron in my cooperage alley! Put it up!","Step clear of my forge door right now!"],"about":["Armand wants a fourth hoop if the cheese stays up till autumn. I told him to buy a saw and feed the county first.","Germaine at Whitewheel barely needs wooden hoops for her little cellar rounds; twine would hold them!"]},"people":"human"},
  {"id":"mathilde","name":"Mathilde Poirier","sex":"f","age":33,"craft":"dairywoman and cowherd","looks":"rolled linen sleeves, dented copper milking pail swinging in her hand, straw stuck in her braid","temper":"cheerful","day":[[5,"stable","milks morning herd"],[9,[6.2,4.8],"chases loose cow in yard"],[15,[-9.2,-1.5],"delivers warm milk cans"],[19,"stable","beds down Jersey cows"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Whoa, Rosette! Come back here, you shameless butter-thief! That Jersey cow slipped her pasture latch again and marched straight into the yard!","Every morning she wanders under the three-ton cheddar like she is inspecting her own life’s work.","Two hundred pails of rich Jersey and Ayrshire milk went into that giant wheel, and Rosette acts like she owns the deed to Three Carts!"],"again":["Still dodging a loose cow in the middle of the yard? She is harmless so long as you do not carry oatcakes in your pocket.","If you see Pascal and Amélie offering her cheese curds by the bench, shoo all three of them!"],"evening":["Finally coaxed Rosette back through the barn gate with half a turnip and a lot of sweet French flattery."],"rain":["Cows love a warm summer drizzle; only people run indoors looking for hats."],"winter":["Clover hay smells sweet as July inside the milking barn when snow piles past the sills."],"known":["Ha! Rosette actually stood still for you! Maybe I should hire you to guard the pasture latch."],"trouble":["Hey! Put that away before you spook my dairy cows!","No weapons anywhere near my herd!"],"about":["Oscar drives his milk cart six miles over gravel ruts without spilling a spoonful of cream.","Simone works harder in that vat hall than any two men and still laughs at Armand’s speeches."]},"people":"human"},
  {"id":"oscar","name":"Oscar Béliveau","sex":"m","age":38,"craft":"milk-cart driver","looks":"wide-brimmed straw farm hat, mud-flecked boots, brass milk-tally tag looped on his button","temper":"wry","day":[[6,[-6,-14.8],"queues milk cart in lane"],[10,[-7.6,-9.6],"waits with tinned churns"],[15,"depot","unloads cream cans"],[18,"inn","drinks spruce beer"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Three milk carts deep before ten o’clock and not a drop of cream souring in the sun! That is Three Carts dairy country for you.","Eight gleaming tinned churns in my bed, and every farmer down the concession swears his cows gave the richest half of that three-ton monster.","Mind the wheels along the lane; when Rosette the cow strolls through the queue, even my quiet bay mare rolls her eyes."],"again":["Still waiting my turn at the receiving dock. At least Armand and Roland give us free theatre while the churns rattle!","Ask Louise for a fresh oatcake if you pass the weigh-house; keeps a carter cheerful in line."],"evening":["Empty cans clattering in the cart bed all the way home; sweetest music on a dairy farm."],"rain":["Tight copper lids keep rain out of the milk, though my straw hat turns into a wet sponge in five minutes."],"winter":["Frozen milk cans slide easy on a bob-sleigh, so long as you keep the team trotting down the grade."],"known":["Always glad to share the yard with a friendly coat! Hop up on the dock if you want a cool dipper of whey."],"trouble":["Easy there! Spook my horse in this cart line and thirty milk churns go flying!","Put that iron up before my mare kicks this milk cart clean into the ditch!"],"about":["Henriette lets us tie up by her porch trough whenever the receiving line backs up to the sign.","Marcelin is the finest barn-framer in the parish, which makes his ramp-to-nowhere twice as funny."]},"people":"human"},
  {"id":"simone","name":"Simone Thibodeau","sex":"f","age":29,"craft":"creamery vat hand","stayIn":true,"looks":"crisp white head-kerchief, pine sawdust clinging to her hem, wide broom propped on her shoulder","temper":"bright","day":[[6,"creamery","stirs copper curd vats"],[9,"creamery","rakes warm cheese curds"],[14,[-9.6,2.2],"sweeps sawn-out doorway"],[18,"bench1","chats by inn porch"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Look right above my head: eleven feet wide after three hours with a two-man crosscut saw, and the cheddar hanging ten paces away is fifteen feet across!","Armand said cut till she clears. Nobody checked the timber wall posts until the lintel started groaning!","Step right inside the Great Creamery if you like; our copper curd vats are still warm from this morning’s batch."],"again":["Sweeping pale pine sawdust off the sill for the fourth time this week. Least the creamery smells like cedar and fresh butter!","Tell Pascal and Amélie I saw them sneaking yellow curds off the cooling bench not five minutes ago."],"evening":["Vats scrubbed shining clean with boiling water from Célestin’s kettle, and the wide doorway latched tight for the night."],"rain":["With a doorway sawn eleven feet wide, every east breeze blows rain straight onto my clean floor planks."],"winter":["We hang double canvas curtains across Armand’s famous saw-cut once November frost hits."],"known":["Good to see you back by the vat hall! Even Armand finally laughed at my chalk sign over the door."],"trouble":["Not near the creamery doorway! Put that weapon away!","Keep peace in the dairy yard!"],"about":["Armand may be stubborn as an oak stump, yet he makes the finest sharp cheddar in the north country.","Célestin keeps the washhouse kettle humming from five in the morning without ever burning a flue."]},"people":"human"},
  {"id":"marcelin","name":"Marcelin Gagné","sex":"m","age":61,"craft":"hoist rigger and carpenter","looks":"coil of hemp twine over one shoulder, grey sideburns, brass plumb-bob peeking from his waistcoat","temper":"sheepish","day":[[6,[-4.4,-2.8],"checks snapped hoist rope"],[11,[11.6,12.8],"inspects skid-ramp to nowhere"],[16,[-4.8,2.2],"greases oak capstan"],[19,"inn","defends his rigging"],[21,"home"]],"home":"house1","lines":{"hello":["Do not look too hard at that frayed hemp coil by my boots. Two-inch manila rated for two tons, and Armand neglected to mention the cheese weighed three!","See the long slide beyond that gap? Ten good paces of greased pine pointing straight into the hay. Our second attempt. The first is why the cooper walks with a stick.","Still, my fourteen-metre gallows frame has not budged a sixteenth of an inch! Give the oak capstan a turn if you want to feel honest timber work."],"again":["Everybody teases me about the bent wagon and the ramp, yet nobody else volunteered to lift six thousand pounds of cheddar off the dirt!","Look straight past my ramp into the meadows; nicest open view in Three Carts, even if no freight wain ever parked under it."],"evening":["Capstan pawls pinned and the gallows joints checked before dark. She will hang till next century if Armand wants."],"rain":["Wet hemp swells tight and wet pine turns slick as butter; good night to leave the hoist locked."],"winter":["Frost locks the ground piers solid as bedrock, and the giant cheddar rides winter gales without creaking."],"known":["Best pair of hands ever laid on my hoist capstan! Next time Armand builds a monster cheese, we frame the door first."],"trouble":["Whoa, easy! Put that iron down before you nick a hoist rope!","Keep that away from my rigging!"],"about":["Théodore makes the toughest iron straps on the north shore; without his gussets that balance beam would have folded in June.","Roland Brassard carries two measuring cords just in case Armand hides the first one."]},"people":"human"},
  {"id":"pascal","name":"Pascal Couture","sex":"m","age":11,"craft":"curd-stealing boy","looks":"yellow cheddar crumbs around his grin, rolled trouser cuffs, pockets bulging with stolen curds","temper":"cheeky","day":[[7,[-4,5.2],"sneaks yellow cheese curds"],[13,[-3.4,4.8],"shares curds by bench"],[17,[4.2,3.6],"teases loose Jersey cow"],[20,"home"]],"home":"house2","lines":{"hello":["Shhh! Keep your voice down! While Armand argues with the wagon master over measuring cords, Amélie and I test the fresh curds for quality!","Want one? Squeaks right against your teeth when it is warm from the vat!","My sister bets the giant cheese is going to hang there till we grow beards, and honestly I hope she is right."],"again":["Did Simone look this way? Quick, stand in front of the curd tub so she thinks you are inspecting the wood grain!","Rosette the cow followed me twice around the bent wagon trying to lick the salt off my sleeve."],"evening":["Pockets empty, supper bell ringing, and only one tiny stain on my shirt that Ma will never notice."],"rain":["Watching Armand climb up to tie a giant straw hat on a cheese beats the county fair every time!"],"winter":["We built a snow fort right under the skid-ramp last January and pretended it was a fort guarding the cheddar."],"known":["Hey, you never ratted us out to Simone! Take the biggest yellow curd right off the top of the tub!"],"trouble":["Whoa! Put that away! We are only taking cheese curds!","Run, Amélie, somebody brought iron into the yard!"],"about":["Amélie is the best lookout in Three Carts; she can spot Mathilde’s milking pail from fifty paces.","Armand pretends he never sees us near the bench, then leaves an extra scoop right on the corner every Friday."]},"people":"human"},
  {"id":"amelie","name":"Amélie Couture","sex":"f","age":10,"craft":"curd-stealing girl","looks":"ribbon-tied dark braid, apron pocket stuffed with yellow curds, watchful sparkling eyes","temper":"mischievous","day":[[7,[-5.2,6.4],"keeps lookout for curds"],[13,[-5,5.6],"giggles by tasting bench"],[17,[5.4,4.2],"pets loose cow"],[20,"home"]],"home":"house2","lines":{"hello":["Coast is clear! Simone went back inside the creamery and Armand is waving his brass calliper at the sky again!","Pascal eats half his curds before we reach the fence, while I save mine to feed Rosette the cow and the barn cat.","Look how huge that golden wheel is when you stand right underneath it! Looks like the sun got caught in a wooden trap."],"again":["Want to hear a secret? Once they cut a real slice out of the big cheese, half the county is going to line up along the king’s road with bread!","Do not tell Louise at the weigh-house we borrowed her salt shaker."],"evening":["Time to wash yellow cheddar off our fingers at the well before supper!"],"rain":["The giant straw hat makes the cheese look like a fat yellow mushroom growing over the bent wagon!"],"winter":["In winter the snow drifts into a giant white frosting all across the top of the hoops."],"known":["You are our favourite traveller on the king’s road! Even Rosette likes you!"],"trouble":["Hey, stop that! Put it away!","Mathilde! Somebody is waving a weapon by the bench!"],"about":["Pascal swears he could climb the skid-ramp and jump onto the cheese, and I dared him not to break his nose.","Henriette slips us warm oatcakes at the inn back door whenever we help shoo hens out of her herbs."]},"people":"human"},
  {"id":"celestin","name":"Célestin Robitaille","sex":"m","age":35,"craft":"boiler stoker and churn washer","looks":"steam-damp linen shirt, heavy rubberised wash-apron, birch stoking poker in hand","temper":"jovial","day":[[6,"boiler","fires washhouse boiler"],[9,[15.2,-2.8],"steams milk churns in alley"],[15,[14.2,-5.6],"stacks clean copper cans"],[19,"fire","cools off by yard fire"],[21,"home"]],"home":"cabin1","lines":{"hello":["Step lively through our narrow alley! Between Théodore’s hoop-steam and my scalding churn-water, this lane stays warmer than July.","Clean boiling water makes clean sweet cheddar. One sour milk-can spoils a whole vat, and Armand would chase me all the way to Sturgeon’s Gate!","Heard Germaine Lefebvre over at Whitewheel keeps her little cellar cheeses down in a dark stone vault so nobody sees how small they are!"],"again":["Forty tinned churns scalded shining bright before noon! Smells cleaner than a spring creek in here.","Look out the south-east gap between my shed and the coach house; finest breeze off the hayfields whenever the copper vat gets too hot."],"evening":["Firebox banked with green birch, alley swept dry, and every copper churn upside down on the rack."],"rain":["Rain hitting my copper washhouse flue sends up a cloud of white steam you can spot from the king’s road."],"winter":["Everybody crowds into our tight cooperage alley in January just to warm their mittens off my flue pipe."],"known":["Good steady ally to Three Carts! Step by my stove anytime your coat gets damp on the road."],"trouble":["Whoa now! Put that iron up before you puncture my great copper vat!","Out of our working alley with that!"],"about":["Théodore can bend a dry white-oak hoop round a fifteen-foot circle without cracking a single splinter.","Armand talks big, yet he pays every milk farmer honest coin to the last copper crown."]},"people":"human"},
  {"id":"florent","name":"Florent Désormeaux","sex":"m","age":31,"craft":"curd pressman","stayIn":true,"looks":"rolled linen sleeves damp with whey, heavy oak curd-rake at his side, warm cheerful grin","temper":"steady","day":[[6,"creamery","heats morning milk vats"],[9,"creamery","turns iron cheese presses"],[15,[-10.4,-1.2],"stacks fresh milk cans"],[19,"inn","shares dairy supper"],[21,"home"]],"home":"bunkhouse","lines":{"hello":["Step right into the steam and mind the wet planks! Four hundred gallons of morning milk scalding in copper, and twelve honest forty-pound rounds tight in the iron presses.","Everybody outside stares at Armand’s three-ton monster on the gallows, while Simone and I quietly turn out real wagon-sized cheeses that actually fit through a door!","Give the iron press wheel half a turn if you want to hear fresh Three Carts curds sing under pressure."],"again":["Back in the warm steam again? Smells twice as sweet in here as any damp stone cellar over at Whitewheel!","Tell Armand Vat Two just broke clean and bright; pale crumbly curd you could slice with a linen thread."],"evening":["Copper vats scoured bright, iron press screws backed off, and forty fresh cheddar rounds racked up on the loft shelves."],"rain":["Nothing beats working beside hot copper milk vats while summer rain rattles on the cedar roof overhead."],"winter":["In January the whole parish sneaks into the Vat Hall to thaw their fingers over our steam pipes."],"known":["Always welcome inside the Vat Hall, friend! Grab a warm squeaky curd straight off the draining table."],"trouble":["Whoa, easy! Keep that iron away from my copper milk vats!","Take that out of the creamery right now!"],"about":["Simone knows the exact minute curds are ready to salt just by squeezing a fistful between her knuckles.","Armand insists we keep one press screw polished bright in case he ever builds a four-ton sequel."]},"people":"human"}
 ],
 jobs:[
  {"id":"verner-siding.doorway-wager","giver":"armand","title":"Four Feet Too Wide","kind":"mystery","offer":"Roland Brassard keeps waving that yellow wagon road tape claiming my three-ton exhibition cheddar cannot clear a single door in Three Carts, even after we sawed the creamery entrance wider! Pure wagon road pessimism! Check the freshly sawn doorway notch at the Great Creamery, sight Roland’s stretched tape right beside the gallows, and ask Marcelin by the snapped hoist rope what actually happened in May.","ask":"Investigate the failed cheese-moving schemes","steps":[{"do":"find","at":"verner-siding","x":-10.4,"z":1.5,"label":"Measure the sawn-out creamery doorway","text":"Raw pale pine kerfs and fresh sawdust frame an opening sawed out to eleven feet wide, crowned by Simone’s chalk board: SAWN TO 11 FT, STILL SHORT. Across the yard, the hanging cheddar gleams fifteen feet from hoop to hoop.","log":"Confirmed the sawn-out creamery doorway is still four feet narrower than the cheddar."},{"do":"find","at":"verner-siding","x":0,"z":-5.2,"label":"Read Roland’s stretched surveyor tape","text":"Taut yellow linen stretched between two red stakes reads fifteen feet exact right under the cheddar’s shadow. Beside it on the sawhorse rests Armand’s four-foot brass calliper.","log":"Checked the stretched yellow measuring tape confirming the cheddar is fifteen feet wide."},{"do":"ask","who":"verner-siding.marcelin","text":"Marcelin rubs his neck laughing beside the frayed hemp coil. “Two-inch rope snapped on Plan #1, the dray wheels splayed flat on Plan #1-B, and Plan #2’s skid-ramp points straight at empty hayfields! Tell Armand if he cuts one generous tasting slice out of her for the parish, folks will ride fifty miles to see it right where she hangs!”","log":"Marcelin admitted every moving scheme failed and suggested cutting the first tasting slice."}],"reward":{"gold":18,"oatcakes":2},"after":"Hah! Four feet shy only proves we built a champion! All right, I will carve the first grand tasting wedge for the parish. Ride back next trip and see how golden she looks inside!"},
  {"id":"verner-siding.hoist-balance","giver":"armand","title":"Hoops, Grease, and a Loose Cow","kind":"delivery","offer":"Now that we carved our first tasting wedge and folks are lining up off the king’s road, I need the hoist rigging greased before rain hits, fresh oak stock brought to Théodore in the cooperage alley so the cut hoops stay tight, and somebody to help Mathilde settle that runaway Jersey cow Rosette before she eats the whole tasting barrel!","ask":"Keep the sliced cheddar hooped and safe","steps":[{"do":"bring","good":"oil","n":2,"to":"verner-siding.marcelin","text":"Marcelin oils the upper pulley pins and twin capstan bearings till they turn without a creak. “Smooth as fresh butter! Drop that squared timber down the tight alley to Théodore next so he can wedge the cut oak hoops tight.”","log":"Delivered rigging oil to Marcelin Gagné for the cheese-hoist gallows."},{"do":"bring","good":"wood","n":3,"to":"verner-siding.theodore","text":"Théodore steams two crisp oak cleat blocks inside the cooperage alley and nods. “Those three big hoops will never slip a millimetre, even with a giant wedge missing! Go check on Mathilde out by the loose cow next.”","log":"Delivered timber stock to Théodore Lachance in the cooperage alley."},{"do":"ask","who":"verner-siding.mathilde","text":"Mathilde laughs wiping her brow while Rosette chews clover happily beside the gallows. “Gave her a pinch of salt and promised she gets her name on the plaque if she stays off Louise’s porch! Tell Armand the whole yard is ready for the capital judge’s wire.”","log":"Checked in with Mathilde Poirier and calmed Rosette the loose cow."}],"reward":{"gold":24,"stew":2},"after":"Hoops tight, pulleys greased, and the cow behaving herself! Here, read this. The judges are having a plaque made for us. I hope someone told them how wide our door is."},
  {"id":"verner-siding.exhibition-plaque","giver":"armand","title":"Unmoved Since Ninety-Eight","kind":"mystery","offer":"Three Carts freight yard. See Louise inside if you’ve a load to weigh. She knows what’s in most carts before the wheels touch the scale.","ask":"Unpack the Exhibition Monument plaque","steps":[{"do":"find","at":"verner-siding","x":-4.5,"z":16.2,"label":"Open the brass plaque crate by Three Carts Freight Station","text":"Wrapped in wood shavings gleams a heavy slate-and-brass monument plaque reading: THREE CARTS EXHIBITION CHEDDAR, 6,140 LBS, UNMOVED SINCE old, STILL FOUR FEET WIDER THAN ANY DOOR.","log":"Unpacked the cast-brass Exhibition Monument plaque at Three Carts Freight Station."},{"do":"ask","who":"verner-siding.louise","text":"Louise claps her hands laughing. “Unmoved Since old! Wait till travellers on the king’s road read that! Shall we bolt the plaque right onto the gallows front and cut a second grand celebratory wedge for everybody, or throw a yard-wide curd feast right under the balance beam?”","log":"Showed the Exhibition Monument plaque to Louise Courchesne."},{"do":"choose","text":"You hold the gleaming brass Exhibition Monument plaque in the bustling yard while Armand, Roland, the milk carters, and both Couture children crowd around the hanging cheddar.","options":[{"say":"Bolt the brass plaque straight onto the gallows post and carve a second celebratory tasting slice.","then":[{"do":"ask","who":"verner-siding.armand","text":"With four brass bolts the plaque shines straight toward the king’s road, a second thick golden wedge drops onto the tasting barrel, and even Roland Brassard pockets his tape measure to cheer. Armand beams: “Unmoved since ninety-eight, and proud of every ounce!”","log":"Bolted the Exhibition Monument plaque onto the gallows and celebrated with the parish."}],"end":"plaque"},{"say":"Host a roadside curd-and-soup feast beneath the gallows and crown Rosette the cow with a ribbon.","then":[{"do":"ask","who":"verner-siding.armand","text":"Henriette wheels out two kettles of hot soup, Louise slices cheddar for every passing buggy on the king’s road, and Rosette trots proudly round the bent wagon wearing a slate-blue ribbon while Armand bolts the plaque home. “Best monument in the north country!”","log":"Celebrated the Three Carts Monument plaque with a roadside parish feast."}],"end":"feast"}]}],"reward":{"gold":28,"tourtiere":2,"cordial":2},"after":"There she hangs, brass plaque gleaming and straw hat handy for rain! Whenever you pass Three Carts, a fresh wedge of sharp cheddar waits on the barrel for you."},
  {"id":"verner-siding.capstan-pawls","giver":"theodore","title":"Oak Wedges for the Hoist Capstan","kind":"build","offer":"Last week’s test lift chewed two wooden ratchet wedges loose on the west oak capstan under the cheese gallows. Bring squared pine and oak pins and wedge the capstan pawl solid so two hands can heave the balance beam safe.","ask":"Wedge the cheese-hoist capstan","steps":[{"do":"mend","good":{"wood":3,"peg":2},"at":"verner-siding","x":-5.2,"z":2.5,"label":"Drive fresh oak wedges into the west hoist capstan","text":"You drive stout white-oak wedges and iron-bound pins flush through the capstan collar. Every click of the ratchet bites clean and solid under the three-ton load.","log":"Wedged and pinned the west cheese-hoist capstan at Three Carts."}],"reward":{"gold":16,"bannock":2},"after":"Tight as an iron hoop! Give those capstan bars a heave anytime you want to watch the giant beam tilt."},
  {"id":"verner-siding.measuring-rule","giver":"armand","title":"A Proper Measuring Rule","kind":"delivery","offer":"I hear Germaine Lefebvre over at Whitewheel Stone Creamery has been telling the king’s road travellers that my three-ton cheddar is an oak-hooped barn ornament! Carry my wax-stamped Three Carts bragging ribbon and this four-foot brass calliper west to Whitewheel so she can see what a real cheese measures, and bring back whatever pocket-sized cellar sock she dares send in answer!","ask":"Carry Armand’s brass calliper to Whitewheel Creamery","steps":[{"do":"carry","parcel":"Armand’s wax-stamped Three Carts bragging ribbon and four-foot brass calliper","to":"st-charles-creamery.germaine","text":"Germaine Lefebvre eyeballs the four-foot brass calliper with fierce amusement, snorts once, and wraps one of her ripest, most furiously pungent cellar wheels in double cheesecloth. “Give Armand Pelletier this back, traveller, and tell him: At least ours fits through a doorway and tastes of milk, not beeswax!”","log":"Delivered Armand’s brass calliper to Germaine Lefebvre and picked up her furiously ripe Whitewheel cellar wheel."},{"do":"ask","who":"verner-siding.armand","text":"Armand holds the double-wrapped cloth parcel at full arm’s length as half the yard steps back laughing. “Sacre bleu! You can smell that cellar sock from the king’s road!” Then he sneaks one tiny crumb, blinks in grudging surprise, and clears his throat loudly. “Not bad milk, mind you. Still fits in a tea-cup! Here is your coin, friend, and not a word to Germaine that I took a second bite!”","log":"Delivered Germaine’s ripe cellar wheel to Armand Pelletier at Three Carts."}],"reward":{"gold":26,"oatcakes":2,"cordial":1},"after":"Let Whitewheel keep their dark stone cellar! Out here on the king’s road we hang our pride in full daylight where every horse can see it!"}
 ],
 race:"human",
 roadside:true
},
{
 id:"veuve-flagmans-trestle",
 size:"cluster",
 kind:"Wagon road trestle and crossing post",
 on:"road",
 name:"Wagoner’s Trestle",
 x:-16551.5,
 z:-17643.83,
 yaw:-1.55889,
 r:34,
 text:"A forty-six-metre creosote timber wagon road trestle strides straight out over the Gander River gorge beside the king’s road and stops abruptly in mid-air at Bent Five, guarded day and night by striped crossing gates, a ten-metre semaphore mast, and a watchman still waiting on the four-fifteen milk cart from Three Carts.",
 sight:[
  [3.5,-16,12],
  [3.5,-30,13],
  [3.5,-44,14],
  [-18,12,16],
  [-8,-18,14]
 ],
 beacons:[
  {"x":0.1,"z":-5.6,"y":10.6,"colour":16731192,"size":2.2,"night":true,"far":true}
 ],
 buildings:[
  {"id":"trestle","type":"depot","custom":"veuve-trestle-abutment","x":3.5,"z":-2,"a":0,"w":5.2,"d":5.8,"h":10.5,"name":"Gander Timber Trestle & Semaphore","paint":5915437,"seed":182,"open":false},
  {"id":"watchbox","type":"hut","custom":"veuve-flagman-box","x":-8.5,"z":9,"a":1.5708,"w":4.4,"d":4,"h":2.55,"name":"Gander Crossing Watchbox No. 4","paint":13146174,"seed":181,"open":true}
 ],
 props:[
  {"id":"yard","type":"table","custom":"veuve-trestle-yard","x":0,"z":0,"a":0,"fixed":true},
  {"id":"fire","type":"fire","x":-3.8,"z":1.8,"a":0},
  {"id":"bench","type":"bench","x":-3.2,"z":4.6,"a":1.35},
  {"type":"woodpile","x":-12.4,"z":11.6,"a":0.22},
  {"type":"lantern","x":-5.2,"z":10.8,"a":0},
  {"type":"lantern","x":-0.6,"z":8.4,"a":0},
  {"type":"hitch","x":-14.2,"z":14.4,"a":0.12}
 ],
 paths:[
  [-26,14.5,-3.6,14.5,2.2],
  [-3.6,14.5,-3.6,9,1.6],
  [-3.6,9,-6,9,1.4],
  [-3.6,9,-1.4,11.4,1.4],
  [-3.6,9,-2,-4.6,1.4],
  [-2,-4.6,-0.4,-6.2,1.3]
 ],
 doings:[
  {"id":"crank-gates","do":"signal","x":-0.6,"z":11.5,"reach":3.2,"sound":"bell","shared":true,"flag":"veuve-flagmans-trestle.gates","label":"Crank the red-and-white crossing gates","lines":["Iron counterweights groan as the twin striped crossing arms swing down level across the gravel pull-off, and the brass bell atop the crossbuck begins a brisk ceremonial clang for a caravan that has been thirty-eight years overdue.","Zotique checks his brass watch with grave satisfaction: \"Clear track, clear conscience! Never let a wagon argue with the four-fifteen.\""],"rain":"Raindrops drum off the fresh red-and-white paint as the crossing gates settle shut and the brass warning bell rings clear across the wet Gander valley.","winter":"Frozen grease pops in the pedestal gears while the striped gates drop crisp and level above the snow ruts."},
  {"id":"pull-semaphore","do":"signal","x":0.45,"z":-6.25,"reach":3.2,"sound":"wood","shared":true,"flag":"veuve-flagmans-trestle.semaphore","label":"Throw the semaphore interlocking lever","lines":["Heavy iron rods clatter up the ten-metre mast and both painted semaphore blades swing smartly from horizontal DANGER to a forty-five-degree CLEAR while the green Fresnel lens winks out over the empty gorge.","Far out at Bent Five, the red bumper lantern blinks quietly above nothing at all."]},
  {"id":"pump-handcar","do":"signal","x":1.4,"z":-0.6,"reach":3.2,"sound":"wood","shared":true,"flag":"veuve-flagmans-trestle.pump","label":"Pump the walking-beam on The Gander Express","lines":["You throw your weight onto the oak pump handles; the brass flywheel hums, the iron wheels roll forward six inches, and the padlocked safety chain jerks taut with a reassuring clank well short of the five-metre Gander gorge drop.","Zotique taps the yellow plate on the side: \"She makes twelve miles an hour in your imagination, and zero miles an hour into the creek.\""]},
  {"id":"read-timetable","do":"read","x":-4.4,"z":12.8,"reach":3.2,"label":"Read the official Gander Caravan Timetable","lines":["Crisp chalk entries list the full daily schedule: 08:10 NORTH MAIL (DELAYED 38 YRS), 12:45 CROWN SHORE (NO ROAD YET), 16:15 THREE CARTS MILK (STILL WAITING), NEXT REAL CARAVAN (ASK THE CAPITAL).","Signed cleanly at the bottom: BRIDGE KEEPER ON DUTY: Z. PLOUFFE."]}
 ],
 beasts:[
  {"kind":"dog","x":-2.6,"z":16.4,"n":1}
 ],
 finds:[
  {"id":"flagman-whistle","x":-8.8,"z":7.63,"y":0.94,"label":"Open Zotique’s brass signal copper on the signal bell desk","text":"Inside a wool-lined wagon road copper rest a pea-less brass conductor’s whistle, two flasks of brass-lantern beacon oil, and three silver crowns saved from Crown Shore’s old bridge-inspection petty cash.","give":{"gold":3,"oil":2}}
 ],
 people:[
  {"id":"zotique","name":"Zotique Plouffe","sex":"m","age":63,"craft":"road gang crossing bridge keeper","looks":"brass-buttoned wagon road cap, rolled red signal flag tucked under one arm, pocket watch on a braided chain","temper":"earnest","day":[[6,[-1.6,10.6],"checks crossing gate counterweights"],[10,[-3.6,11.2],"chalks the four-fifteen timetable"],[14,[-1.4,-5.4],"oils the semaphore chains"],[18,"bench","watches the empty trestle for smoke"],[21,"home"]],"home":"watchbox","lines":{"hello":["Halt there, traveller! Keep your wheels clear of the gates. The four-fifteen milk cart from Three Carts is due any minute. Thirty-eight years I’ve been here, and I’ve never once had to wave it through. Crown Shore still owes us the far half of the bridge.","Step on up to the crossing if you like, just mind the red bumper lantern out at Bent Five. Gravity works fine even without a draft team."],"pass":["Mind the semaphore arm on your way past, friend. If you want to test the crossing gates or pump the tread cart, go right ahead, she is chained fast to Bent One so nobody sails into the river."],"again":["Back to see if the four-fifteen finally made it, eh? Come on inside the watchbox and warm your hands by the stove. I just polished all six brass lanterns in case Crown Shore changes its mind before supper."],"rain":["Wet cobbles make a poor stop for a loaded cart, even on a road that goes nowhere. Step into the watch house. The tea’s just coming to the boil."],"night":["Red Fresnel lamp high on the mast, red bumper lantern out over the gorge. Any owl flying down the Gander knows right where Bent Five ends."],"winter":["I shovel every plank from the crossing gates out to Bent Five after a blizzard. Never know when the council might pass the bridge vote overnight."],"about":["Armand Pelletier three miles east at Three Carts hangs a three-ton cheddar from an oak gallows. Says my empty trestle is foolish, yet at least my tread cart fits through a doorway!"]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"fallen-pine-saw",
 size:"cluster",
 kind:"Logging road",
 on:"road",
 name:"The Fallen Pine",
 x:-2822.18,
 z:-13886.08,
 yaw:-3.13216,
 r:28,
 text:"A metre-thick white pine lies squarely across the granite bush road with a six-foot crosscut saw already notched in the bark, waiting for two hands.",
 sight:[
  [0,14,14],
  [0,-16,14]
 ],
 buildings:[
  {"id":"shanty","type":"hut","x":7.8,"z":-6.2,"a":-0.48,"name":"Sawyer Shanty","paint":6701865,"seed":91}
 ],
 props:[
  {"id":"pine","type":"sign","custom":"fallen-pine-saw","x":0,"z":0,"a":0},
  {"id":"board","type":"sign","x":-3.8,"z":2.4,"a":0.55,"text":"BUSH ROAD BLOCKED / TWO HANDS ON THE SAW"},
  {"id":"bench","type":"bench","x":-4.8,"z":-1.6,"a":0.45},
  {"id":"lantern","type":"lantern","x":3.2,"z":2.2,"a":0},
  {"id":"crates","type":"crates","x":-5.4,"z":-3.6,"a":0.3}
 ],
 paths:[
  [-8,-9,-3.5,-3,1.5],
  [-3.5,-3,-1.6,0,1.4],
  [1.6,0,6.5,5,1.4]
 ],
 doings:[
  {"id":"saw-pine","do":"saw","x":-1.5,"z":0,"reach":3.4,"label":"Take a handle of the crosscut saw","pair":{"kind":"saw","wait":10,"reach":10,"leave":8,"resident":"henri","residentName":"Henri Beaudoin","verb":"Take the far handle with","solo":"Saw the pine with Henri","secs":95},"lines":["Raker teeth sing cleanly through white pine as golden sawdust bursts from both sides of the kerf.","Pull only on your own stroke and let the far handle draw it back; never push a misery whip."],"flag":"sawed-fallen-pine"}
 ],
 finds:[
  {"id":"oilstone","x":-5.4,"z":-3.6,"y":0.78,"label":"Check the sawyer oilstone copper","text":"Wrapped in oilcloth beside a flat file and brass raker gauge: \"A sharp six-foot whip clears a yard-wide pine in nine honest pulls if neither man rides the blade.\" A spare timber wedge sits tucked below.","give":{"wedge":1}}
 ],
 people:[
  {"id":"henri","name":"Henri Beaudoin","sex":"m","age":48,"craft":"sawyer","looks":"wool toque, rolled flannel sleeves, pine pitch on both knuckles","temper":"dry","day":[[6,"crates","files saw teeth"],[10,"board","eyes fallen pine"],[15,"bench","sharpens wedge"],[19,"shanty","boils tea"],[22,"home"]],"home":"shanty","lines":{"hello":["Last Thursday’s gale dropped a hundred-year pine clean across the track, right over the old surveyor’s marker. Too thick for an axe without spending all afternoon.","Step up to the handle with a friend and pull alternating strokes in time, or press again and I will take the far handle myself. Remember: pull only, never push."],"again":["Raker teeth are filed fresh. Wait for your partner’s pull to finish before you draw back and she will bite straight through.","There is an old brass survey stake pinned right underneath that trunk once the crown rolls clear."],"evening":["Pitch smells richest once the dew settles on the fresh cut. Give her nine clean pulls before dark."],"rain":["Wet bark does not bother a sharp crosscut, just wipe the blade with coal oil when we finish."],"winter":["Frozen white pine rings like a bell under a misery whip. Best work to keep warm by."],"known":["Good steady draw on the handle. Hard to find a partner who never rides the blade."],"trouble":["Keep clear of those teeth. A six-foot crosscut is no plaything."],"about":["Surveyors drove a brass-capped cedar post along this granite ridge back in eighty-seven; half the logging teams on the north shore still set their compasses by it.","Two sawyers keeping honest time clear this trunk in half a minute and split enough dry pine to keep the shanty warm for a week."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"the-doors",
 size:"stop",
 kind:"Meadow of doors",
 on:"bush",
 name:"The Doors",
 x:-27587.45,
 z:-12513.92,
 yaw:3.10557,
 r:44,
 text:"Twenty-three doors in their frames stand in the open grass. None of them have walls.",
 sight:[
  [0,68,9],
  [0,36,16],
  [8,28,10]
 ],
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-19,"a":0,"name":"Hinge Bench","paint":7166535,"seed":61,"open":true}
 ],
 props:[
  {"id":"door-meadow","type":"sign","custom":"doors","x":0,"z":0,"a":0},
  {"id":"hinge-crates","type":"crates","x":-3.5,"z":-17.5,"a":0.2},
  {"id":"oiler-bench","type":"bench","x":4.5,"z":-16.5,"a":-0.35},
  {"type":"woodpile","x":-5.5,"z":-20.5,"a":1.2},
  {"id":"yellow-lamp","type":"lantern","x":6.4,"z":2.7,"a":0},
  {"type":"lantern","x":-2.8,"z":-16.2,"a":0},
  {"type":"sign","x":4.2,"z":16.5,"a":-0.25,"text":"PLEASE KNOCK"}
 ],
 paths:[
  [0,-18,0,26,1.6],
  [-10,0,10,0,1.2],
  [0,-15,4.5,-16.5,1.1]
 ],
 doings:[
  {"id":"door-1","answer":2,"lines":["It knocked before your knuckles touched the paint.","Two quick raps from the empty air on the far side.","“I heard you coming up the path.”"]},
  {"id":"door-3","winter":"The far side of the sill is swept bare to the grass, though nobody has walked past."},
  {"id":"door-9","lines":["The latch catches until you lift with your thumb. Nothing behind it but timothy grass.","It swings wide with a dry sigh."],"rain":"Swollen tight in the frame. It gives half an inch and refuses the rest."},
  {"id":"door-11","lines":["“Entrez donc.”","“Fermez la porte, il y a un courant d’air.”","“On ne passe pas par derrière, monsieur.”"]},
  {"id":"door-14","lines":["“Your boots want grease.”","“South by the creek, two men are still waiting on a bridge.”"],"heard":"after-you"},
  {"id":"door-17","lines":["A small bright click from the latch, as if someone checked it and went back to bed.","Warm pine under your palm, though the sun is off it."],"night":"The brass latch clicks once by itself in the lantern light."},
  {"id":"door-19","lines":["Silence. It is waiting for news.","“Well? What did they say at the pier?”","A faint hum behind the panels, then nothing."]}
 ],
 finds:[
  {"id":"hinge-tin","x":-2.8,"z":-17.2,"y":0.7,"label":"Check the copper of spare hardware","text":"Six brass hinges, three porcelain knobs, and a card in neat pencil: \"Door 11 answers only in French. Door 19 answers only if you bring news.\" Under the paper sits a small flask of oil.","give":{"oil":1}}
 ],
 people:[
  {"id":"mabel","name":"Mabel Corrigan","sex":"f","age":48,"craft":"caretaker","looks":"oilcan in her apron pocket, wool shawl, grey hair pinned with a brass nail","temper":"dry","day":[[6,"leanto","fills oilcan"],[8,"door-meadow","oils hinges"],[12,"oiler-bench","eats lunch"],[14,"door-meadow","checks latches"],[18,"yellow-lamp","lights lantern"],[21,"home"]],"home":"leanto","lines":{"hello":["Knock before you open any of them. I do not care that you can walk round the back. It is rude.","Number nine sticks in damp weather. Lift the latch with your thumb and give it a shoulder.","Do not touch the red one by the path. That one knocks first."],"again":["Back for another go? Someone knocked on fourteen yesterday and a fellow answered from the far side of the lake. Asked if we’d mind taking our boots off.","I oiled every hinge this morning. If one still squeaks, it is doing it on purpose."],"evening":["At dusk the latch on the small yellow one clicks all by itself. I leave a lantern beside it so it does not feel overlooked."],"rain":["Rain swells the pine frames. Four of them refuse to open until the sun comes back, which I can hardly blame them for."],"winter":["Snow drifts right through the empty frames, except number three. Number three stays swept clean on the far side."],"known":["They know your knock now. You can tell by the sound of the wood."],"trouble":["Take that nonsense outside. Well, further outside."],"about":["A surveyor passed through last week looking for a missing mile of road over west of here. He knocked on number seven and walked away very quickly.","Down south by the creek, two men have sat on opposite ends of a bridge for three years. At least my doors make up their minds."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"the-pickerel",
 size:"stop",
 kind:"Roadside monument",
 on:"road",
 name:"The Pickerel",
 x:-22740,
 z:-9106.63,
 yaw:-0.11849,
 r:46,
 text:"A copper fish twelve metres long sits on timber cradles on the granite ridge above the high road. Steps lead into the mouth.",
 sight:[
  [25,54,8]
 ],
 buildings:[
  {"id":"hut","type":"cabin","x":-11,"z":-8,"a":0.55,"name":"Pickerel Works","paint":3889228,"seed":41,"open":true}
 ],
 props:[
  {"id":"pickerel-hull","type":"sign","custom":"pickerel","x":-0.5,"z":-1.5,"a":1.45},
  {"id":"road-sign","type":"sign","x":-7.2,"z":14,"a":0.2,"text":"THE PICKEREL · STEP INSIDE"},
  {"id":"lookout-bench","type":"bench","x":-5.2,"z":8.2,"a":0.35},
  {"id":"paint-drums","type":"barrels","x":-8.2,"z":-3.2,"a":0.3},
  {"type":"crates","x":-12.8,"z":-2.8,"a":-0.2},
  {"type":"woodpile","x":-14.5,"z":-10.5,"a":0.9},
  {"type":"lantern","x":-10.2,"z":-3.2,"a":0},
  {"type":"lantern","x":11.5,"z":4.5,"a":0},
  {"type":"stones","x":10.5,"z":-5.5,"a":0.4}
 ],
 paths:[
  [0,38,0,10,1.8],
  [0,10,8.2,1.5,1.6],
  [-11,-5,-8,2,1.4],
  [-8,2,0,10,1.3],
  [0,10,-5.2,8.2,1.2]
 ],
 doings:[
  {"id":"measure","label":"Check the length board","feet":4,"flag":"pickerel-measured","lines":["The board says the real one was {feet} feet. The white paint on the figure is still tacky.","{feet} feet now. Arthur has nailed a wider slat to the right to make room.","The mark has reached {feet} feet. The old four still shows under two coats of paint."],"rain":"Rain runs off the board. The {feet}-foot mark is still drying.","winter":"Frost along the tacks. The notch for {feet} feet is filed deeper than the rest.","heard":"miss-pells-school"},
  {"id":"enter","lines":["The copper rings underfoot. Through the brass hoop of the eye, the high road sits eight metres below.","Cool and hollow inside the jaw. It smells faintly of stove-polish and lake wind."],"rain":"Dry as a barn inside the jaw. Rain hammers on the dorsal fin.","winter":"Cold copper and a drift of snow on the tongue. The eye stays clear."},
  {"id":"eye-sight","do":"listen","x":2.92,"z":-1.08,"y":1.8,"reach":2.8,"needs":"pickerel-measured","shut":"Arthur’s chalk compass mark sits on the sill. Check the board outside first.","label":"Sight along the brass nail in the eye","lines":["The nail points dead across the treetops to a grey roof on the far hill.","A thin ribbon of woodsmoke rises from that roof. Someone is home."],"night":"One yellow window burns on the far ridge, lined up with the brass nail."}
 ],
 finds:[
  {"id":"scale-card","x":-8.8,"z":-6.4,"y":0.9,"label":"Read the notarised weight card","text":"Signed by Arthur Dubeau and a witness whose surname is illegible. The length has been crossed out three times, each time larger. Under the clip sit two crowns.","give":{"gold":2}}
 ],
 people:[
  {"id":"arthur","name":"Arthur Dubeau","sex":"m","age":63,"craft":"tinsmith","looks":"copper-snips in his belt, solder burns on both thumbs, wool cap","temper":"proud","day":[[6,"hut","stokes stove"],[8,[0.5,5.2],"hammers copper"],[12,"lookout-bench","eats lunch"],[14,[6.5,2.5],"polishes jaw"],[18,[3.2,4.5],"checks paint"],[21,"home"]],"home":"hut","lines":{"hello":["Mind the lower teeth. Fourteen-gauge roofing copper takes a keen edge when you shear it cold, and my mill file wore smooth on Tuesday.","You can look out of the left eye. On a clear morning you can see the hill where my brother-in-law lives.","Four feet even on the dock scale, weighed wet in front of two boys from Chalk Hive. He said it was two."],"again":["Have a look at the board when you go down. I found the old scale book behind the stove and it was closer to five.","I put a fresh coat of stove-polish along the dorsal fin this morning so the seam will not rust."],"evening":["The last sun hits her gill-plate before dark and shines straight down onto the road."],"rain":["Step inside her if the shower gets heavy. Not a single drip comes through the top seam."],"winter":["Snow packs inside the jaw by January and takes an hour with the broom to clear."],"known":["You went straight up the steps the first day without asking a single foolish question. I remember that."],"trouble":["Put that away. A dent in fourteen-gauge copper takes two days to hammer back from the ribs."],"about":["A fellow down by the West Arm keeps a whole shed of things taken out of pike. If you ever haul up a boot, take it to him.","My brother-in-law drove past down on the high road in October and did not lift his eyes once."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"the-tuned-hives",
 size:"camp",
 kind:"Apiary",
 on:"bush",
 name:"The Tuned Hives",
 x:-30469.5,
 z:12399.36,
 yaw:1.5708,
 r:42,
 text:"Eleven white beehives stand in a curve across a sunny clearing, each pitched a step higher than the last.",
 sight:[
  [0,62,10],
  [0,32,16],
  [10,12,10],
  [-10,12,10]
 ],
 buildings:[
  {"id":"honeyhouse","type":"cabin","x":0,"z":-9,"a":0,"name":"Honey House","paint":10189372,"seed":83,"open":true}
 ],
 props:[
  {"id":"hive-row-1","type":"beehives","x":-7.5,"z":1.5,"a":0.25},
  {"id":"hive-row-2","type":"beehives","x":-2.6,"z":-0.6,"a":0.08},
  {"id":"hive-row-3","type":"beehives","x":2.6,"z":-0.6,"a":-0.08},
  {"id":"hive-row-4","type":"beehives","x":7.5,"z":1.5,"a":-0.25},
  {"id":"clover-patch","type":"garden","x":-10.5,"z":-6.5,"a":0.2},
  {"id":"smoker-bench","type":"bench","x":7.2,"z":10.5,"a":-0.55},
  {"id":"apiary-sign","type":"sign","x":4.2,"z":13.5,"a":-0.15,"text":"ELEVEN HIVES · DO NOT WHISTLE"},
  {"type":"lantern","x":-3.8,"z":-4.8,"a":0},
  {"type":"lantern","x":3.8,"z":-4.8,"a":0},
  {"type":"barrels","x":7.5,"z":-8.5,"a":0.4},
  {"type":"woodpile","x":-8,"z":-12.5,"a":0.9}
 ],
 paths:[
  [0,26,0,5,1.6],
  [0,5,-7.5,1.5,1.2],
  [0,5,7.5,1.5,1.2],
  [0,5,0,-5,1.3],
  [0,5,7.2,10.5,1.1]
 ],
 beasts:[
  {"kind":"hen","x":-9.5,"z":-3.5,"n":3}
 ],
 doings:[
  {"id":"hive-c","do":"play","x":-7.5,"z":2.8,"note":0,"order":1,"label":"Tap the bass hive on the left","lines":["A low warm hum answers through the pine lid. First note held steady."]},
  {"id":"hive-e","do":"play","x":-2.6,"z":0.8,"note":4,"order":2,"label":"Tap the third hive","lines":["The brood box answers a major third higher."]},
  {"id":"hive-g","do":"play","x":2.6,"z":0.8,"note":7,"order":3,"label":"Tap the fifth hive","lines":["A clear bright fifth rises out of the entrance board."]},
  {"id":"hive-high","do":"play","x":7.5,"z":2.8,"note":10,"order":4,"flag":"hive-chord","label":"Tap the treble hive on the right","lines":["A high thin hum answers from the top super. Try from the left box to the right."],"finish":"All eleven hives catch the chord together and settle into one warm golden drone across the clearing.","heard":"miss-pells-school"},
  {"id":"hive-duet","do":"duet","x":0,"z":5.2,"reach":3.2,"label":"Sound the eleven-hive chord together","flag":"hive-chord","heard":"miss-pells-school","pair":{"kind":"duet","wait":10,"reach":14,"leave":10,"resident":"emile","residentName":"Émile Turcotte","verb":"Sound the hives with","solo":"Play the duet with Émile Turcotte","secs":10}},
  {"id":"queen-seat","do":"sit","x":0,"z":2.2,"a":0,"y":0.42,"needs":"hive-chord","shut":"The guard bees circle close. Tap the four hives in order from left to right so they know your hand.","label":"Sit between the singing hives","lines":["The bees stream past your shoulders without a single bump, heavy with clover pollen.","Warm wax, basswood blossom, and one steady chord in the sunshine."],"night":"Inside the dark boxes the cluster hums half a tone lower for the night."}
 ],
 finds:[
  {"id":"wax-cup","x":2.2,"z":-7.8,"y":0.85,"label":"Look inside the honey house window","text":"Three jars of pale basswood honey, a cedar pitch-pipe whittled with eleven notches, and a small cake of yellow beeswax. Beside the jar sits a stick of maple sugar.","give":{"sugar":1}}
 ],
 people:[
  {"id":"emile","name":"Émile Turcotte","sex":"m","age":54,"craft":"beekeeper","looks":"linen veil pushed back over a straw hat, cedar smoke copper, warm sunburned hands","temper":"cheerful","day":[[6,"honeyhouse","lights smoker"],[8,"hive-row-2","checks comb"],[12,"smoker-bench","eats bread and honey"],[14,"hive-row-3","tunes entrance"],[18,"honeyhouse","jars honey"],[21,"home"]],"home":"honeyhouse","lines":{"hello":["Good morning! Smell that clover on the wind? The basswood opened on Tuesday and they have been working since five o’clock.","Walk right along the front if you like, only walk slowly and keep your hands easy. Start at the left box and tap each row in turn and you will hear the whole chord.","Eleven strong colonies, every one of them overwintered clean. Best summer I have had in twenty years."],"again":["Welcome back! The third hive put on four pounds of comb since you were here. Have a listen when you go past.","Sun like this makes the whole clearing smell like warm bread."],"evening":["When the dew settles they fan the nectar all evening to dry it down. Stand by the lanterns after supper and you can feel the hum in your boots."],"rain":["A gentle rain washes the dust off the goldenrod and brings the nectar up fresh tomorrow. They stay tucked inside and tidy the cells."],"winter":["I wrap the boxes in tar paper and dry straw and leave them twenty pounds of stores apiece. Put your ear to the side in January and you hear them warm as a kettle."],"known":["They know your step now! Once a colony settles to your chord you can sit right in the middle of the arc without a veil."],"trouble":["Whoa, easy friend, put that down! Sudden swings put the guard bees on edge and nobody wants a sting on a fine day."],"about":["My cousin Anselme is up north at Miss Pell’s school learning his letters. Sent me a card last month with every single letter straight as a fence post.","A neighbour told me there is a toll gate up north of the lake where you can walk right round in the grass. Hope she has clover in her ditch."]},"people":"elf"}
 ],
 jobs:[],
 race:"elf",
 roadside:true
},
{
 id:"the-steeple",
 size:"stop",
 kind:"Drowned church",
 on:"shore",
 name:"The Steeple",
 x:-34500,
 z:-4950,
 yaw:0.79,
 r:48,
 text:"A white church roof and copper belfry stand up out of the West Arm. The nave windows sit flush with the water.",
 sight:[
  [0,28,16],
  [0,-22,10]
 ],
 buildings:[
  {"id":"rectory","type":"cabin","x":-8,"z":-7,"a":0.35,"name":"Old Rectory","paint":6712678,"seed":81,"open":true}
 ],
 props:[
  {"id":"drowned-church","type":"sign","custom":"drowned-roof","x":0,"z":24,"a":0},
  {"id":"shore-jetty","type":"jetty","x":0,"z":5,"to":[0,13],"w":1.8},
  {"id":"parish-boat","type":"rowboat","x":5.5,"z":5.5,"a":0.25},
  {"id":"shore-bench","type":"bench","x":-4.5,"z":2.5,"a":0.25},
  {"id":"jetty-lamp","type":"lantern","x":1.3,"z":12.5,"a":0},
  {"type":"lantern","x":-5.2,"z":-3.2,"a":0},
  {"type":"woodpile","x":-12.5,"z":-9.5,"a":0.4},
  {"type":"sign","x":4.5,"z":-1,"a":-0.2,"text":"ST. JUDE OF THE ARM · MATINS AT SEVEN"}
 ],
 paths:[
  [0,-18,0,6,1.6],
  [-8,-4,0,4,1.3],
  [0,4,-4.5,2.5,1.1]
 ],
 beasts:[
  {"kind":"duck","x":8,"z":15,"n":3}
 ],
 doings:[
  {"id":"row-nave","do":"row","x":0,"z":14,"level":0,"to":{"x":0,"z":30},"reach":3.2,"label":"Row out to the drowned window","lines":["The skiff slides between the sunken eaves toward the open arch."],"finish":"The bow nudges the white sill of the nave window. Green water fills the pews below.","flag":"steeple-rowed"},
  {"id":"nave-bell","do":"ring","x":0,"z":30,"level":0,"reach":3.6,"sound":"bell-ship","flag":"steeple-rung","shared":true,"label":"Pull the wet bell rope through the window","lines":["The brass bell swings once in the copper belfry. The note runs a mile down the bay.","That makes {all} rings since the dam went in. A pair of ducks lift off the ridge beam.","The hemp rope is heavy with lake water, and the clapper still strikes clean."],"winter":"Ice flakes off the belfry louvers when the bell turns.","heard":"pike-museum"},
  {"id":"pew-echo","do":"listen","x":0,"z":29.5,"level":0,"reach":3.6,"needs":"steeple-rung","shut":"Only wind through the belfry. Try the bell rope at the window first.","label":"Listen inside the flooded nave","lines":["Beneath the ringing, a long low hum rises from the drowned floorboards like a held organ stop.","Ripples tap the choir rail one by one, in even four-four time."],"night":"The water inside the arch holds the lantern reflection steady as a votive candle."}
 ],
 finds:[
  {"id":"hymnal-box","x":-6.2,"z":-5.2,"y":0.85,"label":"Open the copper box beside the stove","text":"Twelve water-swollen hymnals pressed flat under two flatirons, and a parish roll listing fourteen families who still row out for Easter. Inside the front cover sits a dry candle and a brass token.","give":{"gold":1}}
 ],
 people:[
  {"id":"luc","name":"Father Luc Tessier","sex":"m","age":72,"craft":"priest","looks":"faded black cassock hemmed up from the mud, knit wool wristlets, spectacles on a cord","temper":"gentle","day":[[6,"rectory","lights stove"],[7,"shore-jetty","rings matins"],[11,"shore-bench","dries hymnals"],[15,"rectory","writes parish roll"],[19,"jetty-lamp","trims lantern"],[21,"home"]],"home":"rectory","lines":{"hello":["Please mind the bottom plank on the jetty, it stays slick after a west wind, and I have been meaning to tack burlap over it since June.","The water came up nine feet when they closed the sluices in eighty-nine, and we never did get the harmonium out of the gallery in time. I worry the reeds have rusted right through by now.","If you have a skiff, you can row straight up to the east arch. The bell rope still hangs dry enough to pull."],"again":["Oh, good, you came back. Did the bell sound a little flat to you today? I keep thinking the dampness gets into the bronze, though the blacksmith tells me bronze does not care.","Two canoes came round the point on Sunday morning and stayed through the whole psalm. I was terribly afraid the rain would spoil their lunch."],"evening":["I hang the lantern at the end of the planks before dusk so nobody bumps the gable in the dark. The white boards are hard to judge on grey water."],"rain":["Rain makes the bay rise two inches by morning. I go down with a stick and check the window sill before breakfast."],"winter":["When the ice locks tight around the nave I can walk straight out to the window without getting my boots wet. Only I worry about the thaw every March."],"known":["You pulled the rope gently last time. Some fellows yank it till the whole belfry shudders."],"trouble":["Oh dear, please put that down. There is nothing out here to shoot, only grebes and the old shingle roof."],"about":["Gordon McLachlan has a fishing shed north up the Arm where he keeps odd things cut out of pike. I gave him our missing vestry key once, though it turned out to be a padlock key from a freight cart.","Sometimes when the bay goes dead calm in August you can still see the brass candle-sticks sitting straight on the altar."]},"people":"gral"}
 ],
 jobs:[],
 race:"gral",
 roadside:true
},
{
 id:"grand-nipissing",
 size:"cluster",
 kind:"Unfinished hotel",
 on:"shore",
 name:"The Inn Without Walls",
 x:31460,
 z:-9350,
 yaw:-1.57,
 r:34,
 text:"Five floors of carpeted staircase stand above the bluff, with a desk at the foot and no walls yet. The clerk is taking bookings.",
 sight:[
  [-18,-62,18],
  [0,-62,18],
  [0,32,16]
 ],
 buildings:[
  {"id":"lobby","type":"bandstand","x":9.5,"z":-6.5,"a":-0.35,"name":"The Grand Nipissing","paint":8139822,"seed":42,"open":true}
 ],
 props:[
  {"id":"stair","type":"sign","custom":"grand-stair","x":0,"z":3.5,"a":0},
  {"id":"desk","type":"table","x":6.2,"z":-3.5,"a":-0.35},
  {"id":"bench-w","type":"bench","x":-6.5,"z":9.5,"a":0},
  {"id":"bench-e","type":"bench","x":6.5,"z":9.5,"a":0},
  {"id":"sign","type":"sign","x":-8.5,"z":-13.5,"a":2.8,"text":"THE GRAND NIPISSING"},
  {"id":"lantern1","type":"lantern","x":-4.8,"z":-9.5,"a":0},
  {"id":"lantern2","type":"lantern","x":-4.5,"z":7.2,"a":0},
  {"id":"flag","type":"flag","x":-7.5,"z":3.5,"a":0,"colour":8135977},
  {"type":"crates","x":9.2,"z":-1.2,"a":0.3}
 ],
 paths:[
  [-12,-24,-6.5,-10,1.8],
  [-6.5,-10,-3.5,-1.5,1.6],
  [-3.5,-1.5,-1.5,7.5,1.5],
  [-3.5,-1.5,6.2,-3.5,1.4],
  [-6.5,9.5,6.5,9.5,1.3]
 ],
 doings:[
  {"id":"book","do":"sign-on","x":5.8,"z":-3.5,"y":0.85,"label":"Sign the hotel register","lines":["Sixteen entries since old. Bramble writes you down for Room 40{n}, fourth landing, lake side.","Bramble blots the page with care. \"Room 40{n}. The towels are on the third post.\"","Bramble slides a numbered brass tag across the desk and points upward."],"night":"Bramble lowers the lamp wick. \"Keep one hand on the brass rail past the second turn.\"","rain":"Bramble hands you a dry receipt and nods toward the shelter beneath the third landing.","winter":"Bramble blows on his fingers before dipping the nib. \"Fourth floor is swept.\"","flag":"grand-guest"},
  {"id":"bell","do":"ring","x":6.6,"z":-2.6,"y":0.85,"label":"Ring the desk bell","lines":["A clear brass note carries out over the bay. Nobody comes down the stairs.","Bramble straightens his collar and adjusts the inkwell.","Two gulls lift off the top rail and circle west."],"night":"The bell carries a long way in the cold air. Somewhere above, a dry tread settles."},
  {"id":"room-key","do":"turn","x":0,"z":7.5,"y":12.1,"label":"Unlock Room 402 on the fourth landing","needs":"grand-guest","shut":"Sign the hotel register downstairs first.","lines":["You hold the brass key up to the open air beside the walnut bench. Lake Nipissing lies wide below.","A breeze turns the brass tag on your thumb. The whole west horizon belongs to Room 402."],"night":"Every lantern on the south shore shows like a pinhead from this height."}
 ],
 finds:[
  {"id":"tag","x":9.2,"z":-1.2,"y":0.85,"label":"Examine the brass baggage tag","text":"Stamped GRAND NIPISSING, ROOM 402, with a pencil note tied to the loop: \"Scale looks right from up here. Going north of Trout Lake to begin.\" Two crowns sit folded inside the leather sleeve.","give":{"gold":2}}
 ],
 people:[
  {"id":"bramble","name":"Edmund Bramble","sex":"m","age":56,"craft":"desk clerk","looks":"starched collar, brass tiepin, leather register tucked under one arm","temper":"formal","day":[[6,"desk","keeps ledger"],[12,"lobby","waits for guests"],[17,"bench-w","watches sunset"],[19,"desk","keeps ledger"],[22,"home"]],"home":"lobby","lines":{"hello":["Good day. Fourth landing is open, fifth is aired, and if you will just sign on the lower line, well, the directors had a very clear drawing from an architect in the royal foundry who had never actually come north of the narrows, though his lettering was handsome.","Single or double, both look west over the bay. Take the left rail going up."],"again":["Welcome back. I swept the pine needles off your landing this morning.","We put fresh oil in the lobby lamps and turned the carpet on the second flight so it wears even."],"evening":["Go up to the fifth landing now. The lake turns copper for ten minutes right before the wind drops."],"rain":["Stand beneath the third landing until it passes. The oak underneath stays dry."],"winter":["Best season for the Wilton runner. Not a moth on the whole bluff."],"known":["I kept the corner bench brushed for you. Most people stop at the second landing and turn round."],"trouble":["Put that away, please. Guests are reading upstairs."],"about":["Four thousand crowns on red carpet before anyone priced lumber, and then the syndicate fell out over whether the dining room ought to face the water or the road, and by October the barge had gone back to Sturgeon’s Gate, which reminds me, did you want a morning call?","A fellow in a heavy wool coat booked the bridal suite in July and walked off toward the northeast ridge with a sawdust scoop."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"the-hermits",
 size:"cluster",
 kind:"Two solitudes",
 on:"bush",
 name:"The Hermits",
 x:-36401.5,
 z:-15081.21,
 yaw:-1.5708,
 r:46,
 text:"Two tidy cabins stand forty paces apart in the deep bush, facing away from each other. A single clothesline runs between them.",
 sight:[
  [0,62,10],
  [0,34,14],
  [-14,-2,10],
  [14,-2,10]
 ],
 buildings:[
  {"id":"west-cabin","type":"cabin","x":-14,"z":-2,"a":-1.57,"name":"West Solitude","paint":5726552,"seed":85,"open":true},
  {"id":"east-cabin","type":"cabin","x":14,"z":-2,"a":1.57,"name":"East Solitude","paint":7231816,"seed":86,"open":true}
 ],
 props:[
  {"id":"shared-well","type":"well","custom":"hermits-slate-well","x":0,"z":-2,"a":0},
  {"id":"shared-line","type":"washing","x":0,"z":4.5,"a":0},
  {"id":"west-bench","type":"bench","x":-18.5,"z":-2,"a":-1.57},
  {"id":"east-bench","type":"bench","x":18.5,"z":-2,"a":1.57},
  {"id":"west-wood","type":"woodpile","x":-13,"z":-8.5,"a":0.2},
  {"id":"east-wood","type":"woodpile","x":13,"z":-8.5,"a":-0.2},
  {"id":"west-lamp","type":"lantern","x":-17.8,"z":0.8,"a":0},
  {"id":"east-lamp","type":"lantern","x":17.8,"z":0.8,"a":0},
  {"type":"sign","x":-7.5,"z":12,"a":0.2,"text":"NO VISITORS"},
  {"type":"sign","x":7.5,"z":12,"a":-0.2,"text":"ALSO NO VISITORS"}
 ],
 paths:[
  [0,26,0,-2,1.5],
  [-18,-2,18,-2,1.2],
  [0,-2,0,4.5,1.1]
 ],
 doings:[
  {"id":"call-across","do":"shout","x":0,"z":1,"words":"WHO MOVED MY BUCKET?","label":"Call across the forty paces","lines":["Both cabin doors shut a quarter inch tighter. Come back tomorrow to hear what the bush gives back.","Only the wind in the spruce answers today. The clearing holds a voice until the next morning."],"night":"Your voice rolls between the two dark roofs and stops dead at the well."},
  {"id":"check-line","do":"listen","x":0,"z":4.5,"shared":true,"label":"Check the shared clothesline","lines":["One grey wool shirt pinned from the west, one brown flannel pinned from the east, three clothespins apart.","Visitor number {all} to inspect the line. Both collars are mended with the exact same green thread."],"rain":"Both shirts hang heavy in the rain. Neither man will walk out while the other might be looking.","heard":"the-gate"}
 ],
 finds:[
  {"id":"well-note","x":1.4,"z":-2,"y":0.85,"label":"Read the chalk slate on the well curb","text":"Two different handwritings on opposite edges. Left side: \"BUCKET WAS LEFT TWO INCHES EAST.\" Right side: \"WIND.\" Beneath the slate sits a dry pouch of tea and a lump of maple sugar.","give":{"sugar":1}}
 ],
 people:[
  {"id":"owen","name":"Owen Kavanagh","sex":"m","age":64,"craft":"hermit","looks":"knitted scarf even in July, damp-stained boots, cautious look over his shoulder","temper":"worried","day":[[6,"west-cabin","checks chimney"],[8,"shared-well","draws water"],[11,"west-bench","frets over wood"],[15,"west-wood","stacks birch"],[19,"west-lamp","checks oil"],[21,"home"]],"home":"west-cabin","lines":{"hello":["Please do not slam the gate. I know there is no gate, only the spruce boughs snap loud when someone walks through and I worry it is a bear in the root cellar.","I came out here for peace and dry feet, and now the well bucket is never where I set it. Someone shifted it two inches east on Tuesday.","Keep your voice down if you are staying a minute. Sound carries terribly on still air."],"again":["Oh, you came back. Did you check if the roof ridge looked sagged from the trail? I thought I heard a rafter tick last night.","My wool shirt dried faster than usual today. I am half worried someone wrung it out when I was inside."],"evening":["I keep the porch lamp low so it will not draw moths, though if I turn it out altogether I trip on the chopping block."],"rain":["Rain gets right under the west sill when the wind backs round. I have four rags stuffed along the baseboard already."],"winter":["If the stove pipe clogs in January I will be smoked out before sunrise. I sweep it every second Thursday just to be sure."],"known":["At least you wipe your boots before walking past the woodpile. Most folk kick bark everywhere."],"trouble":["Oh heavens, put that away, a shot out here would bring down every loose branch in the clearing."],"about":["There is a strange fellow living somewhere over on the east side of this ridge, though I have never properly seen him. Probably borrows my clothesline when the wind is right.","I hear there is a toll gate east of here where a woman asks questions all day. Sounds exhausting."]},"people":"elf"},
  {"id":"remi","name":"Rémi Rochon","sex":"m","age":66,"craft":"hermit","looks":"rolled sleeves, confident stance, sawdust in his eyebrows, cooper’s apron","temper":"certain","day":[[6,"east-cabin","boils coffee"],[9,"shared-well","draws water"],[12,"east-bench","reads almanac"],[15,"east-wood","splits cedar"],[19,"east-lamp","lights lamp"],[21,"home"]],"home":"east-cabin","lines":{"hello":["You are the first soul to pass this ridge in four years. Nearest neighbour is twenty-two miles east in Sturgeon’s Gate, measured by compass.","That brown cabin behind the well? Old forest cache from seventy-eight, completely empty. Chimney smoke is just swamp mist catching the flue.","Look at the moss on the birch trunks. Proves we are facing dead south, whatever your pocket compass says."],"again":["Second visitor in four years, then. Must be a new logging road going in south of us, though I know for a fact there is nothing but muskeg for twelve miles.","A grey shirt blew onto my line from Sturgeon’s Gate last week in that gale. Good stout wool, too."],"evening":["Nothing out here after dark except owls. That other lantern you see through the pines is swamp gas off the creek."],"rain":["Never rains past noon in this township. Look at that grey sky, it will clear in twenty minutes."],"winter":["Best thing about being twenty miles from everybody is the well never freezes. Underground hot spring runs right beneath this hill."],"known":["Glad you came back. You are the only person around here who understands geography."],"trouble":["Put that iron away. No wolves on this side of the watershed, never have been."],"about":["I heard somebody built twenty-three doors in a field south of here. Nonsense, of course. Those are first survey markers from the canal."]},"people":"elf"}
 ],
 jobs:[
  {"id":"the-hermits.owen-letter","giver":"owen","title":"Thirty Paces, Strictly By Post","kind":"delivery","offer":"I do not speak to Rémi Rochon, as you can see by the way our chimneys face, so I cannot thank him for pinning my good wool socks back on the line. Slip this note across to his porch and tell him the third wooden peg is cracked.","ask":"Carry Owen Kavanagh’s note thirty paces to Rémi Rochon","steps":[{"do":"carry","parcel":"Owen Kavanagh’s stiffly folded note","to":"the-hermits.remi","text":"Rémi reads the note without lifting his eyes from the spruce and folds a crisp answer in return. “Tell Owen Kavanagh the peg was cracked in eighty-eight, and I am hanging a red flannel shirt and a brass bell in the middle so nobody miscounts sides.”","log":"Delivered Owen Kavanagh’s note across the clearing to Rémi Rochon."},{"do":"ask","who":"the-hermits.owen","text":"Owen reads Rémi’s slip, grunts once, and tucks it into his waistcoat. “A brass bell on the line. Sensible enough, for a neighbour I do not have.”","log":"Brought Rémi Rochon’s reply back to Owen Kavanagh."}],"reward":{"gold":8,"oatcakes":1},"after":"A bright red flannel shirt and a tiny brass bell now hang squarely at the midpoint of the shared clothesline.","changes":{"prop":"hermits-shirt-bell"}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"the-gate",
 size:"stop",
 kind:"Field toll",
 on:"bush",
 name:"The Gate",
 x:-19073.37,
 z:-14449.24,
 yaw:0.01887,
 r:44,
 text:"A single timber toll bar stands across a dirt track in an open meadow. There is no fence on either side.",
 sight:[
  [0,62,14],
  [0,36,28],
  [0,-34,28],
  [-34,2,26],
  [34,2,26],
  [-24,24,20],
  [24,24,20],
  [-24,-24,20],
  [24,-24,20]
 ],
 buildings:[
  {"id":"booth","type":"leanto","x":-6.5,"z":-2,"a":0.35,"name":"Toll Booth","paint":6181958,"seed":84,"open":true}
 ],
 props:[
  {"id":"toll-bar","type":"fence","x":-4.2,"z":2.5,"to":[4.2,2.5]},
  {"id":"gate-sign","type":"sign","x":5.8,"z":5.5,"a":-0.2,"text":"TOLL: ONE CROWN · WALKING ROUND: FREE"},
  {"id":"gate-lamp","type":"lantern","x":-4.6,"z":2.8,"a":0},
  {"id":"gate-flag","type":"flag","x":-6.5,"z":-5.2,"a":0,"colour":9189931},
  {"id":"gate-bench","type":"bench","x":-6.5,"z":4.5,"a":0.45},
  {"id":"gate-hitch","type":"hitch","x":9.5,"z":-1.5,"a":-0.3},
  {"type":"woodpile","x":-10.5,"z":-3.5,"a":0.5},
  {"type":"crates","x":-9.5,"z":1.2,"a":0.2}
 ],
 paths:[
  [0,26,0,-16,1.6],
  [-6.5,0,0,2.5,1.2],
  [0,2.5,-6.5,4.5,1.1]
 ],
 beasts:[
  {"kind":"horse","x":10.5,"z":-3,"n":1,"a":-0.5}
 ],
 doings:[
  {"id":"pay-toll","do":"bribe","x":-2.2,"z":3.8,"cost":{"gold":1},"flag":"gate-paid","shared":true,"short":"Your purse is light. Did you know the grass on the right is dry today?","label":"Pay one crown at the toll bar","lines":["Maeve drops the crown into a copper cup and lifts the bar cleanly. That makes {all} honest crossings this year.","She marks a neat stroke in her ledger. {all} travellers have chosen the bar over the ditch."],"heard":"the-hermits"},
  {"id":"lift-bar","do":"turn","x":0,"z":2.5,"needs":"gate-paid","shut":"The iron pin stays dropped until you have paid the crown. The grass on either side is wide open.","label":"Lift the counterweight bar yourself","lines":["The cedar pole swings up smoothly on its iron pin. Maeve gives you a quiet nod from the booth.","You lower the bar behind you until the pin clicks back into the slot."],"night":"The counterweight creaks in the lantern light and settles back on its rest."}
 ],
 finds:[
  {"id":"toll-book","x":-5.6,"z":-1.2,"y":0.85,"label":"Look at the open toll ledger","text":"Two columns ruled in red pencil: \"THROUGH THE BAR: 19\" and \"ROUND THE RIGHT POST: 412\". Underneath, a folded handkerchief holds two oatcakes.","give":{"oatcakes":2}}
 ],
 people:[
  {"id":"maeve","name":"Maeve Phelan","sex":"f","age":61,"craft":"tollkeeper","looks":"grey shawl pinned with brass, copper coin-cup at her elbow, sharp quiet eyes","temper":"inquiring","day":[[6,"booth","brews tea"],[8,"gate-bench","watches track"],[13,"booth","counts ledger"],[16,"gate-bench","watches track"],[19,"gate-lamp","lights lantern"],[21,"home"]],"home":"booth","lines":{"hello":["Will you be going through the bar today, or round by the juniper?","Have you noticed how much shorter the straight track is by three full paces?","Would you care for a paper receipt if you pay the crown?"],"again":["Back from the west already, or did you only walk round to see the other side of the sign?","Did the mud hold up on the grass track, or are your boots wet?"],"evening":["Should I leave the lantern high on the left post so folk can find the gap in the dark?"],"rain":["Does it seem fair to you that the free path turns to clay in October while the toll track stays gravel?"],"winter":["When the snow drifts four feet deep on both sides, do you know how many folk suddenly remember where the bar is?"],"known":["Since you paid once already, would you rather work the counterweight yourself?"],"trouble":["Why would a person draw steel at a gate with forty yards of open meadow on both sides?"],"about":["Have you met the two men living alone together in the deep bush west of here?","Did Walter Finch ever get across that creek south of us, or is he still waiting on his neighbour?"]},"people":"dwarf"}
 ],
 jobs:[],
 race:"dwarf",
 roadside:true
},
{
 id:"the-porch",
 size:"stop",
 kind:"Ridge veranda",
 on:"bush",
 name:"The Porch",
 x:-33917.84,
 z:-6593,
 yaw:-1.55814,
 r:44,
 text:"A small log house stands behind a wide timber-edged sitting yard with three benches, a rope swing, and a kettle always over the coals.",
 sight:[
  [0,38,18]
 ],
 buildings:[
  {"id":"porch-house","type":"cabin","x":0,"z":-9,"a":0,"name":"Seven-Seat Porch","paint":7165510,"seed":181,"open":true}
 ],
 props:[
  {"id":"bench-west","type":"bench","x":-5.2,"z":1.8,"a":0},
  {"id":"bench-mid","type":"bench","custom":"porch-tea-bench","x":0,"z":1.8,"a":0},
  {"id":"bench-east","type":"bench","x":5.2,"z":1.8,"a":0},
  {"id":"porch-swing","type":"swing","x":-9.2,"z":4.5,"a":1.82},
  {"id":"tea-kettle","type":"kettle","x":8.5,"z":3.2,"a":0},
  {"id":"tea-fire","type":"fire","x":8.5,"z":4.4,"a":0},
  {"id":"porch-sign","type":"sign","x":6.2,"z":11.5,"a":-0.2,"text":"WIDE ENOUGH FOR SEVEN"},
  {"type":"washing","x":-12.2,"z":-6.2,"a":0.7},
  {"type":"garden","x":11.2,"z":-7.5,"a":-0.2},
  {"type":"woodpile","x":-10.5,"z":-11,"a":0.3},
  {"type":"lantern","x":-6.5,"z":-2,"a":0},
  {"type":"lantern","x":6.5,"z":3.5,"a":0}
 ],
 paths:[
  [0,28,0,1.8,1.6],
  [-9.2,4.5,8.5,3.8,1.3],
  [0,-5,0,1.8,1.4]
 ],
 beasts:[
  {"kind":"cat","x":0.9,"z":2.8,"n":1},
  {"kind":"hen","x":9.8,"z":-2.5,"n":3}
 ],
 doings:[
  {"id":"try-swing","do":"sit","x":-9.2,"z":4.5,"a":1.82,"y":0.5,"flag":"porch-swung","label":"Sit in the porch swing","lines":["The hemp ropes creak softly as the ridge breeze catches your boots.","From the swing you can count five layers of pine hills rolling south."],"rain":"Warm cedar smell rises from the damp timber while rain drops off the swing beam."},
  {"id":"pour-tea","do":"light","x":8.5,"z":3.8,"needs":"porch-swung","shut":"Take a turn on the swing first. Aline never lets anybody pour tea standing up.","label":"Stir the embers under the kettle","lines":["Spruce coals brighten red and the black kettle begins to hum.","Steam curls out of the spout. The cat opens one eye from the middle bench."],"night":"The embers throw a steady orange ring across all three benches.","heard":"the-lost-mile"}
 ],
 finds:[
  {"id":"porch-tin","x":-0.8,"z":-8.2,"y":0.9,"label":"Check the biscuit copper by the door","text":"A red copper kept dry inside the doorway for riders who arrive after Aline has gone to bed. Inside sits a wrapped oatcake.","give":{"oatcakes":1}}
 ],
 people:[
  {"id":"aline","name":"Aline Simard","sex":"f","age":73,"craft":"builder","looks":"knitted shawl over her shoulders, silver hair in a loose twist, carpenter’s pencil behind one ear","temper":"hospitable","day":[[6,"tea-fire","lights coals"],[8,"bench-mid","drinks tea"],[12,"porch-house","makes soup"],[14,"porch-swing","sits in swing"],[18,"tea-kettle","boils kettle"],[21,"home"]],"home":"porch-house","lines":{"hello":["Pick whichever bench catches the sun best for you. I built three so nobody has to share an elbow.","A house only needs room for a bed and a stove. The real living happens outside with a view of the trees.","Try the swing on the west end before you go. I hung it from white pine so it rides smooth."],"again":["Welcome back up the hill. Kettle is nearly there if you want to give the coals a poke.","The cat took the middle seat all morning, so the east bench is the warm one."],"evening":["Best hour on the ridge is right now, when the wind drops and the smoke goes straight up."],"rain":["I like watching a shower come over the pines from the doorway. You can smell the balsam a mile off."],"winter":["I shovel a path to the swing even in January. Put on a good coat and ten minutes in the crisp air clears your head."],"known":["Good to see you resting your boots here again. There is always a dry seat for you."],"trouble":["Put that away before you frighten the hens. Nobody brings iron onto this porch."],"about":["North of here on the high rock, Yvette Dunlop has been measuring the same mile since June. Tell her to come down for supper sometime.","If you head south-west to the narrows, Calum McIntyre runs the ferry with a very polite retriever."]},"people":"krell"}
 ],
 jobs:[],
 race:"krell",
 roadside:true
},
{
 id:"pike-museum",
 size:"stop",
 kind:"Fishery shed",
 on:"shore",
 name:"Pike Museum",
 x:-39500,
 z:940,
 yaw:0.79,
 r:42,
 text:"A weathered netshed on a granite point of the West Arm. Shelves along the wall hold things taken out of pike.",
 sight:[
  [0,-62,9],
  [-6,-20,9],
  [0,-26,12],
  [0,24,12]
 ],
 buildings:[
  {"id":"shed","type":"netshed","x":0,"z":-2,"a":0,"name":"Pike Museum","paint":4610899,"seed":82,"open":true}
 ],
 props:[
  {"id":"museum-jetty","type":"jetty","x":0,"z":12,"to":[0,26],"w":1.8},
  {"id":"fish-rack","type":"fishrack","x":-7.5,"z":2.5,"a":0.4},
  {"id":"gill-nets","type":"nets","x":7.5,"z":1,"a":-0.3},
  {"id":"work-table","type":"table","custom":"pike-curio-table","x":-5.5,"z":-2.5,"a":0.2},
  {"id":"shed-boat","type":"rowboat","x":6.5,"z":9.5,"a":-0.4},
  {"id":"museum-sign","type":"sign","x":-2.4,"z":-11.5,"a":0.45,"text":"PIKE MUSEUM · FOUND INSIDE"},
  {"id":"pier-lamp","type":"lantern","x":1.3,"z":25.2,"a":0},
  {"type":"lantern","x":-3.8,"z":2.2,"a":0},
  {"type":"barrels","x":6.2,"z":-5.2,"a":0.3},
  {"type":"bench","x":-4.2,"z":7.5,"a":0.35},
  {"type":"washing","x":-11.5,"z":-6,"a":0.5}
 ],
 paths:[
  [0,-22,-4.6,-11.5,1.5],
  [-4.6,-11.5,-7.2,-3,1.4],
  [-7.2,-3,-4.5,3.2,1.4],
  [-4.5,3.2,0,5.2,1.4],
  [0,2.2,0,12,1.6],
  [0,7,-4.2,7.5,1.1]
 ],
 beasts:[
  {"kind":"duck","x":-6,"z":19,"n":2},
  {"kind":"cat","x":3.2,"z":-1.5,"n":1}
 ],
 doings:[
  {"id":"donate-pike","do":"donate","x":-4.6,"z":-2.5,"y":0.85,"cost":{"fish":1},"flag":"pike-donor","shared":true,"short":"Gordon peers into your basket. Bring a whole fish if you want it opened on the table.","label":"Hand Gordon a fish for the table","lines":["Gordon slits it cleanly and sets a bent brass cufflink on the pine shelf. Exhibit number {all}.","Inside this one: a glass marble and half a leather bootlace. Gordon labels both in pencil. {all} on the shelf now.","Nothing in the belly but two minnows and a copper penny from eighty-four. Gordon puts the penny in the jar. Total {all}."],"heard":"the-steeple"},
  {"id":"back-shelf","do":"listen","x":1.8,"z":-4.8,"y":0.9,"needs":"pike-donor","shut":"A flour sack covers the top shelf. Gordon only lifts it for folk who have brought a fish to the table.","label":"Listen to the watch on the top shelf","lines":["Taken from a twenty-four-pounder off Goose Point in ninety-one. The brass watch still ticks five minutes slow.","Gordon winds it every Sunday with a watch key he took out of a smaller pike two summers later."],"night":"In the quiet shed the watch ticks loud enough to hear from the doorway."}
 ],
 finds:[
  {"id":"shelf-ledger","x":-1.6,"z":-4.2,"y":0.9,"label":"Read the shelf catalogue","text":"Forty-one entries in blue ink: three spoons, one silver thimble, two pipe stems, a baby’s moccasin, and a brass surveyor’s plumb bob. Tucked inside the back page lies a spare fishing lure and a crown.","give":{"gold":1}}
 ],
 people:[
  {"id":"gordon","name":"Gordon McLachlan","sex":"m","age":67,"craft":"collector","looks":"leather apron spotted with scales, pencil behind his ear, silver watch chain","temper":"chatty","day":[[6,"shed","opens shutters"],[8,"work-table","cleans fish"],[12,"shed","polishes brass"],[15,"museum-jetty","watches lines"],[18,"pier-lamp","lights lantern"],[21,"home"]],"home":"shed","lines":{"hello":["Come right in, mind the bucket by the sill, that is soaking a harness buckle I took out of a jackfish last Thursday, no, Wednesday, because Wednesday was when my nephew brought the salt pork from Three Carts and we got talking about his mother’s rheumatism, which reminds me, have you seen the silver spoon on shelf two?","Everyone thinks it is the big ones that swallow the good brass, twenty-pounders and up, only the best pocketwatch I ever found was inside a skinny twelve-pounder off the narrows in ninety-one, or maybe ninety-two, the year the ice went out late and the barge lost her rudder pin.","Bring me any fish you haul out of the Arm and I will open it right here on the pine boards and put your name on the card."],"again":["Ah, it is yourself! I meant to tell you last time about the brass thimble, wait, where did I set the card? Anyway, my cousin swore it belonged to his wife’s sister who dropped it off a wharf in Crown Shore, which is thirty miles east, though pike do travel when the smelt run.","The cat knocked the glass jar of buttons off the rail this morning and I spent an hour sorting the bone ones from the pearl ones."],"evening":["I put the lantern out at the end of the jetty so the boys trolling at dusk know where the rock shelf ends, because last August a fellow tore two planks out of his skiff right there and lost a perfectly good copper bailer that turned up in a pickerel three weeks later."],"rain":["Wet days are best for cleaning brass. I sit by the stove with vinegar and ash and go right down the second shelf, though half the time I start reading the old dates on the cards and forget which spoon I polished."],"winter":["Folk fish through the ice right off the point in February and bring the bellies straight up to the stove. Cold work on the fingers, mind you."],"known":["Your card is pinned right beside the top shelf now, under the watch. I wrote the date in ink so the damp will not lift it."],"trouble":["Easy now, put that away before you knock down shelf three, there is a porcelain doorknob up there that took me ten years to dry out."],"about":["Down the bay is old Father Tessier’s drowned church, you can see the copper cross from the point on a clear morning. He brought me a rusty key once thinking it was his vestry key, only it had a high road stamp on the bow.","There is a tinsmith over on the high road who built a giant fish out of roofing sheets. Never once asked me what goes inside one."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"after-you",
 size:"cluster",
 kind:"One-lane bridge",
 on:"river",
 name:"After You",
 x:-36140,
 z:-5704,
 yaw:0,
 r:56,
 text:"Two wagons face each other across a one-lane bridge. Both drivers have built houses.",
 sight:[
  [0,-58,10],
  [0,66,12],
  [0,-20,18],
  [0,56,18],
  [-9.5,-4,12],
  [9.5,44,12]
 ],
 buildings:[
  {"id":"north-house","type":"cabin","x":-9.5,"z":-4,"a":0.45,"name":"North Abutment","paint":6057560,"seed":51,"open":true},
  {"id":"south-house","type":"cabin","x":9.5,"z":44,"a":-2.65,"name":"South Abutment","paint":7296324,"seed":52,"open":true}
 ],
 props:[
  {"id":"bridge","type":"footbridge","x":0,"z":8,"to":[0,32],"w":2},
  {"id":"north-wagon","type":"cart","x":0,"z":5.4,"a":0},
  {"id":"south-wagon","type":"cart","x":0,"z":34.6,"a":3.14},
  {"id":"north-sign","type":"sign","custom":"after-you-post","x":3.4,"z":5.8,"a":-0.2,"text":"AFTER YOU"},
  {"id":"south-sign","type":"sign","x":-3.4,"z":34.2,"a":2.94,"text":"NO, AFTER YOU"},
  {"id":"north-garden","type":"garden","x":-9.5,"z":-11.5,"a":0.1},
  {"id":"south-garden","type":"garden","x":9.5,"z":51.5,"a":-0.1},
  {"id":"north-bench","type":"bench","x":-4.2,"z":2.5,"a":0.3},
  {"id":"south-bench","type":"bench","x":4.2,"z":37.5,"a":-2.84},
  {"type":"woodpile","x":-14.5,"z":-6.5,"a":0.4},
  {"type":"woodpile","x":14.5,"z":46.5,"a":-0.4},
  {"type":"washing","x":-14.5,"z":1.2,"a":0.8},
  {"type":"washing","x":14.5,"z":39.2,"a":-0.8},
  {"type":"lantern","x":-2.2,"z":7.2,"a":0},
  {"type":"lantern","x":2.2,"z":32.8,"a":0}
 ],
 paths:[
  [-3.6,-14,0,6,1.8],
  [0,6,0,34,1.6],
  [0,34,3.6,54,1.8],
  [-9.5,-1,0,3.5,1.4],
  [9.5,41,0,36.5,1.4]
 ],
 beasts:[
  {"kind":"horse","x":6.5,"z":-3.5,"n":1,"a":-0.8},
  {"kind":"horse","x":-6.5,"z":43.5,"n":1,"a":2.3}
 ],
 doings:[
  {"id":"wave-north","do":"wave","x":2.2,"z":5.6,"label":"Wave Mr. Finch across","lines":["Mr. Finch touches his hat and waves you back toward the south bank.","Mr. Finch nods gravely and gestures at Mr. Morissette. Nobody moves.","That makes {n} times. Mr. Finch thanks you for your interest and adjusts his oilcloth."],"rain":"Mr. Finch lifts his hat an inch under the rain and points across to Mr. Morissette.","winter":"Mr. Finch waves a mittened hand toward the far bank. The mare does not lift her head."},
  {"id":"wave-south","do":"wave","x":-2.2,"z":34.4,"label":"Wave Mr. Morissette across","lines":["Mr. Morissette bows from the seat and motions toward the north bank.","He lifts both hands off the reins so there can be no misunderstanding.","Mr. Morissette folds his arms politely. The oats are gone anyway, he reminds you."],"rain":"Mr. Morissette tips the water off his cap brim and gestures north.","winter":"He taps his boot on the footboard. Half a bridge is his, he says, and not an inch past.","heard":"the-doors"},
  {"id":"sixth-plank","do":"measure","x":0,"z":20,"level":1.25,"label":"Check the sixth plank","lines":["A neat chalk line divides the middle plank in two. North side swept; south side swept.","Scuff marks stop a quarter inch short of the chalk on both sides.","A dry cabbage leaf sits on the north half of the line. Dill seed on the south."],"winter":"Two clean shovel edges meet at the chalk line, sharp as a ruler."}
 ],
 finds:[
  {"id":"middle-plank-jar","x":0.65,"z":20,"y":0.25,"label":"Check the jar on the sixth plank","text":"A stoneware jar of pickled beans sits squarely on the middle plank, with a note tucked under it: \"For Mr. Finch, with regards. Please do not take this as yielding the crossing.\" Beside it lies a round of bannock.","give":{"bannock":1}}
 ],
 people:[
  {"id":"walter","name":"Walter Finch","sex":"m","age":56,"craft":"teamster","looks":"trimmed grey beard, waistcoat buttoned to the throat, folded handkerchief","temper":"courteous","day":[[6,"north-house","boils kettle"],[8,"north-wagon","watches bridge"],[12,"north-garden","hoes turnips"],[15,"north-wagon","waits"],[19,"north-bench","sits"],[22,"home"]],"home":"north-house","lines":{"hello":["Good day. If you are on foot, go straight across. Do not mind us. I am waiting for Mr. Morissette.","He reached the timber a half-second before I did. My mother did not raise a man to barge onto a bridge.","Three years in October. The shingles are still dry under the oilcloth, and my turnips came up well this summer."],"again":["Still here. He waved at me on Tuesday and I thought we had it settled, but he was only chasing a horsefly.","If you cross over, tell him the kettle is on. Do not tell him to come across first. That would be pressing."],"evening":["We light our lanterns at the same hour. He hangs his on the left post so it does not shine in my eyes. A thorough gentleman."],"rain":["I lent him my tarpaulin the first autumn. Threw it from the middle plank so neither of us had to claim the bridge."],"winter":["In January the creek freezes solid and either of us could drive on the ice. We agreed that would be beneath us."],"known":["You are welcome to the bench. Do not try to settle it. A man came through in June and tried to lead my mare across. We both told him to leave."],"trouble":["Please put that away. There is enough tension on this crossing without firearms."],"about":["They say there is a toll gate in an open field south of here that charges less if you walk round it. I respect a man who keeps to a principle.","Mr. Morissette grows better beans than I do. I leave a cabbage at the middle post on Sundays and he leaves a jar of pickles."]},"people":"krell"},
  {"id":"eugene","name":"Eugène Morissette","sex":"m","age":59,"craft":"carter","looks":"neat cap, mended brown coat, twine belt, clean boots","temper":"polite","day":[[6,"south-house","stokes stove"],[8,"south-wagon","watches bridge"],[13,"south-garden","picks beans"],[15,"south-wagon","waits"],[19,"south-bench","sits"],[22,"home"]],"home":"south-house","lines":{"hello":["After you, friend. Walk right through. Mr. Finch has the heavier load and the older horse, so naturally he goes first.","I was carrying oats to Chalk Hive. The horse ate them by the second winter, which lightened my wagon and settled the matter of precedence.","Good soil on this bank. I put in a cellar last autumn. No sense standing in a draft while a man makes up his mind."],"again":["Good to see you back. Tell Mr. Finch his chimney is drawing nicely today. He does not like it if I shout across.","Nothing has moved except the alder bushes. We trim them back on alternate Thursdays."],"evening":["He plays a mouth organ after supper. I tap my boot on the porch. It is very companionable, from forty feet."],"rain":["I am glad I put cedar shakes on this roof. His came off his own wagon, which I consider an unfair advantage in October."],"winter":["We shovel our own halves of the bridge. Exactly to the sixth plank. Not an inch past."],"known":["Take a turnip if you like. Not the big one. That is going to the middle plank on Sunday."],"trouble":["Lower that at once. Mr. Finch and I keep a civil crossing."],"about":["Somebody walked out from the north woods last spring talking about twenty-three doors standing in the grass. I told him I had enough to watch right here.","A finer neighbour than Walter Finch you will not find. Stubborn as a cedar stump, mind you."]},"people":"krell"}
 ],
 jobs:[
  {"id":"after-you.walter-letter","giver":"walter","title":"Three Paces Across the Planks","kind":"delivery","offer":"Six planks! You’ve crossed six! Will you take a very formal letter to Mr. Morissette at the south end? I offer to back my team two inches if he rolls up his parlour rug. Yes, he can hear me. I refuse to shout a private offer across a public creek.","ask":"Carry Walter Finch’s letter across the bridge to Eugène Morissette","steps":[{"do":"carry","parcel":"Walter Finch’s sealed bridge letter","to":"after-you.eugene","text":"Eugène puts on his spectacles, reads every word twice, and scribbles a reply on the back. “Tell Walter Finch I will fold one corner of the rug if he chocks his wheel and brings the kettle halfway.”","log":"Carried Walter Finch’s formal letter across the planks to Eugène Morissette."},{"do":"ask","who":"after-you.walter","text":"Walter breaks the wax, studies the reply, and gives a single satisfied nod. “Two inches and a tea kettle on the sixth plank. That is how civilised men settle a road.”","log":"Brought Eugène Morissette’s reply back to Walter Finch."}],"reward":{"gold":8,"bannock":1},"after":"A cedar wheel-chock sits behind Walter’s hub and a shared tea kettle rests squarely on the sixth plank. Neither wagon has moved an inch, of course.","changes":{"prop":"after-you-kettle"}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"miss-pells-school",
 size:"camp",
 kind:"Bush schoolhouse",
 on:"bush",
 name:"Miss Pell’s School",
 x:-40221.07,
 z:5497.74,
 yaw:1.58017,
 r:42,
 sight:[
  [8,68,7]
 ],
 text:"A one-room schoolhouse in a clearing off the bush trail. A bell hangs over the door. One horse is tied to the rail.",
 buildings:[
  {"id":"school","type":"school","x":0,"z":-6,"a":0,"name":"Miss Pell’s School","paint":10176056,"seed":71,"open":true},
  {"id":"cabin","type":"cabin","x":-12,"z":-11.5,"a":0.35,"name":"Pell Cottage","paint":7561291,"seed":72,"open":false},
  {"id":"privy","type":"privy","x":11,"z":-12,"a":-0.4,"paint":6707532,"seed":73}
 ],
 props:[
  {"id":"school-sign","type":"sign","x":3.8,"z":11.5,"a":0.12,"text":"KEEP QUIET · CLASS IN"},
  {"id":"swing","type":"swing","x":-8,"z":4,"a":0.3},
  {"id":"hitch","type":"hitch","x":9,"z":3.5,"a":-0.2},
  {"id":"pump","type":"pump","x":-5.8,"z":-0.5,"a":0},
  {"id":"yard-bench","type":"bench","x":4.2,"z":7.5,"a":-0.5},
  {"type":"woodpile","x":8,"z":-7.5,"a":1.5},
  {"type":"garden","x":-12.5,"z":-4.2,"a":0.2},
  {"type":"lantern","x":-4.2,"z":4,"a":0},
  {"type":"lantern","x":4.2,"z":4,"a":0}
 ],
 paths:[
  [0,-10,0,26,1.6],
  [-10,-9,0,4,1.2],
  [0,4,9,3.5,1.2],
  [0,4,-8,4,1.1]
 ],
 beasts:[
  {"kind":"horse","x":10,"z":5.5,"n":1,"a":-0.6},
  {"kind":"hen","x":-10.5,"z":-3,"n":4}
 ],
 doings:[
  {"id":"school-bell","do":"ring","x":-2,"z":-0.4,"label":"Ring the school bell","lines":["The bell clangs across the clearing. Miss Pell opens the door and says it is not three o’clock.","Anselme starts on his bench and drops his chalk. Miss Pell glares through the glass.","Ring number {n}. Miss Pell holds up her birch ruler without leaving the desk."],"night":"The bell carries a mile through the dark spruce. A shutter bangs open at the cottage.","rain":"The wet rope squeaks. Inside, Anselme shouts seven times six louder to beat the copper roof."},
  {"id":"recite-sevens","do":"call","x":-1.4,"z":-5.6,"label":"Recite the sevens","lines":["Miss Pell listens to seven times eight and gives you eight out of ten for mumbling the fifty-six.","Anselme mouths the numbers behind his slate. Miss Pell raps the desk once.","Attempt {n}. She marks a small chalk star on the edge of the desk and wipes it off before Anselme sees."],"heard":"the-pickerel"},
  {"id":"feed-mare","do":"feed","x":9.4,"z":4.8,"label":"Give the mare a handful of grain","cost":{"grain":1},"short":"She sniffs your empty sleeve and turns back to the hitching rail.","lines":["She takes the grain off your palm and nudges your shoulder for more.","Anselme’s mare chews slowly, watching the schoolhouse door."],"winter":"Her breath plumes white over your hand as she clears the last oats."}
 ],
 finds:[
  {"id":"anselmes-slate","x":1.5,"z":-4.5,"y":0.85,"label":"Look at the slate on the front desk","text":"Rows of careful letter B’s, each leaner than the last. In the corner, in a small fierce hand: \"GOOD. NOW DO SEVEN TIMES SEVEN.\" A stick of chalk and an oatcake sit beside the sponge.","give":{"oatcakes":1}}
 ],
 people:[
  {"id":"nora","name":"Nora Pell","sex":"f","age":9,"craft":"teacher","looks":"braids tied with red string, chalk on her nose, her mother’s apron folded twice at the waist","temper":"strict","day":[[7,"cabin","feeds hens"],[8,"school","teaches sevens"],[12,"yard-bench","eats apple"],[13,"school","teaches spelling"],[16,"swing","swings"],[20,"home"]],"home":"cabin","lines":{"hello":["Take your hat off if you are coming in. We are in the middle of the sevens, and Anselme is behind.","I am Miss Pell until three o’clock. After three I have to feed the hens, and you may call me Nora.","No whispering through the window. He loses his place at seven times six every single morning."],"again":["You are late. Sit on the back bench if you are staying, and do not mouth the answers to him.","He got seven times eight right yesterday. Then he got pleased with himself and forgot seven times four."],"evening":["School is out. He stayed an extra hour to copy the capitals, so I gave him half my apple."],"rain":["Rain on the copper roof makes it hard to hear him spell. I make him stand beside the stove and shout."],"winter":["He comes on snowshoes when the drifts are up. Says he has waited sixty years for his letters and will not be stopped by a snowbank."],"known":["You have neat handwriting. I checked the slate you left. Do not tell Anselme, it will discourage him."],"trouble":["Put that away this instant. No weapons in the schoolyard. I will write a note to your mother."],"about":["Anselme built timber cribs for fifty years without knowing a seven from a nine. He wants to read the letters his daughter sends from Crown Shore by himself.","If you ride south to the high road, look up on the hill. Mr. Dubeau built a fish out of copper. I gave him six out of ten for spelling on the sign."]},"people":"human"},
  {"id":"anselme","name":"Anselme Roy","sex":"m","age":71,"craft":"pupil","looks":"white beard tucked into his braces, slate under his arm, ink on his knuckles","temper":"earnest","day":[[7,"hitch","ties mare"],[8,"school","writes letters"],[12,"yard-bench","sits"],[13,"school","reads primer"],[16,"hitch","brushes mare"],[21,"home"]],"home":"school","lines":{"hello":["Quiet, now. Miss Pell is looking at the clock. Do you happen to know what seven eights are? Never mind, she will hear you.","I can read the big words on the flour sack already. It is the little ones with no shape to them that slip away.","Strictest teacher on the lake. Made me write the letter B forty times yesterday because the bottom loop was fat."],"again":["Good morning. Do not make me laugh. I got kept in past three on Wednesday for laughing at a jay on the sill.","I brought her a jar of maple sugar for the desk. She gave it back and said bribery was not on the slate."],"evening":["She dismissed me at four with a star drawn in chalk on my sleeve. I am not brushing this coat till Sunday."],"rain":["My mare does not mind the wet, and the school stove draws well. Best dry bench in the township."],"winter":["I light the stove for her at seven before she walks over from the cottage. She still marks me tardy if my slate is not wiped."],"known":["I read three lines of my daughter’s letter last night without asking anybody. Stopped at the fourth word, mind you. It had a Q in it."],"trouble":["Easy, friend. Miss Pell is nine years old and she has a heavy birch ruler."],"about":["She is a good teacher. Does not let an old man off easy just because his knees crack when he stands up to recite.","My cousin keeps bees over east of the high road. Eleven hives, all tuned like a pipe organ, or so he claims. Never went near them myself."]},"people":"human"}
 ],
 jobs:[
  {"id":"miss-pells-school.anselme-letter","giver":"anselme","title":"A Letter Without a Q","kind":"delivery","offer":"I wrote my first whole letter by myself this morning, straight to my cousin Émile Turcotte down at the tuned beehives. Not a single Q in the whole sheet, though Miss Pell is watching. Would you carry it south and bring back his word?","ask":"Carry Anselme Roy’s letter south to Émile Turcotte at the Tuned Hives","steps":[{"do":"carry","parcel":"Anselme Roy’s first handwritten letter","to":"the-tuned-hives.emile","text":"Émile holds the page up to the sunlight and beams. “Every stroke straight as a cedar rail! Tell Anselme his basswood honey is waiting, and I drew him one big friendly Q on the back so it stops scaring him.”","log":"Delivered Anselme Roy’s handwritten letter to his cousin Émile Turcotte."},{"do":"ask","who":"miss-pells-school.anselme","text":"Anselme turns the card over, laughs out loud, and fetches a piece of chalk. “Look at the tail on that Q. I am putting one on a slate right on the porch so Miss Pell sees it when she comes out.”","log":"Returned Émile Turcotte’s card to Anselme Roy at Miss Pell’s School."}],"reward":{"gold":14,"sugar":2},"after":"A framed practice slate hangs on the schoolhouse porch with one proud, slightly crooked chalk Q right in the middle.","changes":{"prop":"school-q-slate"}}
 ],
 race:"human",
 roadside:true
},
{
 id:"the-magistrate",
 size:"stop",
 kind:"Disputed road",
 on:"road",
 name:"The Magistrate",
 x:40563.3,
 z:-1369.7,
 yaw:1.93968,
 r:28,
 text:"A timber bar stands across an old loop of the east road with a brass county seal nailed to it. Every wagon goes round by the new road. A grey goose sits on the deed box, and court is in session.",
 sight:[
  [0,24,10],
  [0,-24,10]
 ],
 buildings:[
  {"id":"booth","type":"leanto","x":-12,"z":-1.5,"a":1.57,"name":"Clerk’s Shelter","paint":6050630,"seed":51,"open":true}
 ],
 props:[
  {"id":"goose","type":"sign","custom":"goose","x":0,"z":0,"a":0},
  {"id":"sign","type":"sign","x":4.4,"z":1.5,"a":0,"text":"TOLL ROAD · PAY THE BIRD"},
  {"id":"seat","type":"bench","x":-9.5,"z":1.5,"a":1.4},
  {"id":"lantern","type":"lantern","x":-3.8,"z":0.4,"a":0},
  {"id":"fire","type":"fire","x":-10.2,"z":-4.2,"a":0},
  {"type":"crates","x":-13.2,"z":-3.8,"a":-0.3}
 ],
 paths:[
  [0,-16,0,16,2.2],
  [-12,-1.5,-3.6,0,1.2]
 ],
 beasts:[
  {"id":"missus","kind":"goose","name":"Missus","coat":"the lake","size":1.08,"shy":0,"x":0,"z":1,"r":0,"routine":"magistrate-goose"}
 ],
 doings:[
  {"id":"biscuit","cost":{"trailbread":1},"label":"Offer trail bread to the goose","pair":{"kind":"witness","wait":10,"reach":11,"leave":8,"resident":"vatcher","residentName":"Barnaby Vatcher","verb":"Stand witness for","solo":"Call Barnaby Vatcher as witness","secs":4},"short":"She eyes your empty hand and settles harder on the deed box.","lines":["She takes the biscuit from your fingers, steps back, and the cedar bar rises.","She inspects the crumb, gives a single harsh nod, and lifts the bar."],"night":"She is half asleep with one eye open. She still takes the bread and lifts the bar.","winter":"She eats it off the packed snow and lets the bar rise.","flag":"magistrate-passed"},
  {"id":"roll","do":"sign-on","x":-9.5,"z":1.5,"y":0.5,"label":"Enter your name in the county passbook","needs":"magistrate-passed","shut":"Pay the freeholder first. Vatcher dares not open the book before she nods.","lines":["Vatcher enters your boots, your direction, and \"one plain biscuit, accepted\" in neat clerk’s ink.","Your name goes down beneath three timber teamsters and a postman from Crown Shore."]}
 ],
 finds:[
  {"id":"deed","x":-13.2,"z":-3.8,"y":0.85,"label":"Read the framed copy of the deed","text":"Signed, sealed and stamped by the District of Nipissing: forty rods of gravelled road, one cedar culvert and all ditch grass pertaining thereto, bequeathed in perpetuity to Missus, grey goose, of this parish. A fresh biscuit sits beside the wax seal.","give":{"trailbread":1}}
 ],
 people:[
  {"id":"vatcher","name":"Barnaby Vatcher","sex":"m","age":68,"craft":"retired bailiff","looks":"faded black coat, copper spectacles, nervous fingers clutching a wet quill","temper":"worried","day":[[6,"seat","keeps ledger"],[12,"sign","checks toll"],[17,"seat","waits"],[21,"home"]],"home":"booth","trade":{"sells":{"trailbread":1},"buys":{"berries":2}},"lines":{"hello":["Please keep your voice down. If the county auditor comes through and finds a single receipt out of order, they will try to throw out the bequest.","Half a chain of road, left to her by Judge McBride. I have checked the seal three times this week and my hands still shake whenever a wagon slows."],"again":["Oh, good, you are back. Did she look cross to you just now? She tilted her head left, which usually means the ditch grass needs trimming.","A timber agent gave her a biscuit with a burnt edge this morning and I thought we were going to have a summons."],"evening":["Court rises at dusk, though I never leave until she tucks her head under her wing. What if a cart comes in the dark?"],"rain":["I offered her an oilskin canopy and she hissed at the poles. My ink keeps running on the docket."],"winter":["She will not go south. I worry about her feet on the ruts, and I worry more about the township grading right over the culvert."],"known":["Go right through, go right through. You are in the passbook now, thank heavens."],"trouble":["Please put that away before she sees it. I cannot afford another incident report."],"about":["I sell plain trail bread at a crown so nobody gets caught short. Do not hand her a heel of crust.","A surveyor came by last week with a brass chain and measured her culvert without asking. She chased him half a mile north."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"full-size-map",
 size:"camp",
 kind:"Survey camp",
 on:"bush",
 name:"The Full-Size Map",
 x:33768.57,
 z:-14457.2,
 yaw:1.65394,
 r:42,
 text:"White and red cord runs in neat four-metre squares across forty metres of flat grass, pegged round a shoreline of lake pebbles and painted corner poles. Mind where you put your boot. That is High-Anchor.",
 sight:[
  [0,68,18],
  [0,-28,14]
 ],
 buildings:[
  {"id":"tent","type":"tent","x":-14,"z":-14,"a":0.25,"name":"Survey Tent","seed":61,"open":true}
 ],
 props:[
  {"id":"map-grid","type":"sign","custom":"cord-map","x":0,"z":0,"a":0},
  {"id":"board","type":"easel","x":-4.5,"z":-12.5,"a":0.5},
  {"id":"desk","type":"table","x":-8.5,"z":-13,"a":0.2},
  {"id":"sign","type":"sign","x":6.5,"z":12.5,"a":0,"text":"SCALE 1 TO 1 · WIPE FEET"},
  {"type":"lantern","x":-9.5,"z":-10.2,"a":0},
  {"type":"lantern","x":6.5,"z":10.5,"a":0},
  {"type":"fire","x":-16.5,"z":-9.5,"a":0},
  {"type":"bench","x":-11.5,"z":-10.2,"a":0.6},
  {"type":"woodpile","x":-19,"z":-13.5,"a":0.2}
 ],
 paths:[
  [0,24,0,10.5,1.5],
  [0,10.5,-11.5,-10.2,1.3],
  [-11.5,-10.2,-14,-14,1.2]
 ],
 doings:[
  {"id":"pace","do":"measure","x":0,"z":8,"label":"Pace a square of the map","feet":41,"shared":true,"flag":"map-paced","lines":["You pace the cord. The map now comes to {feet} metres of shoreline and two inches of wet grass.","Calkins calls from the tent: \"Left foot clear of that stone. That brings us to {feet} metres.\""],"rain":"Your boot leaves a fresh bay in the mud. Calkins goes for another peg.","winter":"Snow levels the whole grid. Calkins brushes off two stones and writes down the depth anyway."},
  {"id":"peg-shore","do":"measure","x":-8,"z":4,"label":"Drive a cedar peg for Sturgeon’s Gate","needs":"map-paced","shut":"Pace the baseline first so you have the feel of the scale.","lines":["You tap a cedar peg into the turf. Calkins sights along the twine and nods with quiet pride.","The peg stands square with the pebble shoal. Three feet east, a dandelion marks the river mouth."]},
  {"id":"glass","do":"turn","x":4,"z":4,"y":1.5,"label":"Sight through the brass transit","lines":["Through the crosshairs, a birch stump lines up squarely with a flat pebble six feet away.","A black beetle crosses the cord where the harbour mouth ought to be."],"night":"The crosshairs settle on the North Star, which has not yet been pegged to the grass."}
 ],
 finds:[
  {"id":"fieldbook","x":-8.5,"z":-13,"y":0.85,"label":"Open the survey fieldbook","text":"Column after column of inches, pebble colours and reed heights. One corner is torn, with a margin note: \"Eastern culvert unmeasured. Freeholder aggressive. Carry biscuit.\"","give":{"ink":1}}
 ],
 people:[
  {"id":"calkins","name":"Otis Calkins","sex":"m","age":47,"craft":"surveyor","looks":"chalk on both knees, brass chain over one shoulder, pencil behind each ear","temper":"earnest","day":[[6,"map-grid","watches horizon"],[10,"map-grid","measures pegs"],[15,"board","keeps ledger"],[19,"desk","writes notes"],[22,"home"]],"home":"tent","lines":{"hello":["Step left, if you would. Your heel is on the harbour mouth.","Small maps leave out the flat rocks, and a flat rock six inches down will take the bottom out of a skiff just as fast as a reef."],"again":["I got another two feet of the north shore laid down since you were here. Crown Shore is still a turnip until I find a greyer stone.","Glad you kept to the dry edge. A fellow brought a wet hound across the Manitous yesterday and washed out half a bay."],"evening":["Shadows stretch the pegs by half an inch after six. I have to stop or the lake comes out too wide."],"rain":["Puddles keep turning my dry ground into bays I never signed off on."],"winter":["Snow hides the relief, so I keep the soundings in a biscuit copper by the stove."],"known":["Walk along the north cord. You know where the deep water lies now."],"trouble":["Easy there. One stray boot costs me a week of reeds."],"about":["At forty metres a summer I shall reach the French River in two hundred and twelve years, which is perfectly reasonable if I stay off salt pork.","I wrote to the Weather Office down the ridge for a dry fortnight and they sent me an exact hourly record of last Tuesday."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"the-warm-rock",
 size:"stop",
 kind:"Granite islet",
 on:"island",
 name:"The Warm Rock",
 x:-16920,
 z:-5480,
 yaw:-1.57,
 r:30,
 wild:true,
 text:"Flat granite that holds the afternoon sun long after the wind drops. One bench, facing west.",
 sight:[
  [0,26,14]
 ],
 buildings:[],
 props:[
  {"id":"landing","type":"jetty","x":0,"z":-15,"to":[0,-32],"w":1.8},
  {"id":"sunset-bench","type":"bench","x":0,"z":4,"a":0},
  {"type":"stones","custom":"warm-granite-shelf","x":3.2,"z":7.8,"a":0.4}
 ],
 paths:[
  [0,-16,0,6,1.1],
  [0,6,2.2,7.5,1]
 ],
 doings:[
  {"id":"warm-stone","do":"sit","x":2.2,"z":7.5,"a":0,"y":0.22,"label":"Sit on the warm stone","lines":["The granite still holds the heat of the afternoon.","Water laps softly under the shelf."],"night":"The stone is cool now. Stars sit plain in the black water."}
 ],
 finds:[],
 people:[],
 jobs:[],
 race:"dwarf",
 roadside:true
},
{
 id:"july-ice",
 size:"cluster",
 kind:"Summer slide",
 on:"bush",
 name:"July Ice",
 x:41964.82,
 z:-15625.16,
 yaw:1.59046,
 r:34,
 text:"Cedar sawdust lies ankle-deep round an old icehouse, and a packed ice chute gleams white in the summer sun.",
 sight:[
  [0,24,14],
  [-10,20,10]
 ],
 buildings:[
  {"id":"house","type":"icehouse","x":11.5,"z":-2.5,"a":-0.45,"name":"Sawdust Icehouse","paint":6972247,"seed":91,"open":true}
 ],
 props:[
  {"id":"hill","type":"sign","custom":"ice-hill","x":0,"z":0,"a":0},
  {"id":"lantern","type":"lantern","x":5.5,"z":8.5,"a":0},
  {"id":"fire","type":"fire","x":11.2,"z":6.8,"a":0},
  {"id":"sledge","type":"sledge","x":8.2,"z":4.2,"a":-0.6},
  {"id":"bench","type":"bench","x":8.8,"z":9.5,"a":-0.5},
  {"type":"woodpile","x":15.2,"z":-4.8,"a":-0.2}
 ],
 paths:[
  [-10,22,-4,13.5,1.5],
  [-4,13.5,0,8.2,1.6],
  [0,10.5,8.2,4.2,1.3]
 ],
 doings:[
  {"id":"slide","flag":"slid-july","lines":["Cold spray hits your shins in the middle of summer and the cedar rail blurs past in four clean seconds.","The pine tray hisses over wet ice and shoots you out into soft sawdust at the foot."]},
  {"id":"wax-tray","do":"borrow","x":8.2,"z":4.2,"y":0.6,"label":"Wax the bottom of a pine toboggan tray","needs":"slid-july","shut":"Try the chute once as it stands. Gideon only lends the beeswax to repeat sliders.","lines":["You rub warm wax along the runners. Gideon nods and begins a story about a faster chute in old.","The tray shines like lake glass. You will make the bottom half a second quicker."]}
 ],
 finds:[
  {"id":"tally","x":15.2,"z":-4.8,"y":0.85,"label":"Read the ice-cut ledger","text":"February 14: two hundred and forty blocks, twenty-six inches thick, hauled up from Trout Lake. Covered in six feet of mill sawdust. Margin note for July: \"Still firm. Lost only two inches to the heat wave.\" A lump of clear spruce gum sits on the cover.","give":{"gum":1}}
 ],
 people:[
  {"id":"mellish","name":"Gideon Mellish","sex":"m","age":53,"craft":"ice-cutter","looks":"sawdust in his beard, wool cap worn in July, leather mittens hung from his belt","temper":"rambling","day":[[6,"house","checks sawdust"],[10,"sledge","waxes trays"],[15,"bench","watches chute"],[19,"fire","warms hands"],[22,"home"]],"home":"house","lines":{"hello":["Go on, grab a tray! You cut clear blue ice in February, twenty-six inches off the north cove, and my cousin Harvey said sawdust from hemlock holds better than cedar, though Harvey also swore his mare could jump a split-rail fence and she broke both shafts of the cutter, which brings me round to, well, keep your boots up at the bottom.","Sawdust insulates better than brick if you pack it dry and never let the south wind under the eaves."],"again":["Back for a second run! I scraped the glaze off the top lip after noon, because the sun caught it around one o’clock, same as it did back when the lumber camp at the eastern farms tried to keep butter till August, and what happened to that butter I still cannot rightly recall.","Faster on the second slide once the pine gets wet."],"evening":["Air cools down after six and the track sets up hard as February."],"rain":["Warm rain pits the surface a little, so I rake fresh shavings over the chute till the clouds move off."],"winter":["Wait till winter? Why wait till winter when half the joy is seeing your breath while the blueberries are ripe?"],"known":["Take the narrow tray by the fire. That one runs straight without pulling left."],"trouble":["Whoa now, put that away. You will chip the lip of the run."],"about":["My grandfather ran a dairy down by the lower river and he swore if you packed snow tight enough you could keep a whole side of beef till Labour Day, only he forgot where he buried the pit and grew potatoes over it instead, which reminds me, did I tell you about the clerk at that hotel with no walls?","Two tons of cedar shavings from the mill every March. Costs next to nothing and smells like a hope chest."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"inland-light",
 size:"cluster",
 kind:"Inland lighthouse",
 on:"bush",
 name:"The Inland Light",
 x:2637.85,
 z:1491.95,
 yaw:-1.61561,
 r:42,
 sight:[
  [0,26,12],
  [-3,68,7]
 ],
 text:"A white tower stands above the pines, three kilometres from the water. The lamp is turning.",
 buildings:[
  {"id":"keeper-house","type":"cabin","x":-9.5,"z":2,"a":0.35,"name":"Keeper’s Quarters","paint":15262421,"seed":12,"open":true},
  {"id":"oil-shed","type":"hut","x":8.5,"z":3,"a":-0.3,"name":"Oil House","paint":9188395,"seed":13}
 ],
 props:[
  {"id":"tower","type":"sign","custom":"inland-light","x":0,"z":-4,"a":0},
  {"id":"sign","type":"sign","x":-3.8,"z":12.5,"a":0.1,"text":"SOUTH RIDGE LIGHT\n19 YEARS · NO WRECKS"},
  {"id":"telescope","type":"telescope","x":3.4,"z":6.5,"a":0},
  {"id":"bell-post","type":"lantern","x":3.8,"z":9.8,"a":0},
  {"id":"oil-barrels","type":"barrels","x":6.8,"z":7.2,"a":0.2},
  {"id":"wood","type":"woodpile","x":-12,"z":-3,"a":1.4},
  {"id":"bench","type":"bench","x":-4.8,"z":7.5,"a":0.2},
  {"id":"flag","type":"flag","x":9.5,"z":-5,"a":0,"colour":10367528},
  {"type":"washing","x":-12,"z":6,"a":0.4}
 ],
 paths:[
  [0,22,0,-0.1,1.6],
  [0,4,-9.5,6,1.3],
  [0,4,8.5,6,1.3]
 ],
 finds:[
  {"id":"logbook","x":-9.5,"z":2,"y":0.85,"label":"Read the wreck ledger","text":"Nineteen pages, ruled in red ink. Every line reads: Clear. No vessels lost. On the back page, in pencil: One deer, looked confused, went east. Two pots of oil sit beneath the desk.","give":{"oil":2}}
 ],
 people:[
  {"id":"martin","name":"Martin Oakes","sex":"m","age":61,"craft":"lighthouse keeper","looks":"waxed oilskin coat in dry weather, brass buttons, soot on his thumbs","temper":"proud","day":[[6,"oil-barrels","checks oil"],[9,"telescope","scans treeline"],[13,"keeper-house","writes log"],[17,[0,1.2],"trims wick"],[21,"keeper-house","keeps watch"]],"home":"keeper-house","lines":{"hello":["Nineteen years last Tuesday. Not one barge on the rocks. Not a skiff, not a canoe.","Mind the spruce roots on the north side of the path. People come up looking at the glass and forget their feet.","Yes, the lake is north. The contractor held the chart upside down in Crown Shore, and Crown Shore does not retract a contract."],"again":["Morning. I swept the stairs at six and wiped the prisms before the sun hit them. Still no wrecks to report.","The inspector came through in May, checked my brass, checked the wicks, signed the form in triplicate and went back down the hill."],"evening":["Climb up once dusk settles. On a clear evening you can catch the glint off South Bay through the gap in the white pines."],"rain":["Good thick fog coming up from the swamp. I oiled the bell striker at noon so it carries past the ridge."],"winter":["The department halves my coal once the lake freezes, so I split dry pine knots in October and keep the clockwork warm."],"known":["Step up to the gallery if you like. I left the brass shutter unlatched on the west side."],"trouble":["There is a granite shoal out on the south bay that hums in a west wind, and half the timber boats steer by that instead of a proper light.","And somebody grounded a whole barge in the pines west of here and never filed a notice."],"about":["My cousin keeps the light at the narrows. Three wrecks since ninety-one. I post him my annual report every December.","Coal oil comes up by mule, four pots at a time, and the mule walks straight up without a lead rope."]},"people":"human"}
 ],
 doings:[
  {"id":"ascend","label":"Climb to the lantern gallery","lines":["Miles of pine canopy, and three kilometres north a thin silver strip of Lake Nipissing."],"night":["The warm beam sweeps across the treetops. Far north, a tiny white glint answers off the south bay."],"again":["Martin has chalked your name on the gallery rail under Competent Watch."],"flag":"inland-watch","heard":"mary-bright"},
  {"id":"flash-shutter","do":"light","x":1.32,"z":-1.55,"y":20,"label":"Flash the brass shutter west","needs":"inland-watch","shut":"Climb up on watch first. Martin only trusts the shutter to hands on the rail.","lines":["Three warm blinks carry over the treetops toward the French River. Far in the dark woods, a barge whistle answers once."],"again":["You send a slow single flash west. A faint puff of white lifts above the distant pines."]},
  {"id":"signal-watch","do":"signal","x":2.2,"z":5.4,"reach":3.2,"label":"Run the signal watch","flag":"inland-watch","heard":"mary-bright","pair":{"kind":"signal","wait":10,"reach":15,"leave":10,"resident":"martin","residentName":"Martin Oakes","verb":"Keep watch with","solo":"Keep watch with Martin Oakes","secs":10}},
  {"id":"ring-fogbell","do":"ring","x":3.8,"z":9.8,"label":"Strike the fog bell","lines":["A deep brass note rolls through the spruce woods. Two crows answer from the next ridge."],"rain":["Martin calls from the doorway: “Good stroke. Three seconds between them, please.”"],"again":["The bell rings out clear across the cedar swamp."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"mary-bright",
 size:"cluster",
 kind:"Grounded barge",
 on:"bush",
 name:"The Mary Bright",
 x:-9347.33,
 z:8047.12,
 yaw:-0.74424,
 r:44,
 sight:[
  [0,26,16],
  [2,68,8]
 ],
 text:"A wooden barge sits upright among the red pines, four hundred metres from the river. Smoke rises from her funnel.",
 buildings:[
  {"id":"coal-shed","type":"hut","x":15,"z":4.5,"a":-0.4,"name":"Bunker Shed","paint":4866876,"seed":22}
 ],
 props:[
  {"id":"hull","type":"sign","custom":"mary-bright","x":0,"z":-2,"a":-1.5708},
  {"id":"gangplank-crates","type":"crates","x":4.4,"z":4.8,"a":0.2},
  {"id":"ship-bell","type":"lantern","x":-4.8,"z":4.8,"a":0},
  {"id":"anchor","type":"stones","x":-9.8,"z":2.5,"a":0.3},
  {"id":"wheelhouse-sign","type":"sign","x":-6.2,"z":11.5,"a":0.15,"text":"S.S. MARY BRIGHT\nSAILS AT HIGH WATER"},
  {"id":"stack-wood","type":"woodpile","x":12.2,"z":-2.2,"a":1.5},
  {"id":"galley-fire","type":"kettle","x":8.8,"z":4.2,"a":0},
  {"id":"casks","type":"barrels","x":9.4,"z":8.2,"a":0.2},
  {"id":"bench","type":"bench","x":-7.8,"z":7.2,"a":0.5}
 ],
 paths:[
  [0,22,0,1.5,1.8],
  [0,6.5,-7.5,6.5,1.3],
  [0,6.5,8.8,4.8,1.3],
  [8.8,4.8,13.5,5.5,1.2]
 ],
 finds:[
  {"id":"articles","x":4.4,"z":4.8,"y":0.95,"label":"Read the ship’s log","text":"Daily entries in neat copperplate. Wind, sky, squirrels sighted on the bowsprit, depth under keel: minus fifty-four feet. A folded bolt of good sailcloth sits beside the desk.","give":{"cloth":2}}
 ],
 people:[
  {"id":"owen","name":"Owen Pringle","sex":"m","age":63,"craft":"barge captain","looks":"blue serge coat, salt-stiff cap, brass dividers in his breast pocket","temper":"worried","day":[[6,"ship-bell","calls watch"],[8,[2.2,2.8],"keeps bridge"],[14,"anchor","checks cable"],[18,"galley-fire","takes supper"],[20,[2.2,2.8],"keeps night watch"]],"lines":{"hello":["Careful on the ladder, please. The starboard rail is still tacky from yesterday’s varnish, and I cannot afford another copper if somebody smudges it.","Did the water look any higher to you down by the narrows? Spring of eighty-eight brought us over the cedar flats on a Thursday, and it could rise again just as fast.","She is sound in every rib. My worry is being caught with cold kilns when the lake comes back up sixteen metres."],"again":["I sounded the bilge at six and found it dry, which ought to cheer a man, though dry oak shrinks if you do not keep an eye on the caulking.","Did you see a surveyor on the trail? A fellow came by in autumn asking about timber liens and I have not slept properly since."],"evening":["Lanterns are up. I keep watching that light on the ridge east of here, in case it is signalling a change in the bar."],"rain":["Half an inch in the deck bucket already. Would you tell Mr. Craddock to check the draft marks before the rain lets up?"],"winter":["Two feet of snow under the keel, and no ice crush at all, though I still wake up at three listening for a seam to crack."],"known":["Your name is on the articles now. If you go up on the foredeck, you have my leave to test the whistle cord."],"trouble":["We are short a deckhand for the four-to-eight watch, and the pine needles clog the scuppers faster than one man can sweep.","Somebody keeps floating little lamps down the river channel after dark without a proper buoy notice."],"about":["Forty-two feet on the waterline, six-inch cylinder, oak knees from the outer sound. She carried flour and mail before the flood.","The owners stopped sending wages in ninety-two, so we hold a lien on the hull and wait for high water."]},"people":"dwarf"},
  {"id":"ira","name":"Ira Craddock","sex":"m","age":47,"craft":"first engineer","looks":"oil-stained singlet, brass oilcan on a lanyard, grey muttonchops","temper":"talkative","day":[[6,"stack-wood","splits boiler wood"],[10,"galley-fire","boils tea"],[12,[-2.2,2.8],"oils gears"],[16,"ship-bell","strikes bells"],[22,"coal-shed","sleeps"]],"trade":{"sells":{"oil":3,"cloth":4,"wood":2},"buys":{"ore":4,"tools":5}},"lines":{"hello":["Keep a trickle of lake water on that packing, will you? Hemp dries hard as bone. Let her tiller seize and we shall go round in one very dignified circle.","People ask why I carry grease so far into the bush. I once saw three capstans bind in a flood. Had to walk home with half the steering gear on my back."],"again":["The red squirrels got into the bunker again and hid half a bushel of cones behind the grate bars, which actually burn quite hot once you clear the ashpan, though the captain does not care for the smell.","Needle-sweep is at four bells. Brooms are aft of the funnel, right next to the tallow bucket."],"evening":["Banked her down to a whisper for the night. Sit by the hatch and you can hear the crickets ringing up through the condenser pipe."],"rain":["Captain put his leather boots on at breakfast. Every wet Tuesday he stands by the stem with a notebook hoping the puddles will join up."],"winter":["I drained every petcock in October and blew the gauge glass clear with a hand bellows so frost cannot touch the cast iron."],"known":["Good hand with a broom, you are. Come aboard whenever the kettle is singing."],"trouble":["Half the canoes going down the French never hail us anymore. Used to be a man lifted his paddle when passing a barge."],"about":["Nine years on the capital boats before this, and two on the Georgian Bay mail run, though I lost my good wrench off Killarney and never found another one with the right jaw."]},"people":"dwarf"}
 ],
 doings:[
  {"id":"watch","label":"Sign the ship’s articles","lines":["Captain Pringle hands you a broom and a pencil. You sweep pine needles off the foredeck and log the wind: light, southwest, no shoals sighted."],"again":["Pringle chalks your name under Bosun on the bulkhead. The galley kettle is already on."],"rain":["You check the draft marks on the stem. Sixteen metres short of floating, but holding steady."],"flag":"bright-bosun"},
  {"id":"pull-whistle","do":"call","x":1.72,"z":0,"y":2.8,"sound":"bell-ship","label":"Pull the barge whistle","needs":"bright-bosun","shut":"Captain Pringle catches your sleeve. Only signed hands pull the whistle cord.","lines":["A low brass blast shakes the needles off the red pines. Half a minute later, a thin flicker answers from the ridge to the east."],"again":["One long blast and two short ones. Even the squirrels pause on the bowsprit."]},
  {"id":"strike-bells","do":"ring","x":-4.8,"z":4.8,"label":"Strike the ship’s bell","lines":["Four crisp strokes carry through the red pines."],"rain":["Ira pokes his head out of the hatch: “Are we afloat yet?”"],"night":["The bell answers itself off the ridge. Somewhere east, the inland light blinks once."],"heard":"inland-light"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"lone-apple-tree",
 size:"stop",
 kind:"Shore point",
 on:"shore",
 wild:true,
 name:"Fern Point",
 x:26980,
 z:11320,
 yaw:0.79,
 r:24,
 text:"A mossy fern headland rises above the eastern bay, with one bench turned southeast toward the morning mist.",
 sight:[
  [0,26,16],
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
 race:"dwarf",
 roadside:true
},
{
 id:"the-dogs-ferry",
 size:"stop",
 kind:"Channel ferry",
 on:"shore",
 name:"The Dog’s Ferry",
 x:-37350,
 z:750,
 yaw:0,
 r:64,
 text:"A low timber jetty juts into a narrow reach of the West Arm. A retriever sits square beside the painter rope.",
 sight:[
  [0,-58,10],
  [0,-28,16],
  [0,34,18]
 ],
 buildings:[
  {"id":"ferry-hut","type":"cabin","x":-8.5,"z":-7.5,"a":0,"name":"Ferry House","paint":5137517,"seed":141,"open":true}
 ],
 props:[
  {"id":"ferry-jetty","type":"jetty","x":0,"z":10,"to":[0,18],"w":2.2},
  {"id":"ferry-skiff","type":"rowboat","x":3.8,"z":15.5,"a":0.15},
  {"id":"ferry-sign","type":"sign","custom":"ferry-fare-post","x":3.8,"z":6.2,"a":-0.25,"text":"DOG’S FERRY · PAY TOBY"},
  {"id":"ferry-flag","type":"flag","x":-3.6,"z":8.5,"a":0},
  {"id":"shore-bench","type":"bench","x":5.2,"z":-2.2,"a":-0.55},
  {"type":"washing","x":-12.2,"z":-3.5,"a":0.7},
  {"type":"woodpile","x":-12.5,"z":-9.5,"a":0.3},
  {"type":"barrels","x":-12.8,"z":-2.2,"a":0.4},
  {"type":"lantern","x":-2.2,"z":10.5,"a":0},
  {"type":"lantern","x":2.2,"z":16.5,"a":0}
 ],
 paths:[
  [0,-22,0,10,1.6],
  [-8.5,-2.5,0,3.5,1.3],
  [0,1.5,5.2,-2.2,1.1]
 ],
 beasts:[
  {"kind":"dog","x":1.2,"z":7.2,"n":1,"a":3.14},
  {"kind":"duck","x":-6.5,"z":21,"n":4}
 ],
 doings:[
  {"id":"dogs-fare","do":"bribe","x":1.2,"z":7.2,"cost":{"bannock":1},"flag":"toby-paid","label":"Pay Toby a piece of bannock","short":"Toby sniffs your hand, sets his paw back on the rope, and waits.","lines":["Toby takes the bannock neatly off your fingers and steps clear of the painter.","He swallows it in two bites, thumps his tail on the planks, and nods toward the skiff."],"rain":"Wet coat and bright eyes. Toby catches the bannock before it hits the timber."},
  {"id":"cross-channel","do":"row","x":0,"z":22,"level":0,"reach":4.5,"to":{"x":0,"z":52},"needs":"toby-paid","shut":"Toby keeps one broad paw on the painter until he gets his bannock.","flag":"dogs-ferry-crossed","label":"Row the ferry skiff across the narrows","lines":["Pull out into the channel and touch the deep mark off the far spruce bank."],"finish":"Toby barks twice from the jetty. Calum writes your crossing in the ledger.","heard":"the-porch"},
  {"id":"ferry-bell","do":"ring","x":-2.2,"z":10.5,"needs":"dogs-ferry-crossed","shut":"Cross the narrows once before you ring the return bell.","label":"Ring the ferry bell","lines":["The iron bell clangs clear across the narrows. Ducks lift off the far reeds.","Ring {n}. Toby trots to the end of the planks and watches the opposite shore."],"night":"The bell carries half a mile over black water."}
 ],
 finds:[
  {"id":"ferry-ledger","x":-7.2,"z":-6.5,"y":0.9,"label":"Look at the crossing ledger","text":"Neat columns in blue pencil: date, wind, passenger, and a small column marked BISCUITS that stays full all summer. A small flask of oarlock oil sits beside the inkpot.","give":{"oil":1}}
 ],
 people:[
  {"id":"calum","name":"Calum McIntyre","sex":"m","age":54,"craft":"ferryman","looks":"knit wool jersey, brass whistle on a cord, rolled sleeves, easy smile","temper":"warm","day":[[6,"ferry-hut","brews tea"],[8,"ferry-jetty","watches narrows"],[12,"shore-bench","eats lunch"],[14,"ferry-skiff","bails skiff"],[18,"ferry-jetty","trims lantern"],[21,"home"]],"home":"ferry-hut","lines":{"hello":["Good morning to you. That is Toby on the planks. He has met every boat on this narrows since he was four months old.","Calm water today. You can pull across to the spruce bank in three minutes if the wind holds west.","Give Toby a corner of bannock if you have it in your pack. He takes the fare better than I ever did."],"again":["Good to see you back at the landing. Toby knew your step before you cleared the pines.","The oars are fresh greased and the bailer sits under the middle thwart."],"evening":["I hang the lamp on the outer post before dusk so anyone coming up the arm sees the channel mouth."],"rain":["Step inside the house if you want a dry bench. Toby likes the rain well enough on his own."],"winter":["Once the narrows lock in December, folks walk across on snowshoes and Toby walks beside them both ways."],"known":["You pull a clean oar. Most travellers crab toward the reeds on their first crossing."],"trouble":["Easy with that near the dog. Put it away and sit down."],"about":["Up on the ridge north-east of here, Aline Simard built a porch wide enough for a whole parish. She always has the kettle going.","Best reach on the West Arm, this one. Quiet mornings you can hear loons from three bays over."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"the-scarecrow-conference",
 size:"stop",
 kind:"Bush assembly",
 on:"bush",
 name:"The Scarecrow Conference",
 x:-24000,
 z:14400,
 yaw:0,
 r:44,
 wild:true,
 text:"Through a gap in a weathered split-rail fence, nine straw figures stand in a circle around a long pine table in the uncut grass. A clerk keeps the minutes beside a low fire.",
 sight:[
  [-32,42,10],
  [-14,18,10],
  [0,14,12],
  [-6,-8,10]
 ],
 buildings:[],
 props:[
  {"id":"council-table","type":"table","x":0,"z":-2,"a":0},
  {"id":"ballot-tin","type":"kettle","custom":"scarecrow-ballot-copper","x":0,"z":0.6,"a":0},
  {"id":"delegate-1","type":"scarecrow","x":0,"z":-6.2,"a":0},
  {"id":"delegate-2","type":"scarecrow","x":-3.8,"z":-5.2,"a":0.55},
  {"id":"delegate-3","type":"scarecrow","x":3.8,"z":-5.2,"a":-0.55},
  {"id":"delegate-4","type":"scarecrow","x":-5.8,"z":-2.2,"a":1.45},
  {"id":"delegate-5","type":"scarecrow","x":5.8,"z":-2.2,"a":-1.45},
  {"id":"delegate-6","type":"scarecrow","x":-5.2,"z":1.4,"a":2.25},
  {"id":"delegate-7","type":"scarecrow","x":5.2,"z":1.4,"a":-2.25},
  {"id":"delegate-8","type":"scarecrow","x":-2.6,"z":3.4,"a":2.75},
  {"id":"delegate-9","type":"scarecrow","x":2.6,"z":3.4,"a":-2.75},
  {"id":"gap-west","type":"fence","x":-9.5,"z":7.5,"to":[-2.2,7.5]},
  {"id":"gap-east","type":"fence","x":2.2,"z":7.5,"to":[9.5,7.5]},
  {"type":"stones","x":-8.2,"z":12.5,"a":0.4},
  {"id":"council-flag","type":"flag","x":-7.8,"z":-6.2,"a":0},
  {"id":"clerk-bench","type":"bench","x":-6.8,"z":-8.5,"a":0.55},
  {"id":"clerk-fire","type":"fire","x":-8.6,"z":-6.2,"a":0},
  {"id":"clerk-box","type":"crates","x":-9.8,"z":-9.2,"a":0.2}
 ],
 paths:[
  [-15,18,-5,11,1.3],
  [-5,11,0,7.5,1.3],
  [0,7.5,0,1.5,1.2],
  [0,1.5,-6.8,-8.5,1.1]
 ],
 beasts:[
  {"kind":"hen","x":7.8,"z":-5.2,"n":5}
 ],
 doings:[
  {"id":"cast-vote","do":"vote","x":0,"z":1.2,"shared":true,"flag":"scarecrow-voted","label":"Drop a pebble in the ballot copper","lines":["The pebble rattles to the bottom. That makes {all} votes on the straw-hat motion.","Ballot {all}. The delegate in the green coat leans slightly further to the left.","{all} pebbles counted. Nobody moves to adjourn."],"rain":"Rain drums on the copper lid. Pebble {all} lands with a dull splash.","heard":"the-gate"},
  {"id":"read-minutes","do":"listen","x":-7.2,"z":-8.2,"needs":"scarecrow-voted","shut":"The minute book stays closed until you cast a ballot at the table.","label":"Read old minute book","lines":["Page forty-eight: motion to drive the crow off the east fence, seconded, tabled for rain.","Page ninety-two: delegate four lost his left sleeve to a porcupine; replacement postponed."],"night":"By firelight the margins are full of neat pencil tallies and weather notes."}
 ],
 finds:[
  {"id":"clerk-pencil","x":-9.2,"z":-8.6,"y":0.7,"label":"Check the clerk’s dispatch box","text":"Three cedar pencils, a brass weight to hold the pages down, and a note reminding the chair to check the twine on delegate seven before November. Two crowns sit in the corner.","give":{"gold":2}}
 ],
 people:[
  {"id":"theodore","name":"Théodore Charbonneau","sex":"m","age":61,"craft":"clerk","looks":"ink on his cuffs, spectacles on a string, worried forehead, wool scarf","temper":"anxious","day":[[6,"clerk-fire","boils tea"],[8,"council-table","checks quorum"],[12,"clerk-bench","counts pebbles"],[14,"delegate-4","straightens coat"],[18,"clerk-bench","copies minutes"],[21,"clerk-fire","banks coals"]],"lines":{"hello":["Please step lightly near the south end of the table. Delegate eight has a loose stake and if he tilts, we lose quorum.","Did you see any crows on the trail coming in? If word gets out that we have not closed old sitting, they will be in the oats by noon.","We are short one tie-breaking vote on the hat amendment. Drop a pebble in the copper if you have a spare minute."],"again":["Oh, good, you are back. I worried the wind last night might have carried off the ballot copper, though I weighed it down with two bolts.","Delegate three looks taller to me this morning. I hope the frost is not heaving his post."],"evening":["I keep the fire low and bright till dark so nobody wanders through the fence gap and mistakes a committee member for a hitching post."],"rain":["Wet straw gets heavy in the shoulders. I spent an hour propping up the chair with cedar wedges."],"winter":["Snow settles on their brims like wigs. My chief worry is the moose chewing the sleeves."],"known":["Thank goodness you came back to check the minutes. Most passers-by drop a pebble and never ask how the motion fared."],"trouble":["No, please, put that away. One stray spark in dry straw and twenty years of procedure go up in smoke."],"about":["Down east on the river bank there is a quiet bench in the red sumac facing the water. I go there when the committee gets too loud in my head.","Nobody remembers who called the first sitting, only that nine coats were nailed up and somebody had to keep track."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
},
{
 id:"the-waiting-room",
 size:"camp",
 kind:"Bush depot",
 on:"bush",
 name:"The Coach Room",
 x:-42556.47,
 z:7493.91,
 yaw:2.11541,
 r:44,
 text:"A tidy wagon road waiting room stands on bare granite forty kilometres from the nearest track. Two benches face an empty cut in the spruce.",
 sight:[
  [0,64,12],
  [0,38,18]
 ],
 buildings:[
  {"id":"depot","type":"cabin","x":0,"z":-6,"a":0,"name":"West Bush Depot","paint":4938859,"seed":161,"open":true}
 ],
 props:[
  {"id":"west-bench","type":"bench","x":-4.8,"z":3.2,"a":0},
  {"id":"east-bench","type":"bench","x":4.8,"z":3.2,"a":0},
  {"id":"depot-sign","type":"sign","x":6.2,"z":10.5,"a":-0.2,"text":"CARAVAN AT 4:15 · ON TIME"},
  {"id":"depot-flag","type":"flag","x":7.8,"z":2.2,"a":0},
  {"id":"luggage","type":"crates","x":-7.8,"z":2.8,"a":0.15},
  {"type":"washing","x":-10.8,"z":-5.5,"a":0.6},
  {"type":"woodpile","x":10.5,"z":-6.5,"a":1.2},
  {"type":"lantern","x":-3.2,"z":1.6,"a":0},
  {"type":"lantern","x":3.2,"z":1.6,"a":0}
 ],
 paths:[
  [0,36,0,1,1.8],
  [-8.5,3.2,8.5,3.2,1.6]
 ],
 beasts:[
  {"kind":"cat","x":-4.4,"z":4.4,"n":1}
 ],
 doings:[
  {"id":"buy-ticket","do":"donate","x":2.6,"z":2.2,"cost":{"gold":1},"flag":"bush-ticket","label":"Buy a pasteboard ticket to Sturgeon’s Gate","short":"One crown for the wagon road fare. Gladys keeps the punch in her apron pocket.","lines":["Gladys punches a clean star in the pasteboard and hands it back. Platform one, she says.","Ticket {n} stamped for the four-fifteen local. She tells you not to lose the stub."],"winter":"She stamps the card with stiff fingers and reminds you the parlour cart runs a good stove."},
  {"id":"ring-departure","do":"ring","x":-2.6,"z":2.2,"needs":"bush-ticket","shut":"Only ticketed passengers are allowed to ring the four-fifteen departure bell.","label":"Ring the departure bell","lines":["The brass hand-bell rings bright across the granite. Nothing answers from the trees.","Gladys glances at her watch and notes two minutes early in the station book."],"night":"The bell rings out over the dark spruce. Gladys says the sleeper always runs quieter.","heard":"miss-pells-school"},
  {"id":"listen-rail","do":"listen","x":0,"z":12.5,"label":"Listen along the empty roadbed","lines":["You kneel on bare grey Shield rock. Wind in the jack-pines and a jay scolding off west.","Dry lichen and quartz gravel. Not a tie or spike within forty kilometres."],"rain":"Rain hisses on the granite like a far-off boiler if you squint."}
 ],
 finds:[
  {"id":"timetable-drawer","x":1.4,"z":-5.2,"y":0.9,"label":"Check the depot timetable drawer","text":"A inked old schedule for a wagon road that never got past the survey office, annotated in neat red ink all the way to Tuesday. Under the blotting paper sits a wrapped oatcake.","give":{"oatcakes":1}}
 ],
 people:[
  {"id":"gladys","name":"Gladys Tattersall","sex":"f","age":67,"craft":"coach mistress","looks":"brass ticket-punch on a ribbon, neat grey bun, navy cardigan, pocket watch","temper":"brisk","day":[[6,"depot","sweeps waiting room"],[8,"east-bench","checks watch"],[12,"depot","sorts stubs"],[15,"west-bench","waits for 4:15"],[18,"depot-flag","lowers signal"],[21,"home"]],"home":"depot","lines":{"hello":["Mind the yellow edge of the granite, love. When the afternoon coach rounds that bend the near wheel rides right up on the step. That’s how I lost the hem of this skirt.","They cut that road straight across my mother’s kitchen garden. In a good summer we still get a fine row of onions coming up between the wheel ruts.","If you are heading to Sturgeon’s Gate, buy your pasteboard before four o’clock so I can close the drawer."],"again":["Missed the morning coach again, did you? Sit by the window. I’ll wake you when the horses come. If I nod off first, you do the same for me.","I swept the platform twice today. Pine needles play havoc with the braking."],"evening":["Four-fifteen must be holding at the water tower down south. Happens every Thursday when the cattle cart go through."],"rain":["Step inside out of the wet. The stove draws fine and you can hear the whistle right through the transom."],"winter":["Deep snow slows the wagon road by twenty minutes, sometimes thirty. Nothing to fret about."],"known":["Good to see a passenger who keeps their stub dry. Half the folk on this line fold them into their boots."],"trouble":["No firearms on company property. Take that back past the milepost."],"about":["Miss Pell’s school is only a short walk east of here. I tell her every spring she should send the pupils over for a day out on the road.","Sturgeon’s Gate is forty minutes down the grade, or forty kilometres if you insist on walking like a tourist."]},"people":"human"}
 ],
 jobs:[],
 race:"human",
 roadside:true
}
]
