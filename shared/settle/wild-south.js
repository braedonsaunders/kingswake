// Wild places south of Lake Nipissing, in the French River country and out on the water.
// First five places for tone review; the rest follow once tone and docs/wonders.md are settled.

export default [
 {id:'inland-light',size:'cluster',kind:'Inland lighthouse',on:'bush',
  name:'The Inland Light',x:7250,z:8000,yaw:3.14,r:42,
  text:'A white tower stands above the pines, three kilometres from the water. The lamp is turning.',
  buildings:[
   {id:'tower',type:'lookout',custom:'inland-lighthouse',x:0,z:-4,a:0,w:4.2,d:4.2,h:13.5,name:'South Ridge Light',paint:0xefeae0,seed:11},
   {id:'keeper-house',type:'cabin',x:-9,z:2,a:.35,name:'Keeper’s Quarters',paint:0xe8e2d5,seed:12,open:true},
   {id:'oil-shed',type:'hut',x:8,z:3,a:-.3,name:'Oil House',paint:0x8c342b,seed:13}
  ],
  props:[
   {id:'sign',type:'sign',x:-3.5,z:12,a:.1,text:'SOUTH RIDGE LIGHT\n19 YEARS · NO WRECKS'},
   {id:'telescope',type:'telescope',x:3.2,z:6.5,a:0},
   {id:'bell-post',type:'lantern',x:3.6,z:9.8,a:0},
   {id:'oil-barrels',type:'barrels',x:6.5,z:7,a:.2},
   {id:'wood',type:'woodpile',x:-12,z:-3,a:1.4},
   {id:'bench',type:'bench',x:-4.5,z:7.5,a:.2},
   {id:'flag',type:'flag',x:9.5,z:-5,a:0,colour:0x9e3228},
   {type:'washing',x:-12,z:6,a:.4}
  ],
  paths:[[0,20,0,4,1.6],[0,4,-9,6,1.3],[0,4,8,6,1.3],[0,4,0,-1,1.3]],
  finds:[
   {id:'logbook',x:-9,z:2,y:.85,label:'Read the wreck ledger',
    text:'Nineteen pages, ruled in red ink. Every line reads: Clear. No vessels lost. On the back page, in pencil: One deer, looked confused, went east. Two tins of oil sit beneath the desk.',
    give:{oil:2}}
  ],
  people:[
   {id:'martin',name:'Martin Oakes',sex:'m',age:61,trade:'lighthouse keeper',
    looks:'waxed oilskin coat in dry weather, brass buttons, soot on his thumbs',temper:'proud',
    day:[[6,'oil-barrels','checks oil'],[9,'telescope','scans treeline'],[13,'keeper-house','writes log'],[17,'tower','trims wick'],[21,'keeper-house','keeps watch']],
    home:'keeper-house',
    lines:{
     hello:[
      'Mind the roots. People come up here looking at the lamp and walk straight into a spruce.',
      'Nineteen years last Tuesday. Not one steamer on the rocks. Not a skiff. Not a canoe.',
      'Yes, the lake is north. The contractor held the chart upside down in Ottawa, and Ottawa does not retract a contract.'
     ],
     again:[
      'Still no wrecks. I thought I heard a keel on Friday, but it was a porcupine in the oil shed.',
      'The inspector came through in May. Said the brass was spotless. Did not mention the trees.'
     ],
     evening:[
      'Stand by the glass when it gets dark. You can see our beam from the south bay, if you climb the mast.'
     ],
     rain:[
      'Good fog tonight. I have the bell oiled. A man on a timber ridge needs warning as much as a man on a shoal.'
     ],
     winter:[
      'The lake is frozen solid, so the department cuts my coal by half. I burn pine knots and keep turning.'
     ],
     known:[
      'Come up. The lens is clean and the stove is drawing. You may ring the bell once, if you mean it.'
     ],
     trouble:[
      'There is a bar out in the middle of the lake that hums when the west wind blows. Sailors steer by it instead of me.',
      'And somebody put a whole steamer in the pines west of here and never asked for a light.'
     ],
     about:[
      'My cousin keeps the light at the narrows. Three wrecks since ninety-one. I send him my annual report in a nice envelope.',
      'Coal oil comes up by mule, four tins at a time. The mule is the only creature in this township who knows where the water actually is.'
     ]
    }}
  ],
  doings:[
   {id:'watch-beam',kind:'climb',at:'tower',label:'Climb to the lantern gallery',
    day:'Miles of pine canopy, and three kilometres north a thin silver strip of Lake Nipissing.',
    night:'The warm beam sweeps across the treetops. Far north, a tiny white glint answers off the south bay.',
    again:'Martin has chalked your name on the gallery rail under Competent Watch.'},
   {id:'ring-fogbell',kind:'knock',at:'bell-post',label:'Strike the fog bell',
    day:'A deep brass note rolls through the spruce woods. Two crows answer from the next ridge.',
    rain:'Martin calls from the doorway: “Good stroke. Three seconds between them, please.”',
    again:'The bell rings out clear. Down in the alders, nothing runs aground.'}
  ]
 },

 {id:'mary-bright',size:'cluster',kind:'Grounded steamer',on:'bush',
  name:'The Mary Bright',x:-7000,z:9500,yaw:.6,r:44,
  text:'A wooden steamer sits upright among the red pines, four hundred metres from the river. Smoke rises from her funnel.',
  buildings:[
   {id:'hull',type:'bunkhouse',custom:'mary-bright-hull',x:0,z:-2,a:0,w:6.2,d:12.6,h:3.2,porch:1.4,name:'S.S. Mary Bright',paint:0xded8cc,seed:21,open:true},
   {id:'coal-shed',type:'hut',x:10,z:4,a:-.4,name:'Bunker Shed',paint:0x4a433c,seed:22}
  ],
  props:[
   {id:'ship-bell',type:'lantern',x:4.4,z:6.8,a:0},
   {id:'anchor',type:'stones',custom:'mary-bright-anchor',x:-5.6,z:7.2,a:.3},
   {id:'wheelhouse-sign',type:'sign',x:-4.2,z:12.5,a:.15,text:'S.S. MARY BRIGHT\nSAILS AT HIGH WATER'},
   {id:'stack-wood',type:'woodpile',x:9.5,z:-2,a:1.5},
   {id:'galley-fire',type:'kettle',x:-8.5,z:3.5,a:0},
   {id:'casks',type:'barrels',x:7.5,z:7.5,a:.2},
   {id:'bench',type:'bench',x:-7.5,z:7.5,a:.5},
   {id:'flag',type:'flag',x:0,z:-10.2,a:0,colour:0x2b4e73}
  ],
  paths:[[0,20,0,7,1.8],[0,7,-8,7,1.3],[0,7,8,6,1.3],[0,7,0,4,1.6]],
  finds:[
   {id:'articles',x:0,z:-2,y:.9,label:'Read the ship’s log',
    text:'Daily entries in neat copperplate. Wind, sky, squirrels sighted on the bowsprit, depth under keel: minus fifty-four feet. A folded bolt of good sailcloth sits beside the desk.',
    give:{cloth:2}}
  ],
  people:[
   {id:'owen',name:'Owen Pringle',sex:'m',age:63,trade:'steamer captain',
    looks:'blue serge coat, salt-stiff cap, brass dividers in his breast pocket',temper:'steady',
    day:[[6,'ship-bell','calls watch'],[8,'hull','keeps bridge'],[14,'anchor','checks cable'],[18,'galley-fire','takes supper'],[20,'hull','keeps night watch']],
    home:'hull',
    lines:{
     hello:[
      'Step up the plank, not over the rail. Paint is still soft on the starboard gunwale.',
      'Spring of eighty-eight brought her in over the cedar flats. Water went down on a Thursday. We were having pie.',
      'She is sound in every rib. When the lake comes back up sixteen metres, we will not be caught with cold boilers.'
     ],
     again:[
      'Sounded the bilge at six. Dry as a hymnbook. That is a good sign in a vessel.',
      'A man came through last autumn and offered forty crowns for the brass. I showed him the plank.'
     ],
     evening:[
      'Lanterns are up. The light on the ridge east of here keeps answering our whistle, which I take as a courtesy.'
     ],
     rain:[
      'Hear that on the deck? Half an inch in the bucket already. Tell Mr. Craddock to check the draft marks.'
     ],
     winter:[
      'Two feet of snow under the keel. Best winter berth on the French River. No ice crush at all.'
     ],
     known:[
      'Your name is still on the articles. If you are looking for a watch, the glass is on the rail.'
     ],
     trouble:[
      'We are short a deckhand for the four-to-eight. Mostly it is sweeping pine needles off the foredeck and logging the wind.',
      'Somebody is lighting little lamps down in the river channel after dark. No proper buoy chart shows them.'
     ],
     about:[
      'Forty-two feet on the waterline, six-inch cylinder, oak knees from Parry Sound. She carried flour and mail before the flood.',
      'The owners stopped sending wages in ninety-two. We hold a lien on the timber, and the timber is mostly spruce.'
     ]
    }},
   {id:'ira',name:'Ira Craddock',sex:'m',age:47,craft:'first engineer',
    looks:'oil-stained singlet, brass oilcan on a lanyard, grey muttonchops',temper:'dry',
    day:[[6,'stack-wood','splits boiler wood'],[10,'galley-fire','boils tea'],[12,'hull','oils engine'],[16,'ship-bell','strikes bells'],[22,'hull','sleeps']],
    home:'hull',
    trade:{sells:{oil:3,cloth:4,wood:2},buys:{ore:4,tools:5}},
    lines:{
     hello:[
      'Four pounds of steam, just to keep the packing supple. Do not touch the whistle cord unless you mean to depart.',
      'People ask why I grease a shaft in the middle of the woods. Have you ever tried to free a rusted eccentric during a flood?'
     ],
     again:[
      'The squirrels got into the coal bunker again. I have logged them as stowaways.',
      'Needle-sweep is at four bells. Brooms are aft of the funnel.'
     ],
     evening:[
      'Banked her down to a whisper. You can hear the crickets through the condenser pipe.'
     ],
     rain:[
      'Captain has his boots on. Every wet Tuesday he thinks we are floating by noon.'
     ],
     winter:[
      'Drained every cock in October. Frost splits cast iron faster than a reef.'
     ],
     known:[
      'Good hand with a broom, you are. Come aboard when you want hot tea.'
     ],
     trouble:[
      'That drift of canoes down the river never hails us. No manners on the water anymore.'
     ],
     about:[
      'Nine years on the Ottawa boats before this. Never had a cleaner hull. Not a barnacle on her.'
     ]
    }}
  ],
  doings:[
   {id:'sign-watch',kind:'sign-on',at:'hull',label:'Sign the ship’s articles',
    first:'Captain Pringle hands you a broom and a pencil. You sweep pine needles off the foredeck and log the wind: light, southwest, no shoals sighted.',
    again:'Pringle promotes you to Bosun of the Pines and chalks your watch on the bulkhead. The kettle is already on.',
    rain:'You check the draft marks on the stem. Sixteen metres short of floating, but holding steady.'},
   {id:'strike-bells',kind:'knock',at:'ship-bell',label:'Strike the ship’s bell',
    day:'Four crisp strokes carry through the red pines. Nobody hails back.',
    rain:'Ira pokes his head out of the hatch: “Are we afloat yet?”',
    night:'The bell answers itself off the ridge. Somewhere east, the inland light blinks once.'}
  ]
 },

 {id:'pine-ballroom',size:'stop',kind:'Woodland dance floor',on:'bush',
  name:'The Ballroom',x:3000,z:11250,yaw:0,r:40,
  text:'Four tall pines hold a brass chandelier above a laid maple floor. An upright piano waits at the edge of the clearing.',
  buildings:[
   {id:'floor',type:'bandstand',custom:'pine-ballroom-floor',x:0,z:0,a:0,w:9.2,d:9.2,h:4.2,name:'The Pines Floor',paint:0x8c6844,seed:31,open:true},
   {id:'shed',type:'hut',x:-11,z:-8,a:.3,name:'Instrument Shed',paint:0x5b4a3a,seed:32}
  ],
  props:[
   {id:'piano',type:'piano',x:0,z:-6.2,a:0},
   {id:'post-nw',type:'lantern',x:-5.8,z:-5.8,a:0},
   {id:'post-ne',type:'lantern',x:5.8,z:-5.8,a:0},
   {id:'post-sw',type:'lantern',x:-5.8,z:5.8,a:0},
   {id:'post-se',type:'lantern',x:5.8,z:5.8,a:0},
   {id:'coat-bench',type:'bench',x:-7.6,z:1.5,a:1.57},
   {id:'punch-table',type:'table',x:7.8,z:1.2,a:-1.57},
   {id:'sign',type:'sign',x:-4.5,z:10.5,a:.1,text:'CLEAR NIGHTS ONLY\nBOOTS WIPED'}
  ],
  paths:[[0,20,0,5.5,1.8],[-7.6,1.5,7.8,1.2,1.2]],
  finds:[
   {id:'card',x:0,z:-5.6,y:1.2,label:'Read the card on the piano',
    text:'A dance card tied with faded ribbon. Four waltzes, two reels, and at the bottom: Partner needed for the eighth place. Clean boots. Two wax candles wait beside the keys.',
    give:{oil:1}}
  ],
  people:[
   {id:'beatrice',name:'Beatrice Cowl',sex:'f',age:54,trade:'dance mistress',nightOnly:true,
    looks:'pressed dark wool skirt, white gloves, hair pinned high with cedar combs',temper:'dry',
    day:[[6,'shed','keeps floor'],[19,'piano','tunes keys'],[20,'floor','calls sets'],[23,'floor','dances']],
    home:'shed',
    lines:{
     hello:[
      'Good evening. Wipe your boots on the birch mat, please. Pine pitch ruins a maple floor.',
      'We are seven tonight. We were seven last Tuesday. You cannot dance a square with seven unless somebody holds a broom, and Mr. Finlay will not hold a broom again.'
     ],
     again:[
      'You came back with cleaner boots. Third set starts when the moon clears that hemlock.',
      'No, we do not move indoors. A roof keeps the moths out, and it keeps the air out too.'
     ],
     evening:[
      'Lamps are lit. Take a place on the east side, if you know a left-hand star. If you do not, stand still and we will go round you.'
     ],
     rain:[
      'Canvas is over the piano. Come back when the sky clears. A wet waltz is only mud with music.'
     ],
     winter:[
      'We shovel the floor at four and sprinkle dry sawdust. Cold boots turn better than warm ones.'
     ],
     known:[
      'There you are. We held the eighth place. Even Mr. Finlay looks relieved.'
     ],
     trouble:[
      'The boy who tuned our piano walked south to a gorge and shouted a scale into it. He went back the next day to hear if he was flat.'
     ],
     about:[
      'A lumber clerk built the floor for his sister’s wedding in ninety-three. The groom missed the steamer. The floor stayed.',
      'Somebody hung the brass lamp from four pines three summers later. Nobody has ever admitted to it, and everybody brings oil.'
     ]
    }},
   {id:'malcolm',name:'Malcolm Finlay',sex:'m',age:58,trade:'fiddler',nightOnly:true,
    looks:'rosin dust on his lapel, spectacles mended with wire, polished Sunday boots',temper:'quiet',
    day:[[6,'shed','rests'],[19,'coat-bench','rosins bow'],[20,'floor','fiddles'],[23,'floor','fiddles']],
    home:'shed',
    lines:{
     hello:[
      'A-string hates the dew. Give it three bars and it settles.',
      'I have played for weddings, wakes and barn-raisings. This is the only room where an owl keeps time.'
     ],
     again:[
      'Same floor, fresher candles. You are lighter on your feet than the surveyor from Pinefast.'
     ],
     evening:[
      'Wait till the chandelier stops swaying. That is when the music carries down the valley.'
     ],
     rain:[
      'No fiddle goes out in rain. Glue lets go and you are left holding a wet spoon.'
     ],
     winter:[
      'Fingerless mitts and a fast reel. Slow airs freeze the knuckles.'
     ],
     known:[
      'Name a tune. If I do not know it, I will play one that is close enough that nobody stops.'
     ],
     trouble:[
      'We had a partner from Red Kilns once, but he danced into a cedar stump on the way home and blamed the cider.'
     ],
     about:[
      'Four pines, one chain each. The trees grow half an inch a year, so the lamp is a foot higher than it was in ninety-six.'
     ]
    }}
  ],
  doings:[
   {id:'dance-set',kind:'dance',at:'floor',label:'Take the eighth place',
    day:'The floor is empty and warm with sun. Your boots tap once on the maple planks and a jay scolds from the pines.',
    night:'The fiddle lifts, the chandelier turns slowly overhead, and for four minutes the square has all eight.',
    rain:'Rain drums on the bare maple. The piano sits wrapped in grey canvas.',
    again:'Malcolm plays a faster reel this time. Across the square, Beatrice nods once.'},
   {id:'play-piano',kind:'sit',at:'piano',label:'Try the piano',
    day:'One warm chord rings into the quiet bush. B-flat sticks, then lifts by itself.',
    night:'Beatrice calls from the floor: “B-flat is stuck again. Play round it.”'}
  ]
 },

 {id:'slow-echo',size:'stop',kind:'Echoing gorge',on:'bush',
  name:'The Slow Echo',x:-3900,z:14000,yaw:0,r:34,
  text:'A long ridge rises straight out of the brush. A painted post stands at the foot of the slope, facing the rock.',
  buildings:[
   {id:'shelter',type:'leanto',x:-9.5,z:1.5,a:1.8,name:'Listening Shelter',paint:0x665442,seed:41}
  ],
  props:[
   {id:'echo-post',type:'sign',x:0,z:4.5,a:3.14,text:'SHOUT HERE\nRETURN TOMORROW'},
   {id:'horn-rock',type:'stones',custom:'slow-echo-horn',x:2.8,z:3.5,a:0},
   {id:'wait-bench',type:'bench',x:-3.8,z:1.2,a:.35},
   {id:'cairn-lantern',type:'lantern',x:-4.8,z:5.5,a:0}
  ],
  paths:[[0,-14,0,4.5,1.5],[0,4.5,-3.8,1.2,1.1],[-3.8,1.2,-7.2,1.5,1.1]],
  finds:[
   {id:'slate',x:2.8,z:3.5,y:.85,label:'Read the chalked times',
    text:'A flat stone scratched with hours. 8:10, Halloo. 11:40, Where is the kettle. 3:15, Tell Mrs. Amory he is asleep again. A silver crown sits weighted under a pebble.',
    give:{gold:1}}
  ],
  people:[
   {id:'hector',name:'Hector Munn',sex:'m',age:49,trade:'echo keeper',
    looks:'woollen muffler, brass pocket watch open in his palm, one ear turned to the rock',temper:'patient',
    day:[[6,'wait-bench','listens'],[12,'shelter','eats'],[14,'wait-bench','times echoes'],[20,'shelter','rests']],
    home:'shelter',
    lines:{
     hello:[
      'Shh. Quarter past. If the surveyor from Red Kilns is on time, he is about to call his dog.',
      'Takes twenty-four hours, give or take a damp wind. Stand by the post if you want to leave one for tomorrow.'
     ],
     again:[
      'Yours came back at noon. Sounded better from the cliff than it did from you.',
      'I shouted a question on Thursday and forgot what it was by Friday. The rock answered Yes, which has bothered me since.'
     ],
     evening:[
      'Quiet hour now. Nobody comes out here after supper except owls, and owls say the same thing every night anyway.'
     ],
     rain:[
      'Rain slows it by twenty minutes. Wet granite holds a word longer.'
     ],
     winter:[
      'Cleanest echo of the year in January. Heard a man sneeze from three days back.'
     ],
     known:[
      'There is a fellow up at the pines who plays the piano too loud. Half his waltzes end up in this wall a day late.'
     ],
     trouble:[
      'Somebody shouted a very long recipe for turnip soup on Monday. Took the cliff four minutes to be rid of it.'
     ],
     about:[
      'I do not know why it is slow. I timed it with a watch and a tin pan. Twenty-three hours and fifty-eight minutes.'
     ]
    }}
  ],
  doings:[
   {id:'shout-cliff',kind:'shout',at:'echo-post',label:'Shout at the cliff',
    memory:'lake',
    first:'Nothing answers. Then, out of the grey rock, comes yesterday’s voice: “HAS ANYBODY SEEN A COW SWIMMING EAST?”',
    again:'Your own shout from yesterday rolls cleanly back down the scree, just as Hector checks his watch.',
    rain:'The rock waits a breath longer in the wet, then hands back a distant piano chord in G.'},
   {id:'listen-bench',kind:'listen',at:'wait-bench',label:'Sit and listen to the rock',
    day:'A faint voice drifts off the ledge, a day old: “THREE HOURS FOR A KETTLE.”',
    evening:'Only wind in the cedar roots, and somewhere behind it a fiddle finishing a reel from last night.'}
  ]
 },

 {id:'black-pool',size:'stop',kind:'Still water',on:'shore',
  name:'Black Pool',x:-7900,z:10100,yaw:3.14,r:30,
  text:'Dark water under the cedars. A cedar bench on the rock.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:6,a:0},
   {id:'rock',type:'stones',x:-5.5,z:4.5,a:.4},
   {id:'landing-canoe',type:'canoe',x:7.8,z:10.5,a:-.65}
  ],
  paths:[[-14,0,0,0,1.2],[0,0,0,16,1.2]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-pool',kind:'sit',at:'seat',label:'Sit on the bench',
    day:'The water is dark as tea. A cedar bough dips and lifts.',
    evening:'A loon calls from the far bend. The water holds the last light.',
    rain:'Rings widen and cross on the black glass.',
    winter:'The channel keeps a dark seam open along the ledge.',
    again:'Still here. Nothing has moved except the shadow of the pine.'}
  ]
 }
]
