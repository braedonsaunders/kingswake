// Wild places south of Lake Nipissing, in the French River country and out on the water.

export default [
 {id:'inland-light',size:'cluster',kind:'Inland lighthouse',on:'bush',
  name:'The Inland Light',x:7350,z:8000,yaw:3.14,r:42,
  sight:[[0,26,12]],
  text:'A white tower stands above the pines, three kilometres from the water. The lamp is turning.',
  buildings:[
   {id:'keeper-house',type:'cabin',x:-9.5,z:2,a:.35,name:'Keeper’s Quarters',paint:0xe8e2d5,seed:12,open:true},
   {id:'oil-shed',type:'hut',x:8.5,z:3,a:-.3,name:'Oil House',paint:0x8c342b,seed:13}
  ],
  props:[
   {id:'tower',type:'sign',custom:'inland-light',x:0,z:-4,a:0},
   {id:'sign',type:'sign',x:-3.8,z:12.5,a:.1,text:'SOUTH RIDGE LIGHT\n19 YEARS · NO WRECKS'},
   {id:'telescope',type:'telescope',x:3.4,z:6.5,a:0},
   {id:'bell-post',type:'lantern',x:3.8,z:9.8,a:0},
   {id:'oil-barrels',type:'barrels',x:6.8,z:7.2,a:.2},
   {id:'wood',type:'woodpile',x:-12,z:-3,a:1.4},
   {id:'bench',type:'bench',x:-4.8,z:7.5,a:.2},
   {id:'flag',type:'flag',x:9.5,z:-5,a:0,colour:0x9e3228},
   {type:'washing',x:-12,z:6,a:.4}
  ],
  paths:[[0,22,0,-.1,1.6],[0,4,-9.5,6,1.3],[0,4,8.5,6,1.3]],
  finds:[
   {id:'logbook',x:-9.5,z:2,y:.85,label:'Read the wreck ledger',
    text:'Nineteen pages, ruled in red ink. Every line reads: Clear. No vessels lost. On the back page, in pencil: One deer, looked confused, went east. Two tins of oil sit beneath the desk.',
    give:{oil:2}}
  ],
  people:[
   {id:'martin',name:'Martin Oakes',sex:'m',age:61,trade:'lighthouse keeper',
    looks:'waxed oilskin coat in dry weather, brass buttons, soot on his thumbs',temper:'proud',
    day:[[6,'oil-barrels','checks oil'],[9,'telescope','scans treeline'],[13,'keeper-house','writes log'],[17,[0,1.2],'trims wick'],[21,'keeper-house','keeps watch']],
    home:'keeper-house',
    lines:{
     hello:[
      'Nineteen years last Tuesday. Not one steamer on the rocks. Not a skiff, not a canoe.',
      'Mind the spruce roots on the north side of the path. People come up looking at the glass and forget their feet.',
      'Yes, the lake is north. The contractor held the chart upside down in Ottawa, and Ottawa does not retract a contract.'
     ],
     again:[
      'Morning. I swept the stairs at six and wiped the prisms before the sun hit them. Still no wrecks to report.',
      'The inspector came through in May, checked my brass, checked the wicks, signed the form in triplicate and went back down the hill.'
     ],
     evening:[
      'Climb up once dusk settles. On a clear evening you can catch the glint off South Bay through the gap in the white pines.'
     ],
     rain:[
      'Good thick fog coming up from the swamp. I oiled the bell striker at noon so it carries past the ridge.'
     ],
     winter:[
      'The department halves my coal once the lake freezes, so I split dry pine knots in October and keep the clockwork warm.'
     ],
     known:[
      'Step up to the gallery if you like. I left the brass shutter unlatched on the west side.'
     ],
     trouble:[
      'There is a sandbar out on the lake that hums in a west wind, and half the timber boats steer by that instead of a proper light.',
      'And somebody grounded a whole steamer in the pines west of here and never filed a notice.'
     ],
     about:[
      'My cousin keeps the light at the narrows. Three wrecks since ninety-one. I post him my annual report every December.',
      'Coal oil comes up by mule, four tins at a time, and the mule walks straight up without a lead rope.'
     ]
    }}
  ],
  doings:[
   {id:'ascend',label:'Climb to the lantern gallery',
    lines:['Miles of pine canopy, and three kilometres north a thin silver strip of Lake Nipissing.'],
    night:['The warm beam sweeps across the treetops. Far north, a tiny white glint answers off the south bay.'],
    again:['Martin has chalked your name on the gallery rail under Competent Watch.'],
    flag:'inland-watch',heard:'mary-bright'},
   {id:'flash-shutter',do:'light',x:0,z:-1.6,y:20,label:'Flash the brass shutter west',
    needs:'inland-watch',shut:'Climb up on watch first. Martin only trusts the shutter to hands on the rail.',
    lines:['Three warm blinks carry over the treetops toward the French River. Far in the dark woods, a steamer whistle answers once.'],
    again:['You send a slow single flash west. A faint puff of white lifts above the distant pines.']},
   {id:'ring-fogbell',do:'ring',x:3.8,z:9.8,label:'Strike the fog bell',
    lines:['A deep brass note rolls through the spruce woods. Two crows answer from the next ridge.'],
    rain:['Martin calls from the doorway: “Good stroke. Three seconds between them, please.”'],
    again:['The bell rings out clear across the cedar swamp.']}
  ]
 },

 {id:'mary-bright',size:'cluster',kind:'Grounded steamer',on:'bush',
  name:'The Mary Bright',x:-7000,z:9500,yaw:.6,r:44,
  sight:[[0,26,16]],
  text:'A wooden steamer sits upright among the red pines, four hundred metres from the river. Smoke rises from her funnel.',
  buildings:[
   {id:'coal-shed',type:'hut',x:15,z:4.5,a:-.4,name:'Bunker Shed',paint:0x4a433c,seed:22}
  ],
  props:[
   {id:'hull',type:'sign',custom:'mary-bright',x:0,z:-2,a:-1.5708},
   {id:'gangplank-crates',type:'crates',x:4.4,z:4.8,a:.2},
   {id:'ship-bell',type:'lantern',x:-4.8,z:4.8,a:0},
   {id:'anchor',type:'stones',x:-9.8,z:2.5,a:.3},
   {id:'wheelhouse-sign',type:'sign',x:-6.2,z:11.5,a:.15,text:'S.S. MARY BRIGHT\nSAILS AT HIGH WATER'},
   {id:'stack-wood',type:'woodpile',x:12.2,z:-2.2,a:1.5},
   {id:'galley-fire',type:'kettle',x:8.8,z:4.2,a:0},
   {id:'casks',type:'barrels',x:9.4,z:8.2,a:.2},
   {id:'bench',type:'bench',x:-7.8,z:7.2,a:.5}
  ],
  paths:[[0,22,0,1.5,1.8],[0,6.5,-7.5,6.5,1.3],[0,6.5,8.8,4.8,1.3],[8.8,4.8,13.5,5.5,1.2]],
  finds:[
   {id:'articles',x:4.4,z:4.8,y:.95,label:'Read the ship’s log',
    text:'Daily entries in neat copperplate. Wind, sky, squirrels sighted on the bowsprit, depth under keel: minus fifty-four feet. A folded bolt of good sailcloth sits beside the desk.',
    give:{cloth:2}}
  ],
  people:[
   {id:'owen',name:'Owen Pringle',sex:'m',age:63,trade:'steamer captain',
    looks:'blue serge coat, salt-stiff cap, brass dividers in his breast pocket',temper:'worried',
    day:[[6,'ship-bell','calls watch'],[8,[2.2,2.8],'keeps bridge'],[14,'anchor','checks cable'],[18,'galley-fire','takes supper'],[20,[2.2,2.8],'keeps night watch']],
    lines:{
     hello:[
      'Careful on the ladder, please. The starboard rail is still tacky from yesterday’s varnish, and I cannot afford another tin if somebody smudges it.',
      'Did the water look any higher to you down by the narrows? Spring of eighty-eight brought us over the cedar flats on a Thursday, and it could rise again just as fast.',
      'She is sound in every rib. My worry is being caught with cold boilers when the lake comes back up sixteen metres.'
     ],
     again:[
      'I sounded the bilge at six and found it dry, which ought to cheer a man, though dry oak shrinks if you do not keep an eye on the caulking.',
      'Did you see a surveyor on the trail? A fellow came by in autumn asking about timber liens and I have not slept properly since.'
     ],
     evening:[
      'Lanterns are up. I keep watching that light on the ridge east of here, in case it is signalling a change in the bar.'
     ],
     rain:[
      'Half an inch in the deck bucket already. Would you tell Mr. Craddock to check the draft marks before the rain lets up?'
     ],
     winter:[
      'Two feet of snow under the keel, and no ice crush at all, though I still wake up at three listening for a seam to crack.'
     ],
     known:[
      'Your name is on the articles now. If you go up on the foredeck, you have my leave to test the whistle cord.'
     ],
     trouble:[
      'We are short a deckhand for the four-to-eight watch, and the pine needles clog the scuppers faster than one man can sweep.',
      'Somebody keeps floating little lamps down the river channel after dark without a proper buoy notice.'
     ],
     about:[
      'Forty-two feet on the waterline, six-inch cylinder, oak knees from Parry Sound. She carried flour and mail before the flood.',
      'The owners stopped sending wages in ninety-two, so we hold a lien on the hull and wait for high water.'
     ]
    }},
   {id:'ira',name:'Ira Craddock',sex:'m',age:47,craft:'first engineer',
    looks:'oil-stained singlet, brass oilcan on a lanyard, grey muttonchops',temper:'talkative',
    day:[[6,'stack-wood','splits boiler wood'],[10,'galley-fire','boils tea'],[12,[-2.2,2.8],'oils engine'],[16,'ship-bell','strikes bells'],[22,'coal-shed','sleeps']],
    trade:{sells:{oil:3,cloth:4,wood:2},buys:{ore:4,tools:5}},
    lines:{
     hello:[
      'Four pounds of steam, just enough to keep the gland packing supple, because once hemp packing dries out you have to draw the whole stuffing box, and my brother-in-law tried that on the Mattawa packet in eighty-four and dropped the brass nut into the bilge, which reminds me, did you want tea?',
      'People always ask why I grease an eccentric in the bush, and I tell them about the flood on the Ottawa when three tugs seized solid before they could turn over a single stroke.'
     ],
     again:[
      'The red squirrels got into the bunker again and hid half a bushel of cones behind the grate bars, which actually burn quite hot once you clear the ashpan, though the captain does not care for the smell.',
      'Needle-sweep is at four bells. Brooms are aft of the funnel, right next to the tallow bucket.'
     ],
     evening:[
      'Banked her down to a whisper for the night. Sit by the hatch and you can hear the crickets ringing up through the condenser pipe.'
     ],
     rain:[
      'Captain put his rubber boots on at breakfast. Every wet Tuesday he stands by the stem with a notebook hoping the puddles will join up.'
     ],
     winter:[
      'I drained every petcock in October and blew the gauge glass clear with a hand bellows so frost cannot touch the cast iron.'
     ],
     known:[
      'Good hand with a broom, you are. Come aboard whenever the kettle is singing.'
     ],
     trouble:[
      'Half the canoes going down the French never hail us anymore. Used to be a man lifted his paddle when passing a steamer.'
     ],
     about:[
      'Nine years on the Ottawa boats before this, and two on the Georgian Bay mail run, though I lost my good wrench off Killarney and never found another one with the right jaw.'
     ]
    }}
  ],
  doings:[
   {id:'watch',label:'Sign the ship’s articles',
    lines:['Captain Pringle hands you a broom and a pencil. You sweep pine needles off the foredeck and log the wind: light, southwest, no shoals sighted.'],
    again:['Pringle chalks your name under Bosun on the bulkhead. The galley kettle is already on.'],
    rain:['You check the draft marks on the stem. Sixteen metres short of floating, but holding steady.'],
    flag:'bright-bosun'},
   {id:'pull-whistle',do:'call',x:-3.2,z:-3.2,y:2.8,sound:'bell-ship',label:'Pull the steamer whistle',
    needs:'bright-bosun',shut:'Captain Pringle catches your sleeve. Only signed hands pull the whistle cord.',
    lines:['A low brass blast shakes the needles off the red pines. Half a minute later, a thin flicker answers from the ridge to the east.'],
    again:['One long blast and two short ones. Even the squirrels pause on the bowsprit.']},
   {id:'strike-bells',do:'ring',x:-4.8,z:4.8,label:'Strike the ship’s bell',
    lines:['Four crisp strokes carry through the red pines.'],
    rain:['Ira pokes his head out of the hatch: “Are we afloat yet?”'],
    night:['The bell answers itself off the ridge. Somewhere east, the inland light blinks once.'],
    heard:'inland-light'}
  ]
 },

 {id:'pine-ballroom',size:'stop',kind:'Woodland dance floor',on:'bush',
  name:'The Ballroom',x:3000,z:11250,yaw:0,r:40,
  sight:[[0,26,15]],
  text:'Four tall pines hold a brass chandelier above a laid maple floor. An upright piano waits at the edge of the clearing.',
  buildings:[
   {id:'shed',type:'hut',x:-11,z:-8,a:.3,name:'Instrument Shed',paint:0x5b4a3a,seed:32}
  ],
  props:[
   {id:'floor',type:'sign',custom:'ballroom',x:0,z:0,a:0},
   {id:'piano',type:'piano',x:0,z:-7.4,a:0},
   {id:'post-sw',type:'lantern',x:-5.2,z:8.2,a:0},
   {id:'post-se',type:'lantern',x:5.2,z:8.2,a:0},
   {id:'coat-bench',type:'bench',x:-8.2,z:1.5,a:1.57},
   {id:'punch-table',type:'table',x:8.2,z:1.2,a:-1.57},
   {id:'sign',type:'sign',x:-4.5,z:11.2,a:.1,text:'CLEAR NIGHTS ONLY\nBOOTS WIPED'}
  ],
  paths:[[0,22,0,6.2,1.8],[-8.2,1.5,-6.4,1.5,1.2],[6.4,1.2,8.2,1.2,1.2]],
  finds:[
   {id:'card',x:0,z:-6.6,y:1.15,label:'Read the card on the piano',
    text:'A dance card tied with faded ribbon. Four waltzes, two reels, and at the bottom: Partner needed for the eighth place. Clean boots. Two wax candles wait beside the keys.',
    give:{oil:1}}
  ],
  people:[
   {id:'beatrice',name:'Beatrice Cowl',sex:'f',age:54,trade:'dance mistress',nightOnly:true,
    looks:'pressed dark wool skirt, white gloves, hair pinned high with cedar combs',temper:'formal',
    day:[[6,'shed','keeps floor'],[19,'piano','tunes keys'],[20,[6.8,-1.2],'calls sets'],[23,[6.8,1.6],'calls sets']],
    home:'shed',
    lines:{
     hello:[
      'Good evening. Wipe your boots on the birch mat before stepping onto the maple. Pine pitch ruins the finish.',
      'We are seven again tonight. You cannot turn a proper square with seven unless somebody holds a broom, and Mr. Finlay has refused the broom.'
     ],
     again:[
      'Much cleaner boots tonight. Third set starts as soon as the moon clears that tall hemlock.',
      'We do not move indoors. A ceiling traps the candle smoke and shuts out the breeze.'
     ],
     evening:[
      'Candles are lit. Take the east corner if you know a left-hand star. If not, keep your shoulders square and we will steer you.'
     ],
     rain:[
      'The canvas is tied over the piano. Come back on a dry evening when the boards are not slick.'
     ],
     winter:[
      'We shovel the boards at four and scatter dry sawdust. Crisp weather makes for tidy turns.'
     ],
     known:[
      'Good, you are back. We left the songbook open on the piano bench for you.'
     ],
     trouble:[
      'The boy who tuned our piano walked south to a cliff and shouted a scale into it, then went back the next afternoon to hear if he had drifted flat.'
     ],
     about:[
      'A lumber clerk laid this maple for his sister’s wedding in ninety-three. The groom missed the steamer, so the floor stayed.',
      'Three summers later somebody rigged the brass chandelier from the four pines. Nobody claimed it, and everybody brings candles.'
     ]
    }},
   {id:'malcolm',name:'Malcolm Finlay',sex:'m',age:58,trade:'fiddler',nightOnly:true,
    looks:'rosin dust on his lapel, spectacles mended with wire, polished Sunday boots',temper:'cheerful',
    day:[[6,'shed','rests'],[19,'coat-bench','rosins bow'],[20,[-6.8,-1.2],'fiddles'],[23,[-6.8,1.6],'fiddles']],
    home:'shed',
    lines:{
     hello:[
      'Evening! Give the A-string three bars to warm up in the dew and she will sing like a lark.',
      'I have played for weddings, harvest suppers and steamer launches, and I would trade none of them for a clear night under these four pines.'
     ],
     again:[
      'Glad to see you back! Fresh tallow on the chandelier tonight, and the maple is fast under the heels.'
     ],
     evening:[
      'Listen once the breeze drops and the brass stops swaying. You can hear a waltz carry half a mile down the valley.'
     ],
     rain:[
      'Fiddle stays in its wool case in the wet, friend. Sit under the shed eaves with me and we will wait out the cloud.'
     ],
     winter:[
      'Fingerless mitts and a brisk reel! Nothing warms a January night faster than eight pairs of boots on maple.'
     ],
     known:[
      'Call any tune you favour! If I only know the first half, I will borrow the second half from a cousin and we will still land on the beat.'
     ],
     trouble:[
      'A fellow from Red Kilns stepped off the edge into a cedar bush last month, laughing all the way down, and still came back for the last waltz.'
     ],
     about:[
      'Four red pines, one chain apart. They grow half an inch every summer, so our lamp hangs a foot higher than it did when I first played here.'
     ]
    }}
  ],
  doings:[
   {id:'dance',label:'Take the eighth place',
    lines:['The fiddle lifts, the chandelier turns slowly overhead, and for four minutes the square has all eight.'],
    again:['Malcolm plays a faster reel this time. Across the square, Beatrice nods once.'],
    flag:'ballroom-eighth'},
   {id:'play-piano',do:'play',x:0,z:-6.6,note:4,label:'Try the piano',
    lines:['One warm chord rings into the quiet bush. B-flat sticks, then lifts by itself.'],
    night:['Beatrice calls from the floor: “B-flat is stuck again. Play round it.”'],
    rain:['Rain drums on the grey canvas tied over the keys.']},
   {id:'play-waltz',do:'play',x:1.4,z:-6.6,note:7,label:'Play the midnight waltz',
    needs:'ballroom-eighth',shut:'Beatrice keeps the songbook tied shut until you have danced a set with them.',
    lines:['In G major the stuck key stays out of the way. Malcolm picks up the melody from the edge of the floor without looking over.'],
    again:['The waltz carries cleanly into the pines. A nighthawk answers high above the chandelier.']}
  ]
 },

 {id:'slow-echo',size:'stop',kind:'Echoing cliff',on:'bush',wild:true,
  name:'The Slow Echo',x:8847,z:16633,yaw:-.78,r:34,
  sight:[[14,-5,8],[0,16,18]],
  text:'A sheer rock wall rises straight out of the brush. A painted post stands at the foot, facing the stone.',
  buildings:[
   {id:'shelter',type:'leanto',x:8.5,z:-3.2,a:-1.5,name:'Listening Shelter',paint:0x665442,seed:41}
  ],
  props:[
   {id:'echo-post',type:'sign',x:0,z:0,a:3.14,text:'SHOUT HERE\nRETURN TOMORROW'},
   {id:'horn-rock',type:'stones',x:3.4,z:-2.2,a:0},
   {id:'wait-bench',type:'bench',x:-3.8,z:-1.8,a:.35},
   {id:'cairn-lantern',type:'lantern',x:-4.5,z:.8,a:0}
  ],
  paths:[[16,-5,0,0,1.4],[0,0,-3.8,-1.8,1.1],[0,0,6.5,-3.0,1.1]],
  finds:[
   {id:'slate',x:3.4,z:-2.2,y:.85,label:'Read the chalked times',
    text:'A flat stone scratched with hours. 8:10, Halloo. 11:40, Where is the kettle. 3:15, Tell Mrs. Amory he is asleep again. A silver crown sits weighted under a pebble.',
    give:{gold:1}}
  ],
  people:[
   {id:'amos',name:'Amos Pledger',sex:'m',age:49,trade:'echo keeper',
    looks:'woollen muffler, brass pocket watch open in his palm, one ear turned to the rock',temper:'curious',
    day:[[6,'wait-bench','listens'],[12,'shelter','eats'],[14,'wait-bench','times echoes'],[20,'shelter','rests']],
    home:'shelter',
    lines:{
     hello:[
      'Wait, what time do you make it? Quarter past? Did you hear a dog whistle just as you came over the rise?',
      'Have you tried shouting at the face yet? Did you know it holds a word almost twenty-four hours before letting go?'
     ],
     again:[
      'Was that your voice at noon? Did it sound clearer from the cliff than it did when you left it?',
      'Have you ever shouted a question on Thursday, forgotten what you asked, and heard the cliff answer Yes on Friday?'
     ],
     evening:[
      'Are you staying past supper? Do you find the owls ever say anything new, or is it the same note every night?'
     ],
     rain:[
      'Did you notice how the rain slows it by twenty minutes? Why would wet granite hold a vowel longer than dry?'
     ],
     winter:[
      'Have you heard a January echo yet? How could a man’s sneeze keep three days in the frost without losing a sneeze’s worth of sharp?'
     ],
     known:[
      'Do you know the fellow who plays piano up at the pines? Why do half his waltzes end up in this wall a day late?'
     ],
     trouble:[
      'Who comes all this way to shout a whole recipe for turnip soup at a cliff? Four minutes it took the rock to get through the parsnips.'
     ],
     about:[
      'Could you check your watch against mine? I timed it with a tin pan at twenty-three hours and fifty-eight minutes, did I miscount?'
     ]
    }}
  ],
  doings:[
   {id:'shout-cliff',do:'shout',x:0,z:0,label:'Shout at the cliff',
    words:'Yesterday’s shout comes cleanly off the granite: “HALLOO FROM THE SOUTH RIDGE.”',
    lines:['Nothing answers. Then, out of the grey rock, comes yesterday’s voice: “HAS ANYBODY SEEN A COW SWIMMING EAST?”'],
    again:['Your voice goes into the granite and stays there. Amos checks his watch and looks up at the ledge.'],
    rain:['The rock waits a breath longer in the wet, then hands back a distant piano chord in G.'],
    flag:'echo-shouted'},
   {id:'mark-slate',do:'sign-on',x:3.4,z:-2.2,y:.85,label:'Chalk your time on the stone',
    needs:'echo-shouted',shut:'Nothing to time yet. Shout at the face first.',
    lines:['You scratch the hour beneath the last line. Amos compares it with his watch and nods.'],
    again:['You add a second tally mark beside your hour. Amos taps the chalk dry.']},
   {id:'listen-bench',do:'listen',x:-3.8,z:-1.8,label:'Listen to the rock',
    lines:['A faint voice drifts off the ledge, a day old: “THREE HOURS FOR A KETTLE.”'],
    night:['Only wind in the cedar roots, and somewhere behind it a fiddle finishing a reel from last night.'],
    again:['A tin pan clangs softly from the cliff face.'],
    heard:'pine-ballroom'}
  ]
 },

 {id:'black-pool',size:'stop',kind:'Still water',on:'shore',wild:true,
  name:'Black Pool',x:-7900,z:10086,yaw:3.14,r:30,
  sight:[[0,14,11],[0,-10,5]],
  text:'Dark water under the cedars. A cedar bench on the rock.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'rock',type:'stones',x:-4.8,z:3.2,a:.4},
   {id:'landing-canoe',type:'canoe',x:6.5,z:8.5,a:-.65}
  ],
  paths:[[0,-12,0,4.5,1.1]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-pool',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit on the bench',
    lines:['The water is dark as tea. A cedar bough dips and lifts.'],
    night:['A loon calls from the far bend. The water holds the last light.'],
    rain:['Rings widen and cross on the black glass.'],
    winter:['The channel keeps a dark seam open along the ledge.'],
    again:['Nothing has moved except the shadow of the pine.'],
    flag:'black-pool-sat'},
   {id:'skim-stone',do:'wave',x:1.6,z:9.2,sound:'plunge',label:'Skim a flat stone',
    needs:'black-pool-sat',shut:'Sit a moment first. The water has not settled yet.',
    lines:['Three skips across the dark glass, then a fourth nobody expected.'],
    again:['Two quiet rings widen toward the far cedars.']}
  ]
 }
]
