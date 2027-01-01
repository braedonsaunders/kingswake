// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"beaver-meadow-bees",
 size:"camp",
 kind:"Beekeeper’s camp",
 on:"bush",
 name:"Fireweed Bee Camp",
 x:-26582.1,
 z:9620.23,
 yaw:0.1112,
 r:16,
 text:"A sunny burnt-meadow clearing south of Tusk Water where a wandering beekeeper has parked six brightly painted wooden hives on a broad wooden runner-sledge among tall purple fireweed.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Beekeeper’s Tent","paint":10391927,"seed":88}
 ],
 props:[
  {"id":"hives","type":"beehives","x":5,"z":-1,"a":-0.2},
  {"id":"sledge","type":"sledge","x":5,"z":4,"a":0.1},
  {"id":"fire","type":"fire","x":-2,"z":3,"a":0},
  {"type":"crates","x":-6,"z":1,"a":0.3},
  {"id":"beebench","type":"bench","x":1,"z":4,"a":0},
  {"type":"lantern","x":-1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"beeswax-cake","x":-6,"z":2,"y":0.5,"label":"Inspect the waxed honey crate","text":"Inside a neat cedar box sit a jar of pale fireweed honey and a fresh copper of beeswax salve.","give":{"sugar":2,"salve":1}}
 ],
 people:[
  {"id":"ezra","name":"Ezra Pettigrew","sex":"m","age":58,"craft":"wandering beekeeper","looks":"rolled netting veil around straw hat, copper smoker, calm unhurried hands","temper":"gentle","day":[[6,"hives","checks flights"],[9,"hives","puffs smoker"],[13,"fire","eats bread"],[15,"hives","lifts frames"],[19,"fire","renders wax"],[22,"tent"]],"home":"tent","trade":{"sells":{"sugar":5,"salve":3,"cordial":2},"buys":{"wood":4,"cloth":3,"berries":3,"bannock":3}},"lines":{"hello":["Walk slow and never swat! My Italian bees are gentle as kittens when you move like a tree, not a bear.","Three summers after a burn, the fireweed stands as high as my shoulder. The bees find it first. The honey is the palest on the lake.","When bloom fades we screen the hives at midnight, hitch the sledge, and follow clover ten miles north."],"again":["Want a jar of pale fireweed honey or fresh beeswax salve for cracked hands? Best medicine in the bush.","Watch the flight-boards at dawn; you can read which ridge is blooming by the line they fly home."],"evening":["Once the bees tuck in at dusk I render yellow wax over slow coals and listen to the hives hum like a small pipe organ."],"rain":["Bees stay indoors in rain and grow slightly cross if you lift their lids uninvited. Smart creatures."],"winter":["In November I haul all six hives into a dry cedar cellar near Lantern and pack them round with oat chaff till April."],"known":["Blessings on a quiet guest! Take a taste of fireweed honey on your biscuit."],"trouble":["A black bear tried tipping my blue hive at dawn till Gord banged wash-pans and chased him off.","My copper bellows-smoker sprung a leather leak and needs a fresh strip of moosehide."],"about":["If you walk north-northeast toward the creek, there is an old beaver dam somebody topped with flat cedar poles so travelers cross dry.","Bouchard’s homestead north of here buys two stone jugs of my fireweed honey every autumn for Marguerite’s cider cakes."]},"people":"vesk"},
  {"id":"gord","name":"Gord Pettigrew","sex":"m","age":19,"trade":"beekeeper’s nephew","looks":"swollen ear lobe, broad straw hat, cheerful grin","temper":"good-natured","day":[[6,"sledge","checks crates"],[10,"hives","smokes frames"],[12,"beebench","eats bread"],[15,"sledge","packs honey"],[18,"fire","rests"],[21,"tent"]],"home":"tent","lines":{"hello":["Only two stings this week, my personal best! Uncle says once you stop flinching, bees ignore you.","I painted every hive a bright colour so bees spot their own porch flying home loaded with pollen!","Grab a seat by the fire, just stay clear of the flight lane right in front of the painted hives."],"again":["Uncle gets twice the price of buckwheat honey in the northern mines. I know why. Shut your eyes. One spoon of fireweed and the sun is on your face.","Ever try hot bannock dipped straight into warm honeycomb? Makes you forgive every blackfly in Nipissing."],"evening":["I keep the evening smudge-fire fed with dry punkwood so the bees stay sleepy and the mosquitoes stay gone."],"rain":["Good rain day gives me time to nail spare pine brood-frames and paint the sledge runners."],"winter":["In winter I go back to the guild school in Sturgeon’s Gate and brag to everybody about chasing bears off bee hives with a frying pan."],"known":["Hey there! Come back when the goldenrod blooms and we will have amber honey too!"],"trouble":["Dropped a full honey frame in the ferns yesterday and spent twenty minutes picking ants off it.","Need two fresh iron bolts to tighten the wooden runner-knee on our hive sledge."],"about":["Two lost survey chainmen stumbled past our meadow two days ago swearing their compass pointed straight into a beaver pond.","Further west in the hardwoods sits an old stone maple-sugar boiling arch where folks tapped trees before the burn."]},"people":"vesk"}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"ice-cutters-shanty",
 size:"camp",
 kind:"Ice-cutters’ camp",
 on:"shore",
 name:"Ice-Cutters’ Shanty",
 x:-27490,
 z:1480,
 yaw:0,
 r:16,
 text:"A timber lean-to on inner West Bay shore packed with dry sawdust ricks, five-foot hand ice-saws, iron tongs, and an empty winter hauling sledge waiting for freeze-up.",
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-5,"a":0,"name":"Sawdust Shanty","paint":7234132,"seed":89}
 ],
 props:[
  {"id":"horse","type":"sawhorse","x":-5,"z":1,"a":0.2},
  {"id":"sledge","type":"sledge","x":6,"z":1,"a":-0.25},
  {"id":"boat","type":"rowboat","x":4,"z":12,"a":0.3},
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"type":"woodpile","x":-7,"z":-3,"a":0.4},
  {"type":"lantern","x":2,"z":0,"a":0},
  {"id":"icecrates","type":"crates","x":5,"z":-4,"a":0.1}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"ice-tongs-box","x":5,"z":-3,"y":0.5,"label":"Open the oiled tool-box by the shanty","text":"Wrapped in tallow-soaked rags sit a spare iron file, forged tools, and a copper of bearing grease.","give":{"tools":1,"grease":2}}
 ],
 people:[
  {"id":"wilfred","name":"Wilfred Thibodeau","sex":"m","age":54,"trade":"ice harvester","looks":"heavy flannel shirt, triangular saw-file in hand, crisp moustache","temper":"methodical","day":[[6,"horse","files ice-saws"],[10,"sledge","checks runners"],[13,"fire","eats soup"],[15,"horse","oils tongs"],[19,"fire","smokes pipe"],[22,"leanto"]],"home":"leanto","lines":{"hello":["Folks laugh at us filing ice-saws in summer, till July hits eighty-five and fish boats beg for ice!","Forty tons of clear January ice sleep under pine sawdust in that bank. Stays solid right through August.","Watch the big saw teeth on the sawhorse; each point is filed sharp as a pike’s jaw."],"again":["Best lake ice cuts twenty-two inches thick, crystal clear without snow-slush layers inside.","Angus’s fish crew over on Pickerel Shoal takes two sledge-loads a week all summer long."],"evening":["Once the metal tools are wiped with mutton tallow against lake dew, I boil a pot of tea and watch the sailboats cross West Bay."],"rain":["Damp weather rusts bare saw-steel in two hours if you skip the grease rag."],"winter":["January is our harvest! We mark the bay in neat twenty-inch squares, saw clear blocks, and slide them right up the shore chute before noon."],"known":["Steady travels, friend. Keep your food cool and your blades dry."],"trouble":["Spring high water washed half a wagonload of fresh sawdust out of our lower insulating trench.","Cracked the hickory handle off our biggest pike-pole fishing out a sunken driftwood log."],"about":["Three-quarters of a mile east-southeast across the channel sits Pickerel Shoal Island; they buy half our ice.","Down at Range-Boards Point half a mile northwest of here the painted white-and-red channel marks are leaning ten degrees off true since the spring ice-shove."]},"people":"gral"},
  {"id":"herve","name":"Hervé Thibodeau","sex":"m","age":26,"trade":"ice-sawyer","looks":"rolled wool sleeves, broad shoulders, mischievous laugh","temper":"playful","day":[[6,"sledge","checks tongs"],[10,"boat","checks shore"],[12,"icecrates","packs sawdust"],[15,"sledge","oils runners"],[18,"fire","drinks tea"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Ever cut ice in July? Dig three feet into Papa’s sawdust mound and your fingers numb in ten seconds!","Winters we race the frost; summers we file saws and sell cold ice blocks to every West Bay fisher.","Step over the iron tongs on the ground; grab them wrong and they pinch like a snapping turtle."],"again":["Want a chunk of January ice to chill your water jug? Costs nothing for a polite traveler.","Papa inspects every saw tooth with his thumb like a jeweller checking diamonds."],"evening":["I drop a perch line from our rowboat at dusk and watch the lights come up over on Red-Rock Island."],"rain":["Rain settles the sawdust pile nice and tight, long as we keep the top drain-boards sloped."],"winter":["Worst job in January is falling knee-deep into a fresh saw-cut at fifteen below; you sprint to the shanty fire before your trousers freeze into stove-pipes!"],"known":["Good seeing you again! Tell Angus we have twenty fresh cold blocks ready whenever his boat lands."],"trouble":["Broke two triangular files trying to dress a saw-tooth that hit a frozen gravel pebble in February.","A bold red squirrel moved straight into our dry sawdust bin and refuses to pay rent."],"about":["A mile south-southeast across the shoals you can see old timber cribs sticking out of the water where log-booms used to tie.","The painter over on Ochre Ledge rowed past last week asking if we had a blue bucket he could sketch; Papa offered him a block of ice instead."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"tin-peddler-turnout",
 size:"camp",
 kind:"Peddler’s turnout",
 on:"road",
 name:"Tinker’s Turnout",
 x:-30662.42,
 z:764.9,
 yaw:1.61332,
 r:15,
 text:"A bright painted peddler’s cart unhitched beside a flat roadside turnout between Reed-Hold and Tusk Water, festooned with gleaming copper kettles, brass ladles, lanterns, and spice pots.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Peddler’s Tent","paint":9203278,"seed":90}
 ],
 props:[
  {"id":"cart","type":"cart","x":3,"z":2,"a":-0.3},
  {"id":"kettle","type":"kettle","x":-1,"z":5,"a":0},
  {"id":"fire","type":"fire","x":-2,"z":2,"a":0},
  {"id":"wares","type":"crates","x":6,"z":-1,"a":0.2},
  {"type":"lantern","x":2,"z":0,"a":0},
  {"id":"tinbench","type":"bench","x":-5,"z":2,"a":0.1}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 beasts:[
  {"kind":"horse","x":-6,"z":0,"n":1}
 ],
 finds:[
  {"id":"peddler-box","x":6,"z":0,"y":0.5,"label":"Browse the peddler’s odd-lots crate","text":"Under a tangle of copper wire and copper spoons sit a sharp pocket-tool set and a fresh bottle of lamp oil.","give":{"tools":1,"oil":2}}
 ],
 people:[
  {"id":"solomon","name":"Solomon Bercovitch","sex":"m","age":51,"craft":"copper peddler","looks":"neat dark waistcoat, steel spectacles, twinkling bargaining eyes","temper":"shrewd","day":[[7,"cart","polishes copper"],[10,"wares","sorts stock"],[13,"fire","drinks tea"],[15,"cart","haggles trade"],[19,"fire","counts ledger"],[22,"tent"]],"home":"tent","trade":{"sells":{"tools":3,"peg":4,"oil":4,"grease":3,"cloth":3,"ink":2,"sugar":3},"buys":{"pelt":5,"furs":4,"garnet":4,"soapstone":4,"ore":4}},"lines":{"hello":["Step right up! Tinware, lamp oil, stout pegs, tools, and fair coin for clean pelts or garnets!","Folks hear my rattling cart half a mile off! Every farm wife already waits by the gate with eggs.","Thirty years peddling from the eastern pass to the French River, and I never sold a leaky kettle twice."],"again":["Need tools, ink, or lamp oil? Cheaper than rowing to the northern mines, and waiting right here on the road!","If you bring clean mink pelts or bright pink garnet rock I will give you better value than any town store."],"evening":["I wipe every copper pot dry with oiled flannel at sundown so road mist never dulls the shine."],"rain":["Good oiled canvas covers the dry-goods boxes; rain only rinses the road dust off my copper pails!"],"winter":["In January I swap the cart wheels for ash runners, hang sleigh bells on my mare, and trade right across the frozen lake roads."],"known":["Aha, my favorite steady customer! For you I open the bottom drawer with the best steel tools."],"trouble":["Hit a washout by Haircut Stump and lost six copper whistles; the frogs will start a brass band tonight.","Davey traded a copper skillet for three turnips and a “lucky” horseshoe made of bent wire."],"about":["I passed poor Thomas McBride’s family camped east of Reed-Hold with a split wagon wheel; gave his little girl a bright copper whistle to cheer her up.","Just down the road from us stands Haircut Stump, where bush teamsters nailed a cracked mirror to a pine so they can shave before hitting Tusk Water."]},"people":"human"},
  {"id":"davey","name":"Davey Bercovitch","sex":"m","age":17,"trade":"peddler’s helper","looks":"oversized cloth cap, brass bell on belt, quick cheerful energy","temper":"eager","day":[[6,"wares","polishes copper"],[10,"cart","checks springs"],[12,"tinbench","eats stew"],[15,"wares","solders spouts"],[18,"fire","whistles"],[21,"tent"]],"home":"tent","lines":{"hello":["Uncle says a real peddler knows every pothole, barking dog, and good pie-maker on the road!","Look at how the kettles swing on leather loops instead of iron wire so they clink polite instead of denting!","My job is brushing Bella, shining copper, and never trading good copper for bent wire horseshoes again."],"again":["Want to test a copper whistle? Uncle still has four left after the washout!","Rolling south to Granite Bench at dawn; quarrymen always need fresh boot-grease and tobacco pots."],"evening":["At dusk I curry Bella down and feed her bruised oats while Uncle balances his little leather pocket-book."],"rain":["Sitting under the cart axle with a wool blanket during a summer thunderstorm beats any leaky shanty roof, long as Bella stays still."],"winter":["Sleigh bells in winter sound ten times finer than rattling pots in July!"],"known":["Good to see you back! Need oil, pegs, or fine cloth for the road?"],"trouble":["Bella stepped straight on my lunch parcel while I was tying a bucket to the rear rail.","Uncle caught me reading adventure dime-novels inside the dry-goods crate instead of sorting nails."],"about":["Right up the road sits Runaway-Ox Collar, where somebody nailed a chewed wooden yoke and an apology note to a birch tree!","Further south toward Tusk Water there is a giant boulder with seven broken iron wedges stuck in it; says “Rock 7, Men 0” painted right across the face."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"red-creek-trappers",
 size:"camp",
 kind:"Trappers’ camp",
 on:"bush",
 name:"Red-Creek Trappers",
 x:-22582.78,
 z:7054.62,
 yaw:-0.04442,
 r:16,
 text:"A spruce-bough lean-to tucked in a south-west hollow, ringed with cedar fur-stretchers and smelling of woodsmoke, beaver castoreum, and wet hound.",
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-4,"a":0,"name":"Trappers’ Lean-To","paint":6508603,"seed":71,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"type":"kettle","x":1,"z":3,"a":0},
  {"id":"racks","type":"hides","x":-6,"z":0,"a":0.4},
  {"type":"trap","x":6,"z":2,"a":-0.3},
  {"type":"woodpile","x":-7,"z":-5,"a":0.8},
  {"type":"crates","x":5,"z":-4,"a":0.2},
  {"type":"lantern","x":2,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,14,1.2],
  [-6,0,6,2,1]
 ],
 beasts:[
  {"kind":"dog","x":3,"z":5,"n":1}
 ],
 finds:[
  {"id":"trap-tin","x":5,"z":-4,"y":0.7,"label":"Check the greased trapper’s copper","text":"Wrapped in tallow rags sit two clean steel snares and a bundle of dried venison.","give":{"snare":2,"meat":2}}
 ],
 people:[
  {"id":"raoul","name":"Raoul Picard","sex":"m","age":46,"role":"trapper","looks":"marten-fur cap with loose earflaps, scarred thumb, quiet amber eyes","temper":"dry","day":[[5,"racks","scrapes mink pelts"],[10,"fire","boils pine tea"],[15,"leanto","oils steel traps"],[19,"fire","feeds the hound"],[22,"home"]],"home":"leanto","trade":{"sells":{"furs":5,"hide":5,"pelt":7,"snare":4},"buys":{"ammo":4,"bannock":3}},"lines":{"hello":["Step around the iron springs on the left unless you fancy hopping back to Narrow Port on one ankle.","Fergus and I split forty miles of creek line and still argue nightly over whose turn it is to scrub the maudit pot.","Mink tracks run thick down red creek south of here, and a cow moose has browsed the alder bend all week."],"again":["Quiet boots on you. Half the town folk sound like a runaway coal cart in dry leaves.","Need prime furs or clean snares? Cash or dry tinder, either suits me."],"evening":["Hound curls against my feet and the coals glow red till frost. Better roof than any hotel."],"rain":["Spruce bark sheds a three-day pour if you lay the lap facing north. Learn that once, sleep dry forever."],"winter":["Best pelts come in January when the cold makes the underfur thick as butter."],"known":["Good bush sense. My hound did not even raise his hackles when you stepped out of the cedars."],"trouble":["You walked into a trapper’s fire with iron out? Foolish move.","Back into the bush, stranger!"],"about":["Benoît Proulx over at Pike’s Narrows trades me waxed twine for mink tails every October.","Gideon Hart at the bark yard pays honest silver for moose hide without pinching the scale."]},"people":"orc"},
  {"id":"fergus","name":"Fergus Bain","sex":"m","age":51,"role":"trapper","looks":"bushy red-grey beard, wool tartan scarf, cedar stretcher over his knee","temper":"cantankerous","day":[[6,"fire","fries salt pork"],[10,"racks","trims cedar stretchers"],[15,"fire","mends moccasins"],[19,"leanto","argues with Raoul"],[22,"home"]],"home":"leanto","lines":{"hello":["I washed the kettle Monday and Wednesday, and Raoul says boiling tea counts as rinsing! Pure slander!","A mink stretcher has to taper smooth as a fiddle neck, or Still Water buyers dock you twenty crowns a pelt.","Mind the hound’s tail; he has been dreaming of raccoons all morning and kicks like a foal."],"again":["Brought dry bannock or just more unsolicited advice? Either way, sit by the coals.","South-west ridge holds wild blueberries big as marbles once July warms the granite."],"evening":["Two pipes of strong tobacco and an argument about who heard the owl first. Simple life."],"rain":["Wet moccasins stretch two sizes and shrink three by the fire. Never set them closer than a span to the blaze."],"winter":["Snowshoes beat boots by three miles an hour once the swamp drifts level."],"known":["Bring us fresh oatcakes next time you pass a store and Raoul might actually forgive my snoring."],"trouble":["Drop that before I test my skinning knife on your coat buttons!","Clear off our fire!"],"about":["Those two cousins running the copper still further east leave us a jar of clear drop every Christmas. Finest neighbours in the woods.","Dougal McTavish can track a hare across bare granite."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"nickel-prospectors",
 size:"camp",
 kind:"Prospectors’ camp",
 on:"bush",
 name:"Nickel-Vein Prospectors",
 x:-22897.24,
 z:-3827.86,
 yaw:-1.55963,
 r:16,
 text:"A canvas wedge tent and a rough rock-sorting lean-to crouch beside rust-stained outcrops north-west of Still Water, littered with hammered ore chunks and loud arguments over northern assayers’ fees.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Assay Tent","paint":13616558,"seed":72,"open":true},
  {"id":"leanto","type":"leanto","x":7,"z":-3,"a":-0.4,"name":"Core Shed","paint":7232841,"seed":73,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":1,"z":3,"a":0},
  {"id":"samples","type":"stones","x":-2,"z":6,"a":0},
  {"type":"crates","x":6,"z":4,"a":0.3},
  {"type":"barrels","x":-7,"z":2,"a":0},
  {"type":"woodpile","x":8,"z":-7,"a":1.1},
  {"type":"lantern","x":0,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,14,1.2],
  [-5,4,6,4,1]
 ],
 beasts:[],
 finds:[
  {"id":"ore-sack","x":-2,"z":6,"y":0.6,"label":"Check the numbered ore-sample sack","text":"A stamped canvas sample bag holds two rust-heavy lumps of rich nickel ore and a scrawled note: DO NOT TELL THE CAPITAL YET.","give":{"nickel":2,"ore":2}}
 ],
 people:[
  {"id":"rufus","name":"Rufus Pettigrew","sex":"m","age":49,"role":"prospector","looks":"geologist’s pick hooked through his belt, magnifying glass on twine, rust dust on his cheeks","temper":"excitable","day":[[6,[-4,4],"chips rust-red ore"],[11,"tent","writes assay notes"],[15,[-4,4],"argues with Giacomo"],[19,[-1.5,3],"heats beans"],[22,"home"]],"home":"tent","trade":{"sells":{"nickel":9,"ore":4,"stone":2,"wedge":4},"buys":{"food":3,"tools":7,"ammo":4}},"lines":{"hello":["See that bronze glint? Chalcopyrite off the northern mines basin! Giacomo calls it fool’s iron; he’s blind as a mole!","Keep your compass three feet back from that boulder or the needle swings thirty degrees west. That’s ore!","We need a long pry bar, clean wedges and someone who can keep quiet about our strike. The brokers at Hammer Point have ears like hunting dogs."],"again":["Still keeping our ridge quiet? Good. Let the big syndicates chase moss further east.","Bring me steel wedges any time; this northern granite eats soft iron like cheese."],"evening":["Staring at ore chips by lantern light makes every speck glitter like a sovereign. Dangerous habit."],"rain":["Rain washes the dust off a rock face and shows every rust vein clear as paint. Best prospecting weather there is."],"winter":["Frozen rock shatters clean under a sledge, though you lose half your toes waiting for the blast smoke to clear."],"known":["Trustworthy tongue on you. I set aside two clean lumps of high-grade nickel if you are buying."],"trouble":["Claim-jumper! Grab the hammers, boys!","Step off our staked ledge!"],"about":["Nels Lindholm swings a four-pound drill hammer all morning without sweating a drop. Quiet Swede, worth ten clerks.","Tomaso down at Boompoint pays top silver for our nickel ore to make tool steel."]},"people":"dwarf"},
  {"id":"giacomo","name":"Giacomo Rossi","sex":"m","age":37,"role":"miner","looks":"muscular arms, red bandana round his throat, powdered rock on his lashes","temper":"skeptical","day":[[6,[-2,5],"splits test boulders"],[11,"fire","boils dark coffee"],[14,"leanto","sorts rock cores"],[19,[1.8,3],"plays cards with Nels"],[22,"home"]],"home":"tent","lines":{"hello":["Every red stone Rufus finds is worth a million till the assay lands! Still, this vein is heavy enough to dig.","Cousin Tomaso at Boompoint said dig deeper if rock turns green-white after rain. It turned green Tuesday.","Drink a cup of my coffee before you leave. It floats a horse-nail."],"again":["Hands still bruised from granite, pockets still hopeful. Prospector’s life.","See a boy in a straw hat sneaking behind our spruces? Tell him his father Wilfrid wants his turnips weeded."],"evening":["One pot of black coffee, three cracked jokes, and sleep hard on hemlock boughs."],"rain":["Tent leaks straight onto Rufus’s maps whenever the wind backs north-west. He blames me for pitching it crooked."],"winter":["We pack our sample sacks out to Still Water on toboggans once the bog freezes."],"known":["Good friend to have on a lonely ridge. Take a sip of real espresso-strong boil before you walk out."],"trouble":["You try stealing our ore and you meet a six-pound drill hammer!","Get out of camp!"],"about":["Lorenzo De Luca up on the high road grade worked the copper cuts with me before coming to Nipissing.","Rufus talks like a promoter, yet he splits every fair dime three ways without cheating a penny."]},"people":"dwarf"},
  {"id":"nels","name":"Nels Lindholm","sex":"m","age":44,"role":"driller","looks":"broad blond beard, heavy iron drill-steel across his lap, calm grey eyes","temper":"quiet","day":[[6,[-5,2],"turns hand-drills"],[11,"leanto","sharpens steel bits"],[15,[-5,2],"sets wedge cracks"],[19,[0,5],"smokes quietly"],[22,"home"]],"home":"tent","lines":{"hello":["Strike, turn a quarter, strike, turn a quarter. Eighteen inches in black granite by lunch if nobody talks.","Rufus shouts, Giacomo laughs, the rock stays quiet until the wedge bites. I side with the rock.","Good vein runs north-east under the moss. Worth another month of beans."],"again":["Still solid ground under your boots. Good.","Keep clear when we fire a test plug; granite chips fly two hundred yards."],"evening":["Hands quiet by the coals. Fire says enough without me adding words."],"rain":["Wet steel slips in bare palms. Wrap the shank in dry burlap."],"winter":["Snow hides loose rock, so I mark our pit corners with eight-foot peeled birch poles."],"known":["Quiet traveller. Always room by my fire."],"trouble":["Drop the weapon now.","Move off our claim."],"about":["Ole Nystrom out on Goose Reef is from the next valley back home in Sweden. Stubborn as granite, both of us.","Those loggers further north cut clean pine for our crib timbers."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"level-surveyors",
 size:"camp",
 kind:"Hydrographic camp",
 on:"shore",
 name:"Level-Book Surveyors",
 x:-19240,
 z:-8040,
 yaw:4.97,
 r:16,
 text:"A neat canvas A-tent and brass levelling tripod stand beside the north-shore marsh edge, where two hydrographic chainmen log spring flood marks in hip boots.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Bench-Mark Tent","paint":13945781,"seed":74,"open":true}
 ],
 props:[
  {"id":"tripod","type":"telescope","x":3,"z":6,"a":0},
  {"id":"canoe","type":"canoe","x":5,"z":12,"a":-0.4},
  {"id":"fire","type":"fire","x":-1,"z":2,"a":0},
  {"type":"table","x":-5,"z":3,"a":0.2},
  {"type":"crates","x":6,"z":-3,"a":0},
  {"type":"sign","x":0,"z":10,"a":0},
  {"type":"lantern","x":-3,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,26,1.2],
  [-4,2,5,6,1]
 ],
 beasts:[],
 finds:[
  {"id":"level-book","x":-5,"z":3,"y":0.8,"label":"Read the oilskin bench-mark table","text":"Pinned beside a water-level table sits a spare bottle of waterproof black ink and two silver coins tucked under the brass paperweight.","give":{"gold":2,"ink":1}}
 ],
 people:[
  {"id":"percival","name":"Percival Finch","sex":"m","age":31,"role":"hydrographer","looks":"mud-caked leather hip boots, brass plumb-line in his coat, neat wire spectacles","temper":"prim","day":[[6,"tripod","reads marsh water gauges"],[11,"tent","logs elevation tables"],[15,"canoe","sounds shallow bays"],[19,"fire","dries his wool socks"],[22,"home"]],"home":"tent","lines":{"hello":["Six-forty-three point four feet above sea level! Clara laughs at decimals till spring floods her cellar.","Don’t jar the tripod leg! Took Denis twenty minutes driving three birch pegs into clay under this peat.","Left my dry wool socks on Clara’s porch across the bay and regretted it through every reed bed since Monday."],"again":["Look at the little hooks on those high clouds. My old master used to mark them in the margin of his field book. By the fourth bell we’ll have white water all across the bay.","If you row east toward the herbarium camp, tell Dr. Holloway our bench-mark post is ready for her marsh map."],"evening":["Drying two pairs of wet socks on green alder sticks while Denis burns the bacon. Science in the north country."],"rain":["Measuring rain-rise in a downpour is wonderfully accurate and thoroughly miserable."],"winter":["Ice-level readings are far tidier; the lake actually holds still for ten seconds."],"known":["Good steady footsteps! You walked clear round my tripod without bumping a single brass thumbscrew."],"trouble":["Good heavens, put that away! Those are Crown instruments!","Denis! Grab an oar!"],"about":["Major Reid south of the bay thinks hydrography is easy because water is flat. Let him try levelling through six-foot cattails in a crosswind.","Denis Caron knows every hidden mudbar from Chalk Hive to Lamp by the tilt of the reeds."]},"people":"human"},
  {"id":"denis","name":"Denis Caron","sex":"m","age":27,"role":"rodman","looks":"rolled wool trousers, red-and-white stadia rod, perpetual easy grin","temper":"cheerful","day":[[6,"canoe","paddles soundings"],[10,"tripod","holds stadia rod in marsh"],[15,"fire","fries pickerel"],[19,"tent","patches leather boots"],[22,"home"]],"home":"tent","lines":{"hello":["My job is standing waist-deep in marsh holding a striped pole while Percival yells from dry ground. Maudit Percival.","Fresh pickerel sizzling in the pan if you want a bite before heading along the Chalk Hive shore.","Mind the soft peat thirty yards east of our canoe; looks like grass right until it swallows your boot whole."],"again":["Still dry above the ankles? You beat my weekly record already.","Saw a great blue heron stand beside my striped pole for ten minutes yesterday thinking it was his taller cousin."],"evening":["Pickerel bones in the fire, boots steaming by the coals. Beats clerking in Crown Shore."],"rain":["When you spend all morning wet to the ribs, rain is just free rinsing."],"winter":["I trap muskrat along this exact reed line once the snow locks the swamp solid."],"known":["Always happy to share a warm fire and a clean bearing across the bay!"],"trouble":["Drop your iron, stranger, or fourteen feet of maple stadia-rod will measure your ribs!","Back off the camp!"],"about":["Clovis Verret up the road lets us dry our linen notebooks beside his mill chimney whenever we get swamped.","Percival acts stiff until you hand him a frying pan of fried perch, then he talks faster than a fairground barker."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"birch-painters",
 size:"camp",
 kind:"Painters’ island camp",
 on:"island",
 name:"The Birch-Bark Painters",
 x:-20920,
 z:385,
 yaw:3.14,
 r:15,
 text:"Two wooden sketching easels face the white-pine horizon on a sheltered West Bay island, beside a bright canvas tent surrounded by empty sardine pots and turpentine-smelling rags.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-5,"a":0,"name":"Painters’ Canvas Tent","paint":14669246,"seed":75,"open":true}
 ],
 props:[
  {"id":"easel1","type":"easel","x":-5,"z":4,"a":0.3},
  {"id":"easel2","type":"easel","x":5,"z":4,"a":-0.3},
  {"id":"canoe","type":"canoe","x":0,"z":12,"a":0.2},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"crates","x":-6,"z":-2,"a":0},
  {"type":"crates","x":4,"z":2,"a":-0.3},
  {"type":"woodpile","x":-4,"z":0,"a":0.4},
  {"type":"table","x":5,"z":-2,"a":0},
  {"type":"lantern","x":2,"z":-2,"a":0}
 ],
 paths:[
  [0,-5,0,15,1.2],
  [-5,4,5,4,1]
 ],
 beasts:[],
 finds:[
  {"id":"paint-box","x":5,"z":-2,"y":0.8,"label":"Inspect the copper watercolour box","text":"Beside half-squeezed tubes of Prussian blue sits a tiny folded sketch of Still Water in rain and three silver coins left for the grocery skiff.","give":{"gold":3,"ink":1}}
 ],
 people:[
  {"id":"evelyn","name":"Evelyn Halstead","sex":"f","age":33,"role":"landscape painter","looks":"cobalt paint streak across her cheekbone, broad linen smock, bundle of sable brushes","temper":"absorbed","day":[[6,"easel1","paints sunrise light"],[11,"fire","heats tinned sardines"],[14,"easel1","studies wind on white pines"],[19,"tent","cleans brushes in turpentine"],[22,"home"]],"home":"tent","trade":{"sells":{"ink":3,"cloth":5},"buys":{"food":3,"bannock":3,"berries":3,"oatcakes":4}},"lines":{"hello":["Freeze! Wind just bent that red pine into a copper cloud and I’ve forty seconds before the light dies!","Crown Shore critics think the north is flat green mud. Wait till they see West Bay granite after a west squall.","Walter forgot flour and packed forty-two pots of Norwegian sardines. Bring fresh bannock and I pay city rates."],"again":["Mind the wet canvases propped on the spruce trunk; a red squirrel already left cobalt paw-prints across my sky.","The blue past Pike’s Narrows is nothing like the blue off Hammer Point. Nobody believes me till they row both."],"evening":["Gold water, violet islands, and twenty mosquitoes dying heroically inside my yellow ochre."],"rain":["Rain turns the pine needles dark iron-green and makes the wet granite shine like silver plate. I paint under an oilskin umbrella!"],"winter":["We are staying until the first October frost turns the maples scarlet, then catching the last barge before our oil paint turns to lard."],"known":["Fresh camp bread! You have rescued two artists from turning permanently into salted herring."],"trouble":["Good lord, do not slash the canvases! Take the sardine pots instead!","Walter! Fetch the canoe paddle!"],"about":["Harriet Vance at the survey base calls our work romantic nonsense, yet she borrowed half my cobalt tube last week.","Émilie Beaudoin sold us maple sugar cakes that kept us painting three hours past lunch."]},"people":"elf"},
  {"id":"walter","name":"Walter Broom","sex":"m","age":36,"role":"landscape painter","looks":"wire spectacles perched low, stained tweed waistcoat, sardine key on a string","temper":"dreamy","day":[[7,"easel2","sketches charcoal clouds"],[11,[-2.6,10.5],"watches loons"],[14,"easel2","paints lake chop"],[19,"fire","opens another sardine copper"],[22,"home"]],"home":"tent","lines":{"hello":["Sardines are compact, waterproof, and require zero culinary philosophy! Evelyn simply lacks maritime discipline.","Look at the shadow under that cedar ledge. Not black at all, pure deep indigo mixed with burnt sienna.","Our canoe leaks a tablespoon every ten minutes, which keeps our crossings brisk and purposeful."],"again":["Have you noticed how West Bay changes colour three times between breakfast and noon?","Watch where you set your boots; I left my palette flat on that mossy ledge to dry."],"evening":["Nothing beats watching the lamps blink awake across the water at Still Water while the kettle hums."],"rain":["I painted three sketches inside the tent doorway this morning. Mostly wet boots and steam."],"winter":["If we stay till snow flies, I shall finally figure out how to paint white snow without using white paint."],"known":["Bless you for real provisions! Evelyn actually stopped glaring at my sardine pyramid!"],"trouble":["I say! Put that ghastly thing away! We are harmless painters!","Stay clear of the easels!"],"about":["Jamie McRae at the ferry landing rowed past twice offering to tow our leaky canoe for a quarter. Polite boy.","A strange fellow in a dark skiff slipped past our cove at two in the morning with two heavy oak barrels. Made a marvellous silhouette."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"pine-shanty",
 size:"camp",
 kind:"Logging camp",
 on:"bush",
 name:"White-Pine Shanty Gang",
 x:-22107.51,
 z:-10317.26,
 yaw:1.50049,
 r:18,
 text:"Five shantymen work a virgin white-pine stand north-west of Cache Bay, camped beside a bark-roofed lean-to and a wide canvas bunk tent around a cast-iron pea-soup kettle.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":-6,"z":-6,"a":0.2,"name":"Shanty Bunk Tent","paint":13156006,"seed":76,"open":true},
  {"id":"leanto","type":"leanto","x":8,"z":-4,"a":-0.4,"name":"Cook & Tool Lean-To","paint":6705468,"seed":77,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":2,"z":3,"a":0},
  {"id":"kettle","type":"kettle","x":2,"z":5,"a":0},
  {"id":"skid","type":"woodpile","x":-8,"z":6,"a":0.3},
  {"id":"sledge","type":"sledge","x":8,"z":6,"a":-0.4},
  {"id":"sawhorse","type":"sawhorse","x":-2,"z":10,"a":0.1},
  {"id":"grindstone","type":"grindstone","x":6,"z":1,"a":0},
  {"type":"crates","x":4,"z":9,"a":-0.2},
  {"type":"bench","x":4,"z":2,"a":-0.6},
  {"type":"barrels","x":10,"z":-8,"a":0},
  {"type":"lantern","x":0,"z":-1,"a":0},
  {"type":"lantern","x":-5,"z":7,"a":0}
 ],
 paths:[
  [0,-6,0,22,2.4],
  [-6,6,8,6,1.4]
 ],
 beasts:[
  {"kind":"horse","x":-12,"z":-2,"n":2}
 ],
 finds:[
  {"id":"shanty-wedge","x":-8,"z":6,"y":0.8,"label":"Check the notched white-pine skid","text":"Driven half into a butt-log sits a clean forged iron splitting wedge and a copper tobacco box holding three coins.","give":{"gold":3,"wedge":1,"wood":3}}
 ],
 people:[
  {"id":"alphonse","name":"Alphonse Royer","sex":"m","age":48,"role":"shanty foreman","days":[34,25],"looks":"red-checked mackinaw shirt, massive forearms, pine pitch on his thumb","temper":"booming","day":[[5,[-6,6],"marks felling cuts"],[10,"sawhorse","checks crosscut teeth"],[15,[-6,6],"tallies white pine"],[19,[0,3],"eats pea soup"],[22,"home"]],"home":"bigtent","trade":{"sells":{"wood":2,"maple":6,"wedge":4},"buys":{"peasoup":4,"bannock":3,"salve":5}},"lines":{"hello":["Forty-inch clear white pine, straight as a steeple! Callum pays double, and Jean-Luc, câlisse, he still docks me for the bark!","Grab a copper plate if you’re hungry, just mind shanty law: shut your mouth at the kettle while the boys eat!","Watch the widow-makers up in the crowns when the north wind starts howling, ostie!"],"again":["Good legs on you coming this deep off the north road, mon homme! Most folks never leave the wagon ruts.","Need split pine or dry hard maple? Take what your pack holds, ça me fait plaisir."],"evening":["Wet wool socks ten deep over the fire-pole and four languages snoring under one canvas roof, ciboire."],"rain":["Rain keeps the bush safe from fire, sure, but she softens the skid trail till the horses swear in French."],"winter":["Wait till December when it makes cold and we ice the haul-road; two horses pull twelve tons straight to the Sturgeon!"],"known":["Solid bush traveller. Any time you pass our hollow, there is a clean ladle waiting."],"trouble":["Five shantymen with sharp crosscuts and double-bits, tabarnac! Rethink your afternoon!","Get off our skidway, crisse!"],"about":["Mikko Laine can drop a hundred-foot pine straight onto a copper cup driven in the moss. Never misses by two inches.","Those cousins at the sugar bush south-east of here bring us fresh maple cakes every April."]},"people":"orc"},
  {"id":"mikko","name":"Mikko Laine","sex":"m","age":36,"role":"feller","looks":"razor-honed double-bit axe, wool cap pulled low, calm steady blue eyes","temper":"laconic","day":[[5,[-9,7],"notches big pine"],[11,"grindstone","hones axe edge"],[14,[-9,7],"bucks crown limbs"],[19,[2,1.2],"whittles birch spoon"],[22,"home"]],"home":"bigtent","lines":{"hello":["Read the lean, read the wind, cut the notch clean. A tree falls where you tell it, never where it argues.","A dull axe tires twice and slips thrice. Ten minutes on the wet stone saves a hospital trip to Sturgeon’s Gate.","Stand uphill when a big pine starts talking. Never downhill."],"again":["Good blade today. Pine splits sweet in cool air.","Spotted a pair of wolves crossing the beaver ditch west of here before sunrise."],"evening":["Quiet fire, warm wool, clean edge wrapped in oiled burlap."],"rain":["Wet hickory handles turn slippery unless you rub a pinch of dry spruce gum across the grip."],"winter":["Frost makes timber ring like glass. Best felling weather on earth."],"known":["You walk quiet in timber. Good habit."],"trouble":["Move away from the camp.","Put that steel down."],"about":["Toivo Koskinen down at Boompoint files our six-foot crosscuts better than any workshop in Hamilton.","Hughie pulls the far end of my crosscut smooth and never rides the blade."]},"people":"orc"},
  {"id":"pat","name":"Pat Kelly","sex":"m","age":43,"role":"camp teamster","looks":"mud-streaked leather leggings, coil of skidding chain, crooked grin","temper":"wry","day":[[6,"bigtent","harnesses the greys"],[10,[-6.5,6.5],"hauls butt-logs"],[15,"sledge","mends runner bolts"],[19,[4.2,3],"tells loud jokes"],[22,"home"]],"home":"bigtent","lines":{"hello":["My greys haul five-ton pine butts through mud that stalls wagons, just for clean oats and polite talk.","Never stand inside the bight of a tight skidding chain unless you want to learn flying without Hobb’s balloon.","Alphonse yells louder than the saw, then slips extra sugar lumps to my team when he thinks nobody is looking."],"again":["Still intact? Good, the mudhole west of our trail claimed two boots last Thursday.","Mind the loose iron bolt on the sledge runner; I am hammering a fresh key into it after tea."],"evening":["Horses rubbed down with dry straw, chains hung clear of frost. My work ends an hour after the fellers."],"rain":["Wet clay turns a skidway into soap. Great fun if you enjoy watching logs slide sideways."],"winter":["Snow season is teamster heaven once the water-tank freezes the ruts into blue glass."],"known":["Always glad to see a traveller who knows better than to walk behind a working mare."],"trouble":["Drop that or my boys will skid you straight back to Lamp!","Move along, quick!"],"about":["Marcel Lefebvre down at Boompoint runs the only team on the north shore that can match my greys.","Léo Girard makes pea soup thick enough to caulk a barge."]},"people":"orc"},
  {"id":"leo","name":"Léo Girard","sex":"m","age":24,"role":"shanty cookee","looks":"flour-dusted apron over plaid flannel, copper horn, soot smear on his nose","temper":"eager","day":[[4,"fire","lights breakfast blaze"],[8,"kettle","simmers pea soup"],[13,"leanto","bakes sourdough bannock"],[17,"kettle","blows supper horn"],[21,"home"]],"home":"leanto","lines":{"hello":["Four AM I break ice, eight AM I stir forty pounds of peas, and heavy bread gets five giant men staring silent!","Take a warm biscuit off the Dutch oven lid before Hughie wakes up from his break and inhales all six.","Mother in Three Carts taught me to drop a spruce tip in the kettle when salt pork gets tired. Works every time."],"again":["Smell that crust? Not a single burnt bottom all week!","If you pass Rivière-aux-Joncs, tell Solange I need two sacks of raisins before Christmas."],"evening":["Dishwater dumped far downwind so bears visit the creek instead of my pantry barrel."],"rain":["Keeping dry birch under the lean-to tarp is the whole secret to peaceful logging camps."],"winter":["Frozen potatoes bounce like cannonballs till you thaw them slow in cold water."],"known":["You actually praised my sourdough! Alphonse only grunts twice when it is good!"],"trouble":["Whoa! Put that away! Alphonse! Mikko!","Leave my stove alone!"],"about":["Bridget Muldoon at Boompoint showed me how to keep a sourdough starter alive at twenty below.","Hughie plays the Jew’s harp every Saturday night until Pat throws a dry boot at him."]},"people":"orc"},
  {"id":"hughie","name":"Hughie MacKinnon","sex":"m","age":32,"role":"sawyer","looks":"broad shoulders, six-foot crosscut over his back, missing one front tooth","temper":"cheerful","day":[[6,"sawhorse","sets raker teeth"],[10,[-9.5,6.5],"pulls crosscut with Mikko"],[15,[-8,8.5],"wedges kerf cuts"],[19,[2,6.5],"plays Jew’s harp"],[22,"home"]],"home":"bigtent","lines":{"hello":["Never push a two-man crosscut! Pull smooth when your partner yields, or Mikko glares hard enough to freeze soup!","We bucked eighteen big sticks before noon and barely broke a sweat. Course, Léo’s pea soup helped.","Lost my front tooth to a snapped maple branch in ninety-one, which left a neat notch for whistling."],"again":["Hands steady today? Ever pulled a misery-whip through a forty-inch white pine?","There is an old abandoned beaver ditch half a mile west of us where a trapper dropped his copper box."],"evening":["Two tunes on the Jew’s harp after supper and everybody forgets their sore backs."],"rain":["Pitch on the saw blade cleans right off with a rag dipped in kerosene."],"winter":["Cold air keeps you pulling brisk just to stay warm in your wool vest."],"known":["Good company by a bush fire! Stay for a tune if your boots need drying."],"trouble":["Five big fellers against one? Bad arithmetic, friend!","Drop it now!"],"about":["Alphonse can spot rot inside a standing tree just by rapping the bark with his axe-poll.","Pat talks to his grey mares cleaner than he talks to the parish priest."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"railway-navvies",
 size:"camp",
 kind:"Wagon road navvy camp",
 on:"road",
 name:"The King’s Road Crew",
 x:-14542.52,
 z:-12336.19,
 yaw:0.13255,
 r:18,
 text:"Two weathered canvas gang-tents sit beside stacked cedar wagon road ties and iron spike-kegs along the north road, where four Italian and Irish track-layers wait out a delayed wage-cart.",
 buildings:[
  {"id":"tent1","type":"tent","x":-6,"z":-5,"a":0.2,"name":"Foreman’s Tent","paint":13353387,"seed":78,"open":true},
  {"id":"tent2","type":"tent","x":7,"z":-4,"a":-0.3,"name":"Crew Tent","paint":12761251,"seed":79,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"id":"ties","type":"woodpile","x":-8,"z":6,"a":0.1},
  {"type":"crates","x":7,"z":5,"a":-0.2},
  {"type":"barrels","x":9,"z":1,"a":0},
  {"type":"cart","x":-10,"z":-2,"a":0.4},
  {"type":"kettle","x":1,"z":4,"a":0},
  {"type":"sign","x":4,"z":12,"a":0},
  {"type":"lantern","x":-2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,34,1.4],
  [-6,5,7,5,1.1]
 ],
 beasts:[],
 finds:[
  {"id":"spike-keg","x":7,"z":5,"y":0.7,"label":"Check the open iron spike-keg","text":"Beneath a burlap sack of wrought track spikes sit two steel billets and a folded petition from the northern mines.","give":{"bar":2,"wedge":1}}
 ],
 people:[
  {"id":"lorenzo","name":"Lorenzo De Luca","sex":"m","age":40,"role":"gang foreman","looks":"heavy black wool vest, brass pocket-watch, sledgehammer calluses on both thumbs","temper":"fierce","day":[[6,[-6,4],"counts cedar ties"],[10,[-1.5,2],"writes wage tallies"],[15,[-6,4],"checks spike kegs"],[19,"tent1","cooks polenta"],[22,"home"]],"home":"tent1","trade":{"sells":{"bar":5,"wedge":4,"tools":7,"wood":2},"buys":{"food":3,"peasoup":4,"tourtiere":6}},"lines":{"hello":["Three weeks laying planks in muskeg and the contractor says our road is a foot short. It was there last night. He can go down and measure it himself.","My pal Tomaso hammers copper kettles at Boompoint for his wages. Once we collect here, I’m buying land and planting garlic. He’s promised me the first pot.","Sit on a dry cedar tie if your feet ache. Just watch the tar; sun melts it soft by noon."],"again":["News from the south shore? Heard a city chronicler bolted into the cedar swamp with a crooked ledger.","We still have spare iron wedges and steel billets if you need honest metal."],"evening":["Polenta bubbling in the black pot and Sean singing loud enough to wake the frogs in Cache Bay."],"rain":["Rain washes the ballast clean and turns our ditch into a canal. Still beats setting stones in a blizzard."],"winter":["Frozen ballast breaks pick-handles like dry matchsticks. We switch to cutting cedar planks in the bush."],"known":["That bribery ledger proved every crown skimmed off our crew! The inspector paid us full silver this morning!"],"trouble":["Four track-layers with twelve-pound spiking sledges! Think carefully!","Get off our camp!"],"about":["Dario Conti is cousin to Matteo down at the Crown Survey. Both of them measure twice and eat thrice.","Sean Gallagher can drive a six-inch iron spike flush in three swings without bruising the tie."]},"people":"human"},
  {"id":"marco","name":"Marco Ferri","sex":"m","age":28,"role":"spiker","looks":"rolled linen shirt, red kerchief, iron measuring rod across his knees","temper":"lively","day":[[6,[-4,5],"sorts oak pegs"],[10,"ties","marks the edges of the road"],[15,"fire","roasts salted meat"],[19,[3,-2],"plays accordion notes"],[22,"home"]],"home":"tent2","lines":{"hello":["Measure from the wheel rut to the edge of the planks. Four good inches. Any less and the first carter to nod off gets a very close look at the blueberries.","Lorenzo’s right on wages: my boots have no soles and Rivière-aux-Joncs wants silver, not paper promises.","Try lifting one soaked tamarack tie onto your shoulder before you say track work is simple!"],"again":["Sun is warm on the grade today. Makes the cedar smell like a carpenter’s shop.","If you see Évariste the fiddler up the road, tell him I remembered the second half of that tarantella!"],"evening":["My hands ring from the sledge till seven o’clock, then quiet down over hot cornmeal."],"rain":["Wet iron rails throw sparks sideways when a hammer glances. Keep your shins clear."],"winter":["Nothing colder than gripping a steel crowbar at dawn in January."],"known":["Back wages paid to the penny! Tonight we buy tourtière for the whole tent at Honoré’s inn!"],"trouble":["Hey! Put that down before we spike your boots to a cedar tie!","Lorenzo!"],"about":["Sean claims an Irishman can out-swing any Italian, then shares his last dry wool socks when mine tear. Good man.","Dario writes letters home to Naples every Sunday by lantern light."]},"people":"human"},
  {"id":"sean","name":"Sean Gallagher","sex":"m","age":35,"role":"spiker","looks":"thick forearms, battered clay pipe, faded wool braces","temper":"boisterous","day":[[6,[-7,6],"swings spiking maul"],[11,[1.8,2],"boils black tea"],[14,[-7,6],"levers tie stacks"],[19,"fire","sings ballads"],[22,"home"]],"home":"tent2","lines":{"hello":["Three blows sink a spike straight through tamarack! Marco takes four when he’s hungry, though he denies it!","They told us north of Nipissing was flat gravel. Turned out to be moss on bottomless soup and granite walls.","Grab a mug of tea! Strong enough to peel paint off a galley."],"again":["Road south to Lamp is dry past the milestone, though the culvert shakes if you cross fast.","Seen that crooked paymaster? Tell him Sean Gallagher’s holding a clean maul-handle with his name on it."],"evening":["A song, a pipe, and four tired backs leaning against dry cedar planks."],"rain":["Rain washes the dust out of your beard and fills your tea mug for free."],"winter":["Give me minus ten over blackfly June any day of the calendar!"],"known":["Silver in our pockets and the crooked boss hauled before the magistrate! Raise a mug to you!"],"trouble":["Picking a scrap with a high road spiker? Brave and foolish!","Step off the grade!"],"about":["Bridget Muldoon down at Boompoint is from the next county in Ireland. Sends us a loaf of soda bannock whenever a cart passes.","Lorenzo never pockets a penny of his gang’s pay. Rare foreman."]},"people":"human"},
  {"id":"dario","name":"Dario Conti","sex":"m","age":25,"role":"grader","looks":"chalk-marked cap, neatly folded letter paper in his vest, steady dark eyes","temper":"thoughtful","day":[[6,[-3,6],"levels tie beds"],[11,"tent1","checks grade stakes"],[15,[-3,6],"packs gravel ballast"],[19,"tent2","writes letters home"],[22,"home"]],"home":"tent2","lines":{"hello":["Cousin Matteo runs brass chains for Major Reid across the bay. He draws neat lines; I shovel rock under them.","Graded two miles past the marsh without losing a bank to the thaw. The trick is to let the water cross where it wants. It has all spring to argue.","If you are passing Rivière-aux-Joncs, drop a penny stamp by the store for my mother’s letter?"],"again":["Still travelling between the two shores? You see more of Nipissing in a week than we see in a season.","Watch the loose stack of iron fishplates beside the cart; they bite ankles."],"evening":["Writing home by candle flame while the others argue over cards. Keeps Italy close."],"rain":["Gravel packs tighter in rain if you tamp it quick before the clay rises underneath."],"winter":["When frost locks the ballast we head south to the coach yard or cut ties till spring."],"known":["Thank you for bringing us that ledger! I sent half my back wages home to my sister this afternoon."],"trouble":["Keep your weapon away from our tents!","Step back!"],"about":["Lorenzo reads contracts better than the engineers, which is why the contractor tried to hide our sheet.","Marco learns every French tune he hears off the passing hay-wagons."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"upturned-skiff",
 size:"camp",
 kind:"Night fishermen’s camp",
 on:"island",
 name:"Upturned-Skiff Fishermen",
 x:-18145,
 z:-3530,
 yaw:5.5,
 r:15,
 text:"An eighteen-foot cedar skiff lies propped hull-up on forked poles beside a low spruce lean-to on a rocky island south of Hammer Point, hiding salt kegs and tarred night-lines from passing galleys.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-4,"a":0.3,"name":"Driftwood Shelter","paint":6247236,"seed":80,"open":true}
 ],
 props:[
  {"id":"skiff","type":"rowboat","x":4,"z":2,"a":-0.4},
  {"id":"kegs","type":"barrels","x":-2,"z":2,"a":0},
  {"type":"nets","x":5,"z":-4,"a":0.3},
  {"id":"fire","type":"fire","x":0,"z":5,"a":0},
  {"type":"lantern","x":2,"z":1,"a":0},
  {"type":"woodpile","x":-6,"z":2,"a":1.1}
 ],
 paths:[
  [0,-4,0,26,1.2],
  [-4,2,5,2,1]
 ],
 beasts:[],
 finds:[
  {"id":"night-line","x":5,"z":-4,"y":0.6,"label":"Check the tarred sturgeon night-line","text":"Coiled under dry spruce boughs sits a bundle of heavy brass hooks and two smoked whitefish wrapped in oilcloth.","give":{"fish":3,"whitefish":2}}
 ],
 people:[
  {"id":"josaphat","name":"Josaphat Leblanc","sex":"m","age":39,"role":"night fisherman","looks":"slick oilskin coat, darting eyes, Boompoint tarred twine knotted round his wrist","temper":"evasive","day":[[6,"skiff","caulks dark hull planks"],[11,"leanto","sleeps through noon"],[16,[-4,5],"checks salt barrels"],[20,[-1.5,3],"preps night lanterns"],[22,"home"]],"home":"leanto","lines":{"hello":["Easy! Just two boatmen drying nets out of barge wake. Nothing under that hull but damp cedar and salt!","Try living off forty yards of net while Hammer Point merchants squeeze till the bank owns your skiff.","Keep your lantern shaded if you row past our rock after dusk; bright light spooks the big bottom-feeders."],"again":["Back on our shingle? Look, we are only fishing pickerel for our own skillet today, swear on my rudder.","Billy talks too loud when he gets nervous. Pay him no mind."],"evening":["Best hours on West Bay start when the town docks go dark and the wind lies flat."],"rain":["Turned-up skiff keeps two men dry through any squall, provided you remember to plug the garboard drain!"],"winter":["Ice fishing is honest and cold. Nobody checks your mesh size in a snowstorm."],"known":["I’m keeping clean and salting honest nets since we settled with Desjardins. No more midnight borrowing for me."],"trouble":["Whoa! Put that away! We are fishermen, not highwaymen!","Billy, push off the boat!"],"about":["Captain Angus over on Gander Island watches every channel with that brass spyglass like he owns the whole lake.","Léopold Desjardins has oak kegs worth more than my entire skiff."]},"people":"human"},
  {"id":"billy","name":"Billy Crouse","sex":"m","age":26,"role":"net hand","looks":"knitted toque pulled over his ears, nervous twitch, fish scales on his knuckles","temper":"jumpy","day":[[6,"fire","boils bitter coffee"],[11,"skiff","patches hull seams"],[15,[-6,4],"baits set-lines"],[19,[1.8,3],"watches for patrol boats"],[22,"home"]],"home":"leanto","lines":{"hello":["Whoa, not the fishery warden from Lamp, are you? Good! Those oak kegs behind the spruce are strictly turnips!","Josaphat swore nobody saw our skiff pass Gander Island before dawn. I told him Angus Drummond never sleeps!","Never haul a live eighty-pound sturgeon across your lap in a narrow skiff unless you enjoy bruised ribs."],"again":["Still clear out toward Hammer Point? Every barge smoke-plume makes my stomach jump.","Coffee is burnt as usual, take a cup if your hands are cold."],"evening":["Dusk makes every cedar snag look like a constable’s launch. My nerves are shot."],"rain":["Sleeping under an upside-down boat smells like wet cedar and last Tuesday’s pike."],"winter":["I am getting an honest logging job next December. At least pine trees do not call the magistrate."],"known":["Honestly, working straight for Desjardins beats jumping every time a loon laughs in the dark!"],"trouble":["I didn’t steal nothing! Josaphat planned the whole thing!","Don’t hit me!"],"about":["Marguerite Desjardins knows every knot I tie, which is terrifying.","Those painters south of us waved while we slipped past at dawn. Thank heaven they only cared about the clouds."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"deschamps-wagon",
 size:"camp",
 kind:"Family on the move",
 on:"road",
 name:"The Deschamps Wagon",
 x:-16599.81,
 z:2889.92,
 yaw:1.48472,
 r:16,
 text:"A heavy the lower river settler’s wagon sits jacked up beside the Tusk Water road beneath a rigged canvas awning, loaded with apple saplings, kitchen kettles, and a shrouded parlour pump-organ.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Wagon Awning","paint":14208952,"seed":81,"open":true}
 ],
 props:[
  {"id":"wagon","type":"cart","x":4,"z":-2,"a":-0.2},
  {"id":"organ","type":"harp","x":4,"z":-5,"a":0},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"kettle","x":1,"z":4,"a":0},
  {"type":"bench","x":3,"z":5,"a":-0.5},
  {"type":"woodpile","x":-5,"z":7,"a":0.3},
  {"id":"crates","type":"crates","x":-6,"z":3,"a":0.3},
  {"id":"washing","type":"washing","x":-8,"z":-1,"a":0.5},
  {"type":"sign","x":-4,"z":10,"a":0},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,35,1.4],
  [-5,3,5,3,1.1]
 ],
 beasts:[
  {"kind":"horse","x":8,"z":-6,"n":2}
 ],
 finds:[
  {"id":"sapling-crate","x":-6,"z":3,"y":0.7,"label":"Check the wet burlap apple-sapling crate","text":"Packed in damp moss beside the grafted apple twigs sit two fresh loaves of travel bannock and a jar of birch-bark salve.","give":{"bannock":2,"salve":1}}
 ],
 people:[
  {"id":"ovila","name":"Ovila Deschamps","sex":"m","age":44,"role":"homesteader","looks":"grease-stained cuffs, cracked oak singletree under his arm, weary stubborn smile","temper":"steady","day":[[6,"wagon","carves replacement singletree"],[11,[-1.8,4.5],"eats travel stew"],[14,[3,0],"checks mare shoes"],[19,[-1.8,4],"reads land-grant map"],[22,"home"]],"home":"tent","lines":{"hello":["Three hundred miles from the lower river without cracking a teacup, and one crisse de root snaps my singletree in two!","Yes, that’s my wife’s parlour pump-organ under canvas. She’ll cross the realm in mud, never without music.","Three rough men lugging a mahogany instrument box bolted past our fire yesterday toward the south-east ravine."],"again":["Paddy Flynn at the bark yard lent me an iron bolt. Two hours shaping ash and we roll west at dawn.","Keep an eye on the culvert east of here; loose plank spooked my near mare."],"evening":["Not a bad roadside parlour once Berthe gets the soup kettle singing and the stars open up."],"rain":["Tarp over the pump-organ first, tarp over the apple saplings second, tarp over Ovila third. Family order of priority."],"winter":["We will have our log walls chinked and our chimney drawing well before November snow hits the west arm."],"known":["Glad Major Reid got his brass box back! Those ravine rats had mean eyes."],"trouble":["Step away from my family and my wagon! I have a double-barrel behind the seat!","Berthe, take the children inside!"],"about":["Théophile Gagnon up north warned me about the roots on this road; wish I had listened two miles sooner.","Major Reid’s chainman Matteo stopped to help us lift the wheel before those highwaymen jumped him."]},"people":"human"},
  {"id":"berthe","name":"Berthe Deschamps","sex":"f","age":41,"role":"homesteader","looks":"neat dark shawl, wooden soup spoon, protective eye on her organ tarp","temper":"resolute","day":[[6,[-1.5,4],"simmers pea soup"],[10,"organ","checks oilcloth ties"],[14,"washing","hangs linen shirts"],[18,[2.5,5],"feeds the family"],[21,"home"]],"home":"tent","trade":{"sells":{"peasoup":3,"bannock":2},"buys":{"wood":2,"oil":4,"berries":2}},"lines":{"hello":["Neighbours called me mad hauling a walnut organ and twelve apple saplings west. Wait till cider season!","Have a warm mug of soup while you rest your heels. A stopped wagon still keeps a hospitable fire.","Mind the damp burlap around those apple roots; Simone waters them twice a day like babies."],"again":["Ovila swears his new singletree beats anything the guild sells. Men always think they know what’s chafing a horse. I like to ask the horse.","Could you spare clean lamp oil if you pass a store? Our wick is running low."],"evening":["Once the children are tucked under the canvas, I lift one corner of the oilcloth and play one quiet hymn without waking the horses."],"rain":["Double waxed canvas over the walnut keys! Not one drop has touched my reeds since Crown Shore."],"winter":["A warm kitchen stove and our own roof will feel like heaven after three weeks of tent pegs."],"known":["Safe roads to you! Stop by our clearing past Tusk Water next summer for fresh pie!"],"trouble":["Do not dare step near my children! Ovila!","Get away from our camp!"],"about":["Paddy Flynn was kind enough to bring us a spare iron pin and two turnips from the bush yard.","Aimé keeps trying to catch every chipmunk along the ditch to bring to our new farm."]},"people":"human"},
  {"id":"simone","name":"Simone Deschamps","sex":"f","age":15,"role":"eldest daughter","looks":"twin dark braids, watering pail in hand, curious steady eyes","temper":"practical","day":[[7,"crates","waters apple saplings"],[11,[2.2,4.5],"watches her brother"],[15,[5,-1],"polishes brass harness"],[19,"tent","reads primer by lantern"],[22,"home"]],"home":"tent","lines":{"hello":["Twelve Fameuse apple trees from our uncle’s orchard, not one leaf wilted! I water their moss every morning.","Papa says I am going to be the best wheelwright in Nipissing by the time we reach our lot.","Those three men who ran past yesterday dropped a brass compass screw by the ditch. Definitely on the run."],"again":["Aimé swears he saw a moose peering at the pump-organ at dawn. Mostly it was just our bay mare’s shadow.","Is Narrow Port really built right on a rocky cliff over the lake?"],"evening":["Listening to loons from the roadside is strange and lovely. We never heard birds like that back home."],"rain":["Rain saves me hauling two buckets up from the spring for the saplings."],"winter":["Maman promised we can set up the pump-organ the very first evening our cabin floor is nailed down."],"known":["Papa says you caught the thieves who stole the surveyor’s brass box! Did you get to look through the lens?"],"trouble":["Papa! Maman! Someone has a weapon!","Stay back!"],"about":["Maman will not let Aimé climb onto the wagon box after he loosened the rope on the clock crate.","Matteo the survey man gave me a piece of red survey chalk to draw maps on flat stones."]},"people":"human"},
  {"id":"aime","name":"Aimé Deschamps","sex":"m","age":9,"role":"youngest son","looks":"missing two front teeth, pocket bulging with shiny pebbles, oversized cap","temper":"mischievous","day":[[7,[1.5,5],"pokes embers with a stick"],[11,"crates","hunts chipmunks"],[15,[5,-3],"hands Ovila pegs"],[19,"tent","listens to stories"],[21,"home"]],"home":"tent","lines":{"hello":["Counted forty-seven chipmunks, six turtles, and ONE giant snapper since the river! Wanna see my lucky rock?","Papa won’t let me ride the pump-organ like a boat, even though it has pedals just like a skiff!","Wait till we get to our new woods. I am building a fort twice as tall as Simone’s apple trees!"],"again":["Look! I found a frog with gold stripes right under the wheel hub!","Do bears really eat smoked fish straight off the racks?"],"evening":["Stars are bigger out here than over Crown Shore. Simone says it is because there are no chimneys blocking them."],"rain":["Best puddles on the whole road are right beside our wagon! Maman made me take my boots off first though."],"winter":["I want snowshoes the minute frost comes so I can outrun Simone to the spring!"],"known":["Whoa, you chased off real bandits in the ravine! Can I have a souvenir button?"],"trouble":["Maman!!","Leave my horse alone!"],"about":["Paddy’s mule Duchess stared right into my face and snorted my hat off! Best mule ever!","Simone thinks she is boss of the saplings just because she is fifteen."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"cedar-hider",
 household:{"size":"post","why":"he is hiding and keeps nobody by him"},
 size:"camp",
 kind:"Hidden bush camp",
 on:"bush",
 name:"The Man in the Cedar Swamp",
 x:-16629.6,
 z:5643.99,
 yaw:-2.91951,
 r:15,
 text:"A low spruce-masked lean-to hides deep in the south-central cedar swamp, surrounded by ink-smudged proof sheets, a locked copper dispatch box, and a very jumpy chronicler.",
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-4,"a":0,"name":"Camouflaged Lean-To","paint":5134657,"seed":82,"open":true}
 ],
 props:[
  {"id":"tinbox","type":"crates","x":-3,"z":2,"a":0.2},
  {"type":"table","x":4,"z":0,"a":-0.3},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"lantern","x":3,"z":-1,"a":0},
  {"type":"woodpile","x":-6,"z":-2,"a":0.8}
 ],
 paths:[
  [0,-4,0,12,1]
 ],
 beasts:[],
 finds:[
  {"id":"proof-sheet","x":4,"z":0,"y":0.8,"label":"Inspect the ink-smudged woodcut proof","text":"A freshly inked satirical broadsheet shows a fat Crown Shore wagon road senator eating wooden bridge pilings with a silver fork. Tucked under it are three coins and a bottle of printer’s ink.","give":{"gold":3,"ink":2}}
 ],
 people:[
  {"id":"edgar","name":"Edgar P. Plum","sex":"m","age":35,"role":"fugitive pamphleteer","looks":"ink-blackened fingertips, torn city frock coat, nervous darting spectacles","temper":"jumpy","day":[[6,"leanto","peeks through cedar boughs"],[10,"tinbox","guards bribery ledger"],[15,"fire","boils smokeless twigs"],[19,"leanto","carves satirical woodblocks"],[22,"home"]],"home":"leanto","lines":{"hello":["Softly. Let the frogs start up again before you speak. Lord Vance-Harrow has men in these reeds. One of them listens almost as well as we do.","I draw a bridge. I show where the silver goes. I take the book that proves it. Now half of Crown Shore wants my skin.","I burn dry cedar. Only the dead tips. Green wood sends up white smoke. That is as good as a signpost to the men who want this book."],"again":["You stepped on three dry twigs coming in. Kindly step on moss next time; my heart is not built for bush warfare.","That copper box proves the contractor stole four hundred in navvy wages to bribe a Crown Shore bridge inspector."],"evening":["That whistle is an owl. I know it is an owl. Still my hand goes to the box. There is a price on what I keep in it."],"rain":["Good rain. It smooths the prints behind us. And the men from Crown Shore have soft boots. They sit by the fire and let them dry."],"winter":["Snow tells them where I sleep. I have a fine plan for that. As soon as the snow falls, I walk backwards on my snowshoes."],"known":["The book is safe. The men are gone. Hear the moss tear when I stand? A little longer and I owe this swamp a coat."],"trouble":["Aha! Hired thugs! I knew it! Stay back, I am armed with printer’s ink and sheer desperation!","Do not touch the copper box!"],"about":["Lorenzo De Luca up at the high road navvies’ camp would use that ledger to force back-pay for his whole crew.","Major Alistair Reid at the Crown Survey pays a handsome Crown bounty for proof of crooked road gang tenders, though the navvies might wait months for Crown Shore to settle."]},"people":"vesk"}
 ],
 jobs:[
  {"id":"cedar-hider.two-sides-of-the-ledger","giver":"edgar","title":"The Double-Entry Ledger","kind":"wager","offer":"The copper box holds a ledger. The road builder keeps his men’s wages. He pays the bridge inspector to say nothing. It is all there. I cannot leave the marsh. His men know my step. Read it. Then take the book north to Lorenzo’s crew, who earn that silver. Or west to Major Reid, who pays a Crown bounty. Your choice.","ask":"Read Edgar’s stolen bribery ledger","steps":[{"do":"find","at":"cedar-hider","x":-3,"z":2,"label":"Read the mud-stained bribery ledger","text":"Two columns side by side: four hundred crowns docked from Lorenzo De Luca’s Grade-Zero navvy gang as phantom tool fines, matched to the penny by a cash payment to a Crown Shore bridge inspector.","log":"Read the ledger: $400 stolen from the navvies and paid as a bridge bribe."},{"do":"choose","text":"Choose who receives the contractor’s secret bribery ledger.","options":[{"say":"Carry the ledger north to Lorenzo De Luca so the navvies get their back wages","then":[{"do":"carry","parcel":"the sealed wagon road bribery ledger","to":"railway-navvies.lorenzo","text":"“Madonna mia! Every stolen crowns in his own handwriting! The district inspector is at Lamp right now; we march straight there and collect every crown owed to my crew! Take this silver from our gratitude.”","log":"Delivered the ledger to Lorenzo De Luca; the navvies forced full back-pay."}],"end":"navvies-paid"},{"say":"Turn the ledger in to Major Alistair Reid at Crown Survey for an official Crown bounty","then":[{"do":"carry","parcel":"the sealed wagon road bribery ledger","to":"dominion-survey.alistair","text":"“Damning proof of fraudulent bridge estimates! Crown Shore will revoke that contractor’s charter before Friday. Here is the Crown’s official informer’s bounty, well earned.”","log":"Turned the ledger over to Major Reid for the official Crown bounty."}],"end":"crown-bounty"}]}],"reward":{"gold":28,"ink":2,"cordial":1},"after":"Word comes from the bark yard. His men are on the road to Crown Shore. All of them. At Honoré’s inn there is a clean shirt on a peg. Tonight it fits me again."}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"cattail-hunters",
 size:"camp",
 kind:"Duck-hunters’ blind",
 on:"shore",
 name:"Cattail Duck-Hunters",
 x:-18560,
 z:-1540,
 yaw:6.02,
 r:16,
 text:"A waxed canvas hunting tent and a neat row of hand-carved cedar mallard decoys sit behind the reeds of a West Bay marsh point, run by a local guide with infinite patience for two Crown Shore sportsmen.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Sportsmen’s Tent","paint":8159846,"seed":83,"open":true}
 ],
 props:[
  {"id":"canoe","type":"canoe","x":5,"z":10,"a":-0.3},
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"id":"decoys","type":"crates","x":6,"z":-2,"a":0.2},
  {"type":"hides","x":-6,"z":3,"a":0.4},
  {"id":"table","type":"table","x":3,"z":-4,"a":0},
  {"type":"lantern","x":-2,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,28,1.2],
  [-5,3,6,2,1]
 ],
 beasts:[
  {"kind":"dog","x":2,"z":6,"n":1}
 ],
 finds:[
  {"id":"decoy-box","x":6,"z":-2,"y":0.7,"label":"Check the carved mallard decoy box","text":"Tucked between painted cedar ducks sit twelve brass shotgun shells and a silver pocket flask of juniper cordial.","give":{"ammo":10,"cordial":1}}
 ],
 people:[
  {"id":"moise","name":"Moïse Cloutier","sex":"m","age":47,"role":"marsh guide","looks":"weathered canvas hat stuck with duck feathers, cedar duck-call on rawhide, dry wink","temper":"wry","day":[[5,[-2,8],"sets cedar decoys"],[10,"fire","plucks mallards"],[15,"decoys","touches up decoy paint"],[19,[-1.5,2],"roasts marsh duck"],[22,"home"]],"home":"tent","trade":{"sells":{"meat":3,"roast":4,"ammo":4},"buys":{"berries":2,"cordial":5}},"lines":{"hello":["Mr. Graves brought three tweed suits and a horn like a crushed accordion, câlisse! We shot six ducks out of pity.","Stay low past the sedges at dawn and the blue-winged teal swing right over this point like clockwork, mon ami.","My dog Beau swims through October slush and still refuses to fetch Bernard’s dropped monocle. Smart dog, eh."],"again":["Soft paddle, mon ami. You come as close as the ducks. Sit. The gentlemen from the capital still argue about their aim. We eat while the roast is hot.","Need dry shot or roast game? Best prices on the peninsula, pas de vol."],"evening":["Marsh frogs tune up at dusk and the city gentlemen finally put away their brass horns. Merci mon Dieu."],"rain":["Best duck weather in the country, ostie! Low clouds drop the flocks straight into our cedar decoys."],"winter":["When the reeds freeze, the capital boys catch the caravan south and me, I enjoy the silence till spring."],"known":["Good sporting company! Beau likes you better than either of my paying clients."],"trouble":["Whoa, tabarnac! Three loaded shotguns in this blind! Put that iron down!","Back off the point, crisse!"],"about":["Phil Ouellette over at Goose-Channel Ferry sends us fresh ice and laughs at my city hunters’ trunks.","Benoît Proulx across the bay makes the cleanest cedar decoys on Nipissing."]},"people":"vesk"},
  {"id":"reginald","name":"Reginald Graves","sex":"m","age":51,"role":"sportsman","looks":"pristine checked tweed Norfolk jacket, double-barrelled shotgun case, handlebar moustache","temper":"pompous","day":[[6,[2,8],"misses morning flights"],[11,"table","polishes brass shells"],[15,"tent","reads Crown Shore’s letters"],[19,[1.8,2],"boasts over cordial"],[22,"home"]],"home":"tent","lines":{"hello":["Splendid marsh! I’d have bagged a brace of canvasbacks before breakfast if Bernard hadn’t sneezed right then!","Moïse says my brass call scares the ducks. Listen again. It invites a different sort of duck. So far, a very particular sort.","Do you happen to know whether the barge at Hammer Point stocks decent marmalade?"],"again":["Ah, the local woodsman returns! Tell Bernard a twenty-yard lead on a crosswind mallard is entirely orthodox!","Careful near the wet reeds; I lost a perfectly good calfskin gaiter to the muck Tuesday."],"evening":["Nothing rivals roast mallard and juniper cordial after ten hours of vigorous outdoorsmanship! Mostly sitting in a punt, naturally."],"rain":["A proper waxed Macintosh laughs at Nipissing rain, though my moustache droops dreadfully."],"winter":["Back to Crown Shore before November! One respects winter best from a leather club chair."],"known":["First-rate wilderness manners! Do call on us if you ever visit King Street!"],"trouble":["Good gracious! Moïse! We are being accosted by a ruffian!","Stand back, sir!"],"about":["Bernard insists he winged two birds that plainly collided in mid-air from shock.","Moïse is worth his weight in sovereigns, though he smirks far too quietly for my liking."]},"people":"vesk"},
  {"id":"bernard","name":"Bernard Penny","sex":"m","age":48,"role":"sportsman","looks":"fogged pince-nez on a black ribbon, oversized leather waders, cheerful flustered air","temper":"amiable","day":[[6,"fire","forgets his shells"],[10,"canoe","tangles decoy lines"],[15,"table","sketches duck wings"],[19,[0,4],"toasts marshmallows"],[22,"home"]],"home":"tent","lines":{"hello":["Between us, I can’t hit a teal to save my life, and I’m having a grand fortnight just watching herons!","Reginald spent forty guineas on bespoke tweed and still got out-hunted by a retriever who eats dry bannock.","Don’t tell Reginald I dropped his spare brass duck-call in four feet of black mud. Moïse just winked at me."],"again":["Splendid morning! Only tipped the punt halfway over once while reaching for my spectacles!","Beau is a magnificent dog; he retrieved my floating cap twice without puncturing the brim."],"evening":["Best supper of my life! Roast bird, woodsmoke, and no letters from my creditors for two hundred miles."],"rain":["My leather waders fill from the top instead of the bottom when it pours. Curious physics."],"winter":["I intend to frame Moïse’s carved mallard decoy right over my office fireplace in December."],"known":["Delightful seeing you again! Have a drop of cordial to keep the marsh chill out!"],"trouble":["I say! Gently now! We have zero intention of shooting anything accurately!","Moïse, help!"],"about":["Reginald means well; he simply believes every duck in the realm ought to fly in straight parade lines.","Evelyn Halstead on the island south of here refused to sell Reginald a painting because he asked if she could add three dead geese in the corner."]},"people":"vesk"}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"sugar-camp",
 size:"camp",
 kind:"Sugar-bush camp",
 on:"bush",
 name:"The Sugar-Bush Camp",
 x:-19718.75,
 z:-10760.2,
 yaw:1.69692,
 r:16,
 text:"A steep-roofed cedar sugarshack and lean-to stand among towering hard maples north of Chalk Hive, where three Charron cousins boil late-run amber syrup and carve maple pins for the lake mills.",
 buildings:[
  {"id":"sugarshack","type":"sugarshack","x":-4,"z":-4,"a":0.2,"name":"Charron Sugarshack","paint":7033401,"seed":84,"open":true},
  {"id":"leanto","type":"leanto","x":7,"z":-3,"a":-0.4,"name":"Wood & Pin Shed","paint":7758153,"seed":85,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":1,"z":4,"a":0},
  {"id":"kettle","type":"kettle","x":1,"z":6,"a":0},
  {"type":"barrels","x":-6,"z":4,"a":0},
  {"id":"woodpile","type":"woodpile","x":8,"z":4,"a":1.2},
  {"id":"sawhorse","type":"sawhorse","x":5,"z":8,"a":-0.2},
  {"type":"lantern","x":-2,"z":0,"a":0},
  {"id":"boil-post","type":"sign","x":-1.8,"z":8.6,"a":0.12},
  {"id":"evaporator","type":"kettle","custom":"maple-evaporator","days":[26,33],"x":-3.5,"z":6.8,"a":0.25},
  {"id":"boil-table","type":"table","days":[26,33],"x":3.4,"z":2.2,"a":-0.3}
 ],
 doings:[
  {"id":"boil-book","do":"ledger","book":"boil","x":-1.8,"z":8.1,"label":"Read the Charron Boil-Book"},
  {"id":"pour-taffy","do":"feed","days":[26,33],"x":-2.6,"z":6.4,"label":"Pour hot taffy on the snow","sound":"sizzle","lines":["Amber syrup ribbons across clean snow and winds round a cedar stick before your knuckles go cold.","Gérard nods at the pan. “Forty pails to one, unless you ask Alphonse, who claims twelve.”","Lucille wipes her ladle on her apron. “Mind your teeth; that batch went past soft-ball.”"]}
 ],
 paths:[
  [0,-4,0,14,1.2],
  [-6,4,8,4,1]
 ],
 beasts:[],
 finds:[
  {"id":"sugar-mould","x":-6,"z":4,"y":0.8,"label":"Check the carved birch sugar-mould","text":"Wrapped in waxed cheesecloth inside a hollow maple mould sit two dense cakes of maple sugar and a handful of carved hard-maple pins.","give":{"sugar":2,"peg":6}}
 ],
 people:[
  {"id":"gerard","name":"Gérard Charron","sex":"m","age":45,"role":"sugar-maker","looks":"sweet woodsmoke in his wool cap, brass ladle in his belt, sticky knuckles","temper":"easy","day":[[5,"sugarshack","stokes the evaporator"],[10,"kettle","skims maple foam"],[15,"woodpile","splits dry beech"],[19,[-1.5,3],"pours taffy"],[22,"home"]],"home":"sugarshack","trade":{"sells":{"sugar":3,"maple":6,"peg":2,"oatcakes":3},"buys":{"wood":2,"food":3,"tools":6}},"lines":{"hello":["Forty pails of sap for one pail of amber syrup, and half a cord of beech to boil her! Viens goûter à ça, mon ami!","Soon as sap stops in May, we rive windfall maple into boat-pegs for Ewan MacLeod and Alcide Arsenault, eh.","Watch the hot iron evaporator pan inside; one elbow on her rim leaves a brand till Christmas, câlisse!"],"again":["Smell that maple steam? You follow a sugarshack nose-first from half a mile downwind, c’est pas compliqué!","Need hard maple billets or fresh sugar cakes for your pack? Step right up."],"evening":["Night boiling is the sweetest watch on the lake. Owls outside, golden steam inside, Lucille’s oatcakes on the rim."],"rain":["Rainwater ruins an open sap bucket in ten minutes, ostie, unless you nail cedar lids over every spile."],"winter":["Wait for that first March day when she thaws at noon and freezes at midnight. That’s when the maples wake up."],"known":["Good neighbour! Grab a fresh maple sugar cake for the trail!"],"trouble":["Put that away, tabarnac, before you tip boiling sap on your own boots!","Clear out of our sugar bush, crisse!"],"about":["Alphonse Royer’s shanty boys further north-west trade us clean spruce logs for maple taffy every spring.","Émilie Beaudoin makes fine sugar across the bay, though she still uses birch pails instead of copper."]},"people":"elf"},
  {"id":"lucille","name":"Lucille Charron","sex":"f","age":41,"role":"sugar-maker","looks":"linen kerchief, wooden paddle scraping sugar sand, crisp practical smile","temper":"brisk","day":[[6,[3,-1],"strains warm syrup"],[11,"fire","moulds maple sugar cakes"],[15,"leanto","packs copper cans"],[19,[1.8,3],"bakes maple oatcakes"],[22,"home"]],"home":"sugarshack","lines":{"hello":["Gérard loves stirring and talking; me, I watch the drop-test so we get clean grained sugar, not black tar, voyons!","Shoo the squirrels off the sap pails, ostie! One fat red thief got dizzy Tuesday and dropped straight in Ti-Paul’s hat!","My oatcakes pack enough maple sugar to walk twenty miles on two squares, c’est garanti."],"again":["Clean boots on my sugarshack floor, s’il vous plaît! Mud and hot syrup make cement, câlisse.","Solange Desrosiers buys every sugar cake we spare and never haggles one crown."],"evening":["Cooling racks full of golden blocks and the steam finally lifting out of the rafters. C’est bon, ça."],"rain":["Damp air makes maple sugar slow to grain, viarge. Takes twice the wrist work with the maple paddle."],"winter":["In February before the thaw, we sit by the stove and solder every leaky copper sap-bucket."],"known":["Always glad to trade with somebody who appreciates honest maple work."],"trouble":["Touch one boiling pan, tabarnac, and I ladle hot foam straight onto your boots!","Gérard! Viens ici!"],"about":["Ti-Paul carves straighter maple pins than any lathe in Crown Shore, when he is not napping under a beech tree.","Philomène Bélanger trades us clover honey for dark late-run syrup every autumn."]},"people":"elf"},
  {"id":"tipaul","name":"Ti-Paul Charron","sex":"m","age":23,"role":"pin-carver","looks":"curly maple shavings all over his vest, sharp froe and mallet, lazy grin","temper":"relaxed","day":[[7,"sawhorse","rives hard maple pins"],[11,"woodpile","hauls dry beech"],[15,"sawhorse","trims wooden pegs"],[19,[0,5],"eats warm taffy"],[22,"home"]],"home":"leanto","lines":{"hello":["Hard maple splits straight down the grain when you read the rings. Eight clean boat-pins from every block!","Lucille says I rest too often under the beech. I tell her maple has to breathe between blows to stay polite.","Try lifting that beech log if you think sugar-making is just eating taffy!"],"again":["Need pegs for mending a bridge or a boat? Fresh batch right by the shaving horse.","Saw a black bear sniffing our empty sap barrels at dawn; banged a copper pail and he trotted off insulted."],"evening":["Nothing beats hot taffy cooled on a wet cedar shingle after eight hours of splitting wood."],"rain":["Shaving pegs under the lean-to roof while rain drums on the bark is the finest job in Nipissing."],"winter":["Hauling sap pails on snowshoes builds legs like a moose."],"known":["Good hands on you! Take a couple spare maple pins for your kit."],"trouble":["Hey! Put that away! I swing a four-pound hickory club all day!","Drop it right now!"],"about":["Alcide Arsenault up at Rivière-aux-Joncs buys two hundred of my maple pins every spring.","Clovis Verret down the road taught me how to keep a froe bevel true."]},"people":"elf"},
  {"id":"alphonse","name":"Alphonse Royer","sex":"m","age":48,"role":"shanty foreman","days":[26,33],"looks":"maple taffy stuck to his red-checked sleeve, copper mug held high, huge grin","temper":"booming","day":[[7,"evaporator","boasts about sap yields"],[12,"boil-table","drinks hot maple tea"],[16,"boil-post","reads the boil-book aloud"],[21,"home"]],"home":"leanto","lines":{"hello":["Me, I walked from the shanty soon as she thawed, tabarnac! Ninety-three gallons and a polite black bear in the book!","Every March, Gérard’s pan boils honest syrup, and round the fire we stretch the tally. C’est la tradition, eh!","Take a cedar stick and pull snow-taffy before Réjean eats the whole drift, ostie de gourmand!"],"again":["You again? From the shanty to here, me, I am faster, eh! Check the boil-book: nobody lies taller than a foreman.","Left Mikko and Pat minding the pine skids till she settles. A man needs one week of maple steam, voyons!"],"evening":["Firebox glowing red under the arch and maple steam rising past the hemlocks. Best week of March, mon ami."],"rain":["Wet snow only makes the taffy pull harder, câlisse! Come stand closer to the brick arch, she’s warm."],"winter":["Freeze at midnight, drip by noon. Two more days like this and Gérard runs out of barrels, tabarnac!"],"known":["Sign your biggest lie in the Charron Boil-Book, friend! Every traveller on Nipissing reads it till next spring."],"trouble":["Save the rough talk for a log jam, ostie! Nobody ruins a March sugar-boil!","Step back from the hot pan, crisse!"],"about":["Réjean walked up from Verret’s mill claiming forty-one gallons before breakfast. Pure fiction, and fine company.","Gérard pretends he only boils thirty-eight gallons, just to keep the neighbours humble."]},"people":"elf"},
  {"id":"rejean","name":"Réjean Dufour","sex":"m","age":28,"role":"mill hand","days":[26,33],"looks":"cedar shavings shaken off his wool coat, snow-taffy stick in hand, bright eyes","temper":"cheerful","day":[[7,"boil-table","winds taffy on snow"],[11,"evaporator","stokes dry beech"],[16,"boil-table","bets on the boil-book"],[21,"home"]],"home":"leanto","lines":{"hello":["Clovis’s creek wheel is still frozen solid, ostie, so I walked two miles for hot taffy and fresh March lies!","Write your claim in the Charron Boil-Book on the post! Alphonse swore a black bear signed his receipt, viarge!","Stay upwind of the brick arch unless you want maple steam gluing your eyelashes shut, mon vieux."],"again":["We met at the mill, no? Don’t tell Lucille I am here. Câlisse, she hides the dark syrup when she sees me!","Tell Bertie I’m back at the shingle mill soon as the ice lets go, with both pockets stuck shut."],"evening":["Lanterns on the snow, dry beech in the arch, and three shanties arguing over one copper ladle. C’est beau, ça."],"rain":["Sleet hisses right off the stovepipe, crisse. Best excuse on the lake to stay parked beside the pan."],"winter":["March thaw is my favourite holiday on Nipissing, mon ami. Not one ostie de moustique for fifty miles."],"known":["There you are! Come see whose boast sits on top of the Charron Boil-Book tonight."],"trouble":["Hey, tabarnac! Tip that boiling pan and we all run home in our socks!","Calm down by the fire, ostie!"],"about":["Alphonse talks louder than Clovis’s circular saw, and twice as fast when maple sugar is involved.","Ti-Paul carved twenty extra taffy paddles just for this week."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"tamarack-still",
 size:"camp",
 kind:"Hidden copper still",
 on:"bush",
 name:"The Tamarack Still",
 x:-18463.97,
 z:7306.72,
 yaw:0.02631,
 r:16,
 text:"Tucked behind a wall of swamp tamarack beside a cold south-bush creek, a gleaming copper still and worm-coil drip clear spirit into stone jugs under a bark lean-to.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-4,"z":-4,"a":0.2,"name":"Still Shelter","paint":5851704,"seed":86,"open":true}
 ],
 props:[
  {"id":"still","type":"still","x":4,"z":-2,"a":-0.3},
  {"id":"kettle","type":"kettle","x":1,"z":3,"a":0},
  {"id":"fire","type":"fire","x":1,"z":5,"a":0},
  {"type":"barrels","x":-6,"z":3,"a":0},
  {"type":"barrels","x":6,"z":1,"a":-0.2},
  {"type":"crates","x":-4,"z":6,"a":0.3},
  {"type":"bench","x":4,"z":6,"a":-0.5},
  {"type":"woodpile","x":7,"z":4,"a":1.2},
  {"type":"lantern","x":0,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,14,1.1],
  [-5,3,6,3,1]
 ],
 beasts:[],
 finds:[
  {"id":"copper-jug","x":-6,"z":3,"y":0.8,"label":"Check the stone jug behind the mash barrel","text":"A corked stoneware jug holds clean distilled apothecary spirit and a sprig of juniper berries.","give":{"spirit":2,"cordial":1}}
 ],
 people:[
  {"id":"dougal","name":"Dougal McTavish","sex":"m","age":56,"role":"distiller","looks":"bushy grey eyebrows, copper dipper on his belt, smell of juniper and mash","temper":"secretive","day":[[6,"still","checks the copper coil"],[11,"fire","tends slow hardwood coals"],[15,"still","tests spirit bead"],[19,"leanto","corks stone jugs"],[22,"home"]],"home":"leanto","trade":{"sells":{"spirit":5,"cordial":5,"tonic":6,"nightdrops":6},"buys":{"grain":3,"sugar":4,"juniper":3,"berries":2}},"lines":{"hello":["Wearing a revenue badge? Walk straight back north! Buying clean medicinal cordial? Show silver quiet.","Cold creek water round a clean copper worm, zero lead solder! Crown Shore druggists sell my extract as Scottish.","Burn only dry tamarack and beech here. Smoke brings revenue men faster than blueberries bring bears."],"again":["Quiet feet, honest silver. Two best qualities in a deep-woods visitor.","Bring wild juniper or clean grain any time and I’ll swap tonic that puts iron right back in tired knees."],"evening":["Blue flame off the test spoon says the run is pure heart. Nothing sweeter in the tamaracks."],"rain":["Low mist hides even the faintest steam off our worm-tub. Grand distilling weather."],"winter":["Ice-cold creek water condenses spirit twice as crisp in January. Worth the cold thumbs."],"known":["Your mouth stays shut and your coin rings true. Best customer south of the Narrow Port road."],"trouble":["Revenue spy or robber, neither walks out of this creek hollow smiling!","Drop that iron!"],"about":["Raoul Picard and Fergus west of here trade us clean deer meat for our winter cordial.","Paddy Flynn at the bark yard claims one spoon of my tonic cured his mule’s cough, though I suspect Paddy drank it himself."]},"people":"dwarf"},
  {"id":"aimee","name":"Aimée McTavish","sex":"f","age":49,"role":"herbal distiller","looks":"plaited dark-grey hair, glass phials in a waxed leather roll, sharp cool gaze","temper":"cool","day":[[6,"kettle","steeps juniper & berries"],[10,"still","watches condenser temperature"],[15,"leanto","seals tonic bottles"],[19,"fire","labels apothecary phials"],[22,"home"]],"home":"leanto","lines":{"hello":["Dougal thinks folks buy for warmth; half come for my night-drops because no doctor lives within twenty miles.","Toss the first cup off the worm and toss the tail. Keep only the clean heart so nobody wakes blind or sorry.","Touch my copper valves without asking and you lose the privilege of having ten unblistered fingers."],"again":["Need night-drops for dark bush trails or restorative tonic? Sealed tight with beeswax.","Keep your voice down near the ridge; surveyors sometimes wander south chasing elevation stakes."],"evening":["Creek talks loud enough after sundown to drown out the drip of the copper worm."],"rain":["Rain fills the cooling tub without me hauling twenty buckets up the mossy bank."],"winter":["Winter runs yield the clearest extract of the year, sharp as frost on pine needles."],"known":["Discreet and fair. I save my finest batch of juniper cordial for friends who forget where this creek lies."],"trouble":["Step away from the still before I shatter a jar of high-proof over the coals!","Dougal!"],"about":["Aino Koskinen at Boompoint buys my clean extract for her salves and never asks where the creek runs.","That twitchy city fellow hiding north-east in the cedar swamp traded me two silver crowns for dry matches last Tuesday."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"reef-salvagers",
 size:"camp",
 kind:"Salvage boatmen’s camp",
 on:"island",
 name:"Goose-Reef Salvagers",
 x:-11610,
 z:-4960,
 yaw:1.05,
 r:16,
 text:"Bleached barge planks, heavy hemp grappling coils, and a rough salvage lean-to mark a windy outer Goose Reef island where three hard boatmen raise brass and iron off sunken hulls.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.3,"name":"Salvage Tent","paint":10260344,"seed":87,"open":true},
  {"id":"leanto","type":"leanto","x":7,"z":-3,"a":-0.4,"name":"Gear Lean-To","paint":6510410,"seed":88,"open":false}
 ],
 props:[
  {"id":"boat","type":"rowboat","x":5,"z":12,"a":-0.3},
  {"id":"raft","type":"raft","x":-5,"z":12,"a":0.2},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"crates","x":6,"z":3,"a":0.2},
  {"type":"barrels","x":-6,"z":3,"a":0},
  {"type":"woodpile","x":-8,"z":-2,"a":1.1},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,30,1.2],
  [-5,4,6,4,1.1]
 ],
 beasts:[],
 finds:[
  {"id":"salvage-brass","x":6,"z":3,"y":0.7,"label":"Inspect the wet salvage grappling crate","text":"Packed in oily hemp sit two wrought steel billets and a brass pressure whistle stamped NIPISSING GUILD.","give":{"bar":2,"oil":1}}
 ],
 people:[
  {"id":"redge","name":"Captain Redge Harker","sex":"m","age":54,"role":"salvager","looks":"salt-bleached wool cap, missing ear-tip, brass grappling hook beside his boot","temper":"rough","day":[[6,"boat","checks grappling lines"],[11,"fire","sorts brass fittings"],[15,"raft","rigs sheer-legs"],[19,"tent","drinks rum-strong tea"],[22,"home"]],"home":"tent","trade":{"sells":{"bar":5,"nsteel":12,"tools":7,"oil":4},"buys":{"food":3,"peasoup":4,"cordial":5}},"lines":{"hello":["Nipissing swallows three good scows a decade and spits half their brass on Goose Reef if you dare dive cold.","Armand wants my salvaged brass valve? Two iron bars and he can have it. I went down for it in water black enough to lose my own hands in, and I came up with both.","Mind the rusty spikes in the driftwood pile. Lockjaw is a miserable way to spend July."],"again":["Calm water lets you spot sunken iron twelve feet down over white sand. Today is chop, so we sort bolts on land.","Got steel billets or hot food? Island salvage burns through biscuits faster than coal."],"evening":["Lungehold burns green and blue from old copper hull-paint. Gives Hector over at Boompoint fits in his fire tower!"],"rain":["Squall off the open east lake hits this rock first. Double-peg the tent or sleep under the raft."],"winter":["We drag our brass haul across the ice to Lamp in January and live like kings till May."],"known":["Fair deal and steady nerve! Tell Armand I hope the Mudhen’s whistle wakes every goose to Sturgeon’s Gate."],"trouble":["You brought iron onto Goose Reef?! Ole! Benji! Grab the boat-hooks!","Get off my rock!"],"about":["Ole Nystrom can hold his breath ninety seconds in forty-degree water to shackle a sunken anchor chain. Iron lungs.","There is an old towboat payroll box wedged under a ledge on the little island just north-east of here if the water ever drops a foot."]},"people":"gral"},
  {"id":"ole","name":"Ole Nystrom","sex":"m","age":41,"role":"diver & rigger","looks":"thick knitted sweater, rope-scarred forearms, calm weathered face","temper":"steady","day":[[6,"raft","checks sheer-leg tackles"],[10,"boat","coils heavy hemp"],[15,"fire","greases iron blocks"],[19,[-2,-2],"carves pine gulls"],[22,"home"]],"home":"tent","lines":{"hello":["Cold water clears the head faster than church bells. Dive on a weighted line, hook the ring, kick up fast.","Redge talks rough, yet he never sends Benji down in heavy swell and splits every salvage crowns clean.","Keep your bow two lengths clear of the south granite shelf. Stripped two keels off it already this summer."],"again":["Wind easing off the east channel. Good evening for rowing back to Boompoint.","I carved a little white pine gull for Tommy Walsh over on Gander Island. Good lad."],"evening":["Hot tea and dry wool after six hours on wet rock. Nothing else needed."],"rain":["Wet hemp swells stiff and bites your palms. Wear thick mittens even in August."],"winter":["Back home in Sweden we froze harder than this by October. Nipissing is mild."],"known":["You handled those claim-jumpers clean. Good to know honest folk still row these waters."],"trouble":["Put that away before you go swimming with an anchor!","Shove your skiff off this rock!"],"about":["Nels Lindholm prospecting west of Cairn is from my own home valley. Both of us chase heavy metal in stubborn places.","Sadie Drummond on Gander Island feeds us fresh oatcakes whenever we row past."]},"people":"gral"},
  {"id":"benji","name":"Benji Tate","sex":"m","age":20,"role":"salvage hand","looks":"sunburned nose, patched wool cap, brass wrench tucked in his trousers","temper":"cheeky","day":[[6,"fire","collects driftwood"],[10,"raft","pumps bilge water"],[14,"boat","scrapes barnacles off brass"],[19,"fire","cooks salt pork"],[22,"home"]],"home":"leanto","lines":{"hello":["Pulled a brass porthole, half a stove, and three ginger beers off that barge! Redge took brass, I kept ginger!","Around the east shoal, keep your hooks in the boat. Three men tried to take ours. One held my wrist under water while the others cut the line.","Ole taught me how to splice an eye in two-inch manila rope so tight a towboatboat cannot pull it apart!"],"again":["Got any fresh bannock? Salt pork three meals a day makes a man dream of butter!","Look at that blue flame off the old copper-painted driftwood! Better than fireworks!"],"evening":["Watching the galleys crawl past far out on the horizon while we toast bread on driftwood coals."],"rain":["Water runs straight through our lean-to when the wind blows south, so I curl up beside the crates like a hound."],"winter":["Next spring Redge says we are raising the sunken sawmill shaft off Cache Bay!"],"known":["Wait till Armand bolts that brass manifold onto the Mudhen! I want to hear her blow!"],"trouble":["Hey! Captain! Ole! We got trouble on the shore!","Don’t touch the boat!"],"about":["Tommy Walsh on Gander Island trades me smoked fish for shiny brass screws we pull off wrecks.","Hector Fraser at Boompoint waves his fire-horn at us whenever we build a big driftwood blaze."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"herbarium-camp",
 size:"camp",
 kind:"Botanists’ marsh camp",
 on:"shore",
 name:"The Herbarium Camp",
 x:-13895,
 z:-8640,
 yaw:4.45,
 r:15,
 text:"Wooden plant-presses weighted with smooth lake stones line a canvas folding table on the quiet Cache Bay shore, where two Crown Shore botanists catalogue marsh herbs and deadly water hemlock.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Specimen Tent","paint":14670021,"seed":89,"open":true}
 ],
 props:[
  {"id":"press","type":"table","x":4,"z":0,"a":-0.2},
  {"id":"easel","type":"easel","x":5,"z":6,"a":-0.4},
  {"id":"canoe","type":"canoe","x":0,"z":12,"a":0.2},
  {"id":"fire","type":"fire","x":-1,"z":4,"a":0},
  {"type":"crates","x":-6,"z":3,"a":0.3},
  {"type":"lantern","x":2,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,30,1.2],
  [-5,3,5,3,1]
 ],
 beasts:[],
 finds:[
  {"id":"herb-press","x":4,"z":0,"y":0.8,"label":"Inspect the strapped wooden specimen press","text":"Between clean sheets of blotting paper lie dried yarrow heads, willow bark strips, and a neat warning card about water hemlock, beside two prepared poultices.","give":{"yarrow":2,"willow":2,"poultice":1}}
 ],
 people:[
  {"id":"beatrice","name":"Dr. Beatrice Holloway","sex":"f","age":46,"role":"botanist","looks":"stout laced leather boots, brass hand-lens on a silk cord, wooden plant-press under her arm","temper":"incisive","day":[[6,"canoe","gathers marsh specimens"],[10,"press","presses leaves & blooms"],[15,"easel","labels Latin plates"],[19,"tent","writes university notes"],[22,"home"]],"home":"tent","trade":{"sells":{"poultice":5,"charcoal":5,"willowtea":4,"yarrow":3,"willow":2},"buys":{"hemlock":6,"gum":3,"juniper":3,"berries":2}},"lines":{"hello":["Don’t touch those white umbels on the right! That’s northern water hemlock; one thumb of root kills a horse.","On the left sit clean yarrow, sweet willow bark, and charcoal draught in case anybody ignored my first sentence.","Cache Bay marsh holds forty-eight wetland species within half a mile of my tent. Most travellers only see mud."],"again":["Clean boots and sharp eyes! Gather fresh water hemlock or spruce gum and I’ll pay university rates.","Tell Aino Koskinen at Boompoint I verified her spruce-gum antiseptic notes and cited her by name!"],"evening":["Changing damp blotting paper by lantern light while Édouard sketches root structures. Thrilling evening to a botanist."],"rain":["Marsh plants look twice as luminous in drizzle, though my blotting sheets take forever to dry."],"winter":["We pack three hundred pressed plates back to Crown Shore in October before frost turns the sedges brown."],"known":["A careful observer! Take a clean yarrow poultice for your pack; northern granite bites ankles."],"trouble":["Step away from my specimen presses! That hemlock root is lethal!","Édouard! Grab the canoe pole!"],"about":["Philomène Bélanger up at Rivière-aux-Joncs knows more practical marsh botany than three Crown Shore lecturers combined.","Harriet Vance south of the bay draws granite faces with astonishing accuracy; we trade sketches by ferry post."]},"people":"vesk"},
  {"id":"edouard","name":"Édouard Lemieux","sex":"m","age":24,"role":"botany assistant","looks":"wire spectacles, leather specimen drum slung over his coat, ink-stained thumbs","temper":"earnest","day":[[6,"press","changes blotting paper"],[10,"canoe","paddles reed channels"],[15,"press","inks Latin specimen tags"],[19,"fire","boils tea and oats"],[22,"home"]],"home":"tent","lines":{"hello":["Three rules with Dr. Holloway: never mix parsnip with hemlock, keep blotters dry, never drop the brass lens!","Grew up near Three Carts walking past marsh orchids twenty years without knowing they had fancy Latin names.","Mind the loose cedar strap on the specimen box; fifty dried sedges burst out like confetti if it slips."],"again":["Found a rare hooded ladies-tresses orchid behind the alder point today! Dr. Holloway nearly cheered aloud!","Watch the shallow granite shoal fifty yards south of our landing if you bring a deep skiff in."],"evening":["Warm tea and thirty crisp Latin labels written straight before my eyelids close."],"rain":["Drying blotting paper over a smokeless birch fire without scorching the edges is a delicate science."],"winter":["Next winter I am sorting all our Nipissing plates in the university attic while dreaming of dry socks."],"known":["Thank you for stepping clear of our drying racks! Most visitors treat them like picnic benches."],"trouble":["Whoa, stay clear of the table! There is real hemlock poison on those boards!","Dr. Holloway!"],"about":["Percival Finch west along the marsh lent us his exact shoreline elevation numbers for our zone chart.","Aino Koskinen gave me willow bark tea last week when I sprained my wrist hauling our canoe."]},"people":"vesk"}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"hemlock-trappers",
 size:"camp",
 kind:"Trappers’ lean-to",
 on:"bush",
 name:"Hemlock Trapline",
 x:-9384.73,
 z:8617.31,
 yaw:0.54317,
 r:20,
 text:"A spruce-bough lean-to tucked under dark hemlocks north of the Dokis line, smelling of pine smoke, castoreum and bruised tempers.",
 buildings:[
  {"id":"lean","type":"leanto","x":0,"z":-4,"a":0,"name":"Spruce Lean-to","seed":71}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"id":"hides","type":"hides","x":-6,"z":-2,"a":0.3},
  {"id":"trap","type":"trap","x":5,"z":1,"a":0},
  {"type":"woodpile","x":6,"z":-5,"a":0.2},
  {"type":"kettle","x":1,"z":3,"a":0},
  {"type":"lantern","x":-2,"z":0,"a":0}
 ],
 paths:[
  [0,14,0,-2,1.2]
 ],
 beasts:[
  {"kind":"dog","x":-4,"z":4,"n":1}
 ],
 finds:[
  {"id":"bait-tin","x":5,"z":2,"y":0.6,"label":"Check the oiled trap box","text":"Two clean snares and a silver coin left behind when the wolverine tipped the lid.","give":{"snare":2,"gold":1}}
 ],
 people:[
  {"id":"florent","name":"Florent Brisson","sex":"m","age":46,"craft":"trapper","looks":"greasy buckskin vest, scarred left cheek, fur cap pulled low","temper":"fiery","day":[[6,"trap","sets"],[12,"fire","cooks"],[15,"hides","scrapes"],[21,"lean"]],"home":"lean","trade":{"sells":{"furs":5,"pelt":6,"snare":3},"buys":{"food":2,"ammo":2}},"lines":{"hello":["If you saw a low brown devil with a yellow stripe grinning at my salt pork, that’s him, le tabarnac! Shoot first and tell me second!","That wolverine stole four martens right out of my sets and left one chewed bootlace on my pillow.","Need prime furs or oiled snares? Saves me hauling packs to Lungehold."],"again":["Ewan says we should respect a clever beast. Ewan didn’t lose his last slab of bacon to it.","Stay north of the Dokis marker blaze down south; we keep our lines well clear of reserve bush."],"evening":["Kettle’s boiling tea strong enough to tan a moose hide. Sit by the coals."],"rain":["Wet hemlocks drip an hour after the sky clears. Still beats blackflies."],"winter":["November frost makes the fur prime and keeps the wolverine’s tracks plain in fresh snow."],"known":["Quiet steps for a stranger. Didn’t even wake our hound."],"trouble":["Found my own deadfall sprung and baited with my copper cup this morning. I swear that wolverine is mocking us.","Running low on lead shot and dry flour."],"about":["Trapped every creek between the eastern pass and the French River since I was twenty. Never met a beast with this much nerve.","A good lean-to faces away from the north wind and toward a dry backlog."]},"people":"orc"},
  {"id":"ewan","name":"Ewan MacBride","sex":"m","age":53,"trade":"trapper","looks":"weathered wool plaid, whittled pipe, calm crinkled eyes","temper":"dry","day":[[6,"hides","stretches"],[12,"fire","brews"],[15,"trap","oils"],[21,"lean"]],"home":"lean","lines":{"hello":["Don’t laugh when Florent starts swearing about the wolverine. He’s already lost six pounds chasing it.","Good mink along the dark creeks this year, though the beavers are cleverer than both of us.","Mind the stretched hides by the fire; ash spots cut a crowns off the grade."],"again":["Gavin McLennan out east runs a tidy line. Told him to watch his bacon if our brown neighbour wanders his way.","A hemlock bough bed smells better than any feather mattress in Crown Shore."],"evening":["Nothing quieter than deep hemlock bush once the owls wake up."],"rain":["Bark roof stays dry so long as nobody pokes the spruce poles with a dry stick."],"winter":["Cold snaps freeze the grease in the pan before you reach your plate. You learn to eat fast."],"known":["Still got both bootlaces? Our furry visitor hasn’t spotted you yet."],"trouble":["Florent set a bell-wire around the pork sack last night. All it caught was our own dog at three am.","Salt’s nearly gone and hides spoil quick in warm damp."],"about":["Partnered with Florent twelve winters because he finds the fur and I remember where we buried the salt.","Bush pays honest wages to anyone who listens more than they talk."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"iron-flank-dig",
 size:"camp",
 kind:"Prospectors’ camp",
 on:"island",
 name:"Iron Flank Dig",
 x:2330,
 z:-2110,
 yaw:4.71,
 r:28,
 text:"Two canvas tents pitched on Iron Island’s rust-red flank, surrounded by chipped core trays and pocket compasses spinning uselessly in the red rock.",
 buildings:[
  {"id":"tent1","type":"tent","x":-5,"z":-4,"a":0.2,"name":"Assay Tent","seed":72},
  {"id":"tent2","type":"tent","x":6,"z":-4,"a":-0.3,"name":"Drillers’ Tent","seed":73}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"id":"crates","type":"crates","x":-6,"z":3,"a":0.2},
  {"type":"barrels","x":6,"z":3,"a":0},
  {"type":"canoe","x":2,"z":24,"a":0.5},
  {"type":"lantern","x":0,"z":1,"a":0},
  {"id":"stones","type":"stones","x":-2,"z":7,"a":0}
 ],
 paths:[
  [0,28,0,-2,1.2]
 ],
 finds:[
  {"id":"sample-bag","x":-5,"z":3,"y":0.7,"label":"Inspect the canvas assay sack","text":"Heavy red hematite chunks laced with pale barite, plus two iron ore lumps ready for smelting.","give":{"ore":2,"gold":1}}
 ],
 people:[
  {"id":"garrett","name":"Garrett Trevithick","sex":"m","age":48,"craft":"prospector","looks":"red iron dust in his moustache, leather rock-hammer loop, bright restless eyes","temper":"wry","day":[[6,"stones","chips rock"],[12,"fire","eats"],[14,"tent1","assays"],[21,"tent1"]],"home":"tent1","trade":{"sells":{"ore":3,"stone":2,"wedge":4},"buys":{"food":2,"stew":3,"oil":3}},"lines":{"hello":["Pocket your compass, friend. On Iron Island north is wherever the nearest red boulder happens to sit.","This whole island’s an old volcanic pipe full of hematite. Rumour says silver; so far we’ve got blisters.","Got stew or rations? Boat from Ash Isle is two days late."],"again":["Tell that north-shore surveyor his four-inch drift sits by our east boulder. Pulls a needle thirty degrees!","Ilmari can swing an eight-pound sledge all afternoon without losing his breath."],"evening":["Red rock holds the sun’s heat an hour after dark. Nice to sit on with a copper mug."],"rain":["Rain washes the rust dust straight off the ledges and turns the beach pink as salmon."],"winter":["Wait till the lake freezes solid, then you can sled drills right over the ice without praying to the wind."],"known":["Your needle spinning again? Told you not to trust brass near Iron Island."],"trouble":["Tamsin finds barite and iron, zero silver, and our Crown Shore backers want good news by October.","Canoe took a crack landing on the sharp east shelf yesterday."],"about":["Dug copper in the king’s quay, copper in Michigan, and now iron on a Nipissing rock. Same hammer, colder lake.","Every prospector is one swing away from rich and two meals away from broke."]},"people":"dwarf"},
  {"id":"ilmari","name":"Ilmari Koskinen","sex":"m","age":35,"trade":"rock driller","looks":"iron-stained flannel, forearms knotted like tamarack roots, steel drill bits in a bucket","temper":"steady","day":[[6,"stones","drills"],[12,"fire","eats"],[13,"stones","hammers"],[20,"tent2"]],"home":"tent2","lines":{"hello":["Stand three steps back from the jumper bar. Red granite throws splinters like glass.","Eighteen inches drilled since breakfast. Rock here is harder than the northern mines gabbro.","Good island for strong wrists, bad island for pocket watches. Mine stopped Tuesday."],"again":["Garrett sees silver in every pale streak. I see quartz and sweat. Still pays two crowns a day.","Bring dry tobacco next time and I’ll show you a crystal pocket wide as your hand."],"evening":["Soaking my drill bits in cold lake water and counting calluses."],"rain":["Wet iron slips under the hammer. Good excuse to sit under canvas and patch socks."],"winter":["Drilling in winter beats blackflies, except the water in the drill hole freezes round your bit."],"known":["Good, you stayed behind the hammer arc. Smart head on you."],"trouble":["Two steel drill tips snapped clean on a chert band this morning. Need Fergus or Agnes to re-temper them.","Wind blew our canoe ten yards up the shingle last night."],"about":["Single-jack drilling is rhythm: strike, turn a quarter, strike, turn a quarter. Forget to turn and the steel jams fast.","Lake looks endless from up on this ridge when the mist sits low."]},"people":"dwarf"},
  {"id":"tamsin","name":"Tamsin Reid","sex":"f","age":29,"trade":"assay clerk","looks":"magnifying lens on a brass chain, ink-numbered sample bags, practical wool skirt","temper":"sharp","day":[[7,"tent1","labels"],[12,"fire","cooks"],[14,"crates","weighs"],[21,"tent1"]],"home":"tent1","lines":{"hello":["Every rock chip gets a tag, a weight and an honest verdict. Hope doesn’t pay a smelter.","Three kinds of stone on one island! Scholars from Crown Shore came out to argue over which got here first. The stones have kept their own counsel.","Mind the acid bottle beside the crate; burns wool faster than coal sparks."],"again":["Garrett wants me to write \"promising silver trace\" on a chunk of plain pyrite. I wrote \"shiny disappointment\".","Edra at Ashen Spit knows this island’s rock better than any textbook."],"evening":["Cataloguing twenty samples by lantern. My notebook looks like a butcher’s apron from red iron dust."],"rain":["Wet labels peel right off the sacks. I tie copper wire tags instead."],"winter":["I take the winter assay crates back to the royal foundry to run in a proper furnace."],"known":["Hand me that red chip off the east shore; I’ll tell you in five seconds if it’s worth hauling."],"trouble":["Our supply canoe from Ash Isle missed Tuesday’s crossing and we’re down to hardtack and lake trout.","Garrett dropped my brass magnifier in the cleft near the compass boulder."],"about":["Studied mineralogy at Queen’s before signing on with a Nipissing syndicate. Men listen quick once your furnace report saves them five thousand crowns.","Rock never lies, though prospectors certainly try to coach it."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"cache-navvies",
 size:"camp",
 kind:"Wagon road washout gang",
 on:"road",
 name:"Cache Washout Gang",
 x:-8426.61,
 z:-14703.5,
 yaw:0.00385,
 r:54,
 text:"A big canvas cook-tent and sleeping fly pitched beside the north wagon road west of Cache Bay, where four navvies are rebuilding a rain-cut culvert.",
 buildings:[
  {"id":"big","type":"bigtent","x":-6,"z":-4,"a":0.2,"name":"Navvy Mess Tent","seed":74},
  {"id":"sleep","type":"tent","x":7,"z":-4,"a":-0.2,"name":"Crew Tent","seed":75}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":5,"a":0},
  {"type":"kettle","x":0,"z":5,"a":0},
  {"id":"cart","type":"cart","x":6,"z":8.5,"a":-0.35},
  {"id":"woodpile","type":"woodpile","x":-6.5,"z":7,"a":0.15},
  {"type":"crates","x":-4.5,"z":10,"a":0.1},
  {"type":"barrels","x":5.5,"z":12,"a":0},
  {"type":"lantern","x":-3.2,"z":11,"a":0},
  {"type":"lantern","x":2.5,"z":5,"a":0},
  {"type":"sign","x":4,"z":14,"a":0,"text":"SLOW · FRESH CULVERT FILL"}
 ],
 paths:[
  [0,54,0,-2,1.5]
 ],
 finds:[
  {"id":"lunch-tin","x":-5,"z":8,"y":0.8,"label":"Peek inside the spare billy-can","text":"Two fresh loaves of rations and a brass button from a CROWN cap.","give":{"food":2,"gold":1}}
 ],
 people:[
  {"id":"luigi","name":"Luigi Ferraro","sex":"m","age":39,"craft":"gang boss & cook","looks":"wooden polenta spoon tucked in his belt, rolled sleeves, cheerful scarred grin","temper":"warm","day":[[5,"fire","stirs polenta"],[9,"cart","directs"],[16,"fire","cooks"],[21,"big"]],"home":"big","trade":{"sells":{"stew":3,"bannock":2},"buys":{"meat":4,"fish":2,"grain":3}},"lines":{"hello":["Hold on, stir the pot two turns clockwise while I grab salt! Polenta burns if you blink!","Five yards under the planks. Three more days and we’ll have the bank shored up. Till then, if you hear a creak, leave the shovel and run.","Tell Paolo at Cinder Crossroads to bring back my accordion before Sunday or I’m charging rent!"],"again":["Saw Matteo from the Fourteenth Road Yard sneaking past Firstmark on Tuesday. If he says he was looking for a dry crossing, ask him why he was carrying my best kettle.","Hungry? Hot stew and bread, cheaper than Sturgeon’s Gate’s inn."],"evening":["Polenta turned out onto the clean cedar board, garlic sizzling in lard. Whole crew stops cursing for twenty minutes."],"rain":["Rain’s what washed out this ditch in the first place! Now it’s back to inspect our masonry."],"winter":["Come November we fold the tents and board in Sturgeon’s Gate till the frost lets go."],"known":["Ah, back for another ladle! Sit on the crate, dry your knees."],"trouble":["Alcide at Cinder Crossroads won’t extend our tobacco tick another day till the payroll pouch shows up.","Seamus bet Pietro two shillings he could lift the corner capstone solo and nearly flattened both his toes."],"about":["Came from Calabria to lay CROWN steel past the northern mines. Learned that a gang works twice as hard for hot cornmeal than cold salt pork.","Good mortar and good soup take the exact same patience."]},"people":"human"},
  {"id":"seamus","name":"Seamus Gallagher","sex":"m","age":33,"trade":"pickman","looks":"mud to the knees, crooked clay pipe, broad grin","temper":"boisterous","day":[[6,"cart","shovels"],[12,"fire","eats"],[13,"cart","tamps"],[21,"sleep"]],"home":"sleep","lines":{"hello":["Watch the wheelbarrow run! Eight tons of granite rubble moved since seven and my back’s only singing a little.","Luigi’s polenta sticks to your ribs better than oatmeal, don’t tell my mother in Cork I said so.","My cousin Pat’s out cutting survey lines east of Crown Shore. Easy life compared to gravel fill!"],"again":["Nearly dropped a granite slab on Pietro’s boot. He invented three brand-new Italian saints on the spot.","Road west toward Stone Keel is solid once you pass our planks."],"evening":["Washing clay off my shins in the ditch bucket. Honest dirt washes clean."],"rain":["Shovelling wet clay is like trying to throw glue off a paddle."],"winter":["Winter means timber camps and dry wool socks. I’ll take cold over mud."],"known":["Mind the soft shoulder, we only tamped the far edge an hour ago!"],"trouble":["Snapped two ash shovel handles on stubborn cobbles this morning.","Pay cart’s been three days overdue and my tobacco pouch is down to cedar crumbs."],"about":["Swung a pick from Crown Shore to Lake Superior. Every mile of iron track rests on fifty miles of blistered palms.","You don’t need a watch when Luigi’s garlic hits the breeze."]},"people":"human"},
  {"id":"pietro","name":"Pietro Conti","sex":"m","age":44,"trade":"stonemason","looks":"stone-chisel pouch at his waist, grey dust in his eyebrows, quiet pride","temper":"exacting","day":[[6,"cart","dresses stone"],[12,"fire","eats"],[13,"cart","lays arch"],[21,"sleep"]],"home":"sleep","lines":{"hello":["Look at that culvert arch. Dry-fitted Shield granite, no mortar needed to hold a draft team!","Seamus throws stone like potatoes. I make it sit like a church wall.","My cousin Silvio’s down south of the lake tuning an organ in an empty chapel. Crazy family."],"again":["Every rock has a natural bed. Find it and the frost won’t move it in fifty winters.","Luigi’s the only boss on the north shore who knows what garlic is for."],"evening":["Chisels wrapped in oiled cloth. My knuckles remember every granite corner."],"rain":["Wet stone shows its hair-cracks plain as ink. Saves me laying a bad block."],"winter":["No masonry in hard frost; ice spits mortar straight out of the joints."],"known":["You looked at the arch keystone first. You’ve got a builder’s eye."],"trouble":["Need one more wedge-shaped granite block to lock the east wing-wall.","Somebody walked off with our spare plumb-line while we ate dinner."],"about":["Cut stone bridges in Lombardy before crossing the ocean. this northern granite is stubborn, so once you shape it, it stays forever.","Good arch never forgets its load."]},"people":"human"},
  {"id":"cornelius","name":"Cornelius Shaw","sex":"m","age":25,"trade":"ballast shoveller","looks":"sunburned neck, oversized straw hat, whistles off-key while digging","temper":"cheerful","day":[[6,"cart","shovels"],[12,"fire","eats"],[13,"woodpile","hauls"],[21,"sleep"]],"home":"sleep","lines":{"hello":["Forty-seven barrows before noon, aiming for ninety by dusk! Then I sleep like a log till five.","You hear any news from Sturgeon’s Gate? Heard the abbey soup’s thicker than usual this week.","Never met a ditch that didn’t look deeper after lunch."],"again":["Pietro wouldn’t let me touch his arch stones after I chipped a corner. Fine by me, gravel doesn’t talk back.","When Paolo brings back the accordion we’ll have half the road dancing by our fire."],"evening":["Blisters hardened into leather last month. Feel like I could shovel gravel straight to the high court."],"rain":["Straw hat droops right over my nose in rain. Looks silly, keeps my eyes dry."],"winter":["Saving every pay packet to buy a team of horses and a clear lot south of the lake."],"known":["Hey, walker! Counted eighty-two barrows today!"],"trouble":["Left my copper harmonica on the culvert ledge and a crow stole it. Probably serenading Cache Bay now.","My left boot sole is flapping like a bass gill."],"about":["Farm boy from Simcoe County who wanted to see the north before settling down. Saw plenty of granite so far.","Whistling keeps the shovel steady, even if Seamus throws gravel at me to stop."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"birch-easel-camp",
 size:"camp",
 kind:"Painters’ island camp",
 on:"island",
 name:"Birch Easel Point",
 x:-4200,
 z:8060,
 yaw:4.71,
 r:26,
 text:"A neat white canvas tent and wooden sketching easel set on flat grey granite in the southern islands, surrounded by damp watercolour boards weighted down with pebbles.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-5,"a":0,"name":"Painters’ Tent","seed":76}
 ],
 props:[
  {"id":"easel","type":"easel","x":4,"z":4,"a":0.4},
  {"id":"fire","type":"fire","x":-5,"z":4,"a":0},
  {"type":"canoe","x":0,"z":24,"a":0.2},
  {"id":"bench","type":"bench","x":4,"z":1,"a":0.4},
  {"type":"crates","x":-5,"z":-2,"a":0.1},
  {"type":"lantern","x":-2,"z":2,"a":0}
 ],
 paths:[
  [0,26,0,-2,1.2]
 ],
 finds:[
  {"id":"paint-tin","x":4,"z":5,"y":0.7,"label":"Peek inside the copper watercolour box","text":"Tubes of Prussian blue, burnt umber, one bottle of fine drawing ink and two silver coins.","give":{"ink":1,"gold":2}}
 ],
 people:[
  {"id":"basil","name":"Basil Haddon","sex":"m","age":38,"trade":"landscape painter","looks":"cobalt blue smudge along his jaw, floppy linen hat, watercolour brush held between his teeth","temper":"rapt","day":[[6,"easel","paints"],[12,"fire","eats"],[13,"easel","paints"],[20,"tent"]],"home":"tent","lines":{"hello":["Don’t move! Your coat is the exact warm ochre I need against that slate water for thirty seconds!","Eleven days on this rock chasing the exact violet-grey of Nipissing twenty minutes before a squall.","Beatrice says I should paint cows in the southern lakes like a sensible man. Cows never turn silver at seven pm!"],"again":["Painted four sheets at dawn and a gust blew two into the channel. The fish have exquisite taste now.","That young draftsman Edwin north of the lake would understand why one birch trunk takes three washes."],"evening":["Gold light lasts nine minutes on granite, then vanishes into indigo. Best nine minutes on the lake."],"rain":["Watercolour in rain paints itself! Mostly into one muddy puddle, alas."],"winter":["One winter I’m coming back with oils and thick mittens to paint blue shadows across frozen snow."],"known":["Stand slightly left of the birch! Yes, magnificent! You may breathe now."],"trouble":["A gull walked straight across my wet sky wash. Beatrice insists three brown footprints improve it.","Running desperately short of clean rag paper and dry matches."],"about":["Left a perfectly dull portrait studio in Crown Shore to paint the Shield before every pine turns into fence posts.","Water here isn’t blue, friend. It’s pewter, iron, spruce and sky all arguing at once."]},"people":"elf"},
  {"id":"beatrice","name":"Beatrice Haddon","sex":"f","age":42,"craft":"patron & camp manager","looks":"sensible tweed jacket, net veil pinned to her hat, ledger of gallery bills","temper":"dry","day":[[7,"fire","boils tea"],[11,"tent","packs"],[15,"bench","reads"],[20,"tent"]],"home":"tent","trade":{"sells":{"ink":4,"cloth":4},"buys":{"berries":2,"fish":2,"bannock":2}},"lines":{"hello":["If Basil asks you to hold still \"thirty seconds\", run. Last fisherman stood till his supper froze.","I fund his paints, paddle his canoe, swat his blackflies and keep him from drinking turpentine instead of tea.","Have you fresh berries or bannock? I will pay handsomely for anything that isn’t boiled oats."],"again":["Basil lost two finished watercolours to the wind Tuesday and wept as if they were crowned princes.","At least the granite here doesn’t harbour cows, though the mosquitoes are twice as ambitious."],"evening":["Lighting cedar smudge to keep the midges off our ears while Basil cleans his sable brushes."],"rain":["Finally a roof over my book and an hour where Basil cannot insist we row three miles for \"better clouds\"."],"winter":["If he drags me back here in January I am staying at the abbey in Sturgeon’s Gate and letting him freeze with his oils."],"known":["Bless you, you brought conversation that isn’t about Prussian blue."],"trouble":["Our canoe paddle cracked a blade pushing off the west shoal, and Basil won’t leave till the light \"settles\".","A loon laughed directly outside our tent at four am and Basil tried to sketch the sound."],"about":["Somebody in the family has to keep the caravan tickets dry and remember which island holds the salt copper.","Truth be told, his sketches of these bays are the best thing he’s ever done. Don’t tell him, he’ll stay till November."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stump-movers",
 size:"camp",
 kind:"Settlers on the move",
 on:"road",
 name:"Broken-Axle Halt",
 x:-2649.85,
 z:3067.79,
 yaw:1.24224,
 r:34,
 text:"A weathered canvas tent pitched beside a tilted settler’s ox-cart with a split rear hub, surrounded by iron pots, quilts and an impatient red ox.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Family Tent","seed":77}
 ],
 props:[
  {"id":"cart","type":"cart","x":5,"z":2,"a":0.5},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"kettle","x":0,"z":4,"a":0},
  {"id":"crates","type":"crates","x":-7,"z":2,"a":0.3},
  {"type":"barrels","x":7,"z":-3,"a":0},
  {"id":"washing","type":"washing","x":-6,"z":-7,"a":0.2},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,34,0,-2,1.4]
 ],
 beasts:[
  {"kind":"ox","x":9,"z":4,"n":1},
  {"kind":"hen","x":-4,"z":7,"n":3}
 ],
 finds:[
  {"id":"wagon-box","x":5,"z":3,"y":0.8,"label":"Check the cracked toolbox","text":"Two wooden wheel pegs and a cloth-wrapped biscuit copper.","give":{"peg":2,"food":1}}
 ],
 people:[
  {"id":"thomas","name":"Thomas Kell","sex":"m","age":38,"trade":"homestead settler","looks":"dusty wool braces, scraped knuckles, stubborn crease between his brows","temper":"guarded","day":[[6,"cart","mends wheel"],[12,"fire","eats"],[13,"cart","shapes spokes"],[21,"tent"]],"home":"tent","lines":{"hello":["Rear hub split three miles east of Harrow Cove. Shaving a new oak sleeve with a drawknife and prayers.","Got a Crown grant for forty acres west of Lungehold, only forty acres won’t walk to a broken cart.","Watch the red ox, he’s bored of standing still and likes chewing strangers’ sleeves."],"again":["Malcolm Fraser told us to move off his grass. Easy to talk tough when your own wheels are round.","Ben’s been quiet as a mouse since Tuesday morning. Too quiet for a thirteen-year-old."],"evening":["Sitting by the coals rubbing axle tallow off my palms. Tomorrow I’ll have that hub banded one way or another."],"rain":["Canvas leaks right over the flour sack if the wind blows east. We shifted the kids under the cart bed."],"winter":["Have to get four walls and a roof up before November snow or we’re spending winter begging a barn loft."],"known":["You didn’t stare at our broken wheel like it was a fairground show. Appreciate it."],"trouble":["My boy Ben hid Malcolm’s brass lot-stake under the stump-puller to stall him. Meant well, nearly jailed us.","Agnes Baird could band this hub in an hour if Malcolm weren’t glaring at us."],"about":["Sold our stony ten acres down near the outer sound for forty good ones up on the Nipissing colonization road. Still believe in it, hub or no hub.","A family on the move learns quick what matters: dry boots, iron pots and a hen that lays inside a crate."]},"people":"orc"},
  {"id":"hannah","name":"Hannah Kell","sex":"f","age":35,"craft":"settler wife","days":[142,133],"looks":"blue cotton apron patched twice, dark hair tied back, calm steady voice","temper":"steady","day":[[6,"fire","cooks"],[10,"washing","scrubs"],[15,"fire","mends"],[21,"tent"]],"home":"tent","trade":{"sells":{"bannock":2,"food":2},"buys":{"wood":2,"peg":2,"cloth":4}},"lines":{"hello":["Kettle’s hot if you want a mug of spruce tea. We haven’t got chairs yet, just two good crates.","Three laying hens travelled forty miles in that wicker basket and still gave us two eggs this morning.","If you’ve spare wooden pins or dry cloth to trade, I’ve fresh bannock off the skillet."],"again":["Céline the mail carrier got chased by a stray dog and blamed our ox. Our ox wouldn’t chase a cabbage.","Essie’s collected four pounds of shiny pebbles into the salt kettle."],"evening":["Mending Ben’s torn jacket by firelight. Odd smear of wagon grease on the elbow, though he swears he didn’t touch the hub."],"rain":["Hens climb right inside the tent flap whenever it rains and glare at Thomas."],"winter":["Once we raise our cabin roof I’m hanging real curtains before we even finish the floor."],"known":["Sit a spell, friend. Good to hear road news from somebody who isn’t telling us to hurry along."],"trouble":["Our blue ticking tore off the tent hem Tuesday night. Don’t know how Ben snagged it on a bare road.","Running short of dry salt and lamp oil."],"about":["Packed four trunks, one spinning wheel and two children onto one cart. Only broke the axle ten miles from our lot.","You make home wherever the iron kettle hangs level."]},"people":"orc"},
  {"id":"ben","name":"Ben Kell","sex":"m","age":13,"trade":"settler boy","looks":"smudge of axle grease on his wrist, patched cap, fidgeting eyes","temper":"defiant","day":[[7,"cart","helps"],[11,"fire","whittles"],[15,"crates","watches road"],[20,"tent"]],"home":"tent","lines":{"hello":["We’re not poaching anybody’s grass! The road allowance is sixty-six feet wide, Pa measured it!","That big pine stump at Harrow Cove isn’t even that tall. I’ve seen bigger stumps in the outer sound.","Don’t look at my sleeve, I helped Pa grease the wheel spindle, that’s all."],"again":["Old Mr. Fraser shouted at our ox just for sniffing his fence! Some welcome for neighbours!","If you pass the stump-puller tripod down west, there’s nothing under the roots. Just dirt."],"evening":["Keeping the fire fed with dry cedar bark so Essie can see her pebbles."],"rain":["Sleeping under the cart bed is actually drier than the tent, plus you can hear the rain drum on the floorboards."],"winter":["Once we build our cabin I’m going to learn to trap foxes like that boy south of the road."],"known":["You’re not going to get Pa in trouble with Harrow Cove, are you?"],"trouble":["I only greased his steps and hid the stake so Fraser’d leave our cart alone. Didn’t see my coat tear.","Pa’s going to tan my hide when he finds out."],"about":["I can yoke an ox and split cedar kindling straight as any grown man. Just wish this wheel hadn’t split right outside the grumpiest village on the shore.","Essie thinks the red ox is our pet. Wait till he pulls a plough."]},"people":"orc"},
  {"id":"essie","name":"Essie Kell","sex":"f","age":9,"trade":"pebble collector","looks":"missing one front tooth, pockets bulging with lake stones, braided pigtails","temper":"bright","day":[[7,"fire","feeds hens"],[11,"crates","sorts stones"],[16,"cart","plays"],[20,"tent"]],"home":"tent","lines":{"hello":["Look! This grey stone has a white stripe all the way round it, which means it’s lucky for wheels!","Our hens are named Martha, Clara and Soup, except Ma says we aren’t actually eating Soup.","Did you see the bandstand built on a tree stump? Ben says it’s silly, I think it’s a giant mushroom!"],"again":["I found a shiny red pebble that sticks to Pa’s sewing needle! Ben said I made it up.","The red ox lets me braid dandelion stems into his ear."],"evening":["Putting my seven best stones in a circle by the tent pole so no wolves step inside."],"rain":["Wet pebbles look twice as pretty as dry ones. Like candies you can’t chew."],"winter":["Ma says when the lake freezes we can walk right out to the islands without a boat!"],"known":["I saved a flat skipping stone for you if you go down to the cove!"],"trouble":["Ma emptied my pebble pocket out of the salt kettle right before supper. Lost my best green one.","Ben’s been grumpy all week and won’t play stick-races in the ditch."],"about":["I’ve got thirty-four stones from every road between the outer sound and here. Each one remembers where we slept.","When we build our house I’m putting the striped stones right by the front step."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"overturned-york",
 household:{"size":"post","why":"he is hiding and keeps nobody by him"},
 size:"camp",
 kind:"Hidden shoreline shelter",
 on:"island",
 name:"Under the York Boat",
 x:-9150,
 z:-5800,
 yaw:3.93,
 r:26,
 text:"An old ribbed York boat propped on boulders with spruce boughs banked along the gunwale, hidden in the reeds of an outer Cache Bay island.",
 buildings:[
  {"id":"boat","type":"leanto","x":0,"z":-4,"a":0,"name":"Overturned Boat Shelter","seed":78}
 ],
 props:[
  {"type":"rowboat","x":5,"z":-2,"a":2.6},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"canoe","x":4,"z":22,"a":0.3},
  {"id":"crates","type":"crates","x":-5,"z":1,"a":0.2},
  {"type":"lantern","x":-2,"z":2,"a":0}
 ],
 paths:[
  [0,26,0,-2,1.1]
 ],
 finds:[
  {"id":"cipher-book","x":-5,"z":1,"y":0.7,"label":"Check the oilskin ledger wrap","text":"A clean bottle of banker’s iron-gall ink and a silver coin slipped inside a torn Crown Shore caravan ticket.","give":{"ink":1,"gold":2}}
 ],
 people:[
  {"id":"julian","name":"Julian Mercer","sex":"m","age":34,"craft":"former bank clerk","looks":"frayed white collar under a wool sweater, neat ink-stained hands, quick watchful eyes","temper":"nervous","day":[[7,"boat","writes"],[12,"fire","boils tea"],[16,"crates","watches water"],[21,"boat"]],"home":"boat","trade":{"sells":{"ink":3,"spirit":4},"buys":{"food":3,"cloth":5,"bannock":3}},"lines":{"hello":["Hold still! No constable’s badge? Good. Keep your voice low, sound carries clear across Cache Bay.","Yes, I live under an overturned boat. Dry as a parlour once you caulk the garboard seam with moss.","If you’ve spare rations or dry cloth, I pay in fine banker’s ink and silver, no questions asked."],"again":["Three weeks since I paddled past Sturgeon’s Gate at night. Nobody checks reedy islands once the barge passes.","My ledger holds every crooked timber loan from Crown Shore to Crown Shore. Two hood-hats asked for me at Sturgeon."],"evening":["Never light a bright flame after dusk. Just dry hardwood coals that don’t throw sparks above the alders."],"rain":["Drums like a copper kettle on the upturned hull. Reminds me of my grandmother’s porch in the royal foundry."],"winter":["Have to slip across to the wagon road before freeze-up, or I’ll be stranded here with nothing but muskrats till April."],"known":["You came in quiet without shouting across the reeds. I appreciate discretion."],"trouble":["Nearly out of food and my coat’s rags. Bring three rations, then help me slip out or send my ledger east.","Every time a loon calls at dawn I think it’s a launch whistle."],"about":["Kept books for a private timber bank in Crown Shore until I noticed the directors were lending on pine limits that didn’t exist. Left with the duplicate ledger before they could blame the clerk.","Never imagined twelve years of neat penmanship would end under a leaky York boat."]},"people":"human"}
 ],
 jobs:[
  {"id":"overturned-york.quiet-passage","giver":"julian","title":"The Ledger Under the Hull","kind":"delivery","offer":"I’m hiding out here with a duplicate timber-bank ledger that proves who swindled half the north shore, and I’m down to three crusts of bread. Bring me three rations quietly first, then help me settle how to get out of Nipissing.","ask":"Supply the man under the York boat","steps":[{"do":"bring","good":"food","n":3,"to":"overturned-york.julian","text":"Julian exhales and tucks the rations into his dry crate. \"Thank heaven. Now I need clean cloth to stitch a plain timber-cruiser’s coat so I can slip east, or else someone needs to hand my sealed ledger note straight to Stationmaster Callaghan at Cinder Crossroads.\"","log":"Brought three rations to Julian Mercer under the York boat."},{"do":"choose","text":"Julian trusts you with his next move. Help him slip away in disguise, or deliver his ledger note to Hugh Callaghan at Cinder Crossroads.","options":[{"say":"Bring Julian two cloth so he can slip away quietly","then":[{"do":"bring","good":"cloth","n":2,"to":"overturned-york.julian","text":"Julian folds the rough cloth with shaking relief. \"Nobody looks twice at a man in grey homespun. Take my fine ink and silver, friend. You saved my neck.\"","log":"Delivered two cloth to Julian so he could escape quietly."}],"end":"escaped"},{"say":"Carry Julian’s sealed ledger note to Hugh Callaghan at Cinder Crossroads","then":[{"do":"carry","parcel":"a sealed bank-ledger packet","to":"cinder-switch.hugh","text":"Hugh breaks the seal, whistles low and locks the pages in his iron safe. \"Well I’ll be damned. That’s why the syndicate paid twice for our posting yard timber. I’ll wire Crown Shore myself and see Mercer gets safe passage.\"","log":"Delivered the timber-bank ledger packet to Stationmaster Callaghan at Cinder Crossroads."}],"end":"exposed"}]}],"reward":{"gold":18,"ink":3},"after":"Whether the wagon road directors like it or not, the numbers are out of the dark now.","changes":{"prop":"york-lantern"}}
 ],
 race:"human",
 roadside:true
},
{
 id:"redpine-loggers",
 size:"camp",
 kind:"Shanty loggers’ camp",
 on:"bush",
 name:"Redpine Fallers",
 x:-5423.71,
 z:-15445.83,
 yaw:1.58316,
 r:22,
 text:"A rough timber lean-to and sleeping tent deep in the tall white pine north of Cache Bay, ringed by knee-deep woodchips and crosscut saws.",
 buildings:[
  {"id":"lean","type":"leanto","x":-6,"z":-4,"a":0.2,"name":"Fallers’ Shanty","seed":79},
  {"id":"tent","type":"tent","x":7,"z":-4,"a":-0.2,"name":"Cook Tent","seed":80}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"id":"sawhorse","type":"sawhorse","x":-6,"z":5,"a":0.3},
  {"id":"woodpile","type":"woodpile","x":8,"z":5,"a":0.1},
  {"type":"woodpile","x":-10,"z":-1,"a":0.5},
  {"type":"stump","x":4,"z":9,"a":0},
  {"type":"kettle","x":1,"z":4,"a":0},
  {"type":"lantern","x":-2,"z":2,"a":0}
 ],
 paths:[
  [0,16,0,-2,1.4]
 ],
 beasts:[
  {"kind":"horse","x":10,"z":-2,"n":1}
 ],
 finds:[
  {"id":"axe-wedge","x":-6,"z":5,"y":0.8,"label":"Check the sawyer’s tool log","text":"A clean iron splitting wedge and two pine-pitch coins left by the filing bench.","give":{"wedge":1,"gold":2}}
 ],
 people:[
  {"id":"gus","name":"Gus Lindholm","sex":"m","age":47,"craft":"boss faller","looks":"broad wool suspenders, spruce resin in his beard, steel tape clipped to his belt","temper":"blunt","day":[[5,"woodpile","notches"],[12,"fire","eats"],[13,"sawhorse","files"],[21,"lean"]],"home":"lean","trade":{"sells":{"wood":2,"maple":5,"wedge":4},"buys":{"peasoup":3,"bannock":2,"oil":3}},"lines":{"hello":["Look up before you walk under a notched pine! Dead limbs drop faster than prayers.","Cutting early before the snow gets hip-deep. Straight white pine here runs eighty feet without a branch.","Need dry timber or hard maple? Take what you can carry, cash or hot pea soup."],"again":["André and Pekka argue over who felled the widest butt last Tuesday. Both of them lied by six inches.","My cousin’s looking for honest winter chopping south of the lake if any homestead needs a hand."],"evening":["Saws hung dry on wooden pegs so the damp doesn’t pit the raker teeth."],"rain":["Wet bark turns a skidding trail into butter. Horse likes it, men hate it."],"winter":["Wait till December when the swamps lock hard; we’ll skid forty logs a day down to the Cache Bay rollway."],"known":["You checked the crown before stepping past the stump. You’ve worked bush before."],"trouble":["A hollow butt pinched André’s seven-foot crosscut clean in half this morning.","Niall burned the beans twice this week and blamed the birch smoke."],"about":["Felled pine from the capital to the Sturgeon for twenty-five seasons. Still love the crack when a big trunk finally leans.","A good faller puts a tree down right on a driven stake without crushing a single sapling beside it."]},"people":"orc"},
  {"id":"andre","name":"André Leduc","sex":"m","age":35,"trade":"crosscut sawyer","looks":"missing one sleeve button, red sash over flannel, teeth filing gauge in his pocket","temper":"competitive","day":[[6,"sawhorse","saws"],[12,"fire","eats"],[13,"woodpile","bucks"],[21,"lean"]],"home":"lean","lines":{"hello":["Don’t ride the saw, câlisse! Pull clean, let the rakers clear the dust, and never push on the return stroke.","Thirty-eight inches across the butt on my pine yesterday! Gus measured it with a crooked stick!","Smell that fresh white-pine resin? Beats town perfume ten to one."],"again":["Pekka thinks a skid-horse does all the hard work. Let him pull a seven-foot blade through frozen hemlock once.","Tell Louise Gagnon at Cinder Crossroads our logs are clean to the heart, zero shake."],"evening":["Rubbing coal-oil down the blade to wash off pine gum. Keeps her singing tomorrow."],"rain":["Rain washes the pitch right off the saw teeth. Fastest cutting we get all autumn."],"winter":["Cold air carries the ring of a crosscut half a mile across the ridge."],"known":["Still got dry boots? You must have stayed north of the cedar hollow."],"trouble":["Pinched my favourite Simonds blade in a wind-twisted trunk. Took three maple wedges to free her.","Niall’s salt pork was tough enough to sole my pacs."],"about":["Two men on a crosscut have to breathe in time like dancers, only with more sawdust in their ears.","My father drove logs down the eastern pass; I’d rather stay dry up on the ridge."]},"people":"orc"},
  {"id":"pekka","name":"Pekka Mäki","sex":"m","age":41,"trade":"skidder","looks":"heavy iron logging chain coiled over his shoulder, quiet broad face","temper":"steady","day":[[6,"woodpile","skids"],[12,"fire","eats"],[13,"woodpile","decks"],[20,"lean"]],"home":"lean","lines":{"hello":["Stand clear of the drag-chain. When a pine butt catches a root, the chain snaps sideways like a whip.","My grey gelding pulls smarter than half the crew. Stops the second he hears a branch crack.","Decking logs neat now saves two days of swearing come January."],"again":["André talks louder than his saw. Good partner all the same.","Found three rifled beehives east of here in the bush. Big black bear had himself a banquet."],"evening":["Rubbing linseed oil into the horse collar so his shoulders don’t gall."],"rain":["Mud greases the skidway fine till it hits the uphill grade."],"winter":["Ice roads are a skidder’s heaven. One horse moves four tons without breaking a sweat."],"known":["Good sense standing uphill of the log deck."],"trouble":["One hook on my skidding tongs bent open on a stubborn red pine.","Bears have been sniffing around Niall’s molasses keg since Tuesday."],"about":["Skidded timber in Michigan before crossing north to Nipissing. Same pine, colder wind, quieter nights.","Take care of your horse first and your chains second."]},"people":"orc"},
  {"id":"niall","name":"Niall MacDonald","sex":"m","age":55,"trade":"shanty cook","looks":"sooty flour-sack apron, copper triangle hanging from a branch, dry scowl","temper":"irascible","day":[[4,"fire","bakes"],[11,"tent","serves"],[16,"fire","boils"],[21,"tent"]],"home":"tent","lines":{"hello":["No talking at the bench! Eat your beans, drink your tea and get your muddy boots back to the stumps!","A shanty cook runs on silent meals and dry birch firewood. Anybody brings me wet poplar eats raw oats.","Yes, I burned the Tuesday beans. A red squirrel dropped a spruce cone straight into my damper!"],"again":["Colin keeps sneaking molasses crusts out of my bake-kettle when he thinks I’m splitting kindling.","Four hungry fallers eat as much salt pork as twelve town clerks."],"evening":["Setting thirty-six biscuits in the Dutch oven buried under hot ashes for four am."],"rain":["Damp wood hisses like a basket of geese and takes twice as long to brown a crust."],"winter":["When the molasses freezes solid in the jug I chop it with a hatchet and hand out sweet splinters."],"known":["You wiped your spoon before handing it back. Better manners than my whole crew."],"trouble":["A bear dragged my empty syrup cask into the spruce last night. Didn’t even leave the lid.","Running short of baking soda till the Saturday supply horse comes up from Cache Bay."],"about":["Cooked in twelve lumber camps from the lower river to Sturgeon’s Gate. A quiet table finishes supper in eight minutes flat.","Rule of the shanty: never argue with the man who holds the hot kettle."]},"people":"orc"},
  {"id":"colin","name":"Colin Fraser","sex":"m","age":20,"trade":"chore-boy & river hand","looks":"patched red flannel, crooked knit cap, copper whistle sticking out of his pocket","temper":"eager","day":[[6,"sawhorse","piles brush"],[11,"fire","hauls wood"],[15,"woodpile","swamps"],[21,"lean"]],"home":"lean","lines":{"hello":["Swamping brush ahead of the skidding horse! Gus says next winter he’ll put me on the small end of a crosscut.","Don’t tell Niall I’m talking while holding the firewood basket; he’ll dock my pie slice.","My great-uncle Malcolm’s down south at Harrow Cove. Still stubborn as an oak root, is he?"],"again":["Found a hollow cedar stump full of chalked road gang numbers west of here! Looked like somebody’s treasure map.","Pekka lets me drive the gelding back to camp on flat ground."],"evening":["Practising jigs on my copper whistle fifty yards downwind so Niall doesn’t throw a boot at me."],"rain":["Swamping wet spruce boughs soaks you to the elbows in three minutes flat."],"winter":["Can’t wait for spring drive! Going to ride logs right down past Pike Rapids Mill."],"known":["Hey! If you see Great-Uncle Malcolm at Harrow Cove, tell him I’m taller than his bandstand rail now!"],"trouble":["Niall caught me licking the molasses spoon and made me stack an extra cord of dry birch.","Lost my wool mitten near the fire-watcher’s ladder west of camp."],"about":["First season in a real shanty camp. Hardest work I’ve ever done and the best sleep of my life.","Wait till spring when I walk into Crown Shore with a whole winter’s wages jingling!"]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"sandspit-nets",
 size:"camp",
 kind:"Island net camp",
 on:"island",
 name:"Westbar Net Camp",
 x:-720,
 z:1420,
 yaw:4.97,
 r:38,
 text:"A weathered canvas tent and cedar fish-racks pitched on the sheltered west end of Sandy Island, where three gill-netters salt pickerel off the open bar.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-4,"a":0,"name":"Netters’ Tent","seed":81}
 ],
 props:[
  {"id":"fishrack","type":"fishrack","x":-6,"z":3,"a":0.2},
  {"type":"fishrack","x":6,"z":3,"a":-0.2},
  {"id":"nets","type":"nets","x":7,"z":-3,"a":0.3},
  {"id":"fire","type":"fire","x":0,"z":5,"a":0},
  {"id":"barrels","type":"barrels","x":-7,"z":-3,"a":0},
  {"id":"canoe","type":"canoe","x":0,"z":34,"a":0.2},
  {"type":"lantern","x":2,"z":3,"a":0}
 ],
 paths:[
  [0,38,0,-2,1.2]
 ],
 finds:[
  {"id":"salt-cask","x":-7,"z":-2,"y":0.8,"label":"Check the spare float basket","text":"Two fresh fillets of smoked whitefish and a bright silver coin wrapped in oiled rag.","give":{"whitefish":2,"gold":1}}
 ],
 people:[
  {"id":"murdo","name":"Murdo MacCallum","sex":"m","age":44,"craft":"net-boss","looks":"sun-bleached canvas hat, brine-whitened knuckles, squint from open-water glare","temper":"steady","day":[[5,"canoe","lifts nets"],[11,"fishrack","cleans"],[16,"nets","mends"],[21,"tent"]],"home":"tent","trade":{"sells":{"fish":2,"whitefish":4},"buys":{"food":2,"sugar":3,"oil":3}},"lines":{"hello":["Haul your bow past the wet sand; a west chop comes up quick on this end of Sandy Island.","Pickerel and whitefish running off the west shoal. Bess rows from Pinebar every third day for our casks.","Want fresh fish or smoked fillets without rowing all the way to the east spit?"],"again":["Caught a four-foot sturgeon yesterday and cut two meshes to free her. Bad luck bullying an old fish.","Watch the dead red pines inland from the beach; one big summer blow laid half a grove flat years back."],"evening":["Nets hung clear of the sand, salt barrels headed tight. Best sunset on the whole lake sits right off this bar."],"rain":["Flat calm after a rain shower brings every pickerel up over the shallow sand."],"winter":["We pull the tent down in late October and move east to Pinebar Point before the first skim ice."],"known":["Your oar strokes are cleaner than Rory’s. Want a summer berth?"],"trouble":["A pair of bold bald eagles watch us clean fish every morning and dive for anything we drop within ten yards.","Salt ran low before Bess’s last skiff made the crossing."],"about":["Fished Georgian Bay as a boy, came to Nipissing for shallower water and quieter nights.","Sand gets in your tea, your boots and your ears, and you still wouldn’t trade the island for a street."]},"people":"human"},
  {"id":"rory","name":"Rory Brennan","sex":"m","age":28,"trade":"fish salter","looks":"rolled oilskin apron, salt-crusted forearms, red kerchief","temper":"cheerful","day":[[6,"barrels","salts"],[12,"fire","cooks"],[14,"fishrack","turns"],[21,"tent"]],"home":"tent","lines":{"hello":["Mind the brine tub! One splash on fresh leather turns your boots white as birch bark.","Layer of coarse salt, layer of split pickerel, press till the pickle rises clear. Simple craft!","Mags beat me three times straight at rowing round the west point. Says my left arm’s lazy."],"again":["Hear a bell clanking down the south sandbar whenever wind blows south. Probably a stray channel buoy.","Bess brings us René’s bannock from Pinebar Point when the water’s smooth."],"evening":["Rinsing salt cracks off my knuckles in sweet lake water. Stings for ten seconds, sleeps like a baby after."],"rain":["Have to throw oiled canvas over the drying racks fast or the whole day’s cure turns soggy."],"winter":["Spend winters cutting firewood near Lungehold and dreaming of warm July sand."],"known":["Brought any fresh blueberries off the mainland? I’d trade two fat pickerel for a cup!"],"trouble":["A raccoon swam over, or rode a driftwood log, and stole three salted fillets last night.","My gutting knife needs a fresh turn on Duncan’s wheel."],"about":["My cousin’s a cooper in Crown Shore, so I grew up smelling fish brine before I could spell my own name.","Good fish tastes like cold water and clean woodsmoke."]},"people":"human"},
  {"id":"mags","name":"Mags Delaney","sex":"f","age":31,"trade":"boat-handler","looks":"cropped brown hair under a wool cap, calloused oar-palms, quick laugh","temper":"brisk","day":[[5,"canoe","rows"],[11,"nets","clears"],[15,"canoe","patches"],[20,"tent"]],"home":"tent","lines":{"hello":["Two inches of water over sand fifty yards out, then suddenly twelve feet cold. Read the colour, not the chart.","Murdo sets the nets, Rory salts the casks, and I keep the skiff upright when the west wind picks a fight.","Seen any red-painted skiffs lurking south of the island? Callum warned us about net-poachers."],"again":["Beat Rory round the west point by six boat lengths before breakfast. He blamed a weed on his rudder.","The sand here squeaks under dry boots when you walk fast along the waterline."],"evening":["Caulking a small seam near the bow stem with warm spruce pitch before dew settles."],"rain":["Put on oilskins and pull steady. Rain makes the lake look like hammered pewter."],"winter":["When the water locks up I mend canvas sails at Ash Isle till ice-out."],"known":["Good steady step stepping out on soft sand. You’ve done island landings before."],"trouble":["Found a drifting piece of tarred net float washed up on our west beach yesterday, cut clean with a blade.","Our spare oarlock pin rolled into the reeds during Tuesday’s squall."],"about":["Grew up rowing fish-towboats out of Callander Bay. A boat listens to your shoulders, not your shouting.","Best office in the realm is six feet of cedar floorboards and fifty miles of open sky."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"drift-skiff-camp",
 size:"camp",
 kind:"Night spearers’ camp",
 on:"shore",
 name:"Weedy Bay Spearers",
 x:-1900,
 z:6000,
 yaw:0.26,
 r:28,
 text:"A birchbark canoe propped sideways as a lean-to on a reedy south-shore point, with a pine-knot iron jack-lantern and two three-pronged spears.",
 buildings:[
  {"id":"shelter","type":"leanto","x":0,"z":-4,"a":0,"name":"Upturned Canoe Shelter","seed":82}
 ],
 props:[
  {"type":"canoe","x":5,"z":-2,"a":2.7},
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"id":"fishrack","type":"fishrack","x":5,"z":2,"a":0.2},
  {"id":"woodpile","type":"woodpile","x":-6,"z":2,"a":0},
  {"type":"lantern","x":-2,"z":4,"a":0}
 ],
 paths:[
  [0,28,0,-2,1.1]
 ],
 finds:[
  {"id":"pitch-knots","x":-6,"z":2,"y":0.6,"label":"Check the fatwood bundle","text":"Resinous pine knots cut for night spearing, plus a copper of spruce gum and a coin.","give":{"gum":2,"gold":1}}
 ],
 people:[
  {"id":"luc","name":"Luc Desjardins","sex":"m","age":37,"craft":"night spearer","looks":"rolled trouser cuffs, three-tined iron spear propped beside him, quiet dark eyes","temper":"calm","day":[[8,"shelter","sleeps"],[14,"woodpile","splits pitchwood"],[19,"fire","lights jack"],[22,"fire"]],"home":"shelter","trade":{"sells":{"fish":2,"spitfish":2},"buys":{"oil":3,"food":2}},"lines":{"hello":["Shh, keep off the gravel. Big northern pike lie right inside the weeds when the bay turns glassy.","We sleep till noon and spear by fatwood jack-light after dark. Whole bay glows green under the bow.","Want fresh roast fish? Better than chewing hardtack on a lonely bay."],"again":["Dan steadies the bow while I strike. Took two summers to stop dumping each other in three feet of mud.","Water’s clearest right after sundown before the night breeze ripples the reeds."],"evening":["Pitch-pine knots split fine and stacked in the iron bow basket. Now our workday starts!"],"rain":["Rain dimples the water so you can’t see three inches down. Night off for both of us."],"winter":["Wait for clear black ice in December, chop a dark hole and spear pike through a blanket tent."],"known":["Quiet walker. Come sit by the reeds after dusk if you want to see a twelve-pound pike roll."],"trouble":["A wash-tub snapping turtle bit clean through my spear shaft last night and swam off looking proud.","Need fresh pine knots; damp cedar spits sparks down my collar."],"about":["Learned night spearing from my uncle on the French River. Half patience, half aiming two inches lower than the fish looks.","Daytime fishermen splash too much. Night belongs to the quiet ones."]},"people":"human"},
  {"id":"dan","name":"Dan Hogan","sex":"m","age":33,"trade":"lantern-holder & paddler","looks":"soot-smudged cap brim, scarred paddles, amused drawl","temper":"dry","day":[[8,"shelter","naps"],[14,"fishrack","smokes fish"],[19,"fire","packs canoe"],[22,"fire"]],"home":"shelter","lines":{"hello":["My job’s simple: paddle without a drip while Luc stands on the bow holding burning pine knots.","Never once set Luc’s hat on fire. Singed his left eyebrow in ’97, which he still mentions every Tuesday.","Plenty of lonely bays down here if you want peace from the roads."],"again":["Saw those Crown Shore painters on Birch Easel Point. The fellow nearly fell in trying to sketch our jack-light.","Roast pike with wild salt beats any hotel supper."],"evening":["Pine smoke keeps the mosquitoes back ten feet while we rig the bow jack."],"rain":["Good excuse to roll under the canoe hull and listen to the frogs argue."],"winter":["I hire out to cut ice on Sandy Island come January, then come right back to the weeds in May."],"known":["Step soft, Luc’s already eyeing a shadow by the lily pads."],"trouble":["Iron jack-basket rusted a hole right through the bottom and dropped a glowing coal onto my bare toe.","Running out of dry matches in this damp hollow."],"about":["You see a different lake at midnight: otters whistling in the rushes, loons answering across three bays, zero galleys.","Just remember not to sneeze while steering a bow-heavy canoe."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"blind-line-rodmen",
 size:"camp",
 kind:"Bush survey camp",
 on:"bush",
 name:"Blind-Line Rodmen",
 x:-3422,
 z:11950.64,
 yaw:0.48498,
 r:20,
 text:"A smudged canvas fly pitched deep in the south-eastern spruce bush along a fresh blazed township side-line, with two very cross surveyors swatting at blackflies.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-4,"a":0,"name":"Rodmen’s Tent","seed":83}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"id":"telescope","type":"telescope","x":5,"z":2,"a":0.3},
  {"id":"crates","type":"crates","x":-5,"z":2,"a":0.1},
  {"id":"woodpile","type":"woodpile","x":-6,"z":-4,"a":0},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,14,0,-2,1.1]
 ],
 finds:[
  {"id":"transit-case","x":-5,"z":2,"y":0.7,"label":"Check the damp field-note crate","text":"A spare copper of waterproof India ink and two silver coins wrapped in survey tape.","give":{"ink":1,"gold":2}}
 ],
 people:[
  {"id":"nigel","name":"Nigel Finch","sex":"m","age":32,"craft":"bush transitman","looks":"swollen ear from blackflies, torn tweed waistcoat, mud-caked puttees","temper":"exasperated","day":[[6,"telescope","sights"],[12,"fire","fumes"],[14,"telescope","checks"],[21,"tent"]],"home":"tent","trade":{"sells":{"ink":4},"buys":{"food":3,"peasoup":4,"salve":4}},"lines":{"hello":["Tell me you have tea! Or salve! Or papers declaring this entire swamp belongs to the lower river!","Running a blind line south of Ash Isle: four beaver ponds, three alder bogs, and zero flat acres.","See Arthur Sterling up north? Tell him I’ll trade his four-inch error for forty thousand blackflies!"],"again":["Olivier dropped our last tea in a cedar puddle yesterday. Haven’t spoken a full sentence to him since.","My left ear feels like a boiled turnip."],"evening":["Piling green alder branches on the fire till we can’t see our own knees. Only way to eat supper without inhaling protein."],"rain":["Rain washes the ink right out of my field book and turns my boots into two cold wells."],"winter":["Why on earth Crown Shore insists on bush surveys in fly season instead of February is a mystery beyond mathematics."],"known":["Any tea in that pack? I’ll pay double! Even willow bark at this point!"],"trouble":["Out of tea and salve, and our Ash Isle runner forgot which blaze we turned south on.","A curious porcupine chewed both leather straps off my tripod case last night."],"about":["Trained on tidy town lots at Crown Shore. Nobody mentioned the north country was fifty percent granite and fifty percent swamp.","Still, the line is straight to the second of arc. Even the beavers have to admit it."]},"people":"human"},
  {"id":"olivier","name":"Olivier Caron","sex":"m","age":26,"trade":"bush rodman","looks":"red-and-white sighting rod propped by the fire, grease-smeared neck for flies, wry smile","temper":"cheerful","day":[[6,"woodpile","cuts stakes"],[12,"fire","cooks"],[14,"crates","logs"],[21,"tent"]],"home":"tent","lines":{"hello":["Bonjour! Mind Mr. Finch, no tea since Tuesday and he’s blaming the whole granite ridge on me! Pauvre p’tit pit.","Hold a survey rod straight in waist-deep muck while breathing midges. Builds character, eh?","Did you pass that upright harp stranded out in the alders west of here? Nearly dropped my rod laughing!"],"again":["I offered Nigel hot pine-needle tea this morning. He looked at me as if I’d offered him boiled boots.","Two more miles east and we hit the high granite ridge where the breeze blows the flies clean away."],"evening":["Rubbing pork grease behind my ears and listening to Nigel curse Crown Shore in three tenses."],"rain":["At least rain stops the blackflies biting for an hour! Nigel still scowls at it."],"winter":["Give me snowshoes and zero bugs any month of the year."],"known":["Bring Nigel a copper of tea and he’ll name a creek after you!"],"trouble":["Yes, I dropped the tea off a wet cedar log. In my defence, a grouse exploded under my nose!","Our spare sighting flag tore clean off in a hawthorn tangle."],"about":["Grew up on a bush farm near Sturgeon’s Gate, so mud and blackflies don’t surprise me. Watching an Englishman meet them for the first time is worth the wages.","Straight blaze, loud voice, thick skin. Whole trade of a rodman."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"blueberry-pickers",
 size:"camp",
 kind:"Berry-pickers’ camp",
 on:"island",
 name:"Burned-Rock Pickers",
 x:2240,
 z:6120,
 yaw:5.24,
 r:34,
 text:"A bright patch of canvas tent and simmering copper jam kettles set on fire-scarred granite in the south-channel islands, purple-stained baskets stacked beside the embers.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-4,"a":0,"name":"Pickers’ Tent","seed":84}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"kettle","x":0,"z":4,"a":0},
  {"id":"crates","type":"crates","x":-5,"z":3,"a":0.2},
  {"id":"barrels","type":"barrels","x":5,"z":2,"a":0},
  {"id":"canoe","type":"canoe","x":0,"z":32,"a":0.3},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,34,0,-2,1.2]
 ],
 finds:[
  {"id":"jam-crock","x":-5,"z":3,"y":0.8,"label":"Check the cooled berry basket","text":"Three brimming scoops of sweet wild blueberries and a cloth-wrapped grunt cake.","give":{"berries":3,"grunt":1}}
 ],
 people:[
  {"id":"odette","name":"Odette Tremblay","sex":"f","age":43,"craft":"berry-picker","looks":"purple-stained fingertips, wide cotton sunbonnet, warm quick laugh","temper":"warm","day":[[6,"crates","picks"],[12,"fire","boils jam"],[15,"crates","sorts"],[20,"tent"]],"home":"tent","trade":{"sells":{"berries":2,"grunt":3,"sugar":3},"buys":{"food":2,"cloth":4,"wood":2}},"lines":{"hello":["Hold out your palm, mon ami! Taste a wild granite blueberry and you’ll never buy a tame garden berry again, c’est vrai!","Ten years after fire sweeps these south islands, every granite crack fills solid with sweet lowbush berries, c’est beau!","Twelve crocks of jam boiled since Monday, and my boy Léo ate three more straight off the vine, le petit coquin!"],"again":["Soren from Sooty Point traded us two boxes of matches for a hot pan of berries yesterday. Good bargain, pas vrai?","Want fresh blueberries or hot blueberry grunt? Best price on the south channel, viens goûter!"],"evening":["Skimming purple foam off my copper kettle while the loons start calling between the islands."],"rain":["Wet berries squash in the basket, câlisse, so we sit under canvas and eat the bruised ones with maple sugar."],"winter":["One spoon of July jam on January oatmeal brings the warm granite rock straight back to your kitchen."],"known":["Purple thumbs already! You’ve been raiding the south cracks yourself!"],"trouble":["A black bear swam out hunting our jam kettle, tabarnac! Simone banged two pie pots till he paddled right back!","Sugar sack is getting thin for our last three baskets, ostie."],"about":["My sisters and I come out to these burned islands every August since we were girls in Nipissing village.","Nothing beats sleeping on warm stone with the smell of boiling jam drifting through the pines."]},"people":"orc"},
  {"id":"simone","name":"Simone Labelle","sex":"f","age":49,"trade":"jam boiler","looks":"copper skimmer in her hand, red scarf tied over grey-streaked hair, sharp grin","temper":"feisty","day":[[6,"fire","stokes"],[11,"fire","boils"],[16,"barrels","seals crocks"],[20,"tent"]],"home":"tent","lines":{"hello":["Don’t breathe over my sealing wax! Every jar has to pop tight before we canoe back to Kiln.","Chased a three-hundred-pound bear back in the lake with two pie pots and my loudest voice. He’s cured!","Léo! Stop dipping bannock crusts into my cooling pan!"],"again":["Odette picks clean; Claire talks to the chipmunks; I keep the fire steady and the bears polite.","Good jam takes equal parts berries, sugar and stubbornness."],"evening":["Wax poured neat across twelve stone crocks. Arms ache and smell like summer."],"rain":["Damp wood smokes up the jam if you’re careless. I keep dry birch bark tucked inside the tent."],"winter":["Come December every family on the south road knocks at my door asking if I’ve one spare crock left."],"known":["Taste off the wooden spoon! Just right, not too runny!"],"trouble":["Need dry birch kindling; island driftwood burns too salty and fast for slow jam.","Saw strange men with rifles camping on the long island north of here. We steer wide of them."],"about":["Never met a bear or a tax collector who enjoyed loud copper plates.","Wild Nipissing berries grow sweeter on bare rock than anywhere in the south country."]},"people":"orc"},
  {"id":"claire","name":"Claire Labelle","sex":"f","age":46,"trade":"berry-picker","looks":"woven splint basket slung from her waist, humming softly, amused eyes","temper":"gentle","day":[[6,"crates","picks"],[12,"fire","rests"],[14,"crates","picks"],[20,"tent"]],"home":"tent","lines":{"hello":["Check the narrow rock cracks where moss holds dew. Fattest berries hide there from the gulls.","A chipmunk sat right on my boot toe this morning with both cheeks blue as ink.","Our canoe rides two inches lower going home than coming out. Best kind of cargo."],"again":["Simone tells the bear story louder every evening. By Friday that bear will be wearing a hood.","If you row past the stone cairn north-west of here, mind the submerged flat rock on the east side."],"evening":["Picking stray pine needles out of the afternoon pail while the lake goes pink."],"rain":["Smell of rain on warm sun-baked granite is the finest smell in the north."],"winter":["In winter I stitch splint baskets by the stove ready for next August’s picking."],"known":["Walk soft along the bare ridge; the best patches grow right beside the juniper."],"trouble":["Léo dropped my favourite copper berry-rake between two boulders and can’t quite reach the handle.","Gulls steal straight from an uncovered basket the second you turn your back."],"about":["Three sisters, one big canoe and three weeks away from laundry tubs and cow bells. Best holiday in the realm.","You pick twice as fast when you’re not hurrying."]},"people":"orc"},
  {"id":"leo","name":"Léo Tremblay","sex":"m","age":12,"trade":"berry-eater","looks":"chin stained bright violet, barefoot on warm rock, grin full of mischief","temper":"cheeky","day":[[7,"crates","nibbles"],[11,"canoe","skips stones"],[15,"fire","watches kettle"],[20,"tent"]],"home":"tent","lines":{"hello":["Aunt Simone says my pail’s half full from gravity! I say the big ones jump right in my mouth!","Bet I can skip a flat stone seven times across this cove! My record’s nine!","Did you see the bear? Aunt Simone yelled so loud even the loons flew off!"],"again":["Ma checks my tongue every noon to see how much jam I cost her. Today it’s dark blue.","I found a neat old stone box on the island north of here with shiny oil pots inside!"],"evening":["Roasting a fat perch on a green willow stick before Aunt Simone chases me to bed."],"rain":["Rain turns the bare rock slick as a barn roof! Best sliding in Nipissing!"],"winter":["Next summer Ma says I’m big enough to paddle the stern all the way from Ash Isle."],"known":["Want to see me hit nine skips? Watch that flat grey one!"],"trouble":["Dropped Claire’s berry-rake down a rock crack chasing a snake. Still fishing for it with a forked stick.","Aunt Simone hid the cooled grunt pan on top of the tent pole."],"about":["Best week of the whole year! No hoeing turnips, no chopping kindling, just warm rocks and purple fingers.","Only rule on the island: don’t spill the full pail or you swim home."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"ties-and-tallow",
 size:"camp",
 kind:"Tie-hewers’ camp",
 on:"road",
 name:"Ties & Tallow",
 x:1482.61,
 z:-13208.45,
 yaw:-3.08719,
 r:28,
 text:"A neat cedar-bark lean-to beside stacks of freshly squared wagon road ties off the north-east road, smelling of cedar chips, hot stone steam and broadaxe oil.",
 buildings:[
  {"id":"lean","type":"leanto","x":0,"z":-4,"a":0,"name":"Hewers’ Lean-to","seed":85}
 ],
 props:[
  {"id":"sawhorse","type":"sawhorse","x":-6,"z":3,"a":0.2},
  {"id":"woodpile","type":"woodpile","x":6,"z":3,"a":0},
  {"type":"woodpile","x":8,"z":-3,"a":0.2},
  {"id":"fire","type":"fire","x":0,"z":5,"a":0},
  {"type":"stones","x":-6,"z":-4,"a":0},
  {"type":"kettle","x":1,"z":5,"a":0},
  {"type":"lantern","x":-2,"z":3,"a":0}
 ],
 paths:[
  [0,28,0,-2,1.3]
 ],
 finds:[
  {"id":"hewer-chalk","x":6,"z":3,"y":0.8,"label":"Check the top cedar tie stack","text":"A tally bundle of four crisp maple pins and a coin wedged under the chalk marker.","give":{"peg":4,"gold":1}}
 ],
 people:[
  {"id":"vaino","name":"Väinö Korhonen","sex":"m","age":38,"craft":"broadaxe lead","looks":"broad chest, linen shirt rolled past sun-browned elbows, broadaxe bevel polished bright","temper":"dry","day":[[6,"sawhorse","scores"],[12,"fire","eats"],[13,"woodpile","hews"],[20,"lean"]],"home":"lean","trade":{"sells":{"wood":2,"peg":1},"buys":{"food":2,"oil":3,"meat":4}},"lines":{"hello":["Stand on the right side of the log. Left side is where the twelve-inch broadaxe lands.","Cousin Onni at Cinder Crossroads says we hide thin planks underneath. Tell him to bring his thumb and measure every last one. I’ll hold the stack up for him.","Eight feet long, two flat faces, twenty-eight planks a day. Good dry cedar holds a spike twenty years."],"again":["Heated stones behind the lean-to for a proper steam wash at dusk. Only way to clear cedar dust.","Road east of here runs along the north edge of the reserve; we cut strictly north of the gravel."],"evening":["Broadaxe oiled with mutton tallow, stones hissing under a ladle of creek water. Cleanest men on the line."],"rain":["Wet cedar peels smooth, though the broadaxe wants a firm grip."],"winter":["Frost makes cedar ring like bell-metal under the scoring axe."],"known":["You stood clear of the chip line without being told. Good sense."],"trouble":["A buyer tried culling six sound ties for one pin-knot. Sanna sold him all six plus two extra.","Need fresh mutton tallow or oil to keep the blades bright in damp air."],"about":["Came from Ostrobothnia with Onni and Armo. Finns know two things better than anybody: broadaxes and hot stones.","A crooked tie makes a crooked bridge; my name stays chalked on every stack."]},"people":"orc"},
  {"id":"armo","name":"Armo Korhonen","sex":"m","age":31,"trade":"bark peeler & scorer","looks":"spud-bar tucked under his arm, pale braided moustache, resin on his trousers","temper":"cheerful","day":[[6,"woodpile","peels"],[12,"fire","eats"],[13,"sawhorse","scores"],[20,"lean"]],"home":"lean","lines":{"hello":["Peel the bark clean before the broadaxe hits, or grit dulls Väinö’s edge and he glares till Friday!","Thirty planks scored before noon! Beat Onni by six, even with a nick in my axe. He’s gone to count them again. That’ll cost him another two.","Smell fresh cedar shavings? Keeps moths out of wool and keeps the camp smelling clean."],"again":["Sanna keeps our tally book sharper than a bank clerk. Nobody cheats three Korhonens twice.","That ditched wagon road tread cart east of here had a funny note chalked inside the lid."],"evening":["Throwing cold water on the hot sauna stones while Väinö shouts it isn’t hot enough yet."],"rain":["Rain loosens bark right off the log. I finish two hours ahead of the axe."],"winter":["Winter snow stacks make a fine wall to hold steam round the hot stones."],"known":["Still got your eyebrows? Good, don’t sit too close to the steam stones!"],"trouble":["Chipped my bark-spud on an iron spike buried in a cedar. Someone nailed a sign there twenty years back!","Porcupine chewed the salty sweat right out of my axe handle last night."],"about":["Score the log every eight inches with a chopping axe, then Väinö airship it smooth as a table with the broadaxe.","Good rhythm makes eight hours feel like four."]},"people":"orc"},
  {"id":"sanna","name":"Sanna Korhonen","sex":"f","age":35,"craft":"camp cook & tally-keeper","looks":"blue wool kerchief, wooden tally-board on a cord, calm direct gaze","temper":"shrewd","day":[[5,"fire","bakes rye"],[11,"woodpile","tallies"],[16,"fire","cooks"],[20,"lean"]],"home":"lean","trade":{"sells":{"bannock":2,"stew":3},"buys":{"berries":2,"fish":2,"grain":3}},"lines":{"hello":["Two hundred fourteen bridge planks stacked and counted twice. Tell the buyer to bring his own chalk. Last time he used mine to knock six off the tally.","Fresh dark bannock and hot stew if you’re walking the north road. Cash or clean berries.","Väinö and Armo swing the steel; I keep the tally, cook the pot and win the arguments."],"again":["Louise Gagnon at Cinder Crossroads counts timber the way I count it. Every stick once. You’d be surprised how many fellows need a second try at that.","Bring fresh lake fish and I’ll trade warm bread straight off the iron."],"evening":["Counting chalk marks against my notebook while the stew simmers low."],"rain":["Tarp rigged tight over the bread box. Nothing spoils morale faster than wet flour."],"winter":["Bake rye loaves hard enough to keep a month in a snowbank, then steam them soft over the kettle."],"known":["Good, you didn’t lean on the fresh chalk marks. Take a warm heel of bread."],"trouble":["Crown Shore tie-buyer brought a tape two inches short. Laid my yardstick beside it; his ears turned red.","A red fox keeps sneaking up to sniff our tallow pot after dark."],"about":["Taught myself English arithmetic from road gang freight tables during our first winter in the northern mines. Paid for itself ten times over.","An honest stack doesn’t fear any scaler’s rule."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"tinker-wagon",
 size:"camp",
 kind:"Travelling tinkers’ camp",
 on:"road",
 name:"Solder & Springs",
 x:-7849.82,
 z:2731.6,
 yaw:-0.26837,
 r:34,
 text:"A painted tinker’s cart and canvas awning pulled off the south colonization road, rattling with copper pots, brass clock gears and a treadle grindstone.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Tinkers’ Awning","seed":86}
 ],
 props:[
  {"type":"cart","x":4.8,"z":8,"a":-0.35},
  {"id":"grindstone","type":"grindstone","x":-4.2,"z":8.5,"a":0.2},
  {"id":"fire","type":"fire","x":-4.8,"z":4,"a":0},
  {"id":"table","type":"table","x":-2.8,"z":1.5,"a":0},
  {"type":"crates","x":5.5,"z":11.5,"a":0.2},
  {"type":"barrels","x":-5.8,"z":11,"a":0},
  {"type":"lantern","x":-2.8,"z":10,"a":0},
  {"type":"lantern","x":3,"z":10,"a":0},
  {"type":"sign","x":4.2,"z":14,"a":0,"text":"KETTLES SOLDERED 5c\nCLOCKS COAXED TO LIFE"}
 ],
 paths:[
  [0,34,0,-2,1.4]
 ],
 beasts:[
  {"kind":"horse","x":8,"z":1,"n":1}
 ],
 finds:[
  {"id":"brass-springs","x":-2.8,"z":1.5,"y":0.9,"label":"Inspect the brass repair tray","text":"Two spare wooden pins, a packet of iron tacks and two tarnished silver coins.","give":{"peg":2,"gold":2}}
 ],
 people:[
  {"id":"milo","name":"Milo Vance","sex":"m","age":52,"craft":"kettle-mender","looks":"copper-solder burns on his thumbs, leather apron full of rivets, crooked grin","temper":"garrulous","day":[[7,"fire","heats irons"],[11,"grindstone","sharpens"],[16,"table","solders"],[21,"tent"]],"home":"tent","trade":{"sells":{"tools":5,"wedge":4,"peg":1},"buys":{"ore":4,"bar":5,"oil":3}},"lines":{"hello":["Leaky kettle, dull axe, bent lantern bail? Drop it on the table before the solder cools!","Every farmhouse between Narrow Port and Ash Isle has at least one copper pot I’ve patched twice.","My niece Clara teaches at Harrow Cove. Told her don’t let the boys hit my grindstone with rocks."],"again":["Barney at Harrow Cove swears he’ll buy a kettle when his cart rolls. Been swearing since the Jubilee.","Need sharp tools or a clean splitting wedge? I trade fair for iron or lamp oil."],"evening":["Charcoal brazier dying down, copper clippings swept into the scrap bucket. Waste nothing, patch everything."],"rain":["Rain drives every farmer’s leaky bucket straight to my awning. Best weather for my purse!"],"winter":["We winter in a warm shed near Lungehold mending sleigh bells and snowshoe harness."],"known":["Your knife edge still holding? One pass on my wet stone keeps it singing a month."],"trouble":["A settler’s dog stole my copper riveting hammer yesterday. Found it buried by an ox-yoke fence!","Solder bar’s running low till we reach Ash Isle."],"about":["Thirty years travelling back roads from the southern lakes to Nipissing. You can tell a whole family’s history by how many patches sit on their tea-kettle.","Never throw away good copper just because it got a hole in its boots."]},"people":"human"},
  {"id":"ruth","name":"Ruth Vance","sex":"f","age":48,"trade":"clock-fixer","looks":"jeweller’s loupe pinned to her collar, steady fingers, amused patience","temper":"dry","day":[[7,"table","repairs"],[12,"fire","brews"],[14,"table","oils gears"],[21,"tent"]],"home":"tent","lines":{"hello":["Mind the table! Fourteen tiny brass clock wheels sit on that cloth; one sneeze costs me two hours.","Half the clocks on this road stopped because somebody oiled them with goose grease or bacon fat.","I mend springs, true pendulums, and tell farmers when their tall clock is only fit for mice."],"again":["Clara Vance brought her father’s watch after ringing the school bell bent the hairspring. Fixed in ten!","Milo shouts at leaky kettles; I whisper to mainsprings. Between us we keep the south shore ticking."],"evening":["Packing brass screws into pillboxes before the lantern moths start landing in my oil cup."],"rain":["Damp rusts steel balance springs overnight if the lid stays open a minute too long."],"winter":["Cold thickens clock oil till every parlour chiming clock runs twenty minutes slow by morning."],"known":["Thanks for stepping softly by the bench. Last fellow stamped his boot and bounced three screws in the grass."],"trouble":["A St. Jude’s settler brought a cuckoo clock whose wooden bird only pops out to wheeze at half-past four.","Running short of fine whale oil for watch jewels."],"about":["Learned watchmaking from my father in Peterborough before marrying Milo and taking to the road.","Time out in the bush doesn’t care about seconds, except when a caravan or a dinner bell is involved."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"herb-root-camp",
 size:"camp",
 kind:"Root & gum gatherers",
 on:"bush",
 name:"Spruce-Gum Kettle",
 x:-4683.55,
 z:-11449.84,
 yaw:0.01894,
 r:20,
 text:"A low birch-bark lean-to in the mixed spruce bush north-west of Crown Shore, fragrant with simmering spruce gum, bundles of dried yarrow and peeled willow bark.",
 buildings:[
  {"id":"lean","type":"leanto","x":0,"z":-4,"a":0,"name":"Herbalists’ Lean-to","seed":87}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":4,"a":0},
  {"type":"kettle","x":0,"z":4,"a":0},
  {"id":"table","type":"table","x":5,"z":1,"a":0.2},
  {"id":"woodpile","type":"woodpile","x":-6,"z":2,"a":0},
  {"id":"crates","type":"crates","x":-5,"z":-3,"a":0.1},
  {"type":"lantern","x":2,"z":2,"a":0}
 ],
 paths:[
  [0,14,0,-2,1.1]
 ],
 finds:[
  {"id":"herb-bundle","x":5,"z":1,"y":0.8,"label":"Check the drying herb rack","text":"Fresh-bundled willow bark, yarrow flowers and a clean copper of spruce gum salve.","give":{"willow":2,"yarrow":2,"salve":1}}
 ],
 people:[
  {"id":"marta","name":"Marta Lind","sex":"f","age":58,"craft":"herbalist","days":[54,45],"looks":"grey braid wrapped in linen, resin-scented apron, sharp dark eyes","temper":"calm","day":[[6,"table","sorts herbs"],[11,"fire","simmers gum"],[16,"table","packs"],[20,"lean"]],"home":"lean","trade":{"sells":{"willowtea":3,"salve":4,"poultice":3,"gum":2,"yarrow":2,"willow":2},"buys":{"berries":2,"sugar":3,"cloth":4}},"lines":{"hello":["Smell that kettle? Pure spruce gum straining through cloth. Seals an axe-cut cleaner than town tar.","Willow for knees, yarrow for cuts, juniper for colds, and leave water hemlock strictly in the swamp.","Need willow tea or spruce salve? Lumber camps buy half my pots before November."],"again":["Old Alistair McLennan down south of the lake swears by my willow bark tea. Sensible man.","Yves strips willow clean without girdling a single bush. Take only what grows back."],"evening":["Straining clear amber gum into copper boxes before the night chill stiffens the pot."],"rain":["Never gather yarrow blossoms wet; they mildew in the bundle before dusk. Good day to boil gum instead."],"winter":["In winter we sell stored salves and teas at Sturgeon’s Gate and Sturgeon’s Gate and rest our boots."],"known":["You didn’t brush against the drying rack. Take a sprig of yarrow for your pocket."],"trouble":["A bold spruce grouse keeps pecking at my drying juniper berries whenever I step down to the creek.","Clean cheesecloth’s getting scarce; bring cloth if you want fair trade."],"about":["Learned northern plants from my mother in Karelia and found half the same roots thriving round Lake Nipissing.","The woods hand you everything you need for a cut or a fever, long as you learn which leaf to leave alone."]},"people":"vesk"},
  {"id":"yves","name":"Yves Gagnon","sex":"m","age":44,"trade":"bark & gum gatherer","days":[54,45],"looks":"curved gum-chisel on a long pole, sap-stained sleeves, soft-spoken smile","temper":"patient","day":[[6,"woodpile","checks poles"],[10,"crates","packs bark"],[15,"fire","stokes"],[20,"lean"]],"home":"lean","lines":{"hello":["See this copper cup under my chisel? Pop an amber gum blister fifteen feet up a spruce and catch it clean!","Every lumberjack on the north shore chews spruce gum to keep his jaw busy and his teeth tight.","My cousin Louise scales timber up at Cinder Crossroads. She measures the wood; I take the tears off the bark."],"again":["Walked past an old copper dye-kettle abandoned in the bush west of Sturgeon’s Gate. Still smells of walnut hulls.","Good willow grows along wet creek banks where the spring water runs sweet."],"evening":["Scraping hardened sap off my chisel blade beside the coals. Sweetest smoke in the realm."],"rain":["Wet bark smells strong and helps me spot fresh gum seams even in dull light."],"winter":["Winter’s actually best for spruce gum! Freezes brittle so one tap pops a lump clean into the cup."],"known":["Quiet eyes, steady pace. You’d spot a gum seam at twenty paces."],"trouble":["Snapped my long ash pole reaching twenty feet up a spruce for a gold lump. Spliced it with rawhide.","Raccoons got into our spare blueberry basket last night and washed half the berries in the kettle water."],"about":["Worked the shanties ten years till a falling branch stiffened my left shoulder. Gathering gum and bark pays gentler and keeps me in the trees.","Never cut deeper than the outer bark; hurt the tree and it stops giving."]},"people":"vesk"}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"trapper-beaver-creek",
 size:"camp",
 kind:"Trappers’ bush camp",
 on:"bush",
 name:"Beaver Creek Trappers",
 x:15610.04,
 z:15500.14,
 yaw:1.5469,
 r:16,
 text:"Two French-speaking bush trappers camped beside a cedar swale, currently losing a bitter battle of wits against one scar-faced wolverine that empties their line every second night.",
 buildings:[
  {"id":"shelter","type":"leanto","x":0,"z":-5,"a":0,"name":"Trappers’ Lean-to","seed":71,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":1,"a":0},
  {"id":"stretcher","type":"hides","x":-6,"z":-2,"a":0.4},
  {"id":"trapline","type":"trap","x":6,"z":2,"a":-0.3},
  {"type":"woodpile","x":6,"z":-5,"a":0.2},
  {"type":"barrels","x":-6,"z":4,"a":0},
  {"type":"kettle","x":1,"z":2,"a":0},
  {"type":"lantern","x":-2,"z":-3,"a":0}
 ],
 paths:[
  [0,-4,0,10,1.2]
 ],
 beasts:[
  {"kind":"dog","x":-3,"z":3,"n":1}
 ],
 people:[
  {"id":"alcide","name":"Alcide Bouchard","sex":"m","age":49,"craft":"bush trapper","looks":"tuque pulled low, spruce-gum on his mittens, grey stubble","temper":"exasperated","day":[[6,"trapline","checks jaw-springs"],[12,"fire","boils salt pork"],[14,"stretcher","scrapes beaver pelts"],[21,"shelter"]],"home":"shelter","trade":{"sells":{"furs":50,"pelt":32,"snare":16},"buys":{"ammo":28,"bannock":10,"spirit":34}},"lines":{"hello":["Careful where you step, friend. We set a blind deadfall for the p’tit crisse that’s been robbing our cache.","Thirty winters on Nipissing creeks and never once did a carcajou untie my rawhide lashings until this week.","You smell cedar smoke and burnt lard? That means Remy let the kettle boil dry again."],"again":["Not a single marten left untouched on the south bend. The brute took the bait and left a pine cone in the pan.","If you see a squat brown fiend with a white scar across his snout, do not offer him your boots."],"evening":["Darkness comes quick under these hemlocks. Hang your food sack high or lose your breakfast."],"rain":["Wet bush hides our bootprints, which would help if that wolverine didn’t hunt by pure spite."],"winter":["Wait for the crust. A paw breaks it. A tail brushes it smooth. Between the two marks we know just where he sleeps."],"known":["Good to see an honest face in the brush. Sit by the coals and take the chill off your knees."],"trouble":["Easy now! Between a thieving wolverine and a bold stranger, my patience is worn paper-thin.","Keep your hands clear of our pelts or I’ll spring a number-four trap on your shins!"],"about":["Remy thinks the beast is a cursed timber-boss come back from the capital. I think it’s just smart and hungry.","Old Gordon down at Shoal Point trades us smoked sturgeon whenever the bush runs lean."]},"people":"vesk"},
  {"id":"remy","name":"Remy Lachance","sex":"m","age":27,"trade":"junior trapper","looks":"red sash, knife tucked in his belt, wide darting eyes","temper":"superstitious","day":[[6,"stretcher","ties stretching hoops"],[12,"fire","stirs the pot"],[15,"trapline","baits snares"],[21,"shelter"]],"home":"shelter","lines":{"hello":["Cross yourself before you laugh, ostie. No ordinary wolverine stacks four empty pots in a neat triangle.","Alcide swears it’s just an old boar carcajou, but I heard it chuckling behind the birchfall last night.","Have you got any salt? Even the pork barrel smells nervous out here."],"again":["I hung our flour sack twelve feet up a smooth poplar. Come morning, only the string was left.","Every snap of a dry twig makes my scalp lift half an inch."],"evening":["Throw another split birch on the fire. Shadows get long teeth after sundown."],"rain":["Rain drips off the lean-to tarp right onto my collar. Even the weather sides with the beast."],"winter":["When freeze-up hits we’re hauling back to Claybank for a week of warm walls and cider."],"known":["You’re braver than me, walking this creek after dusk without a lantern."],"trouble":["Back off! I’ve got enough monsters in these woods without you acting like one!","Leave the camp alone or Alcide will fetch the double-barrel!"],"about":["Alcide knows every beaver dam between here and French River, though this brute has him talking to himself.","They say the Claybank creamery makes cheese strong enough to keep bears away. Maybe we should try a wheel."]},"people":"vesk"}
 ],
 finds:[
  {"id":"wolverine-tuft","x":6,"z":3,"label":"Inspect the sprung steel trap","text":"A heavy steel trap lies neatly flipped upside down with a stiff tuft of dark-brown wolverine hair caught in the chain ring and the bait cleanly stolen.","give":{"snare":1,"pelt":1}}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"prospector-mica-ridge",
 size:"camp",
 kind:"Prospectors’ camp",
 on:"bush",
 name:"Mica Ridge Prospectors",
 x:15735.1,
 z:16104.82,
 yaw:-1.71969,
 r:16,
 text:"Two hardrock mineral hunters camped on a glittering ridge of white mica and rusty gossan, sleeping with one eye on a padlocked iron-banded sample chest.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Prospectors’ Tent","seed":72,"open":true},
  {"id":"shed","type":"leanto","x":5,"z":-4,"a":-0.25,"name":"Assay Lean-to","seed":73,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"samplebox","type":"crates","x":4,"z":-1,"a":0.1},
  {"type":"stones","x":-6,"z":3,"a":0.5},
  {"type":"grindstone","x":6,"z":4,"a":0},
  {"type":"woodpile","x":-6,"z":-1,"a":0},
  {"type":"lantern","x":2,"z":-3,"a":0}
 ],
 paths:[
  [0,-4,0,10,1.2]
 ],
 people:[
  {"id":"trevor","name":"Trevor Polglase","sex":"m","age":44,"craft":"Cornish prospector","looks":"iron-stained duck jacket, brass loupe on a cord, chipped knuckles","temper":"guarded","day":[[6,"samplebox","taps quartz samples"],[12,"fire","drinks strong tea"],[14,"shed","labels ore bags"],[21,"tent"]],"home":"tent","trade":{"sells":{"ore":34,"nickel":78,"garnet":62},"buys":{"tools":64,"ammo":30,"bannock":10}},"lines":{"hello":["Keep your boot off that gossan outcrop, mate. Looks like common rust till you crack the fresh face.","No, we haven’t staked a mine yet, and no, you can’t peek inside the locked chest.","Twenty years from the king’s quay to the northern mines cut, and I still know good nickel-glance by the weight in my palm."],"again":["Every wandering timber cruiser suddenly turns geologist the minute they spot a prospector’s hammer.","If you’re buying loose garnet or raw ore, step up. If you’re fishing for our compass bearings, walk on."],"evening":["Dusk turns every wet mica flake into fool’s silver. Better pack the hammers till sunrise."],"rain":["Rain washes the moss off the ledges. Only time a prospector thanks a wet sky."],"winter":["Snow buries the veins, so we haul the best sacks to the assay office before November locks us out."],"known":["You keep a quiet tongue, which is rarer than copper up here. I’ll give you fair rate on stone."],"trouble":["Touch that sample chest and you’ll taste a four-pound drilling hammer!","Claim-jumpers don’t walk off Mica Ridge on two straight legs!"],"about":["Hamish pours acid on every pebble I bring back. When his eyebrows shoot up, I know we’ve struck colour.","Surveyors over at South Line keep asking where we chipped our cores. Tell them nothing."]},"people":"krell"},
  {"id":"hamish","name":"Hamish Cruickshank","sex":"m","age":36,"trade":"Scots assayer","looks":"acid-spotted apron, spectacles tied with twine, neat leather satchel","temper":"dry","day":[[6,"shed","tests ore shavings"],[12,"fire","eats oatcakes"],[14,"samplebox","tallies assays"],[21,"tent"]],"home":"tent","lines":{"hello":["Mind your elbow by the blowpipe table. One drop of nitric acid ruins both my ledger and your trousers.","Trevor sees a fortune in every rusty cobble. My job is telling him when it’s iron pyrites and when it’s wages.","This ridge carries fair garnet and a whisper of nickel, though I’ll not swear on the tonnage yet."],"again":["Padlock’s mostly to keep curiosity out and rainwater off the chalk tags.","Bring me clean charcoal if you pass a lime kiln. Pine embers burn too dirty for a proper bead test."],"evening":["Candlelight lies about mineral colour. Assay work ends when the sun drops behind the pines."],"rain":["Keep the canvas flap pegged tight. Damp ruins my dry-flux powder in ten minutes."],"winter":["Come frost we’ll winter in town and let the capital syndicates argue over our samples."],"known":["Sensible sort, you are. Most folks ask if it’s gold before they even say good morning."],"trouble":["Step back from my glassware! Nitric burns a sight worse than iron wedges!","Leave this camp at once or I’ll shout for Trevor’s mallet!"],"about":["Trevor could smell a sulphide seam through three feet of peat, stubborn old Cornishman that he is.","Manitou Lime Island burns the cleanest limestone on this side of the lake."]},"people":"krell"}
 ],
 finds:[
  {"id":"vein-chip","x":-5,"z":4,"label":"Pick up glittering vein chips","text":"Beneath a peeled birch root lie two heavy, freshly hammered ore chips veined with dull nickel-grey metal and tiny red garnets.","give":{"nickel":1,"garnet":1}}
 ],
 race:"krell",
 roadside:true
},
{
 id:"surveyors-south-line",
 size:"camp",
 kind:"Survey chainmen’s camp",
 on:"bush",
 name:"South Line Chainmen",
 x:28607.19,
 z:15425.5,
 yaw:0,
 r:16,
 text:"Three junior Crown survey chainmen camped off the southern township line, frantically fishing a muskeg creek with a willow pole after losing Chief Holloway’s spare sixty-six-foot Gunter chain.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":0,"z":-4,"a":0,"name":"Chainmen’s Tent","seed":74,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":-4,"z":3,"a":0},
  {"id":"maptable","type":"table","x":4,"z":2,"a":-0.2},
  {"type":"crates","x":6,"z":-2,"a":0.1},
  {"type":"woodpile","x":-6,"z":-2,"a":0.3},
  {"type":"flag","x":6,"z":6,"a":0},
  {"type":"lantern","x":3,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,10,1.2]
 ],
 people:[
  {"id":"walter","name":"Walter Osgood","sex":"m","age":23,"trade":"head chainman","looks":"sweat-ringed collar, mud to the thighs, chewed pencil stub","temper":"panicky","day":[[6,"maptable","checks link counts"],[12,"fire","bolts down biscuits"],[14,"maptable","sketches creek bed"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["Please tell me you aren’t from Holloway’s survey post! The Chief thinks we’re two miles further east!","Sixty-six feet of tempered iron links, sunk straight into four feet of black beaver-sludge!","If Holloway finds out we dropped his spare Gunter chain, he’ll make us pace the whole township in our boots!"],"again":["Paddy hooked a sunken barrel hoop and shouted so loud I nearly fell off the log.","We’ve got forty-eight hours before the supply canoe checks our blazes. Forty-eight!"],"evening":["Too dark to dredge the creek now. Tomorrow at first light we’re wading in up to our ribs."],"rain":["Rain makes the creek rise six inches, which puts that blasted chain six inches further from our fingers."],"winter":["If it freezes into the creek bottom before we fish it out, I’m emigrating to Manitoba."],"known":["You haven’t breathed a word to Chief Holloway, have you? Bless you, friend."],"trouble":["Don’t start a brawl here! I’ve already got enough disaster for one government season!","Back off! Paddy’s got a brush-axe and terrible aim!"],"about":["Chief Holloway up on the north road can tell if a line is half a link short just by squinting down the trees.","Kenneth’s been tallying every scrap of wire we drag up like it’s Crown treasure."]},"people":"human"},
  {"id":"paddy","name":"Paddy Flaherty","sex":"m","age":21,"trade":"survey axeman","looks":"rolled sleeves, grin ear to ear, muddy hemp rope over shoulder","temper":"cheerful","day":[[6,"fire","ties magnet to pole"],[12,"fire","roasts bacon"],[14,"maptable","coils dredge line"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["Afternoon! Care to fish for Crown iron? So far I’ve landed two horseshoes and a rusty copper boot-heel.","Walter’s sweating like a horse in July, all over a chain we’ll have back by supper.","Best part of bush surveying is nobody sees when you sit on a stump for twenty minutes."],"again":["Wait till I tie a bigger iron hook on this willow pole. That Gunter chain doesn’t stand a chance.","My arms are sore from blazing spruce all week, so creek-fishing feels like a holiday."],"evening":["Pass the kettle and leave the mud for morning. A man can’t worry on a full belly."],"rain":["Little rain washes the creek muck off my shins for free."],"winter":["Come snow they pay us off and I’m buying the thickest wool coat in Crown Shore."],"known":["Still rooting for us? If we haul that chain up I’ll buy you a spruce beer at Boomhead."],"trouble":["Whoa there, hothead! Save your fists for the brush-clearing!","Try anything crooked and three chainmen will sit on you till you’re flat!"],"about":["Walter takes Holloway way too seriously. Nobody ever died of a muddy survey chain.","Boomhead’s only a short haul east if we run short of flour."]},"people":"human"},
  {"id":"kenneth","name":"Kenneth Bain","sex":"m","age":25,"trade":"survey rodman","looks":"wire spectacles, leather notebook, clean-brushed boots","temper":"meticulous","day":[[6,"maptable","enters transit bearings"],[12,"fire","drinks barley tea"],[14,"maptable","checks brass pins"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["One hundred links make one chain, and right now zero of our hundred links are dry.","I told Walter not to swing the chain over a mossy deadfall. Did anyone listen to the rodman? Never.","At least our sighting stakes are straight to a quarter-degree. Holloway can’t fault the line itself."],"again":["We still have nine of the ten brass tally-pins, though I’m sure the tenth rolled near the flag.","If you’re walking east toward Boomhead, follow the fresh white blazes on the red pines."],"evening":["Checking my field book by lantern before I turn in. One smudged digit ruins a whole concession."],"rain":["Oilskin over the field book first, my own hat second. That’s Crown rule number one."],"winter":["Winter surveying on frozen lakes is twice as fast, provided your thumbs don’t stick to the brass."],"known":["Always glad to talk to someone who reads a compass without spinning in circles."],"trouble":["Put that away! Destroying Crown survey instruments is a jail offence!","Step off our station line right now!"],"about":["Paddy keeps morale up, even if he did drop the chain in the deepest hole on the creek.","The prospectors over on Mica Ridge eye our stakes as if we’re stealing their rock."]},"people":"human"}
 ],
 finds:[
  {"id":"tally-pin","x":5,"z":5,"label":"Retrieve dropped survey pin","text":"Half-buried beside the red-cloth range flag sit two brass survey tally-pins and a stoppered vial of India ink.","give":{"peg":2,"ink":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"painter-durrell-point",
 size:"camp",
 kind:"Shoreline painter’s camp",
 on:"shore",
 name:"Durrell Point Easel",
 x:19295,
 z:6835,
 yaw:2.62,
 r:16,
 text:"A solitary canvas tent and pine easel pitched on a windswept point above the eastern bay, where a Crown Shore landscape painter battles two brazen crows over his last tube of vermilion oil paint.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.3,"name":"Julian’s Canvas Tent","seed":75,"open":true}
 ],
 props:[
  {"id":"easel","type":"easel","x":3,"z":2,"a":0.15},
  {"id":"fire","type":"fire","x":-5,"z":3,"a":0},
  {"type":"canoe","x":5,"z":8,"a":-0.4},
  {"type":"crates","x":-1,"z":-3,"a":0.2},
  {"type":"bench","x":1,"z":0,"a":0.15},
  {"type":"lantern","x":-2,"z":1,"a":0}
 ],
 paths:[
  [-3,-3,3,7,1.1]
 ],
 people:[
  {"id":"julian","name":"Julian Vance","sex":"m","age":33,"craft":"landscape painter","looks":"linseed-stained smock, floppy velvet tam, vermilion smudge on cheek","temper":"high-strung","day":[[6,"easel","paints dawn water"],[12,"fire","boils coffee"],[14,"easel","mixes cobalt glaze"],[21,"tent"]],"home":"tent","trade":{"sells":{"ink":22,"cloth":18},"buys":{"oil":32,"berries":12,"bannock":10}},"lines":{"hello":["Shoo, you feathered thieves! Oh, pardon me, I thought you were the crow that stole my Prussian blue.","Stand two paces left, please. You’re blocking the exact reflection of the pine headland.","Crown Shore thinks Nipissing is all grey timber. Have they ever seen this shore burn orange at dawn?"],"again":["That ragged crow pecked right through my vermilion tube. Bright red footprints all over my bench!","Peaceful at dawn now, at least. All week some madman down the coast hammered an iron bell before sun-up!"],"evening":["Cobalt twilight lasts eleven minutes flat. Do not ask me directions while the sky is turning violet."],"rain":["Rain on Nipissing turns the water pure pewter. Impossible to mix without fresh linseed oil."],"winter":["I’ll pack my stretchers before the bay freezes, though I’d give my boots to paint snow on red granite."],"known":["Ah, a viewer with patience! Look at the shoreline light on this panel, tell me if the wave-crest reads true."],"trouble":["Keep back from the wet canvas! Do you know what a smudge costs in turpentine and fury?","Touch my paintbox and I’ll blind you with raw umber!"],"about":["Reverend Finch down at All Saints has a lovely chapel, if only he’d stop ringing that cannon of a bell at four in the morning.","The fishermen at Shoal Point laugh at my canvases until I sketch their boats in charcoal."]},"people":"elf"}
 ],
 finds:[
  {"id":"sketch-rag","x":2,"z":-1,"label":"Unwrap the oil-stained cloth","text":"Tucked beneath the paintbox lies a clean square of primed linen wrapped around a fresh bottle of drawing ink.","give":{"ink":1,"cloth":1}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"loggers-birch-hollow",
 size:"camp",
 kind:"Timber cutters’ camp",
 on:"bush",
 name:"Birch Hollow Cutters",
 x:16152.07,
 z:-14390.83,
 yaw:-0.20806,
 r:18,
 text:"Four winter pine cutters, two North-Shore Finns and two Crown Shore-Valley Frenchmen, camped in a quiet hollow filing seven-foot crosscut teeth ahead of the first hard frost.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":-4,"z":-5,"a":0.15,"name":"Cutters’ Tent","seed":76,"open":true},
  {"id":"shed","type":"leanto","x":6,"z":-4,"a":-0.2,"name":"Filing Lean-to","seed":77,"open":true}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"sawhorse","type":"sawhorse","x":6,"z":1,"a":0.3},
  {"type":"woodpile","x":-7,"z":1,"a":0.1},
  {"type":"grindstone","x":4,"z":5,"a":0},
  {"type":"barrels","x":-5,"z":6,"a":-0.2},
  {"type":"sledge","x":0,"z":8,"a":0.4},
  {"type":"lantern","x":2,"z":-1,"a":0}
 ],
 paths:[
  [-3,-4,0,10,1.4]
 ],
 people:[
  {"id":"mikko","name":"Mikko Niemi","sex":"m","age":38,"craft":"head sawyer","looks":"heavy wool shirt, scarred knuckles, quiet grey eyes","temper":"taciturn","day":[[6,"sawhorse","files raker teeth"],[12,"fire","eats pork stew"],[14,"sawhorse","sets crosscut kerf"],[21,"bigtent"]],"home":"bigtent","trade":{"sells":{"wood":18,"wedge":20,"tools":58},"buys":{"meat":16,"grease":22,"spirit":34}},"lines":{"hello":["Sharp saw talks quiet. Dull saw screams all morning.","We cut white pine forty inches at the butt when the ground freezes hard enough for the sledges.","Sit. Kettle is hot."],"again":["Three strokes with a flat file on every raker tooth. Not two, not four.","Good timber still stands north of this hollow if the fires stay out."],"evening":["Night air sharpens the frost. Good for icing the haul road soon."],"rain":["Rain rusts a bright blade in one hour. Wipe it down with tallow."],"winter":["Deep snow is our friend. Slides two tons of pine with one team of horses."],"known":["You walk quiet in the bush. Better than half the crew."],"trouble":["Put your weapon away. Four axe-men stand right here.","Take your fight down the road, not into my filing camp."],"about":["Telesphore talks twice as fast as he cuts, yet somehow his stack is always even with mine.","Eero is my sister’s boy from Sault Ste. Marie. Strong shoulders, stubborn skull."]},"people":"orc"},
  {"id":"eero","name":"Eero Korhonen","sex":"m","age":29,"trade":"pine feller","looks":"knitted cap, birch-bark sheath knife, broad grin","temper":"dry","day":[[6,"shed","grinds axe bits"],[12,"fire","drinks strong coffee"],[14,"sawhorse","tests saw tension"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["Watch your fingers near that grindstone. We sharpen these bits so fine you could shave a deacon.","Crown Shore men file their teeth wide for soft pine. Finns file clean and pull half as hard.","Got any spare tallow? Nothing sings like a greased blade in cold pitch."],"again":["Telesphore bet half a plug he can drop a ninety-foot pine onto a peg. He’s already missed twice.","My uncle Mikko said four words all Tuesday, which was a regular speech for him."],"evening":["Nothing beats hot pea soup when your shoulders ache from the saw-pit."],"rain":["Wet bark slips under caulked boots. Stay off downed logs till the wind dries them."],"winter":["Wait till twenty below. Every axe blow rings like a church bell."],"known":["Still wandering these ridges? Keep your ears open for timber coming down."],"trouble":["Drop it, stranger! We split four-foot blocks for fun out here!","Start swinging here and you’ll wake up in a brush pile!"],"about":["Noel dreams of riding the spring logs all the way down to Boomhead.","Salt-Rook Drovers camped west of us have good salt beef if you’ve got silver."]},"people":"orc"},
  {"id":"telesphore","name":"Telesphore Gauthier","sex":"m","age":42,"trade":"timber notchman","looks":"plaid mackinaw, red neckerchief, curling moustache","temper":"jovial","day":[[6,"sawhorse","chalks felling wedges"],[12,"fire","tells camp yarns"],[14,"shed","checks sledge runners"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["Tabarnac! A visitor who doesn’t owe me tobacco! Come warm your hands before the Finns scare you into silence.","A good notchman puts a hundred-foot pine right between two saplings without bruising a twig.","You smell that spruce pitch? Better than any cologne sold on Sparks Street."],"again":["Tell Eero my pine missed the peg by three inches only because a squirrel distracted me.","Once the haul roads ice over, you’ll hear our teams singing half a mile before you see them."],"evening":["Pass the copper mug and let’s hear what news is stirring down by the lake!"],"rain":["Wet coat, dry heart. That’s the capital Valley way."],"winter":["Forty below and clear stars, that’s when the real pine comes out of the bush!"],"known":["Welcome back, friend! Take a stool and mind the wet paint on the sledge runners."],"trouble":["Whoa now! Save that temper for a knotty hemlock!","Four loggers against one fool is poor arithmetic, my friend!"],"about":["Mikko looks fierce as a winter owl, yet he patched my split thumb cleaner than any town doctor.","Boomhead’s cook Aino makes bear stew worth ten miles on snowshoes."]},"people":"orc"},
  {"id":"noel","name":"Noel Desjardins","sex":"m","age":24,"trade":"swamp-cutter","looks":"patched corduroy trousers, bright scarf, quick restless hands","temper":"restless","day":[[6,"shed","splits kindling"],[12,"fire","carves birch spoon"],[14,"sawhorse","hauls cedar wedges"],[21,"bigtent"]],"home":"bigtent","lines":{"hello":["I clear brush all winter so the teams can haul, and come April I’m signing on as a whitewater driver!","Ever seen the sorting chute at Boomhead when the spring ice breaks? Logs stacked ten feet high!","One more month of swamp-cutting and I’ll have enough wages for new cork-soled boots."],"again":["Telesphore says I swing my axe too fast, but my cord pile is already waist-high.","Did you pass the wagon road navvies further east? Heard they’re quarrying straight through solid granite."],"evening":["Stars through pine boughs look twice as bright up here in the hollow."],"rain":["My boots squelch every step, yet I’d still rather be out here than sweeping a town store."],"winter":["First good snow I’m trading my brush-hook for a peavey pole!"],"known":["Good seeing you again! Tell the folks at Boomhead Noel Desjardins is coming in April!"],"trouble":["Hey! Keep your distance or I’ll holler for Mikko!","Don’t mess with our gear!"],"about":["Telesphore taught me how to read a lean in a crooked pine before it pinches the blade.","Moonshine Hollow lies west of us, though Mikko forbids us buying a drop till the cut is finished."]},"people":"orc"}
 ],
 finds:[
  {"id":"hickory-wedge","x":6,"z":2,"label":"Check beneath the sawhorse","text":"Tucked under the heavy timber sawhorse are two seasoned ironwood felling wedges and a jar of saw-grease.","give":{"wedge":2,"grease":1}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"navvies-grade-camp",
 size:"camp",
 kind:"Wagon road navvies’ camp",
 on:"road",
 name:"East Grade Navvies",
 x:22904.34,
 z:-13989.94,
 yaw:-3.1252,
 r:18,
 text:"Four wagon road track-graders, Italian rock-drillers and Irish barrow-men, camped beside the eastern spur grade with iron wheelbarrows, black-powder kegs, and a battered button accordion.",
 buildings:[
  {"id":"messtent","type":"bigtent","x":-4,"z":-4,"a":0.1,"name":"Navvies’ Mess Tent","seed":78,"open":true},
  {"id":"sleeptent","type":"tent","x":6,"z":-4,"a":-0.2,"name":"Drillers’ Tent","seed":79,"open":false}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"barrows","type":"cart","x":-6,"z":4,"a":0.4},
  {"type":"barrels","x":6,"z":3,"a":-0.2},
  {"type":"crates","x":3,"z":-2,"a":0},
  {"type":"woodpile","x":-7,"z":-1,"a":0.1},
  {"type":"bench","x":0,"z":5,"a":0},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,14,1.6]
 ],
 people:[
  {"id":"marco","name":"Bruno Marchetti","sex":"m","age":34,"craft":"rock-driller","looks":"granite dust in his hair, rolled linen sleeves, brass watch-chain","temper":"proud","day":[[6,"barrows","checks drill steels"],[12,"fire","eats polenta and pork"],[14,"barrows","packs powder tamping"],[21,"sleeptent"]],"home":"sleeptent","trade":{"sells":{"stone":24,"ammo":32,"tools":60},"buys":{"meat":16,"oil":30,"spirit":34}},"lines":{"hello":["Three blows of the sledge, quarter turn of the steel, three blows more. That is how you open northern granite.","Keep your pipe well clear of those banded kegs unless you wish to inspect the clouds.","They hire us for the hard rock cuts because Italian drillers leave a wall straight as a church nave."],"again":["Six more chains of stone and the paving gang can bring their sledges through. My ears will be glad of a day without the drill. I’d like to hear my daughter sing again.","My brother Aldo plays better than half Crown Shore’s dance halls when the shovel hasn’t cramped his hands."],"evening":["When the whistle blows at six, the granite can wait till morning. Bring a cup to the fire."],"rain":["Wet rope parts under a load. I’ve seen good men hurt that way. We cover the coils before we put a roof over our own beds."],"winter":["Frost helps split the rock seams, though a cold iron sledge stings straight to the elbow."],"known":["Good shoulders on you! If you ever want two crowns a day on the rock cut, ask for Bruno."],"trouble":["Back off! One wrong spark near my powder boxes and nobody walks away!","Start a fight with grade-men and you’ll meet four oak pick-handles!"],"about":["Cormac curses the muskeg every hour, yet he knows gravel grade better than the company engineers.","Aldo sends half his wages home to Piedmont and spends the rest on accordion reeds."]},"people":"human"},
  {"id":"lorenzo","name":"Aldo Marchetti","sex":"m","age":26,"trade":"barrow-man and accordionist","days":[93,84],"looks":"dark curls, red wool vest, battered button accordion on lap","temper":"warm","day":[[6,"barrows","greases wheel axles"],[12,"fire","boils garlic broth"],[14,"barrows","hauls crushed gravel"],[20,"fire","plays evening tunes"],[22,"sleeptent"]],"home":"sleeptent","lines":{"hello":["Buon giorno, traveller! Rest your boots. I’ll play a lively tune as soon as the kettle sings.","All day I push granite barrows uphill, so at evening I push only bellows and buttons.","Listen to the road crews whistle along when I strike up a fast tarantella!"],"again":["Even gruff old Cormac taps his heel when he thinks nobody is watching.","Bellows leather needs a little tallow before the autumn cold cracks the folds."],"evening":["Hear that? Two bars of music and a bush camp feels like a piazza!"],"rain":["Accordion stays dry inside my coat while I sit out the shower. A man must protect his music."],"winter":["Cold fingers play slow waltzes. Better than no waltzes at all."],"known":["My friend returns! Tell me, do you favour a reel or an Italian march tonight?"],"trouble":["Hey! Mind my accordion, you brute!","We are peaceful working men! Take your anger down the grade!"],"about":["Bruno drilled through the toughest spur west of the eastern pass without snapping a single steel.","Ronan brings us fresh spring water and all the gossip from every station agent on the line."]},"people":"human"},
  {"id":"cormac","name":"Cormac Gallagher","sex":"m","age":41,"trade":"grade foreman","looks":"clay-caked boots, brass pocket watch, bristling red sideburns","temper":"gruff","day":[[6,"barrows","inspects culvert fill"],[12,"messtent","checks time-book"],[14,"barrows","paces grade stakes"],[21,"messtent"]],"home":"messtent","lines":{"hello":["If you’re looking for the pay-cart, you’re three days early and standing on my fresh gravel.","We dumped forty barrows of granite into that bog sinkhole yesterday and the mud ate every stone by dawn.","Company engineer sits in Crown Shore drawing lines over sixty-foot muskeg. Let him push a barrow once!"],"again":["Keep your horse off the fresh ballast shoulder. Took four men all morning to tamp that edge.","Good crew here, Italian and Irish both, long as the pork barrel holds out."],"evening":["Six o’clock and the grade’s two rods longer than it was at dawn. Honest day’s work."],"rain":["Rain turns clay into axle grease. Half my crew spent the afternoon sliding backwards."],"winter":["Once the bog freezes solid, we’ll lay cribwork right over it and dare the spring thaw to move it."],"known":["Still roaming the bush road? Watch for runaway ballast carts round the east bend."],"trouble":["Step off my grade before I introduce you to a tamping bar!","We’ve got no room for road-toughs in a working camp!"],"about":["Bruno’s the steadiest powder-man on the whole division.","Ronan’s quick on his feet, though he talks ten words to every bucket of water."]},"people":"human"},
  {"id":"declan","name":"Ronan Duffy","sex":"m","age":22,"trade":"camp water-boy","looks":"copper yoke across shoulders, freckled grin, battered cap","temper":"bright","day":[[6,"fire","fills water pails"],[12,"messtent","dishes out stew"],[14,"barrows","carries dippers to crew"],[21,"messtent"]],"home":"messtent","lines":{"hello":["Cold spring water, right off the rock! Cost you nothing if you’ve got news from the lake!","Heard a McIvor lad ran off to join our crew at dawn, only he never made it past the cattle drovers.","Next spring I’m graduating from water pails to spiking ties. Twice the pay and half the running!"],"again":["Every time Bruno shouts FIRE IN THE HOLE, the crows scatter for three miles.","Aldo’s teaching me two chords on the accordion after supper."],"evening":["Last pail hauled and my shoulders feel two inches taller without the yoke."],"rain":["Only day nobody yells for the water-boy is when the sky dumps it straight down their necks."],"winter":["In frost we boil tea instead of hauling cold buckets, which suits my ears fine."],"known":["Back again! Wait till you hear how far east we pushed the gravel since you passed!"],"trouble":["Hey! Cormac! Got a troublemaker poking around the kegs!","Leave off! I’ll swing this copper pail right at your ears!"],"about":["Cormac barks like a bulldog, yet he always slips extra bacon onto my plate.","The cutters over in Birch Hollow trade us cedar kindling for quarrying scraps."]},"people":"human"}
 ],
 finds:[
  {"id":"powder-tin","x":4,"z":-2,"label":"Inspect the brass cap copper","text":"Left atop a gravel crate sits a sealed copper of ammo and a sack of dry charcoal.","give":{"ammo":1,"charcoal":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"fishermen-shoal-point",
 size:"camp",
 kind:"Sturgeon fishermen’s camp",
 on:"shore",
 name:"Shoal Point Nets",
 x:13210,
 z:4545,
 yaw:3.67,
 r:16,
 text:"Three sturgeon fishermen living beneath a tarped cedar shelter beside an upturned pointer-boat, smoking five-foot lake sturgeon over green alder coals.",
 buildings:[
  {"id":"shelter","type":"leanto","x":-4,"z":-4,"a":0.2,"name":"Netters’ Lean-to","seed":80,"open":true}
 ],
 props:[
  {"id":"boat","type":"rowboat","x":5,"z":4,"a":-0.4},
  {"id":"nets","type":"nets","x":-5,"z":4,"a":0.3},
  {"id":"rack","type":"fishrack","x":5,"z":-3,"a":-0.2},
  {"id":"fire","type":"fire","x":0,"z":1,"a":0},
  {"type":"barrels","x":-1,"z":-5,"a":0},
  {"type":"woodpile","x":2,"z":-6,"a":0.2},
  {"type":"lantern","x":-2,"z":-1,"a":0}
 ],
 paths:[
  [-3,-3,4,7,1.2]
 ],
 people:[
  {"id":"gordon","name":"Gordon Pelton","sex":"m","age":51,"craft":"sturgeon netter","looks":"oilskin apron, salt-bleached beard, calloused rope-hands","temper":"weather-beaten","day":[[6,"boat","checks gill-nets"],[12,"fire","tends alder smoke"],[14,"rack","salts sturgeon sides"],[21,"shelter"]],"home":"shelter","trade":{"sells":{"fish":16,"spitfish":22,"oil":30},"buys":{"wood":18,"cloth":18,"bannock":10}},"lines":{"hello":["Smell green alder smoke? That’s sixty pounds of Nipissing sturgeon turning gold on the rack.","Sturgeon don’t fight like pike. They sulk on the mud bottom like a sunken oak log till your net groans.","Pull up a barrel if you’re buying fish. Fresh off the shoal this morning."],"again":["Barge wake from the Cedar Slip boats keeps rolling our marker buoys onto the gravel.","Best roe goes in the oak keg for the capital buyers. Rest feeds half the bush camps south of here."],"evening":["Water lays flat at sunset, and you can hear the big fish rolling right out past the weed bed."],"rain":["Lake’s already wet, and so am I. Just throw a spare tarp over the smokefire."],"winter":["Come freeze we pull the pointer-boat high into the cedars and fish through holes off Goose Island."],"known":["Good customer! Take a warm strip off the rack, no charge for a steady hand."],"trouble":["Keep off my drying rack or I’ll wrap you in wet hemp net!","Don’t test three fishermen with gaff-hooks in reach!"],"about":["Sylvie mends forty fathoms of net in the time it takes me to untangle one anchor line.","Baptiste swears a sturgeon towed him half a mile Tuesday. Might even be true."]},"people":"gral"},
  {"id":"sylvie","name":"Sylvie Pelton","sex":"f","age":46,"trade":"net-mender","looks":"knotted shawl, wooden netting shuttle flying, keen dark eyes","temper":"sharp","day":[[6,"nets","knits torn hemp mesh"],[12,"fire","boils fish broth"],[14,"nets","tars float corks"],[21,"shelter"]],"home":"shelter","lines":{"hello":["Mind your boots around the stretched twine. One spur-catch undoes an hour of my shuttle work.","Men boast about hauling the fish in, yet without clean mesh every big sturgeon punches straight through.","Trade you two smoked sides for decent flour or dry cloth if your pack isn’t empty."],"again":["Look at the tear in this leader net. Either a six-foot sturgeon or a submerged cedar snag did that.","Trappers down at Beaver Creek bring us good beaver grease for waterproofing our boots."],"evening":["Needle goes back in the horn case once I can’t count the knots by firelight."],"rain":["Tarred hemp doesn’t rot in rain, which is more than I can say for Gordon’s old hat."],"winter":["Winter evenings are when I knit the new spring leads beside a real stove."],"known":["Always nice to see someone who steps round the nets instead of through them."],"trouble":["Get away from our barrels before I crack your knuckles with this ash oar!","Try robbing a net camp and see how fast three gaffs move!"],"about":["Gordon’s fished this shoal since he was twenty and still forgets to bail the skiff before rain.","The brothers over at Kestrel Mill south of here buy our smoked fish on separate tabs so neither pays for the other."]},"people":"gral"},
  {"id":"baptiste","name":"Baptiste Morin","sex":"m","age":30,"trade":"pointer-boat oarsman","looks":"striped jersey, rolled canvas trousers, easy grin","temper":"easygoing","day":[[6,"boat","pitches hull seams"],[12,"fire","eats smoked fish"],[14,"rack","splits alder sticks"],[21,"shelter"]],"home":"shelter","lines":{"hello":["Don’t mind Gordon’s grin. Tuesday a sturgeon big as a canoe dragged me halfway to Goose Island, câlisse!","Pointer-boat handles Nipissing chop better than any fancy skiff, long as you keep the bow into the swell.","Need a crossing? Can’t leave the nets today, though I’ll show you where the hidden rock shoals lie."],"again":["Watch the shallow reef just north of this point. Took two planks off a timber scow last summer.","Alder smoke gets in your wool shirt and stays till Easter, yet nobody complains when supper’s served."],"evening":["Hear the loons starting up? Wind’s dropping off to nothing tonight."],"rain":["Rain flattens the whitecaps faster than oil, so I don’t mind pulling oars in a drizzle."],"winter":["When the ice locks the bay I hire on with the cordwood men up the coast."],"known":["Hey there! Next big sturgeon we haul, I’ll save you the sweetest cut near the collar."],"trouble":["Easy, friend! No sense bleeding on clean cedar planks!","Step off the rocks before Gordon loses his temper!"],"about":["Sylvie knows more about lake weather from the colour of the clouds than any barge captain.","Julian the painter over on Durrell Point sketched my pointer-boat last week and made me look ten years handsomer."]},"people":"gral"}
 ],
 finds:[
  {"id":"smoked-pack","x":5,"z":-2,"label":"Take birchbark fish wrap","text":"Hanging on the lower smoke peg is a neat birchbark parcel of warm alder-smoked sturgeon strips and fresh lake fish.","give":{"spitfish":2,"fish":2}}
 ],
 race:"gral",
 roadside:true
},
{
 id:"family-moving-west",
 size:"camp",
 kind:"Homesteaders’ roadside halt",
 on:"road",
 name:"The Broken Singletree",
 x:2251.36,
 z:866.61,
 yaw:3.00778,
 r:16,
 text:"A homesteading family bound west from Renfrew County with a snapped ash singletree, a tethered milk cow, and four blackened cooking pots clanking from the wagon bows.",
 buildings:[
  {"id":"fly","type":"tent","x":-4,"z":-4,"a":0.15,"name":"Wagon Canvas Fly","seed":81,"open":true}
 ],
 props:[
  {"id":"wagon","type":"cart","x":4,"z":2,"a":-0.1},
  {"id":"fire","type":"fire","x":-1,"z":3,"a":0},
  {"type":"crates","x":5,"z":-3,"a":0.2},
  {"type":"barrels","x":-6,"z":1,"a":0},
  {"type":"kettle","x":0,"z":4,"a":0},
  {"type":"washing","x":-5,"z":6,"a":0.3},
  {"type":"lantern","x":2,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.5]
 ],
 beasts:[
  {"kind":"cow","x":7,"z":-1,"n":1},
  {"kind":"ox","x":6,"z":6,"n":1},
  {"kind":"dog","x":-2,"z":6,"n":1}
 ],
 people:[
  {"id":"arthur","name":"Arthur Hilliard","sex":"m","age":39,"trade":"homesteader","looks":"rolled shirt-sleeves, drawknife in hand, dust-streaked brow","temper":"determined","day":[[6,"wagon","shapes ash singletree"],[12,"fire","eats bannock"],[14,"wagon","tightens iron clevis"],[21,"fly"]],"home":"fly","lines":{"hello":["Hit a buried granite boulder right at the culvert and snapped our singletree clean in two.","Straight white ash grows right in this ditch. Give me two hours with the drawknife and we’ll roll again.","We’re claiming a hundred acres west past Sturgeon’s Gate, God willing and the wheels holding."],"again":["Clara wanted to trade the ox for a pair of mares in Crown Shore, yet old Barnaby never bolts at a bear.","Just need to bore the iron pin-holes true so the new bar doesn’t split on the next hill."],"evening":["We’ll camp right here till morning. No sense breaking a second axle in the dark."],"rain":["Canvas over the seed sacks first! A wet shirt dries, sprouted seed wheat ruins a whole year."],"winter":["We mean to have four walls and a roof up before November snow flies. Every hour counts."],"known":["Good to see a friendly face on a long bush road. Mind the wood-shavings by the wheel."],"trouble":["Stand clear of my family and my stock! I’ve got a loaded fowling piece under the wagon seat!","Not one step closer to that cow, mister!"],"about":["Clara hasn’t complained once since the lower river, even when the axle-grease gave out.","Toby’s worth two grown hands with the stock, though he’s forever chasing chipmunks."]},"people":"human"},
  {"id":"clara","name":"Clara Hilliard","sex":"f","age":36,"craft":"homesteader","looks":"calico apron, hair pinned neat under kerchief, flour on palms","temper":"steady","day":[[6,"fire","bakes griddle bannock"],[12,"fire","milks cow and pours"],[14,"fly","mends wagon canvas"],[21,"fly"]],"home":"fly","trade":{"sells":{"bannock":10,"oatcakes":12},"buys":{"cloth":18,"oil":30,"tools":58}},"lines":{"hello":["Sit a minute if you’re travelling light. There’s warm bannock off the iron pan and fresh milk from Bessie.","A broken bar is only half a day lost. Better a snapped ash pole than a lame ox.","Four weeks on the wagon road and my cast-iron kettle hasn’t cracked yet. That’s good luck in my book."],"again":["If you’ve got spare linen or lantern oil to trade, I’ve got hot oatcakes right off the coals.","We passed Claybank yesterday morning. Lovely butter smell rolling down off the hill."],"evening":["Children washed, cow tethered, coals banked. Home is wherever the fly is pegged tight."],"rain":["Rain washes the road dust off the quilts, though I’d rather it waited till we had a roof."],"winter":["By Christmas we’ll have our own chimney smoking on our own clearing, wait and see."],"known":["Welcome back, traveller! Take an extra oatcake for the mile ahead."],"trouble":["Leave my children and my wagon alone, you scoundrel!","Arthur! Fetch the iron bar, someone’s forgetting their manners!"],"about":["Arthur can mend anything made of wood or iron as long as nobody tries to rush him.","Hannah keeps a neat tally of every bird and bridge we’ve crossed since Crown Shore."]},"people":"human"},
  {"id":"toby","name":"Toby Hilliard","sex":"m","age":13,"trade":"herd-boy","looks":"oversized cap, willow switch, grass-stained knees","temper":"eager","day":[[6,"wagon","waters ox and cow"],[12,"fire","eats warm bannock"],[14,"wagon","brushes deerflies off Bessie"],[21,"fly"]],"home":"fly","lines":{"hello":["Don’t spook Bessie! She kicks sideways if strangers walk up behind her tail.","Pa says once we clear our land west of the lake, I get my own single-shot rifle for partridge!","Are there really sturgeon in Nipissing longer than our wagon bed?"],"again":["I found a porcupine quill stuck in the ditch fence ten minutes ago. Want to see?","Old Barnaby the ox chewed half my hat brim while I wasn’t looking."],"evening":["I’m keeping watch till moonrise in case a fox sneaks after our bacon sack."],"rain":["Bessie doesn’t mind rain at all, she just stands there chewing wet clover."],"winter":["Pa says snow gets deep as the wagon hood up here. Hope we build a sled!"],"known":["Hey, you came back! Pa’s nearly done boring the new singletree!"],"trouble":["Pa! Someone’s bothering our camp!","Stay back! Old Barnaby’s horns are sharper than they look!"],"about":["Ma bakes better bannock over three sticks than most townsfolk bake in an iron range.","Hannah thinks every red squirrel we pass is the same one following us west."]},"people":"human"},
  {"id":"hannah","name":"Hannah Hilliard","sex":"f","age":9,"trade":"young traveller","looks":"braided pigtails, copper cup on string, bright curious eyes","temper":"observant","day":[[6,"fly","folds patchwork quilt"],[12,"fire","drinks warm milk"],[14,"fly","counts roadside birds"],[21,"fly"]],"home":"fly","lines":{"hello":["I’ve counted forty-seven red-winged blackbirds and three wooden bridges since yesterday morning!","Our dog Jasper barked at a turtle this big down by the culvert and then ran behind Ma’s skirts.","Do you live in a real house with glass windows or under canvas like us?"],"again":["Toby says the mill down the road is painted two colours because two brothers won’t share a paintbrush.","Bessie gives sweeter milk when she eats wild clover off the ditch."],"evening":["Look how many fireflies come out of the cedar swamp when the kettle stops hissing!"],"rain":["Rain sounds like drumsticks on the wagon cover!"],"winter":["When we build our cabin I get the loft bed right over the chimney."],"known":["Hello again! I’m up to fifty-three blackbirds now!"],"trouble":["Ma! Tell this person to go away!","Jasper, bark at them!"],"about":["Pa carved me a little cedar cow from a scrap off the broken pole.","The lady at Kestrel Mill gave me a ribbon when we stopped for water."]},"people":"human"}
 ],
 finds:[
  {"id":"milk-tin","x":3,"z":4,"label":"Check beside the wagon wheel","text":"Sitting in the clover by the rear spoke is a spare bundle of oatcakes and a cup of fresh road-edge berries.","give":{"oatcakes":2,"berries":1}}
 ],
 race:"human",
 roadside:true
},
{
 id:"hiding-deserter",
 household:{"size":"post","why":"he is hiding and keeps nobody by him"},
 size:"camp",
 kind:"Runaway’s island hideout",
 on:"island",
 name:"The Velvet Coat",
 x:8420,
 z:3477,
 yaw:3.67,
 r:15,
 text:"A rocky cedar islet off Frank’s Bay where a runaway lake-barge purser hides under a spruce-bough lean-to, brushing pine needles off his burgundy velvet waistcoat after a crooked cribbage night.",
 buildings:[
  {"id":"hideout","type":"leanto","x":-3,"z":-4,"a":0.25,"name":"Spruce-Bough Hideout","seed":82,"open":true}
 ],
 props:[
  {"id":"skiff","type":"canoe","x":4,"z":5,"a":-0.5},
  {"id":"fire","type":"fire","x":0,"z":1,"a":0},
  {"type":"crates","x":-5,"z":1,"a":0.2},
  {"type":"woodpile","x":4,"z":-3,"a":-0.2},
  {"type":"lantern","x":-2,"z":-2,"a":0}
 ],
 paths:[
  [-2,-3,3,6,1.1]
 ],
 people:[
  {"id":"monty","name":"Montague Pritchard","sex":"m","age":35,"craft":"runaway purser","looks":"burgundy velvet waistcoat, ivory cufflinks, quick charming smirk","temper":"slick","day":[[6,"skiff","scans mainland shore"],[12,"fire","brushes waistcoat"],[14,"hideout","shuffles marked deck"],[21,"hideout"]],"home":"hideout","trade":{"sells":{"spirit":36,"nightdrops":30,"cloth":20},"buys":{"bannock":12,"spitfish":24,"meat":18}},"lines":{"hello":["Ah! Please tell me you are neither a timber scaler from Cedar Slip nor the captain of the Nipissing Belle.","A gentleman takes a quiet island retreat to let a small cribbage misunderstanding cool down.","I may be sleeping on cedar boughs, friend, yet I refuse to let pine sap ruin honest burgundy velvet."],"again":["Willy Pegg swore I slipped a second jack of spades out of my cuff. Pure slander! It was the jack of clubs.","Should you happen to have fresh bannock or smoked fish, I pay handsomely in fine spirits and sleep draughts."],"evening":["Small fire only after dusk. No sense lighting a beacon for four furious lumbermen in a rowboat."],"rain":["Damp granite does dreadful things to polished calfskin boots. Give me a warm barge saloon any day."],"winter":["Wait till the first galley leaves port in November, and Monty Pritchard will be dining in Crown Shore."],"known":["A discreet soul! Discretion is the highest virtue on Lake Nipissing, take my word for it."],"trouble":["Steady now! You wouldn’t strike an unarmed purser in his finest waistcoat!","Easy! Take my silver if you must, just don’t tear the silk lining!"],"about":["Willy Pegg at Cedar Slip is a wonderful riveter and a terrible card-player. He’ll forgive me by spring.","The fishermen over on Shoal Point paddle past every morning without ever spotting my canoe in the reeds."]},"people":"orc"}
 ],
 finds:[
  {"id":"marked-box","x":-5,"z":2,"label":"Pry up the mossy copper box","text":"Wedged under a flat granite slab beside the crates sits a japanned copper containing two shaved playing cards, six silver coins, and a half-flask of good rye.","give":{"gold":6,"spirit":1}}
 ],
 race:"orc",
 roadside:true
}
]
