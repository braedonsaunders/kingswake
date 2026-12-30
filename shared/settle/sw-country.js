// Highways 535 & 64 and the French River country (south-west Nipissing).
// Walkable settlements and substantial roadside/river places, kept clear of
// Dokis 9, French River 13, and the new city sites. Text-only residents (voiceAfter).

const daoustRidgeWaystation={
 id:'daoust-ridge-waystation',size:'village',kind:'Highway waystation & rooms',on:'road',
 name:'Daoust Ridge Waystation',x:-36082,z:12495,yaw:1.57,r:64,
 text:'A granite-crest stopping town on Highway 64 between Daoust Bay and Noelville: a red-ochre inn with warm rooms, a stage and mail depot, an axle forge, freight stables, a cedar shingle mill, and an eleven-metre Ontario Forestry mirror lookout tower glinting over the pines.',
 sight:[
  [0,34,14],[30,34,14],[-30,34,14],[11.5,13.5,12],[0,8,16],[-12.5,9.0,12],[-26.5,12.5,10],[30.5,-1.5,10]
 ],
 buildings:[
  {id:'inn',type:'inn',x:-12.5,z:9.0,a:.42,name:'Bérubé’s Ridge House',paint:0x823e31,seed:61,open:true},
  {id:'depot',type:'depot',x:-26.5,z:12.5,a:.12,name:'Hwy 64 Stage & Mail Depot',paint:0x4d6352,seed:68,open:true},
  {id:'store',type:'store',x:-13.0,z:-7.5,a:1.05,name:'Daoust Provision Shed',paint:0x665441,seed:62,open:true},
  {id:'smithy',type:'smithy',x:2.5,z:-14.0,a:.05,name:'Lavoie Axle & Tire',paint:0x4a443e,seed:63,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:-16.0,z:-21.5,a:.32,name:'Teamster Bunkhouse',paint:0x5e4d3c,seed:64,open:true},
  {id:'stable',type:'stable',x:17.5,z:-8.5,a:-.95,name:'Ridge Freight Stable',paint:0x714132,seed:65,open:true},
  {id:'cabin',type:'cabin',x:24.5,z:11.5,a:-.48,name:'Fire-Ranger’s Signal Cabin',paint:0x485846,seed:69},
  {id:'mill',type:'mill',x:30.5,z:-1.5,a:-1.38,name:'Daoust Cedar Shingle Mill',paint:0x6f5842,seed:70},
  {id:'icehouse',type:'icehouse',x:-25.5,z:-1.0,a:.62,name:'Ridge Ice & Cheddar Cellar',paint:0x6b6458,seed:66},
  {id:'cookhouse',type:'cookhouse',x:-36.0,z:4.5,a:.28,name:'Bérubé Summer Kitchen',paint:0x8c7050,seed:71},
  {id:'house',type:'house',x:-31.0,z:-15.5,a:.48,name:'Lavoie Wheelwright’s House',paint:0x4d5e6b,seed:72},
  {id:'smokehouse',type:'smokehouse',x:15.5,z:-22.5,a:-.25,name:'Cedar Smokehouse',paint:0x534538,seed:73},
  {id:'sugarshack',type:'sugarshack',x:28.5,z:-17.5,a:-.75,name:'Ridge Sugar-Shack',paint:0x69533e,seed:74},
  {id:'henhouse',type:'henhouse',x:-2.5,z:-25.5,a:.15,name:'Inn Poultry Coop',paint:0x7c6f5d,seed:75},
  {id:'privy',type:'privy',x:-25.5,z:-26.5,a:.35,name:'Waystation Privy',paint:0x594e42,seed:67}
 ],
 props:[
  {id:'waystation-sign',type:'sign',custom:'waystation-sign',x:-5.6,z:23.2,a:.15,text:'DAOUST RIDGE · ROOMS & FORGE'},
  {id:'heliotrope-tower',type:'sign',custom:'heliotrope-tower',x:11.5,z:13.5,a:-.45},
  {id:'heliotrope-vane',type:'stones',custom:'heliotrope-vane',x:11.5,z:3.5,a:0},
  {id:'vane-bench',type:'bench',x:9.0,z:3.6,a:1.5},
  {id:'hitch-front',type:'hitch',x:-8.8,z:16.8,a:.12},
  {id:'water-trough',type:'trough',x:-5.6,z:16.6,a:.08},
  {id:'depot-hitch',type:'hitch',x:-24.5,z:18.2,a:.1},
  {id:'depot-crates',type:'crates',x:-29.8,z:17.2,a:.15},
  {id:'depot-bench',type:'bench',x:-21.2,z:14.2,a:.25},
  {id:'cookfire',type:'fire',x:-1.8,z:3.2,a:0},
  {id:'yard-bench',type:'bench',x:-4.6,z:4.4,a:.52},
  {id:'pump',type:'pump',x:2.6,z:3.6,a:0},
  {id:'freight-cart',type:'cart',x:6.2,z:-3.8,a:-.42},
  {id:'stage-sledge',type:'sledge',x:-19.5,z:16.8,a:.35},
  {id:'forge-grind',type:'grindstone',x:7.0,z:-10.2,a:.3},
  {id:'axle-crates',type:'crates',x:-3.8,z:-12.8,a:.22},
  {id:'wood-stack',type:'woodpile',x:-2.2,z:-18.4,a:.15},
  {id:'mill-sawhorse',type:'sawhorse',x:23.8,z:-1.0,a:.4},
  {id:'mill-wood',type:'woodpile',x:25.2,z:-5.2,a:.2},
  {id:'mill-barrels',type:'barrels',x:24.2,z:4.2,a:-.3},
  {id:'store-barrels',type:'barrels',x:-5.6,z:-6.8,a:.25},
  {id:'yard-table',type:'table',x:-4.2,z:9.5,a:.15},
  {id:'washing',type:'washing',x:-21.5,z:-9.5,a:.7},
  {id:'house-garden',type:'garden',x:-36.5,z:-8.5,a:.2},
  {id:'sugar-kettle',type:'kettle',x:22.8,z:-16.8,a:0},
  {type:'woodpile',x:19.5,z:-1.5,a:.9},
  {id:'gate-lantern',type:'lantern',x:4.4,z:22.8,a:0},
  {type:'lantern',x:-4.2,z:10.8,a:0},
  {type:'lantern',x:-21.5,z:17.2,a:0},
  {type:'lantern',x:2.8,z:-8.5,a:0},
  {id:'tower-post',type:'lantern',x:9.2,z:12.4,a:0},
  {type:'lantern',x:10.2,z:-4.2,a:0},
  {type:'lantern',x:22.2,z:2.5,a:0}
 ],
 paths:[
  [0,29,0,12,2.6],
  [0,12,0,-6,2.4],
  [0,12,-7.5,10,1.9],
  [-7.5,10,-25.5,16.5,2.0],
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
  {kind:'horse',x:13.8,z:-1.2,n:2,a:-1.1},
  {kind:'horse',x:-18.2,z:18.5,n:1,a:.3},
  {kind:'dog',x:-5.2,z:11.2,n:1,a:.4},
  {kind:'hen',x:-6.2,z:-23.0,n:4}
 ],
 doings:[
  {id:'heliotrope-signal',do:'signal',x:11.5,z:11.8,reach:2.8,flag:'daoust-mirrored',
   label:'Aim the ridge heliotrope mirror',
   pair:{kind:'heliotrope',wait:10,reach:14,leave:14,resident:'duncan',residentName:'Duncan McAllister',
    verb:'Man the granite sight-vane with',solo:'Flash the mirror with Duncan',secs:16},
   lines:[
    'You tilt the brass mirror to catch the sun and snap the shutter open. A sharp silver blade of light cuts south over the pines toward Daoust Bay.',
    'Three quick clicks of the brass louver. Far out past the green crest, a faint spark answers and goes out.'
   ],
   rain:'Rain beads on the silvered glass. You wipe the rim dry with your cuff and flash a dull copper glint under the cloud deck.',
   winter:'Cold air makes the mirror flash keen as an icicle. Hoarfrost dusts the azimuth brass.'},
  {id:'code-card',do:'read',x:10.3,z:13.6,reach:2.6,flag:'daoust-code-read',
   label:'Read Duncan’s forestry signal card',
   lines:[
    'Bolted to the sighting table is an official Ontario Forestry brass card: "S = Smoke, W = Water, R = Rangers." Someone has scrawled over it in thick grease-pencil: "P = Pea-soup hot at Bérubé’s, M = Moose blocking the cut, B = Bailiff heading west, hide the barrel."',
    'Under the last line, in smaller pencil: "Ignore Thursday smoke. Tin plate on a cedar pole. Ask Duncan."'
   ],
   rain:'Rain rolls cleanly off the grease-pencil letters. "P = Pea-soup hot at Bérubé’s" reads brightest of all.',
   winter:'Frost frames the brass plate. Somebody has added "C = Cold enough to freeze the grease-pot" in the margin.'},
  {id:'midnight-ruts',do:'look',x:18.8,z:-14.2,reach:2.8,flag:'daoust-v1-ruts',
   label:'Inspect the midnight wagon ruts behind the stable',
   lines:[
    'Deep iron-tire ruts bypass the front gravel and skirt the pine brush behind the stable. Pressed into the red mud sit fresh cedar-shingle curls and a bent strip of stove-pipe wire.',
    'Whoever pulled through at midnight knew every granite shelf off Highway 64 and did not want Nadine’s lantern on their load.'
   ],
   rain:'Rain pools dark in the iron ruts, floating pale cedar-shingle curls toward the ditch.',
   winter:'Two narrow sledge-runner scars cut the frozen drift behind the stable, littered with dry cedar shavings.'},
  {id:'freight-ledger',do:'read',x:-9.6,z:-6.6,reach:2.8,needs:'daoust-v1-ruts',
   shut:'Nadine’s Highway 64 freight ledger lies open on the counter, tidy as a church roll. You have no reason to doubt a page yet.',
   flag:'daoust-v2-ledger',
   label:'Cross-check Thursday night in Nadine’s freight ledger',
   lines:[
    'Thursday night shows a sharp ink smudge right under "11:40 PM: Ridge smoke alarm (S-S-S), patrol rode east." Underneath the smudge, faint pencil tallies count three heavy loads slipping west while the road stood empty.',
    'A tiny grease-pencil note in the margin matches Duncan’s card: "South cut mirror = tin pie-plate on a tamarack pole. Shingle crew owes twelve weeks of road toll."'
   ],
   winter:'The ink blot on Thursday’s page stands out plain beside the stove warmth. Three unlogged loads west toward Noelville.'},
  {id:'counter-flash',do:'signal',x:11.5,z:4.9,reach:2.8,needs:'daoust-v2-ledger',
   shut:'The brass alidade on the granite outcrop points south down the cut. Until you know who is signalling from the brush, you would only be flashing at jays.',
   flag:'daoust-v3-exposed',
   label:'Swing the granite sight-vane and flash "B-B-B" south',
   lines:[
    'You line the hairline onto the south granite cut and tap three sharp bursts: "B = Bailiff heading west." Two seconds later a crooked tin-plate flash blinks wildly from the pine ridge, wobbles once, and drops straight out of sight.',
    'From the inn porch Aurore lets out a laugh you can hear across the yard. Highway 64 is going to be quiet on Thursday night.'
   ],
   winter:'Three crisp winter bursts snap off the brass vane toward the south cut. A hurried tin glint answers once from the snow-laden pines and vanishes.'},
  {id:'ridge-bench',do:'sit',x:-4.6,z:4.4,y:.44,a:.52,
   label:'Sit by the waystation fire-ring',
   lines:[
    'Cedar smoke drifts low over the pink granite yard. From here you see the inn porch, Alcide’s forge sparks, and the eleven-metre cedar mirror tower rising clean against the sky.',
    'A freight horse stamps in the stable doorway and the tin-can lantern bracket creaks in the west wind.'
   ],
   evening:'Lanterns come on down the gravel drive one by one while the ridge wind cools the stones.',
   winter:'Sparks climb straight up into the clear frost. The warm glow from Bérubé’s Ridge House windows smells faintly of split peas and salt pork.'}
 ],
 finds:[
  {id:'cheddar-hamper',x:-8.8,z:9.2,y:.85,label:'Lift Aurore’s porch hamper',
   text:'Aurore keeps a cedar hamper on the sheltered inn porch for late-arriving teamsters: a warm stone crock of pea soup, a corked bottle of spruce beer, and three crowns left as change by an honest mail-runner.',
   give:{gold:3,peasoup:1,sprucebeer:1}},
  {id:'axle-box',x:4.4,z:-11.2,y:.75,label:'Check Alcide’s bent-axle crate',
   text:'Alcide keeps every snapped wagon-iron from Highway 64 in a nail-keg museum beside the forge. Tucked beneath a twisted King-bolt sit a fresh tin of axle grease, two oak pegs, and two crowns.',
   give:{grease:1,peg:2,gold:2}},
  {id:'ranger-tin',x:12.6,z:14.1,y:.65,label:'Open the forestry tin in the tower rocks',
   text:'Wedged in the pink granite footing of Duncan’s mirror tower lies a dry brass match-tin holding an extra bottle of lamp oil and two wrapped oatcakes.',
   give:{oil:1,oatcakes:2}}
 ],
 people:[
  {id:'aurore',name:'Aurore Bérubé',sex:'f',age:52,craft:'innkeeper',voiceAfter:'2027-01-28',
   looks:'blue gingham apron dusted with flour, brass room-keys pinned to her waist, sharp warm eyes',temper:'warm',
   day:[[6,'inn','stokes kitchen range'],[9,'yard-table','airs bed-linens'],[12,'inn','ladles pea soup'],[15,'hitch-front','greets passing teams'],[18,'inn','sets supper lamps'],[22,'inn']],
   home:'inn',
   trade:{sells:{peasoup:3,bannock:2,sprucebeer:3,oil:2,cloth:3,food:3},buys:{wood:5,furs:6,whitefish:5,maple:5}},
   lines:{
    hello:[
     'Come in out of the granite wind! Pea soup has been on since five, the stove is dry, and upstairs has four clean bunks that do not rock like a boat.',
     'Half the haulers between Daoust Bay and Noelville swear my stairs creak on purpose to catch them sneaking out before breakfast.',
     'Boots on the mat, hat on the peg, coin on the pine. If your axle snapped on the ridge cut, Alcide is across the gravel.'
    ],
    again:[
     'Back on the ridge already? Take a bowl before it thickens enough to patch a roof.',
     'Nadine says the road has been busier than a fair day since the frost left the corduroy.'
    ],
    evening:[
     'I hang the road lantern at dusk so a tired driver sees Bérubé’s gable half a mile before the turn.'
    ],
    rain:[
     'Nothing fills my front parlour faster than a cold rain on Highway 64. Hang your coat by the chimney pipe.'
    ],
    winter:[
     'In January the freight sleighs come in white with frost from nose to whiffletree. I keep hot granite bricks wrapped in flannel for the upstairs beds.'
    ],
    known:[
     'Quiet Thursday at last, thanks to you! The whole house slept straight through without a single false smoke shout from the tower.'
    ],
    trouble:[
     'Somebody has been flashing fake fire alarms from the south ridge every Thursday night just to clear the road patrol off Highway 64. Ask Duncan by the tower.'
    ],
    about:[
     'Alcide Lavoie has mended more broken wagon wheels on this granite cut than any smith west of Sturgeon Falls.',
     'Duncan McAllister retired from the forestry towers ten years ago, and still climbs that cedar ladder faster than boys half his age.'
    ]
   }},
  {id:'alcide',name:'Alcide Lavoie',sex:'m',age:61,craft:'wheelwright',voiceAfter:'2027-01-28',
   looks:'heavy scorched leather apron, iron calipers hooked in his belt, grey moustache singed on one corner',temper:'dry',
   day:[[6,'smithy','lights coal forge'],[9,'freight-cart','checks iron tires'],[12,'yard-table','eats soup'],[14,'forge-grind','trues axle bolts'],[18,'smithy','banks hearth'],[21,'house']],
   home:'house',
   trade:{sells:{bar:4,wedge:3,peg:3,tools:6,grease:2},buys:{ore:5,wood:5,charcoal:4}},
   lines:{
    hello:[
     'Mind the hot tire-iron on the granite slab. Looks black until it takes the sole right off your boot.',
     'Highway 64 is pure Shield rock from here to Noelville. Good for my forge, hard on everybody else’s spokes.',
     'Need a bolt, a wedge, or a fresh oak spoke? Set it on the anvil and I will tell you honestly whether it is worth saving.'
    ],
    again:[
     'That stage wagon outside still needs a clean iron band before Monday. You handy with a hammer?',
     'Bring me clear steel bar if you find any east along the road. Bad iron cracks in the first frost.'
    ],
    evening:[
     'A wheelwright’s eyes are best in the dusk, when cherry-red steel tells you the exact heat to shrink a tire.'
    ],
    rain:[
     'Wet ash and wet oak smell like a timber yard after thaw. Step inside the smithy door if the squall hits.'
    ],
    winter:[
     'Half my January work is welding iron runner-shoes for logging sleighs that hit bare granite on the south bend.'
    ],
    known:[
     'Good eye on that stove-pipe wire behind the stable. Knew a tin pie-plate rig when I held one.'
    ],
    trouble:[
     'Somebody snuck three heavy shingle sleds past the back brush Thursday night. Left a bent strip of hammered stove-pipe wire right in the mud.'
    ],
    about:[
     'Aurore keeps the whole ridge fed and half the township honest. Do not tell her I said she burns the toast on Sundays.',
     'My wife Thérèse runs the cedar shingle mill up on the east shelf and can spot a crooked saw-cut from forty yards.'
    ]
   }},
  {id:'duncan',name:'Duncan McAllister',sex:'m',age:68,trade:'retired fire-ranger',voiceAfter:'2027-01-28',
   looks:'faded green forestry wool jacket, brass pocket compass on a leather thong, squinting bright eyes',temper:'wry',
   day:[[6,'tower-post','polishes brass mirror'],[10,'vane-bench','checks granite sightline'],[12,'inn','takes noon soup'],[14,'tower-post','watches south pines'],[18,'cookfire','smokes pipe'],[21,'cabin']],
   home:'cabin',
   lines:{
    hello:[
     'Ten years on the Ontario forestry towers taught me one thing: sunlight travels faster than any horse on Highway 64, and never throws a shoe.',
     'Do not mind the grease-pencil on my code card. The Department gave us letters for smoke and water, but nobody remembered a letter for hot pea soup.',
     'If you have a second pair of eyes, stand one hand on the mirror and the other at the granite sight-vane across the gravel. That is how a real flash carries.'
    ],
    again:[
     'Still clear south toward Daoust Bay. Not a wisp of real smoke, only pine haze and somebody’s cheeky tin pie-plate.',
     'Take a turn on the brass shutter if the sun is out. Keeps the hinges loose.'
    ],
    evening:[
     'Once the sun drops below the West Arm pines I hoist the amber beacon instead. Sailors and drivers both read a steady warm light.'
    ],
    rain:[
     'Cloudy days are the only holiday a mirror-man gets. Good afternoon to oil the shutter springs.'
    ],
    winter:[
     'Winter glare off snow makes a heliotrope blinding at four miles. Best signal weather of the whole year.'
    ],
    known:[
     'You should have seen that crooked pie-plate drop into the brush when we flashed "Bailiff heading west." Finest piece of forestry work since ninety-four.'
    ],
    trouble:[
     'Three Thursdays running, somebody flashed "S-S-S" from the south granite cut. Sent the patrol galloping east while mystery wagons rolled past our back fence.'
    ],
    about:[
     'Before telephone wire ever came down 64, two mirrors and a sharp lookout could pass word from Lavigne to the French River in two minutes flat.',
     'Aurore pretends she hates my "P for pea-soup" signal, yet she always puts an extra pot on when the mirror blinks.'
    ]
   }},
  {id:'nadine',name:'Nadine Bérubé',sex:'f',age:24,craft:'freight clerk',voiceAfter:'2027-01-28',
   looks:'ink-smudged cuffs, green wool shawl pinned with a brass clip, cedar clipboard tucked under one arm',temper:'brisk',
   day:[[7,'store','opens freight shutters'],[10,'gate-lantern','logs passing wagons'],[13,'store','tallies provision bins'],[16,'store-barrels','weighs cedar sacks'],[19,'inn','suppers with mother'],[21,'store']],
   home:'store',
   trade:{sells:{food:3,oatcakes:2,sugar:3,ink:3,peg:3,oil:2},buys:{berries:4,furs:5,maple:5,wood:5}},
   lines:{
    hello:[
     'Provision Shed and Highway 64 freight desk. Weigh your load, sign the slip, and keep your ink dry.',
     'Every wagon between Monetville and Noelville stops here for oats, axle grease, or gossip. Usually all three.',
     'My mother handles the beds and the soup; I handle the ledger, the salt pork, and catching drivers who claim six barrels weigh four.'
    ],
    again:[
     'Need trail rations or ink for the road? Shelves are stocked fresh off Tuesday’s sleigh.',
     'Keep an eye on the back fence if you walk past the stable. Somebody left muddy ruts there that never showed up on my weigh-sheet.'
    ],
    evening:[
     'Last tally goes in at seven. After that I bolt the provision bins and help Mother clear the soup bowls.'
    ],
    rain:[
     'Rain turns every waybill into damp blotting-paper. Step inside the dry counter before you unwrap anything.'
    ],
    winter:[
     'Winter freight runs twice as fast once the swamps freeze solid. My fingers go stiff tallying cedar bolts at dawn.'
    ],
    known:[
     'Three unpaid shingle loads finally accounted for, and my Thursday ledger is clean as snow. You have a seat at Mother’s table any evening.'
    ],
    trouble:[
     'Check my Thursday page if you have seen the ruts behind the stable. Whoever flashed Duncan’s tower was moving unlogged cedar shingles right under our noses.'
    ],
    about:[
     'Mother built this stopping-house out of pine cut right off this ridge when Highway 64 was barely a winter blazed track.',
     'Édouard runs the stage depot beside the inn and always leaves his mail pouch three minutes before the rain starts.'
    ]
   }},
  {id:'edouard',name:'Édouard Paquette',sex:'m',age:47,craft:'stage driver',voiceAfter:'2027-01-28',
   looks:'oiled canvas duster, brass bugle looped to his shoulder strap, gloved hands worn shiny from leather reins',temper:'steady',
   day:[[6,'depot','sorts mail pouches'],[9,'depot-hitch','harnesses lead team'],[12,'inn','takes noon bread'],[14,'depot','stamps stage tickets'],[17,'depot-bench','greases whiffletrees'],[21,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{oil:2,grease:2,bannock:2,oatcakes:2},buys:{wood:5,furs:6,maple:5}},
   lines:{
    hello:[
     'Highway 64 Stage and Mail Depot. Four-horse run to Noelville at dawn, two-horse light cart north to Lavigne after dinner.',
     'You can spot Duncan’s red lookout roof over the pines two miles before the grade flattens. Best milepost on the whole Shield.',
     'Mail pouches stay under tarpaulin, passengers ride behind the boot, and nobody argues with the lead mare on a granite hill.'
    ],
    again:[
     'Road south is dry as ash today. Good footing for boots or iron tires.',
     'If you are heading west to Highway 535, tell the fair-crew at Noelville I have their canvas twine on Tuesday’s box.'
    ],
    evening:[
     'Night mail waits for daylight now. Too many moose standing square in the cedar cuts after nine.'
    ],
    rain:[
     'Step under the depot roof while the squall blows east. Dry floorboards cost nothing.'
    ],
    winter:[
     'When snow packs three feet deep on 64 we swap the wheels for runners and beat the summer schedule by forty minutes.'
    ],
    known:[
     'Glad somebody put a stop to that Thursday fire-hoax. Half my horses spooked when the patrol galloped past at midnight.'
    ],
    trouble:[
     'Passed three heavy shingle sleighs with their lamps doused near the south bend last Thursday. Not a single bell on their collars.'
    ],
    about:[
     'Nadine keeps tighter hours than the railway clock at Sturgeon Falls.',
     'Alcide forged every king-bolt on my three coaches and not one has ever sheared.'
    ]
   }},
  {id:'therese',name:'Thérèse Lavoie',sex:'f',age:54,craft:'shingle sawyer',voiceAfter:'2027-01-28',
   looks:'sawdust-speckled wool vest, leather wrist-guards, cedar pencil tucked behind one ear',temper:'keen',
   day:[[7,'mill-sawhorse','grades white cedar bolts'],[10,'mill-wood','bundles roof shakes'],[13,'yard-table','shares noon tea'],[15,'mill-sawhorse','files circular teeth'],[18,'house','suppers with Alcide'],[21,'house']],
   home:'house',
   trade:{sells:{wood:3,peg:2,wedge:3},buys:{berries:4,maple:5,charcoal:4}},
   lines:{
    hello:[
     'Daoust Cedar Shingle Mill. White swamp cedar split straight with the grain, dry enough to sing when you tap a bundle.',
     'Half the roofs between here and the French River wear our ridge shingles, including the red cap on Duncan’s lookout tower.',
     'Watch your boots around the saw-pit chips. Fresh cedar curls curl tight as watch-springs.'
    ],
    again:[
     'Need good cedar pegs or split wedges? Stack by the saw-horse is seasoned two summers.',
     'Alcide says I spend more time sharpening saws than he spends pumping his bellows.'
    ],
    evening:[
     'Saw shuts down when the ridge shadow crosses the water trough. Nobody keeps all ten fingers cutting in dusk light.'
    ],
    rain:[
     'Wet cedar smells twice as sweet as dry, though it gums up a fine-tooth blade in ten minutes.'
    ],
    winter:[
     'Winter is when the sleds haul cedar bolts out of the frozen swamps before thaw softens the corduroy.'
    ],
    known:[
     'I knew those wide-kerf shingle curls behind the stable were not mine! Now the Noelville crew can pay their corduroy toll like everybody else.'
    ],
    trouble:[
     'Found coarse cedar shavings behind the freight stable after Thursday’s false alarm. My mill cuts a clean kerf; those came off a dull portable rig from down west.'
    ],
    about:[
     'Alcide and I built our house on the west lane with leftover mill culls and never had a drafty winter since.',
     'Duncan helps me check the wind direction from his tower before we burn our bark-heap.'
    ]
   }}
 ],
 jobs:[
  {id:'daoust-ridge-waystation.false-smoke',giver:'duncan',title:'The False-Smoke Mirror',kind:'mystery',
   offer:'Three Thursdays running, somebody has flashed an emergency smoke code from the south granite cut, sending the patrol galloping east while mystery wagons slip past our back stable. Check the midnight ruts behind the stable, ask Nadine inside the Provision Shed what her Thursday ledger says, then show what you find to Alcide at the forge.',
   ask:'Look into the fake smoke signal',
   steps:[
    {do:'find',at:'daoust-ridge-waystation',x:18.8,z:-14.2,label:'Inspect the midnight ruts behind the stable',
     text:'Deep iron-tire ruts dodge the front drive through the brush. Pressed into the mud sit fresh cedar-shingle shavings and a bent strip of hammered stove-pipe wire.',
     log:'Found cedar-shingle shavings and bent stove-pipe wire in midnight ruts behind the stable.'},
    {do:'ask',who:'daoust-ridge-waystation.nadine',
     text:'Nadine flips straight to Thursday night and taps an ink smudge. “Three heavy loads rolled west toward Noelville ten minutes after the false smoke flash. Never stopped, never paid the road toll, never signed the book.”',
     log:'Nadine confirmed three unlogged shingle wagons slipped west during the false smoke alarm.'},
    {do:'ask',who:'daoust-ridge-waystation.alcide',
     text:'Alcide turns the bent wire under his thumb and snorts. “That is a tin pie-plate hanger hammered on a cold anvil. The Noelville shingle crew owes twelve weeks of corduroy toll and thought a fake bush-fire would keep the bailiff busy.”',
     log:'Alcide identified the wire as a tin pie-plate reflector rig used by the Noelville shingle crew.'},
    {do:'choose',text:'You know who flashed the fake fire alarm. Hand the shingle crew’s names to Nadine for the toll-keeper’s bounty, or flash Duncan’s cheeky "Bailiff heading west" warning from the granite sight-vane to scare them straight?',
     options:[
      {say:'Give the shingle crew’s names to Nadine for the road-toll ledger',end:'shingle-reported',then:[
       {do:'ask',who:'daoust-ridge-waystation.nadine',
        text:'Nadine dips her pen and enters every name in crisp black ink. “Twelve weeks of toll plus a fine for a false forestry alarm. Mother owes you a warm bowl, and here is your coin.”',
        log:'Logged the Noelville shingle crew with Nadine Bérubé.'}
      ]},
      {say:'Flash "B = Bailiff heading west" from the granite sight-vane instead',end:'shingle-warned',then:[
       {do:'mend',good:{oil:1},at:'daoust-ridge-waystation',x:11.5,z:4.9,label:'Polish the sight-vane and flash "B-B-B" south',
        text:'You wipe the brass vane bright and snap three crisp bursts south over the pines. A panicky tin glint blinks back once from the far ridge and vanishes for good. Duncan claps his knee laughing.',
        log:'Flashed the bailiff warning south and scared the tin-plate lookouts off the ridge.'}
      ]}
     ]}
   ],
   reward:{gold:24,sprucebeer:2,peasoup:2},after:'No more false smoke alarms on Highway 64, and Aurore’s upstairs rooms finally sleep straight through Thursday night.'},
  {id:'daoust-ridge-waystation.axle-iron',giver:'alcide',title:'Wheel-Iron for the Noelville Stage',kind:'build',
   offer:'The Noelville freight wagon sitting out in the yard threw a cracked iron tire on the granite cut this morning. Bring me two steel bars and help me pin and shrink the new band on the wheel in the courtyard, and I will pay coin plus a set of forge tools.',
   ask:'Help Alcide shoe the freight wheel',
   steps:[
    {do:'bring',good:'bar',n:2,to:'daoust-ridge-waystation.alcide',
     text:'Alcide rings both steel bars against his anvil horn and nods. “Clean stock. No cold shuts in this lot. Meet me out by the wagon.”',
     log:'Delivered two steel bars to Alcide Lavoie.'},
    {do:'mend',good:{wood:3,peg:2},at:'daoust-ridge-waystation',x:6.2,z:-3.8,label:'Set the heated iron tire and wedge the oak felloes',
     text:'You drive the fresh oak wedges tight and quench the smoking iron band with two buckets from the courtyard pump. Steam hisses white across the gravel and the wheel rings true as a bell.',
     log:'Pinned and shrunk the new iron tire onto the Noelville freight wagon.'}
   ],
   reward:{gold:20,tools:1,bannock:2},after:'That wheel will roll all the way to Sturgeon Falls without a wobble. Good steady hammer work.'}
 ]
}


const noelvilleFairground={
 id:'noelville-fairground',size:'village',kind:'Travelling fair & capstan ground',on:'road',
 name:'Noelville Travelling Fair',x:-40180,z:8340,yaw:1.58,r:50,
 text:'A festive parish fairground and teamster show-camp beside Highway 535: a soaring striped capstan tent-pole hung with bunting, a painted high-striker bell tower, a red draft-horse show barn, and a warm boarding pavilion with rooms.',
 sight:[
  [0,31,14],[28,31,12],[-28,31,12],[0,21.5,10],[0,3.5,14],[11.5,11.5,10]
 ],
 buildings:[
  {id:'inn',type:'inn',x:-13.5,z:9.0,a:.45,name:'La Salle Boarding Pavilion',paint:0x8c633b,seed:71,open:true},
  {id:'store',type:'store',x:-14.0,z:-7.5,a:1.08,name:'Côté Prize & Ribbon Booth',paint:0x3a5166,seed:72,open:true},
  {id:'smithy',type:'smithy',x:2.0,z:-16.0,a:.04,name:'Gagnon Ring-Forge & Wheel Shop',paint:0x48443f,seed:73,open:true},
  {id:'barn',type:'barn',x:16.0,z:-7.5,a:-.98,name:'Draft-Horse & Oxen Show Barn',paint:0x7d3228,seed:74,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:-16.5,z:-21.0,a:.38,name:'Showmen’s Bunkhouse',paint:0x465b47,seed:75,open:true},
  {id:'cookhouse',type:'cookhouse',x:-23.5,z:-1.0,a:.62,name:'Fairground Pie & Cider Kitchen',paint:0x6b4f3a,seed:76},
  {id:'privy',type:'privy',x:-24.5,z:-14.0,a:.4,paint:0x594d40,seed:77}
 ],
 props:[
  {id:'fairground-gate',type:'sign',custom:'fairground-gate',x:0,z:21.5,a:0,text:'NOELVILLE FAIR · HWY 535'},
  {id:'fairground-capstan',type:'stones',custom:'fairground-capstan',x:0,z:3.5,a:0},
  {id:'fairground-bell-striker',type:'sign',custom:'fairground-bell-striker',x:11.5,z:11.5,a:-.62},
  {id:'capstan-bench',type:'bench',x:-4.4,z:4.8,a:.75},
  {id:'striker-bench',type:'bench',x:8.2,z:13.6,a:-.55},
  {id:'gate-post',type:'lantern',x:-4.8,z:20.6,a:0},
  {id:'cookfire',type:'fire',x:-4.8,z:-2.2,a:0},
  {id:'midway-table',type:'table',x:-6.8,z:9.6,a:.22},
  {id:'hitch-fair',type:'hitch',x:11.2,z:18.5,a:-.15},
  {id:'water-trough',type:'trough',x:14.2,z:18.2,a:-.12},
  {id:'show-cart',type:'cart',x:7.8,z:-4.8,a:-.45},
  {id:'forge-grind',type:'grindstone',x:6.8,z:-12.8,a:.25},
  {id:'pawl-crates',type:'crates',x:-3.8,z:-14.6,a:.18},
  {id:'ribbon-barrels',type:'barrels',x:-8.2,z:-6.4,a:.25},
  {id:'pump',type:'pump',x:4.8,z:-2.8,a:0},
  {id:'wood-stack',type:'woodpile',x:-2.2,z:-21.4,a:.12},
  {id:'washing',type:'washing',x:-20.5,z:-9.0,a:.68},
  {type:'lantern',x:4.8,z:20.6,a:0},
  {type:'lantern',x:-6.5,z:11.8,a:0},
  {type:'lantern',x:2.6,z:-10.8,a:0},
  {type:'lantern',x:10.5,z:-3.2,a:0}
 ],
 paths:[
  [0,29,0,21.5,2.8],
  [0,21.5,0,8.5,2.6],
  [0,8.5,-8.5,9.0,2.0],
  [0,8.5,9.2,11.8,1.9],
  [0,8.5,-4.8,-2.2,1.8],
  [-4.8,-2.2,-9.0,-6.8,1.7],
  [-4.8,-2.2,2.0,-11.5,1.8],
  [4.2,3.5,11.5,-5.8,1.9],
  [-9.0,-6.8,-13.5,-18.0,1.6]
 ],
 beasts:[
  {kind:'horse',x:14.2,z:0.5,n:2,a:-1.2},
  {kind:'dog',x:-6.2,z:11.4,n:1,a:.5},
  {kind:'hen',x:-12.2,z:-16.2,n:4}
 ],
 doings:[
  {id:'capstan-heave',do:'signal',x:0,z:5.6,reach:2.8,flag:'noelville-capstan-pulled',
   label:'Heave the fairground capstan bar',
   pair:{kind:'capstan',wait:10,reach:14,leave:14,resident:'clairette',residentName:'Clairette Thibault',
    verb:'Heave the opposite capstan bar with',solo:'Walk the capstan round with Clairette',secs:16},
   lines:[
    'You set your shoulder into the smooth ash bar and walk the circle. The iron pawls clack sharp over the granite collar and the striped centre-pole tightens against the sky.',
    'Hemp groans round the maple waist while crimson and gold pennants snap straight overhead.'
   ],
   rain:'Wet hemp grips hard on the drum. Raindrops fly off the bunting as the iron pawls click notch by notch.',
   winter:'Cold maple rings like a bell under every pawl click. Hoarfrost dusts the red-painted bar ends.'},
  {id:'fair-v1-pawl',do:'look',x:-0.9,z:2.1,reach:2.6,flag:'noelville-v1-pawl',
   label:'Inspect the chipped ratchet tooth under the capstan',
   lines:[
    'Half-buried in the granite grit beside the iron pawl collar lies a fresh lead shim wedged into the pulling-sledge scale notch, stamped with a Sturgeon Falls foundry mark.',
    'Whoever slipped lead under the fair scales knew every Percheron team on Highway 535 and meant to rig Saturday’s timber pull.'
   ],
   rain:'Rain washes grit off the shiny grey lead shim tucked beneath the iron ratchet tooth.',
   winter:'The heavy lead shim gleams cold against the frosted granite collar.'},
  {id:'fair-v2-scales',do:'read',x:-11.8,z:-6.6,reach:2.8,needs:'noelville-v1-pawl',
   shut:'Émile’s brass counter scale sits neat beside the blue silk ribbons. Nothing looks out of place until you know what foundry mark to look for.',
   flag:'noelville-v2-scales',
   label:'Check the brass weight-pan behind Émile’s ribbon booth',
   lines:[
    'Under the brass poise-hook sits a matching Sturgeon Falls lead slug wired tight with waxed twine, adding forty extra pounds to every local driver’s draw while slipping free on a flick of the thumb.',
    'Pinned beside the prize ledger is a pencilled entry: "Visiting bay geldings, Sturgeon Falls, double purse wager."'
   ],
   winter:'Even in cold weather the waxed twine under the poise-hook is freshly tied. Forty extra pounds of quiet cheating.'},
  {id:'fair-v3-bell',do:'signal',x:10.7,z:12.6,reach:2.8,needs:'noelville-v2-scales',
   shut:'Two heavy oak mallets lean in the timber rack beside the red high-striker tower. Take a look around the fairground first before calling a crowd to the bell.',
   flag:'noelville-v3-bell',
   label:'Swing the oak mallet and ring the High-Striker bell',
   lines:[
    'You plant your boots, swing the iron-banded oak mallet true onto the anvil pad, and send the iron puck screaming straight up the brass wire. CLANG! The crown bell rings clear across Highway 535.',
    'Clairette cheers from the barn doorway and Émile cuts the visiting sharper’s name straight out of the prize book with one flourish of his pen.'
   ],
   winter:'The iron puck shoots up the frosty brass wire and strikes a crystal winter CLANG that echoes down the snow-banked highway.'},
  {id:'fair-poster',do:'read',x:2.6,z:22.4,reach:2.8,flag:'noelville-poster-read',
   label:'Read the Noelville Fair broadside on the gate post',
   lines:[
    'Tacked to the spruce portal mast is a rain-crinkled parish broadside: "NOELVILLE TRAVELLING FAIR · DRAFT-HORSE TIMBER PULL · HIGH-STRIKER BELL · PEA SOUP & ROOMS AT LA SALLE PAVILION."',
    'At the bottom in bold charcoal: "TWO HANDS NEEDED ON THE CAPSTAN BAR BEFORE DUSK. FREE MAPLE SUGAR TO A CLEAN PULL."'
   ],
   rain:'Ink runs slightly along the lower border, yet "FREE MAPLE SUGAR TO A CLEAN PULL" still reads bright.',
   winter:'Snow curls along the wooden tack-rail above the parish broadside.'},
  {id:'fair-bench',do:'sit',x:-4.4,z:4.8,y:.44,a:.75,
   label:'Sit by the fairground midway',
   lines:[
    'Bunting flutters high above the capstan pole while woodsmoke from Solange’s kitchen drifts across the gravel oval.',
    'From here you hear Hector’s anvil ring, Percheron hooves shifting in the red barn, and wind singing softly up the high-striker wire.'
   ],
   evening:'Four warm amber lanterns light up the capstan hoop while Highway 535 settles into blue dusk.',
   winter:'Frost sparkles along the painted red-and-cream pole bands while warm supper light pours from La Salle Boarding Pavilion.'}
 ],
 finds:[
  {id:'fair-sugar-tin',x:-10.8,z:9.6,y:.82,label:'Open Solange’s fairground sugar tin',
   text:'On the sheltered pavilion rail sits a bright maple-leaf tin left for passing travellers: two wedges of maple sugar, a warm bannock loaf, and three crowns.',
   give:{maple:2,bannock:1,gold:3}},
  {id:'striker-chalk-box',x:12.6,z:12.4,y:.68,label:'Check the rosin box beside the mallet rack',
   text:'Inside the pine rosin box used to grip the fair mallets sit two fresh oak wedges, a tin of axle grease, and two crowns.',
   give:{wedge:2,grease:1,gold:2}},
  {id:'ribbon-keg',x:-10.5,z:-8.2,y:.74,label:'Lift the ribbon-booth prize drawer',
   text:'Underneath coiled blue and red fair ribbons sit a corked bottle of spruce beer, two wrapped oatcakes, and a fresh bottle of black ink.',
   give:{sprucebeer:1,oatcakes:2,ink:1}}
 ],
 people:[
  {id:'solange',name:'Solange La Salle',sex:'f',age:48,craft:'innkeeper',voiceAfter:'2027-01-28',
   looks:'maroon wool shawl pinned with a silver maple brooch, linen apron pockets jingling with room keys',temper:'warm',
   day:[[6,'inn','bakes tourtière and pies'],[9,'midway-table','sets morning cider jugs'],[12,'inn','serves noon tables'],[15,'capstan-bench','greets Highway 535 arrivals'],[18,'inn','lights parlour lamps'],[22,'inn']],
   home:'inn',
   trade:{sells:{peasoup:3,bannock:2,sprucebeer:3,maple:3,food:3,oil:2},buys:{berries:5,whitefish:5,wood:5,furs:6}},
   lines:{
    hello:[
     'Welcome to Noelville Fair! Warm rooms upstairs, fresh cider on the pine counter, and a stove hot enough to thaw a Highway 535 teamster.',
     'Even between parish fair weeks the troupe stays put right here, mending canvas, shoeing the draft horses, and feeding anybody who walks through the banner gate.',
     'Take a bed until morning if the road wore your boots thin. My mattresses are stuffed with clean oat straw and smell of cedar.'
    ],
    again:[
     'Back under the bunting already? There is hot pea soup on the back ring and fresh maple pie cooling by the sash.',
     'Émile says half the county turns in through our gate just to hear somebody ring the high-striker bell.'
    ],
    evening:[
     'When the capstan lanterns come on at dusk, you can spot Noelville Fair half a mile down Highway 535.'
    ],
    rain:[
     'Rain drives every fiddler and horse-trader straight into my parlour. Pull a chair up near the chimney.'
    ],
    winter:[
     'In winter we fold the main canvas in the barn loft, keep the bunting flying, and double the woodpile for passing sleighs.'
    ],
    known:[
     'Clean scales and an honest timber pull at last! Take your supper on the house whenever you pass down 535.'
    ],
    trouble:[
     'Clairette swears the visiting horse-trader from Sturgeon Falls slipped a lead weight into our pulling-sledge rig. Ask her by the barn.'
    ],
    about:[
     'Émile Côté has announced every timber pull from Lavigne to the French River without ever losing his voice.',
     'Hector Gagnon forged every iron hoop on that capstan drum by hand twenty summers ago.'
    ]
   }},
  {id:'emile',name:'Émile Côté',sex:'m',age:57,craft:'fairmaster',voiceAfter:'2027-01-28',
   looks:'striped waistcoat with brass watch-chain, crisp felt derby tilted back, red silk ribbon tucked in his lapel',temper:'jovial',
   day:[[7,'store','opens ribbon shutters'],[10,'gate-post','hails passing travellers'],[13,'store','tallies prize entries'],[16,'ribbon-barrels','stacks maple sugar tins'],[19,'inn','calls evening jigs'],[21,'store']],
   home:'store',
   trade:{sells:{maple:3,sugar:3,cloth:3,oatcakes:2,ink:3,food:3},buys:{furs:6,berries:5,wood:5,maple:4}},
   lines:{
    hello:[
     'Step right under the banner, friend! Noelville Travelling Fair: honest ribbons, loud bells, and the best maple sugar west of the West Arm.',
     'Every fairground needs three things: a stout capstan to raise the ridge-pole, a bell loud enough to wake the parish, and a clerk who keeps both thumbs off the scales.',
     'Need cloth, ink, sugar, or trail rations for Highway 535? My booth stays open from first light until the lanterns come on.'
    ],
    again:[
     'Care to try the high-striker mallet or take a turn on the ash capstan bars? Two hands together make the ridge bell sing.',
     'Business on Highway 535 picks up every week the frost stays out of the corduroy.'
    ],
    evening:[
     'Dusk is the finest hour on a fairground. Lanterns warm the painted wood and every voice carries clean.'
    ],
    rain:[
     'Canvas sheds a shower better than an umbrella. Duck inside my ribbon booth until the squall rolls east.'
    ],
    winter:[
     'Even in January we keep the prize booth stocked with warm flannel, sugar cakes, and cedar kindling.'
    ],
    known:[
     'Forty pounds of Sturgeon Falls lead hidden right under my own poise-hook! You saved the honour of Noelville Fair.'
    ],
    trouble:[
     'Somebody tampered with the fair scales before Saturday’s timber pull. Check the capstan pit and come inspect my counter scale.'
    ],
    about:[
     'Solange runs the cleanest boarding house on either side of the French River.',
     'Clairette can back a matched Percheron team through a barn door with two inches to spare on both hubs.'
    ]
   }},
  {id:'hector',name:'Hector Gagnon',sex:'m',age:63,craft:'ring-smith',voiceAfter:'2027-01-28',
   looks:'sooty canvas smith’s smock, heavy iron tongs hooked at his belt, neat grey beard flecked with forge scale',temper:'steady',
   day:[[6,'smithy','builds coal fire'],[9,'show-cart','checks wagon bands'],[12,'midway-table','takes noon bread'],[14,'forge-grind','files iron ratchet pawls'],[18,'smithy','quenches iron'],[21,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{bar:4,wedge:3,peg:3,tools:6,grease:2},buys:{ore:5,wood:5,charcoal:4}},
   lines:{
    hello:[
     'Keep clear of the quench tub. Just cooled a fresh capstan pawl and the steam still bites.',
     'A travelling fair is half timber and half iron. Hoops, pawls, bell wires, wagon tires: everything rattles loose on Highway 535 sooner or later.',
     'Bring me honest steel or stop by for wedges, pegs, and axle grease. My anvil does not play favourites.'
    ],
    again:[
     'The iron ratchet collar on the capstan took a bad chip last week. I need two clean steel bars to forge a fresh pawl tooth.',
     'Greased the high-striker wire this morning. Give that mallet a fair swing and you will wake the crows in Monetville.'
    ],
    evening:[
     'Nothing beats the smell of coal smoke mixing with Solange’s maple pie at suppertime.'
    ],
    rain:[
     'Rain hisses straight off the smithy chimney. Step under my roof if your boots are soaked.'
    ],
    winter:[
     'Cold iron gets brittle below zero. I warm every pawl tooth over pine coals before setting it in the granite collar.'
    ],
    known:[
     'Knew that chipped ratchet tooth was no accident. Lead shims do not drop out of the sky.'
    ],
    trouble:[
     'Somebody wedged a soft lead foundry shim right against my capstan ratchet collar. Take a look in the grit by the base.'
    ],
    about:[
     'Émile loves a speech, yet he pays every workman on the stroke of Saturday noon.',
     'Clairette treats those two bay Percherons better than most folk treat their cousins.'
    ]
   }},
  {id:'clairette',name:'Clairette Thibault',sex:'f',age:29,craft:'teamster',voiceAfter:'2027-01-28',
   looks:'braided dark hair under a peaked teamster cap, leather driving gauntlets tucked into a red sash',temper:'spirited',
   day:[[6,'barn','curries Percheron team'],[9,'capstan-bench','checks hemp hoist lines'],[12,'inn','takes noon soup'],[14,'striker-bench','dares passersby at the bell'],[18,'cookfire','mends harness traces'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:[
     'Two stout bay Percherons in the barn and a seventy-foot hemp hawser on the capstan! Ever help raise a fairground ridge-pole?',
     'Grab the opposite ash bar with me anytime you want to test your shoulders, or bring a second traveller and ring the ridge bell straight off the winch.',
     'Fair warning: if you swing at the high-striker tower, plant your left boot first or the mallet handle will rattle your elbows.'
    ],
    again:[
     'The draft horses are rested and the bunting is flying straight. Care to take a turn round the capstan?',
     'Keep an eye on that visiting Sturgeon Falls sharper. Nobody beats my bays by forty pounds without dirty lead on the scales.'
    ],
    evening:[
     'Best sound in northern Ontario is the capstan pawls clacking at sunset while the lanterns sway overhead.'
    ],
    rain:[
     'Wet grass makes a fairground slippery for draft teams, though the Percherons never mind a summer shower.'
    ],
    winter:[
     'In winter my bays haul cordwood for the whole fair camp and pull bogged freight sleighs out of the Highway 535 drifts.'
    ],
    known:[
     'You should have seen that sharper’s face when the fair bell rang and Émile read out the true weights! Best afternoon all summer.'
    ],
    trouble:[
     'That visiting horse-trader from Sturgeon Falls rigged our pulling-sledge scales with a hidden lead slug. Look by the capstan pit and ask Émile.'
    ],
    about:[
     'Hector keeps my harness chains welded tight enough to pull a locomotive.',
     'Solange always saves me the corner piece of tourtière when I get back from exercising the horses.'
    ]
   }}
 ],
 jobs:[
  {id:'noelville-fairground.rigged-pull',giver:'clairette',title:'The Rigged Pulling-Sledge',kind:'mystery',
   offer:'A visiting horse-trader from Sturgeon Falls keeps beating every local team in our Highway 535 timber pull by forty pounds flat. I spotted him poking round the capstan pit at dawn. Check the granite collar by the capstan, ask Émile inside the Prize & Ribbon Booth to check his counter scales, then show Hector at the forge what you turned up.',
   ask:'Investigate the rigged timber pull',
   steps:[
    {do:'find',at:'noelville-fairground',x:-0.9,z:2.1,label:'Search the granite collar beside the capstan',
     text:'Wedged in the granite grit beside the iron pawl sits a fresh lead scale-shim stamped with a Sturgeon Falls foundry mark.',
     log:'Found a Sturgeon Falls lead shim hidden beside the fairground capstan.'},
    {do:'ask',who:'noelville-fairground.emile',
     text:'Émile lifts his brass counter scale and gasps as a matching forty-pound lead slug drops free on waxed twine. “Right under my own poise-hook! No wonder the visiting geldings won twice running.”',
     log:'Émile uncovered a matching lead slug wired beneath the prize scale.'},
    {do:'ask',who:'noelville-fairground.hector',
     text:'Hector bites the soft lead edge and grunts. “Freshly poured in a spoon mould. That sharper slips it off with his thumb before his own bays step up. Want to read him out on the stage, or ring the high-striker bell and let the whole fairground watch him bolt?”',
     log:'Hector confirmed the lead slug was freshly cast to rig the pulling-sledge scale.'},
    {do:'choose',text:'You hold the rigged lead weight. Hand it to Émile to ban the sharper publicly and claim the fairmaster’s bounty, or ring the High-Striker crown bell to gather the crowd and expose him right in the midway?',
     options:[
      {say:'Turn the lead slug over to Émile for the fairmaster’s ledger',end:'sharper-banned',then:[
       {do:'ask',who:'noelville-fairground.emile',
        text:'Émile locks the lead slug in his prize chest and strikes the sharper’s name with bold ink. “Barred from every parish pull between Sturgeon Falls and French River! Here is your honest purse.”',
        log:'Turned the rigged lead slug over to Fairmaster Émile Côté.'}
      ]},
      {say:'Swing the High-Striker mallet and ring the bell to call the crowd',end:'bell-exposed',then:[
       {do:'mend',good:{grease:1},at:'noelville-fairground',x:10.7,z:12.6,label:'Grease the brass wire and ring the High-Striker bell',
        text:'CLANG! The crown bell echoes clear down Highway 535. When the whole midway crowds round and sees the lead slug beside the anvil, the Sturgeon Falls sharper hitches his buggy and vanishes east in a cloud of gravel.',
        log:'Rang the High-Striker bell and ran the scale-rigger cleanly off the fairground.'}
      ]}
     ]}
   ],
   reward:{gold:26,maple:2,sprucebeer:2},after:'Every teamster on Highway 535 pulls on honest brass scales again, and the Noelville bunting flies proud.'},
  {id:'noelville-fairground.hoop-capstan',giver:'hector',title:'Iron Pawls for the Fair Capstan',kind:'build',
   offer:'A chipped iron ratchet tooth on the central capstan keeps slipping when two hands haul the tent pole taut. Bring me two steel bars at the forge and help pin the new forged pawl into the granite collar, and I will pay coin plus a set of smith’s tools.',
   ask:'Help Hector re-tooth the fair capstan',
   steps:[
    {do:'bring',good:'bar',n:2,to:'noelville-fairground.hector',
     text:'Hector taps both steel bars on the anvil horn and nods. “Good tough stock. Meet me by the capstan collar before dusk.”',
     log:'Delivered two steel bars to Hector Gagnon.'},
    {do:'mend',good:{wood:3,peg:2},at:'noelville-fairground',x:0,z:5.6,label:'Pin the forged iron pawl and wedge the ash capstan bars',
     text:'You drive the oak wedges flush and test the forged iron pawl. Every click bites crisp and solid against the granite collar while the tall bunting pole stands dead plumb.',
     log:'Pinned the new forged pawl and wedged the ash bars on the Noelville capstan.'}
   ],
   reward:{gold:22,tools:1,maple:2},after:'That capstan will haul canvas through twenty Lake Nipissing gales without slipping a single notch.'}
 ]
}


const stCharlesCreamery={
 id:'st-charles-creamery',size:'village',kind:'Stone creamery & cheese-house',on:'road',
 name:'St-Charles Stone Creamery',x:-39098,z:-17413,yaw:-1.56,r:50,
 text:'A bustling northern Highway 535 dairy and parish cheese-house: an eight-metre cedar cooling windmill turning above the pines, a twin-screw oak curd press ringed with waxed cheddar wheels, a roadside milk-can weigh-stand, and a warm stone-toned inn.',
 sight:[
  [0,31,14],[28,31,12],[-28,31,12],[-4.2,21.8,10],[0,4.5,14],[11.8,12.2,10]
 ],
 buildings:[
  {id:'inn',type:'inn',x:-13.5,z:9.0,a:.45,name:'Auberge St-Charles & Dairy Parlour',paint:0x9b8e78,seed:81,open:true},
  {id:'store',type:'store',x:-14.0,z:-7.5,a:1.08,name:'Cheesemaker’s Counter & Butter Depot',paint:0x2e4d5c,seed:82,open:true},
  {id:'smithy',type:'smithy',x:2.0,z:-16.0,a:.04,name:'Tinsmith & Milk-Can Cooperage',paint:0x4b4640,seed:83,open:true},
  {id:'barn',type:'barn',x:16.0,z:-7.5,a:-.98,name:'Ayrshire Milking Barn & Hayloft',paint:0x862d26,seed:84,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:-16.5,z:-21.0,a:.38,name:'Creamery Hands’ Bunkhouse',paint:0x4d5d47,seed:85,open:true},
  {id:'icehouse',type:'icehouse',x:-23.5,z:-1.0,a:.62,name:'Granite Curd & Ice Vault',paint:0x6a645c,seed:86},
  {id:'privy',type:'privy',x:-24.5,z:-14.0,a:.4,paint:0x5c5042,seed:87}
 ],
 props:[
  {id:'creamery-milk-stand',type:'sign',custom:'creamery-milk-stand',x:-4.2,z:21.8,a:.06,text:'ST-CHARLES CREAMERY · HWY 535'},
  {id:'creamery-cheese-press',type:'stones',custom:'creamery-cheese-press',x:0,z:4.5,a:0},
  {id:'creamery-windmill',type:'sign',custom:'creamery-windmill',x:11.8,z:12.2,a:-.58},
  {id:'dairy-bench',type:'bench',x:-4.4,z:5.2,a:.75},
  {id:'windmill-bench',type:'bench',x:8.2,z:13.8,a:-.55},
  {id:'drive-lantern',type:'lantern',x:4.6,z:21.2,a:0},
  {id:'cookfire',type:'fire',x:-4.8,z:-2.2,a:0},
  {id:'yard-table',type:'table',x:-6.8,z:9.6,a:.22},
  {id:'hitch-dairy',type:'hitch',x:8.6,z:18.6,a:-.15},
  {id:'milk-trough',type:'trough',x:11.8,z:18.4,a:-.12},
  {id:'milk-cart',type:'cart',x:7.8,z:-4.8,a:-.45},
  {id:'tin-grind',type:'grindstone',x:6.8,z:-12.8,a:.25},
  {id:'salt-crates',type:'crates',x:-3.8,z:-14.6,a:.18},
  {id:'butter-barrels',type:'barrels',x:-8.2,z:-6.4,a:.25},
  {id:'pump',type:'pump',x:4.8,z:-2.8,a:0},
  {id:'wood-stack',type:'woodpile',x:-2.2,z:-21.4,a:.12},
  {id:'washing',type:'washing',x:-20.5,z:-9.0,a:.68},
  {type:'lantern',x:-6.5,z:11.8,a:0},
  {type:'lantern',x:2.6,z:-10.8,a:0},
  {type:'lantern',x:10.5,z:-3.2,a:0}
 ],
 paths:[
  [0,29,0,21.8,2.8],
  [0,21.8,0,8.5,2.6],
  [0,21.8,-4.2,20.2,1.9],
  [0,8.5,-8.5,9.0,2.0],
  [0,8.5,9.2,12.2,1.9],
  [0,8.5,-4.8,-2.2,1.8],
  [-4.8,-2.2,-9.0,-6.8,1.7],
  [-4.8,-2.2,2.0,-11.5,1.8],
  [4.2,4.5,11.5,-5.8,1.9],
  [-9.0,-6.8,-13.5,-18.0,1.6]
 ],
 beasts:[
  {kind:'cow',x:14.2,z:0.5,n:3,a:-1.2},
  {kind:'dog',x:-6.2,z:11.4,n:1,a:.5},
  {kind:'hen',x:-12.2,z:-16.2,n:4}
 ],
 doings:[
  {id:'press-turn',do:'signal',x:0,z:6.0,reach:2.8,flag:'st-charles-press-turned',
   label:'Turn the twin-screw curd press bar',
   pair:{kind:'press',wait:10,reach:14,leave:14,resident:'remi',residentName:'Rémi Charbonneau',
    verb:'Turn the far oak screw-bar with',solo:'Press the 80-lb cheddar with Rémi',secs:16},
   lines:[
    'You lean into the smooth ash bar while the twin iron screws bite down in unison. Golden whey streams across the hammered copper trough and the cedar curd-hoop locks solid.',
    'The sharp smell of fresh salted cheddar rises across the creamery yard while the wooden windmill turns overhead.'
   ],
   rain:'Rain drums along the copper cupola while warm whey steams off the oak press platen.',
   winter:'Cold maple and greased iron turn crisp in the frost; fresh whey sends a white plume straight across the snow.'},
  {id:'creamery-v1-can',do:'look',x:-3.5,z:20.4,reach:2.8,flag:'st-charles-v1-can',
   label:'Inspect Can #4 on the roadside weigh-stand',
   lines:[
    'Beneath the red-banded 8-gallon milk can sit grains of wet red creek-clay and a notched willow depth-stick shoved behind the chime ring.',
    'When you tilt the can slightly, a hollow metallic click answers from inside the base, far too heavy for plain morning milk.'
   ],
   rain:'Rain washes fresh red creek-clay out from beneath the rolled rim of Can #4.',
   winter:'Frost rings the red parish band around Can #4 while the notched willow stick lies tucked in the snow.'},
  {id:'creamery-v2-lactometer',do:'read',x:-11.8,z:-6.6,reach:2.8,needs:'st-charles-v1-can',
   shut:'Germaine’s glass lactometer tubes and butterfat ledger sit neat behind the counter. Nothing looks suspicious until you know which roadside can ran heavy with creek water.',
   flag:'st-charles-v2-lactometer',
   label:'Check Germaine’s butterfat ledger behind the counter',
   lines:[
    'Three mornings running, Can #4 weighed eighty-four pounds on the steelyard yet floated the glass lactometer straight into the red "WATERED" line.',
    'Margin note in Germaine’s brisk ink: "South Concession sleigh, Hagar hay-contractor. Two vats spoiled. Check solder seam with Ovide."'
   ],
   winter:'Even in January the butterfat column drops flat beside Can #4, ringed twice in red pencil.'},
  {id:'creamery-v3-wheel',do:'signal',x:-1.4,z:5.6,reach:2.8,needs:'st-charles-v2-lactometer',
   shut:'Three waxed yellow cheddar wheels cure quietly on the cedar rack beside the press. Finish tracing the watered milk-can before calling the parish stamp.',
   flag:'st-charles-v3-wheel',
   label:'Stamp the 80-lb prize cheddar with the brass parish die',
   lines:[
    'You press the warmed brass "ST-CHARLES 1898" die dead-centre into the crimson wax crown of the new 80-pound wheel. Clean milk, true weight, and honest butterfat!',
    'Germaine applauds from the butter-depot steps and Rémi swings an extra jug of cold sweet cream onto the porch rail.'
   ],
   winter:'Warm brass hisses cleanly into the cold crimson wax, leaving "ST-CHARLES 1898" crisp for the winter sleigh-freight.'},
  {id:'creamery-notice',do:'read',x:-2.4,z:22.4,reach:2.8,flag:'st-charles-notice-read',
   label:'Read the Highway 535 butterfat & room board',
   lines:[
    'Pinned beside the brass steelyard is a neat cedar tally board: "ST-CHARLES STONE CREAMERY · EIGHT-GALLON CANS WEIGHED AT DAWN · PRIZE CHEDDAR & SALT BUTTER · ROOMS AT AUBERGE ST-CHARLES."',
    'Chalked across the bottom slat: "TWO HANDS ON THE CURD PRESS AT NOON. FRESH CHEDDAR BANNOCK FOR A LEVEL TURN."'
   ],
   rain:'Rain darkens the cedar slat while the white chalk invitation still gleams under the canopy.',
   winter:'Icicles hang from the canopy eaves above the chalked Highway 535 creamery tally.'},
  {id:'creamery-bench',do:'sit',x:-4.4,z:5.2,y:.44,a:.75,
   label:'Sit by the creamery curing yard',
   lines:[
    'The eight-blade cedar windmill creaks gently against the Nipissing breeze while chilled well-water splashes into the pump tub.',
    'From the bench you smell curing cheddar, coal-heated solder from Ovide’s shop, and warm pea soup drifting off Céleste’s parlour stove.'
   ],
   evening:'The roadside amber lantern comes on over the five tinned milk cans as dusk settles across Highway 535.',
   winter:'Snow caps the verdigris copper cupola while woodsmoke curls steady from the granite dairy chimneys.'}
 ],
 finds:[
  {id:'creamery-butter-crock',x:-10.8,z:9.6,y:.82,label:'Open Céleste’s porch butter crock',
   text:'Under a clean linen cloth on the inn porch sits a glazed stoneware crock left for road travellers: two warm bannocks, a slab of maple sugar, and three crowns.',
   give:{bannock:2,maple:1,gold:3}},
  {id:'tinsmith-solder-box',x:4.4,z:-13.2,y:.74,label:'Check Ovide’s tin-mending chest',
   text:'Inside Ovide’s cedar mending box sit two oak wedges, a tin of wheel grease, and two crowns.',
   give:{wedge:2,grease:1,gold:2}},
  {id:'cheese-salt-keg',x:-10.4,z:-8.2,y:.74,label:'Lift the dairy salt-keg lid',
   text:'Tucked on a dry pine shelf beside the dairy salt keg sit two wrapped oatcakes, a bottle of spruce beer, and a pot of black ink.',
   give:{oatcakes:2,sprucebeer:1,ink:1}}
 ],
 people:[
  {id:'germaine',name:'Germaine Lefebvre',sex:'f',age:54,craft:'head cheesemaker',voiceAfter:'2027-01-28',
   looks:'crisp white linen dairy cap, blue wool apron dusted with coarse cheese salt, brass lactometer case at her belt',temper:'sharp',
   day:[[6,'store','tests morning milk cans'],[9,'butter-barrels','salts fresh curd hoops'],[12,'inn','takes noon soup'],[15,'dairy-bench','checks curing cheddar rinds'],[18,'store','tallies butterfat ledger'],[21,'store']],
   home:'store',
   trade:{sells:{food:3,oatcakes:2,sugar:3,maple:3,oil:2,cloth:3},buys:{berries:5,wood:5,maple:4,furs:6}},
   lines:{
    hello:[
     'St-Charles Stone Creamery! Every eighty-pound cheddar wheel on these racks goes to North Bay and Sudbury with my parish stamp on the wax.',
     'Good cheese takes three honest things: cold granite well-water from our windmill tank, level pressure on both oak screws, and farmers who leave the creek out of their milk cans.',
     'Stock up on trail provisions, butter, maple sugar, or clean linen cloth before you head down Highway 535.'
    ],
    again:[
     'The morning curd is set and waiting in the cedar hoop. Take a turn on the twin oak screws if you have strong shoulders.',
     'Still sorting out who slipped creek water into Can #4 on the weigh-stand. My glass lactometer never tells a lie.'
    ],
    evening:[
     'At six o’clock I lock the granite vault so the curing wheels stay cool through the summer night.'
    ],
    rain:[
     'A cool summer rain keeps the curing room sweet. Step inside the butter depot out of the drizzle.'
    ],
    winter:[
     'Winter milk runs richer in cream than July pasture. We press smaller forty-pound wheels that ride neat on sleighs.'
    ],
    known:[
     'Honest butterfat on every single Highway 535 can again! You earned your name in the St-Charles creamery book.'
    ],
    trouble:[
     'Somebody topped off Can #4 with creek water and tricked my roadside steelyard. Inspect Can #4 out by the Highway 535 stand and show Ovide what you find.'
    ],
    about:[
     'Ovide Desjardins has soldered every tin milk can between Hagar and Noelville since ninety-two.',
     'Céleste Gagné bakes the finest cheddar bannock on Highway 535, though she pretends the secret is her oven.'
    ]
   }},
  {id:'ovide',name:'Ovide Desjardins',sex:'m',age:62,craft:'tinsmith',voiceAfter:'2027-01-28',
   looks:'leather tinsmith’s apron with brass shears tucked in the pocket, bright spectacles pushed up onto his forehead',temper:'dry',
   day:[[6,'smithy','heats soldering irons'],[9,'milk-cart','checks eight-gallon cans'],[12,'yard-table','eats bread and cheese'],[14,'tin-grind','trues windmill brake rods'],[18,'smithy','banks charcoal brazier'],[21,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{bar:4,wedge:3,peg:3,tools:6,grease:2},buys:{ore:5,wood:5,charcoal:4}},
   lines:{
    hello:[
     'Watch the hot solder-pot by the bench. Looks dull grey right up until it blisters your thumb.',
     'Milk cans, copper whey troughs, iron windmill rods: if a parish creamery holds water or turns in the wind, it passes through my shop first.',
     'Need steel bar, oak wedges, pegs, or axle grease for Highway 535? Lay your coin on the pine board.'
    ],
    again:[
     'That northwest gale bent the iron furling rod on our cooling windmill. Bring me two steel bars if you have a mind to help mend it.',
     'Every tin can that rolls onto our roadside stand wears my solder mark along the breast seam.'
    ],
    evening:[
     'Best light for spotting a pinhole leak in a milk can is dusk, when a candle flame inside shines right through bad tin.'
    ],
    rain:[
     'Rain brings every leaky lantern and cracked bucket within six miles straight to my doorway.'
    ],
    winter:[
     'Frozen milk splits a weak chime seam overnight. Half my January work is re-hooping farmers’ cans before dawn.'
    ],
    known:[
     'A cold-hammered copper false-bottom ring inside Can #4! Clever crook, yet he forgot a tinsmith knows his own solder.'
    ],
    trouble:[
     'Bring me whatever you spot under Can #4 on the weigh-stand. Something rang hollow inside that tin when Rémi lifted it.'
    ],
    about:[
     'Germaine can judge butterfat to half a point just by watching cream cling to a wooden ladle.',
     'Rémi hauls ten full milk cans before breakfast without spilling a spoonful.'
    ]
   }},
  {id:'celeste',name:'Céleste Gagné',sex:'f',age:45,craft:'innkeeper',voiceAfter:'2027-01-28',
   looks:'warm cream wool shawl over a navy gingham dress, bunch of polished brass room keys pinned at her waist',temper:'warm',
   day:[[6,'inn','bakes cheddar bannock'],[9,'yard-table','sets morning cream pitchers'],[12,'inn','serves noon soup'],[15,'windmill-bench','airs linen and greets drivers'],[18,'inn','lights parlour lamps'],[22,'inn']],
   home:'inn',
   trade:{sells:{peasoup:3,bannock:2,sprucebeer:3,food:3,maple:3,oil:2},buys:{berries:5,whitefish:5,wood:5,furs:6}},
   lines:{
    hello:[
     'Welcome to Auberge St-Charles! Hot pea soup, sharp aged cheddar on warm bannock, and quiet rooms upstairs off Highway 535.',
     'Teamsters coming up from Noelville and rail-hands coming south from Hagar all stop here before the pines close in.',
     'Take a room until morning whenever your boots need rest. There is fresh well-water in every pitcher.'
    ],
    again:[
     'Back at the creamery already? The hearth is warm and Germaine just cut a fresh wheel of autumn cheddar.',
     'You can hear our cedar windmill turning softly right through the upstairs sashes.'
    ],
    evening:[
     'Once Rémi lights the lantern over the milk-stand, travellers spot St-Charles a good half-mile up the gravel.'
    ],
    rain:[
     'A wet afternoon on Highway 535 calls for hot soup and thick slices of salt butter. Come straight inside.'
    ],
    winter:[
     'In January we bank snow against the stone cellar and keep extra wool blankets warmed over the chimney grate.'
    ],
    known:[
     'Not a drop of creek water in the morning cans since you exposed that Hagar hay-contractor. Supper is on me anytime you pass.'
    ],
    trouble:[
     'A loud Hagar hay-contractor bragged at my Tuesday supper table about beating the creamery scales. Check with Germaine and Ovide.'
    ],
    about:[
     'Germaine built this cheese-house out of Shield stone and honest stubbornness ten summers back.',
     'Ovide pretends to grumble over every dented milk can, yet he fixes widows’ buckets for nothing.'
    ]
   }},
  {id:'remi',name:'Rémi Charbonneau',sex:'m',age:27,craft:'milk-hauler',voiceAfter:'2027-01-28',
   looks:'rolled flannel sleeves, stout canvas milking apron, wide straw hat pushed back on a leather cord',temper:'cheerful',
   day:[[6,'barn','milks Ayrshire cows'],[9,'drive-lantern','weighs roadside milk cans'],[12,'inn','takes noon bread'],[14,'dairy-bench','turns curd press screws'],[18,'cookfire','feeds barn stock'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:[
     'Morning milk is on the stand and the Ayrshires are sleek from clover! Ever help turn a twin-screw parish cheese press?',
     'Grab the opposite oak bar with me anytime, or bring a second traveller and turn both iron screws dead level to press a full eighty-pound wheel.',
     'Mind the red-banded Can #4 out by Highway 535. Felt heavy as granite when I swung it off the morning wagon.'
    ],
    again:[
     'Windmill tank is brim-full of cold Shield well-water and the curd hoop is packed tight. Ready for a turn on the press?',
     'Our three Ayrshire cows know the sound of Highway 535 sleigh bells before the dog does.'
    ],
    evening:[
     'Nothing beats watching the cedar wind-wheel catch the last orange sun over the spruce line.'
    ],
    rain:[
     'Cows love a soft July rain, and it washes the gravel dust straight off the milking-barn porch.'
    ],
    winter:[
     'In winter I hitch the milk-sled before sunrise while frost snaps off the iron can handles.'
    ],
    known:[
     'You should have seen that Hagar sharper bolt down Highway 535 when his copper false-bottom clattered onto the weigh-stand!'
    ],
    trouble:[
     'Can #4 out on the Highway 535 stand rattled odd when I hoisted it this morning. Take a close look under the chime ring.'
    ],
    about:[
     'Céleste always keeps an extra cheddar bannock warm on the hob for whoever helps press the noon curd.',
     'Ovide built our windmill brake lever out of an old logging-sleigh tongue and forged iron.'
    ]
   }}
 ],
 jobs:[
  {id:'st-charles-creamery.watered-milk',giver:'germaine',title:'The Watered Milk-Can',kind:'mystery',
   offer:'Three mornings running, an 8-gallon can marked South Concession weighed full on our Highway 535 steelyard yet tested thin as creek water on my glass lactometer, spoiling two vats of prize cheddar. Inspect Can #4 on the roadside weigh-stand, ask Ovide at the tinsmith shop to check the solder seam, then ask Céleste inside the inn who bragged at Tuesday supper.',
   ask:'Trace the watered milk-can',
   steps:[
    {do:'find',at:'st-charles-creamery',x:-3.5,z:20.4,label:'Inspect Can #4 on the Highway 535 weigh-stand',
     text:'Stuck to the rolled base of Can #4 sit flecks of red creek-clay and a notched willow stick. Tilting the tin produces a heavy metallic clunk inside the false floor.',
     log:'Found red creek-clay and a hollow rattle inside Can #4 on the roadside weigh-stand.'},
    {do:'ask',who:'st-charles-creamery.ovide',
     text:'Ovide runs his spectacles down the seam and taps a brass awl inside. “Cold-hammered copper false-bottom ring! Makes six gallons of watered milk weigh like eight clean gallons on the brass steelyard. Not my solder work.”',
     log:'Ovide uncovered a forged copper false-bottom ring inside Can #4.'},
    {do:'ask',who:'st-charles-creamery.celeste',
     text:'Céleste taps her Tuesday supper slate. “That Hagar hay-contractor sat right by the chimney bragging he cleared an extra four crowns a week off Highway 535 creamery scales. Left his whip-tag on the rail.”',
     log:'Céleste identified the Hagar hay-contractor from Tuesday’s inn slate.'},
    {do:'choose',text:'You hold the copper false-bottom ring and the contractor’s name. Turn the proof quietly over to Germaine for the parish creamery ledger, or oil the roadside steelyard and display the rigged ring in front of the morning milk-haulers?',
     options:[
      {say:'Turn the false-bottom ring over to Germaine for the parish ledger',end:'can-logged',then:[
       {do:'ask',who:'st-charles-creamery.germaine',
        text:'Germaine drops the copper ring into her iron cash-box and scratches a brisk black line across the ledger. “Struck from the St-Charles creamery roll and fined for two spoiled vats. Here is your honest purse.”',
        log:'Logged the rigged milk-can proof with Head Cheesemaker Germaine Lefebvre.'}
      ]},
      {say:'Oil the roadside steelyard and expose the rigged ring to the morning haulers',end:'can-exposed',then:[
       {do:'mend',good:{oil:1},at:'st-charles-creamery',x:-3.5,z:20.4,label:'Oil the brass steelyard and hang the rigged ring on the hook',
        text:'You oil the brass pivot crisp and hang the copper false-bottom ring straight from the steelyard hook beneath Can #4. When the Hagar contractor rolls up Highway 535 and sees six grinning dairy haulers pointing at the scale, he whips his team north without stopping.',
        log:'Exposed the copper false-bottom ring on the Highway 535 steelyard.'}
      ]}
     ]}
   ],
   reward:{gold:26,bannock:2,peasoup:2},after:'Clean milk and honest butterfat roll onto the Highway 535 weigh-stand every morning again.'},
  {id:'st-charles-creamery.windmill-vane',giver:'ovide',title:'Brake-Iron for the Cooling Tower',kind:'build',
   offer:'Last Tuesday’s northwest squall bent the iron furling rod on our eight-metre creamery windmill so the pump cannot lock off in high wind. Bring me two steel bars at the tinsmith shop and help wedge the new brake collar at the tower base, and I will pay coin plus a set of shop tools.',
   ask:'Help Ovide mend the windmill brake',
   steps:[
    {do:'bring',good:'bar',n:2,to:'st-charles-creamery.ovide',
     text:'Ovide rings both steel bars against his stake anvil and nods. “Clean malleable iron. Meet me under the cooling tank.”',
     log:'Delivered two steel bars to Ovide Desjardins.'},
    {do:'mend',good:{wood:3,peg:2},at:'st-charles-creamery',x:10.6,z:13.2,label:'Fit the forged furling rod and oak brake collar on the windmill',
     text:'You pin the fresh oak collar tight around the riser pipe and test the red-handled brake quadrant. The eight wooden blades feather smoothly out of the wind and lock dead still.',
     log:'Fitted the forged brake-iron and oak furling collar on the St-Charles cooling windmill.'}
   ],
   reward:{gold:22,tools:1,oatcakes:2},after:'That cooling tank will pump sweet cold Shield well-water through ten more northern winters.'}
 ]
}

const envOn=key=>(typeof process!=='undefined'&&process.env?.[key]==='1')||(typeof import.meta!=='undefined'&&import.meta.env?.['VITE_'+key]==='1')
export const NOELVILLE_FAIR_ON=envOn('KW_NOELVILLE_FAIR')
export const ST_CHARLES_CREAMERY_ON=envOn('KW_ST_CHARLES_CREAMERY')
export default [
 daoustRidgeWaystation,
 ...(NOELVILLE_FAIR_ON?[noelvilleFairground]:[]),
 ...(ST_CHARLES_CREAMERY_ON?[stCharlesCreamery]:[])
]
