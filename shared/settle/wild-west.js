// Wild West: new places west of x = -11000 (Highways 64 and 535, the West Arm, and the country behind).
// First five places for tone review; doings and custom shapes will plug in from docs/wonders.md.

export default [
 {id:'the-pickerel',size:'stop',kind:'Roadside monument',on:'road',
  name:'The Pickerel',x:-36270,z:12100,yaw:1.57,r:42,
  text:'A tin fish twelve metres long sits on timber cradles above the highway. Steps lead into the mouth.',
  buildings:[
   {id:'hut',type:'hut',x:-11,z:-8,a:.55,name:'Pickerel Works',paint:0x3b584c,seed:41,open:true}
  ],
  props:[
   {id:'pickerel-hull',type:'raft',custom:'the-pickerel',x:0,z:-2,a:.22},
   {id:'length-sign',type:'sign',x:3.2,z:10.5,a:-.15,text:'REAL ONE: FOUR FEET'},
   {id:'lookout-bench',type:'bench',x:6.5,z:7.5,a:-.55},
   {id:'paint-drums',type:'barrels',x:-8.2,z:-3.2,a:.3},
   {type:'crates',x:-12.8,z:-2.8,a:-.2},
   {type:'woodpile',x:-14.5,z:-10.5,a:.9},
   {type:'lantern',x:-5.5,z:5.8,a:0},
   {type:'lantern',x:5.5,z:4.5,a:0},
   {type:'stones',x:9.2,z:-5.5,a:.4}
  ],
  paths:[
   [0,-12,0,32,1.8],
   [-11,-5,0,6,1.4],
   [0,6,6.5,7.5,1.2]
  ],
  finds:[
   {id:'scale-card',x:-8.8,z:-6.4,y:.9,label:'Read the notarised weight card',
    text:'Signed by Arthur Dubeau and a witness whose surname is illegible. The length has been crossed out three times, each time larger. Under the clip sit two crowns.',
    give:{gold:2}}
  ],
  people:[
   {id:'arthur',name:'Arthur Dubeau',sex:'m',age:63,craft:'tinsmith',
    looks:'tin-snips in his belt, solder burns on both thumbs, wool cap',temper:'proud',
    day:[[6,'hut','stokes stove'],[8,'pickerel-hull','hammers tin'],[12,'lookout-bench','eats lunch'],[14,'pickerel-hull','polishes fin'],[18,'length-sign','checks paint'],[21,'home']],
    home:'hut',
    lines:{
     hello:[
      'Mind the lower teeth. I rolled the tin myself and the file gave out on Tuesday.',
      'You can look out of the left eye. On a clear morning you can see the hill where my brother-in-law lives. That was the idea.',
      'Four feet even, on the scale at the dock. He said it was two. So I built this.'
     ],
     again:[
      'Back again. Have a look at the sign. I found the old ledger and the fish was five feet.',
      'I put a fresh coat of stove-polish on the dorsal fin. You can see her from the bend now.'
     ],
     evening:[
      'The last sun hits her gill-plate just before dark. Sets the whole ridge shining like a kettle.'
     ],
     rain:[
      'Stand inside her if the rain comes on hard. Best tin roof in the district, and it smells faintly of perch.'
     ],
     winter:[
      'Snow packs inside the jaw by January. Makes her look like she is chewing a pillow.'
     ],
     known:[
      'You have a straight eye. Most folk walk up here and ask why. You went straight up the steps.'
     ],
     trouble:[
      'Put that down. A dent in fourteen-gauge tin takes two days to hammer out from the ribs.'
     ],
     about:[
      'A fellow up by the West Arm keeps a whole shed of things taken out of pike. If you ever haul up a boot, take it to him, not me.',
      'My brother-in-law drove past in October and did not look up once. He is coming round.'
     ]
    }}
  ],
  jobs:[]
 },

 {id:'after-you',size:'cluster',kind:'One-lane bridge',on:'river',
  name:'After You',x:-36140,z:-5704,yaw:0,r:56,
  text:'Two wagons face each other across a one-lane bridge. Both drivers have built houses.',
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
  buildings:[
   {id:'leanto',type:'leanto',x:0,z:-19,a:0,name:'Hinge Bench',paint:0x6d5a47,seed:61,open:true}
  ],
  props:[
   {id:'door-meadow',type:'fence',custom:'door-meadow',x:0,z:0,a:0},
   {id:'hinge-crates',type:'crates',x:-3.5,z:-17.5,a:.2},
   {id:'oiler-bench',type:'bench',x:4.5,z:-16.5,a:-.35},
   {type:'woodpile',x:-5.5,z:-20.5,a:1.2},
   {id:'yellow-lamp',type:'lantern',x:6.5,z:4.5,a:0},
   {type:'lantern',x:-2.8,z:-16.2,a:0},
   {type:'sign',x:3.2,z:16.5,a:-.25,text:'PLEASE KNOCK'}
  ],
  paths:[
   [0,-18,0,26,1.6],
   [-10,0,10,0,1.2],
   [0,-15,4.5,-16.5,1.1]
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
      'Do not touch the green one at the far end. That one knocks first.'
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
   {id:'cabin',type:'cabin',x:-14,z:-12,a:.35,name:'Pell Cottage',paint:0x73604b,seed:72,open:false},
   {id:'privy',type:'privy',x:13,z:-13,a:-.4,paint:0x66594c,seed:73}
  ],
  props:[
   {id:'school-sign',type:'sign',x:3.8,z:12.5,a:.12,text:'KEEP QUIET · CLASS IN'},
   {id:'swing',type:'swing',x:-8.5,z:4.5,a:.3},
   {id:'hitch',type:'hitch',x:9.5,z:4,a:-.2},
   {id:'pump',type:'pump',x:-6.2,z:-.5,a:0},
   {id:'yard-bench',type:'bench',x:4.5,z:8,a:-.5},
   {type:'woodpile',x:8.5,z:-7.5,a:1.5},
   {type:'garden',x:-14,z:-4.2,a:.2},
   {type:'lantern',x:-4.4,z:4.5,a:0},
   {type:'lantern',x:4.4,z:4.5,a:0}
  ],
  paths:[
   [0,-10,0,26,1.6],
   [-11,-9,0,4,1.2],
   [0,4,9.5,4,1.2],
   [0,4,-8.5,4.5,1.1]
  ],
  beasts:[
   {kind:'horse',x:10.5,z:6,n:1,a:-.6},
   {kind:'hen',x:-11.5,z:-3,n:4}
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
  name:'The Warm Rock',x:-16920,z:-5480,yaw:-1.57,r:30,
  text:'Flat granite that holds the afternoon sun long after the wind drops. One bench, facing west.',
  buildings:[],
  props:[
   {id:'landing',type:'jetty',x:0,z:-15,to:[0,-32],w:1.8},
   {id:'sunset-bench',type:'bench',x:0,z:4,a:0},
   {type:'stones',x:5.5,z:1.5,a:.4}
  ],
  paths:[
   [0,-16,0,6,1.1]
  ],
  finds:[],
  people:[],
  jobs:[]
 }
]
