// Wild West: new places west of x = -11000 (Highways 64 and 535, the West Arm, and the country behind).
// Batch 1 (first five) + Batch 2 (places 6-11).

export default [
 {id:'the-pickerel',size:'stop',kind:'Roadside monument',on:'road',
  name:'The Pickerel',x:-22460,z:-9060,yaw:-.13,r:46,
  text:'A tin fish twelve metres long sits on timber cradles on the granite ridge above the highway. Steps lead into the mouth.',
  sight:[[0,54,16]],
  buildings:[
   {id:'hut',type:'cabin',x:-11,z:-8,a:.55,name:'Pickerel Works',paint:0x3b584c,seed:41,open:true}
  ],
  props:[
   {id:'pickerel-hull',type:'sign',custom:'pickerel',x:1,z:-1,a:-1.25},
   {id:'road-sign',type:'sign',x:4.2,z:12,a:-.15,text:'THE PICKEREL · STEP INSIDE'},
   {id:'lookout-bench',type:'bench',x:5.5,z:7.5,a:-.45},
   {id:'paint-drums',type:'barrels',x:-8.2,z:-3.2,a:.3},
   {type:'crates',x:-12.8,z:-2.8,a:-.2},
   {type:'woodpile',x:-14.5,z:-10.5,a:.9},
   {type:'lantern',x:-7.5,z:3.5,a:0},
   {type:'lantern',x:6.5,z:3.5,a:0},
   {type:'stones',x:10.5,z:-5.5,a:.4}
  ],
  paths:[
   [0,38,0,7,1.8],
   [0,7,-5.3,1.1,1.6],
   [-11,-5,-5.3,1.1,1.4],
   [0,7,5.5,7.5,1.2]
  ],
  doings:[
   {id:'measure',label:'Check the length board',feet:4,flag:'pickerel-measured',
    lines:[
     'The board says the real one was {feet} feet. The white paint on the figure is still tacky.',
     '{feet} feet now. Arthur has nailed a wider slat to the right to make room.',
     'The mark has reached {feet} feet. The old four still shows under two coats of paint.'
    ],
    rain:'Rain runs off the board. The {feet}-foot mark is still drying.',
    winter:'Frost along the tacks. The notch for {feet} feet is filed deeper than the rest.',
    heard:'miss-pells-school'},
   {id:'enter',
    lines:[
     'The tin rings underfoot. Through the brass hoop of the eye, the highway sits eight metres below.',
     'Cool and hollow inside the jaw. It smells faintly of stove-polish and lake wind.'
    ],
    rain:'Dry as a barn inside the jaw. Rain hammers on the dorsal fin.',
    winter:'Cold tin and a drift of snow on the tongue. The eye stays clear.'},
   {id:'eye-sight',do:'listen',x:-2.21,z:.06,y:1.8,reach:2.8,
    needs:'pickerel-measured',shut:'Arthur’s chalk compass mark sits on the sill. Check the board outside first.',
    label:'Sight along the brass nail in the eye',
    lines:[
     'The nail points dead across the treetops to a grey roof on the far hill.',
     'A thin ribbon of woodsmoke rises from that roof. Someone is home.'
    ],
    night:'One yellow window burns on the far ridge, lined up with the brass nail.'}
  ],
  finds:[
   {id:'scale-card',x:-8.8,z:-6.4,y:.9,label:'Read the notarised weight card',
    text:'Signed by Arthur Dubeau and a witness whose surname is illegible. The length has been crossed out three times, each time larger. Under the clip sit two crowns.',
    give:{gold:2}}
  ],
  people:[
   {id:'arthur',name:'Arthur Dubeau',sex:'m',age:63,craft:'tinsmith',
    looks:'tin-snips in his belt, solder burns on both thumbs, wool cap',temper:'proud',
    day:[[6,'hut','stokes stove'],[8,'pickerel-hull','hammers tin'],[12,'lookout-bench','eats lunch'],[14,'pickerel-hull','polishes fin'],[18,[-3.1,3.4],'checks paint'],[21,'home']],
    home:'hut',
    lines:{
     hello:[
      'Mind the lower teeth. Fourteen-gauge roofing tin takes a keen edge when you shear it cold, and my mill file wore smooth on Tuesday.',
      'You can look out of the left eye. On a clear morning you can see the hill where my brother-in-law lives.',
      'Four feet even on the dock scale, weighed wet in front of two boys from Lavigne. He said it was two.'
     ],
     again:[
      'Have a look at the board when you go down. I found the old scale book behind the stove and it was closer to five.',
      'I put a fresh coat of stove-polish along the dorsal fin this morning so the seam will not rust.'
     ],
     evening:[
      'The last sun hits her gill-plate before dark and shines straight down onto the road.'
     ],
     rain:[
      'Step inside her if the shower gets heavy. Not a single drip comes through the top seam.'
     ],
     winter:[
      'Snow packs inside the jaw by January and takes an hour with the broom to clear.'
     ],
     known:[
      'You went straight up the steps the first day without asking a single foolish question. I remember that.'
     ],
     trouble:[
      'Put that away. A dent in fourteen-gauge tin takes two days to hammer back from the ribs.'
     ],
     about:[
      'A fellow down by the West Arm keeps a whole shed of things taken out of pike. If you ever haul up a boot, take it to him.',
      'My brother-in-law drove past down on the highway in October and did not lift his eyes once.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'after-you',size:'cluster',kind:'One-lane bridge',on:'river',
  name:'After You',x:-36140,z:-5704,yaw:0,r:56,
  text:'Two wagons face each other across a one-lane bridge. Both drivers have built houses.',
  sight:[[-9.5,-4,10],[9.5,44,12],[0,48,12]],
  buildings:[
   {id:'north-house',type:'cabin',x:-9.5,z:-4,a:.45,name:'North Abutment',paint:0x5c6e58,seed:51,open:true},
   {id:'south-house',type:'cabin',x:9.5,z:44,a:-2.65,name:'South Abutment',paint:0x6f5544,seed:52,open:true}
  ],
  props:[
   {id:'bridge',type:'footbridge',x:0,z:8,to:[0,32],w:2.0},
   {id:'north-wagon',type:'cart',x:0,z:4.2,a:0},
   {id:'south-wagon',type:'cart',x:0,z:35.8,a:3.14},
   {id:'north-sign',type:'sign',x:3.4,z:5.8,a:-.2,text:'AFTER YOU'},
   {id:'south-sign',type:'sign',x:-3.4,z:34.2,a:2.94,text:'NO, AFTER YOU'},
   {id:'north-garden',type:'garden',x:-9.5,z:-11.5,a:.1},
   {id:'south-garden',type:'garden',x:9.5,z:51.5,a:-.1},
   {id:'north-bench',type:'bench',x:-4.2,z:2.5,a:.3},
   {id:'south-bench',type:'bench',x:4.2,z:37.5,a:-2.84},
   {type:'woodpile',x:-14.5,z:-6.5,a:.4},
   {type:'woodpile',x:14.5,z:46.5,a:-.4},
   {type:'washing',x:-14.5,z:1.2,a:.8},
   {type:'washing',x:14.5,z:39.2,a:-.8},
   {type:'lantern',x:-2.2,z:7.2,a:0},
   {type:'lantern',x:2.2,z:32.8,a:0}
  ],
  paths:[
   [0,-14,0,8,1.8],
   [0,8,0,32,1.6],
   [0,32,0,54,1.8],
   [-9.5,-1,0,3,1.4],
   [9.5,41,0,37,1.4]
  ],
  beasts:[
   {kind:'horse',x:6.5,z:-3.5,n:1,a:-.8},
   {kind:'horse',x:-6.5,z:43.5,n:1,a:2.3}
  ],
  doings:[
   {id:'wave-north',do:'wave',x:2.2,z:4.5,label:'Wave Mr. Finch across',
    lines:[
     'Mr. Finch touches his hat and waves you back toward the south bank.',
     'Mr. Finch nods gravely and gestures at Mr. Morissette. Nobody moves.',
     'That makes {n} times. Mr. Finch thanks you for your interest and adjusts his oilcloth.'
    ],
    rain:'Mr. Finch lifts his hat an inch under the rain and points across to Mr. Morissette.',
    winter:'Mr. Finch waves a mittened hand toward the far bank. The mare does not lift her head.'},
   {id:'wave-south',do:'wave',x:-2.2,z:35.5,label:'Wave Mr. Morissette across',
    lines:[
     'Mr. Morissette bows from the seat and motions toward the north bank.',
     'He lifts both hands off the reins so there can be no misunderstanding.',
     'Mr. Morissette folds his arms politely. The oats are gone anyway, he reminds you.'
    ],
    rain:'Mr. Morissette tips the water off his cap brim and gestures north.',
    winter:'He taps his boot on the footboard. Half a bridge is his, he says, and not an inch past.',
    heard:'the-doors'},
   {id:'sixth-plank',do:'measure',x:0,z:20,level:1.25,label:'Check the sixth plank',
    lines:[
     'A neat chalk line divides the middle plank in two. North side swept; south side swept.',
     'Scuff marks stop a quarter inch short of the chalk on both sides.',
     'A dry cabbage leaf sits on the north half of the line. Dill seed on the south.'
    ],
    winter:'Two clean shovel edges meet at the chalk line, sharp as a ruler.'}
  ],
  finds:[
   {id:'middle-plank-jar',x:.65,z:20,y:.25,label:'Check the jar on the sixth plank',
    text:'A stoneware jar of pickled beans sits squarely on the middle plank, with a note tucked under it: "For Mr. Finch, with regards. Please do not take this as yielding the crossing." Beside it lies a round of bannock.',
    give:{bannock:1}}
  ],
  people:[
   {id:'walter',name:'Walter Finch',sex:'m',age:56,craft:'teamster',
    looks:'trimmed grey beard, waistcoat buttoned to the throat, folded handkerchief',temper:'courteous',
    day:[[6,'north-house','boils kettle'],[8,'north-wagon','watches bridge'],[12,'north-garden','hoes turnips'],[15,'north-wagon','waits'],[19,'north-bench','sits'],[22,'home']],
    home:'north-house',
    lines:{
     hello:[
      'Good day. If you are on foot, go straight across. Do not mind us. I am waiting for Mr. Morissette.',
      'He reached the timber a half-second before I did. My mother did not raise a man to barge onto a bridge.',
      'Three years in October. The shingles are still dry under the oilcloth, and my turnips came up well this summer.'
     ],
     again:[
      'Still here. He waved at me on Tuesday and I thought we had it settled, but he was only chasing a horsefly.',
      'If you cross over, tell him the kettle is on. Do not tell him to come across first. That would be pressing.'
     ],
     evening:[
      'We light our lanterns at the same hour. He hangs his on the left post so it does not shine in my eyes. A thorough gentleman.'
     ],
     rain:[
      'I lent him my tarpaulin the first autumn. Threw it from the middle plank so neither of us had to claim the bridge.'
     ],
     winter:[
      'In January the creek freezes solid and either of us could drive on the ice. We agreed that would be beneath us.'
     ],
     known:[
      'You are welcome to the bench. Do not try to settle it. A man came through in June and tried to lead my mare across. We both told him to leave.'
     ],
     trouble:[
      'Please put that away. There is enough tension on this crossing without firearms.'
     ],
     about:[
      'They say there is a toll gate in an open field south of here that charges less if you walk round it. I respect a man who keeps to a principle.',
      'Mr. Morissette grows better beans than I do. I leave a cabbage at the middle post on Sundays and he leaves a jar of pickles.'
     ]
    }},
   {id:'eugene',name:'Eugène Morissette',sex:'m',age:59,craft:'carter',
    looks:'neat cap, mended brown coat, twine belt, clean boots',temper:'polite',
    day:[[6,'south-house','stokes stove'],[8,'south-wagon','watches bridge'],[13,'south-garden','picks beans'],[15,'south-wagon','waits'],[19,'south-bench','sits'],[22,'home']],
    home:'south-house',
    lines:{
     hello:[
      'After you, friend. Walk right through. Mr. Finch has the heavier load and the older horse, so naturally he goes first.',
      'I was carrying oats to Lavigne. The horse ate them by the second winter, which lightened my wagon and settled the matter of precedence.',
      'Good soil on this bank. I put in a cellar last autumn. No sense standing in a draft while a man makes up his mind.'
     ],
     again:[
      'Good to see you back. Tell Mr. Finch his chimney is drawing nicely today. He does not like it if I shout across.',
      'Nothing has moved except the alder bushes. We trim them back on alternate Thursdays.'
     ],
     evening:[
      'He plays a mouth organ after supper. I tap my boot on the porch. It is very companionable, from forty feet.'
     ],
     rain:[
      'I am glad I put cedar shakes on this roof. His came off his own wagon, which I consider an unfair advantage in October.'
     ],
     winter:[
      'We shovel our own halves of the bridge. Exactly to the sixth plank. Not an inch past.'
     ],
     known:[
      'Take a turnip if you like. Not the big one. That is going to the middle plank on Sunday.'
     ],
     trouble:[
      'Lower that at once. Mr. Finch and I keep a civil crossing.'
     ],
     about:[
      'Somebody walked out from the north woods last spring talking about twenty-three doors standing in the grass. I told him I had enough to watch right here.',
      'A finer neighbour than Walter Finch you will not find. Stubborn as a cedar stump, mind you.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'the-doors',size:'stop',kind:'Meadow of doors',on:'bush',
  name:'The Doors',x:-27500,z:-12900,yaw:.2,r:44,
  text:'Twenty-three doors in their frames stand in the open grass. None of them have walls.',
  sight:[[0,36,16],[8,28,10]],
  buildings:[
   {id:'leanto',type:'leanto',x:0,z:-19,a:0,name:'Hinge Bench',paint:0x6d5a47,seed:61,open:true}
  ],
  props:[
   {id:'door-meadow',type:'sign',custom:'doors',x:0,z:0,a:0},
   {id:'hinge-crates',type:'crates',x:-3.5,z:-17.5,a:.2},
   {id:'oiler-bench',type:'bench',x:4.5,z:-16.5,a:-.35},
   {type:'woodpile',x:-5.5,z:-20.5,a:1.2},
   {id:'yellow-lamp',type:'lantern',x:6.4,z:2.7,a:0},
   {type:'lantern',x:-2.8,z:-16.2,a:0},
   {type:'sign',x:4.2,z:16.5,a:-.25,text:'PLEASE KNOCK'}
  ],
  paths:[
   [0,-18,0,26,1.6],
   [-10,0,10,0,1.2],
   [0,-15,4.5,-16.5,1.1]
  ],
  doings:[
   {id:'door-1',answer:2,
    lines:[
     'It knocked before your knuckles touched the paint.',
     'Two quick raps from the empty air on the far side.',
     '“I heard you coming up the path.”'
    ]},
   {id:'door-3',
    winter:'The far side of the sill is swept bare to the grass, though nobody has walked past.'},
   {id:'door-9',
    lines:[
     'The latch catches until you lift with your thumb. Nothing behind it but timothy grass.',
     'It swings wide with a dry sigh.'
    ],
    rain:'Swollen tight in the frame. It gives half an inch and refuses the rest.'},
   {id:'door-11',
    lines:[
     '“Entrez donc.”',
     '“Fermez la porte, il y a un courant d’air.”',
     '“On ne passe pas par derrière, monsieur.”'
    ]},
   {id:'door-14',
    lines:[
     '“Your boots want grease.”',
     '“South by the creek, two men are still waiting on a bridge.”'
    ],
    heard:'after-you'},
   {id:'door-17',
    lines:[
     'A small bright click from the latch, as if someone checked it and went back to bed.',
     'Warm pine under your palm, though the sun is off it.'
    ],
    night:'The brass latch clicks once by itself in the lantern light.'},
   {id:'door-19',
    lines:[
     'Silence. It is waiting for news.',
     '“Well? What did they say at the pier?”',
     'A faint hum behind the panels, then nothing.'
    ]}
  ],
  finds:[
   {id:'hinge-tin',x:-2.8,z:-17.2,y:.7,label:'Check the tin of spare hardware',
    text:'Six brass hinges, three porcelain knobs, and a card in neat pencil: "Door 11 answers only in French. Door 19 answers only if you bring news." Under the paper sits a small flask of oil.',
    give:{oil:1}}
  ],
  people:[
   {id:'mabel',name:'Mabel Corrigan',sex:'f',age:48,craft:'caretaker',
    looks:'oilcan in her apron pocket, wool shawl, grey hair pinned with a brass nail',temper:'dry',
    day:[[6,'leanto','fills oilcan'],[8,'door-meadow','oils hinges'],[12,'oiler-bench','eats lunch'],[14,'door-meadow','checks latches'],[18,'yellow-lamp','lights lantern'],[21,'home']],
    home:'leanto',
    lines:{
     hello:[
      'Knock before you open any of them. I do not care that you can walk round the back. It is rude.',
      'Number nine sticks in damp weather. Lift the latch with your thumb and give it a shoulder.',
      'Do not touch the red one by the path. That one knocks first.'
     ],
     again:[
      'Back for another go? Number fourteen answered a fellow from Cache Bay on Thursday. Told him his chimney needed sweeping. It did.',
      'I oiled every hinge this morning. If one still squeaks, it is doing it on purpose.'
     ],
     evening:[
      'At dusk the latch on the small yellow one clicks all by itself. I leave a lantern beside it so it does not feel overlooked.'
     ],
     rain:[
      'Rain swells the pine frames. Four of them refuse to open until the sun comes back, which I can hardly blame them for.'
     ],
     winter:[
      'Snow drifts right through the empty frames, except number three. Number three stays swept clean on the far side.'
     ],
     known:[
      'They know your knock now. You can tell by the sound of the wood.'
     ],
     trouble:[
      'Take that nonsense outside. Well, further outside.'
     ],
     about:[
      'A surveyor passed through last week looking for a missing mile of road over west of here. He knocked on number seven and walked away very quickly.',
      'Down south by the creek, two men have sat on opposite ends of a bridge for three years. At least my doors make up their minds.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'miss-pells-school',size:'camp',kind:'Bush schoolhouse',on:'bush',
  name:'Miss Pell’s School',x:-40500,z:5500,yaw:1.4,r:42,
  text:'A one-room schoolhouse in a clearing off the bush trail. A bell hangs over the door. One horse is tied to the rail.',
  buildings:[
   {id:'school',type:'school',x:0,z:-6,a:0,name:'Miss Pell’s School',paint:0x9b4638,seed:71,open:true},
   {id:'cabin',type:'cabin',x:-12,z:-11.5,a:.35,name:'Pell Cottage',paint:0x73604b,seed:72,open:false},
   {id:'privy',type:'privy',x:11,z:-12,a:-.4,paint:0x66594c,seed:73}
  ],
  props:[
   {id:'school-sign',type:'sign',x:3.8,z:11.5,a:.12,text:'KEEP QUIET · CLASS IN'},
   {id:'swing',type:'swing',x:-8,z:4,a:.3},
   {id:'hitch',type:'hitch',x:9,z:3.5,a:-.2},
   {id:'pump',type:'pump',x:-5.8,z:-.5,a:0},
   {id:'yard-bench',type:'bench',x:4.2,z:7.5,a:-.5},
   {type:'woodpile',x:8,z:-7.5,a:1.5},
   {type:'garden',x:-12.5,z:-4.2,a:.2},
   {type:'lantern',x:-4.2,z:4,a:0},
   {type:'lantern',x:4.2,z:4,a:0}
  ],
  paths:[
   [0,-10,0,26,1.6],
   [-10,-9,0,4,1.2],
   [0,4,9,3.5,1.2],
   [0,4,-8,4,1.1]
  ],
  beasts:[
   {kind:'horse',x:10,z:5.5,n:1,a:-.6},
   {kind:'hen',x:-10.5,z:-3,n:4}
  ],
  doings:[
   {id:'school-bell',do:'ring',x:-2,z:-.4,label:'Ring the school bell',
    lines:[
     'The bell clangs across the clearing. Miss Pell opens the door and says it is not three o’clock.',
     'Anselme starts on his bench and drops his chalk. Miss Pell glares through the glass.',
     'Ring number {n}. Miss Pell holds up her birch ruler without leaving the desk.'
    ],
    night:'The bell carries a mile through the dark spruce. A shutter bangs open at the cottage.',
    rain:'The wet rope squeaks. Inside, Anselme shouts seven times six louder to beat the tin roof.'},
   {id:'recite-sevens',do:'call',x:-1.4,z:-5.6,label:'Recite the sevens',
    lines:[
     'Miss Pell listens to seven times eight and gives you eight out of ten for mumbling the fifty-six.',
     'Anselme mouths the numbers behind his slate. Miss Pell raps the desk once.',
     'Attempt {n}. She marks a small chalk star on the edge of the desk and wipes it off before Anselme sees.'
    ],
    heard:'the-pickerel'},
   {id:'feed-mare',do:'feed',x:9.4,z:4.8,label:'Give the mare a handful of grain',cost:{grain:1},
    short:'She sniffs your empty sleeve and turns back to the hitching rail.',
    lines:[
     'She takes the grain off your palm and nudges your shoulder for more.',
     'Anselme’s mare chews slowly, watching the schoolhouse door.'
    ],
    winter:'Her breath plumes white over your hand as she clears the last oats.'}
  ],
  finds:[
   {id:'anselmes-slate',x:1.5,z:-4.5,y:.85,label:'Look at the slate on the front desk',
    text:'Rows of careful letter B’s, each leaner than the last. In the corner, in a small fierce hand: "GOOD. NOW DO SEVEN TIMES SEVEN." A stick of chalk and an oatcake sit beside the sponge.',
    give:{oatcakes:1}}
  ],
  people:[
   {id:'nora',name:'Nora Pell',sex:'f',age:9,craft:'teacher',
    looks:'braids tied with red string, chalk on her nose, her mother’s apron folded twice at the waist',temper:'strict',
    day:[[7,'cabin','feeds hens'],[8,'school','teaches sevens'],[12,'yard-bench','eats apple'],[13,'school','teaches spelling'],[16,'swing','swings'],[20,'home']],
    home:'cabin',
    lines:{
     hello:[
      'Take your hat off if you are coming in. We are in the middle of the sevens, and Anselme is behind.',
      'I am Miss Pell until three o’clock. After three I have to feed the hens, and you may call me Nora.',
      'No whispering through the window. He loses his place at seven times six every single morning.'
     ],
     again:[
      'You are late. Sit on the back bench if you are staying, and do not mouth the answers to him.',
      'He got seven times eight right yesterday. Then he got pleased with himself and forgot seven times four.'
     ],
     evening:[
      'School is out. He stayed an extra hour to copy the capitals, so I gave him half my apple.'
     ],
     rain:[
      'Rain on the tin roof makes it hard to hear him spell. I make him stand beside the stove and shout.'
     ],
     winter:[
      'He comes on snowshoes when the drifts are up. Says he has waited sixty years for his letters and will not be stopped by a snowbank.'
     ],
     known:[
      'You have neat handwriting. I checked the slate you left. Do not tell Anselme, it will discourage him.'
     ],
     trouble:[
      'Put that away this instant. No weapons in the schoolyard. I will write a note to your mother.'
     ],
     about:[
      'Anselme built timber cribs for fifty years without knowing a seven from a nine. He wants to read the letters his daughter sends from Ottawa by himself.',
      'If you ride south to the highway, look up on the hill. Mr. Dubeau built a fish out of tin. I gave him six out of ten for spelling on the sign.'
     ]
    }},
   {id:'anselme',name:'Anselme Roy',sex:'m',age:71,craft:'pupil',
    looks:'white beard tucked into his braces, slate under his arm, ink on his knuckles',temper:'earnest',
    day:[[7,'hitch','ties mare'],[8,'school','writes letters'],[12,'yard-bench','sits'],[13,'school','reads primer'],[16,'hitch','brushes mare'],[21,'home']],
    home:'school',
    lines:{
     hello:[
      'Quiet, now. Miss Pell is looking at the clock. Do you happen to know what seven eights are? Never mind, she will hear you.',
      'I can read the big words on the flour sack already. It is the little ones with no shape to them that slip away.',
      'Strictest teacher on the lake. Made me write the letter B forty times yesterday because the bottom loop was fat.'
     ],
     again:[
      'Good morning. Do not make me laugh. I got kept in past three on Wednesday for laughing at a jay on the sill.',
      'I brought her a jar of maple sugar for the desk. She gave it back and said bribery was not on the slate.'
     ],
     evening:[
      'She dismissed me at four with a star drawn in chalk on my sleeve. I am not brushing this coat till Sunday.'
     ],
     rain:[
      'My mare does not mind the wet, and the school stove draws well. Best dry bench in the township.'
     ],
     winter:[
      'I light the stove for her at seven before she walks over from the cottage. She still marks me tardy if my slate is not wiped.'
     ],
     known:[
      'I read three lines of my daughter’s letter last night without asking anybody. Stopped at the fourth word, mind you. It had a Q in it.'
     ],
     trouble:[
      'Easy, friend. Miss Pell is nine years old and she has a heavy birch ruler.'
     ],
     about:[
      'She is a good teacher. Does not let an old man off easy just because his knees crack when he stands up to recite.',
      'My cousin keeps bees over east of the highway. Eleven hives, all tuned like a pipe organ, or so he claims. Never went near them myself.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'the-warm-rock',size:'stop',kind:'Granite islet',on:'island',
  name:'The Warm Rock',x:-16920,z:-5480,yaw:-1.57,r:30,wild:true,
  text:'Flat granite that holds the afternoon sun long after the wind drops. One bench, facing west.',
  sight:[[0,26,14]],
  buildings:[],
  props:[
   {id:'landing',type:'jetty',x:0,z:-15,to:[0,-32],w:1.8},
   {id:'sunset-bench',type:'bench',x:0,z:4,a:0},
   {type:'stones',x:5.5,z:1.5,a:.4}
  ],
  paths:[
   [0,-16,0,6,1.1]
  ],
  doings:[
   {id:'warm-stone',do:'sit',x:2.2,z:7.5,a:0,y:.22,label:'Sit on the warm stone',
    lines:['The granite still holds the heat of the afternoon.','Water laps softly under the shelf.'],
    night:'The stone is cool now. Stars sit plain in the black water.'}
  ],
  finds:[],
  people:[],
  jobs:[]
 },

 {id:'the-steeple',size:'stop',kind:'Drowned church',on:'shore',
  name:'The Steeple',x:-34500,z:-4950,yaw:.79,r:48,
  text:'A white church roof and copper belfry stand up out of the West Arm. The nave windows sit flush with the water.',
  sight:[[0,28,16],[0,-22,10]],
  buildings:[
   {id:'rectory',type:'cabin',x:-8,z:-7,a:.35,name:'Old Rectory',paint:0x666d66,seed:81,open:true}
  ],
  props:[
   {id:'drowned-church',type:'sign',custom:'drowned-roof',x:0,z:24,a:0},
   {id:'shore-jetty',type:'jetty',x:0,z:5,to:[0,13],w:1.8},
   {id:'parish-boat',type:'rowboat',x:5.5,z:5.5,a:.25},
   {id:'shore-bench',type:'bench',x:-4.5,z:2.5,a:.25},
   {id:'jetty-lamp',type:'lantern',x:1.3,z:12.5,a:0},
   {type:'lantern',x:-5.2,z:-3.2,a:0},
   {type:'woodpile',x:-12.5,z:-9.5,a:.4},
   {type:'sign',x:4.5,z:-1,a:-.2,text:'ST. JUDE OF THE ARM · MATINS AT SEVEN'}
  ],
  paths:[
   [0,-18,0,6,1.6],
   [-8,-4,0,4,1.3],
   [0,4,-4.5,2.5,1.1]
  ],
  beasts:[
   {kind:'duck',x:8,z:15,n:3}
  ],
  doings:[
   {id:'row-nave',do:'row',x:0,z:14,level:0,to:{x:0,z:30},reach:3.2,
    label:'Row out to the drowned window',
    lines:['The skiff slides between the sunken eaves toward the open arch.'],
    finish:'The bow nudges the white sill of the nave window. Green water fills the pews below.',
    flag:'steeple-rowed'},
   {id:'nave-bell',do:'ring',x:0,z:30,level:0,reach:3.6,sound:'bell-ship',flag:'steeple-rung',shared:true,
    label:'Pull the wet bell rope through the window',
    lines:[
     'The brass bell swings once in the copper belfry. The note runs a mile down the bay.',
     'That makes {all} rings since the dam went in. A pair of ducks lift off the ridge beam.',
     'The hemp rope is heavy with lake water, and the clapper still strikes clean.'
    ],
    winter:'Ice flakes off the belfry louvers when the bell turns.',
    heard:'pike-museum'},
   {id:'pew-echo',do:'listen',x:0,z:29.5,level:0,reach:3.6,
    needs:'steeple-rung',shut:'Only wind through the belfry. Try the bell rope at the window first.',
    label:'Listen inside the flooded nave',
    lines:[
     'Beneath the ringing, a long low hum rises from the drowned floorboards like a held organ stop.',
     'Ripples tap the choir rail one by one, in even four-four time.'
    ],
    night:'The water inside the arch holds the lantern reflection steady as a votive candle.'}
  ],
  finds:[
   {id:'hymnal-box',x:-6.2,z:-5.2,y:.85,label:'Open the tin box beside the stove',
    text:'Twelve water-swollen hymnals pressed flat under two flatirons, and a parish roll listing fourteen families who still row out for Easter. Inside the front cover sits a dry candle and a brass token.',
    give:{gold:1}}
  ],
  people:[
   {id:'luc',name:'Father Luc Tessier',sex:'m',age:72,craft:'priest',
    looks:'faded black cassock hemmed up from the mud, knit wool wristlets, spectacles on a cord',temper:'gentle',
    day:[[6,'rectory','lights stove'],[7,'shore-jetty','rings matins'],[11,'shore-bench','dries hymnals'],[15,'rectory','writes parish roll'],[19,'jetty-lamp','trims lantern'],[21,'home']],
    home:'rectory',
    lines:{
     hello:[
      'Please mind the bottom plank on the jetty, it stays slick after a west wind, and I have been meaning to tack burlap over it since June.',
      'The water came up nine feet when they closed the sluices in eighty-nine, and we never did get the harmonium out of the gallery in time. I worry the reeds have rusted right through by now.',
      'If you have a skiff, you can row straight up to the east arch. The bell rope still hangs dry enough to pull.'
     ],
     again:[
      'Oh, good, you came back. Did the bell sound a little flat to you today? I keep thinking the dampness gets into the bronze, though the blacksmith tells me bronze does not care.',
      'Two canoes came round the point on Sunday morning and stayed through the whole psalm. I was terribly afraid the rain would spoil their lunch.'
     ],
     evening:[
      'I hang the lantern at the end of the planks before dusk so nobody bumps the gable in the dark. The white boards are hard to judge on grey water.'
     ],
     rain:[
      'Rain makes the bay rise two inches by morning. I go down with a stick and check the window sill before breakfast.'
     ],
     winter:[
      'When the ice locks tight around the nave I can walk straight out to the window without getting my boots wet. Only I worry about the thaw every March.'
     ],
     known:[
      'You pulled the rope gently last time. Some fellows yank it till the whole belfry shudders.'
     ],
     trouble:[
      'Oh dear, please put that down. There is nothing out here to shoot, only grebes and the old shingle roof.'
     ],
     about:[
      'Gordon McLachlan has a fishing shed north up the Arm where he keeps odd things cut out of pike. I gave him our missing vestry key once, though it turned out to be a padlock key from a railway car.',
      'Sometimes when the bay goes dead calm in August you can still see the brass candle-sticks sitting straight on the altar.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'pike-museum',size:'stop',kind:'Fishery shed',on:'shore',
  name:'Pike Museum',x:-39500,z:940,yaw:.79,r:42,
  text:'A weathered netshed on a granite point of the West Arm. Shelves along the wall hold things taken out of pike.',
  sight:[[0,-26,12],[0,24,12]],
  buildings:[
   {id:'shed',type:'netshed',x:0,z:-4,a:0,name:'Pike Museum',paint:0x465b53,seed:82,open:true}
  ],
  props:[
   {id:'museum-jetty',type:'jetty',x:0,z:12,to:[0,26],w:1.8},
   {id:'fish-rack',type:'fishrack',x:-7.5,z:2.5,a:.4},
   {id:'gill-nets',type:'nets',x:7.5,z:1,a:-.3},
   {id:'work-table',type:'table',x:-5.5,z:-2.5,a:.2},
   {id:'shed-boat',type:'rowboat',x:6.5,z:9.5,a:-.4},
   {id:'museum-sign',type:'sign',x:4.8,z:-12,a:-.18,text:'PIKE MUSEUM · FOUND INSIDE'},
   {id:'pier-lamp',type:'lantern',x:1.3,z:25.2,a:0},
   {type:'lantern',x:-3.8,z:2.2,a:0},
   {type:'barrels',x:6.2,z:-5.2,a:.3},
   {type:'bench',x:-4.2,z:7.5,a:.35},
   {type:'washing',x:-11.5,z:-6,a:.5}
  ],
  paths:[
   [0,-22,0,12,1.6],
   [-6,2,0,4,1.2],
   [0,7,-4.2,7.5,1.1]
  ],
  beasts:[
   {kind:'duck',x:-6,z:19,n:2},
   {kind:'cat',x:3.2,z:-1.5,n:1}
  ],
  doings:[
   {id:'donate-pike',do:'donate',x:-4.6,z:-2.5,y:.85,cost:{fish:1},flag:'pike-donor',shared:true,
    short:'Gordon peers into your basket. Bring a whole fish if you want it opened on the table.',
    label:'Hand Gordon a fish for the table',
    lines:[
     'Gordon slits it cleanly and sets a bent brass cufflink on the pine shelf. Exhibit number {all}.',
     'Inside this one: a glass marble and half a leather bootlace. Gordon labels both in pencil. {all} on the shelf now.',
     'Nothing in the belly but two minnows and a copper penny from eighty-four. Gordon puts the penny in the jar. Total {all}.'
    ],
    heard:'the-steeple'},
   {id:'back-shelf',do:'listen',x:1.8,z:-4.8,y:.9,
    needs:'pike-donor',shut:'A flour sack covers the top shelf. Gordon only lifts it for folk who have brought a fish to the table.',
    label:'Listen to the watch on the top shelf',
    lines:[
     'Taken from a twenty-four-pounder off Goose Point in ninety-one. The brass watch still ticks five minutes slow.',
     'Gordon winds it every Sunday with a watch key he took out of a smaller pike two summers later.'
    ],
    night:'In the quiet shed the watch ticks loud enough to hear from the doorway.'}
  ],
  finds:[
   {id:'shelf-ledger',x:-1.6,z:-4.2,y:.9,label:'Read the shelf catalogue',
    text:'Forty-one entries in blue ink: three spoons, one silver thimble, two pipe stems, a baby’s moccasin, and a brass surveyor’s plumb bob. Tucked inside the back page lies a spare fishing lure and a crown.',
    give:{gold:1}}
  ],
  people:[
   {id:'gordon',name:'Gordon McLachlan',sex:'m',age:67,craft:'collector',
    looks:'rubber apron spotted with scales, pencil behind his ear, silver watch chain',temper:'chatty',
    day:[[6,'shed','opens shutters'],[8,'work-table','cleans fish'],[12,'shed','polishes brass'],[15,'museum-jetty','watches lines'],[18,'pier-lamp','lights lantern'],[21,'home']],
    home:'shed',
    lines:{
     hello:[
      'Come right in, mind the bucket by the sill, that is soaking a harness buckle I took out of a jackfish last Thursday, no, Wednesday, because Wednesday was when my nephew brought the salt pork from Verner and we got talking about his mother’s rheumatism, which reminds me, have you seen the silver spoon on shelf two?',
      'Everyone thinks it is the big ones that swallow the good brass, twenty-pounders and up, only the best pocketwatch I ever found was inside a skinny twelve-pounder off the narrows in ninety-one, or maybe ninety-two, the year the ice went out late and the steamer lost her rudder pin.',
      'Bring me any fish you haul out of the Arm and I will open it right here on the pine boards and put your name on the card.'
     ],
     again:[
      'Ah, it is yourself! I meant to tell you last time about the brass thimble, wait, where did I set the card? Anyway, my cousin swore it belonged to his wife’s sister who dropped it off a wharf in Callander, which is thirty miles east, though pike do travel when the smelt run.',
      'The cat knocked the glass jar of buttons off the rail this morning and I spent an hour sorting the bone ones from the pearl ones.'
     ],
     evening:[
      'I put the lantern out at the end of the jetty so the boys trolling at dusk know where the rock shelf ends, because last August a fellow tore two planks out of his skiff right there and lost a perfectly good tin bailer that turned up in a pickerel three weeks later.'
     ],
     rain:[
      'Wet days are best for cleaning brass. I sit by the stove with vinegar and ash and go right down the second shelf, though half the time I start reading the old dates on the cards and forget which spoon I polished.'
     ],
     winter:[
      'Folk fish through the ice right off the point in February and bring the bellies straight up to the stove. Cold work on the fingers, mind you.'
     ],
     known:[
      'Your card is pinned right beside the top shelf now, under the watch. I wrote the date in ink so the damp will not lift it.'
     ],
     trouble:[
      'Easy now, put that away before you knock down shelf three, there is a porcelain doorknob up there that took me ten years to dry out.'
     ],
     about:[
      'Down the bay is old Father Tessier’s drowned church, you can see the copper cross from the point on a clear morning. He brought me a rusty key once thinking it was his vestry key, only it had a railway stamp on the bow.',
      'There is a tinsmith over on the highway who built a giant fish out of roofing sheets. Never once asked me what goes inside one.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'the-tuned-hives',size:'stop',kind:'Apiary',on:'bush',
  name:'The Tuned Hives',x:-30600,z:12400,yaw:0,r:42,
  text:'Eleven white beehives stand in a curve across a sunny clearing, each pitched a step higher than the last.',
  sight:[[0,32,12]],
  buildings:[
   {id:'honeyhouse',type:'cabin',x:0,z:-9,a:0,name:'Honey House',paint:0x9b7a3c,seed:83,open:true}
  ],
  props:[
   {id:'hive-row-1',type:'beehives',x:-7.5,z:1.5,a:.25},
   {id:'hive-row-2',type:'beehives',x:-2.6,z:-.6,a:.08},
   {id:'hive-row-3',type:'beehives',x:2.6,z:-.6,a:-.08},
   {id:'hive-row-4',type:'beehives',x:7.5,z:1.5,a:-.25},
   {id:'clover-patch',type:'garden',x:-10.5,z:-6.5,a:.2},
   {id:'smoker-bench',type:'bench',x:6.5,z:8,a:-.5},
   {id:'apiary-sign',type:'sign',x:4.2,z:13.5,a:-.15,text:'ELEVEN HIVES · DO NOT WHISTLE'},
   {type:'lantern',x:-3.8,z:-4.8,a:0},
   {type:'lantern',x:3.8,z:-4.8,a:0},
   {type:'barrels',x:7.5,z:-8.5,a:.4},
   {type:'woodpile',x:-8,z:-12.5,a:.9}
  ],
  paths:[
   [0,26,0,5,1.6],
   [0,5,-7.5,1.5,1.2],
   [0,5,7.5,1.5,1.2],
   [0,5,0,-5,1.3],
   [0,5,6.5,8,1.1]
  ],
  beasts:[
   {kind:'hen',x:-9.5,z:-3.5,n:3}
  ],
  doings:[
   {id:'hive-c',do:'play',x:-7.5,z:2.8,note:0,order:1,
    label:'Tap the bass hive on the left',
    lines:['A low warm hum answers through the pine lid. First note held steady.']},
   {id:'hive-e',do:'play',x:-2.6,z:.8,note:4,order:2,
    label:'Tap the third hive',
    lines:['The brood box answers a major third higher.']},
   {id:'hive-g',do:'play',x:2.6,z:.8,note:7,order:3,
    label:'Tap the fifth hive',
    lines:['A clear bright fifth rises out of the entrance board.']},
   {id:'hive-high',do:'play',x:7.5,z:2.8,note:10,order:4,flag:'hive-chord',
    label:'Tap the treble hive on the right',
    lines:['A high thin hum answers from the top super. Try from the left box to the right.'],
    finish:'All eleven hives catch the chord together and settle into one warm golden drone across the clearing.',
    heard:'miss-pells-school'},
   {id:'queen-seat',do:'sit',x:0,z:2.2,a:0,y:.42,
    needs:'hive-chord',shut:'The guard bees circle close. Tap the four hives in order from left to right so they know your hand.',
    label:'Sit between the singing hives',
    lines:[
     'The bees stream past your shoulders without a single bump, heavy with clover pollen.',
     'Warm wax, basswood blossom, and one steady chord in the sunshine.'
    ],
    night:'Inside the dark boxes the cluster hums half a tone lower for the night.'}
  ],
  finds:[
   {id:'wax-cup',x:2.2,z:-7.8,y:.85,label:'Look inside the honey house window',
    text:'Three jars of pale basswood honey, a cedar pitch-pipe whittled with eleven notches, and a small cake of yellow beeswax. Beside the jar sits a stick of maple sugar.',
    give:{sugar:1}}
  ],
  people:[
   {id:'emile',name:'Émile Turcotte',sex:'m',age:54,craft:'beekeeper',
    looks:'linen veil pushed back over a straw hat, cedar smoke tin, warm sunburned hands',temper:'cheerful',
    day:[[6,'honeyhouse','lights smoker'],[8,'hive-row-2','checks comb'],[12,'smoker-bench','eats bread and honey'],[14,'hive-row-3','tunes entrance'],[18,'honeyhouse','jars honey'],[21,'home']],
    home:'honeyhouse',
    lines:{
     hello:[
      'Good morning! Smell that clover on the wind? The basswood opened on Tuesday and they have been working since five o’clock.',
      'Walk right along the front if you like, only walk slowly and keep your hands easy. Start at the left box and tap each row in turn and you will hear the whole chord.',
      'Eleven strong colonies, every one of them overwintered clean. Best summer I have had in twenty years.'
     ],
     again:[
      'Welcome back! The third hive put on four pounds of comb since you were here. Have a listen when you go past.',
      'Sun like this makes the whole clearing smell like warm bread.'
     ],
     evening:[
      'When the dew settles they fan the nectar all evening to dry it down. Stand by the lanterns after supper and you can feel the hum in your boots.'
     ],
     rain:[
      'A gentle rain washes the dust off the goldenrod and brings the nectar up fresh tomorrow. They stay tucked inside and tidy the cells.'
     ],
     winter:[
      'I wrap the boxes in tar paper and dry straw and leave them twenty pounds of stores apiece. Put your ear to the side in January and you hear them warm as a kettle.'
     ],
     known:[
      'They know your step now! Once a colony settles to your chord you can sit right in the middle of the arc without a veil.'
     ],
     trouble:[
      'Whoa, easy friend, put that down! Sudden swings put the guard bees on edge and nobody wants a sting on a fine day.'
     ],
     about:[
      'My cousin Anselme is up north at Miss Pell’s school learning his letters. Sent me a card last month with every single letter straight as a fence post.',
      'A neighbour told me there is a toll gate up north of the lake where you can walk right round in the grass. Hope she has clover in her ditch.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'the-gate',size:'stop',kind:'Field toll',on:'bush',
  name:'The Gate',x:-19200,z:-14800,yaw:0,r:40,
  text:'A single timber toll bar stands across a dirt track in an open meadow. There is no fence on either side.',
  sight:[[0,32,12]],
  buildings:[
   {id:'booth',type:'leanto',x:-6.5,z:-2,a:.35,name:'Toll Booth',paint:0x5e5446,seed:84,open:true}
  ],
  props:[
   {id:'toll-bar',type:'fence',x:-4.2,z:2.5,to:[4.2,2.5]},
   {id:'gate-sign',type:'sign',x:5.8,z:5.5,a:-.2,text:'TOLL: ONE CROWN · WALKING ROUND: FREE'},
   {id:'gate-lamp',type:'lantern',x:-4.6,z:2.8,a:0},
   {id:'gate-flag',type:'flag',x:-6.5,z:-5.2,a:0,colour:0x8c3a2b},
   {id:'gate-bench',type:'bench',x:-6.5,z:4.5,a:.45},
   {id:'gate-hitch',type:'hitch',x:9.5,z:-1.5,a:-.3},
   {type:'woodpile',x:-10.5,z:-3.5,a:.5},
   {type:'crates',x:-9.5,z:1.2,a:.2}
  ],
  paths:[
   [0,26,0,-16,1.6],
   [-6.5,0,0,2.5,1.2],
   [0,2.5,-6.5,4.5,1.1]
  ],
  beasts:[
   {kind:'horse',x:10.5,z:-3,n:1,a:-.5}
  ],
  doings:[
   {id:'pay-toll',do:'bribe',x:-2.2,z:3.8,cost:{gold:1},flag:'gate-paid',shared:true,
    short:'Your purse is light. Did you know the grass on the right is dry today?',
    label:'Pay one crown at the toll bar',
    lines:[
     'Maeve drops the crown into a tin cup and lifts the bar cleanly. That makes {all} honest crossings this year.',
     'She marks a neat stroke in her ledger. {all} travellers have chosen the bar over the ditch.'
    ],
    heard:'the-hermits'},
   {id:'lift-bar',do:'turn',x:0,z:2.5,
    needs:'gate-paid',shut:'The iron pin stays dropped until you have paid the crown. The grass on either side is wide open.',
    label:'Lift the counterweight bar yourself',
    lines:[
     'The cedar pole swings up smoothly on its iron pin. Maeve gives you a quiet nod from the booth.',
     'You lower the bar behind you until the pin clicks back into the slot.'
    ],
    night:'The counterweight creaks in the lantern light and settles back on its rest.'}
  ],
  finds:[
   {id:'toll-book',x:-5.6,z:-1.2,y:.85,label:'Look at the open toll ledger',
    text:'Two columns ruled in red pencil: "THROUGH THE BAR: 19" and "ROUND THE RIGHT POST: 412". Underneath, a folded handkerchief holds two oatcakes.',
    give:{oatcakes:2}}
  ],
  people:[
   {id:'maeve',name:'Maeve Phelan',sex:'f',age:61,craft:'tollkeeper',
    looks:'grey shawl pinned with brass, tin coin-cup at her elbow, sharp quiet eyes',temper:'inquiring',
    day:[[6,'booth','brews tea'],[8,'gate-bench','watches track'],[13,'booth','counts ledger'],[16,'gate-bench','watches track'],[19,'gate-lamp','lights lantern'],[21,'home']],
    home:'booth',
    lines:{
     hello:[
      'Will you be going through the bar today, or round by the juniper?',
      'Have you noticed how much shorter the straight track is by three full paces?',
      'Would you care for a paper receipt if you pay the crown?'
     ],
     again:[
      'Back from the west already, or did you only walk round to see the other side of the sign?',
      'Did the mud hold up on the grass track, or are your boots wet?'
     ],
     evening:[
      'Should I leave the lantern high on the left post so folk can find the gap in the dark?'
     ],
     rain:[
      'Does it seem fair to you that the free path turns to clay in October while the toll track stays gravel?'
     ],
     winter:[
      'When the snow drifts four feet deep on both sides, do you know how many folk suddenly remember where the bar is?'
     ],
     known:[
      'Since you paid once already, would you rather work the counterweight yourself?'
     ],
     trouble:[
      'Why would a person draw steel at a gate with forty yards of open meadow on both sides?'
     ],
     about:[
      'Have you met the two men living alone together in the deep bush west of here?',
      'Did Walter Finch ever get across that creek south of us, or is he still waiting on his neighbour?'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'the-hermits',size:'cluster',kind:'Two solitudes',on:'bush',
  name:'The Hermits',x:-35800,z:-15400,yaw:0,r:46,
  text:'Two tidy cabins stand forty paces apart in the deep bush, facing away from each other. A single clothesline runs between them.',
  sight:[[0,34,14],[-14,-2,10],[14,-2,10]],
  buildings:[
   {id:'west-cabin',type:'cabin',x:-14,z:-2,a:-1.57,name:'West Solitude',paint:0x576158,seed:85,open:true},
   {id:'east-cabin',type:'cabin',x:14,z:-2,a:1.57,name:'East Solitude',paint:0x6e5948,seed:86,open:true}
  ],
  props:[
   {id:'shared-well',type:'well',x:0,z:-2,a:0},
   {id:'shared-line',type:'washing',x:0,z:4.5,a:0},
   {id:'west-bench',type:'bench',x:-18.5,z:-2,a:-1.57},
   {id:'east-bench',type:'bench',x:18.5,z:-2,a:1.57},
   {id:'west-wood',type:'woodpile',x:-13,z:-8.5,a:.2},
   {id:'east-wood',type:'woodpile',x:13,z:-8.5,a:-.2},
   {id:'west-lamp',type:'lantern',x:-17.8,z:.8,a:0},
   {id:'east-lamp',type:'lantern',x:17.8,z:.8,a:0},
   {type:'sign',x:-7.5,z:12,a:.2,text:'NO VISITORS'},
   {type:'sign',x:7.5,z:12,a:-.2,text:'ALSO NO VISITORS'}
  ],
  paths:[
   [0,26,0,-2,1.5],
   [-18,-2,18,-2,1.2],
   [0,-2,0,4.5,1.1]
  ],
  doings:[
   {id:'call-across',do:'shout',x:0,z:1,words:'WHO MOVED MY BUCKET?',
    label:'Call across the forty paces',
    lines:[
     'Both cabin doors shut a quarter inch tighter. Come back tomorrow to hear what the bush gives back.',
     'Only the wind in the spruce answers today. The clearing holds a voice until the next morning.'
    ],
    night:'Your voice rolls between the two dark roofs and stops dead at the well.'},
   {id:'check-line',do:'listen',x:0,z:4.5,shared:true,
    label:'Check the shared clothesline',
    lines:[
     'One grey wool shirt pinned from the west, one brown flannel pinned from the east, three clothespins apart.',
     'Visitor number {all} to inspect the line. Both collars are mended with the exact same green thread.'
    ],
    rain:'Both shirts hang heavy in the rain. Neither man will walk out while the other might be looking.',
    heard:'the-gate'}
  ],
  finds:[
   {id:'well-note',x:1.4,z:-2,y:.85,label:'Read the chalk slate on the well curb',
    text:'Two different handwritings on opposite edges. Left side: "BUCKET WAS LEFT TWO INCHES EAST." Right side: "WIND." Beneath the slate sits a dry pouch of tea and a lump of maple sugar.',
    give:{sugar:1}}
  ],
  people:[
   {id:'owen',name:'Owen Kavanagh',sex:'m',age:64,craft:'hermit',
    looks:'knitted scarf even in July, damp-stained boots, cautious look over his shoulder',temper:'worried',
    day:[[6,'west-cabin','checks chimney'],[8,'shared-well','draws water'],[11,'west-bench','frets over wood'],[15,'west-wood','stacks birch'],[19,'west-lamp','checks oil'],[21,'home']],
    home:'west-cabin',
    lines:{
     hello:[
      'Please do not slam the gate. I know there is no gate, only the spruce boughs snap loud when someone walks through and I worry it is a bear in the root cellar.',
      'I came out here for peace and dry feet, and now the well bucket is never where I set it. Someone shifted it two inches east on Tuesday.',
      'Keep your voice down if you are staying a minute. Sound carries terribly on still air.'
     ],
     again:[
      'Oh, you came back. Did you check if the roof ridge looked sagged from the trail? I thought I heard a rafter tick last night.',
      'My wool shirt dried faster than usual today. I am half worried someone wrung it out when I was inside.'
     ],
     evening:[
      'I keep the porch lamp low so it will not draw moths, though if I turn it out altogether I trip on the chopping block.'
     ],
     rain:[
      'Rain gets right under the west sill when the wind backs round. I have four rags stuffed along the baseboard already.'
     ],
     winter:[
      'If the stove pipe clogs in January I will be smoked out before sunrise. I sweep it every second Thursday just to be sure.'
     ],
     known:[
      'At least you wipe your boots before walking past the woodpile. Most folk kick bark everywhere.'
     ],
     trouble:[
      'Oh heavens, put that away, a shot out here would bring down every loose branch in the clearing.'
     ],
     about:[
      'There is a strange fellow living somewhere over on the east side of this ridge, though I have never properly seen him. Probably borrows my clothesline when the wind is right.',
      'I hear there is a toll gate east of here where a woman asks questions all day. Sounds exhausting.'
     ]
    }},
   {id:'remi',name:'Rémi Rochon',sex:'m',age:66,craft:'hermit',
    looks:'rolled sleeves, confident stance, sawdust in his eyebrows, cooper’s apron',temper:'certain',
    day:[[6,'east-cabin','boils coffee'],[9,'shared-well','draws water'],[12,'east-bench','reads almanac'],[15,'east-wood','splits cedar'],[19,'east-lamp','lights lamp'],[21,'home']],
    home:'east-cabin',
    lines:{
     hello:[
      'You are the first soul to pass this ridge in four years. Nearest neighbour is twenty-two miles east in Sturgeon Falls, measured by compass.',
      'That brown cabin behind the well? Old forestry cache from seventy-eight, completely empty. Chimney smoke is just swamp mist catching the flue.',
      'Look at the moss on the birch trunks. Proves we are facing dead south, whatever your pocket compass says.'
     ],
     again:[
      'Second visitor in four years, then. Must be a new logging road going in south of us, though I know for a fact there is nothing but muskeg for twelve miles.',
      'A grey shirt blew onto my line from Sturgeon Falls last week in that gale. Good stout wool, too.'
     ],
     evening:[
      'Nothing out here after dark except owls. That other lantern you see through the pines is swamp gas off the creek.'
     ],
     rain:[
      'Never rains past noon in this township. Look at that grey sky, it will clear in twenty minutes.'
     ],
     winter:[
      'Best thing about being twenty miles from everybody is the well never freezes. Underground hot spring runs right beneath this hill.'
     ],
     known:[
      'Glad you came back. You are the only person around here who understands geography.'
     ],
     trouble:[
      'Put that iron away. No wolves on this side of the watershed, never have been.'
     ],
     about:[
      'I heard somebody built twenty-three doors in a field south of here. Nonsense, of course. Those are old survey markers from the canal.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'cedar-point-ledge',size:'stop',kind:'Cedar point',on:'shore',
  name:'Cedar Point Ledge',x:-14540,z:10740,yaw:-1.57,r:28,wild:true,
  text:'A flat cedar-shaded granite shelf at the water’s edge. Across the narrow bay, pines rise dark against the west.',
  sight:[[0,26,14]],
  buildings:[],
  props:[
   {id:'point-bench',type:'bench',x:0,z:3.5,a:0},
   {type:'stones',x:4.8,z:1.2,a:.3}
  ],
  paths:[
   [0,-14,0,4.5,1.1]
  ],
  doings:[
   {id:'ledge-seat',do:'sit',x:2.4,z:6.2,a:0,y:.18,label:'Sit on the cedar ledge',
    lines:[
     'Clear dark water washes slow over the granite shelf.',
     'Cedar resin hangs warm in the still air.'
    ],
    night:'The far pine shore turns to a dark seam under the stars.'}
  ],
  finds:[],
  people:[],
  jobs:[]
 }
]
