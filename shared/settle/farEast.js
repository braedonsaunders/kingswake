// Far east of Lake Nipissing (x > 26000): Corvenne outskirts, Trout Lake portage,
// North Bay summer shore, Callander Bay and the South Shore dairy country.
export default [
 // === VILLAGES (4) ============================================================
 {id:'portage-landing',size:'village',kind:'Ice and portage village',on:'shore',
  name:'Portage Landing',x:40930,z:-8400,yaw:0,r:60,
  text:'The smell of wet pine sawdust hits you before the roof of the icehouse does. Winter blocks cut out of Trout Lake sit buried here until August, waiting for the fish cars at Corvenne.',
  buildings:[
   {id:'icehouse',type:'icehouse',x:-7,z:10,a:0,name:'Hamelin Ice House',paint:0x6d5a47,seed:3,open:true},
   {id:'store',type:'store',x:9,z:10,a:-.25,name:'Hamelin & Sons Outfitters',paint:0x8a5238,seed:7,open:true},
   {id:'cookhouse',type:'cookhouse',x:-13,z:-2,a:.35,name:'Portage Mess & Pantry',paint:0x7e4d37,seed:11,open:true},
   {id:'smithy',type:'smithy',x:12,z:-2,a:-.45,name:'Gauthier Forge',paint:0x58524d,seed:19,open:true},
   {id:'boathouse',type:'boathouse',x:14,z:22,a:-.1,name:'Trout Lake Skiffs',paint:0x5f6b69,seed:23,open:false},
   {id:'bunkhouse',type:'bunkhouse',x:-2,z:-15,a:0,name:'Ice-Cutters’ Bunkhouse',paint:0x6b5642,seed:15,open:false},
   {id:'cabin1',type:'cabin',x:-14,z:-13,a:.25,name:'Bélanger Cabin',paint:0x7b634b,seed:27,open:false},
   {id:'cabin2',type:'cabin',x:10,z:-13,a:-.25,name:'Cormier Cabin',paint:0x765a44,seed:31,open:false},
   {id:'stable',type:'stable',x:20,z:-9,a:-.45,name:'Portage Team Stable',paint:0x6a4937,seed:17,open:false},
   {id:'privy',type:'privy',x:-21,z:-8,a:.4,paint:0x6a5c4c,seed:35,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:32,to:[0,52]},
   {id:'chute',type:'sledge',custom:'ice-chute',x:-7,z:24,a:0},
   {id:'sledge1',type:'sledge',x:-13,z:19,a:.45},
   {id:'sawhorse1',type:'sawhorse',x:-11,z:14,a:.2},
   {id:'crates1',type:'crates',x:5,z:15,a:.15},
   {id:'barrels1',type:'barrels',x:8.6,z:15.6,a:0},
   {id:'bench1',type:'bench',x:6,z:18,a:-.25},
   {id:'cart1',type:'cart',x:3,z:3,a:.35},
   {id:'table1',type:'table',x:-7,z:2,a:.3},
   {id:'grindstone1',type:'grindstone',x:7,z:-2,a:-.35},
   {id:'woodpile1',type:'woodpile',x:-15,z:5,a:.2},
   {id:'woodpile2',type:'woodpile',x:16,z:-2,a:-.3},
   {id:'washing1',type:'washing',x:-12,z:-8,a:.2},
   {id:'trough1',type:'trough',x:15,z:-6,a:-.3},
   {id:'hitch',type:'hitch',x:5,z:11,a:0},
   {id:'well',type:'well',x:0,z:-4,a:0},
   {id:'fire',type:'fire',x:-3,z:-8,a:0},
   {id:'canoe1',type:'canoe',x:-6.3,z:30,a:.25},
   {type:'canoe',x:7,z:30,a:-.35},
   {type:'rowboat',x:17,z:30,a:.15},
   {type:'barrels',x:-10,z:-8,a:0},
   {type:'crates',x:10,z:19,a:-.2},
   {type:'fence',x:-18,z:-17,to:[16,-17]},
   {type:'sign',x:4,z:28,a:0},
   {type:'lantern',x:2,z:31,a:0},
   {type:'lantern',x:6,z:13,a:0},
   {type:'lantern',x:-9,z:2,a:0},
   {type:'lantern',x:8,z:-5,a:0},
   {id:'ice-board',type:'sign',x:-2.4,z:32.2,a:.2,fixed:true,text:'PORTAGE ICE TALLY\nWINTER CUT'},
   {id:'ice-harvest',type:'sledge',custom:'ice-harvest',x:-4.2,z:44.5,a:0,days:[10,19],fixed:true},
   {id:'ice-brazier',type:'fire',x:-2.6,z:34.2,a:0,days:[10,19],fixed:true},
   {id:'ice-bench',type:'bench',x:3.2,z:32.4,a:-.3,days:[10,19],fixed:true}
  ],
  doings:[
   {id:'ice-board',do:'ledger',book:'ice',x:-2.4,z:32.2,fixed:true,label:'Read the Portage Ice Tally Board'},
   {id:'haul-ice',do:'ice',x:-.6,z:46.2,days:[10,19],fixed:true,label:'Heave the ice tongs'},
   {id:'warm-tea',do:'rest',x:-2.1,z:34.6,days:[10,19],fixed:true,label:'Warm your mitts by the sawyers’ brazier',
    lines:['Pine smoke and boiled spruce tea cut straight through the January chill off Trout Lake.','Baptiste pours you half a tin mug of scalding tea while fresh sawdust drifts off the chute.']}
  ],
  paths:[
   [0,-15,0,34,2.8],
   [-9,15,12,15,3.4],
   [-7,10,9,10,2.2],
   [-7,10,-7,32,2.8],
   [4,25,4,31,2.2],
   [-13,-2,12,-2,2.2],
   [0,22,14,22,1.8],
   [-14,-13,10,-13,1.5],
   [10,-13,20,-9,1.5],
   [-21,-8,-13,-2,1.3]
  ],
  beasts:[
   {kind:'horse',x:18,z:-14,n:2},
   {kind:'dog',x:5,z:13,n:1},
   {kind:'hen',x:-10,z:-11,n:5},
   {kind:'duck',x:-10,z:31,n:4}
  ],
  finds:[
   {id:'tally',x:-4,z:14,y:.6,label:'Check the icehouse tally tin',text:'A stamped railway freight sheet lists 312 tons of clear Trout Lake ice cut in February, with twenty pounds of maple sugar owed to the sawyers.',give:{gold:3,maple:1}},
   {id:'tongs',x:12,z:27.5,y:.5,label:'Reach under the skiff bench',text:'An oiled canvas roll hides a spare pair of iron ice-pegs and a tin of tallow boot-grease.',give:{peg:2,grease:1}}
  ],
  people:[
   {id:'baptiste',name:'Baptiste Hamelin',sex:'m',age:56,trade:'ice boss',looks:'broad chest, grey wool cap, pine sawdust in every cuff',temper:'blunt',
    day:[[6,'chute','checks ice rails'],[10,[-9,15],'measures chute timber'],[14,[1,36],'tallies ice barges'],[18,[-1,-8],'smokes pipe'],[21,'home']],
    home:'cabin1',
    lines:{
     hello:['Mind your boots near the ice chute, ostie! Kick gravel in my clean sawdust and I hand you a broom, pas de farce!','Three hundred tons of Trout Lake winter under that roof, and the English railway clerk, crisse, he still swears I’m short!','Speak up on my right side; I lost half my left ear to a circular saw in eighty-eight.'],
     again:['You again! Blocks didn’t get lighter since dawn. And tell Philemon: putting potato in tourtière is a sin, tabarnac!','Buying ice, bring a tarp. Selling gossip, Marianne is right across the lane.'],
     evening:['Sun goes down, melt slows down. Close the light and give me a cold beer, best hour of the day.'],
     rain:['Warm rain is an ostie de voleur. Eats three inches off a loaded sleigh before she even hits the gravel road.'],
     winter:['Now it makes cold, proper weather! Eighteen inches of clear blue ice and not one ciboire de moustique alive!'],
     known:['Good hands on you. Most fellows who wander off the portage couldn’t lift a pair of tongs.'],
     trouble:['Put that iron down, tabarnac, before you crack a sill beam!','I’ve got sixty men’s wages in that loft, câlisse! Try something dumb and see who wins!'],
     about:['My nephew Rémi drives the morning wagon. Good with horses, hopeless with a pencil.','Aldéric over at the forge makes the only tongs on this lake that don’t slip on wet blue ice.']
    }},
   {id:'marianne',name:'Marianne Hamelin',sex:'f',age:52,craft:'storekeeper',looks:'sharp dark eyes, steel spectacles on a ribbon, chalk-dusted apron',temper:'tart',
    day:[[6,'crates1','checks freight crates'],[10,'store','keeps ledger'],[14,'crates1','packs portage orders'],[18,'table1','sips spruce tea'],[21,'home']],
    home:'cabin1',
    trade:{sells:{bannock:2,pemmican:4,oil:3,tools:5,peg:1},buys:{whitefish:3,furs:5,berries:2}},
    lines:{
     hello:['Wipe the sawdust off your soles before you step on my pine boards. I mean it.','Need salt pork, lamp oil or wooden pins? Cash on the counter, no railway chits.','Baptiste thinks ice runs this village. Ledger ink runs this village.'],
     again:['Back for another pin or just checking if my prices went down? They didn’t.','Take what you can carry. My shelves aren’t a museum.'],
     evening:['One more lantern wick to trim and I’m locking the till.'],
     rain:['Everybody remembers they need oilskin the exact minute the sky opens.'],
     winter:['I sell twice as much tea in January and half as much soap. Funny how that works.'],
     known:['You’re one of the few who pays without leaning on my sugar barrel.'],
     trouble:['Out of my shop right now before I fetch Baptiste’s ice hook!','Keep your hands where I can count all ten fingers.'],
     about:['That lower ice-chute trestle has been groaning since the April frost came out.','Lydia keeps a clean soup kettle, though she’d boil a boot if you left it near her stove.']
    }},
   {id:'henri',name:'Henri Deschamps',sex:'m',age:64,trade:'retired portage courier',looks:'wiry and bent slightly forward, red sash knotted tight, white whiskers',temper:'boastful',
    day:[[6,'jetty','watches Trout mist'],[10,'bench1','whittles ash paddles'],[14,[-4.85,29.7],'caulks birch seams'],[18,[-5,-8],'boils camp tea'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['Forty-two minutes from here to La Vase with sixty pounds of mail. Beat that, tabarnac, and dinner’s on me.','Young fellows think a wagon road means they’re tough. Try carrying a freight canoe through alder mud in May.','Sit down if you want a true story. Stand up if you’re in a hurry like the railway people.'],
     again:['Still got both legs under you? Good, you’ll need them if you take my wager.','Lucette hid my best moccasins again. Claims my knees rattle like dry peas.'],
     evening:['Trout Lake goes black as stove polish after dusk. That’s when the loons start showing off.'],
     rain:['A little rain just keeps the cedar bark slick on the carry. Good for speed.'],
     winter:['Snowshoes beat wagons every day of the week. Never threw a wheel off a snowshoe.'],
     known:['Ah, somebody who actually listens when an old courier talks.'],
     trouble:['I’ve outrun bigger fools than you with a sack of salt on my back.','Don’t wave that round an old man unless you want a cedar paddle across the shins.'],
     about:['Norman builds a neat skiff, I’ll grant him that, though it’s too heavy for a single carry.','Baptiste worries over every shaved pound like it came off his own ribs.']
    }},
   {id:'lucette',name:'Lucette Deschamps',sex:'f',age:59,trade:'seamstress',looks:'silver hair under a linen cap, thimble permanently on her right thumb',temper:'warm',
    day:[[7,'washing1','airs camp blankets'],[11,[8,18],'mends canvas sails'],[15,[7,15],'sorts dry goods'],[19,[-3,-6],'chats by hearth'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['If Henri offers to race you to La Vase, tell him his knees made three loud cracks just climbing out of bed.','Bring me a torn oilskin and I’ll stitch it tight enough to hold trout.','Mind the loose board by the well. I caught my hem on it twice yesterday.'],
     again:['You look like you’ve been walking half the township. Have a sit on the bench.','My grey wool bin has a bold mouse in it. I’m waiting for the cat to care.'],
     evening:['Supper smells like peas and thyme tonight. Lydia’s in a good humour.'],
     rain:['Best stitching light is a grey sky, so long as the roof stops dripping on my elbow.'],
     winter:['Everybody wants wool mitts after their thumbs turn blue. Nobody asks in September.'],
     known:['Always glad to see a familiar coat come up from the landing.'],
     trouble:['Put that away! This is a working landing, not a lumber-camp brawl.','Leave us be, we’ve nothing here worth bleeding over.'],
     about:['Those summer ladies over at Sunshade Cove send their torn skirts here when they snag them on raspberries.','Rémi’s been awfully jumpy whenever Marianne mentions her store ledger.']
    }},
   {id:'alderic',name:'Aldéric Gauthier',sex:'m',age:44,craft:'blacksmith',looks:'soot-streaked forearms, leather apron singed at the hem, quiet grin',temper:'dry',
    day:[[6,'grindstone1','grinds ice-saw teeth'],[11,'smithy','forges iron tongs'],[14,'grindstone1','files cant-hooks'],[18,[-3,-10],'rests arms'],[21,'home']],
    home:'bunkhouse',
    trade:{sells:{wedge:3,bar:6,tools:6},buys:{ore:3,wood:1}},
    lines:{
     hello:['Don’t touch the tongs on the left rail. They look cold and they aren’t.','I sharpen five-foot ice-saws in November and shoe portage horses in July. Keeps the shoulders even.','Good steel rings like a church bell. Cheap Corvenne scrap sounds like a wet boot.'],
     again:['Need an edge put back on something, or just warming your hands?','Bring me honest iron ore and I’ll save you half the freight from town.'],
     evening:['Forge cools slower than a grudge. Stay clear of the hearth.'],
     rain:['Steam off the roof trough smells like wet iron. Best smell in the county.'],
     winter:['Frost makes an anvil sting right up to your elbow. Have to warm the face with a hot bar first.'],
     known:['Your tools actually show wear. Better than the shiny ones tourists carry.'],
     trouble:['I’m holding a four-pound hammer and I don’t miss nails. Think twice.','Take your fight out onto the gravel road, not beside my bellows.'],
     about:['Toby’s a decent lad with the Percherons, though that grey mare has him trained better than he has her.','Norman owes me six carriage bolts and keeps paying me in cedar shavings.']
    }},
   {id:'clara',name:'Lydia Hargrave',sex:'f',age:38,craft:'camp cook',looks:'rolled gingham sleeves, flour on her chin, iron ladle in hand',temper:'brisk',
    day:[[5,'table1','kneads bannock dough'],[10,'cookhouse','tends soup pot'],[13,'table1','peels cellar roots'],[17,[-2,-4],'hauls supper water'],[21,'home']],
    home:'cookhouse',
    trade:{sells:{peasoup:2,tourtiere:4,stew:3,sprucebeer:2},buys:{meat:2,fish:2,berries:2}},
    lines:{
     hello:['Wash your hands at the well before you come near my bread board.','Pea soup’s thick enough to stand a spoon in, and the spruce beer’s cold out of the cellar.','If you’ve got fresh berries or clean venison, set it on the side table before the dogs find it.'],
     again:['Hungry again already? Good. Thin travellers make poor company.','Take a bowl before the cutters come in, or you’ll be eating crusts.'],
     evening:['Last ladle goes at eight. After that you can chew pine bark for all I care.'],
     rain:['Wet men eat twice as fast and complain half as much.'],
     winter:['I go through forty pounds of pork a week when the saws are on the lake.'],
     known:['Saved you the corner piece of the tourtière. Don’t tell Baptiste.'],
     trouble:['Nobody draws a weapon in my dining room! Out the door, march!','I’ve chased bigger men than you off the porch with a cast-iron skillet.'],
     about:['Télesphore eats quietly and stacks his plate. Wish I could say the same for Eugène.','Béatrice grows the only turnips in this parish that don’t taste like wet fencepost.']
    }},
   {id:'telesphore',name:'Télesphore Roy',sex:'m',age:49,trade:'head ice-cutter',looks:'sun-baked face, pale eyes, heavy wool trousers tucked into boots',temper:'quiet',
    day:[[6,'sledge1','greases ice runners'],[10,'sawhorse1','hefts pine cribbing'],[14,'chute','braces chute sills'],[18,'woodpile1','splits birch logs'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['You tell good ice by the colour, not the calendar. Cloudy white melts before it hits the boxcar.','Keep back from the loft door when the hoist rope’s taut.','Trout Lake freezes three days before the big bay. Gives us a head start every year.'],
     again:['Quiet water today. Good for skiffs, bad for forgetting how deep it drops off the point.','Still checking the runners. One nail proud of the wood ruins a clean block.'],
     evening:['Lake goes flat as glass right before dark. You can hear an oar two miles off.'],
     rain:['Rain runs under the sill if you don’t bank the sawdust high on the north wall.'],
     winter:['Three horses, two plows, six saws. Twelve hundred cakes a day if nobody drops a pike-pole.'],
     known:['You tread light. I’d trust you on early December ice.'],
     trouble:['Easy. No need for noise here.','Put it down before somebody gets hurt for nothing.'],
     about:['Baptiste’s scale is true. If the Corvenne cars are light, the ice left the wagon somewhere on the road.','Norman’s skiffs ride dry even when an east blow kicks up chop off the narrows.']
    }},
   {id:'remi',name:'Rémi Hamelin',sex:'m',age:21,trade:'ice teamster',looks:'tall and fidgety, new brass buckle on his belt, sawdust in his hair',temper:'nervous',
    day:[[6,'cart1','loads sawdust sacks'],[10,'trough1','waters team geldings'],[14,'cart1','checks harness traces'],[18,'bench1','counts freight chits'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Whoa, didn’t hear you come up! Everything’s weighed and tallied, honest.','Just oiling the wagon hubs. The Corvenne hill’s a tabarnac on a dry axle.','You’re not from the railway freight office, are you? Just checking.'],
     again:['Still hauling, still sweating. Uncle Baptiste thinks summer heat’s my personal fault.','Nice pocket watch weather, isn’t it? I mean, nice wagon weather.'],
     evening:['Glad to unhitch. My arms feel six inches longer than they were at dawn.'],
     rain:['Mud on the portage hill slows a team down by half an hour. Makes the blocks shrink, that’s all!'],
     winter:['At least in winter nobody accuses a fellow of losing half a ton to the sun.'],
     known:['Hey, listen, if Uncle Baptiste asks where I stopped Tuesday, say I had a loose shoe, eh?'],
     trouble:['Hey! I didn’t steal anything worth shooting over!','Don’t point that at me, I’m just the wagon driver!'],
     about:['Béatrice keeps yelling at me about harness on her clothesline. Where else am I supposed to dry a collar?','That innkeeper down at Sunshade Cove pays cash on the barrelhead for cold clear blocks.']
    }},
   {id:'norman',name:'Norman MacLeod',sex:'m',age:53,trade:'skiff builder',looks:'grey muttonchops, cedar shavings stuck to his waistcoat, calloused thumbs',temper:'gruff',
    day:[[6,[-4.85,29.7],'checks skiff ribs'],[10,'barrels1','pitches oakum seams'],[14,'jetty','hauls skiff painters'],[18,'barrels1','oils brass rowlocks'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Step off that cedar strip before you crack it. Took me three days to find a board without a knot.','A Trout Lake skiff needs flare in the bow and honesty in the seams. None of those flat-bottomed tubs.','Look all you want, just don’t lean on the fresh varnish.'],
     again:['Same ribs, same copper rivets. Boats don’t build themselves while you’re talking.','If you’ve got a dry plank of clear white cedar, I’ll talk prices.'],
     evening:['Light’s too thin for a hand plane. Good way to take off a knuckle.'],
     rain:['Humid air’s fine for bending oak ribs, terrible for drying spar varnish.'],
     winter:['Best time to build a boat is when the lake’s three feet solid. Nobody pestering you for launch day.'],
     known:['You know your bow from your transom. Rare enough round here.'],
     trouble:['Get out of my boathouse before I introduce you to a caulking mallet.','Not inside my shop, friend. Take it down the beach.'],
     about:['Henri’s a decent old goat, even if he calls every planked boat a floating coffin.','Aldéric’s ironwork is solid, though he charges like he mines the ore with his teeth.']
    }},
   {id:'beatrice',name:'Béatrice Leduc',sex:'f',age:27,trade:'laundress and gardener',looks:'rolled sleeves, pinned braid, mud on her clogs, sharp glance',temper:'sharp',
    day:[[6,'well','draws laundry water'],[10,'washing1','hangs bunkhouse shirts'],[14,[-9,2],'patches wool socks'],[18,'well','fetches evening pail'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['Walk around the drying line, not through it. Those shirts took two kettles of lye soap.','My turnips do better in portage sand than half the fancy plots down by North Bay.','If you see Rémi carrying muddy harness anywhere near my sheets, trip him for me.'],
     again:['Don’t look at the weeds, I’m getting to them after the rinse water boils.','You’ve got a spot of pitch on your sleeve. Spruce gum’s the devil to lift.'],
     evening:['Sheets are dry and folded. Now my back can complain properly.'],
     rain:['Just hung twelve bunkhouse blankets and the sky went slate grey. Typical Tuesday.'],
     winter:['Freeze-dried laundry stands up by itself like tin soldiers. Makes ironing easy.'],
     known:['Mind the garden rows and you’re welcome to a fresh radish.'],
     trouble:['Drop it! I’ve got a bucket of boiling wash water right beside me!','Take your nonsense off my yard!'],
     about:['Lydia’s tough as leather, which you have to be to feed twelve men on salt pork without a mutiny.','Marianne’s bark is louder than her bite, unless you short her two cents on flour.']
    }},
   {id:'eugene',name:'Eugène Paquette',sex:'m',age:34,trade:'ice packer',looks:'red flannel shirt, sawdust dusted into his eyebrows, wide grin',temper:'cheerful',
    day:[[6,'woodpile1','bucks stove billets'],[10,'sledge1','packs dry sawdust'],[14,'sawhorse1','planes cedar shims'],[18,[-6,-10],'plays jaw harp'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Smells like a sawmill and feels like November inside that loft! Best job in July, eh?','I’ve got pine sawdust in my boots, my pockets and probably my soup, and I still beat working the ballast gang.','You play fiddle? We’ve got three spoons and a bent jaw harp and we’re desperate.'],
     again:['Come on in the icehouse if the heat’s got you. Five minutes in there cures a bad temper.','Still shovelling! Pack it tight and the ice lasts till the geese fly south.'],
     evening:['Fire’s lit and the soup’s down. Time to see if anybody remembers the words to En Roulant Ma Boule.'],
     rain:['I’m under a shingle roof all day while the teamsters get soaked. Who’s the smart one now?'],
     winter:['Wait till you see twenty sleighs lined up on the bay like a logging parade.'],
     known:['Ha! My favourite visitor! Come warm up by the kettle.'],
     trouble:['Whoa there, easy friend! Nobody’s looking for a scrape here!','Put that down, I’m just a sawdust shoveller!'],
     about:['Télesphore says ten words a week and nine of them are right.','Toby’s determined to drive a steam engine before he’s twenty-two.']
    }},
   {id:'toby',name:'Toby Flett',sex:'m',age:19,trade:'stable hand',looks:'straw in his curls, oversized leather gloves, eager eyes',temper:'earnest',
    day:[[6,'trough1','curries bay mare'],[10,'woodpile2','stacks forge charcoal'],[14,[5,3],'sweeps team harness'],[18,[-1,-11],'whittles whistles'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Watch the big grey mare on the left. She looks sleepy right before she nips your hat clean off.','Two more winters saving my wages and I’m signing on as fireman at the Corvenne roundhouse.','Need water for your horse or just passing through to Trout Lake?'],
     again:['Finished currying the team. Now I’ve got to patch a breeching strap before Rémi wrecks it.','Ever stood right beside a locomotive when it blows off steam? Shakes your teeth!'],
     evening:['Horses are bedded down in fresh straw. They snore louder than the bunkhouse.'],
     rain:['Rain makes leather harness stretch like salt-water taffy.'],
     winter:['Frost freezes on the horses’ whiskers till they look like old senators.'],
     known:['Good to see you back! The grey mare didn’t even flatten her ears this time.'],
     trouble:['Hey, don’t spook the horses! Leave them out of this!','Stop! You’ll stampede the whole stable!'],
     about:['Aldéric’s teaching me how to turn a horseshoe nail straight. Takes more wrist than you’d think.','Henri swears he once outran a wolf pack on snowshoes, though Lucette says it was two farm dogs.']
    }},
   {id:'oskar',name:'Oskar Salo',sex:'m',age:51,trade:'visiting ice-sawyer',days:[10,19],
    looks:'sheepskin winter mittens, ice-spud slung over his coat, frost riming his brows',temper:'patient',
    day:[[6,[.5,38.5],'watches canal'],[11,'ice-brazier','warms hands'],[14,[.5,38.5],'guides blocks'],[19,'ice-bench','drinks tea'],[22,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Trout Lake freezes twenty inches clear by mid-January. Let the cloudy shore-slush float past and heave only when deep blue heart-ice slides under the tongs.','Walked over from Deep Copper Camp for the January cut. No trolling copper wire while the lake wears a roof.'],
     again:['Watch the canal from the west rail of the jetty. A thick blue three-hundred-pounder glows right through the dark water.'],
     evening:['Frost tightens after four o’clock and the crosscut saw rings like a chapel bell across the bay.'],
     rain:['Sleet turns the jetty planks glassy; plant both heels before you pull the hoist line.'],
     winter:['Clear blue heart-ice keeps fish fresh all the way to Toronto in August.'],
     known:['Clean heave on those tongs! Baptiste chalked your weight right onto the Portage board.'],
     trouble:['Keep your distance from the open saw-cut unless you want a cold bath.'],
     about:['Every January Niilo and I lend Baptiste a week on the saw-canal in trade for sawdust and salt pork.']
    }},
   {id:'niilo',name:'Niilo Koski',sex:'m',age:33,trade:'visiting ice-hauler',days:[10,19],
    looks:'wool toque pulled low, wet sawdust across his leather apron, iron pike-pole in hand',temper:'quiet',
    day:[[6,'chute','packs sawdust'],[10,[.6,39.8],'poles ice cakes'],[15,'ice-brazier','heats tea'],[20,'ice-bench','rests'],[22,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Count the spacing between cakes riding down from the saw-pit. Pull too soon and the jaws splash empty water.','Good work for January shoulders. Better than sitting idle at Deep Copper Camp watching the stove.'],
     again:['Biggest blue block I saw today must have weighed three hundred and forty pounds if it weighed an ounce.'],
     evening:['Lantern light on blue winter ice looks like stained glass before the wind picks up.'],
     rain:['Wet snow clogs the saw teeth, so we keep grease on the steel.'],
     winter:['Best winter sound on the lake is a clean cake sliding straight up the pine skids.'],
     known:['Steady timing at the hoist. Grab a hot mug by the brazier before your fingers stiffen.'],
     trouble:['Mind the iron pike-hooks by the sled.'],
     about:['Oskar spots a hairline crack in a block from twenty feet away before the tongs even touch it.']
    }}
  ],
  jobs:[
   {id:'portage-landing.short-weight',giver:'baptiste',title:'The Melted Tally',kind:'mystery',
    offer:'The railway inspector in Corvenne docked my cheque for two tons of missing ice. My scale is honest and Trout Lake didn’t shrink overnight. Check my icehouse floor, talk to my nephew Rémi, and find out where my blocks are going.',
    ask:'Look into the missing ice',
    steps:[
     {do:'find',at:'portage-landing',x:-4,z:16,label:'Inspect the wagon ruts by the icehouse',text:'Two heavy wagon tracks pull away loaded, plus a narrow set of shaved ice chips leading south toward the resort lane, not north toward Corvenne.',log:'The shaved ice trail heads south toward Sunshade Cove, not Corvenne.'},
     {do:'ask',who:'portage-landing.remi',text:'Rémi sweats through his collar. "Look, it’s only two blocks a trip! That innkeeper at Sunshade Cove pays cash, and Uncle Baptiste pays me in boiled pork and lectures. Don’t tell him, please!"',log:'Rémi admits he has been selling shaved ice blocks to Sunshade Cove.'},
     {do:'ask',who:'sunshade-cove.celeste',text:'Céleste raises one eyebrow. "The boy swore it was surplus trimmings from the icehouse. I paid three silver pieces a load. If Baptiste is short on his rail contract, I want no part of a family theft."',log:'Céleste confirms Rémi sold her blocks as surplus trimmings.'},
     {do:'choose',text:'You have the whole story. Baptiste is waiting by the icehouse, and Rémi is trembling beside the broken trestle.',
      options:[
       {say:'Tell Baptiste the truth and collect the railway bonus.',then:[
        {do:'ask',who:'portage-landing.baptiste',text:'Baptiste’s jaw goes hard as granite. "My own brother’s boy! Well, the inspector gets his proof, and Rémi’s shovelling sawdust without a wagon till snow flies. Here’s your pay, earned honest."',log:'Baptiste got the truth and docked Rémi’s wagon.'}
       ],end:'reported'},
       {say:'Keep Rémi out of trouble by making him pay for chute timber and fixing the tally quietly.',then:[
        {do:'bring',good:'wood',n:3,to:'portage-landing.baptiste',text:'Baptiste eyes the extra timber and Rémi’s suddenly spotless ledger. "Funny how two tons of ice turned back up on the books and three sticks of pine appeared beside it. I wasn’t born yesterday, friend, but I’ll take a mended ledger over a family feud."',log:'You covered the shortfall quietly and set Rémi straight.'}
       ],end:'covered'}
      ]}
    ],
    reward:{gold:22,peasoup:2},after:'My scale’s cleared with the railway, and the wagon runs straight again. Much obliged.'},
   {id:'portage-landing.chute-timber',giver:'marianne',title:'Rails for the Ice Chute',kind:'build',
    offer:'Spring frost heaved the lower trestle of the ice-chute clean out of true. Baptiste is too busy feuding with the railway to fix it, and Eugène couldn’t drive a nail straight to save his hat. Bring timber and wooden pins and shore it up.',
    ask:'Mend the ice chute',
    steps:[
     {do:'mend',good:{wood:4,peg:2},at:'portage-landing',x:-7,z:24,label:'Shore up the ice-chute trestle',text:'You wedge fresh squared pine under the canted sills and drive the maple pins home. The chute sits dead true to Trout Lake again.',log:'The Trout Lake ice-chute trestle is braced and true.'}
    ],
    reward:{gold:16,pemmican:2},after:'Tight as a fiddle string. Tell Baptiste next time you see him that I’m docking his pie ration for making a traveller do it.',changes:{prop:'chute-mended'}},
   {id:'portage-landing.trout-sprint',giver:'henri',title:'The Portage Relay',kind:'race',
    offer:'Think you’ve got wind in your chest? In eighty-two I crossed the south bay from this landing and ran the ridge carry before a kettle could boil twice. Beat five minutes running three-quarters of a mile south-southwest from this landing up to the portage ridge marker and I’ll hand over my silver purse.',
    ask:'Take Henri’s portage wager',
    steps:[
     {do:'reach',x:40600,z:-7100,r:45,within:300,log:'Reach the portage ridge marker three-quarters of a mile south-southwest of Portage Landing within five minutes.'}
    ],
    reward:{gold:20,oatcakes:2},after:'Ha! Still breathing, too! Don’t tell Lucette I paid out twenty gold on a footrace, she’ll hide my boots till October.'}
  ]
 },

 {id:'sunshade-cove',size:'village',kind:'Resort and market-garden village',on:'shore',
  name:'Sunshade Cove',x:36547,z:-2734,yaw:-1.05,r:62,
  text:'Painted summer cottages and striped bathing awnings face the wide sand beach, while ten paces behind them Italian and French market gardens steam with warm tomato earth.',
  buildings:[
   {id:'inn',type:'inn',x:-6,z:-6,a:0,name:'The Lakeview Boarding House',paint:0xdfcfb2,seed:5,open:true},
   {id:'bandstand',type:'bandstand',x:0,z:9,a:0,name:'The Cove Bandstand',paint:0xece4d0,seed:9,open:true},
   {id:'store',type:'store',x:10,z:-5,a:-.3,name:'Bouchard Produce & Sundries',paint:0xc8b290,seed:13,open:true},
   {id:'boathouse',type:'boathouse',x:-17,z:8,a:.25,name:'Cove Launch & Skiff',paint:0x60747a,seed:17,open:false},
   {id:'cottage1',type:'house',x:-18,z:-6,a:.3,name:'Birchshade Cottage',paint:0x7898a8,seed:21,open:false},
   {id:'cottage2',type:'house',x:16,z:6,a:-.4,name:'The Verandah',paint:0xd9cf9c,seed:25,open:false},
   {id:'cottage3',type:'cabin',x:-10,z:-17,a:.15,name:'Ferraro House',paint:0xa86448,seed:29,open:false},
   {id:'cottage4',type:'cabin',x:5,z:-17,a:-.15,name:'Summer Cottage No. 4',paint:0x829c82,seed:33,open:false},
   {id:'cellar',type:'cellar',x:-19,z:-16,a:.2,name:'Ferraro Root Cellar',paint:0x786f64,seed:37,open:false},
   {id:'henhouse',type:'henhouse',x:15,z:-16,a:-.2,paint:0x967e62,seed:41,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:25,to:[0,54]},
   {type:'sign',custom:'parasol-arch',x:0,z:23,a:0},
   {id:'garden1',type:'garden',x:-13,z:-12,a:0},
   {id:'garden2',type:'garden',x:-2,z:-14,a:0},
   {id:'garden3',type:'garden',x:10,z:-12,a:0},
   {id:'bench1',type:'bench',custom:'parasol-stand',paint:0x2f5f8f,x:-6,z:12,a:.2},
   {id:'bench2',type:'bench',custom:'parasol-stand',paint:0xc44e43,x:6,z:12,a:-.2},
   {id:'bench3',type:'bench',x:11,z:13,a:-.35},
   {id:'tea',type:'table',x:2,z:0,a:0},
   {id:'table2',type:'table',x:-9,z:2,a:.25},
   {id:'crates1',type:'crates',x:7,z:1,a:-.2},
   {id:'easel',type:'easel',x:-11,z:7,a:.35},
   {id:'piano',type:'piano',x:0,z:8,a:0},
   {id:'canoe1',type:'canoe',x:-11,z:21,a:.3},
   {type:'canoe',x:11,z:22,a:-.35},
   {type:'rowboat',x:-18,z:20,a:.2},
   {id:'cart1',type:'cart',x:12,z:-10,a:.45},
   {id:'barrels1',type:'barrels',x:15,z:-6,a:0},
   {id:'washing1',type:'washing',x:-15,z:-11,a:.2},
   {type:'crates',x:-15,z:-15,a:.1},
   {id:'well',type:'well',x:3,z:-9,a:0},
   {type:'fence',x:-16,z:-21,to:[12,-21]},
   {type:'fence',x:-14,z:-14,to:[-14,-9]},
   {type:'sign',x:5.8,z:21,a:-.25},
   {type:'lantern',x:-3,z:23,a:0},
   {type:'lantern',x:3,z:23,a:0},
   {type:'lantern',x:-4,z:2,a:0},
   {type:'lantern',x:8,z:0,a:0},
   {type:'flag',x:8,z:19,a:0},
   {id:'swing',type:'swing',x:-11,z:-1,a:.3}
  ],
  paths:[
   [0,-17,0,27,2.4],
   [-18,-6,10,-5,2.0],
   [-17,8,16,6,1.8],
   [-10,-17,15,-16,1.5],
   [-13,-12,-19,-16,1.4],
   [-6,12,6,12,1.8]
  ],
  beasts:[
   {kind:'hen',x:13,z:-13,n:6},
   {kind:'cat',x:-3,z:-1,n:1},
   {kind:'dog',x:4,z:11,n:1},
   {kind:'duck',x:-12,z:25,n:4}
  ],
  finds:[
   {id:'hatbox',x:4,z:12,y:.6,label:'Open the ribboned hatbox',text:'A forgotten Toronto hatbox holds a clean lace neckerchief, a vial of lavender smelling-salts, and two silver coins.',give:{cloth:1,tonic:1,gold:2}},
   {id:'seedtin',x:-17,z:-14,y:.7,label:'Check Lorenzo’s cellar shelf',text:'Paper packets of early radish seed beside a cool crock of strawberry cordial.',give:{berries:3,cordial:1}}
  ],
  people:[
   {id:'celeste',name:'Céleste Morissette',sex:'f',age:46,craft:'resort innkeeper',looks:'starched cream blouse, silver brooch, ledger tucked under one arm',temper:'poised',
    day:[[6,'tea','sets linen trays'],[10,'inn','greets guests'],[13,'tea','pours verandah tea'],[17,'bench1','checks sunset table'],[21,'home']],
    home:'inn',
    trade:{sells:{grunt:3,chowder:4,mapletrout:4,sprucebeer:2,cordial:5},buys:{berries:2,fish:2,sugar:2}},
    lines:{
     hello:['Want a quiet room? Take the lake side. Garden side wakes at five when Lorenzo yells at the crows.','Toronto guests arrive expecting grand hotels and leave bragging about blueberry grunt on a pine porch.','Mind the fresh paint on the pavilion rail. Reginald already left a sleeve on it.'],
     again:['Tea’s steeped and the chowder’s hot. Tell me if the ice wagon finally showed up.','Another fine breeze off the bay. Keeps the flies back and the parasols up.'],
     evening:['Lanterns on the pier make the whole bay look twice as grand as it is.'],
     rain:['Rain sends everybody into my parlour at once, which is when the chess players start insulting each other.'],
     winter:['We shutter the cottages in October and hand the whole beach back to the foxes.'],
     known:['Always room at my corner table for someone who knows how to close a screen door softly.'],
     trouble:['Not in front of my guests! Put that away this instant!','Take your row down the beach before you ruin a whole season’s bookings!'],
     about:['Harriet Pemberton has been in a state since Tuesday over a blue silk parasol.','Lorenzo’s tomatoes are the real reason half my boarders come back in August.']
    }},
   {id:'lorenzo',name:'Lorenzo Ferraro',sex:'m',age:51,trade:'market gardener',looks:'sun-dark hands, wide straw hat, dirt under every fingernail, fierce moustache',temper:'fierce',
    day:[[5,'garden1','hoes tomato beds'],[10,'garden2','stakes pole beans'],[14,'garden3','picks sweet lettuce'],[18,'cart1','counts market crates'],[21,'home']],
    home:'cottage3',
    lines:{
     hello:['Boots on the path, not my radish rows! Three weeks of rain and now everybody strolls through my lettuce!','I laid iron rails for the CPR for six winters so I could own two acres of warm sand. Best trade I ever made.','Fresh peas, sweet strawberries, real garlic. Not the pale turnips they sell up by the station.'],
     again:['You see a black bear sitting in my berries like a paying gentleman, shoot first and ask me later.','Guido’s supposed to be loading crates, not staring out at the sailboats.'],
     evening:['Ground stays warm an hour after sunset. That’s when the tomatoes actually grow.'],
     rain:['Soft rain is gold to a gardener. Hail is the devil’s gravel.'],
     winter:['Winter we mend seed frames, oil the spades and eat what we put down in the cellar.'],
     known:['Ah, a neighbour who knows a hoe from a rake! Take a strawberry off the end row.'],
     trouble:['Hey! You step on one vine with that weapon and I’ll introduce you to my shovel!','Out of my garden! Go bother the lawyers on the pier!'],
     about:['My Rosa has more sense in one elbow than half the hotel porch put together.','Mrs. Pemberton accused my Guido of stealing her umbrella. A boy who carries eighty pounds of cabbage doesn’t need silk lace!']
    }},
   {id:'paolo',name:'Guido Ferraro',sex:'m',age:23,trade:'produce carter',looks:'rolled shirt sleeves, broad grin, straw wedged behind one ear',temper:'eager',
    day:[[6,'garden2','waters cold frames'],[10,'cart1','loads market crates'],[14,'crates1','weighs fresh radishes'],[18,'garden1','chases garden crows'],[21,'home']],
    home:'cottage3',
    lines:{
     hello:['Need greens for the road? Picked before the dew dried.','One more good summer selling to the railway boarding houses and I’ll buy a spring-wagon of my own.','I walk past the pier once with a crate of lettuce and suddenly I’m a parasol thief. Unbelievable.'],
     again:['Got crates stacked and ready if you’re heading toward the siding.','Papa says I talk too fast for the horses. I say the horses walk too slow for the train.'],
     evening:['Sunset over the Manitous is pretty enough, though you can’t eat a sunset.'],
     rain:['Muddy ruts make a lettuce crate bounce till it turns into soup.'],
     winter:['In January I haul cordwood to Corvenne. Doesn’t bruise like tomatoes.'],
     known:['Good timing! Rosa just set aside the best berries before the boarders got to them.'],
     trouble:['Whoa, easy! I’m only carrying radishes, friend!','Put that down before Papa comes out here with his pitchfork!'],
     about:['Rosa’s the only one who can calm Papa down when a guest picks a green tomato.','Émile promised to teach me how to handle a spritsail once the August rush slows.']
    }},
   {id:'harriet',name:'Harriet Pemberton',sex:'f',age:49,trade:'summer visitor',looks:'high lace collar, pinned straw hat, gloved hands clasped tight',temper:'haughty',
    day:[[7,[4,0],'takes lake breakfast'],[11,'bench2','reads under parasol'],[15,'jetty','promenades the pier'],[19,'table2','plays evening whist'],[21,'home']],
    home:'cottage1',
    lines:{
     hello:['Do kindly tell me the launch from Corvenne is not running late again. One cannot dress for tea in a draft.','The air up here is wonderfully bracing, though nobody warned me the blackflies had no manners.','Have you seen a blue silk parasol with an ivory crook? It is not an ordinary umbrella.'],
     again:['Still no word from the boatman? Honestly, northern timetables are mere suggestions.','I simply cannot sit on that pier bare-headed in July glare.'],
     evening:['At least the mosquitoes are punctual. Six o’clock sharp, every single evening.'],
     rain:['Dreadful weather for silk, and Reginald insists on opening the window to smell the pines.'],
     winter:['Good heavens, nobody stays here in winter unless they are logging or hiding from creditors.'],
     known:['Oh, it is you. You do appear more reliable than the local telegraph office.'],
     trouble:['Good gracious! Reginald, fetch the innkeeper at once!','How dare you wave such a thing near a lady!'],
     about:['Reginald has read the same Toronto newspaper four times since Monday.','That bandleader Gaston watches everybody’s comings and goings far too closely for my taste.']
    }},
   {id:'reginald',name:'Reginald Pemberton',sex:'m',age:54,trade:'retired solicitor',looks:'walrus moustache, linen suit slightly too warm, folded newspaper under arm',temper:'pompous',
    day:[[7,'bench3','reads Toronto paper'],[11,'table2','writes rail letters'],[15,[4,0],'drinks cold lemonade'],[19,'bench2','watches the bay'],[21,'home']],
    home:'cottage1',
    lines:{
     hello:['Splendid country, Nipissing! All it requires is a proper promenade, three more piers and fewer mosquitoes.','My doctor prescribed vigorous northern air. I take it sitting down with a stout glass of lemonade.','If you hear a cornet start up, kindly warn me so I may retreat behind a hedge.'],
     again:['The Toronto papers arrive two days stale, which actually improves the political news considerably.','Harriet’s convinced her parasol walked off by itself. I told her wind has no respect for Paris silk.'],
     evening:['A gentleman’s constitution requires dry slippers after sunset.'],
     rain:['Splendid excuse to stay indoors and defeat Silas at cribbage.'],
     winter:['I shall be safely on Jarvis Street by October, thank you very much.'],
     known:['Ah, a sensible sort! Not like these romantic painters who sit in wet moss for fun.'],
     trouble:['I am a member of the Ontario bar! Lower that immediately!','This is an outrage! I shall wire the magistrate in Corvenne!'],
     about:['Miss Vance paints very neat ferns, though she refused my advice on Latin nomenclature.','Silas Crump taps out telegraph dots on his saucer all morning. Maddening habit.']
    }},
   {id:'eleanor',name:'Eleanor Vance',sex:'f',age:33,trade:'botanical painter',looks:'paint-smudged smock, pinned auburn hair, tin watercolour box on a strap',temper:'observant',
    day:[[6,'easel','paints morning bay'],[11,[-11,2],'washes sable brushes'],[15,[1,30],'sketches Nipissing'],[19,'easel','catches sunset tint'],[21,'home']],
    home:'cottage2',
    lines:{
     hello:['Don’t step between me and that red pine, the shadow only stays cobalt for ten minutes.','Everyone in Toronto thinks the north is all brown logs. They’ve never seen Nipissing water at four o’clock.','If you spot wild white orchids back in the cedar bog, keep the spot to yourself and tell only me.'],
     again:['Still chasing the right shade of grey-green for wet granite.','Reginald just told me my spruce needles were botanically imprecise. I painted him smaller in the background.'],
     evening:['Gold on the west horizon, violet in the reeds. Nobody believes it when you hang it in a parlour.'],
     rain:['Watercolour in the rain paints itself, mostly straight down the paper.'],
     winter:['I’d love to paint the blue ice shadows once, if my fingers wouldn’t freeze to the brush.'],
     known:['You stand still without bumping the easel. That makes you my favourite person on the beach.'],
     trouble:['Put that away! You’ll knock over my vermilion pan!','Leave the pavilion alone, go find a real quarrel!'],
     about:['Gaston plays a surprisingly tender waltz once the brass band packs up.','Siobhan sees every coming and going at the inn and keeps her mouth shut unless provoked.']
    }},
   {id:'gaston',name:'Gaston Thibault',sex:'m',age:41,trade:'pavilion bandleader',looks:'waxed moustache, brass buttons on a blue jacket, rolled sheet music',temper:'theatrical',
    day:[[8,'piano','tunes upright strings'],[12,'piano','rehearses waltzes'],[16,'piano','plays afternoon airs'],[19,'tea','takes claret cup'],[21,'home']],
    home:'cottage2',
    lines:{
     hello:['Middle C sticks whenever the wind blows off the lake! How can a man conduct a waltz with a damp hammer, câlisse?','Sundays at three we play marches, polkas and one French air to make the boatmen smile.','Watch the pier planks! Half the drama of Sunshade Cove walks past my bandstand before noon.'],
     again:['A good crowd tonight, if the frogs don’t drown out the cornet.','Tell Reginald I am practising softer. Not much softer, mind you.'],
     evening:['Sound carries three miles over still water at dusk. Even the loons clap.'],
     rain:['Cover the piano lid! Lake mist is bad enough without a cloudburst on the felts.'],
     winter:['In winter I play theatre pits in Montreal. Warmer halls, colder audiences.'],
     known:['Ah, an ear for music! Request anything except God Save the Queen twice in an hour.'],
     trouble:['Whoa! Do not shoot near an upright piano, it ruins the pitch!','Lower that at once, this is a place of harmony!'],
     about:['Tuesday afternoon I saw Mrs. Pemberton hurrying south along the sand toward the reed blind, holding that blue parasol low over her hat.','Céleste runs a tight house. Only person who can quiet Reginald with one look.']
    }},
   {id:'odette',name:'Odette Bouchard',sex:'f',age:44,craft:'market keeper',looks:'woven basket on her hip, linen kerchief, quick hands on a brass scale',temper:'practical',
    day:[[7,'crates1','displays fresh berries'],[11,'store','tends dry counter'],[14,'barrels1','checks flour kegs'],[18,'crates1','sweeps shop stoop'],[21,'home']],
    home:'cottage4',
    trade:{sells:{food:2,grain:2,berries:2,sugar:3,cloth:4},buys:{fish:2,wood:1,yarrow:2}},
    lines:{
     hello:['Dry oats, clean twine, garden seed and salt whitefish. Everything weighed honest on the brass pan.','A Toronto lady asked if our lake trout come out of the water boned. Kept a straight face till she left.','Set your packs outside the door, my floor’s narrow.'],
     again:['Need provisions for the boat or heading up the road to Corvenne?','Émile left his bailer on my flour bin again. Men think every flat surface is a boathouse.'],
     evening:['Count the pennies, bolt the sugar chest, chase the hens out of the doorway.'],
     rain:['Wet burlap smells like an old horse, so buy your grain dry while you can.'],
     winter:['We keep the store open till freeze-up, then haul the last barrels into town on runners.'],
     known:['Good to see somebody who knows what a pound of salt pork ought to weigh.'],
     trouble:['Out! You’re not knocking over my seed jars for anybody!','Put that down before Émile comes up here with an oar!'],
     about:['Rosa Ferraro bakes twice as fast as I do and never burns a crust.','Silas sits on my salt barrel tapping Morse code until I hand him a peppermint to keep his fingers busy.']
    }},
   {id:'emile',name:'Émile Bouchard',sex:'m',age:47,trade:'launch boatman',looks:'weathered cotton cap, rolled trousers, coiled painter rope over one shoulder',temper:'easygoing',
    day:[[6,'canoe1','varnishes cedar gunwales'],[11,'jetty','checks launch moorings'],[15,'canoe1','mends canvas thwarts'],[18,'barrels1','coils hemp painters'],[21,'home']],
    home:'cottage4',
    lines:{
     hello:['Easy stepping into a skiff, friend. Put your weight in the centre, not on the rail like un maudit touriste.','West wind kicks up a short chop off this beach by two o’clock. Cross early if you’re heading for the islands.','Need a tow, a patch of pitch or a weather guess? The guess is free.'],
     again:['Water’s clear to the sand today. You can count the minnows under the pier.','Still waiting for a buyer for my old cedar punt. Leaks only when you forget to bail.'],
     evening:['Tied the painters double. Night squall off the big lake loves a sloppy knot.'],
     rain:['Fish don’t mind getting wet and neither do I, so long as the tea kettle’s waiting indoors.'],
     winter:['Pull the boats upside down on skids before November or the ice will make kindling of them.'],
     known:['Always glad to see a proper sailor come down the lane.'],
     trouble:['Hey now, no iron on my pier! You’ll sink somebody’s skiff!','Cool off before I untie your boat and push it out to the Three Sisters!'],
     about:['Miss Vance is the only summer guest who actually sits still in a canoe.','Lorenzo’s got a loud voice, but he leaves a basket of ripe tomatoes on my step every Friday.']
    }},
   {id:'rosa',name:'Rosa Ferraro',sex:'f',age:19,trade:'baker and gardener',looks:'berry stains on her apron, braided dark hair, lively dark eyes',temper:'quick',
    day:[[6,'garden3','picks red strawberries'],[10,'well','washes market greens'],[14,[9,1],'ties herb bunches'],[18,'garden2','waters summer mint'],[21,'home']],
    home:'cottage3',
    lines:{
     hello:['Touch the blueberries in that basket and I’ll charge you double! Those are for Céleste’s supper grunt.','Papa’s barking louder than the dog today because a bear sat flat on his early strawberries.','If you’re looking for Guido, follow the trail of dropped pea pods.'],
     again:['Just pulled three pans from the oven. Whole porch smells like sugar and cedar smoke.','Tell Guido to latch the back gate before the hens dig up the onions.'],
     evening:['Best part of the day is sitting on the steps with cold well water and sore feet.'],
     rain:['Good pie-baking weather, terrible strawberry-picking weather.'],
     winter:['We spend January dreaming of warm soil and eating jarred tomatoes like treasure.'],
     known:['Saved you a warm oatcake out of the tin. Don’t tell Papa I’m giving away the margin.'],
     trouble:['Hey! Put that away right now!','Leave the village alone or I’ll wake up the whole pier!'],
     about:['Siobhan knows twice as much gossip as the newspaper and shares it for half the price.','Odette taught me how to tell good flour by squeezing it in my fist.']
    }},
   {id:'bridie',name:'Siobhan Moran',sex:'f',age:22,trade:'inn chambermaid',looks:'pinned white cap, rolled cuffs, armful of folded linen',temper:'wry',
    day:[[6,'washing1','hangs crisp sheets'],[10,'swing','beats parlour rugs'],[14,'washing1','folds warm linens'],[18,[-8,12],'rests tired feet'],[21,'home']],
    home:'inn',
    lines:{
     hello:['Twelve linen dresses ironed before noon and half of them will be back with pine sap on the hem by supper.','Walls in a summer boarding house are thin as biscuit tins. I hear everything and repeat almost none of it.','Watch your boots on the runner, I just beat half the Nipissing beach out of it.'],
     again:['Still ironing, still smiling. Only three hours till I get my shoes off.','You’d think rich folk brought spare collars just to test my starch.'],
     evening:['Lamp’s lit in the hall and nobody’s ringing the bell. Small miracle.'],
     rain:['Rain means muddy hem-lines all round. Job security, I suppose.'],
     winter:['When the inn shuts I work at a boarding house in Corvenne. Less sand, more coal dust.'],
     known:['If you’re ever hunting a lost trinket round here, ask the maid before you ask the magistrate.'],
     trouble:['Put that down! I’ve got a six-pound flatiron hot on the stove!','Don’t make a mess on my clean hall floor!'],
     about:['Mrs. Pemberton tore a pink paint smudge onto her cuff Tuesday and told me it was raspberry jam. Raspberries don’t smell of linseed oil.','Céleste pays fair and feeds us the same chowder as the guests, which is rarer than you’d think.']
    }},
   {id:'silas',name:'Silas Crump',sex:'m',age:67,trade:'retired telegrapher',looks:'white eyebrows like caterpillars, brass spectacles, spoon tapping his knee',temper:'cranky',
    day:[[7,'bench2','watches steamboats'],[11,'bench3','taps tobacco pipe'],[15,[0,1],'drinks strong tea'],[19,'jetty','counts evening stars'],[21,'home']],
    home:'inn',
    lines:{
     hello:['Dot-dash-dot, that’s an R, not a smudge. Nobody sends clean Morse anymore.','Forty years on the Grand Trunk wire and I retire to a lake full of noisy cornet players.','Don’t squint at me, I’m listening to the wind in the wires. Tells you a storm’s coming six hours before the clouds.'],
     again:['Still tapping, still waiting for decent tea. Céleste makes it too polite.','Young clerks at Mile 114 run their key way too fast. Sloppy wrists, sloppy messages.'],
     evening:['Night air carries a train whistle clear from Corvenne yard if the bay’s quiet.'],
     rain:['Wet insulators leak half the current straight down the pole. Always hated July thunder.'],
     winter:['Ice on the telegraph line sings like a fiddle string right before it snaps.'],
     known:['At least you speak plain and don’t mumble like a solicitor.'],
     trouble:['Put that popgun away before you wake my arthritis!','I’ve stared down strike-breakers in seventy-six. You don’t scare me!'],
     about:['Gaston’s piano is flat on the B above middle C. Drives a man with trained ears mad.','Somebody’s been sending coded late-night wires out of Mile 114 Siding all week.']
    }}
  ],
  jobs:[
   {id:'sunshade-cove.garden-raider',giver:'lorenzo',title:'The Strawberry Thief',kind:'hunt',
    offer:'A fat black bear walked straight past my scarecrow twice this week and sat down in my best strawberries like he owned a cottage! Check the tracks behind my root cellar, then drive him out of the bush half a mile northeast of here for good.',
    ask:'Hunt the strawberry bear',
    steps:[
     {do:'find',at:'sunshade-cove',x:-17,z:-14,label:'Check the crushed strawberry rows',text:'Wide flat pawprints press deep into the warm sand behind the cellar, trailing strawberry juice half a mile northeast into the second-growth bush.',log:'Bear tracks lead half a mile northeast from Lorenzo’s root cellar into the bush.'},
     {do:'hunt',animal:'bear',n:1,x:37200,z:-3400,r:220,log:'Hunt the black bear in the bush half a mile northeast of Sunshade Cove.'}
    ],
    reward:{gold:24,berries:4,grunt:1},after:'My strawberries survive another week! Rosa’s already got a fresh pan of grunt cooling for you.'},
   {id:'sunshade-cove.missing-parasol',giver:'celeste',title:'The Blue Silk Parasol',kind:'mystery',
    offer:'Mrs. Pemberton’s Paris silk parasol vanished off the bathing pier with her railway pass tucked inside the ivory handle, and she is blaming poor Guido Ferraro. Look along the pier, ask Gaston and Siobhan what they saw, and settle this quietly before my whole dining room catches fire.',
    ask:'Find Mrs. Pemberton’s parasol',
    steps:[
     {do:'find',at:'sunshade-cove',x:2,z:22,label:'Check the bathing pier rail',text:'A pale blue silk tassel is snagged on a splintered rail post on the south side of the pier, along with a smear of fresh cobalt oil paint.',log:'Cobalt oil paint and blue silk caught on the south pier rail.'},
     {do:'ask',who:'sunshade-cove.gaston',text:'Gaston lowers his voice behind his sheet music. "Tuesday at four I saw Madame Pemberton walk south toward the reeds with that parasol tilted low. She came back without it and hurried straight upstairs."',log:'Gaston saw Harriet walk south along the shore Tuesday afternoon.'},
     {do:'ask',who:'sunshade-cove.bridie',text:'Siobhan glances down the hall. "She had fresh linseed-smelling blue paint on her lace cuff Tuesday night and claimed it was raspberry jam. Check the driftwood south of the boathouse where the skiff lands."',log:'Siobhan spotted oil paint on Harriet’s cuff and points to the south skiff drift.'},
     {do:'find',at:'sunshade-cove',x:-15,z:21,label:'Search the reeds beside the skiff landing',text:'Tucked under an overturned cedar thwart lies the blue silk parasol, its ivory handle still holding the railway pass and a folded charcoal sketch of Harriet signed by a Callander painter.',log:'Found the parasol, railway pass, and a painter’s sketch tucked inside.'},
     {do:'choose',text:'You hold the parasol, the railway pass, and the compromising sketch. Guido’s name is cleared either way.',
      options:[
       {say:'Return the parasol and sketch quietly to Harriet Pemberton.',then:[
        {do:'ask',who:'sunshade-cove.harriet',text:'Harriet goes crimson, then clasps the handle tight. "You have remarkable discretion. I shall apologize to the Ferraro boy immediately, and here is something for your silence."',log:'Harriet apologized to Guido and paid well for your discretion.'}
       ],end:'returned-quiet'},
       {say:'Hand the parasol and sketch straight to Céleste and Reginald on the verandah.',then:[
        {do:'ask',who:'sunshade-cove.reginald',text:'Reginald adjusts his spectacles twice at the sketch, then lets out a dry bark of a laugh. "At least the fellow captured her hat properly! Guido is cleared, Céleste, and you deserve honest payment for finding the truth."',log:'Reginald saw the sketch and cleared Guido in front of the porch.'}
       ],end:'exposed-tryst'}
      ]}
    ],
    reward:{gold:20,cordial:2},after:'My verandah is peaceful again and Lorenzo has put his shovel away. I owe you a quiet room whenever you pass.'},
   {id:'sunshade-cove.summer-crates',giver:'paolo',title:'Early Greens for the Siding',kind:'delivery',
    offer:'My father promised Arthur Pendelton at Mile 114 Railway Siding our first crate of cold-frame lettuce and radishes before the evening freight rolls east, and my pony threw a shoe on the gravel. Run this crate a mile and a half southeast down the road to the siding and I’ll cut you in on the railman’s silver.',
    ask:'Carry the garden crate to Mile 114 Siding',
    steps:[
     {do:'carry',parcel:'a crate of early market greens',to:'junction-siding.arthur',text:'Arthur Pendelton snaps the lath lid back, crunches a radish whole, and nods. "Tell Guido his father grows better greens than the Montreal commissary. Here’s the siding tally for his pocket."',log:'Delivered Guido’s market greens to Arthur Pendelton at Mile 114 Railway Siding.'}
    ],
    reward:{gold:16,berries:2},after:'Arthur always pays on the nail when the greens arrive crisp. Come by the cellar before sunset if you want a spare melon.'}
  ]
 },

 {id:'clover-hollow',size:'village',kind:'Dairy and creamery village',on:'road',
  name:'Clover Hollow',x:34690,z:7345,yaw:-2.78,r:58,
  text:'Whitewashed rail fences hold Ayrshire cattle on a flat green meadow beside the Bellsound road. The tall bell-tower on McAllister’s creamery rings at six every morning when the milk cans go out.',
  buildings:[
   {id:'creamery',type:'barn',x:-7,z:-4,a:0,name:'McAllister Creamery',paint:0x8c3c32,seed:4,open:true},
   {id:'store',type:'store',x:10,z:4,a:-.25,name:'Clover Hollow Dairy & Feed',paint:0xc8bda8,seed:8,open:true},
   {id:'school',type:'school',x:-16,z:6,a:.3,name:'SS No. 4 Schoolhouse',paint:0x944137,seed:12,open:true},
   {id:'chapel',type:'chapel',x:15,z:-10,a:-.4,name:'Hollow Kirk',paint:0xd9d4c7,seed:16,open:false},
   {id:'smithy',type:'smithy',x:-17,z:-10,a:.4,name:'Kallio Shoeing Forge',paint:0x5c534c,seed:20,open:true},
   {id:'cellar',type:'cellar',x:7,z:-16,a:.1,name:'Creamery Ice Cellar',paint:0x7d7569,seed:24,open:false},
   {id:'stable',type:'stable',x:-5,z:-18,a:0,name:'Cream-Wagon Stable',paint:0x72523d,seed:28,open:false},
   {id:'house1',type:'house',x:13,z:15,a:-.3,name:'McAllister Farmhouse',paint:0xdfd8c7,seed:32,open:false},
   {id:'house2',type:'house',x:-9,z:15,a:.2,name:'Mackintosh Cottage',paint:0x879989,seed:36,open:false},
   {id:'cabin1',type:'cabin',x:-21,z:0,a:.3,name:'Kallio Cabin',paint:0x7a624b,seed:40,open:false}
  ],
  props:[
   {id:'well',type:'well',x:0,z:1,a:0},
   {id:'springtrough',type:'trough',custom:'milk-trough',x:3,z:-12,a:0},
   {id:'belfry',type:'sign',custom:'creamery-belfry',x:1,z:-5,a:0},
   {id:'trough2',type:'trough',x:-9,z:-14,a:.2},
   {id:'cart1',type:'cart',x:-2,z:5,a:.3},
   {id:'cart2',type:'cart',x:10,z:-2,a:-.45},
   {id:'barrels1',type:'barrels',x:-2,z:-1,a:0},
   {id:'crates1',type:'crates',x:6,z:7,a:-.2},
   {id:'grindstone1',type:'grindstone',x:-13,z:-7,a:.3},
   {id:'sawhorse1',type:'sawhorse',x:-13,z:0,a:.2},
   {id:'hives',type:'beehives',x:-18,z:11,a:.1},
   {id:'table1',type:'table',x:2,z:10,a:0},
   {id:'bench1',type:'bench',x:6,z:12,a:-.3},
   {id:'bench2',type:'bench',x:-12,z:9,a:.35},
   {id:'washing1',type:'washing',x:15,z:20,a:-.2},
   {id:'woodpile1',type:'woodpile',x:-18,z:-5,a:.2},
   {id:'garden1',type:'garden',x:8,z:20,a:0},
   {type:'fence',x:-15,z:-22,to:[12,-22]},
   {type:'fence',x:-22,z:14,to:[-14,19]},
   {type:'fence',x:18,z:8,to:[18,18]},
   {type:'barrels',x:13,z:8,a:0},
   {type:'hitch',x:5,z:14,a:0},
   {type:'hitch',x:-13,z:12,a:.2},
   {type:'woodpile',x:16,z:11,a:-.2},
   {type:'sign',x:4,z:25,a:0},
   {type:'lantern',x:3,z:23,a:0},
   {type:'lantern',x:-3,z:1,a:0},
   {type:'lantern',x:7,z:6,a:0},
   {type:'lantern',x:-12,z:4,a:0},
   {type:'scarecrow',x:-19,z:18,a:.3},
   {id:'pump',type:'pump',x:4,z:-8,a:0}
  ],
  paths:[
   [0,-18,0,28,2.8],
   [-17,-10,15,-10,2.0],
   [-16,6,10,4,2.4],
   [-10,1,11,5,3.4],
   [-10,18,12,18,3.2],
   [-7,-4,10,4,2.2],
   [-9,15,13,15,2.0],
   [-21,0,-16,6,1.4],
   [0,-16,7,-16,1.5]
  ],
  beasts:[
   {kind:'cow',x:-12,z:-24,n:4},
   {kind:'cow',x:14,z:-22,n:3},
   {kind:'horse',x:2,z:-23,n:2},
   {kind:'hen',x:15,z:18,n:6},
   {kind:'dog',x:-3,z:3,n:1},
   {kind:'cat',x:8,z:7,n:1}
  ],
  finds:[
   {id:'churnbox',x:4,z:-13,y:.7,label:'Check the springhouse stone ledge',text:'A stamped brass butter-print carved with a four-leaf clover sits beside a wrapped oatcake and two coins.',give:{oatcakes:1,gold:2}},
   {id:'slate',x:-14,z:8,y:.8,label:'Peek in the schoolhouse porch box',text:'Three slate pencils, a neatly chalked map of South Bay, and a bright tin whistle confiscated from Callie.',give:{gold:2,ink:1}}
  ],
  people:[
   {id:'hamish',name:'Hamish McAllister',sex:'m',age:61,craft:'creamery owner',looks:'thick grey beard, wool braces over a linen shirt, butter-stained cuffs',temper:'stubborn',
    day:[[5,'belfry','rings six-o-clock bell'],[9,'springtrough','tests cold cream cans'],[14,'cart1','inspects milk wagon'],[18,'table1','tallies farm butter'],[21,'home']],
    home:'house1',
    trade:{sells:{oatcakes:2,bannock:2,food:2,grain:2,sugar:3},buys:{wood:1,berries:2,peg:2,oil:3}},
    lines:{
     hello:['If you heard that bell at quarter to six, that was me reminding the township the sun doesn’t wait for sleepers.','Our butter fetches two cents over market in Corvenne. Secret’s cold spring water and honest salt.','Shut the pasture gate behind you if you walk out back. My Ayrshires think the Bellsound road belongs to them.'],
     again:['Milk-launch shaft snapped yesterday. Got fast boots or a fast horse? I’ve got sweet cream that won’t wait.','Fiona says I ring the bell too early. Cows don’t wear pocket watches, do they?'],
     evening:['Evening milking’s in the springhouse and the cans are capped. Best quiet on earth.'],
     rain:['Good grass weather. Wet cows give rich cream, even if they glare at you the whole time.'],
     winter:['When the bays freeze we haul frozen butter tubs straight across the ice to Crown in two hours flat.'],
     known:['There’s a face I’d trust with a loaded butter wagon.'],
     trouble:['Put that iron down before you spook twenty Ayrshire milkers!','Nobody waves a gun near my creamery! Out to the road!'],
     about:['Mikko Kallio can weld a broken wheel tire while other smiths are still lighting their pipe.','Brendan’s still sore about Bessie scattering four cream cans down the road Tuesday. Good horse, terrible nerves.']
    }},
   {id:'fiona',name:'Fiona McAllister',sex:'f',age:35,trade:'dairy manager',looks:'neat dark plait, slate pencil tucked behind her ear, brisk stride',temper:'sharp',
    day:[[6,'garden1','picks clover greens'],[10,'washing1','hangs dairy aprons'],[14,'table1','checks creamery books'],[18,'bench1','watches pasture cows'],[21,'home']],
    home:'house1',
    lines:{
     hello:['Don’t listen to Hamish, the bell is supposed to ring at six sharp, not five forty-five.','We’ve lost one yearling heifer on the south ridge this week and I’m not losing a second.','Clean boots in the churn room, please. Butter picks up every smell in the barn.'],
     again:['Books balance to the half-penny today, which means nobody broke a wagon axle yet.','If you’re riding south toward the ridge, keep your rifle loose. The wolves have got bold.'],
     evening:['Last churn’s scalded and upside down to dry. Now I get ten minutes to sit.'],
     rain:['Rain keeps the road dust off the milk cans. Only good thing about a wet July.'],
     winter:['Winter butter pays the spring feed bill. You learn to love frost when you run a dairy.'],
     known:['Glad to see you back. Hamish actually took your advice on the springhouse latch.'],
     trouble:['Drop that before I ring the creamery bell and bring six pitchforks out of the hayloft!','Take your gun off my yard!'],
     about:['Gregor knows cheese better than any man in Nipissing, even if he fusses over a door slam like a hen.','Agnes has done wonders with the farm kids since she arrived last autumn.']
    }},
   {id:'mikko',name:'Mikko Kallio',sex:'m',age:43,craft:'blacksmith',looks:'square jaw, steady blue eyes, heavy leather apron, neat moustache',temper:'calm',
    day:[[6,'grindstone1','grinds wagon axles'],[11,'smithy','shoes draught mare'],[14,'grindstone1','tempers iron hoops'],[18,'woodpile1','stacks birch charcoal'],[21,'home']],
    home:'cabin1',
    trade:{sells:{tools:6,wedge:3,peg:1,bar:6},buys:{ore:3,maple:4}},
    lines:{
     hello:['Leave the broken piece on the bench. Tell me what hit it and I’ll tell you if it’s worth welding.','I left the railway rock-cuts three years back for steady wheels and quiet mornings. Better work.','A wheel tire tells you everything about its driver. Loose spokes mean somebody hates grease.'],
     again:['Fire’s hot if you need a wedge dressed or a hinge pinned.','Bring hard maple next time you pass. Best timber for wagon spokes on this shore.'],
     evening:['Slack tub’s warm and the anvil’s swept. Good day’s work.'],
     rain:['Rain outside makes the forge feel twice as dry.'],
     winter:['Frost shoes with sharp calks all November. Nobody wants a horse sliding down Callander hill.'],
     known:['Good iron lasts. Good neighbours too.'],
     trouble:['Put that away. This forge makes tools, not widows.','Step back from the bellows before I drop a hot bar at your boots.'],
     about:['My sister Aino knows every root and leaf in these woods. Saved two loggers from blood-poisoning last spring.','Jock Taggart borrows my coal and pays me in stories I’ve already heard twice.']
    }},
   {id:'agnes',name:'Agnes MacIntyre',sex:'f',age:29,trade:'schoolmistress',looks:'dark serge skirt, chalk dust on her cuffs, small brass bell at her belt',temper:'patient',
    day:[[7,'bench2','rings hand bell'],[10,'school','teaches arithmetic'],[13,'bench2','reads stories outdoors'],[17,'well','draws kettle water'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Mind the front step, young Billy Reid left three snails on it for science class.','Fourteen children from six farms, ages six to fifteen, and one stove that smokes whenever the wind turns east.','If you’ve got a clean map of Ontario without jam on it, the school board will build you a statue.'],
     again:['Spelling went well until a brown Ayrshire stuck her nose clean through the open window.','Left a spare bottle of ink in the porch box if your journal’s running dry.'],
     evening:['Slates wiped, floorboards swept, one frog returned to the grass. Tomorrow we tackle fractions.'],
     rain:['Rainy days are the best attendance days. Nobody gets pulled out for haying.'],
     winter:['Half the boys ski two miles across the pastures to get here, then complain if the stove isn’t roaring.'],
     known:['The children still ask if you’ve seen any moose out by Pinefast.'],
     trouble:['Not near the schoolhouse! Put that down at once!','Shame on you, waving weapons where children walk!'],
     about:['Callie McAllister reads faster than anybody in the parish. She ought to be at normal school in Toronto.','Malcolm Kerr drops in Fridays to test the children on geography and ends up napping by the stove.']
    }},
   {id:'duncan',name:'Gregor Mackintosh',sex:'m',age:58,craft:'cheesemaker',looks:'white cotton apron, round spectacles, hands pale from whey',temper:'fussy',
    day:[[6,'springtrough','skims chilled cream'],[10,'pump','flushes stone trough'],[14,'barrels1','salts butter firkins'],[18,'springtrough','checks evening cans'],[21,'home']],
    home:'house2',
    trade:{sells:{food:2,chowder:3,venison:4},buys:{cloth:3,wood:1}},
    lines:{
     hello:['Close the springhouse door gently if you peek inside! Warm air ruins a week’s curing in ten minutes!','Sixty gallons of sweet South Shore milk to make one honest wheel of sharp cheddar. No shortcuts.','Need clean cheesecloth every week. If you’re hauling cloth from town, I’m buying.'],
     again:['Whey’s drained and the presses are weighted. Don’t lean on the oak screws.','Gordon blames my cellar damp for his leaky firkins. His staves were green, plain and simple.'],
     evening:['Cellar’s holding fifty degrees. Best news I’ve had since Tuesday.'],
     rain:['Thunder sours fresh milk faster than a bad temper, no matter what the city doctors claim.'],
     winter:['Best cheese in the province is cured slow through October frost.'],
     known:['You know how to shut a latch without rattling the shelves. I appreciate that.'],
     trouble:['Keep that filth out of my curing room!','Out! You’ll taint the whole batch with powder smoke!'],
     about:['Fiona has a head like a steel trap. Thank heaven she handles Hamish’s accounts.','Aino’s spruce salve took the crack right out of my thumbs last winter.']
    }},
   {id:'brendan',name:'Brendan O’Hara',sex:'m',age:31,trade:'milk-wagon driver',looks:'tilted tweed cap, freckled grin, whip tucked in his boot',temper:'lively',
    day:[[6,'trough2','harnesses Bessie'],[10,'cart1','straps galvanized cans'],[14,'cart2','oils wagon hubs'],[18,[8,12],'trades road news'],[21,'home']],
    home:'stable',
    lines:{
     hello:['If you spot four milk cans on the Callander road, don’t laugh. My mare Bessie spooked at a culvert frog.','Fastest cream wagon on the South Shore, provided nobody lets a grouse burst out of the ditch.','Bessie’s got a heart of gold and the nerves of a teacup.'],
     again:['Still down four cans and one leather coin-pouch. Hamish hasn’t stopped reminding me since breakfast.','Check the roadside ditches if you ride east! Can number one was wedged clean onto a fence post!'],
     evening:['Bessie’s eating oats like she never caused a scandal in her life.'],
     rain:['Mud sprays right over the dashboard when Bessie hits a trot. Tastes terrible.'],
     winter:['Sleigh runners beat wagon wheels every day. Fewer frogs in the culverts, too.'],
     known:['Any luck spotting my runaway cans? I’ll owe you a pint if you find Bessie’s leather pouch!'],
     trouble:['Whoa there, easy! You’ll bolt the mare again and she’ll end up in Sturgeon Falls!','Keep your hands off the wagon!'],
     about:['Nelly Reid knows where every letter in the township goes before the postman even mounts up.','Callie’s the only person Bessie won’t shy at.']
    }},
   {id:'malcolm',name:'Malcolm Kerr',sex:'m',age:70,trade:'retired minister',looks:'faded black coat, silver hair to his collar, ash walking stick',temper:'solemn',
    day:[[7,'bench1','greets morning folk'],[11,'table1','writes Sunday sermon'],[15,[-10,9],'visits schoolyard'],[18,[2,1],'chats by the well'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Peace to your road, friend. Hollow Kirk is small, which keeps the sermons short and the stove warm.','A church ought to fit its parish, not a railway promoter’s daydream.','Sit a minute. The road to Pinefast isn’t going to run away while you catch your breath.'],
     again:['Same bench, finer breeze. Good afternoon to mend your thoughts.','Tell Father Lajeunesse down at St. Jude’s that I can hear his choir echoing all the way from our pasture.'],
     evening:['First star over the kirk gable. Time for old bones to find a quilt.'],
     rain:['The roof holds, which is more than I could say for my first parish in seventy-four.'],
     winter:['Snow muffles everything except Hamish’s creamery bell.'],
     known:['You’re a steady walker. The road knows its friends.'],
     trouble:['Put away that weapon beside the kirk! Have you no shame?','Lower your hand, friend. Anger makes a poor compass.'],
     about:['Hamish argues with me on Scripture every Sunday and drops a fresh pound of butter on my step every Monday.','That big church down the road, St. Jude’s, has room for four hundred souls and twelve chairs filled.']
    }},
   {id:'aino',name:'Aino Kallio',sex:'f',age:39,craft:'herbalist and dairywoman',looks:'braided fair hair in a crown, woven herb basket, calm dark eyes',temper:'gentle',
    day:[[6,'hives','checks clover comb'],[10,'garden1','weeds herb bed'],[14,'hives','smokes honey frames'],[18,'washing1','gathers dry wool'],[21,'home']],
    home:'cabin1',
    trade:{sells:{poultice:3,salve:3,willowtea:3,yarrow:2},buys:{berries:2,gum:3,juniper:2}},
    lines:{
     hello:['Move slow near the skeps and the bees won’t mind you at all. Clover honey’s thick this summer.','Yarrow for a fresh cut, willow bark for an aching back, spruce gum for cracked winter knuckles.','Bring me clean spruce gum or juniper berries and I’ll trade fair.'],
     again:['Fresh poultices wrapped in clean linen if the bush has been rough on you.','The bees are working the white clover behind the kirk today. Good sign for fair weather.'],
     evening:['Smell of dried yarrow and woodsmoke means the day ended clean.'],
     rain:['Willow bark peels easiest after rain. Never waste a wet morning.'],
     winter:['A tin of spruce salve is worth ten bottles of city patent syrup in February.'],
     known:['Take care on the south trails. Come back if you need a clean bandage.'],
     trouble:['Please, put that away! You’ll upset the hives and the cattle both!','There is no need for harm here.'],
     about:['My brother Mikko barely speaks, yet everybody in the village comes to his anvil when trouble starts.','Gregor’s hands stay raw from brine all summer unless I leave salve right beside his cheese press.']
    }},
   {id:'gordon',name:'Gordon Reid',sex:'m',age:47,trade:'cooper',looks:'leather knee pads, ash shavings in his beard, iron hoop driver in his belt',temper:'grumpy',
    day:[[6,'sawhorse1','shaves ash staves'],[10,'barrels1','drives iron hoops'],[14,'sawhorse1','fits cedar lids'],[18,[-16,-5],'sorts seasoned ash'],[21,'home']],
    home:'house2',
    lines:{
     hello:['A butter firkin can’t leak brine or taste of pine pitch. Try hooping one out of crooked ash.','Don’t kick that stack of staves! Took me all morning to sort them by grain.','Gregor leaves a dry tub sitting in July sun and then blames the cooper when a seam opens.'],
     again:['Same hoops, same blisters. At least the iron holds.','If you spot straight white ash up by the shingle mill, tell me where.'],
     evening:['Hammers down. My ears ring till nine o’clock every night.'],
     rain:['Damp weather tightens a wooden tub better than any argument.'],
     winter:['We stack two hundred empty firkins in the loft before spring calving.'],
     known:['You didn’t trip over my shave-horse. That puts you ahead of most folk.'],
     trouble:['Back off! A hoop-driver’s heavy iron and I’m already in a foul mood!','Take it outside the yard!'],
     about:['My wife Nelly reads the back of every postcard in the mailbag and calls it sorting.','Jock Taggart promised to solder my kettle spout ten days ago and still hasn’t found his rosin.']
    }},
   {id:'nelly',name:'Nelly Reid',sex:'f',age:45,trade:'postmistress',looks:'brass-rimmed spectacles, wool shawl, leather mail satchel on the counter',temper:'nosy',
    day:[[7,'crates1','stacks cheese boxes'],[11,'store','weighs brown sugar'],[14,'crates1','sweeps dairy porch'],[18,[4,12],'sips cold buttermilk'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Mail bag comes through Tuesday and Friday, unless the bridge creek rises. Expecting a letter or just carrying news?','I don’t open envelopes, heaven forbid! I just notice who writes from Toronto twice in one week.','Step up to the counter if you want your parcel weighed honest.'],
     again:['Heard word from South Bay? Someone’s buying ferry biscuit and camping on an island in a wool waistcoat!','Gordon’s grumbling about staves again. Means he’s healthy.'],
     evening:['Road’s quiet after seven. Only thing passing now is nighthawks.'],
     rain:['Wet ink smears an address clean off a brown parcel. People ought to use pencil!'],
     winter:['Snowshoe post takes three days from Corvenne, and half the news is still faster than the newspaper.'],
     known:['Come tell me what’s stirring over by Callander! Nobody here tells me a thing till Thursday.'],
     trouble:['Good lord! Gordon! Fetch the blacksmith right now!','Put that down this second, you hooligan!'],
     about:['Brendan’s face went red as a barn door when Hamish asked where four numbered cream cans went.','Fiona runs this whole meadow, though she’s polite enough to let Hamish ring the bell.']
    }},
   {id:'callie',name:'Callie McAllister',sex:'f',age:17,trade:'herd girl',looks:'braided red hair, mud-splashed hem, hazel switch in one hand',temper:'bright',
    day:[[6,'pump','rinses silver cans'],[10,'well','hauls calf buckets'],[14,[-14,10],'sketches schooners'],[18,'trough2','feeds bay yearling'],[21,'home']],
    home:'house1',
    lines:{
     hello:['That spotted cow on the left is Daisy. She can unlatch a cedar rail with her chin if you don’t drop the pin.','Ever sailed out to the Manitous? I’m going once Uncle Hamish doesn’t need me for evening milking.','Watch the sheep by the corner fence, they follow anybody who smells of oats.'],
     again:['Counted all twenty cows twice and the sheep three times. Sheep won’t stand still to be counted.','Miss MacIntyre lent me a book about Champlain’s portage! Whole lake’s older than anybody thinks.'],
     evening:['Cows walk home by themselves the minute the mosquitoes rise. Smartest thing they do.'],
     rain:['Puddles in the lane turn the sheep grey from the belly down.'],
     winter:['In winter the cows stay warm in the big barn and I get three whole hours to read by the lamp.'],
     known:['Did you see any sailboats down off the South Shore? Tell me what rig they carried!'],
     trouble:['Hey! Don’t scare the cattle! Get away from the fence!','Stop that right now!'],
     about:['Aunt Fiona’s been carrying Grandfather’s shotgun out to the back rail since the wolves took that calf.','Brendan lets me hold Bessie’s reins sometimes, and she never bolts for me.']
    }},
   {id:'jock',name:'Jock Taggart',sex:'m',age:52,trade:'travelling tinker',looks:'patched corduroy coat, clinking tin pots strapped to his pack, crooked smile',temper:'wheedling',
    day:[[6,'cart2','solders tin dippers'],[10,'grindstone1','polishes milk pans'],[14,[-11,0],'rivets copper kettles'],[18,[4,10],'sings tinker reels'],[21,'home']],
    home:'stable',
    lines:{
     hello:['Got a leaky billy-can, a bent lantern frame or a dull pocketknife? Two coppers and a story makes it good as new.','Only stopped to mend one cream skimmer three weeks back. Hard to leave a place with warm oatcakes.','Mind my solder pot, it’s hot and my pants already have enough tin spots on them.'],
     again:['Still hammering! Mikko swears one more scoop of coal and I’m pumping his bellows till Christmas.','Ever tried selling tin mugs to fishermen? They drop them overboard every spring. Reliable trade!'],
     evening:['Hayloft above the stable’s warmer than a hotel and nobody charges for the mice.'],
     rain:['Rain drives people indoors where they notice every pan that drips. Grand for business.'],
     winter:['Before freeze-up I head into Corvenne and mend stove pipes for the boarding houses.'],
     known:['Friend! Tell Fiona my kettle’s spotless and I’m nearly ready to move on. Nearly.'],
     trouble:['Easy now, I’m only a poor tinker with three tin cups to my name!','Don’t shoot a man holding a bundle of dippers, it makes an awful racket!'],
     about:['Gordon’s hoops are tight as a drum, even if his humour isn’t.','I passed a strange church down the road west, big enough for a cathedral and empty as a winter barn.']
    }}
  ],
  jobs:[
   {id:'clover-hollow.calf-wolves',giver:'fiona',title:'Wolves in the Back Pasture',kind:'hunt',
    offer:'Two big timber wolves came off the south ridge at dusk and took one of our Ayrshire yearlings right beside the cedar rails. Hamish’s knees won’t carry him through that bush anymore. Track them three-quarters of a mile due south onto the ridge behind the hollow and put an end to it.',
    ask:'Hunt the two ridge wolves',
    steps:[
     {do:'hunt',animal:'wolf',n:2,x:34600,z:8600,r:240,log:'Hunt two timber wolves on the ridge three-quarters of a mile south of Clover Hollow.'}
    ],
    reward:{gold:26,venison:2,oatcakes:2},after:'The calves can graze in peace again. Hamish even waited till six o’clock sharp to ring the bell this morning.'},
   {id:'clover-hollow.cream-run',giver:'hamish',title:'Before the Milk Sours',kind:'wager',
    offer:'Marek Zielinski’s ice barge clears Callander Point Boatyard before the sun turns sweet cream to buttermilk, and my spring-wagon wheel just split a felloe. Take two chilled cans two and a half miles northeast up the road to Callander Point Boatyard in under eleven minutes and I’ll pay double the creamery cartage.',
    ask:'Run the sweet cream to Callander Point Boatyard',
    steps:[
     {do:'reach',x:37010,z:3780,r:45,within:660,log:'Reach Callander Point Boatyard two and a half miles northeast of Clover Hollow within eleven minutes.'},
     {do:'carry',parcel:'two cans of sweet cream',to:'callander-ice-wharf.tomas',text:'Marek Zielinski lifts a lid, smells the cold cream, and grins. "Still colder than the bay! Hamish’s cows beat the summer sun again. Tell him the cans come back on the morning timber wagon."',log:'Delivered the two cans of sweet cream to Marek Zielinski at Callander Point Boatyard.'}
    ],
    reward:{gold:22,oatcakes:2},after:'Made the barge with the cream still sweet! Even Fiona couldn’t find fault with that time.'}
  ]
 },

 {id:'wasi-crossing',size:'village',kind:'Highway roadhouse and gorge crossing',on:'road',
  name:'Wasi Crossing',x:42610,z:7180,yaw:0,r:68,
  text:'A tall timber bell-tower rises off a bare granite knoll beside Highway 11, marking the last warm hearth and shoeing forge before the Wasi gorge grade. Down the western terrace, the saw mill straddles a foaming granite mill-race and timber gorge bridge while freight teams crowd the weighbridge in the turnout yard.',
  buildings:[
   {id:'inn',type:'inn',x:16,z:8,a:1.52,name:'The Cedar Hearth Roadhouse',paint:0x4b6b57,style:1,ridge:2.9,seed:61,open:true},
   {id:'depot',type:'depot',x:26,z:-7,a:1.55,name:'Wasi Freight & Scale Office',paint:0x9b3e30,style:0,ridge:2.3,seed:63,open:true},
   {id:'store',type:'store',x:23,z:22,a:2.1,name:'Marcotte Feed, Flour & Harness',paint:0xe0b96e,style:2,ridge:2.5,seed:67,open:true},
   {id:'smithy',type:'smithy',x:-4,z:19,a:2.45,name:'Gorge Iron & Shoeing Forge',paint:0xa55343,style:1,ridge:2.1,seed:71,open:true},
   {id:'mill',type:'mill',x:-19.5,z:-5.8,a:1.50,name:'Wasi Flume & Saw Mill',paint:0x5f7785,style:2,ridge:3.1,seed:73,open:true,yard:false},
   {id:'tower',type:'lookout',x:10,z:-10,a:1.57,w:3.6,d:3.6,h:10.4,ridge:1.9,name:'Wasi Gorge Bell-Tower',paint:0x9b3e30,seed:79,open:false},
   {id:'barn',type:'barn',x:-14,z:-25,a:.1,name:'Crossing Team Barn',paint:0x9b3e30,style:0,ridge:3.6,seed:83,open:false,yard:false},
   {id:'stable',type:'stable',x:21,z:-24,a:.15,name:'Highway 11 Relay Stable',paint:0x4b6b57,style:1,ridge:2.8,seed:89,open:false},
   {id:'bunkhouse',type:'bunkhouse',x:-15,z:7.5,a:1.52,name:'Teamsters’ Bunkhouse',paint:0x95aebc,style:2,ridge:2.1,seed:97,open:false},
   {id:'cookhouse',type:'cookhouse',x:7,z:27,a:.05,name:'Roadhouse Bake-Kitchen',paint:0xf0e5ce,style:1,ridge:2.2,seed:101,open:false},
   {id:'house1',type:'house',x:4,z:-27,a:-.15,name:'Bracken House',paint:0x95aebc,style:0,ridge:2.7,seed:103,open:false},
   {id:'cabin1',type:'cabin',x:-24,z:18,a:.95,name:'Tierney Cottage',paint:0xe0b96e,style:2,ridge:2.0,seed:107,open:false},
   {id:'icehouse',type:'icehouse',x:-29,z:-21,a:1.25,name:'Gorge Ice & Chute Shed',paint:0x4b6b57,style:0,ridge:1.9,seed:109,open:false,yard:false},
   {id:'cellar',type:'cellar',x:-14,z:28,a:.15,name:'Roadhouse Root Cellar',paint:0xd1d1c8,style:0,ridge:1.1,seed:113,open:false}
  ],
  props:[
   {id:'gorge-race',type:'sledge',custom:'wasi-mill-gorge',x:-19,z:-12.8,a:1.45,fixed:true},
   {id:'weigh-scale',type:'cart',custom:'wasi-weigh-wagon',x:33.5,z:.8,a:3.08,fixed:true},
   {id:'road-sign',type:'sign',x:39.5,z:-15,a:1.4,fixed:true,text:'WASI CROSSING\nFEED · FORGE · ROOMS'},
   {id:'scale-sign',type:'sign',x:32.2,z:-11.8,a:1.55,fixed:true,text:'WASI FREIGHT SCALE\nHONEST WEIGHT'},
   {id:'bell-post',type:'lantern',x:13.8,z:-10.2,a:0,fixed:true},
   {id:'hitch1',type:'hitch',x:25.5,z:12,a:1.55},
   {id:'hitch2',type:'hitch',x:31.5,z:-13.5,a:1.55},
   {id:'trough1',type:'trough',x:25,z:-18.5,a:.15},
   {id:'trough2',type:'trough',x:27,z:13.5,a:1.55},
   {id:'cart1',type:'cart',x:34,z:12.5,a:-.35},
   {id:'cart2',type:'cart',x:2.5,z:-2.5,a:.55},
   {id:'sledge1',type:'sledge',x:-16,z:-19.5,a:.25},
   {id:'crates1',type:'crates',x:31,z:15.5,a:-.2},
   {id:'barrels1',type:'barrels',x:30.5,z:-10.8,a:0},
   {id:'barrels2',type:'barrels',x:-10,z:11.5,a:.2},
   {id:'bench1',type:'bench',x:23.2,z:2.5,a:1.55},
   {id:'bench2',type:'bench',x:15,z:-7.5,a:1.2},
   {id:'table1',type:'table',x:12,z:19.5,a:.2},
   {id:'grindstone1',type:'grindstone',x:2.2,z:14.2,a:-.3},
   {id:'sawhorse1',type:'sawhorse',x:-10.5,z:-5.2,a:.35},
   {id:'woodpile1',type:'woodpile',x:-13,z:0,a:1.5},
   {id:'woodpile2',type:'woodpile',x:10.5,z:22.5,a:.1},
   {id:'woodpile3',type:'woodpile',x:-8,z:22,a:.4},
   {id:'well',type:'well',x:6.5,z:5.5,a:0},
   {id:'fire',type:'fire',x:4.5,z:1.2,a:0},
   {id:'garden1',type:'garden',x:-1,z:27,a:0},
   {id:'washing1',type:'washing',x:5.5,z:16.5,a:.18},
   {id:'washing2',type:'washing',x:11,z:-21,a:.22},
   {id:'flag',type:'flag',x:15,z:-13.5,a:0},
   {type:'lantern',x:35.5,z:-13,a:0},
   {type:'lantern',x:35.5,z:17,a:0},
   {type:'lantern',x:23.5,z:11.5,a:0},
   {type:'lantern',x:1.5,z:12.5,a:0},
   {type:'lantern',x:-12.5,z:-8.5,a:0},
   {type:'fence',x:-26,z:-31,to:[25,-31]},
   {type:'fence',x:-29,z:23,to:[-22,31]}
  ],
  doings:[
   {id:'gorge-bell',do:'ring',x:13.8,z:-10.2,reach:3.6,sound:'bell-ship',flag:'wasi-bell-rung',shared:true,
    label:'Pull the Wasi Gorge bell-rope',
    lines:['A heavy bronze note rolls out across Highway 11 and bounces back two seconds later off the Wasi granite gorge.','Orville tips his cap from the scale porch: "Clear as November frost! Every teamster from Callander heard that one."']},
   {id:'check-scale',do:'measure',x:35.2,z:1.2,reach:3.4,
    label:'Check the Wasi freight weighbridge',
    lines:['The brass steelyard clicks twice, hesitates at a fresh file mark under the poise-weight, then settles honest.','Orville glares straight at Mercier: "See that? Honest hay, honest iron, and eighty pounds missing only when your buggy stops by."']},
   {id:'hearth-bench',do:'rest',x:23.2,z:2.5,reach:3.0,
    label:'Sit on the Cedar Hearth porch bench',
    lines:['Woodsmoke, hot pea soup and dry cedar shavings drift off the roadhouse verandah while wind hums through the bell-tower stays.','Eileen calls out from the doorway: "Rest your boots a minute, friend. The grade south of here is no joke."']},
   {id:'gorge-wind',do:'listen',x:-14.5,z:-9.5,reach:3.6,
    label:'Watch the Wasi mill-race and gorge drop',
    lines:['Cold water spills off the mossy timber flume into the turning oak waterwheel and tumbles down the granite cascade under the bridge.','Spray mist chills the saw-shed wall while the gorge thunder carries clean up to the bell-tower.']}
  ],
  paths:[
   [45,-18,30,-14,3.0],
   [30,-14,31.3,-7,2.8],
   [31.3,-7,27,4,2.8],
   [27,4,30,16,2.8],
   [30,16,45,16,3.0],
   [27,4,22.5,8.3,3.0],
   [30,16,28.4,18.8,2.6],
   [30,-14,21,-18,2.2],
   [21,-18,14,-13,2.0],
   [14,-13,6,-22,1.8],
   [6,-22,-10,-20,2.0],
   [22.5,8.3,8,12,2.6],
   [8,12,-1.5,15.5,2.4],
   [-1.5,15.5,-9,5,2.2],
   [-9,5,-14.5,-5.5,2.4],
   [-14.5,-5.5,-10,-19,2.0],
   [8,12,7,22,1.8],
   [-1.5,15.5,-14,24,1.8],
   [-9,5,-19,14,1.6]
  ],
  beasts:[
   {kind:'horse',x:30,z:-23,n:2},
    {kind:'horse',x:34.2,z:-5.5,n:2},
   {kind:'horse',x:29,z:9,n:2},
   {kind:'ox',x:-6,z:-22,n:2},
   {kind:'dog',x:21,z:5,n:1},
   {kind:'dog',x:28,z:11,n:1},
   {kind:'dog',x:-3,z:11,n:1},
   {kind:'hen',x:4,z:22,n:5},
   {kind:'cat',x:19,z:11,n:1}
  ],
  finds:[
   {id:'mile-tin',x:13,z:-12.5,y:.6,label:'Check the bell-tower watch tin',text:'Tucked behind a weathered timber brace: three dry matches, a brass tally-token from the old Nipissing stage line, and two silver coins.',give:{gold:4,oil:1}},
   {id:'forge-roll',x:-1.2,z:21.5,y:.6,label:'Look inside the forge cooling keg',text:'An oiled rag wrapped around two hand-forged horseshoe wedges and a small leather pouch of boot grease.',give:{wedge:2,grease:1}}
  ],
  people:[
   {id:'eileen',name:'Eileen Bracken',sex:'f',age:53,craft:'roadhouse innkeeper',
    looks:'iron-grey hair pinned neat, deep green wool shawl, brass ledger key at her belt',temper:'steady',
    day:[[6,'bench1','sweeps inn verandah'],[10,'inn','tends roadhouse hearth'],[15,'table1','sorts kitchen stores'],[19,'inn','pours supper bowls'],[22,'home']],
    home:'inn',
    trade:{sells:{stew:3,tourtiere:4,peasoup:2,sprucebeer:2,oatcakes:2},buys:{meat:2,fish:2,berries:2}},
    lines:{
     hello:['Pull your boots off the gravel and come in out of the wind. Soup kettle never goes cold at Wasi Crossing.','My husband built this roadhouse out of squared pine when Highway 11 was still mud and corduroy. I am not handing it over to a Montreal timber clerk in spats.','If you heard the gorge bell ring without a hand on the rope, that was just the west wind off the falls.'],
     again:['Back off the highway again? Good. The stew has more turnip and less water than yesterday.','Tell me if you spotted Mercier still arguing by our freight scale. That syndicate agent has been nosing round all week.'],
     evening:['Lanterns go up on the turnout posts at dusk so the freight wagons do not miss the grade in the dark.'],
     rain:['Wet gravel on the Wasi hill turns a four-horse team into a prayer meeting. Half the drivers end up at my hearth till morning.'],
     winter:['Come January the frost pops the cedar nails like pistol shots, and every sleigh on the north road smells our pea soup half a mile out.'],
     known:['Always a warm bowl and a dry peg by the stove for you, friend. You have done right by this crossing.'],
     trouble:['Put that iron away right now! My porch is a roadhouse, not a bush-camp tavern!','Take that nonsense back onto the highway before I fetch Calum with a red-hot bar!'],
     about:['Orville has watched that bell-tower since eighty-six; he knows every wagon axle on Highway 11 by its squeak.','Sylvie keeps our feed loft honest even when the wholesale wagons try to starve us out.']
    }},
   {id:'calum',name:'Calum Tierney',sex:'m',age:47,craft:'blacksmith',
    looks:'soot-dark forearms, wide leather apron, burnt flannel sleeves rolled past the elbow',temper:'gruff',
    day:[[6,'grindstone1','dresses iron wedges'],[10,'grindstone1','hammers wagon tires'],[14,'smithy','forges horse shoes'],[19,'fire','drinks spruce beer'],[21,'home']],
    home:'cabin1',
    trade:{sells:{wedge:3,bar:6,tools:6,peg:1},buys:{ore:3,charcoal:2,wood:1}},
    lines:{
     hello:['Stand left of the doorway unless you fancy hot scale down your collar.','Every team coming up out of Wasi gorge throws a shoe on bare granite sooner or later. Keeps my bellows fat.','Good charcoal and clean iron bar, that is all a crossing forge asks for.'],
     again:['Brought iron ore or just warming your knuckles by my slack-tub?','Damien chipped another cant-hook on hemlock knots. Third one since Tuesday.'],
     evening:['Coke bed dies down slow. Best light in the village is a cooling forge against purple granite.'],
     rain:['Rain hissing off a tin forge roof sounds like a whole camp frying bacon.'],
     winter:['In minus thirty you warm the anvil face with a glowing bar first, or cold iron snaps like glass.'],
     known:['Your gear holds an edge. Tell me if a wheel rim starts rattling on you.'],
     trouble:['I have a four-pound rounding hammer in my right hand. Think twice!','Step out of my forge before you learn how fast hot iron moves!'],
     about:['Eileen stood down two railway land-men in ninety-one with nothing but a broom and a tax receipt. My money is on her again.','Gideon has a calm hand with nervous Percherons, which saves my shins half the week.']
    }},
   {id:'sylvie',name:'Sylvie Marcotte',sex:'f',age:36,craft:'storekeeper',
    looks:'dark braid looped with red ribbon, chalk pencil tucked behind her ear, neat linen apron',temper:'brisk',
    day:[[6,'crates1','counts grain sacks'],[10,'crates1','weighs oat sacks'],[14,'store','keeps feed counter'],[18,'bench1','tallies freight bills'],[21,'home']],
    home:'store',
    trade:{sells:{grain:2,bannock:2,oil:3,cloth:4,leather:4},buys:{furs:5,maple:3,berries:2}},
    lines:{
     hello:['Oats, lamp oil, stitched breeching straps, and dry bannock for the road. Step right inside.','That timber syndicate thinks if they dry up our flour wagon we will fold before snow flies. They do not know Eileen Bracken.','Clean maple sugar or winter furs? Lay them on the pine counter and I will weigh them straight.'],
     again:['Need another sack of grain before the grade, or checking my harness pegs?','My pencil is sharp and my shelves are full, no thanks to the Montreal buyers.'],
     evening:['One last sack of oats to tie off against the barn mice and I am bolting the shutters.'],
     rain:['Everybody remembers they need lamp oil and oiled canvas the exact minute the clouds drop on the gorge.'],
     winter:['We stack grain sacks right to the rafters in October so nobody on Highway 11 starves in a three-day blow.'],
     known:['Saved you the freshest bannock off Nora’s tray. Honest customers deserve first pick.'],
     trouble:['Out of my shop right now! Keep your hands clear of my counter!','Put that away before the whole crossing hears about it!'],
     about:['Orville swears somebody filed a false notch on the freight scale beam last Tuesday night.','Nora bakes forty loaves a week and still finds time to chase the hens out of her turnips.']
    }},
   {id:'orville',name:'Orville Kester',sex:'m',age:62,trade:'bell-tower watchman',
    looks:'wind-chapped cheeks, brass pocket watch on a hemp cord, faded wool mackinaw',temper:'wry',
    day:[[6,'bench2','watches highway grade'],[9,[35.0,1.6],'argues over freight scale'],[14,'depot','logs scale receipts'],[18,'bench2','listens for gorge wind'],[21,'home']],
    home:'depot',
    lines:{
     hello:['Climb up fifty feet in a north-west gale and you can see smoke from Callander Bay clean over the pines.','Give the gorge bell-rope a tug if you like. Folks on the highway know the sound means honest oats and hot soup.','I witnessed Martin Bracken sign the Crown patent for this lot in eighty-four. Let the syndicate chew on that.'],
     again:['Wind’s veering west. Means mist off the falls before sundown.','Look right here at this steelyard beam! Mercier swears Marcel’s hay wagon is light by eighty pounds. Pure nonsense.'],
     evening:['I hang the high lantern on the tower post before dark. Saves tired drivers from taking the ditch on the bend.'],
     rain:['Heavy mist rolls straight up the Wasi gorge and rings my tin wind-vanes like a brass band.'],
     winter:['Snow drifts waist-high against the north rail fence, but the granite knoll under the tower blows bare as a dinner plate.'],
     known:['Good to see a steady boot on the knoll. That bell rang cleaner after you stopped by.'],
     trouble:['Easy there! One yank on that bell-rope brings six teamsters and a blacksmith running!','Put that iron down. This is a peaceful crossing.'],
     about:['Damien runs that flume saw like a fiddler, though he never oils the carriage until it shrieks.','Eileen has fed half this township on credit in bad winters. Nobody here is letting a syndicate push her out.']
    }},
   {id:'damien',name:'Damien Pelletier',sex:'m',age:29,trade:'flume sawyer and teamster',
    looks:'cedar shavings in his dark curls, red wool sash, broad shoulders',temper:'cheerful',
    day:[[6,'sawhorse1','squares hemlock sills'],[10,'sawhorse1','saws gorge planks'],[14,'mill','runs flume wheel'],[18,'fire','plays mouth organ'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Keep clear of the log rollway unless you want pine sap on both knees!','Our wheel runs right off the Wasi gorge flume. Steep rocky drop, turns that oak wheel even in dry August.','Stand on the gorge bridge and look straight down into the cascade; cools you off faster than a bucket of well water.'],
     again:['Still sawing, still sweeping shavings out of my collar. Want a look inside the saw shed?','Calum threatened to weld my cant-hook to my belt if I snap another handle.'],
     evening:['Saw belt’s slipped off the pulley and the embers are up by the yard fire. Best hour of the twenty-four.'],
     rain:['Wet bark slips easy on the skids. Good for rolling logs, bad for keeping your footing.'],
     winter:['We skid squared white pine up the iced lane with two oxen and a lot of loud French prayers.'],
     known:['Hey, good to see you back on the lower terrace! Take a breather by the fire.'],
     trouble:['Whoa, easy friend! I am only holding a pine board here!','Take that back up to the road, not near my saw bench!'],
     about:['Callum MacQuarrie up at the shingle mill buys half our clear cedar trimmings when the road is dry.','Gideon swears the big bay mare understands English better than half the freight clerks.']
    }},
   {id:'nora',name:'Nora Halstead',sex:'f',age:41,trade:'baker and laundress',
    looks:'flour dusted across her apron, rolled sleeves, quick warm laugh',temper:'warm',
    day:[[5,'woodpile2','fires bake oven'],[9,'washing1','hangs roadhouse washing'],[13,'garden1','weeds turnip beds'],[17,'table1','cools oatcake tins'],[21,'home']],
    home:'cookhouse',
    lines:{
     hello:['Step around the garden stones, please. Took three springs to pick the granite cobbles out of this soil.','Oatcakes come out of the bake-kitchen at noon sharp. Blink and the teamsters leave nothing but crumbs.','Eileen runs the hearth and I run the oven. Together we keep Highway 11 fed.'],
     again:['Smell cinnamon and spruce smoke? That means the second batch just cleared the damper.','If you see the hens near my cellar steps, shoo them back toward the yard.'],
     evening:['Kitchen coals are banked for morning dough. Nothing finer than a cool breeze off the ridge after baking all day.'],
     rain:['I always get the roadhouse sheets pegged tight ten minutes before a cloudbank sneaks over the pines.'],
     winter:['My bake-kitchen is the warmest room between Callander and Powassan in January. Even the barn cat moves in.'],
     known:['Always glad to see a familiar coat walk down the lane. Grab a warm oatcake off the tin.'],
     trouble:['Put that away this instant! You will not frighten folks on my kitchen yard!','Leave us in peace! We have enough trouble with land-buyers without gunplay!'],
     about:['Sylvie knows the price of every sack of oats from Toronto to North Bay without opening a book.','Orville pretends to be gruff, yet he leaves suet on the bell-tower rail for the winter jays.']
    }},
   {id:'gideon',name:'Gideon Marsh',sex:'m',age:22,trade:'relay hostler',
    looks:'straw stuck in his cap brim, leather harness punch on his hip, eager grin',temper:'earnest',
    day:[[6,'trough1','waters relay teams'],[10,'trough2','tends freight teams'],[14,'cart1','greases wagon hubs'],[18,'cart2','feeds yoke oxen'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Whoa, easy around the grey gelding’s heels! He kicks at anyone wearing a stiff hat since that syndicate agent tried to pat him.','Fresh water in both troughs and dry oat-straw in the relay stalls. Best team stop on Highway 11.','Two more seasons saving my hostler wages and I am buying my own freight dray.'],
     again:['Teams are watered and the traces are oiled. Busy noon on the grade today with Marcel’s hay wagon on the scale!','Did you ring the bell up on the knoll? Made the oxen lift both ears at once!'],
     evening:['Horses are bedded down and munching clover hay. Quietest sound in the north.'],
     rain:['Wet leather stretches and chafes if you do not wipe tallow over the collars right off the road.'],
     winter:['Frost rimes the horses’ nostrils till they look like old whiskered judges from the courthouse.'],
     known:['Good to see you back! The grey gelding did not even flatten his ears this time.'],
     trouble:['Hey, do not spook the relay horses! Put that away!','Keep that iron away from my stable yard!'],
     about:['Calum is teaching me how to clinch a shoe nail without pricking the hoof.','Damien plays a mean mouth organ by the yard fire once the mill saw stops humming.']
    }},
   {id:'hilaire',name:'Hilaire Mercier',sex:'m',age:44,trade:'timber syndicate buyer',
    looks:'stiff black felt hat, buttoned wool frock coat, brass pocket ledger held high',temper:'sharp',
    day:[[7,[36.2,0.8],'disputes scale reading'],[13,[35.6,3.2],'inspects turnout yard'],[17,'bench1','writes syndicate notes'],[21,'home']],
    home:'inn',
    lines:{
     hello:['Look at the brass bar yourself! Eighty pounds short on a two-ton load of hay. No wonder my company doubts this crossing’s books.','A modern timber syndicate cannot rely on a rusty steelyard and a stubborn widow. Tell Mrs. Bracken my offer still stands until Friday.','Do not lean against my coat; road dust clings like burrs out here.'],
     again:['Still taking Orville’s word over a calibrated brass beam? Remarkable.','Every wagon we weigh here comes up light. Funny how quickly a teamster loses patience when he is shorted.'],
     evening:['The roadhouse stew is tolerable, I grant her that, though the price of oats is highway robbery.'],
     rain:['Mud on my spats again. Northern gravel is an insult to decent leather.'],
     winter:['Give me a heated Pullman car over a draughty bush crossing any day in January.'],
     known:['Stay out of Montreal company business, friend. You are meddling above your boots.'],
     trouble:['Good heavens, put that away! I am a licensed buyer, not a bush ruffian!','Keep back! You will hear from our Toronto solicitors!'],
     about:['That old watchman Orville acts like he carved the Wasi gorge with his bare thumbnails.','Brisson can shout till his face turns purple; the beam does not lie!']
    }},
   {id:'marcel',name:'Marcel Brisson',sex:'m',age:39,trade:'highway freight teamster',
    looks:'heavy wool vest, rawhide whip tucked in his belt, flushed cheeks and loud voice',temper:'blunt',
    day:[[7,[35.4,-1.4],'argues over hay weight'],[13,[32.2,6.5],'checks wagon straps'],[17,'fire','drinks hot tea'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Eighty pounds short my left boot! I loaded two honest tons of clover hay at Powassan this morning and my mares know every pound of it!','Listen to this city clerk telling me my own wagon shrunk on Highway 11! Orville’s scale was true last month!','Mind the bay gelding’s off-side; he hates a crowded turnout almost as much as I hate a crooked weigh-ticket.'],
     again:['Still waiting to settle this weigh-bill so I can get my team down the Wasi grade before supper!','Tell Eileen I will take two bowls of pea soup once we throw Mercier off the scale deck.'],
     evening:['Horses unhitched, harness hung dry, and my throat’s hoarse from shouting at Montreal spats.'],
     rain:['Wet hay weighs heavier, not lighter! Try explaining that to a fellow who never lifted a pitchfork!'],
     winter:['Four horses on runners beat wheels every winter, so long as nobody greases the scale beam!'],
     known:['Ha! Glad you caught that wedge under the lever! Next round at the Cedar Hearth is on me.'],
     trouble:['Whoa, settle down! Nobody’s drawing iron beside my horses!','Keep that out of my wagon yard!'],
     about:['Orville has weighed my loads honest for six years; if the beam’s off, somebody tampered with it.','Calum reset two shoes on my near mare in fifteen minutes flat last week.']
    }}
  ],
  jobs:[
   {id:'wasi-crossing.crooked-beam',giver:'eileen',title:'The Crooked Beam',kind:'mystery',
    offer:'A Montreal timber syndicate buyer named Hilaire Mercier wants to buy Wasi Crossing for pennies, and all at once drivers on Highway 11 swear our freight scale weighs their hay short. My scale has been honest for twelve years. Check the weigh-beam pit beside the freight office, then talk to Orville and Sylvie and find out who tampered with it.',
    ask:'Check the rigged freight scale',
    steps:[
     {do:'find',at:'wasi-crossing',x:35.2,z:1.2,label:'Inspect the freight scale pit',text:'Wedged tight under the rear lever of the scale beam sits a fresh cast-iron shoeing wedge stamped with a Montreal freight mark, shaved to knock eighty pounds off every wagon load.',log:'Found a hidden iron wedge rigged beneath the Wasi freight scale beam.'},
     {do:'ask',who:'wasi-crossing.orville',text:'Orville turns the wedge in his thumb. "I knew it! Mercier stopped his black buggy by my depot Tuesday dusk asking for lantern oil. Slipped this under the beam while my back was turned."',log:'Orville identifies Hilaire Mercier as the buyer who rigged the scale Tuesday dusk.'},
     {do:'ask',who:'wasi-crossing.sylvie',text:'Sylvie writes the proof straight into the crossing ledger. "Wait till Marcel Brisson and the Highway 11 teamsters see this stamped wedge! Eileen’s roadhouse stays open, and Mercier can whistle for his bargain."',log:'Sylvie logged the tampered wedge to clear Wasi Crossing’s name.'}
    ],
    reward:{gold:18,stew:2},after:'You saved our honest name on the highway. Come back and talk to me next time you pass through; that syndicate will not stop at one dirty trick.'},
   {id:'wasi-crossing.winter-stock',giver:'eileen',title:'Oats Before Freeze-Up',kind:'delivery',
    offer:'With the scale trick exposed, the syndicate leaned on our wholesale freight wagon to skip Wasi Crossing. Carry my signed timber-trade voucher north up Highway 11 to Callum MacQuarrie at Wasi Shingle Mill so his cedar teams back-haul our flour, then bring grain and iron bar to Sylvie and Calum so our feed loft and forge stay stocked.',
    ask:'Keep the crossing stocked',
    steps:[
     {do:'carry',parcel:'Eileen Bracken’s signed winter freight voucher',to:'wasi-shingle-mill.callum',
      text:'Callum MacQuarrie reads Eileen’s voucher and spits in the sawdust. "Tell Eileen my shingle wagons will haul her flour sacks free of syndicate toll till May. Good neighbours beat Montreal clerks every winter."',
      log:'Callum MacQuarrie agreed to back-haul Wasi Crossing’s winter flour.'},
     {do:'bring',good:'grain',n:3,to:'wasi-crossing.sylvie',
      text:'Sylvie hefts the grain sacks onto her bin platform with a broad grin. "That keeps the feed loft honest till snow flies! Take an iron bar down to Calum’s forge next so he can keep the relay teams shod."',
      log:'Delivered grain sacks to Sylvie Marcotte’s feed store.'},
     {do:'bring',good:'bar',n:1,to:'wasi-crossing.calum',
      text:'Calum rings the iron bar once on his anvil horn and nods. "Clean stock. Tell Eileen the Highway 11 teams will not lose a shoe on my watch."',
      log:'Delivered iron bar to Calum Tierney’s shoeing forge.'}
    ],
    reward:{gold:24,tourtiere:2},after:'Shelves are full and Calum’s forge is roaring again. Stop in one more time soon; Mercier just rode past waving an old piece of paper at my porch.'},
   {id:'wasi-crossing.hearth-deed',giver:'eileen',title:'The Deed Under the Hearth',kind:'mystery',
    offer:'Hilaire Mercier came back claiming my late husband mortgaged this crossing lot in eighty-nine. Pure ink and bluff, because our real Crown patent sits locked in the tin strongbox down in the root cellar. Fetch the patent box, check with Orville who witnessed the signing, and decide how we send that buyer packing for good.',
    ask:'Find the Crown patent',
    steps:[
     {do:'find',at:'wasi-crossing',x:-14,z:25.2,label:'Open the tin strongbox by the root cellar',text:'Inside the dry oiled-canvas packet lies the 1884 Crown patent for Wasi Crossing in Martin and Eileen Bracken’s names, clean of any lien, with Orville Kester’s steady signature as witness.',log:'Recovered the clean 1884 Crown patent from the root cellar strongbox.'},
     {do:'ask',who:'wasi-crossing.orville',text:'Orville taps the red wax seal with a proud grin. "Clear title, stamped at Toronto, and not one mortgage word on it! You want to ring my gorge bell and shame Mercier before every teamster on Highway 11, or nail a fresh claim-post quietly?"',log:'Orville verified the clean 1884 Crown patent.'},
     {do:'choose',text:'You hold the clean 1884 Crown patent. Eileen is waiting on the Cedar Hearth verandah while Hilaire Mercier lingers by the highway sign.',
      options:[
       {say:'Ring the gorge bell and read the patent aloud before the Highway 11 teamsters.',then:[
        {do:'ask',who:'wasi-crossing.eileen',text:'The bronze bell shakes the pines, six freight drivers crowd the turnout, and Mercier scrambles into his buggy before Orville finishes reading the date. Eileen laughs till her shoulders shake. "That is the last we see of spats on my gravel!"',log:'Rallied the Highway 11 teamsters and drove the syndicate buyer off for good.'}
       ],end:'bell'},
       {say:'Bring squared pine to set a boundary post and nail a copy of the patent straight to the porch.',then:[
        {do:'bring',good:'wood',n:3,to:'wasi-crossing.eileen',text:'You sink a fresh pine corner post beside the turnout sign and tack the witnessed patent copy under Eileen’s eaves. Mercier reads three lines, folds his bogus lien, and turns his horse south without a word.',log:'Set the pine boundary post and ended the syndicate claim cleanly.'}
       ],end:'post'}
      ]}
    ],
    reward:{gold:28,cordial:2},after:'Wasi Crossing stays ours, honest and free of syndicate toll. Anytime you ride Highway 11, your supper bowl and a warm stall are on the house.'},
   {id:'wasi-crossing.bell-stays',giver:'orville',title:'Wind-Stays for the Chute Bell',kind:'build',
    offer:'Last week’s gale off the Wasi gorge rattled two diagonal braces loose on the east side of my bell-tower. The bell still rings, but the timbers groan whenever a north-west squall hits. Bring squared pine and wooden pins and tighten the tower stays.',
    ask:'Brace the gorge bell-tower',
    steps:[
     {do:'mend',good:{wood:3,peg:2},at:'wasi-crossing',x:12.5,z:-10,label:'Brace the Wasi Gorge bell-tower stays',text:'You wedge fresh squared pine into the east mortise joints and drive oak pins tight through the corner posts. The tall tower stands solid against the gorge wind again.',log:'Braced the Wasi Gorge bell-tower stays.'}
    ],
    reward:{gold:16,oatcakes:2},after:'Not a creak left in her! Ring that bell anytime you come up Highway 11.'}
  ]
 },

 {id:'la-vase-divide',size:'village',kind:'Watershed portage street',on:'bush',
  name:'La Vase Divide',x:43440,z:-4040,yaw:0,r:80,
  text:'One straight gravel high street climbs the bare granite spine of the La Vase height of land, lined shoulder to shoulder with whitewashed portage houses, canoe sheds and blue-shuttered shops. At the top of the ridge, Chapelle du Partage raises its slate spire over the engraved divide stone where rainwater parts west to Lake Nipissing and east toward Trout Lake and the Ottawa.',
  buildings:[
   {id:'chapel',type:'chapel',x:0,z:52,a:3.14,name:'Chapelle du Partage',paint:0xf4efe4,style:0,ridge:3.5,seed:131,open:true,yard:false},
   {id:'bunkhouse',type:'bunkhouse',x:-13.5,z:-44,a:1.57,name:'Voyageurs’ Rest Bunkhouse',paint:0x8ea9ba,style:1,ridge:2.2,seed:137,open:false},
   {id:'depot',type:'depot',x:-13.5,z:-26,a:1.57,name:'Brigade Canoe & Pitch Shed',paint:0xece6d8,style:0,ridge:2.3,seed:139,open:true},
   {id:'store',type:'store',x:-13.0,z:-8,a:1.57,name:'Chabot Portage Outfitting',paint:0x7c9cb0,style:1,ridge:2.5,seed:149,open:true},
   {id:'inn',type:'inn',x:-13.5,z:11,a:1.57,name:'Auberge du Haut-des-Terres',paint:0xf0eadc,style:0,ridge:2.8,seed:151,open:true},
   {id:'house1',type:'house',x:-13.0,z:29,a:1.57,name:'Bélisle House',paint:0xd1d1c8,style:2,ridge:2.5,seed:157,open:false},
   {id:'cabin1',type:'cabin',x:-26.5,z:18,a:1.45,name:'Upper Ridge Cottage',paint:0x8ea9ba,style:1,ridge:2.0,seed:163,open:false},
   {id:'smokehouse',type:'smokehouse',x:-26.0,z:-2,a:1.55,name:'Divide Whitefish Smokehouse',paint:0xd8d2c6,style:0,ridge:1.7,seed:167,open:false},
   {id:'stable',type:'stable',x:14.0,z:-42,a:-1.57,name:'Portage Pack-Horse Barn',paint:0xd6d1c6,style:0,ridge:2.8,seed:173,open:false},
   {id:'smithy',type:'smithy',x:13.5,z:-23,a:-1.57,name:'Divide Cartwheel & Yoke Forge',paint:0xa55343,style:1,ridge:2.1,seed:179,open:true},
   {id:'station',type:'station',x:13.0,z:-4,a:-1.57,name:'La Vase Portage & Mail Office',paint:0xebe6da,style:0,ridge:2.4,seed:181,open:true},
   {id:'school',type:'school',x:13.5,z:15,a:-1.57,name:'Height-of-Land School & Survey Hall',paint:0x8aa4b6,style:2,ridge:2.6,seed:191,open:true},
   {id:'house2',type:'house',x:13.0,z:32,a:-1.57,name:'Labbé Presbytery',paint:0xf2ece0,style:0,ridge:2.6,seed:193,open:false},
   {id:'cookhouse',type:'cookhouse',x:26.5,z:6,a:-1.50,name:'Portage Bake-Oven & Mess',paint:0xeae3d4,style:1,ridge:2.1,seed:197,open:false},
   {id:'cabin2',type:'cabin',x:26.0,z:-15,a:-1.62,name:'Canoe-Wright’s Loft',paint:0x8ea9ba,style:2,ridge:2.0,seed:199,open:false}
  ],
  props:[
   {id:'divide-cairn',type:'stones',custom:'la-vase-divide-stone',x:0,z:37,a:0,fixed:true},
   {id:'street-wear',type:'stones',custom:'la-vase-street-wear',x:0,z:0,a:0,fixed:true},
   {id:'entry-sign',type:'sign',x:-5.6,z:-54,a:.25,fixed:true,text:'LA VASE DIVIDE\nNIPISSING WEST · OTTAWA EAST'},
   {id:'toll-sign',type:'sign',x:6.2,z:-9.5,a:-1.55,fixed:true,text:'PORTAGE & MAIL SLATE\nCARRY FREE'},
   {id:'canoe1',type:'canoe',x:-6.8,z:-29.5,a:.12},
   {id:'canoe2',type:'canoe',x:-6.6,z:-22.5,a:-.08},
   {id:'canoe3',type:'canoe',x:-5.2,z:37.2,a:.10},
   {id:'canoe4',type:'canoe',x:5.2,z:37.2,a:-.10},
   {id:'cart1',type:'cart',x:6.2,z:-34.5,a:.18},
   {id:'cart2',type:'cart',x:5.4,z:-16.5,a:-.25},
   {id:'sledge1',type:'sledge',x:-6.5,z:-37.5,a:.15},
   {id:'sledge2',type:'sledge',x:6.6,z:24.5,a:-.15},
   {id:'crates1',type:'crates',x:-7.0,z:-3.5,a:.12},
   {id:'barrels1',type:'barrels',x:-7.2,z:-12.2,a:0},
   {id:'barrels2',type:'barrels',x:7.0,z:-27.5,a:.2},
   {id:'hitch1',type:'hitch',x:6.8,z:-42,a:-1.57},
   {id:'hitch2',type:'hitch',x:-6.8,z:5.5,a:1.57},
   {id:'trough1',type:'trough',x:7.2,z:-38.5,a:-1.57},
   {id:'bench1',type:'bench',x:-6.8,z:15.2,a:1.57},
   {id:'bench2',type:'bench',x:6.8,z:11.0,a:-1.57},
   {id:'bench3',type:'bench',x:-4.8,z:43.5,a:.65},
   {id:'table1',type:'table',x:-6.8,z:19.5,a:0},
   {id:'grindstone1',type:'grindstone',x:7.2,z:-19.8,a:-.35},
   {id:'sawhorse1',type:'sawhorse',x:-7.4,z:-18.2,a:.22},
   {id:'fire',type:'fire',x:-7.2,z:-32.8,a:0},
   {id:'well',type:'well',x:6.2,z:2.8,a:0},
   {id:'woodpile1',type:'woodpile',x:-20.5,z:11.5,a:.2},
   {id:'woodpile2',type:'woodpile',x:20.5,z:10.5,a:-.15},
   {id:'woodpile3',type:'woodpile',x:20.0,z:-24.0,a:.1},
   {id:'washing1',type:'washing',x:-19.5,z:24.0,a:.12},
   {id:'washing2',type:'washing',x:19.5,z:24.5,a:-.14},
   {id:'flag',type:'flag',x:6.4,z:42.5,a:0},
   {type:'lantern',x:-5.6,z:-46,a:0},
   {type:'lantern',x:5.6,z:-32,a:0},
   {type:'lantern',x:-5.6,z:-15,a:0},
   {type:'lantern',x:5.6,z:1,a:0},
   {type:'lantern',x:-5.6,z:17,a:0},
   {type:'lantern',x:5.6,z:31,a:0},
   {type:'lantern',x:-4.5,z:46.5,a:0},
   {type:'lantern',x:4.5,z:46.5,a:0}
  ],
  doings:[
   {id:'chapel-bell',do:'ring',x:0,z:45.6,reach:3.6,sound:'bell-ship',flag:'lavase-bell-rung',shared:true,
    label:'Pull the Chapelle du Partage bell-rope',
    lines:['A clear high bronze note carries down the entire length of the hillside portage street and rings out toward both lakes.','Léandre smiles from the stone steps: "Every crew on the Nipissing mud and the Trout Lake narrows knows noon has struck."']},
   {id:'divide-bucket',do:'listen',x:0,z:34.8,reach:3.6,shared:true,
    label:'Pour a dipper onto the Height-of-Land Divide Stone',
    lines:['Cold spring water hits the granite wedge and splits cleanly in two: half west toward Lake Nipissing and Huron, half east toward Trout Lake and the Ottawa.','Placide taps the brass arrow with his thumb: "Two oceans from one tin dipper, and not a penny of toll on either side."']},
   {id:'portage-bench',do:'rest',x:-6.8,z:15.2,reach:3.0,
    label:'Sit on the Auberge hillside bench',
    lines:['From halfway up the granite ridge you can see the whole straight street falling away toward the spruce flats while birch-pitch and fresh bread drift off the verandahs.','Nadine calls over the rail: "Catch your breath, traveller. The last fifty paces to the chapel are the steepest."']},
   {id:'canoe-yoke',do:'measure',x:-6.6,z:-24.5,reach:3.2,
    label:'Heft a cedar portage yoke by the canoe shed',
    lines:['Smooth carved white cedar settles easy across your shoulders, balanced to the ounce for a half-mile carry over Shield granite.','Placide nods approvingly: "Carved from one windfall trunk. A bad yoke ruins a brigade faster than a leaking seam."']}
  ],
  paths:[
   [0,-62,0,33.5,4.2],
   [0,33.5,-5.2,40.5,2.2],
   [0,33.5,5.2,40.5,2.2],
   [-5.2,40.5,0,46.0,2.2],
   [5.2,40.5,0,46.0,2.2],
   [-4.2,18,-21.5,18,1.8],
   [-4.2,-2,-21.5,-2,1.8],
   [4.2,6,21.5,6,1.8],
   [4.2,-15,21.5,-15,1.8]
  ],
  beasts:[
   {kind:'horse',x:4.8,z:-44.5,n:2},
   {kind:'horse',x:-4.5,z:-31.5,n:2},
   {kind:'ox',x:4.4,z:-14.0,n:2},
   {kind:'dog',x:-1.4,z:-40.5,n:1},
   {kind:'dog',x:2.0,z:-18.0,n:1},
   {kind:'dog',x:3.2,z:22.0,n:1},
   {kind:'hen',x:-3.6,z:-42.0,n:4},
   {kind:'cat',x:-5.2,z:12.0,n:1}
  ],
  finds:[
   {id:'pitchtin',x:-7.8,z:-27.5,y:.6,label:'Lift the lid of Placide’s birch-pitch kettle box',
    text:'A neat cake of purified spruce-gum pitch, a roll of split spruce-root watap, and four gold crowns tucked in a greased pouch.',
    give:{gold:4,oil:1,peg:2}},
   {id:'surveyslate',x:7.8,z:-2.5,y:.6,label:'Check the mail-office dispatch cubby',
    text:'Folded inside a waxed portage dispatch sits an 1874 Mattawa-to-Nipissing mileage table, dry bannock rations, and three silver coins left for the winter runner.',
    give:{bannock:2,gold:3}}
  ],
  people:[
   {id:'placide',name:'Placide Bélisle',sex:'m',age:62,craft:'portage warden',
    looks:'white beard trimmed neat, resin-stained canvas vest, brass surveyor’s rule in his pocket',temper:'measured',
    day:[[6,'depot','heats spruce pitch'],[10,[-2.8,-31.0],'checks canoe seams'],[14,[0,33.5],'tends the divide stone'],[18,'inn','shares brigade supper'],[21,'home']],
    home:'house1',
    lines:{
     hello:['Easy up the grade, friend! Every step past the stable climbs closer to the roof of the watershed.','Half the rain on this street runs west to Lake Nipissing and the other half runs east to the Ottawa. Keeps the neighbours polite.','Need a canoe patched or a cedar yoke balanced? My pitch kettle stays warm till dusk.'],
     again:['Back on the ridge already? Your lungs are getting used to the La Vase climb.','Watch Fabien and Yvette up by the stone; they argue over skidway priority every Tuesday and share pie by six.'],
     evening:['When the chapel lantern lights up at the top of the street, you can spot La Vase Divide from three miles down the portage.'],
     rain:['Best weather on earth to see the height of land work! Stand by the cairn and watch one puddle decide between two rivers.'],
     winter:['Packed snow turns the whole high street into one clean sled-run from the chapel down to the creek.'],
     known:['Good steady hands on you. Not many newcomers understand a watershed till they carry a canoe over one.'],
     trouble:['Put that away before you nick a birchbark rib!','Peace on the height of land, friend. Neither river wants blood in it.'],
     about:['Léandre up at the chapel has kept the rainfall ledger since eighty-two and still beats everybody at checkers.','Nadine’s pea soup at the Auberge is the only reason eastbound crews stop arguing long enough to eat.']
    }},
   {id:'nadine',name:'Nadine Verville',sex:'f',age:49,craft:'innkeeper',
    looks:'crisp white apron over slate-blue wool, braided chestnut hair, warm laugh',temper:'warm',
    day:[[6,'cookhouse','bakes sourdough loaves'],[10,[-3.4,8.5],'greets midday brigades'],[14,'inn','serves portage soup'],[18,'inn','pours evening tea'],[22,'home']],
    home:'inn',
    trade:{sells:{stew:3,bannock:2,cordial:2,oatcakes:2},buys:{whitefish:3,berries:2,maple:3}},
    lines:{
     hello:['Step inside Auberge du Haut-des-Terres! You earned a warm bench just climbing past the forge.','Eastbound from Nipissing or westbound from Trout Lake? Either way the kettle is boiling and the soup is thick.','Leave muddy boots on the scraper and bring a good story to the table.'],
     again:['Thought I heard your steps on the gravel! Sit down before the bread cools.','Yvette just dropped off a fresh sack of flour, so tonight’s bannock is lighter than usual.'],
     evening:['Lanterns come on all down the straight street at dusk. Looks like a string of stars running uphill to the chapel.'],
     rain:['Nothing fills my dining room faster than a squall blowing straight up the height of land.'],
     winter:['We bank spruce boughs around the stone foundation and keep the bake-oven glowing till April.'],
     known:['Always glad to see you on the ridge! Your cup is already on the shelf.'],
     trouble:['Not in my doorway, thank you kindly! Take your temper back down the hill.','Put that iron away before I fetch my cast-iron ladle!'],
     about:['Hervé across the porch sells honest oilskin, though he guards his maple sugar like Crown silver.','Solange teaches twelve children in the morning and maps every beaver pond on the divide in the afternoon.']
    }},
   {id:'herve',name:'Hervé Chabot',sex:'m',age:54,craft:'outfitter',
    looks:'brass spectacles perched low, neat grey moustache, twine spool looped on his belt',temper:'dry',
    day:[[6,'crates1','checks freight bales'],[10,[-3.5,-9.5],'sorts portage stock'],[14,'store','keeps trade counter'],[18,'bench1','reads Ottawa gazette'],[21,'home']],
    home:'store',
    trade:{sells:{oil:3,peg:1,tools:5,pemmican:4,bannock:2},buys:{furs:5,whitefish:3,ore:4,berries:2}},
    lines:{
     hello:['Chabot Portage Outfitting: cedar pegs, spruce oil, salt pork, and honest weight on both sides of the divide.','Don’t let the steep street fool you; my prices stay flat from bottom to top.','If you need ironwork, step straight across the street to Romuald. If you need provisions, you are already home.'],
     again:['Back for more pegs or just admiring my tidy shelves?','Take what fits your pack; nobody ever thanked a storekeeper for an overloaded canoe.'],
     evening:['Closing the shutters at eight, unless a late mail-runner knocks for lamp oil.'],
     rain:['Rain sells oilskin and wax twine faster than any signboard I could paint.'],
     winter:['Snowshoe bindings and tallow grease move first every November without fail.'],
     known:['Clean coin and no haggling! You can trade at my counter any day of the week.'],
     trouble:['Easy with that near my oil barrels, friend!','Put it up! I keep a heavy ash yardstick behind the counter.'],
     about:['Placide claims birchbark beats cedar-strip canoes, and he has been winning that argument for forty years.','Romuald across the street can shrink an iron tire onto a cartwheel before the kettle boils.']
    }},
   {id:'leandre',name:'Léandre Labbé',sex:'m',age:67,craft:'bell-ringer and surveyor',
    looks:'black wool cassock coat dusted with chalk, silver hair, brass pocket compass on a chain',temper:'gentle',
    day:[[6,'chapel','sweeps stone steps'],[10,[1.6,41.5],'checks watershed rain-gauge'],[14,'chapel','tends altar brass'],[18,'bench3','watches western light'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Peace on the height of land, traveller! Step up to the divide stone and look back down the whole street.','Forty years I have watched water part right under that granite wedge, and it still makes me smile.','The chapel door stays unlatched all day for anybody who wants a quiet minute out of the wind.'],
     again:['Welcome back to the crest! Pull the bell-rope if you wish; the bronze carries cleanly to both creeks.','My rain-gauge showed half an inch overnight, split fair as a judge between west and east.'],
     evening:['Best light on Lake Nipissing is right here on the stone steps when the west sky turns copper.'],
     rain:['Listen closely in a shower and you can hear the west gutter and the east gutter singing two different notes.'],
     winter:['Snowdrifts pile six feet deep against the south gable, yet the belfry spire stays clear above the pines.'],
     known:['A good friend to our little ridge! Both brigades speak warmly of you.'],
     trouble:['Lower that at once, please. This hilltop has kept the peace since the first portage trail.','Put it away; anger carries poorly up a steep grade.'],
     about:['Solange Perron has the sharpest surveyor’s eye I have seen since the Crown crew came through in seventy-nine.','Placide Bélisle built half the cedar yokes still riding down to Mattawa.']
    }},
   {id:'solange',name:'Solange Perron',sex:'f',age:33,craft:'schoolmistress and mail clerk',
    looks:'ink-stained fingertips, neat slate-blue shawl, rolled linen map under one arm',temper:'bright',
    day:[[6,'station','sorts morning mail'],[10,[3.6,-5.5],'posts portage slate'],[14,'school','teaches watershed maps'],[18,'bench2','sketches creek notes'],[21,'home']],
    home:'school',
    lines:{
     hello:['Good morning from the La Vase Mail Office! If a letter is headed west to Nipissing or east to Mattawa, it climbs this street first.','My pupils can name every portage pond between Callander Bay and Trout Lake before they turn nine.','Check the slate outside if you want to know which creek is high enough to float a loaded canoe.'],
     again:['Hello again! Did you see how steep the street looks when you turn around by the schoolhouse?','The mail runner from Trout Lake arrived twenty minutes early today, which means the east trail is finally dry.'],
     evening:['I light two lamps in the survey hall after supper and ink in the week’s water levels.'],
     rain:['Every beaver between here and Trout Lake celebrates a wet week by adding another foot to its dam.'],
     winter:['In January the children slide all the way from the chapel gate past Chabot’s store on cedar boards.'],
     known:['Thank you for keeping our divide honest! I entered your name right in the village survey ledger.'],
     trouble:['Keep that out of my mail office, please!','Put that away before you frighten the schoolchildren!'],
     about:['Léandre keeps an 1858 brass plumb-bob in the chapel vestibule that still reads true to the hair.','Fabien and Yvette pretend they cannot stand each other, yet they always split the mail-bag weight down the middle.']
    }},
   {id:'romuald',name:'Romuald Archambault',sex:'m',age:46,craft:'wheelwright and smith',
    looks:'heavy leather apron, soot across his brow, thick forearms',temper:'blunt',
    day:[[6,'smithy','stokes forge coal'],[10,[2.9,-23.0],'fits iron cart tires'],[14,'smithy','forges skidway pins'],[18,'inn','drinks spruce beer'],[21,'home']],
    home:'cabin2',
    trade:{sells:{tools:5,peg:1,bar:4},buys:{ore:4,wood:2}},
    lines:{
     hello:['Mind the hot iron by the door! Half the cartwheels on this hill come through my tongs every month.','Steep granite eats wagon rims and canoe skids faster than any flat road in Ontario.','Need solid oak pins or forged strapping? You found the right side of the street.'],
     again:['Still climbing hills? Good, keeps my business steady.','I just finished banding two hubs for the mail cart; smooth as a church bell now.'],
     evening:['Bank the coals at six, wash the soot off at the well, and walk uphill to Nadine’s table.'],
     rain:['Steam off a hot tire in a summer downpour makes a fine hiss you can hear clear to the chapel.'],
     winter:['In winter I forge iron runner-shoes for the freight sleds. Never a slow month on a portage ridge.'],
     known:['You bring solid timber and straight talk. That is all a smith ever asks.'],
     trouble:['Drop that before I come out with my three-pound rounding hammer!','No foolishness beside my forge fire!'],
     about:['Hervé across the street keeps me in coal oil and tobacco, and I keep his freight wagon rolling.','The lower canoe skidway is missing half its oak pins since spring frost heaved the sills.']
    }},
   {id:'fabien',name:'Fabien Courtemanche',sex:'m',age:31,trade:'Ottawa brigade guide',
    looks:'bright woven sash, rolled wool sleeves, quick grin and loud voice',temper:'boisterous',
    day:[[6,'bunkhouse','packs cedar paddles'],[10,[2.0,22.5],'argues skidway right-of-way'],[14,[4.6,36.2],'lashes eastbound canoe'],[18,'inn','sings Mattawa shanties'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Tell Yvette right now: an eastbound canoe climbing from Nipissing gets first turn on the crest rack! Everybody on the Mattawa knows that!','Sixty pounds of flour, a thirty-foot birchbark hull, and not one drop of sweat till the chapel steps!','Come over to the divide stone and judge for yourself: Ottawa water runs twice as lively as Nipissing water!'],
     again:['Ha! Back to watch me beat Yvette’s crew up the hill?','If the west creek is dry this week, do not look at me; I never touched a shovel in my life!'],
     evening:['Give me one hot bowl of Nadine’s stew and a chorus of En Roulant Ma Boule and I forget every blister.'],
     rain:['Rain greases the granite! Best time to slide a cedar skidway if you keep your heels under you.'],
     winter:['In January we trade paddles for snowshoes and race the mail sled down to Trout Lake.'],
     known:['Ha! A beaver with a survey post! Even Yvette could not stop laughing when you pulled that one out!'],
     trouble:['Whoa, easy! A friendly portage quarrel does not call for steel!','Save that for the wolves, friend!'],
     about:['Yvette Provencher can out-walk half the men on this ridge, though do not tell her I admitted it.','Placide’s spruce-gum pitch held my bow seam tight through three miles of Mattawa whitewater.']
    }},
   {id:'yvette',name:'Yvette Provencher',sex:'f',age:38,trade:'Nipissing freight guide',
    looks:'sturdy wool cap, flour-dusted sleeves, brass pocket watch on her waistcoat',temper:'spirited',
    day:[[6,'cookhouse','pulls morning loaves'],[10,[-2.0,22.5],'debates Fabien on the grade'],[14,[-4.6,36.2],'checks westbound packs'],[18,'table1','shares warm bread'],[21,'home']],
    home:'cabin1',
    lines:{
     hello:['Do not listen to Fabien Courtemanche! Westbound freight from Trout Lake climbs the steeper pitch, so we get the shady canoe rack!','You can time a good brigade by my brass watch: twenty-eight minutes from the lower sign to Chapelle du Partage.','Wait till you taste the sourdough coming out of the bake-oven at noon; stops every argument on the street.'],
     again:['Back up the hill! Did Fabien try to tell you Ottawa water runs faster again?','Half the fun of La Vase Divide is watching both brigades meet right at the stone and pretend they do not like each other.'],
     evening:['Once the packs are stacked dry under the verandah, east crew and west crew eat off the same loaf.'],
     rain:['Wet portage boots dry fast enough beside Nadine’s stove, so long as somebody brought dry firewood.'],
     winter:['The steep street freezes clean and fast in January; we haul twice the weight on ash runners.'],
     known:['Thank you for clearing our creek and settling that Montreal toll nonsense! Both sides owe you supper.'],
     trouble:['Put that down right now! We settle disputes with stopwatches and honest loaves here.','No iron on the portage street, friend!'],
     about:['Fabien talks twice as loud as he paddles, yet he was first to lend his dry coat when a mail boy fell in the creek last autumn.','Solange’s maps have saved our westbound crew two hours of portage mud every spring.']
    }},
   {id:'gaspard',name:'Gaspard Dionne',sex:'m',age:43,trade:'pack-horse teamster',
    looks:'mud-spattered leather gaiters, faded blue wool toque, brass currycomb tucked in his sash',temper:'easy',
    day:[[6,'stable','harnesses pack teams'],[10,[-1.4,-41.5],'cinches freight packs'],[14,[3.4,-33.0],'waters dray horses'],[18,'fire','mends leather breeching'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Watch your boots around the wheel ruts! Last night’s shower turned the lower grade into a frog pond.','Two pack mares and one stubborn cart haul sixty sacks up to the chapel before dinner bell.','Step around the off-side of the bay; he only kicks folks who smell like Ottawa tax clerks.'],
     again:['Back down at the foot of the street? Good day for a steady climb.','Just cinching two more flour sacks before we roll past Romuald’s forge.'],
     evening:['Horses brushed down, oats measured, and my feet glad to be off the gravel.'],
     rain:['A wet road keeps the dust out of your teeth, even if it fills every rut from here to the cairn.'],
     winter:['Give me sleigh runners on hard snow over muddy ruts any morning of the year.'],
     known:['Good to see a friendly stride on the lower grade! Horses know your step already.'],
     trouble:['Whoa now, do not spook my pack mares with that iron!','Keep back from the teams, friend!'],
     about:['Romuald keeps every tire on this street tight enough to ring like a bell.','Émilie carries twice her weight in willow baskets without spilling one loaf.']
    }},
   {id:'emilie',name:'Émilie Robitaille',sex:'f',age:29,trade:'basket weaver and canoe lasher',
    looks:'woven cedar-bark apron, red neckerchief, bundle of split ash ribs under one arm',temper:'lively',
    day:[[6,'depot','soaks ash canoe ribs'],[10,[2.2,-35.0],'delivers willow pack baskets'],[14,[-3.2,-18.0],'lashes portage thwarts'],[18,'bench1','weaves spruce-root ties'],[21,'home']],
    home:'cabin1',
    lines:{
     hello:['Fresh ash thwarts and woven pack-baskets! Lighter than oak and twice as kind to your shoulders on a steep carry.','Mind the puddles by the middle grass strip; Gaspard’s cart splashed my hem twice already this morning!','Half the street is out trading before noon while the hill is still in good sun.'],
     again:['Climbing up for Nadine’s soup or down to check the creek?','Placide promised to trade me two pounds of boiled pitch for three fresh carry-baskets.'],
     evening:['Fingers smell like cedar and sweetgrass after weaving all afternoon.'],
     rain:['Damp air is a gift for bending ash ribs without a single crack.'],
     winter:['We weave snowshoe frames indoors while the wind howls straight down the street from the chapel.'],
     known:['Always glad to pass you on the hill! Want a spare spruce-root lashing for your pack?'],
     trouble:['Put that away right now! Plenty of folks on this street right beside us!','Keep your temper off our portage road!'],
     about:['Toussaint claims he can roll a salt-pork barrel uphill without resting once, though he always stops to chat outside Chabot’s door.','Solange’s pupils bring me bundles of sweetgrass from the east pond every June.']
    }},
   {id:'toussaint',name:'Toussaint Gagnon',sex:'m',age:35,trade:'brigade barrel-roller and runner',
    looks:'rolled flannel sleeves, wide leather belt, cheeky grin dusted with road chalk',temper:'jovial',
    day:[[6,'crates1','rolls salt-pork casks'],[10,[-1.8,-27.5],'hauls freight up the street'],[14,[2.8,-8.5],'unloads mail pouches'],[18,'inn','tells brigade yarns'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Gangway on the west rut! One hundred pounds of salt pork rolling uphill, and I am not letting it roll back down!','Best calves in northern Ontario grow right on this hundred-yard gravel hill.','If you see a black hound following my heels, that is because Hervé dropped a biscuit behind the barrel.'],
     again:['Still beating the grade? You have better wind than half the Trout Lake brigade!','Wait till noon hits; every dog, horse and teamster in the village crowds this lower stretch at once.'],
     evening:['Arms feel three inches longer after rolling casks up to the Auberge all day.'],
     rain:['A muddy street turns barrel-rolling into a wrestling match with gravity.'],
     winter:['Come January we slide the heavy casks downhill on ash skids and laugh all the way past the stable.'],
     known:['Hey! Always a good day when you climb the ridge. Watch your toes around the ruts!'],
     trouble:['Easy there, friend! No call for weapons on a busy village street!','Put that iron away before the whole street turns round!'],
     about:['Gaspard’s pack mares know every pothole from the sign to the chapel by heart.','Nadine slips an extra warm oatcake to anybody who hauls her flour sacks up without dropping one.']
    }}
  ],
  jobs:[
   {id:'la-vase-divide.split-beaver-dam',giver:'placide',title:'The Beaver Who Picked Ottawa',kind:'mystery',
    offer:'At the top of our street the spring water is supposed to split clean: half west to Lake Nipissing and half east toward Trout Lake. Since Tuesday the west cleft has gone bone-dry while the east track floods, and Fabien and Yvette are blaming each other for digging a trench. Check the granite sluice just west of the divide cairn, talk to Léandre on the chapel steps, and bring me the truth before the brigades come to blows.',
    ask:'Inspect the blocked west watershed cleft',
    steps:[
     {do:'find',at:'la-vase-divide',x:-6.2,z:39.2,label:'Check the granite cleft west of the divide stone',text:'Jammed tight across the western rock notch sits a freshly felled white-cedar survey post chewed to an hourglass point by a determined beaver, cleanly shunting the entire continental divide eastward toward Trout Lake.',log:'Found a beaver-felled 1891 cedar survey post damming the west watershed cleft.'},
     {do:'ask',who:'la-vase-divide.leandre',text:'Léandre laughs until his spectacles steam over. "My 1891 witness post! That big grey beaver from the south marsh has been eyeing it since thaw. Wait till Fabien and Yvette hear a beaver voted for the Ottawa River!"',log:'Léandre confirmed the chewed post was his 1891 survey witness stake.'},
     {do:'ask',who:'la-vase-divide.placide',text:'Placide hefts the tooth-marked cedar post onto the cairn plinth and bursts out laughing while Fabien and Yvette both sheepishly shake hands. "There is your saboteur! Come back next trip, traveller; both brigades will need fresh pitch and yokes once the water evens out."',log:'Cleared the west cleft and ended the brigade quarrel at La Vase Divide.'}
    ],
    reward:{gold:18,bannock:2},after:'Water is parting west and east again, fair as rain. Stop back up the hill next time you pass through; the June canoe brigades will keep us busy.'},
   {id:'la-vase-divide.pitch-and-yokes',giver:'placide',title:'Spruce Gum for the Brigade',kind:'delivery',
    offer:'With both creeks running again, canoes are stacked three deep down at the foot of the street waiting for fresh ash carry-yokes and boiled spruce-gum pitch. Carry my portage dispatch north-west to Baptiste Hamelin at Portage Landing so his sled team sends up spare birchbark, then bring squared wood to Romuald’s forge and oil to Hervé’s store so we can launch both crews by dusk.',
    ask:'Restock the portage canoe sheds',
    steps:[
     {do:'carry',parcel:'Placide Bélisle’s birchbark dispatch',to:'portage-landing.baptiste',
      text:'Baptiste Hamelin reads Placide’s dispatch and grins wide. "Tell old Placide my nephew’s morning cart will drop two rolls of clear white bark right at the foot of his high street! Never let a brigade wait on good bark."',
      log:'Baptiste Hamelin agreed to send birchbark rolls up to La Vase Divide.'},
     {do:'bring',good:'wood',n:3,to:'la-vase-divide.romuald',
      text:'Romuald sights along the straight timber grain and nods. "Fine clean stock for yokes and skid rails. Drop that oil over at Hervé’s counter next so Placide can boil his kettle."',
      log:'Delivered timber stock to Romuald Archambault’s forge.'},
     {do:'bring',good:'oil',n:2,to:'la-vase-divide.herve',
      text:'Hervé slides the oil cans straight across to Placide’s apprentice and stamps the ledger. "Pitch kettle will be singing in ten minutes! Placide says stop by one more time soon; Solange just received a cheeky toll notice from Montreal."',
      log:'Delivered oil stock to Hervé Chabot’s portage outfitting store.'}
    ],
    reward:{gold:24,stew:2},after:'Both brigades launched dry and laughing! Climb the ridge one more time soon; a Montreal toll clerk is trying to claim our whole high street sits on the Ottawa side.'},
   {id:'la-vase-divide.the-watershed-wager',giver:'placide',title:'The Two-Ocean Toll',kind:'mystery',
    offer:'A Montreal river-toll clerk sent up a notice swearing La Vase Divide sits six chains east of the real watershed line, which would slap Mattawa river tolls on every canoe that climbs our street. Solange remembers the original 1858 Crown height-of-land brass plumb-bob and transit book tucked in the chapel vestibule. Fetch that transit box, check the line with Léandre, and help us settle the toll claim for good.',
    ask:'Recover the 1858 watershed transit book',
    steps:[
     {do:'find',at:'la-vase-divide',x:3.4,z:46.2,label:'Open the oak survey chest by Chapelle du Partage',text:'Wrapped in dry green baize sits the gleaming 1858 brass plumb-bob and the original Crown height-of-land transit notebook, placing the true divide line dead through the granite cairn at the head of the street.',log:'Recovered the 1858 Crown height-of-land transit book and brass plumb-bob.'},
     {do:'ask',who:'la-vase-divide.leandre',text:'Léandre hangs the brass bob straight over the granite water-wedge and beams. "True to the quarter-inch! Neither Montreal nor Toronto can move a granite ridge with ink. Shall we ring the chapel bell and pour a two-way bucket before both brigades, or nail a fresh witnessed timber boundary post beside the mail slate?"',log:'Léandre confirmed the true watershed line runs dead through the divide cairn.'},
     {do:'choose',text:'You hold the 1858 Crown transit book at the top of the straight portage street while both brigades gather around the granite cairn.',
      options:[
       {say:'Ring the chapel bell and pour a two-way dipper over the cairn before both brigades.',then:[
        {do:'ask',who:'la-vase-divide.solange',text:'The high bronze bell rings down the whole hillside street, water splits evenly west and east off the granite wedge, and both crews cheer as the clerk folds his toll book and hurries back down the grade. Solange laughs: "Two oceans, zero toll!"',log:'Proved the true watershed line publicly and turned back the Montreal toll claim.'}
       ],end:'bucket'},
       {say:'Bring squared pine to set a Crown witness post right beside the Portage & Mail Office.',then:[
        {do:'bring',good:'wood',n:3,to:'la-vase-divide.solange',text:'You plant a crisp squared pine witness post beside the mail slate and tack Solange’s copied 1858 transit bearing straight onto it. The clerk reads the latitude twice, tips his hat, and rides off quietly.',log:'Set a fresh Crown witness post and closed the watershed toll dispute cleanly.'}
       ],end:'post'}
      ]}
    ],
    reward:{gold:28,cordial:2,oatcakes:2},after:'La Vase Divide stays a free portage street from bottom to crest. Anytime you climb the granite ridge, your canoe rack and supper bowl wait free.'},
   {id:'la-vase-divide.skidway-pins',giver:'romuald',title:'Oak Pins for the Portage Skidway',kind:'build',
    offer:'Spring frost popped half the wooden pins out of our lower timber canoe-skidway down by the bunkhouse, and the next heavy freight canoe is going to twist a stringer. Bring squared pine and wooden pins and pin the lower skidway tight again.',
    ask:'Pin the lower portage skidway',
    steps:[
     {do:'mend',good:{wood:3,peg:2},at:'la-vase-divide',x:-6.2,z:-34.0,label:'Re-pin the lower hillside canoe skidway',text:'You seat fresh cedar cross-bearers into the granite clefts and drive stout oak pins flush through the skidway rails. The portage track holds rock-steady up the hill again.',log:'Re-pinned the lower La Vase Divide canoe skidway.'}
    ],
    reward:{gold:16,pemmican:2},after:'Solid as bedrock! Every paddler climbing from Nipissing will thank your hands for that one.'}
  ]
 },

 {id:'yellek-siding',size:'village',kind:'Railway siding and turntable stop',on:'road',
  name:'Yellek Siding',x:29685,z:-10160,yaw:0,r:74,
  text:'Beside Highway 17, a hooped-cedar railway water tower rises above an L-shaped rail settlement of Tuscan-red station sheds and mustard-ochre boarding houses. Twin steel tracks run straight along the lower terrace past a timber freight platform, an animated semaphore signal mast, a trackside mail-bag catcher crane, and a hand-pushed granite-pit turntable where section hands spin freight flatcars by hand.',
  buildings:[
   {id:'station',type:'station',x:0,z:-2.5,a:0,name:'Yellek Telegraph & Ticket Station',paint:0x8c3528,style:0,ridge:2.5,seed:211,open:true},
   {id:'depot',type:'depot',x:16.5,z:-2.0,a:0,name:'Mile 118 Freight & Baggage Shed',paint:0x7a2e26,style:1,ridge:2.2,seed:223,open:true},
   {id:'icehouse',type:'icehouse',x:32.5,z:-1.5,a:0,name:'Trackside Ice & Milk-Can House',paint:0xd9d4c7,style:0,ridge:1.9,seed:227,open:false},
   {id:'barn',type:'barn',x:-18.0,z:-2.0,a:0,name:'Section-Car & Creosote Tie Barn',paint:0x8e6b32,style:2,ridge:3.3,seed:229,open:false},
   {id:'smithy',type:'smithy',x:5.5,z:26.5,a:3.14,name:'Siding Rail-Bender & Blacksmith Shop',paint:0x7d3d33,style:1,ridge:2.1,seed:233,open:true},
   {id:'bunkhouse',type:'bunkhouse',x:-12.0,z:29.5,a:3.14,name:'Section-Crew Bunkhouse',paint:0xc79a4b,style:0,ridge:2.1,seed:239,open:false},
   {id:'cookhouse',type:'cookhouse',x:-27.5,z:27.5,a:3.14,name:'Gandy-Dancer Cookhouse',paint:0xe5dcc8,style:1,ridge:2.1,seed:241,open:false},
   {id:'inn',type:'inn',x:17.5,z:-22.5,a:-1.35,name:'The Railman’s Rest Boarding House',paint:0xd4a652,style:2,ridge:2.8,seed:251,open:true},
   {id:'store',type:'store',x:-15.5,z:-22.5,a:1.30,name:'Siding General Store & Post Counter',paint:0x923b2c,style:0,ridge:2.4,seed:257,open:true},
   {id:'school',type:'school',x:33.0,z:-19.5,a:-1.57,name:'Yellek Section Schoolhouse',paint:0x7f8e82,style:1,ridge:2.6,seed:263,open:true},
   {id:'stable',type:'stable',x:-31.0,z:-23.5,a:1.45,name:'Freight Dray & Horse Barn',paint:0x6d5642,style:0,ridge:2.7,seed:269,open:false},
   {id:'house1',type:'house',x:19.0,z:-38.0,a:-1.45,name:'Stationmaster’s House',paint:0xe8e0cc,style:2,ridge:2.6,seed:271,open:false},
   {id:'cabin1',type:'cabin',x:-14.5,z:-38.0,a:1.40,name:'Telegrapher’s Cottage',paint:0xcda04e,style:1,ridge:2.0,seed:277,open:false},
   {id:'cabin2',type:'cabin',x:34.5,z:-34.5,a:-1.65,name:'Switchman’s Cottage',paint:0x75838d,style:0,ridge:2.0,seed:281,open:false}
  ],
  props:[
   {id:'siding-track',type:'sledge',custom:'yellek-siding-track',x:0,z:10,a:0,fixed:true},
   {id:'water-tower',type:'pump',custom:'yellek-water-tower',x:-17,z:16,a:0,fixed:true},
   {id:'turntable',type:'cart',custom:'yellek-turntable',x:25,z:25,a:0,fixed:true},
   {id:'hwy-sign',type:'sign',x:-6.5,z:-52,a:.18,fixed:true,text:'YELLEK SIDING · MILE 118\nWATER · TURNTABLE · TELEGRAPH'},
   {id:'depot-sign',type:'sign',x:12.5,z:3.5,a:0,fixed:true,text:'FREIGHT & MILK EXPRESS\nSTOP ON SIGNAL'},
   {id:'cart1',type:'cart',x:-7.8,z:-27.5,a:.22},
   {id:'cart2',type:'cart',x:14.0,z:-12.0,a:-.45},
   {id:'sledge1',type:'sledge',x:-26.5,z:4.5,a:.12},
   {id:'crates1',type:'crates',x:15.5,z:5.8,a:.08},
   {id:'crates2',type:'crates',x:-7.5,z:-17.5,a:-.12},
   {id:'crates-lane',type:'crates',x:-3.6,z:-16.2,a:.18},
   {id:'luggage-stack',type:'crates',x:4.4,z:-12.0,a:-.25},
   {id:'barrels1',type:'barrels',x:23.0,z:4.8,a:0},
   {id:'barrels2',type:'barrels',x:-11.5,z:17.5,a:.25},
   {id:'hitch1',type:'hitch',x:9.2,z:-24.0,a:-1.35},
   {id:'hitch2',type:'hitch',x:-8.8,z:-20.0,a:1.30},
   {id:'trough1',type:'trough',x:-23.5,z:-22.5,a:1.45},
   {id:'bench1',type:'bench',x:-2.8,z:5.6,a:0},
   {id:'bench2',type:'bench',x:10.5,z:-18.0,a:-1.35},
   {id:'bench3',type:'bench',x:-7.8,z:-14.5,a:1.25},
   {id:'table1',type:'table',x:-20.5,z:23.5,a:.15},
   {id:'grindstone1',type:'grindstone',x:2.2,z:21.5,a:-.25},
   {id:'sawhorse1',type:'sawhorse',x:-6.0,z:21.0,a:.3},
   {id:'woodpile1',type:'woodpile',x:-24.5,z:17.5,a:.15},
   {id:'woodpile2',type:'woodpile',x:-22.5,z:-34.5,a:.2},
   {id:'woodpile3',type:'woodpile',x:27.5,z:-31.0,a:-.15},
   {id:'well',type:'well',x:3.2,z:-29.5,a:0},
   {id:'fire',type:'fire',x:-12.5,z:22.0,a:0},
   {id:'washing1',type:'washing',x:26.5,z:-38.5,a:.14},
   {id:'washing2',type:'washing',x:-21.0,z:35.5,a:-.18},
   {id:'flag',type:'flag',x:7.8,z:-13.5,a:0},
   {type:'lantern',x:-6.0,z:-46.0,a:0},
   {type:'lantern',x:6.5,z:-35.0,a:0},
   {type:'lantern',x:-6.5,z:-22.0,a:0},
   {type:'lantern',x:7.5,z:-15.5,a:0},
   {type:'lantern',x:-6.5,z:5.5,a:0},
   {type:'lantern',x:9.5,z:5.5,a:0},
   {type:'lantern',x:16.5,z:17.5,a:0},
   {type:'lantern',x:-12.5,z:14.5,a:0},
   {type:'fence',x:35.5,z:4.5,to:[42.5,4.5]},
   {type:'fence',x:-36.5,z:-32.0,to:[-24.5,-32.0]}
  ],
  doings:[
   {id:'turn-turntable',do:'lift',x:18.2,z:22.8,reach:3.8,sound:'metal',flag:'yellek-siding.turntable-spun',shared:true,
    label:'Lean on the turntable armstrong push-bar',
    lines:['Cast-iron carriage wheels rumble around the granite pit ring as the fourteen-metre steel bridge swings a quarter-turn under your shoulder.','Cyprien grins from the far lever: "Easy with two hands on the oak bars! One hand works up a sweat; a pair spins a loaded tie-car like a top."']},
   {id:'pull-semaphore',do:'ring',x:8.4,z:7.4,reach:3.4,sound:'metal',flag:'yellek-siding.semaphore-clear',shared:true,
    label:'Throw the Mile 118 semaphore order-board lever',
    lines:['The counterweight clunks home and the red-and-white swallowtail blade drops clear across the tracks, flashing emerald through its glass spectacle.','Hector peeks out the ticket window: "Clear board at Mile 118! Put it back to stop before the 2:10 thinks we have no milk cans."']},
   {id:'hang-mailbag',do:'measure',x:-7.6,z:7.6,reach:3.2,
    label:'Check the trackside mail-bag catcher crane',
    lines:['The cinched leather Royal Mail pouch hangs taut between two spring-iron jaws right at express-car hook height, swaying lightly in the breeze off the rails.','Noémie calls from her store steps: "Cinched tight in the middle! Too loose and the express hook rips the leather clean off the crane."']},
   {id:'spout-chain',do:'listen',x:-17.0,z:12.6,reach:3.4,
    label:'Tug the cedar water-tower spout chain',
    lines:['Iron pulley sheaves creak overhead and cold clear spring water sloshes heavily inside the ten-hooped cedar vat five metres above the siding.','Barnaby taps the red water-gauge board: "Ten thousand gallons of cold northern water, and not a single stave leaking."']}
  ],
  paths:[
   [0,-62,0,-14,3.8],
   [0,-14,-11,-14,2.6],
   [0,-14,12,-14,2.6],
   [12,-14,25,-18,2.2],
   [-11,-14,-24,-22,2.2],
   [0,-14,0,4,3.2],
   [0,4,15,4,2.4],
   [15,4,28,4,2.2],
   [0,4,-14,4,2.4],
   [0,4,0,18,2.6],
   [0,18,16,22,2.6],
   [16,22,25,25,7.8],
   [25,25,33,25,4.2],
   [25,25,25,33,4.2],
   [0,18,-14,21,2.2],
   [-14,21,-24,23,2.0],
   [0,-38,14,-38,2.0],
   [0,-38,-10,-38,2.0],
   [14,-38,28,-35,1.8]
  ],
  beasts:[
   {kind:'horse',x:-19.5,z:-22.0,n:1},
   {kind:'horse',x:-8.8,z:-26.5,n:1},
   {kind:'dog',x:2.2,z:-26.0,n:1},
   {kind:'dog',x:-4.5,z:6.5,n:1},
   {kind:'dog',x:14.5,z:18.5,n:1},
   {kind:'hen',x:10.0,z:-34.5,n:4},
   {kind:'cat',x:4.0,z:4.5,n:1}
  ],
  finds:[
   {id:'torpedo-tin',x:-16.2,z:13.2,y:.6,label:'Open the water-tower watchman tin',
    text:'Wrapped in oilcloth beside the frost-box riser sit two brass track-signal caps, a clean lamp wick, and four silver coins.',
    give:{gold:4,oil:1}},
   {id:'spike-keg',x:7.8,z:23.0,y:.6,label:'Check the forge spike keg',
    text:'Half-buried in oak sawdust lie three hand-forged rail wedges, a roll of dry hemp twine, and three crowns left for ironwork.',
    give:{wedge:2,gold:3}}
  ],
  people:[
   {id:'hector',name:'Hector Paquette',sex:'m',age:58,craft:'station agent and telegrapher',
    looks:'green celluloid eyeshade, brass pocket watch chained across his waistcoat, ink-stained cuffs',temper:'crisp',
    day:[[6,'station','taps morning wire'],[10,[4.2,4.8],'checks semaphore orders'],[14,'station','stamps freight waybills'],[18,'bench2','compares pocket watches'],[21,'home']],
    home:'house1',
    lines:{
     hello:['Mile 118, Yellek Siding! Mind the yellow lip of the platform if you hear a whistle off the west cut.','Every eastbound freight needs two things before the North Bay grade: ten thousand gallons from Barnaby’s cedar tank and a clean semaphore board from me.','Pull that order-board lever if you want to see a proper railway signal move; just remember to set her back to red before the milk express!'],
     again:['Back along the steel again? My sounder has been clicking non-stop since eight o’clock.','Watch Barnaby and Arthur argue over whether the 2:10 is late or my wall clock runs fast. Neither man ever checks the telegraph time-signal.'],
     evening:['Red spectacle glass glows clean down half a mile of straight rail once dusk settles over the siding.'],
     rain:['Wet steel makes the freight drivers sand both rails all the way past the icehouse.'],
     winter:['In January we burn four cords of birch just keeping the frost-box riser and my telegraph fingers thawed.'],
     known:['Good steady ally to Mile 118! Any railwayman from Mattawa to Sudbury would be glad to share a caboose bench with you.'],
     trouble:['Put that iron away on company platform right now!','Step back from my ticket window with that weapon!'],
     about:['Cyprien Lemieux can balance a six-ton flatcar dead over the turntable kingpin by ear alone.','Noémie Castonguay ties a neater Royal Mail cinch than any clerk on the whole North Bay subdivision.']
    }},
   {id:'cora',name:'Cora Halpenny',sex:'f',age:46,craft:'boarding-house keeper',
    looks:'warm mustard wool shawl, starched apron, cast-iron dinner triangle hanging from her porch',temper:'warm',
    day:[[6,'inn','stokes morning range'],[10,[9.8,-21.5],'airs boarding-house rugs'],[14,'inn','serves section-crew dinner'],[18,'inn','pours hot tea'],[22,'home']],
    home:'inn',
    trade:{sells:{stew:3,tourtiere:4,oatcakes:2,bannock:2,cordial:2},buys:{whitefish:3,meat:3,berries:2,maple:3}},
    lines:{
     hello:['Welcome off Highway 17 into The Railman’s Rest! Soup kettle is always on before the noon freight whistles.','Brakemen, road travellers, and section hands all eat at the same long pine table here. Nobody leaves hungry.','If you hear my iron dinner triangle ringing down the Spur Lane, walk fast or the gandy-dancers leave only crusts!'],
     again:['Back for another plate of tourtiere or just warming up out of the highway breeze?','Hector swore he would eat on time today, which means his soup will be cold by one o’clock as usual.'],
     evening:['Six oil lamps along the Spur Lane and hot pie cooling on the sill; makes Mile 118 feel like a proper town.'],
     rain:['A wet afternoon fills my front parlour with muddy boots and tall stories from every siding east of Sudbury.'],
     winter:['Snowdrifts bank right over the yard fence, yet nobody misses hot oatcakes at six sharp.'],
     known:['Always a warm seat near the stove for you, friend! Take an extra oatcake for the road.'],
     trouble:['Not on my boarding-house steps! Put that away this instant!','Take that nonsense back out onto the highway!'],
     about:['Noémie across the lane stocks better tea and salt pork than half the big shops in North Bay.','Ewan MacAllister eats twice as much stew as any two brakemen and earns every bite at his anvil.']
    }},
   {id:'barnaby',name:'Barnaby Quinton',sex:'m',age:51,craft:'water-tower pumpman',
    looks:'soot-smudged canvas overalls, brass pressure gauge on his belt, oilcan tucked in his hip pocket',temper:'dry',
    day:[[6,'water-tower','checks tank frost-box'],[10,[-13.0,14.5],'oils spout pulley chains'],[14,'woodpile1','stacks boiler birch'],[18,'fire','smokes cedar pipe'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Look straight up: forty-five feet of hooped red cedar holding ten thousand gallons of cold northern spring water!','Give the spout chain a tug if you like. Smooth as a pocket watch since I greased the upper sheaves.','A steam locomotive runs on coal and bragging, friend, and it dies dead in ten miles without honest water.'],
     again:['Checking my red gauge board again? Holding eight feet of clean head today.','Tell Arthur Delorme my tank has never once been late for a train, which is more than you can say for his switch lantern.'],
     evening:['Pump fire banked low, frost-box latched tight, and ten thousand gallons humming quiet overhead.'],
     rain:['Everybody complains about rain except a water-tower man; fills my spring well without burning a single billet of birch.'],
     winter:['Keeping a forty-foot wooden tank from freezing solid at thirty below is an art they do not teach in Montreal offices.'],
     known:['Glad to see you back under the hoops! That clean oil kept my steam pump purring like a barn cat.'],
     trouble:['Easy with that iron near my boiler fittings!','Back off, friend! I carry a two-foot pipe wrench for stubborn valves.'],
     about:['Hector watches that telegraph key like a hawk watches a meadow mouse.','Cyprien’s crew built that granite turntable pit true to a sixteenth of an inch.']
    }},
   {id:'cyprien',name:'Cyprien Lemieux',sex:'m',age:39,craft:'section foreman',
    looks:'heavy leather gauntlets, red plaid flannel shirt, railway spike hammer looped at his belt',temper:'hearty',
    day:[[6,'barn','checks tie flatcar'],[10,[17.2,18.8],'spins turntable bridge'],[14,[19.0,15.5],'checks turnout points'],[18,'inn','shares dinner yarn'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Welcome to the Mile 118 turntable! Fourteen metres of riveted iron balanced on one cast-iron kingpin.','Put your shoulder to that oak armstrong bar with a partner and you can spin six tons of creosote ties like a dance floor!','Half the little sidings along this line only have a blind spur; Yellek can turn a locomotive or a flatcar clean round before supper.'],
     again:['Ready to give the push-bar another shove? Greased the ring-rail rollers right after breakfast.','Watch your boots near the granite pit rim; it is a four-foot drop onto oiled cinders.'],
     evening:['Tie-flatcar chocked, push-bars pinned, and every spike from mile 116 to 120 rung tight with a maul.'],
     rain:['Rain washes the granite ballast clean and lets you spot a loose tie-plate from twenty paces.'],
     winter:['Shovelling snow out of a fourteen-metre turntable pit at dawn builds an appetite Cora Halpenny respects.'],
     known:['Best pair of shoulders ever leaned on my oak push-bar! That divisional inspector did not know what hit him.'],
     trouble:['Whoa now! Put that iron up before my section crew comes out with six-foot lining bars!','No weapons in my turntable yard!'],
     about:['Ewan MacAllister can bend a cold steel fishplate straight without cracking a single bolt hole.','Octave Rancourt stacks milk cans faster than two men can roll them off the freight ramp.']
    }},
   {id:'noemie',name:'Noémie Castonguay',sex:'f',age:32,craft:'storekeeper and postmistress',
    looks:'neat burgundy wool cardigan, brass post-scale key on a ribbon, keen humorous eyes',temper:'brisk',
    day:[[6,'store','sorts royal mail'],[10,[-8.8,-20.5],'weighs freight parcels'],[14,'store','keeps post counter'],[18,'bench3','tallies express bills'],[21,'home']],
    home:'store',
    trade:{sells:{oil:3,peg:1,cloth:4,leather:4,bannock:2,grain:2},buys:{furs:5,maple:3,berries:2,ore:4}},
    lines:{
     hello:['Siding General Store & Post Counter! Oil, canvas, dry grain, and a brass mail stamp that hits straight every time.','See that iron gallows crane down by the tracks? Hang the leather pouch right at express height and the mail car snatches it at thirty miles an hour without slowing!','Come inside off the Spur Lane; my shelves are stocked straight off the Tuesday freight car.'],
     again:['Checking for a letter off the eastbound or stocking up before you hit Highway 17?','If you see a big grey raven eyeing my trackside mail crane, shoo him off; he thinks leather straps are his personal breakfast.'],
     evening:['Mail pouch sorted, shutters hooked, and the ledger balanced to the last copper cent.'],
     rain:['Rain sends everybody off Highway 17 straight into my store for dry socks and lamp oil.'],
     winter:['When the snowplow train blows through Mile 118, it throws snow clear onto my store porch roof.'],
     known:['Honest coin and quick boots! Your parcel always goes first on my express shelf.'],
     trouble:['Out of my post office right now! Keep your hands off that weapon!','Put that away before Hector wires the North Bay constable!'],
     about:['Cora’s boarding house across the lane keeps every lonely brakeman cheerful through a three-day snowstorm.','Clémentine’s schoolchildren love watching the express hook snatch the mailbag at noon.']
    }},
   {id:'ewan',name:'Ewan MacAllister',sex:'m',age:44,craft:'rail-bender and blacksmith',
    looks:'charcoal-dusted leather apron, rolled wool sleeves, iron tongs resting against his knee',temper:'gruff',
    day:[[6,'smithy','fires rail-bender forge'],[10,[3.6,20.5],'hammers rail fishplates'],[14,'smithy','forges turnout wedges'],[18,'fire','drinks spruce beer'],[21,'home']],
    home:'cookhouse',
    trade:{sells:{bar:5,wedge:3,tools:6,peg:1},buys:{ore:4,charcoal:2,wood:1}},
    lines:{
     hello:['Mind the hot rail-spikes by the threshold! Railway iron is thicker than wagon tires and twice as stubborn.','Between bent turnout rods, snapped spout chains, and dray-horse shoes, my bellows never cool till dusk.','Need forged iron bar, stout wedges, or honest hand-tools? Lay your coin on the stump.'],
     again:['Still walking the ballast? Good for the calves, hard on boot leather.','Cyprien brought me three frost-twisted switch rods before breakfast. Keeps me out of mischief.'],
     evening:['Slack-tub steaming, anvil wiped clean, and a big plate of Cora’s stew waiting across the rails.'],
     rain:['Nothing smells sharper than rain blowing off wet creosote ties into a coal forge.'],
     winter:['Cold steel snaps clean in January if you hammer it before warming the grain.'],
     known:['Solid worker and straight talker. You are welcome beside my forge fire anytime.'],
     trouble:['Drop that iron before you find out how heavy a railway spike-maul feels!','Step back from my forge door right now!'],
     about:['Barnaby treats that cedar water tank like a prized violin, and truthfully it runs sweeter than one.','Arthur Delorme talks twice as fast as he swings a shovel, yet he never misses a loose bolt.']
    }},
   {id:'clementine',name:'Clémentine Ouellet',sex:'f',age:28,craft:'section schoolmistress',
    looks:'slate-green wool jacket, chalk-dusted fingers, neatly bound railway geography primer',temper:'bright',
    day:[[6,'school','opens classroom shutters'],[10,[25.5,-19.0],'chalks railway arithmetic'],[14,'school','teaches section children'],[18,'bench2','reads timetables'],[21,'home']],
    home:'cabin1',
    lines:{
     hello:['Good morning from Yellek Section Schoolhouse! Even a railway flag-stop raises sharp minds when the chalk stays busy.','My pupils learn arithmetic straight from Hector’s freight tariffs and geography straight off the water-tank map!','Step inside the schoolroom if you like; we pinned a brass milepost chart right beside the slate.'],
     again:['Hello again! Did you hear the children counting ties all the way from the platform to the turntable?','The 2:10 whistle is our afternoon recess bell; saves me buying a brass handbell.'],
     evening:['Slates wiped clean and fresh birch stacked by the school stove for morning.'],
     rain:['Rain drums loud on a tin schoolhouse roof, so we practise multiplication tables at the top of our lungs.'],
     winter:['Half my pupils arrive on cedar skis straight down the cleared highway ditch.'],
     known:['Thank you for keeping Mile 118 on the timetable! The whole school cheered when the semaphore dropped green.'],
     trouble:['Keep that far away from my schoolhouse steps, please!','Put that away right now! Children walk this lane!'],
     about:['Hector lends us old telegraph paper ribbons so the younger ones can practise their handwriting.','Noémie saves peppermint drops under her counter for whoever spells Saskatchewan right on the first try.']
    }},
   {id:'octave',name:'Octave Rancourt',sex:'m',age:35,trade:'freight and ice-house clerk',
    looks:'canvas freight vest, brass tally pencil behind his ear, sawdust on his heavy boots',temper:'steady',
    day:[[6,'icehouse','packs milk-can ice'],[10,[14.2,3.6],'tallies platform crates'],[14,'depot','loads baggage shed'],[18,'table1','shares crew supper'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['Twenty cold milk cans packed in lake-ice sawdust and ready for the express! Step clear of the hand-truck ramp.','That icehouse stays cold right through August if nobody leaves the double-planked door propped open.','Between the Spur Lane wagons and the steel siding, freight never sits still at Yellek for more than an hour.'],
     again:['Still counting crates with me? Half this timber freight is bound straight for Montreal.','If the west ramp felt springy under your boots, tell Cyprien; frost lifted two stringers last April.'],
     evening:['Baggage shed padlocked and fresh sawdust packed tight around tomorrow’s cream cans.'],
     rain:['Tarpaulins strapped tight over every crate on the platform before the first drop hits the ballast.'],
     winter:['We cut two-foot clear ice blocks off the bay every February and pack the icehouse floor to rafters.'],
     known:['Always glad to see you along the freight deck! Everything rolls smoother since you lent a hand.'],
     trouble:['Whoa, easy with that around the freight deck!','Put that away! We run a quiet siding here!'],
     about:['Cyprien has the strongest back on the North Bay subdivision and the loudest laugh at supper.','Cora Halpenny keeps a warm pot of tea ready whenever the night freight drops late baggage.']
    }},
   {id:'arthur',name:'Arthur Delorme',sex:'m',age:26,trade:'switchman and section hand',
    looks:'striped ticking railway cap, red signal kerchief at his throat, oilcan in his left hand',temper:'cheerful',
    day:[[6,'barn','oils switch lanterns'],[10,[-6.8,6.5],'checks mail-crane jaws'],[14,[11.5,11.5],'greases turnout points'],[18,'fire','plays tin whistle'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['Watch the rail lip! Just oiled the turnout points so smooth you could throw the switch with your little finger.','Tell Barnaby right now: the 2:10 freight is not late, Hector’s station clock gained four minutes on Tuesday!','Give the mail-bag crane a look if you never saw one work; the express hook grabs that leather sack cleaner than a hawk takes a perch.'],
     again:['Hey! Did you test the turntable push-bar yet? Makes a fine rumble in the granite pit!','If that cheeky grey raven comes back for the mail straps, I am trading my oilcan for a scarecrow hat.'],
     evening:['Switch lamps trimmed and burning bright green along the main steel before first dark.'],
     rain:['Wet gravel and wet iron make a switchman’s boots shine like patent leather.'],
     winter:['We sweep drifting snow out of the switch points every hour in a north-west blow so the express never splits a rail.'],
     known:['Good to see you back at Mile 118! Every railman in the bunkhouse heard how you saved our turntable.'],
     trouble:['Hey, easy! Put that iron down beside the tracks!','No trouble on the siding, friend!'],
     about:['Barnaby acts grumpy around his water tower, yet he stayed up till two in the morning thawing my frozen pump last January.','Ewan MacAllister can forge a switch-rod clevis faster than I can walk from the station to his door.']
    }},
   {id:'ferdinand',name:'Ferdinand Gosselin',sex:'m',age:34,craft:'freight loader',
    looks:'heavy canvas shoulder pad, frayed leather work gloves, freight hook tucked in his belt',temper:'blunt',
    day:[[6,'crates1','stacks express crates'],[9,[-3.2,-15.6],'loads Spur Lane freight'],[15,[11.5,4.6],'wheels platform baggage'],[19,'inn','eats section supper'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Watch your toes! This box of dry salt pork broke a slat coming off the dray, and Émilien swears it left the mill cracked.','Sixteen crates for the afternoon freight and every shipper thinks his pine box weighs half what the scale says.','If you are looking for easy work, keep walking down Highway 17. A siding loader earns his supper in splinters.'],
     again:['Still standing clear of the hand-truck? Smartest traveller on Spur Lane today.','Tell Émilien I am not hoisting a split crate onto the platform till he drives two fresh nails into the corner.'],
     evening:['Last hand-truck parked under the eaves and my shoulder finally stopped humming.'],
     rain:['Wet canvas turns every timber crate twice as heavy and slick as a pickerel.'],
     winter:['In January the iron freight hook sticks straight to a damp wool mitten if you blink.'],
     known:['Good to see you back at Mile 118! Everything rolls lighter since the ramp got pinned.'],
     trouble:['Easy with that near the freight stack! Put it away!','Step back from the loading lane right now!'],
     about:['Octave writes down every crate to the quarter-pound and never loses a waybill.','Gaspard smells of axle grease from dawn till dark, yet not one hotbox leaves Yellek on his shift.']
    }},
   {id:'emilien',name:'Émilien Vachon',sex:'m',age:37,craft:'freight shipper',
    looks:'checked wool waistcoat, folded bill of lading waved in one hand, dust on his trouser cuffs',temper:'sharp',
    day:[[7,[-1.6,-15.2],'argues over split crate'],[14,[5.6,-17.5],'checks freight receipts'],[18,'bench2','waits for express tally'],[21,'home']],
    home:'inn',
    lines:{
     hello:['Look at that corner board yourself! Sound red pine when I loaded it at six, and now Ferdinand claims the road rattled it loose.','I pay good coin to ship clean hardware down the line, not firewood. Tell that loader to mind his iron hook!','Half the siding hears us argue every Tuesday, and by five o’clock we share a mug at Cora Halpenny’s table.'],
     again:['Did you check the bill of lading? Forty-eight pounds dry, marked fragile in thick black chalk!','Ferdinand has arms like cedar posts and the gentleness of a spring ice jam.'],
     evening:['Crate patched, receipt stamped by Hector, and my voice is nearly gone for the night.'],
     rain:['Rain on an open freight dray is a shipper’s worst enemy. Double oilcloth or nothing.'],
     winter:['Sleigh freight rides smoother than summer wheels once the snow packs hard.'],
     known:['You kept the turntable turning, which keeps my shipments moving on time. Much obliged!'],
     trouble:['Put that away! We settle freight disputes with loud voices, not iron!','Keep back from my goods!'],
     about:['Hector Paquette never misreads a tariff line, even when two shippers shout through his window at once.','Lorette has been waiting on that strapped trunk since nine; hope the 2:10 runs sharp today.']
    }},
   {id:'gaspard',name:'Gaspard Létourneau',sex:'m',age:48,craft:'car oiler and switch hand',
    looks:'long-spout brass railway oilcan, grease-darkened canvas cap, cotton waste rag at his belt',temper:'calm',
    day:[[6,[-2.2,-23.5],'oils dray and rail gear'],[14,[7.6,11.6],'oils turnout switch points'],[15,[16.5,16.5],'greases turntable rollers'],[19,'fire','wipes brass oilcan'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Mind the black oil drops by the switch rods. Clean tallow and warm oil keep every journal cool from here to North Bay.','Folks admire the big water tower and the semaphore arm, yet one dry axle bearing stops a whole train dead on the grade.','Listen when the turntable rolls round now: smooth as a pocket watch since I packed the rollers fresh.'],
     again:['Long spout reaches where a wrench never fits. Best tool on the whole subdivision.','Turnout points lie dead level into the pit now; you could roll a flatcar in with two fingers.'],
     evening:['Oilcan topped up, switch plates wiped clean, and not a squeak left on Mile 118.'],
     rain:['Rain floats thin oil straight off an open slide plate, so I walk the turnout twice in wet weather.'],
     winter:['We thin the winter journal oil with coal oil when frost drops past twenty below.'],
     known:['Always welcome along the steel, friend. Steady hands like yours belong on a section crew.'],
     trouble:['Whoa there! Put that away before somebody gets hurt near the tracks!','Keep peace on the siding!'],
     about:['Arthur Delorme has sharp eyes for a loose fishplate bolt before it ever rattles.','Cyprien built that new turnout bed level as a carpenter’s spirit glass.']
    }},
   {id:'lorette',name:'Lorette Beaudoin',sex:'f',age:41,craft:'bound-for-east traveller',
    looks:'neat navy travelling coat, strapped leather hatbox, brass pocket ticket pinned to her cuff',temper:'dry',
    day:[[7,[3.2,-19.5],'waits with strapped luggage'],[14,[-1.8,5.0],'watches platform semaphore'],[17,[7.2,-17.0],'takes tea by boarding house'],[21,'home']],
    home:'inn',
    lines:{
     hello:['Two leather valises, one tin hatbox, and three hours waiting for the eastbound milk-and-passenger express.','At least Spur Lane gives a traveller a free show: two men arguing over one pine crate and a blacksmith ringing iron across the rails.','Hector promises the 2:10 will stop on signal the moment he drops that red semaphore blade. I am keeping my eyes on the mast.'],
     again:['Hear a whistle off the west cut yet, or is that just Barnaby letting steam off his pump?','Cora Halpenny gave me a warm oatcake while I wait, so I cannot complain too loudly about railway time.'],
     evening:['If the late accommodation misses Mile 118, Cora already promised me the quiet room over the porch.'],
     rain:['Thank goodness for oiled leather straps; my brother’s wedding lace is packed inside that trunk.'],
     winter:['I travelled this line once in February and watched three brakemen shovel the platform clear by lantern light.'],
     known:['Good to see a polite face on Spur Lane! If you spot the semaphore drop green, give me a wave.'],
     trouble:['Goodness, put that away right now! This is a passenger siding!','Step away from my luggage immediately!'],
     about:['Noémie at the post counter wrapped my parcel tighter than any clerk in Ottawa.','Clémentine’s schoolchildren marched past in two neat rows singing the station names from Sudbury to Mattawa.']
    }}
  ],
  jobs:[
   {id:'yellek-siding.missing-mailbag',giver:'hector',title:'The Express Mail Snatch',kind:'mystery',
    offer:'The dawn express roared past Mile 118 right on time, our iron catcher-crane snapped empty, and my telegraph just clicked from North Bay swearing the mail car arrived without Yellek’s pouch! Check the trackside cedar fence east of the icehouse where the slipstream blows, talk to Barnaby under the water tower, and bring word back to Noémie at the post counter.',
    ask:'Trace the vanished express mailbag',
    steps:[
     {do:'find',at:'yellek-siding',x:38.5,z:6.0,label:'Search the cedar fence ditch east of the icehouse',text:'Caught neat as a hat on a weathered cedar rail sits the intact Royal Mail pouch, its leather cinch-strap pecked clean through beside two glossy black raven feathers.',log:'Found the intact Royal Mail pouch snagged on the east fence beside raven feathers.'},
     {do:'ask',who:'yellek-siding.barnaby',text:'Barnaby bursts out laughing so hard his oilcan rattles. "That big grey raven from the water-tower eaves! Perched right on the crane jaw at dawn, untied the leather cinch with his beak, and the express wind tossed the whole sack forty yards into the ditch!"',log:'Barnaby confirmed the water-tower raven untied the mail-pouch strap before the express passed.'},
     {do:'ask',who:'yellek-siding.noemie',text:'Noémie shakes her head laughing as she re-lashes the leather cinch with heavy waxed twine. "A raven picking the Royal Mail! Wait till Hector wires that explanation to North Bay. Stop back next trip, friend; Barnaby says our cedar water tank is dropping low."',log:'Returned the intact mailbag to Noémie Castonguay at the Siding General Store.'}
    ],
    reward:{gold:18,bannock:2},after:'North Bay laughed right back over the telegraph key! Come see me again next time you pass Mile 118; August heat is draining Barnaby’s cedar water tank fast.'},
   {id:'yellek-siding.dry-water-tank',giver:'hector',title:'Steam Before the 2:10',kind:'delivery',
    offer:'Dry heat has dropped our ten-thousand-gallon water tank below the red gauge mark right before the heavy timber freight climbs Mile 118. Carry my telegraph barometer query north-east to Clement Pomeroy at The Weather Office to see if real rain is headed our way, then bring lamp oil to Barnaby for his steam pump and an iron bar to Ewan so he can forge a fresh spout chain link.',
    ask:'Refill the Mile 118 water tower',
    steps:[
     {do:'carry',parcel:'Hector Paquette’s telegraph rain query',to:'weather-office.pomeroy',
      text:'Clement Pomeroy adjusts his spectacles, taps his brass barometer, and beams proudly. "Tell Mr. Paquette yesterday was bone-dry at noon sharp, and a fine cold squall crosses Nipissing tonight! Always glad to assist the railway with exact precision."',
      log:'Delivered Hector’s barometer query to Clement Pomeroy at The Weather Office.'},
     {do:'bring',good:'oil',n:2,to:'yellek-siding.barnaby',
      text:'Barnaby pours clear oil into his pump cups and cranks the flywheel to a steady chug. "Hear that cedar tank filling already? Drop that iron bar across the tracks at Ewan’s forge so we mend the spout chain before the 2:10 whistles."',
      log:'Delivered pump oil to Barnaby Quinton at the Yellek water tower.'},
     {do:'bring',good:'bar',n:1,to:'yellek-siding.ewan',
      text:'Ewan heats the bar cherry-red, welds two stout oval links in four hammer blows, and quenches them with a hiss. "Spout chain will hold an elephant now. Hector says stop by once more soon; a divisional inspector wired about our turntable."',
      log:'Delivered iron bar to Ewan MacAllister’s rail-bender forge.'}
    ],
    reward:{gold:24,tourtiere:2},after:'Ten thousand gallons topped to the brim and the 2:10 steamed right through without a hitch! Drop back in soon; a divisional office clerk is threatening to close our turntable.'},
   {id:'yellek-siding.turntable-wager',giver:'hector',title:'Turning the Inspector’s Car',kind:'mystery',
    offer:'A divisional clerk in Montreal wired that Yellek’s hand-pushed turntable is unregistered surplus and wants it scrapped by Friday! Pure desk nonsense, because our original 1888 brass Mile 118 turntable charter plate sits tucked in the rusted section tool-box beside the pit rim. Recover that brass plate, check with Cyprien at the turntable, and help us show the inspector how Mile 118 earns its keep.',
    ask:'Recover the 1888 Mile 118 turntable plate',
    steps:[
     {do:'find',at:'yellek-siding',x:18.5,z:29.5,label:'Open the section tool-box beside the turntable pit',text:'Beneath a folded canvas tarpaulin gleams the heavy cast-brass 1888 Mile 118 Turntable Patent Plate, stamped with a permanent Crown timber-haulage operating warrant.',log:'Recovered the 1888 Mile 118 cast-brass turntable operating plate.'},
     {do:'ask',who:'yellek-siding.cyprien',text:'Cyprien polishes the brass lettering on his flannel sleeve and grins wide. "Permanent operating warrant, signed in eighty-eight! Want to lean on the oak push-bars with me, spin the tie-car clean round and drop Hector’s semaphore green when the inspector’s trolley rolls in, or bolt this plate straight onto fresh timber framing beside the platform sign?"',log:'Cyprien verified the permanent 1888 turntable warrant.'},
     {do:'choose',text:'You hold the gleaming 1888 brass Mile 118 turntable plate beside the granite pit while the inspector’s trolley whistles down the west cut.',
      options:[
       {say:'Spin the turntable with Cyprien and drop the semaphore arm green in full view of the inspector.',then:[
        {do:'ask',who:'yellek-siding.hector',text:'With two shoulders on the oak bars the fourteen-metre bridge glides round smooth as butter, the semaphore blade drops emerald, and the divisional inspector tips his hat from the trolley without even stepping off. Hector laughs till his eyeshade slips: "Mile 118 stays on every timetable in Ontario!"',log:'Demonstrated the live turntable and kept Yellek Siding on the railway timetable.'}
       ],end:'spin'},
       {say:'Bring squared pine to frame the brass 1888 patent plate straight onto the Mile 118 station board.',then:[
        {do:'bring',good:'wood',n:3,to:'yellek-siding.hector',text:'You mortise a crisp squared-pine frame beneath the Mile 118 station nameboard and bolt the gleaming 1888 operating plate square into the timber. The inspector reads the Crown warrant twice, scribbles a neat cancellation on his clip-board, and waves the trolley on east.',log:'Mounted the 1888 patent plate on the station board and saved Yellek’s turntable.'}
       ],end:'plate'}
      ]}
    ],
    reward:{gold:28,cordial:2,stew:2},after:'Yellek Siding keeps its water tower, its semaphore, and its hand-pushed turntable! Whenever you ride Highway 17 or walk the steel, Mile 118 stands open to you.'},
   {id:'yellek-siding.platform-planks',giver:'cyprien',title:'Fresh Ties for the Freight Ramp',kind:'build',
    offer:'Spring frost heaved three timber stringers under the west end of our station freight ramp, and Octave’s milk-can hand-truck jolts every time he rolls a load down to the siding. Bring squared wood and wooden pins and spike the freight ramp solid again.',
    ask:'Repair the west station freight ramp',
    steps:[
     {do:'mend',good:{wood:3,peg:2},at:'yellek-siding',x:-11.5,z:6.2,label:'Re-spike the west freight platform ramp',text:'You wedge fresh squared pine stringers beneath the sloped ramp deck and drive stout oak pins flush through the planks. The freight ramp sits rock-solid beside the steel siding again.',log:'Repaired the west freight platform ramp at Yellek Siding.'}
    ],
    reward:{gold:16,oatcakes:2},after:'Smooth as polished rail! Octave can roll ten milk cans down that ramp without rattling a single lid.'}
  ]
 },

 // === CLUSTERS (7) ===========================================================
 {id:'wasi-shingle-mill',size:'cluster',kind:'Cedar shingle mill',on:'road',
  name:'Wasi Shingle Mill',x:42260,z:3650,yaw:1.06,r:34,
  text:'The smell of freshly split white cedar drifts half a mile down the Callander road. Bundles of tight shingles sit stacked three men high beside the saw shed.',
  buildings:[
   {id:'mill',type:'mill',x:-5,z:-3,a:.18,name:'Wasi Cedar Shingle Mill',paint:0x7c5a3e,seed:51,open:true},
   {id:'bunkhouse',type:'bunkhouse',x:8,z:-6,a:-.32,paint:0x624c3a,seed:53,open:false},
   {id:'cabin',type:'cabin',x:8,z:6,a:-.38,name:'MacQuarrie Office',paint:0x745842,seed:55,open:false}
  ],
  props:[
   {id:'woodpile1',type:'woodpile',x:-11,z:4,a:.2},
   {type:'woodpile',x:-11,z:-9,a:1.1},
   {id:'sawhorse1',type:'sawhorse',x:-2,z:6,a:.3},
   {id:'cart1',type:'cart',x:2,z:11,a:-.25},
   {id:'crates1',type:'crates',x:5,z:10,a:.15},
   {id:'grindstone1',type:'grindstone',x:-8,z:7,a:0},
   {id:'barrels1',type:'barrels',x:2,z:1,a:0},
   {id:'table1',type:'table',x:4,z:5,a:-.3},
   {type:'sign',x:4,z:18,a:0},
   {type:'lantern',x:2,z:15,a:0},
   {type:'lantern',x:-3,z:3,a:0},
   {id:'bench1',type:'bench',x:6,z:12,a:-.4},
   {type:'fire',x:2,z:-11,a:0}
  ],
  paths:[[0,-11,0,26,3.2],[-6,4,8,4,3.4],[-5,-3,8,-6,2.4],[0,9,8,6,2.4]],
  beasts:[{kind:'horse',x:-14,z:14,n:2},{kind:'dog',x:4,z:6,n:1}],
  finds:[{id:'tallybox',x:-11,z:6,y:.7,label:'Check the shingle packer’s box',text:'A brass-headed shingling hatchet and five cedar wedges kept dry under a folded oilcloth.',give:{tools:1,wedge:2,gold:3}}],
  people:[
   {id:'callum',name:'Callum MacQuarrie',sex:'m',age:50,trade:'mill owner',looks:'cedar dust in his brows, rolled tartan cuffs, missing tip of left pinkie',temper:'blunt',
    day:[[6,'crates1','oils mandrel'],[11,'cart1','tallies bundles'],[16,'crates1','checks blades'],[21,'home']],
    home:'cabin',
    lines:{
     hello:['Keep your boots clear of the belt race. That shingle saw bites faster than a pike.','White cedar out of the Wasi swamp splits clean as glass if you cut it before the sap runs.','My bundles roof half the new boarding houses in Corvenne. Not a curled edge in forty thousand.'],
     again:['Still sawing, still swearing at trespassers cutting my east ridge timber by lantern light.','If you’re buying dry shingles, Myrtle keeps the receipt book.'],
     evening:['Belt’s off the pulley and the mill’s quiet. My ears won’t stop buzzing till midnight.'],
     rain:['Wet cedar smells better than church incense, though it slips on the carriage.'],
     winter:['We haul bolts out over frozen marsh all January so we can saw dry all July.'],
     known:['Good to see somebody who knows which end of a cedar bolt goes to the blade.'],
     trouble:['Put that gun down before I call the whole saw crew out with cant-hooks!','Not beside my fly-wheel! Step onto the road!'],
     about:['Édouard can hear a cracked saw tooth by the hum before anybody else sees a spark.','My sister Myrtle keeps sharper books than the bank in Bellsound.']
    }},
   {id:'edouard',name:'Édouard Bélanger',sex:'m',age:36,trade:'head sawyer',looks:'leather thumb-guard, sawdust-caked waistcoat, squinting right eye',temper:'dry',
    day:[[6,'sawhorse1','sets teeth'],[11,'grindstone1','files saw'],[15,'sawhorse1','cuts bolts'],[20,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Stand behind the maudit guard rail unless you enjoy wearing cedar splinters for a beard.','Sixteen inches long, four inches wide, thin at the butt. Every shingle an honest promise.','A dull blade burns the wood and ruins the buyer’s roof. I file mine twice a day.'],
     again:['Same cedar, new pile of shavings. We’ll be buried to the eaves by September.','Hear a high whine out of the shed? That means Archie fed a knot sideways again.'],
     evening:['File’s hung up and the sawdust is swept off the belt. Good enough for Tuesday.'],
     rain:['Rain packs the shavings yard down tight so it won’t catch a chimney spark.'],
     winter:['Cold steel chips easy. You warm the blade slow on soft pine first.'],
     known:['You keep your hands in your pockets near spinning steel. Wise habit.'],
     trouble:['Back up! Nobody shoots inside a wooden mill full of dry shavings!','Take your row down the haul road!'],
     about:['Archie ties a tighter bundle than any packer on the south shore, even when he’s whistling off-key.','Callum hasn’t slept right since those poachers fired over our teamster’s cap east of the creek.']
    }},
   {id:'archie',name:'Archie McLean',sex:'m',age:28,trade:'shingle packer',looks:'red knitted cap, twine looped through his belt, brisk grin',temper:'cheerful',
    day:[[6,'woodpile1','bundles shingles'],[11,'barrels1','drinks tea'],[15,'woodpile1','stacks crates'],[20,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Two hundred and fifty shingles to a bunch, four bunches to a square, and not one split tip hidden inside!','Myrtle bets I can’t stack forty squares before supper. Watch my elbows go!','Smell that cedar? Beats coal smoke in town ten times over.'],
     again:['Want a handful of kindling? Take all the curls you can stuff in a sack.','Édouard says I whistle flat. I say the saw drowns it out anyway.'],
     evening:['Hands smell of pitch and my back feels fifty. Time for beans.'],
     rain:['Tarp’s pulled tight over the dry stacks. Let it pour.'],
     winter:['Winter hauling’s half the fun, so long as the sleigh chains hold on Wasi hill.'],
     known:['Back again! Catch me after five and I’ll show you how to tie a packer’s knot one-handed.'],
     trouble:['Hey now, easy with that iron! I’m only holding baling twine!','Put it down, friend!'],
     about:['Callum’s stubborn as a hemlock root, which is why this mill didn’t fold in ninety-three.','Myrtle’s pea soup could float a crowbar. Best cook south of Callander.']
    }},
   {id:'myrtle',name:'Myrtle MacQuarrie',sex:'f',age:48,craft:'mill clerk and cook',looks:'ink-stained fingers, iron-grey bun, wool shawl pinned tight',temper:'brisk',
    day:[[6,'table1','starts ledger'],[10,'bench1','writes invoices'],[15,'table1','checks loads'],[21,'home']],
    home:'cabin',
    trade:{sells:{wood:1,peg:1,peasoup:2,bannock:2},buys:{meat:2,berries:2,oil:3}},
    lines:{
     hello:['Timber bills are paid in silver, not promissory notes from timber brokers I’ve never met.','Want dry pine, cedar pins or a hot bowl of soup? Step up and speak plain.','Callum runs the saws and I make sure nobody steals us blind while his back is turned.'],
     again:['Ledger’s balanced to the nickel. Which puts us ahead of half of Bellsound.','Leave any stray wedges on the stoop, Archie keeps misplacing his.'],
     evening:['Supper’s off the stove and the cash box is locked.'],
     rain:['Muddy boots stay outside the office threshold. I mean everybody, including Callum.'],
     winter:['We sell twice as much firewood to the cottages come November.'],
     known:['Always room at my porch table for somebody who brings honest news.'],
     trouble:['Out of this yard! I’ve got a loaded shotgun behind the account books!','Put that down right now!'],
     about:['Those armed thieves on our east cedar lot think Callum’s too old to fight back. They haven’t met me yet.','Édouard pretends to be grumpy so nobody borrows his filing vise.']
    }}
  ],
  jobs:[
   {id:'wasi-shingle-mill.timber-poachers',giver:'callum',title:'The Night Sawyers',kind:'bandits',
    offer:'Four armed toughs set up a rigging on my cedar lease east of Wasi Falls and put a rifle ball through my teamster’s hat when he warned them off. Inspect the fresh cut east of here, then clear those cedar poachers off my claim.',
    ask:'Drive off the cedar poachers',
    steps:[
     {do:'find',at:'booth-cutters-camp',x:-4,z:4,label:'Check the raided cedar stack',text:'Freshly felled cedar bolts stamped with Callum’s brand lie stacked beside boot tracks heading south toward the east ridge.',log:'Callum’s branded cedar bolts were dragged southeast toward the ridge, less than half a mile off.'},
     {do:'clear',x:42850,z:3900,n:4,grade:2,who:'the cedar poachers',log:'Drive off the four armed cedar poachers east of Wasi Shingle Mill.'}
    ],
    reward:{gold:32,wood:6,tools:1},after:'That’ll teach them to steal marked cedar off a MacQuarrie lease. Take the timber and coin with my thanks.'}
  ]
 },

 {id:'south-bay-ferry',size:'cluster',kind:'Cable ferry landing',on:'shore',
  name:'South Bay Ferry Landing',x:29075,z:11725,yaw:-1.31,r:38,
  text:'A weathered plank slip and heavy cable winch face the sheltered islands of South Bay. A rusted iron bell hangs by the waiting shed for travellers who want the scow pulled across.',
  buildings:[
   {id:'boathouse',type:'boathouse',x:-8,z:5,a:.22,name:'South Bay Ferry Slip',paint:0x5a686e,seed:61,open:true},
   {id:'hut',type:'hut',x:8,z:4,a:-.25,name:'Ferry Waiting Shed',paint:0x7c6950,seed:63,open:true},
   {id:'cabin',type:'cabin',x:0,z:-9,a:0,paint:0x6b5642,seed:65,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:26,to:[0,44]},
   {id:'winch',type:'crates',x:-4,z:21,a:0},
   {type:'rowboat',x:10,z:25,a:-.3},
   {type:'canoe',x:-11,z:24,a:.5},
   {type:'sign',x:4,z:18,a:0},
   {id:'bench1',type:'bench',x:6,z:10,a:-.25},
   {id:'cart1',type:'cart',x:-2,z:11,a:.3},
   {id:'sawhorse1',type:'sawhorse',x:-5,z:13,a:.2},
   {id:'barrels1',type:'barrels',x:4,z:2,a:0},
   {type:'lantern',x:2,z:24,a:0},
   {type:'lantern',x:-2,z:7,a:0},
   {type:'woodpile',x:9,z:-5,a:.4},
   {type:'fire',x:3,z:-3,a:0}
  ],
  paths:[[0,-9,0,28,3.6],[-8,6,8,6,3.2],[-6,12,6,12,3.0],[0,-9,0,-28,1.8]],
  beasts:[{kind:'dog',x:4,z:8,n:1},{kind:'duck',x:-6,z:24,n:3}],
  finds:[{id:'bellbox',x:12,z:7,y:.8,label:'Check the ferry fare box',text:'Two bent brass tokens, three dry matches and four copper-wrapped coins forgotten under the timetable.',give:{gold:4,oil:1}}],
  people:[
   {id:'marcel',name:'Marcel Robitaille',sex:'m',age:54,trade:'ferryman',looks:'tar-stained leather gloves, wool toque in July, shoulders like an ox',temper:'gravelly',
    day:[[6,'winch','checks cable'],[11,'winch','works winch'],[16,'jetty','pulls scow'],[21,'home']],
    home:'cabin',
    lines:{
     hello:['Ring once for a crossing, twice if you’ve got a cow that hates water, câlisse! Ten cents a man, twenty a horse.','Three frayed strands left on the winch. When she snaps, tabarnac, we drift to Sturgeon Falls, you and me!','Free passage if you help me crank the drum. Me, I don’t say no to two strong arms.'],
     again:['Watch the bight when I pull, là. And forget Honoré’s slop: Simone’s pea soup here is the queen of Nipissing!','Seen a jumpy city clerk on the west island? Buys three tins of biscuit Fridays and won’t meet my eye, bizarre.'],
     evening:['Last crossing goes at sundown, c’est fini. After that, the shoals belong to the big pike.'],
     rain:['South wind pushes chop straight up the bay, ostie. Keeps your ankles cold on the scow deck.'],
     winter:['When it makes cold and South Bay freezes solid, we roll the scow up and charge two cents to point out the thin ice.'],
     known:['Good weight in your boots. I’d take you across in a November gale.'],
     trouble:['Put that away on my slip, tabarnac! Punch a hole in my scow and we’re both swimming!','Back off my dock right now, crisse!'],
     about:['My son Léo wants to sign on a steam tug out of Corvenne. Thinks cranking a cable is beneath him.','Walter Greer has been pacing my bench since breakfast waiting on cattle that probably wandered into a cedar swamp.']
    }},
   {id:'simone',name:'Simone Robitaille',sex:'f',age:51,craft:'ticket keeper',looks:'knit cardigan, tin tea caddy on the counter, brisk smile',temper:'practical',
    day:[[7,'barrels1','boils kettle'],[11,'barrels1','sells fares'],[17,'bench1','counts fares'],[21,'home']],
    home:'cabin',
    trade:{sells:{sprucebeer:2,bannock:2,fish:2,chowder:4},buys:{berries:2,sugar:2,wood:1}},
    lines:{
     hello:['Exact change if you’ve got it, hot tea while you wait for the scow! And yes, my pea soup beats Honoré’s hands down!','Folks always think a ferry crossing takes two minutes till they feel wet iron chain in their palms, câlisse!','Sit on the bench out of the draught, mon ami; Marcel never casts off without ringing the iron.'],
     again:['Kettle’s fresh and hot bannock just left the pan! Sit down before your toes freeze, voyons.','Tell Walter his heifers won’t arrive one minute faster for him wearing a trench in my floorboards, ostie!'],
     evening:['Shutting the ticket shutter soon. Nothing moves on South Bay after dark except loons and smugglers.'],
     rain:['Everybody packs into this six-foot shed at once and suddenly remembers they hate wet wool, viarge!'],
     winter:['I bake three times the bread once it makes cold and the ice-road opens across South Bay.'],
     known:['Nice to see a traveller who doesn’t drop mud on my fare sheet.'],
     trouble:['Out of my shed, tabarnac! Marcel’s got a six-foot boat-hook right outside that door!','Put that iron down this instant, crisse!'],
     about:['That quiet fellow on Cedar Cove Island pays cash in crisp Toronto bills. Never asks for change.','Marcel’s too proud to ask for help splicing that winch, even when the wire cuts his gloves.']
    }},
   {id:'leo',name:'Léo Robitaille',sex:'m',age:22,trade:'ferry deckhand',looks:'rolled cuffs, brass cap badge from a tugboat, impatient stance',temper:'restless',
    day:[[6,'sawhorse1','caulks punt'],[11,'jetty','ties lines'],[16,'sawhorse1','greases gears'],[21,'home']],
    home:'cabin',
    lines:{
     hello:['Back and forth, four hundred yards of wet iron cable, twelve times a day. Grand life, câlisse, if you’re a turnip.','Next steamer that stops at Pinefast needing a deckhand, I’m carrying my sea-bag straight up the gangplank.','Watch your step on the slip planks, the algae’s slicker than butter.'],
     again:['Still cranking! My left arm’s twice the size of my right from this drum.','Did you see the size of the steam tug working off Callander last week? Now that’s a real boat.'],
     evening:['One more bucket to bail and I can finally dry my socks.'],
     rain:['Rain runs straight down your collar when you’re pulling a bow line.'],
     winter:['Winter I cut cordwood for the Pinefast boilers. At least trees don’t drift sideways in a crosswind.'],
     known:['If you hear a steamer captain looking for a smart deckhand, drop my name!'],
     trouble:['Whoa, easy! No shooting near the boats!','Back off, friend!'],
     about:['Mama makes the best chowder on South Bay, which is the only reason I haven’t left yet.','That fellow Walter talks about cattle prices in his sleep, I swear.']
    }},
   {id:'walt',name:'Walter Greer',sex:'m',age:63,trade:'cattle buyer',looks:'checkered vest, chewed pencil behind his ear, mud-spattered gaiters',temper:'impatient',
    day:[[7,'bench1','checks watch'],[11,'cart1','paces the landing'],[16,'cart1','scans the bay'],[20,'hut','naps on bench']],
    home:'hut',
    lines:{
     hello:['Seen three red steers and a drover who can’t tell Tuesday from Thursday? Supposed to meet me on this slip at dawn!','I’ve bought beef from Powassan to Sturgeon Falls and never waited four hours on a broken winch before.','Time is money, friend, and the ferryman runs on lake time.'],
     again:['Still no scow, still no steers. My boots are growing roots into these planks.','Tell me you saw a lad driving three red cattle south of Pinefast. Lie if you have to.'],
     evening:['If they don’t show before dark I’m buying chickens instead. At least hens fit in a crate.'],
     rain:['Great. Wet wool and late beef. Couldn’t ask for a finer day.'],
     winter:['You can drive forty head across frozen Nipissing in half the time it takes to argue with one ferryman.'],
     known:['Ah, a person who actually moves at a sensible pace! Rare round here.'],
     trouble:['Hey! I’m a cattle buyer, not a bank! Put that iron down!','Watch where you point that!'],
     about:['Simone’s tea is the only thing keeping me from swimming to Pinefast myself.','I saw a rowboat sneak out to the middle island before sunrise with a leather satchel. Funny sort of fisherman.']
    }}
  ],
  jobs:[
   {id:'south-bay-ferry.cable-splice',giver:'marcel',title:'The Frayed Ferry Line',kind:'build',
    offer:'My cable-scow winch has three snapped teeth and a frayed iron drum. One heavy wagon and the whole lot goes into twenty feet of South Bay. Bring two steel billets and a set of tools and help me refit the winch.',
    ask:'Mend the ferry winch',
    steps:[
     {do:'mend',good:{bar:2,tools:1},at:'south-bay-ferry',x:-4,z:22,label:'Refit the ferry winch drum',text:'You drive fresh steel pawls into the gear wheel and splice the frayed hawser clean onto the drum. The handle turns smooth and silent.',log:'The South Bay ferry winch is refitted and smooth.'}
    ],
    reward:{gold:24,chowder:2},after:'Smooth as a pocket watch! Next time you cross South Bay with a whole herd of oxen, your fare’s on the house.',changes:{prop:'winch-mended'}}
  ]
 },

 {id:'larocque-homestead',size:'cluster',kind:'Three-generation farm',on:'road',
  name:'Larocque Three-Roof Farm',x:39270,z:-3200,yaw:1.89,r:34,
  text:'Three pitched roofs step down a clean clay rise beside the Corvenne road: grandmother’s squared-log kitchen, the big hay barn, and a cedar sugarshack smelling faintly of burnt maple.',
  buildings:[
   {id:'house',type:'house',x:-7,z:-3,a:.18,name:'Larocque Farmhouse',paint:0x9c6e4e,seed:71,open:true},
   {id:'barn',type:'barn',x:9,z:-7,a:-.3,paint:0x7a3e31,seed:73,open:false},
   {id:'sugarshack',type:'sugarshack',x:-11,z:8,a:.38,name:'Maple Sugarshack',paint:0x63503e,seed:75,open:true},
   {id:'henhouse',type:'henhouse',x:10,z:6,a:-.35,paint:0x6f5b47,seed:77,open:false}
  ],
  props:[
   {id:'well',type:'well',x:0,z:4,a:0},
   {id:'cart1',type:'cart',x:5,z:11,a:-.2},
   {id:'garden1',type:'garden',x:-5,z:12,a:0},
   {type:'fence',x:13,z:-1,a:.2},
   {type:'fence',x:-13,z:-10,a:-.1},
   {id:'woodpile1',type:'woodpile',x:-13,z:2,a:.3},
   {id:'barrels1',type:'barrels',x:-7,z:8,a:0},
   {id:'washing1',type:'washing',x:-1,z:-11,a:0},
   {id:'bench1',type:'bench',x:-4,z:2,a:.15},
   {id:'trough1',type:'trough',x:6,z:1,a:-.2},
   {id:'crates1',type:'crates',x:6,z:7,a:.1},
   {type:'sign',x:4,z:19,a:0},
   {type:'lantern',x:-3,z:3,a:0},
   {type:'lantern',x:3,z:16,a:0}
  ],
  paths:[[0,-10,0,28,3.2],[-7,4,9,4,3.4],[-10,8,9,6,2.8],[0,-7,9,-7,2.4]],
  beasts:[{kind:'cow',x:14,z:-16,n:3},{kind:'horse',x:16,z:2,n:1},{kind:'hen',x:10,z:12,n:5}],
  finds:[{id:'sugarjar',x:-12,z:12,y:.7,label:'Check the sugarshack shelf',text:'Two dark bricks of spring maple sugar wrapped in birchbark and a stray silver coin.',give:{sugar:2,gold:3}}],
  people:[
   {id:'maman',name:'Joséphine Larocque',sex:'f',age:78,trade:'farm matriarch',looks:'silver hair under a black kerchief, hickory cane, eyes that miss nothing',temper:'sharp-tongued',
    day:[[7,'bench1','shells peas'],[11,'bench1','watches the road'],[16,'bench1','knits wool'],[20,'home']],
    home:'house',
    lines:{
     hello:['Stand straight when you walk up my lane, tabarnouche! My husband cleared forty pine acres with one axe and a bad back.','Three generations under these roofs, câline de bine, and only my granddaughter Adèle has half my sense!','My grandson Rémy thinks a stiff collar and a land broker’s handshake beats honest hay. Maudit foolish boy!'],
     again:['Still watching the road! More carriages pass in one summer week now than in ten years when I was thirty, saperlipopette!','Sit on the bench if your knees ache, mon enfant, just don’t spill my bowl of yellow peas.'],
     evening:['Sun drops behind the bay and the whip-poor-wills start up. Best clock in the country, c’est vrai.'],
     rain:['Rain on cedar shingles puts everyone to sleep except Rémy, who paces like a trapped mink, maudit!'],
     winter:['We hauled six tons of baled hay straight over Nipissing ice in eighty-nine. Nobody drowned and the horses loved her flat!'],
     known:['Good posture, honest eyes. Come back when the maple syrup runs and I’ll pour you a saucer on snow.'],
     trouble:['Put that thing down, tabarnouche, before I whack your shins with hickory!','Off Larocque land right now, maudit vaurien!'],
     about:['Adèle can hitch a team faster than her brother and never once bragged about it.','André works too hard and worries too soft. Needs to tell Rémy to stop sneaking off to Corvenne lawyers.']
    }},
   {id:'andre',name:'André Larocque',sex:'m',age:53,craft:'farmer',looks:'broad straw hat, sun-creased neck, grass seeds on his wool trousers',temper:'steady',
    day:[[5,'trough1','waters team'],[10,'well','draws water'],[15,'cart1','loads hay'],[21,'home']],
    home:'house',
    trade:{sells:{sugar:3,grain:2,maple:4,oatcakes:2},buys:{tools:5,peg:1,cloth:3}},
    lines:{
     hello:['Hay’s dry, oats are heading out, and the railway town buys every bushel we can haul north.','Need hard maple, grain or spring sugar? Everything here grew within earshot of the barn.','Excuse Maman’s tongue, she’s been bossing three counties since Confederation.'],
     again:['One more load of cordwood stacked for next April’s boiling and I can sit down.','If you see my boy Rémy talking to railway land agents, tell him the south fence still needs three posts.'],
     evening:['Lantern’s lit in the barn and the loft’s bolted. Quiet night ahead.'],
     rain:['Let it rain till midnight, so long as it dries before we cut the timothy Friday.'],
     winter:['Sleigh bells on the frozen lake carry five miles on a clear January morning.'],
     known:['Always glad to trade with somebody who knows good grain from chaff.'],
     trouble:['Easy there! This is a working family farm, not a frontier tavern!','Lower that iron and step back to the road!'],
     about:['Colette’s bread is the reason even the stage drivers stop at our well for water.','Adèle’s got her grandmother’s grit, thank goodness.']
    }},
   {id:'colette',name:'Colette Larocque',sex:'f',age:49,trade:'farmwife',looks:'flour-dusted apron, dark braid pinned high, gentle smile',temper:'warm',
    day:[[6,'garden1','tends greens'],[11,'crates1','gathers eggs'],[16,'garden1','picks herbs'],[21,'home']],
    home:'house',
    lines:{
     hello:['Well water’s cold as snow if you’ve come up the hill dry. Dipper’s on the post.','Fourteen hens and every one of them thinks the best nest is under the porch steps.','We keep the sugarshack swept all summer so the smell of maple stays in the beams.'],
     again:['Fresh eggs in the basket and warm oatcakes cooling by the window.','Maman’s in a fine humour today, which means she only scolded Rémy twice before noon.'],
     evening:['Lamp’s on the kitchen table and the kettle’s singing. Come in if you’re cold.'],
     rain:['Wet afternoons are for patching quilts and listening to the hens complain.'],
     winter:['Cellar’s full of potatoes, squash and maple sugar. Let January do its worst.'],
     known:['Always happy to see your face at the gate! Take a clean drink from the well.'],
     trouble:['Please, put that away! Don’t frighten Maman!','Leave our yard alone!'],
     about:['Rémy’s been whispering with a slick gentleman from Corvenne about railway right-of-way lots. It makes my stomach knot.','André still leaves wildflowers on my kitchen step every Sunday morning.']
    }},
   {id:'remy',name:'Rémy Larocque',sex:'m',age:24,trade:'land broker’s runner',looks:'slicked hair, starched celluloid collar, shiny boots ill-suited for mud',temper:'smug',
    day:[[8,'cart1','polishes boots'],[11,'trough1','checks pocketbook'],[16,'barrels1','waits by lane'],[21,'home']],
    home:'house',
    lines:{
     hello:['Watch the mud near my cuffs! Do you know what a clean collar costs in Corvenne, tabarnouche?','Plowing stumps is no future. Real money is knowing where the North Line rails go before the public does!','Don’t mind Grandmother. She still thinks a steam locomotive is a passing fad.'],
     again:['Waiting on word from the escarpment ridge. Some men dig ditches; smart men buy the corner lots.','You haven’t been up talking to those provincial surveyors, have you?'],
     evening:['Nothing to do out here after dark except listen to cows chew. I belong in town.'],
     rain:['Mud ruins decent leather. This whole road needs crushed stone.'],
     winter:['In winter I board in Corvenne and let Papa shovel his own barn door.'],
     known:['You look like someone who understands cash beats speeches. Remember my face if you ever find useful paper up north.'],
     trouble:['Whoa! Don’t ruin my coat! I’m unarmed!','Hey, calm down! Take it up with somebody else!'],
     about:['Adèle thinks she’s clever hiding my clean riding boots in the hayloft.','Surveyors are just clerks with brass telescopes. Everybody has a price once the blackflies bite.']
    }},
   {id:'adele',name:'Adèle Larocque',sex:'f',age:19,trade:'maple boiler and teamster',looks:'rolled wool sleeves, smudge of wood ash on her cheek, steady gaze',temper:'spirited',
    day:[[6,'woodpile1','splits maple'],[10,'barrels1','checks sap barrels'],[15,'woodpile1','stacks cordwood'],[20,'home']],
    home:'house',
    lines:{
     hello:['If my brother Rémy offers you a share in a railway lot, check that the ground isn’t six feet underwater first.','I boil forty gallons of sap down to one gallon of dark syrup every April and don’t scorch a pan.','Watch the chestnut mare’s heels if you walk behind the wagon.'],
     again:['Splitting dry maple for next spring’s arch. Good work for working off a temper.','Maman taught me to drive a double team at thirteen. Rémy still gets the reins tangled.'],
     evening:['Best air of the day is right when the dew hits the clover field.'],
     rain:['Rain gives me an excuse to grease the harness inside the sugarshack.'],
     winter:['First warm March sun and the maple sap starts dripping like clockwork.'],
     known:['Glad you stopped back! Tell me if you spot any stray survey flags up by the escarpment.'],
     trouble:['Put that weapon down! I split stove wood every morning and this axe is sharp!','Off our farm, now!'],
     about:['I caught Rémy handing a bottle of rye and a rolled map to a strange chainman by the culvert last week.','Maman acts fierce, yet she slips extra maple sugar into every traveller’s pocket when she thinks nobody’s looking.']
    }}
  ]
 },

 {id:'temiskaming-survey',size:'cluster',kind:'Railway survey base',on:'bush',
  name:'North Line Survey Post',x:37080,z:-13200,yaw:1.44,r:34,
  text:'High on the Laurentian escarpment granite, canvas survey marquees and a pine drafting hut stand bristling with red-and-white range poles overlooking the whole eastern reach of Nipissing.',
  buildings:[
   {id:'bigtent',type:'bigtent',x:-5,z:-4,a:.15,name:'Chief Surveyor’s Marquee',paint:0xc4bca8,seed:81,open:true},
   {id:'cabin',type:'cabin',x:8,z:-5,a:-.3,name:'Drafting Hut',paint:0x6d5a46,seed:83,open:true},
   {id:'cookhouse',type:'cookhouse',x:8,z:8,a:-.4,paint:0x5e4d3e,seed:85,open:false}
  ],
  props:[
   {id:'transit',type:'telescope',x:-6,z:8,a:.35},
   {id:'table1',type:'table',x:2,z:2,a:0},
   {id:'bench1',type:'bench',x:4,z:5,a:-.2},
   {id:'fire',type:'fire',x:-1,z:4,a:0},
   {type:'kettle',x:-1,z:5,a:0},
   {id:'crates1',type:'crates',x:6,z:2,a:-.2},
   {type:'barrels',x:-9,z:2,a:0},
   {id:'woodpile1',type:'woodpile',x:2,z:11,a:.3},
   {id:'sawhorse1',type:'sawhorse',x:-7,z:4,a:.2},
   {type:'flag',x:-9,z:10,a:0},
   {type:'lantern',x:0,z:1,a:0},
   {type:'lantern',x:2,z:14,a:0}
  ],
  paths:[[0,-5,0,26,3.4],[-7,4,8,4,3.6],[-5,-4,8,-5,2.6],[-6,8,6,8,2.6]],
  beasts:[{kind:'dog',x:0,z:6,n:1}],
  finds:[{id:'plumb',x:12,z:-3,y:.8,label:'Check the drafting table drawer',text:'A brass-cased plumb bob, a fresh bottle of India ink and three surveyor’s silver tokens.',give:{ink:1,gold:4,tools:1}}],
  people:[
   {id:'alistair',name:'Alistair Finlayson',sex:'m',age:49,trade:'chief provincial surveyor',looks:'tweed Norfolk jacket, brass pocket compass on a chain, stern grey eyes',temper:'exacting',
    day:[[6,'transit','sights bearings'],[11,'transit','checks meridian'],[16,'table1','reviews maps'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Do not brush against the tripod legs! Three hours levelling that bubble on cold granite!','Ontario ordered a true railway line north from Corvenne, not a crooked footpath bent to suit local land jobbers.','Sixty-six feet to a chain, eighty to a mile; every half-inch error becomes a lawsuit by Temiskaming.'],
     again:['My meridian checks out on the stars, yet my eastern witness stakes have mysteriously walked two hundred yards west.','Speak plain if you’ve climbed all the way up this ridge with news.'],
     evening:['Clear north star tonight. Best check on a crooked compass needle God ever hung in the sky.'],
     rain:['Wet field paper tears under a hard lead pencil. Keeps Rupert miserable all afternoon.'],
     winter:['Winter surveying is actually cleaner: swamps freeze flat and you can chain straight across lakes.'],
     known:['You’ve got steady boots for escarpment rock. Most visitors arrive gasping like landed perch.'],
     trouble:['Lower that firearm immediately! This is a Crown provincial survey party!','Step away from the transit instruments!'],
     about:['Hector is a cynical devil, yet he can spot a shifted hub stake from fifty paces.','Gus boils coffee strong enough to strip varnish off a level rod.']
    }},
   {id:'hector',name:'Hector Beaudoin',sex:'m',age:33,trade:'head chainman',looks:'striped flannel shirt, steel survey chain coiled on his arm, wry smirk',temper:'sardonic',
    day:[[6,'crates1','uncoils chain'],[11,'crates1','checks stakes'],[16,'transit','logs bearings'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Steel tape through alder brush, mosquitoes in your nose, granite under your knees, two dollars a day. Pure bliss, tabarnac.','Never trust a stake somebody else hammered in after dark.','Watch the edge south of camp unless you want a very fast shortcut back to Corvenne.'],
     again:['Still chasing Alistair’s missing two hundred yards. Stakes don’t grow legs by themselves.','Seen young Fergal out at the west fly-camp? Tell him his spare boots are still drying by Gus’s stove.'],
     evening:['At least up on this rock the evening breeze blows the blackflies down into the valley.'],
     rain:['Steel chain rusts in one wet afternoon if you don’t wipe it down with pork grease.'],
     winter:['Last January my eyelashes froze shut reading a vernier scale. Good times.'],
     known:['Glad to see someone climb this hill who isn’t trying to sell us swamp lots.'],
     trouble:['Whoa, easy! Shoot the chain and Alistair will dock both our wages!','Put it away, friend!'],
     about:['Lauri clears a sightline through spruce faster than three ordinary axemen and never breaks a sweat.','Rupert nearly fainted when a grouse flushed under his drafting stool yesterday.']
    }},
   {id:'finn',name:'Lauri Rantanen',sex:'m',age:27,trade:'axeman and blazer',looks:'broad hands, double-bit axe resting on his shoulder, calm pale eyes',temper:'quiet',
    day:[[6,'sawhorse1','sharpens axe'],[11,'woodpile1','splits hub stakes'],[16,'sawhorse1','trims range poles'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Clean blaze on a white pine lasts forty years. Sloppy notch rots in two.','Rock up here is hard, timber’s straight, air’s clean. Good country.','Keep clear when the brush chips fly.'],
     again:['Line’s cut clean three hundred yards north. Waiting on the brass glass to catch up.','Found fresh boot nails on the west trail yesterday. Not our crew’s iron.'],
     evening:['Good fire, quiet rock, stars bright as frost.'],
     rain:['Wet spruce handle slips if you don’t wrap it with pine resin.'],
     winter:['Snow makes the brush easier to walk over. I prefer November.'],
     known:['Good axe work speaks for itself. You walk quiet in the bush.'],
     trouble:['Put down the gun. No trouble on this hill.','Back away from camp.'],
     about:['Hector talks for three men so I don’t have to.','Gus makes honest pea soup, though he puts too much salt when he’s mad at Rupert.']
    }},
   {id:'rupert',name:'Rupert Aldridge',sex:'m',age:23,trade:'junior draughtsman',looks:'ink smudges on his cuffs, round spectacles, mosquito veil pushed onto his hat',temper:'fussy',
    day:[[7,'table1','rules ink lines'],[11,'table1','plots contours'],[16,'bench1','dries map sheets'],[21,'home']],
    home:'cabin',
    lines:{
     hello:['Mind the breeze when you open the hut door! One gust and three weeks of contour tracing ends up in Trout Lake!','Nobody in the Queen’s Park office mentioned that northern mosquitoes bite right through boiled wool socks.','My ink freezes in April and attracts midges in July. Truly a heroic profession.'],
     again:['Re-drawing sheet fourteen because someone moved hub stake forty-two! I just finished inking the title block!','Have you any oil of citronella? I will trade my lunch biscuit.'],
     evening:['Every single night I count twelve new bites and write an indignant letter to my aunt in Kingston.'],
     rain:['Damp paper warps by a sixteenth of an inch. Unacceptable!'],
     winter:['I am requesting a transfer to the Toronto drafting room before the first snowflake falls.'],
     known:['Oh good, you know how to close a door without creating a cyclone.'],
     trouble:['Good heavens! Don’t wave a firearm near my India ink!','Alistair! Help!'],
     about:['Alistair expects my lettering to look engraved by machinery while a horsefly sits on my nose.','Gus refuses to strain the pine needles out of the camp tea. Calls them seasoning.']
    }},
   {id:'gus',name:'Gus O’Neill',sex:'m',age:55,craft:'bush cook',looks:'sooty canvas apron, battered tin pot, grey whiskers',temper:'gruff',
    day:[[5,'fire','lights cookfire'],[11,'fire','boils stew'],[17,'woodpile1','fetches kindling'],[21,'home']],
    home:'cookhouse',
    trade:{sells:{pemmican:4,stew:3,sprucebeer:2,bannock:2},buys:{meat:2,fish:2,berries:2}},
    lines:{
     hello:['Eat what’s in the kettle or chew granite. I don’t run a Corvenne dining car up here!','Every ounce of flour on this ridge came up on a man’s back. Waste a crust and I’ll hand you a pack-strap.','Got hot stew and cold spruce beer if you’ve got coin or fresh game meat.'],
     again:['Kettle’s still simmering. Rupert complained about a cedar twig in his tea so I added two more.','Bring me fresh deer meat and I’ll pay better than the town butcher.'],
     evening:['Dishes scrubbed with clean sand, fire banked for dawn.'],
     rain:['Trying to bake bannock in a leaky cookhouse builds character, mostly bad character.'],
     winter:['Pork fat freezes white on the tin plates in thirty seconds. Eat fast!'],
     known:['You clean your bowl without whining. Come back anytime.'],
     trouble:['Get out of my cook-fire before I brain you with a Dutch oven!','Put that iron away!'],
     about:['Lauri eats twice as much as Rupert and does five times the work. Fair arithmetic.','Alistair’s been pacing since Tuesday over those shifted railway stakes.']
    }}
  ],
  jobs:[
   {id:'temiskaming-survey.lost-chain',giver:'alistair',title:'The False Meridian',kind:'mystery',
    offer:'Someone pulled and re-drove our western baseline stakes two hundred yards off meridian, steering the new railway right onto a private timber claim. Check the witness stake at Granite Baseline Camp six and a half miles west along the escarpment, question Fergal there and the Italian navvy foreman Bruno at Culvert Nine Camp three and a half miles south on the Corvenne road, and find out who paid for the fraud.',
    ask:'Investigate the shifted stakes',
    steps:[
     {do:'find',at:'escarpment-survey-fly',x:4,z:2,label:'Inspect the re-driven witness stake',text:'The brass witness cap has fresh hammer dents and a splinter of cedar painted with a Corvenne land-broker’s red lot mark.',log:'The re-driven stake carries a Corvenne land-broker’s red paint mark.'},
     {do:'ask',who:'escarpment-survey-fly.paddy',text:'Fergal lowers his voice. "Night before last a slick fellow in shiny boots came up from the Larocque farm with a bottle of rye and a brass hammer. Offered me twenty gold to look the other way. I told him to jump off the cliff, so he must have driven the stake himself after I turned in!"',log:'Fergal identifies a slick man from the Larocque farm offering bribes.'},
     {do:'ask',who:'italian-navvy-camp.marco',text:'Bruno spits in the ditch. "That peacock Rémy Larocque! Passed my culvert twice carrying painted cedar stakes and bragging he’d sell his father’s swamp to the railway for ten times its worth."',log:'Bruno confirms Rémy Larocque moved the stakes to inflate his land claim.'},
     {do:'choose',text:'You have proof that Rémy Larocque tampered with Crown survey stakes to divert the railway onto his speculator’s lot.',
      options:[
       {say:'Report Rémy’s fraud to Chief Surveyor Alistair so the railway line stays true.',then:[
        {do:'ask',who:'temiskaming-survey.alistair',text:'Alistair slams his field book shut. "Tampering with a Crown meridian! I’ll have the stakes reset by noon and a warrant sent down to Corvenne. Here is the Crown reward, well earned."',log:'Alistair reset the true meridian and paid the Crown reward.'}
       ],end:'line-true'},
       {say:'Visit Rémy at Larocque Farm and take his hush-money to leave the stakes shifted.',then:[
        {do:'ask',who:'larocque-homestead.remy',text:'Rémy grins like a fox and counts heavy coins into your palm. "Now there’s a practical mind! By the time Alistair checks that corner again, the timber option will be signed and sealed."',log:'You pocketed Rémy’s hush-money and left the stakes shifted.'}
       ],end:'bribe-taken'}
      ]}
    ],
    reward:{gold:30,ink:1},after:'A true line across Shield granite is worth ten lawyers. Thank you.'}
  ]
 },

 {id:'st-jude-big-church',size:'cluster',kind:'Oversized parish church',on:'road',
  name:'St. Jude-in-the-Pines',x:33220,z:7930,yaw:-2.82,r:34,
  text:'A tall, ambitious timber chapel built to hold four hundred railway workers who never came, because the junction went twelve miles east to Bellsound instead. Twelve pews get dusted every Friday anyway.',
  buildings:[
   {id:'chapel',type:'chapel',x:-2,z:-6,a:0,name:'St. Jude-in-the-Pines',paint:0xdcd5c5,seed:91,open:true},
   {id:'cabin',type:'cabin',x:10,z:4,a:-.35,name:'The Presbytery',paint:0x78644f,seed:93,open:false},
   {id:'stable',type:'stable',x:-12,z:6,a:.35,paint:0x6e5440,seed:95,open:false}
  ],
  props:[
   {id:'hitch1',type:'hitch',x:-6,z:11,a:.2},
   {id:'bench1',type:'bench',x:4,z:6,a:-.25},
   {id:'bench2',type:'bench',x:-4,z:5,a:.25},
   {id:'garden1',type:'garden',x:8,z:10,a:0},
   {id:'cart1',type:'cart',x:-9,z:11,a:.3},
   {type:'sign',x:4,z:18,a:0},
   {type:'lantern',x:-2,z:3,a:0},
   {type:'lantern',x:2,z:15,a:0},
   {type:'woodpile',x:11,z:-3,a:.2},
   {id:'well',type:'well',x:5,z:-4,a:0},
   {type:'fence',x:-12,z:14,a:0}
  ],
  paths:[[0,-6,0,28,3.6],[-8,4,8,4,4.2],[-10,9,8,9,3.2],[0,-4,6,-4,2.2]],
  beasts:[{kind:'horse',x:-14,z:14,n:1},{kind:'cat',x:2,z:4,n:1}],
  finds:[{id:'hymnal',x:1,z:2,y:.7,label:'Check the choir loft donation box',text:'A clean linen handkerchief, a brass tuning fork and three silver sixpences left for organ bellows glue.',give:{cloth:1,gold:3}}],
  people:[
   {id:'pere-lajeunesse',name:'Father Ambroise Lajeunesse',sex:'m',age:62,trade:'parish priest',looks:'worn black cassock dusted with pine pollen, broad kind face, stubborn chin',temper:'stubborn',
    day:[[6,'bench1','reads breviary'],[11,'bench1','greets travellers'],[16,'well','draws water'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['Step inside if you like, there are three hundred and eighty-eight spare seats and the acoustics are magnificent!','They built for a rail city in eighty-five, then the rails turned at Callander. God works in humbling blueprints.','When the bishop inspects next month, every last pine bench will shine like a cathedral nave.'],
     again:['Still waiting on clean altar linen and lamp oil. An empty church is one thing; a dusty church is a sin.','Tell Malcolm Kerr up at Clover Hollow that my roof doesn’t leak, which puts us even.'],
     evening:['Echoes in this nave carry a whisper right up to the rafters after dusk.'],
     rain:['Thirty stalls in the drive-shed and two horses on Sunday. Plenty of dry room for your mount.'],
     winter:['Takes three cords of dry maple just to keep my fingers warm enough to turn the missal in January.'],
     known:['Blessings on your boots, friend. Always welcome under this oversized roof.'],
     trouble:['Put that weapon away on sacred ground! Shame on you!','Not on the steps of St. Jude’s!'],
     about:['Octave polishes forty pews a week with beeswax and refuses to skip even the back rows.','Eulalie fights that wheezing reed harmonium like Jacob wrestling the angel.']
    }},
   {id:'octave',name:'Octave Pelletier',sex:'m',age:57,trade:'verger',looks:'beeswax tin in his pocket, rolled wool sleeves, silver spectacles',temper:'meticulous',
    day:[[7,'cart1','unloads beeswax'],[11,'hitch1','trims lantern wicks'],[16,'cart1','sweeps steps'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['Careful on row seven, fresh beeswax! Took me two hours to get the boot-scuffs off from Easter.','People laugh at a forty-pew chapel in the pines until a wedding comes through from three townships at once.','Counted forty-two windowpanes this morning and only one spider. Good week.'],
     again:['Halfway down the north aisle. Should finish the back benches right before the bishop’s buggy appears.','If you bring lamp oil, make sure it’s clear. Smoky wicks turn my rafters black.'],
     evening:['Every brass candlestick straight to the quarter-inch. Good night’s rest.'],
     rain:['Rain drums like an organ voluntary on a shingle roof this wide.'],
     winter:['Frost paints ferns on every tall window until noon.'],
     known:['You wiped your soles on the scraper. You’re welcome in my aisle any Sunday.'],
     trouble:['Stop that! Do you know how long it takes to patch plaster?','Out of the churchyard right now!'],
     about:['Mrs. Morrison brings fresh cedar boughs every Saturday even in mud up to her ankles.','Father Lajeunesse won’t hear a word about pulling down the back half of the nave.']
    }},
   {id:'eulalie',name:'Eulalie Gagnon',sex:'f',age:44,trade:'harmonium organist',looks:'pinned lace collar, strong ankles from pumping pedals, lively eyes',temper:'theatrical',
    day:[[8,'bench2','sorts sheet music'],[11,'bench2','rests calves'],[16,'bench1','hums voluntary'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['The organ’s left bellows leaks, maudite affaire! To hold high G I pedal like I’m racing a bicycle up Corvenne hill!','Sing loud in this nave and three people sound like an entire Montreal choir!','Mind the hymnbooks stacked by the door, they’re sorted by key.'],
     again:['My calves could kick through a barn door after four verses of Onward Christian Soldiers.','Tell me honestly, did you hear the F-sharp wheeze from the road?'],
     evening:['Closing the keyboard lid before a mouse decides to nest in the bass reeds again.'],
     rain:['Damp swells the wooden stops so they stick halfway out. Dramatic, if accidental.'],
     winter:['I play hymns in fingerless mittens from November till April.'],
     known:['Ah, a listener! Stay five minutes and tell me if the echo sounds rounder from the back row.'],
     trouble:['Good heavens! Don’t fire a shot in here, you’ll blow every reed out of the organ!','Lower that weapon!'],
     about:['Octave insists the harmonium sounds better after he waxes the bench. Bless him.','Father Lajeunesse sings half a beat ahead of everybody else and swears it’s the echo.']
    }},
   {id:'mrs-morrison',name:'Martha Morrison',sex:'f',age:68,trade:'hymn-keeper',looks:'black straw bonnet, basket of hymnals, dry amused glance',temper:'dry',
    day:[[8,'garden1','cuts cedar boughs'],[11,'garden1','mends hymnbooks'],[16,'garden1','waters flowers'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['Twelve of us come every Sunday and we each get three whole pews to stretch our elbows. Very civilised.','My husband gave ten pine timbers thinking we’d be a rail town by eighty-eight. Least the squirrels got a barn.','Glue’s still wet on the psalters, don’t snap them shut.'],
     again:['Same twelve hymnbooks, same grand empty balcony. Peaceful, isn’t it?','Seen Malcolm Kerr up at Clover Hollow? Tell him our stove draws better than his.'],
     evening:['Sun hits the tall west window gold right at seven. Makes the whole folly worth it.'],
     rain:['Best dry shelter between Pinefast and Callander, and no tavern noise.'],
     winter:['We huddle in the first two rows right beside the box-stove and let the back thirty-eight pews freeze.'],
     known:['Nice to see a fresh face in the yard. Drop in Sunday if you want three pews to yourself.'],
     trouble:['Honestly, waving a gun at an old woman mending hymnbooks! Put it away!','Shame on you!'],
     about:['Father Lajeunesse has the stubbornness of three mules and the heart of a saint.','Eulalie’s harmonium wheeze has been part of this parish longer than the new road.']
    }}
  ],
  jobs:[
   {id:'st-jude-big-church.pew-timber',giver:'pere-lajeunesse',title:'Wax and Linen for Empty Pews',kind:'collection',
    offer:'The bishop inspects St. Jude-in-the-Pines next week, and I will not have him see dull lamps or bare altar tables just because the railway bypassed us. Bring me two bolts of clean cloth and two flasks of beacon oil.',
    ask:'Bring cloth and oil for St. Jude’s',
    steps:[
     {do:'bring',good:'cloth',n:2,to:'st-jude-big-church.pere-lajeunesse',text:'Father Lajeunesse smooths the crisp linen with both hands. "Fine weave! Now only the lamp oil left and Octave can light every sconce down the nave."',log:'Delivered two bolts of cloth to St. Jude-in-the-Pines.'},
     {do:'bring',good:'oil',n:2,to:'st-jude-big-church.pere-lajeunesse',text:'Father Lajeunesse beams as he sets the flasks by the sacristy door. "Every lantern in forty pews will burn bright as Corvenne station! God bless your road, friend."',log:'Delivered two flasks of beacon oil to St. Jude-in-the-Pines.'}
    ],
    reward:{gold:18,oatcakes:2},after:'Every lamp burns clear and the altar cloth lies spotless. Let the bishop see what a small parish can still keep proud.'}
  ]
 },

 {id:'callander-ice-wharf',size:'cluster',kind:'Ice and skiff boatyard',on:'shore',
  name:'Callander Point Boatyard',x:37010,z:3780,yaw:-1.31,r:38,
  text:'On the rocky west point of Callander Bay, a timber icehouse and cedar skiff shop look straight across the round volcanic crater water toward Bellsound’s smoke.',
  buildings:[
   {id:'boathouse',type:'boathouse',x:-7,z:5,a:.18,name:'Point Skiff & Sail',paint:0x586b73,seed:101,open:true},
   {id:'icehouse',type:'icehouse',x:8,z:-3,a:-.3,name:'Point Ice Crib',paint:0x6e604c,seed:103,open:false},
   {id:'cabin',type:'cabin',x:-5,z:-10,a:.12,paint:0x765a44,seed:105,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:26,to:[0,44]},
   {type:'rowboat',x:-11,z:22,a:.4},
   {type:'canoe',x:10,z:23,a:-.5},
   {id:'sawhorse1',type:'sawhorse',x:-2,z:11,a:.2},
   {type:'woodpile',x:10,z:5,a:1.2},
   {id:'barrels1',type:'barrels',x:5,z:8,a:0},
   {id:'crates1',type:'crates',x:8,z:13,a:-.2},
   {id:'cart1',type:'cart',x:2,z:2,a:-.3},
   {type:'lantern',x:2,z:24,a:0},
   {type:'lantern',x:-2,z:6,a:0},
   {type:'sign',x:-4,z:19,a:0},
   {id:'bench1',type:'bench',x:-2,z:-3,a:.1}
  ],
  paths:[[0,-10,0,28,3.6],[-7,5,8,5,3.4],[-5,12,8,12,3.0],[-5,-10,8,-3,2.2]],
  beasts:[{kind:'dog',x:4,z:6,n:1},{kind:'cat',x:-6,z:-8,n:1}],
  finds:[{id:'oakum',x:-11,z:10,y:.7,label:'Check the caulking bench tin',text:'A coiled ball of hemp oakum, two sticks of spruce gum and three silver coins left for pitch.',give:{gum:2,gold:3}}],
  people:[
   {id:'tomas',name:'Marek Zielinski',sex:'m',age:46,craft:'wharfinger and ice boss',looks:'heavy canvas vest, brass whistle on a cord, wind-reddened cheeks',temper:'brisk',
    day:[[6,'crates1','checks moorings'],[10,'crates1','packs cream crates'],[16,'jetty','meets steamers'],[21,'home']],
    home:'cabin',
    trade:{sells:{whitefish:3,oil:3,wood:1,peg:1},buys:{fish:2,berries:2,cloth:3}},
    lines:{
     hello:['Cream cans from Clover Hollow go straight on the noon ice-crate for Corvenne! Don’t block the slip!','Callander Bay’s an old drowned volcano, deep and round as a soup pot. Holds ice two weeks longer than the shallows.','Need smoked whitefish, lantern oil or a dry mooring cleat? Step sharp.'],
     again:['Noon launch waits for nobody, not even Hamish McAllister’s cream wagon.','Watch the north-west swell off the point, it curls sharp around the rocks.'],
     evening:['Lantern’s up on the end piling. Steamers use my light to clear Darling Island.'],
     rain:['Squall off the big lake hits this point first. Tie double half-hitches or kiss your skiff goodbye.'],
     winter:['We saw twenty-inch blocks right off this dock and haul them straight into the crib with one horse.'],
     known:['Reliable hands on you. My dock’s open whenever you need a lee shore.'],
     trouble:['Put that iron down on my wharf! Go shoot tin cans somewhere else!','Off my pier right now!'],
     about:['Sylvie stitches a tighter canvas spritsail than anybody in Bellsound.','Old Jack sits on that bench criticizing every boiler whistle that passes within four miles.']
    }},
   {id:'sylvie',name:'Sylvie Tremblay',sex:'f',age:38,trade:'sail-mender',looks:'sailmaker’s leather palm on her right hand, waxed twine in her apron, quick grin',temper:'sharp',
    day:[[7,'barrels1','sews canvas'],[11,'barrels1','waxes thread'],[15,'bench1','patches sails'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['Hand me a blown-out jib and a pound of beeswax and I’ll have you sailing before the breeze shifts.','Men buy varnished boats and leave wet cotton sails rolled in the bilge to mildew. Keeps me in groceries.','Watch where you step, I’ve got brass grommets spread across that plank.'],
     again:['Same needle, tougher canvas. Callander wind tests every seam I put in.','If you’re crossing to Darling Island, tell those Toronto painters their tent flap is flapping itself to rags.'],
     evening:['Eyes get tired sewing white duck by lamplight. Time to roll up the bolt.'],
     rain:['Rain drives every boatman in the bay straight to my bench asking for oilskin patches.'],
     winter:['In winter I stitch heavy horse blankets and ice-sleigh tarps. Canvas never goes out of season.'],
     known:['Your rigging actually looks cared for. Rare sight on this lake.'],
     trouble:['Back up before I stick a three-inch sail needle through your sleeve!','Take your fight off our point!'],
     about:['Davy dreams of building a forty-foot schooner while forgetting to sweep the cedar curls off his own shoes.','Marek barks like a foreman and then slips hot soup to every soaked fisherman who lands here.']
    }},
   {id:'davy',name:'Davy Baird',sex:'m',age:25,trade:'skiffwright apprentice',looks:'shavings in his hair, pencil tucked behind ear, dreamy grin',temper:'dreamy',
    day:[[6,'sawhorse1','steams ribs'],[11,'sawhorse1','planes strakes'],[16,'cart1','hauls cedar'],[21,'home']],
    home:'boathouse',
    lines:{
     hello:['Look at the curve on that cedar lapstrake! Slides through Callander chop without throwing a drop over the bow.','One day I’m laying the keel of a two-masted schooner right on these skids. Marek laughs, wait till he sees it.','Pass me that bevel gauge if your hands are free, no wait, I’ve got it in my pocket.'],
     again:['Halfway through fitting the transom knee. Cedar smells like heaven when the iron’s sharp.','Did you see the light on the water off McPherson Island today? Bright as silver foil.'],
     evening:['Best time to sight a hull curve is low yellow sun right before dark. Shows every bump.'],
     rain:['Steam box runs fine in the rain, makes the whole shed feel like a bathhouse.'],
     winter:['Winter’s when I draw full-size lofting lines on the boathouse floor in white chalk.'],
     known:['Hey! Look at the sheer line on this new skiff, didn’t it come out clean?'],
     trouble:['Whoa! Don’t bump the hull forms! Put that away!','Please, leave the shop alone!'],
     about:['Sylvie taught me how to whip a rope end so it never unravels in ten years.','Old Jack remembers when the first steamboat came off the ways at South Bay.']
    }},
   {id:'old-jack',name:'Jack McCrae',sex:'m',age:71,trade:'retired tug engineer',looks:'oil-stained engineer’s cap, grey beard trimmed square, pipe clenched tight',temper:'grumpy',
    day:[[7,'bench1','watches bay'],[11,'jetty','judges launches'],[16,'barrels1','smokes pipe'],[20,'home']],
    home:'cabin',
    lines:{
     hello:['Hear that whistle? Wet steam and sloppy packing! Kids wouldn’t know a clean brass valve if it hissed at them.','Thirty-two years in hot boiler rooms, and my joints still prefer warm granite to damp cushions.','Sit if you like, just don’t praise gasoline engines. They stink of lamp oil and quit right in mid-channel.'],
     again:['Wind’s veering west-northwest. Watch for whitecaps outside the bay by three o’clock.','Marek thinks an ice crib is hard work. Try firing four-foot tamarack into a furnace at midnight in a gale!'],
     evening:['Smoke from Bellsound mills lies flat over the bay when pressure drops. Means rain tomorrow.'],
     rain:['Rain cools the rocks and makes my left knee click like a telegraph key.'],
     winter:['I sit by the stove in January and let younger fools wrestle ice blocks.'],
     known:['At least you listen when an old engineer tells you about the shoals off this point.'],
     trouble:['Put that popgun away before I throw a brass wrench at your ear!','No brawling on this dock!'],
     about:['Davy’s got good hands with cedar, even if his head’s floating six feet above the loft beams.','Two city painters on Darling Island nearly capsized their canoe yesterday arguing over yellow ochre.']
    }}
  ]
 },

 {id:'junction-siding',size:'cluster',kind:'Railway freight siding',on:'road',
  name:'Mile 114 Railway Siding',x:38740,z:-1750,yaw:-2.16,r:34,
  text:'Fresh creosote timber, stacked express crates and the steady click of a brass telegraph key mark the booming siding between Corvenne and Bellsound.',
  buildings:[
   {id:'depot',type:'depot',x:-4,z:-4,a:0,name:'Mile 114 Freight & Telegraph',paint:0x7d3f35,seed:111,open:true},
   {id:'station',type:'station',x:10,z:-4,a:-.28,name:'Section Toolhouse',paint:0x665848,seed:113,open:false},
   {id:'bunkhouse',type:'bunkhouse',x:-16,z:-6,a:.3,paint:0x5e5347,seed:115,open:false},
   {id:'privy',type:'privy',x:-15,z:6,a:.4,paint:0x5a4e42,seed:117,open:false}
  ],
  props:[
   {id:'crates1',type:'crates',x:3,z:5,a:.1},
   {id:'crates2',type:'crates',x:-8,z:6,a:-.2},
   {id:'barrels1',type:'barrels',x:9,z:5,a:0},
   {id:'cart1',type:'cart',x:5,z:11,a:.3},
   {id:'sawhorse1',type:'sawhorse',x:-5,z:11,a:.2},
   {type:'sign',x:4,z:19,a:0},
   {type:'lantern',x:-2,z:4,a:0},
   {type:'lantern',x:3,z:16,a:0},
   {id:'bench1',type:'bench',x:-1,z:4,a:0},
   {type:'woodpile',x:-11,z:10,a:.3},
   {id:'flag1',type:'flag',x:11,z:2,a:0}
  ],
  paths:[[0,-5,0,30,3.6],[-12,5,10,5,3.8],[-12,12,8,12,3.8],[-12,-5,10,-4,2.4]],
  beasts:[{kind:'dog',x:4,z:10,n:1}],
  finds:[{id:'waybill',x:6,z:8,y:.8,label:'Check the unclaimed express crate',text:'A broken shipping slat reveals a spare flask of signal oil, a tin of biscuits and four loose coins from a torn freight pouch.',give:{oil:1,bannock:1,gold:4}}],
  people:[
   {id:'arthur',name:'Arthur Pendelton',sex:'m',age:41,craft:'telegraph and freight agent',looks:'green eyeshade, black sleeve-protectors, brass key tapping under his fingers',temper:'twitchy',
    day:[[6,'bench1','checks telegraph'],[11,'bench1','signs waybills'],[16,'crates1','checks manifests'],[21,'depot','sends night wire']],
    home:'depot',
    trade:{sells:{ink:2,oil:3,tools:6,food:2},buys:{berries:2,whitefish:3,furs:5}},
    lines:{
     hello:['If it isn’t crated, stencilled and weighed to the half-pound, it isn’t riding the afternoon express!','Three milk cars, two lumber flats and Montreal parasols before noon. Corvenne outruns my inkwell daily!','Wait one second while I take this wire from North Bay yard. Dot-dot-dash, alright, speak up!'],
     again:['Another freight manifest short by two crates of cabbages. Where does Guido think these greens grow, on trees?','Watch the brass key on my desk, Silas Crump already wrote me a grumpy postcard complaining about my spacing.'],
     evening:['Midnight freight slows down here for water and express sacks. Quietest hour on the line until the steam whistle blows.'],
     rain:['Wet waybills turn into grey porridge in five minutes flat.'],
     winter:['Frost heaves the switch frogs every January and Enzo curses in three languages.'],
     known:['Good to see somebody who reads a shipping label straight!'],
     trouble:['Hands off the express safe! I’m wiring the railway police in Corvenne right now!','Put that weapon away!'],
     about:['Bess keeps track of every lost trunk between Toronto and Sudbury without breaking a sweat.','A Toronto bank wired me Tuesday watching for a clerk named Edwin Pym carrying a locked leather satchel. Funny business.']
    }},
   {id:'enzo',name:'Enzo Marchetti',sex:'m',age:34,trade:'section foreman',looks:'heavy leather belt, iron track-gauge on his shoulder, proud dark moustache',temper:'proud',
    day:[[6,'barrels1','issues bars'],[10,'sawhorse1','checks spikes'],[16,'barrels1','inspects tools'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Six miles of steel rail in my section and not one loose tie or spread gauge! Let the heavy engines roll!','Started carrying ballast buckets at nineteen, now I run the finest track gang east of Sturgeon Falls.','Mind the stacked spikes by the toolhouse, fresh iron cuts a thin sole.'],
     again:['Just sighted the curve south of the culvert. True as a rifle barrel!','Tell my cousin Bruno down at Culvert Nine his stonework better not settle one inch after spring thaw!'],
     evening:['Tamping bars racked, lanterns filled, soup on the bunkhouse stove.'],
     rain:['Rain shows you every weak culvert on the line before a locomotive finds it.'],
     winter:['Shimming frozen ties at thirty below separates real track-men from station clerks.'],
     known:['You walk with your eyes open. Good habit near steel rails.'],
     trouble:['Hey! Put that away before six Italian track-men come out of that bunkhouse with lining bars!','Off railway property!'],
     about:['Con walks ten miles of ties every morning and notices a missing nut before the engine driver feels a bump.','Arthur sweats over every late telegram like the Queen herself is waiting on cabbages.']
    }},
   {id:'con',name:'Con Sullivan',sex:'m',age:39,trade:'track-walker',looks:'worn leather boots with iron heel-plates, red signal flag rolled in his belt',temper:'dry',
    day:[[5,'crates2','takes lantern'],[11,'crates2','checks bolts'],[16,'sawhorse1','tightens fishplates'],[20,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Ten miles out, ten back, tapping fishplates. Best job in the county if you like your own thoughts.','Found three lost hats, one cracked horseshoe and a perfectly good pie tin on the ballast this week.','Don’t walk between the rails with your ears plugged, a coasting flatcar makes less noise than a cat.'],
     again:['Boots are holding up, ballast is firm, and not a single cow on the right-of-way today. Small mercies.','Saw Ned nodding off beside the switch stand again. One day he’ll route the Toronto express into a sawdust pile.'],
     evening:['Hung up the red flag and greased my boot seams. Twelve hours till dawn.'],
     rain:['Wet oak ties are slicker than wet ice. Walk on the gravel shoulder.'],
     winter:['Frost sings right through iron rails half a mile before a train rounds the bend.'],
     known:['Steady pace on you. You’d make a fair track-walker.'],
     trouble:['Put that gun down before I swing a twenty-inch track wrench at your elbow.','Keep moving, friend.'],
     about:['Enzo’s strict about gauge, which is why nobody in his section has ever put an engine in the ditch.','Bess saves me the chipped crates of oranges that fall off the express car.']
    }},
   {id:'bess',name:'Bess Gallagher',sex:'f',age:31,trade:'express parcel clerk',looks:'stencilling brush in apron pocket, pinned brown hair, keen glance',temper:'brisk',
    day:[[7,'crates1','sorts crates'],[11,'cart1','tags trunks'],[16,'cart1','checks wagon'],[21,'home']],
    home:'depot',
    lines:{
     hello:['Tourists ship four trunks of silk for a ten-day stay, and half forget to write which cove they rented!','Fragile means drop it gently, not throw it over the tailgate!','Waiting on a parcel or bringing greens down from Sunshade Cove?'],
     again:['Three hatboxes, one birdcage and a crate of fresh lettuce all checked in before noon.','Arthur thinks the telegraph runs the railway. Parcels and lunch baskets run the railway.'],
     evening:['Express locker’s bolted and the chalk board’s wiped clean for tomorrow’s cars.'],
     rain:['Canvas tarps over every crate on the platform! One wet hatbox and I hear about it till October.'],
     winter:['Winter express is mostly fur bales, salt pork and mail sacks. Much sturdier than parasols.'],
     known:['Always glad to hand a parcel to somebody who doesn’t drop it on their own toes.'],
     trouble:['Out of the freight room! Put that away right now!','Enzo! Come clear this fool off the platform!'],
     about:['Ned’s a sweet boy when he’s awake, which is mostly between eleven and two.','Silas Crump down at Sunshade Cove still sends Arthur angry notes criticizing his Morse rhythm.']
    }},
   {id:'ned',name:'Ned Carmody',sex:'m',age:24,trade:'switchman',looks:'tilted cap, half-shut eyes, switch key chained to his belt',temper:'sleepy',
    day:[[6,'flag1','checks switch'],[11,'flag1','naps by signal'],[16,'bench1','cleans lamps'],[22,'station','meets night freight']],
    home:'bunkhouse',
    lines:{
     hello:['Switch is lined, lantern’s oiled, and I wasn’t sleeping. Just resting my eyelids against the rail glare.','Night freight comes through at one-thirty, which turns a fellow’s clock completely upside down.','Mind the switch lever, it kicks back if you don’t throw the weight clean over.'],
     again:['Still awake! Mostly. Got any cold spruce beer? Keeps a switchman upright.','Con says I snore louder than a Westinghouse air-brake. Complete slander.'],
     evening:['My real shift starts right when everybody else blows out their lamp.'],
     rain:['Nothing puts a man to sleep faster than rain on a tin toolhouse roof. Dangerous business.'],
     winter:['Sweeping packed snow out of switch points at two in the morning cures sleepiness real quick.'],
     known:['Hey, good to see you! Talk loud so I don’t drift off while you’re speaking.'],
     trouble:['Whoa! I’m awake, I’m awake! Put that down!','Don’t shoot the switchman!'],
     about:['Arthur’s been extra jumpy since that wire came through about a runaway Toronto bank clerk.','Bess brings me strong coffee at midnight when she thinks I won’t make the freight.']
    }}
  ]
 },

 // === CAMPS (14) =============================================================
 {id:'trapper-creek-camp',size:'camp',kind:'Trappers’ camp',on:'bush',
  name:'Trapper Creek Lean-to',x:31540,z:13920,yaw:.36,r:18,
  text:'A spruce-bough lean-to tucked in dry bush above a beaver creek, stretching hoops hung on cedar rails and iron traps boiled clean in spruce bark.',
  buildings:[{id:'leanto',type:'leanto',x:-4,z:-3,a:.2,paint:0x5f4b38,seed:121,open:true}],
  props:[{id:'fire',type:'fire',x:1,z:2,a:0},{type:'hides',x:5,z:-2,a:-.4},{type:'trap',x:4,z:4,a:.3},{type:'woodpile',x:-7,z:2,a:.1},{type:'kettle',x:1,z:3,a:0}],
  paths:[[-4,-3,1,2,1.2],[1,2,1,16,1.2]],
  beasts:[{kind:'dog',x:-2,z:4,n:1}],
  finds:[{id:'trapoil',x:5,z:-1,y:.6,label:'Check the cedar stretching hoop',text:'A cured deer hide folded under dry bark and two steel snare wires coiled neat.',give:{hide:1,snare:2}}],
  people:[
   {id:'gideon',name:'Gideon Lachance',sex:'m',age:58,craft:'bush trapper',looks:'greased moosehide moccasins, grey beard stained with tea, quiet brown eyes',temper:'laconic',
    day:[[6,'fire','boils traps'],[11,'leanto','scrapes pelts'],[17,'fire','cooks meat'],[21,'home']],
    home:'leanto',
    trade:{sells:{snare:3,deadfall:4,furs:6,meat:2},buys:{pelt:6,hide:4,ammo:3}},
    lines:{
     hello:['Don’t touch the boiled traps with bare hands. Smell of pipe tobacco keeps a mink off the creek for three weeks.','Forty winters on South Shore creeks and the beavers still out-think half the trappers in Nipissing.','Got clean hides or wolf pelts? Lay them by the fire and we’ll talk fair.'],
     again:['Hoops are tight and the creek’s low. Quiet afternoon.','Lou found fresh wolf sign north toward Clover Hollow yesterday.'],
     evening:['Spruce fire dies to red coal fast. Good for roasting grouse, bad for lazy sleepers.'],
     rain:['Rain washes human scent off a trap-line better than snow does.'],
     winter:['Best prime fur comes out of January cold when the creek freezes to the stones.'],
     known:['You step light over dry twigs. Rare enough in someone wearing store boots.'],
     trouble:['Lower that barrel before I put a ball through your hat brim.','Keep walking out of our hollow.'],
     about:['My wife Lou reads creek mud better than a lawyer reads a deed.','That deadfall up north on the ridge? Some raccoon beat me twice so I left him a note.']
    }},
   {id:'lou',name:'Louisette Lachance',sex:'f',age:54,trade:'tracker and skinner',looks:'braided grey hair under wool cap, curved fleshing knife at her hip',temper:'dry',
    day:[[6,'leanto','stretches hides'],[11,'fire','tends kettle'],[16,'leanto','mends moccasins'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Mind the drying hoops, a fox skin tears if you brush it with a buckle.','Gideon speaks six words a day unless somebody brings up that smart raccoon on the east ridge.','Tea’s boiled in cedar water if you don’t mind pine needles in your tin.'],
     again:['Clean pelts take patience and a dull fleshing blade, not a sharp one.','Heard church bells clear across the woods Sunday from that huge empty chapel on the road.'],
     evening:['Owls start talking right after the kettle stops. Good company.'],
     rain:['A tight bough roof sheds water for three days before it finds the back of your neck.'],
     winter:['Frozen deer fat makes better boot grease than anything sold in Corvenne.'],
     known:['Good to see quiet company come through the spruces.'],
     trouble:['Put that gun down! We’ve got nothing here worth dying over!','Out of our camp right now!'],
     about:['Gideon pretends he hates town, yet he always brings me peppermint drops when he sells pelts in Pinefast.','Two prospectors south-west of here have been hammering iron rock loud enough to scare every deer for three miles.']
    }}
  ]
 },

 {id:'hematite-prospectors',size:'camp',kind:'Prospectors’ camp',on:'bush',
  name:'Red Seam Camp',x:27805,z:14390,yaw:6.15,r:18,
  text:'Rust-stained iron chips litter the moss beside a canvas wall-tent and a cedar lean-to. Wooden core boxes sit numbered in red chalk beside the cook-fire.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-3,a:.2,paint:0xb8ae98,seed:131,open:true},
   {id:'leanto',type:'leanto',x:5,z:-2,a:-.35,paint:0x66513c,seed:133,open:false}
  ],
  props:[{id:'fire',type:'fire',x:0,z:3,a:0},{type:'crates',x:4,z:4,a:.2},{type:'stones',x:-5,z:4,a:0},{type:'woodpile',x:-7,z:-1,a:.5}],
  paths:[[-4,-3,0,3,1.2],[5,-2,0,3,1.2],[0,3,0,16,1.2]],
  beasts:[],
  finds:[{id:'corebox',x:4,z:5,y:.5,label:'Open the numbered sample tray',text:'Three heavy chunks of red hematite ore and a brass magnifying lens wrapped in flannel.',give:{ore:3,gold:3}}],
  people:[
   {id:'barney',name:'Barney Tregoning',sex:'m',age:49,craft:'Cornish prospector',looks:'red iron dust in his creases, steel pick-hammer stuck in his belt, bright eyes',temper:'obsessive',
    day:[[6,'fire','examines samples'],[10,'tent','logs assays'],[16,'fire','cracks ore'],[21,'home']],
    home:'tent',
    trade:{sells:{wedge:3,tools:6,stone:1},buys:{ore:4,garnet:8,soapstone:5}},
    lines:{
     hello:['Look at the streak on that porcelain tile! Blood-red hematite, sixty percent iron if it’s an ounce!','Folks chase silver north while iron for ten railways sits right under our boots south of Pinefast!','Got garnet, iron ore or soapstone? Show me the grain before you name a price.'],
     again:['One more twenty-foot test trench and the Toronto syndicate will wire real drill money.','Hughie says we’re cracking gravel. Hughie said the same thing before Sudbury opened!'],
     evening:['Red rock looks black by firelight. Have to wait for honest sun to read the vein.'],
     rain:['Rain washes the dust off a rock face and shows every mineral seam clear as print.'],
     winter:['Frozen ground holds a timbered pit wall solid till spring. Best digging weather if your pick doesn’t snap.'],
     known:['Ah, somebody who doesn’t glaze over when I talk specific gravity!'],
     trouble:['Hands off our core trays! Put that iron down before I swing a four-pound rock hammer!','Back out of camp!'],
     about:['Sammy knows more about furnace assay than half the professors in Kingston, and his rice stew beats salt pork ten to one.','Hughie grumbles every hour on the hour, yet he swings a double-jack harder than any two men.']
    }},
   {id:'hugh',name:'Hughie McTavish',sex:'m',age:42,trade:'drill hand',looks:'split leather palms, broad shoulders, skeptical frown',temper:'sceptical',
    day:[[6,'leanto','sharpens bits'],[11,'fire','boils tea'],[15,'leanto','mends handles'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Forty feet of Shield granite and every morning Barney swears the main ore body is six inches deeper.','My hands are blistered from hammering star-drills into rock hard enough to spark an axe.','If you’ve got a dry plug of tobacco or news of a real wage job, speak up.'],
     again:['Still red rock, still no Toronto cheque. Least Sammy keeps the kettle full.','Don’t kick that crate of samples unless you want a two-hour lecture on iron percentages.'],
     evening:['Shoulders feel like I carried a locomotive up South Bay hill.'],
     rain:['Wet drill steel slips straight out of your mittens.'],
     winter:['Swore last February I’d never spend another winter sleeping under canvas. Yet here I am.'],
     known:['Nice to see a face that isn’t covered in red hematite dust.'],
     trouble:['Easy there! I swing an eight-pound sledge all day and my temper’s already short!','Take it down the trail!'],
     about:['Barney would prospect a churchyard wall if somebody told him there was a streak of copper in the mortar.','Sammy keeps this whole camp from starving or blowing itself up with damp powder.']
    }},
   {id:'sam',name:'Sammy Wu',sex:'m',age:31,trade:'assayer and camp cook',looks:'brass balance scales in a wooden box, neat wool vest, calm smile',temper:'calm',
    day:[[6,'fire','cooks porridge'],[10,'tent','weighs ore'],[16,'fire','stirs stew'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Good iron shows clean weight on the brass pan, no speeches required.','Barney brings hope, Hughie brings muscle, and I keep them fed and stop them losing the assay book.','Stew’s mild today because Hughie claimed last night’s pepper melted his tin spoon.'],
     again:['Weighed four more cores from the south ridge. Honest forty-eight percent iron, worth watching.','Watch the little brass weights on that crate, lose the grain weight and we’re guessing blind.'],
     evening:['Quiet dusk when the hammers finally stop ringing off the granite.'],
     rain:['Dry canvas over the scales first, dry firewood second, dry socks third.'],
     winter:['We brew hot ginger broth in January. Works better than whiskey when the frost hits thirty below.'],
     known:['Welcome back to Red Seam. Sit by the coals while the kettle’s warm.'],
     trouble:['Put that weapon down. There is only iron rock and beans here.','Step away from our tent!'],
     about:['Barney truly did find a rich iron lens three miles west once, then sold his share too early. He won’t make that mistake twice.','Hughie pretends he’s quitting every Friday and still wakes up first to sharpen the drills Saturday morning.']
    }}
  ]
 },

 {id:'escarpment-survey-fly',size:'camp',kind:'Surveyors’ fly-camp',on:'bush',
  name:'Granite Baseline Camp',x:26580,z:-14420,yaw:3.08,r:18,
  text:'A lone canvas A-tent pitched on high shield rock overlooking the northwest woods, red range-poles propped beside a brass tripod and a blackened coffee billy.',
  buildings:[{id:'tent',type:'tent',x:-3,z:-3,a:.15,paint:0xc2b9a2,seed:141,open:true}],
  props:[{id:'fire',type:'fire',x:1,z:3,a:0},{type:'telescope',x:5,z:1,a:-.4},{type:'crates',x:-5,z:3,a:.2},{type:'woodpile',x:6,z:-4,a:.3}],
  paths:[[-3,-3,1,3,1.2],[1,3,1,16,1.2]],
  beasts:[],
  finds:[{id:'stakes',x:5,z:3,y:.6,label:'Check the surveyor’s canvas haversack',text:'A folding brass pocket rule, two spare pencils and a stick of red timber-chalk.',give:{tools:1,gold:2}}],
  people:[
   {id:'paddy',name:'Fergal Tierney',sex:'m',age:30,trade:'fly-camp chainman',looks:'red bandana round his neck, scarred knuckles, grinning around a cold pipe',temper:'wry',
    day:[[6,'fire','boils coffee'],[10,'tent','checks hubs'],[16,'fire','patches boots'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Don’t lean on the red-and-white pole unless you want Chief Alistair firing us both from four miles away.','Two chainmen, one tent, ten thousand blackflies and a rock ridge that eats boot-soles for breakfast.','Climbed all the way up here for the view or carrying mail from the main post?'],
     again:['Still holding the baseline! Somebody in fancy boots came snooping round our witness stake two nights back.','Cyril’s sunburned down to his collarbones and still insists on reading trigonometry by candlelight.'],
     evening:['Sun sets red over Sturgeon Falls from up here. Worth half the blisters.'],
     rain:['Canvas leaks right over my left ear every storm. I’ve learned to sleep on my right side.'],
     winter:['Wait till winter winds hit this granite shelf! You have to weight the tent corners with fifty-pound boulders.'],
     known:['Good legs on you to climb back up this granite! Coffee’s hot if you’re brave.'],
     trouble:['Whoa now, put that away! We’re only carrying measuring chains!','Easy, friend!'],
     about:['Alistair’s fair as daylight, though he’d court-martial his own mother over a quarter-inch error.','Young Cyril’s from Ottawa and thought northern Ontario had streetcars every mile.']
    }},
   {id:'cyril',name:'Cyril Hawkes',sex:'m',age:22,trade:'rodman',days:[93,84],looks:'peeling sunburned nose, rolled trousers, notebook clipped to a board',temper:'earnest',
    day:[[7,'tent','cleans rod'],[11,'fire','eats biscuit'],[15,'tent','checks tables'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Hold the rod plumb, don’t sway, don’t swat deerflies while the chief sights! Easier said than done!','This ridge is nearly a hundred metres above Lake Nipissing. You can see half the province when the haze clears.','Excuse my nose, nobody told me granite reflects sun straight up under a hat brim.'],
     again:['Practising my chain-slope corrections while Fergal naps.','Did you pass the Corvenne road below? Feels a hundred miles away from up here.'],
     evening:['Stars come out huge on this ridge. Makes Ottawa look tiny.'],
     rain:['Kept the logbook dry inside my oilskin shirt while my trousers turned into sponges.'],
     winter:['Fergal says in January your ink freezes inside the nib mid-numeral. I think he’s teasing me.'],
     known:['Good to see you again! My nose stopped peeling yesterday, small victory.'],
     trouble:['Hey! Don’t point that near the level instrument!','Put it down, please!'],
     about:['Fergal knows every bush trick from Pembroke to North Bay. Saved me from stepping into a hornets’ nest Tuesday.','Some slick fellow in shiny boots came up here asking about our lot numbers two nights ago and nearly tripped over my tent rope.']
    }}
  ]
 },

 {id:'callander-painters',size:'camp',kind:'Painters’ island camp',on:'island',
  name:'Darling Point Easels',x:38970,z:3165,yaw:3.14,r:22,
  text:'Two wooden easels stand wedged into the pink granite of Darling Island overlooking Callander Bay, paint rags fluttering beside a striped canvas tent and a red cedar canoe.',
  buildings:[{id:'tent',type:'tent',x:-4,z:-3,a:.2,paint:0xd4cbb4,seed:151,open:true}],
  props:[{id:'easel1',type:'easel',x:4,z:3,a:-.3},{id:'easel2',type:'easel',x:-4,z:4,a:.4},{type:'crates',x:-2,z:1,a:.2},{type:'lantern',x:3,z:0,a:0},{type:'canoe',x:2,z:13,a:.2},{id:'fire',type:'fire',x:1,z:-1,a:0},{id:'bench',type:'bench',x:5,z:-2,a:-.2}],
  paths:[[-4,-3,4,3,2.8],[1,-2,2,15,2.4]],
  beasts:[],
  finds:[{id:'paintbox',x:-5,z:6,y:.6,label:'Check the tin paintbox',text:'A tube of cobalt blue, a clean linen rag and two silver coins sealed in wax inside the lid for ferry fare.',give:{cloth:1,gold:3}}],
  people:[
   {id:'claude',name:'Claude Beaulieu',sex:'m',age:37,trade:'watercolourist',looks:'cobalt smudge on his cheek, loose linen smock, straw hat tilted back',temper:'ardent',
    day:[[6,'easel1','paints dawn light'],[11,'easel1','washes skies'],[16,'fire','boils tea'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Tell Vernon: is Callander Bay Prussian blue or raw umber in shadow? Use your eyes, câlisse, not a textbook!','A drowned volcano five hundred million years old, and all Bellsound wants to do is stack lumber beside it!','Step back two paces so you don’t cast a shadow across my wet sky wash!'],
     again:['The light changes every seven minutes on this lake. Drives a man half mad and keeps him painting till dusk.','If you visit Sunshade Cove, please don’t mention charcoal sketches to a man with a walrus moustache.'],
     evening:['Gold on the volcanic rock and violet on the bay! Vernon can keep his muddy brown oils!'],
     rain:['Watercolourists secretly love drizzle. Softens every hard line on the horizon.'],
     winter:['One winter I’m coming back in a fur coat to paint the purple snow shadows on this island.'],
     known:['Ah, a traveller with an honest eye! Tell me that pine silhouette isn’t pure drama.'],
     trouble:['Good lord, put that away before you splatter vermilion on my best paper!','Off our island!'],
     about:['Vernon takes four days to paint one rock and still misses the wind on the water.','A certain lady from Sunshade Cove rowed near this shore Tuesday to admire my sketches. Very appreciative patron of the arts.']
    }},
   {id:'vernon',name:'Vernon Phipps',sex:'m',age:45,trade:'oil landscapist',looks:'trimmed beard, velveteen jacket spattered with ochre, brass palette knife',temper:'pedantic',
    day:[[7,'easel2','mixes linseed'],[11,'easel2','layers oils'],[16,'bench','sketches pines'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Watercolour is tinted impatience! True Nipissing granite demands thick oil pigment and proper discipline.','Claude nearly tipped our canoe yesterday gesturing at a cloud. Man has no centre of gravity.','Mind the turpentine jar beside my camp-stool; smells awful on wool.'],
     again:['Still building the underpainting on that headland pine. Nature does not hurry and neither do I.','Do you suppose the boatyard across the point sells fresh linseed oil?'],
     evening:['Long shadows reveal the true architecture of the crater bay.'],
     rain:['Wet canvas repels oil paint like a duck’s back. Infuriating climate!'],
     winter:['Winter light is admirable, provided one paints from behind a heated parlour window.'],
     known:['At last, someone who views a canvas from the proper six-foot distance.'],
     trouble:['Put down that firearm! Do you know what sable brushes cost in Toronto?','Leave this rock at once!'],
     about:['Claude’s romantic sketches are going to land him in trouble with a retired solicitor one of these days.','Sylvie over at Callander Point mended our torn tent fly in ten minutes flat. Splendid woman.']
    }}
  ]
 },

 {id:'booth-cutters-camp',size:'camp',kind:'Loggers’ salvage camp',on:'bush',
  name:'Windfall Timber Camp',x:42440,z:1780,yaw:2.36,r:18,
  text:'A big canvas logging tent and cedar lean-to sit amid wind-thrown white pine in the east hills, stacked timber cribs smelling of fresh resin and stove smoke.',
  buildings:[
   {id:'bigtent',type:'bigtent',x:-4,z:-4,a:.15,paint:0xb5ac98,seed:161,open:true},
   {id:'leanto',type:'leanto',x:6,z:-2,a:-.4,paint:0x66523e,seed:163,open:false}
  ],
  props:[{id:'fire',type:'fire',x:0,z:2,a:0},{type:'kettle',x:0,z:3,a:0},{id:'woodpile',type:'woodpile',x:-5,z:4,a:.2},{id:'sawhorse',type:'sawhorse',x:5,z:4,a:-.3},{id:'grindstone',type:'grindstone',x:6,z:1,a:0},{type:'crates',x:-4,z:1,a:.1},{type:'lantern',x:2,z:7,a:0}],
  paths:[[-5,3,6,3,3.2],[0,-4,0,15,2.6]],
  beasts:[],
  finds:[{id:'sawset',x:5,z:6,y:.6,label:'Inspect the crosscut filer’s stump',text:'A steel saw-set, two iron wedges and a chunk of pine spruce-gum.',give:{wedge:2,gum:2}}],
  people:[
   {id:'kalevi',name:'Kalevi Nieminen',sex:'m',age:40,trade:'Finnish faller',looks:'broad shoulders, wool shirt rolled to elbows, double-bit axe honed bright',temper:'steady',
    day:[[6,[2,2],'boils black coffee'],[11,'sawhorse','wedges double-bit'],[15,'leanto','checks timber tally'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Wind felled sixty good white pines last fall. Better we buck them clean than feed beetles and fire.','Watch the south skid pile. Four toughs dragged branded cedar from Callum’s mill past here last night.','Keep your whetstone wet and your bevel thin, or a Booth white pine will laugh at your shoulders.'],
     again:['Another twelve logs bucked straight and peeled before noon.','If Callum’s hunting his stolen cedar bolts, tell him the tracks run south-east off our stack.'],
     evening:['Good pine fire dries wet wool socks in twenty minutes.'],
     rain:['Wet bark peels easy, wet axe-handle slips. Wrap it in friction tape.'],
     winter:['Real cutting starts when the snow packs two feet deep and swamps hold a sleigh.'],
     known:['Steady hands. Welcome at our fire anytime.'],
     trouble:['Put down that gun. Four loggers with double-bit axes don’t run far.','Step back into the trees.'],
     about:['Pat makes enough noise for a whole camp, which keeps the bears away.','Young Joe burns every second pot of beans and still grins through the smoke.']
    }},
   {id:'pat',name:'Pat McGinty',sex:'m',age:35,trade:'swamping boss',looks:'bright red suspenders, battered felt hat, booming laugh',temper:'loud',
    day:[[6,'sawhorse','files crosscut teeth'],[11,[-2,2],'eats salt pork'],[15,'woodpile','stacks pine bolts'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Step lively or get caught under a rolling butt-log! We’re clearing ten chains of windfall before Friday!','Those four scoundrels who crept past our stack last night weren’t Booth’s men. Had rifles and no cant-hooks!','Got news from Bellsound? Did the hotel finally fix its billiard table?'],
     again:['Still swamping brush! Swear every spruce limb in Nipissing grows backwards just to catch my hat.','Tell Callum down at the shingle mill we didn’t touch his branded cedar. Those armed rats dragged it south!'],
     evening:['Give me a tin plate of salt pork and a dry spruce mattress and I’ll sleep through thunder.'],
     rain:['Rain turns clay skid-trails into greased toboggan runs. Fun for nobody except the horses.'],
     winter:['Forty men in one bunkhouse singing till ten o’clock! Now that’s winter logging!'],
     known:['Ha! Look who’s back in the east hills! Grab a mug before Joe drinks it all!'],
     trouble:['Put that peashooter away before I wrap a logging chain round your ankles!','Out of camp!'],
     about:['Kalevi drops a hundred-foot pine right onto a wooden peg without cracking the peg. Best faller on this shore.','Émery talks sweeter to his horses than he ever did to a girl in Callander.']
    }},
   {id:'emery',name:'Émery Desjardins',sex:'m',age:29,trade:'log teamster',looks:'leather gauntlets, brass horseshoe pin on his cap, cheerful eyes',temper:'cheerful',
    day:[[6,'woodpile','greases log chains'],[11,[2,4],'splits camp kindling'],[15,[-4,-1],'mends leather harness'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Good road out of these hills once you know which granite ledges don’t snap a sleigh runner.','Saw four armed strangers dragging cedar bolts south at dusk. Kept my head down and my harness quiet.','Watch the grindstone crank, the pin works loose if you spin it fast.'],
     again:['Harness is greased and every chain link checked. Ready for the morning drag.','Pat’s already bet me two shillings he can buck three logs faster than Kalevi. Easy money for me.'],
     evening:['Nothing smells sweeter after ten hours in the brush than woodsmoke and frying bacon.'],
     rain:['Oilskin keeps your shoulders dry and funnels the whole storm straight into your boots.'],
     winter:['Icing the haul-tracks at three in the morning is cold work, then one pair of horses pulls ten tons easy.'],
     known:['Good to see a friendly coat in the bush!'],
     trouble:['Whoa, easy! No shooting near the tent!','Lower that steel before you scratch my double-bit!'],
     about:['Kalevi taught me how to notch a leaning pine so it never barber-chairs. Saved my hide twice.','Boy Joe eats half the camp’s molasses when Pat isn’t looking.']
    }},
   {id:'boy-joe',name:'Joe Belcourt',sex:'m',age:18,trade:'camp cookee',looks:'flour-streaked trousers, oversized apron, permanently hungry grin',temper:'hungry',
    day:[[6,[-2,4],'hauls kettle water'],[11,[0,5],'stirs bean pot'],[15,[4,2],'whittles pine pegs'],[21,'home']],
    home:'bigtent',
    lines:{
     hello:['Beans are hot, tea’s black as tar, and if Pat says one more word about burnt crust he can cook tomorrow!','I split stovewood, haul water, wash twelve tin plates and still have to dodge Pat’s boots every morning.','Got any maple sugar? I’d trade half a loaf of fresh bannock for a real sweet chunk!'],
     again:['Potato sack’s nearly empty again. These three eat like a pack of moose!','Next winter I’m graduating from cookee to real sawyer, watch me.'],
     evening:['Last kettle scrubbed with creek sand. My arms feel like noodles.'],
     rain:['Trying to keep damp poplar burning in a downpour is my personal purgatory.'],
     winter:['At least in winter the pork barrel stays frozen solid without turning green.'],
     known:['Hey! Saved you the unburnt corner of the bannock!'],
     trouble:['Hey! Don’t shoot the cookee, I haven’t even finished supper!','Put that away!'],
     about:['Kalevi always slips me extra bacon grease for the skillet so nothing sticks.','Émery’s teaching me how to whistle proper French songs while peeling spuds.']
    }}
  ]
 },

 {id:'italian-navvy-camp',size:'camp',kind:'Railway navvy camp',on:'road',
  name:'Culvert Nine Camp',x:36000,z:-7525,yaw:-.47,r:20,
  text:'Two patched canvas tents and a timber cook-shelter crowd beside the railway grade, an iron polenta kettle steaming over birch coals while stone culvert blocks stand stacked neat.',
  buildings:[
   {id:'tent1',type:'tent',x:-6,z:-3,a:.2,paint:0xb9ae97,seed:171,open:true},
   {id:'tent2',type:'tent',x:6,z:-3,a:-.25,paint:0xa89f8d,seed:173,open:false},
   {id:'leanto',type:'leanto',x:0,z:-9,a:0,paint:0x685440,seed:175,open:false}
  ],
  props:[{id:'fire',type:'fire',x:0,z:2,a:0},{type:'kettle',x:0,z:3,a:0},{type:'crates',x:-5,z:4,a:.2},{type:'barrels',x:5,z:4,a:0},{id:'bench1',type:'bench',x:3,z:5,a:-.3},{type:'woodpile',x:-5,z:7,a:.3},{type:'lantern',x:2,z:9,a:0}],
  paths:[[-6,3,6,3,3.4],[0,-8,0,17,2.8]],
  beasts:[],
  finds:[{id:'trowel',x:-6,z:5,y:.6,label:'Check the mason’s lime crate',text:'A clean steel pointing trowel, a wedge of dressed stone and three loose coins from a pay envelope.',give:{stone:2,tools:1,gold:3}}],
  people:[
   {id:'marco',name:'Bruno Rinaldi',sex:'m',age:38,trade:'culvert mason',looks:'stone-dust in his moustache, leather apron, heavy mason’s hammer at his belt',temper:'proud',
    day:[[6,'bench1','checks plumb line'],[11,[-2,2],'eats hot polenta'],[15,'tent1','dresses granite'],[21,'home']],
    home:'tent1',
    lines:{
     hello:['Look at Culvert Nine! Cut Nipissing granite, zero slack. That arch will stand when locomotives rust to dust!','My cousin Enzo at Mile 114 brags about steel rails. Without my stone culverts, they wash away every April!','Step clear of the cut stone stack, fresh granite edges slice straight through boot leather.'],
     again:['Mortar’s setting clean today. Good lime from Callander makes all the difference.','Saw that flashy Larocque boy strut past twice carrying red-painted survey stakes. Smelled crooked from fifty paces!'],
     evening:['Hammer’s down, polenta’s hot, and Giovanni’s warming up his voice. Fine evening.'],
     rain:['Too much rain washes wet lime straight out of the joints. Cover the arch with canvas!'],
     winter:['When frost locks the mortar tub we lay iron ties or head south till April.'],
     known:['Ah, a friend who knows real stonework from a pile of cobbles! Sit by Carlo’s kettle.'],
     trouble:['Put that gun down before five Italian track-masons introduce you to dressed granite!','Out onto the road!'],
     about:['Carlo cooks polenta so good even the Irish track-walkers wander over with tin spoons.','Young Pietro misses Calabria every rainy night, so Giovanni sings till the boy laughs.']
    }},
   {id:'giovanni',name:'Giovanni Russo',sex:'m',age:29,trade:'barrowman',looks:'striped cotton shirt, rolled sleeves, bright tenor smile',temper:'musical',
    day:[[6,'tent2','greases barrow'],[11,[2,2],'sings by kettle'],[15,'bench1','loads cut stone'],[21,'home']],
    home:'tent2',
    lines:{
     hello:['Two hundred barrows of crushed granite before noon and my lungs still hold a high C! Try that on salt pork!','When the evening train whistles past Corvenne we sing louder than the steam valve!','Need a hand lifting something heavy or just stopping for Carlo’s yellow polenta?'],
     again:['Wheel’s oiled and the mud planks are straight. Best morning all week.','Dante swears my singing cracks the limestone faster than his sledge.'],
     evening:['Fire’s bright, moon’s up over the pines! Who wants an opera chorus out here in the bush?'],
     rain:['Rain on a canvas tent keeps three-four waltz time if you listen right.'],
     winter:['Two more paydays and I buy a warm sheepskin coat before the November wind hits North Bay.'],
     known:['Benvenuto! Sit down, Carlo saved the crisp bottom crust of the polenta!'],
     trouble:['Hey! No weapons at our supper fire! Put it away!','Leave camp right now!'],
     about:['Bruno’s grandfather built stone bridges in Tuscany. Man sees straight lines in rough rock nobody else sees.','Lorenzo down at Sunshade Cove came off the same railway gang five years ago and now grows the best garlic in Ontario.']
    }},
   {id:'dante',name:'Dante Conti',sex:'m',age:33,trade:'stone-breaker',looks:'thick leather wrist-wraps, granite chips in his hair, dry half-smile',temper:'dry',
    day:[[6,'tent1','checks wedges'],[11,[5,5],'drinks cold water'],[15,'tent2','splits granite'],[21,'home']],
    home:'tent1',
    lines:{
     hello:['Nipissing granite is twice as stubborn as alpine rock and pays half a dollar more a day. Fair bargain.','Watch your shins near the splitting wedges; a sharp stone chip travels faster than a slingshot.','Giovanni sings, Bruno lectures, Carlo stirs, and I break boulders in peace.'],
     again:['Twelve clean capstones squared before lunch. Not a single hairline crack.','Pietro’s finally learning how to swing a hammer without stinging his own thumbs.'],
     evening:['Hands feel like oak planks after ten hours on iron wedges.'],
     rain:['Wet rock shows natural seams clear as ink lines. Easiest splitting weather there is.'],
     winter:['Cold steel snaps if you hit it crooked in frost.'],
     known:['Good quiet visitor. Have a seat on the timber bench.'],
     trouble:['Put that iron down before I throw a three-pound wedge at your boots.','Keep walking down the grade.'],
     about:['Bruno’s proud of Culvert Nine as if it were the bridge in Florence. Truth is, it’s damn fine work.','Carlo hides dried red peppers in his coat pocket like smuggled gold.']
    }},
   {id:'pietro',name:'Pietro Gallo',sex:'m',age:21,trade:'water boy and mason’s helper',looks:'oversized wool cap, tin water-yoke, wistful dark eyes',temper:'homesick',
    day:[[6,[-2,4],'hauls creek water'],[11,'bench1','mixes lime mortar'],[16,[-2,4],'helps Carlo'],[21,'home']],
    home:'tent2',
    lines:{
     hello:['Fresh creek water out of the cedar pail! Cold enough to make your teeth ring.','First summer in Canada. Nobody home believed trees run five hundred miles without one olive grove.','Bruno’s teaching me how to dress a keystone corner once my mortar mixing stops coming out lumpy.'],
     again:['Hauled fourteen buckets from the spring since sunrise. My shoulders are getting wide as Dante’s!','Sent half my July pay home through the Corvenne post office yesterday.'],
     evening:['Fireflies in the northern bush look just like summer lamps back in my village.'],
     rain:['At least when it rains nobody yells for water buckets every five minutes.'],
     winter:['Everyone tells me the whole lake freezes thick enough to drive horses on. I’ll believe it when I walk on it.'],
     known:['Hey, good to see you back! Want a clean dipper from the shaded pail?'],
     trouble:['Whoa! Please don’t shoot! I’m only carrying water!','Bruno! Help!'],
     about:['Giovanni sings the old hometown songs after supper whenever I get quiet. Good friend.','Lorenzo down by the beach sent us a whole crate of red tomatoes last Sunday. Made Carlo cry!']
    }},
   {id:'carlo',name:'Carlo Ferri',sex:'m',age:45,craft:'gang cook',looks:'checked neckerchief, heavy wooden stirring paddle, warm jovial belly',temper:'jovial',
    day:[[6,'fire','stirs polenta kettle'],[11,'fire','ladles bean stew'],[16,'fire','bakes hearth bread'],[21,'home']],
    home:'leanto',
    trade:{sells:{stew:3,bannock:2,peasoup:2,sprucebeer:2},buys:{meat:2,berries:2,grain:2}},
    lines:{
     hello:['Stir forty minutes straight with a maple paddle, no lumps, plenty of salt! That’s real polenta, not railway gruel!','Hungry off the Corvenne road? For three coins I’ll fill your bowl with stew that makes you forget blackflies exist.','Sit on the bench and eat slow. Men who wolf their dinner drop stones on their toes!'],
     again:['Kettle’s bubbling and the garlic’s sweating in pork fat. Smell that? Pure civilisation!','Bring me grain or fresh game meat and I’ll trade hotter food than any hotel in town.'],
     evening:['Five full bellies and an empty iron pot. Best applause a cook ever gets.'],
     rain:['Built my cedar cook-roof wide so not one raindrop falls in my gravy!'],
     winter:['Hot cornmeal and thick bean soup keep track-men swinging picks at twenty below.'],
     known:['Aha! My favourite customer off the grade! Come taste the fresh batch!'],
     trouble:['Hey! Put that away before I ladle boiling polenta down your collar!','Out of my kitchen!'],
     about:['Lorenzo Ferraro sends us fresh basil and tomatoes from Sunshade Cove. Only man in Nipissing who understands real seasoning.','Bruno talks tough, yet he always lets young Pietro take the first spoonful.']
    }}
  ]
 },

 {id:'rankin-fish-camp',size:'camp',kind:'Island fishermen’s camp',on:'island',
  name:'Rankin Gill-Net Camp',x:26280,z:-820,yaw:-2.36,r:24,
  text:'An overturned pointer-boat propped on timber blocks beside a cedar lean-to shelters three gill-net fishermen on Rankin Island, whitefish drying over birch smoke on slatted racks.',
  buildings:[{id:'leanto',type:'leanto',x:-4,z:-3,a:.2,paint:0x605242,seed:181,open:true}],
  props:[{type:'rowboat',x:5,z:-2,a:-.4},{id:'rack1',type:'fishrack',x:4,z:4,a:.2},{id:'nets1',type:'nets',x:-4,z:4,a:-.3},{id:'barrels1',type:'barrels',x:1,z:-4,a:0},{type:'crates',x:-2,z:6,a:.2},{type:'lantern',x:2,z:7,a:0},{id:'fire',type:'fire',x:0,z:2,a:0},{type:'canoe',x:0,z:15,a:.1}],
  paths:[[-5,3,5,3,3.2],[0,-3,0,17,2.8]],
  beasts:[],
  finds:[{id:'floats',x:-5,z:5,y:.6,label:'Check the cedar net-float basket',text:'A bundle of tarred linen net-twine, two smoked whitefish wrapped in birchbark and three silver coins.',give:{whitefish:2,gold:3}}],
  people:[
   {id:'mika',name:'Mika Virtanen',sex:'m',age:47,craft:'gill-net fisherman',looks:'oilskin apron, salt-bleached hands, knitted wool cap, blunt gaze',temper:'blunt',
    day:[[5,'barrels1','checks barrels'],[9,'nets1','mends gill-nets'],[15,'barrels1','packs whitefish'],[21,'home']],
    home:'leanto',
    trade:{sells:{whitefish:3,fish:2,spitfish:2},buys:{wood:1,oil:3,cloth:3}},
    lines:{
     hello:['Best whitefish shoals on the east lake sit off Rankin reef. Just need clean salt barrels before the sun cooks them!','Overturned pointer keeps the west gale off our blankets better than half the roofs in town.','Want fresh or smoked whitefish? Paid cash, no IOUs from steamer brokers.'],
     again:['Three hundred pounds pulled before six o’clock and the steam tug still hasn’t cleared the Manitous.','Watch the cork floats on the drying line, don’t tangle the lead weights with your boot.'],
     evening:['Lake drops calm right before dark. Best hour to set twenty fathoms of linen net.'],
     rain:['Fishermen are wet from the knees down by seven anyway. Rain just washes the scales off.'],
     winter:['We fish through three-foot ice right off this rock with a cedar jigger-board. Hard work, clean fish.'],
     known:['Good sailor to make Rankin reef without scraping paint. Come warm by the smoke-fire.'],
     trouble:['Put that gun down on my rock before I dump you in twenty feet of cold water!','Back into your boat!'],
     about:['My nephew Ilmari pulls twice his weight on the oars and talks half as much as a rock.','Olaf smokes whitefish slow over green birch till it tastes like lake butter.']
    }},
   {id:'ilmari',name:'Ilmari Virtanen',sex:'m',age:24,trade:'net hauler',looks:'broad wrists, wet canvas cuffs, quiet focused stare',temper:'terse',
    day:[[5,'nets1','coils lead-line'],[11,'fire','roasts whitefish'],[15,'nets1','patches mesh'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Shoal runs thirty yards west of the point. Keep clear with a deep keel.','Pulled forty big whitefish and two stubborn pike before breakfast. Hands smell like Nipissing till October.','Step over the net twine, not on it.'],
     again:['Three torn meshes left to tie. Then we haul again at dawn.','Sturgeon tore straight through my south panel yesterday like wet paper.'],
     evening:['Wind’s dropping. Good set tonight.'],
     rain:['Oilskin holds, oars slip. Keep rowing.'],
     winter:['Ice fishing hurts the fingers less than November spray.'],
     known:['Steady boat-handling coming in off the chop.'],
     trouble:['Put it away. Not on this island.','Get back to your boat.'],
     about:['Uncle Mika won’t sell a single soft fish to the steamer. Pride keeps us poor and respected.','Olaf’s smoke-barrel never goes out from May to October.']
    }},
   {id:'olaf',name:'Olaf Lind',sex:'m',age:53,trade:'fish smoker',looks:'grey wool sweater smelling of birch smoke, weathered grin, knife on a lanyard',temper:'gruff',
    day:[[6,'rack1','feeds birch chips'],[11,'rack1','salts fillets'],[16,'rack1','tends smoke racks'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Never use pine to smoke whitefish unless you want it tasting like turpentine! Clean white birch and alder only.','If we don’t get salt credit from Boomhead soon, Mika’s going to chew straight through an oar blade.','Taste a strip off the cooling rack if your hands are clean.'],
     again:['Smoke’s thin and blue today. Perfect colour on the bellies.','Steamer whistle echoed off Great Manitou an hour back, then went right past us toward Corvenne!'],
     evening:['Bank the birch embers low so the fish finishes slow till midnight.'],
     rain:['Canvas hood over the rack keeps rain off the cured skins.'],
     winter:['Smoked whitefish packed in birchbark lasts all winter in a cold shed.'],
     known:['You’ve got an honest nose for good smoked fish.'],
     trouble:['Get off our camp before I swing a splitting gaff at your elbow!','Holster that gun before you punch a hole in my gill-net!'],
     about:['Mika’s tough as cured sturgeon, though he’s got a fair heart when a neighbour’s in a jam.','Ilmari’s going to own his own gas-launch one day if he stops snapping oars on big pike.']
    }}
  ],
  jobs:[
   {id:'rankin-fish-camp.western-salt',giver:'mika',title:'Across the Narrows for Salt',kind:'delivery',
    offer:'The steam tug bypassed Rankin Island and I’ve got three hundred pounds of whitefish that’ll spoil without salt barrels and a credit stamp from the timber depot at Boomhead. Carry this keg of smoked whitefish south, eight miles by water, to Aino Salonen at Boomhead, get Harold Vance’s supply chit, and bring back two sticks of clean birch wood for Olaf’s racks.',
    ask:'Carry whitefish across to Boomhead',
    steps:[
     {do:'carry',parcel:'a keg of smoked Rankin whitefish',to:'boomhead.aino',text:'Aino Salonen wipes her hands on her apron and sniffs the keg approvingly. "Clean birch smoke, not a hint of pine pitch! Tell Mika Virtanen my river-drivers will finish this keg before Friday. Harold’s right over in the timber office with your salt-barrel chit."',log:'Delivered Mika’s smoked whitefish to Boomhead.'},
     {do:'ask',who:'boomhead.harold',text:'Harold Vance stamps the blue depot receipt with a crisp thump. "Salt barrels go out on tomorrow’s launch for Rankin Island, charged against Boomhead’s mess account. Give Mika my regards."',log:'Secured the salt-barrel shipment chit from Harold Vance at Boomhead.'},
     {do:'bring',good:'wood',n:2,to:'rankin-fish-camp.mika',text:'Mika pockets the stamped Boomhead chit and hefts the clean wood onto Olaf’s pile. "Saved our whole July catch! Take this coin and a full parcel of smoked fillets for the crossing."',log:'Returned to Rankin Island with Boomhead’s salt chit and clean birch wood.'}
    ],
    reward:{gold:34,whitefish:4},after:'Salt barrels landed right on time and the Boomhead cookhouse ordered ten more kegs. You earned every coin.'}
  ]
 },

 {id:'moving-family-camp',size:'camp',kind:'Settlers on the move',on:'road',
  name:'Broken-Wheel Camp',x:29875,z:11675,yaw:2.31,r:20,
  text:'A loaded settler’s box-wagon tilted on cedar chocks beside the Pinefast road, a patched canvas tent pitched under the birches while a milk cow grazes on a picket rope.',
  buildings:[{id:'tent',type:'tent',x:-4,z:-4,a:.2,paint:0xc7bea9,seed:191,open:true}],
  props:[{type:'cart',x:5,z:2,a:-.3},{type:'crates',x:2,z:-4,a:.1},{id:'fire',type:'fire',x:0,z:3,a:0},{type:'washing',x:-6,z:3,a:.3},{type:'bench',x:-2,z:6,a:0}],
  paths:[[-4,-4,0,3,1.2],[0,3,0,16,1.5]],
  beasts:[{kind:'cow',x:7,z:-5,n:1},{kind:'hen',x:-6,z:-1,n:4}],
  finds:[{id:'wheelpin',x:6,z:3,y:.5,label:'Check the wagon toolbox',text:'A spare iron linchpin, a half-tin of axle grease and two maple oatcakes wrapped in waxed paper.',give:{peg:3,oatcakes:2}}],
  people:[
   {id:'caleb',name:'Caleb Henderson',sex:'m',age:39,trade:'homesteading father',looks:'greased elbows, worried brow, splintered oak spoke in his hand',temper:'worried',
    day:[[6,'tent','inspects wheel'],[11,'fire','eats soup'],[15,'tent','carves spoke'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Hit a buried granite ledge two miles south of Pinefast and cracked three rear spokes clean through!','Forty miles from Bracebridge with a cow, four hens and half a stove, stalled ten miles short of our lot!','Got a straight piece of seasoned oak or know a decent wheelwright up this road?'],
     again:['Whittled two temporary pegs out of dry birch, just hoping they hold till Mikko Kallio’s forge up at Clover Hollow.','Claire’s keeping everyone cheerful while I swear under my breath at Ontario granite.'],
     evening:['Wagon’s chocked tight and the cow’s milked. One more night under canvas won’t kill us.'],
     rain:['Canvas over the feather mattress first! Let the plow rust if it wants, nobody sleeps on wet ticking!'],
     winter:['We need four log walls and a tight roof up before November snow hits or it’s going to be a very long winter.'],
     known:['Good to see a friendly face on a strange road. Tell us how the soil looks up by Callander!'],
     trouble:['Whoa! There are children in that tent! Put your gun away right now!','Leave my family alone!'],
     about:['Claire hasn’t complained once since the wheel cracked. Worth ten men in a tight spot.','Young Benny already caught two garter snakes and tried to put them in the hen crate.']
    }},
   {id:'claire',name:'Claire Henderson',sex:'f',age:36,trade:'homesteading mother',looks:'pinned braid, cotton apron dusted with oat flour, steady warm eyes',temper:'resolute',
    day:[[6,'fire','milks cow'],[10,'tent','airs quilts'],[16,'fire','cooks bannock'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Mind the laundry rope! A snapped axle never stops children from finding every mud puddle in Nipissing.','Fresh milk straight from the pail if you’ve walked far. We’ve got more than four people can drink before sunset.','Caleb’s taking the cracked wheel hard, though a day’s rest did our poor cow wonders.'],
     again:['Bannock’s browning in the skillet and Maggie’s keeping Benny out of the creek. Almost feels like home already.','Is it true there’s a real one-room schoolhouse up at Clover Hollow? Maggie’s desperate to get back to her readers.'],
     evening:['Children washed, fire banked, crickets singing. Good country we’re moving into.'],
     rain:['We stretched the wagon tarp right over the cook-fire on four poles. Dry enough to boil tea!'],
     winter:['We brought six jars of apple butter and a whole sack of seed potatoes wrapped in wool blankets.'],
     known:['Bless you for stopping by! Travellers bring the best news on a lonely stretch.'],
     trouble:['Step away from my children right now! I’ve got Caleb’s shotgun right inside the wagon box!','Put that weapon down right now! There are children behind this wagon!'],
     about:['Maggie’s fourteen going on forty, keeping track of every hen and tin cup we own.','Benny thinks sleeping in a tent beside the road is the greatest adventure since Robinson Crusoe.']
    }},
   {id:'maggie',name:'Maggie Henderson',sex:'f',age:14,trade:'eldest daughter',looks:'pigtails tied with twine, tin pail in hand, sharp watchful eyes',temper:'sharp',
    day:[[7,'tent','feeds hens'],[11,'fire','reads primer'],[15,'tent','watches Benny'],[20,'home']],
    home:'tent',
    lines:{
     hello:['Keep that speckled hen crated! She already bolted a quarter-mile down the Nipissing road at dawn!','Papa says our new farm has real white pines twice as tall as our old barn in Muskoka.','Are there really bears on this road or is Benny just trying to scare himself?'],
     again:['Finished reading my geography book twice while waiting on the wheel. Wish we had a map of Lake Nipissing!','Tell Miss MacIntyre at Clover Hollow I’m coming to school as soon as Papa builds the roof!'],
     evening:['Loons sound way louder up here than they did south of Huntsville.'],
     rain:['At least rain keeps the dust off the butter crock.'],
     winter:['Benny wants snowshoes for Christmas so he can walk over the fence tops.'],
     known:['Hey! Did you pass any other kids on the road north?'],
     trouble:['Papa! Mama! Somebody’s got a gun!','Get away from our wagon!'],
     about:['Mama can cook a full supper on three green sticks and never burn a single oatcake.','Benny named the milk cow Queen Victoria and gets mad when Papa just calls her Bossy.']
    }},
   {id:'benny',name:'Benny Henderson',sex:'m',age:11,trade:'youngest son',looks:'rolled trouser cuffs, frog jar under one arm, wide curious eyes',temper:'curious',
    day:[[7,'fire','hunts frogs'],[12,'tent','whittles stick'],[16,'fire','collects twigs'],[20,'home']],
    home:'tent',
    lines:{
     hello:['Want to see the biggest green bullfrog south of Pinefast? Maggie won’t let me keep him in the flour barrel!','Have you ever ridden on a steamboat? Papa says the Nipissing boats have whistles you can hear five miles away!','Our wheel broke right when we hit the big bump, went CRACK like a rifle shot!'],
     again:['Counted fourteen chipmunks behind the tent! One stole half my biscuit right off my knee!','Bet I can skip a flat stone seven times if we camp near the bay tomorrow.'],
     evening:['I’m staying awake to see an owl tonight. Maggie bets I’ll snore before eight.'],
     rain:['Mud puddles are the best part of travelling by wagon!'],
     winter:['Gonna build a snow fort right beside our new cabin with real loopholes!'],
     known:['Hey, you’re back! Did you see any moose tracks up the road?'],
     trouble:['Whoa! Put that away! Papa!','Don’t hurt our cow!'],
     about:['Maggie acts so bossy, yet she gave me her warm wool scarf when the mist came up last night.','Papa says I’m chief firewood gatherer until the axle’s fixed.']
    }}
  ]
 },

 {id:'hiding-bookkeeper',household:{size:'post',why:'he is hiding and keeps nobody by him'},size:'camp',kind:'Hidden island camp',on:'island',
  name:'Cedar Cove Hideout',x:27625,z:12000,yaw:-1.05,r:22,
  text:'Deep in the cedars of a quiet South Bay island, a nervous stranger in a dusty wool waistcoat shelters beneath an overturned canoe and a hasty bough lean-to, clutching a locked leather satchel.',
  buildings:[{id:'leanto',type:'leanto',x:-4,z:-3,a:.25,paint:0x58493b,seed:201,open:true}],
  props:[{type:'canoe',x:4,z:-1,a:-.4},{type:'crates',x:-3,z:3,a:.1},{id:'fire',type:'fire',x:1,z:2,a:0},{type:'lantern',x:-2,z:-1,a:0}],
  paths:[[-4,-3,1,2,1.1],[1,2,1,18,1.2]],
  beasts:[],
  finds:[{id:'ledgerpage',x:-3,z:4,y:.5,label:'Inspect the charred ledger corner beside the fire',text:'Half-burned Toronto bank bond paper bearing an altered signature and a Corvenne railway timetable circled at 1:30 a.m.',give:{ink:1,gold:2}}],
  people:[
   {id:'edwin',name:'Edwin Pym',sex:'m',age:34,trade:'hiding bank clerk',looks:'dusty city wool waistcoat, broken collar-stud, ink-stained trembling fingers',temper:'jittery',
    day:[[6,'leanto','scans the water'],[11,'fire','eats cold biscuit'],[16,'leanto','guards satchel'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Good heavens, don’t creep through cedar brush like that! Nearly stopped my heart! You aren’t a Pinkerton, are you?','I am merely... taking an extended botanical holiday on South Bay. Completely normal to camp in a waistcoat!','Keep your voice down! Sound carries across this bay like a megaphone.'],
     again:['Did the ferryman ask questions about me? Tell me he didn’t mention my satchel!','Three days on dry biscuit fighting sparrow-sized mosquitoes. I must reach Mile 114 Siding before Friday!'],
     evening:['Every owl in these cedars sounds like a constable clearing his throat.'],
     rain:['My ledger paper is wrapped in three oilskins while my own boots fill with cold rain.'],
     winter:['If I am still on this island when ice forms I shall simply perish on the spot.'],
     known:['You keep a quiet tongue. That is worth real gold to a man in a delicate position.'],
     trouble:['Wait! Don’t shoot! Take my pocket watch, just don’t shoot a clerk!','Please! I’m not armed!'],
     about:['The ferryman Marcel looks straight through me every time I buy a tin of biscuit.','That telegraph agent Arthur at Mile 114 handles the night express. If I can reach the siding quietly, I can vanish onto the Montreal car.']
    }}
  ],
  jobs:[
   {id:'hiding-bookkeeper.quiet-passage',giver:'edwin',title:'A Gentleman in a Hurry',kind:'escort',
    offer:'Listen closely. I need safe escort off this wretched island and northeast along the Callander road to Mile 114 Railway Siding before the midnight freight passes. I cannot handle wolves or curious constables in city shoes. Name your price, just get me there in one piece.',
    ask:'Escort Edwin Pym to Mile 114 Siding',
    steps:[
     {do:'choose',text:'Edwin grips a locked leather satchel stuffed with altered Toronto bank bonds. You can smuggle him straight onto the night freight for his gold, or march him right into Arthur Pendelton’s telegraph office at Mile 114.',
      options:[
       {say:'Keep quiet, take Edwin’s coin, and escort him safely to the Mile 114 freight siding.',then:[
        {do:'escort',who:'hiding-bookkeeper.edwin',to:'junction-siding',log:'Escort Edwin Pym safely to Mile 114 Railway Siding.'}
       ],end:'escaped'},
       {say:'Escort Edwin to Mile 114 Siding and hand him straight over to telegraph agent Arthur Pendelton.',then:[
        {do:'escort',who:'hiding-bookkeeper.edwin',to:'junction-siding',log:'Bring Edwin Pym to Mile 114 Railway Siding.'},
        {do:'ask',who:'junction-siding.arthur',text:'Arthur drops his telegraph key and stares at the leather satchel. "Edwin Pym! The Toronto bank offered thirty gold reward for those forged bonds! Ned, lock the toolhouse door till the morning train comes through!"',log:'Turned Edwin Pym and the forged bonds over to Arthur Pendelton.'}
       ],end:'turned-in'}
      ]}
    ],
    reward:{gold:35,cordial:1},after:'Whatever happens next, at least I am off that mosquito-ridden cedar rock.'}
  ]
 },

 {id:'lavase-portage-camp',size:'camp',kind:'Portage guides’ camp',on:'bush',
  name:'Halfway Carry Camp',x:37800,z:-4450,yaw:5.54,r:18,
  text:'Two neat voyageur-style canvas tents and a birchbark canoe inverted on notched cedar rests mark the dry halfway clearing along the historic La Vase portage trail.',
  buildings:[
   {id:'tent1',type:'tent',x:-4,z:-3,a:.2,paint:0xc6bda7,seed:211,open:true},
   {id:'tent2',type:'tent',x:5,z:-3,a:-.25,paint:0xb4ab96,seed:213,open:false}
  ],
  props:[{type:'canoe',x:-5,z:4,a:.5},{id:'fire',type:'fire',x:0,z:2,a:0},{id:'table',type:'table',x:4,z:3,a:-.2},{type:'woodpile',x:6,z:-7,a:0}],
  paths:[[-4,-3,0,2,1.2],[5,-3,0,2,1.2],[0,2,0,16,1.3]],
  beasts:[],
  finds:[{id:'fieldnote',x:4,z:4,y:.7,label:'Check the bird-watcher’s notebook box',text:'Pressed spruce tips, two brass compass tacks and a note sketching warblers along the La Vase bog.',give:{yarrow:2,gold:2}}],
  people:[
   {id:'abel',name:'Abel Courtois',sex:'m',age:43,trade:'portage guide',looks:'leather tumpline coiled at his waist, weather-tanned grin, faded blue shirt',temper:'calm',
    day:[[6,'fire','boils tea'],[10,'tent1','patches bark'],[16,'fire','plans route'],[21,'home']],
    home:'tent1',
    lines:{
     hello:['Three centuries of moccasins wore this carry flat from Nipissing to Trout Lake. We just keep the brush back.','Miss Hargreaves stopped us seven times in one mile today to sketch a sparrow. Easiest guiding wages I ever earned!','Mind the hot spruce pitch by the fire, we’re sealing a scrape on the canoe bow.'],
     again:['Good dry clearing here. Half a mile south the alder mud eats boots whole.','Seen any stamped brass tags nailed to the old portage pines? Surveyors left four of them back in eighty-four.'],
     evening:['Quiet dusk on the height of land. Water north of here runs to the Ottawa; south runs to Huron.'],
     rain:['Birchbark sheds rain if you flip it high on cedar crotches and keep the seam waxed.'],
     winter:['Old voyageurs ran this carry with dog-sleds once the beaver ponds froze solid.'],
     known:['Good stride on you. You’d make the Trout Lake height of land before noon.'],
     trouble:['Easy there! No firearms pointed at my client or my canoe!','Step back down the carry trail!'],
     about:['Jérôme carries ninety pounds on a tumpline and still whistles like a robin.','Miss Hargreaves knows forty Latin bird names and actually carries her own pack without whining.']
    }},
   {id:'jerome',name:'Jérôme St-Pierre',sex:'m',age:31,trade:'bowman',looks:'red knitted sash, cedar paddle leaning by his knee, bright smile',temper:'cheerful',
    day:[[6,'tent1','checks paddles'],[11,'fire','fries pork'],[15,'tent1','coils ropes'],[21,'home']],
    home:'tent1',
    lines:{
     hello:['Every carry feels half as long once the tea kettle whistles!','Miss Hargreaves lent me her field glasses and I watched a bald eagle pluck a pike off La Vase bay!','Pass through quiet or stay for bannock, we’ve got plenty of flour left.'],
     again:['Pitch is cool and tight on the bow seam. Ready for Trout Lake tomorrow.','Abel bets I can’t make the next carry without stopping for water. Watch me!'],
     evening:['Best bed in Ontario is fresh balsam boughs laid shingle-style under a dry wool blanket.'],
     rain:['Rain just washes the blackflies down into the moss for half an hour.'],
     winter:['Winter I haul ice for Baptiste Hamelin up at Portage Landing. Good pay, cold toes.'],
     known:['Hey, good to see you on the portage! Tea’s still warm!'],
     trouble:['Whoa, easy friend! Put that down!','No fighting on the carry trail!'],
     about:['Abel knows every blind beaver dam between here and Mattawa. Never got a client wet yet.','Henri Deschamps up at Portage Landing taught us both how to knot a proper tumpline.']
    }},
   {id:'beatrix',name:'Beatrix Hargreaves',sex:'f',age:41,trade:'Montreal ornithologist',looks:'brass binoculars round her neck, tweed walking skirt mud-hemmed, crisp notebook',temper:'crisp',
    day:[[5,'tent2','notes dawn chorus'],[10,'table','sketches warblers'],[16,'fire','presses notes'],[21,'home']],
    home:'tent2',
    lines:{
     hello:['Shh! Listen! White-throated sparrow right above that cedar, clear as a piccolo!','McGill said a woman had no business on the La Vase portage. I’m bringing back forty-two bird records anyway.','Do kindly keep your boots off my specimen notebook on the folding table.'],
     again:['Twelve warbler species before breakfast, plus a great blue heron that let me sketch it for twenty full minutes!','If you pass the old birch grove near Trout Lake, tell me whether the osprey nest on the dead pine is occupied.'],
     evening:['Hermit thrush at twilight is worth ten thousand mosquitoes. Almost.'],
     rain:['Birds shelter in the thick spruce and give an observer a wonderfully close look if one stays patient.'],
     winter:['I shall spend January lecturing in Montreal with lantern slides of this exact portage.'],
     known:['Ah, a quiet walker! You didn’t flush a single thrush coming into the clearing.'],
     trouble:['Put down that firearm at once! You’ll scatter every nesting bird in the township!','How dare you disturb a scientific expedition!'],
     about:['Abel and Jérôme are the finest guides I have ever hired, though Jérôme keeps naming every brown bird a "swamp chicken."','Those resort folk at Sunshade Cove think I’m completely mad for preferring alder bogs to afternoon whist.']
    }}
  ]
 },

 {id:'trout-lake-netters',size:'camp',kind:'Trout fishermen’s camp',on:'shore',
  name:'Deep Copper Camp',x:41690,z:-8295,yaw:.26,r:22,
  text:'A tidy cedar lean-to sits on the south shore of Trout Lake beside a heavy planked skiff rigged with deep-water copper trolling spools and birch-smoke fish racks.',
  buildings:[{id:'leanto',type:'leanto',x:-4,z:-3,a:.2,paint:0x63503d,seed:221,open:true}],
  props:[{type:'rowboat',x:4,z:16,a:-.2},{type:'fishrack',x:5,z:-1,a:-.3},{type:'barrels',x:-5,z:3,a:0},{id:'fire',type:'fire',x:0,z:2,a:0}],
  paths:[[-4,-3,0,2,1.2],[0,2,0,20,1.4]],
  beasts:[],
  finds:[{id:'copperreel',x:5,z:1,y:.6,label:'Check the cedar tackle box',text:'A hand-hammered brass trolling spoon and two roasted trout wrapped in dry waxed cloth.',give:{spitfish:2,gold:2}}],
  people:[
   {id:'oskar',name:'Oskar Salo',sex:'m',age:51,craft:'copper-line angler',days:[20,9],looks:'copper-wire spool at his belt, calm grey eyes, battered wool hat',temper:'patient',
    day:[[5,'leanto','checks copper line'],[10,'fire','glazes trout'],[16,'leanto','rows deep channel'],[21,'home']],
    home:'leanto',
    trade:{sells:{mapletrout:4,spitfish:2,fish:2},buys:{sugar:3,berries:2,oil:3}},
    lines:{
     hello:['Nipissing’s warm; Trout Lake drops cold as a cellar. Takes eighty feet of copper wire to reach big grey trout.','Bring maple sugar and I’ll glaze you a trout that beats any supper in Corvenne.','Keep clear of the copper spool on the thwart, kinks ruin forty feet of wire.'],
     again:['Pulled a fourteen-pound lake trout off the north drop-off before the mist lifted.','Saw Rémi’s ice wagon rolling south instead of north twice last week. Funny road to Corvenne.'],
     evening:['Water goes mirror-still on Trout Lake at dusk. Best hour to hear an oar three miles off.'],
     rain:['Trout bite hungry right before a summer squall hits the deep ledge.'],
     winter:['We jig through two feet of blue ice with a carved wooden minnow and a brass hook.'],
     known:['Good company by the smoke-fire. Sit and take a piece of warm trout.'],
     trouble:['Put that gun down! We’re fishermen, not bandits!','Step back off our shore!'],
     about:['Niilo rows six hours straight without splashing an oar or complaining once.','Baptiste over at Portage Landing buys half our catch for his ice-cutters’ Friday supper.']
    }},
   {id:'niilo',name:'Niilo Koski',sex:'m',age:33,trade:'skiff mate',days:[20,9],looks:'broad oarsman’s hands, faded plaid shirt, quiet half-smile',temper:'quiet',
    day:[[5,'leanto','bails skiff'],[11,'fire','tends smoke'],[15,'leanto','polishes spoons'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Trout stay cold down on the granite ledges when the surface warms up. Gotta troll slow, barely moving the oars.','Clean birch embers, fresh salt, cold water. Simple trade.','Watch the hot rocks round the fire ring.'],
     again:['Polished two brass spoons bright as silver dimes. Big fish strike flash in deep water.','Loons nested in the little cove east of us again this June.'],
     evening:['Oars racked dry, skiff pulled clear of waves. Good day.'],
     rain:['Rain keeps the sun glare off the water so the trout rise higher.'],
     winter:['Cold wind off Trout Lake cuts straight through thin wool.'],
     known:['Welcome back to the shore.'],
     trouble:['Lower your gun. Leave us in peace.','Go back up the bank.'],
     about:['Oskar knows every sunken rock ledge in Trout Lake by counting oar strokes off the pines.','Norman MacLeod built this cedar skiff seven years ago and it hasn’t leaked a teacup since.']
    }}
  ]
 },

 {id:'south-shore-berry-pickers',size:'camp',kind:'Berry pickers’ camp',on:'bush',
  name:'Blue Pail Clearing',x:36420,z:6770,yaw:2.38,r:18,
  text:'Purple-stained wooden berry crates and stacked tin pails surround a patched tarp lean-to and small canvas tent in the sunny South Shore blueberry barrens.',
  buildings:[
   {id:'leanto',type:'leanto',x:-4,z:-3,a:.2,paint:0x6a5642,seed:231,open:true},
   {id:'tent',type:'tent',x:5,z:-2,a:-.3,paint:0xc0b59e,seed:233,open:false}
  ],
  props:[{type:'crates',x:-5,z:4,a:.2},{type:'barrels',x:5,z:4,a:0},{id:'fire',type:'fire',x:0,z:2,a:0}],
  paths:[[-4,-3,0,2,1.2],[5,-2,0,2,1.2],[0,2,0,16,1.2]],
  beasts:[],
  finds:[{id:'berrypail',x:-5,z:5,y:.5,label:'Peek inside the shaded berry crate',text:'Two brimming quarts of sweet wild blueberries kept cool under damp fern fronds.',give:{berries:4}}],
  people:[
   {id:'yvonne',name:'Yvonne Charette',sex:'f',age:46,craft:'head berry picker',looks:'blue-stained fingers, wide sunbonnet, quick brisk smile',temper:'brisk',
    day:[[5,'fire','sorts pails'],[10,'leanto','packs crates'],[16,'fire','bakes grunt'],[21,'home']],
    home:'tent',
    trade:{sells:{berries:2,grunt:3,oatcakes:2},buys:{sugar:3,food:2,cloth:3}},
    lines:{
     hello:['Sixteen full crates since Monday and my thumbs will stay purple till Thanksgiving!','Old burn-ground behind the South Shore grows the sweetest low-bush blueberries in Ontario.','Buying berries or warm grunt? Pay fair and don’t bruise the top layer!'],
     again:['Watch for black bears in the low bushes at dawn. Clap your tin pail loud and they usually wander off grumbling.','Céleste over at Sunshade Cove buys six crates a week for her Toronto boarders!'],
     evening:['Backs ache, pails are full, and the whole clearing smells like warm stewed berries.'],
     rain:['Wet berries mould in the crate if you pack them damp. We wait for a breeze to dry the leaves.'],
     winter:['Come August we pack up the tent, bank the berry silver and head home to Bellsound.'],
     known:['Always glad to see a buyer who knows wild Nipissing berries beat garden fruit ten to one!'],
     trouble:['Put that away before Théo drops a full berry crate on your boots!','Out of our clearing!'],
     about:['Denise picks twice as fast as any boy in the township and never leaves a single green berry in the tin.','Théo acts lazy until it’s time to haul eighty pounds of crates out to the wagon road.']
    }},
   {id:'denise',name:'Denise Charette',sex:'f',age:20,trade:'berry picker',looks:'purple smudge on her nose, straw hat on a ribbon, lively laugh',temper:'cheerful',
    day:[[6,'leanto','lines crates'],[11,'fire','eats lunch'],[15,'leanto','sorts berries'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Bet you can’t fill a four-quart pail faster than me without getting half a pine needle in it!','We’re saving our berry money to buy a real sewing machine in Corvenne this autumn.','Taste one off the shaded crate! Sweeter than maple sugar this week!'],
     again:['Eight quarts before ten o’clock and only one startled grouse! Good morning!','Did you see the dairy cows down at Clover Hollow? Callie waved to us from the pasture rail yesterday.'],
     evening:['Sunset turns the blueberry leaves bright copper. Pretty enough to paint!'],
     rain:['We sit under the lean-to telling ghost stories until the clouds blow east.'],
     winter:['Every January pie tastes like July sunshine in these barrens.'],
     known:['Hey, you’re back! Want a fresh scoop before Théo packs the lids down?'],
     trouble:['Whoa! Put that gun away! We’re only picking berries!','Mama!'],
     about:['Mama can spot a ripe patch through a hundred yards of jack pine.','Théo swears he saw a milk can sitting all by itself in the bushes west of here and thought he’d gone sun-struck!']
    }},
   {id:'theo',name:'Théo Marchand',sex:'m',age:26,trade:'crate hauler',looks:'broad pack-straps over flannel shirt, berry juice on his cuffs, dry grin',temper:'dry',
    day:[[6,'leanto','nails lids'],[11,'fire','boils tea'],[16,'leanto','stacks crates'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Haul sixty pounds of ripe berries through half a mile of alder roots without making jam, tabarnouche. Try it sometime.','Found a shiny milk can wedged in a bush north-west of here Tuesday. Figured a cow had learned to camp.','Need directions back to the Bellsound road? Follow the bent ferns south-east.'],
     again:['Ten crates nailed shut and stencilled for the Corvenne train.','Yvonne checks every crate lid like a customs inspector.'],
     evening:['My calves feel like fence posts after three trips out to the road.'],
     rain:['Slippery pine needles plus a heavy crate equals instant blueberry pudding.'],
     winter:['In winter I drive a log sleigh. Logs don’t bruise when you drop them.'],
     known:['Steady walker! Good to see you back in the barrens.'],
     trouble:['Put that iron away before I swing a crate hammer!','Keep moving!'],
     about:['Yvonne pays fair and feeds us blueberry grunt every night till we can’t move.','Denise sings so loud in the berry patch even the crows give her room.']
    }}
  ]
 },

 {id:'nipissing-photographers',size:'camp',kind:'Wet-plate photographer’s camp',on:'shore',
  name:'Glass-Plate Tent',x:37350,z:-1400,yaw:-1.57,r:24,
  text:'A pitch-black light-tight darkroom tent stands on the dry East Shore beside a mahogany tripod camera pointed across the Three Sisters toward the open lake.',
  buildings:[{id:'tent',type:'tent',x:-4,z:-3,a:.15,paint:0x2b2927,seed:241,open:true}],
  props:[{id:'camera',type:'telescope',x:4,z:4,a:0},{type:'crates',x:-5,z:4,a:.2},{id:'bench',type:'bench',x:5,z:-2,a:-.3},{type:'rowboat',x:0,z:18,a:.3},{id:'fire',type:'fire',x:0,z:1,a:0}],
  paths:[[-4,-3,0,1,1.2],[0,1,0,20,1.4]],
  beasts:[],
  finds:[{id:'platecase',x:-5,z:5,y:.6,label:'Check the varnished plate chest',text:'A clean chamois polishing cloth, a tiny vial of silver-nitrate spirit and three silver coins.',give:{spirit:1,cloth:1,gold:3}}],
  people:[
   {id:'willem',name:'Willem Vandermeer',sex:'m',age:44,trade:'wet-plate photographer',looks:'silver-nitrate stains on every fingertip, black focusing hood, exacting stare',temper:'exacting',
    day:[[6,'camera','checks morning glare'],[11,'tent','coats glass plates'],[15,'camera','shoots Three Sisters'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Hold completely still for four full seconds! If you breathe too hard my collodion plate blurs you into a ghost!','The railway wants twelve grand Lake Nipissing views for their Montreal pamphlet. No mosquitoes in the foreground!','Do not open that black tent flap unless you want to ruin forty dollars of silvered glass!'],
     again:['Waiting for the wind to drop off the Three Sisters so the pines reflect clean.','Every tourist lady at Sunshade Cove begs for a portrait, then blinks right when I lift the brass lens cap!'],
     evening:['Low amber light ruins wet-plate exposure times. Pack up the lens till dawn.'],
     rain:['Rain spots on a freshly coated glass plate look like small explosions in the finished print.'],
     winter:['Ether evaporates slow in frost, though my fingers freeze inside the dark-box.'],
     known:['Ah, someone who understands the virtue of standing outside the tripod shadow!'],
     trouble:['Put down that weapon! One cracked mahogany bellows and you owe me three hundred dollars!','Back away from my camera!'],
     about:['Alfie carries eighty pounds of glass plates through sand without dropping one yet. Worth his weight in silver nitrate.','Tuesday afternoon a lady in a blue silk parasol hurried right across my exposure of the reed blind! Ruined plate number seven!']
    }},
   {id:'alfie',name:'Alfie Briggs',sex:'m',age:19,trade:'plate carrier',looks:'dark chemical stains on his trousers, heavy mahogany box strapped to his back',temper:'long-suffering',
    day:[[6,'tent','polishes brass lens'],[11,'bench','rubs sore shoulders'],[15,[6,4],'holds white reflector'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Eighty pounds of glass, mahogany and chemicals! Nobody prints the assistant’s name under a railway postcard!','Smell like vinegar and ether all week. Even the mosquitoes stay six inches off my cuffs!','Watch the guy-ropes on the black tent, knock it over and Mr. Vandermeer speaks Dutch for twenty minutes straight.'],
     again:['Still hauling plate chests! At least this sand beach beats climbing granite cliffs up by Corvenne.','Want to see my fingertips? Silver nitrate turns skin black for a whole month!'],
     evening:['Box latched, lens capped, finally allowed to sit down on a real bench.'],
     rain:['I spend whole storms hugging the glass-plate chest under my oilskin like a newborn baby.'],
     winter:['Mr. Vandermeer promised we’re heading back to Ottawa studio work by November. Counting the days!'],
     known:['Good to see you! Don’t move an inch if Mr. Vandermeer reaches for the brass cap!'],
     trouble:['Whoa! Don’t shoot the glass plates! Take my lunch instead!','Easy there! Bump this tripod and Willem will skin us both!'],
     about:['Mr. Vandermeer acts fierce over every speck of dust, yet he bought me new leather boots in Corvenne when mine split.','I swear that painter on Darling Island waved at us through field glasses yesterday just to annoy Mr. Vandermeer.']
    }}
  ]
 },

 {id:'escaped-drummer-camp',household:{size:'post',why:'he is stranded by himself'},size:'camp',kind:'Stranded drummer’s island',on:'island',
  name:'Dr. Vane’s Island',x:28820,z:6320,yaw:1.05,r:22,
  text:'Two stencilled crates of Dr. Vane’s Famous Lung Balsam serve as windbreak and table beside a crooked cedar lean-to on a tiny South Shore island. No boat sits on the shingle.',
  buildings:[{id:'leanto',type:'leanto',x:-4,z:-3,a:.2,paint:0x6e5b47,seed:251,open:true}],
  props:[{type:'crates',x:4,z:-1,a:-.2},{type:'crates',x:5,z:2,a:.3},{type:'sign',x:0,z:6,a:0},{id:'fire',type:'fire',x:0,z:2,a:0},{type:'bench',x:-4,z:3,a:.3}],
  paths:[[-4,-3,0,2,1.2],[0,2,0,18,1.3]],
  beasts:[],
  finds:[{id:'samplecase',x:5,z:3,y:.6,label:'Open the velvet-lined salesman’s tray',text:'Two amber bottles of surprisingly warming juniper cordial and a stack of handbills reading: CURES COUGH, AGUE AND BAD WEATHER.',give:{cordial:1,tonic:1}}],
  people:[
   {id:'phineas',name:'Phineas Vane',sex:'m',age:48,craft:'patent-medicine drummer',looks:'faded checked coat, dented bowler hat, silver-topped cane, unquenchable sales smile',temper:'theatrical',
    day:[[7,'fire','polishes bottles'],[11,'leanto','scans horizon for boats'],[16,'fire','rehearses pitch'],[21,'home']],
    home:'leanto',
    trade:{sells:{tonic:4,cordial:5,charcoal:3,nightdrops:4},buys:{berries:2,juniper:3,sugar:3}},
    lines:{
     hello:['A vessel at last! Step ashore and behold Dr. Vane’s Nipissing Lung Balsam, offered at island-clearance rates!','I tied my rented skiff with what I believed was a nautical knot. Lake Nipissing disagreed by half a mile!','Step up! Restorative tonic, juniper cordial and charcoal draught, northern botanicals and zero awkward questions!'],
     again:['Still marooned, still solvent! A true drummer sells wherever Providence strands him!','If you spot a green leaky punt drifting anywhere toward Pinefast, tell it Phineas Vane expects a formal apology.'],
     evening:['Built my signal fire three feet high last night and the steamer captain just waved his cap and kept going!'],
     rain:['Even a summer downpour cannot dampen the efficacy of Vane’s Celebrated Cordial! Though it does ruin my bowler hat.'],
     winter:['Heaven forbid I am still conducting retail trade on this boulder come freeze-up!'],
     known:['My favourite returning patron! Care for another bottle of tonic before you brave the open water?'],
     trouble:['Don’t fire guns near forty bottles of high-proof cordial! We’ll both land in Lake Nipissing!','Lower that barrel at once!'],
     about:['That herbalist woman Aino up at Clover Hollow sniffed my tonic, laughed out loud, and told me it was juniper gin with maple syrup. Libellous accuracy!','At least the gulls here listen to my entire sales speech without interrupting.']
    }}
  ]
 },

 // === STOPS: CHAIN 1 - PORTAGE SURVEYOR'S BRASS TAGS (4) =====================
 {id:'portage-tag-one',size:'stop',kind:'Surveyor’s brass tag',on:'shore',
  name:'Brass Tag Number One',x:38060,z:-480,yaw:-1.57,r:16,
  text:'A weathered cedar post stands on the dry eastern rim of the La Vase flats where canoes once came off Nipissing. A stamped brass survey tag hangs from an iron spike, pointing north into the pines.',
  props:[{type:'sign',x:0,z:0,a:0},{type:'stones',x:-2,z:-1,a:.4},{type:'canoe',x:3,z:6,a:.3}],
  paths:[[0,-2,0,14,1.2]],
  finds:[{id:'tag1',x:0,z:1,y:.9,label:'Read Brass Tag #1',
   text:'Stamped "1884 HEIGHT-OF-LAND LINE, STATION 1." Scratched beneath in neat compass script: "Pace just under two miles north to the notched white pine above the alder draw. Tag Two holds the ridge bearing."',
   give:{gold:2,peg:1}}]
 },

 {id:'portage-tag-two',size:'stop',kind:'Surveyor’s brass tag',on:'bush',
  name:'The Notched White Pine',x:37800,z:-3500,yaw:2.96,r:16,
  text:'A broad white pine stump and blazed trunk mark the old portage turn above the La Vase bog. Someone wired a tin biscuit lid over the blaze to keep snow off the surveyor’s brass tag.',
  props:[{type:'stump',x:0,z:0,a:.2},{type:'sign',x:2,z:-1,a:-.3},{type:'woodpile',x:-3,z:-2,a:.5}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'tag2',x:0,z:1,y:.8,label:'Lift the tin lid over Tag #2',
   text:'Brass Tag #2 reads: "STATION 2, TWO HUNDRED FEET ABOVE NIPISSING. Turn north-northeast up the granite saddle a mile and a half to the boulder cairn. Keep your dry boots on." A pencil stub and two silver shillings sit in the hollow.',
   give:{gold:3,charcoal:2}}]
 },

 {id:'portage-tag-three',size:'stop',kind:'Surveyor’s brass tag',on:'bush',
  name:'Height-of-Land Cairn',x:38400,z:-5640,yaw:0.24,r:16,
  text:'A mossy pyramid of fieldstone crowns the narrow height-of-land saddle where rainwater splits between Lake Nipissing and the Ottawa River. Brass Tag #3 gleams beneath the capstone.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'bench',x:-3,z:2,a:.4},{type:'lantern',x:2,z:1,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'tag3',x:0,z:1,y:.7,label:'Slide out Brass Tag #3',
   text:'Brass Tag #3 is stamped deep: "STATION 3, SUMMIT DIVIDE. Final cache buried under the leaning birch on Trout Lake shore, a mile and a half north-northeast where the red gneiss meets the shingle."',
   give:{gold:4,soapstone:1}}]
 },

 {id:'portage-survey-cache',size:'stop',kind:'Surveyor’s cache',on:'shore',
  name:'Surveyor’s Birch Cache',x:38950,z:-7900,yaw:2.09,r:16,
  text:'Flat shingle meets clear Trout Lake water beside an old survey tripod leg and a ring of blackened hearthstones. Half-buried under dry birch roots sits a soldered copper transit box.',
  props:[{type:'woodpile',x:-3,z:-2,a:.2},{type:'crates',x:1,z:-2,a:-.2},{type:'barrels',x:3,z:-1,a:0},{type:'stones',x:-2,z:0,a:.3},{type:'bench',x:-1,z:3,a:.15},{type:'fire',x:2,z:2,a:0},{type:'lantern',x:3,z:1,a:0},{type:'stump',x:-4,z:3,a:0}],
  paths:[[0,-4,0,14,2.4],[-4,0,4,0,4.5],[-3,2,4,2,3.5]],
  finds:[{id:'cache',x:1,z:-1,y:.4,label:'Pry open the 1884 transit box',
   text:'Inside, wrapped in oiled flannel: a brass plumb bob, three uncut Shield garnets, a set of fine surveyor’s dividers and twelve gold crowns left as a wager for whoever finished the line.',
   give:{gold:12,garnet:3,tools:1}}]
 },

 // === STOPS: CHAIN 2 - PARASOL CLUB SCAVENGER HUNT (4) =======================
 {id:'parasol-clue-one',size:'stop',kind:'Sketching club plaque',on:'shore',
  name:'First Sketching Plaque',x:34575,z:-6300,yaw:-1.05,r:16,
  text:'A driftwood bench faces the wide North Bay sweep with a painted tin plaque bolted to the backrest. The 1894 Ladies’ Sketching Club left it here after a windy afternoon with watercolours.',
  props:[{type:'bench',x:0,z:0,a:0},{type:'easel',x:3,z:1,a:-.3},{type:'sign',x:-3,z:1,a:.2}],
  paths:[[0,-2,0,14,1.2]],
  finds:[{id:'plaque1',x:0,z:1,y:.7,label:'Read the tin sketching plaque',
   text:'"CLUE I: Walk or row three miles southeast down the sand to the striped easel post staring at the Three Sisters. Bring a parasol and leave your husband at the hotel." A half-stick of spruce gum is wedged behind the bolt.',
   give:{gold:2,gum:2}}]
 },

 {id:'parasol-clue-two',size:'stop',kind:'Sketching club plaque',on:'shore',
  name:'The Striped Easel Post',x:37125,z:-1800,yaw:0.0,r:16,
  text:'A cedar post striped in faded blue and white paint leans beside a weathered folding easel overlooking the Three Sisters rocks. A brass envelope is nailed to the crossbar.',
  props:[{type:'easel',x:0,z:0,a:.1},{type:'sign',x:-2,z:2,a:.2},{type:'stones',x:3,z:-2,a:0}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'plaque2',x:0,z:1,y:.9,label:'Open the brass envelope',
   text:'Written in violet ink: "CLUE II: Follow the shore nearly three miles southeast into Callander Bay until you spy a blue willow teacup wired to a cedar post. Mrs. MacLeod insists it is not litter."',
   give:{gold:3,ink:1}}]
 },

 {id:'parasol-clue-three',size:'stop',kind:'Sketching club plaque',on:'shore',
  name:'Teacup on a Cedar Post',x:40450,z:1275,yaw:0.0,r:16,
  text:'A chipped blue-and-white china teacup hangs upside down on a tall cedar stake at the edge of Callander Bay. A neat little pebble arrow on the gravel aims straight out across the water.',
  props:[{type:'sign',x:0,z:0,a:0},{type:'stones',x:1,z:3,a:0},{type:'bench',x:-3,z:-1,a:.3}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'plaque3',x:0,z:1,y:1.0,label:'Peek inside the china teacup',
   text:'A folded card tucked inside the rim reads: "CLUE III: Row a mile and three-quarters southwest to the dry granite cove on McPherson Island. Our wicker hamper waits out of the raccoons’ reach. First one there gets the cordial!"',
   give:{gold:3,berries:2}}]
 },

 {id:'parasol-picnic-hamper',size:'stop',kind:'Picnic treasure',on:'island',
  name:'The 1898 Picnic Hamper',x:38965,z:3635,yaw:0.26,r:16,
  text:'A flat granite shelf on the dry lee of McPherson Island holds a strapped wicker hamper wedged beneath an overturned cedar tea-crate, out of reach of every gull and squirrel on Callander Bay.',
  props:[{type:'crates',x:0,z:0,a:.2},{type:'table',x:2,z:2,a:-.1},{type:'bench',x:-2,z:2,a:.3},{type:'lantern',x:2,z:2,a:0}],
  paths:[[0,-2,0,14,1.2]],
  finds:[{id:'hamper',x:0,z:1,y:.6,label:'Unbuckle the wicker picnic hamper',
   text:'Inside, miraculously dry: two corked bottles of juniper cordial, a tin of blueberry grunt, a lace handkerchief monogrammed "H.P." and ten gold sovereigns from the Ladies’ Sketching Club prize kitty.',
   give:{gold:10,cordial:2,grunt:1}}]
 },

 // === STOPS: CHAIN 3 - STRAY MILK-CAN LEDGER (4) =============================
 {id:'milk-can-one',size:'stop',kind:'Stray milk can',on:'road',
  name:'Milk Can Number One',x:43540,z:13200,yaw:-2.55,r:16,
  text:'A dented five-gallon creamery can sits wedged upside down on a roadside cedar rail post near the Wasi culvert. White chalk covers the tin shoulder in hasty, furious capitals.',
  props:[{type:'fence',x:-4,z:2,to:[4,2]},{type:'barrels',x:1,z:0,a:.2},{type:'sign',x:-3,z:0,a:-.2}],
  paths:[[0,-2,0,10,1.2]],
  finds:[{id:'can1',x:1,z:1,y:.7,label:'Read the chalk note on Milk Can #1',
   text:'"BESSIE BOLTED AT THE CULVERT WHEN A GROUSE FLUSHED. LOST FOUR CANS AND MY WAGES POUCH. FOLLOW THE ROAD TWO AND A HALF MILES WEST-SOUTHWEST TO THE BUTTER-PADDLE STONE., signed Tom." Two brass pennies sit on the lid.',
   give:{gold:2,oatcakes:1}}]
 },

 {id:'milk-can-two',size:'stop',kind:'Stray milk can',on:'road',
  name:'The Butter-Paddle Stone',x:36560,z:6560,yaw:-2.78,r:16,
  text:'A second bright tin milk can balances on a flat roadside boulder beside a wooden butter-paddle jammed upright in the turf, its handle aimed northwest toward the South Shore sand.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'barrels',x:2,z:0,a:-.2},{type:'stump',x:-3,z:-1,a:0}],
  paths:[[0,-2,0,12,1.2]],
  finds:[{id:'can2',x:2,z:1,y:.7,label:'Check the note tucked under Milk Can #2',
   text:'Pencil on brown butcher paper: "MARE TURNED OFF THE ROAD HERE HEADING TWO MILES NORTHWEST FOR THE SOUTH SHORE BEACH GRASS. ONE CAN STILL FULL OF CREAM IF THE SKUNKS HAVEN’T FOUND IT." A jar of clover honey sits safe inside.',
   give:{gold:3,maple:1}}]
 },

 {id:'milk-can-three',size:'stop',kind:'Stray milk can',on:'shore',
  name:'Hoofprints in the Grass',x:34025,z:4375,yaw:-1.57,r:16,
  text:'Deep iron-shod hoofprints churn the dry beach grass above the South Shore waterline where a runaway creamery mare skidded to a stop, shed her third tin can, and trotted west into the pines.',
  props:[{type:'barrels',x:0,z:0,a:.4},{type:'stones',x:-3,z:2,a:0},{type:'woodpile',x:3,z:-2,a:-.3}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'can3',x:0,z:1,y:.6,label:'Inspect Milk Can #3 in the sand',
   text:'Scratched into the lid with a horseshoe nail: "BESSIE DRANK FROM THE LAKE AND WENT A MILE AND A HALF SOUTHWEST INTO THE CEDARS. LEFT HER COLLAR BELL ON A STUMP." A clean leather strap lies coiled beside the can.',
   give:{gold:3,leather:1}}]
 },

 {id:'milk-can-four',size:'stop',kind:'Stray milk can',on:'bush',
  name:'Bessie’s Apology Stump',x:32000,z:5600,yaw:5.28,r:16,
  text:'A fourth dented milk can sits buckled with a broken harness rein to a mossy cedar stump deep in the South Shore bush. A brass harness bell hangs cheerfully from a low branch overhead.',
  props:[{type:'stump',x:0,z:0,a:0},{type:'barrels',x:2,z:1,a:.1},{type:'crates',x:-2,z:-1,a:.3},{type:'lantern',x:0,z:2,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'can4',x:0,z:1,y:.7,label:'Reach into the hollow under Milk Can #4',
   text:'Wedged dry inside the milk can is Tom’s leather creamery coin-pouch with eleven gold crowns and a note added later by Hamish McAllister: "Mare walked home by herself for supper. Finder keeps the stray-can bounty."',
   give:{gold:11,bannock:2}}]
 },

 // === STOPS: ROAD (13 MORE, TOTAL 15 ROAD) ===================================
 {id:'crown-milepost-zero',size:'stop',kind:'Roadside milepost',on:'road',
  name:'Three-Distance Milepost',x:28480,z:-12120,yaw:0.0,r:16,
  text:'A square railway-cedar milepost overlooks the high road west of Corvenne with three conflicting charcoal distances scratched over each other: 14 MILES, 11 MILES, and TOO FAR IN RAIN.',
  props:[{type:'sign',x:0,z:0,a:0},{type:'stones',x:-2,z:-1,a:.2},{type:'bench',x:3,z:-1,a:-.3}],
  paths:[[0,-2,0,10,1.2]],
  finds:[{id:'milepost',x:0,z:1,y:.8,label:'Check the tin matchbox wired to the post',
   text:'Inside the dry tin box sit two dry spruce matches, a carpenter’s pencil, and a folded tally betting three crowns on the real distance to Corvenne.',
   give:{gold:3,charcoal:1}}]
 },

 {id:'escarpment-water-trough',size:'stop',kind:'Roadside spring trough',on:'road',
  name:'Cold Pipe Horse Trough',x:41620,z:12960,yaw:-0.72,r:16,
  text:'A hollowed white-pine trough brims with cold escarpment spring water trickling from an iron hill-pipe. A battered tin dipper hangs on a length of trace chain for dusty teamsters.',
  props:[{type:'trough',x:0,z:0,a:0},{type:'hitch',x:-3,z:1,a:.2},{type:'bench',x:3,z:-1,a:-.2},{type:'stones',x:0,z:-2,a:0},{type:'sign',x:-3,z:3,a:.1},{type:'lantern',x:2,z:2,a:0}],
  paths:[[-4,0,4,0,3.2],[0,-3,0,12,2.6]],
  finds:[{id:'dipper',x:1,z:1,y:.8,label:'Look behind the spring pipe stones',
   text:'A teamster tucked a dry oilskin packet behind the cold stones: fresh willow bark tea, a clean bandage cloth, and two shillings left for whoever fixes the chain.',
   give:{willowtea:1,cloth:1,gold:2}}]
 },

 {id:'duchesnay-timber-skid',size:'stop',kind:'Railway tie skid',on:'road',
  name:'Hemlock Tie Skid',x:42580,z:13440,yaw:2.71,r:16,
  text:'Forty hand-hewn hemlock railway ties lie stacked neatly on cedar skids beside the Duchesnay climb. A tally chalked on the end tie counts twelve cents apiece and curses the contractor’s scale.',
  props:[{type:'woodpile',x:-2,z:-1,a:.1},{type:'sawhorse',x:3,z:0,a:-.3},{type:'sledge',x:-4,z:2,a:.4}],
  paths:[[0,0,0,14,1.3]],
  finds:[{id:'skid',x:3,z:1,y:.6,label:'Inspect the tie-hewer’s tool crate',
   text:'Under a twist of hemlock shavings sit an iron splitting wedge, two oak trunnels, and a half-eaten bannock still wrapped in wax paper.',
   give:{wedge:1,peg:2,bannock:1}}]
 },

 {id:'north-bay-boarding-sign',size:'stop',kind:'Hotel signboard',on:'road',
  name:'No-Mosquitoes Signboard',x:41860,z:15120,yaw:2.68,r:16,
  text:'A grand painted boarding-house signboard beside the Corvenne road promises "HOT BATHS, NO MOSQUITOES, FINE PIANO." Woodpeckers have drilled straight through the word NO.',
  props:[{type:'sign',x:0,z:0,a:0},{type:'bench',x:3,z:-1,a:-.2},{type:'lantern',x:-2,z:1,a:0}],
  paths:[[0,-2,0,12,1.2]],
  finds:[{id:'board',x:0,z:1,y:.9,label:'Check the pamphlet box beneath the sign',
   text:'The rain-warped wooden box holds a stack of optimistic railway pamphlets, a small bottle of pine-tar salve for the nonexistent mosquitoes, and three copper coins.',
   give:{salve:1,gold:3}}]
 },

 {id:'market-garden-stand',size:'stop',kind:'Roadside produce stand',on:'road',
  name:'The Honour-Jar Box',x:41380,z:13920,yaw:2.36,r:16,
  text:'An unattended cedar produce table sits beside the Trout Lake road with a tin honour-jar chained to the leg and a painted board warning: "RADISHES 2C. CROWS WILL BE PROSECUTED."',
  props:[{type:'table',x:0,z:0,a:0},{type:'crates',x:-2,z:-1,a:.2},{type:'barrels',x:3,z:-1,a:0},{type:'scarecrow',x:4,z:-2,a:-.3},{type:'sign',x:2,z:2,a:.1},{type:'lantern',x:-2,z:2,a:0}],
  paths:[[-4,0,4,0,3.2],[0,-3,0,13,2.6]],
  finds:[{id:'jar',x:0,z:1,y:.8,label:'Check the leftover basket on the table',
   text:'A note from Rosa Ferraro reads: "End-of-day berries free to travellers who shoo the crows." Beneath the clean linen cloth sit ripe strawberries and a sprig of yarrow.',
   give:{berries:3,yarrow:1}}]
 },

 {id:'telegraph-spool-pile',size:'stop',kind:'Telegraph reel',on:'road',
  name:'Linemen’s Wire Reel',x:40200,z:-2000,yaw:-0.96,r:16,
  text:'A six-foot oak telegraph-wire spool lies flat on the verge like a giant round lunch table. Green glass pole insulators glint in the grass beside a coil of galvanized tie-wire.',
  props:[{type:'table',x:0,z:0,a:0},{type:'bench',x:-3,z:1,a:.3},{type:'crates',x:3,z:-1,a:-.2},{type:'barrels',x:-2,z:-3,a:0}],
  paths:[[0,-3,0,12,1.2]],
  finds:[{id:'spool',x:3,z:0,y:.6,label:'Search the lineman’s wire crate',
   text:'Tucked under spare glass insulators sit a pair of iron nippers, a roll of stout bell-wire ready for a camp tripbell, and two silver shillings.',
   give:{tripbell:1,gold:2}}]
 },

 {id:'callander-lime-pit',size:'stop',kind:'Old lime kiln pit',on:'road',
  name:'The Mortar Slaking Pit',x:43540,z:14160,yaw:-1.10,r:16,
  text:'A low stone-lined pit and three hooped cedar barrels mark where masons slaked quicklime for Callander’s first brick chimneys. White lime dust still frosts the cedar grass.',
  props:[{type:'stones',x:-2,z:-1,a:.2},{type:'barrels',x:3,z:0,a:0},{type:'cart',x:-4,z:3,a:.4},{type:'woodpile',x:2,z:-3,a:-.2}],
  paths:[[0,-3,0,13,1.2]],
  finds:[{id:'lime',x:3,z:1,y:.7,label:'Peek inside the dry mortar barrel',
   text:'Dry masonry chisels, three chunks of cut limestone, and a flat bottle of spruce beer left in the shade by a thirsty bricklayer.',
   give:{stone:3,sprucebeer:1,gold:2}}]
 },

 {id:'wasi-log-chute-bend',size:'stop',kind:'Winter sleigh rollers',on:'road',
  name:'Sleigh-Brake Rollers',x:42820,z:12480,yaw:0.59,r:16,
  text:'Heavy peeled tamarack rollers lie half-buried in granite gravel beside the steep Bellsound grade where winter teamsters wrapped brake chains around their sleigh runners to keep the load off the horses’ heels.',
  props:[{type:'woodpile',x:-2,z:-1,a:.3},{type:'sledge',x:3,z:0,a:-.4},{type:'stump',x:-4,z:2,a:0}],
  paths:[[0,-3,0,12,1.2]],
  finds:[{id:'rollers',x:-3,z:2,y:.6,label:'Lift the iron chain beside the stump',
   text:'A forged iron sleigh-pin, a spare hardwood wedge, and a clean tin of wagon grease tucked under dry bark.',
   give:{wedge:1,grease:1,peg:1}}]
 },

 {
  id: "dairy-milk-stand",
  size: "stop",
  kind: "Creamery loading stand",
  on: "road",
  name: "Six-Farm Cream Stand",
  x: 34980,
  z: 7180,
  yaw: 0.38,
  r: 16,
  text: "A covered wagon-high cream platform stands along the Bellsound road, six farm brands burned into the bumper rail.",
  sight: [
   [
    0,
    20,
    12
   ]
  ],
  buildings: [
   {
    id: "stand",
    type: "leanto",
    x: 0,
    z: -2.6,
    a: 0,
    paint: 13155768,
    seed: 302,
    open: true
   }
  ],
  props: [
   {
    id: "cans",
    type: "barrels",
    x: 3.6,
    z: -0.2,
    a: 0
   },
   {
    id: "hitch",
    type: "hitch",
    x: -3.8,
    z: 0.8,
    a: 0.2
   }
  ],
  beasts: [
   {
    kind: "cow",
    x: -3.4,
    z: 1.6,
    r: 1.1,
    n: 1
   }
  ],
  paths: [
   [
    0,
    -1,
    0,
    12,
    1.4
   ]
  ],
  doings: [
   {
    id: "rap-can",
    do: "knock",
    x: 3.4,
    z: 0.8,
    y: 0.9,
    label: "Rap the empty tin cream can",
    flag: "rapped-cream-can",
    lines: [
     "The scoured tin rings clean and bright. The waiting brown cow turns her broad head toward you at once.",
     "Fresh sweet cream scent still clings to the cedar bumper planks."
    ]
   },
   {
    id: "chalk-farm",
    do: "sign-on",
    x: 0,
    z: -1.4,
    y: 0.9,
    shared: true,
    label: "Chalk a delivery mark on the cream tally",
    needs: "rapped-cream-can",
    shut: "Check the cans on the rail first so you know what is waiting for the morning wagon.",
    lines: [
     "You add a neat white stroke beneath six branded farm names. Entry {all} on the board.",
     "The cow blows softly through her nose and returns to chewing ditch clover."
    ]
   }
  ],
  finds: [
   {
    id: "standbox",
    x: 0,
    z: -2,
    y: 0.7,
    label: "Check the cream-ledger cubby",
    text: "Inside the dry timber cubby sit a clean cloth strainer, two oatcakes wrapped in parchment, and three coins pinned to a note reading \"For the morning driver.\"",
    give: {
     oatcakes: 2,
     cloth: 1,
     gold: 3
    }
   }
  ]
 },

 {id:'crooked-fingerpost',size:'stop',kind:'Twisted signpost',on:'road',
  name:'Frost-Heaved Signpost',x:31500,z:8700,yaw:-2.58,r:16,
  text:'Spring frost has twisted a three-armed road fingerpost ninety degrees clockwise, so the arrow marked BELLSOUND now aims straight into an impassable spruce bog while PINEFAST points at the sky.',
  props:[{type:'sign',x:0,z:0,a:.4},{type:'stones',x:-2,z:1,a:0},{type:'stump',x:3,z:-2,a:.2}],
  paths:[[0,-2,0,13,1.2]],
  finds:[{id:'fingerpost',x:3,z:-1,y:.6,label:'Look in the surveyor’s chalk tin on the stump',
   text:'Someone left a polite correction note, a pocket compass needle, and four crowns in a tobacco tin for whichever road-boss finally sets the post straight.',
   give:{gold:4,ink:1}}]
 },

 {id:'pinefast-sawdust-hill',size:'stop',kind:'Old sawdust mound',on:'road',
  name:'The Warm Sawdust Cone',x:29240,z:9960,yaw:1.39,r:16,
  text:'A golden cone of pine sawdust from an 1880s portable shingle mill still smells faintly of resin and holds gentle warmth down in its core. A rusty crosscut saw leans against a cedar stump.',
  props:[{type:'sawhorse',x:-2,z:0,a:.3},{type:'woodpile',x:3,z:-2,a:-.2},{type:'stump',x:1,z:2,a:0},{type:'crates',x:-4,z:-2,a:.4}],
  paths:[[0,-3,0,13,1.2]],
  finds:[{id:'sawdust',x:-3,z:-1,y:.6,label:'Brush the dry sawdust off the saw-filer’s box',
   text:'A steel saw-set, a vial of lamp oil, and three dry seasoned pine billets ready for camp repairs.',
   give:{oil:1,wood:3,gold:2}}]
 },

 {id:'nipissing-stage-stone',size:'stop',kind:'Stagecoach mounting block',on:'road',
  name:'Rosseau Mounting Block',x:29780,z:13680,yaw:1.55,r:16,
  text:'A flat dressed granite mounting stone from the old Rosseau stagecoach road sits worn smooth by twenty years of mud-caked boots. An iron hitching ring is leaded straight into the rock.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'hitch',x:3,z:1,a:-.2},{type:'bench',x:-3,z:-1,a:.2}],
  paths:[[0,-2,0,9,1.2]],
  finds:[{id:'stagestone',x:0,z:1,y:.5,label:'Check the crevice beneath the mounting stone',
   text:'A brass stagecoach baggage tag stamped "NIPISSING VILLAGE 1883," two silver coins, and a dry twist of pemmican in an oilcloth pouch.',
   give:{gold:4,pemmican:1}}]
 },

 {id:'turnpike-toll-stump',size:'stop',kind:'Mock toll stump',on:'road',
  name:'The Fifty-Cent Tariff',x:27860,z:15020,yaw:-0.78,r:16,
  text:'A broad white-pine stump beside the south road holds a tin box and a mocking hand-lettered tariff board: "WAGONS 2C. COWS 1C. POLITICIANS 50C. PAY HONESTLY."',
  props:[{type:'stump',x:0,z:0,a:0},{type:'sign',x:-2,z:-1,a:.2},{type:'bench',x:3,z:1,a:-.3}],
  paths:[[0,-2,0,12,1.2]],
  finds:[{id:'tollbox',x:0,z:1,y:.8,label:'Rattle the tin tariff box',
   text:'Inside clink five real copper and silver pieces, one brass trouser button, and a pencilled receipt reading "One cow, paid in full."',
   give:{gold:5}}]
 },

 // === STOPS: BUSH (12 MORE, TOTAL 15 BUSH) ===================================
 {
  id: "escarpment-hawk-ledge",
  size: "stop",
  kind: "Escarpment lookout",
  on: "bush",
  name: "Surveyor’s Hawk Tripod",
  x: 31780,
  z: -11890,
  yaw: 2.1,
  r: 16,
  text: "A bare escarpment shelf holds a braced timber lookout and brass telescope where broad-winged hawks ride the updraft.",
  sight: [
   [
    0,
    26,
    16
   ],
   [
    6,
    22,
    12
   ],
   [
    -6,
    22,
    12
   ]
  ],
  buildings: [
   {
    id: "tower",
    type: "lookout",
    x: 0,
    z: -2,
    a: 0,
    seed: 301
   }
  ],
  props: [
   {
    id: "glass",
    type: "telescope",
    x: 3.4,
    z: 1.6,
    a: 0
   },
   {
    id: "stones",
    type: "stones",
    x: -3.6,
    z: 1.4,
    a: 0.3
   },
   {
    id: "bench",
    type: "bench",
    x: 3.6,
    z: -1.4,
    a: -0.4
   }
  ],
  paths: [
   [
    0,
    -1,
    0,
    14,
    1.3
   ]
  ],
  doings: [
   {
    id: "swing-glass",
    do: "turn",
    x: 3.4,
    z: 2.2,
    y: 1.3,
    label: "Swing the brass telescope along the escarpment",
    flag: "turned-hawk-glass",
    lines: [
     "Lake Nipissing opens out like hammered pewter below the pines, every island clean against the far shore.",
     "A broad-winged hawk glides straight through the brass ring without flapping once."
    ]
   },
   {
    id: "call-updraft",
    do: "call",
    x: -2.5,
    z: 2.2,
    label: "Call out into the escarpment updraft",
    needs: "turned-hawk-glass",
    shut: "Sight through the surveyor’s glass first to see the drop below the ledge.",
    lines: [
     "Your shout sails off the granite shelf and returns faintly from the treetops far beneath.",
     "The blue wind flag snaps taut above the rocks."
    ]
   }
  ],
  finds: [
   {
    id: "hawkbox",
    x: 4,
    z: 1,
    y: 0.7,
    label: "Open the surveyor’s brass sighting case",
    text: "A clean chamois lens cloth, a pocket bottle of juniper cordial for cold hill mornings, and four crowns tucked behind the bearing card.",
    give: {
     cordial: 1,
     cloth: 1,
     gold: 4
    }
   }
  ]
 },

 {id:'trout-portage-canoe-rest',size:'stop',kind:'Portage canoe rest',on:'bush',
  name:'Voyageur’s Canoe Rest',x:36600,z:-8660,yaw:0.72,r:16,
  text:'Two notched cedar crotches stand set at shoulder height beside the bush trail so a lone voyageur can slide an inverted canoe onto the cross-bar and catch his breath without setting the hull in the dirt.',
  props:[{type:'sawhorse',x:0,z:0,a:0},{type:'canoe',x:3,z:-2,a:.4},{type:'stump',x:-3,z:2,a:0},{type:'fire',x:-2,z:-3,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'pitchpot',x:-2,z:-2,y:.4,label:'Check the cedar-bark pitch pot',
   text:'A lump of clean spruce gum for sealing birchbark seams, a hunk of pemmican, and two shillings left as portage luck.',
   give:{gum:2,pemmican:1,gold:2}}]
 },

 {id:'beehive-maple-hollow',size:'stop',kind:'Wild bee tree',on:'bush',
  name:'The Split Honey Maple',x:35800,z:-5165,yaw:3.21,r:16,
  text:'A lightning-split sugar maple hums lazily with wild forest bees beside an optimistic farmer’s overturned straw skep and a dropped smoker bellows.',
  props:[{type:'beehives',x:0,z:0,a:.2},{type:'stump',x:-3,z:-1,a:0},{type:'crates',x:3,z:1,a:-.3}],
  paths:[[0,0,0,12,1.1]],
  finds:[{id:'honeyjar',x:3,z:2,y:.6,label:'Lift the waxed lid on the bee-hunter’s crate',
   text:'Two sealed jars of dark bush maple syrup and comb honey, plus a soothing pot of calendula salve for anyone who argued with the hive.',
   give:{maple:2,salve:1}}]
 },

 {id:'garnet-ledge-hammer',size:'stop',kind:'Mineral outcrop',on:'bush',
  name:'Red Crystal Gneiss',x:37800,z:-13320,yaw:0.08,r:16,
  text:'A clean band of dark wine-red garnets sparkles in the grey Shield gneiss along the high plateau. A chipped prospector’s rock hammer lies wedged in the reindeer moss.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'crates',x:3,z:-1,a:.3},{type:'lantern',x:-2,z:1,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'garnets',x:0,z:1,y:.4,label:'Gather loose crystals from the gneiss shelf',
   text:'Three thumb-sized Shield garnets weathered clean out of the rock seam, beside a brass prospector’s loupe and a sample of grey nickel ore.',
   give:{garnet:3,nickel:1}}]
 },

 {id:'abandoned-ice-saw-rig',size:'stop',kind:'Winter ice-saw rig',on:'bush',
  name:'March Ice-Saw Tripod',x:40940,z:-7120,yaw:0.76,r:16,
  text:'A heavy peeled-spruce tripod and a five-foot toothed pond-ice saw stand hauled high into dry timber where winter harvesters left them ahead of the April thaw.',
  props:[{type:'sawhorse',x:0,z:0,a:.2},{type:'sledge',x:-3,z:2,a:.5},{type:'woodpile',x:3,z:-2,a:-.2},{type:'barrels',x:3,z:2,a:0},{type:'lantern',x:-2,z:-1,a:0}],
  paths:[[-3,0,3,0,2.8],[0,0,0,11,2.0]],
  finds:[{id:'icerig',x:3,z:3,y:.7,label:'Check the greased canvas saw-roll',
   text:'Inside the tarred canvas roll sit an iron ice-bar billet, a spare tin of mutton-tallow grease, and a woollen mitten holding three gold crowns.',
   give:{bar:1,grease:1,gold:3}}]
 },

 {id:'booth-timber-cruiser-tree',size:'stop',kind:'Timber cruiser tree',on:'bush',
  name:'Four-Blaze Cruiser Pine',x:41540,z:-15,yaw:4.63,r:16,
  text:'A towering old-growth white pine bears four neat axe-blazes facing the cardinal points. A soldered tin tally-tube hangs wired to a shoulder-high bough out of reach of snowdrifts.',
  props:[{type:'stump',x:0,z:0,a:0},{type:'sign',x:2,z:1,a:-.2},{type:'woodpile',x:-3,z:-2,a:.4}],
  paths:[[0,0,0,12,1.1]],
  finds:[{id:'cruiser',x:2,z:2,y:.9,label:'Unscrew the cruiser’s tin tally-tube',
   text:'Inside is a rolled 1891 Booth timber estimate ("640,000 board feet clean pine, haul downhill to Callander"), a sharpening stone, and two broadhead arrows wrapped in oilcloth.',
   give:{broadhead:2,gold:3}}]
 },

 {id:'wind-chime-spruce',size:'stop',kind:'Fog-bell sawblades',on:'bush',
  name:'The Fog-Bell Sawblades',x:40500,z:6520,yaw:0.32,r:16,
  text:'Six retired crosscut sawblades hang by baling wire from the boughs of a tall ridge spruce so they chime with a low iron clang whenever a breeze rises, guiding lost cutters back out of fog.',
  props:[{type:'stump',x:0,z:0,a:0},{type:'bench',x:3,z:1,a:-.3},{type:'fire',x:-2,z:2,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'sawchime',x:0,z:1,y:.6,label:'Check the tin lunch pail hung on the lower limb',
   text:'A dry striker bolt, a twist of birch-bark tinder, a tin of strong juniper tonic, and two shillings left for whoever replaces a snapped wire.',
   give:{tonic:1,gold:2}}]
 },

 {
  id: "root-cellar-hops",
  size: "stop",
  kind: "Abandoned root cellar",
  on: "bush",
  name: "Wild Hops Cellar",
  x: 37400,
  z: 8440,
  yaw: 1.76,
  r: 16,
  text: "A stone-and-earth root cellar mound sits open in an old 1880s clearing, thick with wild hops that still scent the warm afternoon air.",
  sight: [
   [
    0,
    24,
    14
   ]
  ],
  buildings: [
   {
    id: "cellar",
    type: "cellar",
    x: 0,
    z: -2.8,
    a: 0.15,
    paint: 7893094,
    seed: 303,
    open: false
   }
  ],
  props: [
   {
    id: "barrels",
    type: "barrels",
    x: 3.6,
    z: 0.6,
    a: 0
   },
   {
    id: "stones",
    type: "stones",
    x: -3.6,
    z: 1,
    a: 0.3
   }
  ],
  paths: [
   [
    0,
    -1,
    0,
    12,
    1.2
   ]
  ],
  doings: [
   {
    id: "knock-cellar",
    do: "knock",
    x: 0,
    z: 0.2,
    y: 1.1,
    shared: true,
    label: "Knock on the cedar root-cellar door",
    flag: "knocked-hops",
    lines: [
     "A cool hollow boom answers from deep behind the earth bank; {all} passers-by have tested the latch before you.",
     "The dry iron strap creaks and settles shut again."
    ]
   },
   {
    id: "listen-vent",
    do: "listen",
    x: 3.6,
    z: 1,
    label: "Stand by the stone niche and smell the cool cellar draft",
    needs: "knocked-hops",
    shut: "Try the cellar door first before listening for the draft.",
    lines: [
     "Bitter green hops and damp limestone drift out past the mossy lintel, ten degrees colder than the clearing.",
     "Nora glances toward the dark ridge of turf and raises one eyebrow."
    ]
   }
  ],
  finds: [
   {
    id: "hops",
    x: 3.6,
    z: 1.2,
    y: 0.7,
    label: "Search the dry stone niche beside the cellar door",
    text: "Two stone crocks of spruce beer kept cellar-cool since last autumn, a bundle of dried yarrow, and a handful of wild hops cones.",
    give: {
     sprucebeer: 2,
     yarrow: 2
    }
   }
  ],
  people: [
   {
    id: "macilroy",
    name: "Nora MacIlroy",
    sex: "f",
    age: 51,
    craft: "roadside neighbour",
    looks: "wool shawl pinned with a brass brooch, sharp questioning gaze",
    temper: "inquisitive",
    day: [
     [
      6,
      "cellar",
      "checks hinges"
     ],
     [
      11,
      "stones",
      "gathers hops"
     ],
     [
      16,
      "barrels",
      "checks crocks"
     ],
     [
      19,
      "stones",
      "sits at dusk"
     ]
    ],
    lines: {
     hello: [
      "Did you notice how cold the stone stays even in July? Why did folks spend three seasons laying fieldstone only to leave the whole clearing to wild hops?",
      "Have you ever brewed spruce beer with vines grown over an empty roof?"
     ],
     again: [
      "Back at the cellar mound already? Did you knock twice to see if the latch finally gave, or are you after the hops?",
      "Do you suppose anybody remembers which family dug this bank in eighty-two?"
     ],
     evening: [
      "Isn’t the evening scent off those hop vines strong enough to stop a horse on the trail?"
     ],
     rain: [
      "Do you think that turf roof leaks a single drop inside, even in a downpour like this?"
     ],
     winter: [
      "Why do you suppose the snow always melts first right above the cellar vent in February?"
     ],
     known: [
      "You caught the cold limestone air off the door, didn’t you? Better than an icehouse, isn’t it?"
     ],
     trouble: [
      "What is that for? Are you planning to hold up an empty potato cellar?"
     ],
     about: [
      "Everybody clears a stump farm and leaves a cellar behind. The walls outlast the cabins by fifty years, don’t they?"
     ]
    }
   }
  ]
 },

 {id:'porcupine-salt-lick',size:'stop',kind:'Chewed salt trough',on:'bush',
  name:'The Chewed Salt Box',x:33400,z:8440,yaw:3.00,r:16,
  text:'An old homestead cattle salt-trough sits gnawed down to delicate cedar lace by ten generations of determined porcupines. White quills glint like needles in the woodchips.',
  props:[{type:'trough',x:0,z:0,a:.1},{type:'fence',x:-4,z:-3,to:[4,-3]},{type:'stump',x:3,z:2,a:0}],
  paths:[[1,1,0,12,1.1]],
  finds:[{id:'saltlick',x:3,z:3,y:.6,label:'Look inside the salt-keeper’s dry tin',
   text:'A small pouch of coarse rock salt, a sharp throwing knife left stuck in the cedar post, and two silver shillings.',
   give:{throwknife:1,gold:2}}]
 },

 {id:'sap-arch-stones',size:'stop',kind:'Sugarbush firebox',on:'bush',
  name:'Maple Bush Firebox',x:30600,z:11620,yaw:6.04,r:16,
  text:'A low fieldstone evaporator arch and a blackened tin boiling pan stand ready in a clean stand of hard maples. Dry birchbark curls wait neatly weighted under a flat river rock.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'kettle',x:0,z:1,a:0},{type:'woodpile',x:-4,z:-1,a:.3},{type:'barrels',x:3,z:-2,a:0}],
  paths:[[-3,0,3,0,2.6],[0,-3,0,11,2.0]],
  finds:[{id:'saparch',x:3,z:-1,y:.7,label:'Lift the wooden cover on the syrup keg',
   text:'Two bottles of last April’s dark amber maple syrup and a clean wooden spile tucked into a cloth sack.',
   give:{maple:2,peg:1}}]
 },

 {id:'trapper-deadfall-line',size:'stop',kind:'Trapper’s deadfall',on:'bush',
  name:'The Raccoon’s Deadfall',x:34500,z:14425,yaw:6.03,r:16,
  text:'A weathered log deadfall stands propped safely open with a forked stick and a birchbark note tacked to the trigger: "SPRUNG TWICE BY THE SAME RACCOON. KEEP THE BAIT."',
  props:[{type:'trap',x:0,z:0,a:.2},{type:'sign',x:-2,z:1,a:.3},{type:'hides',x:3,z:-2,a:-.2},{type:'stump',x:-3,z:-2,a:0}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'deadfallbox',x:0,z:1,y:.5,label:'Pick up the retired trapper’s snare bundle',
   text:'A coiled brass wire snare, a neatly carved figure-four deadfall trigger, and a cured muskrat pelt the raccoon apparently disdained.',
   give:{snare:1,deadfall:1,pelt:1}}]
 },

 {id:'hematite-test-trench',size:'stop',kind:'Iron claim trench',on:'bush',
  name:'Rust-Red Claim Trench',x:27900,z:15320,yaw:1.96,r:16,
  text:'A shallow prospector’s test trench cuts into rust-red iron-bearing rock near the South Bay trail. A wooden sample tray and brass hand-lens sit tucked dry beneath a cedar slab.',
  props:[{type:'stones',x:0,z:0,a:.3},{type:'crates',x:3,z:-1,a:-.2},{type:'sawhorse',x:-3,z:1,a:.4}],
  paths:[[0,-4,0,12,1.1]],
  finds:[{id:'hematite',x:3,z:0,y:.6,label:'Inspect the prospector’s sample tray',
   text:'Heavy rust-red chunks of rich iron ore, a sharp iron chisel, and four gold crowns tucked into the assay envelope.',
   give:{ore:3,gold:4}}]
 },

 // === STOPS: SHORE & ISLAND (8 MORE, TOTAL 15 SHORE/ISLAND) ==================
 {id:'trout-lake-ice-crib',size:'stop',kind:'Timber capstan crib',on:'shore',
  name:'Sunken Capstan Crib',x:41960,z:-8580,yaw:-0.52,r:16,
  text:'A stone-filled cedar timber crib anchors the rocky Trout Lake shore where winter harvest crews bolted their horse-capstan to haul three-hundred-pound ice cakes up the bank.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'woodpile',x:-3,z:-2,a:.3},{type:'barrels',x:3,z:-1,a:-.2},{type:'lantern',x:1,z:2,a:0}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'icecrib',x:3,z:0,y:.7,label:'Check the tarred rope barrel by the crib',
   text:'Dry hemp tackle grease, two iron ice-tongs pins, and a forgotten flask of rum spirit wrapped in wool.',
   give:{spirit:1,peg:2,gold:2}}]
 },

 {id:'north-bay-bathing-steps',size:'stop',kind:'Bathing beach steps',on:'shore',
  name:'Four Whitewashed Steps',x:34700,z:-5925,yaw:-1.57,r:16,
  text:'Four neat whitewashed cedar steps lead down onto the warm North Bay sand beside a painted coat-post holding a forgotten straw boater with a faded blue ribbon.',
  props:[{type:'bench',x:-2,z:0,a:.2},{type:'sign',x:2,z:1,a:-.1},{type:'washing',x:-4,z:-2,a:.3}],
  paths:[[0,0,0,14,1.2]],
  finds:[{id:'boater',x:2,z:2,y:.9,label:'Check the ribbon pocket in the straw boater',
   text:'A neatly folded linen bath towel, a bottle of rosewater tonic, and three silver shillings left inside the hatband.',
   give:{cloth:1,tonic:1,gold:3}}]
 },

 {id:'lavase-reed-blind',size:'stop',kind:'Duck-hunter’s blind',on:'shore',
  name:'Cedar Decoy Blind',x:37900,z:-300,yaw:1.31,r:16,
  text:'A woven cedar-bough duck blind hugs the dry marsh rim beside the La Vase mouth. Three hand-carved wooden mallard decoys sit stacked neatly on a dry cedar plank inside.',
  props:[{type:'fence',x:-3,z:2,to:[3,2]},{type:'crates',x:0,z:0,a:.2},{type:'canoe',x:4,z:5,a:-.4}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'decoys',x:0,z:1,y:.5,label:'Look inside the decoy-maker’s ammunition box',
   text:'A waterproof tin of ammo and a carved duck call tuned to a raspy autumn quack.',
   give:{ammo:2,gold:2}}]
 },

 {id:'calder-stone-beacon',size:'stop',kind:'Island navigation cairn',on:'island',
  name:'Calder Shoal Daymark',x:26960,z:-3465,yaw:-2.88,r:16,
  text:'A tall whitewashed stone navigation cairn marks the rocky western point of Calder Island where steam tugs swing clear of the submerged shoal. An iron lantern bracket juts from the top stone.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'crates',x:2,z:0,a:.2},{type:'lantern',x:0,z:1,a:0},{type:'flag',x:-2,z:-2,a:.2},{type:'rowboat',x:4,z:6,a:-.3}],
  paths:[[0,-2,0,12,1.2]],
  finds:[{id:'beacon',x:1,z:1,y:.6,label:'Open the lighthouse tender’s oil tin',
   text:'A full can of clean lamp oil, dry cotton wicks, and five gold crowns sealed in a tin tagged "For keeping Calder lit in October gales."',
   give:{oil:2,gold:5}}]
 },

 {id:'callander-volcano-rock',size:'stop',kind:'Geological landmark',on:'island',
  name:'Pink Carbonatite Pin',x:38295,z:1910,yaw:2.62,r:16,
  text:'Smooth pink-veined volcanic rock baked half a billion years ago by Callander Bay’s drowned crater rises cleanly above the waves, stamped with a brass Geological Survey benchmark pin.',
  props:[{type:'stones',x:0,z:0,a:0},{type:'telescope',x:3,z:1,a:-.4},{type:'bench',x:-3,z:1,a:.3}],
  paths:[[0,-2,0,12,1.2]],
  finds:[{id:'volcano',x:0,z:1,y:.5,label:'Read the brass benchmark & sample bag',
   text:'A canvas geological bag weighted under a pink boulder holds a carved block of soft soapstone, two dark garnets, and a field card reading "ANCIENT PIPE, CALLANDER BAY: DO NOT BLAST."',
   give:{soapstone:1,garnet:2,gold:2}}]
 },

 {
  id: "callander-driftwood-piano",
  size: "stop",
  kind: "Shipwrecked beach piano",
  on: "shore",
  name: "The Beach Upright Piano",
  x: 38108,
  z: 3808,
  yaw: 1.05,
  r: 16,
  text: "A salt-bleached upright parlour piano sits level on Callander sand right above the waves, its lower octave still true.",
  sight: [
   [
    0,
    22,
    14
   ],
   [
    0,
    -18,
    12
   ]
  ],
  props: [
   {
    id: "piano",
    type: "piano",
    x: 0,
    z: 0.2,
    a: 0
   },
   {
    id: "bench",
    type: "bench",
    x: -2.4,
    z: 0.8,
    a: 0.35
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    1.2
   ]
  ],
  doings: [
   {
    id: "beach-c",
    do: "play",
    note: 0,
    x: 0,
    z: 1.2,
    y: 0.9,
    label: "Press middle C on the salt-bleached upright",
    flag: "played-beach-piano",
    lines: [
     "Two dry spruce cones rattle down the soundboard while a warm, slightly flat C carries out over the waves.",
     "The ivory clicks under your finger and Owen beams like he is sitting in Massey Hall."
    ]
   },
   {
    id: "beach-e",
    do: "play",
    note: 4,
    x: 0.8,
    z: 1.2,
    y: 0.9,
    label: "Strike the bright E above it",
    needs: "played-beach-piano",
    shut: "Try middle C first to shake the squirrels’ spruce cones loose.",
    lines: [
     "A surprisingly clear open E rings across Callander Bay, answering the lap of water on shingle.",
     "A gull lifts off the rocks ten paces east and glides right across the harmony."
    ]
   }
  ],
  finds: [
   {
    id: "pianobench",
    x: 0,
    z: 2,
    y: 0.6,
    label: "Lift the hinged piano bench lid",
    text: "Inside, miraculously dry under wax sheet music for \"The Maple Leaf Forever,\" sit six gold crowns, a brass tuning key, and a bottle of juniper cordial.",
    give: {
     gold: 6,
     cordial: 1
    }
   }
  ],
  people: [
   {
    id: "macwhirter",
    name: "Owen MacWhirter",
    sex: "m",
    age: 59,
    craft: "piano tuner",
    looks: "brass tuning hammer in his vest pocket, wind-tousled hair, radiant smile",
    temper: "cheerful",
    day: [
     [
      6,
      "piano",
      "tunes keys"
     ],
     [
      11,
      "bench",
      "watches bay"
     ],
     [
      16,
      "piano",
      "plays scales"
     ],
     [
      19,
      "bench",
      "sits at dusk"
     ]
    ],
    lines: {
     hello: [
      "Come right up and try the middle octave! I cleared half a bushel of spruce cones out of the bass bridge this morning and she sings sweeter than any parlour upright in North Bay.",
      "Nothing like lake air to keep a spruce soundboard lively."
     ],
     again: [
      "Oh, wonderful to see you back on the shingle! The upper E held its pitch straight through last night’s dew.",
      "Sit right down on the bench whenever you want to play a hymn for the water."
     ],
     evening: [
      "I light the lantern at six and play slow Scottish airs while the water goes glassy. Best concert hall in the province."
     ],
     rain: [
      "I throw an oiled canvas sheet over the lid in a shower and wait it out by the crates. Raindrops on the case keep lovely time."
     ],
     winter: [
      "Snowbanks hold the legs steady as marble, and frost pulls the treble strings right up to concert pitch!"
     ],
     known: [
      "What a lovely clean E you struck! She really wakes up when somebody plays with a firm hand."
     ],
     trouble: [
      "Oh dear, put that away please. Felt hammers are sensitive souls."
     ],
     about: [
      "The barge captain offered me five dollars to chop it up for firewood, and I gave him two dollars instead to leave it right where it landed."
     ]
    }
   }
  ]
 },

 {id:'south-shore-skiff-ribs',size:'stop',kind:'Beached skiff ribs',on:'shore',
  name:'Bleached Skiff Ribcage',x:31200,z:6100,yaw:2.36,r:16,
  text:'The sun-bleached white-oak ribs of a wide-beamed Nipissing sailing skiff curve out of the dry South Shore beach grass. Fishermen have laid a cedar plank across the thwarts as a sunny lunch bench.',
  props:[{type:'rowboat',x:0,z:1,a:.3},{type:'bench',x:-3,z:-1,a:.1},{type:'fishrack',x:3,z:-2,a:-.3},{type:'fire',x:-2,z:3,a:0}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'skiffbox',x:0,z:0,y:.5,label:'Check the dry bow locker in the old hull',
   text:'A neat coil of tarred net-cord, two copper hull nails, and a tin of smoked whitefish rations tucked out of the sun.',
   give:{whitefish:1,peg:2,gold:3}}]
 },

 {id:'south-bay-loon-point',size:'stop',kind:'Island camp point',on:'island',
  name:'Crossed-Paddle Point',x:27640,z:10040,yaw:2.09,r:16,
  text:'A warm slab of flat South Bay granite holds a neat stone fire-ring, two weathered cedar paddles crossed above a dry birchbark shelter-pile, and an unbroken view west toward the French River islands.',
  props:[{type:'fire',x:0,z:0,a:0},{type:'stones',x:-2,z:-2,a:.2},{type:'canoe',x:3,z:5,a:-.4},{type:'woodpile',x:-3,z:2,a:.3}],
  paths:[[0,-3,0,14,1.2]],
  finds:[{id:'loonpoint',x:-2,z:-1,y:.4,label:'Check the stone tea-cache beside the hearth',
   text:'A blackened billy-can stuffed with dry juniper berries, two strips of venison jerky, a healing poultice, and three silver shillings.',
   give:{juniper:2,venison:1,poultice:1,gold:3}}]
 },

 {id:'escarpment-signal-tower',size:'camp',kind:'Two-storey semaphore tower',on:'road',
  name:'Escarpment Signal Tower',x:32930,z:-9150,yaw:-.958,r:34,
  text:'A twenty-one-metre timber semaphore and heliograph tower perched on the bare pink-granite brow above Highway 17 and Lake Nipissing, with twin red-and-white blades, stove smoke curling from its upper watch-hood, and a brass azimuth table lined up on real open-water harbours.',
  sight:[[0,34,16],[-18,26,14],[18,26,14],[0,16,12]],
  beacons:[{x:0,z:0,y:27.4,colour:0xffc25c,size:3.2,night:true,far:true}],
  buildings:[
   {id:'tower',type:'lookout',custom:'escarpment-tower',x:0,z:0,a:0,w:5.0,d:5.0,h:21.0,name:'Escarpment Signal Tower',paint:0x8a382b,seed:151},
   {id:'hut',type:'hut',custom:'escarpment-signal-shack',x:-9.2,z:-1.6,a:.45,w:4.4,d:4.0,h:2.55,name:'Signalman’s Optics Booth',paint:0xece5d4,seed:152,open:true,yard:false}
  ],
  props:[
   {id:'yard',type:'table',custom:'escarpment-yard',x:0,z:0,a:0,fixed:true},
   {id:'fire',type:'fire',x:-5.6,z:5.8,a:0},
   {id:'bench',type:'bench',x:7.2,z:4.4,a:-.35},
   {type:'woodpile',x:-12.4,z:-3.4,a:.35},
   {type:'lantern',x:2.6,z:5.8,a:0},
   {type:'lantern',x:-4.2,z:2.8,a:0},
   {type:'hitch',x:-4.6,z:18.6,a:.12}
  ],
  paths:[
   [0,31,0,5.2,1.6],
   [0,7.4,-7.8,1.2,1.2],
   [0,6.2,6.6,4.4,1.1]
  ],
  doings:[
   {id:'aim-azimuth',do:'signal',x:-1.18,z:.88,y:21.0,reach:3.2,sound:'wood',shared:true,flag:'escarpment-signal-tower.bearing',
    label:'Swing the red azimuth & semaphore lever',
    lines:[
     'Iron rods clank up the timber shaft as the twin red-and-white blades tilt into a fresh code and the brass alidade clicks onto the next real lake bearing: White Stair and the Manitou Islands at 239 degrees.',
     'You haul the notched quadrant lever forward. The semaphore arms shift cleanly against the sky while the brass heliograph mirror locks straight onto Bellsound and Callander Bay at 152 degrees.',
     'Steel cables hum in the wind as the brass sightline swings cleanly across the engraved rose toward Pinefast at 201 degrees and La Vase Divide at 124 degrees.'
    ],
    rain:'Wet iron clicks solidly into the quadrant notch while the red semaphore blades slice through the drizzle.',
    winter:'Frost flakes off the iron linkages as the semaphore arms swing crisp and bright above the snowy escarpment.'},
   {id:'flash-heliograph',do:'signal',x:1.18,z:.88,y:21.0,reach:3.2,sound:'bell',shared:true,flag:'escarpment-signal-tower.flash',
    label:'Work the twin levers & flash the brass heliograph',
    pair:{kind:'heliograph',wait:10,reach:12,leave:12,resident:'evariste',residentName:'Évariste Lépine',
     verb:'Hold the brass azimuth sight with',solo:'Work the twin signal levers with Évariste',secs:10},
    lines:[
     'One hand steadies the brass alidade while the other snaps the Venetian shutter open in crisp bursts. A bright golden shaft leaps out across Lake Nipissing, and a beat later a warm harbour light blinks back cleanly from the far horizon!',
     'Dot, dash, dot! The silvered mirror catches the high ridge light and sends a dazzling wink straight down the bearing until a distant shore lantern answers twice across twelve kilometres of water.'
    ],
    rain:'You switch from sun-mirror to the glowing oil-lamp shutter; warm amber pulses reach out through the mist until a distant shore beacon blinks steadily back.',
    winter:'In the crisp winter glare the brass mirror flashes sharp as lightning, drawing an instant double-blink from the distant icy harbour.'},
   {id:'read-azimuth',do:'read',x:0,z:.72,y:21.0,reach:2.8,
    label:'Read the engraved brass azimuth sight-table',
    lines:[
     'Deep-cut lettering circles the weathered brass compass rose: WHITE STAIR & MANITOU 239 DEG (12 KM) · BELLSOUND & CALLANDER BAY 152 DEG (12 KM) · PINEFAST 201 DEG (20 KM) · LA VASE DIVIDE 124 DEG (10 KM) · CORVENNE HARBOUR 245 DEG (2.5 KM).',
     'A scratched pencil note on the watch-hood sill adds: “Two hands make clean code: one holds the red aiming lever steady while the other snaps the brass shutter.”'
    ]},
   {id:'flash-piepan',do:'signal',x:2.4,z:11.2,reach:2.8,sound:'bell',shared:true,flag:'escarpment-signal-tower.piepan',
    label:'Flash the practice brass mirror at the tin pie-pan',
    lines:[
     'You tilt the brass practice mirror on its cedar tripod. A bright sunbeam spears across the gravel and smacks the tin pie-pan dead centre, rattling the nail with a proud kitchen clang!',
     'A chalk tally board beside the drive already credits Évariste’s wife with one confirmed reply by pie-pan.'
    ]},
   {id:'read-replies',do:'read',x:-2.6,z:11.2,reach:2.8,
    label:'Read the 1927 Confirmed Signal Replies board',
    lines:[
     'Neat white chalk lists every flash answered from the ridge this season: CORVENNE HARBOUR 142, SUN OFF A COW’S BELL 19, LAKE SERPENT (CEDAR LOG) 7, MY WIFE WITH A PIE PAN 1.'
    ]},
   {id:'ground-bell',do:'signal',x:3.2,z:4.2,reach:2.6,sound:'bell',shared:true,flag:'escarpment-signal-tower.bell',
    label:'Pull the relay bell lanyard at the tower foot',
    lines:[
     'A clear brass clang rings across the pink granite ridge and the tall red-and-white semaphore blades dip once overhead to show the cables run free.',
     'The relay bell answers sharp and bright from under its cedar hood while the iron counterweights shift gently inside the timber shaft.'
    ]}
  ],
  beasts:[{kind:'dog',x:-3.8,z:4.2,n:1}],
  finds:[
   {id:'heliograph-case',x:-9.2,z:-2.0,y:.72,label:'Open Évariste’s cedar signal case inside the Watch-Hut',
    text:'Inside a felt-lined cedar box rest spare ruby semaphore lenses, a brass bearing card, two flasks of fine lamp oil, and three silver crowns wrapped in a Corvenne Harbour signal voucher.',
    give:{gold:3,oil:2}}
  ],
  people:[
   {id:'evariste',name:'Évariste Lépine',sex:'m',age:56,craft:'escarpment signalman',
    looks:'brass spyglass tucked in his wool coat, grey moustache, weathered red railway cap',temper:'warm',
    day:[[6,[3.4,4.8],'checks semaphore cables'],[10,[4.8,5.2],'polishes brass mirror lenses'],[14,[-5.0,4.6],'tends watch stove and signal flags'],[18,'bench','watches dusk harbour beacons'],[21,'home']],
    home:'hut',
    lines:{
     hello:[
      'Climb right up those cedar stairs, friend! From twenty-seven metres on this granite brow you can sight straight across Lake Nipissing to White Stair and Callander Bay.',
      'That brass azimuth table up top is engraved to the tenth of a degree. Swing the red lever to pick a harbour, then work the shutter lever with a partner, or call me up and I will hold the sight for you!',
      'Nothing beats watching a distant harbour light blink back twelve kilometres across open water when two hands catch the sun just right.'
     ],
     again:[
      'Back up on the escarpment brow? Stove is drawing sweet in the watch-hood and the semaphore cables are oiled fresh this morning.',
      'Try dialing 152 degrees for Bellsound or 239 for White Stair; the mirror catches best when the sun sits clean above the pines.'
     ],
     evening:['Once dusk settles over Corvenne we light the high mast lantern so every captain out on Nipissing knows the ridge is awake.'],
     rain:['Cloud hides the sun-mirror, yet my watch-hood oil lamp still punches straight through the squall when you work the shutter.'],
     winter:['January frost makes the brass table shine like gold and the lake glare carries a mirror flash twenty miles clean.'],
     known:['Good pair of hands at the twin levers! Harbour masters down at Bellsound still ask who sent such a crisp steady code.'],
     trouble:['Easy with that iron near my semaphore cables! Put it away!','Step back from the tower footing right now!'],
     about:[
      'Every steamboat captain from Corvenne to Pinefast checks my two red-and-white blades before crossing the open reach.',
      'Step inside my Watch-Hut anytime you want a roof out of the ridge wind; there is always dry cedar beside the stove.'
     ]
    }}
  ]
 },

 {id:'snow-plough-depot',size:'cluster',kind:'Highway 11 snow-plough shed',on:'road',
  name:'The Snow-Plough Depot',x:43225,z:526,yaw:1.900,r:34,
  text:'A towering ochre-and-red timber snow-plough barn stands wide open beside Highway 11 with its giant rotary Snow-Eater No. 4 parked on greased rails facing a freshly heaped July test drift of flour, sawdust and goose feathers. Out front, a fourteen-foot snow-depth gauge points firmly at zero inches while an oak winter sleigh sits bolted onto four mismatched buggy wheels.',
  sight:[[0,34,26],[-18,28,20],[18,28,20]],
  beacons:[{x:0,z:-4,y:8.2,colour:0xffbe54,size:2.4,night:true,far:true}],
  buildings:[
   {id:'barn',type:'depot',custom:'snow-plough-barn',x:0,z:-4.2,a:0,w:8.6,d:11.4,h:5.4,name:'Highway 11 Snow-Plough Barn',paint:0xc99638,seed:161,open:false,yard:false},
   {id:'office',type:'hut',custom:'depot-warming-office',x:-10.2,z:-1.6,a:.36,w:5.0,d:4.4,h:2.55,name:'Depot Warming Office',paint:0x8f3426,seed:164,open:true,yard:false}
  ],
  props:[
   {id:'yard',type:'table',custom:'snow-plough-yard',x:0,z:0,a:0,fixed:true},
   {id:'fire',type:'fire',x:-7.4,z:3.2,a:0},
   {id:'bench',type:'bench',x:6.8,z:2.4,a:-.42},
   {type:'woodpile',x:-13.2,z:-4.6,a:.32},
   {type:'lantern',x:4.4,z:5.6,a:0},
   {type:'lantern',x:-4.6,z:4.4,a:0},
   {type:'hitch',x:-4.2,z:15.2,a:.10}
  ],
  paths:[
   [0,27,0,11.5,2.2],
   [0,11.5,-5.8,9.8,1.5],
   [-5.8,9.8,-8.4,1.2,1.3],
   [0,11.5,4.4,9.8,1.5],
   [4.4,9.8,3.8,3.2,1.3]
  ],
  doings:[
   {id:'test-plough',do:'signal',x:3.15,z:3.0,reach:3.2,sound:'bell',shared:true,flag:'snow-plough-depot.test',
    label:'Pull the brass throttle on Snow-Eater No. 4',
    lines:[
     'The six-blade iron turbine howls to life, Snow-Eater No. 4 lurches four feet down its greased rails, and a glorious white cyclone of pastry flour, pine sawdust and goose feathers erupts from the chute across the sunny summer gravel!',
     'Wilbrod cheers through a cloud of settling goose down: "Right on time! That July squall nearly buried Highway 11 to the hubs!"'
    ],
    rain:'Wet flour turns to pancake batter on the yellow wings while Snow-Eater No. 4 proudly clears a yard of August rain.',
    winter:'At last! Real powder roars through the spinning blades and arcs thirty feet over the snowbanks in a glittering white plume!'},
   {id:'blizzard-gong',do:'ring',x:4.8,z:12.6,reach:2.8,sound:'bell',shared:true,flag:'snow-plough-depot.gong',
    label:'Strike the iron blizzard-warning triangle',
    lines:[
     'A furious metallic clang echoes through the warm pine woods while squirrels drop cones in alarm. Not a snowflake falls within four hundred miles.',
     'Wilbrod checks the cloudless blue sky with a grim nod: "Always drill when the sun is out. A blizzard never sends a telegram."'
    ]},
   {id:'read-gauge',do:'read',x:6.2,z:8.6,reach:2.8,
    label:'Check the fourteen-foot Highway 11 snow-depth gauge',
    lines:[
     'Bold red paint marks the 1926 record at fourteen feet eight inches near the treetops. Down at your boots, a bright red tin arrow rests firmly in blooming dandelions beside TODAY: 0 IN.',
     'Scratched in pencil beside the zero mark: "July 14: Breeze from Cochrane felt nippy. Put chains on anyway. - W.L."'
    ]},
   {id:'inspect-crew',do:'read',x:-4.0,z:3.2,reach:3.2,
    label:'Meet Wilbrod’s July Blizzard Crew',
    lines:[
     'Three burlap pastry-flour sacks stacked into snowmen stand guard around the July campfire in wool toques, plaid scarves and wooden carrot noses: STAN (SHOVEL #1), MAURICE (SHOVEL #2), and THE NEW GUY, who has slumped flat into a puddle of flour.'
    ]},
   {id:'inspect-sled',do:'read',x:-6.6,z:7.8,reach:3.2,
    label:'Inspect Wilbrod’s All-Season Wheeled Sleigh',
    lines:[
     'A handsome crimson winter cutter sits bolted absurdly high onto four mismatched buggy wheels, with giant webbed snowshoes strapped to the side and a wool lap-rug ready for a twenty-eight-degree heatwave.',
     'A hand-painted shingle reads: "ALL-SEASON SLEIGH · PATENT PENDING · WHEELS FOR JULY, RUNNERS FOR AUGUST."'
    ]}
  ],
  beasts:[{kind:'horse',x:-9.6,z:7.2,n:1}],
  finds:[
   {id:'drift-calipers',x:-10.64,z:-2.72,y:.88,label:'Open Wilbrod’s winter-readiness strongbox inside the Warming Office',
    text:'Inside a wool-lined tin box sit brass snow-drift calipers, three pairs of knitted mittens labelled EMERGENCY JULY USE, a spare bottle of kerosene, and three silver crowns.',
    give:{gold:3,oil:2}}
  ],
  people:[
   {id:'wilbrod',name:'Wilbrod Lajoie',sex:'m',age:54,craft:'snow-plough foreman',
    looks:'heavy wool ear-flap winter cap worn in July, thick red knit scarf, flour-dusted coveralls',temper:'earnest',
    day:[[6,[4.4,5.4],'greases Snow-Eater skids'],[10,[4.8,9.2],'measures zero inches on snow gauge'],[14,[-4.8,5.6],'tightens buggy wheels on sleigh'],[18,'bench','watches sky for early blizzards'],[21,'home']],
    home:'office',
    lines:{
     hello:[
      'Easy past that July test drift, friend! Took me four bags of pastry flour and two burst goose pillows to build a proper Highway 11 snowbank, and nobody is sneezing on it before the drill!',
      'Go ahead and pull the brass throttle beside Snow-Eater Number Four if you want to see her chew. Folks on the highway laugh in July, right up until November catches them in summer boots!'
     ],
     again:[
      'Still reading zero inches on the fourteen-foot gauge, eh? Do not let that sunshine fool you; there was a crisp breeze off Cochrane this morning and I already put chains on the spare axle.',
      'Step into my Warming Office if you feel a chill. I keep the stove roaring all summer so the chimney never forgets how to draw.'
     ],
     evening:['Dusk drops fast on Highway 11. Could freeze any hour now, even in August, so I leave Snow-Eater Number Four pointed straight at the turnout.'],
     rain:['Rain is just snow that has not made up its mind yet! One cold gust from the north and we will be glad those rotary blades are oiled.'],
     winter:['Ha! Look at that gauge now! Who is laughing at Wilbrod Lajoie today? Stand clear of the chute and watch Snow-Eater Number Four earn every penny!'],
     known:['Good steady hand on that brass throttle! You ever want winter work on Highway 11, I have spare ear-flaps and a shovel waiting with your name on it.'],
     trouble:['Whoa there! Keep that hardware away from my rotary blades!','Step back from Snow-Eater Number Four right now!'],
     about:[
      'My All-Season Sleigh has four buggy wheels bolted right under the oak runners. One wrench and five minutes, and she goes from gravel to six-foot drifts without missing a mail sack.',
      'They sent me twelve barrels of road salt and a new tin horn in June. If a blizzard hits Tuesday afternoon, Highway 11 stays open to the ditch!'
     ]
    }}
  ]
 },
 {id:'highway-69-toll-arch',size:'cluster',kind:'Granite toll-arch and weighbridge',on:'road',
  name:'The Stone Toll-Arch & Gravity-Wagon Scale',x:40569,z:18144,yaw:-2.763,r:32,
  text:'A towering coursed granite bridge-toll arch straddles a gravel weigh-lane beside Highway 534 with a striped wooden boom, a creaking oak weighbridge counterbalanced by a chained one-ton test boulder, and a dry-stone weigh-alcove still collecting a penny for a bridge moved ten miles south in 1904.',
  sight:[[0,10,16],[0,-10,14],[8,8,14],[-8,4,14]],
  beacons:[{x:0,z:-2.5,y:7.6,colour:0xffb858,size:2.0,night:true,far:true}],
  buildings:[
   {id:'arch',type:'depot',custom:'toll-arch-monument',x:0,z:-2.5,a:0,w:8.6,d:3.4,h:7.4,name:'County Bridge Toll-Arch & Scale',paint:0xb9aca1,seed:191,open:false,yard:false},
   {id:'alcove',type:'hut',custom:'toll-arch-alcove',x:-7.8,z:2.2,a:1.5708,w:4.6,d:4.2,h:2.65,name:'Dry-Stone Toll-Keeper’s Alcove',paint:0xb4a79c,seed:192,open:true,yard:false}
  ],
  props:[
   {id:'yard',type:'table',custom:'toll-arch-yard',x:0,z:0,a:0,fixed:true},
   {id:'bench',type:'bench',x:4.8,z:2.2,a:-1.1},
   {type:'lantern',x:-6.2,z:5.8,a:0},
   {type:'lantern',x:4.4,z:4.2,a:0},
   {type:'hitch',x:8.2,z:4.6,a:-.3}
  ],
  paths:[
   [0,14,0,-10,3.2],
   [-5.5,2.2,0,2.2,1.8],
   [-4.4,4.6,0,4.6,1.5],
   [6.8,7.8,2.0,8.2,1.6]
  ],
  finds:[
   {id:'unissued-toll-tokens',x:-8.2,z:0.9,y:1.25,label:'Check behind Drawer 1904 in the toll-token cabinet',
    text:'Behind twenty-four cubbies of untouched brass penny-toll tokens sit four silver crowns, a waxed brass plumb weight, and a neatly folded receipt marked PAID IN FULL (NO BRIDGE).',
    give:{gold:4,tools:1,oil:1}}
  ],
  doings:[
   {id:'weigh-yourself',do:'measure',x:0,z:-2.5,reach:3.6,sound:'bell',shared:true,flag:'highway-69-toll-arch.weigh',
    label:'Step onto the oak gravity-wagon weighbridge',
    lines:[
     'Oak planks groan under your boots as the overhead iron balance beam tips, the chained one-ton test boulder swings softly off the east pier, and the brass toll bell clangs once over the empty highway.',
     'The iron pointer settles squarely on TWO HUNDREDWEIGHT AND CHANGE, ONE PENNY OWING FOR A BRIDGE TEN MILES SOUTH.'
    ],
    rain:'Rainwater streams off the chained one-ton test boulder while the wet oak weighbridge dips with a muffled groan and a clear brass clang.',
    winter:'Frost snaps off the balance-beam pivot while the one-ton granite counterweight rocks gently through the drifting snow.'},
   {id:'drop-toll-boom',do:'signal',x:-2.15,z:-0.85,reach:3.4,sound:'bell',shared:true,flag:'highway-69-toll-arch.boom',
    label:'Crank the red-and-white striped toll boom',
    lines:[
     'Cast-iron counterweight gears click briskly as the striped wooden boom drops level across the gravel weigh-lane, holding back zero wagons with full county authority.',
     'Far up the empty stretch of Highway 534, a crow declines to pay the penny and flies straight over the granite keystone.'
    ]},
   {id:'read-toll-ledger',do:'read',x:-4.4,z:4.6,reach:3.2,
    label:'Read the Highway 534 chalk toll ledger',
    lines:[
     'Neat white chalk totals the entire season: WAGONS TOLLED THIS YEAR: 2 (BOTH WERE ME). LAST ACTUAL BRIDGE CROSSING: MAY 1904.',
     'Below it in careful capitals: STEP ON THE WEIGHBRIDGE TO RING THE BELL.'
    ]},
   {id:'test-boot-scale',do:'measure',x:-6.6,z:2.5,reach:3.0,sound:'bell',shared:true,flag:'highway-69-toll-arch.boot-scale',
    label:'Weigh your boots in the hanging brass alcove pan',
    lines:[
     'Three brass chains chime as the giant hanging scale-pan dips under your pack, wobbles twice, and settles to the nearest half-ounce of wet Nipissing mud.',
     'The framed 1904 Bridge Tariff beside the stone wall certifies that heavy boots are weighed free of charge.'
    ]}
  ],
  people:[
   {id:'ovide',name:'Ovide Lajeunesse',sex:'m',age:64,craft:'retired county weighmaster',
    looks:'green celluloid clerk visor, brass penny-changer clipped to his waistcoat, pockets clinking with unissued 1904 toll tokens',temper:'stubborn',
    day:[[6,[-2.6,2.2],'greases striped toll boom'],[10,[-2.5,4.8],'chalks Highway 534 toll ledger'],[14,[3.6,1.6],'checks chained one-ton test boulder'],[18,'bench','watches empty highway for wagons'],[21,'home']],
    home:'alcove',
    lines:{
     hello:[
      'Whoa there, exact penny ready! Yes, the county bridge moved ten miles south in 1904, but the granite arch stayed put and nobody sent me a letter cancelling the toll.',
      'Step onto the oak weighbridge if you want a certified tare weight. The chained one-ton test boulder on the east pier never lies, except in a brisk crosswind.'
     ],
     again:[
      'Two wagons tolled this year and both of them were my own buckboard coming back from Callander. Still counts on the ledger if I pay myself.',
      'Drop your boots in the hanging brass scale-pan inside my stone alcove. Heavy Nipissing mud is weighed free of charge under Article Five.'
     ],
     evening:['Carriage lanterns go up at dusk whether a wagon shows or not. A county road board inspector could ride by any decade now.'],
     rain:['Wet oak adds four pounds to the weighbridge deck. I subtract a half-penny in my head so nobody gets cheated.'],
     winter:['Snow drifts right under the arch, which saves me lowering the striped boom until April.'],
     known:['Ah, my finest repeat customer! Pull the boom lever if you like; you have already paid enough mud to cross three imaginary bridges.'],
     trouble:['Hold on now! Put that iron down before you chip the 1904 keystone!','Nobody shoots at a county weighmaster while the boom is down!'],
     about:[
      'Got twenty-four pigeonholes of gleaming brass penny-tokens sitting inside the alcove. Any week now the county will remember where they left the bridge.',
      'Folks heading up Highway 654 swear a beaver stacked timber cleaner than our road gang. Wait till they see my chained one-ton granite boulder.'
     ]
    }}
  ]
 },
 {id:'hwy534-shortcut-gate',size:'stop',kind:'Fenceless highway gate',on:'road',
  name:'The Fence Gate With No Fence',x:38700,z:19076,yaw:-2.845,r:16,
  text:'Two monumental coursed granite pillars hold a freshly painted five-bar white farm gate standing utterly alone in open grass beside Highway 534, with not one inch of fence attached to either side.',
  props:[
   {id:'gate',type:'sign',custom:'fence-gate-no-fence',x:0,z:0,a:0}
  ],
  paths:[[0,6,0,-4,1.6]],
  finds:[
   {id:'fenceless-cowbell',x:1.4,z:0.2,y:.9,label:'Check the brass cowbell hung on the gate latch',
    text:'Tucked inside the dangling brass cowbell are two copper road coins, a brass tripbell, and a pencil note: THANK YOU FOR SHUTTING THE GATE.',
    give:{gold:2,tripbell:1}}
  ],
  doings:[
   {id:'swing-fenceless-gate',do:'signal',x:0,z:0.8,reach:3.4,sound:'wood',shared:true,flag:'hwy534-shortcut-gate.swing',
    label:'Unlatch and swing the gate with no fence',
    lines:[
     'Iron strap hinges creak dutifully as the five-bar white gate swings wide across nothing at all while open meadow stretches unbroken to both sides.',
     'The red stencil painted straight on the white middle rail insists: KEEP SHUT, NO EXCEPTIONS, even with a giant brass padlock guarding open meadow.'
    ]}
  ]
 },
 {id:'hwy654-upside-down-canoe',size:'stop',kind:'Overturned canoe shelter',on:'road',
  name:'The Upside-Down Canoe Bus-Shelter',x:31521,z:9675,yaw:-1.195,r:16,
  text:'A long red cedar-strip canoe rests overturned atop four peeled white-pine posts beside Highway 654, sheltering a split-log bench, crossed paddles, and a swinging tin kettle.',
  props:[{id:'shelter',type:'sign',custom:'upside-down-canoe-shelter',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'canoe-thwart-stash',x:0,z:.2,y:1.6,label:'Feel inside the hanging tin kettle under the canoe',
    text:'Dry matches, two silver crowns, and a cedar birch-bark bus ticket punched for Callander Stage Line sit rattling inside the battered tin kettle.',
    give:{gold:2,oil:1}}
  ],
  doings:[
   {id:'drum-canoe-roof',do:'signal',x:0,z:.6,reach:3.2,sound:'wood',shared:true,flag:'hwy654-upside-down-canoe.tap',
    label:'Rap on the overturned canoe roof',
    lines:[
     'The cedar hull booms like a bass drum over the split-log bench while the tin kettle swings back and forth under the middle thwart.',
     'No stagecoach has stopped on Highway 654 since 1907, yet the roof stays drier than half the barns in the township.'
    ]}
  ]
 },
 {id:'hwy654-boot-tree',size:'stop',kind:'Boot-hung pine snag',on:'road',
  name:'The Old Boot Cedar',x:31857,z:10510,yaw:-1.201,r:16,
  text:'A gnarled white-pine snag beside Highway 654 carries fourteen mismatched logging boots, rubber galoshes, and one bright red Sunday slipper dangling by their laces from every dead limb.',
  props:[{id:'snag',type:'sign',custom:'old-boot-cedar',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'red-slipper-coin',x:-.4,z:.6,y:.3,label:'Check inside the muddy boot resting at the roots',
    text:'Tucked into the dry toe of a retired river-driver boot are three copper coins, a leather shoelace hank, and a brass heel tap.',
    give:{gold:2,cloth:1}}
  ],
  doings:[
   {id:'sway-boot-tree',do:'signal',x:0,z:.9,reach:3.2,sound:'wood',shared:true,flag:'hwy654-boot-tree.toss',
    label:'Give the lowest hanging boot a swing',
    lines:[
     'Leather heels knock together all the way up the dead pine snag while the bright red Sunday slipper spins solemnly four metres overhead.',
     'Nobody admits who threw the first pair up, only that every tired teamster on Highway 654 felt obliged to add one more.'
    ]}
  ]
 },
 {id:'hwy654-beaver-toll-pile',size:'stop',kind:'Beaver-stacked timber pyramid',on:'road',
  name:'The Beaver’s Lumber Stack',x:32217,z:11389,yaw:-1.19,r:16,
  text:'Ten white-pine logs with fresh pencil-chewed ends lie stacked in a suspiciously neat pyramid between two gnawed stumps, crowned with a brass surveyor spirit-level.',
  props:[{id:'stack',type:'sign',custom:'beavers-lumber-stack',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'beaver-plumb-stash',x:0,z:.2,y:1.2,label:'Inspect the woodchip heap beside the left gnawed stump',
    text:'Half-buried in pale pine shavings sit a sharp timber scribe, two brass washers, and two silver crowns dropped by a bewildered foreman.',
    give:{gold:2,wood:2}}
  ],
  doings:[
   {id:'check-beaver-level',do:'measure',x:0,z:.9,reach:3.2,sound:'wood',shared:true,flag:'hwy654-beaver-toll-pile.check',
    label:'Check the brass spirit-level atop the chewed pine stack',
    lines:[
     'The green glass bubble sits dead centre between the brass hairs while the top chewed billet rocks gently under your knuckles.',
     'Every single log is chewed to within a quarter-inch of eight feet, which puts the township road gang firmly to shame.'
    ]}
  ]
 },
 {id:'hwy654-giant-fishing-chair',size:'stop',kind:'Oversized Muskoka chair',on:'road',
  name:'The Twelve-Foot Loon-Watch Chair',x:32552,z:12278,yaw:1.938,r:16,
  text:'A spruce-green Muskoka chair standing nearly four metres tall faces Highway 654 with a tiny wooden step-stool beside one leg and a bamboo fishing rod jammed into its tin-can cupholder.',
  props:[{id:'chair',type:'sign',custom:'giant-loon-watch-chair',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'giant-chair-cupholder',x:-1.1,z:.7,y:1.7,label:'Reach into the red tin-can cupholder on the huge armrest',
    text:'Inside the oversized tin cupholder sit three bright copper fishing spoons, a spool of braided line, and two silver crowns.',
    give:{gold:2,cloth:1}}
  ],
  doings:[
   {id:'ring-chair-rod',do:'signal',x:-.8,z:1.2,reach:3.4,sound:'bell',shared:true,flag:'hwy654-giant-fishing-chair.ring',
    label:'Tug the giant bamboo fishing rod to ring the bite-bell',
    lines:[
     'The long cane pole whips back and forth over the roadside ditch, chiming its tiny brass bite-bell despite being two miles from the nearest pickerel.',
     'From the tiny wooden step-stool beside the front leg, even climbing onto the seat looks like an alpine expedition.'
    ]}
  ]
 },
 {id:'hwy654-granite-anvil-stump',size:'stop',kind:'Roadside anvil stump',on:'road',
  name:'The Blacksmith’s Stump & Ringing Anvil',x:32927,z:13151,yaw:-1.163,r:16,
  text:'A massive flared white-pine stump bound with iron wagon-tire hoops carries a chained cast-iron anvil, a hanging striking hammer, an oak quench barrel, and a leaning wagon wheel midway down Highway 654.',
  props:[{id:'anvil',type:'sign',custom:'anvil-pine-stump',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'quench-barrel-iron',x:1.2,z:.4,y:.8,label:'Fish along the rim of the oak quench barrel',
    text:'Wedged beneath the top iron hoop are two cold-forged horseshoe nails, an iron bar stub, and three silver crowns left for emergency tire repairs.',
    give:{gold:3,ore:1}}
  ],
  doings:[
   {id:'ring-roadside-anvil',do:'ring',x:0,z:.9,reach:3.2,sound:'bell',shared:true,flag:'hwy654-granite-anvil-stump.strike',
    label:'Swing the hanging hammer onto the chained anvil',
    lines:[
     'A bright clear steel note rings half a mile through the white pines as the iron hammer rebounds off the horned anvil face.',
     'Whoever chained this hundred-pound anvil to an iron-hooped stump clearly expected highwaymen with remarkably strong backs.'
    ]}
  ]
 },
 {id:'hwy654-upside-down-stovepipe',size:'stop',kind:'Freestanding granite hearth',on:'road',
  name:'The Kettle-Boil Fire-Arch',x:33262,z:14041,yaw:1.99,r:16,
  text:'A full coursed Shield granite cabin fireplace and tall chimney stack stand utterly alone in the open bush beside Highway 654, complete with glowing coals, a swinging iron kettle, and neatly stacked pine billets.',
  props:[{id:'hearth',type:'sign',custom:'kettle-boil-fire-arch',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'mantel-tea-tin',x:0,z:.4,y:2.0,label:'Check the granite mantel ledge above the open firebox',
    text:'Behind a blackened tea tin sit dry birch-bark tinder, a tin mug, and two silver crowns for the next traveller who needs hot tea.',
    give:{gold:2,oil:1}}
  ],
  doings:[
   {id:'swing-hearth-kettle',do:'warm',x:0,z:1.0,reach:3.4,sound:'fire',shared:true,flag:'hwy654-upside-down-stovepipe.boil',
    label:'Swing the blackened kettle over the open granite hearth',
    lines:[
     'Warm orange embers snap beneath the iron kettle while pine smoke curls neatly up a five-metre chimney with not one cabin wall left around it.',
     'It is the finest draught-free kitchen on Highway 654, provided the wind stays out of the north-west.'
    ]}
  ]
 },
 {id:'hwy654-sawhorse-horse',size:'stop',kind:'Saddled pine-log horse',on:'road',
  name:'The Pine-Log Wooden Horse',x:33015,z:14726,yaw:-2.74,r:16,
  text:'A life-sized horse built from white-pine log rounds, four splayed sawhorse legs, tin-funnel ears, a broom tail, and a genuine leather saddle stands hitched politely to a granite post beside an empty tin oat-bucket.',
  props:[{id:'horse',type:'sign',custom:'pine-log-horse',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'oat-bucket-stash',x:1.4,z:-.2,y:.3,label:'Peek inside the tin oat-bucket beside the wooden horse',
    text:'Instead of oats, the shiny bucket holds pine cones, a spare saddle cinch buckle, and two silver crowns.',
    give:{gold:2,cloth:1}}
  ],
  doings:[
   {id:'pat-pine-horse',do:'signal',x:.6,z:.9,reach:3.2,sound:'wood',shared:true,flag:'hwy654-sawhorse-horse.pat',
    label:'Pat the saddled pine-log horse on the neck',
    lines:[
     'The pine-log head nods politely on its iron hinge while both tin-funnel ears rattle in the breeze.',
     'Easy on oats, immune to blackflies, and guaranteed never to bolt at a motor horn.'
    ]}
  ]
 },
 {id:'hwy654-bottle-organ',size:'stop',kind:'Roadside glass bottle organ',on:'road',
  name:'The Road-Crew Glass Bottle Organ',x:32214,z:15119,yaw:-2.459,r:16,
  text:'Nine green, amber, and cobalt glass bottles hang at graduated lengths on twine from a white-pine crossbar set between two Shield granite cairns, with a tethered wooden mallet ready beside the right post.',
  props:[{id:'organ',type:'sign',custom:'bottle-wind-organ',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'bottle-cairn-coins',x:-1.4,z:.4,y:.7,label:'Check the flat stone atop the left granite cairn',
    text:'Stacked neatly under a cobalt bottle stopper are three silver crowns left as busking wages by passing teamsters.',
    give:{gold:3}}
  ],
  doings:[
   {id:'play-bottle-organ',do:'ring',x:0,z:.9,reach:3.4,sound:'bell',shared:true,flag:'hwy654-bottle-organ.play',
    label:'Sweep the wooden mallet across the hanging glass bottles',
    lines:[
     'Nine coloured bottles swing and chime a bright pentatonic scale across the gravel shoulder, with the amber ginger-beer bottle carrying a fine hollow bass.',
     'A blue jay perched in the spruce answers half a step flat.'
    ]}
  ]
 },
 {id:'hwy654-wheelbarrow-planter',size:'stop',kind:'Retired barrow cairn',on:'road',
  name:'The Retired Wheelbarrow & Granite Cairn',x:31431,z:15561,yaw:-2.654,r:16,
  text:'An iron-wheeled road-crew barrow stands tipped upright inside a collar of dressed Shield granite slabs, overflowing with wild goldenrod beside a brass surveyor tripod and a cracked millstone seat.',
  props:[{id:'barrow',type:'sign',custom:'wheelbarrow-granite-cairn',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'barrow-goldenrod-tin',x:0,z:.2,y:.9,label:'Part the goldenrod inside the tipped wheelbarrow tray',
    text:'Tucked dry beneath the wooden rim sit a brass plumb bob, an oil can, and two silver crowns.',
    give:{gold:2,tools:1}}
  ],
  doings:[
   {id:'spin-barrow-wheel',do:'signal',x:.7,z:.8,reach:3.2,sound:'wood',shared:true,flag:'hwy654-wheelbarrow-planter.spin',
    label:'Spin the squeaky iron wheelbarrow wheel',
    lines:[
     'The spoked iron wheel whirs briskly overhead with a cheerful dry squeak that could wake a sleeping surveyor three concessions away.',
     'After ten miles of crushed Highway 654 granite, this barrow earned its retirement in flowers.'
    ]}
  ]
 },
 {id:'hwy654-copper-horn-post',size:'stop',kind:'Inland brass foghorn tripod',on:'road',
  name:'The Copper Fog-Horn Turnout',x:30812,z:16351,yaw:1.713,r:16,
  text:'A tall cedar tripod beside the Highway 654 bridge approach holds a massive flared brass hand-bellows foghorn aimed north up the valley, topped by a fluttering red canvas windsock.',
  props:[{id:'foghorn',type:'sign',custom:'copper-foghorn-tripod',x:0,z:0,a:0}],
  paths:[[0,6,0,-2,1.6]],
  finds:[
   {id:'foghorn-deck-box',x:0,z:.4,y:1.6,label:'Check beneath the leather bellows board',
    text:'Tucked on the cedar bellows shelf sit a tin of valve grease, a brass whistle, and three silver crowns.',
    give:{gold:3,oil:1}}
  ],
  doings:[
   {id:'pump-inland-foghorn',do:'signal',x:.5,z:.9,reach:3.4,sound:'horn',shared:true,flag:'hwy654-copper-horn-post.blow',
    label:'Pump the wooden handle on the inland brass foghorn',
    lines:[
     'The red leather bellows wheezes once before the big brass bell unleashes a solemn steamer blast straight up Highway 654, thirty miles from open lake water.',
     'The red canvas windsock snaps briskly overhead while every crow along the bridge clears the valley.'
    ]}
  ]
 }
]
