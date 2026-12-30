// Highways 535 & 64 and the French River country (south-west Nipissing).
// Walkable settlements and substantial roadside/river places, kept clear of
// Dokis 9, French River 13, and the new city sites. Text-only residents (voiceAfter).

const daoustRidgeWaystation={
 id:'daoust-ridge-waystation',size:'village',kind:'Highway waystation & rooms',on:'road',
 name:'Daoust Ridge Waystation',x:-36082,z:12495,yaw:1.57,r:48,
 text:'A granite-crest stopping place on Highway 64 between Daoust Bay and Noelville: a red-ochre inn with warm rooms, an axle forge, freight stables, and a peeled-cedar forestry mirror tower glinting over the pines.',
 sight:[
  [0,32,12],[26,33,12],[-26,33,12],[11.5,13.5,10],[0,8,14],[-11.5,7.5,10]
 ],
 buildings:[
  {id:'inn',type:'inn',x:-11.5,z:7.5,a:.42,name:'Bérubé’s Ridge House',paint:0x823e31,seed:61,open:true},
  {id:'store',type:'store',x:-11.5,z:-7.5,a:1.05,name:'Daoust Provision Shed',paint:0x665441,seed:62,open:true},
  {id:'smithy',type:'smithy',x:2.5,z:-13.5,a:.05,name:'Lavoie Axle & Tire',paint:0x4a443e,seed:63,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:-15.5,z:-20.0,a:.35,name:'Teamster Bunkhouse',paint:0x5e4d3c,seed:64,open:true},
  {id:'stable',type:'stable',x:15.5,z:-9.0,a:-.95,name:'Ridge Freight Stable',paint:0x714132,seed:65,open:true},
  {id:'icehouse',type:'icehouse',x:-22.0,z:-1.5,a:.55,name:'Ridge Ice & Cheddar Cellar',paint:0x6b6458,seed:66},
  {id:'privy',type:'privy',x:-23.5,z:-13.5,a:.4,paint:0x594e42,seed:67}
 ],
 props:[
  {id:'waystation-sign',type:'sign',custom:'waystation-sign',x:6.2,z:22.5,a:-.18,text:'DAOUST RIDGE · ROOMS & FORGE'},
  {id:'heliotrope-tower',type:'sign',custom:'heliotrope-tower',x:11.5,z:13.5,a:-.45},
  {id:'heliotrope-vane',type:'stones',custom:'heliotrope-vane',x:11.5,z:3.5,a:0},
  {id:'vane-bench',type:'bench',x:9.0,z:3.6,a:1.5},
  {id:'hitch-front',type:'hitch',x:-8.8,z:16.8,a:.12},
  {id:'water-trough',type:'trough',x:-5.6,z:16.6,a:.08},
  {id:'cookfire',type:'fire',x:-1.8,z:3.2,a:0},
  {id:'yard-bench',type:'bench',x:-4.6,z:4.4,a:.52},
  {id:'pump',type:'pump',x:2.6,z:3.6,a:0},
  {id:'freight-cart',type:'cart',x:6.2,z:-3.8,a:-.42},
  {id:'forge-grind',type:'grindstone',x:7.0,z:-10.2,a:.3},
  {id:'axle-crates',type:'crates',x:-3.8,z:-12.8,a:.22},
  {id:'wood-stack',type:'woodpile',x:-2.2,z:-18.4,a:.15},
  {id:'store-barrels',type:'barrels',x:-5.6,z:-6.8,a:.25},
  {id:'yard-table',type:'table',x:-4.2,z:9.5,a:.15},
  {id:'washing',type:'washing',x:-18.5,z:-8.5,a:.7},
  {type:'woodpile',x:19.5,z:-1.5,a:.9},
  {id:'gate-lantern',type:'lantern',x:-3.6,z:22.2,a:0},
  {type:'lantern',x:-4.2,z:10.8,a:0},
  {type:'lantern',x:2.8,z:-8.5,a:0},
  {id:'tower-post',type:'lantern',x:9.2,z:12.4,a:0},
  {type:'lantern',x:10.2,z:-4.2,a:0}
 ],
 paths:[
  [0,29,0,12,2.4],
  [0,12,0,-6,2.2],
  [0,12,-6.5,10,1.8],
  [0,12,10.5,12,1.6],
  [10.5,12,10.5,4.2,1.5],
  [0,0,-6.5,-6.5,1.6],
  [0,-6,2.5,-10,1.7],
  [0,-6,11.5,-7,1.8],
  [-6.5,-6.5,-12.5,-17.5,1.5]
 ],
 beasts:[
  {kind:'horse',x:13.8,z:-1.2,n:2,a:-1.1},
  {kind:'dog',x:-5.2,z:11.2,n:1,a:.4},
  {kind:'hen',x:-11.2,z:-15.2,n:4}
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
    'Cedar smoke drifts low over the pink granite yard. From here you see the inn porch, Alcide’s forge sparks, and the cedar mirror tower rising clean against the sky.',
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
     'Nadine writes neater figures in her freight ledger than the county clerk in North Bay.'
    ]
   }},
  {id:'duncan',name:'Duncan McAllister',sex:'m',age:68,trade:'retired fire-ranger',voiceAfter:'2027-01-28',
   looks:'faded green forestry wool jacket, brass pocket compass on a leather thong, squinting bright eyes',temper:'wry',
   day:[[6,'tower-post','polishes brass mirror'],[10,'vane-bench','checks granite sightline'],[12,'inn','takes noon soup'],[14,'tower-post','watches south pines'],[18,'cookfire','smokes pipe'],[21,'bunkhouse']],
   home:'bunkhouse',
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
     'Duncan thinks nobody knows he uses the forestry mirror to tell the Lavigne mail-driver when pie is cool.'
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

export default [daoustRidgeWaystation,noelvilleFairground]
