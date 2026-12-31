import {lavigneLimeWorks} from './lavigneLimeWorks.js'
import {wolseleyTimberSlide} from './wolseleyTimberSlide.js'
import {casimirSawCamp} from './casimirSawCamp.js'
import {scollardTollSmithy} from './scollardTollSmithy.js'
import {veuveGanderCreamery} from './veuveGanderCreamery.js'
import {wolseleyBushLookout} from './wolseleyBushLookout.js'
import {FERRY_ID,FERRY_ORIGIN_X,FERRY_ORIGIN_Z,westArmFerryStatus} from '../westArmFerry.js'
// Highways 535 & 64 and the French River country (south-west Nipissing).
// Walkable settlements and substantial roadside/river places, kept clear of
// Dokis 9, French River 13, and the new city sites. Residents marked voiceAfter are not recorded yet.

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
  {id:'aurore',name:'Aurore Bérubé',sex:'f',age:52,craft:'innkeeper',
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
  {id:'alcide',name:'Alcide Lavoie',sex:'m',age:61,craft:'wheelwright',
   looks:'heavy scorched leather apron, iron calipers hooked in his belt, grey moustache singed on one corner',temper:'dry',
   day:[[6,'smithy','lights coal forge'],[9,'freight-cart','checks iron tires'],[12,'yard-table','eats soup'],[14,'forge-grind','trues axle bolts'],[18,'smithy','banks hearth'],[21,'smithy']],
   home:'smithy',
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
  {id:'duncan',name:'Duncan McAllister',sex:'m',age:68,trade:'retired fire-ranger',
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
  {id:'nadine',name:'Nadine Bérubé',sex:'f',age:24,craft:'freight clerk',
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
  {id:'edouard',name:'Édouard Paquette',sex:'m',age:47,craft:'stage driver',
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
  {id:'therese',name:'Thérèse Lavoie',sex:'f',age:54,craft:'shingle sawyer',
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
 id:'noelville-fairground',size:'village',kind:'Travelling fair & carousel ground',on:'road',
 name:'Noelville Travelling Fair',x:-40180,z:8340,yaw:1.58,r:60,
 text:'A bustling Highway 535 parish fairground spread across trodden earth and patchy golden straw: a ten-metre rideable carousel with bobbing carved animals, sagging cloth game tents with guy ropes, ring toss, a towering high-striker bell, a blue-ribbon pie table, Barnabé the rosette prize hog, small cider and pinwheel carts, three silly midway scenes, and a lantern-lit fiddle stage for evening square-dancing.',
 band:{x:0,y:2.8,z:-17.0,r:145,v:1.5,night:['tune-reel','nipissing','lanterns','alehouse'],day:['fair','tune-reel','tune-road'],canvas:true},
 sight:[
  [0,34,16],[30,34,14],[-30,34,14],[0,23.0,12],[0,-2.5,18],[0,-17.6,14]
 ],
 bare:[
  [0,2,25],[0,20,14],[0,-16,15],[-14,2,15],[14,2,15],[-24,-14,12],[24,-14,12]
 ],
 buildings:[
  // Barns and boarding house pushed strictly to the outer edges so the midway is pure fairground!
  {id:'inn',type:'inn',x:-28.5,z:9.5,a:.55,name:'La Salle Fairhouse & Rooms',paint:0x8c633b,seed:71,open:true},
  {id:'store',type:'store',x:-29.5,z:-6.5,a:1.15,name:'Côté Prize & Ribbon Office',paint:0x3a5166,seed:72,open:true},
  {id:'barn',type:'barn',x:-28.0,z:-22.5,a:.45,name:'Edge Show-Stock Barn',paint:0x7d3228,seed:74},
  {id:'stable',type:'stable',x:28.5,z:-20.5,a:-.62,name:'Teamster Wagon Barn',paint:0x6b4534,seed:75},
  {id:'smithy',type:'smithy',x:28.5,z:12.5,a:-1.18,name:'Gagnon Rim & Mallet Shed',paint:0x48443f,seed:73},
  {id:'privy',type:'privy',x:-32.5,z:-15.5,a:.4,paint:0x594d40,seed:77}
 ],
 props:[
  {id:'noelville-fair-ground',type:'stones',custom:'noelville-fair-ground',x:0,z:0,a:0},
  {id:'capstan-bench',type:'bench',x:-4.6,z:4.4,a:.75},
  {id:'striker-bench',type:'bench',x:4.8,z:13.4,a:-.55},
  {id:'gate-post',type:'lantern',x:-4.8,z:23.0,a:0},
  {id:'midway-table',type:'table',x:-21.5,z:9.5,a:.22},
  {id:'hitch-fair',type:'hitch',x:16.5,z:21.5,a:-.15},
  {id:'water-trough',type:'trough',x:19.5,z:21.2,a:-.12},
  {id:'show-cart',type:'cart',x:21.5,z:-11.5,a:-.45},
  {id:'forge-grind',type:'grindstone',x:22.8,z:11.8,a:.25},
  {id:'ribbon-barrels',type:'barrels',x:-22.5,z:-6.2,a:.25},
  {id:'pump',type:'pump',x:-21.5,z:1.2,a:0},
  {id:'wood-stack',type:'woodpile',x:-22.5,z:-24.5,a:.12},
  {type:'lantern',x:4.8,z:23.0,a:0}
 ],
 paths:[
  [0,30,0,23.0,3.2],
  [0,23.0,0,3.6,3.0],
  [0,10.2,-7.2,10.2,2.0],
  [0,10.6,7.2,10.6,2.0],
  [0,4.5,-6.2,-1.5,2.2],
  [0,4.5,6.2,-1.5,2.2],
  [-6.2,-1.5,-6.2,-11.5,2.0],
  [6.2,-1.5,6.2,-11.5,2.0],
  [-6.2,-11.5,0,-12.5,2.2],
  [6.2,-11.5,0,-12.5,2.2],
  [-11.5,9.5,-24.5,9.5,1.8],
  [-11.5,-6.5,-24.5,-6.5,1.8],
  [-24.5,-6.5,-24.5,-18.5,1.7],
  [11.5,-12.5,24.5,-17.5,1.8],
  [11.5,12.5,24.5,12.5,1.8]
 ],
 beasts:[
  {id:'barnabe',kind:'pig',name:'Barnabé',size:1.28,shy:0,x:9.25,z:-1.35,a:1.33,r:0,routine:'recline-prize',rosette:true},
  {kind:'horse',x:23.5,z:-15.5,n:2,a:-1.1},
  {kind:'horse',x:-22.5,z:-19.5,n:1,a:.5},
  {kind:'dog',x:-5.6,z:19.0,n:1,a:.25}
 ],
 doings:[
  {id:'ride-carousel',do:'ride',x:0,z:3.1,centre:{x:0,z:-2.5},radius:3.65,bob:.22,reach:3.4,flag:'noelville-carousel-rode',
   label:'Ride the Noelville Carousel',
   lines:[
    'You swing onto a painted wooden mount as the crown-gears catch and the whole striped canopy turns overhead, eight carved animals rising and dipping on their brass poles.',
    'The bustling midway, striped cloth tents, and bunting cables sweep smoothly round while children cheer from the boarding steps.'
   ],
   evening:'Sixteen amber canopy lanterns blur into a warm golden ring above the bobbing animals while the fiddles strike up behind you.',
   rain:'Rain patters briskly on the taut crimson-and-cream canvas while the painted animals still bob dry underneath.'},
  {id:'ring-toss',do:'ringtoss',x:-7.1,z:10.2,reach:3.0,flag:'noelville-ring-toss',
   label:'Play Ring Toss (time the gliding ring · solo or vs friend)'},
  {id:'high-striker',do:'striker',x:7.2,z:10.6,reach:3.0,flag:'noelville-high-striker',
   label:'Swing the High-Striker Mallet (time the gauge · solo or vs friend)'},
  {id:'barnabe-pig',do:'look',x:7.2,z:-1.5,reach:2.8,flag:'noelville-v1-pawl',
   label:'Admire Barnabé the Blue-Ribbon Prize Hog',
   lines:[
    'Barnabé, 412 pounds of rosy contentment bedded deep in golden straw, wears a broad silk blue-and-gold First-Prize rosette strapped proudly across his shoulder and blinks lazily at his admirers.',
    'Tucked under the straw beside his chalked judging slate sits a stray stamped lead shim from the Sturgeon Falls foundry.'
   ]},
  {id:'silly-turnip',do:'look',x:-4.8,z:9.2,reach:2.8,flag:'noelville-silly-turnip',
   label:'Help steady the enormous prize turnip',
   lines:[
    '“Careful! Do not let go of the leaves!” The winner leans far back hugging a two-metre stuffed purple flannel turnip wider than his own shoulders. “Third ring landed square and now it will not fit in my buckboard. My wife is going to murder me.”',
    'The giant turnip wobbles, sheds a puff of buckwheat hulls, and tilts dangerously toward the cider stand while everyone nearby bursts out laughing.'
   ]},
  {id:'silly-fortune',do:'fortune',x:8.8,z:-10.2,reach:3.0,flag:'noelville-silly-fortune',
   label:'Have Madame Céleste read your fortune'},
  {id:'silly-pie-boy',do:'look',x:-13.6,z:-3.2,reach:2.8,flag:'noelville-silly-pie-boy',
   label:'Check on the boy behind the pie tent',
   lines:[
    'Tucked behind the crimson canvas skirt sits a lad on an upturned apple crate, blue-stained from nose to cuff amid five licked-clean tin pie plates. “Five,” he whispers weakly. “Solange swore nobody ever cleared four. Please do not say the word crust.”',
    'He eyes the last half-slice of blueberry pie sitting on the crate beside him and groans softly into his knees.'
   ]},
  {id:'fair-v2-scales',do:'read',x:-26.5,z:-6.5,reach:2.8,needs:'noelville-v1-pawl',
   shut:'Fairmaster Émile Côté’s brass balance scale sits neatly beside the ribbon rolls. Nothing looks amiss yet.',
   flag:'noelville-v2-scales',
   label:'Inspect Émile’s counter scale inside the Prize Office',
   lines:[
    'Under the brass scale pan hangs a forty-pound lead slug wired cleanly onto waxed twine, stamped with the same foundry mark found by Barnabé’s pen.',
    'A visiting sharper rigged the timber-pull scales so no local team could claim the parish purse.'
   ]},
  {id:'fair-v3-bell',do:'signal',x:7.2,z:10.6,reach:2.8,needs:'noelville-v2-scales',
   shut:'The High-Striker crown bell waits for a challenger, though you have no fraud to announce to the crowd yet.',
   flag:'noelville-v3-bell',
   label:'Ring the High-Striker bell and expose the rigged scales',
   lines:[
    'CLANG! The crown bell echoes down Highway 535. Fairgoers pack round as you hold up the cast-lead slug; the Sturgeon Falls sharper bolts for his buggy in a cloud of straw.',
    'From the Fiddle Stage two fiddles strike into a jubilant reel while Émile waves the true ribbon purse.'
   ]},
  {id:'pie-bench',do:'sit',x:-7.2,z:-1.5,y:.46,a:1.57,
   label:'Sit at the Blue-Ribbon Pie & Cider Table',
   lines:[
    'Warm blueberry pie, tart apple cider, and the steady rhythm of boots and laughter rolling past on the trodden midway.',
    'Across the dirt lane the striped carousel spins above the crowd while Barnabé grunts happily in his deep straw pen.'
   ],
   evening:'Festoon lanterns cast warm golden pools across the linen table while couples swing past toward the footlit Fiddle Stage.'}
 ],
 finds:[
  {id:'pie-hamper',x:-8.0,z:-3.0,y:.92,label:'Claim a slice from Solange’s pie table',
   text:'Solange sets a stoneware jug of sweet apple cider, two warm blueberry pie slices, and three crowns of fairground change beside the blue baking ribbons.',
   give:{gold:3,bannock:2,maple:1}},
  {id:'ribbon-box',x:-26.2,z:-5.2,y:.8,label:'Check Émile’s prize-ribbon tin',
   text:'Inside a painted tin beside the ribbon rolls sit a coil of silk twine, a bottle of lamp oil, and two crowns.',
   give:{oil:1,gold:2,cloth:1}},
  {id:'forge-grease',x:25.2,z:12.5,y:.75,label:'Open Hector’s mallet-and-grease crate',
   text:'Hector keeps spare oak wedges, axle grease, and two crowns tucked beside the mallet bench.',
   give:{grease:1,peg:2,gold:2}}
 ],
 people:[
  {id:'emile',name:'Émile Côté',sex:'m',age:56,craft:'fairmaster',
   looks:'navy wool waistcoat strung with red and blue prize ribbons, pocket watch chain, booming cheerful voice',temper:'jovial',
   day:[[6,'store','counts ribbon rolls'],[9,'gate-post','greets Highway 535 wagons'],[12,'midway-table','takes noon cider'],[14,'store','judges county entries'],[18,'gate-post','lights midway festoons'],[21,'inn']],
   home:'store',
   trade:{sells:{food:3,cloth:3,ink:3,maple:3,oil:2,bannock:2},buys:{furs:6,wood:5,berries:5,whitefish:5}},
   lines:{
    hello:[
     'Welcome to the Noelville Travelling Fair! Trodden earth underfoot, ten metres of painted carousel overhead, and half the parish queuing for Ring Toss.',
     'Step right through the arch. Barnabé took First Prize again at four hundred and twelve pounds, and Solange’s blueberry pies will not last till dusk.',
     'Stay past sundown if you can: when the festoon lanterns light, the fiddles take the stage and the whole midway dances.'
    ],
    again:[
     'Back for another swing at the High-Striker? The bell still carries clear down Highway 535.',
     'Try the Ring Toss booth on the west lane if you want to carry home a felt prize turnip.'
    ],
    evening:[
     'Lanterns up, fiddles tuned, and straw swept back from the stage floor! Best hour on the whole West Arm road.'
    ],
    rain:[
     'Duck under the striped pie marquee till the shower blows east; cider stays dry under tight canvas.'
    ],
    winter:[
     'Even when snow drifts over the midway we haul out the sleigh bells and keep the pie stove roaring.'
    ],
    known:[
     'That Sturgeon Falls sharper will not show his face on Highway 535 again! Honest scales and loud bells all afternoon.'
    ],
    trouble:[
     'A visiting sharper rigged our timber-pull scales with hidden lead. Check around Barnabé’s pen and then inspect my office scale.'
    ],
    about:[
     'Clairette keeps every carousel animal painted and every brass pole gleaming.',
     'Hector forged the crown bell on that High-Striker from an old sawmill gong.'
    ]
   }},
  {id:'solange',name:'Solange La Salle',sex:'f',age:49,craft:'fairhouse keeper',
   looks:'cream linen apron bright with blueberry stains, straw bonnet tied with crimson ribbon, warm laughing eyes',temper:'warm',
   day:[[6,'inn','bakes blueberry pies'],[9,'midway-table','sets out cider jugs'],[12,'inn','serves fairhouse dinner'],[15,'capstan-bench','watches the carousel'],[18,'inn','lights boarding lamps'],[22,'inn']],
   home:'inn',
   trade:{sells:{peasoup:3,bannock:2,sprucebeer:3,maple:3,food:3,oatcakes:2},buys:{berries:5,maple:5,wood:5,furs:6}},
   lines:{
    hello:[
     'Fresh blueberry pie at the long red-and-cream tent, warm beds inside the Fairhouse on the west edge, and not a sour face allowed on the midway.',
     'You can smell my cinnamon apples clear from the Highway 535 turnoff when the breeze blows east.',
     'Dance till your boots wear thin tonight; the Fairhouse stairs stay lit till midnight.'
    ],
    again:[
     'Save room for a second slice before the fiddlers call the evening reel! Just do not try for five like that poor lad behind my tent.',
     'Did you see Barnabé’s new blue rosette? He knows he is the handsomest gentleman at the fair.'
    ],
    evening:[
     'Nothing beats the smell of cider and cedar lanterns once the sun drops behind the fair tents.'
    ],
    rain:[
     'Come onto the Fairhouse porch or under the pie marquee; a summer shower only settles the midway dust.'
    ],
    winter:[
     'Winter guests get hot tourtière and thick wool quilts stitched right here in the parish.'
    ],
    known:[
     'Half the parish cheered when that bell rang! Come have a slice on the house.'
    ],
    trouble:[
     'Folks are grumbling about the visiting horse-trader winning every pull by forty pounds flat. Ask Clairette.'
    ],
    about:[
     'Émile runs the fairest midway west of Sturgeon Falls.',
     'Hector claims he only comes for the forge work, yet he eats three slices of pie before noon.'
    ]
   }},
  {id:'hector',name:'Hector Gagnon',sex:'m',age:58,craft:'fairground smith',
   looks:'soot-darkened leather vest, rolled sleeves, brass hammer tucked in his sash, broad grin',temper:'dry',
   day:[[6,'smithy','stokes forge'],[9,'forge-grind','trues striker wire'],[12,'midway-table','eats two pies'],[15,'striker-bench','watches mallet challengers'],[18,'smithy','banks coals'],[21,'smithy']],
   home:'smithy',
   trade:{sells:{bar:4,wedge:3,peg:3,tools:6,grease:2},buys:{ore:5,wood:5,charcoal:4}},
   lines:{
    hello:[
     'Gagnon Rim and Mallet Shed, tucked out on the east edge where sparks stay clear of the striped canvas.',
     'Think you have a logger’s shoulders? Step up to the High-Striker tower and see if you can ring my brass crown bell.',
     'I cast the carousel crown-gears too: turns smooth as butter with eight carved mounts bobbing overhead.'
    ],
    again:[
     'Care to test your swing on the High-Striker again? Beat seventeen and a half feet and you beat my standing timber-camp mark.',
     'Bring clean steel bar if you pass down 535; fair wheels eat iron fast.'
    ],
    evening:[
     'Once the evening lanterns glow, even an old smith trades his hammer for a mug of cider by the dance floor.'
    ],
    rain:[
     'Step inside the shed if the rain squalls up; coal fire stays hot in any weather.'
    ],
    winter:[
     'In winter I mend timber-sleigh runners for every bush camp between Noelville and French River.'
    ],
    known:[
     'Knew that lead slug was freshly poured the minute I saw the seam. Good on you for ringing him off the grounds!'
    ],
    trouble:[
     'Somebody cast a sneaky lead scale-weight on a cold mould. Show me if you find a stray shim by the pens.'
    ],
    about:[
     'Clairette can swing that oak mallet higher than half the shantymen on the French River.',
     'Solange’s apple pie is worth two days of hard hammering.'
    ]
   }},
  {id:'clairette',name:'Clairette Thibault',sex:'f',age:31,craft:'carousel keeper',
   looks:'crimson wool neckerchief, brass oil-can clipped to her belt, leather driving gloves, quick bright laugh',temper:'spirited',
   day:[[6,'barn','curries show horses'],[9,'capstan-bench','oils carousel gears'],[12,'midway-table','takes noon cider'],[14,'show-cart','checks wagon harness'],[17,'capstan-bench','turns evening carousel'],[21,'inn']],
   home:'inn',
   lines:{
    hello:[
     'Step right up the boarding stairs! Six painted horses, one carved stag, and one spotted prize hog all bobbing smooth under the crimson canopy.',
     'Between the carousel, the Ring Toss, the High-Striker, and Barnabé’s rosette paddock, nobody walks down Highway 535 without stopping.',
     'Stick around till the festoon lanterns flare; the fiddlers on the north stage can make even a mule step a reel.'
    ],
    again:[
     'Ready for another spin on the carousel? The chestnut horse has the springiest pole.',
     'Barnabé ate three apples already this morning and still wants his ears scratched.'
    ],
    evening:[
     'When the sixteen canopy lanterns light up, the carousel looks like a bright jewel floating in the pines.'
    ],
    rain:[
     'Canvas tent-tops stay bone dry inside; best place in the county to wait out a July shower.'
    ],
    winter:[
     'We drape the carousel mounts in stitched canvas blankets come November and paint fresh saddles by spring.'
    ],
    known:[
     'Best afternoon all summer when that bell clanged and the sharper bolted!'
    ],
    trouble:[
     'Spotted that Sturgeon Falls trader sneaking near Barnabé’s straw pen before sunrise. Take a look by the slate board.'
    ],
    about:[
     'Hector keeps every gear-tooth on my carousel running quiet as a pocket watch.',
     'Émile remembers every parish dancer’s favourite reel.'
    ]
   }}
 ],
 jobs:[
  {id:'noelville-fairground.rigged-pull',giver:'clairette',title:'The Rigged Pulling-Sledge',kind:'mystery',
   offer:'A visiting horse-trader from Sturgeon Falls keeps beating every local team in our Highway 535 timber pull by forty pounds flat. I spotted him sneaking round Barnabé’s straw pen at dawn. Check beside the prize pig’s pen, ask Émile inside the Prize Office to check his counter scales, then show Hector at his shed what you turned up.',
   ask:'Investigate the rigged timber pull',
   steps:[
    {do:'find',at:'noelville-fairground',x:7.2,z:-1.5,label:'Search the straw beside Barnabé’s prize-pig pen',
     text:'Wedged in the golden straw beside Barnabé’s slate board sits a fresh lead scale-shim stamped with a Sturgeon Falls foundry mark.',
     log:'Found a Sturgeon Falls lead shim hidden beside Barnabé’s pig pen.'},
    {do:'ask',who:'noelville-fairground.emile',
     text:'Émile lifts his brass counter scale and gasps as a matching forty-pound lead slug drops free on waxed twine. “Right under my own poise-hook! No wonder the visiting geldings won twice running.”',
     log:'Émile uncovered a matching lead slug wired beneath the prize scale.'},
    {do:'ask',who:'noelville-fairground.hector',
     text:'Hector bites the soft lead edge and grunts. “Freshly poured in a spoon mould. Want to turn him in to Émile, or ring the High-Striker crown bell and let the whole midway watch him bolt?”',
     log:'Hector confirmed the lead slug was freshly cast to rig the pulling-sledge scale.'},
    {do:'choose',text:'You hold the rigged lead weight. Hand it to Émile to ban the sharper publicly, or ring the High-Striker crown bell to gather the midway crowd and expose him?',
     options:[
      {say:'Turn the lead slug over to Émile for the fairmaster’s ledger',end:'sharper-banned',then:[
       {do:'ask',who:'noelville-fairground.emile',
        text:'Émile locks the lead slug in his prize chest and strikes the sharper’s name with bold ink. “Barred from every parish pull between Sturgeon Falls and French River! Here is your honest purse.”',
        log:'Turned the rigged lead slug over to Fairmaster Émile Côté.'}
      ]},
      {say:'Swing the High-Striker mallet and ring the bell to call the crowd',end:'bell-exposed',then:[
       {do:'mend',good:{grease:1},at:'noelville-fairground',x:7.2,z:10.6,label:'Grease the striker wire and ring the High-Striker bell',
        text:'CLANG! The crown bell echoes clear down Highway 535. When the whole midway crowds round and sees the lead slug, the Sturgeon Falls sharper hitches his buggy and vanishes east in a cloud of straw.',
        log:'Rang the High-Striker bell and ran the scale-rigger cleanly off the fairground.'}
      ]}
     ]}
   ],
   reward:{gold:26,maple:2,sprucebeer:2},after:'Every teamster on Highway 535 pulls on honest brass scales again, and the Noelville bunting flies proud.'},
  {id:'noelville-fairground.hoop-capstan',giver:'hector',title:'Crown-Gears for the Noelville Carousel',kind:'build',
   offer:'A worn iron pinion on the carousel crank-box keeps chattering when two hands spin the horses up to speed. Bring me two steel bars at my shed and help pin the fresh oak gear-pegs beside the carousel steps, and I will pay coin plus a set of smith’s tools.',
   ask:'Help Hector mend the carousel crank-gears',
   steps:[
    {do:'bring',good:'bar',n:2,to:'noelville-fairground.hector',
     text:'Hector taps both steel bars on the anvil horn and nods. “Good tough stock. Meet me by the carousel steps before dusk.”',
     log:'Delivered two steel bars to Hector Gagnon.'},
    {do:'mend',good:{wood:3,peg:2},at:'noelville-fairground',x:2.1,z:2.9,label:'Pin the iron pinion and wedge the carousel gear-teeth',
     text:'You drive the seasoned oak pegs flush and test the iron flywheel. The entire striped canopy glides into a smooth whisper while eight wooden animals bob effortlessly overhead.',
     log:'Pinned the new gear pinion on the Noelville carousel.'}
   ],
   reward:{gold:22,tools:1,maple:2},after:'That carousel will spin through twenty summer fairs without missing a single beat.'}
 ]
}


const stCharlesCreamery={
 id:'st-charles-creamery',size:'village',kind:'Stone creamery & cheese cellar',on:'road',
 name:'St-Charles Stone Creamery',x:-39053,z:-18931,yaw:-1.67,r:52,
 text:'A two-storey rubble-stone cheese-house built straight into a Highway 535 hillside bank: dressed granite steps descend into a dark, cool stone-vaulted cellar stacked with small, fiercely ripe cheeses, while an eight-metre cedar cooling windmill and twin-screw oak curd press work the gravel yard outside.',
 sight:[
  [0,24,14],[22,22,12],[-22,22,12],[-4.2,16.5,10],[0,8.8,12],[0,-5.8,14],[11.5,10.5,10]
 ],
 buildings:[
  {id:'creamery-house',type:'mill',custom:'creamery-stone-house',x:0,z:-5.8,y:-.95,a:0,w:11.4,d:8.6,h:5.7,ridge:2.8,door:2.0,porch:0,name:'St-Charles Stone Creamery & Cheese Cellar',seed:82,open:true},
  {id:'inn',type:'inn',x:-15.5,z:7.5,a:.42,name:'Auberge St-Charles & Dairy Parlour',paint:0xe6dcc8,seed:81,open:true},
  {id:'smithy',type:'smithy',x:15.0,z:4.0,a:-.68,name:'Tinsmith & Milk-Can Cooperage',paint:0x625a50,seed:83,open:true},
  {id:'barn',type:'barn',x:18.5,z:-9.5,a:-1.12,name:'Ayrshire Cow Byre',paint:0x862d26,seed:84,open:false}
 ],
 props:[
  {id:'creamery-yard-life',type:'sign',custom:'creamery-yard-life',x:0,z:0,a:0},
  {id:'creamery-cellar-stairs',type:'sign',custom:'creamery-cellar-stairs',x:0,z:0.7,a:0},
  {id:'creamery-milk-stand',type:'sign',custom:'creamery-milk-stand',x:-4.2,z:16.5,a:.06,text:'ST-CHARLES CREAMERY · HWY 535'},
  {id:'creamery-cheese-press',type:'stones',custom:'creamery-cheese-press',x:0,z:8.8,a:0},
  {id:'creamery-windmill',type:'sign',custom:'creamery-windmill',x:11.5,z:10.5,a:-.58},
  {id:'dairy-bench',type:'bench',x:-4.8,z:7.2,a:.75},
  {id:'windmill-bench',type:'bench',x:8.2,z:12.6,a:-.55},
  {id:'drive-lantern',type:'lantern',x:4.4,z:16.2,a:0},
  {id:'cookfire',type:'fire',x:-8.4,z:11.4,a:0},
  {id:'yard-table',type:'table',x:-8.2,z:7.6,a:.28},
  {id:'hitch-dairy',type:'hitch',x:8.4,z:15.8,a:-.15},
  {id:'milk-trough',type:'trough',x:11.2,z:15.4,a:-.12},
  {id:'milk-cart',type:'cart',x:7.8,z:5.6,a:-.45},
  {id:'tin-grind',type:'grindstone',x:10.6,z:2.2,a:.25},
  {id:'salt-crates',type:'crates',x:6.4,z:-1.6,a:.18},
  {id:'butter-barrels',type:'barrels',x:-6.2,z:2.6,a:.25},
  {id:'pump',type:'pump',x:4.6,z:4.4,a:0},
  {id:'wood-stack',type:'woodpile',x:-10.8,z:1.2,a:.12},
  {type:'lantern',x:-9.6,z:9.6,a:0},
  {type:'lantern',x:10.4,z:6.2,a:0}
 ],
 paths:[
  [0,21.5,0,16.5,2.8],
  [0,16.5,0,8.8,2.6],
  [0,8.8,0,2.8,2.4],
  [0,2.8,0,-1.6,2.0],
  [0,16.5,-4.2,15.5,1.9],
  [0,8.8,-9.5,7.8,2.0],
  [0,8.8,9.2,10.5,1.9],
  [0,8.8,10.8,4.6,1.9],
  [10.8,4.6,14.5,-6.5,1.8]
 ],
 beasts:[
  {kind:'cow',x:15.5,z:-2.5,n:3,a:-1.2},
  {kind:'dog',x:-7.8,z:9.2,n:1,a:.5},
  {kind:'hen',x:-12.4,z:1.8,n:4}
 ],
 doings:[
  {id:'press-turn',do:'signal',x:0,z:10.3,reach:2.8,flag:'st-charles-press-turned',
   label:'Turn the twin-screw curd press bar',
   pair:{kind:'press',wait:10,reach:14,leave:14,resident:'remi',residentName:'Rémi Charbonneau',
    verb:'Turn the far oak screw-bar with',solo:'Press the cellar rounds with Rémi',secs:16},
   lines:[
    'You lean into the smooth ash bar while the twin iron screws bite down in unison. Warm golden whey streams across the hammered copper trough and the cedar hoop locks tight.',
    'The sharp smell of fresh salted curd rises across the stone yard, bound straight down the granite steps for fourteen weeks in Germaine’s dark cellar.'
   ],
   rain:'Rain drums along the verdigris cupola while warm whey steams off the oak press platen.',
   winter:'Cold maple and greased iron turn crisp in the frost; fresh whey sends a white plume straight across the snow.'},
  {id:'cellar-racks',do:'look',x:0,z:-7.2,y:-.87,reach:3.2,flag:'st-charles-cellar-visited',
   label:'Inspect & turn the ripe cellar cheeses',
   lines:[
    'Cool, damp air off the Shield rock bank hits your face along with a wallop of ripe washed-rind cheese. Ninety small amber and dusty-blue rounds line the wet cedar shelves, glowing in the tallow lantern light.',
    'You turn a sticky three-pound washed-rind wheel on its cedar slat and catch a whiff potent enough to wake every teamster on Highway 535.'
   ],
   evening:'Tallow lanterns flicker across the damp fieldstone vault while small amber rounds glisten along every cedar rack.',
   winter:'Even with snow banked deep outside, the stone cellar holds a steady cool breath and a fierce ripe tang.'},
  {id:'cellar-verner-note',do:'read',x:2.0,z:-7.0,y:-.87,reach:3.0,flag:'st-charles-verner-note',
   label:'Read Germaine’s cellar tally on Verner Siding',
   lines:[
    'Chalked in crisp white letters on the rear oak cellar pillar: "CAVE D’AFFINAGE ST-CHARLES · WASHED-RIND ROUNDS: 14 WEEKS · SMALL, RIPE & HONEST."',
    'Underlined twice at the bottom: "VERNER SIDING 3-TON CHEDDAR: AN OAK-HOOPED BARN ORNAMENT NOBODY CAN MOVE OR CHEW. FITS THROUGH NO DOOR AND TASTES OF BEESWAX, NOT MILK!"'
   ]},
  {id:'creamery-v1-can',do:'look',x:-3.5,z:15.2,reach:2.8,flag:'st-charles-v1-can',
   label:'Inspect Can #4 on the roadside weigh-stand',
   lines:[
    'Beneath the red-banded 8-gallon milk can sit grains of wet red creek-clay and a notched willow depth-stick shoved behind the chime ring.',
    'When you tilt the can slightly, a hollow metallic click answers from inside the base, far too heavy for plain morning milk.'
   ],
   rain:'Rain washes fresh red creek-clay out from beneath the rolled rim of Can #4.',
   winter:'Frost rings the red parish band around Can #4 while the notched willow stick lies tucked in the snow.'},
  {id:'creamery-v2-lactometer',do:'read',x:-2.6,z:-7.4,y:-.87,reach:3.0,needs:'st-charles-v1-can',
   shut:'Germaine’s glass lactometer tubes and butterfat ledger sit neat on the cellar turning bench. Nothing looks suspicious until you know which roadside can ran heavy with creek water.',
   flag:'st-charles-v2-lactometer',
   label:'Check Germaine’s butterfat ledger in the stone cellar',
   lines:[
    'Three mornings running, Can #4 weighed eighty-four pounds on the steelyard yet floated the glass lactometer straight into the red "WATERED" line.',
    'Margin note in Germaine’s brisk ink: "South Concession sleigh, Hagar hay-contractor. Two vats spoiled. Check solder seam with Ovide."'
   ],
   winter:'Even in January the butterfat column drops flat beside Can #4, ringed twice in red pencil.'},
  {id:'creamery-v3-wheel',do:'signal',x:-1.4,z:9.8,reach:2.8,needs:'st-charles-v2-lactometer',
   shut:'Three small ripe rounds rest on the cedar rack beside the press. Finish tracing the watered milk-can before calling the parish stamp.',
   flag:'st-charles-v3-wheel',
   label:'Stamp the ripe cellar round with the brass parish die',
   lines:[
    'You press the warmed brass "ST-CHARLES 1898" die dead-centre into the fresh-washed rind of the new cellar round. Clean milk, true weight, and honest butterfat!',
    'Germaine applauds from the granite cellar steps and Rémi swings an extra jug of cold sweet cream onto the porch rail.'
   ],
   winter:'Warm brass hisses cleanly into the cold rind, leaving "ST-CHARLES 1898" crisp before the round heads down into the vault.'},
  {id:'creamery-notice',do:'read',x:-2.4,z:17.2,reach:2.8,flag:'st-charles-notice-read',
   label:'Read the Highway 535 creamery & cellar board',
   lines:[
    'Pinned beside the brass steelyard is a neat cedar tally board: "FROMAGERIE ST-CHARLES · EIGHT-GALLON CANS WEIGHED AT DAWN · RIPE STONE-CELLAR CHEESES & SALT BUTTER · ROOMS AT AUBERGE ST-CHARLES."',
    'Chalked across the bottom slat: "WALK DOWN THE GRANITE STEPS FOR THE CELLAR ROUNDS. TWO HANDS ON THE CURD PRESS AT NOON."'
   ],
   rain:'Rain darkens the cedar slat while the white chalk invitation still gleams under the canopy.',
   winter:'Icicles hang from the canopy eaves above the chalked Highway 535 creamery tally.'},
  {id:'creamery-bench',do:'sit',x:-4.8,z:7.2,y:.44,a:.75,
   label:'Sit by the stone creamery yard',
   lines:[
    'The eight-blade cedar windmill creaks gently against the Nipissing breeze while cool cellar air drifts up the dressed granite steps.',
    'From the bench you smell intensely ripe cellar cheese, coal-heated solder from Ovide’s shop, and warm pea soup drifting off Céleste’s parlour stove.'
   ],
   evening:'Amber lanterns light the stone cellar archway and roadside milk-stand as dusk settles across Highway 535.',
   winter:'Snow caps the verdigris copper cupola while woodsmoke curls steady from the tall fieldstone chimney.'}
 ],
 finds:[
  {id:'creamery-butter-crock',x:-11.8,z:8.4,y:.82,label:'Open Céleste’s porch butter crock',
   text:'Under a clean linen cloth on the inn porch sits a glazed stoneware crock left for road travellers: two warm bannocks, a slab of maple sugar, and three crowns.',
   give:{bannock:2,maple:1,gold:3}},
  {id:'tinsmith-solder-box',x:11.6,z:3.6,y:.74,label:'Check Ovide’s tin-mending chest',
   text:'Inside Ovide’s cedar mending box sit two oak wedges, a tin of wheel grease, and two crowns.',
   give:{wedge:2,grease:1,gold:2}},
  {id:'cheese-salt-keg',x:-3.2,z:-3.6,y:-.15,label:'Lift the cellar brine-crock lid',
   text:'Tucked on a dry cedar plank beside Germaine’s stoneware brine crocks sit two wrapped oatcakes, a bottle of spruce beer, and a pot of black ink.',
   give:{oatcakes:2,sprucebeer:1,ink:1}}
 ],
 people:[
  {id:'germaine',name:'Germaine Lefebvre',sex:'f',age:54,craft:'head cheesemaker',
   looks:'crisp white linen dairy cap, blue wool apron dusted with coarse cheese salt, brass lactometer case at her belt',temper:'sharp',
   day:[[6,'creamery-house','turns ripe cellar cheeses'],[9,'butter-barrels','salts fresh curd hoops'],[12,'inn','takes noon soup'],[15,'creamery-house','checks washed-rind cellar wheels'],[18,'dairy-bench','tallies butterfat ledger'],[21,'creamery-house']],
   home:'creamery-house',
   trade:{sells:{food:3,oatcakes:2,sugar:3,maple:3,oil:2,cloth:3},buys:{berries:5,wood:5,maple:4,furs:6}},
   lines:{
    hello:[
     'St-Charles Stone Creamery! Step right down the granite stairs into our bank cellar if your nose is brave enough for real cave-ripened cheese.',
     'Down in Verner Siding, Armand Pelletier built a three-ton cheddar that fits through no door and tastes of beeswax, not milk. An oak-hooped barn ornament nobody can move or chew!',
     'We make small, honest, fiercely smelly cellar rounds that cure cool in the Shield stone. Stock up on trail provisions, butter, or clean linen cloth before you head down Highway 535.'
    ],
    again:[
     'Verner Siding calls our wheels pocket-sized cellar socks you smell from the gravel, and I take that as high praise. At least ours fits through a doorway and tastes of milk!',
     'Still sorting out who slipped creek water into Can #4 on the weigh-stand. My glass lactometer never tells a lie.'
    ],
    evening:[
     'By evening the stone cellar holds the cool of the hillside while the tallow lanterns shine across ninety ripe rounds.'
    ],
    rain:[
     'A damp summer rain is a blessing for the washed-rind crusts downstairs. Step down under the stone arch out of the drizzle.'
    ],
    winter:[
     'Winter milk runs richer in cream than July pasture. Built into the bank like this, my stone cellar never freezes a single wheel.'
    ],
    known:[
     'Honest butterfat on every single Highway 535 can again! You earned your name in the St-Charles creamery book.'
    ],
    trouble:[
     'Somebody topped off Can #4 with creek water and tricked my roadside steelyard. Inspect Can #4 out by the Highway 535 stand and show Ovide what you find.'
    ],
    about:[
     'Armand Pelletier over at Verner Siding thinks bigger means better, so he hooped a three-ton barn ornament in oak and beeswax. Wait until he opens a double-wrapped cloth parcel of my fourteen-week cellar cheese!',
     'Ovide Desjardins has soldered every tin milk can between Hagar and Noelville since ninety-two.',
     'Céleste Gagné bakes the finest cheese bannock on Highway 535, though she pretends the secret is her oven.'
    ]
   }},
  {id:'ovide',name:'Ovide Desjardins',sex:'m',age:62,craft:'tinsmith',
   looks:'leather tinsmith’s apron with brass shears tucked in the pocket, bright spectacles pushed up onto his forehead',temper:'dry',
   day:[[6,'smithy','heats soldering irons'],[9,'milk-cart','checks eight-gallon cans'],[12,'yard-table','eats bread and cheese'],[14,'tin-grind','trues windmill brake rods'],[18,'smithy','banks charcoal brazier'],[21,'smithy']],
   home:'smithy',
   trade:{sells:{bar:4,wedge:3,peg:3,tools:6,grease:2},buys:{ore:5,wood:5,charcoal:4}},
   lines:{
    hello:[
     'Watch the hot solder-pot by the bench. Looks dull grey right up until it blisters your thumb.',
     'Milk cans, copper curd vats, iron windmill rods: if a parish creamery holds water or turns in the wind, it passes through my shop first.',
     'Need steel bar, oak wedges, pegs, or axle grease for Highway 535? Lay your coin on the pine board.'
    ],
    again:[
     'That northwest gale bent the iron furling rod on our cooling windmill. Bring me two steel bars if you have a mind to help mend it.',
     'Heard Armand Pelletier over in Verner Siding had to hoop his three-ton cheddar like a steam boiler. Give me Germaine’s small stone-cellar rounds any day, though you do smell them from the ditch.'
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
     'Germaine built that stone house straight into the granite bank so her little cellar rounds stay cool and fierce all summer.',
     'Rémi hauls ten full milk cans before breakfast without spilling a spoonful.'
    ]
   }},
  {id:'celeste',name:'Céleste Gagné',sex:'f',age:45,craft:'innkeeper',
   looks:'warm cream wool shawl over a navy gingham dress, bunch of polished brass room keys pinned at her waist',temper:'warm',
   day:[[6,'inn','bakes cheese bannock'],[9,'yard-table','sets morning cream pitchers'],[12,'inn','serves noon soup'],[15,'windmill-bench','airs linen and greets drivers'],[18,'inn','lights parlour lamps'],[22,'inn']],
   home:'inn',
   trade:{sells:{peasoup:3,bannock:2,sprucebeer:3,food:3,maple:3,oil:2},buys:{berries:5,whitefish:5,wood:5,furs:6}},
   lines:{
    hello:[
     'Welcome to Auberge St-Charles! Hot pea soup, sharp ripe cellar cheese on warm bannock, and quiet rooms upstairs off Highway 535.',
     'Travellers coming off Highway 17 laugh about Verner Siding’s vulgar three-ton cheddar, then eat two plates of Germaine’s smelly cellar rounds before their coats dry.',
     'Take a room until morning whenever your boots need rest. There is fresh well-water in every pitcher.'
    ],
    again:[
     'Back at the stone creamery already? The hearth is warm and Germaine just brought up a fourteen-week washed-rind wheel from the cellar.',
     'You can hear our cedar windmill turning softly right through the upstairs sashes.'
    ],
    evening:[
     'Once Rémi lights the lantern over the stone cellar arch and the milk-stand, travellers spot St-Charles a good half-mile up the gravel.'
    ],
    rain:[
     'A wet afternoon on Highway 535 calls for hot soup and thick slices of ripe cellar cheese. Come straight inside.'
    ],
    winter:[
     'In January we bank snow against the stone cellar wall and keep extra wool blankets warmed over the chimney grate.'
    ],
    known:[
     'Not a drop of creek water in the morning cans since you exposed that Hagar hay-contractor. Supper is on me anytime you pass.'
    ],
    trouble:[
     'A loud Hagar hay-contractor bragged at my Tuesday supper table about beating the creamery scales. Check with Germaine and Ovide.'
    ],
    about:[
     'Germaine built this two-storey rubble-stone house into the bank ten summers back. Verner Siding calls our rounds cellar socks, yet every teamster begs for a wedge.',
     'Ovide pretends to grumble over every dented milk can, yet he fixes widows’ buckets for nothing.'
    ]
   }},
  {id:'remi',name:'Rémi Charbonneau',sex:'m',age:27,craft:'milk-hauler',
   looks:'rolled flannel sleeves, stout canvas milking apron, wide straw hat pushed back on a leather cord',temper:'cheerful',
   day:[[6,'barn','milks Ayrshire cows'],[9,'drive-lantern','weighs roadside milk cans'],[12,'inn','takes noon bread'],[14,'dairy-bench','turns curd press screws'],[18,'cookfire','feeds barn stock'],[21,'inn']],
   home:'inn',
   lines:{
    hello:[
     'Morning milk is on the stand and the Ayrshires are sleek from clover! Ever help turn a twin-screw parish curd press?',
     'Grab the opposite oak bar with me anytime, or bring a second traveller and turn both iron screws dead level to press fresh rounds for the dark cellar.',
     'You can smell Germaine’s stone cheese cellar clear out by the Highway 535 weigh-stand on a warm afternoon. Verner Siding builds cheese to stare at; St-Charles builds cheese you actually eat!'
    ],
    again:[
     'Windmill tank is brim-full of cold Shield well-water and the curd hoop is packed tight. Ready for a turn on the press?',
     'Watch that fellow snooping by the stone cellar vent grating. One whiff of a fourteen-week washed-rind wheel nearly knocked his hat off.'
    ],
    evening:[
     'Nothing beats watching the cedar wind-wheel and copper cupola catch the last orange sun over the spruce line.'
    ],
    rain:[
     'Cows love a soft July rain, and it washes the gravel dust straight off the stone yard.'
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
     'Céleste always keeps an extra cheese bannock warm on the hob for whoever helps press the noon curd.',
     'Ovide built our windmill brake lever out of an old logging-sleigh tongue and forged iron.'
    ]
   }}
 ],
 jobs:[
  {id:'st-charles-creamery.watered-milk',giver:'germaine',title:'The Watered Milk-Can',kind:'mystery',
   offer:'Three mornings running, an 8-gallon can marked South Concession weighed full on our Highway 535 steelyard yet tested thin as creek water on my glass lactometer, spoiling two vats of cellar curd. Inspect Can #4 on the roadside weigh-stand, ask Ovide at the tinsmith shop to check the solder seam, then ask Céleste inside the inn who bragged at Tuesday supper.',
   ask:'Trace the watered milk-can',
   steps:[
    {do:'find',at:'st-charles-creamery',x:-3.5,z:15.2,label:'Inspect Can #4 on the Highway 535 weigh-stand',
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
       {do:'mend',good:{oil:1},at:'st-charles-creamery',x:-3.5,z:15.2,label:'Oil the brass steelyard and hang the rigged ring on the hook',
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
    {do:'mend',good:{wood:3,peg:2},at:'st-charles-creamery',x:10.4,z:11.6,label:'Fit the forged furling rod and oak brake collar on the windmill',
     text:'You pin the fresh oak collar tight around the riser pipe and test the red-handled brake quadrant. The eight wooden blades feather smoothly out of the wind and lock dead still.',
     log:'Fitted the forged brake-iron and oak furling collar on the St-Charles cooling windmill.'}
   ],
   reward:{gold:22,tools:1,oatcakes:2},after:'That cooling tank will pump sweet cold Shield well-water through ten more northern winters.'}
 ]
}


const westArmFerry={
 id:FERRY_ID,size:'cluster',kind:'Cable ferry crossing & hamlet',on:'shore',
 name:'West Arm Ferry',x:FERRY_ORIGIN_X,z:FERRY_ORIGIN_Z,yaw:0,r:48,view:420,
 text:'A working timber-and-iron cable ferry shuttling continuously across the seventy-six-metre deep narrows of the West Arm. A stone-base toll office, a waterfront tea-shed, a repair boathouse, and twin timber-crib slipways anchor a continuous steel crossing cable from the West Hamlet bank to the East Landing shelter.',
 sight:[
  [-12,0,14],[-18,6,12],[6,0,12],[18,0,12],[-7,-9,10],[-11,10,10],[-2,-20,10]
 ],
 buildings:[
  {id:'toll-office',type:'house',custom:'ferry-toll-office',x:-7.0,z:-9.0,a:.12,name:'West Arm Toll Office',paint:0x8c7050,seed:91,open:true},
  {id:'tea-shed',type:'cookhouse',x:-11.0,z:10.0,a:2.65,name:'The Narrows Tea-Shed',paint:0x863b2f,seed:92,open:true},
  {id:'freight-store',type:'store',x:-15.5,z:-1.0,a:1.57,name:'Charest Freight & Salt',paint:0x5d6d58,seed:93,open:true},
  {id:'boathouse',type:'boathouse',x:-2.0,z:-20.0,a:1.57,name:'Scow Repair Boathouse',paint:0x5a4a3a,seed:94,open:true},
  {id:'ferry-cabin',type:'cabin',x:-17.5,z:-14.0,a:.85,name:'Winch-Keeper’s Cabin',paint:0x6b5642,seed:95},
  {id:'privy',type:'privy',x:-22.0,z:6.5,a:1.2,name:'Landing Privy',paint:0x584e44,seed:96}
 ],
 props:[
  {id:'ferry-system',type:'raft',custom:'west-arm-ferry-system',x:0,z:0,a:0,fixed:true},
  {id:'yard-bench',type:'bench',x:-3.2,z:4.8,a:-.6},
  {id:'tea-table',type:'table',x:-5.5,z:8.2,a:.18},
  {id:'tea-fire',type:'fire',x:-4.0,z:11.6,a:0},
  {id:'freight-cart',type:'cart',x:-9.5,z:-1.5,a:.15},
  {id:'yard-hitch',type:'hitch',x:-13.0,z:4.8,a:.35},
  {id:'yard-woodpile',type:'woodpile',x:-14.0,z:-10.2,a:.25},
  {id:'repair-sawhorse',type:'sawhorse',x:-6.5,z:-17.2,a:.4},
  {id:'landing-canoe',type:'canoe',x:2.2,z:-12.8,a:1.35},
  {id:'landing-pump',type:'pump',x:-8.8,z:4.6,a:0},
  {id:'tea-lantern',type:'lantern',x:-5.8,z:5.8,a:0},
  {id:'store-lantern',type:'lantern',x:-10.8,z:1.2,a:0}
 ],
 paths:[
  [-22.0,0.0,11.0,0.0,2.4],
  [-15.5,-1.0,-7.0,-1.0,1.8],
  [-7.0,-6.0,-4.0,0.0,1.6],
  [-11.0,8.0,-3.0,1.0,1.8],
  [-14.0,-12.0,-7.0,-8.0,1.4],
  [-7.0,-12.0,-2.0,-17.0,1.4]
 ],
 beasts:[
  {kind:'dog',x:-2.4,z:3.6,n:1},
  {kind:'hen',x:-13.5,z:13.2,n:4},
  {kind:'horse',x:-13.4,z:5.8,n:1}
 ],
 doings:[
  {id:'ring-ferry-bell',do:'ring',x:10.6,z:3.4,reach:3.2,sound:'bell-ship',shared:true,
   label:'Ring the brass ferry-call bell',
   read:w=>[
    'The West Arm Ferry Bell',
    'A clean bright bronze clang carries right across the granite narrows and bounces off the East Bank pines. '+westArmFerryStatus(w?.time??0)
   ],
   lines:[
    'You haul the braided lanyard and send three sharp bronze notes ringing across the West Arm narrows.',
    'Across the water the steel crossing cable shivers and hums like a bass fiddle string.'
   ]},
  {id:'read-fare-board',do:'read',x:6.6,z:3.6,reach:3.2,
   label:'Read the West Arm Ferry timetable and fare board',
   read:w=>[
    'West Arm Cable Ferry: La Traversière',
    'Foot passenger 5 cents, horse and cart 15 cents, cheese crates 3 cents, dogs free if they sit still on the cedar planks. Runs continuously day and evening every ninety seconds. '+westArmFerryStatus(w?.time??0)
   ],
   lines:[
    'Chalked neatly on black slate: foot passengers five cents, carts fifteen, dogs free if they keep off the grease-box.'
   ]},
  {id:'grease-winch',do:'work',x:11.6,z:-2.8,reach:3.2,sound:'clang',shared:true,flag:'cable-greased',
   label:'Dab pine tallow onto the steel crossing cable at the winch tower',
   lines:[
    'You swab thick yellow tallow across the braided steel wire as the ratchet drum clicks tight; the iron sheave stops squealing at once.',
    'Cable greasing {all}: Eero calls down from the timber frame that the whole West Arm can finally hear the loons again.'
   ]}
 ],
 finds:[
  {id:'toll-jar',x:-6.2,z:-6.2,y:.9,label:'Check the ferrymaster’s spare brass token tin',text:'Tucked beside three stamped ferry tallies sit four silver coins and a dry spool of tarred hemp twine.',give:{gold:4,oil:1}},
  {id:'winch-grease',x:10.8,z:-2.9,y:.8,label:'Lift the tin lid beside the winch tower',text:'A clean half-pound of bear grease and two oak shear-pins for the cable sheaves.',give:{grease:1,peg:2}},
  {id:'tea-basket',x:-7.8,z:8.8,y:.8,label:'Peek inside Mireille’s porch willow basket',text:'Two hot pickerel bannock cakes wrapped in clean linen beside a flask of spruce beer.',give:{bannock:2,sprucebeer:1}}
 ],
 people:[
  {id:'gedeon',name:'Gédéon Charest',sex:'m',age:56,craft:'ferrymaster',
   looks:'peaked navy river cap, red flannel overshirt, brass toll-whistle on a braided lanyard, river-tanned hands',temper:'dry',
   day:[[6,'toll-office','tallies the dawn toll ledger'],[9,'freight-store','tends Charest Freight & Salt counter'],[14,'freight-cart','tallies westbound freight'],[19,'toll-office','reads the evening toll book']],
   home:'freight-store',
   trade:{sells:{food:3,oil:3,grease:2,cloth:3,peg:2,fish:3},buys:{furs:6,wood:4,fish:4}},
   lines:{
    hello:[
     'Step straight down the timber slipway when the west drop-ramp lays flat! La Traversière crosses every ninety seconds, fair chop or flat glass.',
     'Five cents on foot, fifteen with a team, free for any dog that keeps all four paws on the cedar planks.',
     'Highway sixty-four got two noisy bascule bridges east of us, and half their travellers still walk down here just to smell clean water and iron grease.'
    ],
    again:[
     'Back for another ride across the narrows? Catch her right as the iron straps kiss the crib lip.',
     'She rides that three-quarter-inch steel wire truer than any steamer ever held a channel.'
    ],
    evening:['Best crossing on Lake Nipissing is after sundown when the bow lantern throws a gold path all the way to the East Bank shelter.'],
    rain:['A wet deck only makes the cedar smell sharper. Keep your boots between the cart tracks and you will cross dry.'],
    winter:['When November ice locks the narrows we haul the scow into the repair boathouse and let sleighs run right over our summer wake.'],
    known:['There is a traveller with honest sea-legs! Walk right aboard whenever the west ramp drops.'],
    trouble:['Easy on the timber crib! Draw steel on my slipway and you can swim the seventy-six metres to the East Bank!'],
    about:[
     'Mireille keeps hot cedar tea and pickerel bannock at the red tea-shed if you just missed the bell.',
     'Eero Koskinen greases both cable winch towers from dawn till dusk and swears a forty-pound muskie uses our steel wire as a back-scratcher.'
    ]
   }},
  {id:'mireille',name:'Mireille Guindon',sex:'f',age:47,craft:'tea-shed keeper',
   looks:'linen apron dusted with cornmeal, woven shawl over blue cotton sleeves, bright watchful smile',temper:'warm',
   day:[[6,'tea-shed','lights the kettle'],[10,'tea-table','serves waiting ferry travellers'],[15,'tea-fire','fries fresh pickerel cakes'],[19,'tea-shed','pours evening spruce tea']],
   home:'tea-shed',
   trade:{sells:{bannock:2,sprucebeer:3,peasoup:3,oatcakes:2},buys:{berries:5,maple:5}},
   lines:{
    hello:[
     'Sit by the kettle if the scow just cast off! By the time you finish a mug of cedar tea she will be grinding right back into the West crib.',
     'Half the folks riding La Traversière are heading for St-Charles cheese or the Noelville fair, and the other half just want to stand in the middle of the West Arm without rowing.',
     'Ring the brass bell on the slipway post if you want to hear the echo roll three times down the granite channel.'
    ],
    again:[
     'Fresh pickerel bannock just came off the iron pan! Pull up a stool and watch the red gallows glide in.',
     'Did Gédéon charge you the five cents or let you ride on a good story?'
    ],
    evening:['Once the evening lanterns go up on both banks, people linger on the porch just to watch the glowing scow slide across black water.'],
    rain:['Step under the tea-shed eaves out of the drizzle; the kettle is singing louder than the rain.'],
    winter:['Come frost I trade iced spruce beer for scalding pea soup and keep the stove glowing for every sleigh crossing the Arm.'],
    known:['Always a warm mug waiting for you at the Narrows Tea-Shed!'],
    trouble:['Not near my tea-kettle, thank you kindly! Take any quarrels out to the gravel yard.'],
    about:[
     'Germaine over at St-Charles Stone Creamery sends two ripe cellar cheeses across our ferry every Friday, wrapped in three layers of waxed linen so the deckhands do not faint.',
     'If you ride all the way over to the East Bank shelter, the view back at our hamlet against the pines is the finest sight in the West Arm.'
    ]
   }},
  {id:'eero',name:'Eero Koskinen',sex:'m',age:41,craft:'winch & cable smith',
   looks:'heavy canvas greasing apron, rolled flannel sleeves, iron wrench tucked in belt, calm Nordic eyes',temper:'steady',
   day:[[6,'boathouse','saws spare oak planks'],[9,[9.4,-2.4],'hammers tight the West Winch bolts'],[14,'repair-sawhorse','saws fresh drop-ramp timbers'],[18,'ferry-cabin','stirs his tallow kettle']],
   lines:{
    hello:[
     'Ninety-five metres of braided crucible-steel wire stretched tight between two timber A-frames, and not a single kink in six summers.',
     'Watch the two red iron sheaves on the north gunwale when La Traversière gets underway: they roll right along the wire without slipping half an inch.',
     'Smell pine tallow on the breeze? That means the ratchet pawl is happy and the whole narrows stays quiet.'
    ],
    again:[
     'Cable tension is singing sweet today. Give the west winch drum a fresh swab of tallow if you have a spare minute.',
     'That big old muskellunge was bumping the sunken slack again at dawn. Thought he could out-pull a hand capstan.'
    ],
    evening:['Night air tightens the steel wire by a quarter-inch; you can hear the West tower hum like a church organ.'],
    rain:['Rain washes cheap grease straight into the lake. Only thick pine tallow holds on a wet Nipissing cable.'],
    winter:['Before freeze-up I drop the whole ninety-five-metre cable to the lakebed so spring ice never snaps our anchor blocks.'],
    known:['Good hands on a wrench, friend. La Traversière runs smoother since you helped tend the wire.'],
    trouble:['Keep clear of the winch ratchet! A slack steel cable whips faster than any rifle ball.'],
    about:[
     'Gédéon built both timber cribs by hand out of Shield granite and cedar logs while the lake was frozen two feet thick.',
     'Across the narrows on the East Landing we built a proper shingled shelter so nobody gets soaked waiting ninety seconds for the scow.'
    ]
   }}
 ],
 jobs:[
  {id:'west-arm-ferry.tallow-sheaves',giver:'eero',title:'Fresh Tallow for the Cable Sheaves',kind:'build',
   offer:'Spring rain stripped the grease off our west winch drum and the north guide-sheaves are singing loud enough to wake the pike in Mashkinonje Bay. Bring me two jars of grease or oil and swab the steel wire at the West Winch Tower, and I will pay honest coin plus hot bannock from Mireille’s pan.',
   ask:'Help Eero grease the ferry cable winch',
   steps:[
    {do:'bring',good:'grease',n:1,to:'west-arm-ferry.eero',
     text:'Eero scoops a thumb of thick grease, nods once, and points toward the red A-frame winch tower beside the West Slipway.',
     log:'Brought cable grease to Eero Koskinen at West Arm Ferry.'},
    {do:'mend',good:{oil:1},at:'west-arm-ferry',x:11.6,z:-2.8,label:'Swab pine tallow and oil along the West Winch cable drum',
     text:'You work thick tallow right into the braided steel strands as the drum clicks smoothly. La Traversière glides back off the East Bank almost silently, leaving nothing but cedar water-lap and soft bronze bell notes.',
     log:'Greased the West Arm Ferry winch drum and steel crossing cable.'}
   ],
   reward:{gold:24,bannock:2,sprucebeer:2},after:'Quiet iron sheaves and a sweet-running cable from bank to bank all summer long.'}
 ]
}

export const ST_CHARLES_CREAMERY_ON=true
export default [
 daoustRidgeWaystation,
 noelvilleFairground,
 stCharlesCreamery,
 westArmFerry,
 lavigneLimeWorks,
 wolseleyTimberSlide,
 casimirSawCamp,
 scollardTollSmithy,
 veuveGanderCreamery,
 wolseleyBushLookout
]
