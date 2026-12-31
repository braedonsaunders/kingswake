// Wild places south of Lake Nipissing, in the French River country and out on the water.

export default [
 {id:'inland-light',size:'cluster',kind:'Inland lighthouse',on:'bush',
  name:'The Inland Light',x:7350,z:8000,yaw:3.14,r:42,
  sight:[[0,26,12],[-3,68,7]],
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
   {id:'martin',name:'Martin Oakes',sex:'m',age:61,craft:'lighthouse keeper',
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
      'There is a granite shoal out on the south bay that hums in a west wind, and half the timber boats steer by that instead of a proper light.',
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
   {id:'signal-watch',do:'signal',x:2.2,z:5.4,reach:3.2,
    label:'Run the signal watch',
    flag:'inland-watch',heard:'mary-bright',
    pair:{kind:'signal',wait:10,reach:15,leave:10,resident:'martin',residentName:'Martin Oakes',
     verb:'Keep watch with',solo:'Keep watch with Martin Oakes',secs:10}},
   {id:'ring-fogbell',do:'ring',x:3.8,z:9.8,label:'Strike the fog bell',
    lines:['A deep brass note rolls through the spruce woods. Two crows answer from the next ridge.'],
    rain:['Martin calls from the doorway: “Good stroke. Three seconds between them, please.”'],
    again:['The bell rings out clear across the cedar swamp.']}
  ]
 },

 {id:'mary-bright',size:'cluster',kind:'Grounded steamer',on:'bush',
  name:'The Mary Bright',x:-7000,z:9500,yaw:.6,r:44,
  sight:[[0,26,16],[2,68,8]],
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
   {id:'owen',name:'Owen Pringle',sex:'m',age:63,craft:'steamer captain',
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

 {id:'pine-ballroom',household:{size:'curio',why:'its dancers only come out on clear nights'},size:'stop',kind:'Woodland dance floor',on:'bush',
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
   {id:'beatrice',name:'Beatrice Cowl',sex:'f',age:54,craft:'dance mistress',nightOnly:'clear',arrive:[-15,-9],
    looks:'pressed dark wool skirt, white gloves, hair pinned high with cedar combs',temper:'formal',
    day:[[20,[6.8,-1.2],'calls sets'],[23,[6.8,1.6],'calls sets'],[2,'punch-table','tends punch']],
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
   {id:'malcolm',name:'Malcolm Finlay',sex:'m',age:58,craft:'fiddler',nightOnly:'clear',arrive:[15,-9],
    looks:'rosin dust on his lapel, spectacles mended with wire, polished Sunday boots',temper:'cheerful',
    day:[[20,[-6.8,-1.2],'fiddles'],[23,[-6.8,1.6],'fiddles'],[2,'piano','tunes beside piano']],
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
  sight:[[-14,-1,10],[0,18,18],[14,16,14]],
  text:'A sheer rock wall rises straight out of the brush. A painted post stands at the foot, facing the stone.',
  buildings:[
   {id:'shelter',type:'leanto',x:8.5,z:-3.2,a:-1.5,name:'Listening Shelter',paint:0x665442,seed:41}
  ],
  props:[
   {id:'echo-post',type:'sign',x:0,z:0,a:1.25,text:'SHOUT HERE\nRETURN TOMORROW'},
   {id:'horn-rock',type:'stones',x:3.4,z:-2.2,a:0},
   {id:'wait-bench',type:'bench',x:-3.8,z:-1.8,a:.35},
   {id:'cairn-lantern',type:'lantern',x:-4.5,z:.8,a:0}
  ],
  paths:[[-14,-1,-6.5,-.4,1.4],[-6.5,-.4,0,0,1.4],[0,0,-3.8,-1.8,1.1],[0,0,6.5,-3.0,1.1]],
  finds:[
   {id:'slate',x:3.4,z:-2.2,y:.85,label:'Read the chalked times',
    text:'A flat stone scratched with hours. 8:10, Halloo. 11:40, Where is the kettle. 3:15, Tell Mrs. Amory he is asleep again. A silver crown sits weighted under a pebble.',
    give:{gold:1}}
  ],
  people:[
   {id:'amos',name:'Amos Pledger',sex:'m',age:49,craft:'echo keeper',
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
   {id:'shout-cow',do:'shout',x:-3.2,z:1.2,words:'Has anybody seen a swimming cow?',
     lines:'Your call climbs the granite and stops dead. Amos checks his watch.',
     rain:'Wet stone takes the words without a ripple. Come back tomorrow.',
     flag:'echo-shouted'},
    {id:'shout-kettle',do:'shout',x:0,z:0,words:'Put the kettle on!',
     lines:'The cliff keeps every syllable. Amos tilts one ear toward the ledge.',
     flag:'echo-shouted'},
    {id:'shout-amory',do:'shout',x:3.2,z:1.2,words:'Mr. Amory is asleep again!',
     lines:'Nothing answers off the grey wall. A crow lifts off the pine above the lip.',
     flag:'echo-shouted',heard:'mr-amory'},
    {id:'shout-waltz',do:'shout',x:1.6,z:3.6,words:'B-flat is still sticking!',
     lines:'The sheer rock swallows it clean. Return at this hour tomorrow.',
     flag:'echo-shouted',heard:'pine-ballroom'},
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
 },

 {id:'portage-constable',size:'stop',kind:'Portage post',on:'shore',
  name:'The Portage Constable',x:-5660,z:10240,yaw:5.5,r:34,
  sight:[[0,24,14],[0,-16,10]],
  text:'A red-painted hut stands beside a cedar pole across the landing. A brass scale sits on the inspection desk.',
  buildings:[
   {id:'booth',type:'hut',x:-6.8,z:-5.2,a:.25,name:'Portage Customs',paint:0x8c2e28,seed:51}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:8,to:[0,20],w:1.8},
   {id:'bar',type:'fence',x:-3.5,z:3,to:[3.5,3]},
   {id:'desk',type:'table',x:0,z:-2,a:0},
   {id:'lamp',type:'lantern',x:4.2,z:5.8,a:0},
   {id:'flag',type:'flag',x:-5.5,z:5.2,a:0,colour:0x9e2b24},
   {id:'impound',type:'canoe',x:6.2,z:1.2,a:-.4},
   {id:'wait-bench',type:'bench',x:-5.5,z:1.2,a:.5},
   {id:'sign',type:'sign',x:5.2,z:-6.5,a:.15,text:'PORTAGE CUSTOMS\nDECLARE ALL HATS'}
  ],
  paths:[[0,-16,0,8,1.5],[0,-2,-6.8,-2.5,1.2],[0,1,-5.5,1.2,1.1]],
  finds:[
   {id:'tariff',x:0,z:-2,y:.9,label:'Read the schedule of duties',
    text:'Schedule B, in neat purple ink. Birchbark canoes, nil. Salt pork, nil. Felt hats over four inches in the crown, one crown or surrender into bond. A spare silver coin rests under the brass weight.',
    give:{gold:1}}
  ],
  people:[
   {id:'vernon',name:'Vernon Hesketh',sex:'m',age:52,craft:'customs officer',
    looks:'brushed serge tunic, pocket inkwell on a string, brass ruler tucked in his belt',temper:'fussy',
    day:[[6,'desk','checks tariffs'],[11,'jetty','watches river'],[14,'desk','weighs hats'],[18,'lamp','lights post'],[21,'booth','sleeps']],
    home:'booth',
    lines:{
     hello:[
      'Halt at the cedar pole, kindly. Are you crossing from the south bank into the Dominion proper, or merely taking air?',
      'Everyone insists this is all Ontario on both sides, which only shows nobody reads the revised boundary bulletin of eighty-nine.',
      'Step up to the table and set your hat on the left pan. If you are bareheaded I still have to enter a nil return in column four.'
     ],
     again:[
      'Back across the line already? I have my purple ink uncorked, so we can clear your papers in two minutes.',
      'A logging crew tried to carry a flat-bottomed skiff through the cedars behind my hut yesterday to dodge the hat schedule. I heard them snapping twigs for half a mile.'
     ],
     evening:[
      'Lantern goes up at seven so the river traffic sees the bar in time. Nothing worse than an uninspected canoe gliding past in the dark.'
     ],
     rain:[
      'Wet felt weighs twice as much as dry, which puts honest travellers into the upper bracket, so I make a fair allowance of two ounces in rain.'
     ],
     winter:[
      'Dog teams have to stop at the pole just the same as canoes. I stamped a lead husky’s collar last January for want of a hat.'
     ],
     known:[
      'Your slip is already on file, so you may lift the cedar pole yourself whenever you pass through.'
     ],
     trouble:[
      'There is a grounded steamer west of here that has never submitted a harbour manifest since eighty-eight.'
     ],
     about:[
      'The Ottawa office stopped answering my quarterly returns in ninety-one, which I take to mean the accounts balance to the penny.'
     ]
    }}
  ],
  doings:[
   {id:'declare-hat',do:'bribe',x:0,z:-.6,cost:{gold:1},
    short:'Vernon taps the brass scale. “One crown for the Dominion stamp, or kindly leave your hat in bond.”',
    label:'Pay the hat duty (1 crown)',
    lines:['He weighs your hat, enters three figures in purple ink, and stamps a paper slip with a firm thump.'],
    again:['He checks the scale, nods at your previous entry, and initials the margin in purple ink.'],
    flag:'portage-stamped'},
   {id:'lift-bar',do:'turn',x:0,z:3,
    needs:'portage-stamped',shut:'The cedar pole is pegged down. Vernon points quietly back to his inspection table.',
    label:'Lift the portage bar',
    lines:['The cedar pole swings up with a clean wooden clack. Vernon salutes with two fingers and turns back to his ledger.'],
    again:['The bar lifts smoothly. Vernon calls out “Safe crossing” without looking up from column four.']}
  ]
 },

 {id:'six-oclock-cow',size:'cluster',kind:'Island dairy',on:'island',
  name:'The Six-O’Clock Cow',x:340,z:4760,yaw:4.71,r:36,
  sight:[[0,22,14],[0,-14,10]],
  text:'A whitewashed dairy cabin looks out across the strait. A lamp hangs beside the landing and an oak trough sits ready on the grass.',
  buildings:[
   {id:'dairy',type:'cabin',x:-7.8,z:-8.5,a:0,name:'Island Dairy',paint:0xe8dfc8,seed:61,open:true}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:8,to:[0,20],w:1.8},
   {id:'cow-lamp',type:'lantern',x:3.2,z:6.2,a:0},
   {id:'trough',type:'trough',x:4.5,z:-1.5,a:.2},
   {id:'bench',type:'bench',x:-4.5,z:3.5,a:.3},
   {id:'line',type:'washing',x:-11.5,z:-1,a:.4},
   {id:'wood',type:'woodpile',x:8.5,z:-6.2,a:1.3},
   {id:'sign',type:'sign',x:-3.8,z:7.5,a:.1,text:'DAIRY LANDING\nCLEAR WATER AT SIX'}
  ],
  wildlife:{kind:'cow'},
  paths:[[0,-14,0,8,1.5],[0,1,-7.5,-2.5,1.3],[0,1,4.5,-1.5,1.2]],
  finds:[
   {id:'churn-note',x:-7.8,z:-8.5,y:.85,label:'Read the milking slate',
    text:'A slate nailed beside the butter churn. Tuesday, 6:02, west chop. Wednesday, 6:00, came ashore with a water lily on her left horn. Thursday, 5:59. A fresh tin of lamp oil sits by the door.',
    give:{oil:1}}
  ],
  people:[
   {id:'ruthie',name:'Ruthie Dunning',sex:'f',age:46,craft:'dairy keeper',
    looks:'blue print apron, rolled sleeves, knitted shawl pinned with a wooden toggle',temper:'chatty',
    day:[[6,'dairy','skims cream'],[10,'trough','sets oats'],[14,'bench','knits'],[17,'cow-lamp','watches strait'],[21,'dairy','sleeps']],
    home:'dairy',
    lines:{
     hello:[
      'Oh, mind the landing boards if it is near six, because Daisy comes straight up the gravel once she smells the oats, and my uncle Thomas used to keep a Hereford down by Callander that would not even step in a puddle, though Thomas had terrible boots so maybe she learned it from him, where was I?',
      'Fresh buttermilk inside if you brought a mug. She swims over from the south point every evening at six sharp and swims back at sunrise for the clover.'
     ],
     again:[
      'You caught us on a calm afternoon! Yesterday there was a whitecap off the point and I stood out here waving my apron for ten minutes before I remembered Daisy never looks at aprons, only at the lamp.',
      'Did you try putting grain in her trough? She is ever so polite once she shakes the lake water off her ears.'
     ],
     evening:[
      'Nearly her hour now. Hang the lamp high and listen for the steady splash out past the reeds.'
     ],
     rain:[
      'Rain does not bother her a bit. She is wet from the chin down already by the time she reaches the shoal.'
     ],
     winter:[
      'In January she walks straight across the ice at six instead of swimming, which is much tidier for the porch floor.'
     ],
     known:[
      'Go on and ring the bell by the lamp if you like. She knows your step now and will answer from the far point.'
     ],
     trouble:[
      'Somebody down in the south hills shouted about a swimming cow once and I heard it echoed back a whole day later when I was picking berries.'
     ],
     about:[
      'My grandfather cleared this pasture in seventy-six and left the mainland meadow to my sister, so Daisy splits her day between the two farms like a sensible creature.'
     ]
    }}
  ],
  doings:[
   {id:'feed-cow',do:'feed',x:4.5,z:-1.5,label:'Put grain in the trough',
    lines:['The cow shakes lake water off her shoulders, walks calmly to the oak trough and eats without hurrying.'],
    again:['She nudges your sleeve once with a damp nose before finishing the oats.'],
    flag:'cow-fed'},
   {id:'ring-six',do:'ring',x:3.2,z:6.2,
    needs:'cow-fed',shut:'Ruthie waves from the porch. Put oats in the trough first or she will swim straight past the landing.',
    label:'Ring the six-o’clock bell',
    lines:['One clear bronze stroke carries across the strait. On the far shore, a pale speck steps calmly into the water.'],
    again:['The bell rings out over the ripples. Daisy lifts her head from the trough and blinks once.'],
    heard:'slow-echo'}
  ]
 },

 {id:'lantern-lilies',size:'stop',kind:'Quiet cove',on:'shore',wild:true,
  name:'Lantern Lilies',x:-12300,z:10500,yaw:0,r:30,
  sight:[[0,16,14],[0,-12,6]],
  text:'A sheltered cove tucked out of the French River current. A small shore lamp marks a cedar bench beside the water.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'shore-lamp',type:'lantern',x:-3.8,z:6.2,a:0},
   {id:'boat',type:'canoe',x:5.2,z:7.5,a:-.5},
   {id:'cove-stones',type:'stones',x:-5.5,z:3.5,a:.2}
  ],
  paths:[[0,-14,0,4.5,1.1]],
  people:[],
  finds:[],
  doings:[
   {id:'light-lily',do:'light',x:0,z:7.5,label:'Set a paper lantern on the water',
    lines:['The little wax cup catches a slow eddy and drifts out among the lily leaves, trailing a pale gold ring.'],
    night:['The lantern floats out to join six others already turning slowly in the black cove.'],
    rain:['You cup your palm round the match until the wick takes. The small flame rides steady under the drops.'],
    flag:'lily-lit'},
   {id:'sit-cove',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit by the cove',
    lines:['Still water held between two cedar banks. Wide lily leaves rock in the small wash.'],
    night:['Warm dots of candlelight turn slowly along the far reeds without a sound.'],
    rain:['Fine rain dimples the cove from bank to bank.'],
    again:['A paper lantern drifts halfway to the opposite cedars and is still burning.']}
  ]
 },

 {id:'bathtub-regatta',size:'cluster',kind:'Island race course',on:'island',
  name:'The Tin-Tub Regatta',x:-5580,z:7150,yaw:3.14,r:38,
  sight:[[0,26,16],[0,-16,12]],
  text:'Two coloured flags snap above a weathered jetty. A copper washbasin sits on the timer’s table beside a painted course board.',
  buildings:[
   {id:'boathouse',type:'netshed',x:-8.8,z:-5.2,a:.2,name:'Regatta Shed',paint:0x385870,seed:71}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:8,to:[0,22],w:2.0},
   {id:'flag-a',type:'flag',x:-5.4,z:5.5,a:0,colour:0xc94230},
   {id:'flag-b',type:'flag',x:5.4,z:5.5,a:0,colour:0x2b5e8a},
   {id:'lamp',type:'lantern',x:4.2,z:7.5,a:0},
   {id:'timer-table',type:'table',x:6.5,z:-1.5,a:-.3},
   {id:'bench',type:'bench',x:-5.5,z:2.5,a:.4},
   {id:'skiff',type:'rowboat',x:-6.8,z:7.8,a:.4},
   {id:'sign',type:'sign',x:6.2,z:4.5,a:-.15,text:'ANNUAL TIN-TUB REGATTA\nNO OARS OVER FOUR FEET'}
  ],
  paths:[[0,-16,0,8,1.5],[0,1,-8.8,-2,1.2],[0,1,6.5,-1.5,1.2]],
  finds:[
   {id:'trophy',x:6.5,z:-1.5,y:.9,label:'Inspect the copper washbasin',
    text:'A dented copper washbasin wired upright to a cedar block. Scratched neatly with a nail: 1894, T. McBride, stayed dry to the buoy. 1895, nobody. A silver crown sits inside the basin.',
    give:{gold:1}}
  ],
  people:[
   {id:'cecil',name:'Cecil Armitage',sex:'m',age:59,craft:'regatta commodore',
    looks:'peaked yachting cap, brass megaphone under one arm, chalk dust on his cuffs',temper:'strict',
    day:[[6,'boathouse','checks tubs'],[10,'jetty','measures course'],[15,'timer-table','checks rules'],[19,'lamp','trims lamp'],[22,'boathouse','sleeps']],
    home:'boathouse',
    lines:{
     hello:[
      'Rule one is plain: no oar over four feet, no keel nailed under the rim, and no bailing with your boots.',
      'Bring a skiff to the end of the jetty if you want an official time out to the channel mark. We allow wooden hulls for practice heats.'
     ],
     again:[
      'Good straight pull on your last run, though you drifted half a length east of the flag.',
      'McBride still holds the ninety-four record because his washboiler had a rolled lip that shed the chop.'
     ],
     evening:[
      'Wind drops right off after seven. Best water of the day for a timed heat if you bring a lantern on the bow.'
     ],
     rain:[
      'In rain we allow one tin bailer per tub, capacity not to exceed a quart.'
     ],
     winter:[
      'We tried sliding the tubs across the ice in ninety-three, and two men ended up half a mile past the committee table.'
     ],
     known:[
      'You earned your line on the copper basin. Scratch your initials cleanly with the nail on the table.'
     ],
     trouble:[
      'The customs fellow up the French River tried to tax our spare washbasins as domestic hardware.'
     ],
     about:[
      'Started as a bet between three timber scalers and a tinsmith from Sturgeon Falls. The tinsmith sank ten feet off the dock and immediately became chief judge.'
     ]
    }},
   {id:'winnie',name:'Winnie Cobbold',sex:'f',age:41,craft:'timekeeper',
    looks:'bright red handkerchief tied at her wrist, silver stopwatch on a ribbon, sun-pink cheeks',temper:'cheerful',
    day:[[6,'timer-table','winds watch'],[11,'jetty','waves starts'],[16,'bench','polishes basin'],[20,'boathouse','rests']],
    home:'boathouse',
    lines:{
     hello:[
      'Oh, wonderful, another entry! Bring a rowboat right up to the end of our pier and I will drop the handkerchief whenever you are ready!',
      'Do not worry if you spin in circles at the start. Half the fun is watching the crowd cheer from the rocks!'
     ],
     again:[
      'Back for a faster time! The water is smooth as cream today and my watch just came back from the jeweller!'
     ],
     evening:[
      'Look at the red sky behind the flags! Could you ask for a prettier evening to pull an oar?'
     ],
     rain:[
      'Every swimmer gets wet anyway, so a warm July shower only evens out the race!'
     ],
     winter:[
      'We keep hot cider in the shed all winter and argue happily about next summer’s course.'
     ],
     known:[
      'Champion of the buoy run! Come right over to the table and put your name on the copper basin!'
     ],
     trouble:[
      'My only complaint is that nobody has built a double-seated washbasin yet so two friends can row together.'
     ],
     about:[
      'I ring the dishpan at the finish because a pistol scares the loons, and the loons were here before we were.'
     ]
    }}
  ],
  doings:[
   {id:'regatta-heat',do:'race',x:4,z:25,level:0,reach:6,to:{x:-2,z:85},
     pair:{kind:'race',wait:10,reach:20,leave:16,water:true,resident:'cecil',residentName:'Cecil Armitage',verb:'Race',solo:'Row against Cecil Armitage',secs:90,beat:18},
    label:'Start the buoy run (in a skiff)',
    lines:['Winnie drops her red handkerchief and clicks her stopwatch. Pull straight out across the open water!'],
    finish:'Winnie rings the dishpan from the jetty! You cleared the channel mark in',
    flag:'regatta-raced'},
   {id:'sign-cup',do:'sign-on',x:6.5,z:-1.5,y:.9,
    needs:'regatta-raced',shut:'Winnie shakes her head cheerfully. Pull the buoy course in a skiff first, then your name goes on the copper basin!',
    label:'Scratch your name on the copper cup',
    lines:['Cecil hands you a sharp horseshoe nail and steadies the basin while you scratch your initials under 1895.'],
    again:['Cecil inspects the lettering and nods once. “Clean stroke. You may defend it next July.”']}
  ]
 },

 {id:'heron-island',size:'stop',kind:'Granite point',on:'island',wild:true,
  wildlife:{kind:'heron',x:2,z:13.5,reach:9},
  name:'Heron Point',x:-6640,z:-7800,yaw:4.71,r:28,
  sight:[[0,16,14],[0,-12,7]],
  text:'Pale granite sloping into clear water. A cedar bench faces the open lake.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:5,a:0},
   {id:'shore-stone',type:'stones',x:-5,z:4,a:.3}
  ],
  paths:[[0,-12,0,2.4,1.4],[0,2.4,0,6.0,2.6]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-heron',do:'sit',x:0,z:5,y:.48,a:0,label:'Sit on the point',
    lines:['Grey water and pale granite. A blue heron lifts from the shallows without a hurry.'],
    night:['Low stars sit steady on the dark strait.'],
    rain:['Soft rain mists the far island pines.'],
    winter:['Wind-swept blue ice stretches clear to the horizon.'],
    again:['The point is quiet again.'],
    flag:'heron-sat'},
   {id:'watch-water',do:'listen',x:3.2,z:8.5,
    needs:'heron-sat',shut:'Rest on the bench first and let the shore grow still.',
    label:'Wait by the shallows',
    lines:['Two silver minnows turn together in the clear inch of water over the stone.'],
    again:['The heron settles back on the far boulder, folding its wings once.']}
  ]
 },

 {id:'birch-tarn',size:'stop',kind:'Highland tarn',on:'shore',wild:true,
  name:'The Birch Tarn',x:4100,z:16600,yaw:0,r:28,
  sight:[[0,16,14],[0,-12,5]],
  text:'Tall trunks ring a small green pond deep in the south bush. A cedar bench sits close to the reeds.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'moss-rock',type:'stones',x:4.5,z:3.5,a:.5}
  ],
  paths:[[0,-14,0,4.5,1.0]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-tarn',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit by the quiet tarn',
    lines:['Tall trunks and still green water. Sunlight falls straight down between the leaves.'],
    night:['Frogs answer one another from both banks of the pond.'],
    rain:['Rain taps through the high canopy a moment after the cloud passes.'],
    winter:['Snow lies unbroken across the small round pond.'],
    again:['The air smells of damp birch bark and moss.'],
    flag:'tarn-sat'},
   {id:'dip-hand',do:'wave',x:-1.5,z:9.0,sound:'plunge',
    needs:'tarn-sat',shut:'Sit a moment first and hear how quiet the hollow is.',
    label:'Touch the cold tarn water',
    lines:['Cold spring water right off the granite. A single ring travels all the way to the opposite reeds.'],
    again:['The pond goes back to glass before your fingers are dry.']}
  ]
 }
