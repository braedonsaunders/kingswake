// Wild places across the north shore and eastern uplands of Lake Nipissing.
// First hand-in: five places to set the tone (four odd, one only beautiful).

export default [
 {
  id:'grand-nipissing',size:'cluster',kind:'Unfinished hotel',on:'shore',
  name:'The Grand Nipissing',x:31460,z:-9350,yaw:-1.57,r:34,
  text:'Five floors of carpeted staircase stand above the bluff, with a desk at the foot and no walls yet. The clerk is taking bookings.',
  buildings:[
   {id:'lobby',type:'bandstand',x:0,z:-8,a:0,name:'The Grand Nipissing',paint:0x7c342e,seed:42,open:true}
  ],
  props:[
   {id:'stair',type:'sign',custom:'grand-stair',x:0,z:3.5,a:0},
   {id:'desk',type:'table',x:5.2,z:-6.2,a:-.35},
   {id:'bench-w',type:'bench',x:-6.5,z:9.5,a:0},
   {id:'bench-e',type:'bench',x:6.5,z:9.5,a:0},
   {id:'sign',type:'sign',x:5.2,z:-13.5,a:3.14,text:'THE GRAND NIPISSING'},
   {id:'lantern1',type:'lantern',x:-4.2,z:-11.5,a:0},
   {id:'lantern2',type:'lantern',x:-4.5,z:7.2,a:0},
   {id:'flag',type:'flag',x:-7,z:3.5,a:0,colour:0x7c2529},
   {type:'crates',x:7.2,z:-1.5,a:.3}
  ],
  paths:[
   [0,-24,0,-8,1.8],
   [0,-8,-5.2,-3,1.5],
   [-5.2,-3,-5.2,7.5,1.5],
   [-5.2,7.5,-1.5,7.5,1.5],
   [-6.5,9.5,6.5,9.5,1.3]
  ],
  doings:[
   {id:'book',do:'sign-on',x:4.8,z:-6.2,y:.85,label:'Sign the hotel register',
    lines:[
     'Sixteen entries since 1894. Finch inks you into Room 40{n}, fourth landing, lake view.',
     'Finch blots the ledger. "Room 40{n}. Mind the birch sapling in the wardrobe."',
     'Finch tips his pen. "Whole fifth floor is yours tonight. Do not lean on the south air."'
    ],
    night:'Finch slides a brass key across the blotter. "Lanterns are up on the third landing."',
    rain:'Finch hands you a dry receipt and nods toward the shelter under the third landing.',
    winter:'Finch blows on his fingers. "Frost keeps the moths off the Wilton runner."',
    flag:'grand-guest'},
   {id:'bell',do:'ring',x:5.6,z:-5.2,y:.85,label:'Ring the desk bell',
    lines:[
     'A clean brass note carries out over the bay. Nobody comes down the stairs.',
     'Finch straightens his collar without looking up. "Right with you, sir."',
     'Two gulls answer from the fifth landing.'
    ],
    night:'The bell rings clear in the cold air. Somewhere up on the fourth landing, a tread creaks.'}
  ],
  finds:[
   {id:'tag',x:7.2,z:-1.5,y:.85,label:'Examine the brass baggage tag',
    text:'Stamped GRAND NIPISSING, ROOM 402, with a note tied to the loop in neat surveyor’s hand: "Scale looks right from up here. Going north of Trout Lake to begin." Two crowns sit folded inside the leather sleeve.',
    give:{gold:2}}
  ],
  people:[
   {
    id:'finch',name:'Arthur Finch',sex:'m',age:56,craft:'desk clerk',
    looks:'starched collar, brass tiepin, leather register tucked under one arm',temper:'formal',
    day:[[6,'desk','keeps ledger'],[12,'lobby','waits for guests'],[17,'bench-w','watches sunset'],[19,'desk','keeps ledger'],[22,'home']],
    home:'lobby',
    lines:{
     hello:[
      'Good day. The fourth landing is open if you care for a view. Mind the step at the top of the fifth.',
      'Single or double. The rates are the same, since the walls are not up yet.'
     ],
     again:[
      'Welcome back. Your room is as you left it. A birch has come up through the wardrobe.',
      'We put fresh oil in the lobby lamps for you. The plasterers sent word from Toronto. They did not say which year.'
     ],
     evening:['Go up to the fourth landing now. The lake turns copper for ten minutes and nobody has ever asked for their money back.'],
     rain:['The roof is on the next bill of lading. Stand under the third landing if you prefer the dry.'],
     winter:['Best season for the carpet. The frost keeps the moths off it.'],
     known:['I kept the corner landing clear for you. Nobody else has the patience for the fourth flight.'],
     trouble:['Put that away, please. This is a respectable house.'],
     about:[
      'The directors spent four thousand crowns on red Wilton runner before they asked about lumber. I have never seen a better stair.',
      'A gentleman in a fur coat booked the bridal suite in July. Left a forwarding address up past the northeast ridge, under the sawdust.'
     ]
    }
   }
  ]
 },
 {
  id:'the-magistrate',size:'stop',kind:'Disputed road',on:'road',
  name:'The Magistrate',x:43480,z:-5520,yaw:2.88,r:28,
  text:'A timber bar stands across the verge with a brass plate nailed to it. A grey goose sits on the deed box, and she is in session.',
  buildings:[
   {id:'booth',type:'leanto',x:-5.5,z:-2.5,a:.25,name:'Clerk’s Shelter',paint:0x5c5346,seed:51,open:true}
  ],
  props:[
   {id:'bar',type:'fence',x:-4.5,z:4.5,to:[4.5,4.5]},
   {id:'docket',type:'table',x:0,z:1.8,a:0},
   {id:'sign',type:'sign',x:5.6,z:5,a:0,text:'TOLL ROAD · PAY THE BIRD'},
   {id:'seat',type:'bench',x:-5.2,z:1.8,a:.4},
   {id:'lantern',type:'lantern',x:-5,z:4.8,a:0},
   {type:'crates',x:-7.2,z:-4.2,a:-.3}
  ],
  paths:[
   [0,-3,0,26,1.8],
   [-5.5,-2.5,0,1.5,1.2]
  ],
  beasts:[
   {kind:'duck',x:.2,z:3.2,n:1,a:0,r:1.5}
  ],
  doings:[
   {id:'toll',do:'bribe',x:.2,z:3.2,label:'Offer trail bread to the goose',
    cost:{trailbread:1},
    short:'She eyes your empty pocket and does not move an inch.',
    lines:[
     'She takes the biscuit cleanly from your fingers and steps two paces toward the ditch. Court is adjourned.',
     'She inspects the crumb, nods once to the bailiff, and grants you right of way.'
    ],
    night:'She is asleep with one eye open. She still takes the bread.',
    winter:'She eats it off the snow without breaking stride.',
    flag:'magistrate-passed'},
   {id:'seal',do:'listen',x:0,z:4.5,label:'Inspect the brass plate on the bar',
    lines:[
     'District of Nipissing, 1889. Stamped twice in red wax. The wax has beak marks.',
     'A bailiff’s pencil note underneath: "Toll stands at one biscuit, plain. No raisins."'
    ]}
  ],
  finds:[
   {id:'deed',x:0,z:1.8,y:.85,label:'Read the framed deed',
    text:'Signed, sealed and stamped by the District of Nipissing: forty rods of gravelled road, one cedar culvert and all ditch grass pertaining thereto, bequeathed in perpetuity to Missus, grey goose, of this parish. A fresh cracker crumb rests on the wax seal.',
    give:{trailbread:1}}
  ],
  people:[
   {
    id:'munn',name:'Hector Munn',sex:'m',age:68,craft:'retired bailiff',
    looks:'faded black coat, tin spectacles, ink bottle tied to his buttonhole',temper:'solemn',
    day:[[6,'seat','keeps ledger'],[12,'docket','reads deeds'],[17,'seat','waits'],[21,'home']],
    home:'booth',
    trade:{sells:{trailbread:1},buys:{berries:2}},
    lines:{
     hello:[
      'Keep your voice down. She is hearing a boundary matter.',
      'Half a chain of the east road, willed to her by the late Judge McBride. The county clerk checked the seal twice. Nothing in the statute says a freeholder must have trousers.'
     ],
     again:[
      'She remembers your boots. That is either a clean record or an unpaid fine.',
      'She took a biscuit off a timber agent this morning and let his whole team pass. Fair is fair.'
     ],
     evening:['Court rises at dusk. She will still bite an ankle after hours, but it is unofficial.'],
     rain:['She stays out in it. Says a magistrate who comes indoors for a shower loses the respect of the ditch.'],
     winter:['She refuses to go south. Says if she leaves the road for four months the township will pave over her.'],
     known:['Go right through. She gave you the nod, which is as close to a pass as you will get.'],
     trouble:['Put that up. Contempt of court carries six pence and a bruised shin.'],
     about:[
      'If you have no biscuit, I sell plain trail bread at a crown. Do not offer her crust. She knows.',
      'A surveyor came through last week with a brass chain and tried to draw her culvert onto a map. She chased him north past Trout Lake.'
     ]
    }
   }
  ]
 },
 {
  id:'full-size-map',size:'camp',kind:'Survey camp',on:'bush',
  name:'The Full-Size Map',x:33600,z:-14440,yaw:1.59,r:36,
  text:'White cord runs in neat squares across forty metres of flat grass, pegged round flat stones and little painted flags. Mind where you put your boot. That is Corvenne.',
  buildings:[
   {id:'tent',type:'tent',x:-10,z:-4,a:.3,name:'Survey Tent',seed:61,open:true}
  ],
  props:[
   {id:'map-grid',type:'stones',x:3.5,z:2,a:0},
   {type:'stones',x:-.5,z:6.5,a:.7},
   {type:'stones',x:7.5,z:5.5,a:-.4},
   {type:'flag',x:5.8,z:-.5,a:0,colour:0x2b4e73},
   {id:'board',type:'easel',x:-5.5,z:2.5,a:.7},
   {id:'desk',type:'table',x:-6.5,z:-1.5,a:.2},
   {id:'sight',type:'telescope',x:-1.5,z:-5,a:.4},
   {id:'sign',type:'sign',x:10.5,z:10.5,a:0,text:'SCALE 1 TO 1 · WIPE FEET'},
   {type:'fence',x:-1,z:-3.5,to:[11,-3.5]},
   {type:'fence',x:11,z:-3.5,to:[11,7]},
   {type:'lantern',x:-5.5,z:5.5,a:0},
   {type:'bench',x:-9,z:3,a:.8},
   {type:'woodpile',x:-13.5,z:-6,a:.2}
  ],
  paths:[
   [14,14,-7.5,2.5,1.4],
   [-7.5,2.5,-10,-4,1.2]
  ],
  doings:[
   {id:'pace',do:'measure',x:3.5,z:2,label:'Pace a square of the map',
    feet:41,shared:true,
    lines:[
     'You pace the cord. The map now measures {feet} metres of shoreline and two inches of wet grass.',
     'Pendergast calls from the tent: "Mind the shoal by your left heel. That makes {feet} metres."'
    ],
    rain:'Your boot prints a brand-new bay into the mud. Pendergast sighs and fetches another peg.',
    winter:'Under the snow the whole grid reads flat. Pendergast disagrees loudly.'},
   {id:'glass',do:'turn',x:-1.5,z:-5,y:1.1,label:'Sight through the brass transit',
    lines:[
     'Through the crosshairs, a birch stump lines up dead on with a flat pebble six feet away.',
     'You watch a beetle cross what appears to be Sturgeon Falls.'
    ],
    night:'The crosshairs catch the North Star, which Pendergast has not yet pegged to the grass.'}
  ],
  finds:[
   {id:'fieldbook',x:-6.5,z:-1.5,y:.85,label:'Open the survey fieldbook',
    text:'Column after column of inches, pebble colours and reed heights. One page is torn across the corner, with a margin note: "Eastern culvert unmeasured. Freeholder aggressive. Carry biscuit."',
    give:{ink:1}}
  ],
  people:[
   {
    id:'pendergast',name:'Otis Pendergast',sex:'m',age:47,craft:'surveyor',
    looks:'chalk on both knees, brass chain over one shoulder, pencil behind each ear',temper:'earnest',
    day:[[6,'sight','watches horizon'],[10,'map-grid','measures pegs'],[15,'board','keeps ledger'],[19,'desk','writes notes'],[22,'home']],
    home:'tent',
    lines:{
     hello:[
      'Step left, if you would. Your heel is on the harbour mouth.',
      'Small maps are a cheat. They leave out the flat rocks, and nobody ever sank on a big rock.'
     ],
     again:[
      'I got another two feet of the north shore down since you left. Do not look at Callander yet. It is still a turnip.',
      'You came back the dry way. Good. The last fellow dragged a wet dog right across the Manitous.'
     ],
     evening:['Shadows stretch the pegs by half an inch after six. I have to stop or the lake comes out too wide.'],
     rain:['Rain is the enemy of cartography. Puddles keep turning my shoreline into bays I did not authorize.'],
     winter:['Snow makes the whole lake look flat. It is not flat. I have the soundings in a tin.'],
     known:['You know where the deep water is now. Walk along the north cord and you will not knock a single shoal.'],
     trouble:['Easy with that. One stray boot and I lose a week of reeds.'],
     about:[
      'At forty metres a summer I should reach the French River in two hundred and twelve years. I am eating less salt.',
      'I asked the Weather Office down the road for a dry fortnight. They sent me a lovely report on last Tuesday.'
     ]
    }
   }
  ]
 },
 {
  id:'hatch-and-dispatch',size:'cluster',kind:'Shared shop',on:'road',
  name:'Hatch and Dispatch',x:42600,z:10480,yaw:1.55,r:30,
  text:'One neat clapboard shop, one porch bell and a painted board split down the middle: pale blue on the left, black varnish on the right.',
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
     'One crisp chime. A curtain twitches upstairs and a kettle goes straight onto the hob.',
     'Agnes calls from the back room: "Clean towels are on the chair. Sit down before you faint."'
    ],
    night:'A lamp flares behind the left pane before the echo dies.',
    winter:'Agnes cracks the door in her shawl. "If it is twins, bring in two sticks of birch."',
    flag:'rang-hatch'},
   {id:'ring-two',do:'ring',x:1.8,z:4.4,y:1.1,label:'Ring twice (Walter, Undertaker)',
    lines:[
     'Two slow chimes. Walter steps onto the porch with his cedar rule and looks you up and down politely.',
     'Two measured notes. From inside comes the steady hiss of a smoothing plane, then silence.'
    ],
    night:'Walter’s voice through the shutter: "Morning will do just as well, friend."',
    again:'Walter peeks out. "Still breathing? Splendid. Tea is in the pot."',
    flag:'rang-dispatch'},
   {id:'ring-three',do:'ring',x:0,z:4.8,y:1.1,label:'Ring three times',
    lines:[
     'Three hasty chimes. Neither door opens. A hand slides a chalk slate through the slot: CALLANDER IS NORTH.',
     'Three chimes. Both curtains stay drawn. Somebody inside turns the kettle down.'
    ]}
  ],
  finds:[
   {id:'bell-note',x:-4.8,z:4.8,y:.55,label:'Read the brass plate beside the bench',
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
      'One ring for me, two for Walter. If you rang three times you are only asking the way to Callander, and neither of us comes out.',
      'We share the stove and we share the roof. Half the county runs down the lane before they know which of us they want.'
     ],
     again:[
      'Still in one piece. Good. Walter was eyeing your shoulders last time.',
      'Come in out of the dust. Kettle is always on. In my trade you learn not to wait for it.'
     ],
     evening:['Never yet met a baby that respected suppertime. Keep the lantern trimmed.'],
     rain:['Mud slows the wagon, never the work. Leave your wet boots on the step.'],
     winter:['January is my busy month. Nine months after the ice goes out and the men come home from the bush.'],
     known:['You do not even touch the bell any more. Straight to the teapot.'],
     trouble:['Put that away. I brought half this township into the world and I am not letting you shorten the tally.'],
     about:[
      'Walter is the quietest brother a woman could ask for. Never slams a door, and he cuts a very tidy cradle when trade is slow.',
      'They say a woman in white walks the north road at noon sharp. Never mind her. She missed her own clock.'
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
      'People think it is an odd arrangement. It is simply tidy bookkeeping. Agnes enters them on the left page and I close the column on the right.'
     ],
     again:[
      'Looking very well. No hurry on my account.',
      'I sharpened the plane this morning. Pine from the east ridge cuts like butter.'
     ],
     evening:['Quiet hour on the highway. Best time to check a joint in cedar.'],
     rain:['Rain swells a lid if you do not leave a hair of room. Agnes says the same about boots.'],
     winter:['Ground freezes hard up here. Folks wait till April if they have any consideration.'],
     known:['Good to see you on your own two feet again. Always a pleasure.'],
     trouble:['Please do not start a fuss on the porch. It looks grasping on my part.'],
     about:[
      'I built three rows of cedar benches for an open-air theatre in the woods up north. Left the third row, end seat extra wide, on the manager’s strict orders.',
      'Agnes borrowed my best black ribbon for a christening bonnet last Tuesday. Nobody noticed.'
     ]
    }
   }
  ]
 },
 {
  id:'eastwater',size:'stop',kind:'Highland pond',on:'shore',
  name:'Eastwater',x:40600,z:-13100,yaw:1.57,r:22,
  text:'Two tall spruces frame a quiet highland pond. There is one bench on the bank, facing east.',
  buildings:[],
  props:[
   {id:'bench',type:'bench',x:0,z:11.8,a:0},
   {id:'stones',type:'stones',x:-5.5,z:9.5,a:.4},
   {id:'boat',type:'canoe',x:5.5,z:12.5,a:-.5}
  ],
  paths:[
   [0,-16,0,11.8,1.1]
  ],
  people:[],
  finds:[]
 }
]
