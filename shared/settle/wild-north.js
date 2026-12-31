// Wild places across the north shore and eastern uplands of Lake Nipissing.
// Batch 1: first five revised from tone review + six new places (11 total).

export default [
 {
  id:'grand-nipissing',size:'cluster',kind:'Unfinished hotel',on:'shore',
  name:'The Grand Nipissing',x:31460,z:-9350,yaw:-1.57,r:34,
  text:'Five floors of carpeted staircase stand above the bluff, with a desk at the foot and no walls yet. The clerk is taking bookings.',
  sight:[[-18,-62,18],[0,-62,18],[0,32,16]],
  buildings:[
   {id:'lobby',type:'bandstand',x:9.5,z:-6.5,a:-.35,name:'The Grand Nipissing',paint:0x7c342e,seed:42,open:true}
  ],
  props:[
   {id:'stair',type:'sign',custom:'grand-stair',x:0,z:3.5,a:0},
   {id:'desk',type:'table',x:6.2,z:-3.5,a:-.35},
   {id:'bench-w',type:'bench',x:-6.5,z:9.5,a:0},
   {id:'bench-e',type:'bench',x:6.5,z:9.5,a:0},
   {id:'sign',type:'sign',x:-8.5,z:-13.5,a:2.8,text:'THE GRAND NIPISSING'},
   {id:'lantern1',type:'lantern',x:-4.8,z:-9.5,a:0},
   {id:'lantern2',type:'lantern',x:-4.5,z:7.2,a:0},
   {id:'flag',type:'flag',x:-7.5,z:3.5,a:0,colour:0x7c2529},
   {type:'crates',x:9.2,z:-1.2,a:.3}
  ],
  paths:[
   [-12,-24,-6.5,-10,1.8],
   [-6.5,-10,-3.5,-1.5,1.6],
   [-3.5,-1.5,-1.5,7.5,1.5],
   [-3.5,-1.5,6.2,-3.5,1.4],
   [-6.5,9.5,6.5,9.5,1.3]
  ],
  doings:[
   {id:'book',do:'sign-on',x:5.8,z:-3.5,y:.85,label:'Sign the hotel register',
    lines:[
     'Sixteen entries since 1894. Bramble writes you down for Room 40{n}, fourth landing, lake side.',
     'Bramble blots the page with care. "Room 40{n}. The towels are on the third post."',
     'Bramble slides a numbered brass tag across the desk and points upward.'
    ],
    night:'Bramble lowers the lamp wick. "Keep one hand on the brass rail past the second turn."',
    rain:'Bramble hands you a dry receipt and nods toward the shelter beneath the third landing.',
    winter:'Bramble blows on his fingers before dipping the nib. "Fourth floor is swept."',
    flag:'grand-guest'},
   {id:'bell',do:'ring',x:6.6,z:-2.6,y:.85,label:'Ring the desk bell',
    lines:[
     'A clear brass note carries out over the bay. Nobody comes down the stairs.',
     'Bramble straightens his collar and adjusts the inkwell.',
     'Two gulls lift off the top rail and circle west.'
    ],
    night:'The bell carries a long way in the cold air. Somewhere above, a dry tread settles.'},
   {id:'room-key',do:'turn',x:0,z:7.5,y:12.1,label:'Unlock Room 402 on the fourth landing',
    needs:'grand-guest',shut:'Sign the hotel register downstairs first.',
    lines:[
     'You hold the brass key up to the open air beside the walnut bench. Lake Nipissing lies wide below.',
     'A breeze turns the brass tag on your thumb. The whole west horizon belongs to Room 402.'
    ],
    night:'Every lantern on the south shore shows like a pinhead from this height.'}
  ],
  finds:[
   {id:'tag',x:9.2,z:-1.2,y:.85,label:'Examine the brass baggage tag',
    text:'Stamped GRAND NIPISSING, ROOM 402, with a pencil note tied to the loop: "Scale looks right from up here. Going north of Trout Lake to begin." Two crowns sit folded inside the leather sleeve.',
    give:{gold:2}}
  ],
  people:[
   {
    id:'bramble',name:'Edmund Bramble',sex:'m',age:56,craft:'desk clerk',
    looks:'starched collar, brass tiepin, leather register tucked under one arm',temper:'formal',
    day:[[6,'desk','keeps ledger'],[12,'lobby','waits for guests'],[17,'bench-w','watches sunset'],[19,'desk','keeps ledger'],[22,'home']],
    home:'lobby',
    lines:{
     hello:[
      'Good day. Fourth landing is open, fifth is aired, and if you will just sign on the lower line, well, the directors had a very clear drawing from an architect in Kingston who had never actually come north of Orillia, though his lettering was handsome.',
      'Single or double, both look west over the bay. Take the left rail going up.'
     ],
     again:[
      'Welcome back. I swept the pine needles off your landing this morning.',
      'We put fresh oil in the lobby lamps and turned the carpet on the second flight so it wears even.'
     ],
     evening:['Go up to the fifth landing now. The lake turns copper for ten minutes right before the wind drops.'],
     rain:['Stand beneath the third landing until it passes. The oak underneath stays dry.'],
     winter:['Best season for the Wilton runner. Not a moth on the whole bluff.'],
     known:['I kept the corner bench brushed for you. Most people stop at the second landing and turn round.'],
     trouble:['Put that away, please. Guests are reading upstairs.'],
     about:[
      'Four thousand crowns on red carpet before anyone priced lumber, and then the syndicate fell out over whether the dining room ought to face the water or the road, and by October the barge had gone back to Sturgeon Falls, which reminds me, did you want a morning call?',
      'A fellow in a heavy wool coat booked the bridal suite in July and walked off toward the northeast ridge with a sawdust scoop.'
     ]
    }
   }
  ]
 },
 {
  id:'the-magistrate',size:'stop',kind:'Disputed road',on:'road',
  name:'The Magistrate',x:40574,z:-1351,yaw:.32,r:28,
  text:'A timber bar stands across an old loop of the east road with a brass county seal nailed to it. Every wagon goes round by the new road. A grey goose sits on the deed box, and court is in session.',
  sight:[[0,24,10],[0,-24,10]],
  buildings:[
   {id:'booth',type:'leanto',x:-12,z:-1.5,a:1.57,name:'Clerk’s Shelter',paint:0x5c5346,seed:51,open:true}
  ],
  props:[
   {id:'goose',type:'sign',custom:'goose',x:0,z:0,a:0},
   {id:'sign',type:'sign',x:4.4,z:1.5,a:0,text:'TOLL ROAD · PAY THE BIRD'},
   {id:'seat',type:'bench',x:-9.5,z:1.5,a:1.4},
   {id:'lantern',type:'lantern',x:-3.8,z:.4,a:0},
   {id:'fire',type:'fire',x:-10.2,z:-4.2,a:0},
   {type:'crates',x:-13.2,z:-3.8,a:-.3}
  ],
  paths:[
   [0,-16,0,16,2.2],
   [-12,-1.5,-3.6,0,1.2]
  ],
  beasts:[
   {id:'missus',kind:'goose',name:'Missus',coat:'canada',size:1.08,shy:0,x:0,z:1,r:0,routine:'magistrate-goose'}
  ],
  doings:[
   {id:'biscuit',cost:{trailbread:1},label:'Offer trail bread to the goose',
     pair:{kind:'witness',wait:10,reach:11,leave:8,resident:'vatcher',residentName:'Barnaby Vatcher',verb:'Stand witness for',solo:'Call Barnaby Vatcher as witness',secs:4},
    short:'She eyes your empty hand and settles harder on the deed box.',
    lines:[
     'She takes the biscuit from your fingers, steps back, and the cedar bar rises.',
     'She inspects the crumb, gives a single harsh nod, and lifts the bar.'
    ],
    night:'She is half asleep with one eye open. She still takes the bread and lifts the bar.',
    winter:'She eats it off the packed snow and lets the bar rise.',
    flag:'magistrate-passed'},
   {id:'roll',do:'sign-on',x:-9.5,z:1.5,y:.5,label:'Enter your name in the county passbook',
    needs:'magistrate-passed',shut:'Pay the freeholder first. Vatcher dares not open the book before she nods.',
    lines:[
     'Vatcher enters your boots, your direction, and "one plain biscuit, accepted" in neat clerk’s ink.',
     'Your name goes down beneath three timber teamsters and a postman from Callander.'
    ]}
  ],
  finds:[
   {id:'deed',x:-13.2,z:-3.8,y:.85,label:'Read the framed copy of the deed',
    text:'Signed, sealed and stamped by the District of Nipissing: forty rods of gravelled road, one cedar culvert and all ditch grass pertaining thereto, bequeathed in perpetuity to Missus, grey goose, of this parish. A fresh biscuit sits beside the wax seal.',
    give:{trailbread:1}}
  ],
  people:[
   {
    id:'vatcher',name:'Barnaby Vatcher',sex:'m',age:68,craft:'retired bailiff',
    looks:'faded black coat, tin spectacles, nervous fingers clutching a wet quill',temper:'worried',
    day:[[6,'seat','keeps ledger'],[12,'sign','checks toll'],[17,'seat','waits'],[21,'home']],
    home:'booth',
    trade:{sells:{trailbread:1},buys:{berries:2}},
    lines:{
     hello:[
      'Please keep your voice down. If the county auditor comes through and finds a single receipt out of order, they will try to throw out the bequest.',
      'Half a chain of road, left to her by Judge McBride. I have checked the seal three times this week and my hands still shake whenever a wagon slows.'
     ],
     again:[
      'Oh, good, you are back. Did she look cross to you just now? She tilted her head left, which usually means the ditch grass needs trimming.',
      'A timber agent gave her a biscuit with a burnt edge this morning and I thought we were going to have a summons.'
     ],
     evening:['Court rises at dusk, though I never leave until she tucks her head under her wing. What if a cart comes in the dark?'],
     rain:['I offered her an oilskin canopy and she hissed at the poles. My ink keeps running on the docket.'],
     winter:['She will not go south. I worry about her feet on the ruts, and I worry more about the township grading right over the culvert.'],
     known:['Go right through, go right through. You are in the passbook now, thank heavens.'],
     trouble:['Please put that away before she sees it. I cannot afford another incident report.'],
     about:[
      'I sell plain trail bread at a crown so nobody gets caught short. Do not hand her a heel of crust.',
      'A surveyor came by last week with a brass chain and measured her culvert without asking. She chased him half a mile north.'
     ]
    }
   }
  ]
 },
 {
  id:'full-size-map',size:'camp',kind:'Survey camp',on:'bush',
  name:'The Full-Size Map',x:33600,z:-14440,yaw:1.59,r:42,
  text:'White and red cord runs in neat four-metre squares across forty metres of flat grass, pegged round a shoreline of lake pebbles and painted corner poles. Mind where you put your boot. That is Corvenne.',
  sight:[[0,68,18],[0,-28,14]],
  buildings:[
   {id:'tent',type:'tent',x:-14,z:-14,a:.25,name:'Survey Tent',seed:61,open:true}
  ],
  props:[
   {id:'map-grid',type:'sign',custom:'cord-map',x:0,z:0,a:0},
   {id:'board',type:'easel',x:-4.5,z:-12.5,a:.5},
   {id:'desk',type:'table',x:-8.5,z:-13,a:.2},
   {id:'sign',type:'sign',x:6.5,z:12.5,a:0,text:'SCALE 1 TO 1 · WIPE FEET'},
   {type:'lantern',x:-9.5,z:-10.2,a:0},
   {type:'lantern',x:6.5,z:10.5,a:0},
   {type:'fire',x:-16.5,z:-9.5,a:0},
   {type:'bench',x:-11.5,z:-10.2,a:.6},
   {type:'woodpile',x:-19,z:-13.5,a:.2}
  ],
  paths:[
   [0,24,0,10.5,1.5],
   [0,10.5,-11.5,-10.2,1.3],
   [-11.5,-10.2,-14,-14,1.2]
  ],
  doings:[
   {id:'pace',do:'measure',x:0,z:8,label:'Pace a square of the map',
    feet:41,shared:true,flag:'map-paced',
    lines:[
     'You pace the cord. The map now comes to {feet} metres of shoreline and two inches of wet grass.',
     'Calkins calls from the tent: "Left foot clear of that stone. That brings us to {feet} metres."'
    ],
    rain:'Your boot leaves a fresh bay in the mud. Calkins goes for another peg.',
    winter:'Snow levels the whole grid. Calkins brushes off two stones and writes down the depth anyway.'},
   {id:'peg-shore',do:'measure',x:-8,z:4,label:'Drive a cedar peg for Sturgeon Falls',
    needs:'map-paced',shut:'Pace the baseline first so you have the feel of the scale.',
    lines:[
     'You tap a cedar peg into the turf. Calkins sights along the twine and nods with quiet pride.',
     'The peg stands square with the pebble shoal. Three feet east, a dandelion marks the river mouth.'
    ]},
   {id:'glass',do:'turn',x:4,z:4,y:1.5,label:'Sight through the brass transit',
    lines:[
     'Through the crosshairs, a birch stump lines up squarely with a flat pebble six feet away.',
     'A black beetle crosses the cord where the harbour mouth ought to be.'
    ],
    night:'The crosshairs settle on the North Star, which has not yet been pegged to the grass.'}
  ],
  finds:[
   {id:'fieldbook',x:-8.5,z:-13,y:.85,label:'Open the survey fieldbook',
    text:'Column after column of inches, pebble colours and reed heights. One corner is torn, with a margin note: "Eastern culvert unmeasured. Freeholder aggressive. Carry biscuit."',
    give:{ink:1}}
  ],
  people:[
   {
    id:'calkins',name:'Otis Calkins',sex:'m',age:47,craft:'surveyor',
    looks:'chalk on both knees, brass chain over one shoulder, pencil behind each ear',temper:'earnest',
    day:[[6,'map-grid','watches horizon'],[10,'map-grid','measures pegs'],[15,'board','keeps ledger'],[19,'desk','writes notes'],[22,'home']],
    home:'tent',
    lines:{
     hello:[
      'Step left, if you would. Your heel is on the harbour mouth.',
      'Small maps leave out the flat rocks, and a flat rock six inches down will take the bottom out of a skiff just as fast as a reef.'
     ],
     again:[
      'I got another two feet of the north shore laid down since you were here. Callander is still a turnip until I find a greyer stone.',
      'Glad you kept to the dry edge. A fellow brought a wet hound across the Manitous yesterday and washed out half a bay.'
     ],
     evening:['Shadows stretch the pegs by half an inch after six. I have to stop or the lake comes out too wide.'],
     rain:['Puddles keep turning my dry ground into bays I never signed off on.'],
     winter:['Snow hides the relief, so I keep the soundings in a biscuit tin by the stove.'],
     known:['Walk along the north cord. You know where the deep water lies now.'],
     trouble:['Easy there. One stray boot costs me a week of reeds.'],
     about:[
      'At forty metres a summer I shall reach the French River in two hundred and twelve years, which is perfectly reasonable if I stay off salt pork.',
      'I wrote to the Weather Office down the ridge for a dry fortnight and they sent me an exact hourly record of last Tuesday.'
     ]
    }
   }
  ]
 },
 {
  id:'hatch-and-dispatch',size:'cluster',kind:'Shared shop',on:'road',
  name:'Hatch and Dispatch',x:42600,z:10480,yaw:1.55,r:30,
  text:'One neat clapboard shop, one porch bell and a painted board split down the middle: pale blue on the left, black varnish on the right.',
  sight:[[0,24,10]],
  buildings:[
   {id:'shop',type:'store',x:0,z:-2,a:0,name:'Hatch & Dispatch',paint:0x4b5c66,seed:71,open:true}
  ],
  props:[
   {id:'sign',type:'sign',x:5.5,z:8,a:0,text:'ONE RING · TWO RINGS'},
   {id:'porch-bench',type:'bench',x:-4.8,z:4.8,a:.2},
   {id:'cart',type:'cart',x:7.8,z:1,a:-.3},
   {id:'line',type:'washing',x:-8.2,z:-3,a:.4},
   {id:'lumber',type:'woodpile',x:8.2,z:-5,a:.1},
   {id:'lantern',type:'lantern',x:-3.5,z:7.5,a:0},
   {id:'hitch',type:'hitch',x:-6.8,z:9.5,a:.15},
   {type:'crates',x:-5.8,z:1.2,a:.2}
  ],
  paths:[
   [0,-2,0,26,2.0],
   [-6,4.8,6,4.8,1.4]
  ],
  doings:[
   {id:'ring-one',do:'ring',x:-1.8,z:4.4,y:1.1,label:'Ring once (Agnes, Midwife)',
    lines:[
     'One crisp chime. A curtain lifts upstairs and a kettle goes onto the hob.',
     'Agnes calls down the hall: "Clean towels on the chair. Sit before your knees go."'
    ],
    night:'A lamp flares behind the left pane before the note dies.',
    winter:'Agnes cracks the door in her shawl. "If it is twins, bring two sticks of birch."',
    flag:'rang-hatch'},
   {id:'ring-two',do:'ring',x:1.8,z:4.4,y:1.1,label:'Ring twice (Walter, Undertaker)',
    lines:[
     'Two slow chimes. Walter steps onto the porch with his cedar rule and bids you a calm good morning.',
     'Two measured notes. Inside, a smoothing plane finishes its stroke and rests.'
    ],
    night:'Walter’s voice comes through the shutter: "Morning will do just as well, friend."',
    again:'Walter looks out with a teapot in hand. "Still on your feet. Come sit."',
    flag:'rang-dispatch'},
   {id:'ring-three',do:'ring',x:0,z:4.8,y:1.1,label:'Ring three times',
    lines:[
     'Three chimes. Neither door opens. A chalk slate slides through the slot: CALLANDER IS NORTH.',
     'Three chimes. Both curtains stay drawn.'
    ]},
   {id:'porch-tea',do:'listen',x:-4.8,z:4.8,y:.55,label:'Pour tea from the porch pot',
    needs:'rang-hatch',shut:'Ring the bell first. Agnes does not leave the pot out for strangers.',
    lines:[
     'Strong black tea in a tin mug, brewed hot enough to wake a township.',
     'Agnes has left two oatmeal biscuits under the napkin.'
    ]}
  ],
  finds:[
   {id:'bell-note',x:-5.8,z:1.2,y:.7,label:'Read the brass plate on the crate',
    text:'ONE RING: A. Trew. Boil water. TWO RINGS: W. Trew. No rush. THREE RINGS: Callander is north. Do not ring again.',
    give:{dressing:1}}
  ],
  people:[
   {
    id:'agnes',name:'Agnes Trew',sex:'f',age:58,craft:'midwife',
    looks:'clean linen apron, rolled sleeves, small leather bag never far from her knee',temper:'brisk',
    day:[[6,'line','pegs linen'],[9,'shop','tends counter'],[15,'porch-bench','mends linen'],[19,'shop','tends counter'],[22,'home']],
    home:'shop',
    trade:{sells:{dressing:2,salve:3},buys:{cloth:3,willow:2}},
    lines:{
     hello:[
      'Who is it for? Did you ring once or twice? Half the county runs up the lane before they know which of us they want.',
      'We share the stove and we share the roof. Saves two chimneys.'
     ],
     again:[
      'Come in out of the dust. Kettle is on. Have you eaten since noon?',
      'Still in one piece. Good. Leave your coat on the peg.'
     ],
     evening:['Never met a baby that respected suppertime. Keep the lantern trimmed.'],
     rain:['Mud slows the wagon, not the work. Wet boots stay on the step.'],
     winter:['January is my busy month. Nine months after the ice goes out and the men come back from the bush.'],
     known:['Skip the bell. Go straight to the teapot.'],
     trouble:['Put that away. I brought half this township into the world.'],
     about:[
      'Walter is the quietest brother a woman could ask for, and he cuts a tidy cradle when cedar is dry.',
      'Somebody told me a woman in white walks the north road at noon sharp. Must be hot in wool.'
     ]
    }
   },
   {
    id:'walter',name:'Walter Trew',sex:'m',age:61,craft:'undertaker',
    looks:'brushed black waistcoat, folding cedar rule in his breast pocket, gentle hands',temper:'mild',
    day:[[6,'lumber','planes boards'],[10,'cart','checks wheels'],[14,'shop','keeps ledger'],[18,'porch-bench','sits'],[21,'home']],
    home:'shop',
    lines:{
     hello:[
      'Good day. If you meant one ring, my sister is inside. If you meant two, take your hat off and I will put the kettle on.',
      'Agnes enters them on the left page and I close the column on the right. Makes the winters go by smoothly.'
     ],
     again:[
      'Looking well. I sharpened the jack plane this morning; pine from the east ridge cuts clean.',
      'No hurry on my account. Sit a minute if the road was rough.'
     ],
     evening:['Quiet hour on the highway. Best light for checking a dovetail.'],
     rain:['Rain swells a lid if you do not leave a hair of room.'],
     winter:['Ground freezes deep up here. Folks generally wait for April.'],
     known:['Good to see you back on the porch.'],
     trouble:['Not on the front step, please.'],
     about:[
      'I built three rows of cedar benches for an open-air theatre in the woods up north, and left the third row, end seat extra wide on the manager’s orders.',
      'Agnes borrowed my best black ribbon for a christening bonnet last Tuesday.'
     ]
    }
   }
  ]
 },
 {
  id:'eastwater',size:'stop',kind:'Highland pond',on:'shore',wild:true,
  name:'Eastwater',x:40600,z:-13100,yaw:1.57,r:22,
  text:'Two tall spruces lean above a still highland pond. There is one weathered bench on the bank, facing east.',
  sight:[[0,24,14]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:10.5,a:0},
   {id:'stones',type:'stones',x:-4.8,z:9,a:.4},
   {id:'boat',type:'canoe',x:5.2,z:11.5,a:-.5}
  ],
  paths:[
   [0,-14,0,10.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'windmill-carousel',size:'cluster',kind:'Wind carousel',on:'bush',wild:true,
  name:'The Windmill Carousel',x:42880,z:-15280,yaw:0,r:32,
  text:'A wooden carousel turns slowly among the highland pines, twelve painted mounts rising and dipping beneath faded bunting, with one striped zebra facing south.',
  sight:[[0,22,12],[-27,61,7]],
  buildings:[],
  props:[
   {id:'merry',type:'sign',custom:'carousel',x:0,z:0,a:0},
   {id:'boulders',type:'stones',x:-3.2,z:12.5,a:.4},
   {id:'flag',type:'flag',x:-7.8,z:4.8,a:0,colour:0xc47b2b},
   {id:'fire',type:'fire',x:8.5,z:2.5,a:0},
   {id:'kettle',type:'kettle',x:9.4,z:1.2,a:0},
   {id:'bench',type:'bench',x:7.2,z:5.8,a:-.7},
   {id:'crates',type:'crates',x:10.2,z:-1.8,a:-.25}
  ],
  paths:[
   [-9,20,-6.5,11,1.3],
   [-6.5,11,0,6.2,1.4],
   [0,6.2,0,4.2,1.4],
   [0,6.2,7.2,5.8,1.2]
  ],
  doings:[
   {id:'ride',flag:'rode-zebra',
    lines:[
     'The striped horse lifts smooth as a swell and swings you past the pines while the brass bell ticks.',
     'Wind catches the top vane and speeds the turn for half a circle before settling back.'
    ]},
   {id:'grease',do:'turn',x:5.8,z:-1.2,y:.7,label:'Oil the brass bearing pot',
    needs:'rode-zebra',shut:'Take a turn on the zebra first so you can hear which spoke needs tallow.',
    lines:[
     'You give the grease cup half a turn. The soft wooden creak drops to a hum.',
     'Fresh tallow slides into the hub. Minnie beams from beside her kettle.'
    ]}
  ],
  finds:[
   {id:'paintbox',x:10.2,z:-1.8,y:.75,label:'Open the tin paintbox',
    text:'Three hog-bristle brushes, a jar of lampblack and a saucer of bone white, plus a pencil sketch of a zebra clipped from an old almanac. A tin of bearing grease sits in the corner.',
    give:{grease:1}}
  ],
  people:[
   {
    id:'minnie',name:'Minnie Snelgrove',sex:'f',age:64,craft:'carousel keeper',
    looks:'bright knit shawl, paint specks on her knuckles, broad warm smile',temper:'cheerful',
    day:[[6,'bench','watches the turn'],[11,'kettle','brews tea'],[15,'bench','waves to riders'],[19,'fire','tends fire']],
    lines:{
     hello:[
      'Climb right up whenever the wind takes hold. My husband carved the zebra from clear basswood after he saw a drawing in the paper, and he spent a whole winter getting the ears right.',
      'Oh, it is lovely to have company up on the ridge. The paint came up so bright after last spring’s wash.'
     ],
     again:[
      'You came back for another turn! The breeze is steadier today than Tuesday.',
      'I just warmed the kettle on the coals if you want to sit by the fire after.'
     ],
     evening:['Wait till the lanterns catch on the brass poles. It looks like a little fairground all to itself out here.'],
     rain:['The roof keeps the saddles dry, and the rain makes the colours shine.'],
     winter:['Frost stiffens the grease a little, so we take it slow and enjoy the snow through the trees.'],
     known:['Your favourite mount is right at the front. Hop on whenever you like.'],
     trouble:['Oh dear, put that away. Nobody needs rough play near fresh varnish.'],
     about:[
      'Folk ask why we set it up here instead of in town, and I always tell them the ridge gets a true west wind every afternoon.',
      'Every spring I touch up the stripes with bone white and lampblack. Makes me glad just to look at them.'
     ]
    }
   }
  ]
 },
 {
  id:'july-ice',size:'cluster',kind:'Summer slide',on:'bush',
  name:'July Ice',x:41860,z:-15600,yaw:0,r:34,
  text:'Cedar sawdust lies ankle-deep round an old icehouse, and a packed ice chute gleams white in the summer sun.',
  sight:[[0,24,14],[-10,20,10]],
  buildings:[
   {id:'house',type:'icehouse',x:11.5,z:-2.5,a:-.45,name:'Sawdust Icehouse',paint:0x6a6357,seed:91,open:true}
  ],
  props:[
   {id:'hill',type:'sign',custom:'ice-hill',x:0,z:0,a:0},
   {id:'lantern',type:'lantern',x:5.5,z:8.5,a:0},
   {id:'fire',type:'fire',x:11.2,z:6.8,a:0},
   {id:'sledge',type:'sledge',x:8.2,z:4.2,a:-.6},
   {id:'bench',type:'bench',x:8.8,z:9.5,a:-.5},
   {type:'woodpile',x:15.2,z:-4.8,a:-.2}
  ],
  paths:[
   [-10,22,-4,13.5,1.5],
   [-4,13.5,0,8.2,1.6],
   [0,10.5,8.2,4.2,1.3]
  ],
  doings:[
   {id:'slide',flag:'slid-july',
    lines:[
     'Cold spray hits your shins in the middle of summer and the cedar rail blurs past in four clean seconds.',
     'The pine tray hisses over wet ice and shoots you out into soft sawdust at the foot.'
    ]},
   {id:'wax-tray',do:'borrow',x:8.2,z:4.2,y:.6,label:'Wax the bottom of a pine toboggan tray',
    needs:'slid-july',shut:'Try the chute once as it stands. Gideon only lends the beeswax to repeat sliders.',
    lines:[
     'You rub warm wax along the runners. Gideon nods and begins a story about a faster chute in 1888.',
     'The tray shines like lake glass. You will make the bottom half a second quicker.'
    ]}
  ],
  finds:[
   {id:'tally',x:15.2,z:-4.8,y:.85,label:'Read the ice-cut ledger',
    text:'February 14: two hundred and forty blocks, twenty-six inches thick, hauled up from Trout Lake. Covered in six feet of mill sawdust. Margin note for July: "Still firm. Lost only two inches to the heat wave." A lump of clear spruce gum sits on the cover.',
    give:{gum:1}}
  ],
  people:[
   {
    id:'mellish',name:'Gideon Mellish',sex:'m',age:53,craft:'ice-cutter',
    looks:'sawdust in his beard, wool cap worn in July, leather mittens hung from his belt',temper:'rambling',
    day:[[6,'house','checks sawdust'],[10,'sledge','waxes trays'],[15,'bench','watches chute'],[19,'fire','warms hands'],[22,'home']],
    home:'house',
    lines:{
     hello:[
      'Go on, grab a tray! You cut clear blue ice in February, twenty-six inches off the north cove, and my cousin Harvey said sawdust from hemlock holds better than cedar, though Harvey also swore his mare could jump a split-rail fence and she broke both shafts of the cutter, which brings me round to, well, keep your boots up at the bottom.',
      'Sawdust insulates better than brick if you pack it dry and never let the south wind under the eaves.'
     ],
     again:[
      'Back for a second run! I scraped the glaze off the top lip after noon, because the sun caught it around one o’clock, same as it did back when the lumber camp at Bonfield tried to keep butter till August, and what happened to that butter I still cannot rightly recall.',
      'Faster on the second slide once the pine gets wet.'
     ],
     evening:['Air cools down after six and the track sets up hard as February.'],
     rain:['Warm rain pits the surface a little, so I rake fresh shavings over the chute till the clouds move off.'],
     winter:['Wait till winter? Why wait till winter when half the joy is seeing your breath while the blueberries are ripe?'],
     known:['Take the narrow tray by the fire. That one runs straight without pulling left.'],
     trouble:['Whoa now, put that away. You will chip the lip of the run.'],
     about:[
      'My grandfather ran a dairy down by Pembroke and he swore if you packed snow tight enough you could keep a whole side of beef till Labour Day, only he forgot where he buried the pit and grew potatoes over it instead, which reminds me, did I tell you about the clerk at that hotel with no walls?',
      'Two tons of cedar shavings from the mill every March. Costs next to nothing and smells like a hope chest.'
     ]
    }
   }
  ]
 },
 {
  id:'weather-office',size:'cluster',kind:'Weather station',on:'bush',
  name:'The Weather Office',x:33960,z:-13200,yaw:0,r:30,
  text:'A neat timber office with a tall wind tower, a brass rain gauge and a freshly chalked slate announcing yesterday’s weather to the minute.',
  sight:[[0,22,12]],
  buildings:[
   {id:'office',type:'cabin',x:-5.5,z:-4,a:.15,name:'Dominion Weather Office',paint:0x4f636e,seed:101,open:true},
   {id:'vane',type:'lookout',x:6.5,z:-4.5,a:0,h:7.5,name:'Wind Tower',paint:0x5d564b,seed:102}
  ],
  props:[
   {id:'sign',type:'sign',x:4.5,z:7.5,a:0,text:'YESTERDAY: FAIR · WIND NW'},
   {id:'desk',type:'table',x:1.5,z:2.5,a:-.2},
   {id:'glass',type:'telescope',x:5.2,z:1.2,a:.5},
   {id:'flag',type:'flag',x:8.5,z:3.5,a:0,colour:0x305875},
   {id:'lantern1',type:'lantern',x:-2.5,z:6.5,a:0},
   {id:'lantern2',type:'lantern',x:6.5,z:5.8,a:0},
   {id:'fire',type:'fire',x:-9.5,z:2.8,a:0},
   {id:'bench',type:'bench',x:-4.5,z:5.5,a:.3},
   {type:'crates',x:-9.2,z:-6.8,a:.1}
  ],
  paths:[
   [0,20,0,2.5,1.6],
   [0,2.5,-5.5,-1,1.3],
   [0,2.5,5.5,1.2,1.2]
  ],
  doings:[
   {id:'post',do:'sign-on',x:4.5,z:7.5,y:1.0,label:'Read yesterday’s official forecast',
    shared:true,flag:'read-yesterday',
    lines:[
     'Chalked in crisp capitals: YESTERDAY MORNING CLEAR, LIGHT BREEZE AT THREE, ONE SHOWER AT FOUR-TWELVE. Verified by {all} travellers.',
     'A fresh bulletin hangs below: LAST TUESDAY REMAINS OVERCAST WITH NO CHANCE OF REVISION.'
    ],
    rain:'Pomeroy has propped an umbrella over the slate so today’s rain does not smudge yesterday’s sunshine.',
    winter:'The board reads: YESTERDAY COLD. CONFIDENCE HIGH.'},
   {id:'barometer',do:'measure',x:1.5,z:2.5,y:.85,label:'Tap the brass barometer',
    needs:'read-yesterday',shut:'Read the posted bulletin first so you know what we are measuring against.',
    lines:[
     'The needle jumps a hair to the left. Pomeroy scribbles "pressure falling yesterday" and looks deeply satisfied.',
     'The mercury column holds steady. Pomeroy nods: "Matches Thursday to the hundredth."'
    ]}
  ],
  finds:[
   {id:'almanac',x:1.5,z:2.5,y:.85,label:'Leaf through the ledger of past forecasts',
    text:'Three years of spotless accuracy, every single entry dated twenty-four hours after the fact. A pinned note from a surveyor asks for a dry fortnight; Pomeroy’s reply is stapled beneath: "Cannot speak to next week. Last Tuesday was dry from nine until supper." A full bottle of clerk’s ink stands beside the blotter.',
    give:{ink:1}}
  ],
  people:[
   {
    id:'pomeroy',name:'Clement Pomeroy',sex:'m',age:62,craft:'weather clerk',
    looks:'green eyeshade, chalk dust on his cuffs, pocket barometer on a brass chain',temper:'stubborn',
    day:[[6,'glass','reads wind'],[10,'desk','writes bulletin'],[15,'bench','checks sky'],[19,'office','files reports'],[22,'home']],
    home:'office',
    lines:{
     hello:[
      'Good morning. If you are looking for tomorrow’s weather, go ask a goose. This office deals in verified fact.',
      'Yesterday is posted on the board. Clear till noon, light chop off the islands, dew by nine. Not one error in six years.'
     ],
     again:[
      'I updated the slate at six sharp. You may copy it down if you keep a log.',
      'Ottawa keeps sending telegrams asking about Friday. Friday has not happened yet. How can I sign my name to it?'
     ],
     evening:['Once sunset passes I can begin drafting today’s report for tomorrow morning. Careful work takes patience.'],
     rain:['Splendid rain. I shall have a very thorough bulletin ready for you by breakfast tomorrow.'],
     winter:['Snow is easy to verify. You simply look at your boots the next morning and measure with a brass rule.'],
     known:['You understand proper method. Go ahead and tap the glass on the desk whenever you pass.'],
     trouble:['Steady on. You will jar the mercury column.'],
     about:[
      'That surveyor north of here wrote asking for two dry weeks. Irresponsible nonsense. I sent him an exact breakdown of Tuesday instead.',
      'People laugh at my tower until they want to know what the wind was doing last Wednesday. Then they come straight to me.'
     ]
    }
   }
  ]
 },
 {
  id:'bears-seat',size:'cluster',kind:'Bush theatre',on:'bush',wild:true,
  name:'The Bear’s Seat',x:5080,z:-15800,yaw:0,r:34,
  text:'Beyond a gap in a weathered cedar rail, three rows of pine benches face a lantern-lit stage in the trees. The end seat of the third row is extra wide and marked RESERVED.',
  sight:[[0,22,14],[0,-12,10]],
  buildings:[
   {id:'stage',type:'bandstand',x:0,z:-7.5,a:0,name:'Pines Stage',paint:0x6e322e,seed:111,open:true}
  ],
  props:[
   {id:'rail-w',type:'fence',x:-10.5,z:13.2,to:[-2.4,13.2]},
   {id:'rail-e',type:'fence',x:2.4,z:13.2,to:[10.5,13.2]},
   {id:'row1',type:'bench',x:0,z:1.5,a:3.14},
   {id:'row2',type:'bench',x:0,z:5.2,a:3.14},
   {id:'row3',type:'bench',x:-1.5,z:9,a:3.14},
   {id:'bear-seat',type:'bench',x:4.5,z:9,a:3.14},
   {id:'sign',type:'sign',x:6.5,z:9.0,a:3.14,text:'RESERVED'},
   {id:'lantern1',type:'lantern',x:-3.5,z:-3.8,a:0},
   {id:'lantern2',type:'lantern',x:3.5,z:-3.8,a:0},
   {id:'flag',type:'flag',x:6.5,z:-6.5,a:0,colour:0x8a2b2b},
   {id:'props-tbl',type:'table',x:7.8,z:-4.2,a:-.4},
   {id:'fire',type:'fire',x:9.8,z:-1.5,a:0},
   {id:'crates',type:'crates',x:8.8,z:-7.2,a:.2}
  ],
  paths:[
   [5.5,21,0,14.5,1.4],
   [0,14.5,0,1.5,1.5],
   [0,1.5,0,-4.5,1.5],
   [3.5,-4.5,7.8,-4.2,1.2]
  ],
  doings:[
   {id:'rehearse',do:'shout',x:0,z:-7.5,y:.5,label:'Speak a line from the stage',
    words:'To be, or not to be.',flag:'played-pines',
    lines:[
     'Your voice carries cleanly across the three cedar rows and rings back off the spruce wall.',
     'A red squirrel chatters from the ridgepole as if giving you a cue.'
    ],
    night:'The stage lanterns catch your sleeves while the benches sit quiet in the dark.'},
   {id:'footlights',do:'light',x:0,z:-3.8,y:.8,label:'Trim the stage footlights',
    needs:'played-pines',shut:'Step up and try the acoustics first. Ida never lets a stranger touch the wicks.',
    lines:[
     'Warm oil light rises across the pine boards. Ida claps twice from the aisle.',
     'The wicks burn steady without a flicker of smoke. Ready for Act Two.'
    ]}
  ],
  finds:[
   {id:'playbill',x:8.8,z:-7.2,y:.75,label:'Read the pinned playbill',
    text:'THE TRAGEDIE OF HAMLET, PRINCE OF DENMARK. Curtain at dusk. Note in pencil at the bottom: "Large black patron attended all five acts on Thursday. Quiet throughout. Do not take his bench. Bring apples for interval." A small brass whistle sits on the prompt book.',
    give:{berries:2}}
  ],
  people:[
   {
    id:'ida',name:'Ida Kinsella',sex:'f',age:49,craft:'stage manager',
    looks:'rolled prompt book in her apron, wool scarf, bright watchful eyes',temper:'inquisitive',
    day:[[6,'props-tbl','mends curtains'],[11,'row1','checks cue sheet'],[16,'props-tbl','sorts playbills'],[19,'fire','brews tea']],
    lines:{
     hello:[
      'Are you here to read for Horatio, or did you just follow the lanterns through the trees?',
      'Have you seen the claw marks on the end bench of the third row? Do you know how hard it is to hold an audience through Act Four out here?'
     ],
     again:[
      'Did you learn the lines from last time? Have you noticed how the pines carry a whisper if you face south?',
      'Were you the one who left apples by the third row, or was that the timber cruiser?'
     ],
     evening:['Will you stay for dusk? Isn’t the light on the cedar boards better than any hall in North Bay?'],
     rain:['Do you mind a little drizzle during the ghost scene? Doesn’t it help the mood?'],
     winter:['Have you ever tried speaking blank verse while your breath freezes? Isn’t it grand?'],
     known:['Would you trim the footlights for me? Did Walter Trew tell you how wide he cut that end bench?'],
     trouble:['What on earth are you doing with that? Do you think this is a melodrama?'],
     about:[
      'Do you think he preferred the sword fight or the gravediggers? Why else would a bear sit still through five acts and leave without touching the lantern oil?',
      'Who else in the district pays attention like that? Can you name one?'
     ]
    }
   }
  ]
 },
 {
  id:'fireweed-burn',size:'stop',kind:'Highland shore',on:'shore',wild:true,
  name:'Fireweed Ridge',x:28765,z:-15515,yaw:3.93,r:24,
  text:'High granite drops cleanly to a bright highland lake. One cedar bench sits in the wildflowers, facing southwest over the water.',
  sight:[[0,24,14],[0,-66,16]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'beaver-pond',size:'stop',kind:'Woodland pond',on:'shore',wild:true,
  wildlife:{kind:'beaver',x:0,z:20,lodge:[4,21],reach:15},
  name:'Beaver Pond',x:1500,z:-15980,yaw:3.14,r:22,
  text:'A quiet woodland pond lies tucked beneath tall spruce and birch, with a low bench set on the grassy bank.',
  sight:[[0,24,14]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'noon-ghost',household:{size:'post',why:'a haunting is one person'},size:'stop',kind:'Roadside haunting',on:'road',wild:true,
  name:'The Noon Ghost',x:9131,z:-14310,yaw:2.83,r:28,
  text:'A pale linen banner hangs above a whitewashed stone on the north road verge, with a brass lantern kept lit at noon and a whitewashed cottage tucked behind the washing line.',
  sight:[[-36,56,18],[0,48,16],[-14,22,16]],
  buildings:[
   {id:'shelter',type:'hut',x:8.5,z:-5.2,a:-.45,name:'Linen Cottage',paint:0xdcd5c7,seed:121,open:true}
  ],
  props:[
   {id:'cairn',type:'stones',x:-1.2,z:2.4,a:0},
   {id:'banner',type:'flag',x:-2.8,z:4.2,a:0,colour:0xeee8da},
   {id:'sign',type:'sign',x:-5.2,z:5.8,a:.35,text:'HAUNTING HOURS · NOON TO TWO'},
   {id:'lamp',type:'lantern',x:-2.2,z:5.2,a:0},
   {id:'bench',type:'bench',x:3.8,z:3.2,a:-.55},
   {id:'fire',type:'fire',x:6.8,z:1.2,a:0},
   {id:'line',type:'washing',x:9.2,z:.5,a:.6}
  ],
  paths:[
   [-9,14,-2.5,6.5,1.4],
   [-2.5,6.5,0,2.2,1.4],
   [0,2.2,6.5,-2.8,1.2]
  ],
  doings:[
   {id:'noon-meet',do:'listen',x:-1.2,z:2.4,hours:[11,14],label:'Wait beside the white stone at noon',
    flag:'met-noon-ghost',
    lines:[
     'A crisp starch rustle crosses the grass in broad daylight. Eulalie adjusts her bonnet in the sun and asks if you brought pins.',
     'The shadow of the stone shrinks to nothing under your boots while a kettle whistles gently inside the cottage.'
    ],
    rain:'Even in a noon shower, the linen on the line stays dry enough to snap in the wind.',
    winter:'Bright noon glare off the snow nearly hides the white shawl until she coughs politely.'},
   {id:'noon-lamp',do:'light',x:-2.2,z:5.2,y:1.1,label:'Light the noon lantern',
    flag:'lit-noon-lamp',
    lines:[
     'A pale yellow flame catches in full daylight. Nobody riding the north road can say they were not warned.',
     'You trim the wick high. Eulalie watches from the porch and murmurs about wasted paraffin.'
    ],
    night:'She blows it straight back out from the doorway. "We do not carry on after dark here."'},
   {id:'hem-ribbon',do:'donate',x:-2.8,z:4.2,y:1.1,label:'Pin fresh linen to the white banner',
    needs:'lit-noon-lamp',cost:{cloth:1},
    shut:'Light the noon lamp first so Eulalie knows you take daylight hours seriously.',
    short:'Bring a length of cloth if you mean to mend a proper hem.',
    lines:[
     'You knot a clean strip of white cloth to the pole. It lifts immediately in the road breeze.',
     'Eulalie inspects your stitching from two paces off and grudgingly approves the knot.'
    ],
    flag:'hemmed-ghost'}
  ],
  finds:[
   {id:'thimble',x:3.8,z:3.2,y:.55,label:'Pick up the silver thimble on the bench',
    text:'Wrapped in a folded card from a North Bay draper: "White cambric, four yards. Best for midday wear. Night damp ruins the collar and brings on rheumatism." A fresh roll of cloth lies tucked beneath.',
    give:{cloth:1}}
  ],
  people:[
   {
    id:'eulalie',name:'Eulalie Burbidge',sex:'f',age:71,craft:'retired seamstress',
    looks:'stiff white Sunday shawl, neat lace cap, spectacles perched halfway down her nose',temper:'tart',
    day:[[6,'shelter','presses linen'],[11,'cairn','walks the verge'],[14,'bench','sits in sun'],[18,'fire','brews tea'],[21,'home']],
    home:'shelter',
    lines:{
     hello:[
      'Do stop crossing yourself in the middle of the road. Have you never seen clean white cambric at twelve o’clock before? If folks expect a ghost to catch her death in the midnight dew, they can haunt the ditch themselves.',
      'Are you riding east or west? Did the dust catch on my skirt when you came round the bend?'
     ],
     again:[
      'Back again, and still squinting at me like a startled calf. I only come out between twelve and two because the light is good for darning.',
      'Did you bring a bit of cloth? The south corner of the banner frayed in yesterday’s gust, which always happens when a merchant sells loose weave, same as that bolting silk Mr. McLeod stocked in eighty-nine.'
     ],
     evening:['Past four already. I am going indoors before the mosquitoes start, and anyone wanting a fright can come back at lunch.'],
     rain:['Rain spots white linen worse than mud. Step under the eaves if you mean to talk.'],
     winter:['Best time for white wool, though nobody sees you until they nearly trip over the lantern post.'],
     known:['Thank you for that cloth on the pole. You stitch tidier than half the girls in Sturgeon Falls.'],
     trouble:['Put that away at once. Have you no manners in front of an old woman?'],
     about:[
      'Agnes Trew down the east road told a cart driver I missed my own clock. I did not miss it; I reset it to a civil hour.',
      'Midnight is for owls and bad backs. Noon has proper sun and you can see where you put your spectacles.'
     ]
    }
   }
  ]
 },
 {
  id:'listening-poles',size:'camp',kind:'Wire ridge',on:'bush',wild:true,
  name:'The Listening Poles',x:22640,z:-12080,yaw:0,r:34,
  text:'Across a narrow plank over the rocks, five tall cedar poles stand along the wild ridge strung with taut copper wire that hums in a west wind like a distant cello.',
  sight:[[-42,42,18],[0,48,16],[-14,18,14]],
  buildings:[],
  props:[
   {id:'plank',type:'footbridge',x:-11,z:12,to:[-5,8]},
   {id:'rocks-n',type:'stones',x:-9.2,z:8.2,a:.3},
   {id:'rocks-s',type:'stones',x:-6.8,z:12.4,a:-.4},
   {id:'flag-w',type:'flag',x:-7.5,z:2.5,a:0,colour:0x36647a},
   {id:'line-w',type:'lantern',x:-3.75,z:2.5,a:1.57},
   {id:'flag-c',type:'flag',x:0,z:2.5,a:0,colour:0x7a6a4e},
   {id:'line-e',type:'lantern',x:3.75,z:2.5,a:-1.57},
   {id:'flag-e',type:'flag',x:7.5,z:2.5,a:0,colour:0xb56a32},
   {id:'fire',type:'fire',x:6.8,z:-3.8,a:0},
   {id:'bench',type:'bench',x:2.2,z:-3.5,a:0},
   {id:'crates',type:'crates',x:8.8,z:-5.2,a:.1}
  ],
  paths:[
   [-17,16,-11,12,1.2],
   [-5,8,0,4.2,1.3],
   [0,4.2,-7.5,2.8,1.2],
   [0,4.2,7.5,2.8,1.2],
   [0,4.2,2.2,-3.5,1.2]
  ],
  doings:[
   {id:'pole-west',do:'listen',x:-7.5,z:2.5,y:1.2,label:'Press your ear to the west pole',
    shared:true,flag:'heard-wire',
    lines:[
     'The cedar vibrates warm against your cheekbone. Far down the wire comes the clink of oarlocks and somebody arguing about pickerel.',
     'A low steady fifth hums right through the wood. You hear a church bell ten miles west, three seconds late.',
     'Listener number {all} on this wire. Today it carries timber wagons creaking over the Sturgeon bridge.'
    ],
    rain:'Raindrops tick along the copper like tiny telegraph keys.',
    winter:'Frost pulls the wire tight and raises the whole ridge by a full musical tone.'},
   {id:'pole-east',do:'listen',x:7.5,z:2.5,y:1.2,label:'Press your ear to the east pole',
    lines:[
     'Down the east span comes a clear brass hotel bell and the rattle of a tea kettle.',
     'The wire hums softly with a brisk north breeze and a distant goose honking on the highway.'
    ],
    night:'After dark the copper picks up every lantern post and tug whistle on the lake.'},
   {id:'tune-wire',do:'turn',x:0,z:2.5,y:1.1,label:'Tighten the brass wire strainer',
    needs:'heard-wire',shut:'Put your ear to the west pole first so you can tell which way the pitch leans.',
    lines:[
     'Two clicks on the brass ratchet. The humming climbs cleanly into a warm open chord across the ridge.',
     'The copper rings clear for ten full seconds and settles into a steady hum.'
    ],
    flag:'tuned-line'}
  ],
  finds:[
   {id:'spool',x:8.8,z:-5.2,y:.75,label:'Inspect the lineman’s copper spool',
    text:'A wooden drum of bright gauge-twelve wire and a pencil diagram of six spans that go nowhere near any telegraph office. Note on the flange: "Best resonance at thirty-two paces, green glass insulators, cedar cut in January." A coil of heavy grease-twine sits beside the pliers.',
    give:{grease:1}}
  ],
  people:[
   {
    id:'gowdy',name:'Sylvester Gowdy',sex:'m',age:59,craft:'retired lineman',
    looks:'climbing spurs hung by his belt, bright eyes, cedar shavings in his shirt pocket',temper:'cheerful',
    day:[[6,'line-w','tests tension'],[11,'line-e','listens to wind'],[16,'bench','whittles pins'],[19,'fire','heats soup']],
    lines:{
     hello:[
      'Come try the west pole! The wind came round past noon and she is singing in D today, clear as a chapel pipe.',
      'I put these five spans up with leftover railway wire just to hear the weather come across the basin, and I have never had a dull afternoon since.'
     ],
     again:[
      'Good to see you back up on the ridge! Put your ear right above the knot on the west post where the grain runs straight.',
      'The east wire picked up a steamer whistle clear from Callander Bay an hour ago.'
     ],
     evening:['Dusk is the sweetest hour for it. When the trees quiet down you can hear the wire hum from ten paces off.'],
     rain:['Wet copper drops half a note and sounds like a warm cello. Pull your collar up and listen by the fire.'],
     winter:['Wait till January frost tightens the spans! You barely have to touch the cedar to feel it ring in your collarbones.'],
     known:['You have a good ear for the strainer. Give it a half-turn whenever the breeze shifts south.'],
     trouble:['Whoa there, mind the glass insulators! Took me two weeks to haul those up the hill.'],
     about:[
      'People think telegraph wire is only for telegrams, which is a terrible waste of good copper when the wind plays it for free.',
      'My brother works the main line near Sudbury and comes up every autumn just to sit on the bench and listen.'
     ]
    }
   }
  ]
 },
 {
  id:'standing-argument',size:'cluster',kind:'Split homestead',on:'bush',
  name:'The Standing Argument',x:42520,z:14480,yaw:0,r:34,
  text:'Two identical clapboard cabins face each other across a chalked cedar stump and a neat stone boundary line, one painted slate blue and the other ochre.',
  sight:[[-20,66,18],[0,66,16],[-10,28,16]],
  buildings:[
   {id:'west-cabin',type:'cabin',x:-10,z:-2,a:1.57,name:'Phineas’s Side',paint:0x3c5c75,seed:141,open:true},
   {id:'east-cabin',type:'cabin',x:10,z:-2,a:-1.57,name:'Ambrose’s Side',paint:0x9c6b2d,seed:142,open:true}
  ],
  props:[
   {id:'stump',type:'stump',x:0,z:0,a:0},
   {id:'jar-w',type:'table',x:-3.4,z:2.2,a:1.57},
   {id:'jar-e',type:'table',x:3.4,z:2.2,a:-1.57},
   {id:'line-n',type:'fence',x:0,z:-8,to:[0,-1.8]},
   {id:'line-s',type:'fence',x:0,z:1.8,to:[0,8]},
   {id:'flag-w',type:'flag',x:-5.5,z:6.5,a:0,colour:0x3c5c75},
   {id:'flag-e',type:'flag',x:5.5,z:6.5,a:0,colour:0x9c6b2d},
   {id:'lantern-w',type:'lantern',x:-5.6,z:-0.5,a:0},
   {id:'lantern-e',type:'lantern',x:5.6,z:-0.5,a:0},
   {id:'bench-w',type:'bench',x:-5.2,z:-6.5,a:1.57},
   {id:'bench-e',type:'bench',x:5.2,z:-6.5,a:-1.57},
   {id:'fire',type:'fire',x:0,z:10.5,a:0},
   {type:'woodpile',x:-14.5,z:-6.5,a:.1},
   {type:'woodpile',x:14.5,z:-6.5,a:-.1}
  ],
  paths:[
   [-6,20,0,10.5,1.5],
   [0,10.5,-5.5,2,1.3],
   [0,10.5,5.5,2,1.3]
  ],
  doings:[
   {id:'vote-west',do:'vote',x:-3.2,z:2.2,y:.8,label:'Drop a pebble in Phineas’s jar',
    shared:true,flag:'voted-line',
    lines:[
     'Your pebble clinks onto {all} others. Phineas taps the brim of his hat without glancing east.',
     'Across the fence, Ambrose loudly clears his throat and pretends to inspect his chimney.'
    ]},
   {id:'vote-east',do:'vote',x:3.2,z:2.2,y:.8,label:'Drop a pebble in Ambrose’s jar',
    shared:true,flag:'voted-line',
    lines:[
     'Your pebble joins {all} others in the ochre jar. Ambrose nods sharply toward the stump.',
     'From the slate-blue porch, Phineas mutters something about crooked compasses.'
    ]},
   {id:'chalk-stump',do:'measure',x:0,z:0,y:.6,label:'Measure the stump against the chalk string',
    needs:'voted-line',shut:'Drop a pebble in one of the jars first. Neither brother lets an undecided traveller near the string.',
    lines:[
     'The cedar stump sits dead centre under the string, split to the exact sixteenth of an inch. Neither brother is willing to hear this.',
     'The north root curls two inches east and the south root curls two inches west. You step back quietly.'
    ],
    flag:'checked-stump'}
  ],
  finds:[
   {id:'deed-copy',x:0,z:10.5,y:.4,label:'Read the folded lot sketch beside the fire',
    text:'Two halves of the same land grant, torn down the crease and taped back together with pine pitch. Every compass arrow has been crossed out and redrawn at least four times. A clean wedge of soapstone chalk sits under the corner.',
    give:{soapstone:1}}
  ],
  people:[
   {
    id:'phineas',name:'Phineas Pratt',sex:'m',age:66,craft:'west lot holder',
    looks:'blue flannel shirt, brass plumb-bob on a string, stubborn jaw',temper:'opinionated',
    day:[[6,'bench-w','sights stump'],[11,'lantern-w','watches jar'],[16,'west-cabin','makes supper'],[19,'fire','warms boots'],[22,'home']],
    home:'west-cabin',
    lines:{
     hello:[
      'Look at the moss on that cedar stump. Moss grows on the south side of a stump in Nipissing because of the warm lake air coming down from Hudson Bay, which puts the whole root system squarely on my half, though my brother went to school in Pembroke for six months and thinks he knows magnetic north.',
      'Drop a pebble in the blue jar if you have working eyes.'
     ],
     again:[
      'I checked the plumb-bob again after breakfast. Leans half a degree west, which proves the hillside shifted toward Ambrose’s porch.',
      'Tell my brother if you speak to him that his stove pipe is throwing ash onto my side of the fence.'
     ],
     evening:['We share the firepit at dusk because cedar split from the stump burns too good to waste, not because I agree with him.'],
     rain:['Rain runs off the stump toward my boots. Water always runs downhill toward the rightful owner.'],
     winter:['Snow drifts deeper against his wall, which proves his side is on the wrong compass point.'],
     known:['You put a stone in a jar, so you may look at the string yourself. Do not listen if he starts asking questions.'],
     trouble:['Put that up. We settle boundary matters with string and pebbles here.'],
     about:[
      'Father left us eighty acres and one sawed cedar stump in eighty-six, and if Ambrose had just admitted the stump leans north we could have built one barn.',
      'That surveyor north of Trout Lake offered to settle it for two shillings, and both of us chased him off with brooms.'
     ]
    }
   },
   {
    id:'ambrose',name:'Ambrose Pratt',sex:'m',age:64,craft:'east lot holder',
    looks:'ochre suspenders, chewed pencil behind his ear, raised eyebrows',temper:'inquisitive',
    day:[[6,'bench-e','checks fence'],[11,'lantern-e','counts pebbles'],[16,'east-cabin','bakes bannock'],[19,'fire','sits opposite'],[22,'home']],
    home:'east-cabin',
    lines:{
     hello:[
      'Did he tell you moss grows on the south side again? Did you ask him where he thinks Hudson Bay is?',
      'Have you looked at the stump from my porch, or did you only hear the blue side of the fence?'
     ],
     again:[
      'Did you notice he moved the chalk string a quarter inch west while I was splitting kindling? Can a man not even boil potatoes without watching a plumb-bob?',
      'Are you going to put a pebble in the ochre jar, or are you just here for the free fire?'
     ],
     evening:['Why do you suppose we sit at the same fire every night? Who else out here knows how to play cribbage properly?'],
     rain:['Did he claim the rainwater belongs to him too? Isn’t that just like Phineas?'],
     winter:['Who dug out his porch steps after the January blizzard? Do you think he thanked me once?'],
     known:['Well, you measured the stump yourself now, didn’t you? Why are you smiling like that?'],
     trouble:['What is that for? Are you trying to settle an 1886 survey with hardware?'],
     about:[
      'Do you know how many tea kettles we would have saved if he had just admitted the cedar leaned south?',
      'If I let him win the stump, what on earth would we talk about all winter?'
     ]
    }
   }
  ]
 },
 {
  id:'lost-milestone',size:'stop',kind:'Wayward stone',on:'road',wild:true,
  name:'The Lost Milestone',x:38175,z:5796,yaw:.28,r:28,
  text:'A crisp granite milestone stands at the mossy edge of the east road pointing straight into a spruce swamp: NORTH BAY 12 MILES.',
  sight:[[24,62,18],[0,62,18],[10,24,16]],
  buildings:[],
  props:[
   {id:'stone',type:'stones',x:0,z:2.5,a:0},
   {id:'sign',type:'sign',x:0.6,z:4.6,a:0.35,text:'NORTH BAY · 12 MILES ->'},
   {id:'wheel',type:'grindstone',x:-5.2,z:1.2,a:.3},
   {id:'lantern',type:'lantern',x:2.8,z:4.5,a:0},
   {id:'fire',type:'fire',x:-6.8,z:-2.2,a:0},
   {id:'bench',type:'bench',x:-4.2,z:-3.5,a:.5},
   {id:'crates',type:'crates',x:-8.2,z:-4.5,a:.2}
  ],
  paths:[
   [6.5,16,2.2,7.5,1.3],
   [2.2,7.5,0,2.5,1.3],
   [0,2.5,-5.2,1.2,1.1]
  ],
  doings:[
   {id:'check-stone',do:'measure',x:0,z:2.5,label:'Check the milestone arrow with a compass',
    flag:'checked-milestone',
    lines:[
     'The carved arrow points dead southeast into three hundred acres of wet cedar. North Bay lies twelve miles the other way.',
     'The chiselled letters are deep and spotless. Not a flake of lichen sits on the twelve.'
    ]},
   {id:'nudge-stone',do:'turn',x:0.6,z:4.6,y:.8,label:'Try to turn the milestone toward the road',
    needs:'checked-milestone',shut:'Check your compass first before you accuse dressed granite.',
    lines:[
     'You put your shoulder against the post. It does not budge a hair; Verrall set the footing four feet deep in river gravel.',
     'Verrall hurries out with a mallet and checks the plumb line nervously.'
    ],
    flag:'nudged-milestone'}
  ],
  finds:[
   {id:'chisel',x:-8.2,z:-4.5,y:.75,label:'Inspect the stonecutter’s leather roll',
    text:'Three tempered cold chisels and a faded road contract dated 1888, before the county moved the highway three chains west to miss a sinkhole. A spare steel wedge lies wrapped in oiled cloth.',
    give:{wedge:1}}
  ],
  people:[
   {
    id:'verrall',name:'Cornelius Verrall',sex:'m',age:63,craft:'stonecutter',
    looks:'granite dust in his eyebrows, canvas apron, worried squint',temper:'worried',
    day:[[6,'wheel','sharpens chisels'],[10,'stone','brushes letters'],[15,'bench','watches road'],[19,'fire','boils tea']],
    lines:{
     hello:[
      'Do not touch the footing, please. I set that stone to the 1888 survey stakes with my own plumb line, and if the county went and moved the road four years later without telling me, that is the county’s blunder, not mine.',
      'Twelve miles by the old chain. I checked every link twice before I cut the serif on the N.'
     ],
     again:[
      'Did another wagon turn into the spruce ditch? Oh dear, I keep meaning to write to the roads inspector, only if I admit the arrow points wrong they will make me dig out four feet of rubble.',
      'I brushed the moss out of the twelve this morning. Good lettering ought to be kept legible.'
     ],
     evening:['I keep the lantern lit so riders do not follow the arrow straight into the alders after dark.'],
     rain:['Wet granite shows the chisel strokes best. Look how clean the bevel holds.'],
     winter:['Frost never heaved it a quarter inch. That is what proper footing does.'],
     known:['You tried shifting it, did you not? I told you it was seated to bedrock.'],
     trouble:['Please keep that back from the carved face. One chip ruins an uppercase B.'],
     about:[
      'The inspector rode past in ninety-three and laughed, which I did not care for. Granite outlasts gravel.',
      'Sooner or later the sinkhole will dry up and they will bring the road back where it belongs.'
     ]
    }
   }
  ]
 },
 {
  id:'sun-shelf',size:'stop',kind:'Granite shore',on:'shore',wild:true,
  name:'Sun Shelf',x:27780,z:6780,yaw:0,r:24,
  text:'Flat shore granite warms quickly in the afternoon sun above open Lake Nipissing. One low bench sits on the rock facing south.',
  sight:[[0,26,16]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0},
   {id:'rocks',type:'stones',x:-4.5,z:4.5,a:.3}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'spruce-mirror',size:'stop',kind:'Highland tarn',on:'shore',wild:true,
  name:'Spruce Mirror',x:41040,z:-15480,yaw:3.93,r:24,
  text:'Dark highland water lies still beneath the trees, reflecting the western clouds from bank to bank.',
  sight:[[0,26,16]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'quiet-choir',size:'cluster',kind:'Woodland choir',on:'bush',wild:true,
  name:'The Quiet Choir',x:43440,z:15140,yaw:0,r:32,
  text:'Round a mossy granite boulder in the pines, an open cedar pavilion holds a scarred upright piano and four hung iron chimes tuned to a clean chord.',
  sight:[[18,12,12],[0,14,12]],
  buildings:[
   {id:'pavilion',type:'bandstand',x:-3.5,z:-3.5,a:.35,name:'Choir Pavilion',paint:0x69503b,seed:161,open:true}
  ],
  props:[
   {id:'piano',type:'piano',x:-3.5,z:-3.5,a:.35},
   {id:'boulder',type:'stones',x:9.2,z:8.5,a:.2},
   {id:'bench1',type:'bench',x:-3.2,z:5.5,a:2.8},
   {id:'bench2',type:'bench',x:4.2,z:3.2,a:2.5},
   {id:'lantern',type:'lantern',x:-6.8,z:-.5,a:0},
   {id:'crates',type:'crates',x:-8.8,z:-6.5,a:.4}
  ],
  paths:[
   [17,11,11,4.5,1.2],
   [11,4.5,4.2,2.2,1.3],
   [4.2,2.2,-1.5,1.2,1.3],
   [-1.5,1.2,-3.5,-1.2,1.3]
  ],
  doings:[
   {id:'chime-1',do:'play',note:0,order:1,x:-4.2,z:1.5,y:1.1,label:'Strike chime 1 (low C)',
    lines:['A warm low C settles into the pine needles and holds.']},
   {id:'chime-2',do:'play',note:2,order:2,x:-2.2,z:1.0,y:1.1,label:'Strike chime 2 (D)',
    lines:['A clean D answers the first note.']},
   {id:'chime-3',do:'play',note:4,order:3,x:-.2,z:.5,y:1.1,label:'Strike chime 3 (E)',
    lines:['The third chime brightens across the pines.']},
   {id:'chime-4',do:'play',note:7,order:4,x:1.8,z:0,y:1.1,label:'Strike chime 4 (G)',
    flag:'sang-choir',
    lines:['A clear high G rings out above the benches.'],
    finish:'All four chimes ring together in order, and Dorcas hums the harmony right through the last pine needle.'},
   {id:'hymnal',do:'sign-on',x:-3.5,z:-3.5,y:1.0,label:'Sign the choir attendance book',
    needs:'sang-choir',shut:'Ring chimes 1 through 4 in order first so Dorcas knows your pitch.',
    lines:[
     'Dorcas enters your name under Altos and Tenors with a neat pencilled star.',
     'Your name sits beside three woodcutters and a ferryman who only comes on Thursdays.'
    ]}
  ],
  finds:[
   {id:'tuning-fork',x:-8.8,z:-6.5,y:.75,label:'Open the velvet hymn box',
    text:'Fourteen ink-stained tune sheets tied with red twine, each marked in the top margin: "Hum gently. Callander vestry objected to full lungs in ’91. Out here the spruce takes the echo cleanly." A spare jar of throat salve sits inside.',
    give:{salve:1}}
  ],
  people:[
   {
    id:'fawcett',name:'Dorcas Fawcett',sex:'f',age:54,craft:'choir mistress',
    looks:'knitted wool cape, pitch pipe on a black cord, bright attentive eyes',temper:'warm',
    day:[[6,'piano','copies music'],[10,'piano','tunes chimes'],[15,'bench1','leads humming'],[19,'bench2','rests'],[22,'home']],
    home:'pavilion',
    lines:{
     hello:[
      'Welcome! Try the four chimes along the front rail from left to right when you catch your breath. We moved rehearsal out into the pines after the vestry said our bass section shook the plaster off the south wall, and honestly the acoustics out here are twice as kind.',
      'No need to sing loud if you are shy. Half our regulars only hum in their chest while the chimes carry the air.'
     ],
     again:[
      'Oh, lovely to see you back! The damper on the third chime loosened after yesterday’s dew, so it rings almost twice as long today.',
      'Sit on the front bench whenever you like and catch the breeze through the pavilion.'
     ],
     evening:['Dusk is our favourite practice hour. When the robins settle, you can hear the high G carry half a mile down the hollow.'],
     rain:['Step right under the pavilion roof. Rain on cedar shingles keeps better time than half my tenors.'],
     winter:['Cold brass rings sharper in January, so we pitch everything down a step and drink hot spruce tea between verses.'],
     known:['Your name is in the attendance book now. Feel free to touch the piano keys whenever you pass through.'],
     trouble:['Please put that away. Nothing spoils a chord faster than rough noise.'],
     about:[
      'My uncle hauled that upright piano up the ridge on a winter logging sleigh in ninety-two, and it only lost one ivory on the whole climb.',
      'Every Thursday evening three lumbermen walk over from the east camp just to hum Old Hundredth under their breath.'
     ]
    }
   }
  ]
 },
 {
  id:'lone-apple-tree',size:'stop',kind:'Shore point',on:'shore',wild:true,
  name:'Fern Point',x:26980,z:11320,yaw:.79,r:24,
  text:'A mossy fern headland rises above the eastern bay, with one bench turned southeast toward the morning mist.',
  sight:[[0,26,16],[0,-66,16]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'birch-cathedral',size:'stop',kind:'North shore',on:'shore',wild:true,
  name:'North Point',x:-7440,z:-10720,yaw:.79,r:24,
  text:'Shore rock and reeds overlook open Lake Nipissing from a quiet northern point, with a single bench facing the dawn.',
  sight:[[0,26,16]],
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:5.5,a:0}
  ],
  paths:[
   [0,-14,0,5.5,1.0]
  ],
  people:[],
  finds:[]
 },
 {
  id:'trestle-handcar',size:'cluster',kind:'Timber trestle',on:'shore',
  name:'The High Trestle',x:-2720,z:-12480,yaw:3.93,r:34,
  text:'An old timber railway trestle runs sixty metres off the granite bluff out over open Lake Nipissing, with a two-man pump handcar waiting on the rails.',
  sight:[[0,14,14],[0,54,22],[-14,-14,14]],
  buildings:[
   {id:'shanty',type:'hut',x:-7.2,z:-6.8,a:.35,name:'Section Shanty',paint:0x6f3126,seed:77}
  ],
  props:[
   {id:'trestle',type:'sign',custom:'high-trestle',x:0,z:0,a:0},
   {id:'board',type:'sign',x:4.4,z:-2.6,a:-.42,text:'HIGH TRESTLE / PUMP IN TIME'},
   {id:'bench',type:'bench',x:-4.6,z:-1.6,a:.45},
   {id:'lantern',type:'lantern',x:3.2,z:1.2,a:0},
   {id:'crates',type:'crates',x:-5.6,z:-3.2,a:.25}
  ],
  paths:[
   [-6.5,-13.5,-2.5,-6.5,1.6],
   [-2.5,-6.5,2.6,1.5,1.5],
   [-2.5,-6.5,-5.8,-6.2,1.3]
  ],
  doings:[
   {id:'handcar-ride',do:'handcar',x:2.4,z:2.4,reach:3.2,
    label:'Board the pump handcar',
    pair:{kind:'handcar',wait:10,reach:11,leave:8,resident:'gord',residentName:'Gord McAllister',
     verb:'Take the opposite handle with',solo:'Pump the trestle with Gord',secs:150},
    lines:[
     'The iron wheels clack onto the timber bents as the bluff drops away beneath the ties.',
     'Lake Nipissing opens wide under the stringers; release the handle to coast back or pull the iron brake to pause mid-span.'
    ],
    flag:'rode-high-trestle'}
  ],
  finds:[
   {id:'spike',x:-5.6,z:-3.2,y:.78,label:'Inspect the brass-capped rail spike',
    text:'Stamped C.P.R. SURVEY 1889 with a pencilled tag tied to the head: "Granite holds better than trestle cedar, yet nothing beats the view from bent twelve." A bundle of grease-wrapped tools sits tucked in the crate.',
    give:{tools:1}}
  ],
  people:[
   {
    id:'gord',name:'Gord McAllister',sex:'m',age:54,craft:'section foreman',
    looks:'peaked rail cap, oiled wool vest, heavy leather gloves tucked in his belt',temper:'steady',
    day:[[6,'crates','oils rail bolts'],[10,'board','checks trestle'],[15,'bench','watches lake'],[19,'shanty','keeps lantern'],[22,'home']],
    home:'shanty',
    lines:{
     hello:[
      'Care for a run out to the end bent? That handcar takes two hands working opposite strokes: you push down when your partner comes up, and the walking beam carries her clean up the grade.',
      'Step aboard with a friend for the best clip, or press again and I will take the far handle myself. Ease off at the lookout bumper and gravity brings you coasting right back down; pull back on the brake lever whenever you want to hang out over the water.'
     ],
     again:[
      'Greased the journal boxes this morning. Keep an even beat on the crossbars and she will sing all the way to bent twelve.',
      'Watch the grade coming back down: feather the iron brake before the boarding deck.'
     ],
     evening:['Take her out past bent eight before the sun goes under. You will not find a higher porch on the north shore.'],
     rain:['Wet iron rails make the brake shoes hiss. Easy on the handle coming back in.'],
     winter:['Frost tightens every timber bolt in the bents. Best sound on the lake when the wheels hit the joints.'],
     known:['Good steady rhythm on that walking beam. You two can take the car out whenever the line is clear.'],
     trouble:['Easy there. Keep tools off the iron and step clear of the rail bed.'],
     about:[
      'Surveyors ran this spur out off the granite bluff in eighty-nine to load timber scows, then left the trestle standing when the cove silted too shallow for steamers.',
      'Two railmen keeping honest time can climb all sixty metres in ten seconds flat and coast the whole way home without lifting a finger.'
     ]
    }
   }
  ]
 },
 {
  id:'fallen-pine-saw',size:'cluster',kind:'Logging road',on:'road',
  name:'The Fallen Pine',x:-2818,z:-13886,yaw:.45,r:28,
  text:'A metre-thick white pine lies squarely across the granite bush road with a six-foot crosscut saw already notched in the bark, waiting for two hands.',
  sight:[[0,14,14],[0,-16,14]],
  buildings:[
   {id:'shanty',type:'hut',x:7.8,z:-6.2,a:-.48,name:'Sawyer Shanty',paint:0x664329,seed:91}
  ],
  props:[
   {id:'pine',type:'sign',custom:'fallen-pine-saw',x:0,z:0,a:0},
   {id:'board',type:'sign',x:-3.8,z:2.4,a:.55,text:'BUSH ROAD BLOCKED / TWO HANDS ON THE SAW'},
   {id:'bench',type:'bench',x:-4.8,z:-1.6,a:.45},
   {id:'lantern',type:'lantern',x:3.2,z:2.2,a:0},
   {id:'crates',type:'crates',x:-5.4,z:-3.6,a:.3}
  ],
  paths:[
   [-8,-9,-3.5,-3,1.5],
   [-3.5,-3,-1.6,0,1.4],
   [1.6,0,6.5,5,1.4]
  ],
  doings:[
   {id:'saw-pine',do:'saw',x:-1.5,z:0,reach:3.4,
    label:'Take a handle of the crosscut saw',
    pair:{kind:'saw',wait:10,reach:10,leave:8,resident:'henri',residentName:'Henri Beaudoin',
     verb:'Take the far handle with',solo:'Saw the pine with Henri',secs:95},
    lines:[
     'Raker teeth sing cleanly through white pine as golden sawdust bursts from both sides of the kerf.',
     'Pull only on your own stroke and let the far handle draw it back; never push a misery whip.'
    ],
    flag:'sawed-fallen-pine'}
  ],
  finds:[
   {id:'oilstone',x:-5.4,z:-3.6,y:.78,label:'Check the sawyer oilstone tin',
    text:'Wrapped in oilcloth beside a flat file and brass raker gauge: "A sharp six-foot whip clears a yard-wide pine in nine honest pulls if neither man rides the blade." A spare timber wedge sits tucked below.',
    give:{wedge:1}}
  ],
  people:[
   {
    id:'henri',name:'Henri Beaudoin',sex:'m',age:48,craft:'sawyer',
    looks:'wool toque, rolled flannel sleeves, pine pitch on both knuckles',temper:'dry',
    day:[[6,'crates','files saw teeth'],[10,'board','eyes fallen pine'],[15,'bench','sharpens wedge'],[19,'shanty','boils tea'],[22,'home']],
    home:'shanty',
    lines:{
     hello:[
      'Last Thursday’s gale dropped a hundred-year pine clean across the track, right over the old surveyor’s marker. Too thick for an axe without spending all afternoon.',
      'Step up to the handle with a friend and pull alternating strokes in time, or press again and I will take the far handle myself. Remember: pull only, never push.'
     ],
     again:[
      'Raker teeth are filed fresh. Wait for your partner’s pull to finish before you draw back and she will bite straight through.',
      'There is an old brass survey stake pinned right underneath that trunk once the crown rolls clear.'
     ],
     evening:['Pitch smells richest once the dew settles on the fresh cut. Give her nine clean pulls before dark.'],
     rain:['Wet bark does not bother a sharp crosscut, just wipe the blade with coal oil when we finish.'],
     winter:['Frozen white pine rings like a bell under a misery whip. Best work to keep warm by.'],
     known:['Good steady draw on the handle. Hard to find a partner who never rides the blade.'],
     trouble:['Keep clear of those teeth. A six-foot crosscut is no plaything.'],
     about:[
      'Surveyors drove a brass-capped cedar post along this granite ridge back in eighty-seven; half the logging teams on the north shore still set their compasses by it.',
      'Two sawyers keeping honest time clear this trunk in half a minute and split enough dry pine to keep the shanty warm for a week.'
     ]
    }
   }
  ]
 }
]