,

 {id:'half-bridge',size:'stop',kind:'Unfinished bridge',on:'shore',wild:true,
  name:'The Half-Bridge',x:-16780,z:11440,yaw:1.57,r:36,
  sight:[[0,26,14],[-3.5,-15,10]],
  text:'A stout timber bridge walks cleanly out over the French River from a stack of cedar cribbing and stops halfway across.',
  buildings:[],
  props:[
   {id:'span',type:'footbridge',x:0,z:6,to:[0,21],w:2.2},
   {id:'end-lamp',type:'lantern',x:1.8,z:6.4,a:0},
   {id:'wood',type:'woodpile',x:-8.5,z:1.0,a:1.2},
   {id:'sawhorse',type:'sawhorse',x:-6.4,z:2.6,a:.35},
   {id:'crates',type:'crates',x:-8.2,z:4.6,a:.2},
   {id:'bench',type:'bench',x:5.2,z:2.8,a:-.45},
   {id:'sign',type:'sign',x:-3.8,z:5.8,a:.2,text:'TOWNSHIP BRIDGE NO. 4\nSECOND HALF PENDING'}
  ],
  paths:[[-3.5,-15,-1.2,-2.5,1.5],[-1.2,-2.5,0,6,1.8],[0,4.5,5.2,2.8,1.1],[-1.2,-2.5,-6.2,1.8,1.1]],
  finds:[
   {id:'minutes',x:5.2,z:2.8,y:.65,label:'Read the council minutes',
    text:'Council minutes from October 1892, folded inside an oilskin pouch. Moved and carried: that work cease at pier two until the far township agrees to meet us in the middle. Two cedar planks lean beneath the bench.',
    give:{wood:2}}
  ],
  people:[
   {id:'lottie',name:'Lottie Spicer',sex:'f',age:51,craft:'bridge clerk',
    looks:'canvas carpenter apron, red pencil behind her ear, brass tape coiled on her belt',temper:'stubborn',
    day:[[6,'crates','counts spikes'],[10,'sawhorse','checks beams'],[15,'bench','keeps subscription book'],[19,'end-lamp','lights bridge'],[22,'bench','guards timber']],
    lines:{
     hello:[
      'Walk right out to the end and test the stringers with your boot. Best cedar joinery on the French River, and do not let anybody tell you we mismeasured.',
      'The far bank sat ten yards closer in ninety-one before the spring ice shoved it back, which is the only reason pier two looks lonely.'
     ],
     again:[
      'Good morning! Still waiting on the council across the channel to match our timber, though I have four fresh crowns in the subscription box already.',
      'Walked the planks yourself yet? Once you have inspected the joinery you are welcome to sign the pier-three fund.'
     ],
     evening:[
      'I hang the lantern at dusk so canoeists do not bump our cribbing. Nobody has ever dented our cedar yet.'
     ],
     rain:[
      'Wet cedar grips better than dry oak. Step straight out and look at how true those deck bolts still sit.'
     ],
     winter:[
      'In February you can walk straight off the end onto the ice and cross the rest of the way, which proves the line is completely sound.'
     ],
     known:[
      'Your name is in the subscription book under Pier Three. When the far township finally turns up, we are putting you first across.'
     ],
     trouble:[
      'The ferryman upstream keeps telling travellers this bridge goes nowhere, which is only half true.'
     ],
     about:[
      'My father laid the cribs out of white pine from the north bay. Two men with cant hooks and one mule built every foot of it.'
     ]
    }}
  ],
  doings:[
   {id:'walk-span',do:'listen',x:0,z:20,y:.5,label:'Look over the unfinished end',
    lines:['The planks stop clean above the dark current. On the far shore, somebody has stacked three stones as if they meant to start too.'],
    night:['Water mutters round the cedar cribbing underneath while the shore lantern reflects behind you.'],
    flag:'bridge-inspected'},
   {id:'fund-half',do:'donate',x:0,z:5.2,cost:{gold:1},
    needs:'bridge-inspected',shut:'Walk out to the end of the planks first so Lottie knows you saw the joinery.',
    short:'Lottie lowers the tin box. “One crown gets us two spikes closer to the far bank.”',
    label:'Put a crown in the bridge box (1 crown)',
    lines:['The coin clinks onto four others. Lottie enters your name in her pocket book under Subscribers to Pier Three.'],
    again:['Another crown for the far span. Total subscribed: {all} entries, still short of cedar.']}
  ]
 },

 {id:'foghorn-point',size:'cluster',kind:'Signal headland',on:'shore',
  name:'Foghorn Point',x:4790,z:4900,yaw:2.36,r:36,
  sight:[[0,24,14],[-3.5,-16,10]],
  text:'A weathered signal cabin sits high on the east rock above the south shoals. A brass crank-horn stands out on the bare point.',
  buildings:[
   {id:'horn-shed',type:'cabin',x:8.5,z:-5.2,a:-1.05,name:'Signal Point',paint:0xc8bda8,seed:91,open:true}
  ],
  props:[
   {id:'headland-rock',type:'stones',x:4.2,z:-9.8,a:.6},
   {id:'horn-post',type:'lantern',x:-2.8,z:6.8,a:0},
   {id:'telescope',type:'telescope',x:2.8,z:5.4,a:-.3},
   {id:'barrels',type:'barrels',x:10.5,z:.2,a:.3},
   {id:'bench',type:'bench',x:-5.8,z:1.2,a:.75},
   {id:'skiff',type:'rowboat',x:-7.2,z:7.6,a:.55}
  ],
  paths:[[-3.5,-16,-2.5,-5.5,1.3],[-2.5,-5.5,-2.2,5.6,1.3],[-2.5,-5.5,4.2,-3.2,1.2],[-2.2,4.8,2.8,5.4,1.1]],
  finds:[
   {id:'barometer',x:8.5,z:-5.2,y:.85,label:'Read the barometer card',
    text:'A brass aneroid barometer tapped so often the glass is polished smooth in the middle. Beneath it, a card: One blast, haze. Two blasts, clear sky, do not get complacent. A bottle of machine oil sits on the sill.',
    give:{oil:1}}
  ],
  people:[
   {id:'elsie',name:'Elsie Naylor',sex:'f',age:57,craft:'signal keeper',
    looks:'heavy knitted cardigan, brass whistle on a cord, woollen cap pulled low over her ears',temper:'worried',
    day:[[6,'horn-shed','taps barometer'],[9,'telescope','watches shoals'],[14,'horn-post','oils crank'],[18,'bench','checks mist'],[21,'horn-shed','keeps ear out']],
    home:'horn-shed',
    lines:{
     hello:[
      'Did the glass look steady to you on the way down? It dropped a hair before breakfast and nobody on this lake pays attention to a falling glass until the whitecaps are over their gunwales.',
      'Give the brass crank a turn if you have a strong wrist. I like to test the reed at noon so I know it will not stick if fog comes down off the west bay.'
     ],
     again:[
      'Still clear out past the reefs, thank goodness, though there is a grey band behind the islands that I do not care for at all.',
      'If you have tested the horn, look through my brass glass on the point. Tell me if that dark speck to the north is a log boom or a squall line.'
     ],
     evening:[
      'Lamp is lit and trimmed. I keep the shutters wide all night in case a timber barge drifts too far south of the narrows.'
     ],
     rain:[
      'Just the weather I was dreading all morning. Two blasts every five minutes until we can see the far pines again.'
     ],
     winter:[
      'Frozen reed is my chief worry in January. I keep the brass bellows indoors beside the stove until the wind turns east.'
     ],
     known:[
      'You have a steady hand on the crank. Feel free to use the brass telescope whenever you stop by.'
     ],
     trouble:[
      'Half the boats passing this point are listening for that humming granite shoal east of here instead of a proper horn.'
     ],
     about:[
      'My late husband dragged the bellows up from North Bay on a hand-sledge in eighty-six. It has never missed a foggy morning since.'
     ]
    }}
  ],
  doings:[
   {id:'crank-horn',do:'call',x:-2.8,z:6.8,sound:'foghorn',label:'Crank the brass foghorn',
    lines:['A low woollen groan rolls out over the open water. Three gulls lift off the rocks and settle back down.'],
    rain:['The horn carries heavy through the mist. Far out in the grey, a steamer answers with two short toots.'],
    again:['Two crisp blasts roll across the shoals. Elsie glances at the horizon and breathes easier.'],
    flag:'horn-cranked'},
   {id:'check-glass',do:'measure',x:2.8,z:5.4,
    needs:'horn-cranked',shut:'Give the foghorn a test turn first so Elsie knows the reed is clear.',
    label:'Sight the horizon through the glass',
    lines:['Clear water all the way to the north shore, with one small white sail tacking east of the shoals.'],
    night:['Three yellow riding lights rock gently on the dark bay, and far inland to the southeast a warm beam sweeps above the pines.'],
    heard:'inland-light'}
  ]
 },

 {id:'ice-out-post',size:'stop',kind:'Breakup post',on:'island',wild:true,
  name:'The Ice-Out Post',x:-3140,z:4520,yaw:.79,r:34,
  sight:[[0,22,12],[14,-3,9]],
  text:'A yellow flag snaps above an open ledger desk on the island rocks. A copper wire runs from a shore stake down into the bay.',
  buildings:[],
  props:[
   {id:'plank',type:'footbridge',x:9.5,z:-1.5,to:[3.5,.5],w:1.4},
   {id:'rock-east',type:'stones',x:7.5,z:-5.0,a:.3},
   {id:'board-table',type:'table',x:.5,z:1.5,a:.15},
   {id:'wager-kettle',type:'kettle',x:-3.6,z:.2,a:0},
   {id:'wood',type:'woodpile',x:-6.2,z:-2.0,a:1.1},
   {id:'bench',type:'bench',x:-2.5,z:3.5,a:.4},
   {id:'tripod-lamp',type:'lantern',x:1.2,z:7.2,a:0},
   {id:'flag',type:'flag',x:-4.8,z:6.2,a:0,colour:0xd19a3a},
   {id:'sign',type:'sign',x:3.8,z:3.8,a:-.35,text:'ICE-OUT WAGER POST\nAPRIL GUESSES ONLY'}
  ],
  paths:[[15,-4,9.5,-1.5,1.1],[3.5,.5,.5,1.5,1.1],[.5,1.5,1.0,6.8,1.1]],
  finds:[
   {id:'almanac',x:.5,z:1.5,y:.9,label:'Read the breakup almanac',
    text:'Ten years of breakup dates in blue pencil. 1889, April 22, 4:10 pm. 1892, May 1, 7:45 am. 1895, April 26, 2:18 pm, won by Mrs. Pelletier of Sturgeon Falls. A stray silver crown sits in the ink tray.',
    give:{gold:1}}
  ],
  people:[
   {id:'simeon',name:'Simeon Galt',sex:'m',age:64,craft:'wager keeper',days:[142,133],
    looks:'checked wool vest, spectacles on a silver chain, ink-stained fingers',temper:'cheerful',
    day:[[6,'wager-kettle','boils tea'],[10,'board-table','takes entries'],[15,'tripod-lamp','checks shore stake'],[19,'bench','tallies pot'],[22,'wager-kettle','watches embers']],
    lines:{
     hello:[
      'Welcome ashore! Never too early to put your minute down for next April. Every crown goes straight into the pot and the pocket chronometer in my tin box is checked by telegraph twice a month.',
      'People love arguing about whether a wet autumn makes an early spring. Sit down and look at the ten-year book if you want to study the dates!'
     ],
     again:[
      'Good to see you back on the island! Did you want to add a second April guess, or check the copper wire down at the stake?'
     ],
     evening:[
      'Pretty evening across the bay. Hard to picture three feet of blue ice sitting out there in February, is it not?'
     ],
     rain:[
      'Warm rain is what melts the snowpack in April. Stand close to the kettle fire if you want to keep your ink dry.'
     ],
     winter:[
      'The tripod is painted bright red and standing sixty yards out on the bay ice! Pull the wire tight and wait for spring!'
     ],
     known:[
      'Your minute is cleanly written in the April ledger. Step down to the shore stake anytime and sight the tripod line.'
     ],
     trouble:[
      'Once a pair of boys tried to saw round the tripod in March to win the pot early, and both fell in up to their knees while everybody watched from the rocks.'
     ],
     about:[
      'We started the pool in eighty-five to give the whole lake something cheerful to look forward to in March. Every settlement sends a page of guesses by snowshoe.'
     ]
    }}
  ],
  doings:[
   {id:'place-guess',do:'donate',x:.5,z:1.5,y:.9,cost:{gold:1},
    short:'Simeon smiles and taps the tin box. “One crown buys your minute on the April sheet, friend.”',
    label:'Enter an April ice-out guess (1 crown)',
    lines:['Simeon dips his nib, writes April 24 at 3:15 pm beside your name, and blots it carefully with dry cedar sawdust.'],
    again:['He opens a fresh line for your second guess. The April pot now stands at {all} entries.'],
    flag:'ice-out-entered'},
   {id:'sight-tripod',do:'measure',x:1.2,z:7.2,
    needs:'ice-out-entered',shut:'Enter your minute in Simeon’s book first, then he lets you sight the tripod line.',
    label:'Sight the breakup marker line',
    lines:['A taut copper wire runs from the shore stake down to the water’s edge. When the winter tripod goes through the ice, it pulls the brass bell bolted to the table leg.'],
    winter:['Out on the grey bay ice, the painted red tripod leans slightly east in the wind, holding the copper wire tight.']}
  ]
 },

 {id:'cinder-tarn',size:'stop',kind:'Old burn',on:'shore',wild:true,
  name:'Cinder Tarn',x:1000,z:18220,yaw:5.5,r:28,
  sight:[[0,16,14],[0,-12,5]],
  text:'Tall magenta fireweed and silver snags rise beside a dark highland tarn. A weathered bench faces the water.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'burn-stones',type:'stones',x:-4.8,z:3.5,a:.4}
  ],
  paths:[[0,-14,0,4.5,1.0]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-burn',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit among the fireweed',
    lines:['Bright purple stalks stand waist-high around the silver deadwood. Bees work steadily along the bank.'],
    night:['Pale dead pines stand clear against the stars above the black pond.'],
    rain:['Wet petals bow heavy over the charred logs.'],
    winter:['Dry hollow stalks rattle softly above the snow crust.'],
    again:['The breeze turns the whole hillside purple and grey.'],
    flag:'burn-sat'},
   {id:'brush-down',do:'wave',x:2.2,z:7.5,
    needs:'burn-sat',shut:'Sit a moment first and watch the wind cross the stems.',
    label:'Brush the fireweed seed down',
    lines:['White silk lifts off the tall stalks and drifts slowly out across the dark tarn.'],
    again:['A handful of pale fluff catches the draft and rises past the silver snags.']}
  ]
 },

 {id:'lone-apple',size:'stop',kind:'Old orchard tree',on:'shore',wild:true,
  name:'The Lone Apple',x:-5500,z:16800,yaw:3.93,r:28,
  sight:[[0,14,12],[0,-12,5]],
  text:'A quiet clearing beside a small bush pond, miles from any farm. A low cedar bench sits facing the water.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:2.2,a:0},
   {id:'old-wall',type:'stones',x:-4.5,z:1.0,a:.2},
   {id:'old-apple',type:'stump',custom:'apple-tree',x:-3,z:1,a:0}
  ],
  paths:[[0,-14,0,2.2,1.0]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-apple',do:'sit',x:0,z:2.2,y:.48,a:0,label:'Sit in the old clearing',
    lines:['Tall grass bends toward the small pond. An old stone heap marks where a chimney might have stood once.'],
    night:['Crickets fill the whole clearing while mist lifts off the pond.'],
    rain:['Soft drops patter into the lily pads along the edge.'],
    winter:['Deer tracks cross the clearing straight toward the mossy stones.'],
    again:['Quiet enough to hear a single leaf turn in the grass.'],
    flag:'apple-sat'},
   {id:'pick-windfall',do:'feed',x:-2,z:1.5,
    needs:'apple-sat',shut:'Rest on the bench a moment first.',
    label:'Take a small green windfall',
    lines:['Green-skinned and sharp enough to make your jaw jump. Whoever planted this clearing left no fence behind.'],
    again:['Another small tart apple, bruised on one cheek where it hit the moss.']}
  ]
 },

 {id:'beaver-dusk',size:'stop',kind:'Beaver backwater',on:'shore',wild:true,
  wildlife:{kind:'beaver',x:0,z:16,lodge:[4,18],reach:12},
  name:'Beaver Backwater',x:-15520,z:14000,yaw:0,r:28,
  sight:[[0,16,14],[0,-12,5]],
  text:'Still dark water in a deep west bend of the river. Gnawed alder stumps sit beside a cedar bench.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'shore-canoe',type:'canoe',x:-5.8,z:7.5,a:.55},
   {id:'gnawed-stump',type:'stump',x:4.4,z:3.8,a:0}
  ],
  paths:[[0,-14,0,4.5,1.0]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-beaver',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit by the backwater',
    lines:['Fresh woodchips lie bright against the dark mud. The water holds every cedar branch upside down.'],
    night:['Slow ripples widen from the far reeds without a single bird calling.'],
    rain:['The backwater turns pewter grey under a steady drizzle.'],
    winter:['A mound of snow-capped sticks sits quiet near the far bank.'],
    again:['Only the faint rustle of alder leaves behind the bench.'],
    flag:'beaver-sat'},
   {id:'hear-tail',do:'listen',x:1.5,z:8.5,sound:'plunge',
    needs:'beaver-sat',shut:'Sit still on the bench first. A beaver will not show itself to moving boots.',
    label:'Wait beside the reeds',
    lines:['A slow V cuts cleanly across the water, then a flat tail slap breaks the glass and leaves only rings.'],
    again:['Two dark eyes watch from the reed line for ten seconds before slipping under without a sound.']}
  ]
 },

 {id:'lending-raft',size:'stop',kind:'Floating library',on:'water',
  name:'The Lending Raft',x:9000,z:-3500,yaw:0,r:20,
  waypoints:[[0,0],[110,30],[180,150],[40,190]],period:1800,
  text:'A plank raft under a red-and-cream awning drifts slowly across the open water, five shelves deep in cloth-bound books.',
  props:[
   {id:'raft',type:'sign',custom:'lending-raft',x:0,z:0,a:0}
  ],
  doings:[
   {id:'board',
    lines:[
     'Five shelves of dry books smell of cedar and glue. A brass stamp sits beside an open ledger: Due back in fourteen days, wherever the wind has put us.',
     'You slide out a pocket atlas of the Ottawa Valley. Somebody pressed a dried cedar sprig at page forty-two.',
     'The awning snaps gently overhead while the raft turns three degrees east. Every shelf has a brass wire to keep the volumes from sliding in a swell.'
    ],
    again:'Your previous entry is still crisp in violet ink. The quill waits dry in the brass holder.',
    rain:'Rain drums steadily on the striped awning. Every book on the oak shelves stays bone dry.',
    flag:'raft-borrowed'},
   {id:'stamp-return',do:'return',x:0,z:-1.2,level:0,reach:5,
    needs:'raft-borrowed',shut:'Row alongside and borrow a volume first. Nobody returns a book they have not taken.',
    label:'Stamp a returned book in the ledger',
    lines:['The rubber stamp comes down with a quiet thud: RETURNED AFLOAT. Total volumes returned on the lake: {all}.'],
    again:['You slide the book cleanly back behind the brass wire and mark the margin.']}
  ]
 },

 {id:'mr-amory',size:'stop',kind:'Drifting skiff',on:'water',
  name:'Mr. Amory, Asleep',x:1280,z:-2780,yaw:0,r:36,
  landing:{x:28,z:-3,to:[-6,-3],w:2.6},
  waypoints:[[0,0],[-300,18],[-560,40],[-290,135]],period:2400,
  text:'A green skiff drifts with both oars shipped and a straw hat tipped neatly over its passenger’s nose.',
  props:[
   {id:'skiff',type:'sign',custom:'sleeper',x:0,z:0,a:0}
  ],
  doings:[
   {id:'tow',
    lines:'You make the bow painter fast. Mr. Amory shifts an inch, pulls his wool coat up over one ear, and does not open an eye.',
    finish:'Mrs. Amory steps out onto the landing with a teapot and does not look up from pouring. “Just tie him to the cedar ring, thank you.”',
    flag:'amory-towed'},
   {id:'board',
    lines:'The skiff rocks gently under your knee. Under the straw hat, Mr. Amory breathes slow and even as a church clock.',
    again:'He turns his shoulder slightly out of the breeze without waking.'},
   {id:'chalk-oar',do:'sign-on',x:0,z:-1.4,level:0,reach:4.5,
    needs:'amory-towed',shut:'Tow him back to the mooring first. Leave him loose and he will be off past the Manitous by supper.',
    label:'Chalk a note on his oar blade',
    lines:['You chalk the hour and the bearing on the dry ash blade. He has now been brought home {all} times.'],
    again:['A fresh chalk tally goes beneath the last one. The straw hat rises and falls.']}
  ]
 },

 {id:'tide-table',size:'cluster',kind:'Freshwater tide station',on:'island',
  name:'The Tide Table',x:-9040,z:-8200,yaw:4.71,r:36,
  sight:[[0,24,14],[-9,-14,10]],
  text:'A narrow white office sits on the east side of a fenced yard above a painted tide stick in the shallows. A chalkboard lists four daily floods for a freshwater lake.',
  buildings:[
   {id:'office',type:'cabin',x:8.2,z:-1.8,a:-1.35,name:'Tide Office',paint:0xd9d4c7,seed:111,open:true}
  ],
  props:[
   {id:'hedge-w',type:'fence',x:-10.5,z:-8.2,to:[-1.8,-8.2]},
   {id:'hedge-e',type:'fence',x:1.8,z:-8.2,to:[10.5,-8.2]},
   {id:'jetty',type:'jetty',x:-3.2,z:8.0,to:[-5.0,20.0],w:1.6},
   {id:'tide-lamp',type:'lantern',x:-1.2,z:7.2,a:0},
   {id:'board-table',type:'table',x:2.4,z:3.2,a:.3},
   {id:'bench',type:'bench',x:-6.2,z:1.8,a:.85},
   {id:'wood',type:'woodpile',x:9.5,z:-7.0,a:.2},
   {id:'sign',type:'sign',x:2.8,z:-6.4,a:-.25,text:'LAKE NIPISSING TIDES\nHIGH WATER 4:12 PM'}
  ],
  paths:[[-9,-14,0,-8.2,1.3],[0,-8.2,-1.8,1.5,1.3],[-1.8,1.5,-3.2,8.0,1.3],[-1.8,1.5,4.2,-1.5,1.2]],
  finds:[
   {id:'almanac',x:8.2,z:-1.8,y:.85,label:'Read the printed tide sheet',
    text:'Printed on stiff blue card in tidy columns. First flood: 4:12 am, plus one and a quarter inches. Ebb: 10:28 am, minus three-quarters of an inch. Footnote: West wind accounts for ninety-nine percent of variance, ignored for clarity. A copper coin holds the corner down.',
    give:{gold:1}}
  ],
  people:[
   {id:'beulah',name:'Beulah Baines',sex:'f',age:58,craft:'tide clerk',
    looks:'high navy collar, brass dividers clipped to her lapel, chalk dust on both cuffs',temper:'stubborn',
    day:[[6,'jetty','reads gauge'],[10,'board-table','sets tables'],[15,'jetty','times flood'],[19,'tide-lamp','trims lamp'],[22,'office','calculates moon']],
    home:'office',
    lines:{
     hello:[
      'Watch your boots on the lower rung, the afternoon flood is already coming in. Three quarters of an inch above datum since two o’clock.',
      'Do not start telling me freshwater lakes have no tide. The moon does not inspect the salt content before pulling.'
     ],
     again:[
      'Right on the half-ebb! Look down at the painted stick beside the pier and tell me that wet ring is only wind.',
      'Once you have logged a reading at the pier stick, you may move the wooden arrow on my table for the evening sheet.'
     ],
     evening:[
      'Full moon on Thursday means a spring tide of nearly two inches. I have already warned the boatmen to double their stern lines.'
     ],
     rain:[
      'Rain confuses amateurs into thinking the lake rose by itself. I subtract rainfall to the eighth of an inch before entering the true lunar figure.'
     ],
     winter:[
      'Ice only hides the rise from lazy observers. Put your ear to the shore crack at four in the afternoon and hear the moon lift the whole sheet.'
     ],
     known:[
      'Your sighting at the stick matched my pocket tables within a sixteenth. Step up to the board and set the evening arrow.'
     ],
     trouble:[
      'A schoolmaster from North Bay sat on my bench for two hours drawing circles in the dust to prove the water only sloshes in a west gale, and missed the afternoon ebb completely.'
     ],
     about:[
      'My father kept the harbour tables in Halifax for thirty years, and I brought his brass dividers straight west when I married.'
     ]
    }}
  ],
  doings:[
   {id:'read-gauge',do:'measure',x:-4.6,z:17.5,label:'Read the painted tide stick',
    lines:['A gentle ripple laps three quarters of an inch above the red noon mark. A warm west breeze pushes steadily past the island.'],
    again:['The water stands dead level with the four-o’clock line. Beulah nods briskly from the shore.'],
    flag:'tide-logged',heard:'singing-bar'},
   {id:'set-tide-board',do:'turn',x:2.4,z:3.2,y:.9,
    needs:'tide-logged',shut:'Read the pier stick first. Beulah refuses to move the tide arrow on guesswork.',
    label:'Set the wooden tide arrow',
    lines:['You slide the painted oak arrow onto HIGH WATER. Beulah enters your reading in blue pencil with great satisfaction.'],
    again:['You shift the arrow smoothly toward the evening ebb. Total tide readings entered: {all}.']}
  ]
 },

 {id:'singing-bar',size:'stop',kind:'Singing granite shoal',on:'shore',wild:true,
  name:'The Bar That Sings',x:-1640,z:4600,yaw:.79,r:34,
  sight:[[0,22,12],[-14,-6,9]],
  text:'A low shelf of smooth grey granite stretches into the south bay past a shoulder of boulders. Three tuned cedar stakes stand along the water’s edge where the west wind hums across the wet rock.',
  buildings:[],
  props:[
   {id:'bar-stones',type:'stones',x:-6.5,z:-2.5,a:.4},
   {id:'camp-fire',type:'fire',x:-6.2,z:2.2,a:0},
   {id:'bench',type:'bench',x:-3.2,z:3.0,a:.55},
   {id:'bar-lamp',type:'lantern',x:4.2,z:3.4,a:0},
   {id:'shore-canoe',type:'canoe',x:5.8,z:5.2,a:-.6}
  ],
  paths:[[-14,-7,-7.5,-3.5,1.0],[-7.5,-3.5,-2.5,2.8,1.0],[-2.5,2.8,0,6.5,1.0]],
  finds:[
   {id:'reed-notes',x:-3.2,z:3.0,y:.65,label:'Read the cedar tuning card',
    text:'Three pencilled staves on birchbark. West stake, low D. Middle stake, A. East stake, high D. Beneath them: Play them in order while the breeze is up and hear the shoal join in. Two sticks of dry cedar kindling lie under the bench.',
    give:{wood:2}}
  ],
  people:[
   {id:'alvin',name:'Alvin Truelove',sex:'m',age:39,craft:'shoal listener',
    looks:'sun-faded linen shirt, bare ankles above rolled wool trousers, cedar whistle on a leather string',temper:'peaceful',
    day:[[6,[0,6.5],'listens to wind'],[11,'bench','carves reeds'],[16,'bar-stones','tunes stakes'],[19,'camp-fire','tends driftwood'],[22,'bench','rests by embers']],
    lines:{
     hello:[
      'Sit right down and take your boots off if you feel like it. The wet sand is warm today and the wind is sitting nicely in the west.',
      'Hear that low hum under the water? When the breeze crosses the shoal at the right angle, the whole point sings like a cellar glass.'
     ],
     again:[
      'Good to see you back down by the spit. The water is clearer this afternoon than it has been all week.',
      'Try the three cedar stakes from west to east when you have a minute. They match the shoal’s own chord.'
     ],
     evening:[
      'Best hour of the twenty-four right here. When the sun drops behind the west islands, the granite shelf keeps humming after the breeze settles.'
     ],
     rain:[
      'Warm summer rain makes the wet granite ring a whole tone lower. Pull your collar up beside the stones and listen with me.'
     ],
     winter:[
      'Even under January snow the wind across the point makes a clean soft whistle through the dry sedge.'
     ],
     known:[
      'You caught the whole chord cleanly! Step down onto the wet rock now and hear the bay carry it back.'
     ],
     trouble:[
      'Nothing to complain about at all. The gulls borrowed half my lunch bread yesterday, and they looked hungry enough to need it.'
     ],
     about:[
      'I came out here five summers back to mend a gill net, sat down to hear the wind on the granite shoal, and saw no good reason to pack up.'
     ]
    }}
  ],
  doings:[
   {id:'stake-low',do:'play',x:-3.2,z:7.0,note:0,order:1,label:'Tap the west cedar stake (low)',
    lines:['A warm low tone rises off the wet granite and hangs over the shallow water.']},
   {id:'stake-mid',do:'play',x:0,z:7.4,note:7,order:2,label:'Tap the middle cedar stake',
    lines:['A clear fifth rings out along the spit, lifting right into the west breeze.']},
   {id:'stake-high',do:'play',x:3.2,z:7.0,note:12,order:3,label:'Tap the east cedar stake (high)',
    lines:['The bright upper note carries over the bay.'],
    finish:'All three notes meet the low hum of the wet granite shelf and swell together into one clear chord across the water.',
    flag:'bar-tuned'},
   {id:'listen-bar',do:'listen',x:0,z:8.8,
    needs:'bar-tuned',shut:'Sound the three cedar stakes in order from west to east first to wake the bar.',
    label:'Listen on the wet granite shelf',
    lines:['Under your boots the whole granite shelf hums steady and warm, carrying out toward the open islands.'],
    night:['Stars double in the calm wash while the shoal holds one long golden note.'],
    again:['The west breeze strokes the wet rock and answers with the same gentle hum.']}
  ]
 },

 {id:'reed-mirror',size:'stop',kind:'Sheltered bay',on:'shore',wild:true,
  name:'Reed Mirror',x:-10200,z:15200,yaw:0,r:28,
  sight:[[0,16,14],[0,-12,5]],
  text:'Wide still water tucked deep in the southwest bush. A single cedar bench faces the open channel.',
  buildings:[],
  props:[
   {id:'seat',type:'bench',x:0,z:4.5,a:0},
   {id:'shore-rock',type:'stones',x:-4.8,z:3.5,a:.3}
  ],
  paths:[[0,-14,0,4.5,1.0]],
  people:[],
  finds:[],
  doings:[
   {id:'sit-mirror',do:'sit',x:0,z:4.5,y:.48,a:0,label:'Sit beside the mirror water',
    lines:['Every cloud lies upside down on the still bay. Not a single boat wake crosses the channel.'],
    night:['Pale water holds the whole sky between two dark lines of spruce.'],
    rain:['Soft silver rings spread across the channel from reed to reed.'],
    winter:['Flat white ice runs unbroken toward the far pines.'],
    again:['A single cedar waxwing tilts on a reed stem ten feet from the bench.'],
    flag:'mirror-sat'},
   {id:'watch-reeds',do:'listen',x:2.2,z:7.5,
    needs:'mirror-sat',shut:'Sit on the bench a moment first and let the bank grow quiet.',
    label:'Watch the reed line',
    lines:['A painted turtle slides silently off a submerged log and leaves three widening rings.'],
    again:['Two dragonflies hover blue and still above the shallow gravel.']}
  ]
 }
