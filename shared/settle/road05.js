import {vane,wages} from '../watch.js'
// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"sugar-camp-ridge",
 size:"camp",
 kind:"Off-season sugarbush camp",
 on:"bush",
 name:"Hardwood Sugar Camp",
 x:15081.99,
 z:16706.95,
 yaw:-1.55991,
 r:16,
 text:"A maple ridge sugarshack pressed into autumn duty by two enterprising cousins boiling iron cauldrons of black-spruce beer and wild berry cordial for the winter timber camps.",
 buildings:[
  {"id":"shack","type":"sugarshack","x":0,"z":-4,"a":0,"name":"Savard Sugarshack","seed":83,"open":true}
 ],
 props:[
  {"id":"kettle","type":"kettle","x":-4,"z":3,"a":0},
  {"id":"fire","type":"fire","x":-4,"z":4,"a":0},
  {"type":"woodpile","x":6,"z":-2,"a":0.2},
  {"type":"barrels","x":5,"z":4,"a":-0.3},
  {"type":"crates","x":-6,"z":-2,"a":0.1},
  {"type":"lantern","x":2,"z":0,"a":0}
 ],
 paths:[
  [0,-3,0,10,1.2]
 ],
 people:[
  {"id":"odette","name":"Odette Savard","sex":"f","age":41,"craft":"spruce-beer brewer","looks":"hemp apron, wooden skimming ladle, bright laugh","temper":"lively","day":[[6,"kettle","boils spruce boughs"],[12,"shack","racks amber kegs"],[14,"kettle","stirs maple molasses"],[21,"shack"]],"home":"shack","trade":{"sells":{"sprucebeer":18,"cordial":24,"sugar":22},"buys":{"berries":14,"wood":18,"grain":16}},"lines":{"hello":["Smell that steam? Fresh black-spruce tips, last April’s dark maple sugar, and zero headache come morning!","Why let a perfectly good sugarshack sit idle till March when forty bush camps are thirsty right now?","Try a dipper before you buy. One sip cures trail dust and bad humour together."],"again":["Keep horses off the cooling troughs. A grey mare drank half a gallon and trotted sideways to Crown Shore.","Bring me wild berries if you pass a burn-patch. Celeste turns them into cordial worth its weight in brass."],"evening":["Nothing smells sweeter at dusk than maple smoke drifting under hard-maple boughs."],"rain":["Steam rises thicker in rain, makes the whole ridge look like a witch’s laundry."],"winter":["Come March we scrub the cauldrons clean and go straight back to sap-running."],"known":["Back for another jug? I saved a cool bottle from the back of the spring trough for you!"],"trouble":["Step off my sugar-yard or I’ll ladle boiling spruce mash over your boots!","Hands off those kegs! We’ve got splitting mauls right by the doorway!"],"about":["Celeste knows every root and berry on this ridge by taste alone.","The brothers at Kestrel Mill send Nora up twice a month for four stone jugs."]},"people":"krell"},
  {"id":"celeste","name":"Celeste Landry","sex":"f","age":34,"trade":"herb-gatherer","looks":"woven basket on hip, green wool scarf, berry-stained fingertips","temper":"calm","day":[[6,"shack","sorts spruce tips"],[12,"kettle","measures wild berries"],[14,"shack","corks stone jugs"],[21,"shack"]],"home":"shack","lines":{"hello":["Pick only the tender pale-green spruce tips, never the old woody needles, or the beer turns bitter as pitch.","Folks walk straight past wintergreen and chokecherry without knowing good medicine grows at their boots.","Take a breath of this maple air. Clears the lungs faster than any bottle from a city chemist."],"again":["Odette laughs at my baskets till the loggers pay double for berry cordial.","Watch the hollow log north of here; a mother fox raised four kits under it this summer."],"evening":["Evening dew brings out the scent of crushed cedar and pine resin all along the ridge."],"rain":["Best time to dig sweet-flag root is right after a soft rain loosens the loam."],"winter":["Winter means dried yarrow, spruce tea, and waiting for the first warm drip on the south maples."],"known":["Walk easy, friend. May your pack stay light and your spring water cold."],"trouble":["Leave this camp in peace, stranger. There is nothing here worth your blood.","Put your steel away before Odette loses her famous temper!"],"about":["Odette inherited this sugarbush from our grandfather and keeps it cleaner than a parlour.","Mica Ridge prospectors stop by every fortnight swearing spruce beer keeps the granite dust off their chests."]},"people":"krell"}
 ],
 finds:[
  {"id":"cooled-jug","x":5,"z":5,"label":"Lift stone jugs from damp moss","text":"Nestled in cool wet moss behind the oak barrels sit two corked jugs of sparkling spruce beer and a phial of berry cordial.","give":{"sprucebeer":2,"cordial":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"tug-wooders-cove",
 size:"camp",
 kind:"Barge cordwood camp",
 on:"shore",
 name:"Cordwood Cove",
 x:17650,
 z:4750,
 yaw:3.14,
 r:16,
 text:"Three shore cordwood cutters stacking four-foot split birch and tamarack ricks along the shore, keeping a white signal flag ready to wave down passing lake tugs needing boiler fuel.",
 buildings:[
  {"id":"tent","type":"tent","x":-5,"z":-4,"a":0.2,"name":"Wooders’ Tent","seed":84,"open":true},
  {"id":"cook","type":"leanto","x":5,"z":-4,"a":-0.25,"name":"Cook Lean-to","seed":85,"open":true}
 ],
 props:[
  {"id":"rick1","type":"woodpile","x":-6,"z":3,"a":0.1},
  {"id":"rick2","type":"woodpile","x":6,"z":3,"a":-0.1},
  {"type":"sawhorse","x":0,"z":-2,"a":0},
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"type":"rowboat","x":4,"z":8,"a":-0.3},
  {"type":"flag","x":-5,"z":8,"a":0},
  {"type":"lantern","x":2,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,10,1.4]
 ],
 people:[
  {"id":"duncan","name":"Duncan McCrae","sex":"m","age":47,"craft":"cordwood contractor","looks":"stout flannel braces, splitting maul over shoulder, booming voice","temper":"booming","day":[[6,"rick1","measures cord height"],[12,"fire","boils tea bucket"],[14,"rick2","chalks barge tally"],[21,"tent"]],"home":"tent","trade":{"sells":{"wood":16,"charcoal":18,"oil":30},"buys":{"tools":60,"meat":16,"bannock":10}},"lines":{"hello":["Four feet high, eight feet long, split clean so a fireman can heave it straight through the furnace door!","Six cords to a barge. Five barges down to the French River. Take away the beach wooders and tell me which forge you’ll leave cold.","Keep your shoulder clear of the birch rick unless you mean to help stack!"],"again":["Captains offer two crowns a cord with half bunkers, and four crowns once they’re burning deck-planks!","Dry white birch throws a bright quick flame; tamarack holds the coals through a headwind."],"evening":["Flag comes down when the last towboat horn fades past Manitou Islands."],"rain":["Wet wood hisses on the fire and makes smiths swear in three languages. Cover the top tier! I know all three and I’m tired of hearing them."],"winter":["When the boats haul out for winter we sled our remaining cords up to Crown Shore West Wharf."],"known":["Good strong back on you! Step by the fire and share a mug of boiled tea."],"trouble":["Try starting trouble on my landing and I’ll split your hat with an eight-pound maul!","Off my cove, right now!"],"about":["Henri swings an axe faster than any man his weight on the lake.","Owen keeps one eye on the splitting block and both ears cocked for the Nipissing Belle’s whistle."]},"people":"dwarf"},
  {"id":"henri","name":"Henri Beaulieu","sex":"m","age":31,"trade":"cordwood splitter","looks":"sinewy forearms, sweat-dark cap, brass whistle on string","temper":"wiry","day":[[6,"rick1","splits birch billets"],[12,"cook","eats salt pork"],[14,"rick1","stacks dry ricks"],[21,"tent"]],"home":"tent","lines":{"hello":["Two cords before noon, one more before supper, and never a blister left on my palms!","Two long blasts on a horn and one short? Empty wood barge. One long and two short? Same barge. My brother’s at the horn.","Birch splits clean as butter if you hit the frost-crack right down the heart."],"again":["Duncan insists every rick be squared flush as a stone wall so the mate can’t short-count us.","Sometimes the deckhands toss us fresh town notices in exchange for a dry billet."],"evening":["Arms feel like two oak beams at sundown, which guarantees ten hours of solid sleep."],"rain":["Rain makes the bark slick, so mind your shins when the wedge pops free."],"winter":["Frozen birch pops open with a single tap! Best splitting weather of the whole year."],"known":["Salut, friend! Still dodging galley horns along the shore?"],"trouble":["Hey! Keep clear of our stacks before three axes answer you!","Walk back up the bank while you’ve still got clean boots!"],"about":["Duncan drove timber booms on the eastern pass before he bought this cove lease.","All Saints chapel lies just east down the shore. You can hear their bell clear across the water."]},"people":"dwarf"},
  {"id":"owen","name":"Owen Davies","sex":"m","age":25,"trade":"shore loader","looks":"faded navy jersey, rope belt, squinting out over the bay","temper":"restless","day":[[6,"rick2","watches horizon"],[12,"fire","toasts bread"],[14,"rick2","rolls billets to shore"],[21,"tent"]],"home":"tent","lines":{"hello":["Thought I saw funnel smoke behind the Manitous ten minutes ago, turned out to be lime-kiln haze.","Soon as the bow touches gravel we lay two planks. Walk up heavy, walk down light. Get it backwards once and you’re fishing firewood out of the lake till dark.","Come autumn I’m trading this birch hook for a fireman’s shovel aboard the big paddle-wheeler."],"again":["Flag’s hanging limp today. Means flat water and easy rowing if you’re crossing to Manitou Lime.","Henri can mimic a barge whistle so well he fooled a whole logging crew last Tuesday."],"evening":["Watch the navigation lanterns slide across the dark bay. Best sight on Nipissing."],"rain":["Mist hides the islands completely. You hear the paddlewheel thumping ten minutes before you see the bow."],"winter":["Winter on bare granite is cold business. I’m heading to Cedar Slip to help mend hulls."],"known":["Seen any smoke trails out west? We’ve got twelve dry cords itching for a furnace!"],"trouble":["Don’t push me! Duncan’s got a maul twice the size of your head!","Keep your hands off our boat!"],"about":["Duncan pays fair on the first of the month, never a penny short.","Cedar Slip’s barge yard buys half our best tamarack knees."]},"people":"dwarf"}
 ],
 finds:[
  {"id":"fuel-tally","x":-5,"z":4,"label":"Gather loose birch billets","text":"Stacked beside a stamped brass barge fuel-tally token sit four dry split birch billets and a pouch of charcoal.","give":{"wood":4,"charcoal":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"moonshine-hollow",
 size:"camp",
 kind:"Backcountry distillers’ hollow",
 on:"bush",
 name:"Cedar-Oil Hollow",
 x:10676.8,
 z:-17147.1,
 yaw:1.57345,
 r:16,
 text:"A tucked-away cedar hollow humming with a gleaming copper worm-still, tended by two razor-tongued kinfolk who swear straight-faced to every stranger that they boil only horse hoof liniment.",
 buildings:[
  {"id":"shed","type":"hut","x":-4,"z":-4,"a":0.2,"name":"Distilling Shed","seed":86,"open":true},
  {"id":"mash","type":"leanto","x":5,"z":-4,"a":-0.25,"name":"Mash Lean-to","seed":87,"open":true}
 ],
 props:[
  {"id":"still","type":"still","x":1,"z":1,"a":0},
  {"id":"fire","type":"fire","x":1,"z":3,"a":0},
  {"type":"barrels","x":-5,"z":3,"a":0.3},
  {"type":"woodpile","x":6,"z":2,"a":-0.2},
  {"type":"crates","x":-2,"z":-6,"a":0},
  {"type":"lantern","x":-1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,10,1.2]
 ],
 people:[
  {"id":"barnabas","name":"Barnabas Quinn","sex":"m","age":58,"craft":"hoof-liniment distiller","looks":"soot-streaked waistcoat, silver beard, wicked wink","temper":"sly","day":[[6,"still","checks copper worm"],[12,"fire","tastes mash drip"],[14,"still","fills stone jugs"],[21,"shed"]],"home":"shed","trade":{"sells":{"spirit":32,"tonic":28,"grease":20},"buys":{"grain":18,"sugar":24,"wood":16}},"lines":{"hello":["Morning, officer! Or traveller, whichever you be. Nothing brewing here save pure cedar-oil hoof liniment.","Why does horse liniment smell like sweet corn and rye? Why, a proud draught horse appreciates bouquet, friend!","Keep your embers three paces back from the copper worm unless you want your eyebrows trimmed for free."],"again":["Excise man came snooping last April. We rubbed a drop on his mare’s hoof and sent him home singing praises.","Bring me clean dry grain or dark sugar and I’ll trade you the finest tonic on the north shore."],"evening":["We burn only dry dead cedar under the kettle. Makes no black smoke for busybodies on the road to spy."],"rain":["Rain cools the condenser coil twice as quick! Nature’s own partner in honest veterinary medicine."],"winter":["Snow bank packed round the copper worm gives you a clear, smooth run that would melt a deacon’s frost."],"known":["A friend who keeps a zipped coat and a quiet mouth! Step inside the shed for the top-shelf batch."],"trouble":["Careful waving iron near high-proof cedar oil, fool! We’ll all go sky-high together!","Step off Quinn Hollow before Maggie fetches the salt-loaded scattergun!"],"about":["Maggie keeps the barrels tighter than any town cooper and shoots tighter still.","McIvor Homestead south of here swears our liniment saved their old bay mare’s fetlock."]},"people":"elf"},
  {"id":"maggie","name":"Maggie Quinn","sex":"f","age":54,"trade":"cooper’s daughter","looks":"rolled sleeves, brass hoop-driver in apron, fierce narrowed eyes","temper":"razor-tongued","day":[[6,"mash","stirs sour mash"],[12,"fire","boils turnip soup"],[14,"shed","bungs oak kegs"],[21,"shed"]],"home":"shed","lines":{"hello":["If you’re from the revenue office, show your warrant. If you’re buying liniment, show your silver.","I dare any royal magistrate to drink two fingers of this batch and say his horse won’t trot straighter.","Clean oak staves and cold spring water, that’s the whole secret. No swamp-water rotgut leaves my shed."],"again":["Barnabas winks too much when he lies. That’s why I handle the talking whenever strangers ride in.","Every timber boss from Birch Hollow to Pine-Reach knows whose kegs don’t leak on a rough tote road."],"evening":["Fire down, bung hammered tight, and the copper wiped gleaming before dark."],"rain":["Wet weather keeps nosey road-wardens indoors where they belong."],"winter":["Nothing warms a frozen teamster’s knuckles like a drop of Quinn’s winter tonic."],"known":["Back so soon? Must be a lot of sore horses down your way."],"trouble":["One more crooked look and I’ll crack this iron hoop-driver straight across your nose!","Get out of my hollow right now!"],"about":["Barnabas built that copper still with his own hammer twenty years ago and loves it better than his boots.","The drovers down on Salt-Rook Road trade us good salted beef for two flasks of hoof-balm every trip."]},"people":"elf"}
 ],
 finds:[
  {"id":"hoof-balm","x":-5,"z":4,"label":"Take the labelled stone jar","text":"A corked jar marked \"HOOF BALM - KEEP AWAY FROM LAMP\" smells unmistakably of smooth clear rye spirit alongside a bottle of herbal tonic.","give":{"spirit":1,"tonic":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"ice-fishers-island",
 size:"camp",
 kind:"Island fishermen’s camp",
 on:"island",
 name:"West Goose Skiff",
 x:14660,
 z:-1060,
 yaw:2.36,
 r:15,
 text:"Two weathered twin brothers camped on the western Goose islet beneath a canvas windbreak and flipped cedar skiff, waiting out a chop while arguing politely over the wind.",
 buildings:[
  {"id":"shelter","type":"leanto","x":-4,"z":-4,"a":0.2,"name":"Windbreak Shelter","seed":88,"open":true}
 ],
 props:[
  {"id":"skiff","type":"rowboat","x":4,"z":4,"a":-0.35},
  {"id":"nets","type":"nets","x":-5,"z":3,"a":0.25},
  {"id":"fire","type":"fire","x":0,"z":1,"a":0},
  {"type":"fishrack","x":5,"z":-3,"a":-0.2},
  {"type":"barrels","x":-1,"z":-5,"a":0},
  {"type":"woodpile","x":3,"z":-5,"a":0.1},
  {"type":"lantern","x":-2,"z":-1,"a":0}
 ],
 paths:[
  [-2,-3,3,6,1.1]
 ],
 people:[
  {"id":"tobias","name":"Tobias Lindholm","sex":"m","age":61,"craft":"lake whitefish netter","days":[120,111],"looks":"white wool sweater, pipe clenched in teeth, crinkled sea-eyes","temper":"philosophical","day":[[6,"nets","clears whitefish mesh"],[12,"fire","simmers fish chowder"],[14,"skiff","caulks cedar seams"],[21,"shelter"]],"home":"shelter","trade":{"sells":{"whitefish":22,"fish":16,"chowder":24},"buys":{"wood":18,"bannock":10,"spirit":34}},"lines":{"hello":["Sit out the chop with us, traveller. A wise boatman never argues with Nipissing whitecaps.","Wind hauled round to north-northwest right at two o’clock, no matter what my stubborn brother says.","Good whitefish run deep off this shelf when the water cools."],"again":["We’ve shared one skiff for forty years and still haven’t agreed on the exact hour a squall turns.","Ladle yourself some hot chowder if the spray chilled your ribs."],"evening":["When the red sun touches the water west of Goose Island, tomorrow’s lake lies like glass."],"rain":["Rain beats the chop down flat, though it’s cold comfort when you’re bailing with a copper can."],"winter":["Wait till February ice hits two feet thick. We haul forty-pound boxes right over the frozen bay."],"known":["Good wind to your back! Always room by our driftwood fire for a calm hand."],"trouble":["Easy now! Two old brothers on a bare rock aren’t worth staining your name over!","Put your steel away and let the lake stay peaceful!"],"about":["Petrus was born twelve minutes after me and has spent sixty-one years contradicting my clock.","Goose Ferry south of us keeps an eye out for our lantern whenever a gale blows up."]},"people":"gral"},
  {"id":"petrus","name":"Petrus Lindholm","sex":"m","age":57,"trade":"lake fisherman","days":[120,111],"looks":"patched pea-coat, heavy oarsman’s wrists, blunt scowl","temper":"blunt","day":[[6,"skiff","scrapes dried weeds"],[12,"fire","eats fish chowder"],[14,"nets","weights lead-line"],[21,"shelter"]],"home":"shelter","lines":{"hello":["Quarter past two! The wind shifted at quarter past two, not two flat! Tell Tobias I’m right.","Flared cedar skiff like ours rides three-foot chop dry, provided nobody rushes the launch.","Whitefish are sweet and firm this week. Buy a string before the gulls steal half."],"again":["Tobias thinks being born first makes him an admiral. I’m the one who keeps the lead-line untangled.","You see the big barge race skiffs tearing past Goose Island? Bunch of young fools soaking their shirts."],"evening":["Pull the skiff two yards higher before dark. Night swells sneak up on lazy men."],"rain":["Pull your hood down and boil more chowder. Rain never sank a boat on dry gravel."],"winter":["Ice fishing beats autumn chop any day, long as your wool socks stay dry."],"known":["Back on West Goose? Wind’s steady now if you’re heading for the north shore."],"trouble":["Step off our shingle before I swing a twelve-foot ash oar!","We’re too old to run and too stubborn to rob!"],"about":["Tobias makes the best whitefish chowder on Lake Nipissing, though don’t tell him I said so.","Manitou Lime Island lies east of us; you can smell their kilns whenever the breeze blows west."]},"people":"gral"}
 ],
 finds:[
  {"id":"oilcloth-fish","x":4,"z":-2,"label":"Open the oilcloth pouch","text":"Tucked beneath the rack tarp is an oilcloth pouch holding two salted whitefish fillets and a sealed jar of thick chowder.","give":{"whitefish":2,"chowder":1}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"drovers-rest-camp",
 size:"camp",
 kind:"Cattle drovers’ road camp",
 on:"road",
 name:"Salt-Rook Drovers",
 x:12226.53,
 z:-14179.99,
 yaw:1.39861,
 r:18,
 text:"Three cattle drovers resting four head of red cattle on the Salt-Rook bush road west toward Pine-Reach, while nursing a runaway homestead boy who twisted his ankle jumping a rail fence.",
 buildings:[
  {"id":"tent","type":"tent","x":-5,"z":-4,"a":0.15,"name":"Drovers’ Tent","seed":89,"open":true},
  {"id":"tack","type":"leanto","x":5,"z":-4,"a":-0.2,"name":"Tack Shelter","seed":90,"open":true}
 ],
 props:[
  {"id":"campfire","type":"fire","x":0,"z":2,"a":0},
  {"type":"fence","x":-6,"z":4,"a":0.2},
  {"type":"trough","x":5,"z":4,"a":-0.1},
  {"type":"hitch","x":6,"z":0,"a":0},
  {"type":"cart","x":-1,"z":-6,"a":0.3},
  {"type":"barrels","x":4,"z":-1,"a":0},
  {"type":"woodpile","x":-5,"z":0,"a":0.1},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,14,1.6]
 ],
 beasts:[
  {"kind":"cow","x":-4,"z":7,"n":3},
  {"kind":"horse","x":7,"z":1,"n":1},
  {"kind":"dog","x":-1,"z":5,"n":1}
 ],
 people:[
  {"id":"roderick","name":"Roderick MacLean","sex":"m","age":48,"craft":"head cattle drover","looks":"drover’s ash stick, oilskin duster, weather-lined face","temper":"steady","day":[[6,"campfire","checks herd tallies"],[12,"campfire","drinks black coffee"],[14,"tack","mends halter ropes"],[21,"tent"]],"home":"tent","trade":{"sells":{"meat":16,"hide":24,"pemmican":22},"buys":{"grain":16,"bannock":10,"spirit":34}},"lines":{"hello":["Easy past the rail pen, friend. Two of these red heifers spook at a flapping coat.","We’re driving four head along Salt-Rook Road to Pine-Reach butcher-market before the autumn prices drop.","Picked up a limping young runaway from McIvor Homestead this morning. Boy’s ankle looks like a boiled turnip."],"again":["Good grass by this bend and clean ditch water. The cattle put on half a stone just resting.","Passing Morag McIvor’s yard west of here? Tell her we’re keeping her grandson fed till she sends for him."],"evening":["Cattle settle down once the crows roost. Dog keeps watch better than two hired men."],"rain":["Droving in mud is slow misery. Better to wait an hour under canvas than lame a good steer."],"winter":["Last autumn drive of the year. Once frost bites hard, stock stays in the barn till May."],"known":["Good travelling, friend. Need trail pemmican or salted beef, I’ve got plenty in the pack-box."],"trouble":["Step away from my stock! Drovers carry heavy ash sticks for wolves and cattle thieves both!","Don’t spook my herd or you’ll regret it!"],"about":["Martha keeps our camp running like clockwork and makes coffee strong enough to float a horseshoe.","Young Callum tried acting tough about joining the high road navvies till he hopped over our fence and landed wrong."]},"people":"human"},
  {"id":"gideon","name":"Gideon Frost","sex":"m","age":32,"trade":"drover outrider","looks":"wide felt hat, coiled hemp lariat, wry half-smile","temper":"wry","day":[[6,"tack","curries packhorse"],[12,"campfire","chews dried beef"],[14,"tack","checks saddle cinch"],[21,"tent"]],"home":"tent","lines":{"hello":["Never seen a lad clear four rails so gracefully and land so badly as young Callum over there.","Salt-Rook Road looks quiet till a black bear steps from the alders and scatters your steers three ways.","My mare’s got more sense than half the town folk in Crown Shore, and twice the manners."],"again":["Callum begged to ride my packhorse out to the road camp. Told him she’s carrying salt, and until he learns to keep a ham through winter the salt has first claim.","Moonshine Hollow lies just north in the cedars if your horse ever needs, ah, hoof liniment."],"evening":["Tighten the hobbles, throw birch on the coals, and listen to the wolves complain two ridges away."],"rain":["Broad hat brim keeps rain off my collar, though my saddle creaks like an old barn door."],"winter":["Come November I trade cattle driving for hauling hay sleds into the lumber camps."],"known":["Still riding the north bush road? Keep an eye out for wolves near the McIvor clearing."],"trouble":["Hold on, hothead! You’re outnumbered three drovers and one angry sheepdog!","Take your quarrel down the trail!"],"about":["Roderick has driven cattle over every mud track between Crown Shore and Nipissing without losing a single beast.","Callum’s a decent enough boy, just got too much road gang fever and not enough sense."]},"people":"human"},
  {"id":"martha","name":"Martha MacLean","sex":"f","age":43,"trade":"drover’s cook and tally-keeper","looks":"checked wool shawl, copper coffee boiler, brisk capable hands","temper":"crisp","day":[[6,"campfire","boils strong coffee"],[12,"campfire","bandages Callum’s ankle"],[14,"tent","writes road ledger"],[21,"tent"]],"home":"tent","lines":{"hello":["Pour yourself a copper of coffee if you’ve got a clean cup, and mind you don’t wake the lame boy.","Wrapped Callum’s swollen ankle in cold cloth twice already. Stubborn lad still swears he can walk ten miles.","Three men and four head of cattle to keep in order, and somehow the cattle give me less lip."],"again":["Morag McIvor is going to tan that boy’s ears when he gets home, right after she feeds him two plates of pie.","Salt-Rook Road needs half a dozen new culvert planks before the autumn rains wash it out."],"evening":["Soup kettle’s scraped clean and the bread copper’s buckled shut. Night shift belongs to the dog."],"rain":["Put your wet coat under the tack lean-to, not dripping beside my flour sack."],"winter":["I’ll be mighty glad to trade this canvas tent for a tight kitchen stove come November."],"known":["Good day again! You look steadier than most folks wandering these woods."],"trouble":["Get your boots out of my cook-fire before I brain you with this iron kettle!","Roderick! Gideon! Run this pest off the camp!"],"about":["Roderick’s my elder brother. Calmest man alive until somebody mistreats a calf.","Birch Hollow loggers east of us always buy two sides of fresh beef when we pass."]},"people":"human"},
  {"id":"callum","name":"Callum McIvor","sex":"m","age":19,"trade":"runaway farmhand","looks":"one boot unlaced, bruised swollen ankle, flushed sheepish grin","temper":"sheepish","day":[[6,"campfire","nurses swollen ankle"],[12,"campfire","eats drovers’ stew"],[14,"tack","whittles willow stick"],[21,"tent"]],"home":"tent","lines":{"hello":["Don’t laugh! That fence rail was slick with morning dew, or I’d be halfway to the high road grade by now!","My ankle’s puffed up big as a turnip, and Martha won’t even let me stand on it to prove I’m fine.","Please tell me Gran didn’t send the whole township looking for me."],"again":["I wanted wages on the east road instead of another year pulling stumps for my father. I’ve had three suppers with the drovers now. Nobody’s asked me to go back.","Drovers have been decent to me, though Gideon won’t stop joking about my fence-jumping."],"evening":["Ankle throbs twice as hard once the cold night air settles in. Gran’s willow-bark soak sounds pretty good right now."],"rain":["Sitting under a leaky tack tarp with a sprained foot wasn’t quite the grand adventure I pictured at dawn."],"winter":["Maybe I’ll wait till spring to try the wagon road again. After I learn how to open a gate instead of vaulting it."],"known":["Still checking on me? Tell Gran I’m sorry about leaving the barn door unlatched."],"trouble":["Hey! I can’t even stand on two feet, pick on somebody who isn’t lame!","Roderick! Help!"],"about":["Gran Morag acts tough as hickory, yet she’s kept our whole homestead standing since Grandpa passed.","Gideon’s a good rider, even if he wouldn’t lend me his packhorse."]},"people":"human"}
 ],
 finds:[
  {"id":"drover-pack","x":4,"z":-2,"label":"Check the spare tack box","text":"Beside the coiled halter ropes sit two twists of trail pemmican and a folded square of harness leather.","give":{"pemmican":2,"leather":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"trapper-creek-camp",
 size:"camp",
 kind:"Trappers’ camp",
 on:"bush",
 name:"Trapper Creek Lean-to",
 x:31790.74,
 z:13031.44,
 yaw:-3.06765,
 r:18,
 text:"A spruce-bough lean-to tucked in dry bush above a beaver creek, stretching hoops hung on cedar rails and iron traps boiled clean in spruce bark.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.2,"paint":6245176,"seed":121,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":1,"z":2,"a":0},
  {"type":"hides","x":5,"z":-2,"a":-0.4},
  {"type":"trap","x":4,"z":4,"a":0.3},
  {"type":"woodpile","x":-7,"z":2,"a":0.1},
  {"type":"kettle","x":1,"z":3,"a":0}
 ],
 paths:[
  [-4,-3,1,2,1.2],
  [1,2,1,16,1.2]
 ],
 beasts:[
  {"kind":"dog","x":-2,"z":4,"n":1}
 ],
 finds:[
  {"id":"trapoil","x":5,"z":-1,"y":0.6,"label":"Check the cedar stretching hoop","text":"A cured deer hide folded under dry bark and two steel snare wires coiled neat.","give":{"hide":1,"snare":2}}
 ],
 people:[
  {"id":"gideon","name":"Gideon Lachance","sex":"m","age":58,"craft":"bush trapper","looks":"greased moosehide moccasins, grey beard stained with tea, quiet brown eyes","temper":"laconic","day":[[6,"fire","boils traps"],[11,"leanto","scrapes pelts"],[17,"fire","cooks meat"],[21,"home"]],"home":"leanto","trade":{"sells":{"snare":3,"deadfall":4,"furs":6,"meat":2},"buys":{"pelt":6,"hide":4,"ammo":3}},"lines":{"hello":["Don’t touch the boiled traps with bare hands. Smell of pipe tobacco keeps a mink off the creek for three weeks.","Forty winters on South Shore creeks and the beavers still out-think half the trappers in Nipissing.","Got clean hides or wolf pelts? Lay them by the fire and we’ll talk fair."],"again":["Hoops are tight and the creek’s low. Quiet afternoon.","Lou found fresh wolf sign north toward Clover Hollow yesterday."],"evening":["Spruce fire dies to red coal fast. Good for roasting grouse, bad for lazy road timbers."],"rain":["Rain washes human scent off a trap-line better than snow does."],"winter":["Best prime fur comes out of January cold when the creek freezes to the stones."],"known":["You step light over dry twigs. Rare enough in someone wearing store boots."],"trouble":["Lower that barrel before I put a ball through your hat brim.","Keep walking out of our hollow."],"about":["My wife Lou reads creek mud better than a lawyer reads a deed.","That deadfall up north on the ridge? Some raccoon beat me twice so I left him a note."]},"people":"orc"},
  {"id":"lou","name":"Louisette Lachance","sex":"f","age":54,"trade":"tracker and skinner","looks":"braided grey hair under wool cap, curved fleshing knife at her hip","temper":"dry","day":[[6,"leanto","stretches hides"],[11,"fire","tends kettle"],[16,"leanto","mends moccasins"],[21,"home"]],"home":"leanto","lines":{"hello":["Mind the drying hoops, a fox skin tears if you brush it with a buckle.","Gideon speaks six words a day unless somebody brings up that smart raccoon on the east ridge.","Tea’s boiled in cedar water if you don’t mind pine needles in your copper."],"again":["Clean pelts take patience and a dull fleshing blade, not a sharp one.","Heard church bells clear across the woods Sunday from that huge empty chapel on the road."],"evening":["Owls start talking right after the kettle stops. Good company."],"rain":["A tight bough roof sheds water for three days before it finds the back of your neck."],"winter":["Frozen deer fat makes better boot grease than anything sold in High-Anchor."],"known":["Good to see quiet company come through the spruces."],"trouble":["Put that gun down! We’ve got nothing here worth dying over!","Out of our camp right now!"],"about":["Gideon pretends he hates town, yet he always brings me peppermint drops when he sells pelts in Valnairia.","Two prospectors south-west of here have been hammering iron rock loud enough to scare every deer for three miles."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"hematite-prospectors",
 size:"camp",
 kind:"Prospectors’ camp",
 on:"bush",
 name:"Red Seam Camp",
 x:29008.97,
 z:14505.28,
 yaw:1.66486,
 r:18,
 text:"Rust-stained iron chips litter the moss beside a canvas wall-tent and a cedar lean-to. Wooden core boxes sit numbered in red chalk beside the cook-fire.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-3,"a":0.2,"paint":12103320,"seed":131,"open":true},
  {"id":"leanto","type":"leanto","x":5,"z":-2,"a":-0.35,"paint":6705468,"seed":133,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"type":"crates","x":4,"z":4,"a":0.2},
  {"type":"stones","x":-5,"z":4,"a":0},
  {"type":"woodpile","x":-7,"z":-1,"a":0.5}
 ],
 paths:[
  [-4,-3,0,3,1.2],
  [5,-2,0,3,1.2],
  [0,3,0,16,1.2]
 ],
 beasts:[],
 finds:[
  {"id":"corebox","x":4,"z":5,"y":0.5,"label":"Open the numbered sample tray","text":"Three heavy chunks of red hematite ore and a brass magnifying lens wrapped in flannel.","give":{"ore":3,"gold":3}}
 ],
 people:[
  {"id":"barney","name":"Barney Tregoning","sex":"m","age":49,"craft":"Cornish prospector","looks":"red iron dust in his creases, steel pick-hammer stuck in his belt, bright eyes","temper":"obsessive","day":[[6,"fire","examines samples"],[10,"tent","logs assays"],[16,"fire","cracks ore"],[21,"home"]],"home":"tent","trade":{"sells":{"wedge":3,"tools":6,"stone":1},"buys":{"ore":4,"garnet":8,"soapstone":5}},"lines":{"hello":["Look at the streak on that porcelain tile! Blood-red hematite, sixty percent iron if it’s an ounce!","Folks chase silver north while iron for ten road gangs sits right under our boots south of Valnairia!","Got garnet, iron ore or soapstone? Show me the grain before you name a price."],"again":["One more twenty-foot test trench and the capital syndicate will send silver for drill bits.","Hughie says we’re cracking gravel. Hughie said the same thing before the northern mines opened!"],"evening":["Red rock looks black by firelight. Have to wait for honest sun to read the vein."],"rain":["Rain washes the dust off a rock face and shows every mineral seam clear as print."],"winter":["Frozen ground holds a timbered pit wall solid till spring. Best digging weather if your pick doesn’t snap."],"known":["Ah, somebody who doesn’t glaze over when I talk specific gravity!"],"trouble":["Hands off our core trays! Put that iron down before I swing a four-pound rock hammer!","Back out of camp!"],"about":["Sammy knows more about furnace assay than half the professors in the royal foundry, and his rice stew beats salt pork ten to one.","Hughie grumbles every hour on the hour, yet he swings a double-jack harder than any two men."]},"people":"dwarf"},
  {"id":"hugh","name":"Hughie McTavish","sex":"m","age":42,"trade":"drill hand","looks":"split leather palms, broad shoulders, skeptical frown","temper":"sceptical","day":[[6,"leanto","sharpens bits"],[11,"fire","boils tea"],[15,"leanto","mends handles"],[21,"home"]],"home":"leanto","lines":{"hello":["Forty feet of Shield granite and every morning Barney swears the main ore body is six inches deeper.","My hands are blistered from hammering star-drills into rock hard enough to spark an axe.","If you’ve got a dry plug of tobacco or news of a real wage job, speak up."],"again":["Still red rock, still no purse from Crown Shore. Least Sammy keeps the kettle full.","Don’t kick that crate of samples unless you want a two-hour lecture on iron percentages."],"evening":["Shoulders feel like I carried a draft team up South Bay hill."],"rain":["Wet drill steel slips straight out of your mittens."],"winter":["Swore last February I’d never spend another winter sleeping under canvas. Yet here I am."],"known":["Nice to see a face that isn’t covered in red hematite dust."],"trouble":["Easy there! I swing an eight-pound sledge all day and my temper’s already short!","Take it down the trail!"],"about":["Barney would prospect a churchyard wall if somebody told him there was a streak of copper in the mortar.","Sammy keeps this whole camp from starving or blowing itself up with damp powder."]},"people":"dwarf"},
  {"id":"sam","name":"Sammy Wu","sex":"m","age":31,"trade":"assayer and camp cook","looks":"brass balance scales in a wooden box, neat wool vest, calm smile","temper":"calm","day":[[6,"fire","cooks porridge"],[10,"tent","weighs ore"],[16,"fire","stirs stew"],[21,"home"]],"home":"tent","lines":{"hello":["Good iron shows clean weight on the brass pan, no speeches required.","Barney brings hope, Hughie brings muscle, and I keep them fed and stop them losing the assay book.","Stew’s mild today because Hughie claimed last night’s pepper melted his copper spoon."],"again":["Weighed four more cores from the south ridge. Honest forty-eight percent iron, worth watching.","Watch the little brass weights on that crate, lose the grain weight and we’re guessing blind."],"evening":["Quiet dusk when the hammers finally stop ringing off the granite."],"rain":["Dry canvas over the scales first, dry firewood second, dry socks third."],"winter":["We brew hot ginger broth in January. Works better than whiskey when the frost hits thirty below."],"known":["Welcome back to Red Seam. Sit by the coals while the kettle’s warm."],"trouble":["Put that weapon down. There is only iron rock and beans here.","Step away from our tent!"],"about":["Barney truly did find a rich iron lens three miles west once, then sold his share too early. He won’t make that mistake twice.","Hughie pretends he’s quitting every Friday and still wakes up first to sharpen the drills Saturday morning."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"escarpment-survey-fly",
 size:"camp",
 kind:"Surveyors’ fly-camp",
 on:"bush",
 name:"Granite Baseline Camp",
 x:27322.18,
 z:-15045.99,
 yaw:3.05752,
 r:18,
 text:"A lone canvas A-tent pitched on high shield rock overlooking the northwest woods, red range-poles propped beside a brass tripod and a blackened coffee billy.",
 buildings:[
  {"id":"tent","type":"tent","x":-3,"z":-3,"a":0.15,"paint":12761506,"seed":141,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":1,"z":3,"a":0},
  {"type":"telescope","x":5,"z":1,"a":-0.4},
  {"type":"crates","x":-5,"z":3,"a":0.2},
  {"type":"woodpile","x":6,"z":-4,"a":0.3}
 ],
 paths:[
  [-3,-3,1,3,1.2],
  [1,3,1,16,1.2]
 ],
 beasts:[],
 finds:[
  {"id":"stakes","x":5,"z":3,"y":0.6,"label":"Check the surveyor’s canvas haversack","text":"A folding brass pocket rule, two spare pencils and a stick of red timber-chalk.","give":{"tools":1,"gold":2}}
 ],
 people:[
  {"id":"paddy","name":"Fergal Tierney","sex":"m","age":30,"trade":"fly-camp chainman","looks":"red bandana round his neck, scarred knuckles, grinning around a cold pipe","temper":"wry","day":[[6,"fire","boils coffee"],[10,"tent","checks hubs"],[16,"fire","patches boots"],[21,"home"]],"home":"tent","lines":{"hello":["Don’t lean on the red-and-white pole unless you want Chief Alistair firing us both from four miles away.","Two chainmen, one tent, ten thousand blackflies and a rock ridge that eats boot-soles for breakfast.","Climbed all the way up here for the view or carrying mail from the main post?"],"again":["Still holding the baseline! Somebody in fancy boots came snooping round our witness stake two nights back.","Cyril’s sunburned down to his collarbones and still insists on reading trigonometry by candlelight."],"evening":["Sun sets red over Sturgeon’s Gate from up here. Worth half the blisters."],"rain":["Canvas leaks right over my left ear every storm. I’ve learned to sleep on my right side."],"winter":["Wait till winter winds hit this granite shelf! You have to weight the tent corners with fifty-pound boulders."],"known":["Good legs on you to climb back up this granite! Coffee’s hot if you’re brave."],"trouble":["Whoa now, put that away! We’re only carrying measuring chains!","Easy, friend!"],"about":["Alistair’s fair as daylight, though he’d court-martial his own mother over a quarter-inch error.","Young Cyril’s from Crown Shore and thought the north country had coach inns every mile."]},"people":"krell"},
  {"id":"cyril","name":"Cyril Hawkes","sex":"m","age":22,"trade":"rodman","days":[93,84],"looks":"peeling sunburned nose, rolled trousers, notebook clipped to a board","temper":"earnest","day":[[7,"tent","cleans rod"],[11,"fire","eats biscuit"],[15,"tent","checks tables"],[21,"home"]],"home":"tent","lines":{"hello":["Hold the rod plumb, don’t sway, don’t swat deerflies while the chief sights! Easier said than done!","This ridge is nearly a hundred metres above Lake Nipissing. You can see half the province when the haze clears.","Excuse my nose, nobody told me granite reflects sun straight up under a hat brim."],"again":["Practising my chain-slope corrections while Fergal naps.","Did you pass the High-Anchor road below? Feels a hundred miles away from up here."],"evening":["Stars come out huge on this ridge. Makes Crown Shore look tiny."],"rain":["Kept the logbook dry inside my oilskin shirt while my trousers turned into sponges."],"winter":["Fergal says in January your ink freezes inside the nib mid-numeral. I think he’s teasing me."],"known":["Good to see you again! My nose stopped peeling yesterday, small victory."],"trouble":["Hey! Don’t point that near the level instrument!","Put it down, please!"],"about":["Fergal knows every bush trick from the lower river to Crown Shore. Saved me from stepping into a hornets’ nest Tuesday.","Some slick fellow in shiny boots came up here asking about our lot numbers two nights ago and nearly tripped over my tent rope."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"callander-painters",
 size:"camp",
 kind:"Painters’ island camp",
 on:"island",
 name:"Darling Point Easels",
 x:38970,
 z:3165,
 yaw:3.14,
 r:22,
 text:"Two wooden easels stand wedged into the pink granite of Darling Island overlooking Callander Bay, paint rags fluttering beside a striped canvas tent and a red cedar canoe.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-3,"a":0.2,"paint":13945780,"seed":151,"open":true}
 ],
 props:[
  {"id":"easel1","type":"easel","x":4,"z":3,"a":-0.3},
  {"id":"easel2","type":"easel","x":-4,"z":4,"a":0.4},
  {"type":"crates","x":-2,"z":1,"a":0.2},
  {"type":"lantern","x":3,"z":0,"a":0},
  {"type":"canoe","x":2,"z":13,"a":0.2},
  {"id":"fire","type":"fire","x":1,"z":-1,"a":0},
  {"id":"bench","type":"bench","x":5,"z":-2,"a":-0.2}
 ],
 paths:[
  [-4,-3,4,3,2.8],
  [1,-2,2,15,2.4]
 ],
 beasts:[],
 finds:[
  {"id":"paintbox","x":-5,"z":6,"y":0.6,"label":"Check the copper paintbox","text":"A tube of cobalt blue, a clean linen rag and two silver coins sealed in wax inside the lid for ferry fare.","give":{"cloth":1,"gold":3}}
 ],
 people:[
  {"id":"claude","name":"Claude Beaulieu","sex":"m","age":37,"trade":"watercolourist","looks":"cobalt smudge on his cheek, loose linen smock, straw hat tilted back","temper":"ardent","day":[[6,"easel1","paints dawn light"],[11,"easel1","washes skies"],[16,"fire","boils tea"],[21,"home"]],"home":"tent","lines":{"hello":["Tell Vernon: is Callander Bay Prussian blue or raw umber in shadow? Use your eyes, câlisse, not a textbook!","A drowned volcano five hundred million years old, and all Lothalen wants to do is stack lumber beside it!","Step back two paces so you don’t cast a shadow across my wet sky wash!"],"again":["The light changes every seven minutes on this lake. Drives a man half mad and keeps him painting till dusk.","If you visit Sunshade Cove, please don’t mention charcoal sketches to a man with a walrus moustache."],"evening":["Gold on the volcanic rock and violet on the bay! Vernon can keep his muddy brown oils!"],"rain":["Watercolourists secretly love drizzle. Softens every hard line on the horizon."],"winter":["One winter I’m coming back in a fur coat to paint the purple snow shadows on this island."],"known":["Ah, a traveller with an honest eye! Tell me that pine silhouette isn’t pure drama."],"trouble":["Good lord, put that away before you splatter vermilion on my best paper!","Off our island!"],"about":["Vernon takes four days to paint one rock and still misses the wind on the water.","A certain lady from Sunshade Cove rowed near this shore Tuesday to admire my sketches. Very appreciative patron of the arts."]},"people":"elf"},
  {"id":"vernon","name":"Vernon Phipps","sex":"m","age":45,"trade":"oil landscapist","looks":"trimmed beard, velveteen jacket spattered with ochre, brass palette knife","temper":"pedantic","day":[[7,"easel2","mixes linseed"],[11,"easel2","layers oils"],[16,"bench","sketches pines"],[21,"home"]],"home":"tent","lines":{"hello":["Watercolour is tinted impatience! True Nipissing granite demands thick oil pigment and proper discipline.","Claude nearly tipped our canoe yesterday gesturing at a cloud. Man has no centre of gravity.","Mind the turpentine jar beside my camp-stool; smells awful on wool."],"again":["Still building the underpainting on that headland pine. Nature does not hurry and neither do I.","Do you suppose the boatyard across the point sells fresh linseed oil?"],"evening":["Long shadows reveal the true architecture of the crater bay."],"rain":["Wet canvas repels oil paint like a duck’s back. Infuriating climate!"],"winter":["Winter light is admirable, provided one paints from behind a heated parlour window."],"known":["At last, someone who views a canvas from the proper six-foot distance."],"trouble":["Put down that firearm! Do you know what sable brushes cost in Crown Shore?","Leave this rock at once!"],"about":["Claude’s romantic sketches are going to land him in trouble with a retired solicitor one of these days.","Sylvie over at Callander Point mended our torn tent fly in ten minutes flat. Splendid woman."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"booth-cutters-camp",
 size:"camp",
 kind:"Loggers’ salvage camp",
 on:"bush",
 name:"Windfall Timber Camp",
 x:42460.37,
 z:1651.81,
 yaw:-1.2598,
 r:18,
 text:"A big canvas logging tent and cedar lean-to sit amid wind-thrown white pine in the east hills, stacked timber cribs smelling of fresh resin and stove smoke.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":-4,"z":-4,"a":0.15,"paint":11906200,"seed":161,"open":true},
  {"id":"leanto","type":"leanto","x":6,"z":-2,"a":-0.4,"paint":6705726,"seed":163,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"kettle","x":0,"z":3,"a":0},
  {"id":"woodpile","type":"woodpile","x":-5,"z":4,"a":0.2},
  {"id":"sawhorse","type":"sawhorse","x":5,"z":4,"a":-0.3},
  {"id":"grindstone","type":"grindstone","x":6,"z":1,"a":0},
  {"type":"crates","x":-4,"z":1,"a":0.1},
  {"type":"lantern","x":2,"z":7,"a":0}
 ],
 paths:[
  [-5,3,6,3,3.2],
  [0,-4,0,15,2.6]
 ],
 beasts:[],
 finds:[
  {"id":"sawset","x":5,"z":6,"y":0.6,"label":"Inspect the crosscut filer’s stump","text":"A steel saw-set, two iron wedges and a chunk of pine spruce-gum.","give":{"wedge":2,"gum":2}}
 ],
 people:[
  {"id":"kalevi","name":"Kalevi Nieminen","sex":"m","age":40,"trade":"Finnish faller","looks":"broad shoulders, wool shirt rolled to elbows, double-bit axe honed bright","temper":"steady","day":[[6,[2,2],"boils black coffee"],[11,"sawhorse","wedges double-bit"],[15,"leanto","checks timber tally"],[21,"home"]],"home":"bigtent","lines":{"hello":["Wind felled sixty good white pines last fall. Better we buck them clean than feed beetles and fire.","Watch the south skid pile. Four toughs dragged branded cedar from Callum’s mill past here last night.","Keep your whetstone wet and your bevel thin, or a Booth white pine will laugh at your shoulders."],"again":["Another twelve logs bucked straight and peeled before noon.","If Callum’s hunting his stolen cedar bolts, tell him the tracks run south-east off our stack."],"evening":["Good pine fire dries wet wool socks in twenty minutes."],"rain":["Wet bark peels easy, wet axe-handle slips. Wrap it in friction tape."],"winter":["Real cutting starts when the snow packs two feet deep and swamps hold a sleigh."],"known":["Steady hands. Welcome at our fire anytime."],"trouble":["Put down that gun. Four loggers with double-bit axes don’t run far.","Step back into the trees."],"about":["Pat makes enough noise for a whole camp, which keeps the bears away.","Young Joe burns every second pot of beans and still grins through the smoke."]},"people":"gral"},
  {"id":"pat","name":"Pat McGinty","sex":"m","age":35,"trade":"swamping boss","looks":"bright red suspenders, battered felt hat, booming laugh","temper":"loud","day":[[6,"sawhorse","files crosscut teeth"],[11,[-2,2],"eats salt pork"],[15,"woodpile","stacks pine bolts"],[21,"home"]],"home":"bigtent","lines":{"hello":["Step lively or get caught under a rolling butt-log! We’re clearing ten chains of windfall before Friday!","Four passed our stack last night. Four pairs of feet. Four blades knocking at their belts. Not one cant hook. Booth sends his men to work with hooks.","Got news from Lothalen? Did the hotel finally fix its billiard table?"],"again":["Still swamping brush! Swear every spruce limb in Nipissing grows backwards just to catch my hat.","Tell Callum down at the shingle mill we didn’t touch his branded cedar. Those armed rats dragged it south!"],"evening":["Give me a copper plate of salt pork and a dry spruce mattress and I’ll sleep through thunder."],"rain":["Rain turns clay skid-trails into greased toboggan runs. Fun for nobody except the horses."],"winter":["Forty men in one bunkhouse singing till ten o’clock! Now that’s winter logging!"],"known":["Ha! Look who’s back in the east hills! Grab a mug before Joe drinks it all!"],"trouble":["Put that peashooter away before I wrap a logging chain round your ankles!","Out of camp!"],"about":["Kalevi drops a hundred-foot pine right onto a wooden peg without cracking the peg. Best faller on this shore.","Émery talks sweeter to his horses than he ever did to a girl in Crown Shore."]},"people":"gral"},
  {"id":"emery","name":"Émery Desjardins","sex":"m","age":29,"trade":"log teamster","looks":"leather gauntlets, brass horseshoe pin on his cap, cheerful eyes","temper":"cheerful","day":[[6,"woodpile","greases log chains"],[11,[2,4],"splits camp kindling"],[15,[-4,-1],"mends leather harness"],[21,"home"]],"home":"bigtent","lines":{"hello":["Good road out of these hills once you know which granite ledges don’t snap a sleigh runner.","Four strangers passed at dusk. I felt the cedar dragging south. Then the knock of steel against steel. I held my harness still until the ground went quiet.","Watch the grindstone crank, the pin works loose if you spin it fast."],"again":["Harness is greased and every chain link checked. Ready for the morning drag.","Pat’s already bet me two shillings he can buck three logs faster than Kalevi. Easy money for me."],"evening":["Nothing smells sweeter after ten hours in the brush than woodsmoke and frying bacon."],"rain":["Oilskin keeps your shoulders dry and funnels the whole storm straight into your boots."],"winter":["Icing the haul-tracks at three in the morning is cold work, then one pair of horses pulls ten tons easy."],"known":["Good to see a friendly coat in the bush!"],"trouble":["Whoa, easy! No shooting near the tent!","Lower that steel before you scratch my double-bit!"],"about":["Kalevi taught me how to notch a leaning pine so it never barber-chairs. Saved my hide twice.","Boy Joe eats half the camp’s molasses when Pat isn’t looking."]},"people":"gral"},
  {"id":"boy-joe","name":"Joe Belcourt","sex":"m","age":18,"trade":"camp cookee","looks":"flour-streaked trousers, oversized apron, permanently hungry grin","temper":"hungry","day":[[6,[-2,4],"hauls kettle water"],[11,[0,5],"stirs bean pot"],[15,[4,2],"whittles pine pegs"],[21,"home"]],"home":"bigtent","lines":{"hello":["Beans are hot, tea’s black as tar, and if Pat says one more word about burnt crust he can cook tomorrow!","I split stovewood, haul water, wash twelve copper plates and still have to dodge Pat’s boots every morning.","Got any maple sugar? I’d trade half a loaf of fresh bannock for a real sweet chunk!"],"again":["Potato sack’s nearly empty again. These three eat like a pack of moose!","Next winter I’m graduating from cookee to real sawyer, watch me."],"evening":["Last kettle scrubbed with creek sand. My arms feel like noodles."],"rain":["Trying to keep damp poplar burning in a downpour is my personal purgatory."],"winter":["At least in winter the pork barrel stays frozen solid without turning green."],"known":["Hey! Saved you the unburnt corner of the bannock!"],"trouble":["Hey! Don’t shoot the cookee, I haven’t even finished supper!","Put that away!"],"about":["Kalevi always slips me extra bacon grease for the skillet so nothing sticks.","Émery’s teaching me how to whistle proper French songs while peeling spuds."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"italian-navvy-camp",
 size:"camp",
 kind:"Wagon road navvy camp",
 on:"road",
 name:"Culvert Nine Camp",
 x:36003.39,
 z:-7573.56,
 yaw:0.02427,
 r:20,
 text:"Two patched canvas tents and a timber cook-shelter crowd beside the wagon road grade, an iron polenta kettle steaming over birch coals while stone culvert blocks stand stacked neat.",
 buildings:[
  {"id":"tent1","type":"tent","x":-6,"z":-3,"a":0.2,"paint":12168855,"seed":171,"open":true},
  {"id":"tent2","type":"tent","x":6,"z":-3,"a":-0.25,"paint":11050893,"seed":173,"open":false},
  {"id":"leanto","type":"leanto","x":0,"z":-9,"a":0,"paint":6837312,"seed":175,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"kettle","x":0,"z":3,"a":0},
  {"type":"crates","x":-5,"z":4,"a":0.2},
  {"type":"barrels","x":5,"z":4,"a":0},
  {"id":"bench1","type":"bench","x":3,"z":5,"a":-0.3},
  {"type":"woodpile","x":-5,"z":7,"a":0.3},
  {"type":"lantern","x":2,"z":9,"a":0}
 ],
 paths:[
  [-6,3,6,3,3.4],
  [0,-8,0,17,2.8]
 ],
 beasts:[],
 finds:[
  {"id":"trowel","x":-6,"z":5,"y":0.6,"label":"Check the mason’s lime crate","text":"A clean steel pointing trowel, a wedge of dressed stone and three loose coins from a pay envelope.","give":{"stone":2,"tools":1,"gold":3}}
 ],
 people:[
  {"id":"marco","name":"Bruno Rinaldi","sex":"m","age":38,"trade":"culvert mason","looks":"stone-dust in his moustache, leather apron, heavy mason’s hammer at his belt","temper":"proud","day":[[6,"bench1","checks plumb line"],[11,[-2,2],"eats hot polenta"],[15,"tent1","dresses granite"],[21,"home"]],"home":"tent1","lines":{"hello":["Look at Culvert Nine! Cut Nipissing granite, zero slack. That arch will stand when draft team rust to dust!","Let the smith brag about his iron shoes. Without my stone under them, that wagon of his would be down to the hubs in black mud before the first bend.","Step clear of the cut stone stack, fresh granite edges slice straight through boot leather."],"again":["Mortar’s setting clean today. Good lime from Crown Shore makes all the difference.","Saw that flashy Larocque boy strut past twice carrying red-painted survey stakes. Smelled crooked from fifty paces!"],"evening":["Hammer’s down, polenta’s hot, and Giovanni’s warming up his voice. Fine evening."],"rain":["Too much rain washes wet lime straight out of the joints. Cover the arch with canvas!"],"winter":["When frost locks the mortar tub we lay iron ties or head south till April."],"known":["Ah, a friend who knows real stonework from a pile of cobbles! Sit by Carlo’s kettle."],"trouble":["Put that gun down before five Italian track-masons introduce you to dressed granite!","Out onto the road!"],"about":["Carlo cooks polenta so good even the Irish road wardens wander over with copper spoons.","Young Pietro misses Calabria every rainy night, so Giovanni sings till the boy laughs."]},"people":"human"},
  {"id":"giovanni","name":"Giovanni Russo","sex":"m","age":29,"trade":"barrowman","looks":"striped cotton shirt, rolled sleeves, bright tenor smile","temper":"musical","day":[[6,"tent2","greases barrow"],[11,[2,2],"sings by kettle"],[15,"bench1","loads cut stone"],[21,"home"]],"home":"tent2","lines":{"hello":["Two hundred barrows of crushed granite before noon and my lungs still hold a high C! Try that on salt pork!","When the evening caravan whistles past High-Anchor we sing louder than the vats!","Need a hand lifting something heavy or just stopping for Carlo’s yellow polenta?"],"again":["Wheel’s oiled and the mud planks are straight. Best morning all week.","Dante swears my singing cracks the limestone faster than his sledge."],"evening":["Fire’s bright, moon’s up over the pines! Who wants an opera chorus out here in the bush?"],"rain":["Rain on a canvas tent keeps three-four waltz time if you listen right."],"winter":["Two more paydays and I buy a warm sheepskin coat before the November wind hits Crown Shore."],"known":["Benvenuto! Sit down, Carlo saved the crisp bottom crust of the polenta!"],"trouble":["Hey! No weapons at our supper fire! Put it away!","Leave camp right now!"],"about":["Bruno’s grandfather built stone bridges in Tuscany. Man sees straight lines in rough rock nobody else sees.","Lorenzo down at Sunshade Cove came off the same road gang gang five years ago and now grows the best garlic in the realm."]},"people":"human"},
  {"id":"dante","name":"Dante Conti","sex":"m","age":33,"trade":"stone-breaker","looks":"thick leather wrist-wraps, granite chips in his hair, dry half-smile","temper":"dry","day":[[6,"tent1","checks wedges"],[11,[5,5],"drinks cold water"],[15,"tent2","splits granite"],[21,"home"]],"home":"tent1","lines":{"hello":["Nipissing granite is twice as stubborn as alpine rock and pays half a crowns more a day. Fair bargain.","Watch your shins near the splitting wedges; a sharp stone chip travels faster than a slingshot.","Giovanni sings, Bruno lectures, Carlo stirs, and I break boulders in peace."],"again":["Twelve clean capstones squared before lunch. Not a single hairline crack.","Pietro’s finally learning how to swing a hammer without stinging his own thumbs."],"evening":["Hands feel like oak planks after ten hours on iron wedges."],"rain":["Wet rock shows natural seams clear as ink lines. Easiest splitting weather there is."],"winter":["Cold steel snaps if you hit it crooked in frost."],"known":["Good quiet visitor. Have a seat on the timber bench."],"trouble":["Put that iron down before I throw a three-pound wedge at your boots.","Keep walking down the grade."],"about":["Bruno’s proud of Culvert Nine as if it were the bridge in Florence. Truth is, it’s damn fine work.","Carlo hides dried red peppers in his coat pocket like smuggled gold."]},"people":"human"},
  {"id":"pietro","name":"Pietro Gallo","sex":"m","age":21,"trade":"water boy and mason’s helper","looks":"oversized wool cap, copper water-yoke, wistful dark eyes","temper":"homesick","day":[[6,[-2,4],"hauls creek water"],[11,"bench1","mixes lime mortar"],[16,[-2,4],"helps Carlo"],[21,"home"]],"home":"tent2","lines":{"hello":["Fresh creek water out of the cedar pail! Cold enough to make your teeth ring.","First summer on the lake. Nobody home believed trees run five hundred miles without one olive grove.","Bruno’s teaching me how to dress a keystone corner once my mortar mixing stops coming out lumpy."],"again":["Hauled fourteen buckets from the spring since sunrise. My shoulders are getting wide as Dante’s!","Sent half my July pay home through the High-Anchor post office yesterday."],"evening":["Fireflies in the northern bush look just like summer lamps back in my village."],"rain":["At least when it rains nobody yells for water buckets every five minutes."],"winter":["Everyone tells me the whole lake freezes thick enough to drive horses on. I’ll believe it when I walk on it."],"known":["Hey, good to see you back! Want a clean dipper from the shaded pail?"],"trouble":["Whoa! Please don’t shoot! I’m only carrying water!","Bruno! Help!"],"about":["Giovanni sings the old hometown songs after supper whenever I get quiet. Good friend.","Lorenzo down by the beach sent us a whole crate of red tomatoes last Sunday. Made Carlo cry!"]},"people":"human"},
  {"id":"carlo","name":"Carlo Ferri","sex":"m","age":45,"craft":"gang cook","looks":"checked neckerchief, heavy wooden stirring paddle, warm jovial belly","temper":"jovial","day":[[6,"fire","stirs polenta kettle"],[11,"fire","ladles bean stew"],[16,"fire","bakes hearth bread"],[21,"home"]],"home":"leanto","trade":{"sells":{"stew":3,"bannock":2,"peasoup":2,"sprucebeer":2},"buys":{"meat":2,"berries":2,"grain":2}},"lines":{"hello":["Stir forty minutes straight with a maple paddle, no lumps, plenty of salt! That’s real polenta, not road gang gruel!","Hungry off the High-Anchor road? For three coins I’ll fill your bowl with stew that makes you forget blackflies exist.","Sit on the bench and eat slow. Men who wolf their dinner drop stones on their toes!"],"again":["Kettle’s bubbling and the garlic’s sweating in pork fat. Smell that? Pure civilisation!","Bring me grain or fresh game meat and I’ll trade hotter food than any hotel in town."],"evening":["Five full bellies and an empty iron pot. Best applause a cook ever gets."],"rain":["Built my cedar cook-roof wide so not one raindrop falls in my gravy!"],"winter":["Hot cornmeal and thick bean soup keep stonecutters swinging picks at twenty below."],"known":["Aha! My favourite customer off the grade! Come taste the fresh batch!"],"trouble":["Hey! Put that away before I ladle boiling polenta down your collar!","Out of my kitchen!"],"about":["Lorenzo Ferraro sends us fresh basil and tomatoes from Sunshade Cove. Only man in Nipissing who understands real seasoning.","Bruno talks tough, yet he always lets young Pietro take the first spoonful."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"rankin-fish-camp",
 size:"camp",
 kind:"Island fishermen’s camp",
 on:"island",
 name:"Rankin Gill-Net Camp",
 x:26280,
 z:-820,
 yaw:-2.36,
 r:24,
 text:"An overturned pointer-boat propped on timber blocks beside a cedar lean-to shelters three gill-net fishermen on Rankin Island, whitefish drying over birch smoke on slatted racks.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.2,"paint":6312514,"seed":181,"open":true}
 ],
 props:[
  {"type":"rowboat","x":5,"z":-2,"a":-0.4},
  {"id":"rack1","type":"fishrack","x":4,"z":4,"a":0.2},
  {"id":"nets1","type":"nets","x":-4,"z":4,"a":-0.3},
  {"id":"barrels1","type":"barrels","x":1,"z":-4,"a":0},
  {"type":"crates","x":-2,"z":6,"a":0.2},
  {"type":"lantern","x":2,"z":7,"a":0},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"canoe","x":0,"z":15,"a":0.1}
 ],
 paths:[
  [-5,3,5,3,3.2],
  [0,-3,0,17,2.8]
 ],
 beasts:[],
 finds:[
  {"id":"floats","x":-5,"z":5,"y":0.6,"label":"Check the cedar net-float basket","text":"A bundle of tarred linen net-twine, two smoked whitefish wrapped in birchbark and three silver coins.","give":{"whitefish":2,"gold":3}}
 ],
 people:[
  {"id":"mika","name":"Mika Virtanen","sex":"m","age":47,"craft":"gill-net fisherman","looks":"oilskin apron, salt-bleached hands, knitted wool cap, blunt gaze","temper":"blunt","day":[[5,"barrels1","checks barrels"],[9,"nets1","mends gill-nets"],[15,"barrels1","packs whitefish"],[21,"home"]],"home":"leanto","trade":{"sells":{"whitefish":3,"fish":2,"spitfish":2},"buys":{"wood":1,"oil":3,"cloth":3}},"lines":{"hello":["Best whitefish shoals on the east lake sit off Rankin reef. Just need clean salt barrels before the sun cooks them!","Overturned pointer keeps the west gale off our blankets better than half the roofs in town.","Want fresh or smoked whitefish? Paid cash, no IOUs from barge brokers."],"again":["Three hundred pounds pulled before six o’clock and the towing galley still hasn’t cleared the Manitous.","Watch the cork floats on the drying line, don’t tangle the lead weights with your boot."],"evening":["Lake drops calm right before dark. Best hour to set twenty fathoms of linen net."],"rain":["Fishermen are wet from the knees down by seven anyway. Rain just washes the scales off."],"winter":["We fish through three-foot ice right off this rock with a cedar jigger-board. Hard work, clean fish."],"known":["Good sailor to make Rankin reef without scraping paint. Come warm by the smoke-fire."],"trouble":["Put that gun down on my rock before I dump you in twenty feet of cold water!","Back into your boat!"],"about":["My nephew Ilmari pulls twice his weight on the oars and talks half as much as a rock.","Olaf smokes whitefish slow over green birch till it tastes like lake butter."]},"people":"human"},
  {"id":"ilmari","name":"Ilmari Virtanen","sex":"m","age":24,"trade":"net hauler","looks":"broad wrists, wet canvas cuffs, quiet focused stare","temper":"terse","day":[[5,"nets1","coils lead-line"],[11,"fire","roasts whitefish"],[15,"nets1","patches mesh"],[21,"home"]],"home":"leanto","lines":{"hello":["Shoal runs thirty yards west of the point. Keep clear with a deep keel.","Pulled forty big whitefish and two stubborn pike before breakfast. Hands smell like Nipissing till October.","Step over the net twine, not on it."],"again":["Three torn meshes left to tie. Then we haul again at dawn.","Sturgeon tore straight through my south panel yesterday like wet paper."],"evening":["Wind’s dropping. Good set tonight."],"rain":["Oilskin holds, oars slip. Keep rowing."],"winter":["Ice fishing hurts the fingers less than November spray."],"known":["Steady boat-handling coming in off the chop."],"trouble":["Put it away. Not on this island.","Get back to your boat."],"about":["Uncle Mika won’t sell a single soft fish to the barge. Pride keeps us poor and respected.","Olaf’s smoke-barrel never goes out from May to October."]},"people":"human"},
  {"id":"olaf","name":"Olaf Lind","sex":"m","age":53,"trade":"fish smoker","looks":"grey wool sweater smelling of birch smoke, weathered grin, knife on a lanyard","temper":"gruff","day":[[6,"rack1","feeds birch chips"],[11,"rack1","salts fillets"],[16,"rack1","tends smoke racks"],[21,"home"]],"home":"leanto","lines":{"hello":["Never use pine to smoke whitefish unless you want it tasting like turpentine! Clean white birch and alder only.","If we don’t get salt credit from Boomhead soon, Mika’s going to chew straight through an oar blade.","Taste a strip off the cooling rack if your hands are clean."],"again":["Smoke’s thin and blue today. Perfect colour on the bellies.","Barge whistle echoed off Great Manitou an hour back, then went right past us toward High-Anchor!"],"evening":["Bank the birch embers low so the fish finishes slow till midnight."],"rain":["Canvas hood over the rack keeps rain off the cured skins."],"winter":["Smoked whitefish packed in birchbark lasts all winter in a cold shed."],"known":["You’ve got an honest nose for good smoked fish."],"trouble":["Get off our camp before I swing a splitting gaff at your elbow!","Holster that gun before you punch a hole in my gill-net!"],"about":["Mika’s tough as cured sturgeon, though he’s got a fair heart when a neighbour’s in a jam.","Ilmari’s going to own his own gas-launch one day if he stops snapping oars on big pike."]},"people":"human"}
 ],
 jobs:[
  {"id":"rankin-fish-camp.western-salt","giver":"mika","title":"Across the Narrows for Salt","kind":"delivery","offer":"The towing galley bypassed Rankin Island and I’ve got three hundred pounds of whitefish that’ll spoil without salt barrels and a credit stamp from the timber depot at Boomhead. Carry this keg of smoked whitefish south, eight miles by water, to Aino Salonen at Boomhead, get Harold Vance’s supply chit, and bring back two sticks of clean birch wood for Olaf’s racks.","ask":"Carry whitefish across to Boomhead","steps":[{"do":"carry","parcel":"a keg of smoked Rankin whitefish","to":"boomhead.aino","text":"Aino Salonen wipes her hands on her apron and sniffs the keg approvingly. \"Clean birch smoke, not a hint of pine pitch! Tell Mika Virtanen my river-drivers will finish this keg before Friday. Harold’s right over in the timber office with your salt-barrel chit.\"","log":"Delivered Mika’s smoked whitefish to Boomhead."},{"do":"ask","who":"boomhead.harold","text":"Harold Vance stamps the blue depot receipt with a crisp thump. \"Salt barrels go out on tomorrow’s launch for Rankin Island, charged against Boomhead’s mess account. Give Mika my regards.\"","log":"Secured the salt-barrel shipment chit from Harold Vance at Boomhead."},{"do":"bring","good":"wood","n":2,"to":"rankin-fish-camp.mika","text":"Mika pockets the stamped Boomhead chit and hefts the clean wood onto Olaf’s pile. \"Saved our whole July catch! Take this coin and a full parcel of smoked fillets for the crossing.\"","log":"Returned to Rankin Island with Boomhead’s salt chit and clean birch wood."}],"reward":{"gold":34,"whitefish":4},"after":"Salt barrels landed right on time and the Boomhead cookhouse ordered ten more kegs. You earned every coin."}
 ],
 race:"human",
 roadside:true
},
{
 id:"moving-family-camp",
 size:"camp",
 kind:"Settlers on the move",
 on:"road",
 name:"Broken-Wheel Camp",
 x:29322.59,
 z:10635.71,
 yaw:1.43031,
 r:20,
 text:"A loaded settler’s box-wagon tilted on cedar chocks beside the Valnairia road, a patched canvas tent pitched under the birches while a milk cow grazes on a picket rope.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"paint":13090473,"seed":191,"open":true}
 ],
 props:[
  {"type":"cart","x":5,"z":2,"a":-0.3},
  {"type":"crates","x":2,"z":-4,"a":0.1},
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"type":"washing","x":-6,"z":3,"a":0.3},
  {"type":"bench","x":-2,"z":6,"a":0}
 ],
 paths:[
  [-4,-4,0,3,1.2],
  [0,3,0,16,1.5]
 ],
 beasts:[
  {"kind":"cow","x":7,"z":-5,"n":1},
  {"kind":"hen","x":-6,"z":-1,"n":4}
 ],
 finds:[
  {"id":"wheelpin","x":6,"z":3,"y":0.5,"label":"Check the wagon toolbox","text":"A spare iron linchpin, a half-copper of axle grease and two maple oatcakes wrapped in waxed paper.","give":{"peg":3,"oatcakes":2}}
 ],
 people:[
  {"id":"caleb","name":"Caleb Henderson","sex":"m","age":39,"trade":"homesteading father","looks":"greased elbows, worried brow, splintered oak spoke in his hand","temper":"worried","day":[[6,"tent","inspects wheel"],[11,"fire","eats soup"],[15,"tent","carves spoke"],[21,"home"]],"home":"tent","lines":{"hello":["Two miles south of Valnairia. Granite under the sand. Three spokes snap in the rear wheel. We stop so softly the hens keep laying.","We come forty miles from the south road. One cow. Four hens. Half a stove. Ten miles short of our land and it is the wheel that wants to rest.","Got a straight piece of seasoned oak or know a decent wheelwright up this road?"],"again":["Whittled two temporary pegs out of dry birch, just hoping they hold till Mikko Kallio’s forge up at Clover Hollow.","Claire’s keeping everyone cheerful while I swear under my breath at this northern granite."],"evening":["Wagon’s chocked tight and the cow’s milked. One more night under canvas won’t kill us."],"rain":["Canvas over the feather mattress first! Let the plow rust if it wants, nobody sleeps on wet ticking!"],"winter":["We need four log walls and a tight roof up before November snow hits or it’s going to be a very long winter."],"known":["Good to see a friendly face on a strange road. Tell us how the soil looks up by Crown Shore!"],"trouble":["Whoa! There are children in that tent! Put your gun away right now!","Leave my family alone!"],"about":["Claire hasn’t complained once since the wheel cracked. Worth ten men in a tight spot.","Young Benny already caught two garter snakes and tried to put them in the hen crate."]},"people":"vesk"},
  {"id":"claire","name":"Claire Henderson","sex":"f","age":36,"trade":"homesteading mother","looks":"pinned braid, cotton apron dusted with oat flour, steady warm eyes","temper":"resolute","day":[[6,"fire","milks cow"],[10,"tent","airs quilts"],[16,"fire","cooks bannock"],[21,"home"]],"home":"tent","lines":{"hello":["Mind the laundry rope! A snapped axle never stops children from finding every mud puddle in Nipissing.","Fresh milk straight from the pail if you’ve walked far. We’ve got more than four people can drink before sunset.","Caleb’s taking the cracked wheel hard, though a day’s rest did our poor cow wonders."],"again":["Bannock’s browning in the skillet and Maggie’s keeping Benny out of the creek. Almost feels like home already.","Is it true there’s a real one-room schoolhouse up at Clover Hollow? Maggie’s desperate to get back to her readers."],"evening":["Children washed, fire banked, crickets singing. Good country we’re moving into."],"rain":["We stretched the wagon tarp right over the cook-fire on four poles. Dry enough to boil tea!"],"winter":["We brought six jars of apple butter and a whole sack of seed potatoes wrapped in wool blankets."],"known":["Bless you for stopping by! Travellers bring the best news on a lonely stretch."],"trouble":["Step away from my children right now! I’ve got Caleb’s shotgun right inside the wagon box!","Put that weapon down right now! There are children behind this wagon!"],"about":["Maggie’s fourteen going on forty, keeping track of every hen and copper cup we own.","Benny thinks sleeping in a tent beside the road is the greatest adventure since Robinson Crusoe."]},"people":"vesk"},
  {"id":"maggie","name":"Maggie Henderson","sex":"f","age":14,"trade":"eldest daughter","looks":"pigtails tied with twine, copper pail in hand, sharp watchful eyes","temper":"sharp","day":[[7,"tent","feeds hens"],[11,"fire","reads primer"],[15,"tent","watches Benny"],[20,"home"]],"home":"tent","lines":{"hello":["Keep that speckled hen crated! She already bolted a quarter-mile down the Nipissing road at dawn!","Papa says the white pines on our land stand twice as high as the old barn. I save a string for measuring. It takes a very long string.","Are there really bears on this road or is Benny just trying to scare himself?"],"again":["Finished reading my geography book twice while waiting on the wheel. Wish we had a map of Lake Nipissing!","Tell Miss MacIntyre at Clover Hollow I’m coming to school as soon as Papa builds the roof!"],"evening":["Loons sound way louder up here than they did south of Huntsville."],"rain":["At least rain keeps the dust off the butter crock."],"winter":["Benny wants snowshoes for Christmas so he can walk over the fence tops."],"known":["Hey! Did you pass any other kids on the road north?"],"trouble":["Papa! Mama! Somebody’s got a gun!","Get away from our wagon!"],"about":["Mama can cook a full supper on three green sticks and never burn a single oatcake.","Benny named the milk cow Queen Victoria and gets mad when Papa just calls her Bossy."]},"people":"vesk"},
  {"id":"benny","name":"Benny Henderson","sex":"m","age":11,"trade":"youngest son","looks":"rolled trouser cuffs, frog jar under one arm, wide curious eyes","temper":"curious","day":[[7,"fire","hunts frogs"],[12,"tent","whittles stick"],[16,"fire","collects twigs"],[20,"home"]],"home":"tent","lines":{"hello":["Want to see the biggest green frog south of Valnairia? Here. Soft hands. Maggie says he cannot live in the flour barrel. He agrees.","Do you sail on a galley? Papa says you hear the boats five miles across the lake. I sit with my ear on the water. So far I hear my sister.","Our wheel broke right when we hit the big bump, went CRACK like a rifle shot!"],"again":["Counted fourteen chipmunks behind the tent! One stole half my biscuit right off my knee!","Bet I can skip a flat stone seven times if we camp near the bay tomorrow."],"evening":["I’m staying awake to see an owl tonight. Maggie bets I’ll snore before eight."],"rain":["Mud puddles are the best part of travelling by wagon!"],"winter":["Gonna build a snow fort right beside our new cabin with real loopholes!"],"known":["Hey, you’re back! Did you see any moose tracks up the road?"],"trouble":["Whoa! Put that away! Papa!","Don’t hurt our cow!"],"about":["Maggie acts so bossy, yet she gave me her warm wool scarf when the mist came up last night.","Papa says I’m chief firewood gatherer until the axle’s fixed."]},"people":"vesk"}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"hiding-bookkeeper",
 household:{"size":"post","why":"he is hiding and keeps nobody by him"},
 size:"camp",
 kind:"Hidden island camp",
 on:"island",
 name:"Cedar Cove Hideout",
 x:27625,
 z:12000,
 yaw:-1.05,
 r:22,
 text:"Deep in the cedars of a quiet South Bay island, a nervous stranger in a dusty wool waistcoat shelters beneath an overturned canoe and a hasty bough lean-to, clutching a locked leather satchel.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.25,"paint":5785915,"seed":201,"open":true}
 ],
 props:[
  {"type":"canoe","x":4,"z":-1,"a":-0.4},
  {"type":"crates","x":-3,"z":3,"a":0.1},
  {"id":"fire","type":"fire","x":1,"z":2,"a":0},
  {"type":"lantern","x":-2,"z":-1,"a":0}
 ],
 paths:[
  [-4,-3,1,2,1.1],
  [1,2,1,18,1.2]
 ],
 beasts:[],
 finds:[
  {"id":"ledgerpage","x":-3,"z":4,"y":0.5,"label":"Inspect the charred ledger corner beside the fire","text":"Half-burned Crown Shore debt parchment bearing an altered signature and a High-Anchor wagon road timetable circled at 1:30 a.m.","give":{"ink":1,"gold":2}}
 ],
 people:[
  {"id":"edwin","name":"Edwin Pym","sex":"m","age":34,"trade":"hiding bank clerk","looks":"dusty city wool waistcoat, broken collar-stud, ink-stained trembling fingers","temper":"jittery","day":[[6,"leanto","scans the water"],[11,"fire","eats cold biscuit"],[16,"leanto","guards satchel"],[21,"home"]],"home":"leanto","lines":{"hello":["Good heavens, don’t creep through cedar brush like that! Nearly stopped my heart! You aren’t a Pinkerton, are you?","I am merely... taking an extended botanical holiday on South Bay. Completely normal to camp in a waistcoat!","Keep your voice down! Sound carries across this bay like a megaphone."],"again":["Did the ferryman ask questions about me? Tell me he didn’t mention my satchel!","Three days on dry biscuit fighting sparrow-sized mosquitoes. I must reach The north gate Posting yard before Friday!"],"evening":["Every owl in these cedars sounds like a constable clearing his throat."],"rain":["My ledger paper is wrapped in three oilskins while my own boots fill with cold rain."],"winter":["If I am still on this island when ice forms I shall simply perish on the spot."],"known":["You keep a quiet tongue. That is worth real gold to a man in a delicate position."],"trouble":["Wait! Don’t shoot! Take my pocket watch, just don’t shoot a clerk!","Please! I’m not armed!"],"about":["The ferryman Marcel looks straight through me every time I buy a copper of biscuit.","That signal bell agent Arthur at The north gate handles the night express. If I can reach the post yard quietly, I can vanish onto the capital cart."]},"people":"orc"}
 ],
 jobs:[
  {"id":"hiding-bookkeeper.quiet-passage","giver":"edwin","title":"A Gentleman in a Hurry","kind":"escort","offer":"Listen closely. I need safe escort off this wretched island and northeast along the Crown Shore road to Concession Six Camp before the midnight freight passes. I cannot handle wolves or curious constables in city shoes. Name your price, just get me there in one piece.","ask":"Escort Edwin Pym to The north gate Posting yard","steps":[{"do":"choose","text":"Edwin grips a locked leather satchel stuffed with altered Crown Shore letters of credit. You can smuggle him straight onto the night freight for his gold, or march him right into Arthur Pendergast’s signal bell office at The north gate.","options":[{"say":"Keep quiet, take Edwin’s coin, and escort him safely to the north gate freight posting yard.","then":[{"do":"escort","who":"hiding-bookkeeper.edwin","to":"concession-six-camp","log":"Escort Edwin Pym safely to Concession Six Camp."}],"end":"escaped"},{"say":"Escort Edwin to The north gate Posting yard and hand him straight over to signal bell agent Arthur Pendergast.","then":[{"do":"escort","who":"hiding-bookkeeper.edwin","to":"concession-six-camp","log":"Bring Edwin Pym to Concession Six Camp."},{"do":"ask","who":"concession-six-camp.arthur","text":"Arthur drops his signal bell key and stares at the leather satchel. \"Edwin Pym! Crown Shore bank offered thirty gold reward for those forged bonds! Ned, lock the toolhouse door till the morning caravan comes through!\"","log":"Turned Edwin Pym and the forged bonds over to Arthur Pendergast."}],"end":"turned-in"}]}],"reward":{"gold":35,"cordial":1},"after":"Whatever happens next, at least I am off that mosquito-ridden cedar rock."}
 ],
 race:"orc",
 roadside:true
},
{
 id:"lavase-portage-camp",
 size:"camp",
 kind:"Portage guides’ camp",
 on:"bush",
 name:"Halfway Carry Camp",
 x:37030.19,
 z:-4854.96,
 yaw:0.39806,
 r:18,
 text:"Two neat voyageur-style canvas tents and a birchbark canoe inverted on notched cedar rests mark the dry halfway clearing along the old trail over the Carrying Place.",
 buildings:[
  {"id":"tent1","type":"tent","x":-4,"z":-3,"a":0.2,"paint":13024679,"seed":211,"open":true},
  {"id":"tent2","type":"tent","x":5,"z":-3,"a":-0.25,"paint":11840406,"seed":213,"open":false}
 ],
 props:[
  {"type":"canoe","x":-5,"z":4,"a":0.5},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"table","type":"table","x":4,"z":3,"a":-0.2},
  {"type":"woodpile","x":6,"z":-7,"a":0}
 ],
 paths:[
  [-4,-3,0,2,1.2],
  [5,-3,0,2,1.2],
  [0,2,0,16,1.3]
 ],
 beasts:[],
 finds:[
  {"id":"fieldnote","x":4,"z":4,"y":0.7,"label":"Check the bird-watcher’s notebook box","text":"Pressed spruce tips, two brass compass tacks and a note sketching warblers along the carry bog.","give":{"yarrow":2,"gold":2}}
 ],
 people:[
  {"id":"abel","name":"Abel Courtois","sex":"m","age":43,"trade":"portage guide","looks":"leather tumpline coiled at his waist, weather-tanned grin, faded blue shirt","temper":"calm","day":[[6,"fire","boils tea"],[10,"tent1","patches bark"],[16,"fire","plans route"],[21,"home"]],"home":"tent1","lines":{"hello":["Three centuries of moccasins wore this carry flat from Nipissing to Trout Lake. We just keep the brush back.","Miss Hargreaves stopped us seven times in one mile today to sketch a sparrow. Easiest guiding wages I ever earned!","Mind the hot spruce pitch by the fire, we’re sealing a scrape on the canoe bow."],"again":["Good dry clearing here. Half a mile south the alder mud eats boots whole.","Seen any stamped brass tags nailed to the old portage pines? Surveyors left four of them back in eighty-four."],"evening":["Quiet dusk on the height of land. Water north of here runs to the capital; south runs to Huron."],"rain":["Birchbark sheds rain if you flip it high on cedar crotches and keep the seam waxed."],"winter":["Old voyageurs ran this carry with dog-sleds once the beaver ponds froze solid."],"known":["Good stride on you. You’d make the Trout Lake height of land before noon."],"trouble":["Easy there! No firearms pointed at my client or my canoe!","Step back down the carry trail!"],"about":["Jérôme carries ninety pounds on a tumpline and still whistles like a robin.","Miss Hargreaves knows forty Latin bird names and actually carries her own pack without whining."]},"people":"human"},
  {"id":"jerome","name":"Jérôme St-Pierre","sex":"m","age":31,"trade":"bowman","looks":"red knitted sash, cedar paddle leaning by his knee, bright smile","temper":"cheerful","day":[[6,"tent1","checks paddles"],[11,"fire","fries pork"],[15,"tent1","coils ropes"],[21,"home"]],"home":"tent1","lines":{"hello":["Every carry feels half as long once the tea kettle whistles!","Miss Hargreaves lent me her field glasses and I watched a bald eagle pluck a pike off the bay at the Carrying Place!","Pass through quiet or stay for bannock, we’ve got plenty of flour left."],"again":["Pitch is cool and tight on the bow seam. Ready for Trout Lake tomorrow.","Abel bets I can’t make the next carry without stopping for water. Watch me!"],"evening":["Best bed in the realm is fresh balsam boughs laid shingle-style under a dry wool blanket."],"rain":["Rain just washes the blackflies down into the moss for half an hour."],"winter":["Winter I haul ice for Baptiste Hamelin up at Portage Landing. Good pay, cold toes."],"known":["Hey, good to see you on the portage! Tea’s still warm!"],"trouble":["Whoa, easy friend! Put that down!","No fighting on the carry trail!"],"about":["Abel knows every blind beaver dam between here and the eastern pass. Never got a client wet yet.","Henri Deschamps up at Portage Landing taught us both how to knot a proper tumpline."]},"people":"human"},
  {"id":"beatrix","name":"Beatrix Hargreaves","sex":"f","age":41,"trade":"Crown Shore ornithologist","looks":"brass binoculars round her neck, tweed walking skirt mud-hemmed, crisp notebook","temper":"crisp","day":[[5,"tent2","notes dawn chorus"],[10,"table","sketches warblers"],[16,"fire","presses notes"],[21,"home"]],"home":"tent2","lines":{"hello":["Shh! Listen! White-throated sparrow right above that cedar, clear as a piccolo!","The College of Scribes said a woman had no business on the carry portage. I’m bringing back forty-two bird records anyway.","Do kindly keep your boots off my specimen notebook on the folding table."],"again":["Twelve warbler species before breakfast, plus a great blue heron that let me sketch it for twenty full minutes!","If you pass the old birch grove near Trout Lake, tell me whether the osprey nest on the dead pine is occupied."],"evening":["Hermit thrush at twilight is worth ten thousand mosquitoes. Almost."],"rain":["Birds shelter in the thick spruce and give an observer a wonderfully close look if one stays patient."],"winter":["I shall spend January lecturing in Crown Shore with ink drawings of this exact portage."],"known":["Ah, a quiet walker! You didn’t flush a single thrush coming into the clearing."],"trouble":["Put down that firearm at once! You’ll scatter every nesting bird in the township!","How dare you disturb a scientific expedition!"],"about":["Abel and Jérôme are the finest guides I have ever hired, though Jérôme keeps naming every brown bird a \"swamp chicken.\"","Those resort folk at Sunshade Cove think I’m completely mad for preferring alder bogs to afternoon whist."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"trout-lake-netters",
 size:"camp",
 kind:"Trout fishermen’s camp",
 on:"shore",
 name:"Deep Copper Camp",
 x:41690,
 z:-8295,
 yaw:0.26,
 r:22,
 text:"A tidy cedar lean-to sits on the south shore of Trout Lake beside a heavy planked skiff rigged with deep-water copper trolling spools and birch-smoke fish racks.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.2,"paint":6508605,"seed":221,"open":true}
 ],
 props:[
  {"type":"rowboat","x":4,"z":16,"a":-0.2},
  {"type":"fishrack","x":5,"z":-1,"a":-0.3},
  {"type":"barrels","x":-5,"z":3,"a":0},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0}
 ],
 paths:[
  [-4,-3,0,2,1.2],
  [0,2,0,20,1.4]
 ],
 beasts:[],
 finds:[
  {"id":"copperreel","x":5,"z":1,"y":0.6,"label":"Check the cedar tackle box","text":"A hand-hammered brass trolling spoon and two roasted trout wrapped in dry waxed cloth.","give":{"spitfish":2,"gold":2}}
 ],
 people:[
  {"id":"oskar","name":"Oskar Salo","sex":"m","age":51,"craft":"copper-line angler","days":[20,9],"looks":"copper-wire spool at his belt, calm grey eyes, battered wool hat","temper":"patient","day":[[5,"leanto","checks copper line"],[10,"fire","glazes trout"],[16,"leanto","rows deep channel"],[21,"home"]],"home":"leanto","trade":{"sells":{"mapletrout":4,"spitfish":2,"fish":2},"buys":{"sugar":3,"berries":2,"oil":3}},"lines":{"hello":["Nipissing’s warm; Trout Lake drops cold as a cellar. Takes eighty feet of copper wire to reach big grey trout.","Bring maple sugar and I’ll glaze you a trout that beats any supper in High-Anchor.","Keep clear of the copper spool on the thwart, kinks ruin forty feet of wire."],"again":["Pulled a fourteen-pound lake trout off the north drop-off before the mist lifted.","Saw Rémi’s ice wagon rolling south instead of north twice last week. Funny road to High-Anchor."],"evening":["Water goes mirror-still on Trout Lake at dusk. Best hour to hear an oar three miles off."],"rain":["Trout bite hungry right before a summer squall hits the deep ledge."],"winter":["We jig through two feet of blue ice with a carved wooden minnow and a brass hook."],"known":["Good company by the smoke-fire. Sit and take a piece of warm trout."],"trouble":["Put that gun down! We’re fishermen, not bandits!","Step back off our shore!"],"about":["Niilo rows six hours straight without splashing an oar or complaining once.","Baptiste over at Portage Landing buys half our catch for his ice-cutters’ Friday supper."]},"people":"dwarf"},
  {"id":"niilo","name":"Niilo Koski","sex":"m","age":33,"trade":"skiff mate","days":[20,9],"looks":"broad oarsman’s hands, faded plaid shirt, quiet half-smile","temper":"quiet","day":[[5,"leanto","bails skiff"],[11,"fire","tends smoke"],[15,"leanto","polishes spoons"],[21,"home"]],"home":"leanto","lines":{"hello":["Trout stay cold down on the granite ledges when the surface warms up. Gotta troll slow, barely moving the oars.","Clean birch embers, fresh salt, cold water. Simple trade.","Watch the hot rocks round the fire ring."],"again":["Polished two brass spoons bright as silver dimes. Big fish strike flash in deep water.","Loons nested in the little cove east of us again this June."],"evening":["Oars racked dry, skiff pulled clear of waves. Good day."],"rain":["Rain keeps the sun glare off the water so the trout rise higher."],"winter":["Cold wind off Trout Lake cuts straight through thin wool."],"known":["Welcome back to the shore."],"trouble":["Lower your gun. Leave us in peace.","Go back up the bank."],"about":["Oskar knows every sunken rock ledge in Trout Lake by counting oar strokes off the pines.","Norman MacLeod built this cedar skiff seven years ago and it hasn’t leaked a teacup since."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"south-shore-berry-pickers",
 size:"camp",
 kind:"Berry pickers’ camp",
 on:"bush",
 name:"Blue Pail Clearing",
 x:37462.18,
 z:5095.07,
 yaw:3.11986,
 r:18,
 text:"Purple-stained wooden berry crates and stacked copper pails surround a patched tarp lean-to and small canvas tent in the sunny South Shore blueberry barrens.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.2,"paint":6968898,"seed":231,"open":true},
  {"id":"tent","type":"tent","x":5,"z":-2,"a":-0.3,"paint":12629406,"seed":233,"open":false}
 ],
 props:[
  {"type":"crates","x":-5,"z":4,"a":0.2},
  {"type":"barrels","x":5,"z":4,"a":0},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0}
 ],
 paths:[
  [-4,-3,0,2,1.2],
  [5,-2,0,2,1.2],
  [0,2,0,16,1.2]
 ],
 beasts:[],
 finds:[
  {"id":"berrypail","x":-5,"z":5,"y":0.5,"label":"Peek inside the shaded berry crate","text":"Two brimming quarts of sweet wild blueberries kept cool under damp fern fronds.","give":{"berries":4}}
 ],
 people:[
  {"id":"yvonne","name":"Yvonne Charette","sex":"f","age":46,"craft":"head berry picker","looks":"blue-stained fingers, wide sunbonnet, quick brisk smile","temper":"brisk","day":[[5,"fire","sorts pails"],[10,"leanto","packs crates"],[16,"fire","bakes grunt"],[21,"home"]],"home":"tent","trade":{"sells":{"berries":2,"grunt":3,"oatcakes":2},"buys":{"sugar":3,"food":2,"cloth":3}},"lines":{"hello":["Sixteen full crates since Monday and my thumbs will stay purple till Thanksgiving!","Old burn-ground behind the South Shore grows the sweetest low-bush blueberries in the realm.","Buying berries or warm grunt? Pay fair and don’t bruise the top layer!"],"again":["Watch for black bears in the low bushes at dawn. Clap your copper pail loud and they usually wander off grumbling.","Céleste over at Sunshade Cove buys six crates a week for her Crown Shore boarders!"],"evening":["Backs ache, pails are full, and the whole clearing smells like warm stewed berries."],"rain":["Wet berries mould in the crate if you pack them damp. We wait for a breeze to dry the leaves."],"winter":["Come August we pack up the tent, bank the berry silver and head home to Lothalen."],"known":["Always glad to see a buyer who knows wild Nipissing berries beat garden fruit ten to one!"],"trouble":["Put that away before Théo drops a full berry crate on your boots!","Out of our clearing!"],"about":["Denise picks twice as fast as any boy in the township and never leaves a single green berry in the copper.","Théo acts lazy until it’s time to haul eighty pounds of crates out to the high road."]},"people":"elf"},
  {"id":"denise","name":"Denise Charette","sex":"f","age":20,"trade":"berry picker","looks":"purple smudge on her nose, straw hat on a ribbon, lively laugh","temper":"cheerful","day":[[6,"leanto","lines crates"],[11,"fire","eats lunch"],[15,"leanto","sorts berries"],[21,"home"]],"home":"tent","lines":{"hello":["Bet you can’t fill a four-quart pail faster than me without getting half a pine needle in it!","We’re saving our berry money to buy a real sewing machine in High-Anchor this autumn.","Taste one off the shaded crate! Sweeter than maple sugar this week!"],"again":["Eight quarts before ten o’clock and only one startled grouse! Good morning!","Did you see the dairy cows down at Clover Hollow? Callie waved to us from the pasture rail yesterday."],"evening":["Sunset turns the blueberry leaves bright copper. Pretty enough to paint!"],"rain":["We sit under the lean-to telling ghost stories until the clouds blow east."],"winter":["Every January pie tastes like July sunshine in these barrens."],"known":["Hey, you’re back! Want a fresh scoop before Théo packs the lids down?"],"trouble":["Whoa! Put that gun away! We’re only picking berries!","Mama!"],"about":["Mama can spot a ripe patch through a hundred yards of jack pine.","Théo swears he saw a milk can sitting all by itself in the bushes west of here and thought he’d gone sun-struck!"]},"people":"elf"},
  {"id":"theo","name":"Théo Marchand","sex":"m","age":26,"trade":"crate hauler","looks":"broad pack-straps over flannel shirt, berry juice on his cuffs, dry grin","temper":"dry","day":[[6,"leanto","nails lids"],[11,"fire","boils tea"],[16,"leanto","stacks crates"],[21,"home"]],"home":"leanto","lines":{"hello":["Haul sixty pounds of ripe berries through half a mile of alder roots without making jam, tabarnouche. Try it sometime.","Found a shiny milk can wedged in a bush north-west of here Tuesday. Figured a cow had learned to camp.","Need directions back to the Lothalen road? Follow the bent ferns south-east."],"again":["Ten crates nailed shut and stencilled for the High-Anchor caravan.","Yvonne checks every crate lid like a customs inspector."],"evening":["My calves feel like fence posts after three trips out to the road."],"rain":["Slippery pine needles plus a heavy crate equals instant blueberry pudding."],"winter":["In winter I drive a log sleigh. Logs don’t bruise when you drop them."],"known":["Steady walker! Good to see you back in the barrens."],"trouble":["Put that iron away before I swing a crate hammer!","Keep moving!"],"about":["Yvonne pays fair and feeds us blueberry grunt every night till we can’t move.","Denise sings so loud in the berry patch even the crows give her room."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"nipissing-photographers",
 size:"camp",
 kind:"Illuminator’s tent",
 on:"shore",
 name:"The Portrait Tent",
 x:37350,
 z:-1400,
 yaw:-1.57,
 r:24,
 text:"An indigo shelter for grinding pigments stands on the dry East Shore beside a mahogany tripod easel pointed across the Three Sisters toward the open lake.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-3,"a":0.15,"paint":2828583,"seed":241,"open":true}
 ],
 props:[
  {"id":"camera","type":"telescope","x":4,"z":4,"a":0},
  {"type":"crates","x":-5,"z":4,"a":0.2},
  {"id":"bench","type":"bench","x":5,"z":-2,"a":-0.3},
  {"type":"rowboat","x":0,"z":18,"a":0.3},
  {"id":"fire","type":"fire","x":0,"z":1,"a":0}
 ],
 paths:[
  [-4,-3,0,1,1.2],
  [0,1,0,20,1.4]
 ],
 beasts:[],
 finds:[
  {"id":"platecase","x":-5,"z":5,"y":0.6,"label":"Check the varnished paint chest","text":"A clean chamois polishing cloth, a tiny vial of spirit for cleaning brushes and three silver coins.","give":{"spirit":1,"cloth":1,"gold":3}}
 ],
 people:[
  {"id":"willem","name":"Willem Vandermeer","sex":"m","age":44,"trade":"itinerant portrait painter","looks":"vermilion under his nails, a black cap and a stare that measures","temper":"exacting","day":[[6,"camera","checks morning glare"],[11,"tent","sizes linen with glue"],[15,"camera","sketches the Three Sisters"],[21,"home"]],"home":"tent","lines":{"hello":["Hold still. I have painted that ear three times.","The court wants twelve lake views. They’ve asked me to leave out the mosquitoes.","Mind the tent flap. There’s a small fortune in blue drying on the floor."],"again":["Waiting for the wind to drop off the Three Sisters so the pines reflect clean.","A lady at Sunshade Cove paid me to take ten years off her face. I gave her back the freckles."],"evening":["Everything looks like honey at this hour. Good time to put the brushes away."],"rain":["One drop on a wet cheek and I’ve painted a widow."],"winter":["The glue sets before I can get it on the linen."],"known":["Ah, someone who understands the virtue of standing outside the tripod shadow!"],"trouble":["That blue came over three mountain passes. Put the blade away.","Back away from my easel!"],"about":["Alfie carried eighty pounds of grinding stones here. He’s worth his weight in lapis.","See that blue parasol by the reed blind? She walked into the picture on Tuesday. I let her stay."]},"people":"human"},
  {"id":"alfie","name":"Alfie Briggs","sex":"m","age":19,"trade":"colour grinder","looks":"indigo on his cuffs, mahogany chest on his back","temper":"long-suffering","day":[[6,"tent","grinds ochre"],[11,"bench","rubs sore shoulders"],[15,[6,4],"holds a square of linen"],[21,"home"]],"home":"tent","lines":{"hello":["Eighty pounds of stone and a mile of sand. Whose name do you think goes on the painting?","The vinegar keeps the flies off. Keeps everybody else off too.","Watch the guy-ropes on the black tent, knock it over and Mr. Vandermeer speaks Dutch for twenty minutes straight."],"again":["I’d sooner carry this chest over sand than up those granite cliffs again.","Look at my fingers. I ground the blue last week."],"evening":["Lids on, brushes washed. A bench at last."],"rain":["I spend whole storms hugging the paints under my oilskin like a newborn baby."],"winter":["Back to the capital in November, he promised. I count every day."],"known":["Back again? He’s got your good side this time."],"trouble":["Spare the colours! Take my lunch instead!","Easy there! Bump this tripod and Willem will skin us both!"],"about":["Mr. Vandermeer acts fierce over every speck of dust, yet he bought me new leather boots in High-Anchor when mine split.","I swear that painter on Darling Island waved at us through field glasses yesterday just to annoy Mr. Vandermeer."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"escaped-drummer-camp",
 jobs:[vane,wages],
 household:{"size":"post","why":"he is stranded by himself"},
 size:"camp",
 kind:"Stranded drummer’s island",
 on:"island",
 name:"Dr. Vane’s Island",
 x:28820,
 z:6320,
 yaw:1.05,
 r:22,
 text:"Two stencilled crates of Dr. Vane’s Famous Lung Balsam serve as windbreak and table beside a crooked cedar lean-to on a tiny South Shore island. No boat sits on the shingle.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-3,"a":0.2,"paint":7232327,"seed":251,"open":true}
 ],
 props:[
  {"type":"crates","x":4,"z":-1,"a":-0.2},
  {"type":"crates","x":5,"z":2,"a":0.3},
  {"type":"sign","x":0,"z":6,"a":0},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"bench","x":-4,"z":3,"a":0.3}
 ],
 paths:[
  [-4,-3,0,2,1.2],
  [0,2,0,18,1.3]
 ],
 beasts:[],
 finds:[
  {"id":"samplecase","x":5,"z":3,"y":0.6,"label":"Open the velvet-lined salesman’s tray","text":"Two amber bottles of surprisingly warming juniper cordial and a stack of handbills reading: CURES COUGH, AGUE AND BAD WEATHER.","give":{"cordial":1,"tonic":1}}
 ],
 people:[
  {"id":"phineas","name":"Phineas Vane","sex":"m","age":48,"craft":"patent-medicine drummer","looks":"faded checked coat, dented hood hat, silver-topped cane, unquenchable sales smile","temper":"theatrical","day":[[7,"fire","polishes bottles"],[11,"leanto","scans horizon for boats"],[16,"fire","rehearses pitch"],[21,"home"]],"home":"leanto","trade":{"sells":{"tonic":4,"cordial":5,"charcoal":3,"nightdrops":4},"buys":{"berries":2,"juniper":3,"sugar":3}},"lines":{"hello":["A vessel at last! Step ashore and behold Dr. Vane’s Nipissing Lung Balsam, offered at island-clearance rates!","I tied my rented skiff with what I believed was a nautical knot. Lake Nipissing disagreed by half a mile!","Step up! Restorative tonic, juniper cordial and charcoal draught, northern botanicals and zero awkward questions!"],"again":["Still marooned, still solvent! A true drummer sells wherever Providence strands him!","If you spot a green leaky punt drifting anywhere toward Valnairia, tell it Phineas Vane expects a formal apology."],"evening":["Built my signal fire three feet high last night and the barge captain just waved his cap and kept going!"],"rain":["Even a summer downpour cannot dampen the efficacy of Vane’s Celebrated Cordial! Though it does ruin my hood hat."],"winter":["Heaven forbid I am still conducting retail trade on this boulder come freeze-up!"],"known":["My favourite returning patron! Care for another bottle of tonic before you brave the open water?"],"trouble":["Don’t fire guns near forty bottles of high-proof cordial! We’ll both land in Lake Nipissing!","Lower that barrel at once!"],"about":["That herbalist woman Aino up at Clover Hollow sniffed my tonic, laughed out loud, and told me it was juniper gin with maple syrup. Libellous accuracy!","At least the gulls here listen to my entire sales speech without interrupting."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"listening-poles",
 size:"camp",
 kind:"Wire ridge",
 on:"bush",
 wild:true,
 name:"The Listening Poles",
 x:22640,
 z:-12080,
 yaw:0,
 r:34,
 text:"Across a narrow plank over the rocks, five tall cedar poles stand along the wild ridge strung with taut copper wire that hums in a west wind like a distant cello.",
 sight:[
  [-42,42,18],
  [0,48,16],
  [-14,18,14]
 ],
 buildings:[],
 props:[
  {"id":"plank","type":"footbridge","x":-11,"z":12,"to":[-5,8]},
  {"id":"rocks-n","type":"stones","x":-9.2,"z":8.2,"a":0.3},
  {"id":"rocks-s","type":"stones","x":-6.8,"z":12.4,"a":-0.4},
  {"id":"flag-w","type":"flag","x":-7.5,"z":2.5,"a":0,"colour":3564666},
  {"id":"line-w","type":"lantern","x":-3.75,"z":2.5,"a":1.57},
  {"id":"flag-c","type":"flag","x":0,"z":2.5,"a":0,"colour":8022606},
  {"id":"line-e","type":"lantern","x":3.75,"z":2.5,"a":-1.57},
  {"id":"flag-e","type":"flag","x":7.5,"z":2.5,"a":0,"colour":11889202},
  {"id":"fire","type":"fire","x":6.8,"z":-3.8,"a":0},
  {"id":"bench","type":"bench","x":2.2,"z":-3.5,"a":0},
  {"id":"crates","type":"crates","x":8.8,"z":-5.2,"a":0.1}
 ],
 paths:[
  [-17,16,-11,12,1.2],
  [-5,8,0,4.2,1.3],
  [0,4.2,-7.5,2.8,1.2],
  [0,4.2,7.5,2.8,1.2],
  [0,4.2,2.2,-3.5,1.2]
 ],
 doings:[
  {"id":"pole-west","do":"listen","x":-7.5,"z":2.5,"y":1.2,"label":"Press your ear to the west pole","shared":true,"flag":"heard-wire","lines":["The cedar vibrates warm against your cheekbone. Far down the wire comes the clink of oarlocks and somebody arguing about pickerel.","A low steady fifth hums right through the wood. You hear a church bell ten miles west, three seconds late.","Listener number {all} on this wire. Today it carries timber wagons creaking over the Sturgeon bridge."],"rain":"Raindrops tick along the copper like tiny signal bell keys.","winter":"Frost pulls the wire tight and raises the whole ridge by a full musical tone."},
  {"id":"pole-east","do":"listen","x":7.5,"z":2.5,"y":1.2,"label":"Press your ear to the east pole","lines":["Down the east span comes a clear brass hotel bell and the rattle of a tea kettle.","The wire hums softly with a brisk north breeze and a distant goose honking on the high road."],"night":"After dark the copper picks up every lantern post and tug whistle on the lake."},
  {"id":"tune-wire","do":"turn","x":0,"z":2.5,"y":1.1,"label":"Tighten the brass wire strainer","needs":"heard-wire","shut":"Put your ear to the west pole first so you can tell which way the pitch leans.","lines":["Two clicks on the brass ratchet. The humming climbs cleanly into a warm open chord across the ridge.","The copper rings clear for ten full seconds and settles into a steady hum."],"flag":"tuned-line"}
 ],
 finds:[
  {"id":"spool","x":8.8,"z":-5.2,"y":0.75,"label":"Inspect the lineman’s copper spool","text":"A wooden drum of bright gauge-twelve wire and a pencil diagram of six spans that go nowhere near any signal bell office. Note on the flange: \"Best resonance at thirty-two paces, green glass insulators, cedar cut in January.\" A coil of heavy grease-twine sits beside the pliers.","give":{"grease":1}}
 ],
 people:[
  {"id":"gowdy","name":"Sylvester Gowdy","sex":"m","age":59,"craft":"retired lineman","looks":"climbing spurs hung by his belt, bright eyes, cedar shavings in his shirt pocket","temper":"cheerful","day":[[6,"line-w","tests tension"],[11,"line-e","listens to wind"],[16,"bench","whittles pins"],[19,"fire","heats soup"]],"lines":{"hello":["Come try the west pole! The wind came round past noon and she is singing in D today, clear as a chapel pipe.","I put these five spans up with leftover copper wire just to hear the weather come across the basin, and I have never had a dull afternoon since."],"again":["Good to see you back up on the ridge! Put your ear right above the knot on the west post where the grain runs straight.","The east wire picked up a barge whistle clear from Callander Bay an hour ago."],"evening":["Dusk is the sweetest hour for it. When the trees quiet down you can hear the wire hum from ten paces off."],"rain":["Wet copper drops half a note and sounds like a warm cello. Pull your collar up and listen by the fire."],"winter":["Wait till January frost tightens the spans! You barely have to touch the cedar to feel it ring in your collarbones."],"known":["You have a good ear for the strainer. Give it a half-turn whenever the breeze shifts south."],"trouble":["Whoa there, mind the glass insulators! Took me two weeks to haul those up the hill."],"about":["People think signal cords is only for dispatches, which is a terrible waste of good copper when the wind plays it for free.","My brother works the main line near the northern mines and comes up every autumn just to sit on the bench and listen."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"quitting-time-rock",
 size:"stop",
 kind:"Painted boulder",
 on:"road",
 name:"Quitting-Time Rock",
 x:-24229.51,
 z:-1482.46,
 yaw:-3.09685,
 r:18,
 text:"A shoulder-high granite boulder right beside the road wears a lime-painted pocket watch stuck at 4:15. A retired road foreman guards the whitewash from his bench.",
 sight:[
  [0,22,18]
 ],
 props:[
  {"id":"watch-rock","type":"stones","custom":"quitting-watch-rock","x":0,"z":8.2,"a":0.2},
  {"type":"stones","x":-1.1,"z":7.7,"a":1.4},
  {"id":"watch-sign","type":"sign","x":2.3,"z":9,"a":-0.15,"text":"4:15 · TOOLS DOWN"},
  {"id":"gilles-bench","type":"bench","x":-2.8,"z":9.6,"a":0.25}
 ],
 paths:[
  [0,9.6,0.8,16,0.75]
 ],
 doings:[
  {"id":"nudge-hand","do":"turn","x":0,"z":9.6,"shared":true,"flag":"watch-nudged","label":"Chalk the minute hand past 4:15","lines":["You smudge the lime minute hand up to 4:16. Gilles clicks his tongue and reaches for his whitewash rag before the chalk dries.","Back to 4:15 already. You scratch 4:17 beside it; {all} passers-by have tried to stretch the shift and lost.","At 4:18 Gilles sets his copper lunchbox across the lower rim so nobody can reach the four."],"rain":"Rain washes your chalk straight down the granite before it hits 4:16.","winter":"Frozen lime will not budge; 4:15 holds firm through January."}
 ],
 finds:[
  {"id":"quitting-chalk","x":-1.8,"z":8.6,"y":0.4,"label":"Check the crevice below the painted dial","text":"Tucked behind a loose flake of granite sit a dry oatcake wrapped in waxed paper and four copper coins left for the watch-painter.","give":{"oatcakes":1,"gold":4}}
 ],
 people:[
  {"id":"gilles","name":"Gilles Boudreau","sex":"m","age":67,"craft":"retired foreman","days":[70,61],"looks":"lime-spotted flannel cuffs, dented copper lunchbox, brass pocket watch kept shut","temper":"stubborn","day":[[6,[1.4,9.8],"touches up dial"],[12,"gilles-bench","eats oatcake"],[15,[1.4,9.8],"guards 4:15"],[20,"gilles-bench","rests by dial"]],"lines":{"hello":["Quarter past four. Do not bother pulling out your own timepiece, the granite has had it right since old.","Three crews tried to paint it to five o’clock, les niaiseux, and every one of them broke an axle before the creek.","Sit down if your boots are hot. Nobody works past the lime mark on my stretch."],"again":["Still 4:15. I wiped that smudge you left last time with spit and a burlap sack.","You walk a long road for somebody who keeps trying to add minutes to it."],"evening":["Best hour of the day is the one after the pickaxes hit the ditch."],"rain":["Wet lime runs if you let it. I keep a dry bucket under the spruce just for fresh fours."],"winter":["Frost sets the whitewash hard as enamel. Not a foreman in Nipissing can move it till April."],"known":["You are the fellow who tried to push the minute hand. Sit down, the granite is still warm."],"trouble":["Put that iron down before you chip my Roman numerals!"],"about":["Up west along this road some farmer hung an ox-yoke on a post with an apology nailed under it. That ox had the right idea.","Out on a West Arm reef there is a whole parlour harp sitting by the water where nobody can ask it for overtime."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"liars-stump",
 size:"stop",
 kind:"Tall-tale stump",
 on:"bush",
 name:"Liar’s Stump",
 x:-38063.77,
 z:11330.55,
 yaw:-3.12644,
 r:22,
 text:"A bleached white-pine snag stands in an upland clearing with axe notches cut all the way up its flank for West Arm pike. A lantern hangs on a nail beside the bench.",
 sight:[
  [0,22,12]
 ],
 props:[
  {"type":"stump","custom":"pike-notch-post","x":0,"z":0,"a":0},
  {"type":"bench","x":-2.6,"z":1.2,"a":0.25},
  {"type":"lantern","x":2.2,"z":-1.4,"a":0}
 ],
 paths:[
  [0,-2,0,12,1.2]
 ],
 doings:[
  {"id":"check-notch","do":"measure","x":0,"z":1.6,"sound":"split","feet":9,"label":"Measure the highest pike notch","lines":["The top axe-cut sits at {feet} feet. Fresh wood shavings lie in the moss below it.","Nine feet was last summer. Somebody brought a ladder and carried it to {feet} feet."],"winter":"Snow fills the lower notches; only the {feet}-foot mark stands clear."}
 ],
 finds:[
  {"id":"liars-lure","x":1,"z":-1,"y":0.5,"label":"Lift the carved cedar lure hung on the top nail","text":"Dangling from a bent shingle nail is a hand-carved wooden pike plug beside a stout peg and a packet of salted fish.","give":{"fish":1,"peg":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"runaway-ox-collar",
 size:"stop",
 kind:"Trail clue",
 on:"road",
 name:"Runaway Ox Collar",
 x:-30007.74,
 z:1208.11,
 yaw:-1.77948,
 r:18,
 text:"A chewed birch ox-yoke hangs from a snapped fence rail right off the road beside an apology nailed in pencil. A lean red hound watches the southern treeline.",
 sight:[
  [0,22,18]
 ],
 props:[
  {"id":"yoke-post","type":"hitch","custom":"ox-collar-post","x":0.2,"z":8.6,"a":0},
  {"id":"apology-sign","type":"sign","x":2.4,"z":9.2,"a":-0.15,"text":"HECTOR BOLTED SOUTH · WHISTLE A REEL"}
 ],
 paths:[
  [-0.4,9.6,-1.4,16,0.7]
 ],
 beasts:[
  {"kind":"dog","x":-1.3,"z":9.8,"n":1,"a":0.5}
 ],
 doings:[
  {"id":"whistle-reel","do":"call","x":0.2,"z":10.6,"sound":"note","flag":"hector-called","heard":"runaway-ox-hollow","label":"Whistle a fiddle reel toward the trees","lines":["The red hound perks both ears and trots three paces south-southeast, sniffing a drag-mark of split cedar bark.","The second tune brings a faint brass clank from far down the hardwood hollow, and the hound settles back on his haunches satisfied.","Halfway through the reel the hound yawns and drops his chin on his paws; Hector is not hurrying home today."],"rain":"Rain flattens the whistle into the wet alder ditch; the hound shakes his ears and stays under the rail.","night":"Your whistle carries clear across the dark timber; two distant branches snap down the southern slope."}
 ],
 finds:[
  {"id":"ox-collar-strap","x":-2,"z":8.4,"y":0.5,"label":"Unbuckle the frayed ox-yoke strap","text":"Beneath the pencilled note hangs a salvageable strip of oiled harness leather and a clear trail of hoofprints heading south-southeast down the Tusk Water road.","give":{"leather":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"haircut-stump",
 size:"stop",
 kind:"Bush barber",
 on:"bush",
 name:"Haircut Stump",
 x:-40285.46,
 z:-3934.27,
 yaw:1.68145,
 r:18,
 text:"A flat-sawn cedar chopping block stands in front of a line of flapping linen towels in a sunlit bush opening. A travelling barber keeps his shears honed beside the waiting bench.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"id":"barber-block","type":"stump","custom":"barber-stump","x":0,"z":0,"a":0},
  {"id":"towel-line","type":"washing","x":0,"z":-2.8,"a":0},
  {"id":"wait-bench","type":"bench","x":-2.8,"z":1.2,"a":0.35}
 ],
 paths:[
  [-4.5,8.5,-1.2,1.4,0.75]
 ],
 doings:[
  {"id":"take-trim","do":"sit","x":0,"z":0.9,"a":0,"y":0.68,"sound":"shears","flag":"bush-trimmed","label":"Sit on the barber block","lines":["Cold shears snip clean above both ears while the linen towels snap in the breeze behind you.","Miloš tilts your chin toward the sun and clicks his tongue: “Who took a dull pocketknife to your left sideburn while you were gone?”","Two passes with the comb and a splash of cold rainwater; you smell like a fresh-peeled cedar post."],"rain":"Miloš drapes a waxed canvas apron over your shoulders and trims fast between drops.","night":"By starlight he trims by silhouette alone and swears it is straighter than noon."}
 ],
 finds:[
  {"id":"barber-salve","x":-1.9,"z":0.2,"y":0.6,"label":"Inspect the copper shelf under the cracked mirror","text":"Left beside a worn razor hone sit a clean linen shaving cloth and a jar of soothing spruce salve.","give":{"salve":1,"cloth":1}}
 ],
 people:[
  {"id":"milos","name":"Miloš Kovač","sex":"m","age":46,"craft":"bush barber","looks":"striped waistcoat over wool shirt, brass-pinned shears on a lanyard, neat moustache","temper":"particular","day":[[6,[1.4,0.4],"hones shears"],[12,"wait-bench","eats bread"],[15,[1.4,0.4],"sweeps cedar hair"],[20,"wait-bench","oils shears"]],"lines":{"hello":["Sit straight, chin level, no fidgeting. A crooked neck makes a crooked collar and I have a reputation along three camps.","Take a seat on the block when you are ready; fresh towels are right on the line behind us.","Shantymen think nobody notices their ears in winter. The spruce jays notice."],"again":["Back already? Good, my line held clean over the crown. Hold still while I tidy the nape.","I remember the cowlick on your left side. Do not try hiding it under a cap."],"evening":["Last light is the best light for whiskers; shadows show every missed bristle."],"rain":["A wet head cuts quieter than a dry one. Sit still and we beat the squall."],"winter":["I warm the shears in my coat pocket before touching a cheek. Nobody pays twice for cold steel."],"known":["There sits my best advertisement! Tell the fellows down at the narrows who trimmed that line."],"trouble":["Easy with that! My father brought those shears from Zagreb and I will not see them nicked."],"about":["Out on a West Arm reef some madman dropped an upright parlour harp right beside the water. Sounds fine in dry weather.","East in the hardwoods a big red ox sleeps off a keg of cider and will not budge for anyone."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"spyglass-tripod",
 size:"stop",
 kind:"Watchman’s point",
 on:"island",
 name:"Spyglass Tripod",
 x:-38026,
 z:-1709,
 yaw:0.79,
 r:15,
 text:"A crooked cedar tripod lashed with wire holding a weathered brass spyglass aimed across West Arm squarely at a rival lumber company’s cordwood landing.",
 props:[
  {"type":"telescope","custom":"watchman-spyglass-tripod","x":0,"z":0,"a":0},
  {"type":"bench","x":-2,"z":-1,"a":0.2},
  {"type":"crates","x":2,"z":-1,"a":-0.3},
  {"type":"lantern","x":1,"z":-2,"a":0}
 ],
 paths:[
  [0,-3,0,10,1.8],
  [-3,-1,3,-1,2]
 ],
 finds:[
  {"id":"watchman-slate","x":2,"z":0,"y":0.5,"label":"Check the watchman’s tally box beside the tripod","text":"Next to a pencilled log of rival boom rafts sit a pocket bottle of ink and a warm flask of cordial.","give":{"cordial":1,"ink":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"alligator-boiler",
 size:"stop",
 kind:"Dwarf towboat relic",
 on:"shore",
 name:"Stranded Alligator Boiler",
 x:-33229,
 z:-3003,
 yaw:0.39,
 r:16,
 text:"The riveted copper-and-iron boiler of an old dwarf towboat lies half-cradled in bare granite right at the water’s edge like a stranded whale.",
 sight:[
  [0,20,18],
  [0,-40,9],
  [0,-16,14]
 ],
 buildings:[],
 props:[
  {"id":"tug-boiler","type":"still","custom":"tug-boiler","x":0,"z":0.6,"a":0.18},
  {"type":"stones","x":-2.3,"z":1.1,"a":0.4}
 ],
 paths:[
  [-2.6,-6,-0.4,-0.6,0.55]
 ],
 doings:[
  {"id":"clang-firebox","do":"knock","x":0.35,"z":2.65,"reach":2.8,"shared":true,"flag":"boiler-clanged","label":"Clang the heavy iron firebox door","lines":["A deep iron boom rolls straight out across the bay; two mergansers kick off the shoal and leave bright V-wakes.","Clang {all}: rust flakes drop into the cold ashpan and the copper flue rings a full five seconds over the water.","The warped latch catches for a beat before swinging wide with a dry metallic sigh."],"rain":"Rain hisses softly off the dark riveted iron; your knock sounds muffled and heavy as a fog-bell.","winter":"Frozen iron rings bright as brass across the ice-rim, carrying clear to the opposite point."}
 ],
 finds:[
  {"id":"boiler-fittings","x":1.3,"z":1.9,"y":0.5,"label":"Unbolt the loose fittings by the firebox door","text":"Salvaged from the ashpan sit two heavy wrought-iron bars and a clean boiler-wrench roll.","give":{"bar":2,"tools":1}}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"stilts-portage",
 size:"stop",
 kind:"Mud portage",
 on:"shore",
 name:"Stilts Portage",
 x:-31606,
 z:2710,
 yaw:2.36,
 r:16,
 text:"A birchbark canoe lies pulled onto the boggy landing beside a weathered mud-stilt board. A marsh-walker sits checking rawhide straps right at the water’s edge.",
 sight:[
  [0,20,18],
  [0,-16,12]
 ],
 buildings:[],
 props:[
  {"id":"portage-canoe","type":"canoe","x":1.6,"z":1.6,"a":-0.25},
  {"id":"stilt-sign","type":"sign","custom":"portage-stilt-rack","x":-1.8,"z":-0.4,"a":0.15,"text":"BLUE PAIR: SHORT MEN"}
 ],
 paths:[
  [-3.2,-6.5,-0.6,0.6,0.65]
 ],
 doings:[
  {"id":"check-mudline","do":"measure","x":-1.2,"z":1.2,"feet":3,"flag":"mudline-checked","label":"Check the mud-line on the stilt post","lines":["Dried clay coats the cedar post up to {feet} feet. Odette nods toward the reeds and says the tall pair is still wet.","Now the fresh black silt sits at {feet} feet. Odette has notched a higher stirrup-peg for the next traveller.","At {feet} feet even the painted blue band has disappeared under river mud."],"rain":"Rain slicks the fresh clay to {feet} feet; the landing squelches right to the gunwale.","winter":"Frozen mud holds a wagon now; the {feet}-foot mark hangs dry in the snow."}
 ],
 finds:[
  {"id":"portage-lunch","x":-1,"z":1,"y":0.5,"label":"Check the waterproof pack hung on the stilt-post","text":"Left high and dry out of the mud sit two loaves of trail bannock and a bar of dried pemmican.","give":{"bannock":2,"pemmican":1}}
 ],
 people:[
  {"id":"odette","name":"Odette Lépine","sex":"f","age":41,"craft":"portage tender","looks":"rolled wool trousers caked dry at the knees, leather awl on a cord, braided dark hair","temper":"wry","day":[[6,"portage-canoe","checks gunwale"],[10,[-0.4,0.2],"straps cedar stilts"],[15,"portage-canoe","mends ribs"],[20,[-0.4,0.2],"checks water mark"]],"lines":{"hello":["Take the unpainted pair if you have long legs; the blue ones belong to a surveyor from the outer sound who sank to his pockets.","Half the men on West Arm would rather drag a canoe six hundred yards through soup than admit they need stilts.","Mind the third alder clump behind the shore. Looks solid as a church floor until it eats your left boot."],"again":["Mud rose another two inches since you passed, maudit. I put a fresh rawhide lace on the tall pair for you.","Still dry above the ankles? Then you listened better than the boys from Chalk Hive."],"evening":["Frogs start up the minute the mud cools. Loudest choir on the whole bay."],"rain":["Good rain turns this carry into porridge inside twenty minutes. Stick to the high pegs."],"winter":["January is my holiday. Walk straight across in moccasins and laugh at the stilts."],"known":["You checked the mud-line first instead of plunging in blind. That puts you ahead of nine out of ten."],"trouble":["Steady on! One spill into that bog and neither of us is pulling that iron back out."],"about":["Out east on a low granite point, a weathered bench and rowboat sit right on the water where the herons fish.","Far west on bare rock sits an upright parlour harp that still plays a decent chord."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"echo-amphitheatre",
 size:"stop",
 kind:"Echo cliff",
 on:"island",
 name:"Echo Amphitheatre",
 x:-32190,
 z:2920,
 yaw:5.11,
 r:15,
 text:"A curved natural theatre of pale West Arm granite where a shout across the narrows returns three clear voices off the facing shore cliff.",
 props:[
  {"type":"stones","x":0,"z":-2,"a":0.1},
  {"type":"bench","custom":"echo-megaphone-seat","x":0,"z":1,"a":0},
  {"type":"lantern","x":2,"z":0,"a":0}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"echo-horn","x":1,"z":1,"y":0.4,"label":"Inspect the copper megaphone resting on the stone seat","text":"Tucked behind a weathered speaking-horn sit six bright coins and a small bottle of clear spirit left by celebrating rivermen.","give":{"gold":6,"spirit":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"heron-granite-shelf",
 size:"stop",
 kind:"Granite shoal",
 on:"island",
 name:"Heron Granite Shelf",
 x:-24559,
 z:2528,
 yaw:5.5,
 r:16,
 text:"A low sun-warmed shelf of bare granite meets the eastern shallows of West Bay. One weathered bench and a pulled-up skiff face open water where great blue herons fish.",
 sight:[
  [0,22,18],
  [0,-14,12]
 ],
 bare:[
  [0,0,2.8],
  [1.2,1.6,2.2]
 ],
 buildings:[],
 props:[
  {"id":"heron-bench","type":"bench","custom":"heron-shelf-bench","x":0,"z":0,"a":0},
  {"type":"rowboat","x":2.4,"z":3.2,"a":0.25}
 ],
 paths:[
  [-3,-5.5,-0.8,-1,0.55]
 ],
 doings:[
  {"id":"heron-seat","do":"sit","x":0,"z":0,"a":0,"y":0.58,"flag":"heron-watched","label":"Sit facing the heron shallows","lines":["A tall grey heron stands motionless in the shallows twenty paces out, mirrored clean in the calm bay.","The granite stays warm under your palms long after sunset; the heron lifts once and settles two stones closer.","Nothing moves on the shoal except the slow drift of pollen and a single minnow ring."],"rain":"Soft rain stipples the water while the heron folds its neck tight against the grey.","night":"Silver moonlight lies flat across the shallows; somewhere out in the reeds a bittern pumps twice."}
 ],
 finds:[
  {"id":"heron-tackle","x":2,"z":0,"y":0.4,"label":"Open the waxed tackle copper under the oar blade","text":"Inside sit two smoked fillets of perch and a copper of waterproofing tallow grease.","give":{"fish":2,"grease":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"portage-tube-4",
 size:"stop",
 kind:"Wager finish",
 on:"island",
 name:"Wager BiscuitCopper ",
 x:-36257,
 z:6158,
 yaw:5.89,
 r:15,
 text:"A pennanted white-pine islet in Shanty Bay where a soldered brass biscuit copper lies tucked beneath a flat granite slab, marking the finish of old canoe wager.",
 props:[
  {"type":"flag","custom":"wager-biscuit-copper","x":0,"z":-1,"a":0},
  {"type":"crates","x":-2,"z":1,"a":0.2},
  {"type":"stones","x":2,"z":0,"a":0.1}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"wager-purse-1889","x":0,"z":1,"y":0.4,"label":"Unlatch old canoe-wager biscuit copper","text":"Inside beneath a pewter plaque reading “FASTEST PADDLE ON WEST ARM, old” lie thirty sovereign gold coins, two bars of trail pemmican, and two sealed flasks of spruce cordial.","give":{"gold":30,"pemmican":2,"cordial":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"runaway-ox-hollow",
 size:"stop",
 kind:"Sunlit hollow",
 on:"bush",
 name:"Runaway Ox’s Hollow",
 x:-28508.84,
 z:5137.92,
 yaw:-1.66895,
 r:16,
 text:"In a sunlit hardwood hollow beside an empty cider barrel stands one massive red ox who has no intention of ever pulling a plough again.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"type":"barrels","custom":"ox-cider-barrel","x":-2.2,"z":-0.6,"a":0.3}
 ],
 paths:[
  [4.8,9.5,1.2,1.8,0.65]
 ],
 beasts:[
  {"kind":"ox","x":0.6,"z":-0.4,"n":1,"a":0.35}
 ],
 doings:[
  {"id":"fiddle-hector","do":"play","x":0,"z":1.8,"note":5,"sound":"note","flag":"hector-hummed","heard":"runaway-ox-collar","label":"Hum a fiddle reel for Hector","lines":["Hector lifts his broad red head, swings one ear toward your tune, and blows a warm gust of apple-sweet breath.","He knows your whistle now; the great red ox nudges the empty cider stave twice with his horn and refuses to budge.","Not a step toward the road, only a contented rumble deep in his ribs while hardwood leaves rustle overhead."],"rain":"Hector stays tucked under the maple boughs, blinking slowly at every drop.","night":"Two quiet eyes shine low in the hollow; the brass bell beside the barrel catches a pale spark."}
 ],
 finds:[
  {"id":"hector-bell-cache","x":0,"z":1,"y":0.4,"label":"Pick up the brass ox-bell and intact pie copper","text":"Beside Hector’s shed brass collar-bell lie two warm-spiced tourtières sealed in copper, a strip of harness leather, and a sixteen-coin reward purse dropped in the moss.","give":{"gold":16,"tourtiere":2,"leather":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"finnish-choir-stage",
 size:"stop",
 kind:"Stone terrace",
 on:"bush",
 name:"The Pine Choir Stage",
 x:-42524.09,
 z:-11387.1,
 yaw:3.04434,
 r:18,
 text:"A half-ring of dry-stacked granite boulders cups two pine benches in the spruce bush. An old timber-camp tenor tests the cliff echo across the open terrace.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"type":"stones","custom":"choir-shell","x":0,"z":0,"a":0},
  {"id":"choir-west","type":"bench","x":-2.2,"z":1.6,"a":0.25},
  {"id":"choir-east","type":"bench","x":2.2,"z":1.6,"a":-0.25}
 ],
 paths:[
  [-5.2,9,-0.8,2.2,0.75]
 ],
 doings:[
  {"id":"sing-louder","do":"shout","words":"Laula kovempaa!","x":-0.4,"z":1.2,"sound":"gust","lines":["The granite boulders throw your bass straight back through the spruce and hold it for tomorrow’s singers."]},
  {"id":"call-sauna","do":"shout","words":"Sauna on kuuma!","x":1.6,"z":0.6,"sound":"gust","lines":["Every tree on the ridge rings once; Väinö nods and says the stone remembers a good chorus a full lake day."]}
 ],
 finds:[
  {"id":"choir-songbook-tin","x":2.5,"z":-0.8,"y":0.5,"label":"Open the choir-master’s copper on the stone ledge","text":"Wrapped carefully beside hand-copied Kalevala hymn sheets sit a bottle of ink and a celebratory flask of berry cordial.","give":{"cordial":1,"ink":1}}
 ],
 people:[
  {"id":"vaino","name":"Väinö Koskinen","sex":"m","age":64,"craft":"choir tenor","looks":"knitted grey wool cap, pine pitch on his thumb, bright blue eyes above a white beard","temper":"warm","day":[[6,"choir-west","hums harmony"],[12,[0.8,-0.6],"tests stone echo"],[16,"choir-east","copies verses"],[20,"choir-west","sings dusk hymn"]],"lines":{"hello":["Good stone here. Better acoustics than the Lutheran hall in the northern mines and nobody complains if we sing past midnight.","Stand in front of the granite and give it a proper shout. Tomorrow the rock will sing your own voice right back to you.","Sixteen shantymen stacked these boulders in ’92 after a wet week with no mail. Best Sunday we ever had."],"again":["Your note came back clear off the rock this morning. Good lungs.","Sit on the west bench; the spruce wind carries the harmony best from there."],"evening":["When the air cools at dusk, one quiet hum reaches all the way to the beaver creek."],"rain":["Wet granite sings brighter than dry granite. Only the songbooks complain."],"winter":["Snow hushes the brush and leaves nothing but stone and voices. We used to sing through January with mittens on."],"known":["There is a singer who does not mumble! Give the stone another verse before you leave."],"trouble":["Put that away, friend. Noise like that ruins a good stone wall for hours."],"about":["South-east in the sugar bush, Aline boils dark maple syrup under open trees with no roof over her head.","Down on West Arm there is a whole parlour harp sitting on the water’s edge. Somebody ought to row us out there in July."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"iron-rung-outcrop",
 size:"stop",
 kind:"Fire-watch bluff",
 on:"bush",
 name:"Iron-Rung Fire Bluff",
 x:-29900.93,
 z:-10956.26,
 yaw:-3.13306,
 r:15,
 text:"A high bald granite bluff overlooking miles of black spruce where timber fire-watchers leaded hand-forged iron climbing rungs straight up the cliff face to a wind-scoured lookout cairn.",
 props:[
  {"type":"stones","custom":"iron-rung-outcrop","x":0,"z":0,"a":0.1},
  {"type":"sign","x":2,"z":-1,"a":-0.2},
  {"type":"lantern","x":-2,"z":1,"a":0}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"firewatch-ration","x":0.9,"z":1.2,"y":0.4,"label":"Open the lookout’s dry signal locker","text":"Protected from snowmelt inside an iron copper sit a bar of trail pemmican and two flasks of signal-lantern oil.","give":{"pemmican":1,"oil":2}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"blueberry-barren",
 size:"stop",
 kind:"Berry barren",
 on:"bush",
 name:"Burnt-Ridge Blueberry Barren",
 x:-40926.86,
 z:-8181.5,
 yaw:-3.13479,
 r:15,
 text:"An open sun-baked granite ridge swept clean by an old bush fire and carpeted waist-low in heavy blue wild berries, with two woven ash picking baskets resting on a flat rock.",
 props:[
  {"type":"crates","custom":"blueberry-barren-ledge","x":0,"z":0,"a":0.2},
  {"type":"stones","x":-2,"z":-1,"a":0.1},
  {"type":"bench","x":2,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"berry-baskets","x":0,"z":1,"y":0.4,"label":"Harvest the ripe berries beside the ash baskets","text":"Plump, sun-warmed lowbush blueberries fill your pack by the handful in under a minute.","give":{"berries":5}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"leaning-table-rock",
 size:"stop",
 kind:"Rock shelter",
 on:"bush",
 name:"Leaning Table Rock",
 x:-40370.68,
 z:1406.29,
 yaw:1.52042,
 r:15,
 text:"A massive ice-shoved glacial erratic balanced dry on three fieldstone cobbles, forming a natural stone shelter packed neat underneath with split birch firewood.",
 props:[
  {"type":"stones","custom":"leaning-table-rock","x":0,"z":-1,"a":0.2},
  {"type":"woodpile","x":-1,"z":1,"a":0.1},
  {"type":"fire","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"erratic-shelter-cache","x":0,"z":1,"y":0.4,"label":"Reach beneath the dry granite overhang","text":"Kept bone-dry under the giant boulder sit three armloads of seasoned birch wood and a waxed parcel of bannock.","give":{"wood":3,"bannock":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"abandoned-root-cellar",
 size:"stop",
 kind:"Ridge root cellar",
 on:"bush",
 name:"Old Ridge Root Cellar",
 x:-40121.78,
 z:9004.78,
 yaw:-1.56199,
 r:15,
 text:"An intact dry-stone root cellar cut into a burnt granite ridge north of Lantern, its heavy cedar plank door still latched tight with a carved maple toggle.",
 props:[
  {"type":"stones","custom":"root-cellar","x":0,"z":-1,"a":0.1},
  {"type":"barrels","x":-2,"z":1,"a":0.2},
  {"type":"crates","x":2,"z":1,"a":-0.2}
 ],
 paths:[
  [0,-2,0,10,1]
 ],
 finds:[
  {"id":"cellar-crocks","x":0,"z":1,"y":0.4,"label":"Lift the cool stone crocks inside the cellar door","text":"Stored cool out of the summer heat sit three pots of preserved trail food and two jars of granulated maple sugar.","give":{"food":3,"sugar":2}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"maple-arch-stones",
 size:"stop",
 kind:"Sugar-bush arch",
 on:"bush",
 name:"Maple-Sugar Arch",
 x:-31799.17,
 z:7993.69,
 yaw:0.01291,
 r:16,
 text:"A black syrup kettle steams over a stone boiling ring beneath tall sugar maples beside a neat rick of split white birch. A sugar-maker tends the amber foam.",
 sight:[
  [0,22,16]
 ],
 buildings:[],
 props:[
  {"id":"syrup-kettle","type":"kettle","custom":"maple-arch-kettle","x":0,"z":0,"a":0},
  {"id":"birch-rick","type":"woodpile","x":-3,"z":-1,"a":0.3}
 ],
 paths:[
  [5.4,9.2,1.4,1.6,0.75]
 ],
 doings:[
  {"id":"stoke-arch","do":"light","x":0,"z":1.6,"sound":"sizzle","shared":true,"flag":"arch-stoked","label":"Tuck dry birch bark under the syrup kettle","lines":["Birch curls flare bright orange under the iron belly; sweet maple steam lifts straight into the green canopy.","Boiling batch {all}: Aline dips a cedar paddle to test the apron and says the amber is thickening right on schedule.","Popping sparks dance along the stone ring while the whole maple hollow smells like warm April."],"rain":"Damp leaves hiss along the stones before the birch bark catches and pushes steady sweet steam.","winter":"Cold air turns the kettle plume into a towering white cloud visible half a mile through the bare trunks."}
 ],
 finds:[
  {"id":"sugarbush-tin","x":2,"z":0,"y":0.4,"label":"Open the waxed sugar-maker’s syrup copper","text":"Sealed tight with beeswax inside a birchbark box sit dark amber maple syrup and two bricks of maple sugar.","give":{"maple":2,"sugar":2}}
 ],
 people:[
  {"id":"aline","name":"Aline Desjardins","sex":"f","age":51,"craft":"sugar-maker","looks":"birch-bark apron tied over wool skirt, cedar skimming ladle, soot smudge on one cheekbone","temper":"brisk","day":[[6,"syrup-kettle","skims foam"],[12,"birch-rick","splits kindling"],[15,"syrup-kettle","tests syrup apron"],[20,"syrup-kettle","banks stone coals"]],"lines":{"hello":["Keep the wood dry and split fine. Big green logs boil slow and make dark bitter syrup fit only for bears.","Forty buckets of sap for one gallon of gold, and every drop tastes better boiled under open maples than inside four walls.","Tuck a strip of birch under the kettle if your hands are cold; the arch never minds a little help."],"again":["You stoked it clean last time, no smoke in my eyes at all. Take a look at the colour on that foam today.","Still carrying the smell of woodsmoke on your coat? Good, that keeps the blackflies honest."],"evening":["Best hours for boiling are after supper when the wind drops and the stones hold steady heat."],"rain":["A little rain slows the sap run, never stops a good boiling ring once the stones are hot."],"winter":["February is when I haul the birch stack in on a hand-sledge. By late March every maple here starts to sing."],"known":["There is a traveller who knows dry birch from rotten poplar! Warm your palms by the ring."],"trouble":["Keep that iron clear of my cast-iron kettle! Crack a boiling pan out here and the whole spring is lost."],"about":["Up north-west in the spruce, Väinö sings at a half-ring of boulders that answers back the next day.","North-east in the hardwoods, a big red runaway ox has made himself landlord of a whole hollow."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stop-can-one",
 size:"stop",
 kind:"Trail blaze",
 on:"road",
 name:"First Copper Cup Milepost",
 x:-24271.84,
 z:-10405.69,
 yaw:1.73869,
 r:15,
 text:"Three nail-punched biscuit pots hang from a leaning cedar post beside the north-west road, ringing gently in the lake breeze like a trapper’s wind-chime.",
 buildings:[],
 props:[
  {"type":"sign","custom":"copper-can-milepost","x":-2,"z":2,"a":0.1},
  {"type":"stump","x":-3,"z":-2,"a":0},
  {"type":"stones","x":3,"z":-1,"a":0.4},
  {"type":"crates","x":1,"z":-2,"a":0.2},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,-3,0,18,1.8]
 ],
 finds:[
  {"id":"can-one-clue","x":0,"z":2,"y":1.1,"label":"Read the nail-punched biscuit copper","text":"Punched cleanly into the bottom of the lowest copper are letters and an arrow: \"OLD PETE’S CACHE, PART I. WALK THREE-QUARTERS OF A MILE SOUTHEAST INTO THE BIRCH RIDGE FOR COPPER TWO.\" Tucked behind the bark sit two copper nails and a dry pouch of pemmican.","give":{"pemmican":1,"peg":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-can-three",
 size:"stop",
 kind:"Hidden cache",
 on:"shore",
 name:"Old Pete’s Copper Cup Point",
 x:-20800,
 z:-8580,
 yaw:0.52,
 r:15,
 text:"A driftwood bench faces the open north bay from a flat shelf of red granite, with a final nail-punched biscuit copper wired tight beneath the seat planks.",
 buildings:[],
 props:[
  {"type":"bench","custom":"tincan-point-bench","x":0,"z":0,"a":0},
  {"type":"stones","x":-4,"z":2,"a":0.2},
  {"type":"canoe","x":5,"z":6,"a":-0.4},
  {"type":"lantern","x":3,"z":-2,"a":0}
 ],
 paths:[
  [0,-2,0,24,1.1]
 ],
 finds:[
  {"id":"can-three-cache","x":0,"z":0,"y":0.6,"label":"Pry up the cedar cache box under the bench","text":"Old Pete kept his promise: wrapped in oiled moosehide beneath the granite slab sit a brass pocket compass, eight coins, a prime cured marten pelt, and a flask of pine cordial.","give":{"gold":8,"pelt":1,"cordial":1,"nsteel":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"stop-mudhen-bell",
 size:"stop",
 kind:"Fog-bell cairn",
 on:"island",
 name:"The Cracked Fog-Bell Islet",
 x:-14090,
 z:-6120,
 yaw:0,
 r:18,
 text:"A heavy timber A-frame bolted to reef granite holds a cracked verdigris ship’s bell and a frayed hemp rope looking out over the open channel.",
 sight:[
  [0,28,18],
  [0,-40,9],
  [0,-16,10]
 ],
 buildings:[],
 props:[
  {"id":"mudhen-bell","type":"sign","custom":"mudhen-bell","x":0,"z":0,"a":0},
  {"type":"stones","x":-2.3,"z":-1,"a":0.3}
 ],
 paths:[
  [0,1.8,0,17,0.75]
 ],
 doings:[
  {"id":"pull-mudhen","do":"ring","x":0,"z":1.5,"reach":2.6,"shared":true,"flag":"mudhen-rung","label":"Pull the hemp fog-bell rope","lines":["The cracked bronze throws a flat, crooked clang across the channel; two cormorants drop off the outer reef.","Toll {all}: the timber A-frame groans in its iron bolts while the frayed rope jumps in your palm.","A slow dull note rolls south over open water and dies short where the jagged split cuts the skirt."],"rain":"Rain runs green off the bronze rim; the wet hemp pulls heavy and the bell answers half a tone lower.","winter":"Hoarfrost shakes off the crossbeam as the frozen clapper hits the cracked rim with a bright dry clack."}
 ],
 finds:[
  {"id":"mudhen-bell-note","x":1.2,"z":0.6,"y":0.9,"label":"Inspect the scratches inside the bronze bell rim","text":"Chiseled carefully inside the bronze skirt with a file point: \"PAYMASTER’S IRON BOX CACHED ON FLAT CEDAR ISLE TWO MILES EAST-SOUTHEAST, UNDER THE WHITE BROKEN OAR.\" A pouch of ammo rests in the cairn niche below.","give":{"ammo":6}}
 ],
 race:"vesk",
 roadside:true
}
]