,

 {id:'chaudiere-gong',size:'stop',kind:'Headland fog gong',on:'shore',wild:true,
  name:'The Camp-Cook’s Gong',x:-13692,z:-561,yaw:3.93,r:26,
  sight:[[0,14,12],[0,-8,8]],
  text:'A peeled-cedar tripod stands on the bare granite headland with a six-foot cast-iron frying pan chained beneath it like a fog bell.',
  buildings:[],
  props:[
   {id:'gong',type:'sign',custom:'south-fog-gong',x:0,z:1.2,a:0},
   {id:'board',type:'sign',x:-3.6,z:1.8,a:.3,text:'CHAUDIERE HEADLAND FOG GONG\nONE BANG FOR FOG · TWO FOR SUPPER'},
   {id:'bench',type:'bench',x:3.6,z:-1.5,a:-.4},
   {id:'rock',type:'stones',x:-4.2,z:-2.5,a:.3}
  ],
  paths:[[0,-10,0,2.2,1.4]],
  people:[],
  finds:[],
  doings:[
   {id:'bang-gong',do:'ring',x:0,z:2.2,y:1.4,sound:'pan',label:'Whack the cast-iron fog gong',
    lines:['The six-foot skillet answers with a thunderous iron clang that lifts three mergansers off the reef and probably wakes somebody’s supper guests on the far island.'],
    night:['A deep iron boom rolls across the dark bay. Half a mile out, a skiff lantern blinks twice as if asking what is in the pot.'],
    rain:['Rain spits off the blackened bottom while the whole headland rings like a lumber-camp dinner bell.'],
    winter:['Cold iron rings sharp and high across the blue ice, sending a dry rattle down the cedar tripod.'],
    again:['Another hefty wallop sends the big pan swinging on its chain. Still no fog, and still no bacon.']}
  ]
 },

 {id:'decoy-committee',size:'stop',kind:'Shoreline decoy board',on:'shore',wild:true,
  name:'The Decoy Committee',x:37045,z:4966,yaw:3.93,r:26,
  sight:[[0,14,12],[0,-8,8]],
  text:'Seven oversized carved wooden ducks sit in a solemn semicircle around a cranked driftwood lectern on the empty Callander shore. The biggest wears a brass top hat.',
  buildings:[],
  props:[
   {id:'board-stand',type:'sign',custom:'south-decoy-board',x:0,z:1.5,a:0},
   {id:'sign',type:'sign',x:-3.8,z:2.0,a:.3,text:'CALLANDER BAY DECOY BOARD\nQUORUM: SEVEN WOODEN DUCKS'},
   {id:'bench',type:'bench',x:3.8,z:-1.8,a:-.45}
  ],
  paths:[[0,-9,0,2.4,1.4]],
  people:[],
  finds:[],
  doings:[
   {id:'crank-ducks',do:'turn',x:0,z:2.4,y:1.0,sound:'creak',label:'Turn the decoy crank',
    lines:['The wooden crank groans, the cedar cam turns, and all seven carved ducks dip their bills in solemn agreement. The big red one in the brass hat spins clean round and stares straight at you.'],
    night:['By red lantern light the wooden committee nods gravely toward the dark bay, voting unanimously against whatever the real ducks are doing.'],
    rain:['Rain beads off seven varnished backs while the chairman bows once and refuses to adjourn.'],
    winter:['Snow caps seven painted bills. One stiff turn of the crank shakes the whole quorum clean.'],
    again:['Another turn sets the whole board bobbing out of time. Somewhere out in the reeds a live loon laughs and swims off.']}
  ]
 },

 {id:'net-float-chime',size:'stop',kind:'Glass-float arch',on:'shore',wild:true,
  name:'The Net-Float Chime',x:6002.5,z:5424.5,yaw:3.93,r:26,
  sight:[[0,14,12],[0,-8,8]],
  text:'Two bleached white-pine roots arch high above the South Bay water, strung with eleven netted glass fishing floats in sea-green, amber and cobalt.',
  buildings:[],
  props:[
   {id:'chime',type:'sign',custom:'south-float-chime',x:0,z:-.8,a:0},
   {id:'seat',type:'bench',x:0,z:-4.2,a:0},
   {id:'rock-w',type:'stones',x:-4.4,z:-2.0,a:.4},
   {id:'rock-e',type:'stones',x:4.4,z:-2.0,a:-.3}
  ],
  paths:[[0,-10,0,.5,1.4]],
  people:[],
  finds:[],
  doings:[
   {id:'chime-floats',do:'play',x:0,z:.6,y:1.4,note:7,sound:'note',label:'Set the glass floats chiming',
    lines:['A gentle push sends a ripple down the whole arch. Eleven netted glass spheres knock softly in green, amber and cobalt, ringing clear across the quiet water of South Bay.'],
    night:['The hanging storm lantern turns every blown glass float into a pale green moon rocking over the black water.'],
    rain:['Rain taps on the hollow glass globes, adding a soft bright patter to the wash on the gravel.'],
    winter:['Rime frost coats the hemp netting. The cold glass spheres ring high and clear above the frozen bay.'],
    again:['The netted floats swing slow and steady until the last amber globe settles back into the breeze.']}
  ]
 },

 {id:'up-ended-skiff',size:'stop',kind:'Upright skiff sundial',on:'shore',wild:true,
  name:'The Up-Ended Skiff',x:-10577,z:1111,yaw:3.34,r:26,
  sight:[[0,14,12],[0,-8,8]],
  text:'A red-and-white wooden skiff stands planted nose-up in a ring of twelve whitewashed boulders, with crossed ash oars bolted across her gunwales and a bell at her stem.',
  buildings:[],
  props:[
   {id:'sundial',type:'sign',custom:'south-upright-skiff',x:0,z:3.2,a:0},
   {id:'sign',type:'sign',x:-4.2,z:3.4,a:.3,text:'LAKE NIPISSING SUNDIAL\nIF SHADOW IS WET, PULL HARDER'},
   {id:'bench',type:'bench',x:4.0,z:.2,a:-.4}
  ],
  paths:[[0,-9,0,4.4,1.4]],
  people:[],
  finds:[],
  doings:[
   {id:'ring-sundial',do:'ring',x:0,z:4.6,y:1.5,sound:'bell-ship',label:'Ring the stem bell and check the hour',
    lines:['The stem bell clangs and both ash oars dip smartly in salute. By the boulder shadow it is somewhere between mid-morning and time to check the bilge.'],
    night:['No sun at all, so the upright skiff points straight at the North Star and refuses to tell the hour.'],
    rain:['Rain sheets down the varnished planking. According to the signboard, this means you should have rowed faster.'],
    winter:['Drifted snow buries half the whitewashed dial stones while the crossed oars point stubbornly into the lake wind.'],
    again:['Both oars swing up and drop with a crisp wooden clack. Still the only skiff on the lake that never takes on water.']}
  ]
 },

 {id:'weather-stone',size:'stop',kind:'Roadside weather stone',on:'road',
  name:'The Township Weather Stone',x:35821,z:18729,yaw:0.72,r:26,
  sight:[[0,14,12],[0,-8,8]],
  text:'A grand red-painted timber gallows with a shingled roof stands beside the lonely highway, holding up one ordinary grey granite boulder on a ship’s anchor chain.',
  buildings:[],
  props:[
   {id:'gallows',type:'sign',custom:'south-weather-stone',x:0,z:0,a:0},
   {id:'sign',type:'sign',x:-2.8,z:1.4,a:.25,text:'NIPISSING ROAD WEATHER STONE\nWET: RAIN · SWINGING: WIND · GONE: TORNADO'},
   {id:'hitch',type:'hitch',x:3.6,z:2.2,a:-.3},
   {id:'trough',type:'trough',x:4.0,z:.4,a:-.3}
  ],
  paths:[[0,11.2,0,2.0,1.6]],
  people:[],
  finds:[],
  doings:[
   {id:'shove-stone',do:'turn',x:0,z:2.2,y:1.1,sound:'stone',label:'Give the weather stone a shove',
    lines:['You give the hanging boulder a hearty shove and set it penduluming on its chain. According to the painted board, the road is now experiencing a sudden local gale.'],
    night:['In the ridge lantern’s glow the granite boulder swings dark and heavy. The painted board has no ruling for midnight, which seems fair.'],
    rain:['The stone is thoroughly wet and swaying gently. The township board confirms, with complete scientific confidence, that it is raining.'],
    winter:['A neat cap of snow sits on top of the dangling boulder. You nudge it anyway and a dry puff showers down off the chain.'],
    again:['Another solid push sends the weather stone clanking on its iron links. Still present, so no tornado yet.']}
  ]
 }
]
